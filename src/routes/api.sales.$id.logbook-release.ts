import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { createFileRoute } from "@tanstack/react-router";
import {
  assertLogbookWorker,
  getLogbookActor,
  isSameSitePost,
  isUuid,
} from "@/lib/logbook-api.server";
import { sendBuyerLogbookOtpEmail } from "@/lib/logbook-email.server";
import {
  hashLogbookOtp,
  hashLogbookReleaseToken,
} from "@/lib/logbook-otp.server";
import { withRailwayTransaction } from "@/lib/railway.server";

function json(body: unknown, status = 200) {
  return Response.json(body, { status });
}

async function createBuyerRelease({
  request,
  params,
}: {
  request: Request;
  params: { id: string };
}) {
  if (!isSameSitePost(request))
    return json({ error: "Cross-site requests are not allowed." }, 403);
  if (!isUuid(params.id)) return json({ error: "Sale not found." }, 404);
  const actor = await getLogbookActor(request);
  if (!actor) return json({ error: "Sign in to continue." }, 401);

  let input: {
    buyerName?: unknown;
    buyerEmail?: unknown;
    buyerPhone?: unknown;
  };
  try {
    input = (await request.json()) as typeof input;
  } catch {
    return json({ error: "Enter buyer details." }, 400);
  }
  const buyerName =
    typeof input.buyerName === "string" ? input.buyerName.trim() : "";
  const buyerEmail =
    typeof input.buyerEmail === "string" ? input.buyerEmail.trim() : "";
  const buyerPhone =
    typeof input.buyerPhone === "string" ? input.buyerPhone.trim() : "";
  if (!buyerName || buyerName.length > 120)
    return json({ error: "Enter a buyer name (maximum 120 characters)." }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail) || buyerEmail.length > 254)
    return json({ error: "Enter a valid buyer email." }, 400);
  if (buyerPhone.length > 40)
    return json({ error: "Buyer phone must be 40 characters or fewer." }, 400);

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashLogbookReleaseToken(token);
  const tokenHashText = tokenHash.toString("hex");
  const otp = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const releaseId = randomUUID();
  try {
    const release = await withRailwayTransaction(
      { userId: actor.userId, workerEmail: actor.email },
      async (transaction) => {
        const [sale] = await transaction<
          {
            yard_id: string;
            yard_name: string;
            logbook_file_url: string | null;
            vehicle_name: string;
          }[]
        >`
          select vs.yard_id, d.showroom_name as yard_name, c.logbook_file_url,
            c.year::text || ' ' || c.brand || ' ' || c.model as vehicle_name
          from vehicle_sales vs
          join dealers d on d.id = vs.yard_id
          join cars c on c.id = vs.car_id
          where vs.id = ${params.id}
        `;
        if (!sale || !sale.logbook_file_url)
          throw new Error("LOGBOOK_NOT_FOUND");
        const worker = await assertLogbookWorker(
          transaction,
          sale.yard_id,
          actor.userId,
        );
        if (!worker) throw new Error("LOGBOOK_ACCESS_DENIED");
        const [recent] = await transaction<{ count: number }[]>`
          select count(*)::integer as count
          from logbook_release_otps
          where yard_id = ${sale.yard_id}
            and sale_id = ${params.id}
            and created_at > now() - interval '15 minutes'
        `;
        if ((recent?.count ?? 0) >= 3) throw new Error("RELEASE_RATE_LIMITED");
        await transaction`
          update logbook_release_otps set expires_at = now()
          where sale_id = ${params.id} and downloaded_at is null
            and expires_at > now()
        `;
        await transaction`
          insert into logbook_release_otps (
            id, yard_id, sale_id, token_hash, otp_hash, buyer_name,
            buyer_email, buyer_phone, expires_at
          ) values (
            ${releaseId}, ${sale.yard_id}, ${params.id}, ${tokenHash},
            ${hashLogbookOtp(releaseId, otp)}, ${buyerName}, ${buyerEmail},
            ${buyerPhone || null}, now() + interval '24 hours'
          )
        `;
        await transaction`
          update vehicle_sales
          set buyer_email = ${buyerEmail}, buyer_phone = ${buyerPhone || null},
            logbook_release_token = ${tokenHashText}
          where id = ${params.id} and yard_id = ${sale.yard_id}
        `;
        return {
          yardName: sale.yard_name,
          vehicleName: sale.vehicle_name,
        };
      },
    );

    const handoverUrl = new URL(`/handover/${token}`, request.url).toString();
    try {
      await sendBuyerLogbookOtpEmail({
        to: buyerEmail,
        otp,
        buyerName,
        yardName: release.yardName,
        vehicleName: release.vehicleName,
        handoverUrl,
      });
    } catch (error) {
      await withRailwayTransaction(
        { userId: actor.userId, workerEmail: actor.email },
        async (transaction) => {
          await transaction`
            update logbook_release_otps set expires_at = now()
            where id = ${releaseId} and downloaded_at is null
          `;
          await transaction`
            update vehicle_sales set logbook_release_token = null
            where id = ${params.id} and logbook_release_token = ${tokenHashText}
          `;
        },
      );
      throw error;
    }
    return json({ handoverUrl, message: `Buyer OTP sent to ${buyerEmail}.` });
  } catch (error) {
    if (error instanceof Error && error.message === "LOGBOOK_NOT_FOUND")
      return json(
        { error: "A completed sale with an uploaded logbook is required." },
        404,
      );
    if (error instanceof Error && error.message === "LOGBOOK_ACCESS_DENIED")
      return json({ error: "Owner or manager access is required." }, 403);
    if (error instanceof Error && error.message === "RELEASE_RATE_LIMITED")
      return json(
        { error: "Too many buyer links. Try again in 15 minutes." },
        429,
      );
    console.error("Could not create buyer logbook release", error);
    return json({ error: "Could not create the buyer handover link." }, 500);
  }
}

export const Route = createFileRoute("/api/sales/$id/logbook-release")({
  server: { handlers: { POST: createBuyerRelease } },
});

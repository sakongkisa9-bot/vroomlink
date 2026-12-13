import { createFileRoute } from "@tanstack/react-router";
import { isSameSitePost } from "@/lib/logbook-api.server";
import {
  hashLogbookReleaseToken,
  matchesLogbookOtp,
} from "@/lib/logbook-otp.server";
import { withRailwayTransaction } from "@/lib/railway.server";

const tokenPattern = /^[a-f0-9]{64}$/i;

async function verifyBuyerOtp({
  request,
  params,
}: {
  request: Request;
  params: { token: string };
}) {
  if (!isSameSitePost(request))
    return Response.json(
      { error: "Cross-site requests are not allowed." },
      { status: 403 },
    );
  if (!tokenPattern.test(params.token))
    return Response.json(
      { error: "Handover link not found or expired." },
      { status: 404 },
    );
  let code: unknown;
  try {
    code = ((await request.json()) as { code?: unknown }).code;
  } catch {
    return Response.json(
      { error: "Enter the 6-digit buyer OTP." },
      { status: 400 },
    );
  }
  if (typeof code !== "string" || !/^\d{6}$/.test(code))
    return Response.json(
      { error: "Enter a valid 6-digit buyer OTP." },
      { status: 400 },
    );

  try {
    const result = await withRailwayTransaction({}, async (transaction) => {
      const tokenHash = hashLogbookReleaseToken(params.token);
      await transaction`
        select set_config('app.logbook_release_token_hash', ${tokenHash.toString("hex")}, true)
      `;
      const [release] = await transaction<
        {
          id: string;
          otp_hash: Buffer;
          attempts: number;
          expired: boolean;
          buyer_name: string;
          yard_name: string;
          yard_slug: string;
          brand: string;
          model: string;
          year: number;
          chassis_number: string | null;
          registration_number: string | null;
          sold_at: string;
          logbook_transfer_status:
            "awaiting_clearance" | "ready_for_tims" | "transferred";
        }[]
      >`
        select r.id, r.otp_hash, r.attempts, r.expires_at <= now() as expired,
          r.buyer_name, d.showroom_name as yard_name, d.slug as yard_slug,
          c.brand, c.model, c.year,
          c.chassis_number, c.registration_number, vs.sold_at::text,
          vs.logbook_transfer_status
        from logbook_release_otps r
        join vehicle_sales vs on vs.id = r.sale_id and vs.yard_id = r.yard_id
        join cars c on c.id = vs.car_id and c.dealer_id = vs.yard_id
        join dealers d on d.id = r.yard_id
        where r.token_hash = ${tokenHash}
          and vs.logbook_release_token = ${tokenHash.toString("hex")}
        order by r.created_at desc limit 1 for update of r
      `;
      if (!release || release.expired || release.attempts >= 5)
        return {
          error: "Handover link or OTP is invalid or expired.",
          status: 400,
        } as const;
      if (!matchesLogbookOtp(release.id, code, release.otp_hash)) {
        await transaction`
          update logbook_release_otps set attempts = attempts + 1
          where id = ${release.id} and attempts < 5
        `;
        return {
          error: "Handover link or OTP is invalid or expired.",
          status: 400,
        } as const;
      }
      const [verified] = await transaction<{ id: string }[]>`
        update logbook_release_otps set verified_at = coalesce(verified_at, now())
        where id = ${release.id} and expires_at > now() and attempts < 5
        returning id
      `;
      if (!verified)
        return {
          error: "Handover link or OTP is invalid or expired.",
          status: 400,
        } as const;
      return {
        receipt: {
          buyerName: release.buyer_name,
          yardName: release.yard_name,
          yardSlug: release.yard_slug,
          vehicle: `${release.year} ${release.brand} ${release.model}`,
          chassisNumber: release.chassis_number || "Not recorded",
          registration: release.registration_number || "Not recorded",
          saleDate: release.sold_at,
          transferStatus: release.logbook_transfer_status,
        },
      } as const;
    });
    if ("error" in result)
      return Response.json({ error: result.error }, { status: result.status });
    return Response.json(result);
  } catch (error) {
    console.error("Could not verify buyer logbook handover", error);
    return Response.json(
      { error: "Could not verify the handover OTP." },
      { status: 500 },
    );
  }
}

export const Route = createFileRoute("/api/handover/$token/verify")({
  server: { handlers: { POST: verifyBuyerOtp } },
});

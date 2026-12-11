import { randomInt, randomUUID } from "node:crypto";
import { createFileRoute } from "@tanstack/react-router";
import {
  assertLogbookWorker,
  getLogbookActor,
  isSameSitePost,
  isUuid,
} from "@/lib/logbook-api.server";
import { sendLogbookOtpEmail } from "@/lib/logbook-email.server";
import { hashLogbookOtp } from "@/lib/logbook-otp.server";
import { sendPushToYardUsers } from "@/lib/push.server";
import { withRailwayTransaction } from "@/lib/railway.server";

function json(body: unknown, status: number) {
  return Response.json(body, { status });
}

async function requestLogbookOtp({
  request,
  params,
}: {
  request: Request;
  params: { id: string };
}) {
  if (!isSameSitePost(request))
    return json({ error: "Cross-site requests are not allowed." }, 403);
  if (!isUuid(params.id)) return json({ error: "Vehicle not found." }, 404);
  const actor = await getLogbookActor(request);
  if (!actor)
    return json(
      { error: "Sign in with an owner or manager account to continue." },
      401,
    );

  let actionType: "original_download" | "verification_copy" =
    "original_download";
  try {
    const body = (await request.json()) as { actionType?: unknown };
    if (body.actionType === "verification_copy")
      actionType = "verification_copy";
  } catch {
    // Existing callers may request the original copy without a JSON body.
  }
  const otp = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const otpId = randomUUID();
  try {
    const requestDetails = await withRailwayTransaction(
      { userId: actor.userId, workerEmail: actor.email },
      async (transaction) => {
        const [vehicle] = await transaction<
          {
            yard_id: string;
            yard_name: string;
            vehicle_name: string;
            logbook_file_url: string | null;
            owner_email: string;
          }[]
        >`
          select c.dealer_id as yard_id, d.showroom_name as yard_name,
            c.year::text || ' ' || c.brand || ' ' || c.model as vehicle_name,
            c.logbook_file_url, owner.email as owner_email
          from cars c
          join dealers d on d.id = c.dealer_id
          join lateral (
            select w.email
            from workers w
            where w.dealer_id = c.dealer_id
              and w.workspace_role = 'OWNER'
              and w.is_active
            order by w.created_at asc
            limit 1
          ) owner on true
          where c.id = ${params.id} and c.deleted_at is null
        `;
        if (!vehicle || !vehicle.logbook_file_url)
          throw new Error("LOGBOOK_NOT_FOUND");
        const worker = await assertLogbookWorker(
          transaction,
          vehicle.yard_id,
          actor.userId,
        );
        if (!worker) throw new Error("LOGBOOK_ACCESS_DENIED");

        const [limit] = await transaction<{ count: number }[]>`
          select count(*)::integer as count
          from document_otps
          where yard_id = ${vehicle.yard_id}
            and vehicle_id = ${params.id}
            and requested_by_user_id = ${actor.userId}
            and created_at > now() - interval '15 minutes'
        `;
        if ((limit?.count ?? 0) >= 3) throw new Error("OTP_RATE_LIMITED");

        const [otpRow] = await transaction<{ id: string }[]>`
          insert into document_otps (
            id, yard_id, vehicle_id, requested_by_user_id, otp_hash, expires_at,
            action_type
          ) values (
            ${otpId}, ${vehicle.yard_id}, ${params.id}, ${actor.userId},
            ${hashLogbookOtp(otpId, otp)},
            now() + interval '10 minutes', ${actionType}
          )
          returning id
        `;
        if (!otpRow) throw new Error("Could not create an OTP.");
        return {
          otpId: otpRow.id,
          yardId: vehicle.yard_id,
          yardName: vehicle.yard_name,
          vehicleName: vehicle.vehicle_name,
          ownerEmail: vehicle.owner_email,
          requestedByName: worker.full_name,
          requestedByEmail: worker.email,
        };
      },
    );

    try {
      await sendLogbookOtpEmail({
        to: requestDetails.ownerEmail,
        otp,
        yardName: requestDetails.yardName,
        vehicleName: requestDetails.vehicleName,
        requestedByName: requestDetails.requestedByName,
        requestedByEmail: requestDetails.requestedByEmail,
      });
      await sendPushToYardUsers(
        requestDetails.yardId,
        ["OWNER"],
        {
          title: "Logbook OTP requested",
          body: `${requestDetails.requestedByName} requested a logbook OTP for ${requestDetails.vehicleName}.`,
          url: "/dealer",
        },
      );
    } catch (error) {
      await withRailwayTransaction(
        { userId: actor.userId, workerEmail: actor.email },
        async (transaction) => {
          await transaction`
            update document_otps set expires_at = now()
            where id = ${requestDetails.otpId} and used_at is null
          `;
        },
      );
      throw error;
    }

    return json(
      { message: "A one-time code was emailed to the yard owner." },
      200,
    );
  } catch (error) {
    if (error instanceof Error && error.message === "LOGBOOK_NOT_FOUND")
      return json({ error: "Vehicle logbook not found." }, 404);
    if (error instanceof Error && error.message === "LOGBOOK_ACCESS_DENIED")
      return json(
        { error: "Owner or manager access to this yard is required." },
        403,
      );
    if (error instanceof Error && error.message === "OTP_RATE_LIMITED")
      return json(
        { error: "Too many OTP requests. Try again in 15 minutes." },
        429,
      );
    console.error("Could not request logbook OTP", error);
    return json({ error: "Could not email a logbook verification code." }, 500);
  }
}

export const Route = createFileRoute("/api/vehicles/$id/logbook/request-otp")({
  server: { handlers: { POST: requestLogbookOtp } },
});

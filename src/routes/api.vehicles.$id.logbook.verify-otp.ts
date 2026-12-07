import { createFileRoute } from "@tanstack/react-router";
import {
  assertLogbookWorker,
  getLogbookActor,
  isSameSitePost,
  isUuid,
} from "@/lib/logbook-api.server";
import { logbookFileIdFromUrl } from "@/lib/logbook";
import { matchesLogbookOtp } from "@/lib/logbook-otp.server";
import { withRailwayTransaction } from "@/lib/railway.server";

function json(body: unknown, status: number) {
  return Response.json(body, { status });
}

async function verifyLogbookOtp({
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

  let code: unknown;
  try {
    code = ((await request.json()) as { code?: unknown }).code;
  } catch {
    return json({ error: "Enter the 6-digit owner OTP." }, 400);
  }
  if (typeof code !== "string" || !/^\d{6}$/.test(code))
    return json({ error: "Enter a valid 6-digit owner OTP." }, 400);

  try {
    const result = await withRailwayTransaction(
      { userId: actor.userId, workerEmail: actor.email },
      async (transaction) => {
        const [vehicle] = await transaction<
          { yard_id: string; logbook_file_url: string | null }[]
        >`
          select dealer_id as yard_id, logbook_file_url
          from cars where id = ${params.id} and deleted_at is null
        `;
        if (!vehicle?.logbook_file_url)
          return { error: "Vehicle logbook not found.", status: 404 } as const;
        const worker = await assertLogbookWorker(
          transaction,
          vehicle.yard_id,
          actor.userId,
        );
        if (!worker)
          return {
            error: "Owner or manager access to this yard is required.",
            status: 403,
          } as const;
        const fileId = logbookFileIdFromUrl(vehicle.logbook_file_url);
        if (!fileId)
          return { error: "Vehicle logbook not found.", status: 404 } as const;
        const [file] = await transaction<
          { content_type: string; data: Buffer }[]
        >`
          select content_type, data from private_logbook_files
          where id = ${fileId} and yard_id = ${vehicle.yard_id}
        `;
        if (!file)
          return { error: "Vehicle logbook not found.", status: 404 } as const;

        const [otp] = await transaction<
          {
            id: string;
            otp_hash: Buffer;
            attempts: number;
            expired: boolean;
          }[]
        >`
          select id, otp_hash, attempts, expires_at <= now() as expired
          from document_otps
          where vehicle_id = ${params.id}
            and yard_id = ${vehicle.yard_id}
            and requested_by_user_id = ${actor.userId}
            and used_at is null
          order by created_at desc
          limit 1
          for update
        `;
        if (!otp || otp.expired || otp.attempts >= 5)
          return {
            error: "The OTP is invalid or expired. Request a new code.",
            status: 400,
          } as const;

        if (!matchesLogbookOtp(otp.id, code, otp.otp_hash)) {
          await transaction`
            update document_otps set attempts = attempts + 1
            where id = ${otp.id} and attempts < 5
          `;
          return {
            error: "The OTP is invalid or expired. Request a new code.",
            status: 400,
          } as const;
        }

        const [consumed] = await transaction<{ id: string }[]>`
          update document_otps
          set used_at = now()
          where id = ${otp.id}
            and used_at is null
            and expires_at > now()
            and attempts < 5
          returning id
        `;
        if (!consumed)
          return {
            error: "The OTP is invalid or expired. Request a new code.",
            status: 400,
          } as const;
        return { file, vehicleId: params.id } as const;
      },
    );

    if ("error" in result)
      return json({ error: result.error }, result.status ?? 400);
    const extension =
      result.file.content_type === "application/pdf"
        ? "pdf"
        : result.file.content_type === "image/jpeg"
          ? "jpg"
          : "png";
    return new Response(new Uint8Array(result.file.data), {
      headers: {
        "content-type": result.file.content_type,
        "content-disposition": `attachment; filename="vehicle-logbook-${result.vehicleId}.${extension}"`,
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Could not verify logbook OTP", error);
    return json({ error: "Could not verify the logbook OTP." }, 500);
  }
}

export const Route = createFileRoute("/api/vehicles/$id/logbook/verify-otp")({
  server: { handlers: { POST: verifyLogbookOtp } },
});

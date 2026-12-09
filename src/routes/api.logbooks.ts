import { createFileRoute } from "@tanstack/react-router";
import {
  getLogbookActor,
  assertLogbookWorker,
  isSameSitePost,
  isUuid,
} from "@/lib/logbook-api.server";
import { isLogbookContentType, LOGBOOK_MAX_BYTES } from "@/lib/logbook";
import { withRailwayTransaction } from "@/lib/railway.server";
import { VEHICLE_SUBSCRIPTION_INACTIVE_CODE } from "@/lib/vehicle-images";

function json(body: unknown, status: number) {
  return Response.json(body, { status });
}

function validFileSignature(type: string, bytes: Buffer) {
  if (type === "application/pdf")
    return bytes.subarray(0, 5).toString("ascii") === "%PDF-";
  if (type === "image/jpeg")
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  return (
    type === "image/png" &&
    bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  );
}

async function uploadLogbook({ request }: { request: Request }) {
  if (!isSameSitePost(request))
    return json({ error: "Cross-site uploads are not allowed." }, 403);
  const actor = await getLogbookActor(request);
  if (!actor)
    return json(
      { error: "Sign in with an owner or manager account to upload logbooks." },
      401,
    );

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "Choose a valid logbook file." }, 400);
  }
  const file = form.get("file");
  const yardId = String(form.get("yardId") ?? "");
  if (!(file instanceof File) || !isUuid(yardId))
    return json({ error: "Choose a valid logbook file and yard." }, 400);
  if (
    !isLogbookContentType(file.type) ||
    file.size < 1 ||
    file.size > LOGBOOK_MAX_BYTES
  )
    return json(
      {
        error: "Logbooks must be PDF, JPG, or PNG files no larger than 10 MB.",
      },
      400,
    );

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!validFileSignature(file.type, bytes))
    return json({ error: "The selected file is not a valid document." }, 400);

  try {
    const url = await withRailwayTransaction(
      { userId: actor.userId, workerEmail: actor.email },
      async (transaction) => {
        const worker = await assertLogbookWorker(
          transaction,
          yardId,
          actor.userId,
          actor.email,
        );
        if (!worker) {
          const [inactiveManager] = await transaction<{ found: boolean }[]>`
            select true as found
            from workers w
            join dealers d on d.id = w.dealer_id
            where w.dealer_id = ${yardId}
              and w.auth_user_id = ${actor.userId}
              and w.is_active
              and w.workspace_role = 'YARD_MANAGER'
              and not (
                d.is_active
                and d.subscription_status in ('trial', 'active')
                and (d.current_period_end is null or d.current_period_end > now())
              )
            limit 1
          `;
          if (inactiveManager)
            throw new Error(VEHICLE_SUBSCRIPTION_INACTIVE_CODE);
          throw new Error("LOGBOOK_ACCESS_DENIED");
        }
        const [stored] = await transaction<{ id: string }[]>`
          insert into private_logbook_files (yard_id, content_type, data)
          values (${yardId}, ${file.type}, ${bytes})
          returning id
        `;
        if (!stored) throw new Error("Could not store the logbook.");
        return `/api/logbooks/${stored.id}`;
      },
    );
    return json({ url }, 201);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === VEHICLE_SUBSCRIPTION_INACTIVE_CODE
    )
      return json({ error: VEHICLE_SUBSCRIPTION_INACTIVE_CODE }, 403);
    if (error instanceof Error && error.message === "LOGBOOK_ACCESS_DENIED")
      return json(
        { error: "Owner or manager access to this yard is required." },
        403,
      );
    console.error("Private logbook upload failed", error);
    return json({ error: "Could not store the logbook." }, 500);
  }
}

export const Route = createFileRoute("/api/logbooks")({
  server: { handlers: { POST: uploadLogbook } },
});

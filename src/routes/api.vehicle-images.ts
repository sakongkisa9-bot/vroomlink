import { createFileRoute } from "@tanstack/react-router";
import { getRailwayAuth } from "@/integrations/railway-auth.server";
import { withRailwayTransaction } from "@/lib/railway.server";
import {
  VEHICLE_IMAGE_MAX_BYTES,
  VEHICLE_IMAGE_MAX_COUNT,
  VEHICLE_SUBSCRIPTION_INACTIVE_CODE,
  isVehicleImageContentType,
} from "@/lib/vehicle-images";

function json(body: unknown, status: number) {
  return Response.json(body, { status });
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function matchesImageSignature(type: string, bytes: Uint8Array): boolean {
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8;
  if (type === "image/png")
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  const text = (start: number, end: number) =>
    String.fromCharCode(...bytes.slice(start, end));
  return text(0, 4) === "RIFF" && text(8, 12) === "WEBP";
}

function supportedImageType(file: File, bytes: Uint8Array): string | null {
  const declaredType = file.type.toLowerCase();
  const hasSupportedExtension = /\.(jpg|jpeg|png|webp)$/i.test(file.name);
  if (
    !isVehicleImageContentType(declaredType) &&
    declaredType !== "image/jpg" &&
    !hasSupportedExtension
  )
    return null;

  for (const type of ["image/jpeg", "image/png", "image/webp"])
    if (matchesImageSignature(type, bytes)) return type;
  return null;
}

// Behind Railway's proxy request.url is the internal http origin, so the configured public origin must also be accepted.
function isSameSiteUpload(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const allowed = new Set([new URL(request.url).origin]);
  const configured = process.env["BETTER_AUTH_URL"];
  if (configured) allowed.add(new URL(configured).origin);
  return allowed.has(origin);
}

async function uploadImages({ request }: { request: Request }) {
  if (!isSameSiteUpload(request))
    return json({ error: "Cross-site uploads are not allowed." }, 403);

  const session = await getRailwayAuth().api.getSession({
    headers: request.headers,
  });
  if (!session)
    return json({ error: "Sign in to upload vehicle images." }, 401);
  if ((session.user as { mustChangePassword?: boolean }).mustChangePassword)
    return json({ error: "Change your temporary password first." }, 403);

  const form = await request.formData();
  const yardId = String(form.get("yardId") ?? "");
  if (yardId && !isUuid(yardId))
    return json({ error: "Choose a valid yard." }, 400);
  const files = form
    .getAll("files")
    .filter((entry): entry is File => entry instanceof File);
  if (files.length === 0 || files.length > VEHICLE_IMAGE_MAX_COUNT)
    return json(
      { error: `Upload between 1 and ${VEHICLE_IMAGE_MAX_COUNT} images.` },
      400,
    );

  const prepared: { type: string; bytes: Buffer }[] = [];
  for (const file of files) {
    if (file.size > VEHICLE_IMAGE_MAX_BYTES)
      return json(
        { error: `${file.name} must be JPEG, PNG, or WebP and at most 10 MB.` },
        400,
      );
    const bytes = Buffer.from(await file.arrayBuffer());
    const type = supportedImageType(file, bytes);
    if (!type)
      return json(
        { error: `${file.name} is not a valid JPEG, PNG, or WebP image.` },
        400,
      );
    prepared.push({ type, bytes });
  }

  try {
    const ids = await withRailwayTransaction(
      { userId: session.user.id, workerEmail: session.user.email },
      async (transaction) => {
        const [membership] = await transaction<{
          dealer_id: string;
          workspace_role: string;
          subscription_valid: boolean;
        }[]>`
          select w.dealer_id, w.workspace_role,
            d.subscription_status in ('trial', 'active')
              and (d.current_period_end is null or d.current_period_end > now())
              as subscription_valid
          from workers w
          join dealers d on d.id = w.dealer_id
          where (
            (w.auth_user_id = ${session.user.id} and w.is_active
              and w.workspace_role in ('OWNER', 'YARD_MANAGER', 'SALESPERSON'))
            or (
              (
                w.workspace_role = 'OWNER'
                or (w.workspace_role = 'YARD_MANAGER' and w.is_active)
              )
              and lower(w.email) = lower(${session.user.email})
            )
          )
            and (${yardId || null}::uuid is null or d.id = ${yardId || null})
          order by (w.auth_user_id = ${session.user.id}) desc nulls last,
            (d.subscription_status in ('trial', 'active')
            and (d.current_period_end is null or d.current_period_end > now())) desc,
            w.created_at asc
          limit 1
        `;
        if (!membership) throw new Error("NO_YARD_ACCESS");
        if (!membership.subscription_valid) {
          if (membership.workspace_role === "YARD_MANAGER")
            throw new Error(VEHICLE_SUBSCRIPTION_INACTIVE_CODE);
          throw new Error("NO_YARD_ACCESS");
        }

        const inserted: string[] = [];
        for (const image of prepared) {
          const [row] = await transaction<{ id: string }[]>`
            insert into vehicle_images (yard_id, content_type, data)
            values (${membership.dealer_id}, ${image.type}, ${image.bytes})
            returning id
          `;
          if (!row) throw new Error("Could not store the vehicle image.");
          inserted.push(row.id);
        }
        return inserted;
      },
    );
    return json({ urls: ids.map((id) => `/api/vehicle-images/${id}`) }, 201);
  } catch (error) {
    if (error instanceof Error && error.message === "NO_YARD_ACCESS")
      return json({ error: "Your account is not an active yard worker." }, 403);
    if (
      error instanceof Error &&
      error.message === VEHICLE_SUBSCRIPTION_INACTIVE_CODE
    )
      return json({ error: VEHICLE_SUBSCRIPTION_INACTIVE_CODE }, 403);
    console.error("Vehicle image upload failed", error);
    return json({ error: "Could not store vehicle images." }, 500);
  }
}

export const Route = createFileRoute("/api/vehicle-images")({
  server: { handlers: { POST: uploadImages } },
});

import { createFileRoute } from "@tanstack/react-router";
import { getRailwayAuth } from "@/integrations/railway-auth.server";
import { withRailwayTransaction } from "@/lib/railway.server";
import {
  VEHICLE_IMAGE_MAX_BYTES,
  isVehicleImageContentType,
} from "@/lib/vehicle-images";

function json(body: unknown, status: number) {
  return Response.json(body, { status });
}

function isSameSiteUpload(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const allowed = new Set([new URL(request.url).origin]);
  const configured = process.env["BETTER_AUTH_URL"];
  if (configured) allowed.add(new URL(configured).origin);
  return allowed.has(origin);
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

async function uploadYardLogoHandler({ request }: { request: Request }) {
  if (!isSameSiteUpload(request))
    return json({ error: "Cross-site uploads are not allowed." }, 403);

  const session = await getRailwayAuth().api.getSession({
    headers: request.headers,
  });
  if (!session) return json({ error: "Sign in to upload a yard logo." }, 401);
  if ((session.user as { mustChangePassword?: boolean }).mustChangePassword)
    return json({ error: "Change your temporary password first." }, 403);

  const entry = (await request.formData()).get("file");
  if (!(entry instanceof File) || entry.size === 0)
    return json({ error: "Choose an image to upload." }, 400);
  if (
    !isVehicleImageContentType(entry.type) ||
    entry.size > VEHICLE_IMAGE_MAX_BYTES
  )
    return json(
      { error: "The logo must be JPEG, PNG, or WebP and at most 10 MB." },
      400,
    );

  const bytes = Buffer.from(await entry.arrayBuffer());
  if (!matchesImageSignature(entry.type, bytes))
    return json({ error: `The file is not a valid ${entry.type} image.` }, 400);

  try {
    const id = await withRailwayTransaction(
      { userId: session.user.id, workerEmail: session.user.email },
      async (transaction) => {
        const [yard] = await transaction<{ id: string }[]>`
          select d.id
          from dealers d
          join workers w on w.dealer_id = d.id
          where w.auth_user_id = ${session.user.id}
            and w.workspace_role in ('OWNER', 'YARD_MANAGER')
            and w.is_active
            and d.is_active
            and coalesce(d.scheduled_plan_tier, d.plan_tier) = 'enterprise'
            and d.subscription_status in ('trial', 'active')
            and (coalesce(d.current_period_end, d.subscription_expires_at) > now()
              or (d.subscription_status = 'active' and d.current_period_end is null))
          order by w.created_at asc
          limit 1
        `;
        if (!yard) throw new Error("NO_ENTERPRISE_OWNER_ACCESS");

        const [image] = await transaction<{ id: string }[]>`
          insert into vehicle_images (yard_id, content_type, data)
          values (${yard.id}, ${entry.type}, ${bytes})
          returning id
        `;
        if (!image) throw new Error("Could not store the yard logo.");
        return image.id;
      },
    );
    return json({ url: `/api/vehicle-images/${id}` }, 201);
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "NO_ENTERPRISE_OWNER_ACCESS"
    )
      return json(
        {
          error:
            "An active Enterprise yard owner or manager account is required.",
        },
        403,
      );
    console.error("Yard logo upload failed", error);
    return json({ error: "Could not store the yard logo." }, 500);
  }
}

export const Route = createFileRoute("/api/yard-logo")({
  server: { handlers: { POST: uploadYardLogoHandler } },
});

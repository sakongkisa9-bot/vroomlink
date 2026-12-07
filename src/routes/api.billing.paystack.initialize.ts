import { createFileRoute } from "@tanstack/react-router";
import { getRailwayAuth } from "@/integrations/railway-auth.server";
import { startBillingCheckoutForUser } from "@/lib/billing.server";
import { z } from "zod";

const inputSchema = z.object({
  planTier: z.enum(["growth", "pro", "enterprise"]),
  billingEmail: z.string().trim().optional(),
});

async function handlePaystackInitialize({ request }: { request: Request }) {
  const origin = request.headers.get("origin");
  const configuredOrigin = process.env["BETTER_AUTH_URL"];
  if (
    !origin ||
    (origin !== new URL(request.url).origin &&
      (!configuredOrigin || origin !== new URL(configuredOrigin).origin))
  )
    return Response.json(
      { error: "Cross-site billing requests are not allowed." },
      { status: 403 },
    );
  const session = await getRailwayAuth().api.getSession({
    headers: request.headers,
  });
  if (!session)
    return Response.json(
      { error: "Sign in to manage billing." },
      { status: 401 },
    );
  try {
    const data = inputSchema.parse(await request.json());
    const result = await startBillingCheckoutForUser(
      {
        planTier: data.planTier,
        provider: "paystack",
        ...(data.billingEmail !== undefined
          ? { billingEmail: data.billingEmail }
          : {}),
      },
      { userId: session.user.id, workerEmail: session.user.email },
    );
    return Response.json(result);
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not start card checkout.",
      },
      { status: 400 },
    );
  }
}

export const Route = createFileRoute("/api/billing/paystack/initialize")({
  server: { handlers: { POST: handlePaystackInitialize } },
});

import { createFileRoute } from "@tanstack/react-router";
import { getRailwayAuthForRequest } from "@/integrations/railway-auth.server";
import { consumeStaffEmailVerificationToken } from "@/lib/staff-verification.server";

async function handleAuthRequest({ request }: { request: Request }) {
  const url = new URL(request.url);
  if (url.pathname === "/api/auth/staff-email-verification") {
    if (request.method !== "GET")
      return new Response("Method not allowed.", { status: 405 });
    const token = url.searchParams.get("token");
    if (!token || token.length > 128)
      return new Response("A valid verification token is required.", {
        status: 400,
      });
    return consumeStaffEmailVerificationToken(token);
  }
  if (url.pathname === "/api/auth/sign-up/email") {
    return Response.json(
      { message: "Sign in with Google before adding an email password." },
      { status: 403 },
    );
  }

  return (await getRailwayAuthForRequest(request)).handler(request);
}

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: handleAuthRequest,
      POST: handleAuthRequest,
    },
  },
});

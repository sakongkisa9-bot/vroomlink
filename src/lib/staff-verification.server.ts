import { createHash, randomBytes } from "node:crypto";
import { getRailwayClient, isRailwaySystemActive } from "./railway.server";

export function createStaffEmailVerificationToken() {
  const token = randomBytes(32).toString("base64url");
  return {
    token,
    tokenHash: createHash("sha256").update(token).digest("hex"),
  };
}

export async function sendStaffEmailVerificationEmail(input: {
  to: string;
  fullName: string;
  verificationUrl: string;
}) {
  const apiKey = process.env["RESEND_API_KEY"];
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured.");

  const escapeHtml = (value: string) =>
    value.replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[character]!,
    );
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "VroomLink <noreply@vroomlink.co.ke>",
      to: [input.to],
      subject: "Verify your VroomLink staff email",
      html: `<p>Hello ${escapeHtml(input.fullName)},</p><p>Confirm this email address for your VroomLink staff account:</p><p><a href="${escapeHtml(input.verificationUrl)}">Verify email</a></p><p>This link expires in 24 hours and can be used once.</p>`,
    }),
  });
  if (!response.ok)
    throw new Error(`Staff email verification delivery failed (${response.status}).`);
}

export async function consumeStaffEmailVerificationToken(token: string) {
  if (!(await isRailwaySystemActive()))
    return new Response("VroomLink is temporarily unavailable.", {
      status: 503,
    });

  const tokenHash = createHash("sha256").update(token).digest("hex");
  const sql = getRailwayClient();
  const [verifiedWorker] = await sql.begin(async (transaction) => {
    const [worker] = await transaction<{ auth_user_id: string | null }[]>`
      with redeemed as (
        update worker_email_verifications
        set used_at = now()
        where token_hash = ${tokenHash}
          and used_at is null
          and expires_at > now()
        returning worker_id, yard_id, email
      )
      update workers w
      set email_verified = true
      from redeemed r
      where w.id = r.worker_id
        and w.dealer_id = r.yard_id
        and w.email = r.email
        and w.deleted_at is null
      returning w.auth_user_id
    `;
    if (worker?.auth_user_id) {
      await transaction`
        update "user" set "emailVerified" = true, "updatedAt" = now()
        where id = ${worker.auth_user_id}::uuid
      `;
    }
    return worker ? [worker] : [];
  });

  if (!verifiedWorker)
    return new Response(
      "This verification link is invalid, expired, or has already been used.",
      { status: 400 },
    );

  return new Response(
    "<!doctype html><html><body><h1>Email verified</h1><p>Your VroomLink staff email has been verified. You can close this page.</p></body></html>",
    { headers: { "content-type": "text/html; charset=utf-8" } },
  );
}

import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export function hashLogbookReleaseToken(token: string) {
  return createHash("sha256").update(token).digest();
}

function hmac(otpId: string, otp: string) {
  const secret = process.env["BETTER_AUTH_SECRET"];
  if (!secret) throw new Error("BETTER_AUTH_SECRET is not configured.");
  return createHmac("sha256", secret).update(`${otpId}:${otp}`).digest();
}

export function hashLogbookOtp(otpId: string, otp: string) {
  return hmac(otpId, otp);
}

export function matchesLogbookOtp(
  otpId: string,
  otp: string,
  storedHash: Uint8Array,
) {
  const expectedHash = hmac(otpId, otp);
  const stored = Buffer.from(storedHash);
  return (
    stored.length === expectedHash.length &&
    timingSafeEqual(stored, expectedHash)
  );
}

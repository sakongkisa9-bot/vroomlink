import { afterEach, describe, expect, it } from "vitest";
import { isLogbookContentType, logbookFileIdFromUrl } from "@/lib/logbook";
import {
  hashLogbookOtp,
  hashLogbookReleaseToken,
  matchesLogbookOtp,
} from "@/lib/logbook-otp.server";

const fileId = "a0f1b2c3-d4e5-4789-a123-123456789abc";
const otpId = "b1f2c3d4-e5f6-4789-a123-123456789abc";
const originalSecret = process.env["BETTER_AUTH_SECRET"];

afterEach(() => {
  if (originalSecret === undefined) delete process.env["BETTER_AUTH_SECRET"];
  else process.env["BETTER_AUTH_SECRET"] = originalSecret;
});

describe("private logbook helpers", () => {
  it("only accepts local logbook URLs with a UUID", () => {
    expect(logbookFileIdFromUrl(`/api/logbooks/${fileId}`)).toBe(fileId);
    expect(
      logbookFileIdFromUrl(`/api/logbooks/${fileId}?download=1`),
    ).toBeNull();
    expect(
      logbookFileIdFromUrl(`https://example.com/api/logbooks/${fileId}`),
    ).toBeNull();
    expect(logbookFileIdFromUrl("/api/logbooks/not-a-uuid")).toBeNull();
  });

  it("allows only PDF, JPEG, and PNG logbooks", () => {
    expect(isLogbookContentType("application/pdf")).toBe(true);
    expect(isLogbookContentType("image/jpeg")).toBe(true);
    expect(isLogbookContentType("image/png")).toBe(true);
    expect(isLogbookContentType("image/webp")).toBe(false);
  });

  it("stores an HMAC and matches only the correct OTP, ID, and secret", () => {
    process.env["BETTER_AUTH_SECRET"] = "test-only-logbook-secret";
    const hash = hashLogbookOtp(otpId, "012345");
    expect(hash).toHaveLength(32);
    expect(hash).not.toEqual(Buffer.from("012345"));
    expect(matchesLogbookOtp(otpId, "012345", hash)).toBe(true);
    expect(matchesLogbookOtp(otpId, "012346", hash)).toBe(false);
    expect(matchesLogbookOtp(fileId, "012345", hash)).toBe(false);
    process.env["BETTER_AUTH_SECRET"] = "different-test-secret";
    expect(matchesLogbookOtp(otpId, "012345", hash)).toBe(false);
  });

  it("hashes buyer release tokens without retaining the original token", () => {
    const token = "a".repeat(64);
    const hash = hashLogbookReleaseToken(token);
    expect(hash).toHaveLength(32);
    expect(hash.toString("hex")).not.toBe(token);
    expect(hashLogbookReleaseToken(token)).toEqual(hash);
    expect(hashLogbookReleaseToken(`${token}b`)).not.toEqual(hash);
  });
});

import { describe, expect, it } from "vitest";
import {
  isKenyanPhoneNumber,
  resolveStaffLoginEmail,
  toKenyanInternationalPhone,
} from "@/lib/staff-login";

describe("staff login identifiers", () => {
  it("resolves usernames to internal staff emails and normalizes email input", () => {
    expect(resolveStaffLoginEmail("  Jane.Doe  ")).toBe(
      "jane.doe@staff.vroomlink.co.ke",
    );
    expect(resolveStaffLoginEmail("  Staff@Example.com ")).toBe(
      "staff@example.com",
    );
  });
});

describe("Kenyan staff phone numbers", () => {
  it.each(["0712345678", "0112345678", "254712345678", "254112345678"])(
    "accepts %s",
    (phone) => {
      expect(isKenyanPhoneNumber(phone)).toBe(true);
    },
  );

  it.each(["0722345678", "071234567", "+254712345678", "1234567890", ""])(
    "rejects %s",
    (phone) => {
      expect(isKenyanPhoneNumber(phone)).toBe(false);
    },
  );

  it("converts local numbers to WhatsApp international format", () => {
    expect(toKenyanInternationalPhone("0712345678")).toBe("254712345678");
    expect(toKenyanInternationalPhone("254112345678")).toBe("254112345678");
  });
});

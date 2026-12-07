import { describe, expect, it } from "vitest";
import { formatKenyaWhatsAppNumber } from "@/lib/format";

describe("formatKenyaWhatsAppNumber", () => {
  it.each([
    ["0712345678", "254712345678"],
    ["01 1234-5678", "254112345678"],
    ["+254 712-345-678", "254712345678"],
    ["254112345678", "254112345678"],
    ["254700000000", "254700000000"],
  ])("normalizes %s", (raw, expected) => {
    expect(formatKenyaWhatsAppNumber(raw)).toBe(expected);
  });

  it.each(["072000000", "07123456789", "1234567890", ""])(
    "rejects invalid numbers: %s",
    (raw) => {
      expect(formatKenyaWhatsAppNumber(raw)).toBeNull();
    },
  );
});

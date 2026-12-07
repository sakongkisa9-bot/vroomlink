import { describe, expect, it } from "vitest";
import { isValidPaystackEmail } from "@/lib/billing-email-validation";

describe("Paystack billing email validation", () => {
  it("accepts valid emails with a public top-level domain", () => {
    expect(isValidPaystackEmail("billing@gmail.com")).toBe(true);
    expect(isValidPaystackEmail("yard@billing.example.co.ke")).toBe(true);
  });

  it("rejects local-only and malformed email addresses", () => {
    expect(isValidPaystackEmail("yard@example.test")).toBe(false);
    expect(isValidPaystackEmail("yard@example.local")).toBe(false);
    expect(isValidPaystackEmail("yard@example")).toBe(false);
    expect(isValidPaystackEmail("not-an-email")).toBe(false);
  });
});

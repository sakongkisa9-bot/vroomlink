import { describe, expect, it } from "vitest";
import { normalizeCustomDomainHost } from "@/lib/custom-domain";

describe("normalizeCustomDomainHost", () => {
  it.each([
    ["Example.com", "example.com"],
    ["www.Example.com:443", "example.com"],
    ["example.com.", "example.com"],
    ["[::1]:3000", "[::1]"],
  ])("normalizes %s", (host, expected) => {
    expect(normalizeCustomDomainHost(host)).toBe(expected);
  });

  it("returns null for malformed hosts", () => {
    expect(normalizeCustomDomainHost("not a domain:port")).toBeNull();
  });
});

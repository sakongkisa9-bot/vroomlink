import { describe, expect, it } from "vitest";
import { brandCounts, normalizeBrand } from "@/lib/brand";

describe("brand normalisation", () => {
  it("title-cases lowercase brands and keeps intentional casing", () => {
    expect(normalizeBrand("  toyota ")).toBe("Toyota");
    expect(normalizeBrand("land rover")).toBe("Land Rover");
    expect(normalizeBrand("BMW")).toBe("BMW");
    expect(normalizeBrand("Mercedes-Benz")).toBe("Mercedes-Benz");
  });

  it("groups differently capitalised brands together", () => {
    expect(brandCounts(["toyota", "Toyota", "Subaru", "toyota"])).toEqual([
      { key: "toyota", label: "Toyota", count: 3 },
      { key: "subaru", label: "Subaru", count: 1 },
    ]);
  });
});

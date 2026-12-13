import { describe, expect, it } from "vitest";
import { applyFilters } from "@/lib/catalog-filters";
import type { PublicVehicle } from "@/lib/catalog.functions";

const car = (p: Partial<PublicVehicle>): PublicVehicle => ({
  id: "x",
  make: "Toyota",
  model: "Harrier",
  year: 2020,
  mileage_km: 0,
  engine_cc: null,
  transmission: "Automatic",
  fuel: "Petrol",
  color: null,
  body_type: null,
  drive: null,
  price_ksh: 5_000_000,
  booking_deposit_ksh: 100_000,
  status: "In Yard",
  is_available: true,
  eta_date: null,
  images: [],
  video_url: null,
  description: null,
  condition_grade: null,
  accident_history: null,
  service_history: null,
  inspection_notes: null,
  yard: null,
  ...p,
});

describe("catalog location filter", () => {
  const list = [
    car({ id: "a", status: "In Yard", is_available: true }),
    car({ id: "b", status: "On the Ocean", is_available: false }),
    car({ id: "c", status: "Clearing at Mombasa", is_available: false }),
  ];
  it("In Yard shows only cars physically in the yard", () => {
    expect(applyFilters(list, { loc: "yard" }).map((v) => v.id)).toEqual(["a"]);
  });
  it("Importing shows every car not yet in the yard", () => {
    expect(applyFilters(list, { loc: "importing" }).map((v) => v.id)).toEqual([
      "b",
      "c",
    ]);
  });
  it("price range is inclusive", () => {
    expect(
      applyFilters([car({ price_ksh: 3_000_000 })], {
        min: 3_000_000,
        max: 3_000_000,
      }),
    ).toHaveLength(1);
  });
});

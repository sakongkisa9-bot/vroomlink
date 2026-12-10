import { describe, expect, it } from "vitest";
import { readVehicleForm } from "@/lib/vehicle-form";

describe("vehicle broker commission form value", () => {
  it("keeps an unset per-vehicle rate distinct from an explicit zero", () => {
    const form = new FormData();
    form.set("brokerCommissionRatePercent", "");
    expect(readVehicleForm(form).brokerCommissionRatePercent).toBeNull();

    form.set("brokerCommissionRatePercent", "0");
    expect(readVehicleForm(form).brokerCommissionRatePercent).toBe(0);
  });
});

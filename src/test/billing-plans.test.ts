import { describe, expect, it } from "vitest";
import {
  BILLING_PLANS,
  calculateCheckoutBreakdown,
  calculateSetupFee,
  DEFAULT_PLAN_TIER,
  PLAN_LIMITS,
  planLimitViolations,
} from "@/lib/billing-plans";

describe("VroomLink billing plans", () => {
  it("publishes the three required prices and setup fees", () => {
    expect(
      BILLING_PLANS.map(({ tier, monthlyKsh, setupKsh }) => [
        tier,
        monthlyKsh,
        setupKsh,
      ]),
    ).toEqual([
      ["growth", 8500, 12000],
      ["pro", 14000, 25000],
      ["enterprise", 22000, 45000],
    ]);
    expect(BILLING_PLANS.find((plan) => plan.tier === "pro")?.badge).toBe(
      "Most Popular",
    );
  });

  it("charges only the setup difference after a prior setup payment", () => {
    expect(calculateSetupFee("growth", "pro", true)).toBe(13000);
    expect(calculateSetupFee("growth", "enterprise", true)).toBe(33000);
    expect(calculateSetupFee("growth", "growth", true)).toBe(0);
  });

  it("subtracts a recorded setup deposit and adds the first month to checkout", () => {
    expect(calculateCheckoutBreakdown("growth", 3000, false)).toEqual({
      setupFeeKes: 12000,
      depositPaidKes: 3000,
      remainingSetupKes: 9000,
      firstMonthKes: 8500,
      totalDueTodayKes: 17500,
    });
    expect(
      calculateCheckoutBreakdown("enterprise", 50000, false),
    ).toMatchObject({
      remainingSetupKes: 0,
      totalDueTodayKes: 22000,
    });
  });

  it("does not charge setup again after the setup fee has been paid", () => {
    expect(calculateCheckoutBreakdown("pro", 0, true)).toEqual({
      setupFeeKes: 25000,
      depositPaidKes: 25000,
      remainingSetupKes: 0,
      firstMonthKes: 14000,
      totalDueTodayKes: 14000,
    });
  });

  it("enforces Growth inventory and role limits while Pro and Enterprise are unlimited", () => {
    expect(
      planLimitViolations("growth", {
        activeVehicles: 36,
        managers: 2,
        salespeople: 4,
        brokers: 6,
      }),
    ).toHaveLength(4);
    expect(
      planLimitViolations("growth", {
        activeVehicles: 35,
        managers: 1,
        salespeople: 3,
        brokers: 5,
      }),
    ).toEqual([]);
    expect(
      planLimitViolations("pro", {
        activeVehicles: 200,
        managers: 10,
        salespeople: 50,
        brokers: 30,
      }),
    ).toEqual([]);
    expect(BILLING_PLANS.map((plan) => plan.tier)).toEqual([
      "growth",
      "pro",
      "enterprise",
    ]);
  });

  it("keeps plan entitlements and onboarding summaries in the shared limits config", () => {
    expect(DEFAULT_PLAN_TIER).toBe("growth");
    expect(PLAN_LIMITS.growth).toMatchObject({
      monthlyKsh: 8500,
      setupKsh: 12000,
      maxActiveVehicles: 35,
      maxManagers: 1,
      maxSalespeople: 3,
      maxBrokers: 5,
      allowDeposits: true,
      allowVideoUrl: false,
      allowCustomDomain: false,
      onboardingSummary:
        "We upload up to 10 cars, configure your import stages, and generate your yard QR code.",
    });
    expect(PLAN_LIMITS.pro).toMatchObject({
      maxActiveVehicles: null,
      maxManagers: null,
      maxSalespeople: null,
      maxBrokers: null,
      allowVideoUrl: true,
      allowCustomDomain: false,
    });
    expect(PLAN_LIMITS.enterprise).toMatchObject({
      maxActiveVehicles: null,
      maxManagers: null,
      maxSalespeople: null,
      maxBrokers: null,
      allowVideoUrl: true,
      allowCustomDomain: true,
    });
    expect(PLAN_LIMITS.enterprise.features).toEqual([
      "Unlimited active vehicles, managers, salespeople, and brokers",
      "Your own independent custom domain (www.youryard.co.ke) and white-label dealership branding: custom logo, brand color, and zero VroomLink branding",
      "Walkaround video embeds on listings",
      "White-glove onboarding of up to 40 vehicles + live team training",
    ]);
  });
});

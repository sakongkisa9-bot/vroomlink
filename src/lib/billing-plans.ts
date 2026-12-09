export type PlanTier = "growth" | "pro" | "enterprise";

type PlanLimits = {
  tier: PlanTier;
  name: string;
  monthlyKsh: number;
  setupKsh: number;
  maxActiveVehicles: number | null;
  maxManagers: number | null;
  maxSalespeople: number | null;
  maxBrokers: number | null;
  allowDeposits: boolean;
  allowVideoUrl: boolean;
  allowCustomDomain: boolean;
  onboardingSummary: string;
  badge?: string;
  features: readonly string[];
};

export const PLAN_LIMITS: Record<PlanTier, PlanLimits> = {
  growth: {
    tier: "growth",
    name: "Growth",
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
    features: [
      "35 active vehicles",
      "1 manager, 3 salespeople, and 5 brokers",
      "Customer deposits",
      "Onboarding upload of up to 10 cars",
    ],
  },
  pro: {
    tier: "pro",
    name: "Pro Yard",
    monthlyKsh: 14000,
    setupKsh: 25000,
    maxActiveVehicles: null,
    maxManagers: null,
    maxSalespeople: null,
    maxBrokers: null,
    allowDeposits: true,
    allowVideoUrl: true,
    allowCustomDomain: false,
    onboardingSummary:
      "We upload up to 25 cars + live training for your managers, salespeople, and brokers.",
    badge: "Most Popular",
    features: [
      "Unlimited vehicles and staff",
      "Customer deposits and vehicle video links",
      "Onboarding upload of up to 25 cars",
      "Live training for your team",
    ],
  },
  enterprise: {
    tier: "enterprise",
    name: "Enterprise",
    monthlyKsh: 22000,
    setupKsh: 45000,
    maxActiveVehicles: null,
    maxManagers: null,
    maxSalespeople: null,
    maxBrokers: null,
    allowDeposits: true,
    allowVideoUrl: true,
    allowCustomDomain: true,
    onboardingSummary:
      "White-glove onboarding for up to 40 vehicles, plus live team training.",
    features: [
      "Unlimited active vehicles, managers, salespeople, and brokers",
      "Your own independent custom domain (www.youryard.co.ke) and white-label dealership branding: custom logo, brand color, and zero VroomLink branding",
      "Walkaround video embeds on listings",
      "White-glove onboarding of up to 40 vehicles + live team training",
    ],
  },
};

export const BILLING_PLANS = Object.values(PLAN_LIMITS);
export const DEFAULT_PLAN_TIER: PlanTier = PLAN_LIMITS.growth.tier;

export function billingPlan(tier: PlanTier) {
  return PLAN_LIMITS[tier];
}

export function calculateSetupFee(
  currentTier: PlanTier,
  targetTier: PlanTier,
  setupFeePaid: boolean,
) {
  const target = billingPlan(targetTier);
  if (target.tier === currentTier) return setupFeePaid ? 0 : target.setupKsh;
  return setupFeePaid
    ? Math.max(0, target.setupKsh - billingPlan(currentTier).setupKsh)
    : target.setupKsh;
}

export function calculateCheckoutBreakdown(
  targetTier: PlanTier,
  setupDepositPaidKes: number | null | undefined,
  setupFeePaid: boolean,
) {
  const plan = billingPlan(targetTier);
  const depositPaidKes = setupFeePaid
    ? plan.setupKsh
    : (setupDepositPaidKes ?? 0);
  const remainingSetupKes = setupFeePaid
    ? 0
    : Math.max(0, plan.setupKsh - (setupDepositPaidKes ?? 0));
  return {
    setupFeeKes: plan.setupKsh,
    depositPaidKes,
    remainingSetupKes,
    firstMonthKes: plan.monthlyKsh,
    totalDueTodayKes: remainingSetupKes + plan.monthlyKsh,
  };
}

export function planLimitViolations(
  tier: PlanTier,
  usage: {
    activeVehicles: number;
    managers: number;
    salespeople: number;
    brokers: number;
  },
) {
  const plan = billingPlan(tier);
  const violations: string[] = [];
  if (
    plan.maxActiveVehicles !== null &&
    usage.activeVehicles > plan.maxActiveVehicles
  )
    violations.push(
      `archive or sell vehicles until there are ${plan.maxActiveVehicles} or fewer active cars`,
    );
  if (plan.maxManagers !== null && usage.managers > plan.maxManagers)
    violations.push(`reduce active managers to ${plan.maxManagers}`);
  if (plan.maxSalespeople !== null && usage.salespeople > plan.maxSalespeople)
    violations.push(`reduce active salespeople to ${plan.maxSalespeople}`);
  if (plan.maxBrokers !== null && usage.brokers > plan.maxBrokers)
    violations.push(`reduce active brokers to ${plan.maxBrokers}`);
  return violations;
}

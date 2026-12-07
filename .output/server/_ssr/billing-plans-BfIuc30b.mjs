//#region node_modules/.nitro/vite/services/ssr/assets/billing-plans-BfIuc30b.js
var PLAN_LIMITS = {
	growth: {
		tier: "growth",
		name: "Growth",
		monthlyKsh: 8500,
		setupKsh: 12e3,
		maxActiveVehicles: 35,
		maxManagers: 1,
		maxSalespeople: 3,
		maxBrokers: 5,
		allowDeposits: true,
		allowVideoUrl: false,
		allowCustomDomain: false,
		onboardingSummary: "We upload up to 10 cars, configure your import stages, and generate your yard QR code.",
		features: [
			"35 active vehicles",
			"1 manager, 3 salespeople, and 5 brokers",
			"Customer deposits",
			"Onboarding upload of up to 10 cars"
		]
	},
	pro: {
		tier: "pro",
		name: "Pro Yard",
		monthlyKsh: 14e3,
		setupKsh: 25e3,
		maxActiveVehicles: null,
		maxManagers: null,
		maxSalespeople: null,
		maxBrokers: null,
		allowDeposits: true,
		allowVideoUrl: true,
		allowCustomDomain: false,
		onboardingSummary: "We upload up to 25 cars + live training for your managers, salespeople, and brokers.",
		badge: "Most Popular",
		features: [
			"Unlimited vehicles and staff",
			"Customer deposits and vehicle video links",
			"Onboarding upload of up to 25 cars",
			"Live training for your team"
		]
	},
	enterprise: {
		tier: "enterprise",
		name: "Enterprise",
		monthlyKsh: 22e3,
		setupKsh: 45e3,
		maxActiveVehicles: null,
		maxManagers: null,
		maxSalespeople: null,
		maxBrokers: null,
		allowDeposits: true,
		allowVideoUrl: true,
		allowCustomDomain: true,
		onboardingSummary: "White-glove onboarding for up to 40 vehicles, plus live team training.",
		features: [
			"Unlimited active vehicles, managers, salespeople, and brokers",
			"Your own independent custom domain (www.youryard.co.ke) and white-label dealership branding: custom logo, brand color, and zero VroomLink branding",
			"Walkaround video embeds on listings",
			"White-glove onboarding of up to 40 vehicles + live team training"
		]
	}
};
var BILLING_PLANS = Object.values(PLAN_LIMITS);
var DEFAULT_PLAN_TIER = PLAN_LIMITS.growth.tier;
function billingPlan(tier) {
	return PLAN_LIMITS[tier];
}
function calculateSetupFee(currentTier, targetTier, setupFeePaid) {
	const target = billingPlan(targetTier);
	if (target.tier === currentTier) return setupFeePaid ? 0 : target.setupKsh;
	return setupFeePaid ? Math.max(0, target.setupKsh - billingPlan(currentTier).setupKsh) : target.setupKsh;
}
function planLimitViolations(tier, usage) {
	const plan = billingPlan(tier);
	const violations = [];
	if (plan.maxActiveVehicles !== null && usage.activeVehicles > plan.maxActiveVehicles) violations.push(`archive or sell vehicles until there are ${plan.maxActiveVehicles} or fewer active cars`);
	if (plan.maxManagers !== null && usage.managers > plan.maxManagers) violations.push(`reduce active managers to ${plan.maxManagers}`);
	if (plan.maxSalespeople !== null && usage.salespeople > plan.maxSalespeople) violations.push(`reduce active salespeople to ${plan.maxSalespeople}`);
	if (plan.maxBrokers !== null && usage.brokers > plan.maxBrokers) violations.push(`reduce active brokers to ${plan.maxBrokers}`);
	return violations;
}
//#endregion
export { calculateSetupFee as a, billingPlan as i, DEFAULT_PLAN_TIER as n, planLimitViolations as o, PLAN_LIMITS as r, BILLING_PLANS as t };

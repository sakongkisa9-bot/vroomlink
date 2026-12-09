import { o as withRailwayTransaction } from "./railway.server-CvAf2UI0.mjs";
import { l as createServerFn } from "./createServerFn-CRTFl95-.mjs";
import { S as string, o as _enum, v as object } from "../_libs/zod.mjs";
import { c as requireRailwayAuth } from "./railway-auth-middleware-C3VHnHYc.mjs";
import { t as createServerRpc } from "./createServerRpc-CqxWdS2i.mjs";
import { a as planLimitViolations } from "./billing-plans-CyMNuO12.mjs";
import { c as startBillingCheckoutForUser } from "./billing.server-9syrVgbu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/billing.functions-Dz-iQ5eW.js
var planTier = _enum([
	"growth",
	"pro",
	"enterprise"
]);
var checkoutSchema = object({
	planTier,
	provider: _enum(["mpesa", "paystack"]),
	phone: string().trim().min(7).max(24).optional(),
	billingEmail: string().trim().optional()
});
var scheduleSchema = object({ planTier });
function actor(context) {
	return {
		userId: context.userId,
		workerEmail: typeof context.claims.email === "string" ? context.claims.email : "unknown"
	};
}
async function getOwner(transaction, userId) {
	const [owner] = await transaction`
    select d.id as dealer_id, d.showroom_name, d.slug, w.email, d.plan_tier,
      d.scheduled_plan_tier, d.subscription_status, d.current_period_end::text,
      d.plan_locked_until::text, d.setup_fee_paid, d.setup_deposit_paid_kes,
      d.billing_provider
    from workers w
    join dealers d on d.id = w.dealer_id
    where w.auth_user_id = ${userId} and w.is_active and w.workspace_role = 'OWNER'
      and d.is_active
      and (
        (d.subscription_status in ('trial', 'active')
          and coalesce(d.current_period_end, d.subscription_expires_at) > now())
        or d.subscription_status in ('past_due', 'suspended')
        or (d.subscription_status in ('trial', 'active')
          and (coalesce(d.current_period_end, d.subscription_expires_at) is null
            or coalesce(d.current_period_end, d.subscription_expires_at) <= now()))
      )
    order by w.created_at asc limit 1
  `;
	if (!owner) throw new Error("Owner access is required to manage billing.");
	return owner;
}
var getBillingDashboard_createServerFn_handler = createServerRpc({
	id: "9ef25f686b57535dd06dcfb72af22efb9b9a4befcc03d329d205ca6e9ed7ba5a",
	name: "getBillingDashboard",
	filename: "src/lib/billing.functions.ts"
}, (opts) => getBillingDashboard.__executeServer(opts));
var getBillingDashboard = createServerFn({ method: "GET" }).middleware([requireRailwayAuth]).handler(getBillingDashboard_createServerFn_handler, async ({ context }) => {
	const user = actor(context);
	return withRailwayTransaction(user, async (transaction) => {
		const owner = await getOwner(transaction, user.userId);
		const [counts] = await transaction`
        select
          (select count(*)::integer from cars c where c.dealer_id = ${owner.dealer_id}
            and c.deleted_at is null and not exists (
              select 1 from vehicle_sales vs where vs.car_id = c.id
            )) as active_vehicles,
          count(*) filter (where workspace_role = 'YARD_MANAGER')::integer as managers,
          count(*) filter (where workspace_role = 'SALESPERSON')::integer as salespeople,
          count(*) filter (where workspace_role = 'BROKER')::integer as brokers
        from workers where dealer_id = ${owner.dealer_id} and is_active
      `;
		const invoices = await transaction`
        select id, invoice_number, plan_tier, amount_kes::text, payment_method,
          transaction_reference, status, period_start::text, period_end::text,
          created_at::text
        from billing_invoices where yard_id = ${owner.dealer_id}
        order by created_at desc limit 100
      `;
		return {
			...owner,
			counts,
			invoices
		};
	});
});
var scheduleBillingDowngrade_createServerFn_handler = createServerRpc({
	id: "cc2688a4187290d5d76a0f8f516427f8126bc4c374251a2db6dc60ae4b4ac6d8",
	name: "scheduleBillingDowngrade",
	filename: "src/lib/billing.functions.ts"
}, (opts) => scheduleBillingDowngrade.__executeServer(opts));
var scheduleBillingDowngrade = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => scheduleSchema.parse(input)).handler(scheduleBillingDowngrade_createServerFn_handler, async ({ data, context }) => {
	const user = actor(context);
	return withRailwayTransaction(user, async (transaction) => {
		const owner = await getOwner(transaction, user.userId);
		const tiers = [
			"growth",
			"pro",
			"enterprise"
		];
		if (tiers.indexOf(data.planTier) >= tiers.indexOf(owner.plan_tier)) throw new Error("Choose a lower plan to schedule a downgrade.");
		if (!owner.current_period_end || new Date(owner.current_period_end) <= /* @__PURE__ */ new Date()) throw new Error("No active billing period is available for a scheduled downgrade.");
		if (owner.plan_locked_until && new Date(owner.plan_locked_until) > /* @__PURE__ */ new Date()) throw new Error(`Plan changes are locked until ${new Date(owner.plan_locked_until).toLocaleDateString()}.`);
		await transaction`
            select id from dealers where id = ${owner.dealer_id} for update
          `;
		const [usage] = await transaction`
        select
          (select count(*)::integer from cars c where c.dealer_id = ${owner.dealer_id}
            and c.deleted_at is null and not exists (
              select 1 from vehicle_sales vs where vs.car_id = c.id
            )) as active_vehicles,
          count(*) filter (where workspace_role = 'YARD_MANAGER')::integer as managers,
          count(*) filter (where workspace_role = 'SALESPERSON')::integer as salespeople,
          count(*) filter (where workspace_role = 'BROKER')::integer as brokers
        from workers where dealer_id = ${owner.dealer_id} and is_active
      `;
		const violations = planLimitViolations(data.planTier, {
			activeVehicles: usage.active_vehicles,
			managers: usage.managers,
			salespeople: usage.salespeople,
			brokers: usage.brokers
		});
		if (violations.length) throw new Error(`Cannot downgrade yet: ${violations.join("; ")}.`);
		await transaction`
        update dealers set scheduled_plan_tier = ${data.planTier}, updated_at = now()
        where id = ${owner.dealer_id}
      `;
		return {
			scheduledPlanTier: data.planTier,
			currentPeriodEnd: owner.current_period_end
		};
	});
});
var cancelScheduledBillingDowngrade_createServerFn_handler = createServerRpc({
	id: "56d63c4170c57c10e6b73a35e2d9aadab6e2b64b91929d2fc6ce57bfd5768f14",
	name: "cancelScheduledBillingDowngrade",
	filename: "src/lib/billing.functions.ts"
}, (opts) => cancelScheduledBillingDowngrade.__executeServer(opts));
var cancelScheduledBillingDowngrade = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).handler(cancelScheduledBillingDowngrade_createServerFn_handler, async ({ context }) => {
	const user = actor(context);
	return withRailwayTransaction(user, async (transaction) => {
		await transaction`
        update dealers set scheduled_plan_tier = null, updated_at = now()
        where id = ${(await getOwner(transaction, user.userId)).dealer_id}
      `;
		return { cancelled: true };
	});
});
var startBillingCheckout_createServerFn_handler = createServerRpc({
	id: "83fc1b47dee4f5de2f0c6f0dff765ba84e3fbc61ad11226167e80241bc9c2094",
	name: "startBillingCheckout",
	filename: "src/lib/billing.functions.ts"
}, (opts) => startBillingCheckout.__executeServer(opts));
var startBillingCheckout = createServerFn({ method: "POST" }).middleware([requireRailwayAuth]).inputValidator((input) => checkoutSchema.parse(input)).handler(startBillingCheckout_createServerFn_handler, async ({ data, context }) => {
	return startBillingCheckoutForUser({
		planTier: data.planTier,
		provider: data.provider,
		...data.phone ? { phone: data.phone } : {},
		...data.billingEmail ? { billingEmail: data.billingEmail } : {}
	}, actor(context));
});
//#endregion
export { cancelScheduledBillingDowngrade_createServerFn_handler, getBillingDashboard_createServerFn_handler, scheduleBillingDowngrade_createServerFn_handler, startBillingCheckout_createServerFn_handler };

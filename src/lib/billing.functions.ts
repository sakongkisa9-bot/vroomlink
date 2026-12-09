import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireRailwayAuth } from "@/integrations/railway-auth-middleware";
import {
  billingPlan,
  planLimitViolations,
  type PlanTier,
} from "./billing-plans";
import { startBillingCheckoutForUser } from "./billing.server";
import { withRailwayTransaction } from "./railway.server";
import type { TransactionSql } from "postgres";

const planTier = z.enum(["growth", "pro", "enterprise"]);
const checkoutSchema = z.object({
  planTier,
  provider: z.enum(["mpesa", "paystack"]),
  phone: z.string().trim().min(7).max(24).optional(),
  billingEmail: z.string().trim().optional(),
});
const scheduleSchema = z.object({ planTier });

function actor(context: { userId: string; claims: { email?: unknown } }) {
  return {
    userId: context.userId,
    workerEmail:
      typeof context.claims.email === "string"
        ? context.claims.email
        : "unknown",
  };
}

async function getOwner(transaction: TransactionSql, userId: string) {
  const [owner] = await transaction<
    {
      dealer_id: string;
      showroom_name: string;
      slug: string;
      email: string;
      plan_tier: PlanTier;
      scheduled_plan_tier: PlanTier | null;
      subscription_status: string;
      current_period_end: string | null;
      plan_locked_until: string | null;
      setup_fee_paid: boolean;
      setup_deposit_paid_kes: number;
      billing_provider: "mpesa" | "paystack" | null;
    }[]
  >`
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
          and (
            coalesce(d.current_period_end, d.subscription_expires_at) > now()
            or (d.subscription_status = 'active' and d.current_period_end is null)
          ))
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

export const getBillingDashboard = createServerFn({ method: "GET" })
  .middleware([requireRailwayAuth])
  .handler(async ({ context }) => {
    const user = actor(context);
    return withRailwayTransaction(user, async (transaction) => {
      const owner = await getOwner(transaction, user.userId);
      const [counts] = await transaction<
        {
          active_vehicles: number;
          managers: number;
          salespeople: number;
          brokers: number;
        }[]
      >`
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
      const invoices = await transaction<
        {
          id: string;
          invoice_number: string;
          plan_tier: PlanTier;
          amount_kes: string;
          payment_method: string;
          transaction_reference: string;
          status: string;
          period_start: string;
          period_end: string;
          created_at: string;
        }[]
      >`
        select id, invoice_number, plan_tier, amount_kes::text, payment_method,
          transaction_reference, status, period_start::text, period_end::text,
          created_at::text
        from billing_invoices where yard_id = ${owner.dealer_id}
        order by created_at desc limit 100
      `;
      return { ...owner, counts: counts!, invoices };
    });
  });

export const scheduleBillingDowngrade = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth])
  .inputValidator((input: z.input<typeof scheduleSchema>) =>
    scheduleSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const user = actor(context);
    return withRailwayTransaction(user, async (transaction) => {
      const owner = await getOwner(transaction, user.userId);
      const tiers: PlanTier[] = ["growth", "pro", "enterprise"];
      if (tiers.indexOf(data.planTier) >= tiers.indexOf(owner.plan_tier))
        throw new Error("Choose a lower plan to schedule a downgrade.");
      if (
        !owner.current_period_end ||
        new Date(owner.current_period_end) <= new Date()
      )
        throw new Error(
          "No active billing period is available for a scheduled downgrade.",
        );
      if (
        owner.plan_locked_until &&
        new Date(owner.plan_locked_until) > new Date()
      )
        throw new Error(
          `Plan changes are locked until ${new Date(owner.plan_locked_until).toLocaleDateString()}.`,
        );

      await transaction`
            select id from dealers where id = ${owner.dealer_id} for update
          `;
      const [usage] = await transaction<
        {
          active_vehicles: number;
          managers: number;
          salespeople: number;
          brokers: number;
        }[]
      >`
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
        activeVehicles: usage!.active_vehicles,
        managers: usage!.managers,
        salespeople: usage!.salespeople,
        brokers: usage!.brokers,
      });
      if (violations.length)
        throw new Error(`Cannot downgrade yet: ${violations.join("; ")}.`);

      await transaction`
        update dealers set scheduled_plan_tier = ${data.planTier}, updated_at = now()
        where id = ${owner.dealer_id}
      `;
      return {
        scheduledPlanTier: data.planTier,
        currentPeriodEnd: owner.current_period_end,
      };
    });
  });

export const cancelScheduledBillingDowngrade = createServerFn({
  method: "POST",
})
  .middleware([requireRailwayAuth])
  .handler(async ({ context }) => {
    const user = actor(context);
    return withRailwayTransaction(user, async (transaction) => {
      const owner = await getOwner(transaction, user.userId);
      await transaction`
        update dealers set scheduled_plan_tier = null, updated_at = now()
        where id = ${owner.dealer_id}
      `;
      return { cancelled: true };
    });
  });

export const startBillingCheckout = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth])
  .inputValidator((input: z.input<typeof checkoutSchema>) =>
    checkoutSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    return startBillingCheckoutForUser(
      {
        planTier: data.planTier,
        provider: data.provider,
        ...(data.phone ? { phone: data.phone } : {}),
        ...(data.billingEmail ? { billingEmail: data.billingEmail } : {}),
      },
      actor(context),
    );
  });

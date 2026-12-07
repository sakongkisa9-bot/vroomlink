import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { getRailwayClient, withRailwayTransaction } from "./railway.server";
import {
  billingPlan,
  calculateSetupFee,
  planLimitViolations,
  type PlanTier,
} from "./billing-plans";
import { isValidPaystackEmail } from "./billing-email-validation";
import { sendBillingReceipt } from "./billing-email";

export type BillingProvider = "mpesa" | "paystack";

export function isMpesaSimulationEnabled() {
  return (
    process.env["MPESA_ENV"] === "sandbox" ||
    process.env["MPESA_ENVIRONMENT"] === "sandbox" ||
    process.env["NODE_ENV"] !== "production"
  );
}

type CheckoutDetails = {
  attemptId: string;
  dealerId: string;
  yardName: string;
  yardSlug: string;
  email: string;
  currentTier: PlanTier;
  targetTier: PlanTier;
  amountKsh: number;
  setupFee: number;
  phone?: string;
};

const tierOrder: PlanTier[] = ["growth", "pro", "enterprise"];

export async function startBillingCheckoutForUser(
  input: {
    planTier: PlanTier;
    provider: BillingProvider;
    phone?: string;
    billingEmail?: string;
  },
  user: { userId: string; workerEmail: string },
) {
  if (input.provider === "paystack")
    throw new Error(
      "Card auto-renew is not active yet. Use M-Pesa Paybill for instant activation.",
    );

  const checkout = await withRailwayTransaction(user, async (transaction) => {
    const [owner] = await transaction<
      {
        dealer_id: string;
        showroom_name: string;
        slug: string;
        email: string;
        plan_tier: PlanTier;
        subscription_status: string;
        period_end: string | null;
        setup_fee_paid: boolean;
        plan_locked_until: string | null;
      }[]
    >`
      select d.id as dealer_id, d.showroom_name, d.slug, w.email, d.plan_tier,
        d.subscription_status,
        coalesce(d.current_period_end, d.subscription_expires_at)::text as period_end,
        d.setup_fee_paid, d.plan_locked_until::text
      from workers w join dealers d on d.id = w.dealer_id
      where w.auth_user_id = ${user.userId} and w.is_active
        and w.workspace_role = 'OWNER' and d.is_active
        and d.subscription_status in ('trial', 'active', 'past_due', 'suspended')
      order by w.created_at asc limit 1
    `;
    if (!owner) throw new Error("Owner access is required to manage billing.");
    const now = new Date();
    const isLocked =
      owner.subscription_status === "past_due" ||
      owner.subscription_status === "suspended" ||
      !owner.period_end ||
      new Date(owner.period_end) <= now;
    const tierChange =
      tierOrder.indexOf(input.planTier) - tierOrder.indexOf(owner.plan_tier);
    if (tierChange < 0 && !isLocked) {
      throw new Error(
        "Downgrades take effect at the end of the billing period. Use Schedule downgrade instead.",
      );
    }
    if (tierChange < 0) {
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
      const violations = planLimitViolations(input.planTier, {
        activeVehicles: usage!.active_vehicles,
        managers: usage!.managers,
        salespeople: usage!.salespeople,
        brokers: usage!.brokers,
      });
      if (violations.length) {
        const messages = [...violations];
        if (input.planTier === "growth" && usage!.active_vehicles > 35) {
          messages.splice(
            0,
            messages.length,
            `You have ${usage!.active_vehicles} active vehicles; archive excess vehicles after unlocking or choose Pro Yard for unlimited stock`,
            ...violations.filter(
              (violation) => !violation.startsWith("archive or sell vehicles"),
            ),
          );
        }
        throw new Error(`Cannot choose this plan yet: ${messages.join("; ")}.`);
      }
    }
    const billingEmail = input.billingEmail?.trim() || owner.email;
    if (input.provider === "paystack" && !isValidPaystackEmail(billingEmail))
      throw new Error("Enter a valid billing email address for Paystack.");
    const target = billingPlan(input.planTier);
    const setupFee = calculateSetupFee(
      owner.plan_tier,
      input.planTier,
      owner.setup_fee_paid,
    );
    const amountKsh = target.monthlyKsh + setupFee;
    const [attempt] = await transaction<{ id: string }[]>`
      insert into billing_payment_attempts (
        yard_id, provider, plan_tier, amount_kes, setup_fee_component_kes
      ) values (
        ${owner.dealer_id}, ${input.provider}, ${input.planTier}, ${amountKsh}, ${setupFee}
      ) returning id
    `;
    if (!attempt) throw new Error("Could not create the billing checkout.");
    return {
      attemptId: attempt.id,
      dealerId: owner.dealer_id,
      yardName: owner.showroom_name,
      yardSlug: owner.slug,
      email: billingEmail,
      currentTier: owner.plan_tier,
      targetTier: input.planTier,
      amountKsh,
      setupFee,
      ...(input.phone ? { phone: input.phone } : {}),
    };
  });
  return initializeBillingPayment(input.provider, checkout);
}

function normalizeMpesaPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (/^0[17]\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
  if (/^[17]\d{8}$/.test(digits)) return `254${digits}`;
  if (/^254[17]\d{8}$/.test(digits)) return digits;
  throw new Error("Enter a valid Kenyan M-Pesa number, such as 0712345678.");
}

function mpesaTimestamp() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  return `${values["year"]}${values["month"]}${values["day"]}${values["hour"]}${values["minute"]}${values["second"]}`;
}

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value)
    throw new Error(`Billing provider configuration is missing ${name}.`);
  return value;
}

async function updateAttemptFailure(attemptId: string) {
  await getRailwayClient()`
    update billing_payment_attempts set status = 'failed'
    where id = ${attemptId} and status = 'pending'
  `;
}

export async function initializeBillingPayment(
  provider: BillingProvider,
  checkout: CheckoutDetails,
) {
  const sql = getRailwayClient();
  if (provider === "mpesa") {
    if (!checkout.phone)
      throw new Error("Enter the M-Pesa phone number for the STK prompt.");
    try {
      const consumerKey = requiredEnv("MPESA_CONSUMER_KEY");
      const consumerSecret = requiredEnv("MPESA_CONSUMER_SECRET");
      const shortcode = requiredEnv("MPESA_SHORTCODE");
      const passkey = requiredEnv("MPESA_PASSKEY");
      const callbackUrl = requiredEnv("MPESA_CALLBACK_URL");
      const base =
        process.env["MPESA_ENVIRONMENT"] === "sandbox"
          ? "https://sandbox.safaricom.co.ke"
          : "https://api.safaricom.co.ke";
      const tokenResponse = await fetch(
        `${base}/oauth/v1/generate?grant_type=client_credentials`,
        {
          headers: {
            Authorization: `Basic ${Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64")}`,
          },
        },
      );
      if (!tokenResponse.ok)
        throw new Error("M-Pesa OAuth authentication failed.");
      const tokenData = (await tokenResponse.json()) as {
        access_token?: string;
      };
      if (!tokenData.access_token)
        throw new Error("M-Pesa did not return an access token.");

      const timestamp = mpesaTimestamp();
      const password = Buffer.from(
        `${shortcode}${passkey}${timestamp}`,
      ).toString("base64");
      const response = await fetch(`${base}/mpesa/stkpush/v1/processrequest`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          BusinessShortCode: shortcode,
          Password: password,
          Timestamp: timestamp,
          TransactionType: "CustomerPayBillOnline",
          Amount: checkout.amountKsh,
          PartyA: normalizeMpesaPhone(checkout.phone),
          PartyB: shortcode,
          PhoneNumber: normalizeMpesaPhone(checkout.phone),
          CallBackURL: callbackUrl,
          AccountReference: checkout.yardSlug,
          TransactionDesc: `VroomLink ${checkout.targetTier} ${checkout.attemptId.slice(0, 8)}`,
        }),
      });
      const result = (await response.json()) as {
        ResponseCode?: string;
        ResponseDescription?: string;
        CheckoutRequestID?: string;
      };
      if (
        !response.ok ||
        result.ResponseCode !== "0" ||
        !result.CheckoutRequestID
      )
        throw new Error(
          result.ResponseDescription ??
            "M-Pesa could not start the STK prompt.",
        );
      await sql`
        update billing_payment_attempts set checkout_request_id = ${result.CheckoutRequestID}
        where id = ${checkout.attemptId} and status = 'pending'
      `;
      return {
        provider,
        checkoutRequestId: result.CheckoutRequestID,
        amountKsh: checkout.amountKsh,
        sandboxSimulationEnabled: isMpesaSimulationEnabled(),
        message: "Check your phone and enter your M-Pesa PIN.",
      };
    } catch (error) {
      await updateAttemptFailure(checkout.attemptId);
      throw error;
    }
  }

  const reference = `vroom-${checkout.attemptId}-${randomUUID().slice(0, 8)}`;
  try {
    const secret = requiredEnv("PAYSTACK_SECRET_KEY");
    const planCode = requiredEnv(
      `PAYSTACK_PLAN_CODE_${checkout.targetTier.toUpperCase()}`,
    );
    const response = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secret}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: checkout.email,
          amount: checkout.amountKsh * 100,
          currency: "KES",
          plan: planCode,
          reference,
          callback_url: `${(process.env["BETTER_AUTH_URL"] ?? "https://vroomlink.co.ke").replace(/\/$/, "")}/dealer?billing=success`,
          metadata: {
            attempt_id: checkout.attemptId,
            yard_id: checkout.dealerId,
            yard_slug: checkout.yardSlug,
            plan_tier: checkout.targetTier,
            setup_fee_kes: checkout.setupFee,
            custom_fields: [
              {
                display_name: "Yard",
                variable_name: "yard",
                value: checkout.yardName,
              },
            ],
          },
        }),
      },
    );
    const result = (await response.json()) as {
      status?: boolean;
      message?: string;
      data?: {
        authorization_url?: string;
        reference?: string;
        subscription_code?: string;
      };
    };
    if (
      !response.ok ||
      !result.status ||
      !result.data?.authorization_url ||
      !result.data.reference
    )
      throw new Error(
        result.message ?? "Paystack could not initialize checkout.",
      );
    await sql`
      update billing_payment_attempts set provider_reference = ${result.data.reference}
      where id = ${checkout.attemptId} and status = 'pending'
    `;
    if (result.data.subscription_code) {
      await sql`
        update dealers set paystack_subscription_code = ${result.data.subscription_code},
          billing_provider = 'paystack' where id = ${checkout.dealerId}
      `;
    }
    return {
      provider,
      authorizationUrl: result.data.authorization_url,
      reference: result.data.reference,
    };
  } catch (error) {
    await updateAttemptFailure(checkout.attemptId);
    throw error;
  }
}

export async function completeBillingAttempt(input: {
  provider: BillingProvider;
  attemptId: string;
  providerReference: string;
  amountKsh?: number;
}) {
  const sql = getRailwayClient();
  const result = await sql.begin(async (transaction) => {
    const [attempt] = await transaction<
      {
        id: string;
        yard_id: string;
        plan_tier: PlanTier;
        amount_kes: string;
        setup_fee_component_kes: string;
        status: string;
        plan_tier_current: PlanTier;
        current_period_end: Date | null;
        scheduled_plan_tier: PlanTier | null;
        setup_fee_paid: boolean;
        email: string;
        showroom_name: string;
      }[]
    >`
      select a.id, a.yard_id, a.plan_tier, a.amount_kes::text,
        a.setup_fee_component_kes::text, a.status, d.plan_tier as plan_tier_current,
        d.current_period_end, d.scheduled_plan_tier, d.setup_fee_paid,
        w.email, d.showroom_name
      from billing_payment_attempts a
      join dealers d on d.id = a.yard_id
      join workers w on w.dealer_id = d.id and w.workspace_role = 'OWNER' and w.is_active
      where a.id = ${input.attemptId} and a.provider = ${input.provider}
      order by w.created_at asc limit 1
      for update of a, d
    `;
    if (!attempt) throw new Error("Billing payment attempt was not found.");
    if (attempt.status === "paid") return null;
    if (attempt.status !== "pending")
      throw new Error("Billing payment attempt is not pending.");
    const amountKsh = Number(attempt.amount_kes);
    if (input.amountKsh !== undefined && amountKsh !== input.amountKsh)
      throw new Error("Payment amount does not match the billing checkout.");

    const [claimed] = await transaction<{ id: string }[]>`
      update billing_payment_attempts
      set status = 'paid', provider_reference = ${input.providerReference}, completed_at = now()
      where id = ${attempt.id} and status = 'pending' returning id
    `;
    if (!claimed) return null;

    const now = new Date();
    const priorEnd = attempt.current_period_end
      ? new Date(attempt.current_period_end)
      : now;
    const requestedTier = attempt.plan_tier;
    const nextTier = requestedTier;
    const isUpgrade =
      tierOrder.indexOf(nextTier) >
      tierOrder.indexOf(attempt.plan_tier_current);
    const periodStart = isUpgrade || priorEnd <= now ? now : priorEnd;
    const periodEnd = new Date(
      periodStart.getTime() + 30 * 24 * 60 * 60 * 1000,
    );
    const [invoiceNumberRow] = await transaction<{ invoice_number: string }[]>`
      select 'INV-' || to_char(now(), 'YYYY') || '-' ||
        lpad(nextval('public.billing_invoice_number_seq')::text, 3, '0') as invoice_number
    `;
    if (!invoiceNumberRow)
      throw new Error("Could not allocate an invoice number.");
    const [invoice] = await transaction<{ id: string }[]>`
      insert into billing_invoices (
        yard_id, invoice_number, plan_tier, amount_kes, payment_method,
        transaction_reference, status, period_start, period_end
      ) values (
        ${attempt.yard_id}, ${invoiceNumberRow.invoice_number}, ${nextTier},
        ${amountKsh}, ${input.provider}, ${input.providerReference}, 'paid',
        ${periodStart.toISOString()}, ${periodEnd.toISOString()}
      ) returning id
    `;
    if (!invoice) throw new Error("Could not save the billing invoice.");
    await transaction`
      update dealers set
        plan_tier = ${nextTier},
        scheduled_plan_tier = null,
        subscription_status = 'active',
        current_period_end = ${periodEnd.toISOString()},
        subscription_expires_at = ${periodEnd.toISOString()},
        plan_locked_until = case when ${isUpgrade}
          then ${new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString()}
          else plan_locked_until end,
        setup_fee_paid = setup_fee_paid or ${Number(attempt.setup_fee_component_kes) > 0},
        billing_provider = ${input.provider},
        updated_at = now()
      where id = ${attempt.yard_id}
    `;
    return {
      to: attempt.email,
      invoiceNumber: invoiceNumberRow.invoice_number,
      yardName: attempt.showroom_name,
      planTier: nextTier,
      amountKsh,
      paymentMethod: input.provider,
      reference: input.providerReference,
      periodStart: periodStart.toISOString(),
      periodEnd: periodEnd.toISOString(),
    };
  });
  if (result) await sendBillingReceipt(result);
  return { processed: result !== null };
}

export async function failBillingAttempt(
  provider: BillingProvider,
  attemptId: string,
) {
  await getRailwayClient()`
    update billing_payment_attempts set status = 'failed'
    where id = ${attemptId} and provider = ${provider} and status = 'pending'
  `;
}

export async function findMpesaAttempt(checkoutRequestId: string) {
  const [attempt] = await getRailwayClient()<
    {
      id: string;
      amount_kes: string;
    }[]
  >`
    select id, amount_kes::text from billing_payment_attempts
    where provider = 'mpesa' and checkout_request_id = ${checkoutRequestId}
  `;
  return attempt;
}

export async function findPaystackAttempt(reference: string) {
  const [attempt] = await getRailwayClient()<
    {
      id: string;
      amount_kes: string;
    }[]
  >`
    select id, amount_kes::text from billing_payment_attempts
    where provider = 'paystack' and provider_reference = ${reference}
  `;
  return attempt;
}

export function isValidPaystackSignature(
  body: string,
  signature: string | null,
) {
  const secret = process.env["PAYSTACK_SECRET_KEY"];
  if (!secret || !signature) return false;
  const expected = Buffer.from(
    createHmac("sha512", secret).update(body).digest("hex"),
    "hex",
  );
  const provided = Buffer.from(signature, "hex");
  return (
    expected.length === provided.length && timingSafeEqual(expected, provided)
  );
}

export function isPlanTier(value: unknown): value is PlanTier {
  return typeof value === "string" && tierOrder.includes(value as PlanTier);
}

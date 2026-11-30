import { createFileRoute } from "@tanstack/react-router";
import { getRailwayClient } from "@/lib/railway.server";
import {
  completeBillingAttempt,
  findPaystackAttempt,
  isPlanTier,
  isValidPaystackSignature,
} from "@/lib/billing.server";

async function handlePaystackWebhook({ request }: { request: Request }) {
  const rawBody = await request.text();
  if (
    !isValidPaystackSignature(
      rawBody,
      request.headers.get("x-paystack-signature"),
    )
  )
    return Response.json({ error: "Invalid signature" }, { status: 401 });

  try {
    const event = JSON.parse(rawBody) as {
      event?: string;
      data?: {
        reference?: string;
        amount?: number;
        subscription_code?: string;
        subscription?: string | { subscription_code?: string };
        customer?: { email?: string };
        metadata?: { attempt_id?: string; plan_tier?: string };
      };
    };
    const data = event.data;
    if (event.event === "subscription.create") {
      const subscription = data?.subscription;
      const code =
        data?.subscription_code ??
        (typeof subscription === "string"
          ? subscription
          : subscription?.subscription_code);
      const email = data?.customer?.email?.trim().toLowerCase();
      if (code && email) {
        await getRailwayClient()`
          update dealers d set paystack_subscription_code = ${code}, billing_provider = 'paystack'
          where exists (
            select 1 from workers w where w.dealer_id = d.id
              and w.workspace_role = 'OWNER' and lower(w.email) = ${email}
          )
        `;
      }
      return Response.json({ received: true });
    }

    if (event.event !== "charge.success" || !data?.reference)
        return Response.json({ received: true });

    let attempt = await findPaystackAttempt(data.reference);
    if (!attempt && data.metadata?.attempt_id) {
      const [byId] = await getRailwayClient()<
        {
          id: string;
          amount_kes: string;
        }[]
      >`
        update billing_payment_attempts
        set provider_reference = ${data.reference}
        where id = ${data.metadata.attempt_id} and provider = 'paystack'
          and status = 'pending'
        returning id, amount_kes::text
      `;
      attempt = byId;
    }
    if (!attempt) {
      const subscription = data.subscription;
      const subscriptionCode =
        typeof subscription === "string"
          ? subscription
          : subscription?.subscription_code;
      if (!subscriptionCode) return Response.json({ received: true });
      const [yard] = await getRailwayClient()<
        {
          id: string;
          plan_tier: "growth" | "pro" | "enterprise";
          amount_kes: number;
        }[]
      >`
        select d.id, d.plan_tier,
          case d.plan_tier
            when 'growth' then 8500
            when 'pro' then 14000 when 'enterprise' then 22000 end as amount_kes
        from dealers d where d.paystack_subscription_code = ${subscriptionCode}
      `;
      if (
        !yard ||
        !isPlanTier(yard.plan_tier) ||
        data.amount !== yard.amount_kes * 100
      )
        return Response.json({ received: true });
      const [created] = await getRailwayClient()<
        { id: string; amount_kes: string }[]
      >`
        insert into billing_payment_attempts (
          yard_id, provider, provider_reference, plan_tier, amount_kes
        ) values (
          ${yard.id}, 'paystack', ${data.reference}, ${yard.plan_tier}, ${yard.amount_kes}
        ) on conflict (provider_reference) do nothing
        returning id, amount_kes::text
      `;
      attempt = created ?? (await findPaystackAttempt(data.reference));
    }
    if (!attempt) return Response.json({ received: true });
    const amountKsh = typeof data.amount === "number" ? data.amount / 100 : NaN;
    await completeBillingAttempt({
      provider: "paystack",
      attemptId: attempt.id,
      providerReference: data.reference,
      amountKsh,
    });
    return Response.json({ received: true });
  } catch (error) {
    console.error("Paystack billing webhook processing failed", error);
    return Response.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}

export const Route = createFileRoute("/api/webhooks/paystack")({
  server: { handlers: { POST: handlePaystackWebhook } },
});

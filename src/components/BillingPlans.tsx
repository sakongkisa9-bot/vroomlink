import { Check } from "lucide-react";
import { BILLING_PLANS, type PlanTier } from "@/lib/billing-plans";

export function BillingPlans({
  currentTier,
  onSelect,
  activePeriodEnd,
}: {
  currentTier?: PlanTier;
  onSelect?: (tier: PlanTier) => void;
  activePeriodEnd?: string | null;
}) {
  const activeUntil = activePeriodEnd
    ? new Intl.DateTimeFormat("en-KE", {
        dateStyle: "medium",
        timeZone: "Africa/Nairobi",
      }).format(new Date(activePeriodEnd))
    : null;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {BILLING_PLANS.map((plan) => (
        <article
          key={plan.tier}
          className={`relative flex min-w-0 flex-col border bg-white p-5 ${plan.badge ? "border-teal-700 ring-1 ring-teal-700" : "border-slate-200"}`}
        >
          {plan.badge && (
            <span className="absolute right-3 top-3 bg-teal-700 px-2 py-1 text-[10px] font-bold uppercase text-white">
              {plan.badge}
            </span>
          )}
          <div className={plan.badge ? "pr-24" : ""}>
            <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
            {currentTier === plan.tier && (
              <p className="mt-1 text-xs font-semibold text-teal-800">
                Current plan
              </p>
            )}
          </div>
          <p className="mt-5 text-2xl font-bold text-slate-950">
            KSh {plan.monthlyKsh.toLocaleString("en-KE")}
            <span className="text-sm font-medium text-slate-500"> / mo</span>
          </p>
          <p className="mt-1 text-sm text-slate-600">
            + KSh {plan.setupKsh.toLocaleString("en-KE")} one-time setup
          </p>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            {plan.onboardingSummary}
          </p>
          <ul className="mt-5 flex-1 space-y-3 border-t border-slate-200 pt-4 text-sm text-slate-700">
            {plan.features.map((feature) => (
              <li key={feature} className="flex gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          {onSelect && (
            <button
              type="button"
              onClick={() => onSelect(plan.tier)}
              disabled={Boolean(activeUntil && currentTier === plan.tier)}
              className={`mt-5 min-h-10 w-full px-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60 ${plan.badge ? "bg-teal-700 text-white hover:bg-teal-800" : "border border-slate-300 text-slate-800 hover:bg-slate-50"}`}
            >
              {activeUntil && currentTier === plan.tier
                ? `Active until ${activeUntil} — Renewal opens when your current period ends`
                : currentTier === plan.tier
                  ? "Renew this plan"
                  : plan.tier === "enterprise"
                    ? "Request Enterprise Activation"
                  : "Choose plan"}
            </button>
          )}
        </article>
      ))}
    </div>
  );
}

import { Download, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  BILLING_PLANS,
  calculateCheckoutBreakdown,
  type PlanTier,
} from "@/lib/billing-plans";
import {
  cancelScheduledBillingDowngrade,
  getBillingDashboard,
  startBillingCheckout,
  submitEnterpriseActivationRequest,
} from "@/lib/billing.functions";
import { BillingPlans } from "./BillingPlans";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

type BillingDashboard = Awaited<ReturnType<typeof getBillingDashboard>>;
type PaymentMethod = "mpesa" | "paystack";

function formatDate(value: string | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeZone: "Africa/Nairobi",
  }).format(new Date(value));
}

function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("0")) return `254${digits.slice(1, 10)}`;
  if (digits.startsWith("254")) return digits.slice(0, 12);
  return digits.startsWith("7") || digits.startsWith("1")
    ? `254${digits.slice(0, 9)}`
    : digits.slice(0, 12);
}

function csvCell(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

export function BillingPanel({
  paymentOnly = false,
}: {
  paymentOnly?: boolean;
}) {
  const loadBilling = useServerFn(getBillingDashboard);
  const beginCheckout = useServerFn(startBillingCheckout);
  const requestEnterpriseActivation = useServerFn(
    submitEnterpriseActivationRequest,
  );
  const cancelDowngrade = useServerFn(cancelScheduledBillingDowngrade);
  const [dashboard, setDashboard] = useState<BillingDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTier, setSelectedTier] = useState<PlanTier | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("mpesa");
  const [phone, setPhone] = useState("");
  const [sandboxPayment, setSandboxPayment] = useState<{
    checkoutRequestId: string;
    amountKsh: number;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [customDomain, setCustomDomain] = useState("");
  const [simulating, setSimulating] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      setDashboard(await loadBilling());
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load billing details.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    void loadBilling()
      .then((result) => {
        if (active) {
          setDashboard(result);
        }
      })
      .catch((error: unknown) => {
        if (active)
          toast.error(
            error instanceof Error
              ? error.message
              : "Could not load billing details.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [loadBilling]);

  useEffect(() => {
    if (!paymentOnly) return;
    let active = true;
    const interval = window.setInterval(() => {
      void loadBilling()
        .then((latest) => {
          if (!active) return;
          setDashboard(latest);
          if (
            latest.subscription_status === "active" &&
            latest.current_period_end &&
            new Date(latest.current_period_end).getTime() > Date.now()
          ) {
            window.location.reload();
          }
        })
        .catch((error: unknown) => {
          if (active) {
            window.clearInterval(interval);
            toast.error(
              error instanceof Error
                ? error.message
                : "Could not check the payment status.",
            );
          }
        });
    }, 10000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [loadBilling, paymentOnly]);

  const graceDaysLeft = dashboard?.current_period_end
    ? Math.ceil(
        (new Date(dashboard.current_period_end).getTime() +
          3 * 86400000 -
          Date.now()) /
          86400000,
      )
    : 0;
  const inGrace = Boolean(
    dashboard?.current_period_end &&
    new Date(dashboard.current_period_end).getTime() < Date.now() &&
    graceDaysLeft > 0,
  );
  async function chooseTier(tier: PlanTier) {
    if (!dashboard) return;
    setMethod("mpesa");
    setSelectedTier(tier);
  }

  async function submitEnterpriseRequest() {
    if (!customDomain.trim()) {
      toast.error("Enter the custom domain for your Enterprise activation.");
      return;
    }
    setSubmittingRequest(true);
    try {
      await requestEnterpriseActivation({
        data: { customDomain: customDomain.trim() },
      });
      toast.success(
        "Enterprise activation request submitted. A developer will review it.",
      );
      setCustomDomain("");
      setSelectedTier(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit the Enterprise activation request.",
      );
    } finally {
      setSubmittingRequest(false);
    }
  }

  async function submitCheckout() {
    if (!selectedTier) return;
    if (method === "mpesa" && !phone) {
      toast.error("Enter the M-Pesa phone number for the STK prompt.");
      return;
    }
    if (selectedTier === "enterprise" && !customDomain.trim()) {
      toast.error("Enter the custom domain for your Enterprise activation.");
      return;
    }
    setSubmitting(true);
    setSandboxPayment(null);
    try {
      const result = await beginCheckout({
        data: {
          planTier: selectedTier,
          provider: method,
          ...(selectedTier === "enterprise"
            ? { customDomain: customDomain.trim() }
            : {}),
          ...(method === "mpesa" ? { phone } : {}),
        },
      });
      if (result.provider === "paystack") {
        window.location.assign(result.authorizationUrl);
        return;
      }
      toast.success(result.message);
      setPhone("");
      if (result.sandboxSimulationEnabled) {
        setSandboxPayment({
          checkoutRequestId: result.checkoutRequestId,
          amountKsh: result.amountKsh,
        });
      } else {
        setSelectedTier(null);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not start checkout.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function simulateSandboxPayment() {
    if (!sandboxPayment || simulating) return;
    setSimulating(true);
    try {
      const response = await fetch("/api/webhooks/mpesa", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-vroomlink-sandbox-simulation": "1",
        },
        body: JSON.stringify({
          Body: {
            stkCallback: {
              CheckoutRequestID: sandboxPayment.checkoutRequestId,
              ResultCode: 0,
              ResultDesc: "The service request is processed successfully.",
              CallbackMetadata: {
                Item: [
                  { Name: "Amount", Value: sandboxPayment.amountKsh },
                  { Name: "MpesaReceiptNumber", Value: `SBX${Date.now()}` },
                  {
                    Name: "TransactionDate",
                    Value: Number(
                      new Date().toISOString().replace(/\D/g, "").slice(0, 14),
                    ),
                  },
                ],
              },
            },
          },
        }),
      });
      if (!response.ok)
        throw new Error(
          "The sandbox payment simulation could not be processed.",
        );
      toast.success(
        selectedTier === "enterprise"
          ? "Sandbox payment confirmed. Your Enterprise activation request is pending developer approval."
          : "Sandbox payment confirmed. Your yard is being unlocked.",
      );
      window.location.assign("/dealer");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not simulate the sandbox payment.",
      );
    } finally {
      setSimulating(false);
    }
  }

  function downloadInvoices() {
    if (!dashboard) return;
    const headers = [
      "Invoice Number",
      "Plan Tier",
      "Amount KES",
      "Payment Method",
      "Reference",
      "Status",
      "Period Start",
      "Period End",
      "Created At",
    ];
    const rows = dashboard.invoices.map((invoice) => [
      invoice.invoice_number,
      invoice.plan_tier,
      invoice.amount_kes,
      invoice.payment_method,
      invoice.transaction_reference,
      invoice.status,
      invoice.period_start,
      invoice.period_end,
      invoice.created_at,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "vroomlink-billing-invoices.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading)
    return (
      <p className="py-8 text-sm text-muted-foreground">
        Loading billing details…
      </p>
    );
  if (!dashboard)
    return (
      <p className="py-8 text-sm text-muted-foreground">
        Billing details are unavailable for this account.
      </p>
    );

  const currentPlan = BILLING_PLANS.find(
    (plan) => plan.tier === dashboard.plan_tier,
  );
  const activePeriodEnd =
    dashboard.subscription_status === "active" &&
    dashboard.current_period_end &&
    new Date(dashboard.current_period_end).getTime() > Date.now()
      ? dashboard.current_period_end
      : null;
  const selectedPlan = BILLING_PLANS.find((plan) => plan.tier === selectedTier);
  const checkoutBreakdown = selectedTier
    ? calculateCheckoutBreakdown(
        selectedTier,
        dashboard.setup_deposit_paid_kes,
        dashboard.setup_fee_paid,
      )
    : null;

  return (
    <div className="space-y-8">
      {paymentOnly ? (
        <div className="space-y-3">
          <p>
            Renew your current plan or choose another tier to restore workspace
            access.
          </p>
          <p className="text-sm text-slate-600">
            Select one of the active plans below. Growth includes up to 35
            active vehicles; Pro Yard and Enterprise include unlimited stock.
          </p>
          <BillingPlans
            currentTier={dashboard.plan_tier}
            activePeriodEnd={activePeriodEnd}
            onSelect={(tier) => {
              setMethod("mpesa");
              setSelectedTier(tier);
            }}
          />
        </div>
      ) : (
        <>
          {inGrace && (
            <section
              role="status"
              className="border-l-4 border-amber-500 bg-amber-50 p-4 text-sm text-amber-950"
            >
              <p className="font-bold">Subscription payment is overdue</p>
              <p className="mt-1">
                Staff dashboards will be locked after the 3-day grace period.{" "}
                {graceDaysLeft} {graceDaysLeft === 1 ? "day" : "days"} remain.
              </p>
            </section>
          )}
          {dashboard.subscription_status === "suspended" && (
            <section
              role="status"
              className="border-l-4 border-red-600 bg-red-50 p-4 text-sm text-red-950"
            >
              <p className="font-bold">Staff access is suspended</p>
              <p className="mt-1">
                Complete a payment to reactivate your subscription and staff
                dashboards.
              </p>
            </section>
          )}

          <section className="grid gap-4 border-b border-slate-200 pb-6 sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">
                Current plan
              </p>
              <p className="mt-1 text-lg font-bold">{currentPlan?.name}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">
                Subscription status
              </p>
              <p className="mt-1 text-lg font-bold capitalize">
                {dashboard.subscription_status.replace("_", " ")}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-500">
                Current period ends
              </p>
              <p className="mt-1 text-lg font-bold">
                {formatDate(dashboard.current_period_end)}
              </p>
            </div>
          </section>

          {dashboard.scheduled_plan_tier && (
            <section className="flex flex-wrap items-center justify-between gap-3 border border-amber-300 bg-amber-50 p-4 text-sm">
              <p>
                Downgrade to{" "}
                <strong>
                  {
                    BILLING_PLANS.find(
                      (plan) => plan.tier === dashboard.scheduled_plan_tier,
                    )?.name
                  }
                </strong>{" "}
                scheduled for {formatDate(dashboard.current_period_end)}.
              </p>
              <button
                type="button"
                className="border border-slate-400 px-3 py-2 font-semibold"
                onClick={async () => {
                  try {
                    await cancelDowngrade();
                    toast.success("Scheduled downgrade cancelled.");
                    await refresh();
                  } catch (error) {
                    toast.error(
                      error instanceof Error
                        ? error.message
                        : "Could not cancel the downgrade.",
                    );
                  }
                }}
              >
                Cancel downgrade
              </button>
            </section>
          )}

          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold">Plans and pricing</h2>
              <p className="mt-1 text-sm text-slate-600">
                Active vehicles: {dashboard.counts.active_vehicles} · Managers:{" "}
                {dashboard.counts.managers} · Salespeople:{" "}
                {dashboard.counts.salespeople} · Brokers:{" "}
                {dashboard.counts.brokers}
              </p>
            </div>
            <BillingPlans
              currentTier={dashboard.plan_tier}
              activePeriodEnd={activePeriodEnd}
              onSelect={(tier) => void chooseTier(tier)}
            />
          </section>

          <section className="print:break-before-page">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Billing &amp; invoices</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {dashboard.invoices.length} recent invoices
                </p>
              </div>
              <div className="flex gap-2 print:hidden">
                <button
                  type="button"
                  title="Download invoice history as CSV"
                  onClick={downloadInvoices}
                  className="inline-flex h-9 items-center gap-2 border border-slate-300 px-3 text-sm font-semibold"
                >
                  <Download className="h-4 w-4" /> Download
                </button>
                <button
                  type="button"
                  title="Print invoice history"
                  onClick={() => window.print()}
                  className="inline-flex h-9 items-center gap-2 border border-slate-300 px-3 text-sm font-semibold"
                >
                  <Printer className="h-4 w-4" /> Print
                </button>
              </div>
            </div>
            <div className="overflow-x-auto border border-slate-200">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-3">Invoice</th>
                    <th className="px-3 py-3">Date</th>
                    <th className="px-3 py-3">Plan</th>
                    <th className="px-3 py-3">Amount</th>
                    <th className="px-3 py-3">Method / reference</th>
                    <th className="px-3 py-3">Period</th>
                    <th className="px-3 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.invoices.length === 0 ? (
                    <tr>
                      <td
                        className="px-3 py-6 text-center text-slate-500"
                        colSpan={7}
                      >
                        No invoices yet.
                      </td>
                    </tr>
                  ) : (
                    dashboard.invoices.map((invoice) => (
                      <tr
                        key={invoice.id}
                        className="border-t border-slate-200"
                      >
                        <td className="px-3 py-3 font-semibold">
                          {invoice.invoice_number}
                        </td>
                        <td className="px-3 py-3">
                          {formatDate(invoice.created_at)}
                        </td>
                        <td className="px-3 py-3 capitalize">
                          {invoice.plan_tier}
                        </td>
                        <td className="px-3 py-3">
                          KSh{" "}
                          {Number(invoice.amount_kes).toLocaleString("en-KE")}
                        </td>
                        <td className="px-3 py-3">
                          <span className="capitalize">
                            {invoice.payment_method}
                          </span>
                          <br />
                          <span className="text-xs text-slate-500">
                            {invoice.transaction_reference}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          {formatDate(invoice.period_start)} –{" "}
                          {formatDate(invoice.period_end)}
                        </td>
                        <td className="px-3 py-3 capitalize">
                          {invoice.status}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <Dialog
        open={selectedTier !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedTier(null);
            setSandboxPayment(null);
            setCustomDomain("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Checkout ·{" "}
              {BILLING_PLANS.find((plan) => plan.tier === selectedTier)?.name}
            </DialogTitle>
            <DialogDescription>
              Choose how you would like to pay. Your plan and charge are
              verified on the server.
            </DialogDescription>
          </DialogHeader>
          {selectedTier && selectedPlan && (
            <div className="space-y-4">
              {selectedTier === "enterprise" && (
                <label className="block space-y-1 text-sm font-semibold">
                  Desired custom domain
                  <input
                    value={customDomain}
                    onChange={(event) =>
                      setCustomDomain(event.target.value)
                    }
                    maxLength={253}
                    placeholder="www.youryard.co.ke"
                    className="h-10 w-full border border-slate-300 px-3 font-normal"
                  />
                  <span className="block text-xs font-normal text-slate-500">
                    A developer will verify the domain and activate Enterprise.
                  </span>
                </label>
              )}
              {selectedPlan && (
                <div className="rounded-lg border bg-muted/40 p-3 text-sm">
                  <p>
                    Setup Fee (KSh{" "}
                    {checkoutBreakdown?.setupFeeKes.toLocaleString("en-KE")}) -
                    Deposit Paid (KSh{" "}
                    {checkoutBreakdown?.depositPaidKes.toLocaleString("en-KE")})
                    = Remaining Setup (KSh{" "}
                    {checkoutBreakdown?.remainingSetupKes.toLocaleString(
                      "en-KE",
                    )}
                    ) + First Month (KSh{" "}
                    {checkoutBreakdown?.firstMonthKes.toLocaleString("en-KE")})
                  </p>
                  <p className="mt-1 font-bold">
                    Total due today: KSh{" "}
                    {checkoutBreakdown?.totalDueTodayKes.toLocaleString(
                      "en-KE",
                    )}
                  </p>
                </div>
              )}
              <Tabs
                value={method}
                onValueChange={(value) => setMethod(value as PaymentMethod)}
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="mpesa">M-Pesa</TabsTrigger>
                  <TabsTrigger value="paystack">Card (Paystack)</TabsTrigger>
                </TabsList>
                <TabsContent value="mpesa" className="space-y-3 pt-3">
                  <label className="block space-y-1 text-sm font-semibold">
                    M-Pesa phone number
                    <input
                      value={phone}
                      onChange={(event) =>
                        setPhone(formatPhone(event.target.value))
                      }
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="254712345678"
                      className="h-10 w-full border border-slate-300 px-3 font-normal"
                    />
                  </label>
                  <p className="text-xs text-slate-500">
                    The STK prompt will be sent to this number.
                  </p>
                </TabsContent>
                <TabsContent
                  value="paystack"
                  className="pt-3 text-sm text-slate-600"
                >
                  <p>Pay securely by card through Paystack.</p>
                </TabsContent>
              </Tabs>
              {sandboxPayment && (
                <div className="space-y-3 border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
                  <p>
                    STK push sent. Confirm it on your phone, or use the sandbox
                    test action below.
                  </p>
                  <button
                    type="button"
                    disabled={simulating}
                    onClick={() => void simulateSandboxPayment()}
                    className="min-h-10 w-full border border-amber-700 px-3 font-bold hover:bg-amber-100 disabled:opacity-50"
                  >
                    {simulating
                      ? "Confirming test payment…"
                      : "Simulate Sandbox M-Pesa Payment (Test)"}
                  </button>
                </div>
              )}
              <div className="border-t border-slate-200 pt-4">
                {selectedTier === "enterprise" && (
                  <button
                    type="button"
                    disabled={submittingRequest}
                    onClick={() => void submitEnterpriseRequest()}
                    className="mb-3 h-11 w-full border border-slate-300 px-4 font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {submittingRequest
                      ? "Submitting request…"
                      : "Submit activation request"}
                  </button>
                )}
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void submitCheckout()}
                  className="h-11 w-full bg-teal-700 px-4 font-bold text-white hover:bg-teal-800 disabled:opacity-50"
                >
                  {submitting
                    ? "Starting checkout…"
                    : method === "mpesa"
                      ? "Send M-Pesa prompt"
                      : "Continue to Paystack"}
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

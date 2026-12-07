import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { getDealerDashboard } from "@/lib/railway-admin.functions";
import { reviewVehicleDeal } from "@/lib/railway-admin.functions";
import {
  DEAL_STATUS_LABEL,
  DEAL_STATUS_STYLE,
  PAYMENT_METHOD_LABEL,
  isOpenDeal,
} from "@/lib/deals";
import { formatKsh } from "@/lib/format";

type Deal = Awaited<ReturnType<typeof getDealerDashboard>>["deals"][number];

function StatusPill({ status }: { status: Deal["status"] }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${DEAL_STATUS_STYLE[status]}`}
    >
      {DEAL_STATUS_LABEL[status]}
    </span>
  );
}

/** Broker leads and salesperson deals awaiting an owner or manager decision. */
export function DealsQueue({
  deals,
  onChanged,
}: {
  deals: Deal[];
  onChanged: () => void;
}) {
  const review = useServerFn(reviewVehicleDeal);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<Deal | null>(null);
  const [reason, setReason] = useState("");
  const [completingLead, setCompletingLead] = useState<Deal | null>(null);
  const [completionPrice, setCompletionPrice] = useState("");
  const open = deals.filter((deal) => isOpenDeal(deal.status));
  const decided = deals.filter((deal) => !isOpenDeal(deal.status)).slice(0, 15);

  async function act(
    deal: Deal,
    action: "verify_deposit" | "approve" | "reject",
    rejectReason: string | null = null,
    agreedPrice?: number,
  ) {
    setBusyId(deal.id);
    try {
      await review({
        data: {
          dealId: deal.id,
          action,
          reason: rejectReason,
          ...(agreedPrice === undefined ? {} : { agreedPrice }),
        },
      });
      toast.success(
        action === "approve"
          ? "Deal approved and sale recorded."
          : action === "verify_deposit"
            ? "Deposit marked as verified."
            : "Deal rejected.",
      );
      setRejecting(null);
      setCompletingLead(null);
      setReason("");
      setCompletionPrice("");
      onChanged();
    } catch (error) {
      console.error("Could not review deal", error);
      toast.error(
        error instanceof Error ? error.message : "Could not update the deal.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-xl font-semibold">
          Incoming Leads &amp; Pending Deals
        </h2>
        <p className="text-sm text-muted-foreground">
          Broker leads and salesperson deals appear here together. Update their
          status or record a completed sale.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {open.map((deal) => {
            const list = Number(deal.list_price);
            const agreed = Number(deal.agreed_price);
            const discount = list - agreed;
            return (
              <article
                key={deal.id}
                className="space-y-3 rounded-2xl border bg-card p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">
                      {deal.year} {deal.brand} {deal.model}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Submitted by{" "}
                      {deal.source === "broker"
                        ? `Broker ${deal.broker_name ?? ""}`.trim()
                        : `Salesperson ${deal.salesperson_name ?? ""}`.trim()}{" "}
                      · {new Date(deal.created_at).toLocaleDateString("en-KE")}
                    </p>
                  </div>
                  <StatusPill status={deal.status} />
                </div>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">Client</dt>
                    <dd className="font-medium">{deal.client_name}</dd>
                    <dd className="text-xs">{deal.client_phone}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Payment</dt>
                    <dd className="font-medium">
                      {deal.payment_method
                        ? PAYMENT_METHOD_LABEL[deal.payment_method]
                        : "To be agreed"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">
                      Agreed price
                    </dt>
                    <dd className="font-semibold text-primary">
                      {deal.agreed_price ? formatKsh(agreed) : "Not agreed yet"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">
                      Listed price
                    </dt>
                    <dd>{formatKsh(list)}</dd>
                    {deal.agreed_price && discount > 0 && (
                      <dd className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                        {formatKsh(discount)} discount (
                        {((discount / list) * 100).toFixed(1)}%)
                      </dd>
                    )}
                    {deal.agreed_price && discount < 0 && (
                      <dd className="text-xs text-muted-foreground">
                        {formatKsh(-discount)} above list
                      </dd>
                    )}
                  </div>
                  {deal.source === "salesperson" && deal.broker_name && (
                    <div>
                      <dt className="text-xs text-muted-foreground">Broker</dt>
                      <dd>{deal.broker_name}</dd>
                    </div>
                  )}
                </dl>
                {!deal.is_available && (
                  <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-400">
                    Pre-order: this car is still &ldquo;{deal.stage_name}
                    &rdquo; and has not reached the yard.
                  </p>
                )}
                {deal.note && (
                  <p className="text-sm text-muted-foreground">
                    Note: {deal.note}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busyId === deal.id}
                    onClick={() => {
                      if (deal.source === "broker" && !deal.agreed_price) {
                        setCompletingLead(deal);
                        setCompletionPrice(deal.list_price);
                      } else {
                        void act(deal, "approve");
                      }
                    }}
                    className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                  >
                    {busyId === deal.id
                      ? "Working…"
                      : deal.source === "broker"
                        ? "Convert into Completed Sale"
                        : "Approve & record sale"}
                  </button>
                  {deal.status === "PENDING" && (
                    <button
                      type="button"
                      disabled={busyId === deal.id}
                      onClick={() => void act(deal, "verify_deposit")}
                      className="h-9 rounded-lg border px-3 text-sm font-semibold hover:bg-muted disabled:opacity-50"
                    >
                      Verify deposit
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === deal.id}
                    onClick={() => setRejecting(deal)}
                    className="h-9 rounded-lg border px-3 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </article>
            );
          })}
          {open.length === 0 && (
            <p className="col-span-full rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              No deals are waiting for approval.
            </p>
          )}
        </div>
      </section>

      {decided.length > 0 && (
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Recently decided</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-2 py-2 font-semibold">Vehicle</th>
                  <th className="px-2 py-2 font-semibold">Salesperson</th>
                  <th className="px-2 py-2 font-semibold">Agreed price</th>
                  <th className="px-2 py-2 font-semibold">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {decided.map((deal) => (
                  <tr key={deal.id}>
                    <td className="px-2 py-3 font-medium">
                      {deal.year} {deal.brand} {deal.model}
                    </td>
                    <td className="px-2 py-3">
                      {deal.salesperson_name ?? "—"}
                    </td>
                    <td className="px-2 py-3">
                      {formatKsh(Number(deal.agreed_price))}
                    </td>
                    <td className="px-2 py-3">
                      <StatusPill status={deal.status} />
                      {deal.rejection_reason && (
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {deal.rejection_reason}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Dialog
        open={rejecting !== null}
        onOpenChange={(next) => {
          if (!next) {
            setRejecting(null);
            setReason("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject this deal?</DialogTitle>
            <DialogDescription>
              {rejecting
                ? `${rejecting.year} ${rejecting.brand} ${rejecting.model} for ${rejecting.client_name}. The salesperson will see your reason.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <label className="space-y-1.5 text-sm font-medium">
            Reason (optional)
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={300}
              placeholder="e.g. Discount too deep, deposit not received"
              className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
            />
          </label>
          <button
            type="button"
            disabled={busyId !== null}
            onClick={() =>
              rejecting && void act(rejecting, "reject", reason.trim() || null)
            }
            className="h-10 rounded-lg bg-destructive px-4 text-sm font-semibold text-destructive-foreground disabled:opacity-50"
          >
            {busyId ? "Rejecting…" : "Reject deal"}
          </button>
        </DialogContent>
      </Dialog>
      <Dialog
        open={completingLead !== null}
        onOpenChange={(next) => {
          if (!next) {
            setCompletingLead(null);
            setCompletionPrice("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Convert broker lead into a completed sale</DialogTitle>
            <DialogDescription>
              {completingLead
                ? `${completingLead.year} ${completingLead.brand} ${completingLead.model} for ${completingLead.client_name}. Confirm the final sale price.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (completingLead)
                void act(
                  completingLead,
                  "approve",
                  null,
                  Number(completionPrice),
                );
            }}
            className="space-y-4"
          >
            <label className="block space-y-1.5 text-sm font-medium">
              Final sale price (KSh)
              <input
                type="number"
                min="1"
                step="1"
                required
                value={completionPrice}
                onChange={(event) => setCompletionPrice(event.target.value)}
                className="h-10 w-full rounded-lg border bg-background px-3 font-normal"
              />
            </label>
            <button
              type="submit"
              disabled={busyId !== null || !completionPrice}
              className="h-10 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {busyId ? "Recording sale…" : "Record completed sale"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

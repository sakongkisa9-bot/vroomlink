import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  MoneyInput,
  inputClass,
} from "@/components/VehicleFormControls";
import {
  createWalkInLead,
  submitVehicleDeal,
  updateWalkInLeadStatus,
  updateViewingTestDrive,
} from "@/lib/railway-admin.functions";
import type { getSalespersonDashboard } from "@/lib/railway-admin.functions";
import {
  DEAL_STATUS_LABEL,
  DEAL_STATUS_STYLE,
  LEAD_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  type DealPaymentMethod,
  type LeadStatus,
} from "@/lib/deals";
import { formatKsh } from "@/lib/format";

type Dashboard = Awaited<ReturnType<typeof getSalespersonDashboard>>;
type Car = Dashboard["cars"][number];

export type DealDraft = {
  carId?: string;
  leadId?: string;
  clientName?: string;
  clientPhone?: string;
};

const carLabel = (car: { year: number; brand: string; model: string }) =>
  `${car.year} ${car.brand} ${car.model}`;

export function DealDialog({
  draft,
  dashboard,
  onClose,
  onSubmitted,
}: {
  draft: DealDraft | null;
  dashboard: Dashboard;
  onClose: () => void;
  onSubmitted: () => void;
}) {
  return (
    <Dialog
      open={draft !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        {draft && (
          <DealForm
            draft={draft}
            dashboard={dashboard}
            onSubmitted={onSubmitted}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function DealForm({
  draft,
  dashboard,
  onSubmitted,
}: {
  draft: DealDraft;
  dashboard: Dashboard;
  onSubmitted: () => void;
}) {
  const submitDeal = useServerFn(submitVehicleDeal);
  const held = new Set(dashboard.heldCarIds);
  const ready = dashboard.cars.filter((car) => car.is_available);
  const early = dashboard.cars.filter((car) => !car.is_available);
  const firstFree =
    [...ready, ...early].find((car) => !held.has(car.id))?.id ?? "";
  const [carId, setCarId] = useState(
    draft.carId && !held.has(draft.carId) ? draft.carId : firstFree,
  );
  const selected = dashboard.cars.find((car) => car.id === carId);
  const [price, setPrice] = useState(
    selected ? String(Number(selected.selling_price)) : "",
  );
  const [busy, setBusy] = useState(false);

  function chooseCar(next: string) {
    setCarId(next);
    const car = dashboard.cars.find((item) => item.id === next);
    if (car) setPrice(String(Number(car.selling_price)));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      await submitDeal({
        data: {
          carId,
          clientName: String(form.get("clientName") ?? ""),
          clientPhone: String(form.get("clientPhone") ?? ""),
          agreedPrice: Number(price),
          paymentMethod: String(form.get("paymentMethod")) as DealPaymentMethod,
          brokerWorkerId: String(form.get("brokerWorkerId") ?? "") || null,
          note: String(form.get("note") ?? "").trim() || null,
          leadId: draft.leadId ?? null,
        },
      });
      toast.success(
        "Deal submitted. The car is on hold until a manager reviews it.",
      );
      onSubmitted();
    } catch (error) {
      console.error("Could not submit deal", error);
      toast.error(
        error instanceof Error ? error.message : "Could not submit the deal.",
      );
    } finally {
      setBusy(false);
    }
  }

  const option = (car: Car) => (
    <option key={car.id} value={car.id} disabled={held.has(car.id)}>
      {carLabel(car)}
      {held.has(car.id) ? " — on hold" : ""}
      {!car.is_available ? ` — ${car.stage_name}` : ""}
    </option>
  );

  return (
    <>
      <DialogHeader>
        <DialogTitle>Submit Deal / Request Hold</DialogTitle>
        <DialogDescription>
          Your manager verifies the payment and finalizes the sale. The car is
          put on hold for this client until then.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={(event) => void submit(event)} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Vehicle" wide>
            <select
              value={carId}
              required
              onChange={(event) => chooseCar(event.target.value)}
              className={inputClass}
            >
              {ready.length > 0 && (
                <optgroup label="In the yard">{ready.map(option)}</optgroup>
              )}
              {early.length > 0 && (
                <optgroup label="Pre-order (not yet in the yard)">
                  {early.map(option)}
                </optgroup>
              )}
            </select>
          </Field>
          <Field label="Client name">
            <input
              name="clientName"
              required
              maxLength={160}
              defaultValue={draft.clientName ?? ""}
              className={inputClass}
            />
          </Field>
          <Field label="Client phone">
            <input
              name="clientPhone"
              type="tel"
              required
              minLength={7}
              maxLength={24}
              placeholder="+254…"
              defaultValue={draft.clientPhone ?? ""}
              className={inputClass}
            />
          </Field>
          <Field
            label="Agreed price (KSh)"
            hint={
              selected
                ? `Listed at ${formatKsh(Number(selected.selling_price))}`
                : undefined
            }
          >
            <MoneyInput
              value={price}
              onValueChange={setPrice}
              required
              placeholder="0"
            />
          </Field>
          <Field label="Payment method">
            <select name="paymentMethod" required className={inputClass}>
              {(
                Object.entries(PAYMENT_METHOD_LABEL) as [
                  DealPaymentMethod,
                  string,
                ][]
              ).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Broker (if applicable)" wide>
            <select name="brokerWorkerId" className={inputClass}>
              <option value="">No broker</option>
              {dashboard.brokers.map((broker) => (
                <option key={broker.id} value={broker.id}>
                  {broker.full_name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Note for the manager (optional)" wide>
            <textarea
              name="note"
              maxLength={500}
              placeholder="e.g. Deposit sent via M-Pesa, balance on Friday"
              className="min-h-20 w-full rounded-lg border bg-background px-3 py-2 font-normal"
            />
          </Field>
        </div>
        <button
          type="submit"
          disabled={busy || !carId || !price}
          className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {busy ? "Submitting…" : "Submit Deal / Request Hold"}
        </button>
      </form>
    </>
  );
}

export function LeadsAndDeals({
  dashboard,
  onNewDeal,
  onChanged,
}: {
  dashboard: Dashboard;
  onNewDeal: (draft: DealDraft) => void;
  onChanged: () => void;
}) {
  const addLead = useServerFn(createWalkInLead);
  const setLeadStatus = useServerFn(updateWalkInLeadStatus);
  const updateTestDrive = useServerFn(updateViewingTestDrive);
  const [saving, setSaving] = useState(false);
  const [leadForm, setLeadForm] = useState(0);
  const [busyTestDriveId, setBusyTestDriveId] = useState<string | null>(null);
  const [testDriveNotes, setTestDriveNotes] = useState<Record<string, string>>({});

  async function submitLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      await addLead({
        data: {
          clientName: String(form.get("clientName") ?? ""),
          clientPhone: String(form.get("clientPhone") ?? "").trim() || null,
          carId: String(form.get("carId") ?? "") || null,
          note: String(form.get("note") ?? "").trim() || null,
        },
      });
      toast.success("Lead saved.");
      setLeadForm((current) => current + 1);
      onChanged();
    } catch (error) {
      console.error("Could not save lead", error);
      toast.error(
        error instanceof Error ? error.message : "Could not save the lead.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(leadId: string, status: LeadStatus) {
    try {
      await setLeadStatus({ data: { leadId, status } });
      onChanged();
    } catch (error) {
      console.error("Could not update lead", error);
      toast.error(
        error instanceof Error ? error.message : "Could not update the lead.",
      );
    }
  }

  async function changeTestDrive(
    requestId: string,
    action: "schedule" | "complete",
  ) {
    setBusyTestDriveId(requestId);
    try {
      await updateTestDrive({
        data: {
          requestId,
          action,
          note: testDriveNotes[requestId]?.trim() || undefined,
        },
      });
      toast.success(
        action === "schedule"
          ? "Test drive scheduled."
          : "Test drive completed.",
      );
      onChanged();
    } catch (error) {
      console.error("Could not update test drive", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update the test drive.",
      );
    } finally {
      setBusyTestDriveId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">My deals</h2>
            <p className="text-sm text-muted-foreground">
              Deals you submitted for manager approval.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNewDeal({})}
            className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
          >
            Submit a deal
          </button>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-2 py-3 font-semibold">Vehicle</th>
                <th className="px-2 py-3 font-semibold">Client</th>
                <th className="px-2 py-3 font-semibold">Agreed price</th>
                <th className="px-2 py-3 font-semibold">Payment</th>
                <th className="px-2 py-3 font-semibold">Status</th>
                <th className="px-2 py-3 font-semibold">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {dashboard.deals.map((deal) => (
                <tr key={deal.id}>
                  <td className="px-2 py-3 font-medium">{carLabel(deal)}</td>
                  <td className="px-2 py-3">
                    {deal.client_name}
                    <span className="block text-xs text-muted-foreground">
                      {deal.client_phone}
                    </span>
                  </td>
                  <td className="px-2 py-3">
                    {formatKsh(Number(deal.agreed_price))}
                  </td>
                  <td className="px-2 py-3">
                    {PAYMENT_METHOD_LABEL[deal.payment_method]}
                  </td>
                  <td className="px-2 py-3">
                    <span
                      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${DEAL_STATUS_STYLE[deal.status]}`}
                    >
                      {DEAL_STATUS_LABEL[deal.status]}
                    </span>
                    {deal.rejection_reason && (
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {deal.rejection_reason}
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-3">
                    {new Date(deal.created_at).toLocaleDateString("en-KE")}
                  </td>
                </tr>
              ))}
              {dashboard.deals.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-2 py-6 text-center text-muted-foreground"
                  >
                    You have not submitted any deals yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5 shadow-sm">
        <h2 className="text-xl font-semibold">Viewing &amp; test drives</h2>
        <p className="text-sm text-muted-foreground">
          Schedule and complete buyer test drives. Progress is shared with the broker and buyer.
        </p>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {dashboard.viewingRequests.map((request) => {
            const statusLabel =
              request.test_drive_status === "test_drive_scheduled"
                ? "Test Drive Scheduled"
                : request.test_drive_status === "test_drive_completed"
                  ? "Test Drive Completed"
                  : request.test_drive_status === "negotiating"
                    ? "Negotiating"
                    : request.test_drive_status === "closed_sold"
                      ? "Closed / Sold"
                      : request.status === "accepted"
                        ? "Viewing Accepted"
                        : request.status === "rejected"
                          ? "Declined"
                          : "Pending";
            return (
              <article key={request.id} className="space-y-3 rounded-xl border p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">
                      {request.year} {request.brand} {request.model}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {request.customer_name} · {request.customer_phone}
                    </p>
                  </div>
                  <span className="rounded-full bg-violet-500/15 px-2.5 py-1 text-xs font-semibold text-violet-700">
                    {statusLabel}
                  </span>
                </div>
                {request.test_drive_scheduled_at && (
                  <p className="text-xs text-muted-foreground">
                    Scheduled {new Date(request.test_drive_scheduled_at).toLocaleString("en-KE")}
                  </p>
                )}
                {request.preferred_date && (
                  <p className="text-xs text-muted-foreground">
                    Preferred date: {request.preferred_date}
                  </p>
                )}
                {request.test_drive_note && (
                  <p className="text-sm">Note: {request.test_drive_note}</p>
                )}
                <textarea
                  value={testDriveNotes[request.id] ?? ""}
                  onChange={(event) =>
                    setTestDriveNotes((current) => ({
                      ...current,
                      [request.id]: event.target.value,
                    }))
                  }
                  maxLength={500}
                  placeholder="Optional quick note"
                  className="min-h-16 w-full rounded-lg border bg-background px-3 py-2 text-sm"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyTestDriveId === request.id}
                    onClick={() => void changeTestDrive(request.id, "schedule")}
                    className="h-9 rounded-lg border px-3 text-sm font-semibold hover:bg-muted disabled:opacity-50"
                  >
                    Start / Schedule Test Drive
                  </button>
                  <button
                    type="button"
                    disabled={busyTestDriveId === request.id}
                    onClick={() => void changeTestDrive(request.id, "complete")}
                    className="h-9 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                  >
                    Complete Test Drive
                  </button>
                  <button
                    type="button"
                    disabled={busyTestDriveId === request.id}
                    onClick={async () => {
                      setBusyTestDriveId(request.id);
                      try {
                        await updateTestDrive({
                          data: {
                            requestId: request.id,
                            action: "negotiating",
                            note: testDriveNotes[request.id]?.trim() || undefined,
                          },
                        });
                        toast.success("Lead marked as negotiating.");
                        onChanged();
                      } catch (error) {
                        toast.error(
                          error instanceof Error
                            ? error.message
                            : "Could not update the lead.",
                        );
                      } finally {
                        setBusyTestDriveId(null);
                      }
                    }}
                    className="h-9 rounded-lg border px-3 text-sm font-semibold hover:bg-muted disabled:opacity-50"
                  >
                    Negotiating
                  </button>
                  <button
                    type="button"
                    disabled={busyTestDriveId === request.id}
                    onClick={async () => {
                      setBusyTestDriveId(request.id);
                      try {
                        await updateTestDrive({
                          data: {
                            requestId: request.id,
                            action: "closed",
                            note: testDriveNotes[request.id]?.trim() || undefined,
                          },
                        });
                        toast.success("Lead marked as closed / sold.");
                        onChanged();
                      } catch (error) {
                        toast.error(
                          error instanceof Error
                            ? error.message
                            : "Could not update the lead.",
                        );
                      } finally {
                        setBusyTestDriveId(null);
                      }
                    }}
                    className="h-9 rounded-lg border px-3 text-sm font-semibold hover:bg-muted disabled:opacity-50"
                  >
                    Closed / Sold
                  </button>
                </div>
              </article>
            );
          })}
          {dashboard.viewingRequests.length === 0 && (
            <p className="col-span-full rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              No viewing requests need test-drive tracking.
            </p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5 shadow-sm">
        <h2 className="text-xl font-semibold">Walk-in leads</h2>
        <p className="text-sm text-muted-foreground">
          Buyers you are following up. Turn a lead into a deal when they agree
          on a price.
        </p>
        <form
          key={leadForm}
          onSubmit={(event) => void submitLead(event)}
          className="mt-4 grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2"
        >
          <Field label="Client name">
            <input
              name="clientName"
              required
              maxLength={160}
              className={inputClass}
            />
          </Field>
          <Field label="Phone (optional)">
            <input
              name="clientPhone"
              type="tel"
              minLength={7}
              maxLength={24}
              className={inputClass}
            />
          </Field>
          <Field label="Interested in (optional)">
            <select name="carId" className={inputClass}>
              <option value="">Not decided</option>
              {dashboard.cars.map((car) => (
                <option key={car.id} value={car.id}>
                  {carLabel(car)}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Note (optional)">
            <input name="note" maxLength={500} className={inputClass} />
          </Field>
          <button
            type="submit"
            disabled={saving}
            className="h-10 rounded-lg border bg-background px-4 text-sm font-semibold hover:bg-muted disabled:opacity-50 sm:col-span-2 sm:w-fit"
          >
            {saving ? "Saving…" : "Add lead"}
          </button>
        </form>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {dashboard.leads.map((lead) => {
            const interested = lead.brand
              ? carLabel({
                  year: lead.year ?? 0,
                  brand: lead.brand,
                  model: lead.model ?? "",
                })
              : null;
            return (
              <article
                key={lead.id}
                className="space-y-2 rounded-xl border p-4 text-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{lead.client_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {lead.client_phone ?? "No phone"}
                      {interested ? ` · ${interested}` : ""}
                    </p>
                  </div>
                  <select
                    aria-label={`Status for ${lead.client_name}`}
                    value={lead.status}
                    onChange={(event) =>
                      void changeStatus(
                        lead.id,
                        event.target.value as LeadStatus,
                      )
                    }
                    className="h-8 rounded-lg border bg-background px-2 text-xs"
                  >
                    {(
                      Object.entries(LEAD_STATUS_LABEL) as [
                        LeadStatus,
                        string,
                      ][]
                    ).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                {lead.note && (
                  <p className="text-muted-foreground">{lead.note}</p>
                )}
                {lead.status !== "CONVERTED" && lead.status !== "LOST" && (
                  <button
                    type="button"
                    onClick={() =>
                      onNewDeal({
                        leadId: lead.id,
                        clientName: lead.client_name,
                        ...(lead.car_id ? { carId: lead.car_id } : {}),
                        ...(lead.client_phone
                          ? { clientPhone: lead.client_phone }
                          : {}),
                      })
                    }
                    className="rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                  >
                    Make a deal
                  </button>
                )}
              </article>
            );
          })}
          {dashboard.leads.length === 0 && (
            <p className="col-span-full rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              No walk-in leads yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

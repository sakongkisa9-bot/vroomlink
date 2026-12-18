import { useEffect, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authClient } from "@/integrations/auth-client";
import { getPublicBuyerGarage } from "@/lib/catalog.functions";

type Garage = Awaited<ReturnType<typeof getPublicBuyerGarage>>;

export function BuyerGarageDialog({
  yardSlug,
  open,
  onOpenChange,
}: {
  yardSlug: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: session } = authClient.useSession();
  const loadGarage = useServerFn(getPublicBuyerGarage);
  const [identifier, setIdentifier] = useState("");
  const [garage, setGarage] = useState<Garage | null>(null);
  const [loading, setLoading] = useState(false);

  async function load(value: string) {
    const normalized = value.trim();
    if (!normalized) return;
    setLoading(true);
    try {
      const result = await loadGarage({
        data: { yardSlug, identifier: normalized },
      });
      setGarage(result);
      setIdentifier(normalized);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load your garage.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!open || !session?.user.email) return;
    void load(session.user.email);
  }, [open, session?.user.email, yardSlug]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void load(identifier);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>My Garage &amp; Requests</DialogTitle>
          <DialogDescription>
            Look up your saved progress by the registered phone number or email
            address.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex gap-2">
          <input
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            required
            placeholder="Registered phone or email"
            className="h-11 flex-1 rounded-lg border px-3"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {loading ? "Loading…" : "Find my requests"}
          </button>
        </form>

        {garage && (
          <div className="space-y-6">
            <section className="rounded-xl border p-4">
              <h3 className="font-semibold">Buyer Registration Status</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {garage.registration
                  ? `${garage.registration.full_name} — ${
                      garage.registration.status === "pending_approval"
                        ? "Pending approval"
                        : garage.registration.status === "approved"
                          ? "Approved ✓"
                          : "Converted to sale"
                    }`
                  : "No buyer registration found for this identifier."}
              </p>
            </section>

            <section>
              <h3 className="font-semibold">Viewing Requests</h3>
              <div className="mt-3 grid gap-3">
                {garage.viewingRequests.map((request) => (
                  <article
                    key={request.id}
                    className="rounded-xl border p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{request.vehicle_name}</p>
                        <p className="text-xs text-muted-foreground">
                          Submitted {new Date(request.created_at).toLocaleString()}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          request.test_drive_status === "test_drive_completed" ||
                          request.test_drive_status === "closed_sold"
                            ? "bg-emerald-500/15 text-emerald-700"
                            : request.test_drive_status === "test_drive_scheduled"
                              ? "bg-violet-500/15 text-violet-700"
                              : request.status === "accepted"
                                ? "bg-emerald-500/15 text-emerald-700"
                                : request.status === "rejected"
                                  ? "bg-destructive/15 text-destructive"
                                  : "bg-amber-500/15 text-amber-700"
                        }`}
                      >
                        {request.test_drive_status === "test_drive_scheduled"
                          ? "Test Drive Scheduled"
                          : request.test_drive_status === "test_drive_completed"
                            ? "Test Drive Completed"
                            : request.test_drive_status === "negotiating"
                              ? "Negotiating"
                              : request.test_drive_status === "closed_sold"
                                ? "Closed / Sold"
                                : request.status === "accepted"
                                  ? "Viewing Accepted ✓"
                                  : request.status === "rejected"
                                    ? "Declined"
                                    : "Pending"}
                      </span>
                    </div>
                    {(request.test_drive_scheduled_at ||
                      request.test_drive_completed_at) && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        {request.test_drive_completed_at
                          ? `Completed ${new Date(request.test_drive_completed_at).toLocaleString("en-KE")}`
                          : `Scheduled ${new Date(request.test_drive_scheduled_at!).toLocaleString("en-KE")}`}
                      </p>
                    )}
                    {request.test_drive_note && (
                      <p className="mt-1 text-sm">
                        Test-drive note: {request.test_drive_note}
                      </p>
                    )}
                    {request.confirmed_note && (
                      <p className="mt-2 text-sm">
                        Confirmed: {request.confirmed_note}
                      </p>
                    )}
                    {request.preferred_date && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        Preferred date: {request.preferred_date}
                      </p>
                    )}
                  </article>
                ))}
                {garage.viewingRequests.length === 0 && (
                  <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                    No viewing requests found.
                  </p>
                )}
              </div>
            </section>

            <section>
              <h3 className="font-semibold">Booking Deposits</h3>
              <div className="mt-3 grid gap-3">
                {garage.deposits.map((deposit) => (
                  <article
                    key={deposit.id}
                    className="rounded-xl border p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{deposit.vehicle_name}</p>
                        <p className="text-xs text-muted-foreground">
                          M-Pesa code: {deposit.transaction_code}
                        </p>
                      </div>
                      <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold capitalize">
                        {deposit.status.replaceAll("_", " ")}
                      </span>
                    </div>
                  </article>
                ))}
                {garage.deposits.length === 0 && (
                  <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                    No booking deposits found.
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

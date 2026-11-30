import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import type { getDealerDashboard } from "@/lib/railway-admin.functions";
import { reviewCustomerDepositReservation } from "@/lib/railway-admin.functions";
import { formatKsh } from "@/lib/format";

type CustomerDeposit = Awaited<
  ReturnType<typeof getDealerDashboard>
>["depositReservations"][number];

export function CustomerDepositQueue({
  reservations,
  onChanged,
}: {
  reservations: CustomerDeposit[];
  onChanged: () => void;
}) {
  const review = useServerFn(reviewCustomerDepositReservation);
  const [busyId, setBusyId] = useState<string | null>(null);
  const pending = reservations.filter(
    (reservation) => reservation.status === "pending_verification",
  );
  const recentlyReviewed = reservations
    .filter((reservation) => reservation.status !== "pending_verification")
    .slice(0, 15);

  async function act(
    reservation: CustomerDeposit,
    action: "verify" | "reject",
  ) {
    if (
      action === "verify" &&
      !window.confirm(
        `Confirm the M-Pesa payment for ${reservation.client_name} and mark this vehicle Reserved?`,
      )
    )
      return;
    setBusyId(reservation.id);
    try {
      await review({
        data: { reservationId: reservation.id, action },
      });
      toast.success(
        action === "verify"
          ? "Deposit verified and vehicle marked Reserved."
          : "Deposit confirmation rejected.",
      );
      onChanged();
    } catch (error) {
      console.error("Could not review customer deposit", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update the deposit confirmation.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-xl font-semibold">
          Customer deposit confirmations
        </h2>
        <p className="text-sm text-muted-foreground">
          Verify the payment in your M-Pesa statement before reserving a
          vehicle.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {pending.map((reservation) => (
            <article
              key={reservation.id}
              className="space-y-3 rounded-2xl border bg-card p-4 shadow-sm"
            >
              <div>
                <h3 className="font-semibold">
                  {reservation.year} {reservation.brand} {reservation.model}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Submitted{" "}
                  {new Date(reservation.created_at).toLocaleString("en-KE")}
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Buyer</dt>
                  <dd className="font-medium">{reservation.client_name}</dd>
                  <dd>{reservation.client_phone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Amount sent</dt>
                  <dd className="font-semibold">
                    {formatKsh(Number(reservation.amount_sent_kes))}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    M-Pesa transaction code
                  </dt>
                  <dd className="font-mono font-semibold">
                    {reservation.transaction_code}
                  </dd>
                </div>
                {reservation.referral_name && (
                  <div>
                    <dt className="text-xs text-muted-foreground">
                      Referred by
                    </dt>
                    <dd>{reservation.referral_name}</dd>
                  </div>
                )}
              </dl>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={busyId === reservation.id}
                  onClick={() => void act(reservation, "verify")}
                  className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                >
                  {busyId === reservation.id
                    ? "Working…"
                    : "Verify & mark Reserved"}
                </button>
                <button
                  type="button"
                  disabled={busyId === reservation.id}
                  onClick={() => void act(reservation, "reject")}
                  className="h-9 rounded-lg border px-3 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50"
                >
                  Reject proof
                </button>
              </div>
            </article>
          ))}
          {pending.length === 0 && (
            <p className="col-span-full rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              No customer deposit confirmations need review.
            </p>
          )}
        </div>
      </section>
      {recentlyReviewed.length > 0 && (
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Recently reviewed</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-2 py-2 font-semibold">Vehicle</th>
                  <th className="px-2 py-2 font-semibold">Buyer</th>
                  <th className="px-2 py-2 font-semibold">M-Pesa code</th>
                  <th className="px-2 py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recentlyReviewed.map((reservation) => (
                  <tr key={reservation.id}>
                    <td className="px-2 py-3 font-medium">
                      {reservation.year} {reservation.brand} {reservation.model}
                    </td>
                    <td className="px-2 py-3">{reservation.client_name}</td>
                    <td className="px-2 py-3 font-mono">
                      {reservation.transaction_code}
                    </td>
                    <td className="px-2 py-3 capitalize">
                      {reservation.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

import {
  useDeferredValue,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle, Search } from "lucide-react";
import { toast } from "sonner";
import {
  approveYardBuyer,
  deleteYardBuyer,
  getDealerDashboard,
  registerYardBuyer,
} from "@/lib/railway-admin.functions";
import { formatKenyaWhatsAppNumber } from "@/lib/format";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Dashboard = Awaited<ReturnType<typeof getDealerDashboard>>;
type Buyer = Dashboard["buyers"][number];

const paymentMethodLabel = {
  cash: "Cash",
  bank_finance: "Bank / SACCO Finance",
  installment: "Installment",
};

export function BuyerRegistry({
  buyers,
  cars,
  stages,
  onChanged,
}: {
  buyers: Buyer[];
  cars: Dashboard["cars"];
  stages: Dashboard["stages"];
  onChanged: () => void;
}) {
  const approveBuyer = useServerFn(approveYardBuyer);
  const removeBuyer = useServerFn(deleteYardBuyer);
  const registerBuyer = useServerFn(registerYardBuyer);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const stageById = useMemo(
    () => new Map(stages.map((stage) => [stage.id, stage])),
    [stages],
  );
  const activeCars = useMemo(
    () =>
      cars.filter((car) => stageById.get(car.stage_id)?.is_available),
    [cars, stageById],
  );
  const pending = buyers.filter((buyer) => buyer.status === "pending_approval");
  const directory = useMemo(() => {
    const normalized = deferredQuery.trim().toLowerCase();
    return buyers.filter((buyer) => {
      if (
        buyer.status !== "approved" &&
        buyer.status !== "converted_to_sale"
      )
        return false;
      if (!normalized) return true;
      return `${buyer.full_name} ${buyer.phone} ${buyer.national_id_or_passport}`
        .toLowerCase()
        .includes(normalized);
    });
  }, [buyers, deferredQuery]);

  async function approve(id: string) {
    setBusyId(id);
    try {
      await approveBuyer({ data: { buyerId: id } });
      toast.success("Buyer approved.");
      onChanged();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not approve buyer.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function archive(id: string) {
    if (!window.confirm("Reject and archive this buyer registration?")) return;
    setBusyId(id);
    try {
      await removeBuyer({ data: { buyerId: id } });
      toast.success("Buyer registration archived.");
      onChanged();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not archive buyer.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setRegistering(true);
    try {
      await registerBuyer({
        data: {
          fullName: String(form.get("fullName")),
          phone: String(form.get("phone")),
          email: String(form.get("email") ?? "").trim() || undefined,
          nationalIdOrPassport: String(form.get("nationalIdOrPassport")),
          kraPin: String(form.get("kraPin") ?? "").trim() || undefined,
          interestedVehicleId:
            String(form.get("interestedVehicleId") ?? "") || null,
          budgetKsh:
            Number(form.get("budgetKsh")) > 0
              ? Number(form.get("budgetKsh"))
              : null,
          paymentMethod: String(form.get("paymentMethod")) as
            | "cash"
            | "bank_finance"
            | "installment",
          notes: String(form.get("notes") ?? "").trim() || null,
        },
      });
      toast.success("Buyer registered and approved.");
      event.currentTarget.reset();
      setRegistrationOpen(false);
      onChanged();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not register buyer.",
      );
    } finally {
      setRegistering(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Buyer Registry</h2>
          <p className="text-sm text-muted-foreground">
            Approve walk-in registrations and manage approved buyers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRegistrationOpen(true)}
          className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          + Register Buyer
        </button>
      </div>

      <section className="rounded-2xl border bg-card p-5">
        <h3 className="text-lg font-semibold">
          Pending Approvals ({pending.length})
        </h3>
        {pending.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No buyer registrations are waiting for approval.
          </p>
        ) : (
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {pending.map((buyer) => (
              <article key={buyer.id} className="rounded-xl border p-4">
                <p className="font-semibold">{buyer.full_name}</p>
                <p className="text-sm text-muted-foreground">
                  {buyer.phone} · {buyer.national_id_or_passport}
                </p>
                <p className="mt-2 text-sm">
                  {paymentMethodLabel[buyer.payment_method]}
                  {buyer.budget_ksh
                    ? ` · Budget KSh ${Number(buyer.budget_ksh).toLocaleString()}`
                    : ""}
                </p>
                {buyer.notes && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {buyer.notes}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyId === buyer.id}
                    onClick={() => void approve(buyer.id)}
                    className="h-9 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
                  >
                    Approve Buyer
                  </button>
                  <button
                    type="button"
                    disabled={busyId === buyer.id}
                    onClick={() => void archive(buyer.id)}
                    className="h-9 rounded-lg border px-3 text-sm font-semibold disabled:opacity-50"
                  >
                    Reject / Archive
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">Approved Buyers Directory</h3>
          <label className="relative block w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, phone, or ID"
              className="h-10 w-full rounded-lg border bg-background pl-9 pr-3 text-sm"
            />
          </label>
        </div>
        {directory.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            No approved buyers match this search.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-xs uppercase text-muted-foreground">
                  <th className="p-3">Buyer</th>
                  <th className="p-3">ID / KRA PIN</th>
                  <th className="p-3">Buying mode</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Contact</th>
                </tr>
              </thead>
              <tbody>
                {directory.map((buyer) => {
                  const whatsapp = formatKenyaWhatsAppNumber(buyer.phone);
                  return (
                    <tr key={buyer.id} className="border-b last:border-0">
                      <td className="p-3">
                        <p className="font-semibold">{buyer.full_name}</p>
                        <p className="text-muted-foreground">{buyer.phone}</p>
                      </td>
                      <td className="p-3">
                        {buyer.national_id_or_passport}
                        {buyer.kra_pin ? ` · ${buyer.kra_pin}` : ""}
                      </td>
                      <td className="p-3">
                        {paymentMethodLabel[buyer.payment_method]}
                      </td>
                      <td className="p-3">
                        {buyer.status === "converted_to_sale"
                          ? "Converted to sale"
                          : "Approved"}
                      </td>
                      <td className="p-3">
                        {whatsapp ? (
                          <a
                            href={`https://wa.me/${whatsapp}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 font-semibold text-emerald-600"
                          >
                            <MessageCircle className="h-4 w-4" />
                            WhatsApp
                          </a>
                        ) : (
                          <span className="text-muted-foreground">
                            Invalid phone
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Dialog open={registrationOpen} onOpenChange={setRegistrationOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Register a Buyer</DialogTitle>
            <DialogDescription>
              Register a walk-in buyer directly as approved.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => void register(event)}
            className="grid gap-4 sm:grid-cols-2"
          >
            <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
              Full Name
              <input name="fullName" required minLength={2} className="h-10 w-full rounded-lg border bg-background px-3" />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Phone / WhatsApp
              <input name="phone" required className="h-10 w-full rounded-lg border bg-background px-3" />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Email (optional)
              <input name="email" type="email" className="h-10 w-full rounded-lg border bg-background px-3" />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              National ID / Passport
              <input name="nationalIdOrPassport" required className="h-10 w-full rounded-lg border bg-background px-3" />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              KRA PIN (optional)
              <input name="kraPin" className="h-10 w-full rounded-lg border bg-background px-3" />
            </label>
            <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
              Vehicle of Interest
              <select name="interestedVehicleId" className="h-10 w-full rounded-lg border bg-background px-3">
                <option value="">No vehicle selected</option>
                {activeCars.map((car) => (
                  <option key={car.id} value={car.id}>
                    {car.year} {car.brand} {car.model}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Buying Mode
              <select name="paymentMethod" required className="h-10 w-full rounded-lg border bg-background px-3">
                <option value="cash">Cash</option>
                <option value="bank_finance">Bank / SACCO Finance</option>
                <option value="installment">Installment</option>
              </select>
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Budget (KSh)
              <input name="budgetKsh" type="number" min="1" step="1" className="h-10 w-full rounded-lg border bg-background px-3" />
            </label>
            <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
              Notes
              <textarea name="notes" rows={3} className="w-full rounded-lg border bg-background px-3 py-2" />
            </label>
            <button
              type="submit"
              disabled={registering}
              className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50 sm:col-span-2"
            >
              {registering ? "Registering…" : "Register Buyer"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

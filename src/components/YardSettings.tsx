import { useEffect, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  createYardStage,
  deleteYardStage,
  moveYardStage,
  updateCustomerDepositSettings,
  updateYardCustomDomain,
  updateYardStage,
} from "@/lib/railway-admin.functions";

export type YardStage = {
  id: string;
  name: string;
  position: number;
  is_public: boolean;
  is_available: boolean;
};

const inputClass =
  "h-10 w-full rounded-lg border bg-background px-3 text-sm font-normal";

type CustomerDepositSettings = {
  deposit_enabled: boolean;
  deposit_amount_kes: number | null;
  payment_method: "paybill" | "till" | "pochi" | "phone";
  payment_number: string;
  payment_account: string | null;
  payment_account_name: string;
};

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function StageToggles({
  isPublic,
  isAvailable,
  onChange,
}: {
  isPublic: boolean;
  isAvailable: boolean;
  onChange: (next: { isPublic: boolean; isAvailable: boolean }) => void;
}) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(event) =>
            onChange({ isPublic: event.target.checked, isAvailable })
          }
        />
        Show cars on the public marketplace
      </label>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={isAvailable}
          onChange={(event) =>
            onChange({ isPublic, isAvailable: event.target.checked })
          }
        />
        Cars here are in the yard (ready to buy)
      </label>
    </div>
  );
}

function StageRow({
  stage,
  index,
  total,
  allStages,
  onChanged,
}: {
  stage: YardStage;
  index: number;
  total: number;
  allStages: YardStage[];
  onChanged: () => void;
}) {
  const saveStage = useServerFn(updateYardStage);
  const moveStage = useServerFn(moveYardStage);
  const removeStage = useServerFn(deleteYardStage);
  const [name, setName] = useState(stage.name);
  const [isPublic, setIsPublic] = useState(stage.is_public);
  const [isAvailable, setIsAvailable] = useState(stage.is_available);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const others = allStages.filter((other) => other.id !== stage.id);
  const [moveTo, setMoveTo] = useState(others[0]?.id ?? "");
  const dirty =
    name.trim() !== stage.name ||
    isPublic !== stage.is_public ||
    isAvailable !== stage.is_available;

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    try {
      await action();
      toast.success(success);
      onChanged();
    } catch (error) {
      console.error("Stage update failed", error);
      toast.error(errorMessage(error, "Could not update the stage."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="space-y-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-6 text-center text-sm font-semibold text-muted-foreground">
          {index + 1}
        </span>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          aria-label="Stage name"
          className={`${inputClass} min-w-48 flex-1`}
        />
        <button
          type="button"
          disabled={busy || index === 0}
          onClick={() =>
            void run(
              () => moveStage({ data: { stageId: stage.id, direction: "up" } }),
              "Stage moved up.",
            )
          }
          aria-label={`Move ${stage.name} up`}
          className="rounded-lg border p-2 hover:bg-muted disabled:opacity-40"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={busy || index === total - 1}
          onClick={() =>
            void run(
              () =>
                moveStage({ data: { stageId: stage.id, direction: "down" } }),
              "Stage moved down.",
            )
          }
          aria-label={`Move ${stage.name} down`}
          className="rounded-lg border p-2 hover:bg-muted disabled:opacity-40"
        >
          <ArrowDown className="h-4 w-4" />
        </button>
      </div>
      <StageToggles
        isPublic={isPublic}
        isAvailable={isAvailable}
        onChange={(next) => {
          setIsPublic(next.isPublic);
          setIsAvailable(next.isAvailable);
        }}
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy || !dirty || !name.trim()}
          onClick={() =>
            void run(
              () =>
                saveStage({
                  data: { stageId: stage.id, name, isPublic, isAvailable },
                }),
              "Stage saved.",
            )
          }
          className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          Save
        </button>
        <button
          type="button"
          disabled={busy || others.length === 0}
          onClick={() => setDeleting(true)}
          className="h-9 rounded-lg border px-4 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50"
        >
          Delete
        </button>
      </div>
      <Dialog open={deleting} onOpenChange={setDeleting}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete “{stage.name}”?</DialogTitle>
            <DialogDescription>
              Every vehicle in this stage moves to the stage you pick below.
            </DialogDescription>
          </DialogHeader>
          <label className="space-y-1.5 text-sm font-medium">
            Move vehicles to
            <select
              value={moveTo}
              onChange={(event) => setMoveTo(event.target.value)}
              className={inputClass}
            >
              {others.map((other) => (
                <option key={other.id} value={other.id}>
                  {other.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={busy || !moveTo}
            onClick={() =>
              void run(async () => {
                await removeStage({
                  data: { stageId: stage.id, moveCarsToStageId: moveTo },
                });
                setDeleting(false);
              }, "Stage deleted.")
            }
            className="h-10 rounded-lg bg-destructive px-4 text-sm font-semibold text-destructive-foreground disabled:opacity-50"
          >
            {busy ? "Deleting…" : "Delete stage"}
          </button>
        </DialogContent>
      </Dialog>
    </li>
  );
}

export function YardSettings({
  stages,
  depositSettings,
  customDomain,
  customDomainAllowed,
  onChanged,
}: {
  stages: YardStage[];
  depositSettings: CustomerDepositSettings;
  customDomain: string | null;
  customDomainAllowed: boolean;
  onChanged: () => void;
}) {
  const addStage = useServerFn(createYardStage);
  const saveDepositSettings = useServerFn(updateCustomerDepositSettings);
  const saveCustomDomain = useServerFn(updateYardCustomDomain);
  const [name, setName] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [isAvailable, setIsAvailable] = useState(false);
  const [adding, setAdding] = useState(false);
  const [depositEnabled, setDepositEnabled] = useState(
    depositSettings.deposit_enabled,
  );
  const [depositAmount, setDepositAmount] = useState(
    depositSettings.deposit_amount_kes?.toString() ?? "",
  );
  const [paymentMethod, setPaymentMethod] = useState(
    depositSettings.payment_method,
  );
  const [paymentNumber, setPaymentNumber] = useState(
    depositSettings.payment_number,
  );
  const [paymentAccount, setPaymentAccount] = useState(
    depositSettings.payment_account ?? "",
  );
  const [paymentAccountName, setPaymentAccountName] = useState(
    depositSettings.payment_account_name,
  );
  const [savingDepositSettings, setSavingDepositSettings] = useState(false);
  const [domain, setDomain] = useState(customDomain ?? "");
  const [savingDomain, setSavingDomain] = useState(false);

  useEffect(() => {
    setDepositEnabled(depositSettings.deposit_enabled);
    setDepositAmount(depositSettings.deposit_amount_kes?.toString() ?? "");
    setPaymentMethod(depositSettings.payment_method);
    setPaymentNumber(depositSettings.payment_number);
    setPaymentAccount(depositSettings.payment_account ?? "");
    setPaymentAccountName(depositSettings.payment_account_name);
  }, [
    depositSettings.deposit_enabled,
    depositSettings.deposit_amount_kes,
    depositSettings.payment_method,
    depositSettings.payment_number,
    depositSettings.payment_account,
    depositSettings.payment_account_name,
  ]);

  useEffect(() => {
    setDomain(customDomain ?? "");
  }, [customDomain]);

  async function saveDepositForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingDepositSettings(true);
    try {
      await saveDepositSettings({
        data: {
          depositEnabled,
          depositAmountKsh: depositAmount ? Number(depositAmount) : null,
          paymentMethod,
          paymentNumber,
          paymentAccount: paymentAccount.trim() || null,
          paymentAccountName,
        },
      });
      toast.success("Customer deposit payment details saved.");
      onChanged();
    } catch (error) {
      console.error("Could not save customer deposit settings", error);
      toast.error(
        errorMessage(error, "Could not save customer deposit details."),
      );
    } finally {
      setSavingDepositSettings(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAdding(true);
    try {
      await addStage({ data: { name, isPublic, isAvailable } });
      toast.success("Stage added.");
      setName("");
      setIsPublic(true);
      setIsAvailable(false);
      onChanged();
    } catch (error) {
      console.error("Could not add stage", error);
      toast.error(errorMessage(error, "Could not add the stage."));
    } finally {
      setAdding(false);
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Yard settings</h2>
        <p className="text-sm text-muted-foreground">
          Define the stages a vehicle moves through in your yard, in order.
          Managers can then move any vehicle between them in one click.
        </p>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setSavingDomain(true);
          void saveCustomDomain({
            data: { customDomain: domain.trim() || null },
          })
            .then(() => {
              toast.success("Custom domain setting saved.");
              onChanged();
            })
            .catch((error: unknown) => {
              console.error("Could not save the yard custom domain", error);
              toast.error(
                errorMessage(error, "Could not save the custom domain."),
              );
            })
            .finally(() => setSavingDomain(false));
        }}
        className="space-y-4 rounded-xl border bg-card p-4"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">Custom domain</h3>
            {!customDomainAllowed && (
              <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-800">
                Enterprise Feature
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Connect your own domain to the public showroom. DNS verification is
            required before the domain becomes active.
          </p>
        </div>
        <label className="block space-y-1.5 text-sm font-medium">
          Domain name
          <input
            value={domain}
            onChange={(event) => setDomain(event.target.value)}
            disabled={!customDomainAllowed}
            maxLength={253}
            placeholder="www.youryard.co.ke"
            className={inputClass}
          />
        </label>
        <button
          type="submit"
          disabled={!customDomainAllowed || savingDomain}
          className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          {savingDomain ? "Saving…" : "Save custom domain"}
        </button>
      </form>
      <form
        onSubmit={(event) => void saveDepositForm(event)}
        className="space-y-4 rounded-xl border bg-card p-4"
      >
        <div>
          <h3 className="font-semibold">Customer Deposit Payment Details</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            These details are shown to buyers reserving vehicles that are in
            your yard.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={depositEnabled}
            onChange={(event) => setDepositEnabled(event.target.checked)}
          />
          Accept customer deposits through the public showroom
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-medium">
            Deposit amount (KSh)
            <input
              type="number"
              min="1"
              step="1"
              required={depositEnabled}
              value={depositAmount}
              onChange={(event) => setDepositAmount(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            M-Pesa payment method
            <select
              value={paymentMethod}
              onChange={(event) =>
                setPaymentMethod(
                  event.target
                    .value as CustomerDepositSettings["payment_method"],
                )
              }
              className={inputClass}
            >
              <option value="paybill">Paybill</option>
              <option value="till">Buy Goods (Till)</option>
              <option value="pochi">Pochi la Biashara</option>
              <option value="phone">Send Money (Phone)</option>
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium">
            {paymentMethod === "paybill"
              ? "Paybill number"
              : paymentMethod === "till"
                ? "Till number"
                : paymentMethod === "pochi"
                  ? "Pochi number"
                  : "Phone number"}
            <input
              value={paymentNumber}
              onChange={(event) => setPaymentNumber(event.target.value)}
              required={depositEnabled}
              maxLength={40}
              className={inputClass}
            />
          </label>
          {paymentMethod === "paybill" && (
            <label className="space-y-1.5 text-sm font-medium">
              Paybill account number
              <input
                value={paymentAccount}
                onChange={(event) => setPaymentAccount(event.target.value)}
                required={depositEnabled}
                maxLength={100}
                className={inputClass}
              />
            </label>
          )}
          <label className="space-y-1.5 text-sm font-medium sm:col-span-2">
            Official M-Pesa registered name
            <input
              value={paymentAccountName}
              onChange={(event) => setPaymentAccountName(event.target.value)}
              required={depositEnabled}
              maxLength={120}
              className={inputClass}
            />
          </label>
        </div>
        <button
          type="submit"
          disabled={savingDepositSettings}
          className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {savingDepositSettings ? "Saving…" : "Save deposit details"}
        </button>
      </form>
      <ol className="space-y-3">
        {stages.map((stage, index) => (
          <StageRow
            key={`${stage.id}-${stage.name}-${stage.is_public}-${stage.is_available}`}
            stage={stage}
            index={index}
            total={stages.length}
            allStages={stages}
            onChanged={onChanged}
          />
        ))}
      </ol>
      <form
        onSubmit={(event) => void submit(event)}
        className="space-y-3 rounded-xl border border-dashed bg-card p-4"
      >
        <h3 className="text-sm font-semibold">Add a stage</h3>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          maxLength={60}
          placeholder="e.g. Awaiting inspection"
          aria-label="New stage name"
          className={inputClass}
        />
        <StageToggles
          isPublic={isPublic}
          isAvailable={isAvailable}
          onChange={(next) => {
            setIsPublic(next.isPublic);
            setIsAvailable(next.isAvailable);
          }}
        />
        <button
          type="submit"
          disabled={adding || !name.trim()}
          className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {adding ? "Adding…" : "Add stage"}
        </button>
      </form>
    </section>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { BuyerRatingPrompt } from "@/components/BuyerRatingPrompt";

type Receipt = {
  buyerName: string;
  yardName: string;
  yardSlug: string;
  vehicle: string;
  chassisNumber: string;
  registration: string;
  saleDate: string;
  transferStatus: "awaiting_clearance" | "ready_for_tims" | "transferred";
};

const transferLabels: Record<Receipt["transferStatus"], string> = {
  awaiting_clearance: "Awaiting Full Clearance",
  ready_for_tims: "Ready for NTSA Transfer",
  transferred: "Transferred on TIMS",
};

function HandoverPage() {
  const { token } = Route.useParams();
  const [code, setCode] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [downloaded, setDownloaded] = useState(false);

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/handover/${token}/verify`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const payload = (await response.json()) as {
        error?: string;
        receipt?: Receipt;
      };
      if (!response.ok || !payload.receipt)
        throw new Error(payload.error ?? "Could not verify this handover.");
      setReceipt(payload.receipt);
    } catch (verifyError) {
      setError(
        verifyError instanceof Error
          ? verifyError.message
          : "Could not verify this handover.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function downloadLogbook() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/handover/${token}/logbook`, {
        credentials: "same-origin",
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error ?? "Could not download the logbook.");
      }
      const blob = await response.blob();
      const extension =
        blob.type === "application/pdf"
          ? "pdf"
          : blob.type === "image/jpeg"
            ? "jpg"
            : "png";
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `official-logbook.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setDownloaded(true);
    } catch (downloadError) {
      setError(
        downloadError instanceof Error
          ? downloadError.message
          : "Could not download the logbook.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-muted/40 px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-xl">
        <header className="mb-6 border-b border-primary/30 pb-5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Vehicle handover
          </p>
          <h1 className="mt-2 text-2xl font-bold">Official logbook release</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter the six-digit code sent to your email to view your receipt and
            access the logbook.
          </p>
        </header>

        {!receipt ? (
          <form onSubmit={(event) => void verify(event)} className="space-y-4">
            <label className="block space-y-2 text-sm font-medium">
              Buyer OTP
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                minLength={6}
                maxLength={6}
                required
                value={code}
                onChange={(event) =>
                  setCode(
                    event.currentTarget.value.replace(/\D/g, "").slice(0, 6),
                  )
                }
                className="h-12 w-full rounded-md border bg-background px-3 text-center text-xl tracking-[0.5em]"
              />
            </label>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy || code.length !== 6}
              className="h-11 w-full rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
            >
              {busy ? "Verifying…" : "Verify and view handover"}
            </button>
          </form>
        ) : (
          <section
            aria-labelledby="receipt-title"
            className="border bg-background p-5 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
                  {receipt.yardName}
                </p>
                <h2 id="receipt-title" className="mt-1 text-xl font-bold">
                  Vehicle &amp; Logbook Handover Receipt
                </h2>
              </div>
              <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                {transferLabels[receipt.transferStatus]}
              </span>
            </div>
            <dl className="grid gap-x-6 gap-y-4 py-5 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted-foreground">Buyer</dt>
                <dd className="mt-1 font-semibold">{receipt.buyerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Vehicle</dt>
                <dd className="mt-1 font-semibold">{receipt.vehicle}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Registration</dt>
                <dd className="mt-1 font-semibold">{receipt.registration}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Chassis</dt>
                <dd className="mt-1 break-all font-semibold">
                  {receipt.chassisNumber}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Sale date</dt>
                <dd className="mt-1 font-semibold">
                  {new Date(receipt.saleDate).toLocaleDateString("en-KE")}
                </dd>
              </div>
            </dl>
            <div className="border-t pt-5">
              {error && (
                <p role="alert" className="mb-3 text-sm text-destructive">
                  {error}
                </p>
              )}
              <button
                type="button"
                onClick={() => void downloadLogbook()}
                disabled={busy || downloaded}
                className="h-11 w-full rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
              >
                {downloaded
                  ? "Official logbook downloaded"
                  : busy
                    ? "Preparing download…"
                    : "Download Official Logbook"}
              </button>
            </div>
            <div className="mt-5 border-t pt-5">
              <BuyerRatingPrompt
                yardSlug={receipt.yardSlug}
                buyerName={receipt.buyerName}
              />
            </div>
          </section>
        )}
        <p className="mt-5 text-center text-xs text-muted-foreground">
          This secure handover link expires 24 hours after issue.
        </p>
      </div>
    </main>
  );
}

export const Route = createFileRoute("/handover/$token")({
  component: HandoverPage,
});

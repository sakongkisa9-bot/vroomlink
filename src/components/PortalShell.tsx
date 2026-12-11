import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { enablePushNotifications } from "@/lib/push-notifications";
import { savePushToken } from "@/lib/push.functions";

type PortalShellProps = {
  title: string;
  description: string;
  children: ReactNode;
  yardSlug?: string | undefined;
  yardId?: string | undefined;
};

function PushAlertsButton({ yardId }: { yardId: string }) {
  const saveToken = useServerFn(savePushToken);
  const [busy, setBusy] = useState(false);
  const [enabled, setEnabled] = useState(false);

  async function enable() {
    setBusy(true);
    try {
      await enablePushNotifications(yardId, async (targetYardId, token) => {
        await saveToken({
          data: { yardId: targetYardId, token },
        });
      });
      setEnabled(true);
      toast.success("Push alerts enabled.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not enable push alerts.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void enable()}
      disabled={busy || enabled}
      className="inline-flex h-10 items-center gap-2 rounded-lg border bg-card px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Bell className="h-4 w-4" />
      {enabled
        ? "Push Alerts Enabled"
        : busy
          ? "Enabling…"
          : "Enable Push Alerts"}
    </button>
  );
}

export function PortalShell({
  title,
  description,
  children,
  yardSlug,
  yardId,
}: PortalShellProps) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            {yardSlug ? (
              <Link
                to="/y/$slug"
                params={{ slug: yardSlug }}
                className="text-sm font-medium text-primary hover:underline"
              >
                ← Back to Public Showroom
              </Link>
            ) : (
              <span className="text-sm font-medium text-muted-foreground">
                ← Public Showroom
              </span>
            )}
            <h1 className="mt-3 text-3xl font-bold tracking-tight">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {yardId && <PushAlertsButton yardId={yardId} />}
            <span className="rounded-full border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Role workspace
            </span>
          </div>
        </div>
        {children}
      </main>
    </div>
  );
}

export function MetricCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <section className="vroom-card p-5">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums">
        {value}
      </p>
      {detail && <p className="mt-2 text-xs text-muted-foreground">{detail}</p>}
    </section>
  );
}

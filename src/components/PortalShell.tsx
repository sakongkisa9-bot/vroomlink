import {
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { onMessage } from "firebase/messaging";
import { Bell, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import {
  enablePushNotifications,
  getPushMessaging,
  syncPushNotifications,
} from "@/lib/push-notifications";
import { savePushToken } from "@/lib/push.functions";

type PortalShellProps = {
  title: string;
  description: string;
  children: ReactNode;
  yardSlug?: string | undefined;
  yardId?: string | undefined;
  enterprise?: boolean;
  yardName?: string;
  logoUrl?: string | null;
  brandColor?: string;
  navigation?: PortalNavigationItem[];
  activeSection?: string;
  onRefresh?: () => void;
  refreshing?: boolean;
  refreshLabel?: string;
  headerActions?: ReactNode;
};

export type PortalNavigationItem = {
  label: string;
  active?: boolean;
  onClick: () => void;
};

type PushAlertsButtonProps = {
  yardId: string;
};

function PushAlertsButton({ yardId }: PushAlertsButtonProps) {
  const saveToken = useServerFn(savePushToken);
  const [busy, setBusy] = useState(false);
  const [permission, setPermission] = useState<
    NotificationPermission | "unknown"
  >("unknown");
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("Notification" in window)
    )
      return;

    const currentPermission = window.Notification.permission;
    setPermission(currentPermission);

    if (currentPermission === "granted") {
      void syncPushNotifications(yardId, async (targetYardId, token) => {
        await saveToken({
          data: { yardId: targetYardId, token },
        });
      })
        .catch((error) => {
          console.error("Could not sync push notification token.", error);
        });
    }

    const handleAppInstalled = () => {
      if (window.Notification.permission === "default")
        setShowInstallPrompt(true);
    };

    window.addEventListener("appinstalled", handleAppInstalled);

    const standalone =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(display-mode: standalone)").matches;
    const iosStandalone =
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (
      currentPermission === "default" &&
      (standalone || iosStandalone)
    )
      setShowInstallPrompt(true);

    return () => {
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [saveToken, yardId]);

  async function enable() {
    setBusy(true);
    try {
      await enablePushNotifications(
        yardId,
        async (targetYardId, token) => {
          await saveToken({
            data: { yardId: targetYardId, token },
          });
        },
      );
      setPermission("granted");
      setShowInstallPrompt(false);
      toast.success("Push alerts enabled.");
    } catch (error) {
      setPermission(window.Notification.permission);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not enable push alerts.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (permission === "granted") {
    return (
      <span className="inline-flex h-10 items-center gap-2 rounded-lg border bg-card px-3 text-sm font-semibold text-muted-foreground">
        <Bell className="h-4 w-4" />
        Alerts Active
      </span>
    );
  }

  if (permission !== "default") return null;

  return (
    <>
      <button
        type="button"
        onClick={() => void enable()}
        disabled={busy}
        className="inline-flex h-10 items-center gap-2 rounded-lg border bg-card px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Bell className="h-4 w-4" />
        {busy ? "Enabling…" : "Enable Push Alerts"}
      </button>
      {showInstallPrompt && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-xl border bg-card p-4 shadow-lg"
        >
          <p className="text-sm font-medium">
            App Installed! Tap to turn on instant deal, deposit &amp; OTP alerts
          </p>
          <button
            type="button"
            onClick={() => void enable()}
            disabled={busy}
            className="shrink-0 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Enabling…" : "Turn On Alerts"}
          </button>
        </div>
      )}
    </>
  );
}

export function PortalShell({
  title,
  description,
  children,
  yardSlug,
  yardId,
  enterprise = false,
  yardName,
  logoUrl,
  brandColor = "#14b8a6",
  navigation = [],
  activeSection,
  onRefresh,
  refreshing = false,
  refreshLabel = "Refresh workspace",
  headerActions,
}: PortalShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useEffect(() => {
    let unsubscribe = () => {};

    void Promise.resolve()
      .then(() => getPushMessaging())
      .then((messaging) => {
        unsubscribe = onMessage(messaging, (payload) => {
          const data = payload.data ?? {};
          const title =
            payload.notification?.title || data.title || "VroomLink";
          const body =
            payload.notification?.body || data.body || "";
          toast.info(body ? `${title}: ${body}` : title);

          void navigator.serviceWorker
            .getRegistration("/firebase-messaging-sw.js")
            .then(async (registration) => {
              const activeRegistration =
                registration ?? (await navigator.serviceWorker.ready);
              await activeRegistration.showNotification(title, {
                body,
                icon: "/icon-192.png",
                badge: "/icon-192.png",
                data: { url: data.url || "/" },
              });
            })
            .catch((error) => {
              console.error(
                "Could not show foreground push notification.",
                error,
              );
            });
        });
      })
      .catch((error) => {
        console.error("Could not initialize foreground push alerts.", error);
      });

    return () => unsubscribe();
  }, []);

  const whiteLabelYard =
    enterprise && yardSlug && yardName
      ? { slug: yardSlug, name: yardName, logoUrl: logoUrl ?? null }
      : undefined;
  const navigationList = (
    <nav className="space-y-1">
      {navigation.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => {
            item.onClick();
            setMobileMenuOpen(false);
          }}
          style={
            item.active ? { backgroundColor: brandColor } : undefined
          }
          className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${item.active ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"}`}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );

  return (
    <div
      className={`min-h-screen ${enterprise ? "enterprise-workspace" : ""}`}
      style={
        enterprise
          ? ({ "--yard-brand": brandColor } as CSSProperties)
          : undefined
      }
    >
      <SiteHeader whiteLabelYard={whiteLabelYard} />
      <div className={enterprise ? "md:flex" : ""}>
        {enterprise && navigation.length > 0 && (
          <aside className="hidden min-h-[calc(100vh-4rem)] w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-6 md:flex md:flex-col">
            <p className="mb-4 px-3 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
              Workspace
            </p>
            {navigationList}
          </aside>
        )}
        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {enterprise && navigation.length > 0 && (
            <button
              type="button"
              aria-label="Open workspace navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-900 shadow-sm md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}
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
            {activeSection && (
              <p className="mt-1 text-sm font-semibold text-primary">
                Active section · {activeSection}
              </p>
            )}
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {yardId && <PushAlertsButton yardId={yardId} />}
            {headerActions}
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                className="h-10 rounded-lg border bg-background px-4 text-sm font-semibold disabled:opacity-50"
              >
                {refreshing ? "Refreshing…" : refreshLabel}
              </button>
            )}
          </div>
        </div>
        {children}
        </main>
      </div>
      {enterprise && navigation.length > 0 && (
        <div
          className={`fixed inset-0 z-50 md:hidden ${mobileMenuOpen ? "pointer-events-auto" : "pointer-events-none"}`}
          aria-hidden={!mobileMenuOpen}
        >
          <button
            type="button"
            aria-label="Close workspace navigation"
            onClick={() => setMobileMenuOpen(false)}
            className={`absolute inset-0 bg-slate-950/40 transition-opacity ${mobileMenuOpen ? "opacity-100" : "opacity-0"}`}
          />
          <aside
            className={`absolute inset-y-0 left-0 w-72 bg-white p-5 shadow-xl transition-transform ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"}`}
          >
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-slate-500">
                Workspace
              </p>
              <button
                type="button"
                aria-label="Close workspace navigation"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {navigationList}
          </aside>
        </div>
      )}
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

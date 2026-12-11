import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { onMessage } from "firebase/messaging";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import {
  enablePushNotifications,
  getPushMessaging,
  syncPushNotifications,
} from "@/lib/push-notifications";
import {
  savePushToken,
  sendTestPushToCurrentUser,
} from "@/lib/push.functions";

type PortalShellProps = {
  title: string;
  description: string;
  children: ReactNode;
  yardSlug?: string | undefined;
  yardId?: string | undefined;
};

function PushAlertsButton({ yardId }: { yardId: string }) {
  const saveToken = useServerFn(savePushToken);
  const sendTestPush = useServerFn(sendTestPushToCurrentUser);
  const [busy, setBusy] = useState(false);
  const [testBusy, setTestBusy] = useState(false);
  const [testResult, setTestResult] = useState("");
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
      }).catch((error) => {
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
      await enablePushNotifications(yardId, async (targetYardId, token) => {
        await saveToken({
          data: { yardId: targetYardId, token },
        });
      });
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

  async function sendTestPushNotification() {
    setTestBusy(true);
    setTestResult("");
    try {
      const result = await sendTestPush({ data: { yardId } });
      if ("error" in result) {
        setTestResult(result.error);
        toast.error(result.error);
      } else {
        const message = `Sent to ${result.sent} device(s)`;
        setTestResult(message);
        toast.success(message);
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not send the test push notification.";
      setTestResult(message);
      toast.error(message);
    } finally {
      setTestBusy(false);
    }
  }

  if (permission === "granted") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex h-10 items-center gap-2 rounded-lg border bg-card px-3 text-sm font-semibold text-muted-foreground">
          <Bell className="h-4 w-4" />
          Alerts Active
        </span>
        <button
          type="button"
          onClick={() => void sendTestPushNotification()}
          disabled={testBusy}
          className="h-10 rounded-lg border bg-card px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {testBusy ? "Sending…" : "Test Push Notification"}
        </button>
        {testResult && (
          <span
            role="status"
            className="text-xs font-medium text-muted-foreground"
          >
            {testResult}
          </span>
        )}
      </div>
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
}: PortalShellProps) {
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
              console.error("Could not show foreground push alert.", error);
            });
        });
      })
      .catch((error) => {
        console.error("Could not initialize foreground push alerts.", error);
      });

    return () => unsubscribe();
  }, []);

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

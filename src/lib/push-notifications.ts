import { getApps, initializeApp } from "firebase/app";
import { getMessaging, getToken, isSupported } from "firebase/messaging";

type SavePushToken = (yardId: string, token: string) => Promise<void>;

type PushNotificationConfig = {
  apiKey: string;
  projectId: string;
  messagingSenderId: string;
  appId: string;
  vapidKey: string;
};

export type PushNotificationStatus = {
  serviceWorkerState: "installing" | "waiting" | "active" | "missing";
  tokenPrefix: string;
};

function getPushNotificationConfig(): PushNotificationConfig {
  const apiKey = import.meta.env["VITE_FIREBASE_API_KEY"];
  const projectId = import.meta.env["VITE_FIREBASE_PROJECT_ID"];
  const messagingSenderId =
    import.meta.env["VITE_FIREBASE_MESSAGING_SENDER_ID"];
  const appId = import.meta.env["VITE_FIREBASE_APP_ID"];
  const vapidKey = import.meta.env["VITE_FIREBASE_VAPID_KEY"];
  if (!apiKey || !projectId || !messagingSenderId || !appId || !vapidKey)
    throw new Error("Firebase push alerts have not been configured yet.");

  return { apiKey, projectId, messagingSenderId, appId, vapidKey };
}

async function getPushToken(
  config: PushNotificationConfig,
): Promise<PushNotificationStatus & { token: string }> {
  if (!(await isSupported()))
    throw new Error("Push alerts are not supported by this browser.");

  const serviceWorkerRegistration =
    await navigator.serviceWorker.register("/firebase-messaging-sw.js");
  const serviceWorkerState = serviceWorkerRegistration.installing
    ? "installing"
    : serviceWorkerRegistration.waiting
      ? "waiting"
      : serviceWorkerRegistration.active
        ? "active"
        : "missing";

  const app =
    getApps()[0] ??
    initializeApp({
      apiKey: config.apiKey,
      projectId: config.projectId,
      messagingSenderId: config.messagingSenderId,
      appId: config.appId,
    });
  const token = await getToken(getMessaging(app), {
    vapidKey: config.vapidKey,
    serviceWorkerRegistration,
  });
  if (!token) throw new Error("Could not create a push notification token.");

  return {
    token,
    serviceWorkerState,
    tokenPrefix: token.slice(0, 10),
  };
}

export function getPushMessaging() {
  const config = getPushNotificationConfig();
  const app =
    getApps()[0] ??
    initializeApp({
      apiKey: config.apiKey,
      projectId: config.projectId,
      messagingSenderId: config.messagingSenderId,
      appId: config.appId,
    });
  return getMessaging(app);
}

function assertPushNotificationsSupported() {
  if (
    typeof window === "undefined" ||
    typeof navigator === "undefined" ||
    !("Notification" in window) ||
    !("serviceWorker" in navigator)
  )
    throw new Error("Push alerts are not supported by this browser.");
}

export async function syncPushNotifications(
  yardId: string,
  saveToken: SavePushToken,
): Promise<PushNotificationStatus | null> {
  assertPushNotificationsSupported();
  if (window.Notification.permission !== "granted") return null;

  const config = getPushNotificationConfig();
  const status = await getPushToken(config);
  await saveToken(yardId, status.token);
  return {
    serviceWorkerState: status.serviceWorkerState,
    tokenPrefix: status.tokenPrefix,
  };
}

export async function enablePushNotifications(
  yardId: string,
  saveToken: SavePushToken,
): Promise<PushNotificationStatus> {
  assertPushNotificationsSupported();
  const permission = await window.Notification.requestPermission();
  if (permission !== "granted")
    throw new Error("Notification permission was not granted.");

  const config = getPushNotificationConfig();
  const status = await getPushToken(config);
  await saveToken(yardId, status.token);
  return {
    serviceWorkerState: status.serviceWorkerState,
    tokenPrefix: status.tokenPrefix,
  };
}

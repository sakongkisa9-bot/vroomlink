import { getApps, initializeApp } from "firebase/app";
import { getMessaging, getToken, isSupported } from "firebase/messaging";

type SavePushToken = (yardId: string, token: string) => Promise<void>;

export async function enablePushNotifications(
  yardId: string,
  saveToken: SavePushToken,
): Promise<boolean> {
  if (
    typeof window === "undefined" ||
    typeof navigator === "undefined" ||
    !("Notification" in window) ||
    !("serviceWorker" in navigator)
  )
    throw new Error("Push alerts are not supported by this browser.");

  const apiKey = import.meta.env["VITE_FIREBASE_API_KEY"];
  const projectId = import.meta.env["VITE_FIREBASE_PROJECT_ID"];
  const messagingSenderId =
    import.meta.env["VITE_FIREBASE_MESSAGING_SENDER_ID"];
  const appId = import.meta.env["VITE_FIREBASE_APP_ID"];
  const vapidKey = import.meta.env["VITE_FIREBASE_VAPID_KEY"];
  if (!apiKey || !projectId || !messagingSenderId || !appId || !vapidKey)
    throw new Error("Firebase push alerts have not been configured yet.");

  if (!(await isSupported()))
    throw new Error("Push alerts are not supported by this browser.");

  const permission = await window.Notification.requestPermission();
  if (permission !== "granted")
    throw new Error("Notification permission was not granted.");

  const configParams = new URLSearchParams({
    apiKey,
    projectId,
    messagingSenderId,
    appId,
  });
  const serviceWorkerRegistration = await navigator.serviceWorker.register(
    `/firebase-messaging-sw.js?${configParams.toString()}`,
  );

  const app =
    getApps()[0] ??
    initializeApp({
      apiKey,
      projectId,
      messagingSenderId,
      appId,
    });
  const token = await getToken(getMessaging(app), {
    vapidKey,
    serviceWorkerRegistration,
  });
  if (!token) throw new Error("Could not create a push notification token.");

  await saveToken(yardId, token);
  return true;
}

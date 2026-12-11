import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (
    request: Request,
    env: unknown,
    ctx: unknown,
  ) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;
const MAX_REQUEST_BODY_BYTES = 50 * 1024 * 1024;

function firebaseMessagingServiceWorkerResponse(): Response {
  const firebaseConfig = {
    apiKey: process.env["VITE_FIREBASE_API_KEY"],
    projectId: process.env["VITE_FIREBASE_PROJECT_ID"],
    messagingSenderId:
      process.env["VITE_FIREBASE_MESSAGING_SENDER_ID"],
    appId: process.env["VITE_FIREBASE_APP_ID"],
  };
  if (Object.values(firebaseConfig).some((value) => !value)) {
    console.error("[FCM Error]", "Firebase messaging config is incomplete.");
    return new Response("Firebase messaging is not configured.", {
      status: 500,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }

  const script = `
const firebaseConfig = ${JSON.stringify(firebaseConfig)};

importScripts(
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js",
);

firebase.initializeApp(firebaseConfig);

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

firebase.messaging().onBackgroundMessage((payload) => {
  console.log("[FCM SW] Background message received", payload);
  const data = payload.data || {};
  const title = data.title || "VroomLink";
  return self.registration.showNotification(title, {
    body: data.body || "",
    requireInteraction: true,
    tag: "vroomlink-alert",
    renotify: true,
    data: { url: data.url || "/" },
  });
});

self.addEventListener("push", (event) => {
  event.waitUntil(
    Promise.resolve()
      .then(() => event.data.json())
      .then((payload) => {
        const notification = payload.notification || {};
        const data = payload.data || {};
        const title =
          notification.title || data.title || "VroomLink";
        const body = notification.body || data.body || "";
        return self.registration.showNotification(title, {
          body,
          tag: "vroomlink-alert",
          renotify: true,
          data: { url: data.url || "/" },
        });
      })
      .catch(() => {
        return self.registration.showNotification("VroomLink", {
          body: "",
          tag: "vroomlink-alert",
          renotify: true,
          data: { url: "/" },
        });
      }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(
      (clients) => {
        const matchingClient = clients.find((client) =>
          client.url.startsWith(self.location.origin),
        );
        if (matchingClient) {
          matchingClient.navigate(targetUrl);
          return matchingClient.focus();
        }
        return self.clients.openWindow(targetUrl);
      },
    ),
  );
});
`;

  return new Response(script, {
    headers: {
      "content-type": "application/javascript; charset=utf-8",
      "cache-control": "no-cache",
      "service-worker-allowed": "/",
    },
  });
}

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(
  response: Response,
): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  const error = consumeLastCapturedError();
  if (error instanceof RequestBodyTooLargeError)
    return new Response(error.message, { status: 413 });
  console.error(error ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as {
      unhandled?: unknown;
      message?: unknown;
    };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

function limitRequestBody(request: Request): Request {
  if (!request.body) return request;

  let receivedBytes = 0;
  const body = request.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        receivedBytes += chunk.byteLength;
        if (receivedBytes > MAX_REQUEST_BODY_BYTES) {
          controller.error(new RequestBodyTooLargeError());
          return;
        }
        controller.enqueue(chunk);
      },
    }),
  );
  const init: RequestInit = {
    method: request.method,
    headers: request.headers,
    body,
  };
  Object.assign(init, { duplex: "half" });
  return new Request(request.url, init);
}

class RequestBodyTooLargeError extends Error {
  constructor() {
    super("Request body exceeds the 50 MB limit.");
    this.name = "RequestBodyTooLargeError";
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const contentLength = Number(request.headers.get("content-length"));
    if (
      Number.isFinite(contentLength) &&
      contentLength > MAX_REQUEST_BODY_BYTES
    )
      return new Response("Request body exceeds the 50 MB limit.", {
        status: 413,
      });

    try {
      if (new URL(request.url).pathname === "/firebase-messaging-sw.js")
        return firebaseMessagingServiceWorkerResponse();

      const handler = await getServerEntry();
      const response = await handler.fetch(limitRequestBody(request), env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};

import { withRailwayTransaction } from "@/lib/railway.server";

export type PushRole = "OWNER" | "YARD_MANAGER" | "BROKER" | "SALESPERSON";

type PushPayload = {
  title: string;
  body: string;
  url: string;
};

type PushResult = {
  sent: number;
  skipped: boolean;
  error?: string;
  debug: FcmDebug;
};

type FcmDebugResult = {
  messageId?: string;
  errorCode?: string;
  errorMessage?: string;
};

type FcmDebug = {
  projectId: string;
  tokenCount: number;
  successCount: number;
  failureCount: number;
  results: FcmDebugResult[];
};

export async function sendPushToTokens(
  tokens: string[],
  payload: PushPayload,
): Promise<PushResult> {
  const projectId = process.env["FIREBASE_PROJECT_ID"];
  const clientEmail = process.env["FIREBASE_CLIENT_EMAIL"];
  const privateKey = process.env["FIREBASE_PRIVATE_KEY"]?.replace(/\\n/g, "\n");
  console.log("[FCM Debug] Starting send", {
    projectId,
    tokenCount: tokens.length,
    tokenPrefixes: tokens.map((token) => token.slice(0, 12)),
  });
  if (!projectId || !clientEmail || !privateKey) {
    const error = new Error("Firebase push alerts are not configured.");
    console.error("[FCM Error]", error);
    throw error;
  }
  if (tokens.length === 0) {
    return {
      sent: 0,
      skipped: false,
      debug: {
        projectId: projectId ?? "",
        tokenCount: 0,
        successCount: 0,
        failureCount: 0,
        results: [],
      },
    };
  }

  try {
    const { cert, getApps, initializeApp } = await import("firebase-admin/app");
    const { getMessaging } = await import("firebase-admin/messaging");
    const app =
      getApps()[0] ??
      initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
    const response = await getMessaging(app).sendEachForMulticast({
      tokens,
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: {
        title: payload.title,
        body: payload.body,
        url: payload.url,
      },
      webpush: {
        headers: {
          Urgency: "high",
        },
        notification: {
          title: payload.title,
          body: payload.body,
          requireInteraction: true,
        },
        fcmOptions: { link: payload.url },
      },
    });
    const results = response.responses.map((item) =>
      item.success
        ? { messageId: item.messageId }
        : {
            errorCode: item.error?.code,
            errorMessage: item.error?.message,
          },
    );
    console.log("[FCM Debug] Response", {
      successCount: response.successCount,
      failureCount: response.failureCount,
      results,
    });
    const debug = {
      projectId,
      tokenCount: tokens.length,
      successCount: response.successCount,
      failureCount: response.failureCount,
      results,
    };
    const failure = response.responses.find((item) => !item.success);
    if (failure?.error) {
      console.error(
        "[FCM Error]",
        failure.error,
      );
      return {
        sent: response.successCount,
        skipped: false,
        error: failure.error.message,
        debug,
      };
    }
    return { sent: response.successCount, skipped: false, debug };
  } catch (error) {
    console.error("[FCM Error]", error);
    throw error;
  }
}

export async function sendPushToYardUsers(
  yardId: string,
  roles: PushRole[],
  payload: PushPayload,
  assignedWorkerIds?: string[],
): Promise<PushResult> {
  let tokenRows: { user_id: string; token: string }[];
  try {
    tokenRows = await withRailwayTransaction({}, async (transaction) =>
      transaction<{ user_id: string; token: string }[]>`
        select user_id, token
        from public.push_tokens_for_yard(
          ${yardId}::uuid,
          ${roles}::text[],
          ${assignedWorkerIds?.length ? assignedWorkerIds : null}::uuid[]
        )
      `,
    );
  } catch (error) {
    console.error("Could not load Firebase push tokens.", error);
    return {
      sent: 0,
      skipped: false,
      debug: {
        projectId: process.env["FIREBASE_PROJECT_ID"] ?? "",
        tokenCount: 0,
        successCount: 0,
        failureCount: 0,
        results: [],
      },
    };
  }

  try {
    return await sendPushToTokens(
      tokenRows.map((row) => row.token),
      payload,
    );
  } catch {
    return {
      sent: 0,
      skipped: false,
      debug: {
        projectId: process.env["FIREBASE_PROJECT_ID"] ?? "",
        tokenCount: tokenRows.length,
        successCount: 0,
        failureCount: tokenRows.length,
        results: [
          {
            errorCode: "send-failed",
            errorMessage: "Could not send the Firebase push notification.",
          },
        ],
      },
    };
  }
}

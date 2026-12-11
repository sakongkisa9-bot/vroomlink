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
};

export async function sendPushToYardUsers(
  yardId: string,
  roles: PushRole[],
  payload: PushPayload,
  assignedWorkerIds?: string[],
): Promise<PushResult> {
  const projectId = process.env["FIREBASE_PROJECT_ID"];
  const clientEmail = process.env["FIREBASE_CLIENT_EMAIL"];
  const privateKey = process.env["FIREBASE_PRIVATE_KEY"];
  if (!projectId || !clientEmail || !privateKey)
    return { sent: 0, skipped: true };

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
    return { sent: 0, skipped: false };
  }
  const tokens = tokenRows.map((row) => row.token);
  if (tokens.length === 0) return { sent: 0, skipped: false };

  const { cert, getApps, initializeApp } = await import("firebase-admin/app");
  const { getMessaging } = await import("firebase-admin/messaging");
  let response: { successCount: number; failureCount: number };
  try {
    const app =
      getApps()[0] ??
      initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey: privateKey.replaceAll("\\n", "\n"),
        }),
      });
    response = await getMessaging(app).sendEachForMulticast({
      tokens,
      data: {
        title: payload.title,
        body: payload.body,
        url: payload.url,
      },
      webpush: {
        fcmOptions: { link: payload.url },
      },
    });
  } catch (error) {
    console.error("Could not send Firebase push alerts.", error);
    return { sent: 0, skipped: false };
  }
  if (response.failureCount > 0) {
    console.error(
      `Firebase push delivery failed for ${response.failureCount} of ${tokens.length} devices.`,
    );
  }
  return { sent: response.successCount, skipped: false };
}

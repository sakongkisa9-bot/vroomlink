import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireRailwayAuth } from "@/integrations/railway-auth-middleware";
import { withRailwayTransaction } from "@/lib/railway.server";

const savePushTokenSchema = z.object({
  yardId: z.string().uuid(),
  token: z.string().trim().min(1),
});

const sendTestPushSchema = z.object({
  yardId: z.string().uuid(),
});

export const savePushToken = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth])
  .inputValidator((input: z.input<typeof savePushTokenSchema>) =>
    savePushTokenSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    await withRailwayTransaction(
      {
        userId: context.userId,
        workerEmail:
          typeof context.claims.email === "string"
            ? context.claims.email
            : "unknown",
      },
      async (transaction) => {
        const [worker] = await transaction<{ id: string }[]>`
          select id
          from workers
          where auth_user_id = ${context.userId}
            and dealer_id = ${data.yardId}::uuid
            and is_active
          limit 1
        `;
        if (!worker) throw new Error("This yard is not assigned to your account.");

        await transaction`
          insert into user_push_tokens (user_id, yard_id, token, updated_at)
          values (
            ${context.userId}::uuid,
            ${data.yardId}::uuid,
            ${data.token},
            now()
          )
          on conflict (user_id, token) do update
          set yard_id = excluded.yard_id, updated_at = now()
        `;
      },
    );
    return { saved: true };
  });

export const sendTestPushToCurrentUser = createServerFn({ method: "POST" })
  .middleware([requireRailwayAuth])
  .inputValidator((input: z.input<typeof sendTestPushSchema>) =>
    sendTestPushSchema.parse(input),
  )
  .handler(async ({ data, context }) => {
    const tokenRows = await withRailwayTransaction(
      {
        userId: context.userId,
        workerEmail:
          typeof context.claims.email === "string"
            ? context.claims.email
            : "unknown",
      },
      async (transaction) =>
        transaction<{ token: string }[]>`
          select token
          from user_push_tokens
          where user_id = ${context.userId}::uuid
            and yard_id = ${data.yardId}::uuid
          limit 1
        `,
    );

    const projectId = process.env["FIREBASE_PROJECT_ID"] ?? "";
    if (tokenRows.length === 0) {
      return {
        sent: 0,
        debug: {
          projectId,
          tokenCount: 0,
          successCount: 0,
          failureCount: 0,
          results: [],
        },
      };
    }

    try {
      const { sendPushToTokens } = await import("./push.server");
      const result = await sendPushToTokens(
        tokenRows.map((row) => row.token),
        {
          title: "VroomLink test push",
          body: "This test push reached your phone.",
          url: "/",
        },
      );
      if (result.error) {
        return { error: result.error, debug: result.debug };
      }
      return { sent: result.sent, debug: result.debug };
    } catch (error) {
      return {
        error:
          error instanceof Error
            ? error.message
            : "Could not send the test push notification.",
        debug: {
          projectId,
          tokenCount: tokenRows.length,
          successCount: 0,
          failureCount: tokenRows.length,
          results: [
            {
              errorCode: "send-failed",
              errorMessage:
                error instanceof Error
                  ? error.message
                  : "Could not send the test push notification.",
            },
          ],
        },
      };
    }
  });

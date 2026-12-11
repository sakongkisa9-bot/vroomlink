import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireRailwayAuth } from "@/integrations/railway-auth-middleware";
import { withRailwayTransaction } from "@/lib/railway.server";

const savePushTokenSchema = z.object({
  yardId: z.string().uuid(),
  token: z.string().trim().min(1),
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
          on conflict (user_id, yard_id) do update
          set token = excluded.token, updated_at = now()
        `;
      },
    );
    return { saved: true };
  });

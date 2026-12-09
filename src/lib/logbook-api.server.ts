import type { TransactionSql } from "postgres";
import { getRailwayAuth } from "@/integrations/railway-auth.server";

export function isSameSitePost(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const allowed = new Set([new URL(request.url).origin]);
  const configured = process.env["BETTER_AUTH_URL"];
  if (configured) allowed.add(new URL(configured).origin);
  return allowed.has(origin);
}

export async function getLogbookActor(request: Request) {
  const session = await getRailwayAuth().api.getSession({
    headers: request.headers,
  });
  if (!session) return null;
  if ((session.user as { mustChangePassword?: boolean }).mustChangePassword)
    return null;
  return {
    userId: session.user.id,
    email: session.user.email,
  };
}

export async function assertLogbookWorker(
  transaction: TransactionSql,
  yardId: string,
  userId: string,
  userEmail?: string,
) {
  const canMatchOwnerEmail = Boolean(userEmail && userEmail !== "unknown");
  const [worker] = await transaction<
    {
      id: string;
      email: string;
      full_name: string;
      workspace_role: "OWNER" | "YARD_MANAGER";
    }[]
  >`
    select w.id, w.email, w.full_name, w.workspace_role
    from workers w
    join dealers d on d.id = w.dealer_id
    where w.dealer_id = ${yardId}
      and (
        (w.auth_user_id = ${userId} and w.is_active)
        or (
          ${canMatchOwnerEmail}
          and lower(w.email) = lower(${userEmail ?? ""})
          and (
            w.workspace_role = 'OWNER'
            or (w.workspace_role = 'YARD_MANAGER' and w.is_active)
          )
        )
      )
      and d.subscription_status in ('trial', 'active')
      and (d.current_period_end is null or d.current_period_end > now())
      and w.workspace_role in ('OWNER', 'YARD_MANAGER')
    limit 1
  `;
  return worker ?? null;
}

export function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

import { betterAuth } from "better-auth";
import { Pool } from "pg";
import {
  getRailwayCustomDomainYard,
  isLocalDatabase,
} from "@/lib/railway.server";
import { normalizeCustomDomainHost } from "@/lib/custom-domain";

let databasePool: Pool | undefined;

function createAuth(authBaseURL?: string) {
  const databaseUrl = process.env["DATABASE_URL"];
  const secret = process.env["BETTER_AUTH_SECRET"];
  const baseURL = process.env["BETTER_AUTH_URL"];
  if (!databaseUrl) throw new Error("Missing DATABASE_URL for Railway auth.");
  if (!secret || secret.length < 32)
    throw new Error(
      "Set BETTER_AUTH_SECRET to a random value of at least 32 characters.",
    );
  if (!baseURL)
    throw new Error("Set BETTER_AUTH_URL to the deployed app origin.");

  const googleClientId = process.env["GOOGLE_CLIENT_ID"];
  const googleClientSecret = process.env["GOOGLE_CLIENT_SECRET"];

  databasePool ??= new Pool({
    connectionString: databaseUrl,
    ssl: isLocalDatabase(databaseUrl) ? false : { rejectUnauthorized: false },
    max: 5,
  });
  const pool = databasePool;

  return betterAuth({
    appName: "VroomLink",
    baseURL: authBaseURL ?? baseURL,
    secret,
    trustedOrigins: authBaseURL ? [authBaseURL] : [baseURL],
    database: databasePool,
    // Accounts come from Google sign-in or an owner-issued temporary password, never public sign-up.
    emailAndPassword: { enabled: true, disableSignUp: true },
    socialProviders:
      googleClientId && googleClientSecret
        ? {
            google: {
              clientId: googleClientId,
              clientSecret: googleClientSecret,
            },
          }
        : {},
    user: {
      additionalFields: {
        mustChangePassword: {
          type: "boolean",
          required: false,
          defaultValue: false,
          input: false,
        },
      },
    },
    databaseHooks: {
      session: {
        create: {
          after: async (session) => {
            await pool.query(
              `update workers w
               set email_verified = true
               from "user" u
               where u.id = $1::uuid
                 and u."emailVerified"
                 and w.username is null
                 and (
                   w.auth_user_id = u.id
                   or lower(w.email) = lower(u.email)
                 )`,
              [session.userId],
            );
          },
        },
      },
      account: {
        create: {
          // Google proves mailbox ownership, so an owner-set temporary password must stop working.
          after: async (account) => {
            if (account.providerId === "credential") return;
            await pool.query(
              `delete from account
               where "userId" = $1::uuid and "providerId" = 'credential'
                 and exists (select 1 from "user" where id = $1::uuid and "mustChangePassword")`,
              [account.userId],
            );
            await pool.query(
              `update "user" set "mustChangePassword" = false where id = $1::uuid`,
              [account.userId],
            );
            if (account.providerId === "google") {
              await pool.query(
                `update workers
                 set email_verified = true
                 where username is null
                   and lower(email) = lower((
                     select email from "user" where id = $1::uuid
                   ))`,
                [account.userId],
              );
            }
          },
        },
      },
    },
    advanced: { database: { generateId: "uuid" } },
  });
}

let authInstance: ReturnType<typeof createAuth> | undefined;
const customDomainAuthInstances = new Map<
  string,
  ReturnType<typeof createAuth>
>();

export function getRailwayAuth() {
  authInstance ??= createAuth();
  return authInstance;
}

export async function getRailwayAuthForRequest(request: Request) {
  const requestHost = request.headers.get("host");
  if (!requestHost) return getRailwayAuth();

  const normalizedHost = normalizeCustomDomainHost(requestHost);
  if (!normalizedHost) return getRailwayAuth();
  const yard = await getRailwayCustomDomainYard(normalizedHost);
  if (!yard) return getRailwayAuth();

  const configuredBaseURL = process.env["BETTER_AUTH_URL"];
  if (!configuredBaseURL)
    throw new Error("Set BETTER_AUTH_URL to the deployed app origin.");

  let customOrigin: string;
  try {
    customOrigin = new URL(
      `${new URL(configuredBaseURL).protocol}//${requestHost}`,
    ).origin;
  } catch {
    return getRailwayAuth();
  }

  let instance = customDomainAuthInstances.get(customOrigin);
  if (!instance) {
    instance = createAuth(customOrigin);
    customDomainAuthInstances.set(customOrigin, instance);
  }
  return instance;
}

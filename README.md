# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

### Run everything locally (no Railway needed)

`npm run dev:local` starts a throwaway PostgreSQL inside the project (data lives
in `.local-db/`, which is git-ignored), applies every file in
`railway/migrations`, seeds a demo yard, and starts the app at
http://localhost:3000. Sign-in is email and password only (Google is disabled
locally). Every seeded account uses the password `Vroomlink123!`:

- `developer@vroomlink.test`: developer admin panel
- `owner@vroomlink.test`: owner workspace
- `manager@vroomlink.test`: yard manager workspace
- `salesperson@vroomlink.test`: salesperson workspace
- `broker@vroomlink.test`: broker dashboard

Run `npm run dev:local -- --reset` to wipe the local database and start fresh.
It never reads or writes the Railway `DATABASE_URL`, so you can deploy to
Railway afterwards by pushing as usual and setting the production variables.

### Test local builds from other devices

Copy `.env.example` to `.env.local` and put **test/sandbox** provider credentials
there. `.env.local` is git-ignored and loaded by `npm run dev:local`. Do not put
Railway's production `DATABASE_URL` in this file: the local runner creates and
uses its own PostgreSQL database on port `54329`, regardless of any configured
database URL. The existing `.env` is used by database migration commands, not
by `dev:local`.

To share the local app over a temporary Cloudflare HTTPS URL:

1. Install `cloudflared` (on Windows, `winget install --id Cloudflare.cloudflared`).
2. In one terminal run `npm run dev:tunnel`. Copy the `https://...trycloudflare.com`
   URL it prints; leave the tunnel running.
3. Set `BETTER_AUTH_URL` to that URL in `.env.local`, and set
   `MPESA_CALLBACK_URL` to `<that URL>/api/webhooks/mpesa`.
4. In Google Cloud, add the URL as an authorized origin and
   `<that URL>/api/auth/callback/google` as an authorized redirect URI. In
   Paystack's test dashboard, configure `<that URL>/api/webhooks/paystack` as
   the webhook URL. Quick Tunnel URLs change each time, so update these settings
   when the URL changes.
5. In another terminal run `npm run dev:local`, then open the tunnel URL from
   your devices.

Use Google OAuth credentials configured for that URL, Daraja sandbox
credentials (`MPESA_ENVIRONMENT=sandbox`), and Paystack test-mode credentials
and plan codes. Do not use live payment credentials for local testing.
`RESEND_API_KEY` is optional; without it, email delivery is skipped.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Railway PostgreSQL

The public vehicle catalog, booking deposits, authentication, and vehicle photos
all use Railway PostgreSQL; there is no Supabase dependency. Sign-in is handled
by [Better Auth](https://www.better-auth.com) with Google and email/password,
stored in the Railway database and carried in a secure session cookie. Set these
server environment variables (never expose them through a `VITE_` variable):

- `DATABASE_URL`: the Railway PostgreSQL connection string.
- `BETTER_AUTH_URL`: the deployed app origin, for example `https://app.example.com`.
- `BETTER_AUTH_SECRET`: a random string of at least 32 characters.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: a Google OAuth web client whose
  authorized redirect URI is `<BETTER_AUTH_URL>/api/auth/callback/google`.
- `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`,
  `MPESA_PASSKEY`, and `MPESA_CALLBACK_URL` for Safaricom Daraja STK Push.
  Set `MPESA_ENVIRONMENT=sandbox` when using Daraja sandbox credentials.
- `PAYSTACK_SECRET_KEY` and `PAYSTACK_PLAN_CODE_GROWTH`,
  `PAYSTACK_PLAN_CODE_PRO`, and
  `PAYSTACK_PLAN_CODE_ENTERPRISE` for recurring KES plans.
- `RESEND_API_KEY` and an optional verified `RESEND_FROM_EMAIL` for payment
  receipts. Without a Resend key, invoices are still recorded but email is not sent.

Staff prove ownership of their assigned email by signing in with Google first;
that verified sign-in links the matching worker record. Afterwards they can add
an email password from the account menu. Public email sign-up is disabled so an
unverified account can never claim a worker's access. Staff without a Google
account can instead be given a temporary password: the developer sets one when
registering an owner and owners set one when adding staff. That creates the login
and links the worker immediately, and the worker is forced to choose their own
password on first sign-in (blocked from every protected action until then). If an
owner-issued account later signs in with Google, the temporary password is
deleted. Super-admins are the rows
in `platform_admins`; add one with a verified sign-in email, for example
`insert into platform_admins (email) values ('you@example.com');`.

For Railway, build with `npm run build` and start with `npm start`. The start
script uses Railway's injected `PORT`; it defaults to port `8080` for local or
container environments that do not provide one. Vehicle photos are stored in the
`vehicle_images` table and served from `/api/vehicle-images/<id>`.

The initial Railway schema and demo catalog are in
[`railway/migrations/0001_vroomlink.sql`](./railway/migrations/0001_vroomlink.sql).
Review the migration and back up the target database before applying it. With
the project dependencies installed and `DATABASE_URL` set in `.env`, apply
migrations from PowerShell with:

```powershell
npm run db:migrate -- 0001_vroomlink.sql
npm run db:migrate -- 0002_link_authenticated_workers.sql
npm run db:migrate -- 0003_broker_sales.sql
npm run db:migrate -- 0004_super_admin_dealer_provisioning.sql
npm run db:migrate -- 0005_dealer_availability.sql
npm run db:migrate -- 0006_developer_yard_deletion.sql
npm run db:migrate -- 0007_add_broker_workspace_role.sql
npm run db:migrate -- 0008_separate_broker_and_salesperson_roles.sql
npm run db:migrate -- 0009_vehicle_details.sql
npm run db:migrate -- 0010_railway_auth_and_images.sql
npm run db:migrate -- 0011_temporary_passwords.sql
npm run db:migrate -- 0012_yard_stages.sql
npm run db:migrate -- 0013_vehicle_bay_location.sql
npm run db:migrate -- 0014_sale_salesperson.sql
npm run db:migrate -- 0015_deals_leads_commission.sql
npm run db:migrate -- 0016_broker_leads_status_and_payout.sql
npm run db:migrate -- 0017_partnership_requests.sql
npm run db:migrate -- 0018_billing_subscriptions.sql
npm run db:migrate -- 0019_public_showroom_inquiries.sql
npm run db:migrate -- 0020_subscription_workspace_lock.sql
npm run db:migrate -- 0021_remove_starter_plan.sql
npm run db:migrate -- 0022_yard_customer_deposits.sql
npm run db:migrate -- 0023_vehicle_video_urls.sql
npm run db:migrate -- 0024_partnership_request_responses.sql
npm run db:migrate -- 0025_vehicle_logbooks.sql
npm run db:migrate -- 0026_broker_workflows_and_contact_settings.sql
npm run db:migrate -- 0027_white_label_branding.sql
npm run db:migrate -- 0019_public_showroom_inquiries.sql
npm run db:migrate -- 0018_billing_subscriptions.sql
```

The migration runner executes the checked-in SQL file using the project's
PostgreSQL driver, so `psql` is not required. Do not paste `DATABASE_URL` into
chat or commit `.env` to Git.

The migration creates a restricted `vroomlink_app` role and grants it to the
database user that applies the migration. The server switches each pooled
connection to that role, so run the migration with the same login configured in
the server's `DATABASE_URL`. Do not expose `DATABASE_URL` through a `VITE_`
variable or client-side code.

The seeded vehicle rows preserve the current demo catalog only. Existing live
Supabase inventory, memberships, and subscription data are not copied by these
migrations and must be exported and imported before switching production
traffic to Railway. Migration `0010` clears every worker's old Supabase user ID;
each worker re-links by signing in with Google using the email on their worker
record, and Supabase passwords cannot be transferred, so workers set a new
password after that first sign-in. The linking operation cannot change an
existing user mapping; admins must provision the worker row with the matching
email before the worker signs in.

Existing listing photos hosted by Supabase are not copied by migration `0010`.
Before removing Supabase storage, export those images and re-upload them through
the vehicle editor, then remove the old photo URLs from each listing.

The broker and sales workflow is added by `0003_broker_sales.sql`. Apply it
after the first two migrations. It creates private per-vehicle wholesale and
commission terms, salesperson-owned leads, and completed vehicle sales. New
vehicle imports require a wholesale price and commission rate; existing
vehicles are not assigned invented trade terms and must have terms provisioned
before they appear in broker inventory. A broker commission is recorded only
when an authorized yard owner or salesperson records a completed sale, and the
database calculates it from the final sale price and the vehicle's configured
rate. Public catalog queries do not read trade-pricing records. Railway's
dealer UUID is also exposed as the tenant `yard_id`, and role checks in the
migration use security-definer `yard_role_of()` and `has_role()` helpers.
Migration `0004_super_admin_dealer_provisioning.sql` grants the application
role permission to create dealer and owner records only after the backend has
verified a super-admin from `platform_admins`. The developer panel uses this flow and
does not rely on a hardcoded client-side password.
Migration `0005_dealer_availability.sql` adds developer-controlled per-yard
shutdowns. A shut-down yard is blocked from worker access and its listings and
booking deposits are unavailable until a super-admin restores it. The Developer
Panel displays the yard's registered staff names, roles, sign-in emails, and
whether each email has been linked to a sign-in; passwords are never
available to the application.

The public home page lists active yards; each yard's public catalog is available
at `/yard/<slug>`. Yard QR codes link directly to that catalog. Migration
`0007_add_broker_workspace_role.sql` must be applied before
`0008_separate_broker_and_salesperson_roles.sql`: the latter moves existing
salesperson-role accounts to the broker workspace and existing yard managers to
the salesperson workspace. Yard owners manage staff and oversee the yard,
salespeople manage inventory and record sales, and brokers use the referral
workspace.

Dealer subscription state and scheduled downgrades are reconciled on app
transactions. For expiry processing independent of traffic, configure a Railway
scheduled job to run `select expire_dealer_subscriptions();` and
`select apply_scheduled_plan_downgrades();` periodically. Configure Daraja's
callback URL as `<BETTER_AUTH_URL>/api/webhooks/mpesa` and Paystack's webhook URL
as `<BETTER_AUTH_URL>/api/webhooks/paystack`; Paystack callbacks are verified
with `PAYSTACK_SECRET_KEY`. The owner Billing tab supports M-Pesa STK Push,
Paystack card renewals, end-of-period downgrades, and printable/CSV invoice
history. Apply migration `0018_billing_subscriptions.sql` before enabling these
provider callbacks.
Migration `0020_subscription_workspace_lock.sql` adds the super-admin
subscription status toggle and enforces locked workspaces in both application
authorization and row-level security. Inactive subscriptions show staff an
expired notice; owners retain billing-only access to renew their selected plan.
Successful payment callbacks reactivate the subscription automatically.

### Enterprise custom domains

After applying migration
[`0027_white_label_branding.sql`](./railway/migrations/0027_white_label_branding.sql),
an Enterprise yard owner can configure a custom domain and white-label logo
and color in Yard Settings. Route the verified domain to this application with
TLS enabled. Requests for verified Enterprise domains open the yard showroom
at `/` and provide owner, manager, sales, and broker workspaces on the same
host.

For Google sign-in on a custom domain, add
`https://<custom-domain>/api/auth/callback/google` to the Google OAuth
client's authorized redirect URIs. Email sign-in stays on the current domain.

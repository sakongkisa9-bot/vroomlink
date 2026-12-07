// Runs the whole app against a throwaway local PostgreSQL so no Railway account is needed.
// Usage: npm run dev:local            (start; keeps data between runs)
//        npm run dev:local -- --reset (wipe the local database first)
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { readdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { hashPassword } from "better-auth/crypto";
import EmbeddedPostgres from "embedded-postgres";
import postgres from "postgres";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = resolve(root, ".local-db", "data");
const migrationsDir = resolve(root, "railway", "migrations");

const DB_PORT = 54329;
const APP_PORT = 3000;
const APP_URL = `http://localhost:${APP_PORT}`;
const DATABASE_URL = `postgres://postgres:postgres@localhost:${DB_PORT}/vroomlink`;
const PASSWORD = "Vroomlink123!";

const accounts = [
  { name: "Local Developer", email: "developer@vroomlink.test", role: null },
  { name: "Local Owner", email: "owner@vroomlink.test", role: "OWNER" },
  {
    name: "Local Manager",
    email: "manager@vroomlink.test",
    role: "YARD_MANAGER",
  },
  {
    name: "Local Salesperson",
    email: "salesperson@vroomlink.test",
    role: "SALESPERSON",
  },
  { name: "Local Broker", email: "broker@vroomlink.test", role: "BROKER" },
];

const cars = [
  [
    "Toyota",
    "Harrier",
    2021,
    "In Yard",
    4_850_000,
    "/cars/harrier.jpg",
    "Japan",
  ],
  ["Mazda", "CX-5", 2020, "Port Clearing", 3_950_000, "/cars/cx5.jpg", "Japan"],
  [
    "Subaru",
    "Forester",
    2019,
    "On the Ocean",
    3_200_000,
    "/cars/forester.jpg",
    "Germany",
  ],
  ["Toyota", "Prado", 2018, "Purchased", 6_400_000, "/cars/prado.jpg", "Local"],
];

async function startDatabase() {
  if (process.argv.includes("--reset")) {
    await rm(resolve(root, ".local-db"), { recursive: true, force: true });
  }
  const server = new EmbeddedPostgres({
    databaseDir: dataDir,
    user: "postgres",
    password: "postgres",
    port: DB_PORT,
    persistent: true,
    onLog: () => {},
    onError: (message) => {
      if (/ERROR|FATAL/.test(String(message))) console.error(String(message));
    },
  });
  if (!existsSync(resolve(dataDir, "PG_VERSION"))) await server.initialise();
  await server.start();
  try {
    await server.createDatabase("vroomlink");
  } catch {
    // The database already exists from a previous run.
  }
  return server;
}

async function migrate(sql) {
  await sql`create table if not exists _local_migrations (name text primary key)`;
  const applied = new Set(
    (await sql`select name from _local_migrations`).map((row) => row.name),
  );
  const files = (await readdir(migrationsDir))
    .filter((name) => name.endsWith(".sql"))
    .sort();
  for (const name of files) {
    if (applied.has(name)) continue;
    await sql.file(resolve(migrationsDir, name));
    await sql`insert into _local_migrations (name) values (${name})`;
    console.log(`Applied ${name}`);
  }
}

async function seed(sql) {
  const [{ count }] = await sql`select count(*)::int as count from "user"`;
  if (count > 0) return false;

  const passwordHash = await hashPassword(PASSWORD);
  const [dealer] = await sql`
    insert into dealers (showroom_name, location, subscription_status, subscription_expires_at, slug, whatsapp_phone)
    values ('Local Demo Motors', 'Nairobi', 'ACTIVE', now() + interval '365 days', 'local-demo', '254700000000')
    returning id
  `;

  for (const account of accounts) {
    const [user] = await sql`
      insert into "user" (name, email, "emailVerified") values (${account.name}, ${account.email}, true)
      returning id
    `;
    await sql`
      insert into account ("accountId", "providerId", "userId", password)
      values (${user.id}, 'credential', ${user.id}, ${passwordHash})
    `;
    if (account.role) {
      await sql`
        insert into workers (dealer_id, auth_user_id, full_name, email, workspace_role, commission_rate_percent)
        values (${dealer.id}, ${user.id}, ${account.name}, ${account.email}, ${account.role}, ${account.role === "SALESPERSON" ? 1.5 : 0})
      `;
    } else {
      await sql`insert into platform_admins (email) values (${account.email})`;
    }
  }

  for (const [brand, model, year, stageName, price, image, source] of cars) {
    const [stage] = await sql`
      select id, is_public from yard_stages
      where yard_id = ${dealer.id} and name = ${stageName}
    `;
    const [car] = await sql`
      insert into cars (dealer_id, brand, model, year, transmission, fuel, stage_id, is_published, source_country, selling_price, images, mileage_km)
      values (${dealer.id}, ${brand}, ${model}, ${year}, 'Automatic', 'Petrol', ${stage.id}, ${stage.is_public}, ${source}, ${price}, ${[image]}, 42000)
      returning id
    `;
    await sql`
      insert into import_costs (car_id, dealer_id, cif_purchase_price, kra_import_duty, port_clearance_fees, flatbed_transport)
      values (${car.id}, ${dealer.id}, ${Math.round(price * 0.55)}, ${Math.round(price * 0.25)}, 60000, 25000)
    `;
    await sql`
      insert into vehicle_trade_pricing (car_id, yard_id, wholesale_price, broker_commission_rate_percent)
      values (${car.id}, ${dealer.id}, ${Math.round(price * 0.93)}, 2.5)
    `;
  }
  return true;
}

const database = await startDatabase();
let app;
let stopping = false;

async function shutdown(code = 0) {
  if (stopping) return;
  stopping = true;
  app?.kill();
  await database.stop().catch(() => {});
  process.exit(code);
}
process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());

try {
  const sql = postgres(DATABASE_URL, {
    max: 1,
    ssl: false,
    onnotice: () => {},
  });
  try {
    await migrate(sql);
    if (await seed(sql)) {
      console.log(
        "\nSeeded demo data. Sign in with any of these (password for all):",
        PASSWORD,
      );
      for (const account of accounts) console.log(`  ${account.email}`);
    }
  } finally {
    await sql.end();
  }
} catch (error) {
  console.error(
    "Local database setup failed:",
    error instanceof Error ? error.message : error,
  );
  await shutdown(1);
}

console.log(`\nLocal database ready. Starting the app at ${APP_URL}\n`);
app = spawn(
  process.execPath,
  [
    resolve(root, "node_modules", "vite", "bin", "vite.js"),
    "dev",
    "--host",
    "localhost",
    "--port",
    String(APP_PORT),
    "--strictPort",
  ],
  {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      DATABASE_URL,
      BETTER_AUTH_URL: process.env.BETTER_AUTH_URL || APP_URL,
      BETTER_AUTH_SECRET:
        process.env.BETTER_AUTH_SECRET ||
        "local-development-only-secret-do-not-deploy",
    },
  },
);
app.on("exit", (code) => void shutdown(code ?? 0));

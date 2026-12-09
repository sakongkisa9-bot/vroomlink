import { r as __exportAll$1 } from "../_runtime.mjs";
import { t as src_default } from "../_libs/postgres.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/railway.server-CvAf2UI0.js
var railway_server_CvAf2UI0_exports = /* @__PURE__ */ __exportAll$1({
	a: () => requireRailwaySystemActive,
	i: () => railway_server_exports,
	n: () => getRailwayCustomDomainYard,
	o: () => withRailwayTransaction,
	r: () => isLocalDatabase,
	t: () => getRailwayClient
});
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var railway_server_exports = /* @__PURE__ */ __exportAll({
	SystemMaintenanceError: () => SystemMaintenanceError,
	createRailwayBookingDeposit: () => createRailwayBookingDeposit,
	createRailwayCustomerDepositReservation: () => createRailwayCustomerDepositReservation,
	getRailwayClient: () => getRailwayClient,
	getRailwayCustomDomainYard: () => getRailwayCustomDomainYard,
	getRailwayPublicBrokerPhone: () => getRailwayPublicBrokerPhone,
	getRailwayPublicVehicle: () => getRailwayPublicVehicle,
	getRailwayPublicYardMarketplace: () => getRailwayPublicYardMarketplace,
	isLocalDatabase: () => isLocalDatabase,
	isRailwaySystemActive: () => isRailwaySystemActive,
	listRailwayPublicYards: () => listRailwayPublicYards,
	recordRailwayBrokerReferralActivity: () => recordRailwayBrokerReferralActivity,
	requireRailwaySystemActive: () => requireRailwaySystemActive,
	withRailwayTransaction: () => withRailwayTransaction
});
var client;
var SystemMaintenanceError = class extends Error {
	statusCode = 503;
	constructor() {
		super("System under maintenance");
		this.name = "SystemMaintenanceError";
	}
};
function isLocalDatabase(databaseUrl) {
	return [
		"localhost",
		"127.0.0.1",
		"[::1]"
	].includes(new URL(databaseUrl).hostname);
}
function getRailwayClient() {
	const databaseUrl = process.env["DATABASE_URL"];
	if (!databaseUrl) throw new Error("Missing DATABASE_URL. Configure the Railway PostgreSQL connection for the server.");
	client ??= src_default(databaseUrl, {
		max: 10,
		idle_timeout: 20,
		connect_timeout: 10,
		ssl: isLocalDatabase(databaseUrl) ? false : "require"
	});
	return client;
}
async function withRailwayTransaction(options, operation) {
	return (await getRailwayClient().begin(async (transaction) => {
		await transaction`set local role vroomlink_app`;
		await transaction`
      select
        set_config('app.user_id', ${options.userId ?? ""}, true),
        set_config('app.worker_email', ${options.workerEmail ?? "system"}, true),
        set_config('app.is_super_admin', ${options.superAdmin ? "true" : "false"}, true)
    `;
		const [settings] = await transaction`
      select is_system_active from global_settings where id = 1
    `;
		if (!settings) throw new Error("Global system settings have not been initialized.");
		if (!settings.is_system_active && !options.allowMaintenance) throw new SystemMaintenanceError();
		await transaction`select expire_dealer_subscriptions()`;
		await transaction`select apply_scheduled_plan_downgrades()`;
		return { value: await operation(transaction) };
	})).value;
}
async function isRailwaySystemActive() {
	return (await getRailwayClient().begin(async (transaction) => {
		await transaction`set local role vroomlink_app`;
		const [settings] = await transaction`
      select is_system_active from global_settings where id = 1
    `;
		if (!settings) throw new Error("Global system settings have not been initialized.");
		return { active: settings.is_system_active };
	})).active;
}
function safeKsh(value, field) {
	const amount = Number(value);
	if (!Number.isSafeInteger(amount) || amount < 0) throw new Error(`Railway returned an invalid ${field} value.`);
	return amount;
}
function mapPublicVehicle(row) {
	return {
		id: row.id,
		make: row.make,
		model: row.model,
		year: row.year,
		mileage_km: row.mileage_km,
		engine_cc: row.engine_cc,
		transmission: row.transmission,
		fuel: row.fuel,
		color: row.color,
		body_type: row.body_type,
		drive: row.drive,
		price_ksh: safeKsh(row.price_ksh, "selling price"),
		booking_deposit_ksh: safeKsh(row.booking_deposit_ksh, "booking deposit"),
		status: row.status,
		is_available: row.is_available,
		eta_date: row.eta_date,
		images: row.images,
		video_url: row.video_url,
		description: row.description,
		yard: {
			name: row.yard_name,
			location: row.yard_location,
			slug: row.yard_slug,
			whatsapp_phone: row.whatsapp_phone,
			deposit_enabled: row.deposit_enabled,
			payment_number: row.payment_number
		}
	};
}
var publicVehicleSelect = `
  select
    c.id,
    c.brand as make,
    c.model,
    c.year,
    c.mileage_km,
    c.engine_cc,
    c.transmission,
    c.fuel,
    c.color,
    c.body_type,
    c.drive,
    c.selling_price as price_ksh,
    c.booking_deposit_ksh,
    s.name as status,
    s.is_available,
    c.eta_date::text as eta_date,
    c.images,
    case when d.plan_tier in ('pro', 'enterprise') then c.video_url end
      as video_url,
    c.description,
    d.showroom_name as yard_name,
    d.location as yard_location,
    d.slug as yard_slug,
    d.whatsapp_phone,
    d.deposit_enabled,
    case when d.deposit_enabled then d.payment_number end as payment_number
  from cars c
  join dealers d on d.id = c.dealer_id
  join yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
  where c.is_published
    and d.is_active
    and d.subscription_status in ('trial', 'active')
    and coalesce(d.current_period_end, d.subscription_expires_at) > now()
`;
async function getRailwayCustomDomainYard(host) {
	const normalized = host.toLowerCase();
	return withRailwayTransaction({}, async (transaction) => {
		const [yard] = await transaction`
      select slug, showroom_name as name, logo_url, brand_color from dealers
      where regexp_replace(lower(custom_domain), '^www\\.', '') = ${normalized}
        and custom_domain_verified
        and plan_tier = 'enterprise'
        and is_active
        and subscription_status in ('trial', 'active')
        and coalesce(current_period_end, subscription_expires_at) > now()
      limit 1
    `;
		return yard ? {
			slug: yard.slug,
			name: yard.name,
			logoUrl: yard.logo_url,
			brandColor: yard.brand_color
		} : null;
	});
}
async function listRailwayPublicYards() {
	return withRailwayTransaction({}, async (transaction) => {
		return [...await transaction`
      select d.slug, d.showroom_name as name, d.location, d.logo_url,
        d.brand_color,
        count(c.id)::integer as vehicle_count
      from dealers d
      left join cars c
        on c.dealer_id = d.id
        and c.is_published
        and not exists (
          select 1 from vehicle_sales vs where vs.car_id = c.id
        )
      where d.is_active
        and d.subscription_status in ('trial', 'active')
        and coalesce(d.current_period_end, d.subscription_expires_at) > now()
      group by d.id
      order by d.showroom_name
    `];
	});
}
async function getRailwayPublicYardMarketplace(slug) {
	return withRailwayTransaction({}, async (transaction) => {
		const [yard] = await transaction`
      select d.slug, d.showroom_name as name, d.location, d.logo_url,
        d.brand_color, d.plan_tier,
        count(c.id)::integer as vehicle_count, d.deposit_enabled,
        d.whatsapp_phone,
        case when d.deposit_enabled then d.deposit_amount_kes::text end
          as deposit_amount_kes,
        case when d.deposit_enabled then d.payment_method end as payment_method,
        case when d.deposit_enabled then d.payment_number end as payment_number,
        case when d.deposit_enabled then d.payment_account end as payment_account,
        case when d.deposit_enabled then d.payment_account_name end
          as payment_account_name
      from dealers d
      left join cars c
        on c.dealer_id = d.id
        and c.is_published
        and not exists (
          select 1 from vehicle_sales vs where vs.car_id = c.id
        )
      where d.slug = ${slug}
        and d.is_active
        and d.subscription_status in ('trial', 'active')
        and coalesce(d.current_period_end, d.subscription_expires_at) > now()
      group by d.id
      limit 1
    `;
		if (!yard) return {
			yard: null,
			vehicles: []
		};
		yard.deposit_amount_kes = yard.deposit_amount_kes === null || yard.deposit_amount_kes === void 0 ? null : safeKsh(yard.deposit_amount_kes, "customer deposit");
		return {
			yard,
			vehicles: (await transaction.unsafe(`${publicVehicleSelect} and d.slug = $1 order by c.created_at desc`, [slug])).map(mapPublicVehicle)
		};
	});
}
async function getRailwayPublicBrokerPhone(yardSlug, brokerId) {
	return withRailwayTransaction({}, async (transaction) => {
		const [worker] = await transaction`
      select w.phone
      from workers w
      join dealers d on d.id = w.dealer_id
      where d.slug = ${yardSlug}
        and w.id = ${brokerId}
        and w.workspace_role = 'BROKER'
        and w.is_active
        and d.is_active
        and d.subscription_status in ('trial', 'active')
        and coalesce(d.current_period_end, d.subscription_expires_at) > now()
      limit 1
    `;
		return worker?.phone ?? null;
	});
}
async function recordRailwayBrokerReferralActivity(input) {
	return withRailwayTransaction({}, async (transaction) => {
		const [activity] = await transaction`
      insert into broker_referral_activity (
        yard_id, broker_worker_id, car_id, activity_type
      )
      select d.id, w.id, ${input.vehicleId ?? null}::uuid, ${input.activityType}
      from dealers d
      join workers w on w.dealer_id = d.id
      left join cars c on c.id = ${input.vehicleId ?? null}::uuid
        and c.dealer_id = d.id
        and c.is_published
        and c.deleted_at is null
      where d.slug = ${input.yardSlug}
        and w.id = ${input.brokerId}
        and w.workspace_role = 'BROKER'
        and w.is_active
        and d.is_active
        and d.subscription_status in ('trial', 'active')
        and coalesce(d.current_period_end, d.subscription_expires_at) > now()
        and (${input.vehicleId ?? null}::uuid is null or c.id is not null)
      returning id
    `;
		return { recorded: Boolean(activity) };
	});
}
async function createRailwayCustomerDepositReservation(input) {
	return withRailwayTransaction({}, async (transaction) => {
		await transaction`select set_config('app.customer_deposit_return', 'true', true)`;
		const [reservation] = await transaction`
      insert into customer_deposit_reservations (
        yard_id, car_id, client_name, client_phone, amount_sent_kes,
        transaction_code, referral_worker_id
      )
      select c.dealer_id, c.id, ${input.customerName}, ${input.customerPhone},
        ${input.amountSentKsh}, ${input.transactionCode},
        case when public.is_active_yard_referral_worker(
          ${input.referralWorkerId}::uuid, c.dealer_id
        ) then ${input.referralWorkerId}::uuid else null end
      from cars c
      join dealers d on d.id = c.dealer_id
      join yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
      where c.id = ${input.vehicleId}
        and c.is_published and c.deleted_at is null
        and s.is_available
        and d.deposit_enabled
        and nullif(btrim(d.payment_number), '') is not null
        and d.is_active
        and d.subscription_status in ('trial', 'active')
        and coalesce(d.current_period_end, d.subscription_expires_at) > now()
        and not car_is_sold(c.id)
        and not exists (
          select 1 from customer_deposit_reservations r
          where r.car_id = c.id and r.status in ('pending_verification', 'reserved')
        )
        and not public.car_has_open_vehicle_deal(c.id)
      on conflict do nothing
      returning id
    `;
		if (!reservation) throw new Error("This vehicle is unavailable for deposit reservations right now.");
		if (input.referralWorkerId) await transaction`
        insert into broker_referral_activity (
          yard_id, broker_worker_id, car_id, activity_type,
          customer_name, customer_phone
        )
        select c.dealer_id, w.id, c.id, 'deposit',
          ${input.customerName}, ${input.customerPhone}
        from cars c
        join workers w on w.id = ${input.referralWorkerId}::uuid
          and w.dealer_id = c.dealer_id
          and w.workspace_role = 'BROKER'
          and w.is_active
        where c.id = ${input.vehicleId}
      `;
		return { reservationId: reservation.id };
	});
}
async function getRailwayPublicVehicle(id, yardSlug) {
	return withRailwayTransaction({}, async (transaction) => {
		const rows = yardSlug ? await transaction.unsafe(`${publicVehicleSelect} and c.id = $1 and d.slug = $2 limit 1`, [id, yardSlug]) : await transaction.unsafe(`${publicVehicleSelect} and c.id = $1 limit 1`, [id]);
		return rows[0] ? mapPublicVehicle(rows[0]) : null;
	});
}
async function createRailwayBookingDeposit(input) {
	return withRailwayTransaction({}, async (transaction) => {
		await transaction`select set_config('app.booking_deposit_return', 'true', true)`;
		const deposit = (await transaction`
      insert into booking_deposits (
        vehicle_id, dealer_id, customer_name, customer_phone, referral_broker_id,
        amount_ksh, preferred_date, note
      )
      select c.id, c.dealer_id, ${input.customerName}, ${input.customerPhone},
        case when public.is_active_yard_referral_worker(
          ${input.referralBrokerId}::uuid, c.dealer_id
        ) then ${input.referralBrokerId}::uuid else null end,
        c.booking_deposit_ksh,
        ${input.preferredDate}::date, ${input.note}
      from cars c
      join dealers d on d.id = c.dealer_id
      where c.id = ${input.vehicleId}
        and c.is_published
        and d.is_active
        and d.subscription_status in ('trial', 'active')
        and coalesce(d.current_period_end, d.subscription_expires_at) > now()
      returning id, amount_ksh, dealer_id
    `)[0];
		if (!deposit) throw new Error("Vehicle not found or no longer available.");
		if (input.referralBrokerId) {
			await transaction`
        select record_public_broker_lead(
          (select dealer_id from cars where id = ${input.vehicleId}),
          ${input.vehicleId}, ${input.referralBrokerId},
          ${input.customerName}, ${input.customerPhone},
          ${input.preferredDate}::date, ${input.note}
        )
      `;
			await transaction`
        insert into broker_referral_activity (
          yard_id, broker_worker_id, car_id, activity_type,
          customer_name, customer_phone
        )
        select c.dealer_id, w.id, c.id, 'viewing',
          ${input.customerName}, ${input.customerPhone}
        from cars c
        join workers w on w.id = ${input.referralBrokerId}::uuid
          and w.dealer_id = c.dealer_id
          and w.workspace_role = 'BROKER'
          and w.is_active
        where c.id = ${input.vehicleId}
      `;
		}
		return {
			reference: deposit.id.slice(0, 8).toUpperCase(),
			amount: safeKsh(deposit.amount_ksh, "booking deposit")
		};
	});
}
async function requireRailwaySystemActive() {
	if (!await isRailwaySystemActive()) throw new SystemMaintenanceError();
}
//#endregion
export { requireRailwaySystemActive as a, railway_server_CvAf2UI0_exports as i, getRailwayCustomDomainYard as n, withRailwayTransaction as o, isLocalDatabase as r, getRailwayClient as t };

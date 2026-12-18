import postgres, { type TransactionSql } from "postgres";
import type { PublicVehicle, PublicYard } from "./catalog.types";

let client: ReturnType<typeof postgres> | undefined;

export class SystemMaintenanceError extends Error {
  readonly statusCode = 503;

  constructor() {
    super("System under maintenance");
    this.name = "SystemMaintenanceError";
  }
}

// A local development database (see scripts/dev-local.mjs) has no TLS; hosted databases always require it.
export function isLocalDatabase(databaseUrl: string): boolean {
  return ["localhost", "127.0.0.1", "[::1]"].includes(
    new URL(databaseUrl).hostname,
  );
}

export function getRailwayClient() {
  const databaseUrl = process.env["DATABASE_URL"];
  if (!databaseUrl) {
    throw new Error(
      "Missing DATABASE_URL. Configure the Railway PostgreSQL connection for the server.",
    );
  }

  client ??= postgres(databaseUrl, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
    ssl: isLocalDatabase(databaseUrl) ? false : "require",
  });
  return client;
}

type TransactionOptions = {
  userId?: string;
  workerEmail?: string;
  superAdmin?: boolean;
  allowMaintenance?: boolean;
};

export async function withRailwayTransaction<T>(
  options: TransactionOptions,
  operation: (transaction: TransactionSql) => Promise<T>,
): Promise<T> {
  const result = await getRailwayClient().begin(async (transaction) => {
    await transaction`set local role vroomlink_app`;
    await transaction`
      select
        set_config('app.user_id', ${options.userId ?? ""}, true),
        set_config('app.worker_email', ${options.workerEmail ?? "system"}, true),
        set_config('app.is_super_admin', ${options.superAdmin ? "true" : "false"}, true)
    `;

    const [settings] = await transaction<{ is_system_active: boolean }[]>`
      select is_system_active from global_settings where id = 1
    `;
    if (!settings)
      throw new Error("Global system settings have not been initialized.");
    if (!settings.is_system_active && !options.allowMaintenance) {
      throw new SystemMaintenanceError();
    }

    await transaction`select expire_dealer_subscriptions()`;
    await transaction`select apply_scheduled_plan_downgrades()`;
    return { value: await operation(transaction) };
  });
  return result.value;
}

export async function isRailwaySystemActive(): Promise<boolean> {
  const result = await getRailwayClient().begin(async (transaction) => {
    await transaction`set local role vroomlink_app`;
    const [settings] = await transaction<{ is_system_active: boolean }[]>`
      select is_system_active from global_settings where id = 1
    `;
    if (!settings)
      throw new Error("Global system settings have not been initialized.");
    return { active: settings.is_system_active };
  });
  return result.active;
}

type PublicVehicleRow = {
  id: string;
  make: string;
  model: string;
  year: number;
  mileage_km: number;
  engine_cc: number | null;
  transmission: string;
  fuel: string;
  color: string | null;
  body_type: string | null;
  drive: string | null;
  price_ksh: string | number;
  booking_deposit_ksh: string | number;
  status: string;
  is_available: boolean;
  eta_date: string | null;
  images: string[];
  video_url: string | null;
  description: string | null;
  condition_grade: string | null;
  accident_history: string | null;
  service_history: string | null;
  inspection_notes: string | null;
  yard_name: string;
  yard_location: string;
  yard_slug: string;
  whatsapp_phone: string;
  deposit_enabled: boolean;
  payment_number: string | null;
};

function safeKsh(value: string | number, field: string): number {
  const amount = Number(value);
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new Error(`Railway returned an invalid ${field} value.`);
  }
  return amount;
}

function mapPublicVehicle(row: PublicVehicleRow): PublicVehicle {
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
    condition_grade: row.condition_grade,
    accident_history: row.accident_history,
    service_history: row.service_history,
    inspection_notes: row.inspection_notes,
    yard: {
      name: row.yard_name,
      location: row.yard_location,
      slug: row.yard_slug,
      whatsapp_phone: row.whatsapp_phone,
      deposit_enabled: row.deposit_enabled,
      payment_number: row.payment_number,
    },
  };
}

const publicVehicleSelect = `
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
    c.condition_grade,
    c.accident_history,
    c.service_history,
    c.inspection_notes,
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
    and (coalesce(d.current_period_end, d.subscription_expires_at) > now()
      or (d.subscription_status = 'active' and d.current_period_end is null))
`;

export async function getRailwayCustomDomainYard(host: string): Promise<{
  slug: string;
  name: string;
  logoUrl: string | null;
  brandColor: string;
} | null> {
  const normalized = host.toLowerCase();
  return withRailwayTransaction({}, async (transaction) => {
    const [yard] = await transaction<
      {
        slug: string;
        name: string;
        logo_url: string | null;
        brand_color: string;
      }[]
    >`
      select slug, showroom_name as name, logo_url, brand_color from dealers
      where regexp_replace(lower(custom_domain), '^www\\.', '') = ${normalized}
        and custom_domain_verified
        and plan_tier = 'enterprise'
        and is_active
        and subscription_status in ('trial', 'active')
        and (coalesce(current_period_end, subscription_expires_at) > now()
          or (subscription_status = 'active' and current_period_end is null))
      limit 1
    `;
    return yard
      ? {
          slug: yard.slug,
          name: yard.name,
          logoUrl: yard.logo_url,
          brandColor: yard.brand_color,
        }
      : null;
  });
}

export async function listRailwayPublicYards(): Promise<PublicYard[]> {
  return withRailwayTransaction({}, async (transaction) => {
    const yards = await transaction<PublicYard[]>`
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
        and (coalesce(d.current_period_end, d.subscription_expires_at) > now()
          or (d.subscription_status = 'active' and d.current_period_end is null))
      group by d.id
      order by d.showroom_name
    `;
    return [...yards];
  });
}

export async function getRailwayPublicYardMarketplace(slug: string): Promise<{
  yard: PublicYard | null;
  vehicles: PublicVehicle[];
}> {
  return withRailwayTransaction({}, async (transaction) => {
    const [yard] = await transaction<PublicYard[]>`
      select d.slug, d.showroom_name as name, d.location, d.logo_url,
        d.brand_color, d.plan_tier, d.hero_bg_url, d.hero_tagline, d.about_story,
        d.physical_address, d.dealership_terms,
        d.instagram_url, d.tiktok_url, d.testimonials_json, d.faqs_json,
        (
          select w.email from workers w
          where w.dealer_id = d.id
            and w.workspace_role = 'OWNER'
            and w.is_active
          order by w.created_at
          limit 1
        ) as contact_email,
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
        and (coalesce(d.current_period_end, d.subscription_expires_at) > now()
          or (d.subscription_status = 'active' and d.current_period_end is null))
      group by d.id
      limit 1
    `;
    if (!yard) return { yard: null, vehicles: [] };

    yard.deposit_amount_kes =
      yard.deposit_amount_kes === null || yard.deposit_amount_kes === undefined
        ? null
        : safeKsh(yard.deposit_amount_kes, "customer deposit");

    const rows = await transaction.unsafe<PublicVehicleRow[]>(
      `${publicVehicleSelect} and d.slug = $1 order by c.created_at desc`,
      [slug],
    );
    return { yard, vehicles: rows.map(mapPublicVehicle) };
  });
}

export async function getRailwayPublicBrokerPhone(
  yardSlug: string,
  brokerId: string,
): Promise<string | null> {
  return withRailwayTransaction({}, async (transaction) => {
    const [worker] = await transaction<{ phone: string }[]>`
      select w.phone
      from workers w
      join dealers d on d.id = w.dealer_id
      where d.slug = ${yardSlug}
        and w.id = ${brokerId}
        and w.workspace_role = 'BROKER'
        and w.is_active
        and d.is_active
        and d.subscription_status in ('trial', 'active')
        and (coalesce(d.current_period_end, d.subscription_expires_at) > now()
          or (d.subscription_status = 'active' and d.current_period_end is null))
      limit 1
    `;
    return worker?.phone ?? null;
  });
}

export async function recordRailwayBrokerReferralActivity(input: {
  yardSlug: string;
  brokerId: string;
  vehicleId?: string;
  activityType: "visit" | "viewing" | "deposit" | "whatsapp";
}): Promise<{ recorded: boolean }> {
  const result = await withRailwayTransaction({}, async (transaction) => {
    const [activity] = await transaction<{ id: string; yard_id: string }[]>`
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
        and (coalesce(d.current_period_end, d.subscription_expires_at) > now()
          or (d.subscription_status = 'active' and d.current_period_end is null))
        and (${input.vehicleId ?? null}::uuid is null or c.id is not null)
      returning id, yard_id
    `;
    return {
      recorded: Boolean(activity),
      yardId: activity?.yard_id ?? null,
    };
  });
  if (
    result.recorded &&
    result.yardId &&
    (input.activityType === "viewing" || input.activityType === "whatsapp")
  ) {
    const { sendPushToYardUsers } = await import("./push.server");
    await sendPushToYardUsers(
      result.yardId,
      ["OWNER", "YARD_MANAGER", "BROKER", "SALESPERSON"],
      {
        title:
          input.activityType === "whatsapp"
            ? "New broker referral inquiry"
            : "New broker referral viewing",
        body: "A new client opened a broker referral inquiry.",
        url: "/",
      },
      [input.brokerId],
    );
  }
  return { recorded: result.recorded };
}

export async function createRailwayCustomerDepositReservation(input: {
  vehicleId: string;
  customerName: string;
  customerPhone: string;
  amountSentKsh: number;
  transactionCode: string;
  referralWorkerId: string | null;
}): Promise<{ reservationId: string }> {
  const result = await withRailwayTransaction({}, async (transaction) => {
    await transaction`select set_config('app.customer_deposit_return', 'true', true)`;
    const [reservation] = await transaction<
      { id: string; yard_id: string }[]
    >`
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
        and (coalesce(d.current_period_end, d.subscription_expires_at) > now()
          or (d.subscription_status = 'active' and d.current_period_end is null))
        and not car_is_sold(c.id)
        and not exists (
          select 1 from customer_deposit_reservations r
          where r.car_id = c.id and r.status in ('pending_verification', 'reserved')
        )
        and not public.car_has_open_vehicle_deal(c.id)
      on conflict do nothing
      returning id, yard_id
    `;
    if (!reservation)
      throw new Error(
        "This vehicle is unavailable for deposit reservations right now.",
      );
    if (input.referralWorkerId) {
      await transaction`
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
    }
    return { reservationId: reservation.id, yardId: reservation.yard_id };
  });
  const { sendPushToYardUsers } = await import("./push.server");
  await sendPushToYardUsers(
    result.yardId,
    ["OWNER", "YARD_MANAGER"],
    {
      title: "M-Pesa deposit submitted",
      body: `${input.customerName} submitted a customer deposit confirmation.`,
      url: "/",
    },
  );
  return { reservationId: result.reservationId };
}

export async function getRailwayPublicVehicle(
  id: string,
  yardSlug?: string,
): Promise<PublicVehicle | null> {
  return withRailwayTransaction({}, async (transaction) => {
    const rows = yardSlug
      ? await transaction.unsafe<PublicVehicleRow[]>(
          `${publicVehicleSelect} and c.id = $1 and d.slug = $2 limit 1`,
          [id, yardSlug],
        )
      : await transaction.unsafe<PublicVehicleRow[]>(
          `${publicVehicleSelect} and c.id = $1 limit 1`,
          [id],
        );
    return rows[0] ? mapPublicVehicle(rows[0]) : null;
  });
}

export async function createRailwayBookingDeposit(input: {
  vehicleId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  referralBrokerId: string | null;
  preferredDate: string | null;
  note: string | null;
}): Promise<{ reference: string; amount: number }> {
  const result = await withRailwayTransaction({}, async (transaction) => {
    await transaction`select set_config('app.booking_deposit_return', 'true', true)`;
    const rows = await transaction<
      {
        id: string;
        amount_ksh: string | number;
        dealer_id: string;
        referral_broker_id: string | null;
      }[]
    >`
      insert into booking_deposits (
        vehicle_id, dealer_id, customer_name, customer_phone, referral_broker_id,
        amount_ksh, preferred_date, note, customer_email
      )
      select c.id, c.dealer_id, ${input.customerName}, ${input.customerPhone},
        case when public.is_active_yard_referral_worker(
          ${input.referralBrokerId}::uuid, c.dealer_id
        ) then ${input.referralBrokerId}::uuid else null end,
        c.booking_deposit_ksh,
        ${input.preferredDate}::date, ${input.note}, ${input.customerEmail}
      from cars c
      join dealers d on d.id = c.dealer_id
      where c.id = ${input.vehicleId}
        and c.is_published
        and d.is_active
        and d.subscription_status in ('trial', 'active')
        and (coalesce(d.current_period_end, d.subscription_expires_at) > now()
          or (d.subscription_status = 'active' and d.current_period_end is null))
      returning id, amount_ksh, dealer_id, referral_broker_id
    `;
    const deposit = rows[0];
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
      amount: safeKsh(deposit.amount_ksh, "booking deposit"),
      yardId: deposit.dealer_id,
      assignedWorkerIds: deposit.referral_broker_id
        ? [deposit.referral_broker_id]
        : [],
    };
  });
  const { sendPushToYardUsers } = await import("./push.server");
  await sendPushToYardUsers(
    result.yardId,
    ["OWNER", "YARD_MANAGER", "BROKER", "SALESPERSON"],
    {
      title: "New booking inquiry",
      body: `${input.customerName} submitted a new vehicle viewing request.`,
      url: "/",
    },
    result.assignedWorkerIds,
  );
  return { reference: result.reference, amount: result.amount };
}

export async function createRailwayCustomerRating(input: {
  yardSlug: string;
  name: string;
  rating: number;
  comment: string;
}): Promise<{ saved: true }> {
  return withRailwayTransaction({}, async (transaction) => {
    const [dealer] = await transaction<{ id: string }[]>`
      update dealers
      set testimonials_json = testimonials_json || jsonb_build_array(
        jsonb_build_object(
          'name', ${input.name},
          'location', 'Verified buyer',
          'quote', ${input.comment || "Verified buyer rating."},
          'rating', ${input.rating}
        )
      ),
      updated_at = now()
      where slug = ${input.yardSlug}
        and is_active
        and is_system_active()
        and subscription_status in ('trial', 'active')
        and (coalesce(current_period_end, subscription_expires_at) > now()
          or (subscription_status = 'active' and current_period_end is null))
      returning id
    `;
    if (!dealer) throw new Error("This yard is not available.");
    return { saved: true };
  });
}

export async function createRailwayBuyerRegistration(input: {
  yardSlug: string;
  fullName: string;
  phone: string;
  email: string | null;
  nationalIdOrPassport: string;
  kraPin: string | null;
  interestedVehicleId: string | null;
  budgetKsh: number | null;
  paymentMethod: "cash" | "bank_finance" | "installment";
  notes: string | null;
}): Promise<{ success: true; buyerId: string }> {
  const digits = input.phone.replace(/\D/g, "");
  const normalizedPhone =
    digits.startsWith("0")
      ? `254${digits.slice(1)}`
      : digits.startsWith("7") || digits.startsWith("1")
        ? `254${digits}`
        : digits;
  const result = await withRailwayTransaction({}, async (transaction) => {
    await transaction`
      select set_config('app.buyer_registration_return', 'true', true)
    `;
    const [dealer] = await transaction<{ id: string }[]>`
      select d.id
      from dealers d
      where d.slug = ${input.yardSlug}
        and d.is_active
        and d.subscription_status in ('trial', 'active')
        and (
          coalesce(d.current_period_end, d.subscription_expires_at) > now()
          or (
            d.subscription_status = 'active'
            and d.current_period_end is null
          )
        )
      limit 1
    `;
    if (!dealer)
      throw new Error(
        "The yard or selected vehicle is not available for registration.",
      );

    const [existing] = await transaction<{ id: string }[]>`
      select id
      from yard_buyers
      where yard_id = ${dealer.id}::uuid
        and status = 'pending_approval'
        and created_at >= now() - interval '10 minutes'
        and case
          when regexp_replace(phone, '[^0-9]', '', 'g') like '0%' then
            '254' || substr(regexp_replace(phone, '[^0-9]', '', 'g'), 2)
          when regexp_replace(phone, '[^0-9]', '', 'g') like '7%'
            or regexp_replace(phone, '[^0-9]', '', 'g') like '1%' then
            '254' || regexp_replace(phone, '[^0-9]', '', 'g')
          else regexp_replace(phone, '[^0-9]', '', 'g')
        end = ${normalizedPhone}
      order by created_at desc
      limit 1
    `;

    if (existing) {
      const [updated] = await transaction<{ id: string }[]>`
        update yard_buyers
        set full_name = ${input.fullName},
          phone = ${normalizedPhone},
          email = ${input.email},
          national_id_or_passport = ${input.nationalIdOrPassport},
          kra_pin = ${input.kraPin},
          interested_vehicle_id = ${input.interestedVehicleId}::uuid,
          budget_ksh = ${input.budgetKsh},
          payment_method = ${input.paymentMethod},
          notes = ${input.notes}
        where id = ${existing.id}::uuid
          and yard_id = ${dealer.id}::uuid
          and status = 'pending_approval'
        returning id
      `;
      if (updated) return { buyerId: String(updated.id), yardId: dealer.id, inserted: false };
    }

    const [buyer] = await transaction<{ id: string; yard_id: string }[]>`
      insert into yard_buyers (
        yard_id, full_name, phone, email, national_id_or_passport, kra_pin,
        interested_vehicle_id, budget_ksh, payment_method, status,
        registered_by_source, notes
      )
      select d.id, ${input.fullName}, ${normalizedPhone}, ${input.email},
        ${input.nationalIdOrPassport}, ${input.kraPin},
        ${input.interestedVehicleId}::uuid, ${input.budgetKsh},
        ${input.paymentMethod}, 'pending_approval', 'self_qr', ${input.notes}
      from dealers d
      where d.slug = ${input.yardSlug}
        and d.is_active
        and d.subscription_status in ('trial', 'active')
        and (
          coalesce(d.current_period_end, d.subscription_expires_at) > now()
          or (
            d.subscription_status = 'active'
            and d.current_period_end is null
          )
        )
        and (
          ${input.interestedVehicleId}::uuid is null
          or exists (
            select 1
            from cars c
            join yard_stages s
              on s.id = c.stage_id and s.yard_id = c.dealer_id
            where c.id = ${input.interestedVehicleId}::uuid
              and c.dealer_id = d.id
              and c.is_published
              and c.deleted_at is null
              and s.is_available
              and not exists (
                select 1 from vehicle_sales vs where vs.car_id = c.id
              )
          )
        )
      returning id, yard_id
    `;
    if (!buyer)
      throw new Error(
        "The yard or selected vehicle is not available for registration.",
      );
    return {
      buyerId: String(buyer.id),
      yardId: String(buyer.yard_id),
      inserted: true,
    };
  });

  if (result.inserted) {
    const { sendPushToYardUsers } = await import("./push.server");
    await sendPushToYardUsers(
      result.yardId,
      ["OWNER", "YARD_MANAGER"],
      {
        title: `New Walk-In Buyer Registration: ${input.fullName} — Tap to Approve`,
        body: "A new walk-in buyer registration is waiting for approval.",
        url: "/",
      },
    );
  }
  return { success: true, buyerId: String(result?.buyerId ?? "") };
}

export async function saveRailwayBuyerPushToken(
  phone: string,
  token: string,
): Promise<{ saved: true }> {
  const digits = phone.replace(/\D/g, "");
  const normalizedPhone =
    digits.startsWith("0")
      ? `254${digits.slice(1)}`
      : digits.startsWith("7") || digits.startsWith("1")
        ? `254${digits}`
        : digits;
  await withRailwayTransaction({}, async (transaction) => {
    await transaction`
      insert into buyer_push_tokens (phone, token, updated_at)
      values (${normalizedPhone}, ${token}, now())
      on conflict (phone, token) do update
      set updated_at = now()
    `;
  });
  return { saved: true };
}

export async function getRailwayBuyerGarage(
  yardSlug: string,
  identifier: string,
): Promise<{
  registration: {
    full_name: string;
    status: "pending_approval" | "approved" | "converted_to_sale";
    created_at: string;
  } | null;
  viewingRequests: {
    id: string;
    vehicle_name: string;
    status: "pending" | "accepted" | "rejected";
    preferred_date: string | null;
    note: string | null;
    confirmed_note: string | null;
    confirmed_at: string | null;
    test_drive_status:
      | "not_scheduled"
      | "test_drive_scheduled"
      | "test_drive_completed"
      | "negotiating"
      | "closed_sold";
    test_drive_note: string | null;
    test_drive_scheduled_at: string | null;
    test_drive_completed_at: string | null;
    created_at: string;
  }[];
  deposits: {
    id: string;
    vehicle_name: string;
    status: "pending_verification" | "reserved" | "rejected";
    amount_sent_kes: string;
    transaction_code: string;
    created_at: string;
  }[];
}> {
  const normalizedIdentifier = identifier.trim().toLowerCase();
  const digits = identifier.replace(/\D/g, "");
  const normalizedPhone =
    digits.startsWith("0")
      ? `254${digits.slice(1)}`
      : digits.startsWith("7") || digits.startsWith("1")
        ? `254${digits}`
        : digits;
  const phoneIdentifier =
    normalizedPhone.length >= 10 ? normalizedPhone : "__no_phone__";
  const emailIdentifier = normalizedIdentifier.includes("@")
    ? normalizedIdentifier
    : "__no_email__";

  return withRailwayTransaction({}, async (transaction) => {
    await transaction`
      select
        set_config('app.booking_deposit_return', 'true', true),
        set_config('app.buyer_registration_return', 'true', true),
        set_config('app.customer_deposit_return', 'true', true)
    `;
    const [yard] = await transaction<{ id: string }[]>`
      select id from dealers
      where slug = ${yardSlug}
        and is_active
        and subscription_status in ('trial', 'active')
      limit 1
    `;
    if (!yard) throw new Error("This yard is not available.");

    const [registration] = await transaction<
      {
        full_name: string;
        status: "pending_approval" | "approved" | "converted_to_sale";
        created_at: string;
      }[]
    >`
      select full_name, status, created_at::text
      from yard_buyers
      where yard_id = ${yard.id}::uuid
        and (
          lower(trim(coalesce(email, ''))) = ${emailIdentifier}
          or case
            when regexp_replace(phone, '[^0-9]', '', 'g') like '0%' then
              '254' || substr(regexp_replace(phone, '[^0-9]', '', 'g'), 2)
            when regexp_replace(phone, '[^0-9]', '', 'g') like '7%'
              or regexp_replace(phone, '[^0-9]', '', 'g') like '1%' then
              '254' || regexp_replace(phone, '[^0-9]', '', 'g')
            else regexp_replace(phone, '[^0-9]', '', 'g')
          end = ${phoneIdentifier}
        )
      order by created_at desc
      limit 1
    `;

    const viewingRequests = await transaction<
      {
        id: string;
        vehicle_name: string;
        status: "pending" | "accepted" | "rejected";
        preferred_date: string | null;
        note: string | null;
        confirmed_note: string | null;
        confirmed_at: string | null;
        test_drive_status:
          | "not_scheduled"
          | "test_drive_scheduled"
          | "test_drive_completed"
          | "negotiating"
          | "closed_sold";
        test_drive_note: string | null;
        test_drive_scheduled_at: string | null;
        test_drive_completed_at: string | null;
        created_at: string;
      }[]
    >`
      select b.id,
        c.year::text || ' ' || c.brand || ' ' || c.model as vehicle_name,
        b.status, b.preferred_date::text, b.note, b.confirmed_note,
        b.confirmed_at::text,
        b.test_drive_status, b.test_drive_note,
        b.test_drive_scheduled_at::text, b.test_drive_completed_at::text,
        b.created_at::text
      from booking_deposits b
      join cars c on c.id = b.vehicle_id and c.dealer_id = b.dealer_id
      where b.dealer_id = ${yard.id}::uuid
        and (
          lower(trim(coalesce(b.customer_email, ''))) = ${emailIdentifier}
          or case
            when regexp_replace(b.customer_phone, '[^0-9]', '', 'g') like '0%'
              then '254' || substr(
                regexp_replace(b.customer_phone, '[^0-9]', '', 'g'), 2
              )
            when regexp_replace(b.customer_phone, '[^0-9]', '', 'g') like '7%'
              or regexp_replace(b.customer_phone, '[^0-9]', '', 'g') like '1%'
              then '254' || regexp_replace(
                b.customer_phone, '[^0-9]', '', 'g'
              )
            else regexp_replace(b.customer_phone, '[^0-9]', '', 'g')
          end = ${phoneIdentifier}
        )
      order by b.created_at desc
      limit 100
    `;

    const deposits = await transaction<
      {
        id: string;
        vehicle_name: string;
        status: "pending_verification" | "reserved" | "rejected";
        amount_sent_kes: string;
        transaction_code: string;
        created_at: string;
      }[]
    >`
      select r.id,
        c.year::text || ' ' || c.brand || ' ' || c.model as vehicle_name,
        r.status, r.amount_sent_kes::text, r.transaction_code,
        r.created_at::text
      from customer_deposit_reservations r
      join cars c on c.id = r.car_id and c.dealer_id = r.yard_id
      where r.yard_id = ${yard.id}::uuid
        and case
          when regexp_replace(r.client_phone, '[^0-9]', '', 'g') like '0%'
            then '254' || substr(
              regexp_replace(r.client_phone, '[^0-9]', '', 'g'), 2
            )
          when regexp_replace(r.client_phone, '[^0-9]', '', 'g') like '7%'
            or regexp_replace(r.client_phone, '[^0-9]', '', 'g') like '1%'
            then '254' || regexp_replace(
              r.client_phone, '[^0-9]', '', 'g'
            )
          else regexp_replace(r.client_phone, '[^0-9]', '', 'g')
        end = ${phoneIdentifier}
      order by r.created_at desc
      limit 100
    `;

    return {
      registration: registration ?? null,
      viewingRequests,
      deposits,
    };
  });
}

export async function requireRailwaySystemActive(): Promise<void> {
  if (!(await isRailwaySystemActive())) throw new SystemMaintenanceError();
}

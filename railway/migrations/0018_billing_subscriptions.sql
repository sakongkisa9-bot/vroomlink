begin;

drop policy if exists dealers_public_read on public.dealers;
drop policy if exists cars_public_read on public.cars;
drop policy if exists booking_deposits_public_create on public.booking_deposits;
drop policy if exists vehicle_images_public_read on public.vehicle_images;
drop index if exists public.dealers_subscription_expiry_idx;

alter table public.dealers
  alter column subscription_status drop default,
  alter column subscription_status type text using lower(subscription_status::text),
  alter column subscription_status set default 'trial',
  add column plan_tier text not null default 'growth'
    check (plan_tier in ('growth', 'pro', 'enterprise')),
  add column scheduled_plan_tier text
    check (scheduled_plan_tier is null or scheduled_plan_tier in ('growth', 'pro', 'enterprise')),
  add column current_period_end timestamptz,
  add column plan_locked_until timestamptz,
  add column billing_provider text
    check (billing_provider is null or billing_provider in ('mpesa', 'paystack')),
  add column paystack_subscription_code text,
  add column setup_fee_paid boolean not null default false;

update public.dealers
set subscription_status = case
  when subscription_status = 'expired'
    and subscription_expires_at <= now() - interval '3 days' then 'suspended'
  when subscription_status = 'expired' then 'past_due'
  else 'active'
end,
current_period_end = subscription_expires_at;

alter table public.dealers
  add constraint dealers_subscription_status_check
    check (subscription_status in ('trial', 'active', 'past_due', 'suspended'));

create table public.billing_invoices (
  id uuid primary key default gen_random_uuid(),
  yard_id uuid not null references public.dealers(id) on delete cascade,
  invoice_number text not null unique,
  plan_tier text not null check (plan_tier in ('growth', 'pro', 'enterprise')),
  amount_kes bigint not null check (amount_kes > 0),
  payment_method text not null check (payment_method in ('mpesa', 'paystack')),
  transaction_reference text not null,
  status text not null default 'paid' check (status in ('pending', 'paid', 'failed')),
  period_start timestamptz not null,
  period_end timestamptz not null,
  created_at timestamptz not null default now(),
  unique (payment_method, transaction_reference)
);

create table public.billing_payment_attempts (
  id uuid primary key default gen_random_uuid(),
  yard_id uuid not null references public.dealers(id) on delete cascade,
  provider text not null check (provider in ('mpesa', 'paystack')),
  provider_reference text unique,
  checkout_request_id text unique,
  plan_tier text not null check (plan_tier in ('growth', 'pro', 'enterprise')),
  amount_kes bigint not null check (amount_kes > 0),
  setup_fee_component_kes bigint not null default 0 check (setup_fee_component_kes >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create sequence public.billing_invoice_number_seq;

create index billing_invoices_yard_created_idx
  on public.billing_invoices (yard_id, created_at desc);
create index billing_attempts_yard_created_idx
  on public.billing_payment_attempts (yard_id, created_at desc);

alter table public.billing_invoices enable row level security;
alter table public.billing_payment_attempts enable row level security;

create policy billing_invoices_owner_read on public.billing_invoices for select to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) = 'OWNER'
  );
create policy billing_attempts_owner_read on public.billing_payment_attempts for select to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) = 'OWNER'
  );
create policy billing_attempts_owner_insert on public.billing_payment_attempts for insert to public
  with check (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) = 'OWNER'
  );
create policy billing_attempts_owner_update on public.billing_payment_attempts for update to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) = 'OWNER'
  )
  with check (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) = 'OWNER'
  );

grant select on public.billing_invoices, public.billing_payment_attempts to vroomlink_app;
grant insert on public.billing_invoices to vroomlink_app;
grant usage, select on sequence public.billing_invoice_number_seq to vroomlink_app;
grant insert, update (provider_reference, checkout_request_id, status, completed_at)
  on public.billing_payment_attempts to vroomlink_app;
grant update (plan_tier, scheduled_plan_tier, subscription_status, current_period_end,
  plan_locked_until, billing_provider, paystack_subscription_code, setup_fee_paid,
  subscription_expires_at, updated_at) on public.dealers to vroomlink_app;

create or replace function public.expire_dealer_subscriptions()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare changed_count integer;
begin
  update public.dealers
  set subscription_status = case
        when coalesce(current_period_end, subscription_expires_at) <= now() - interval '3 days'
          then 'suspended'
        else 'past_due'
      end,
      updated_at = now()
  where subscription_status in ('active', 'trial')
    and coalesce(current_period_end, subscription_expires_at) <= now();
  get diagnostics changed_count = row_count;
  return changed_count;
end
$$;

create or replace function public.apply_scheduled_plan_downgrades()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare changed_count integer;
begin
  update public.dealers
  set plan_tier = scheduled_plan_tier,
      scheduled_plan_tier = null,
      updated_at = now()
  where scheduled_plan_tier is not null
    and current_period_end <= now();
  get diagnostics changed_count = row_count;
  return changed_count;
end
$$;

create or replace function public.current_vroomlink_role(target_dealer_id uuid)
returns public.workspace_role
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select w.workspace_role
  from public.workers w
  join public.dealers d on d.id = w.dealer_id
  where w.dealer_id = target_dealer_id
    and w.auth_user_id = public.current_vroomlink_user_id()
    and w.is_active
    and d.is_active
    and (
      (d.subscription_status in ('active', 'trial')
        and coalesce(d.current_period_end, d.subscription_expires_at) > now())
      or (d.subscription_status = 'past_due'
        and coalesce(d.current_period_end, d.subscription_expires_at) > now() - interval '3 days')
      or (w.workspace_role = 'OWNER'
        and d.subscription_status in ('past_due', 'suspended'))
    )
  limit 1
$$;

create or replace function public.yard_role_of(_user_id uuid, _yard_id uuid)
returns public.workspace_role
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select w.workspace_role
  from public.workers w
  join public.dealers d on d.id = w.dealer_id
  where w.auth_user_id = _user_id
    and w.dealer_id = _yard_id
    and w.is_active
    and d.is_active
    and (
      (d.subscription_status in ('active', 'trial')
        and coalesce(d.current_period_end, d.subscription_expires_at) > now())
      or (d.subscription_status = 'past_due'
        and coalesce(d.current_period_end, d.subscription_expires_at) > now() - interval '3 days')
      or (w.workspace_role = 'OWNER'
        and d.subscription_status in ('past_due', 'suspended'))
    )
  limit 1
$$;

create index dealers_subscription_expiry_idx on public.dealers(subscription_expires_at)
  where subscription_status in ('active', 'trial');

create or replace function public.link_authenticated_worker_identity()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  identity_user_id uuid := nullif(current_setting('app.user_id', true), '')::uuid;
  identity_email text := lower(btrim(nullif(current_setting('app.worker_email', true), '')));
  linked_count integer;
begin
  if identity_user_id is null or identity_email is null then
    raise exception 'Authenticated user identity is required';
  end if;

  update public.workers w
  set auth_user_id = identity_user_id
  where lower(btrim(w.email)) = identity_email
    and w.auth_user_id is null
    and w.is_active
    and not exists (
      select 1 from public.workers linked
      where linked.dealer_id = w.dealer_id and linked.auth_user_id = identity_user_id
    )
    and exists (
      select 1 from public.dealers d where d.id = w.dealer_id and d.is_active
        and d.subscription_status in ('trial', 'active')
        and coalesce(d.current_period_end, d.subscription_expires_at) > now()
    );
  get diagnostics linked_count = row_count;
  return linked_count;
end
$$;

create or replace function public.is_active_dealer_salesperson(
  target_worker_id uuid,
  target_yard_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.workers w
    join public.dealers d on d.id = w.dealer_id
    where w.id = target_worker_id and w.dealer_id = target_yard_id
      and w.workspace_role = 'SALESPERSON' and w.is_active and d.is_active
      and d.subscription_status in ('trial', 'active')
      and coalesce(d.current_period_end, d.subscription_expires_at) > now()
  )
$$;

drop policy if exists dealers_public_read on public.dealers;
create policy dealers_public_read on public.dealers for select to public
  using (
    is_system_active()
    and (
      (is_active and subscription_status in ('trial', 'active')
        and coalesce(current_period_end, subscription_expires_at) > now())
      or current_vroomlink_role(id) is not null
    )
  );

drop policy if exists cars_public_read on public.cars;
create policy cars_public_read on public.cars for select to public
  using (
    is_system_active()
    and (
      (is_published and exists (
        select 1 from public.dealers d where d.id = cars.dealer_id and d.is_active
          and d.subscription_status in ('trial', 'active')
          and coalesce(d.current_period_end, d.subscription_expires_at) > now()
      ))
      or current_vroomlink_role(dealer_id) is not null
    )
  );

drop policy if exists booking_deposits_public_create on public.booking_deposits;
create policy booking_deposits_public_create on public.booking_deposits for insert to public
  with check (
    is_system_active()
    and exists (
      select 1 from public.cars c join public.dealers d on d.id = c.dealer_id
      where c.id = booking_deposits.vehicle_id
        and c.dealer_id = booking_deposits.dealer_id and c.is_published and d.is_active
        and d.subscription_status in ('trial', 'active')
        and coalesce(d.current_period_end, d.subscription_expires_at) > now()
        and booking_deposits.amount_ksh = c.booking_deposit_ksh
    )
    and (booking_deposits.referral_broker_id is null
      or public.is_active_dealer_salesperson(booking_deposits.referral_broker_id, booking_deposits.dealer_id))
  );

drop policy if exists vehicle_images_public_read on public.vehicle_images;
create policy vehicle_images_public_read on public.vehicle_images for select to public
  using (
    is_system_active()
    and (
      yard_role_of(current_vroomlink_user_id(), yard_id) is not null
      or exists (
        select 1 from public.cars c join public.dealers d on d.id = c.dealer_id
        where c.dealer_id = vehicle_images.yard_id and c.is_published and d.is_active
          and d.subscription_status in ('trial', 'active')
          and coalesce(d.current_period_end, d.subscription_expires_at) > now()
          and ('/api/vehicle-images/' || vehicle_images.id::text) = any(c.images)
          and not exists (select 1 from public.vehicle_sales vs where vs.car_id = c.id)
      )
    )
  );

commit;

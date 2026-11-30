begin;

alter table public.dealers
  add column deposit_enabled boolean not null default false,
  add column deposit_amount_kes numeric(12, 2),
  add column payment_method text not null default 'paybill'
    check (payment_method in ('paybill', 'till', 'pochi', 'phone')),
  add column payment_number text not null default '',
  add column payment_account text,
  add column payment_account_name text not null default '',
  add constraint dealers_deposit_amount_check
    check (deposit_amount_kes is null or deposit_amount_kes > 0),
  add constraint dealers_enabled_deposit_details_check
    check (
      not deposit_enabled
      or (
        deposit_amount_kes is not null
        and payment_number <> ''
        and payment_account_name <> ''
        and (payment_method <> 'paybill' or coalesce(payment_account, '') <> '')
      )
    );

create table public.customer_deposit_reservations (
  id uuid primary key default gen_random_uuid(),
  yard_id uuid not null references public.dealers(id) on delete cascade,
  car_id uuid not null,
  client_name text not null check (char_length(btrim(client_name)) between 2 and 100),
  client_phone text not null check (char_length(btrim(client_phone)) between 10 and 13),
  amount_sent_kes bigint not null check (amount_sent_kes > 0),
  transaction_code text not null unique
    check (transaction_code = upper(btrim(transaction_code))
      and char_length(transaction_code) between 6 and 16),
  referral_worker_id uuid references public.workers(id) on delete set null,
  status text not null default 'pending_verification'
    check (status in ('pending_verification', 'reserved', 'rejected')),
  reviewed_by_worker_id uuid references public.workers(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (car_id, yard_id) references public.cars(id, dealer_id) on delete cascade
);

create unique index customer_deposit_reservations_open_car_idx
  on public.customer_deposit_reservations (car_id)
  where status in ('pending_verification', 'reserved');
create index customer_deposit_reservations_yard_created_idx
  on public.customer_deposit_reservations (yard_id, created_at desc);

create function public.is_active_yard_referral_worker(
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
    where w.id = target_worker_id
      and w.dealer_id = target_yard_id
      and w.workspace_role in ('BROKER', 'SALESPERSON')
      and w.is_active
  )
$$;
revoke all on function public.is_active_yard_referral_worker(uuid, uuid) from public;
grant execute on function public.is_active_yard_referral_worker(uuid, uuid) to vroomlink_app;

create function public.car_has_open_vehicle_deal(target_car_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.vehicle_deals vd
    where vd.car_id = target_car_id
      and vd.status in ('PENDING', 'DEPOSIT_VERIFIED')
  )
$$;
revoke all on function public.car_has_open_vehicle_deal(uuid) from public;
grant execute on function public.car_has_open_vehicle_deal(uuid) to vroomlink_app;

alter table public.customer_deposit_reservations enable row level security;

create policy customer_deposit_reservations_public_insert
  on public.customer_deposit_reservations for insert to public
  with check (
    is_system_active()
    and status = 'pending_verification'
    and reviewed_by_worker_id is null
    and reviewed_at is null
    and exists (
      select 1
      from public.cars c
      join public.dealers d on d.id = c.dealer_id
      join public.yard_stages s on s.id = c.stage_id and s.yard_id = c.dealer_id
      where c.id = customer_deposit_reservations.car_id
        and c.dealer_id = customer_deposit_reservations.yard_id
        and c.is_published
        and c.deleted_at is null
        and s.is_available
        and d.deposit_enabled
        and d.is_active
        and d.subscription_status in ('trial', 'active')
        and coalesce(d.current_period_end, d.subscription_expires_at) > now()
        and not public.car_is_sold(c.id)
        and not public.car_has_open_vehicle_deal(c.id)
    )
    and (
      referral_worker_id is null
      or public.is_active_yard_referral_worker(
        referral_worker_id, customer_deposit_reservations.yard_id
      )
    )
  );

create policy customer_deposit_reservations_return
  on public.customer_deposit_reservations for select to public
  using (
    is_system_active()
    and current_setting('app.customer_deposit_return', true) = 'true'
  );

create policy customer_deposit_reservations_staff_read
  on public.customer_deposit_reservations for select to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
  );

create policy customer_deposit_reservations_staff_review
  on public.customer_deposit_reservations for update to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
    and status = 'pending_verification'
  )
  with check (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
    and status in ('reserved', 'rejected')
    and reviewed_by_worker_id = (
      select w.id from public.workers w
      where w.auth_user_id = current_vroomlink_user_id()
        and w.dealer_id = customer_deposit_reservations.yard_id
        and w.workspace_role in ('OWNER', 'YARD_MANAGER')
        and w.is_active
    )
    and reviewed_at is not null
  );

create trigger customer_deposit_reservations_system_log
  after insert or update on public.customer_deposit_reservations
  for each row execute function public.write_system_log();

grant select, insert on public.customer_deposit_reservations to vroomlink_app;
grant update (status, reviewed_by_worker_id, reviewed_at)
  on public.customer_deposit_reservations to vroomlink_app;
grant update (
  deposit_enabled, deposit_amount_kes, payment_method, payment_number,
  payment_account, payment_account_name, updated_at
) on public.dealers to vroomlink_app;

create or replace function public.yard_held_car_ids(target_yard_id uuid)
returns setof uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select d.car_id
  from public.vehicle_deals d
  where d.yard_id = target_yard_id
    and d.status in ('PENDING', 'DEPOSIT_VERIFIED')
    and public.yard_role_of(public.current_vroomlink_user_id(), target_yard_id) is not null
  union
  select r.car_id
  from public.customer_deposit_reservations r
  where r.yard_id = target_yard_id
    and r.status = 'reserved'
    and public.yard_role_of(public.current_vroomlink_user_id(), target_yard_id) is not null
$$;

commit;

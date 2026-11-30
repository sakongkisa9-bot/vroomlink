begin;

-- ---------------------------------------------------------------------------
-- Salesperson commission: a per-worker rate, snapshotted on each sale.
-- ---------------------------------------------------------------------------
alter table public.workers
  add column commission_rate_percent numeric(5, 2) not null default 0
    check (commission_rate_percent between 0 and 100);

alter table public.vehicle_sales
  add column salesperson_commission_rate_percent numeric(5, 2) not null default 0
    check (salesperson_commission_rate_percent between 0 and 100),
  add column salesperson_commission_amount bigint not null default 0
    check (salesperson_commission_amount >= 0),
  add column salesperson_commission_paid_at timestamptz,
  add column salesperson_commission_paid_by_worker_id uuid
    references public.workers(id);

-- Validates the credited salesperson and snapshots their commission at sale time.
create or replace function public.validate_vehicle_sale_salesperson()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  credited_rate numeric(5, 2);
begin
  if new.salesperson_worker_id is null then
    new.salesperson_commission_rate_percent := 0;
    new.salesperson_commission_amount := 0;
    return new;
  end if;

  select w.commission_rate_percent
  into credited_rate
  from public.workers w
  where w.id = new.salesperson_worker_id
    and w.dealer_id = new.yard_id
    and w.workspace_role in ('OWNER', 'YARD_MANAGER', 'SALESPERSON')
    and w.is_active;

  if credited_rate is null then
    raise exception 'Salesperson must be active yard staff assigned to this yard';
  end if;

  new.salesperson_commission_rate_percent := credited_rate;
  new.salesperson_commission_amount :=
    round(new.final_sale_price * credited_rate / 100)::bigint;
  return new;
end
$$;

-- ---------------------------------------------------------------------------
-- Helpers that look past row-level security without exposing other people's rows.
-- ---------------------------------------------------------------------------
create function public.car_is_sold(target_car_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.vehicle_sales vs where vs.car_id = target_car_id)
$$;
revoke all on function public.car_is_sold(uuid) from public;
grant execute on function public.car_is_sold(uuid) to vroomlink_app;

create table public.vehicle_deals (
  id uuid primary key default gen_random_uuid(),
  yard_id uuid not null references public.dealers(id) on delete cascade,
  car_id uuid not null,
  salesperson_worker_id uuid not null references public.workers(id),
  broker_worker_id uuid references public.workers(id),
  client_name text not null check (char_length(btrim(client_name)) between 1 and 160),
  client_phone text not null check (char_length(btrim(client_phone)) between 7 and 24),
  agreed_price bigint not null check (agreed_price > 0),
  payment_method text not null
    check (payment_method in ('MPESA', 'BANK_TRANSFER', 'FINANCING', 'CASH')),
  note text check (note is null or char_length(note) <= 500),
  status text not null default 'PENDING'
    check (status in ('PENDING', 'DEPOSIT_VERIFIED', 'COMPLETED', 'REJECTED')),
  rejection_reason text check (rejection_reason is null or char_length(rejection_reason) <= 300),
  decided_by_worker_id uuid references public.workers(id),
  decided_at timestamptz,
  sale_id uuid references public.vehicle_sales(id) on delete set null,
  created_at timestamptz not null default now(),
  foreign key (car_id, yard_id) references public.cars(id, dealer_id) on delete cascade
);
-- One open deal per car, so a held car cannot be submitted twice.
create unique index vehicle_deals_open_car_idx
  on public.vehicle_deals (car_id) where status in ('PENDING', 'DEPOSIT_VERIFIED');
create index vehicle_deals_yard_idx on public.vehicle_deals (yard_id, created_at desc);
create index vehicle_deals_salesperson_idx on public.vehicle_deals (salesperson_worker_id);

create function public.yard_held_car_ids(target_yard_id uuid)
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
$$;
revoke all on function public.yard_held_car_ids(uuid) from public;
grant execute on function public.yard_held_car_ids(uuid) to vroomlink_app;

alter table public.vehicle_deals enable row level security;

create policy vehicle_deals_read on public.vehicle_deals for select to public
  using (
    is_system_active()
    and (
      yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
      or salesperson_worker_id = (
        select w.id from public.workers w
        where w.auth_user_id = current_vroomlink_user_id()
          and w.dealer_id = vehicle_deals.yard_id
          and w.workspace_role = 'SALESPERSON'
          and w.is_active
      )
    )
  );

create policy vehicle_deals_submit on public.vehicle_deals for insert to public
  with check (
    is_system_active()
    and status = 'PENDING'
    and decided_by_worker_id is null
    and salesperson_worker_id = (
      select w.id from public.workers w
      where w.auth_user_id = current_vroomlink_user_id()
        and w.dealer_id = vehicle_deals.yard_id
        and w.workspace_role = 'SALESPERSON'
        and w.is_active
    )
    and (
      broker_worker_id is null
      or exists (
        select 1 from public.workers b
        where b.id = vehicle_deals.broker_worker_id
          and b.dealer_id = vehicle_deals.yard_id
          and b.workspace_role = 'BROKER'
          and b.is_active
      )
    )
    and exists (
      select 1 from public.cars c
      where c.id = vehicle_deals.car_id
        and c.dealer_id = vehicle_deals.yard_id
        and c.deleted_at is null
        and not public.car_is_sold(c.id)
    )
  );

create policy vehicle_deals_review on public.vehicle_deals for update to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
  )
  with check (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
  );

grant select, insert, update on public.vehicle_deals to vroomlink_app;

create trigger vehicle_deals_system_log
  after insert or update or delete on public.vehicle_deals
  for each row execute function public.write_system_log();

-- ---------------------------------------------------------------------------
-- Walk-in leads a salesperson is following up, kept apart from submitted deals.
-- ---------------------------------------------------------------------------
create table public.walk_in_leads (
  id uuid primary key default gen_random_uuid(),
  yard_id uuid not null references public.dealers(id) on delete cascade,
  salesperson_worker_id uuid not null references public.workers(id),
  client_name text not null check (char_length(btrim(client_name)) between 1 and 160),
  client_phone text check (client_phone is null or char_length(btrim(client_phone)) between 7 and 24),
  car_id uuid,
  note text check (note is null or char_length(note) <= 500),
  status text not null default 'NEW'
    check (status in ('NEW', 'FOLLOWING_UP', 'CONVERTED', 'LOST')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (car_id, yard_id) references public.cars(id, dealer_id) on delete cascade
);
create index walk_in_leads_salesperson_idx
  on public.walk_in_leads (salesperson_worker_id, created_at desc);

alter table public.walk_in_leads enable row level security;

create policy walk_in_leads_own on public.walk_in_leads for all to public
  using (
    is_system_active()
    and salesperson_worker_id = (
      select w.id from public.workers w
      where w.auth_user_id = current_vroomlink_user_id()
        and w.dealer_id = walk_in_leads.yard_id
        and w.workspace_role = 'SALESPERSON'
        and w.is_active
    )
  )
  with check (
    is_system_active()
    and salesperson_worker_id = (
      select w.id from public.workers w
      where w.auth_user_id = current_vroomlink_user_id()
        and w.dealer_id = walk_in_leads.yard_id
        and w.workspace_role = 'SALESPERSON'
        and w.is_active
    )
  );

grant select, insert, update on public.walk_in_leads to vroomlink_app;

-- ---------------------------------------------------------------------------
-- Salespeople no longer edit stock, costs, pricing or finalize sales themselves.
-- ---------------------------------------------------------------------------
drop policy cars_salesperson_create on public.cars;
drop policy cars_salesperson_update on public.cars;
drop policy import_costs_salesperson_create on public.import_costs;
drop policy import_costs_salesperson_update on public.import_costs;
drop policy vehicle_trade_pricing_salesperson_create on public.vehicle_trade_pricing;
drop policy vehicle_trade_pricing_salesperson_update on public.vehicle_trade_pricing;

drop policy import_costs_staff_read on public.import_costs;
create policy import_costs_staff_read on public.import_costs for select to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), dealer_id)
      in ('OWNER', 'YARD_MANAGER')
  );

drop policy vehicle_trade_pricing_read on public.vehicle_trade_pricing;
create policy vehicle_trade_pricing_read on public.vehicle_trade_pricing for select to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id)
      in ('OWNER', 'YARD_MANAGER', 'BROKER')
  );

-- Salespeople see only the sales they closed; owners and managers see them all.
drop policy vehicle_sales_read on public.vehicle_sales;
create policy vehicle_sales_read on public.vehicle_sales for select to public
  using (
    is_system_active()
    and (
      yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
      or salesperson_worker_id = (
        select w.id from public.workers w
        where w.auth_user_id = current_vroomlink_user_id()
          and w.dealer_id = vehicle_sales.yard_id
          and w.workspace_role = 'SALESPERSON'
          and w.is_active
      )
      or broker_worker_id = (
        select w.id from public.workers w
        where w.auth_user_id = current_vroomlink_user_id()
          and w.dealer_id = vehicle_sales.yard_id
          and w.workspace_role = 'BROKER'
          and w.is_active
      )
    )
  );

drop policy vehicle_sales_create on public.vehicle_sales;
create policy vehicle_sales_create on public.vehicle_sales for insert to public
  with check (
    is_system_active()
    and recorded_by_worker_id = (
      select w.id from public.workers w
      where w.auth_user_id = current_vroomlink_user_id()
        and w.dealer_id = vehicle_sales.yard_id
        and w.workspace_role in ('OWNER', 'YARD_MANAGER')
        and w.is_active
    )
    and (
      broker_worker_id is null
      or exists (
        select 1 from public.workers w
        where w.id = vehicle_sales.broker_worker_id
          and w.dealer_id = vehicle_sales.yard_id
          and w.workspace_role = 'BROKER'
          and w.is_active
      )
    )
  );

-- Only the payout columns can change after a sale, and only by owners and managers.
create policy vehicle_sales_mark_paid on public.vehicle_sales for update to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
  )
  with check (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
  );
grant update (
  salesperson_commission_paid_at,
  salesperson_commission_paid_by_worker_id
) on public.vehicle_sales to vroomlink_app;

commit;

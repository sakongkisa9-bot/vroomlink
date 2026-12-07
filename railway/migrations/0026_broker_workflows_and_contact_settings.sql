begin;

alter table public.dealers
  alter column whatsapp_phone set default '';

update public.dealers
set whatsapp_phone = ''
where whatsapp_phone in ('0720000000', '254700000000');

alter table public.workers
  add column phone text not null default '';

alter table public.vehicle_deals
  alter column salesperson_worker_id drop not null,
  alter column agreed_price drop not null,
  alter column payment_method drop not null,
  add column source text not null default 'salesperson'
    check (source in ('broker', 'salesperson')),
  add constraint vehicle_deals_source_worker_check
    check (
      (source = 'broker' and broker_worker_id is not null
        and salesperson_worker_id is null)
      or (source = 'salesperson' and salesperson_worker_id is not null)
    );

drop policy if exists vehicle_deals_read on public.vehicle_deals;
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
      or broker_worker_id = (
        select w.id from public.workers w
        where w.auth_user_id = current_vroomlink_user_id()
          and w.dealer_id = vehicle_deals.yard_id
          and w.workspace_role = 'BROKER'
          and w.is_active
      )
    )
  );

drop policy if exists vehicle_deals_submit on public.vehicle_deals;
create policy vehicle_deals_submit on public.vehicle_deals for insert to public
  with check (
    is_system_active()
    and status = 'PENDING'
    and decided_by_worker_id is null
    and (
      (
        source = 'broker'
        and salesperson_worker_id is null
        and broker_worker_id = (
          select w.id from public.workers w
          where w.auth_user_id = current_vroomlink_user_id()
            and w.dealer_id = vehicle_deals.yard_id
            and w.workspace_role = 'BROKER'
            and w.is_active
        )
      )
      or (
        source = 'salesperson'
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

create table public.broker_referral_activity (
  id uuid primary key default gen_random_uuid(),
  yard_id uuid not null references public.dealers(id) on delete cascade,
  broker_worker_id uuid not null references public.workers(id) on delete cascade,
  car_id uuid,
  activity_type text not null
    check (activity_type in ('visit', 'viewing', 'deposit', 'whatsapp')),
  customer_name text,
  customer_phone text,
  created_at timestamptz not null default now(),
  foreign key (car_id, yard_id) references public.cars(id, dealer_id) on delete cascade
);

create index broker_referral_activity_worker_created_idx
  on public.broker_referral_activity (broker_worker_id, created_at desc);
create index broker_referral_activity_yard_created_idx
  on public.broker_referral_activity (yard_id, created_at desc);

alter table public.broker_referral_activity enable row level security;

create policy broker_referral_activity_read on public.broker_referral_activity
  for select to public
  using (
    is_system_active()
    and (
      yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
      or broker_worker_id = (
        select w.id from public.workers w
        where w.auth_user_id = current_vroomlink_user_id()
          and w.dealer_id = broker_referral_activity.yard_id
          and w.workspace_role = 'BROKER'
          and w.is_active
      )
    )
  );

create policy broker_referral_activity_public_insert
  on public.broker_referral_activity for insert to public
  with check (
    is_system_active()
    and exists (
      select 1
      from public.workers w
      join public.dealers d on d.id = w.dealer_id
      where w.id = broker_referral_activity.broker_worker_id
        and w.dealer_id = broker_referral_activity.yard_id
        and w.workspace_role = 'BROKER'
        and w.is_active
        and d.is_active
        and d.subscription_status in ('trial', 'active')
        and coalesce(d.current_period_end, d.subscription_expires_at) > now()
    )
    and (
      car_id is null
      or exists (
        select 1 from public.cars c
        where c.id = broker_referral_activity.car_id
          and c.dealer_id = broker_referral_activity.yard_id
          and c.is_published
          and c.deleted_at is null
      )
    )
  );

create trigger broker_referral_activity_system_log
  after insert or update or delete on public.broker_referral_activity
  for each row execute function public.write_system_log();

grant select, insert on public.broker_referral_activity to vroomlink_app;

commit;

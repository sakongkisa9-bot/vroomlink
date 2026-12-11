begin;

create or replace function public.yard_subscription_is_active(
  target_status text,
  target_period_end timestamptz,
  target_legacy_end timestamptz
)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select target_status in ('trial', 'active')
    and (
      (target_status = 'active' and target_period_end is null)
      or coalesce(target_period_end, target_legacy_end) > now()
    )
$$;

alter table public.dealers
  add column is_shut_down boolean not null default false;

update public.dealers
set is_shut_down = not is_active,
    subscription_status = case
      when subscription_status = 'suspended' then 'past_due'
      else subscription_status
    end;

grant update (is_shut_down, is_active, updated_at)
  on public.dealers to vroomlink_app;

create or replace function public.upsert_developer_yard_owner(
  target_dealer_id uuid,
  target_full_name text,
  target_email text
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  target_auth_user_id uuid;
  target_worker_id uuid;
begin
  if coalesce(current_setting('app.is_super_admin', true), '') <> 'true' then
    raise exception 'Super-admin access is required';
  end if;

  select u.id into target_auth_user_id
  from public."user" u
  where lower(btrim(u.email)) = lower(btrim(target_email))
  limit 1;

  select w.id into target_worker_id
  from public.workers w
  where w.dealer_id = target_dealer_id
    and w.workspace_role = 'OWNER'
  order by w.created_at asc
  limit 1
  for update;

  if target_worker_id is null then
    insert into public.workers (
      dealer_id, full_name, email, workspace_role, auth_user_id
    )
    values (
      target_dealer_id, target_full_name, lower(btrim(target_email)),
      'OWNER', target_auth_user_id
    )
    returning id into target_worker_id;
  else
    update public.workers
    set full_name = target_full_name,
        email = lower(btrim(target_email)),
        auth_user_id = coalesce(target_auth_user_id, auth_user_id)
    where id = target_worker_id
      and dealer_id = target_dealer_id
      and workspace_role = 'OWNER';
  end if;

  return target_worker_id;
end
$$;
revoke all on function public.upsert_developer_yard_owner(uuid, text, text)
  from public;
grant execute on function public.upsert_developer_yard_owner(uuid, text, text)
  to vroomlink_app;

drop function public.current_yard_portals();
create function public.current_yard_portals()
returns table (
  dealer_id uuid,
  yard_name text,
  slug text,
  workspace_role public.workspace_role,
  subscription_locked boolean,
  subscription_status text,
  shutdown_reason text,
  is_shut_down boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select d.id, d.showroom_name, d.slug, w.workspace_role,
    not (
      d.subscription_status in ('trial', 'active')
      and public.yard_subscription_is_active(
        d.subscription_status, d.current_period_end, d.subscription_expires_at
      )
    ),
    d.subscription_status,
    d.shutdown_reason,
    d.is_shut_down
  from public.workers w
  join public.dealers d on d.id = w.dealer_id
  where w.auth_user_id = public.current_vroomlink_user_id()
    and w.is_active
$$;
revoke all on function public.current_yard_portals() from public;
grant execute on function public.current_yard_portals() to vroomlink_app;

create or replace function public.is_billing_yard_owner(_yard_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.workers w
    join public.dealers d on d.id = w.dealer_id
    where w.dealer_id = _yard_id
      and w.auth_user_id = public.current_vroomlink_user_id()
      and w.workspace_role = 'OWNER'
      and w.is_active
      and d.is_active
      and not d.is_shut_down
  )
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
    and not d.is_shut_down
    and d.subscription_status in ('active', 'trial')
    and public.yard_subscription_is_active(
      d.subscription_status, d.current_period_end, d.subscription_expires_at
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
    and not d.is_shut_down
    and d.subscription_status in ('active', 'trial')
    and public.yard_subscription_is_active(
      d.subscription_status, d.current_period_end, d.subscription_expires_at
    )
  limit 1
$$;

drop policy if exists dealers_public_read on public.dealers;
create policy dealers_public_read on public.dealers for select to public
  using (
    is_system_active()
    and (
      (is_active and not is_shut_down
        and subscription_status in ('trial', 'active')
        and public.yard_subscription_is_active(
          subscription_status, current_period_end, subscription_expires_at
        ))
      or current_vroomlink_role(id) is not null
      or is_billing_yard_owner(id)
    )
  );

drop policy if exists cars_public_read on public.cars;
create policy cars_public_read on public.cars for select to public
  using (
    is_system_active()
    and (
      (is_published and exists (
        select 1 from public.dealers d where d.id = cars.dealer_id and d.is_active
          and not d.is_shut_down
          and d.subscription_status in ('trial', 'active')
          and public.yard_subscription_is_active(
            d.subscription_status, d.current_period_end, d.subscription_expires_at
          )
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
        and not d.is_shut_down
        and d.subscription_status in ('trial', 'active')
        and public.yard_subscription_is_active(
          d.subscription_status, d.current_period_end, d.subscription_expires_at
        )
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
          and not d.is_shut_down
          and d.subscription_status in ('trial', 'active')
          and public.yard_subscription_is_active(
            d.subscription_status, d.current_period_end, d.subscription_expires_at
          )
          and ('/api/vehicle-images/' || vehicle_images.id::text) = any(c.images)
          and not exists (select 1 from public.vehicle_sales vs where vs.car_id = c.id)
      )
    )
  );

drop policy if exists customer_deposit_reservations_public_insert
  on public.customer_deposit_reservations;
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
        and not d.is_shut_down
        and d.subscription_status in ('trial', 'active')
        and public.yard_subscription_is_active(
          d.subscription_status, d.current_period_end, d.subscription_expires_at
        )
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

drop policy if exists broker_referral_activity_public_insert
  on public.broker_referral_activity;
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
        and not d.is_shut_down
        and d.subscription_status in ('trial', 'active')
        and public.yard_subscription_is_active(
          d.subscription_status, d.current_period_end, d.subscription_expires_at
        )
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

commit;

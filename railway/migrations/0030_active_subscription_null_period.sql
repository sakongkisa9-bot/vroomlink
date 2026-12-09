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
  select (target_status = 'active' and target_period_end is null)
    or coalesce(target_period_end, target_legacy_end) > now()
$$;
grant execute on function public.yard_subscription_is_active(text, timestamptz, timestamptz) to public;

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
      select 1 from public.dealers d
      where d.id = w.dealer_id
        and d.is_active
        and d.subscription_status in ('trial', 'active')
        and public.yard_subscription_is_active(
          d.subscription_status, d.current_period_end, d.subscription_expires_at
        )
    );
  get diagnostics linked_count = row_count;
  return linked_count;
end
$$;

create or replace function public.current_yard_portals()
returns table (
  dealer_id uuid,
  yard_name text,
  slug text,
  workspace_role public.workspace_role,
  subscription_locked boolean,
  subscription_status text,
  shutdown_reason text
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select d.id, d.showroom_name, d.slug, w.workspace_role,
    not (
      d.is_active
      and d.subscription_status in ('trial', 'active')
      and public.yard_subscription_is_active(
        d.subscription_status, d.current_period_end, d.subscription_expires_at
      )
    ),
    d.subscription_status,
    d.shutdown_reason
  from public.workers w
  join public.dealers d on d.id = w.dealer_id
  where w.auth_user_id = public.current_vroomlink_user_id()
    and w.is_active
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
    and d.subscription_status in ('active', 'trial')
    and public.yard_subscription_is_active(
      d.subscription_status, d.current_period_end, d.subscription_expires_at
    )
  limit 1
$$;

create or replace function public.expire_dealer_subscriptions()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare changed_count integer;
begin
  update public.dealers
  set subscription_status = 'past_due',
      shutdown_reason = 'subscription_expired',
      updated_at = now()
  where subscription_status in ('active', 'trial')
    and not (subscription_status = 'active' and current_period_end is null)
    and coalesce(current_period_end, subscription_expires_at) <= now();
  get diagnostics changed_count = row_count;
  return changed_count;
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
      and public.yard_subscription_is_active(
        d.subscription_status, d.current_period_end, d.subscription_expires_at
      )
  )
$$;

drop policy if exists dealers_public_read on public.dealers;
create policy dealers_public_read on public.dealers for select to public
  using (
    is_system_active()
    and (
      (is_active and subscription_status in ('trial', 'active')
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

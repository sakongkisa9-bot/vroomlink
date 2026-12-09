begin;

alter table public.dealers
  add column setup_deposit_paid_kes integer not null default 0
    check (setup_deposit_paid_kes >= 0),
  add column shutdown_reason text not null default 'maintenance';

grant update (setup_deposit_paid_kes, shutdown_reason)
  on public.dealers to vroomlink_app;

alter table public.partnership_requests
  add column contact_name text,
  add column selected_plan_tier text
    check (selected_plan_tier is null or selected_plan_tier in ('growth', 'pro', 'enterprise'));

update public.partnership_requests
set contact_name = full_name;

alter table public.partnership_requests
  alter column contact_name set not null;

update public.partnership_requests
set selected_plan_tier = case preferred_tier
  when 'standard_qr' then 'growth'
  when 'custom_domain' then 'enterprise'
  else null
end
where request_type = 'yard_registration';

update public.dealers
set shutdown_reason = case
  when coalesce(current_period_end, subscription_expires_at) <= now()
    then 'subscription_expired'
  else 'maintenance'
end
where subscription_status = 'suspended';

drop function public.current_yard_portals();

create function public.current_yard_portals()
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
      and coalesce(d.current_period_end, d.subscription_expires_at) > now()
    ),
    d.subscription_status,
    d.shutdown_reason
  from public.workers w
  join public.dealers d on d.id = w.dealer_id
  where w.auth_user_id = public.current_vroomlink_user_id()
    and w.is_active
$$;

revoke all on function public.current_yard_portals() from public;
grant execute on function public.current_yard_portals() to vroomlink_app;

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
    and coalesce(current_period_end, subscription_expires_at) <= now();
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
    and d.subscription_status in ('active', 'trial')
    and coalesce(d.current_period_end, d.subscription_expires_at) > now()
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
    and coalesce(d.current_period_end, d.subscription_expires_at) > now()
  limit 1
$$;

commit;

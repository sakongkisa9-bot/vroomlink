begin;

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
  )
$$;

revoke all on function public.is_billing_yard_owner(uuid) from public;
grant execute on function public.is_billing_yard_owner(uuid) to vroomlink_app;

create or replace function public.current_yard_portals()
returns table (
  dealer_id uuid,
  yard_name text,
  slug text,
  workspace_role public.workspace_role,
  subscription_locked boolean
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select d.id, d.showroom_name, d.slug, w.workspace_role,
    not (
      (d.subscription_status in ('trial', 'active')
        and coalesce(d.current_period_end, d.subscription_expires_at) > now())
      or (d.subscription_status = 'past_due'
        and coalesce(d.current_period_end, d.subscription_expires_at) > now() - interval '3 days')
    )
  from public.workers w
  join public.dealers d on d.id = w.dealer_id
  where w.auth_user_id = public.current_vroomlink_user_id()
    and w.is_active
    and d.is_active
$$;

revoke all on function public.current_yard_portals() from public;
grant execute on function public.current_yard_portals() to vroomlink_app;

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
    )
  limit 1
$$;

drop policy if exists dealers_public_read on public.dealers;
create policy dealers_public_read on public.dealers for select to public
  using (
    is_system_active()
    and (
      (is_active and subscription_status in ('trial', 'active')
        and coalesce(current_period_end, subscription_expires_at) > now())
      or current_vroomlink_role(id) is not null
      or is_billing_yard_owner(id)
    )
  );

drop policy if exists workers_member_read on public.workers;
create policy workers_member_read on public.workers for select to public
  using (
    is_system_active()
    and (
      (
        current_vroomlink_role(dealer_id) is not null
        and (
          auth_user_id = current_vroomlink_user_id()
          or current_vroomlink_role(dealer_id) in ('OWNER', 'YARD_MANAGER')
        )
      )
      or (
        auth_user_id = current_vroomlink_user_id()
        and is_billing_yard_owner(dealer_id)
      )
    )
  );

drop policy if exists billing_invoices_owner_read on public.billing_invoices;
create policy billing_invoices_owner_read on public.billing_invoices for select to public
  using (is_system_active() and is_billing_yard_owner(yard_id));

drop policy if exists billing_attempts_owner_read on public.billing_payment_attempts;
create policy billing_attempts_owner_read on public.billing_payment_attempts for select to public
  using (is_system_active() and is_billing_yard_owner(yard_id));

drop policy if exists billing_attempts_owner_insert on public.billing_payment_attempts;
create policy billing_attempts_owner_insert on public.billing_payment_attempts for insert to public
  with check (is_system_active() and is_billing_yard_owner(yard_id));

drop policy if exists billing_attempts_owner_update on public.billing_payment_attempts;
create policy billing_attempts_owner_update on public.billing_payment_attempts for update to public
  using (is_system_active() and is_billing_yard_owner(yard_id))
  with check (is_system_active() and is_billing_yard_owner(yard_id));

commit;

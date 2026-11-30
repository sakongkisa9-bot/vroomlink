begin;

alter table public.broker_leads
  drop constraint if exists broker_leads_status_check;

alter table public.broker_leads
  add constraint broker_leads_status_check
  check (status in (
    'NEW',
    'CONTACTED',
    'VIEWING_SCHEDULED',
    'NEGOTIATING',
    'SOLD',
    'LOST'
  ));

drop policy if exists broker_leads_update on public.broker_leads;
create policy broker_leads_update on public.broker_leads for update to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
  )
  with check (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
  );

grant update (status) on public.broker_leads to vroomlink_app;

alter table public.vehicle_sales
  add column if not exists broker_commission_paid_at timestamptz,
  add column if not exists broker_commission_paid_by_worker_id uuid
    references public.workers(id);

drop policy if exists vehicle_sales_broker_payout_update on public.vehicle_sales;
create policy vehicle_sales_broker_payout_update on public.vehicle_sales for update to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
  )
  with check (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) in ('OWNER', 'YARD_MANAGER')
  );

grant update (
  broker_commission_paid_at,
  broker_commission_paid_by_worker_id
) on public.vehicle_sales to vroomlink_app;

commit;

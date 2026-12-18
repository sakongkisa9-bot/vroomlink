begin;

drop policy if exists yard_buyers_public_update_recent_pending on public.yard_buyers;
create policy yard_buyers_public_update_recent_pending
  on public.yard_buyers for update to public
  using (
    public.is_system_active()
    and status = 'pending_approval'
    and created_at >= now() - interval '10 minutes'
  )
  with check (
    public.is_system_active()
    and status = 'pending_approval'
    and registered_by_source = 'self_qr'
  );

alter table public.booking_deposits
  add column if not exists test_drive_status text not null default 'not_scheduled',
  add column if not exists test_drive_note text,
  add column if not exists test_drive_scheduled_at timestamptz,
  add column if not exists test_drive_completed_at timestamptz,
  add column if not exists salesperson_worker_id uuid references public.workers(id) on delete set null;

alter table public.booking_deposits
  drop constraint if exists booking_deposits_test_drive_status_check,
  add constraint booking_deposits_test_drive_status_check
    check (test_drive_status in (
      'not_scheduled',
      'test_drive_scheduled',
      'test_drive_completed',
      'negotiating',
      'closed_sold'
    ));

create index if not exists booking_deposits_test_drive_lookup_idx
  on public.booking_deposits (dealer_id, salesperson_worker_id, test_drive_status, created_at desc);

alter table public.broker_leads
  add column if not exists test_drive_status text,
  add column if not exists test_drive_note text,
  add column if not exists test_drive_scheduled_at timestamptz,
  add column if not exists test_drive_completed_at timestamptz;

alter table public.broker_leads
  drop constraint if exists broker_leads_test_drive_status_check,
  add constraint broker_leads_test_drive_status_check
    check (test_drive_status is null or test_drive_status in (
      'test_drive_scheduled',
      'test_drive_completed',
      'negotiating',
      'closed_sold'
    ));

drop policy if exists booking_deposits_staff_update on public.booking_deposits;
create policy booking_deposits_staff_update
  on public.booking_deposits for update to public
  using (
    public.is_system_active()
    and public.yard_role_of(public.current_vroomlink_user_id(), dealer_id)
      in ('OWNER', 'YARD_MANAGER', 'SALESPERSON')
  )
  with check (
    public.is_system_active()
    and public.yard_role_of(public.current_vroomlink_user_id(), dealer_id)
      in ('OWNER', 'YARD_MANAGER', 'SALESPERSON')
  );

grant update (
  status,
  confirmed_at,
  confirmed_note,
  reviewed_by_user_id,
  test_drive_status,
  test_drive_note,
  test_drive_scheduled_at,
  test_drive_completed_at,
  salesperson_worker_id
) on public.booking_deposits to vroomlink_app;

drop policy if exists broker_leads_update on public.broker_leads;
create policy broker_leads_update
  on public.broker_leads for update to public
  using (
    public.is_system_active()
    and public.yard_role_of(public.current_vroomlink_user_id(), yard_id)
      in ('OWNER', 'YARD_MANAGER', 'SALESPERSON')
  )
  with check (
    public.is_system_active()
    and public.yard_role_of(public.current_vroomlink_user_id(), yard_id)
      in ('OWNER', 'YARD_MANAGER', 'SALESPERSON')
  );

grant update (
  status,
  test_drive_status,
  test_drive_note,
  test_drive_scheduled_at,
  test_drive_completed_at
) on public.broker_leads to vroomlink_app;

commit;

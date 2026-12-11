begin;

create table public.yard_buyers (
  id uuid primary key default gen_random_uuid(),
  yard_id uuid not null references public.dealers(id) on delete cascade,
  full_name text not null,
  phone text not null,
  email text,
  national_id_or_passport text not null,
  kra_pin text,
  interested_vehicle_id uuid references public.cars(id) on delete set null,
  budget_ksh numeric(14,2),
  payment_method text not null
    check (payment_method in ('cash', 'bank_finance', 'installment')),
  status text not null default 'pending_approval'
    check (status in ('pending_approval', 'approved', 'converted_to_sale')),
  registered_by_source text not null
    check (registered_by_source in ('self_qr', 'staff')),
  assigned_staff_id uuid references public.workers(id) on delete set null,
  notes text,
  approved_by_user_id uuid references public."user"(id) on delete set null,
  approved_at timestamptz,
  converted_sale_id uuid references public.vehicle_sales(id) on delete set null,
  created_at timestamptz not null default now()
);

create index yard_buyers_yard_status_created_idx
  on public.yard_buyers (yard_id, status, created_at desc);
create index yard_buyers_yard_search_idx
  on public.yard_buyers (yard_id, full_name, phone, national_id_or_passport);

alter table public.yard_buyers enable row level security;

create policy yard_buyers_public_insert
  on public.yard_buyers for insert to public
  with check (
    public.is_system_active()
    and status = 'pending_approval'
    and registered_by_source = 'self_qr'
    and assigned_staff_id is null
    and approved_by_user_id is null
    and approved_at is null
    and exists (
      select 1
      from public.dealers d
      where d.id = public.yard_buyers.yard_id
        and d.is_active
        and d.subscription_status in ('trial', 'active')
        and (
          coalesce(d.current_period_end, d.subscription_expires_at) > now()
          or (
            d.subscription_status = 'active'
            and d.current_period_end is null
          )
        )
    )
    and (
      interested_vehicle_id is null
      or exists (
        select 1
        from public.cars c
        join public.yard_stages s
          on s.id = c.stage_id and s.yard_id = c.dealer_id
        where c.id = interested_vehicle_id
          and c.dealer_id = public.yard_buyers.yard_id
          and c.is_published
          and c.deleted_at is null
          and s.is_available
          and not exists (
            select 1 from public.vehicle_sales vs where vs.car_id = c.id
          )
      )
    )
  );

create policy yard_buyers_public_return
  on public.yard_buyers for select to public
  using (
    public.is_system_active()
    and current_setting('app.buyer_registration_return', true) = 'true'
  );

create policy yard_buyers_staff_read
  on public.yard_buyers for select to public
  using (
    public.is_system_active()
    and public.yard_role_of(public.current_vroomlink_user_id(), yard_id)
      in ('OWNER', 'YARD_MANAGER')
  );

create policy yard_buyers_staff_insert
  on public.yard_buyers for insert to public
  with check (
    public.is_system_active()
    and public.yard_role_of(public.current_vroomlink_user_id(), yard_id)
      in ('OWNER', 'YARD_MANAGER')
  );

create policy yard_buyers_staff_update
  on public.yard_buyers for update to public
  using (
    public.is_system_active()
    and public.yard_role_of(public.current_vroomlink_user_id(), yard_id)
      in ('OWNER', 'YARD_MANAGER')
  )
  with check (
    public.is_system_active()
    and public.yard_role_of(public.current_vroomlink_user_id(), yard_id)
      in ('OWNER', 'YARD_MANAGER')
  );

create policy yard_buyers_staff_delete_pending
  on public.yard_buyers for delete to public
  using (
    public.is_system_active()
    and status = 'pending_approval'
    and public.yard_role_of(public.current_vroomlink_user_id(), yard_id)
      in ('OWNER', 'YARD_MANAGER')
  );

revoke all on public.yard_buyers from public, vroomlink_app;
grant select, insert, update, delete on public.yard_buyers to vroomlink_app;

commit;

begin;

create table public.partnership_requests (
  id uuid primary key default gen_random_uuid(),
  request_type text not null check (
    request_type in ('yard_registration', 'independent_broker', 'referral_partner')
  ),
  full_name text not null,
  email text not null check (email = lower(btrim(email))),
  phone text not null,
  yard_name text,
  location text,
  preferred_tier text check (preferred_tier is null or preferred_tier in ('standard_qr', 'custom_domain')),
  notes text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index partnership_requests_email_idx on public.partnership_requests(email);
create index partnership_requests_status_created_idx
  on public.partnership_requests(status, created_at desc);

alter table public.partnership_requests enable row level security;

create policy partnership_requests_public_create
  on public.partnership_requests for insert to public
  with check (is_system_active());

create policy partnership_requests_owner_read
  on public.partnership_requests for select to public
  using (
    is_system_active()
    and lower(email) = lower(coalesce(current_setting('app.worker_email', true), ''))
  );

create policy partnership_requests_admin_read
  on public.partnership_requests for select to public
  using (
    is_system_active()
    and current_setting('app.is_super_admin', true) = 'true'
  );

create policy partnership_requests_admin_update
  on public.partnership_requests for update to public
  using (
    is_system_active()
    and current_setting('app.is_super_admin', true) = 'true'
  )
  with check (
    is_system_active()
    and current_setting('app.is_super_admin', true) = 'true'
  );

create trigger partnership_requests_system_log
  after insert or update on public.partnership_requests
  for each row execute function public.write_system_log();

grant select, insert on public.partnership_requests to vroomlink_app;
grant update (status) on public.partnership_requests to vroomlink_app;

commit;

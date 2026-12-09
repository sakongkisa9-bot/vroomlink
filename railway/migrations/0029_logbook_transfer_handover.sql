begin;

alter table public.vehicle_sales
  add column logbook_transfer_status text not null default 'awaiting_clearance'
    check (logbook_transfer_status in ('awaiting_clearance', 'ready_for_tims', 'transferred')),
  add column buyer_email text,
  add column buyer_phone text,
  add column logbook_release_token text;
alter table public.cars add column registration_number text;

grant update (logbook_transfer_status, buyer_email, buyer_phone, logbook_release_token)
  on public.vehicle_sales to vroomlink_app;

alter table public.document_otps
  add column action_type text not null default 'original_download'
    check (action_type in ('original_download', 'verification_copy'));

alter table public.document_audit_logs
  alter column downloaded_by_user_id drop not null,
  drop constraint document_audit_logs_downloaded_by_role_check,
  add constraint document_audit_logs_downloaded_by_role_check
    check (downloaded_by_role in ('OWNER', 'YARD_MANAGER', 'BUYER')),
  add column action_type text not null default 'original_download'
    check (action_type in ('original_download', 'verification_copy', 'buyer_release')),
  add column downloaded_by_email text;

create table public.logbook_release_otps (
  id uuid primary key default gen_random_uuid(),
  yard_id uuid not null references public.dealers(id) on delete cascade,
  sale_id uuid not null references public.vehicle_sales(id) on delete cascade,
  token_hash bytea not null unique,
  otp_hash bytea not null,
  buyer_name text not null,
  buyer_email text not null,
  buyer_phone text,
  attempts integer not null default 0 check (attempts between 0 and 5),
  expires_at timestamptz not null,
  verified_at timestamptz,
  downloaded_at timestamptz,
  created_at timestamptz not null default now()
);
create index logbook_release_otps_yard_created_idx
  on public.logbook_release_otps(yard_id, created_at desc);

alter table public.logbook_release_otps enable row level security;
create policy logbook_release_otps_staff_access
  on public.logbook_release_otps for all to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id)
      in ('OWNER', 'YARD_MANAGER')
  )
  with check (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id)
      in ('OWNER', 'YARD_MANAGER')
  );
create policy logbook_release_otps_buyer_token
  on public.logbook_release_otps for all to public
  using (
    is_system_active()
    and current_vroomlink_user_id() is null
    and token_hash = decode(
      nullif(current_setting('app.logbook_release_token_hash', true), ''), 'hex'
    )
  )
  with check (
    is_system_active()
    and current_vroomlink_user_id() is null
    and token_hash = decode(
      nullif(current_setting('app.logbook_release_token_hash', true), ''), 'hex'
    )
  );

create policy vehicle_sales_buyer_handover_read
  on public.vehicle_sales for select to public
  using (
    is_system_active()
    and current_vroomlink_user_id() is null
    and logbook_release_token = nullif(
      current_setting('app.logbook_release_token_hash', true), ''
    )
  );

create policy cars_buyer_handover_read
  on public.cars for select to public
  using (
    is_system_active()
    and current_vroomlink_user_id() is null
    and exists (
      select 1 from public.vehicle_sales vs
      where vs.car_id = cars.id and vs.yard_id = cars.dealer_id
        and vs.logbook_release_token = nullif(
          current_setting('app.logbook_release_token_hash', true), ''
        )
    )
  );

create policy dealers_buyer_handover_read
  on public.dealers for select to public
  using (
    is_system_active()
    and current_vroomlink_user_id() is null
    and exists (
      select 1 from public.vehicle_sales vs
      where vs.yard_id = dealers.id
        and vs.logbook_release_token = nullif(
          current_setting('app.logbook_release_token_hash', true), ''
        )
    )
  );

create policy private_logbook_files_buyer_handover_read
  on public.private_logbook_files for select to public
  using (
    is_system_active()
    and current_vroomlink_user_id() is null
    and exists (
      select 1
      from public.logbook_release_otps r
      join public.vehicle_sales vs on vs.id = r.sale_id and vs.yard_id = r.yard_id
      join public.cars c on c.id = vs.car_id and c.dealer_id = vs.yard_id
      where r.token_hash = decode(
          nullif(current_setting('app.logbook_release_token_hash', true), ''), 'hex'
        )
        and r.yard_id = private_logbook_files.yard_id
        and r.verified_at is not null and r.expires_at > now()
        and r.downloaded_at is null
        and vs.logbook_release_token = nullif(
          current_setting('app.logbook_release_token_hash', true), ''
        )
        and c.logbook_file_url = '/api/logbooks/' || private_logbook_files.id::text
    )
  );
revoke all on public.logbook_release_otps from public, vroomlink_app;
grant select, insert, update on public.logbook_release_otps to vroomlink_app;

create or replace function public.log_document_otp_download()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare downloader_role text;
begin
  if old.used_at is not null or new.used_at is null then
    return new;
  end if;

  select w.workspace_role into downloader_role
  from public.workers w
  where w.dealer_id = new.yard_id
    and w.auth_user_id = new.requested_by_user_id
    and w.is_active
    and w.workspace_role in ('OWNER', 'YARD_MANAGER')
  limit 1;

  if downloader_role is null then
    raise exception 'The document downloader is no longer an active yard owner or manager.';
  end if;

  insert into public.document_audit_logs (
    yard_id, vehicle_id, downloaded_by_user_id, downloaded_by_role, action_type
  ) values (
    new.yard_id, new.vehicle_id, new.requested_by_user_id,
    downloader_role, new.action_type
  );
  return new;
end;
$$;

revoke all on function public.log_document_otp_download() from public;

create function public.log_logbook_release_audit()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if old.verified_at is not null or new.verified_at is null then
    return new;
  end if;

  insert into public.document_audit_logs (
    yard_id, vehicle_id, downloaded_by_role, action_type, downloaded_by_email
  )
  select new.yard_id, vs.car_id, 'BUYER', 'buyer_release', new.buyer_email
  from public.vehicle_sales vs
  where vs.id = new.sale_id and vs.yard_id = new.yard_id;
  return new;
end;
$$;

create trigger logbook_release_audit
  after update of verified_at on public.logbook_release_otps
  for each row
  when (old.verified_at is null and new.verified_at is not null)
  execute function public.log_logbook_release_audit();

revoke all on function public.log_logbook_release_audit() from public;

commit;

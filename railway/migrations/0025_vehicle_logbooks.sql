begin;

alter table public.cars
  add column logbook_file_url text,
  add column logbook_uploaded_at timestamptz;

create table public.private_logbook_files (
  id uuid primary key default gen_random_uuid(),
  yard_id uuid not null references public.dealers(id) on delete cascade,
  content_type text not null
    check (content_type in ('application/pdf', 'image/jpeg', 'image/png')),
  data bytea not null
    check (octet_length(data) between 1 and 10485760),
  created_at timestamptz not null default now()
);
create index private_logbook_files_yard_idx
  on public.private_logbook_files(yard_id);

create table public.document_otps (
  id uuid primary key default gen_random_uuid(),
  yard_id uuid not null references public.dealers(id) on delete cascade,
  vehicle_id uuid not null references public.cars(id) on delete cascade,
  requested_by_user_id uuid not null references public."user"(id) on delete restrict,
  otp_hash bytea not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  attempts integer not null default 0 check (attempts between 0 and 5),
  created_at timestamptz not null default now()
);
create index document_otps_request_idx
  on public.document_otps(vehicle_id, requested_by_user_id, created_at desc);

create table public.document_audit_logs (
  id uuid primary key default gen_random_uuid(),
  yard_id uuid not null references public.dealers(id) on delete cascade,
  vehicle_id uuid not null references public.cars(id) on delete cascade,
  downloaded_by_user_id uuid not null references public."user"(id) on delete restrict,
  downloaded_by_role text not null
    check (downloaded_by_role in ('OWNER', 'YARD_MANAGER')),
  created_at timestamptz not null default now()
);
create index document_audit_logs_yard_created_idx
  on public.document_audit_logs(yard_id, created_at desc);

alter table public.private_logbook_files enable row level security;
alter table public.document_otps enable row level security;
alter table public.document_audit_logs enable row level security;

create policy private_logbook_files_staff_read
  on public.private_logbook_files for select to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id)
      in ('OWNER', 'YARD_MANAGER')
  );
create policy private_logbook_files_staff_insert
  on public.private_logbook_files for insert to public
  with check (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id)
      in ('OWNER', 'YARD_MANAGER')
  );
create policy private_logbook_files_staff_delete
  on public.private_logbook_files for delete to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id)
      in ('OWNER', 'YARD_MANAGER')
  );

create policy document_otps_staff_access
  on public.document_otps for all to public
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

create policy document_audit_logs_owner_read
  on public.document_audit_logs for select to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) = 'OWNER'
  );

create function public.log_document_otp_download()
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
    yard_id, vehicle_id, downloaded_by_user_id, downloaded_by_role
  ) values (
    new.yard_id, new.vehicle_id, new.requested_by_user_id, downloader_role
  );
  return new;
end;
$$;

create trigger document_otp_download_audit
  after update of used_at on public.document_otps
  for each row
  when (old.used_at is null and new.used_at is not null)
  execute function public.log_document_otp_download();

revoke all on function public.log_document_otp_download() from public;
revoke all on public.private_logbook_files from public, vroomlink_app;
revoke all on public.document_otps from public, vroomlink_app;
revoke all on public.document_audit_logs from public, vroomlink_app;
grant select, insert, delete on public.private_logbook_files to vroomlink_app;
grant select, insert, update (attempts, used_at, expires_at)
  on public.document_otps to vroomlink_app;
grant select on public.document_audit_logs to vroomlink_app;

commit;

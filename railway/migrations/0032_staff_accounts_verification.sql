begin;

alter table public.workers
  add column username text,
  add column email_verified boolean not null default false,
  add column phone_verified boolean not null default false,
  add column deleted_at timestamptz;

create unique index workers_username_unique
  on public.workers (lower(username))
  where username is not null;

create table public.worker_email_verifications (
  id uuid primary key default gen_random_uuid(),
  yard_id uuid not null references public.dealers(id) on delete cascade,
  worker_id uuid not null references public.workers(id) on delete cascade,
  email text not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index worker_email_verifications_worker_idx
  on public.worker_email_verifications(worker_id, created_at desc);

alter table public.worker_email_verifications enable row level security;

create policy worker_email_verifications_owner_insert
  on public.worker_email_verifications for insert to public
  with check (
    public.is_system_active()
    and public.yard_role_of(public.current_vroomlink_user_id(), yard_id) = 'OWNER'
    and exists (
      select 1
      from public.workers w
      where w.id = worker_id
        and w.dealer_id = yard_id
        and w.is_active
        and w.deleted_at is null
        and w.username is null
    )
  );

grant insert on public.worker_email_verifications to vroomlink_app;

update public.workers w
set email_verified = true
from public."user" u
where w.auth_user_id = u.id
  and u."emailVerified";

commit;

begin;

create table public.user_push_tokens (
  user_id uuid not null references public."user"(id) on delete cascade,
  yard_id uuid not null references public.dealers(id) on delete cascade,
  token text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, yard_id)
);

create index user_push_tokens_yard_role_lookup_idx
  on public.user_push_tokens (yard_id, user_id);

alter table public.user_push_tokens enable row level security;

create policy user_push_tokens_self_write
  on public.user_push_tokens for all to public
  using (
    public.is_system_active()
    and user_id = public.current_vroomlink_user_id()
    and public.yard_role_of(public.current_vroomlink_user_id(), yard_id) is not null
  )
  with check (
    public.is_system_active()
    and user_id = public.current_vroomlink_user_id()
    and public.yard_role_of(public.current_vroomlink_user_id(), yard_id) is not null
  );

create or replace function public.push_tokens_for_yard(
  target_yard_id uuid,
  target_roles text[],
  target_worker_ids uuid[] default null
)
returns table (user_id uuid, token text)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select t.user_id, t.token
  from public.user_push_tokens t
  join public.workers w
    on w.auth_user_id = t.user_id
    and w.dealer_id = t.yard_id
    and w.is_active
  where t.yard_id = target_yard_id
    and w.workspace_role::text = any(target_roles)
    and (
      w.workspace_role in ('OWNER', 'YARD_MANAGER')
      or (
        target_worker_ids is not null
        and w.id = any(target_worker_ids)
      )
    )
$$;

revoke all on function public.push_tokens_for_yard(uuid, text[], uuid[]) from public;
grant execute on function public.push_tokens_for_yard(uuid, text[], uuid[])
  to vroomlink_app;

revoke all on public.user_push_tokens from public, vroomlink_app;
grant select, insert, update on public.user_push_tokens to vroomlink_app;

commit;

begin;

create or replace function public.current_active_yard_member_role(target_yard_id uuid)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select lower(w.workspace_role::text)
  from public.workers w
  where w.dealer_id = target_yard_id
    and w.is_active
    and lower(btrim(w.email)) = lower(btrim(
      nullif(current_setting('app.worker_email', true), '')
    ))
  limit 1
$$;

drop policy if exists dealers_active_member_email_read on public.dealers;
create policy dealers_active_member_email_read on public.dealers for select to public
  using (
    public.is_system_active()
    and public.current_active_yard_member_role(id)
      in ('owner', 'manager', 'yard_manager', 'salesperson', 'broker')
  );

commit;

begin;

-- Each yard defines its own inventory stages instead of the fixed car_status_badge enum.
create table public.yard_stages (
  id uuid primary key default gen_random_uuid(),
  yard_id uuid not null references public.dealers(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  position integer not null default 0,
  -- Cars in a public stage are listed on the yard's marketplace; others stay internal.
  is_public boolean not null default true,
  -- Available stages are shown as physically in the yard (green badge, "In Yard" filter).
  is_available boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id, yard_id)
);
create unique index yard_stages_name_idx
  on public.yard_stages (yard_id, lower(btrim(name)));
create index yard_stages_position_idx on public.yard_stages (yard_id, position);

create function public.seed_default_yard_stages(target_yard_id uuid)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  insert into public.yard_stages (yard_id, name, position, is_public, is_available)
  values
    (target_yard_id, 'Purchased', 1, true, false),
    (target_yard_id, 'On the Ocean', 2, true, false),
    (target_yard_id, 'Port Clearing', 3, true, false),
    (target_yard_id, 'In Yard', 4, true, true),
    (target_yard_id, 'Out of Stock', 5, false, false)
  on conflict do nothing
$$;
revoke all on function public.seed_default_yard_stages(uuid) from public;

create function public.seed_yard_stages_for_new_dealer()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform public.seed_default_yard_stages(new.id);
  return new;
end
$$;
revoke all on function public.seed_yard_stages_for_new_dealer() from public;

create trigger dealers_seed_stages
  after insert on public.dealers
  for each row execute function public.seed_yard_stages_for_new_dealer();

select public.seed_default_yard_stages(id) from public.dealers;

alter table public.cars
  add column stage_id uuid,
  -- Soft delete keeps completed sales, commissions and booking deposits intact.
  add column deleted_at timestamptz;

update public.cars c
set stage_id = (
  select s.id
  from public.yard_stages s
  where s.yard_id = c.dealer_id
    and s.name = case c.status_badge::text
      when 'PURCHASED' then 'Purchased'
      when 'ON_OCEAN' then 'On the Ocean'
      when 'PORT_CLEARING' then 'Port Clearing'
      else 'In Yard'
    end
);

alter table public.cars
  alter column stage_id set not null,
  add constraint cars_stage_fk
    foreign key (stage_id, dealer_id) references public.yard_stages (id, yard_id),
  drop column status_badge;
drop type public.car_status_badge;
create index cars_stage_idx on public.cars (stage_id);

alter table public.yard_stages enable row level security;

create policy yard_stages_read on public.yard_stages for select to public
  using (is_system_active());

create policy yard_stages_owner_manage on public.yard_stages for all to public
  using (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) = 'OWNER'
  )
  with check (
    is_system_active()
    and yard_role_of(current_vroomlink_user_id(), yard_id) = 'OWNER'
  );

grant select, insert, update, delete on public.yard_stages to vroomlink_app;

create trigger yard_stages_system_log
  after insert or update or delete on public.yard_stages
  for each row execute function public.write_system_log();

commit;

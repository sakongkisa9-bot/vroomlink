begin;

-- Internal staff member credited with closing the sale; null means a direct / walk-in sale.
alter table public.vehicle_sales
  add column salesperson_worker_id uuid references public.workers(id);
create index vehicle_sales_salesperson_idx
  on public.vehicle_sales (salesperson_worker_id);

create function public.validate_vehicle_sale_salesperson()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.salesperson_worker_id is null then
    return new;
  end if;

  if not exists (
    select 1
    from public.workers w
    where w.id = new.salesperson_worker_id
      and w.dealer_id = new.yard_id
      and w.workspace_role in ('OWNER', 'YARD_MANAGER', 'SALESPERSON')
      and w.is_active
  ) then
    raise exception 'Salesperson must be active yard staff assigned to this yard';
  end if;

  return new;
end
$$;
revoke all on function public.validate_vehicle_sale_salesperson() from public;

create trigger vehicle_sales_validate_salesperson
  before insert on public.vehicle_sales
  for each row execute function public.validate_vehicle_sale_salesperson();

-- Lets every yard role see the credited name without exposing other worker rows.
create function public.sale_salesperson_name(
  target_worker_id uuid,
  target_yard_id uuid
)
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select w.full_name
  from public.workers w
  where w.id = target_worker_id
    and w.dealer_id = target_yard_id
    and public.yard_role_of(public.current_vroomlink_user_id(), target_yard_id) is not null
$$;
revoke all on function public.sale_salesperson_name(uuid, uuid) from public;
grant execute on function public.sale_salesperson_name(uuid, uuid) to vroomlink_app;

commit;

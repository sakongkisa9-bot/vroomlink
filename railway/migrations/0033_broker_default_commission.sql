begin;

alter table public.vehicle_trade_pricing
  alter column broker_commission_rate_percent drop not null;

create or replace function public.set_vehicle_sale_commission()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  broker_default_rate numeric(5, 2);
  vehicle_rate numeric(5, 2);
begin
  if new.broker_worker_id is null then
    new.commission_rate_percent := 0;
    new.commission_amount := 0;
    return new;
  end if;

  select w.commission_rate_percent
  into broker_default_rate
  from public.workers w
  where w.id = new.broker_worker_id
    and w.dealer_id = new.yard_id
    and w.workspace_role = 'BROKER'
    and w.is_active
    and w.deleted_at is null;

  if not found then
    raise exception 'Broker must be active and assigned to this yard';
  end if;

  select tp.broker_commission_rate_percent
  into vehicle_rate
  from public.vehicle_trade_pricing tp
  where tp.car_id = new.car_id and tp.yard_id = new.yard_id;

  new.commission_rate_percent := coalesce(vehicle_rate, broker_default_rate);
  new.commission_amount :=
    round(new.final_sale_price * new.commission_rate_percent / 100)::bigint;
  return new;
end
$$;

commit;

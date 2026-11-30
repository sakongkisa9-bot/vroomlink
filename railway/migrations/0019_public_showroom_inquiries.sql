begin;

alter table public.dealers
  add column custom_domain text unique,
  add column custom_domain_verified boolean not null default false,
  add column logo_url text;

alter table public.booking_deposits
  add column preferred_date date,
  add column note text;

alter table public.broker_leads
  add column preferred_date date,
  add column note text;

create or replace function public.record_public_broker_lead(
  target_yard_id uuid,
  target_car_id uuid,
  target_broker_id uuid,
  customer_name text,
  customer_phone text,
  preferred_date date,
  note text
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare lead_id uuid;
begin
  insert into public.broker_leads (
    yard_id, car_id, salesperson_worker_id, customer_name, customer_phone,
    preferred_date, note
  )
  select d.id, c.id, w.id,
    btrim(customer_name), btrim(customer_phone), preferred_date, note
  from public.dealers d
  join public.cars c on c.dealer_id = d.id
  join public.workers w on w.id = target_broker_id and w.dealer_id = d.id
  where d.id = target_yard_id
    and c.id = target_car_id
    and c.is_published
    and w.is_active
    and w.workspace_role = 'BROKER'
  on conflict do nothing
  returning id into lead_id;
  return lead_id;
end
$$;

revoke all on function public.record_public_broker_lead(uuid, uuid, uuid, text, text, date, text) from public;
grant execute on function public.record_public_broker_lead(uuid, uuid, uuid, text, text, date, text) to vroomlink_app;

commit;

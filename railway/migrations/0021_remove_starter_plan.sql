begin;

alter table public.dealers drop constraint if exists dealers_plan_tier_check;
alter table public.dealers drop constraint if exists dealers_scheduled_plan_tier_check;
alter table public.billing_invoices drop constraint if exists billing_invoices_plan_tier_check;
alter table public.billing_payment_attempts drop constraint if exists billing_payment_attempts_plan_tier_check;

update public.dealers
set plan_tier = 'growth'
where plan_tier = 'starter';

update public.dealers
set scheduled_plan_tier = 'growth'
where scheduled_plan_tier = 'starter';

update public.billing_invoices
set plan_tier = 'growth'
where plan_tier = 'starter';

update public.billing_payment_attempts
set plan_tier = 'growth'
where plan_tier = 'starter';

alter table public.dealers
  alter column plan_tier set default 'growth',
  alter column plan_tier set not null,
  add constraint dealers_plan_tier_check
    check (plan_tier in ('growth', 'pro', 'enterprise')),
  add constraint dealers_scheduled_plan_tier_check
    check (scheduled_plan_tier is null or scheduled_plan_tier in ('growth', 'pro', 'enterprise'));

alter table public.billing_invoices
  add constraint billing_invoices_plan_tier_check
    check (plan_tier in ('growth', 'pro', 'enterprise'));

alter table public.billing_payment_attempts
  add constraint billing_payment_attempts_plan_tier_check
    check (plan_tier in ('growth', 'pro', 'enterprise'));

commit;

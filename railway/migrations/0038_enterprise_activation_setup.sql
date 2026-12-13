begin;

alter table public.dealers
  add column enterprise_setup_completed boolean not null default false,
  add column dealership_terms text,
  add column physical_address text;

alter table public.partnership_requests
  add column dealer_id uuid references public.dealers(id) on delete set null,
  add column custom_domain text;

alter table public.partnership_requests
  drop constraint partnership_requests_request_type_check;

alter table public.partnership_requests
  add constraint partnership_requests_request_type_check
    check (
      request_type in (
        'yard_registration',
        'independent_broker',
        'referral_partner',
        'enterprise_upgrade'
      )
    );

create unique index partnership_requests_pending_enterprise_dealer_idx
  on public.partnership_requests(dealer_id, request_type)
  where status = 'pending' and request_type = 'enterprise_upgrade';

alter table public.billing_payment_attempts
  add column custom_domain text;

grant update (
  enterprise_setup_completed,
  dealership_terms,
  physical_address,
  updated_at
) on public.dealers to vroomlink_app;

grant update (custom_domain)
  on public.billing_payment_attempts to vroomlink_app;

grant update (custom_domain)
  on public.partnership_requests to vroomlink_app;

create policy dealers_manager_enterprise_setup_update
  on public.dealers for update to public
  using (
    is_system_active()
    and current_vroomlink_role(id) = 'YARD_MANAGER'
  )
  with check (
    is_system_active()
    and current_vroomlink_role(id) = 'YARD_MANAGER'
  );

commit;

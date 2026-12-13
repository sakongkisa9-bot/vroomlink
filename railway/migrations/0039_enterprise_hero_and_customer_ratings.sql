begin;

alter table public.dealers
  add column hero_bg_url text;

grant update (hero_bg_url, updated_at)
  on public.dealers to vroomlink_app;

create policy dealers_public_customer_rating_update
  on public.dealers for update to public
  using (
    is_system_active()
    and is_active
    and subscription_status in ('trial', 'active')
    and (
      coalesce(current_period_end, subscription_expires_at) > now()
      or (subscription_status = 'active' and current_period_end is null)
    )
  )
  with check (
    is_system_active()
    and is_active
    and subscription_status in ('trial', 'active')
    and (
      coalesce(current_period_end, subscription_expires_at) > now()
      or (subscription_status = 'active' and current_period_end is null)
    )
  );

commit;

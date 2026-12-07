begin;

alter table public.dealers
  add column brand_color text not null default '#14b8a6';

grant update (logo_url, brand_color, updated_at) on public.dealers to vroomlink_app;

commit;

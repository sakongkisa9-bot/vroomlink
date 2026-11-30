begin;

alter table public.cars
  add column video_url text
    check (video_url is null or video_url ~* '^https?://');

commit;

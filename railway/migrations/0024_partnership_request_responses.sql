begin;

alter table public.partnership_requests
  add column developer_response text
    check (developer_response is null or length(developer_response) <= 1000);

grant update (status, developer_response) on public.partnership_requests to vroomlink_app;

commit;

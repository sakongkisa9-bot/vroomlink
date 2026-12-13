begin;

with ranked_push_tokens as (
  select
    ctid,
    row_number() over (
      partition by token
      order by updated_at desc, ctid desc
    ) as token_rank
  from public.user_push_tokens
)
delete from public.user_push_tokens
where ctid in (
  select ctid
  from ranked_push_tokens
  where token_rank > 1
);

alter table public.user_push_tokens
  drop constraint user_push_tokens_pkey;

alter table public.user_push_tokens
  add constraint user_push_tokens_pkey primary key (user_id, token),
  add constraint user_push_tokens_token_key unique (token);

alter table public.booking_deposits
  add column customer_email text,
  add column confirmed_at timestamptz,
  add column confirmed_note text,
  add column reviewed_by_user_id uuid references public."user"(id) on delete set null;

update public.booking_deposits
set status = 'pending'
where status = 'simulated_paid';

alter table public.booking_deposits
  alter column status set default 'pending',
  add constraint booking_deposits_viewing_status_check
    check (status in ('pending', 'accepted', 'rejected'));

create index booking_deposits_viewing_lookup_idx
  on public.booking_deposits (dealer_id, customer_phone, status, created_at desc);

create policy booking_deposits_staff_update
  on public.booking_deposits for update to public
  using (
    public.is_system_active()
    and public.yard_role_of(public.current_vroomlink_user_id(), dealer_id)
      in ('OWNER', 'YARD_MANAGER')
  )
  with check (
    public.is_system_active()
    and public.yard_role_of(public.current_vroomlink_user_id(), dealer_id)
      in ('OWNER', 'YARD_MANAGER')
  );

grant update on public.booking_deposits to vroomlink_app;

create table public.buyer_push_tokens (
  phone text not null,
  token text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (phone, token),
  unique (token)
);

create index buyer_push_tokens_phone_idx
  on public.buyer_push_tokens (phone);

revoke all on public.buyer_push_tokens from public, vroomlink_app;
grant select, insert, update on public.buyer_push_tokens to vroomlink_app;

commit;

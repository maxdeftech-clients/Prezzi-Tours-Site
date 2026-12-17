alter table public.prezzi_bookings
  add column clerk_user_id text,
  add column trip_details jsonb,
  add column guest_email text generated always as
    (case when clerk_user_id is null then lower(trim(email)) end) stored;
create index prezzi_owner on public.prezzi_bookings (clerk_user_id, created_at desc);
create index prezzi_guest on public.prezzi_bookings (guest_email) where clerk_user_id is null;
alter table public.prezzi_bookings enable row level security;
revoke all on public.prezzi_bookings from anon, authenticated, public;

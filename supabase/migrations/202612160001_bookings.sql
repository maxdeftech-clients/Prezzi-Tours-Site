create table public.prezzi_bookings (
 id uuid primary key,
 created_at timestamptz not null default now(),
 service text not null,
 date date not null,
 name text not null,
 email text not null,
 phone text not null,
 pickup text not null,
 destination text not null,
 montego boolean not null,
 adults integer not null check (adults > 0),
 ages integer[] not null,
 notes text not null,
 status text not null default 'New' check (status in ('New','Contacted','Quoted','Confirmed','Completed','Cancelled')),
 amount numeric(9,2) check (amount >= 0),
 internal text not null default '',
 version integer not null default 1
);
alter table public.prezzi_bookings enable row level security;
revoke all on public.prezzi_bookings from public, anon, authenticated, service_role;
grant select, insert, update on public.prezzi_bookings to service_role;
create index prezzi_created on public.prezzi_bookings(created_at desc,id);

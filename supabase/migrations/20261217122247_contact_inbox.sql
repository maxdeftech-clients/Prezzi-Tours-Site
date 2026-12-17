create table public.prezzi_messages (
  id uuid primary key,
  created_at timestamptz not null default now(),
  name text not null check (length(name) between 1 and 100),
  email text not null check (length(email) between 3 and 254),
  phone text not null default '' check (length(phone) <= 32),
  message text not null check (length(message) between 1 and 3000),
  status text not null default 'New' check (status in ('New','Read','Resolved'))
);
alter table public.prezzi_messages enable row level security;
revoke all on public.prezzi_messages from public, anon, authenticated;
grant select, insert, update on public.prezzi_messages to service_role;
create index prezzi_messages_recent on public.prezzi_messages(created_at desc, id);

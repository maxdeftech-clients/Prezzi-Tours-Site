create table public.prezzi_mail (
 id uuid primary key default gen_random_uuid(),
 booking_id uuid references public.prezzi_bookings on delete cascade,
 message_id uuid references public.prezzi_messages on delete cascade,
 kind text not null check(kind in ('receipt','confirmed','booking','message')),
 created_at timestamptz not null default now(),
 retry_at timestamptz not null default now(),
 attempts integer not null default 0,
 sent_at timestamptz,
 check(num_nonnulls(booking_id,message_id)=1)
);
alter table public.prezzi_mail enable row level security;
revoke all on public.prezzi_mail from anon, authenticated, public;
grant select,insert,update on public.prezzi_mail to service_role;
create index prezzi_mail_due on public.prezzi_mail(retry_at) where sent_at is null;
create index prezzi_mail_booking on public.prezzi_mail(booking_id);
create index prezzi_mail_message on public.prezzi_mail(message_id);
create function public.prezzi_queue_mail() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if tg_table_name='prezzi_messages' then
  insert into public.prezzi_mail(message_id,kind) values(new.id,'message');
 elsif tg_op='INSERT' then
  insert into public.prezzi_mail(booking_id,kind) values(new.id,'receipt'),(new.id,'booking');
 elsif new.status='Confirmed' and old.status is distinct from new.status then
  insert into public.prezzi_mail(booking_id,kind) values(new.id,'confirmed');
 end if;
 return new;
end $$;
revoke execute on function public.prezzi_queue_mail() from public,anon,authenticated;
grant execute on function public.prezzi_queue_mail() to service_role;
create trigger prezzi_booking_mail after insert or update of status on public.prezzi_bookings for each row execute function public.prezzi_queue_mail();
create trigger prezzi_contact_mail after insert on public.prezzi_messages for each row execute function public.prezzi_queue_mail();

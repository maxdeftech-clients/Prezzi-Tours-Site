alter table public.prezzi_bookings add column payment jsonb;

create table public.prezzi_orders (
 id text primary key,
 booking_id uuid not null references public.prezzi_bookings(id),
 created_at timestamptz not null default now(),
 currency text not null check(currency in ('USD','JMD')),
 total_usd numeric(12,2) not null check(total_usd>0),
 deposit numeric(14,2) not null check(deposit>0),
 balance numeric(14,2) not null check(balance>=0),
 transaction_id text unique,
 checkout_url text,
 state text not null default 'starting' check(state in ('starting','pending','failed','review','paid','refunded'))
);
create unique index prezzi_one_checkout on public.prezzi_orders(booking_id) where state <> 'failed';
create index prezzi_order_booking on public.prezzi_orders(booking_id);
create table public.prezzi_payment_events (
 id uuid primary key,
 received_at timestamptz not null default now(),
 event text not null,
 order_id text,
 transaction_id text,
 amount numeric,
 currency text,
 outcome text not null default 'review'
);
alter table public.prezzi_orders enable row level security;
alter table public.prezzi_payment_events enable row level security;
revoke all on public.prezzi_orders, public.prezzi_payment_events from public, anon, authenticated;
grant select,insert,update on public.prezzi_orders, public.prezzi_payment_events to service_role;

create function public.prezzi_payment_event(eid uuid, kind text, oid text, txn text, paid numeric, code text)
returns text language plpgsql security invoker set search_path='' as $$
declare
 o public.prezzi_orders;
 b public.prezzi_bookings;
 result text;
begin
 select * into o from public.prezzi_orders where id=oid for update;
 if found and o.state='starting' and kind <> 'payment.created' then return 'retry'; end if;
 insert into public.prezzi_payment_events(id,event,order_id,transaction_id,amount,currency)
 values(eid,kind,oid,txn,paid,code) on conflict do nothing;
 if not found then return 'duplicate'; end if;
 if o.id is null then return 'unmatched'; end if;
 if kind='payment.created' then return 'created'; end if;
 if txn is null or txn is distinct from o.transaction_id then return 'unmatched'; end if;
 select * into strict b from public.prezzi_bookings where id=o.booking_id for update;
 if kind='payment.success' then
   if o.state in ('paid','refunded') or b.payment->>'captured'='true' then return 'duplicate'; end if;
   if o.state='pending' and paid=o.deposit and code=o.currency and b.amount=o.total_usd
     and b.status in ('New','Contacted','Quoted') and b.date >= (now() at time zone 'America/Jamaica')::date
     then result:='paid'; else result:='review'; end if;
 elsif kind in ('payment.failed','payment.error') then
   if o.state <> 'pending' then return 'ignored'; end if;
   result:=case when kind='payment.failed' then 'failed' else 'review' end;
 elsif kind='payment.refunded' then result:='refunded';
 else
   if o.state='refunded' then return 'ignored'; end if;
   result:='review';
 end if;
 if o.state='failed' and exists(select from public.prezzi_orders where booking_id=b.id and state<>'failed') then
   return 'unmatched';
 end if;
 update public.prezzi_orders set state=result,checkout_url=null where id=oid;
 update public.prezzi_bookings set
   status=case when result='paid' then 'Confirmed' else status end,
   version=version+1,
   payment=jsonb_build_object('state',result,'currency',o.currency,'deposit',o.deposit,
    'balance',o.balance,'transaction',txn,'updated',now(),'event',kind,
    'captured',result='paid' or coalesce(payment->>'captured'='true',false))
 where id=b.id;
 update public.prezzi_payment_events set outcome=result where id=eid;
 return result;
end $$;
revoke execute on function public.prezzi_payment_event from public, anon, authenticated;
grant execute on function public.prezzi_payment_event to service_role;

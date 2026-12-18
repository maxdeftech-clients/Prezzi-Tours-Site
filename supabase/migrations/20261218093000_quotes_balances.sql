alter table public.prezzi_bookings add column quote jsonb;
alter table public.prezzi_orders
 add column phase text not null default 'deposit' check(phase in ('deposit','balance')),
 add column quote_id uuid;
create unique index prezzi_one_charge_per_phase on public.prezzi_orders(booking_id,phase) where state<>'failed';
drop index public.prezzi_one_checkout;
alter table public.prezzi_mail drop constraint prezzi_mail_kind_check,
 add constraint prezzi_mail_kind_check check(kind in ('booking','receipt','message','confirmed','quote','response','balance')),
 add column quote_id uuid;

create or replace function public.prezzi_guard_checkout() returns trigger language plpgsql
security invoker set search_path='' as $$
declare b public.prezzi_bookings;
begin
 select * into strict b from public.prezzi_bookings where id=new.booking_id for update;
 if b.amount is distinct from new.total_usd or new.currency<>'JMD' or
    (b.quote->>'id')::uuid is distinct from new.quote_id then
   raise exception 'Price or terms changed';
 end if;
 if new.phase='balance' then
   if not coalesce(b.status in ('Confirmed','Completed') and b.payment->>'state'='paid'
       and b.payment->>'currency'=new.currency and (b.payment->>'balance')::numeric=new.deposit
       and coalesce(b.payment->'settlement'->>'state','failed')='failed' and new.balance=0,false)
   then raise exception 'Balance unavailable'; end if;
 elsif b.status not in ('New','Quoted','Contacted') or b.date < (now() at time zone 'America/Jamaica')::date
    or coalesce(b.payment->>'state','failed') <> 'failed'
    or (b.quote is not null and (b.quote->>'state' is distinct from 'accepted' or b.status<>'Quoted'))
    or new.deposit<>round(b.amount*0.30,2)*158 or new.balance<>b.amount*158-new.deposit
 then raise exception 'Deposit unavailable'; end if;
 return new;
end $$;

create function public.prezzi_quote_update() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.quote is distinct from old.quote then
   if exists(select from public.prezzi_orders where booking_id=old.id and state<>'failed') then
     raise exception 'Checkout already started';
   end if;
   if new.quote->>'state'='sent' then
     insert into public.prezzi_mail(booking_id,kind,quote_id) values(new.id,'quote',(new.quote->>'id')::uuid);
   elsif new.quote->>'state' in ('changes','declined','accepted') then
     if old.quote->>'state' is distinct from 'sent' or (old.quote->>'expires')::timestamptz<=now()
       or old.status<>'Quoted' then raise exception 'Quote closed'; end if;
     insert into public.prezzi_mail(booking_id,kind,quote_id) values(new.id,'response',(new.quote->>'id')::uuid);
   end if;
 elsif old.quote is not null and (new.amount is distinct from old.amount or new.date<>old.date) then
   raise exception 'Issue an updated quote';
 end if;
 return new;
end $$;
revoke execute on function public.prezzi_quote_update from public,anon,authenticated;
grant execute on function public.prezzi_quote_update to service_role;
create trigger prezzi_quote_update before update of quote,amount,date on public.prezzi_bookings for each row execute function public.prezzi_quote_update();

create or replace function public.prezzi_payment_event(eid uuid, kind text, oid text, txn text, paid numeric, code text)
returns text language plpgsql security invoker set search_path='' as $$
declare o public.prezzi_orders; b public.prezzi_bookings; result text; p jsonb;
begin
 select * into o from public.prezzi_orders where id=oid for update;
 if found and o.state='starting' and kind<>'payment.created' then return 'retry'; end if;
 insert into public.prezzi_payment_events(id,event,order_id,transaction_id,amount,currency)
 values(eid,kind,oid,txn,paid,code) on conflict do nothing;
 if not found then return 'duplicate'; end if;
 if o.id is null then return 'unmatched'; end if;
 if kind='payment.created' then return 'created'; end if;
 if txn is null or txn is distinct from o.transaction_id then return 'unmatched'; end if;
 select * into strict b from public.prezzi_bookings where id=o.booking_id for update;
 if kind='payment.success' then
   if o.state in ('paid','refunded') then return 'duplicate'; end if;
   if o.state='pending' and paid=o.deposit and code=o.currency and b.amount=o.total_usd and
      ((o.phase='deposit' and b.status in ('New','Contacted','Quoted')
        and b.date >= (now() at time zone 'America/Jamaica')::date and coalesce(b.payment->>'captured','false')='false')
       or (o.phase='balance' and b.status in ('Confirmed','Completed') and b.payment->>'state'='paid'
          and paid=(b.payment->>'balance')::numeric))
   then result:='paid'; else result:='review'; end if;
 elsif kind in ('payment.failed','payment.error') then
   if o.state <> 'pending' then return 'ignored'; end if;
   result:=case when kind='payment.failed' then 'failed' else 'review' end;
 elsif kind='payment.refunded' then result:='refunded';
 else
   if o.state='refunded' then return 'ignored'; end if;
   result:='review';
 end if;
 if o.state='failed' and exists(select from public.prezzi_orders where booking_id=b.id and phase=o.phase and state<>'failed') then
   return 'unmatched';
 end if;
 update public.prezzi_orders set state=result,checkout_url=null where id=oid;
 if o.phase='balance' then
   p:=b.payment||jsonb_build_object('settlement',jsonb_build_object('state',result,'transaction',txn,
     'amount',o.deposit,'updated',now(),'event',kind));
   if result='paid' then
     insert into public.prezzi_mail(booking_id,kind) values(b.id,'balance');
     result:='settled';
   end if;
 else
   p:=coalesce(b.payment,'{}'::jsonb)||jsonb_build_object('state',result,'currency',o.currency,'deposit',o.deposit,
    'balance',o.balance,'transaction',txn,'updated',now(),'event',kind,
    'captured',result='paid' or coalesce(b.payment->>'captured'='true',false));
 end if;
 update public.prezzi_bookings set status=case when result='paid' then 'Confirmed' else status end,
   version=version+1, payment=p where id=b.id;
 update public.prezzi_payment_events set outcome=result where id=eid;
 return result;
end $$;

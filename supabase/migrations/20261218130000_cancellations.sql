alter table public.prezzi_bookings add column cancellation jsonb,
 add column cancellation_log jsonb not null default '[]'::jsonb;
alter table public.prezzi_mail add column cancellation jsonb,
 drop constraint prezzi_mail_kind_check,
 add constraint prezzi_mail_kind_check check(kind in ('booking','receipt','message','confirmed','quote','response','balance','cancel_guest','cancel_admin'));

create function public.prezzi_cancel_guard() returns trigger language plpgsql security invoker set search_path='' as $$
declare previous text:=old.cancellation->>'state'; stage text:=new.cancellation->>'state';
begin
 if new.cancellation is distinct from old.cancellation then
   if new.version<>old.version+1 or new.cancellation_log is distinct from
     old.cancellation_log || jsonb_build_array(new.cancellation_log->-1)
     or previous in ('Refunded','No refund due') then raise exception 'Stale cancellation'; end if;
   if stage not in ('Requested','Declined') and exists(
     select from public.prezzi_orders where booking_id=old.id and state in ('starting','pending')
   ) then raise exception 'Reconcile active checkout first'; end if;
 elsif old.payment is distinct from new.payment and previous is not null and previous<>'Declined' then
   -- Keep signed payment events. Never silently release a second refund.
   if previous='Requested' then
     new.cancellation:=old.cancellation||jsonb_build_object('amount',null,'updated',now());
   elsif previous<>'Refunded' then
     new.status:='Cancelled';
     new.cancellation:=old.cancellation||jsonb_build_object('state','Manual review','updated',now(),'message','Payment records changed. We are reviewing the refund.');
   end if;
   if new.cancellation is distinct from old.cancellation then
     new.cancellation_log:=old.cancellation_log||jsonb_build_array(new.cancellation||jsonb_build_object('actor','WiPay','note','Payment update','reference',''));
   end if;
 elsif (new.status is distinct from old.status and (new.status='Cancelled' or old.status='Cancelled' or previous='Requested'))
    or (previous is not null and previous<>'Declined' and (new.quote is distinct from old.quote or new.amount is distinct from old.amount)) then
   raise exception 'Use the cancellation workflow';
 end if;
 if new.cancellation is distinct from old.cancellation then
   insert into public.prezzi_mail(booking_id,kind,cancellation)
   values(new.id,'cancel_guest',new.cancellation),(new.id,'cancel_admin',new.cancellation);
 end if;
 return new;
end $$;
create trigger prezzi_cancel_guard before update on public.prezzi_bookings for each row execute function public.prezzi_cancel_guard();

create function public.prezzi_cancel_lock() returns trigger language plpgsql security invoker set search_path='' as $$
declare stage text;
begin
 select cancellation->>'state' into stage from public.prezzi_bookings where id=new.booking_id for update;
 if stage is not null and stage<>'Declined' then raise exception 'Cancellation in progress'; end if;
 return new;
end $$;
create trigger prezzi_cancel_lock before insert on public.prezzi_orders for each row execute function public.prezzi_cancel_lock();
revoke execute on function public.prezzi_cancel_guard(),public.prezzi_cancel_lock() from public,anon,authenticated;
grant execute on function public.prezzi_cancel_guard(),public.prezzi_cancel_lock() to service_role;

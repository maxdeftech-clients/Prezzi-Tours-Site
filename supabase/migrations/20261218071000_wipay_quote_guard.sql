-- Serialize checkout creation against operator edits and recheck the server quote.
create function public.prezzi_guard_checkout() returns trigger language plpgsql
security invoker set search_path='' as $$
declare b public.prezzi_bookings;
begin
 select * into strict b from public.prezzi_bookings where id=new.booking_id for update;
 if b.amount is distinct from new.total_usd or b.status not in ('New','Quoted','Contacted')
    or b.date < (now() at time zone 'America/Jamaica')::date
    or coalesce(b.payment->>'state','failed') <> 'failed' then
   raise exception 'Trip unavailable or price changed';
 end if;
 return new;
end $$;
revoke execute on function public.prezzi_guard_checkout from public,anon,authenticated;
grant execute on function public.prezzi_guard_checkout to service_role;
create trigger prezzi_checkout_guard before insert on public.prezzi_orders for each row execute function public.prezzi_guard_checkout();

create function public.prezzi_guard_price() returns trigger language plpgsql
security invoker set search_path='' as $$
begin
 if new.amount is distinct from old.amount and exists(
    select from public.prezzi_orders where booking_id=old.id and state<>'failed'
 ) then raise exception 'Cannot reprice an active or paid checkout'; end if;
 return new;
end $$;
revoke execute on function public.prezzi_guard_price from public,anon,authenticated;
grant execute on function public.prezzi_guard_price to service_role;
create trigger prezzi_guard_price before update of amount on public.prezzi_bookings for each row execute function public.prezzi_guard_price();

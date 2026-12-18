create table public.prezzi_test_charges (
 id text primary key check (id ~ '^T[0-9a-f]{14}$'),
 currency text not null check(currency in ('USD','JMD')),
 phase text not null check(phase in ('deposit','balance')),
 amount numeric(8,2) not null check(amount>0),
 state text not null default 'starting' check(state in ('starting','pending','paid','failed','review','refunded')),
 transaction_id text unique,
 checkout_url text,
 updated_at timestamptz not null default now()
);
alter table public.prezzi_test_charges enable row level security;
revoke all on public.prezzi_test_charges from public, anon, authenticated;
grant select,insert,update on public.prezzi_test_charges to service_role;
create unique index prezzi_test_active on public.prezzi_test_charges(currency,phase) where state <> 'failed';

create function public.prezzi_test_event(eid uuid, kind text, oid text, txn text, paid numeric, code text)
returns text language plpgsql security invoker set search_path='' as $$
declare o public.prezzi_test_charges; result text;
begin
 select * into o from public.prezzi_test_charges where id=oid for update;
 if not found then return 'unmatched'; end if;
 if o.state='starting' and kind<>'payment.created' then return 'retry'; end if;
 insert into public.prezzi_payment_events(id,event,order_id,transaction_id,amount,currency,outcome)
 values(eid,kind,oid,txn,paid,code,'admin_test') on conflict do nothing;
 if not found then return 'duplicate'; end if;
 if kind='payment.created' then return 'created'; end if;
 if txn is null or txn is distinct from o.transaction_id then return 'unmatched'; end if;
 if o.state in ('failed','refunded') then return 'ignored'; end if;
 if kind='payment.success' and o.state='pending' and code=o.currency and paid=o.amount then
   result:='paid';
 elsif kind='payment.failed' and o.state='pending' then result:='failed';
 elsif kind='payment.refunded' then result:='refunded';
 elsif o.state='paid' and kind in ('payment.success','payment.failed','payment.error') then return 'ignored';
 else result:='review';
 end if;
 update public.prezzi_test_charges set state=result, checkout_url=null, updated_at=now() where id=oid;
 return 'test_'||result;
end $$;
revoke execute on function public.prezzi_test_event from public,anon,authenticated;
grant execute on function public.prezzi_test_event to service_role;

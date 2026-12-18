-- Jalankan seluruh berkas ini sekali pada Supabase SQL Editor.
create table if not exists public.piko_accounts (
 id uuid primary key,
 login text unique not null,
 owner uuid references public.piko_accounts(id),
 rev int not null default 1,
 data jsonb not null
);
create index if not exists piko_class_owner on public.piko_accounts(owner);
create table if not exists public.piko_limits (
 k text primary key, starts timestamptz not null, n int not null
);
alter table public.piko_accounts enable row level security;
alter table public.piko_limits enable row level security;
revoke all on public.piko_accounts, public.piko_limits from anon, authenticated, public;
grant select, insert, update on public.piko_accounts to service_role;
grant all on public.piko_limits to service_role;
create or replace function public.piko_limit(bucket text, max_count integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare attempts int;
begin
  delete from public.piko_limits where starts < now()-interval '15 minutes';
  insert into public.piko_limits as p (k,starts,n) values (bucket,now(),1)
  on conflict(k) do update set n=p.n+1 returning n into attempts;
  return attempts <= max_count;
end;
$$;
revoke all on function public.piko_limit(text,integer) from public, anon, authenticated;
grant execute on function public.piko_limit(text,integer) to service_role;

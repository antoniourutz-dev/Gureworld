create table public.gureworld_saves (
 learner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 revision bigint not null default 1,
 state jsonb not null check (jsonb_typeof(state)='object' and state ?& array['pedagogical','preferences','narrative','version'] and octet_length(state::text)<=262144),
 saved_at timestamptz not null default now()
);
alter table public.gureworld_saves enable row level security;
revoke all on public.gureworld_saves from public, anon, authenticated;
grant select on public.gureworld_saves to authenticated;
grant insert(state),update(state) on public.gureworld_saves to authenticated;
create policy own_read on public.gureworld_saves for select to authenticated using ((select auth.uid())=learner);
create policy own_write on public.gureworld_saves for insert to authenticated with check ((select auth.uid())=learner);
create policy own_change on public.gureworld_saves for update to authenticated using ((select auth.uid())=learner) with check ((select auth.uid())=learner);
create function public.gureworld_revision() returns trigger language plpgsql set search_path='' as $$
begin
 new.revision:=old.revision+1;
 new.saved_at:=now();
 return new;
end $$;
revoke execute on function public.gureworld_revision() from public, anon, authenticated;
create trigger gureworld_revision before update on public.gureworld_saves for each row execute function public.gureworld_revision();

-- Gureworld: one code per player. Nothing here knows who the child is: a player is a label and a save.
-- The tables live in a schema the API does not expose. The browser can only call the four functions at the end.
create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.players (
  id uuid primary key default gen_random_uuid(),
  label text not null check (length(label) between 1 and 40),
  -- The words of the code find the player; the whole code is only kept as a hash.
  handle text not null unique check (handle ~ '^[a-z]{6,40}$'),
  code_hash text not null,
  created_at timestamptz not null default now()
);
create table private.devices (
  token_hash bytea primary key,
  player uuid not null references private.players(id) on delete cascade,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now()
);
create index devices_player on private.devices(player);
create table private.saves (
  player uuid primary key references private.players(id) on delete cascade,
  revision bigint not null default 1,
  state jsonb not null,
  saved_at timestamptz not null default now()
);
-- One copy a day, and every game that was left aside on purpose.
create table private.copies (
  id bigint generated always as identity primary key,
  player uuid not null references private.players(id) on delete cascade,
  revision bigint not null,
  state jsonb not null,
  saved_at timestamptz not null,
  reason text not null check (reason in ('day', 'aside')),
  copied_at timestamptz not null default now()
);
create index copies_player on private.copies(player, copied_at desc);
-- Wrong codes. The address is kept as a hash and for one day.
create table private.misses (
  who bytea not null,
  at timestamptz not null default now()
);
create index misses_at on private.misses(at);

alter table private.players enable row level security;
alter table private.devices enable row level security;
alter table private.saves enable row level security;
alter table private.copies enable row level security;
alter table private.misses enable row level security;

create function private.plain(code text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(translate(lower(coalesce(code, '')), 'áàäâéèëêíìïîóòöôúùüûñ', 'aaaaeeeeiiiioooouuuun'), '[^a-z0-9]', '', 'g')
$$;
-- For the owner only, from the SQL editor: select private.new_player('Jugador 1', 'otso-ilargi-4829');
create function private.new_player(label text, code text) returns uuid language plpgsql set search_path = '' as $$
declare
  c text := private.plain(code);
  made uuid;
begin
  if c !~ '^[a-z]{6,40}[0-9]{4}$' then raise exception 'A code is two words and four figures'; end if;
  insert into private.players(label, handle, code_hash)
  values (new_player.label, left(c, -4), extensions.crypt(c, extensions.gen_salt('bf', 9)))
  returning id into made;
  return made;
end $$;
-- A lost or shared code: gives a new one and signs out every device. The game stays.
create function private.change_code(player uuid, code text) returns void language plpgsql set search_path = '' as $$
declare
  c text := private.plain(code);
begin
  if c !~ '^[a-z]{6,40}[0-9]{4}$' then raise exception 'A code is two words and four figures'; end if;
  update private.players p set handle = left(c, -4), code_hash = extensions.crypt(c, extensions.gen_salt('bf', 9)) where p.id = change_code.player;
  if not found then raise exception 'No such player'; end if;
  delete from private.devices d where d.player = change_code.player;
end $$;
create function private.owner_of(token text) returns uuid language plpgsql set search_path = '' as $$
declare
  found_player uuid;
begin
  if token is null or token !~ '^[0-9a-f]{64}$' then return null; end if;
  update private.devices d set seen_at = now() where d.token_hash = extensions.digest(token, 'sha256') returning d.player into found_player;
  return found_player;
end $$;

-- Answers with {error} instead of failing: an exception would also undo the note of the wrong attempt.
create function public.enter(code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  h jsonb := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  me bytea := extensions.digest(coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), '-') || to_char(now(), 'YYYYMMDD'), 'sha256');
  c text := private.plain(left(code, 60));
  who private.players;
  token text;
  save private.saves;
begin
  delete from private.misses m where m.at < now() - interval '1 day';
  if (select count(*) from private.misses m where m.who = me and m.at > now() - interval '15 minutes') >= 10
     or (select count(*) from private.misses m where m.at > now() - interval '1 hour') >= 300 then
    return jsonb_build_object('error', 'wait');
  end if;
  select * into who from private.players p where p.handle = left(c, greatest(length(c) - 4, 0));
  -- The same work is done when the words do not exist, so the time says nothing.
  if extensions.crypt(c, coalesce(who.code_hash, '$2a$09$xbjgwrf72mu1GvFZk7lN2ucn/prpufwMJXYrCeyjGntM7r7.GjJ02')) is distinct from who.code_hash or who.id is null then
    insert into private.misses(who) values (me);
    return jsonb_build_object('error', 'code');
  end if;
  token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into private.devices(token_hash, player) values (extensions.digest(token, 'sha256'), who.id);
  -- Twelve devices for each player: the oldest ones leave.
  delete from private.devices d where d.player = who.id and d.token_hash not in (select x.token_hash from private.devices x where x.player = who.id order by x.seen_at desc, x.created_at desc limit 12);
  select * into save from private.saves s where s.player = who.id;
  return jsonb_build_object('token', token, 'player', who.id, 'label', who.label, 'revision', coalesce(save.revision, 0), 'state', save.state, 'saved_at', save.saved_at);
end $$;

-- `known` is the revision the device already has: the game is only sent when there is a newer one.
create function public.pull(token text, known bigint default 0) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.owner_of(token);
  save private.saves;
begin
  if me is null then return jsonb_build_object('error', 'token'); end if;
  select * into save from private.saves s where s.player = me;
  if save.revision is null then return jsonb_build_object('revision', 0); end if;
  if save.revision = known then return jsonb_build_object('revision', known); end if;
  return jsonb_build_object('revision', save.revision, 'state', save.state, 'saved_at', save.saved_at);
end $$;

-- Saves only on top of the revision the device had seen. With `aside`, the game it replaces is kept as a copy.
create function public.push(token text, known bigint, state jsonb, aside boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.owner_of(token);
  old private.saves;
  made bigint;
begin
  if me is null then return jsonb_build_object('error', 'token'); end if;
  if state is null or jsonb_typeof(state) <> 'object' or not state ?& array['pedagogical', 'preferences', 'narrative', 'version'] or octet_length(state::text) > 1000000 then
    return jsonb_build_object('error', 'state');
  end if;
  insert into private.saves as s (player, state) values (me, push.state) on conflict (player) do nothing returning s.revision into made;
  if made is not null then return jsonb_build_object('revision', made); end if;
  select * into old from private.saves s where s.player = me for update;
  if old.revision <> known then
    return jsonb_build_object('error', 'newer', 'revision', old.revision, 'state', old.state, 'saved_at', old.saved_at);
  end if;
  if aside or not exists (select 1 from private.copies c where c.player = me and c.reason = 'day' and c.copied_at > now() - interval '20 hours') then
    insert into private.copies(player, revision, state, saved_at, reason) values (me, old.revision, old.state, old.saved_at, case when aside then 'aside' else 'day' end);
    delete from private.copies c where c.player = me and (c.copied_at < now() - interval '30 days' or c.id not in (select x.id from private.copies x where x.player = me order by x.id desc limit 40));
  end if;
  update private.saves s set state = push.state, revision = old.revision + 1, saved_at = now() where s.player = me returning s.revision into made;
  return jsonb_build_object('revision', made);
end $$;

-- The game of this device is not the chosen one: it is kept for thirty days all the same.
create function public.lay_aside(token text, state jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := private.owner_of(token);
begin
  if me is null then return jsonb_build_object('error', 'token'); end if;
  if state is null or jsonb_typeof(state) <> 'object' or octet_length(state::text) > 1000000 then return jsonb_build_object('error', 'state'); end if;
  insert into private.copies(player, revision, state, saved_at, reason) values (me, 0, lay_aside.state, now(), 'aside');
  delete from private.copies c where c.player = me and c.id not in (select x.id from private.copies x where x.player = me order by x.id desc limit 40);
  return '{}'::jsonb;
end $$;

create function public.leave(token text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if token ~ '^[0-9a-f]{64}$' then delete from private.devices d where d.token_hash = extensions.digest(token, 'sha256'); end if;
  return '{}'::jsonb;
end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.enter(text), public.pull(text, bigint), public.push(text, bigint, jsonb, boolean), public.lay_aside(text, jsonb), public.leave(text) from public, authenticated;
grant execute on function public.enter(text), public.pull(text, bigint), public.push(text, bigint, jsonb, boolean), public.lay_aside(text, jsonb), public.leave(text) to anon;

-- Shorter codes: one word and four figures. A word can be easy to imagine, so it is no longer readable here
-- and every word has its own limit: twenty wrong tries a day. Devices that are already in are not affected.
create function gureworld.handle_of(plain_code text) returns text language sql immutable set search_path = '' as $$
  select encode(extensions.digest('gureworld:' || left(plain_code, greatest(length(plain_code) - 4, 0)), 'sha256'), 'hex')
$$;
alter table gureworld.players drop constraint players_handle_check;
update gureworld.players set handle = gureworld.handle_of(handle || '0000') where handle !~ '^[0-9a-f]{64}$';
alter table gureworld.players add constraint players_handle_check check (handle ~ '^[0-9a-f]{64}$');
alter table gureworld.misses add column about text;
create index misses_about on gureworld.misses(about, at);

-- For the owner only, from the SQL editor: select gureworld.new_player('Jugador 7', 'otso-4829');
create or replace function gureworld.new_player(label text, code text) returns uuid language plpgsql set search_path = '' as $$
declare
  c text := gureworld.plain(code);
  made uuid;
begin
  if c !~ '^[a-z]{3,40}[0-9]{4}$' then raise exception 'A code is a word and four figures'; end if;
  insert into gureworld.players(label, handle, code_hash)
  values (new_player.label, gureworld.handle_of(c), extensions.crypt(c, extensions.gen_salt('bf', 9)))
  returning id into made;
  return made;
end $$;
create or replace function gureworld.change_code(player uuid, code text) returns void language plpgsql set search_path = '' as $$
declare
  c text := gureworld.plain(code);
begin
  if c !~ '^[a-z]{3,40}[0-9]{4}$' then raise exception 'A code is a word and four figures'; end if;
  update gureworld.players p set handle = gureworld.handle_of(c), code_hash = extensions.crypt(c, extensions.gen_salt('bf', 9)) where p.id = change_code.player;
  if not found then raise exception 'No such player'; end if;
  delete from gureworld.devices d where d.player = change_code.player;
end $$;

create or replace function public.gureworld_enter(code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  h jsonb := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  me bytea := extensions.digest(coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), '-') || to_char(now(), 'YYYYMMDD'), 'sha256');
  c text := gureworld.plain(left(code, 60));
  word text := gureworld.handle_of(c);
  who gureworld.players;
  token text;
  save gureworld.saves;
begin
  delete from gureworld.misses m where m.at < now() - interval '1 day';
  if (select count(*) from gureworld.misses m where m.who = me and m.at > now() - interval '15 minutes') >= 10
     or (select count(*) from gureworld.misses m where m.about = word) >= 20
     or (select count(*) from gureworld.misses m where m.at > now() - interval '1 hour') >= 300 then
    return jsonb_build_object('error', 'wait');
  end if;
  select * into who from gureworld.players p where p.handle = word;
  -- The same work is done when the word does not exist, so the time says nothing.
  if extensions.crypt(c, coalesce(who.code_hash, '$2a$09$xbjgwrf72mu1GvFZk7lN2ucn/prpufwMJXYrCeyjGntM7r7.GjJ02')) is distinct from who.code_hash or who.id is null then
    insert into gureworld.misses(who, about) values (me, word);
    return jsonb_build_object('error', 'code');
  end if;
  token := encode(extensions.gen_random_bytes(32), 'hex');
  insert into gureworld.devices(token_hash, player) values (extensions.digest(token, 'sha256'), who.id);
  -- Twelve devices for each player: the oldest ones leave.
  delete from gureworld.devices d where d.player = who.id and d.token_hash not in (select x.token_hash from gureworld.devices x where x.player = who.id order by x.seen_at desc, x.created_at desc limit 12);
  select * into save from gureworld.saves s where s.player = who.id;
  return jsonb_build_object('token', token, 'player', who.id, 'label', who.label, 'revision', coalesce(save.revision, 0), 'state', save.state, 'saved_at', save.saved_at);
end $$;

revoke execute on all functions in schema gureworld from public, anon, authenticated;

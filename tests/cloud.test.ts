import test, { beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';

// A browser with nothing but its storage, and a server that answers like supabase/migrations.
let store = new Map<string, string>();
const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
(globalThis as Record<string, unknown>).window = { localStorage: storage, sessionStorage: storage };
const { Session, device, local, isPositionOnlyChange, CodeError } = await import('../src/cloud/session');
const { createInitialGameState } = await import('../src/systems/ProgressManager');
type Game = ReturnType<typeof createInitialGameState>;

const server = { state: null as unknown, revision: 0, aside: 0, down: false, lose: false, dead: false, calls: [] as string[] };
mock.method(globalThis, 'fetch', async (url: string, o: RequestInit) => {
  const name = url.split('/rpc/gureworld_').pop()!,
    a = JSON.parse(String(o.body));
  server.calls.push(name);
  if (server.down) throw new Error('offline');
  const answer = (x: object) => Response.json(x);
  if (name === 'enter') return answer(a.code === 'otso ilargi 4829' ? { token: 'T', player: 'p1', label: 'Jugador 1', revision: server.revision, state: server.state } : { error: a.code === 'stop' ? 'wait' : 'code' });
  if (server.dead) return answer({ error: 'token' });
  if (name === 'pull') return answer(server.revision && server.revision !== a.known ? { revision: server.revision, state: server.state } : { revision: server.revision });
  if (name === 'push') {
    if (server.revision && server.revision !== a.known) return answer({ error: 'newer', revision: server.revision, state: server.state });
    if (a.aside) server.aside++;
    server.state = a.state;
    server.revision++;
    if (server.lose) {
      server.lose = false;
      throw new Error('the answer was lost');
    }
    return answer({ revision: server.revision });
  }
  if (name === 'lay_aside') server.aside++;
  return answer({});
});
beforeEach(() => {
  store = new Map();
  Object.assign(server, { state: null, revision: 0, aside: 0, down: false, lose: false, dead: false, calls: [] });
});
const points = (n: number, from: Game = createInitialGameState()): Game => ({ ...from, pedagogical: { ...from.pedagogical, totalPoints: n } });
const of = (s: unknown) => (s as Game).pedagogical.totalPoints;
const code = 'otso ilargi 4829';
const begun = async (n = 10) => {
  const s = await Session.enter(code);
  s.begin(points(n));
  await s.flush();
  await new Promise((r) => setTimeout(r, 5));
  return s;
};

test('a new code starts blank and sends the first game', async () => {
  const s = await Session.enter(code);
  assert.ok(s.blank);
  s.enqueue(points(5));
  assert.equal(server.calls.includes('push'), false, 'nothing is sent until the player chooses');
  s.begin(points(5));
  await new Promise((r) => setTimeout(r, 5));
  assert.equal(of(server.state), 5);
  assert.equal(s.status, 'saved');
  assert.equal(device.read().active, 'p1');
  s.end();
});
test('wrong codes say why', async () => {
  const why = (c: string) => Session.enter(c).then(() => '', (e) => (e as InstanceType<typeof CodeError>).why);
  assert.equal(await why('nada'), 'code');
  assert.equal(await why('stop'), 'wait');
  server.down = true;
  assert.equal(await why(code), 'offline');
});
test('another device goes on where this one stopped', async () => {
  const a = await begun(40);
  const first = store;
  store = new Map();
  const b = await Session.enter(code);
  assert.equal(of(b.game), 40);
  b.enqueue(points(90, b.game));
  await b.flush();
  store = first;
  await a.check();
  assert.equal(of(a.game), 90, 'the first one takes the news by itself');
  assert.equal(a.epoch, 2);
  a.end(), b.end();
});
test('without connection everything stays on the device and is sent the next day', async () => {
  const a = await begun(10);
  server.down = true;
  a.enqueue(points(33, a.game));
  await a.flush();
  assert.equal(a.status, 'offline');
  a.end();
  server.down = false;
  const again = new Session(device.read().list[0]);
  assert.equal(of(again.game), 33);
  await again.check();
  await again.flush();
  assert.equal(of(server.state), 33);
  again.end();
});
test('two games that went on apart: the player chooses and none is lost', async () => {
  for (const mine of [true, false]) {
    Object.assign(server, { state: null, revision: 0, aside: 0 });
    store = new Map();
    const a = await begun(10);
    server.state = points(70);
    server.revision = 2;
    a.enqueue(points(25, a.game));
    await a.flush();
    assert.equal(a.status, 'choose');
    assert.equal(of(a.rival!.game), 70);
    a.enqueue(points(26, a.game));
    await a.choose(mine);
    assert.equal(a.status, 'saved');
    assert.equal(of(server.state), mine ? 26 : 70);
    assert.equal(of(a.game), mine ? 26 : 70);
    assert.equal(server.aside, 1);
    a.end();
  }
});
test('only having walked around is never a reason to ask', async () => {
  const a = await begun(10);
  server.state = points(70);
  server.revision = 2;
  const g = a.game;
  a.enqueue({ ...g, narrative: { ...g.narrative, playerPosition: { x: 9, y: 0, z: 9 } } });
  await a.flush();
  assert.equal(a.status, 'saved');
  assert.equal(of(a.game), 70);
  a.end();
});
test('an answer lost on the way does not look like another device', async () => {
  const a = await begun(10);
  server.lose = true;
  a.enqueue(points(50, a.game));
  await a.flush();
  assert.equal(a.status, 'offline');
  await a.check();
  await a.flush();
  assert.equal(a.status, 'saved');
  assert.equal(a.rival, null);
  assert.equal(of(server.state), 50);
  a.end();
});
test('a changed code stops the device but keeps its game', async () => {
  const a = await begun(10);
  server.dead = true;
  a.enqueue(points(12, a.game));
  await a.flush();
  assert.equal(a.status, 'out');
  assert.equal(of(new Session(device.read().list[0]).game), 12);
  a.end();
});
test('a game of a newer version is never touched', async () => {
  const a = await begun(10);
  server.state = { ...points(99), version: 999 };
  server.revision = 7;
  await a.check();
  assert.equal(a.status, 'error');
  a.enqueue(points(11, a.game));
  assert.equal(server.revision, 7);
  store = new Map();
  await assert.rejects(Session.enter(code), (e) => (e as InstanceType<typeof CodeError>).why === 'version');
  a.end();
});
test('leaving removes the player from the device, unless something is still waiting', async () => {
  const a = await begun(10);
  server.down = true;
  a.enqueue(points(20, a.game));
  assert.equal(await a.leave(), false);
  assert.equal(device.read().list.length, 1);
  server.down = false;
  assert.equal(await a.leave(), true);
  assert.equal(of(server.state), 20);
  assert.deepEqual(device.read(), { active: null, list: [] });
  assert.equal([...store.keys()].some((k) => k.startsWith('gureworld_player_')), false);
});
test('walking is told apart from playing', () => {
  const g = createInitialGameState();
  assert.ok(isPositionOnlyChange(g, { ...g, narrative: { ...g.narrative, playerYaw: 2 } }));
  assert.ok(!isPositionOnlyChange(g, points(1, g)));
});

test('the game of the browser is offered to one child only, and again if it is played further', () => {
  const game = createInitialGameState();
  assert.equal(local.free(0, game), false, 'nobody has started it');
  game.narrative.heroId = 'irati';
  game.narrative.playerName = 'David';
  assert.equal(local.free(0, game), true);
  local.claim(0, game);
  assert.equal(local.free(0, game), false, 'the second child gets no copy');
  assert.equal(local.free(1, game), true, 'another slot is another game');
  game.pedagogical.totalPoints += 10;
  assert.equal(local.free(0, game), true);
});

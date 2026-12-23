import test from 'node:test';
import assert from 'node:assert/strict';
import { Session, isPositionOnlyChange } from '../src/Cloud';
import { createInitialGameState } from '../src/systems/ProgressManager';
const tokens = { access_token: 'test', refresh_token: 'refresh', expires_in: 3600 };
test('first write, stale revision, no blind overwrite', async (t) => {
  const s = new Session(tokens);
  const calls: string[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, opts: RequestInit) => {
    calls.push(opts.method + ' ' + url);
    return Response.json(opts.method === 'POST' ? [{ revision: 1 }] : []);
  });
  assert.equal(await s.open(), false);
  s.enqueue(createInitialGameState());
  await new Promise((r) => setImmediate(r));
  assert.equal(s.status, 'saved');
  s.enqueue(createInitialGameState());
  await new Promise((r) => setImmediate(r));
  assert.equal(s.status, 'conflict');
  assert.match(calls[2], /^PATCH .*revision=eq.1$/);
  s.enqueue(createInitialGameState());
  assert.equal(calls.length, 3);
});
test('retry after network failure retains latest save', async (t) => {
  const s = new Session(tokens);
  let first = true;
  let body = '';
  t.mock.method(globalThis, 'fetch', async (_: string, opts: RequestInit) => {
    if (first) {
      first = false;
      throw Error('offline');
    }
    body = String(opts.body);
    return Response.json([{ revision: 1 }]);
  });
  const game = createInitialGameState();
  s.enqueue(game);
  await new Promise((r) => setImmediate(r));
  assert.equal(s.status, 'error');
  await s.flush();
  assert.deepEqual(JSON.parse(body).state.preferences, game.preferences);
  assert.equal(s.snapshot(), 'saved');
});
test('migrates older cloud save versions and rejects future unsupported versions', async (t) => {
  const older = { ...createInitialGameState(), version: 4 };
  older.pedagogical.totalPoints = 320;
  let remoteState: unknown = older;
  t.mock.method(globalThis, 'fetch', async () => Response.json([{ state: remoteState, revision: 5 }]));
  const s1 = new Session(tokens);
  assert.equal(await s1.open(), true);
  assert.equal(s1.initial.version, createInitialGameState().version);
  assert.equal(s1.initial.pedagogical.totalPoints, 320);
  assert.equal(s1.revision, 5);

  remoteState = { ...createInitialGameState(), version: 999 };
  const s2 = new Session(tokens);
  await assert.rejects(() => s2.open(), /version/);
});
test('debounces position-only movement while flushing meaningful progress immediately', async (t) => {
  const base = createInitialGameState();
  let calls = 0;
  let rev = 1;
  t.mock.method(globalThis, 'fetch', async (_: string, opts: RequestInit) => {
    calls++;
    if (opts.method === 'GET') return Response.json([{ state: base, revision: rev }]);
    rev++;
    return Response.json([{ revision: rev }]);
  });
  const s = new Session(tokens);
  await s.open();
  assert.equal(calls, 1);

  const walked1 = {
    ...s.initial,
    narrative: { ...s.initial.narrative, playerPosition: { x: 4, y: 0, z: 2 }, playerYaw: 1.2 },
  };
  const walked2 = {
    ...walked1,
    narrative: { ...walked1.narrative, playerPosition: { x: 8, y: 0, z: 5 }, playerYaw: 2.1 },
  };
  assert.equal(isPositionOnlyChange(s.initial, walked1), true);
  assert.equal(isPositionOnlyChange(walked1, walked2), true);
  s.enqueue(walked1, 5000);
  s.enqueue(walked2, 5000);
  await new Promise((r) => setImmediate(r));
  assert.equal(calls, 1);

  const earned = {
    ...walked2,
    pedagogical: { ...walked2.pedagogical, totalPoints: 30 },
  };
  assert.equal(isPositionOnlyChange(walked2, earned), false);
  s.enqueue(earned, 5000);
  await new Promise((r) => setImmediate(r));
  assert.equal(calls, 2);
  assert.equal(s.status, 'saved');
  await s.logout();
});
test('reload recovers cleanly from conflict state without logout', async (t) => {
  const remoteLatest = createInitialGameState();
  remoteLatest.pedagogical.totalPoints = 550;
  let rev = 1;
  t.mock.method(globalThis, 'fetch', async (_: string, opts: RequestInit) => {
    if (opts.method === 'POST') return Response.json([{ revision: rev }]);
    if (opts.method === 'PATCH') return Response.json([]);
    return Response.json([{ state: remoteLatest, revision: 9 }]);
  });
  const s = new Session(tokens);
  s.enqueue(createInitialGameState());
  await new Promise((r) => setImmediate(r));
  assert.equal(s.status, 'saved');
  s.enqueue(createInitialGameState());
  await new Promise((r) => setImmediate(r));
  assert.equal(s.status, 'conflict');

  const reloaded = await s.reload();
  assert.ok(reloaded);
  assert.equal(reloaded.pedagogical.totalPoints, 550);
  assert.equal(s.revision, 9);
  assert.equal(s.status, 'saved');
});

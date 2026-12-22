import test from 'node:test';
import assert from 'node:assert/strict';
import { Session } from '../src/Cloud';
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

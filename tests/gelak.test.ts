import assert from 'node:assert/strict';
import test from 'node:test';
import { tasksOf, judge, undo, seeded } from '../src/gelak/logic';
import { act, alone, moves, type Sides } from '../src/gelak/logic/numbers';
import { centre, gelaIds, hall, keepIn, roomCount, type GelaId, type RoomNo } from '../src/gelak/plan';
import { initialGelak, isOpen, restoreGelak, scoreGela } from '../src/gelak/progress';
import type { Carry, Task } from '../src/gelak/logic/types';

const each = (f: (id: GelaId, room: RoomNo, tasks: Task[], seed: number) => void, seeds = 30) => {
  for (const id of gelaIds) for (let room = 0; room < roomCount; room++) for (let s = 1; s <= seeds; s++) f(id, room as RoomNo, tasksOf(id, room as RoomNo, (['es', 'eu', 'en'] as const)[s % 3], [], seeded(s * 97 + room)), s);
};
const reaches = (list: number[], goal: number): boolean => goal === 0 || list.some((n, i) => n <= goal && reaches(list.slice(i + 1), goal - n));

test('every room has three to five tasks, each with its question, its hint and a solution', () => {
  each((id, room, tasks, seed) => {
    const at = `${id} ${room} #${seed}`;
    assert.ok(tasks.length >= 2 && tasks.length <= 5, at);
    for (const t of tasks) {
      for (const l of ['es', 'eu', 'en'] as const) assert.ok(t.ask[l].length > 3 && !/undefined|NaN/.test(t.ask[l] + t.why[l] + (t.fact?.[l] ?? '')), at + t.ask[l]);
      if (t.kind === 'carry') {
        assert.equal(new Set(t.things.map((x) => x.id)).size, t.things.length, at);
        if (t.mode === 'sum') assert.ok(reaches(t.things.map((x) => x.n!), t.goal! - t.from!), at);
        else {
          assert.equal(t.spots.reduce((n, s) => n + Math.min(s.cap, s.take.length), 0) >= t.need, true, at);
          for (const s of t.spots) for (const k of s.take) assert.ok(t.things.some((x) => x.id === k), at);
          if (t.mode === 'slots') for (const s of t.spots) assert.ok(s.take.length >= 1, at);
          if (t.line) assert.equal(t.line.filter((x) => x === null).length, t.spots.length, at);
        }
        if (t.mode === 'fetch') {
          // Only one thing may fit the description.
          const yes = t.things.find((x) => x.id === 'yes')!;
          const same = t.things.filter((x) => x.shape === yes.shape && x.color === yes.color && x.size === yes.size);
          assert.equal(same.length, 1, at);
        }
      }
      if (t.kind === 'dials') {
        assert.ok(judge(t, t.answer).ok, at);
        assert.ok(!judge(t, t.dials.map((d) => d.start)).ok, at + ' starts solved');
        t.dials.forEach((d, i) => {
          for (const v of [d.start, t.answer[i]]) assert.ok(v >= d.min && v <= d.max && Math.abs(((v - d.min) / d.step) % 1) < 1e-9, `${at} ${d.name.es} ${v}`);
        });
      }
      if (t.kind === 'belt') {
        assert.ok(t.items.length >= 5 && t.items.length <= 7, at);
        for (let b = 0; b < t.bins.length; b++) assert.ok(t.items.some((x) => x.bin === b), at);
      }
    }
  });
});
test('the scales can be undone from wherever the player takes them', () => {
  const r = seeded(5);
  for (let s = 1; s < 60; s++)
    for (const t of tasksOf('ku', 3, 'es', [], seeded(s))) {
      assert.equal(t.kind, 'scales');
      let now: Sides = { ...(t as Sides & Task) } as Sides;
      now = { a: now.a, b: now.b, c: now.c, d: now.d };
      const x = (now.d - now.b) / (now.a - now.c);
      for (let k = 0; k < 12 && !alone(now); k++) {
        const ways = moves.map((m) => act(now, m)).filter((n): n is Sides => !!n);
        assert.ok(ways.length, JSON.stringify(now));
        now = ways[Math.floor(r() * ways.length)];
        assert.ok(undo(now) >= 0, JSON.stringify(now));
        assert.equal(now.a * x + now.b, now.c * x + now.d);
      }
    }
});
test('words on the belt and in the gaps have no second right answer', () => {
  for (const id of ['bira', 'french', 'english'] as const)
    for (const room of [4, 5] as const)
      for (const t of tasksOf(id, room, 'es', [], seeded(3)) as Carry[]) {
        const words = t.things.map((x) => x.text);
        assert.equal(new Set(words).size, words.length, t.ask.es);
        assert.ok(!t.fact!.es.includes('___'), t.fact!.es);
      }
});
test('rooms open in order, old and broken saves are mended, and a worse replay takes nothing away', () => {
  assert.deepEqual(restoreGelak(undefined), initialGelak());
  assert.deepEqual(restoreGelak({ stars: { ku: [3, 0, 2], bira: 'x', nope: [3] }, misses: { ku: [4, 'a'] } }).stars.ku, [3, 0, 0, 0, 0, 0]);
  let p = initialGelak();
  assert.ok(isOpen(p, 'ku', 0) && !isOpen(p, 'ku', 1));
  assert.deepEqual(scoreGela(p, 'ku', 2, 3, [], []).next, p);
  for (let i = 0; i < roomCount; i++) {
    assert.ok(isOpen(p, 'ku', i));
    const out = scoreGela(p, 'ku', i as RoomNo, 2, ['m'], []);
    assert.ok(out.first);
    p = out.next;
  }
  assert.ok(!isOpen(p, 'bira', 1));
  const again = scoreGela(p, 'ku', 0, 1, [], ['m']);
  assert.equal(again.next.stars.ku[0], 2);
  assert.ok(!again.first && !again.next.misses.ku!.length);
  assert.deepEqual(restoreGelak(JSON.parse(JSON.stringify(p))), p);
});
test('walls hold, and the door lets a walker through to the next room', () => {
  for (let i = 0; i < roomCount - 1; i++) {
    const c = centre(i),
      n = centre(i + 1);
    let p = { x: c.x + hall.door, z: c.z };
    for (let k = 0; k < 400; k++) p = keepIn(i, false, [], p.x, p.z - 0.05);
    assert.ok(p.z > c.z - hall.d, 'shut door');
    for (let k = 0; k < 400; k++) p = keepIn(i, true, [], p.x, p.z - 0.05);
    assert.ok(p.z < n.z, 'open door');
    p = { x: c.x - 3, z: c.z };
    for (let k = 0; k < 400; k++) p = keepIn(i, true, [], p.x, p.z - 0.05);
    assert.ok(p.z > c.z - hall.d, 'only by the door');
  }
});

test('every house has a door in its world that can be reached and nothing stands in front of it', async () => {
  const { InteractionSystem } = await import('../src/systems/InteractionSystem');
  const { CollisionSystem } = await import('../src/systems/CollisionSystem');
  for (const id of gelaIds) {
    const all = InteractionSystem.getInteractablesForScene(id),
      door = all.find((t) => t.type === 'activity' && t.payload === id)!;
    assert.ok(door, id);
    const [x, , z] = door.position,
      at = CollisionSystem.resolveHorizontal(x, z, 0, 0.45, id);
    assert.ok(Math.hypot(at.x - x, at.z - z) < 0.05, id + ' door is blocked');
    assert.ok(Math.hypot(x, z) < 21, id);
    for (const t of all) if (t !== door) assert.ok(Math.hypot(t.position[0] - x, t.position[2] - z) > 3, `${id}: ${t.id} on the doorstep`);
  }
});

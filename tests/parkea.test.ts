import test from 'node:test';
import assert from 'node:assert/strict';
import { appleTask, leverTask, period, pumpTask, push, ropes, spots, swing, torque, toys, park3, inPark, type Swing } from '../src/parkea/plan';
import { toyBanks } from '../src/parkea/bank';
import { CollisionSystem } from '../src/systems/CollisionSystem';
import { InteractionSystem } from '../src/systems/InteractionSystem';

let n = 7;
const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
test('each swing keeps its own time, however high it goes', () => {
  const times = ropes.map(({ l }) => {
    const s: Swing = { a: 0.2, w: 0, took: 0, since: 0 };
    for (let i = 0; i < 60 * 12; i++) swing(s, l, 1 / 60, 0);
    assert.ok(Math.abs(s.took - period(l)) < 0.06, `${l} m: ${s.took}`);
    return s.took;
  });
  assert.ok(times[0] < times[1] && times[1] < times[2]);
});
test('pushing never throws anybody over the bar', () => {
  for (const { l } of ropes) {
    const s: Swing = { a: 0.05, w: 0, took: 0, since: 0 };
    let top = 0;
    for (let i = 0; i < 60 * 40; i++) {
      push(s, l);
      swing(s, l, 1 / 60, 0.035);
      top = Math.max(top, Math.abs(s.a));
    }
    assert.ok(top > 0.6 && top < 1.35, `${l}: ${top}`);
  }
});
test('every task of the playground has one answer and it is reachable', () => {
  for (let i = 0; i < 400; i++)
    for (const level of [0, 1, 2]) {
      const k = leverTask(level, r);
      const good = [1, 2, 3, 4].filter((at) => at !== k.set?.at && torque(k, at) === 0);
      assert.deepEqual(good, [k.at]);
      const p = pumpTask(level, r);
      assert.ok(p.strokes >= 1 && p.strokes <= 14);
      assert.ok(Math.abs(p.start + p.each * p.strokes - p.goal) < 1e-9);
      const a = appleTask(level, r);
      assert.equal(a.each * a.baskets + a.left, a.apples);
      assert.ok(a.left < a.baskets && a.each >= 1 && a.each <= 12 && a.apples <= 48 && a.baskets <= 6);
    }
});
test('the questions about the machines are well formed', () => {
  for (const id of toys)
    for (const bank of toyBanks[id])
      for (const make of bank)
        for (let i = 0; i < 40; i++) {
          const q = make(r);
          for (const l of ['es', 'eu', 'en'] as const) {
            const o = q.options.map((x) => x[l]);
            assert.equal(new Set(o).size, o.length, `${id}: ${o}`);
            assert.ok(o.length >= 3 && q.text[l] && q.hint[l]);
          }
          assert.ok(q.right >= 0);
        }
});
test('every machine can be reached and used', () => {
  const all = InteractionSystem.getInteractablesForScene('exterior');
  for (const id of toys) {
    const [x, z] = inPark(...spots[id].you);
    const p = CollisionSystem.resolveHorizontal(x, z, 0, 0.48, 'exterior');
    assert.ok(Math.hypot(p.x - x, p.z - z) < 0.01, id);
    assert.ok(all.some((t) => t.type === 'toy' && t.payload === id));
    assert.ok(Math.hypot(x - park3.x, z - park3.z) < park3.r);
  }
  for (const t of all.filter((q) => q.type === 'seat')) {
    const p = CollisionSystem.resolveHorizontal(t.position[0], t.position[2], 0, 0.48, 'exterior');
    assert.ok(Math.hypot(p.x - t.position[0], p.z - t.position[2]) < t.radius - 0.3, t.id);
  }
});

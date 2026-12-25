import assert from 'node:assert/strict';
import test from 'node:test';
import { skyIds } from '../src/sky/plan';
import { halls, hallRim, stands } from '../src/saber/halls';
import { decode, roman, secrets } from '../src/saber/logic/historia';
import { basqueNumber, eaten, formMeaning } from '../src/saber/logic/bira';
import { clockLine } from '../src/saber/logic/english';
import { daylight } from '../src/saber/logic/natura';
import { euclid } from '../src/saber/logic/doinu';

const text = (x: Record<string, string>, where: string) => {
  for (const l of ['es', 'eu', 'en']) assert.ok(x[l]?.trim(), `${where} has no ${l}`);
};
test('every machine can be solved, and none starts solved', () => {
  for (const id of skyIds) {
    assert.equal(halls[id].length, 4);
    assert.equal(new Set(halls[id].map((e) => e.id)).size, 4);
    for (const e of halls[id]) {
      const at = `${id}.${e.id}`,
        start = e.dials.map((d) => d.start);
      assert.match(at, /^[a-z]{2,20}\.[a-zA-Z]{2,24}$/);
      text(e.name, at);
      e.cards.forEach((c) => text(c, at));
      for (const [i, g] of e.goals.entries()) {
        text(g.ask, at);
        assert.ok(g.ok(g.key), `${at} goal ${i + 1}: its key does not solve it`);
        assert.ok(!g.ok(start), `${at} goal ${i + 1}: solved from the start`);
        g.key.forEach((v, k) => {
          const d = e.dials[k];
          assert.ok(v >= d.min && v <= d.max && Math.abs(((v - d.min) / d.step) % 1) < 1e-9, `${at} goal ${i + 1}: dial ${k} cannot reach ${v}`);
        });
      }
      for (const d of e.dials) {
        text(d.label, at);
        for (let v = d.min; v <= d.max; v += d.step) assert.ok(d.show ? d.show(v) : true, `${at} shows nothing at ${v}`);
      }
    }
  }
});
test('guessing does not pass: few settings solve each challenge', () => {
  for (const id of skyIds)
    for (const e of halls[id])
      for (const [i, g] of e.goals.entries()) {
        let hits = 0,
          all = 0;
        const walk = (v: number[]) => {
          const d = e.dials[v.length];
          if (!d) return (all++, void (hits += +g.ok(v)));
          for (let x = d.min; x <= d.max + 1e-9; x += d.step) walk([...v, x]);
        };
        if (e.dials.reduce((n, d) => n * ((d.max - d.min) / d.step + 1), 1) < 60000) {
          walk([]);
          assert.ok(hits / all < 0.52, `${id}.${e.id} goal ${i + 1} passes ${((hits / all) * 100).toFixed(0)}% of the time`);
        }
      }
});
test('machines stand apart and inside the island', () => {
  stands.forEach((a, i) => {
    assert.ok(Math.hypot(a.x, a.z) + a.r < hallRim - 2.4);
    stands.forEach((b, j) => j > i && assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > a.r + b.r + 3));
  });
});
test('the facts the machines compute are right', () => {
  assert.equal(roman(1522), 'MDXXII');
  assert.equal(roman(476), 'CDLXXVI');
  assert.equal(roman(3999), 'MMMCMXCIX');
  secrets.forEach(([w, n], i) => assert.equal(decode(i, n), w));
  assert.equal(basqueNumber(3, 10), 'hirurogeita hamar');
  assert.equal(basqueNumber(4, 19), 'laurogeita hemeretzi');
  assert.equal(basqueNumber(0, 0), 'zero');
  assert.equal(eaten(4, 1), 'Zuek sagarrak jan dituzue.');
  assert.equal(formMeaning(1, 2).es, 'al monte');
  assert.equal(formMeaning(3, 3).es, 'desde el mar');
  assert.equal(formMeaning(2, 4).es, 'del bosque');
  assert.equal(clockLine(12, 5), 'In Tokyo it is nine o’clock at night.');
  assert.ok(Math.abs(daylight(6, 45) - 15.4) < 0.3);
  assert.ok(Math.abs(daylight(12, 0) - 12) < 1e-9);
  assert.equal(euclid(3, 8).filter(Boolean).length, 3);
  assert.equal(euclid(5, 5).filter(Boolean).length, 5);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { eraIds, eras, eraOf, findIds } from '../src/denbora/plan';
import { bitsOf, evenNights, knots, newTask, relief, runEngine, trials } from '../src/denbora/trials';
import { sizeOf } from '../src/denbora/types';
import { findTexts, mine, speeches } from '../src/denbora/talk';
import { centuryOf, pastBanks } from '../src/denbora/bank';
import { answerDoubt, askMine, depart, discover, levelsDone, ready, restoreDenbora, solveTrial, takeGear } from '../src/denbora/progress';
import { pasts } from '../src/aventura/lamps';
import { restoreAventura } from '../src/aventura/progress';
import { seeded, type Text } from '../src/grand/logic/util';

const whole = (t: Text, where: string) => {
  for (const l of ['es', 'eu', 'en'] as const) assert.ok(t[l] && !/undefined|NaN/.test(t[l]), `${where}: ${t[l]}`);
};
const levels = [0, 1, 2] as const;
test('every experiment can be solved, never starts solved and always has something to say', () => {
  for (const era of eraIds)
    trials[era].forEach((trial, i) => {
      whole(trial.name, trial.id);
      whole(trial.what, trial.id);
      for (const level of levels)
        for (let s = 1; s < 120; s++) {
          const t = newTask(era, i, level, s * 7919),
            at = `${trial.id} ${level} ${s}`;
          assert.equal(t.start.length, sizeOf(t.ctrl), at);
          assert.equal(t.key.length, t.start.length, at);
          assert.ok(!t.ok(t.start), at + ' starts solved');
          assert.ok(t.ok(t.key), at + ' key fails');
          for (const x of [t.ask, t.hint, t.tell(t.start), t.tell(t.key)]) whole(x, at);
          let k = 0;
          for (const c of t.ctrl) {
            if (c.k === 'slide') {
              for (const v of [t.start[k], t.key[k]]) assert.ok(v >= c.min && v <= c.max && Math.abs((v - c.min) / c.step - Math.round((v - c.min) / c.step)) < 1e-9, `${at} ${v}`);
              k++;
            } else if (c.k === 'pick') {
              assert.equal(new Set(c.of.map((o) => o.es)).size, c.of.length, at);
              for (const v of [t.start[k], t.key[k]]) assert.ok(c.of[v], at);
              k++;
            } else k += c.k === 'grid' ? c.w * c.h : 1;
          }
        }
    });
});
test('the physics behind the experiments', () => {
  assert.equal(relief(0), 0);
  assert.ok(relief(8) > 0.9);
  assert.ok(evenNights.length >= 1);
  for (const w of [-40, 0, 20, 50]) for (let b = -50; b <= 50; b += 5) assert.ok(knots(w, b) <= knots(w, w / 2));
  assert.equal(runEngine(2, 1, 4), 31);
  assert.deepEqual(bitsOf(5, 4), [1, 0, 1, 0]);
});
test('rooms: machines, person, door and discoveries are inside and apart', () => {
  for (const id of eraIds) {
    const e = eras[id],
      [w, d] = e.room;
    const solid = [...e.stands.map((s) => ({ x: s.at[0], z: s.at[1], r: s.r })), { x: e.person.at[0], z: e.person.at[1], r: 0.45 }];
    solid.forEach((a, i) => solid.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > a.r + b.r + 0.9, id)));
    for (const s of e.stands) {
      assert.ok(Math.abs(s.you[0]) < w - 0.3 && Math.abs(s.you[1]) < d - 0.3, id);
      for (const q of solid) assert.ok(Math.hypot(s.you[0] - q.x, s.you[1] - q.z) > q.r - 0.05, `${id} ${s.you}`);
    }
    for (const f of e.finds) assert.ok(Math.abs(f.at[0]) <= w && Math.abs(f.at[2]) <= d && findTexts[f.id], f.id);
    assert.ok(Math.hypot(e.door[0], e.door[1] - 1.6) > 1);
  }
  assert.equal(new Set(findIds).size, 20);
  assert.equal(eraOf('past_curie'), 'curie');
  assert.equal(eraOf('past_x'), null);
});
test('what people say is complete in the three languages', () => {
  for (const id of eraIds) {
    const s = speeches[id];
    [s.who, s.role, ...s.hello, ...s.ask.flatMap((a) => [a.q, a.a]), s.doubt.ask, ...s.doubt.ways.flatMap((w) => [w.label, w.then]), s.question, s.bye, s.after].forEach((t) => whole(t, id));
  }
  Object.values(findTexts).forEach((f) => (whole(f.name, 'find'), whole(f.fact, 'find')));
  mine.forEach((m) => whole(m, 'mine'));
});
test('review questions of the past are well formed', () => {
  assert.deepEqual([1522, 1600, 1601, 1898, 2000].map(centuryOf), [16, 16, 17, 19, 20]);
  const r = seeded(5);
  for (const id of pasts)
    for (const bank of pastBanks[id])
      for (const make of bank)
        for (let i = 0; i < 60; i++) {
          const q = make(r);
          [q.text, q.hint, ...q.options, ...q.steps].forEach((t) => whole(t, id));
          assert.ok(q.right >= 0);
          for (const l of ['es', 'eu', 'en'] as const) assert.equal(new Set(q.options.map((o) => o[l])).size, q.options.length, `${id}: ${q.text.es} ${q.options.map((o) => o[l])}`);
        }
});
test('gears need understanding, and the last one needs a question', () => {
  type P = Parameters<typeof solveTrial>[0];
  let p = { totalPoints: 0, coins: 0, aventura: restoreAventura(), denbora: restoreDenbora() } as P;
  p = depart(p, 0, 10).next;
  assert.ok(p.aventura.lamps.mende);
  assert.equal(takeGear(p, 'curie').fresh, false);
  for (const id of eraIds) {
    for (const i of levels) p = solveTrial(p, id, i, 0, 0, 10).next;
    assert.ok(ready(p.denbora, id));
    assert.equal(levelsDone(p.denbora, id), 3);
    assert.equal(askMine(p, 2).fresh, false);
    p = takeGear(p, id).next;
    assert.equal(takeGear(p, id).fresh, false);
  }
  assert.ok(p.aventura.lamps.erradio && p.aventura.lamps.pigmentu);
  assert.equal(solveTrial(p, 'ada', 1, 0, 0, 10).fresh, false);
  p = discover(p, 'txirula').next;
  assert.equal(discover(p, 'txirula').fresh, false);
  assert.equal(discover(p, 'nada').fresh, false);
  p = answerDoubt(p, 'curie', 1).next;
  const last = askMine(p, 2);
  assert.ok(last.fresh && last.coins > 0);
  assert.equal(askMine(last.next, 3).coins, 0);
  assert.deepEqual(restoreDenbora(JSON.parse(JSON.stringify(last.next.denbora))), last.next.denbora);
  // A damaged save never gives away gears.
  assert.deepEqual(restoreDenbora({ gears: ['curie'], mine: 1, finds: ['x', 'hartz'] } as never).gears, []);
});

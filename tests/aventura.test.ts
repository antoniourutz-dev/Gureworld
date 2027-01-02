import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { steps, posts, breaks, itziarAt } from '../src/aventura/chapter1';
import { goalOf } from '../src/aventura/goal';
import { askFor, lampNames, subjectOf } from '../src/aventura/lamps';
import { millRules, millSends, millStep, reels, reelSum, shares, shareState, wireRules, wireThings, type LoadId } from '../src/aventura/machines';
import { advance, baseLevel, begin, choose, dim, finish, gather, grades, lampIds, learn, levelOf, maxLights, restoreAventura, revive, train, waits } from '../src/aventura/progress';
import { nearFountain, route } from '../src/aventura/walk';
import { seeded } from '../src/grand/logic/util';
import { barred, buy, closet, dressWith, have, novelties, purse, shelves, wearing } from '../src/systems/closet';
import { ProgressManager } from '../src/systems/ProgressManager';
import { CollisionSystem } from '../src/systems/CollisionSystem';
import { clearance, ovenAt, placeIds, places, schoolAt, trees } from '../src/world/villagePlan';

const fresh = () => ProgressManager.loadSync();
const langs = ['es', 'eu', 'en'] as const;

test('every lamp has clear questions with one right answer at each level', () => {
  for (const id of lampIds)
    for (const level of [0, 1, 2])
      for (let s = 1; s < 60; s++) {
        const q = askFor(id, level, seeded(s * 131));
        assert.equal(q.options.length, 3, id);
        assert.ok(q.steps.length > 0 && q.hint.es, id);
        for (const l of langs) {
          assert.equal(new Set(q.options.map((o) => o[l])).size, 3, `${id} ${level} ${l}: ${q.text[l]} → ${q.options.map((o) => o[l])}`);
          assert.ok(q.text[l] && lampNames[id][l]);
          assert.ok(!/undefined|NaN/.test(q.text[l] + q.options.map((o) => o[l]) + q.steps.map((x) => x[l])));
        }
      }
});
test('the machines can always be solved, and sharing always leaves a real choice', () => {
  for (const level of [0, 1, 2]) {
    for (let s = 1; s < 40; s++) {
      const list = wireThings(level, seeded(s));
      assert.equal(list.length, wireRules[level].things);
      assert.ok(list.some((x) => x.metal) && list.some((x) => !x.metal));
    }
    const reel = reels[level];
    let ways = 0;
    for (let m = 1; m < 1 << reel.pieces.length; m++) if (reelSum(reel, reel.pieces.map((_, i) => i).filter((i) => m & (1 << i))) === reel.gap) ways++;
    assert.ok(ways >= 2, `reel ${level}: ${ways}`);
    const rule = millRules[level];
    const good: string[] = [];
    for (let l = millStep[level]; l <= rule.most; l += millStep[level]) for (const high of rule.high ? [false, true] : [false]) if (Math.abs(millSends(level, l, high) - rule.goal) < 1e-9) good.push(l + String(high));
    assert.equal(good.length, 1, `mill ${level}: ${good}`);
    const loads = shares[level].loads.map((x) => x.id);
    const ends = Array.from({ length: 16 }, (_, m) => loads.filter((_, i) => m & (1 << i))).filter((on) => shareState(level, on) === 'good') as LoadId[][];
    assert.ok(ends.some((on) => on.includes('oven')) && ends.some((on) => on.includes('school')), `share ${level}`);
    assert.ok(ends.every((on) => on.includes('oven') !== on.includes('school')), `share ${level} needs a decision`);
  }
});
test('the school year sets the level and answers move it, one subject at a time', () => {
  assert.deepEqual(grades.map(baseLevel), [0, 0, 1, 1, 2]);
  let a = restoreAventura({ mode: 'story', grade: 5 });
  for (let i = 0; i < 3; i++) a = train(a, 'ku', 0);
  assert.equal(levelOf(a, 'ku'), 2);
  assert.equal(levelOf(a, 'bira'), 1);
  a = train(train(a, 'ku', 1), 'ku', 1);
  assert.equal(levelOf(a, 'ku'), 2, 'one slip is part of thinking');
  a = train(train(a, 'ku', 2), 'ku', 2);
  assert.equal(levelOf(a, 'ku'), 1);
});
test('lights come back after longer and longer waits, and nothing is lost by failing', () => {
  let p = learn(fresh().pedagogical, 'eroale', 0, 100).next;
  assert.deepEqual(dim(p.aventura, 100), []);
  let day = 101;
  for (const w of waits.slice(1)) {
    assert.deepEqual(dim(p.aventura, day), ['eroale']);
    p = revive(p, 'eroale', 0, day).next;
    assert.equal(p.aventura.lamps.eroale!.due, day + w);
    day += w;
  }
  const before = p.coins,
    out = revive(p, 'eroale', 2, day);
  assert.ok(out.next.coins > before && out.next.aventura.lamps.eroale!.due === day + 1);
  assert.equal(revive(out.next, 'eroale', 0, day).coins, 0, 'not twice the same day');
  let many = fresh().pedagogical;
  for (const id of lampIds) many = learn(many, id, 0, 5).next;
  assert.equal(dim(many.aventura, 30).length, maxLights);
});
test('playing freely lights lamps as well', () => {
  const s = fresh().pedagogical;
  assert.equal(gather(s, 9), s.aventura);
  const p = { ...s, grand: { ...s.grand, stars: { ku: [1, 0, 0] as [number, number, number] } } };
  assert.deepEqual(Object.keys(gather(p, 9).lamps), ['ku']);
});
test('the chapter moves forward one step at a time and pays once', () => {
  let p = begin(fresh().pedagogical, 'story', 4).next;
  for (let i = 0; i < steps.length; i++) {
    assert.equal(goalOf(p, 'exterior', 1)!.key, steps[i].id);
    p = advance(advance(p, i).next, i).next;
    assert.equal(p.aventura.step, i + 1);
  }
  p = choose(p, 'share', 'oven').next;
  const end = finish(p, 1);
  assert.ok(end.fresh && end.next.aventura.chapter === 1);
  assert.equal(finish(end.next, 1).coins, 0);
  // After the chapter comes the flight to Haizealde, and then the worlds.
  assert.equal(goalOf(end.next, 'exterior', 1)!.key, 'haizealde');
  assert.match(goalOf({ ...end.next, viaje: { ...end.next.viaje, step: 99 } }, 'exterior', 1)!.key, /^new-/);
  assert.equal(goalOf(begin(end.next, 'free').next, 'exterior', 1), null);
  for (const s of steps) for (const l of langs) assert.ok(s.goal[l] && s.lines.every((x) => x[l].length > 4 && x[l].length < 150), s.id + l);
  for (const s of steps) if (s.idea) assert.ok(s.learnt && subjectOf(s.idea));
});
test('a damaged save does not break the adventure', () => {
  const a = restoreAventura({ mode: 'x', grade: 12, step: -4, lamps: { ku: { box: 90, due: 4 }, nope: { box: 1, due: 1 } }, skill: { ku: { level: 8, run: 99 } }, choices: { a: 4 } } as never);
  assert.deepEqual(a, { mode: null, grade: null, chapter: 0, step: 0, choices: {}, lamps: { ku: { box: 0, due: 4 } }, skill: { ku: { level: 0, run: 3 } }, said: [] });
});
test('the guide walks along the trails without hitting anything', () => {
  const goals = [...steps.flatMap((s) => (s.at ? [s.at] : [])), ...placeIds.map((id) => [places[id].door[0], places[id].door[2]] as [number, number])];
  const starts: [number, number][] = [[0, 9.2], [0, -9], [-9, 0], ...steps.flatMap((s) => (s.at ? [s.at] : []))];
  for (const from of starts)
    for (const to of goals) {
      const path = route(from, to);
      assert.deepEqual(path.at(-1), to);
      let [x, z] = from;
      for (const [a, b] of path) {
        if (Math.hypot(x, z) > 4 && Math.hypot(a, b) > 4) assert.ok(nearFountain([x, z], [a, b]) > 3.4, `fountain ${from}→${to}`);
        const n = Math.ceil(Math.hypot(a - x, b - z) / 0.4);
        for (let i = 1; i <= n; i++) {
          const px = x + ((a - x) * i) / n,
            pz = z + ((b - z) * i) / n,
            r = CollisionSystem.resolveHorizontal(px, pz, 0.2, 0.48, 'exterior');
          assert.ok(Math.hypot(r.x - px, r.z - pz) < 0.75, `${from}→${to} at ${px.toFixed(1)},${pz.toFixed(1)}`);
        }
        [x, z] = [a, b];
      }
    }
});
test('the posts, the bakery and the school leave the trails free', () => {
  for (const x of posts) assert.ok(clearance(x, 3.7, ['arte']) > 0.3 || x > 66, 'post ' + x);
  for (const [x, z] of [ovenAt, schoolAt]) {
    assert.ok(clearance(x, z) > 1.4);
    assert.ok(trees.every((t) => Math.hypot(t[0] - x, t[1] - z) > 3));
  }
  assert.ok(breaks.every((i) => posts[i + 1]) && clearance(...itziarAt) > -0.6);
});
test('the dressing room: names, pictures, prices and one thing on the head', () => {
  assert.ok(novelties.length >= 50);
  assert.equal(new Set(closet.map((g) => g.id)).size, closet.length);
  for (const g of closet) {
    for (const l of langs) assert.ok(g.name[l], g.id);
    assert.ok(g.swatch || existsSync(`public/wear/${g.id}.webp`), 'falta la imagen de ' + g.id);
    assert.ok(g.price === undefined || (g.price >= 20 && g.price <= 260), g.id);
  }
  for (const s of shelves) assert.ok(closet.some((g) => g.shelf === s.id && have(g, purse(fresh()))) || s.id === 'extra' || s.id === 'outfit', s.id);
  let s = fresh();
  s = { ...s, pedagogical: { ...s.pedagogical, coins: 65 } };
  const after = buy(s, 'w_hat_cat')!;
  assert.equal(after.pedagogical.coins, 5);
  assert.ok(wearing(closet.find((g) => g.id === 'w_hat_cat')!, after.narrative.avatar));
  assert.equal(buy(after, 'w_hat_cat'), null);
  assert.equal(buy(after, 'w_hat_space'), null);
  const lantern = closet.find((g) => g.id === 'story_lantern')!;
  assert.ok(barred(lantern, purse(s)));
  assert.ok(have(lantern, purse({ ...s, pedagogical: finish(s.pedagogical, 1).next })));
  assert.equal(dressWith({ ...s.narrative.avatar, extra: 'nemes' }, { hat: 'pirate' }).extra, 'none');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { newMind, think, type Person } from '../src/figure/brain';
import { legCycle } from '../src/figure/rig';
import { Blocks, cols, pieces } from '../src/fun/blocks';
import { newInput } from '../src/fun/engine';
import { Jumper, reach } from '../src/fun/jumper';
import { Pilota, walls } from '../src/fun/pilota';
import { drive, grid, laps, count, half, rival, road } from '../src/fun/track';
import { artistRounds, artists } from '../src/grand/logic/artistak';
import { facts } from '../src/grand/logic/facts';
import { hops, jauziHops, jauziWorlds } from '../src/grand/logic/jauzi';
import { journeyIds, journeyOrders, journeyQuestions, journeys, type Journey } from '../src/grand/logic/journeys';
import { seeded, type Text } from '../src/grand/logic/util';
import { funIds, funOpen, funOpens, keepBest, passed, payFun, restoreGrand, scoreGrand, tokenCap, tripOpen } from '../src/grand/progress';
import { how, lens, levels } from '../src/grand/info';
import { grandIds } from '../src/grand/progress';
import { titles } from '../src/grand/titles';
import { ProgressManager } from '../src/systems/ProgressManager';
import { earned, howTo, owned, prizes } from '../src/systems/wardrobe';

const seeds = Array.from({ length: 80 }, (_, i) => i + 1);
const langs = ['es', 'eu', 'en'] as const;
const written = (t: Text, where: string) => langs.forEach((l) => assert.ok(t[l]?.trim() && !/undefined|NaN/.test(t[l]), `${where} ${l}: ${t[l]}`));

test('every big game has a name, instructions, three levels and a camera', () => {
  for (const id of grandIds) {
    written(titles[id], id);
    written(how[id], id);
    levels[id].forEach((x) => written(x, id));
    assert.equal(lens[id].length, 2);
  }
});
test('leaps: three different answers, exactly one right, no question twice', () => {
  for (const w of jauziWorlds)
    for (const level of [0, 1, 2])
      for (const s of seeds) {
        const list = jauziHops(w, level, [], seeded(s));
        assert.equal(list.length, hops);
        for (const h of list) {
          written(h.ask, h.key);
          written(h.why, h.key);
          h.pads.forEach((x) => written(x, h.key));
          for (const l of langs) assert.equal(new Set(h.pads.map((x) => x[l])).size, 3, `${w} ${level} ${h.ask.es} ${h.pads.map((x) => x[l])}`);
          assert.ok(h.right >= 0 && h.right < 3);
          // Labels have to be readable on a platform.
          for (const l of langs) assert.ok(h.pads.every((x) => x[l].length <= 26), h.pads.map((x) => x[l]).join('|'));
        }
        if (w !== 'doinu' && w !== 'ku') assert.equal(new Set(list.map((h) => h.key)).size, hops, w + level);
      }
});
test('leaps: the arithmetic is right', () => {
  const value = (s: string) => +s.replace('−', '-').replace(',', '.').replace(/[^\d.\-]/g, '');
  let checked = 0;
  for (const s of seeds)
    for (const level of [0, 1, 2])
      for (const h of jauziHops('ku', level, [], seeded(s))) {
        const said = value(h.pads[h.right].en),
          n = (h.ask.en.match(/\d+(\.\d+)?/g) ?? []).map(Number);
        const want = { times: () => n[0] * n[1], share: () => n[0] / n[1], gap: () => 100 - n[0], minus: () => n[0] - n[1], half: () => n[0] / 2, square: () => n[0] * 4, percent: () => (n[0] * n[1]) / 100, area: () => n[0] * n[1], decimal: () => n[0] + n[1], order: () => n[0] + n[1] * n[2], negative: () => n[0] - n[1], equation: () => (n[2] - n[1]) / n[0], triangle: () => 180 - n[0] - n[1], average: () => n.reduce((a, b) => a + b, 0) / n.length, series: () => n[3] + n[1] - n[0], fraction: () => (n[2] * n[0]) / n[1] }[h.key];
        if (!want) continue;
        checked++;
        assert.ok(Math.abs(want() - said) < 1e-9, `${h.ask.en} -> ${h.pads[h.right].en}`);
      }
  assert.ok(checked > 1200);
});
test('facts: nine per level, no key repeated, earlier mistakes come back', () => {
  for (const [w, bank] of Object.entries(facts))
    bank.forEach((list, level) => {
      assert.equal(list.length, 9, w + level);
      assert.equal(new Set(list.map((f) => f.key)).size, 9);
      const due = list[4].key;
      for (const s of seeds) assert.ok(jauziHops(w as 'arte', level, [due], seeded(s)).some((h) => h.key === due));
    });
});
test('trips: every place is asked about, orders are really shuffled', () => {
  for (const id of journeyIds) {
    const j: Journey = journeys[id],
      ids = j.places.map((p) => p.id);
    assert.equal(ids.length, 7);
    for (const p of j.places) [p.name, p.fact].forEach((x) => written(x, p.id));
    for (const list of [j.ask, j.deep]) {
      assert.deepEqual(new Set(list.map((q) => q.to)), new Set(ids), id);
      for (const q of list) [q.text, q.why].forEach((x) => written(x, id));
    }
    for (const s of seeds) {
      assert.equal(journeyQuestions(id, 0, [], seeded(s)).length, 5);
      assert.equal(journeyQuestions(id, 1, [], seeded(s)).length, 7);
      for (const o of journeyOrders(id, [], seeded(s))) {
        assert.equal(o.steps.length, 5);
        assert.ok(o.mixed.some((v, i) => v !== i) && new Set(o.mixed).size === 5);
      }
    }
  }
});
test('museum: the painter is always among different options', () => {
  assert.equal(new Set(artists.map((a) => a.id)).size, artists.length);
  for (const s of seeds)
    for (const level of [0, 1, 2])
      for (const q of artistRounds(level, ['klimt'], seeded(s))) {
        assert.ok(q.options.includes(q.answer));
        assert.equal(new Set(q.options).size, level === 0 ? 3 : 4);
      }
});
test('fun machines open with trainings, cost a token and never go below zero', () => {
  const p = ProgressManager.loadSync().pedagogical;
  assert.ok(funIds.every((f) => !funOpen(p.grand, f)));
  assert.equal(payFun(p.grand, 'blokeak'), null);
  let now = p;
  for (const level of [0, 1] as const) now = scoreGrand(now, { id: 'ku', level, stars: 1, missed: [], solved: [] }).next;
  assert.equal(passed(now.grand), 2);
  assert.ok(funOpen(now.grand, 'blokeak') && !funOpen(now.grand, 'rallya'));
  assert.equal(now.grand.fun.tokens, 4);
  let g = now.grand;
  for (let i = 0; i < 4; i++) g = payFun(g, 'blokeak')!;
  assert.equal(g.fun.tokens, 0);
  assert.equal(payFun(g, 'blokeak'), null);
  for (let i = 0; i < 30; i++) now = scoreGrand(now, { id: 'ku', level: 0, stars: 3, missed: [], solved: [] }).next;
  assert.equal(now.grand.fun.tokens, tokenCap);
  g = keepBest(keepBest(g, 'rallya', 900), 'rallya', 300);
  assert.equal(g.fun.best.rallya, 900);
  assert.deepEqual(restoreGrand(JSON.parse(JSON.stringify(g))).fun, g.fun);
  // A save from before the arcade gets credit for what was already passed.
  assert.ok(restoreGrand({ stars: { ku: [3, 2, 0] } } as never).fun.tokens > 0);
  assert.ok(Object.values(funOpens).every((n, i, a) => !i || n > a[i - 1]));
  assert.ok(!tripOpen(p.grand, 'egipto'));
});
test('souvenirs: each can be earned, says how, and is announced once', () => {
  const p = ProgressManager.loadSync().pedagogical;
  assert.equal(prizes.filter((x) => owned(p.grand, x)).length, 0);
  const next = scoreGrand(p, { id: 'historia', level: 0, stars: 3, missed: [], solved: [] }).next.grand;
  assert.deepEqual(earned(p.grand, next).map((x) => x.id).sort(), ['cape', 'hair_bun']);
  assert.equal(earned(next, next).length, 0);
  const all = restoreGrand({ stars: Object.fromEntries(grandIds.map((i) => [i, [3, 3, 3]])) } as never);
  for (const x of prizes) {
    assert.ok(owned(all, x), x.id);
    for (const l of langs) assert.ok(howTo(x, l).length > 5 && x.name[l]);
  }
});
test('blocks: a full row clears, pieces stay inside and a tall stack ends the game', () => {
  const g = new Blocks(seeded(3)),
    k = newInput();
  const last = g.grid.length - 1;
  g.grid[last] = Array(cols).fill(0);
  for (let i = 0; i < cols; i++) if (i >= 3 && i <= 5) g.grid[last][i] = -1;
  assert.ok(pieces.length >= 7);
  for (let i = 0; i < 60 * 240 && !g.over; i++) {
    if (i % 9 === 0) k.tap.add(['left', 'right', 'up', 'a'][Math.floor((i / 9) * 7) % 4] as 'a');
    g.update(1 / 60, k);
    k.tap.clear();
    assert.ok(g.cells().every(([x]) => x >= 0 && x < cols));
  }
  assert.ok(g.over && g.score > 0);
});
test('jumper: every cloud is within reach of the one below', () => {
  for (const s of seeds) {
    const g = new Jumper(seeded(s));
    for (g.cam = 0; g.cam < 14000; g.cam += 500) (g as unknown as { grow(): void }).grow();
    const firm = g.steps.filter((x) => x.kind !== 'leaf').map((x) => x.y).sort((a, b) => a - b);
    for (let i = 1; i < firm.length; i++) assert.ok(firm[i] - firm[i - 1] <= reach + 8, `${s}: ${firm[i] - firm[i - 1]}`);
  }
});
test('pilota: a player who follows the ball clears the first wall', () => {
  assert.ok(walls.every((w) => w.every((r) => r.length === 8)));
  const g = new Pilota(seeded(5)),
    k = newInput();
  for (let i = 0; i < 60 * 400 && g.level === 1 && !g.over; i++) {
    const b = g.balls.reduce((a, x) => (x.y > a.y ? x : a), g.balls[0]);
    if (b) k.px = (b.x + Math.sin(i / 37) * 34) / g.w;
    g.update(1 / 60, k);
  }
  assert.ok(g.level > 1, 'score ' + g.score);
});
test('rally: all five rivals finish three laps on the road', () => {
  assert.equal(road.length, count);
  for (let n = 0; n < 5; n++) {
    const c = grid(n);
    let off = 0,
      t = 0;
    for (; t < 260 && c.done < laps * count; t += 1 / 60) {
      const { k, best } = rival(c, n, 0, t);
      if (Math.abs(drive(c, k, 1 / 60, best).side) > half + 1.5) off++;
    }
    assert.ok(c.done >= laps * count, `rival ${n} got to ${c.done}`);
    assert.ok(off < 120, `rival ${n} off the road ${off}`);
    assert.ok(t > 45 && t < 200, `rival ${n} took ${t}`);
  }
});
test('rally: a car that only accelerates never stays stuck on a wall', () => {
  const c = grid(5);
  let still = 0,
    worst = 0;
  for (let t = 0; t < 60; t += 1 / 60) {
    drive(c, { gas: 1, steer: 0, brake: false }, 1 / 60);
    still = Math.hypot(c.vx, c.vz) < 3 && t > 2 ? still + 1 / 60 : 0;
    worst = Math.max(worst, still);
  }
  assert.ok(worst < 1, 'stuck for ' + worst);
  assert.ok(c.done > count * 0.5, 'covered ' + c.done);
});
test('neighbours greet once, listen, and go back to their own business', () => {
  const p: Person = { x: 0, z: 0, yaw: 0, job: 'read', seed: 0.4 },
    m = newMind(p),
    seen: string[] = [];
  const step = (px: number, talking = false, n = 60) => {
    for (let i = 0; i < n; i++) {
      think(m, p, { dt: 1 / 60, px, pz: 0, pace: 0, jumping: false, talking, party: false, friend: null });
      if (seen.at(-1) !== m.mood) seen.push(m.mood);
    }
  };
  step(20);
  step(4, false, 240);
  step(2, false, 120);
  step(2, true, 60);
  step(20, false, 900);
  assert.equal(seen.filter((x) => x === 'greet').length, 1, seen.join());
  assert.ok(seen.includes('talk'));
  assert.equal(m.mood, 'work');
});
test('legs: knees only bend backwards and the cycle has no jumps', () => {
  for (const run of [0, 0.5, 1]) {
    let last = legCycle(0, run);
    for (let i = 1; i <= 400; i++) {
      const now = legCycle((i / 400) * Math.PI * 2, run);
      assert.ok(now.knee >= 0 && now.knee < 2.6);
      for (const k of ['hip', 'knee'] as const) assert.ok(Math.abs(now[k] - last[k]) < 0.2, `${run} ${k} ${i}`);
      last = now;
    }
  }
});

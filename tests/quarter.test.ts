import assert from 'node:assert/strict';
import test from 'node:test';
import { spotAt } from '../src/french/plan';
import { phrases, restoreFrench, scoreSaid, scoreTalk, talkOpen } from '../src/french/progress';
import { enough, heard, matches, pieces, spots, talks, words } from '../src/french/talks';
import { exhibitAt, machinesOf, standName } from '../src/quarter/content';
import { compost } from '../src/quarter/logic/natura';
import { crops, emptyPlot, grow, minutesLeft, pickCrop, sow } from '../src/quarter/logic/natura';
import { readNumber, series, seriesLength, towerProblem, workshopIds } from '../src/quarter/logic/ku';
import { pieces as songs, secondsAt } from '../src/quarter/music/pieces';
import { number, sentence, time } from '../src/quarter/logic/french';
import { bridge, keepOn, quarterDoor, quarterIds, quarterHints, quarterNames, square, standsOf } from '../src/quarter/plan';
import { quarterDone, restoreQuarters } from '../src/quarter/progress';
import { restoreSky } from '../src/sky/progress';
import { InteractionSystem, localizeInteractable } from '../src/systems/InteractionSystem';
import { CollisionSystem } from '../src/systems/CollisionSystem';
import { createInitialGameState } from '../src/systems/ProgressManager';

const all = [...Object.values(machinesOf).flatMap((m) => m!.list), compost];
const full = (x: { es: string; eu: string; en: string }, where: string) => (['es', 'eu', 'en'] as const).forEach((l) => assert.ok(x[l]?.trim(), `${where} ${l}`));

test('machines: every goal can be reached with the dials and none is solved on arrival', () => {
  for (const e of all) {
    full(e.name, e.id);
    e.cards.forEach((c) => full(c, e.id));
    const start = e.dials.map((d) => d.start);
    for (const g of e.goals) {
      full(g.ask, e.id);
      assert.ok(g.ok(g.key), `${e.id}: ${g.ask.es}`);
      assert.ok(!g.ok(start), `${e.id} starts solved: ${g.ask.es}`);
      g.key.forEach((v, i) => {
        const d = e.dials[i];
        assert.ok(v >= d.min && v <= d.max, `${e.id} ${v}`);
        assert.ok(Math.abs((v - d.min) / d.step - Math.round((v - d.min) / d.step)) < 1e-6, `${e.id} step ${v}`);
      });
    }
  }
});
test('machines: progress keys are kept when the game is loaded again', () => {
  for (const m of Object.values(machinesOf)) for (const e of m!.list) assert.equal(restoreSky({ exhibits: { [`${m!.key}.${e.id}`]: 5 } } as never).exhibits[`${m!.key}.${e.id}`], 5, e.id);
});
test('quarters: walk from the first square to every stand and back', () => {
  for (const id of quarterIds) {
    full(quarterNames[id], id);
    full(quarterHints[id], id);
    let p = { x: 0, z: 0 };
    const walk = (x: number, z: number) => {
      for (let k = 0; k < 4000 && Math.hypot(p.x - x, p.z - z) > 0.3; k++) {
        const d = Math.hypot(x - p.x, z - p.z),
          s = Math.min(0.12, d);
        p = keepOn(id, p.x + ((x - p.x) / d) * s, p.z + ((z - p.z) / d) * s, 0.48);
      }
    };
    walk(0, bridge.from - 4);
    walk(quarterDoor.x, quarterDoor.z);
    assert.ok(Math.hypot(p.x - quarterDoor.x, p.z - quarterDoor.z) < 0.5, id + ' door');
    standsOf[id].forEach((s, i) => {
      full(standName(id, i), id + i);
      assert.ok(Math.hypot(s.x - square.x, s.z - square.z) + s.r < square.r, `${id} ${i} inside`);
      standsOf[id].slice(i + 1).forEach((o) => assert.ok(Math.hypot(o.x - s.x, o.z - s.z) > s.r + o.r + 1.1, `${id} ${i} has room`));
      // In front of it, the button belongs to it.
      const d = Math.hypot(s.x - square.x, s.z - square.z) || 1,
        front = d < 8 ? { x: s.x, z: s.z + s.r + 1.8 } : { x: s.x + ((square.x - s.x) / d) * (s.r + 1.8), z: s.z + ((square.z - s.z) / d) * (s.r + 1.8) };
      if (!s.r) (front.x = s.x), (front.z = s.z);
      const at = keepOn(id, front.x, front.z, 0.48);
      assert.ok(Math.hypot(at.x - front.x, at.z - front.z) < 0.7, `${id} ${i} reachable`);
      assert.equal(InteractionSystem.findNearest(id, at.x, at.z, { x: 0, y: 1, z: 0 })?.payload, `${id}:${i}`);
    });
    // Nobody falls off.
    for (let k = 0; k < 400; k++) {
      const q = keepOn(id, Math.sin(k) * 90, Math.cos(k * 1.7) * 110 - 30, 0.48);
      const inside = Math.hypot(q.x, q.z) <= 21.6 || Math.hypot(q.x - square.x, q.z - square.z) <= square.r || (Math.abs(q.x) <= bridge.half && q.z <= bridge.from + 0.1 && q.z >= bridge.to - 0.1);
      assert.ok(inside, `${id} ${q.x} ${q.z}`);
    }
  }
  assert.ok(Math.hypot(keepOn('arte', 0, -60, 0.48).z) <= 21.6, 'worlds without a second square stay round');
});
test('workshop: every problem has an answer that can be typed and is explained', () => {
  const look = (p: ReturnType<typeof towerProblem> | ReturnType<typeof series>[number], where: string) => {
    full(p.text, where);
    p.steps.forEach((x) => full(x, where));
    assert.ok(Number.isFinite(p.answer) && p.answer >= 0, `${where} ${p.answer} ${p.text.es}`);
    assert.ok(Math.abs(readNumber(String(p.answer)) - p.answer) < 1e-9, `${where} can be typed: ${p.answer}`);
    assert.ok(!/NaN|undefined|Infinity/.test(p.text.es + p.text.eu + p.text.en + p.steps.map((x) => x.es + x.eu + x.en).join()), where);
    if (p.pic.is === 'balance') assert.ok(Math.abs(p.pic.left[0] * p.pic.x + p.pic.left[1] - p.pic.right[0] * p.pic.x - p.pic.right[1]) < 1e-9, where);
  };
  for (const id of workshopIds)
    for (const l of [0, 1, 2] as const)
      for (let s = 1; s < 160; s++) {
        const list = series(id, l, s * 7919);
        assert.equal(list.length, seriesLength);
        list.forEach((p) => look(p, `${id} ${l} ${s}`));
      }
  for (let f = 0; f < 40; f++) for (let s = 1; s < 20; s++) look(towerProblem(f, s * 31), 'tower ' + f);
});
test('garden: a watered crop ripens, a forgotten one waits, and time running backwards does no harm', () => {
  const at = 1.7e12;
  for (const id of Object.keys(crops) as (keyof typeof crops)[]) {
    let p = sow(emptyPlot(), id, at);
    assert.ok(minutesLeft(p, false) > 0);
    for (let m = 1; m <= 600 && p.grown < 1; m++) p = { ...grow(p, at + m * 60000), water: 70, weeds: 0, bug: 0 };
    assert.ok(p.grown >= 1, id);
    const { got, plot } = pickCrop(p, true);
    assert.ok(got > 0 && plot.crop === null && plot.last === id);
    const dry = grow(sow(emptyPlot(), id, at), at + 9e8);
    assert.equal(dry.crop, id, 'it never dies');
    assert.ok(grow(p, at - 5000).grown >= 0);
  }
});
test('music: notes fall inside their piece', () => {
  for (const p of songs) {
    full(p.title, p.id), full(p.fact, p.id);
    assert.ok(secondsAt(p, p.beats) > 15 && secondsAt(p, p.beats) < 200, p.id);
    for (const t of p.tracks) for (const n of t.notes) assert.ok(n.t >= 0 && n.t < p.beats + 0.01 && n.d > 0 && Number.isFinite(n.n), `${p.id} ${t.by} ${n.t}`);
  }
});
test('french: conversations can be answered with their pieces', () => {
  let n = 0;
  for (const id of spots)
    for (const t of talks[id]) {
      full(t.ask, id);
      full(t.why, id);
      t.options.forEach((o) => full(o, id));
      assert.equal(new Set(t.options.map((o) => o.es)).size, 3);
      for (const l of t.lines) {
        n++;
        full(l.means, l.hear), full(l.want, l.hear), full(l.tip, l.hear);
        assert.ok(matches(l, pieces(l).join(' ')), l.reply);
        assert.ok(!matches(l, [...pieces(l)].reverse().join(' ')), l.reply);
        assert.ok(heard(l, l.reply) === 1 && heard(l, 'bonjour') < enough, l.reply);
        l.extra.forEach((x) => assert.ok(!words(l.reply).includes(x), x));
      }
    }
  assert.equal(n, 27);
});
test('french: grammar of the machines', () => {
  assert.equal(time(18, 45), 'Il est sept heures moins le quart.');
  assert.equal(time(12, 30), 'Il est midi et demi.');
  assert.equal(number(71), 'soixante et onze');
  assert.equal(number(80), 'quatre-vingts');
  assert.equal(number(91), 'quatre-vingt-onze');
  assert.equal(sentence(5, 1, 0, 1), 'Ils n’ont pas de vélo.');
  assert.equal(sentence(0, 1, 0, 0), 'J’ai un vélo.');
  assert.equal(sentence(3, 3, 1, 1), 'Nous n’allons pas manger de pomme demain.');
});
test('french: each host can be reached and progress is saved', () => {
  for (const id of spots) {
    const [x, z] = spotAt[id].you;
    assert.deepEqual(CollisionSystem.resolveHorizontal(x, z, 0, 0.48, 'french'), { x, z });
    const near = InteractionSystem.findNearest('french', x, z, { x: 16, y: 1, z: 15 });
    assert.equal(near?.payload, id);
    assert.notEqual(localizeInteractable(near, 'eu')!.sublabel, localizeInteractable(near, 'es')!.sublabel);
  }
  let p = createInitialGameState().pedagogical;
  assert.ok(!talkOpen(p.french, 'cafe', 1));
  p = scoreTalk(p, 'cafe', 0, 2).next;
  assert.ok(talkOpen(p.french, 'cafe', 1));
  assert.equal(phrases(p.french), 3);
  const coins = p.coins;
  assert.equal(scoreTalk(p, 'cafe', 0, 1).next.french.talks['cafe.0'], 2);
  p = scoreSaid(p, 'cafe.0.1').next;
  assert.ok(p.coins > coins && !scoreSaid(p, 'cafe.0.1').fresh && !scoreSaid(p, 'cafe.9.1').fresh);
  assert.deepEqual(restoreFrench(JSON.parse(JSON.stringify(p.french))), p.french);
  assert.deepEqual(restoreFrench({ talks: { 'cafe.0': 9, x: 1 }, said: ['no'] } as never), { talks: {}, said: [] });
});
test('quarters: broken saves do not break the game', () => {
  const clean = restoreQuarters();
  assert.deepEqual(restoreQuarters({ garden: { plots: 'x' }, workshop: { 'a.9': 8 }, tower: -4, music: { heard: [3] } } as never), clean);
  const p = createInitialGameState().pedagogical;
  for (const id of quarterIds) assert.equal(quarterDone(id, p)[0], 0), assert.ok(quarterDone(id, p)[1] > 0);
  assert.equal(exhibitAt('french', 4)?.key, 'mots.voyage');
});

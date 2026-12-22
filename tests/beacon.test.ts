/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import { mission, matches } from '../src/beacon/tasks';
import {
  coast,
  levels,
  entry,
  itinerary,
  fragments,
  treasures,
  signal,
  taskRound,
  lightBeacon,
  restoreBeacon,
  recordAnswer,
} from '../src/beacon/progress';
import { openCache, subjectOf } from '../src/beacon/cacheReward';
import { CollisionSystem, TREASURE_CHESTS } from '../src/systems/CollisionSystem';
import { InteractionSystem, beaconPosition } from '../src/systems/InteractionSystem';
import { createInitialGameState, ProgressManager } from '../src/systems/ProgressManager';
import { completeStudio } from '../src/play/model';
import { studyDay } from '../src/valley/learning';

const fresh = () => createInitialGameState().pedagogical;
const today = studyDay();
test('all seven campaigns have three application tasks and three playable variants in each language', () => {
  for (const id of coast)
    for (const l of levels) {
      const variants = new Set<string>();
      for (let r = 0; r < 3; r++) {
        const canonical = mission(id, l, r, 'es');
        variants.add(JSON.stringify([canonical.labels, canonical.data, canonical.answer]));
        for (const lang of ['es', 'eu', 'en'] as const) {
          const task = mission(id, l, r, lang);
          assert.deepEqual(task.answer, canonical.answer);
          assert.ok(task.prompt && task.goal && task.hint && task.why);
          assert.ok(matches(task, task.answer));
          assert.ok(!matches(task, []));
          assert.ok(!matches(task, [...task.answer, 1]));
          const wrong = [-1, ...task.answer.slice(1)];
          assert.ok(!matches(task, wrong));
          assert.doesNotMatch(task.error(wrong), /NaN|undefined/);
          if (id === 'ku') {
            assert.ok(
              matches(
                task,
                task.answer.map((i) => i + 1),
              ),
            );
            assert.equal(
              matches(
                task,
                task.answer.map(() => 1),
              ),
              false,
            );
          }
          if (id === 'zientzia') {
            const [volts, a, b] = task.data;
            const expected =
              l === 0
                ? [(a * volts) / 6]
                : l === 1
                  ? [(a * volts) / 12, (a * volts) / 12]
                  : [(a * volts) / 6, (b * volts) / 6];
            assert.deepEqual(
              task.answer.map((i) => Number.parseFloat(task.labels[i].replace(',', '.'))),
              expected,
            );
          }
          if (id === 'natura') {
            const [i, j] = task.answer;
            const fixed = r === 1 ? 3 : 4;
            assert.equal(task.data[fixed + 2 * i], task.data[fixed + 2 * j]);
            assert.notEqual(task.data[7 - fixed + 2 * i], task.data[7 - fixed + 2 * j]);
          }
          if (id === 'doinu') assert.ok(task.answer.every((n) => n < task.data[0] * 4));
          if (id === 'arte') assert.equal(new Set(task.answer).size, 3);
        }
      }
      assert.equal(variants.size, 3, id + ' ' + l);
    }
});

test('fragments require the matching game, pay once and power the lighthouse only with all seven treasures', () => {
  const original = fresh();
  let p = original;
  const code = signal.map((_, j) => signal.indexOf(j + 1));
  assert.equal(lightBeacon(p, code), p);
  for (const id of coast)
    for (const l of levels) {
      const answer = mission(id, l, 0, 'es').answer;
      assert.equal(recordAnswer(p, id, l, 0, answer), p);
      p = completeStudio(p, id, l);
      assert.equal(itinerary(p, today, id)[0].level, l);
      p = recordAnswer(p, id, l, 0, answer);
      assert.equal(fragments(p.beacon, id), l + 1);
      assert.equal(completeStudio(p, id, l), p);
      assert.equal(recordAnswer(p, id, l, 0, answer), p);
      assert.equal(recordAnswer(p, id, l, 1, mission(id, l, 1, 'es').answer), p);
    }
  assert.equal(treasures(p.beacon).length, 7);
  assert.equal(p.totalPoints - original.totalPoints, 945);
  assert.equal(p.coins - original.coins, 175);
  assert.equal(p.studyStreakDays, 1);
  assert.equal(lightBeacon(p, code.slice(1)), p);
  assert.equal(lightBeacon(p, [...code].reverse()), p);
  p = lightBeacon(p, code);
  assert.equal(p.totalPoints - original.totalPoints, 1045);
  assert.equal(p.earnedBadges.filter((x) => x === 'itsasargi').length, 1);
  assert.equal(lightBeacon(p, code), p);
  assert.deepEqual(restoreBeacon(p.beacon, p.studio), p.beacon);
  assert.deepEqual(original.beacon, restoreBeacon());
});

test('assistance survives a reload, failed reviews stay due, same-day practice never upgrades evidence', () => {
  let p = completeStudio(fresh(), 'arte', 2);
  const q = (round: number) => mission('arte', 2, round, 'es').answer;
  p = recordAnswer(p, 'arte', 2, 0, null);
  p = recordAnswer(p, 'arte', 2, 0, [4, 5, 6]);
  assert.equal(entry(p.beacon, 'arte', 2).errors, 1);
  p = { ...p, beacon: restoreBeacon(p.beacon, p.studio) };
  p = recordAnswer(p, 'arte', 2, 0, q(0));
  const first = entry(p.beacon, 'arte', 2);
  assert.equal(first.firstAlone, false);
  assert.equal(first.due, today + 1);
  const score = p.totalPoints;
  assert.equal(recordAnswer(p, 'arte', 2, 1, q(1)), p);
  assert.equal(itinerary(p, today + 1)[0].id, 'arte');
  p = recordAnswer(p, 'arte', 2, 1, q(1), today + 1);
  assert.equal(entry(p.beacon, 'arte', 2).retained, 1);
  assert.equal(entry(p.beacon, 'arte', 2).due, today + 8);
  p = recordAnswer(p, 'arte', 2, 2, null, today + 8);
  p = recordAnswer(p, 'arte', 2, 2, q(2), today + 8);
  assert.equal(entry(p.beacon, 'arte', 2).retained, 0);
  assert.equal(entry(p.beacon, 'arte', 2).due, today + 9);
  assert.equal(p.totalPoints, score);
});

test('early practice uses a different variant from the next scheduled check', () => {
  let p = completeStudio(fresh(), 'ku', 0);
  let day = today;
  for (const wait of [3, 7, 14, 14]) {
    const round = taskRound(entry(p.beacon, 'ku', 0), day);
    p = recordAnswer(p, 'ku', 0, round, mission('ku', 0, round, 'es').answer, day);
    const e = entry(p.beacon, 'ku', 0);
    assert.equal(e.due, day + wait);
    const practice = taskRound(e, day);
    const scheduled = taskRound(e, e.due);
    assert.notEqual(practice % 3, round % 3);
    assert.notEqual(practice % 3, scheduled % 3);
    assert.equal(recordAnswer(p, 'ku', 0, practice, mission('ku', 0, practice, 'es').answer, day), p);
    day = e.due;
  }
});

test('migration accepts prior game wins, discards corrupt entries and does not infer retention', () => {
  const p = completeStudio(fresh(), 'ku', 0);
  const saved = recordAnswer(p, 'ku', 0, 0, mission('ku', 0, 0, 'es').answer);
  const old = { ...p, beacon: undefined, totalPoints: 880 };
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { localStorage: { getItem: () => JSON.stringify({ version: 6, pedagogical: old }) } },
  });
  try {
    const loaded = ProgressManager.loadSync().pedagogical;
    assert.equal(loaded.totalPoints, 880);
    assert.equal(itinerary(loaded, today)[0].open, true);
    assert.deepEqual(loaded.beacon, restoreBeacon());
  } finally {
    Reflect.deleteProperty(globalThis, 'window');
  }
  const e = entry(saved.beacon, 'ku', 0);
  assert.deepEqual(
    restoreBeacon({ lit: true, log: { 'ku-0': { ...e, retained: 555 }, 'ku-1': e, fake: e } }, p.studio),
    restoreBeacon(),
  );
});

test('every world has a reachable mission chest and each town cache checks a different lesson', () => {
  for (const id of coast) {
    const [x, , z] = beaconPosition;
    assert.deepEqual(CollisionSystem.resolveHorizontal(x, z, 0, 0.48, id), { x, z });
    assert.equal(InteractionSystem.findNearest(id, x, z, { x: 10, y: 2, z: 5 })?.type, 'beacon');
  }
  assert.deepEqual(new Set(TREASURE_CHESTS.map((_, i) => subjectOf(i))), new Set(coast));
  let s = createInitialGameState();
  const xp = s.pedagogical.totalPoints;
  TREASURE_CHESTS.forEach((c, i) => {
    const a = mission(subjectOf(i), 0, 2, 'eu').answer;
    assert.equal(openCache(s, i, []), s);
    s = openCache(s, i, a);
    assert.ok(s.narrative.collectedChests.includes(c.id));
    assert.equal(openCache(s, i, a), s);
  });
  assert.equal(s.pedagogical.totalPoints - xp, 80 + TREASURE_CHESTS.reduce((n, x) => n + x.xp, 0));
  assert.equal(s.pedagogical.earnedBadges.filter((x) => x === 'treasure_finder').length, 1);
  assert.deepEqual(s.pedagogical.beacon, restoreBeacon());
});

/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialGameState, ProgressManager } from '../src/systems/ProgressManager';
import {
  attemptSong,
  checkSong,
  concert,
  landings,
  recallSong,
  recallTask,
  restoreSong,
  route,
  songTask,
} from '../src/systems/WaterSong';
import { CollisionSystem, isDeepWater } from '../src/systems/CollisionSystem';
import { pitches } from '../src/valley/puzzles';
import { studyDay } from '../src/valley/learning';

const fresh = () => createInitialGameState().pedagogical;
const day = studyDay(new Date(2026, 11, 13));
const answers = [
  [0, 2],
  [2, 3],
  [6, 4, 2],
  [10, 5, 5],
  [0, 2, 1, 0],
  [1, 3, 2, 1],
];

test('all localizations share the same route, water balance and musical response', () => {
  for (const language of ['eu', 'es', 'en'] as const) {
    answers.forEach((values, n) => {
      const task = songTask(n, language);
      assert.deepEqual(task.answer, values);
      assert.ok(checkSong(n, values));
      assert.ok(!checkSong(n, values.slice(1)));
      assert.ok(!checkSong(n, [...values, 1]));
      if (task.kind === 'flow')
        assert.equal(
          parseInt(task.clue),
          values.reduce((a, b) => a + b),
        );
      else values.forEach((i) => assert.ok(task.labels[i]));
    });
  }
  assert.deepEqual(concert.slice(0, 8), answers[4].concat(answers[5]));
  assert.ok(concert.every((k) => pitches[k] > 0));
  assert.equal(checkSong(6, []), false);
});
test('hints and mistakes survive reload, stages and rewards cannot be replayed or skipped', () => {
  let p = fresh();
  assert.equal(attemptSong(p, 1, answers[1], day), p);
  assert.equal(recallSong(p, 1, 0, [2, 3], day), p);
  for (let n = 0; n < 6; n++) {
    if (n === 0 || n === 3) p = attemptSong(p, n, n === 0 ? null : [9, 5, 6], day);
    p.waterSong = restoreSong(JSON.parse(JSON.stringify(p.waterSong)));
    p = attemptSong(p, n, answers[n], day);
    assert.equal(attemptSong(p, n, answers[n], day), p);
  }
  assert.deepEqual(p.waterSong.results, [false, true, true, false, true, true]);
  assert.equal(p.totalPoints, 205);
  assert.equal(p.coins, 135);
  assert.equal(p.studyStreakDays, 1);
  assert.equal(p.earnedBadges.filter((k) => k === 'water_song').length, 1);
  assert.equal(p.waterSong.tracking, false);
  assert.equal(p.waterSong.reviews[1].due, day + 1);
  assert.equal(p.waterSong.reviews[5].due, day + 3);
  assert.equal(attemptSong(p, 6, [], day + 1), p);
});
test('recall variants preserve meaning as options, quantities and notes change', () => {
  for (const lang of ['es', 'eu', 'en'] as const)
    for (let variant = 0; variant < 8; variant++) {
      const route = recallTask(1, lang, variant);
      const [from, to] = route.answer.map((i) => route.labels[i]);
      assert.match(from, /tik$/);
      assert.match(to, /ra$/);
      assert.ok(route.end.startsWith(from + ' ' + to.toLowerCase()));
      const flow = recallTask(3, lang, variant),
        total = parseInt(flow.clue);
      assert.deepEqual(flow.answer, [total / 4, total / 2, total / 4]);
      const echo = recallTask(5, lang, variant);
      assert.deepEqual(
        echo.answer,
        echo.sample!.map((k) => k - 1),
      );
      assert.ok(echo.answer.every((k) => pitches[k] > 0));
    }
});
test('recall reschedules assisted work and only extends the interval when due', () => {
  let p = answers.reduce((p, a, i) => attemptSong(p, i, a, day), fresh());
  p = recallSong(p, 1, 0, null, day + 1);
  p.waterSong = restoreSong(JSON.parse(JSON.stringify(p.waterSong)));
  p = recallSong(p, 1, 0, [2, 3], day + 1);
  assert.equal(p.waterSong.reviews[1].independent, false);
  assert.equal(p.waterSong.reviews[1].due, day + 2);
  assert.equal(recallSong(p, 1, 0, [2, 3], day + 2), p);
  p = recallSong(p, 1, 1, recallTask(1, 'en', 1).answer, day + 1);
  assert.equal(p.waterSong.reviews[1].due, day + 2);
  p = recallSong(p, 1, 2, recallTask(1, 'eu', 2).answer, day + 2);
  assert.equal(p.waterSong.reviews[1].independent, true);
  assert.equal(p.waterSong.reviews[1].due, day + 5);
  assert.equal(p.studyStreakDays, 3);
  assert.equal(p.totalPoints, 205);
});
test('all travel shortcuts are dry, passable and within talking distance', () => {
  landings.forEach(([x, z], i) => {
    assert.equal(isDeepWater(x, z), false, route[i].name);
    assert.deepEqual(CollisionSystem.resolveHorizontal(x, z, 0, 0.4, 'exterior'), { x, z }, route[i].name);
    assert.ok(Math.hypot(x - route[i].x, z - route[i].z) < 3.9);
  });
  for (let x = 30; x < 50; x += 0.5) {
    assert.deepEqual(CollisionSystem.resolveHorizontal(x, 0, 0, 0.4, 'exterior'), { x, z: 0 });
    assert.equal(isDeepWater(x, 0), false);
  }
});
test('load version 4 without losing prior stars, validate corrupt song data', () => {
  const raw = { version: 4, pedagogical: { totalPoints: 175, journey: { cleared: ['ku-0'] } } };
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { localStorage: { getItem: () => JSON.stringify(raw) } },
  });
  try {
    const saved = ProgressManager.loadSync();
    assert.equal(saved.version, 7);
    assert.equal(saved.pedagogical.totalPoints, 175);
    assert.deepEqual(saved.pedagogical.journey.cleared, ['ku-0']);
    assert.deepEqual(saved.pedagogical.waterSong, restoreSong());
    assert.deepEqual(restoreSong({ ...restoreSong(), results: Array(7).fill(true) }).results, []);
  } finally {
    Reflect.deleteProperty(globalThis, 'window');
  }
});
test('WaterSong musician Oier does not collide with Lur from the lighthouse campaign', () => {
  assert.equal(route[4].name, 'Oier');
  for (const lang of ['es', 'eu', 'en'] as const) {
    for (let i = 0; i < route.length; i++) {
      const task = songTask(i, lang);
      assert.ok(!/\bLur\b/.test(task.line + task.hint + task.end), `${lang} step ${i}`);
    }
    const recall = recallTask(5, lang, 0);
    assert.ok(!/\bLur\b/.test(recall.line + recall.hint + recall.end), `${lang} recall`);
    assert.ok(recall.line.includes('Oier'), `${lang} recall mentions Oier`);
  }
});

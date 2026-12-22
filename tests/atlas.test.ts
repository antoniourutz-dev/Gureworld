/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialGameState, ProgressManager } from '../src/systems/ProgressManager';
import { CollisionSystem } from '../src/systems/CollisionSystem';
import { studyDay } from '../src/valley/learning';
import {
  alphabet,
  answerAtlas,
  dailyRun,
  friends,
  indexOfRun,
  matchesRiddle,
  nests,
  pads,
  restoreAtlas,
  riddle,
  worlds,
} from '../src/systems/Atlas';

const fresh = () => createInitialGameState().pedagogical;
const day = studyDay(new Date(2026, 11, 13));
const answers = [
  [1],
  [2, 1, 3, 0],
  [2],
  [1, 2, 0],
  [0],
  [3, 1, 0],
  [2],
  [1, 3, 2, 0],
  [1],
  [1, 3, 2, 0],
  [0],
  [1, 3, 0, 2],
];
const languages = ['es', 'eu', 'en'] as const;
const story = (n: number) => ({ n, day: null });

test('each clue has one playable solution in all languages and every guardian yields a distinct letter', () => {
  assert.equal(new Set(friends.map((f) => f.name)).size, 6);
  assert.equal(new Set(worlds).size, 6);
  assert.equal(alphabet, 'EGUZKI');
  answers.forEach((picks, n) => {
    const run = story(n);
    assert.ok(matchesRiddle(run, picks));
    assert.ok(!matchesRiddle(run, picks.slice(1)));
    assert.ok(!matchesRiddle(run, [...picks, picks[0]]));
    for (const lang of languages) {
      const q = riddle(run, lang);
      assert.deepEqual(q.answer, picks);
      assert.equal(new Set(q.tiles).size, q.tiles.length);
      assert.ok(q.prompt && q.line && q.hint && q.why);
      assert.ok(picks.every((k) => q.tiles[k]));
      if (n % 2 === 0) assert.equal(q.tiles.length, pads.length);
      else assert.equal(new Set(picks).size, picks.length);
    }
  });
});

test('hints and mistakes persist, rewards cannot be skipped, farmed or duplicated by replaying dawn', () => {
  const initial = fresh();
  let p = initial;
  assert.equal(answerAtlas(p, story(1), answers[1], day), p);
  assert.equal(answerAtlas(p, story(-1), [], day), p);
  answers.forEach((picks, n) => {
    const run = story(n);
    if (n < 2) p = answerAtlas(p, run, n === 0 ? null : [0], day);
    p = answerAtlas({ ...p, atlas: restoreAtlas(p.atlas) }, run, picks, day);
    assert.equal(p.atlas.results.length, n + 1);
    assert.equal(p.atlas.results[n], n >= 2);
    assert.equal(p.atlas.assisted, false);
    assert.equal(p.atlas.equipped, n === 0 ? null : Math.floor((n - 1) / 2));
    assert.equal(answerAtlas(p, run, picks, day), p);
    assert.equal(p.earnedBadges.includes('eguzki'), n === 11);
  });
  assert.equal(initial.atlas.results.length, 0);
  assert.equal(p.totalPoints - initial.totalPoints, 330);
  assert.equal(p.coins - initial.coins, 72);
  assert.equal(p.earnedBadges.filter((id) => id === 'eguzki').length, 1);
  assert.equal(p.studyStreakDays, 1);
});

test('daily clues rotate between worlds, have unique choices and expire at local midnight', () => {
  const initial = answerAtlas(fresh(), story(0), null, day);
  let p = initial;
  for (let d = day; d < day + 720; d++) {
    const run = dailyRun(d),
      q = riddle(run, 'es');
    assert.equal(indexOfRun(run), d % 6);
    assert.notEqual(indexOfRun(run), indexOfRun(dailyRun(d + 1)));
    for (const lang of languages) {
      const translated = riddle(run, lang);
      assert.deepEqual(q.answer, translated.answer);
      assert.equal(new Set(translated.tiles).size, 3);
      assert.ok(translated.tiles[q.answer[0]]);
    }
    assert.equal(answerAtlas(p, run, q.answer, d + 1), p);
    const assisted = answerAtlas(p, run, null, d);
    assert.equal(assisted.atlas.hintDay, d);
    p = answerAtlas(assisted, run, q.answer, d);
    assert.equal(p.atlas.lastDay, d);
    assert.equal(answerAtlas(p, run, q.answer, d), p);
    assert.equal(p.atlas.assisted, true);
    assert.deepEqual(p.atlas.results, []);
  }
  assert.equal(p.totalPoints - initial.totalPoints, 720 * 20);
  assert.equal(p.coins - initial.coins, 720 * 4);
  assert.equal(p.atlas.discoveries, 720);
});

test('all pads, treasures, assisted approaches and celebration positions are walkable', () => {
  worlds.forEach((scene, i) => {
    const [nx, nz] = nests[i];
    for (const [x, z] of [...pads, nests[i], [nx, nz + 1], [0, 11.2], [0, 8]]) {
      assert.deepEqual(CollisionSystem.resolveHorizontal(x, z, 0, 0.48, scene), { x, z }, scene);
    }
  });
  assert.deepEqual(CollisionSystem.resolveHorizontal(0, 8, 0, 0.48, 'exterior'), { x: 0, z: 8 });
});

test('prior saves preserve rewards and cannot equip a locked companion or revive invalid results', () => {
  const raw = { version: 5, pedagogical: { totalPoints: 821, earnedBadges: ['portal_voyager'] } };
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { localStorage: { getItem: () => JSON.stringify(raw) } },
  });
  try {
    const saved = ProgressManager.loadSync().pedagogical;
    assert.equal(saved.totalPoints, 821);
    assert.deepEqual(saved.atlas, restoreAtlas());
    assert.ok(saved.earnedBadges.includes('portal_voyager'));
    assert.equal(restoreAtlas({ ...saved.atlas, equipped: 2, results: [true, true] }).equipped, null);
    assert.deepEqual(
      restoreAtlas({ ...saved.atlas, results: Array(13).fill(true), discoveries: -12, lastDay: NaN }),
      saved.atlas,
    );
  } finally {
    Reflect.deleteProperty(globalThis, 'window');
  }
});

import { letterCount, pagesPerTale, starLetter } from '../src/systems/StarLetters';
test('star letters advance on discoveries, including after a long break, and all three tales can be reread', () => {
  let p = fresh();
  for (let page = 0; page < letterCount; page++) {
    const d = day + page * 17,
      run = dailyRun(d),
      q = riddle(run, 'es');
    if (q.tones) assert.equal(q.tones[q.answer[0]], Math.max(...q.tones));
    p = answerAtlas(p, run, q.answer, d);
    assert.equal(p.atlas.discoveries, page + 1);
    for (const lang of languages) {
      const l = starLetter(p.atlas.discoveries - 1, lang);
      assert.ok(l.text && l.title);
      assert.equal(l.step, page % pagesPerTale);
      assert.equal(l.points.length, pagesPerTale);
      assert.ok(l.edges.flat().every((i) => l.points[i]));
    }
  }
  assert.equal(
    new Set(Array.from({ length: letterCount }, (_, i) => starLetter(i, 'es').text)).size,
    letterCount,
  );
});

/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialGameState, ProgressManager } from '../src/systems/ProgressManager';
import {
  currentStreak,
  dailyPlan,
  dateKey,
  lights,
  restoreJourney,
  solve,
  stopId,
  studyDay,
  subjects,
  trail,
} from '../src/valley/learning';
import { matches, puzzleFor, tileOrder } from '../src/valley/puzzles';

const fresh = () => createInitialGameState().pedagogical;
const day = studyDay(new Date(2026, 11, 13, 0, 1));

test('every activity and variant is solvable in all three languages', () => {
  for (const language of ['eu', 'es', 'en'] as const) {
    for (let seed = 0; seed < 60; seed++) {
      for (const s of subjects.flatMap((id) => trail(id, seed))) {
        const puzzle = puzzleFor(s, language);
        const order = tileOrder(puzzle, seed);
        assert.equal(new Set(order).size, puzzle.tiles.length);
        assert.equal(new Set(puzzle.tiles).size, puzzle.tiles.length);
        assert.ok(matches(puzzle, puzzle.answer));
        assert.ok(!matches(puzzle, []));
        assert.ok(!matches(puzzle, [-1]));
        if (puzzle.kind === 'order') assert.ok(!matches(puzzle, order));
      }
    }
  }
});

test('accept valid alternative sums, disallow reusing a sack', () => {
  const q = puzzleFor(trail('ku')[0], 'es');
  assert.ok(matches(q, [1, 0]));
  assert.equal(matches({ ...q, target: 6 }, [0, 0]), false);
});
test('all 21 stars and one completion bonus, no repeat award', () => {
  let p = fresh();
  for (const s of subjects.flatMap((id) => trail(id))) {
    p = solve(p, { day, stop: s, independent: true });
    p = solve(p, { day, stop: s, independent: true });
  }
  assert.equal(p.totalPoints, 415);
  assert.equal(p.coins, 185);
  assert.equal(p.studyStreakDays, 1);
  assert.deepEqual(p.earnedBadges, ['valley_keeper']);
  for (const id of subjects) assert.equal(lights(p.journey, id), 3);
  assert.equal(p.activities.ku.completed, false);
});
test('date boundaries are local and streaks reset on a missed day', () => {
  const stop = trail('bira')[0];
  const p = solve(fresh(), { day, stop, independent: true });
  assert.equal(p.lastStudyDate, '2026-12-13');
  assert.equal(dateKey(day + 1), '2026-12-14');
  assert.equal(currentStreak(p, day + 2), 0);
  assert.equal(solve(p, { day: day + 1, stop, independent: true }).studyStreakDays, 2);
  assert.equal(solve(p, { day: day + 2, stop, independent: true }).studyStreakDays, 1);
});
test('help is remembered on reload and the next day prioritises the skill', () => {
  const p = fresh();
  const stop = trail('ku')[2];
  p.journey.assisted.push(stopId(stop));
  const result = solve({ ...p, journey: restoreJourney(p.journey) }, { day, stop, independent: true });
  assert.equal(result.journey.review['ku-2'].independent, false);
  const next = dailyPlan(result.journey, day + 1).route[0];
  assert.equal(stopId(next), 'ku-2');
  const review = solve(result, { day: day + 1, stop: next, dailyIndex: 0, independent: true });
  assert.equal(review.journey.review['ku-2'].due, day + 4);
});
test('daily challenge persists route, first attempts and awards exactly once', () => {
  let p = fresh();
  const plan = dailyPlan(p.journey, day);
  assert.equal(new Set(plan.route.map((s) => s.subject)).size, 5);
  for (const [i, stop] of plan.route.entries()) {
    const action = { day, stop, independent: i < 3, dailyIndex: i };
    p = solve(p, action);
    assert.equal(solve(p, action), p);
    p.journey = restoreJourney(JSON.parse(JSON.stringify(p.journey)));
    assert.deepEqual(dailyPlan(p.journey, day).route, plan.route);
  }
  assert.equal(p.dailyBlitzCompletedCount, 1);
  assert.equal(p.totalPoints, 160);
  assert.equal(p.coins, 115);
  assert.equal(p.bestBlitzScore, 60);
  assert.deepEqual(p.earnedBadges, ['blitz_champion']);
  assert.deepEqual(p.journey.cleared, []);
  assert.equal(dailyPlan(p.journey, day + 1).results.length, 0);
});
test('malformed saves discard bad journey values, preserve previous game data', () => {
  const raw = {
    version: 3,
    narrative: { scene: 'ku' },
    pedagogical: {
      totalPoints: 300,
      coins: 7,
      journey: { cleared: ['ku-0', 'ku-0', 'unknown'], daily: { results: [] } },
    },
  };
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      localStorage: {
        getItem: () => JSON.stringify(raw),
        setItem: () => {
          throw Error('quota');
        },
      },
    },
  });
  try {
    const saved = ProgressManager.loadSync();
    assert.equal(saved.narrative.scene, 'ku');
    assert.equal(saved.pedagogical.totalPoints, 300);
    assert.equal(saved.pedagogical.coins, 7);
    assert.deepEqual(saved.pedagogical.journey.cleared, ['ku-0']);
    assert.equal(saved.pedagogical.journey.daily, undefined);
    assert.equal(ProgressManager.saveSync(saved), false);
  } finally {
    Reflect.deleteProperty(globalThis, 'window');
  }
});

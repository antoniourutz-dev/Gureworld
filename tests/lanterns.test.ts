/// <reference types="node" />
import { exampleWindow } from '../src/valley/mosaic';
import test from 'node:test';
import assert from 'node:assert/strict';
import type { WorldId } from '../src/types/world';
import { createInitialGameState, ProgressManager } from '../src/systems/ProgressManager';
import { InteractionSystem, localizeInteractable } from '../src/systems/InteractionSystem';
import { solve, subjects, trail } from '../src/valley/learning';
import {
  beam,
  initialBoard,
  lightLantern,
  neighbour,
  restoreLanterns,
  solvedFinale,
  weight,
} from '../src/valley/finales';
import { festivalName, storyFor } from '../src/valley/stories';

const answers: Record<WorldId, [number[], number[]]> = {
  arte: [exampleWindow(0), exampleWindow(1)],
  historia: [
    [1, 5, 2, 2],
    [1, 9, 0, 3],
  ],
  zientzia: [
    [0, 0],
    [1, 1],
  ],
  natura: [
    [8, 9, 5, 4, 0, 1, 2, 3],
    [8, 9, 5, 6, 10, 11, 7, 3],
  ],
  ku: [
    [1, 4],
    [4, 2],
  ],
  bira: [
    [6, 3, 4, 5, 2],
    [6, 7, 4, 1, 0],
  ],
  doinu: [
    [0, 2, 3, 6],
    [0, 1, 4, 6, 7],
  ],
};
const day = 20800;
const fresh = () => createInitialGameState().pedagogical;
const threeStars = (id: WorldId) =>
  trail(id).reduce((p, stop) => solve(p, { stop, day, independent: true }), fresh());

test('each of the fourteen paths starts unsolved and has a distinct, reachable solution', () => {
  for (const id of subjects) {
    for (const path of [0, 1] as const) {
      const board = answers[id][path];
      assert(!solvedFinale(id, path, initialBoard(id)));
      assert(!solvedFinale(id, path, answers[id][1 - path]));
      assert(!solvedFinale(id, path, [...board, NaN]));
      assert(!solvedFinale(id, path, []));
      assert(solvedFinale(id, path, board), id);
      if (id === 'bira' || id === 'natura') {
        for (let i = 1; i < board.length; i++)
          assert(neighbour(board[i - 1], board[i], id === 'bira' ? 3 : 4));
      }
    }
  }
});

test('accept balanced alternatives, reject duplicate parcels and beats, shortcuts and wrapping rows', () => {
  assert.deepEqual(weight(0, [0, 2, 3]), { left: 10, right: 10 });
  assert(solvedFinale('ku', 0, [0, 2, 3]));
  assert(!solvedFinale('ku', 0, [1, 4, 4]));
  assert(!solvedFinale('doinu', 0, [0, 0, 2, 3, 6]));
  assert(solvedFinale('doinu', 0, [6, 3, 2, 0]));
  assert(!neighbour(7, 8, 4));
  assert(!solvedFinale('natura', 0, [8, 9, 4, 2, 3]));
  assert(!solvedFinale('natura', 0, [8, 9, 5, 4, 5, 1, 2, 3]));
  assert(!solvedFinale('natura', 0, [8, 4, 5, 9, 10, 6, 2, 3]));
  assert(!solvedFinale('bira', 0, [6, 7, 8, 5, 2]));
  assert(!solvedFinale('historia', 0, [15, 2, 2]));
});

test('the ray actually ends on the selected lantern for both solutions', () => {
  for (const path of [0, 1] as const)
    for (const first of [0, 1])
      for (const second of [0, 1]) {
        const { points, hit } = beam(path, [first, second]);
        assert.equal(hit, first === second && first === path);
        if (hit) assert.deepEqual(points.at(-1), [160, path ? 100 : 20]);
      }
});

test('no skipping or farming rewards when switching paths, reloading or practising', () => {
  for (const id of subjects) {
    const empty = fresh();
    assert.equal(lightLantern(empty, id, 0, answers[id][0], day), empty);
    const start = threeStars(id);
    assert.equal(lightLantern(start, id, 0, [], day), start);
    const won = lightLantern(start, id, 0, answers[id][0], day);
    assert.equal(won.totalPoints, 75);
    assert.equal(won.coins, 105);
    assert.equal(won.studyStreakDays, 1);
    assert.deepEqual(start.lanterns, {});
    const restored = restoreLanterns(JSON.parse(JSON.stringify(won.lanterns)), won.journey.cleared);
    assert.equal(restored[id], 0);
    const replay = lightLantern({ ...won, lanterns: restored }, id, 1, answers[id][1], day + 1);
    assert.equal(replay.totalPoints, won.totalPoints);
    assert.equal(replay.coins, won.coins);
    assert.equal(replay.lanterns[id], 1);
    assert.equal(replay.studyStreakDays, 2);
    assert.equal(replay.journey, won.journey);
  }
});

test('old saves keep stars, invalid paths and missing prerequisites are discarded', () => {
  const start = threeStars('bira');
  const raw = { version: 5, pedagogical: { ...start, lanterns: undefined } };
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { localStorage: { getItem: () => JSON.stringify(raw) } },
  });
  try {
    assert.deepEqual(ProgressManager.loadSync().pedagogical, start);
    assert.deepEqual(restoreLanterns({ bira: 1, ku: 0 }, start.journey.cleared), { bira: 1 });
    assert.deepEqual(restoreLanterns(JSON.parse('{"bira":true}'), start.journey.cleared), {});
  } finally {
    Reflect.deleteProperty(globalThis, 'window');
  }
});

test('all academies have localised stories, separate endings and a usable entrance marker', () => {
  for (const id of subjects) {
    const marker = InteractionSystem.findNearest(id, 0, 11.2, { x: 1, y: 0, z: 10 });
    assert.equal(marker?.type, 'lantern');
    assert.equal(marker?.payload, id);
    for (const lang of ['es', 'eu', 'en'] as const) {
      const story = storyFor(id, lang);
      const target = localizeInteractable(marker, lang);
      assert.equal(target?.label, story.title);
      assert.equal(target?.sublabel, festivalName(lang));
      assert.equal(story.scenes.length, 3);
      assert.equal(new Set(story.choices).size, 2);
      assert.equal(new Set(story.endings).size, 2);
      assert([story.title, ...story.scenes, ...story.choices, story.fork, ...story.endings].every(Boolean));
    }
  }
  for (const id of ['arcade', 'etxea', 'exterior'] as const) {
    assert(!InteractionSystem.getInteractablesForScene(id).some((x) => x.type === 'lantern'));
  }
});

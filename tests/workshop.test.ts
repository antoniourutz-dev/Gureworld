/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialGameState, ProgressManager } from '../src/systems/ProgressManager';
import { subjects, trail, solve } from '../src/valley/learning';
import { lightLantern } from '../src/valley/finales';
import { exampleWindow, mirror, restoreGallery, exhibition, blank } from '../src/valley/mosaic';
import { lesson } from '../src/workshop/lessons';
import { artwork, plot, projection, habitat, phrase, keys, distances } from '../src/workshop/models';
import { letter, archive } from '../src/workshop/language';
import { EducationEngine, KU_BRIDGE_STAGES, ZIENTZIA_ENERGY_STAGES } from '../src/systems/EducationEngine';
import { InteractionSystem, localizeInteractable } from '../src/systems/InteractionSystem';
import { SCHOOL_REGISTRY } from '../src/systems/SchoolRegistry';
import { CollisionSystem } from '../src/systems/CollisionSystem';

test('21 scenes across three languages have solvable variants, feedback and attainable control values', () => {
  for (const lang of ['es', 'eu', 'en'] as const)
    for (let seed = 0; seed < 60; seed++) {
      for (const stop of subjects.flatMap((id) => trail(id, seed))) {
        const { title, why, task, hint, answer, initial, diagnose } = lesson(stop, lang);
        assert.ok([title, why, task, hint].every(Boolean));
        assert.ok(diagnose(initial), title);
        assert.ok(diagnose([]), title);
        assert.ok(diagnose([...answer, NaN]), title);
        assert.equal(diagnose(answer), '', title);
        switch (stop.subject) {
          case 'bira':
            assert.ok(answer.every((n, i) => letter(stop, lang).rows[i].options[n]));
            break;
          case 'doinu':
            assert.ok([...answer, ...phrase(stop).motif].every((n) => keys[n]));
            break;
          case 'historia':
            assert.ok(answer.every((n) => archive(stop, lang).docs[n]));
            break;
          case 'natura':
            assert.ok(answer.every((n) => habitat[n]));
            break;
          case 'zientzia':
            assert.ok(distances.includes(answer[1]));
            break;
        }
      }
    }
});
test('equivalent plots, shared boundaries and separated corners', () => {
  const task = lesson(trail('ku')[0], 'es');
  assert.equal(task.diagnose([0, 1, 2, 3, 4, 5]), '');
  assert.equal(task.diagnose([0, 1, 2, 6, 7, 8]), '');
  assert.ok(task.diagnose([0, 1, 2, 3, 4, 4]));
  assert.ok(task.diagnose([0, 1, 2, 9, 10, 11]));
  assert.deepEqual(plot([5, 6]), { area: 2, border: 8, joined: false });
  assert.equal(plot([0, 1, 2, 3, 4, 5]).border, 14);
  assert.equal(plot([0, 1, 2, 6, 7, 8]).border, 10);
});
test('a shadow with the right length but two changed variables fails the controlled trial', () => {
  assert.equal(projection([2, 2]), projection([4, 4]));
  assert.ok(lesson(trail('zientzia')[2], 'es').diagnose([4, 4]));
  assert.ok(lesson(trail('zientzia')[2], 'es').diagnose([2, 0]));
});
test('unmet prerequisites, duplicates and over-budget ecosystems cannot pass', () => {
  const l = lesson(trail('natura')[1], 'es');
  for (const b of [
    [1, 4],
    [1, 4, 0, 2],
    [...l.answer, 6],
    [...l.answer, 1],
  ])
    assert.ok(l.diagnose(b));
  assert.equal(l.diagnose([...l.answer].reverse()), '');
});
test('reflection, several valid depths and no blank or corrupt exhibitions', () => {
  for (const path of [0, 1] as const) {
    for (let i = 0; i < 36; i++) assert.equal(mirror(mirror(i, path), path), i);
    assert.ok(!exhibition(blank(), path));
    assert.ok(!exhibition(Array(36).fill(1), path));
    const b = exampleWindow(path);
    b[0] = 6;
    assert.ok(!exhibition(b, path));
  }
  const depth = lesson(trail('arte')[1], 'eu');
  assert.equal(depth.diagnose([1, 3, 4]), '');
  assert.ok(depth.diagnose([1, 3, 3]));
  const stop = trail('arte')[2];
  const b = artwork(stop).answer;
  b[0] = b[5] = 2;
  assert.ok(lesson(stop, 'en').diagnose(b));
  assert.deepEqual(restoreGallery({ 0: [1, 2], 1: exampleWindow(1) }), { 1: exampleWindow(1) });
});
test('both commissions persist, replace independently, reward once and load from storage', () => {
  const game = createInitialGameState();
  const p = trail('arte').reduce(
    (prev, stop) => solve(prev, { stop, day: 100, independent: true }),
    game.pedagogical,
  );
  const b = exampleWindow(0);
  const one = lightLantern(p, 'arte', 0, b, 100);
  b.fill(0);
  const both = lightLantern(one, 'arte', 1, exampleWindow(1), 100);
  assert.equal(both.totalPoints, 75);
  assert.deepEqual(both.gallery, { 0: exampleWindow(0), 1: exampleWindow(1) });
  let serialized = '';
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      localStorage: {
        getItem: () => serialized,
        setItem: (_: string, s: string) => {
          serialized = s;
        },
      },
    },
  });
  try {
    assert.ok(ProgressManager.saveSync({ ...game, pedagogical: both }));
    assert.deepEqual(ProgressManager.loadSync().pedagogical, both);
    serialized = JSON.stringify({ ...game, version: 5, pedagogical: { ...p, gallery: undefined } });
    assert.deepEqual(ProgressManager.loadSync().pedagogical.gallery, {});
  } finally {
    Reflect.deleteProperty(globalThis, 'window');
  }
});
test('art portal, entrance and return are reachable in every language', () => {
  const district = SCHOOL_REGISTRY.arte;
  assert.equal(district.interiorSceneId, 'arte');
  assert.ok(CollisionSystem.getBoxes('arte').length);
  for (const [scene, x, z, type] of [
    ['exterior', district.doorPosition![0], district.doorPosition![2], 'door_enter'],
    ['arte', 0, 15.8, 'door_exit'],
  ] as const) {
    const item = InteractionSystem.findNearest(scene, x, z, { x: 1, y: 0, z: 10 });
    assert.equal(item?.type, type);
    assert.equal(item?.payload, 'arte');
    assert.equal(
      new Set((['es', 'eu', 'en'] as const).map((lang) => localizeInteractable(item, lang)?.label)).size,
      3,
    );
  }
});
test('all bridge and renewable generation stages have legal solutions', () => {
  for (const stage of KU_BRIDGE_STAGES) {
    const pieces = stage.availablePieces;
    const subsets = Array.from({ length: 2 ** pieces.length }, (_, mask) =>
      pieces.filter((_, i) => mask & (1 << i)).map((p) => p.id),
    );
    assert.ok(
      subsets.some((ids) => EducationEngine.validateKuStage(stage, ids).valid),
      stage.title,
    );
    assert.ok(!EducationEngine.validateKuStage(stage, Array(stage.requiredPieces).fill(pieces[0].id)).valid);
  }
  for (const stage of ZIENTZIA_ENERGY_STAGES) {
    let found = false;
    for (let i = 0; i <= stage.maxBudgetUnits; i++)
      for (let j = 0; j <= stage.maxBudgetUnits - i; j++)
        for (let k = 0; k <= stage.maxBudgetUnits - i - j; k++)
          found ||= EducationEngine.validateZientziaStage(stage, i, j, k).valid;
    assert.ok(found, stage.title);
    assert.ok(!EducationEngine.validateZientziaStage(stage, -1, 0, 0).valid);
  }
});

test('legacy keeper retains the badge when opening art and completing the seventh world', () => {
  const old = createInitialGameState().pedagogical;
  old.journey.cleared = subjects
    .filter((id) => id !== 'arte')
    .flatMap((id) => trail(id).map((stop) => id + '-' + stop.level));
  old.earnedBadges = ['valley_keeper'];
  old.totalPoints = 370;
  const next = trail('arte').reduce((p, stop) => solve(p, { stop, day: 100, independent: true }), old);
  assert.equal(next.totalPoints, 415);
  assert.deepEqual(next.earnedBadges, ['valley_keeper']);
});

test('same-day replay does not erase help or pay twice, independent recall advances the schedule', () => {
  const stop = trail('arte')[0];
  const p = solve(createInitialGameState().pedagogical, { stop, day: 100, independent: false });
  const practice = solve(p, { stop, day: 100, independent: true });
  assert.deepEqual(practice.journey.review['arte-0'], { independent: false, interval: 1, due: 101 });
  const review = solve(practice, { stop, day: 101, independent: true });
  assert.deepEqual(review.journey.review['arte-0'], { independent: true, interval: 3, due: 104 });
  assert.equal(review.totalPoints, p.totalPoints);
  assert.equal(review.coins, p.coins);
});

test('transfer tasks use an answerable prompt in each language, including century boundaries', async () => {
  const { situation } = await import('../src/workshop/Apply');
  for (const id of ['bira', 'ku', 'doinu', 'zientzia', 'historia', 'natura'] as const) {
    for (let n = 0; n < 18; n++) {
      const es = situation(id, 'es', n);
      for (const lang of ['en', 'eu'] as const) {
        const sample = situation(id, lang, n);
        assert.equal(sample.answer, es.answer);
        assert.ok(sample.hint && sample.prompt && sample.why);
        assert.ok(sample.why.includes(sample.answer));
      }
    }
  }
  assert.equal(situation('historia', 'es', 0).answer, '15');
  assert.equal(situation('historia', 'es', 1).answer, '16');
});

test('energy feedback uses the actual mix chosen even when several solutions exist', () => {
  const sunny = ZIENTZIA_ENERGY_STAGES[0];
  const solar = EducationEngine.validateZientziaStage(sunny, 0, 5, 0);
  const mixed = EducationEngine.validateZientziaStage(sunny, 2, 4, 0);
  assert.ok(solar.valid && mixed.valid);
  assert.match(solar.feedback, /0 \+ 100 \+ 0 = 100 kW/);
  assert.match(mixed.feedback, /20 \+ 80 \+ 0 = 100 kW/);
});

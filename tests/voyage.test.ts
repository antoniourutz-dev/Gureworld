/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialGameState, ProgressManager } from '../src/systems/ProgressManager';
import { mark, type Port } from '../src/labs/progress';
import { tales } from '../src/voyage/tales';
import {
  tutor,
  unlock,
  arrive,
  islands,
  pairs,
  signal,
  voiceStart,
  recordSpeech,
  restoreVoyage,
  growth,
} from '../src/voyage/progress';
import { readFileSync } from 'node:fs';
const fresh = () => createInitialGameState().pedagogical;
test('eight connected chapters, each solved by two subjects and a bilingual transfer puzzle in all three interfaces', () => {
  const solution = [
    [3, 1],
    [1, 2],
    [1, 1],
    [2, 1],
    [1, 2],
    [1, 0],
    [2, 1],
    [1, 2],
  ];
  const p = fresh();
  assert.equal(islands.length, signal.length);
  for (const [i, pair] of pairs.entries()) {
    assert.equal(pair[1], pairs[(i + 1) % pairs.length][0]);
    assert.equal(growth(p, pair[0]), 0);
    assert.ok(readFileSync('src/voyage/tracks/' + pair[0] + '.mp3').length > 30000);
    for (const lang of ['en', 'es', 'eu'] as const) {
      const story = tales(lang)[i];
      assert.deepEqual(
        story.dials.map((d) => d.solution),
        solution[i],
      );
      assert.ok(story.dials.some((d) => d.solution !== 0));
      for (const d of story.dials) {
        assert.equal(new Set(d.values).size, d.values.length);
        assert.ok(d.values[d.solution]);
      }
      for (const line of [story.title, story.tale, story.puzzle, story.reveal, story.clue])
        assert.ok(line.length > 6);
    }
  }
});
test('full journey, save/resume, chest retries, no duplicate winnings and no written substitute for oral tasks', () => {
  let p = fresh();
  for (const [i, home] of islands.entries()) {
    assert.equal(p.voyage.chapter, i);
    assert.equal(unlock(p, i, true), p);
    for (let j = 0; j < 2; j++) {
      const pending = tutor(p);
      assert.equal(pending.length, 2 - j);
      const task = pending[0];
      if (task.subject === 'english') {
        p = mark(p, task.id, task.l, 0, true);
        assert.equal(arrive(p, task), p);
        const start = voiceStart(task.id as Port, task.l);
        for (let k = start; k < start + 3; k++)
          p = recordSpeech(p, k, {
            score: 80,
            completeness: 98,
            accuracy: 77,
            fluency: 80,
            words: [{ word: 'two', accuracy: 90, missed: false }],
          });
      } else p = mark(p, task.id, task.l, 0, true);
      p = arrive(p, task);
      assert.equal(p.voyage.steps.length, j + 1);
      assert.equal(arrive(p, task), p);
      assert.deepEqual(restoreVoyage(p.voyage), p.voyage);
    }
    assert.equal(tutor(p).length, 0);
    const before = p.totalPoints;
    p = unlock(p, i, false);
    assert.equal(p.voyage.misses, 1);
    p = unlock(p, i, true);
    assert.equal(p.totalPoints, before + 50);
    assert.equal(unlock(p, i, true), p);
    assert.equal(p.voyage.friend, home);
    assert.ok(growth(p, home) >= 2);
  }
  assert.deepEqual(tutor(p), []);
  assert.ok(p.earnedBadges.includes('island_crew'));
  assert.deepEqual(restoreVoyage(p.voyage), p.voyage);
});
test('the tutor responds to hints, independent results, earlier activities and review deadlines', () => {
  let p = fresh();
  assert.equal(tutor(p, 100)[0].reason, 'start');
  p = mark(p, 'natura', 0, 0, false, 100);
  assert.equal(tutor(p, 100)[0].subject, 'natura');
  assert.equal(tutor(p, 100)[0].reason, 'retry');
  p = mark(p, 'natura', 0, 0, true, 100);
  assert.equal(tutor(p, 100)[0].reason, 'support');
  assert.equal(tutor(p, 101)[0].reason, 'review');
  p = mark(p, 'natura', 0, 1, true, 101);
  assert.equal(tutor(p, 101).find((x) => x.subject === 'natura')!.l, 1);
  p.studio.badges.ku = 7;
  p.journey.cleared = ['ku-0', 'ku-1'];
  assert.equal(tutor(p, 102)[0].reason, 'advance');
  assert.equal(growth(p, 'ku'), 3);
  assert.equal(growth(p, 'arte'), 0);
});
test('old and malformed saves do not unlock unearned voice missions, friends or endings', () => {
  assert.deepEqual(
    restoreVoyage({
      chapter: 99,
      steps: ['bad'],
      friend: 'ku',
      ending: 'dawn',
      voice: [{ best: 500, retries: -2 }],
    } as any),
    restoreVoyage(),
  );
  const v = restoreVoyage({
    chapter: 6,
    steps: ['english', 'ku', 'zientzia', 'zientzia'],
    friend: 'english',
    ending: 'stars',
  } as any);
  assert.deepEqual(v.steps, ['zientzia']);
  assert.equal(v.friend, null);
  assert.equal(v.ending, null);
});
test('profile switching keeps the legacy save and prevents cross-pupil rewards', () => {
  const storage = new Map<string, string>();
  const prior = globalThis.window;
  try {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => storage.get(k) ?? null,
          setItem: (k: string, x: string) => storage.set(k, x),
        },
        sessionStorage: { setItem: () => {} },
        matchMedia: () => ({ matches: false }),
      },
    });
    const a = createInitialGameState();
    a.pedagogical.totalPoints = 222;
    const b = ProgressManager.switchSlot(1, a)!;
    assert.equal(b.pedagogical.totalPoints, 0);
    b.pedagogical.totalPoints = 499;
    assert.equal(ProgressManager.switchSlot(0, b)!.pedagogical.totalPoints, 222);
    assert.equal(ProgressManager.switchSlot(7, a), null);
    assert.ok(storage.has('ikasigune_world_v01_state'));
  } finally {
    Object.defineProperty(globalThis, 'window', { configurable: true, value: prior });
  }
});
test('offline conversation fallback unblocks English chapters 7 and 8 and persists across restore', () => {
  let state = createInitialGameState();
  let p = state.pedagogical;
  p = { ...p, voyage: { ...p.voyage, chapter: 6, steps: [] } };
  const ch7English = tutor(p).find((a) => a.subject === 'english')!;
  assert.equal(ch7English.id, 'radio');
  // Without completing conversation or speech, fallback still refuses to advance
  assert.equal(arrive(p, ch7English, true), p);
  // Completing Conversation lab advances ONLY when explicit offline fallback is passed
  p = mark(p, 'radio', ch7English.l, 0, true);
  assert.equal(arrive(p, ch7English), p);
  p = arrive(p, ch7English, true);
  assert.deepEqual(p.voyage.steps, ['english']);
  // Survives full ProgressManager serialization & restore
  state = { ...state, pedagogical: p };
  const restored = ProgressManager.restore(JSON.stringify(state));
  assert.deepEqual(restored.pedagogical.voyage.steps, ['english']);
  // Chapter 8 (route) also works with offline fallback and reaches Itsaso finale
  const ch7Sci = tutor(p).find((a) => a.subject === 'zientzia')!;
  p = mark(p, ch7Sci.id, ch7Sci.l, 0, true);
  p = arrive(p, ch7Sci);
  p = unlock(p, 6, true);
  assert.equal(p.voyage.chapter, 7);
  const ch8English = tutor(p).find((a) => a.subject === 'english')!;
  assert.equal(ch8English.id, 'route');
  p = mark(p, 'route', ch8English.l, 0, true);
  p = arrive(p, ch8English, true);
  const ch8Math = tutor(p).find((a) => a.subject === 'ku')!;
  p = mark(p, ch8Math.id, ch8Math.l, 0, true);
  p = arrive(p, ch8Math);
  p = unlock(p, 7, true);
  assert.equal(p.voyage.chapter, 8);
  assert.ok(p.earnedBadges.includes('island_crew'));
});
test('P1 invariants: music enabled by default, all shop hats resolvable, and localized badges/NPC prompts', async () => {
  const { AVATAR_HATS, SHOP_CATALOG, BADGE_CATALOG, getLocalizedBadge } = await import('../src/systems/InventorySystem');
  const { InteractionSystem, localizeInteractable } = await import('../src/systems/InteractionSystem');
  const init = createInitialGameState();
  assert.equal(init.preferences.musicEnabled, true);

  const shopIds = new Set(SHOP_CATALOG.map((item) => item.id));
  for (const hat of AVATAR_HATS) {
    if (hat.shopItemId) {
      assert.ok(shopIds.has(hat.shopItemId), `Missing shop item for hat ${hat.id}: ${hat.shopItemId}`);
    }
  }

  for (const badge of Object.values(BADGE_CATALOG)) {
    for (const lang of ['es', 'eu', 'en'] as const) {
      const copy = getLocalizedBadge(badge, lang);
      assert.ok(copy.title.length > 0 && copy.description.length > 0);
    }
  }

  const ane = InteractionSystem.getInteractablesForScene('exterior').find((t) => t.payload === 'npc_ane_plaza')!;
  assert.ok(ane);
  assert.match(localizeInteractable(ane, 'en')!.sublabel ?? '', /Portal Guide/);
  assert.match(localizeInteractable(ane, 'eu')!.sublabel ?? '', /Atarien Gida/);
  const englishDoor = InteractionSystem.getInteractablesForScene('exterior').find((t) => t.id === 'door_english')!;
  assert.equal(localizeInteractable(englishDoor, 'es')!.sublabel, 'Habla con Pip');
});

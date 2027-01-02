import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { guess, judge, lowest, recall, remember, type Beat, type Level } from '../src/engine/judge';
import { batchable, signature } from '../src/engine/signature';

const beat = (): Beat => ({ wait: 0, n: 0, sum: 0, easy: 0, ceiling: 1 });
test('a slow device loses pixels first and effects last, and a fast one keeps everything', () => {
  const b = beat();
  let res = 1,
    slow = 0;
  for (let i = 0; i < 3000; i++) {
    const out = judge(b, 1 / 22, res);
    if (out === 'slow') {
      slow++;
      assert.ok(res <= lowest + 0.001, 'effects go only when the pixels are at their least');
    } else if (out !== null) {
      assert.ok(out >= lowest && out <= 1);
      res = out;
    }
  }
  assert.ok(res <= lowest + 0.001 && slow > 0);
  const f = beat();
  for (let i = 0; i < 3000; i++) assert.ok(judge(f, 1 / 60, 1) !== 'slow');
});
test('only pieces that look the same are drawn together', () => {
  const g = new THREE.BoxGeometry(),
    a = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 'red', roughness: 0.8 })),
    b = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 'blue', roughness: 0.8 })),
    glass = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.4 })),
    shiny = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ roughness: 0.1, metalness: 1 }));
  assert.ok(signature(a) && signature(a) === signature(b));
  assert.equal(signature(glass), null);
  assert.notEqual(signature(shiny), signature(a));
  assert.ok(batchable(g));
});

test('the first choice settles in a few steps, and is remembered for a week', () => {
  // Cost of a frame: some work that never changes, pixels, and the effects on top.
  const play = (fixed: number, pixels: number, glow: number) => {
    let at: Level = { res: 1, slow: 0 };
    for (let k = 0; k < 4; k++) {
      const next = guess(Math.max(1 / 60, fixed + at.res ** 2 * (pixels + (at.slow ? 0 : glow))), at, true);
      if (!next) break;
      assert.ok(next.res >= lowest && next.res <= at.res && next.slow >= at.slow);
      at = next;
    }
    return at;
  };
  assert.deepEqual(play(0.004, 0.003, 0.004), { res: 1, slow: 0 }, 'a good device keeps everything');
  const weak = play(0.004, 0.012, 0.06);
  assert.ok(weak.slow === 1 && weak.res > 0.8, 'without the effects the picture can stay sharp');
  assert.equal(guess(0.09, { res: lowest, slow: 1 }, true)!.slow, 2, 'then the grass');
  assert.equal(guess(0.09, { res: lowest, slow: 3 }, true), null);
  assert.equal(guess(0.05, { res: 1, slow: 0 }, false)!.slow, 0, 'no effects to take away');

  const kept = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v) };
  const day = 864e5;
  assert.equal(recall('high', 0), null);
  remember('high', { res: 0.8, slow: 1 }, 0);
  remember('high', { res: 0.9, slow: 1 }, 5 * day);
  assert.deepEqual(recall('high', 6 * day), { res: 0.9, slow: 1, sure: true });
  remember('high', { res: 0.62, slow: 3 }, 6 * day);
  assert.deepEqual(recall('high', 6 * day), { res: 1, slow: 1, sure: false }, 'a bad day is not taken for granted');
  assert.equal(recall('medium', 6 * day), null);
  assert.equal(recall('high', 8 * day), null, 'it is tried afresh every week, also when played daily');
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

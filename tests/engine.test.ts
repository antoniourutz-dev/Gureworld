import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { judge, lowest, type Beat } from '../src/engine/judge';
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

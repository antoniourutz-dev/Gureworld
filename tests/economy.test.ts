import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { near, tierOf, tiny, tooSmall, type Tier } from '../src/engine/Economy';
import { plainBody } from '../src/figure/sculpt';

test('far pieces use the simple shape and do not flicker at the limit', () => {
  const g = new THREE.BufferGeometry(),
    tiers: Tier[] = [{ shape: g, reach: 8 }, { shape: g, reach: 20 }, { shape: g, reach: Infinity }],
    at = new THREE.Matrix4().elements,
    from = (d: number) => new THREE.Vector3(d, 3, 0);
  assert.equal(tierOf(at, from(5), tiers, 1, 3), 0);
  assert.equal(tierOf(at, from(12), tiers, 1, 3), 1);
  assert.equal(tierOf(at, from(60), tiers, 1, 3), 2);
  // A crown twice as wide keeps its shape twice as far.
  assert.equal(tierOf(at, from(12), tiers, 2, 3), 0);
  // Right past the limit: whoever was fine stays fine, whoever was simple stays simple.
  assert.equal(tierOf(at, from(8.5), tiers, 1, 0), 0);
  assert.equal(tierOf(at, from(8.5), tiers, 1, 1), 1);
  assert.ok(!near(at, from(9.5), 8, true));
  assert.ok(tiny.show > tiny.hide && tooSmall(0.05, 40, false) && !tooSmall(0.5, 40, false));
});

test('a far body is one piece with the colours of its eight cloths', () => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Array(18).fill(0), 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(18).fill(0), 3));
  g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(new Array(24).fill(0), 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(new Array(24).fill(0), 4));
  g.setIndex([0, 1, 2, 3, 4, 5]);
  g.addGroup(0, 3, 0);
  g.addGroup(3, 3, 1);
  const one = plainBody(g, [new THREE.Color(1, 0, 0), new THREE.Color(0, 0, 1)]);
  assert.equal(one.groups.length, 0);
  assert.deepEqual(Array.from(one.attributes.color.array), [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1]);
  assert.equal(one.attributes.position, g.attributes.position);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { ship, shipFloor, shipWalls, whereAt, wide } from '../src/denbora/ship';
import { eras } from '../src/denbora/plan';

/** Walks in a straight line as the player does, falling if there is no floor. */
function walk([x, y, z]: number[], stops: number[][]) {
  for (const [a, b] of stops) {
    for (let i = 0; i < 900 && Math.hypot(a - x, b - z) > 0.12; i++) {
      const d = Math.hypot(a - x, b - z),
        s = Math.min(0.09, d);
      const w = shipWalls(x + ((a - x) / d) * s, z + ((b - z) / d) * s, y);
      assert.ok(Math.hypot(w.x - x, w.z - z) < 0.9, `thrown from ${x.toFixed(2)},${z.toFixed(2)} to ${w.x.toFixed(2)},${w.z.toFixed(2)} at ${y.toFixed(2)}`);
      x = w.x;
      z = w.z;
      const f = shipFloor(x, z, y);
      y = Math.abs(f - y) < 0.38 ? f : Math.max(f, y - 0.1);
    }
    assert.ok(Math.hypot(a - x, b - z) < 0.2, `did not reach ${a},${b}: stopped at ${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`);
  }
  return [x, y, z];
}
const start = [0, 0, 2.4];
const { down, aft, fore, high, hold } = ship;
const mid = (s: { z: readonly [number, number] }) => (s.z[0] + s.z[1]) / 2;
test('the whole ship can be walked: hold, cabin, forecastle and both castles', () => {
  const toHold = [[-1.6, mid(down)], [-5.6, mid(down)], [-6.7, mid(down)], [-6.7, -2], [3, -2]];
  let p = walk(start, toHold);
  assert.ok(Math.abs(p[1] - hold) < 0.01 && whereAt(p[0], p[1]) === 'hold', `${p}`);
  p = walk(p, [[-6.7, -1], [-6.7, mid(down)], [-5.6, mid(down)], [-1.6, mid(down)]]);
  assert.equal(p[1], 0);
  p = walk(p, [[-1.6, 0.9], [-7.2, 0], [-9, 0], [-10.5, -1]]);
  assert.equal(whereAt(p[0], p[1]), 'cabin');
  p = walk(p, [[-9, 0], [-7, 0], [-1.6, 0.9], [-1.6, 3.95], [-4.6, 3.95], [-8.6, 3.95], [-11, 0]]);
  assert.ok(Math.abs(p[1] - high) < 0.01 && whereAt(p[0], p[1]) === 'castle', `${p}`);
  p = walk(p, [[-8.6, 3.95], [-4.6, 3.95], [3, 3.9], [7, 0], [9, 0], [10.5, -1]]);
  assert.equal(whereAt(p[0], p[1]), 'fore');
  p = walk(p, [[9, 0], [7, 0], [4.4, 3.95], [8.4, 3.9], [11, 0]]);
  assert.ok(Math.abs(p[1] - high) < 0.01, `${p}`);
  void aft;
  void fore;
});
test('nobody falls off the ship or through its walls', () => {
  for (let i = 0; i < 4000; i++) {
    const a = i * 2.399,
      far = (i % 97) * 0.35,
      y = [hold, 0, high, 7.6][i % 4],
      w = shipWalls(Math.cos(a) * far, Math.sin(a) * far, y);
    assert.ok(w.x > ship.stern && w.x < ship.bow && Math.abs(w.z) < wide(w.x), `${w.x},${w.z}`);
    assert.ok(shipFloor(w.x, w.z, y) >= hold);
  }
  // The crow's nest holds whoever climbs to it, and the mast is not walked through.
  for (let a = 0; a < 7; a += 0.3) {
    const w = shipWalls(Math.cos(a) * 9, Math.sin(a) * 9, ship.nest.y);
    assert.equal(shipFloor(w.x, w.z, ship.nest.y), ship.nest.y);
  }
});
test('every discovery of the ship is on a floor within reach', () => {
  for (const f of eras.victoria.finds) {
    const [x, h, z] = f.at;
    const level = h < -0.7 ? hold : h > 6 ? ship.nest.y : h > 2 ? high : 0;
    const w = shipWalls(x * 0.96, z * 0.9, level);
    assert.ok(Math.hypot(w.x - x, w.z - z) < 1.5, `${f.id} ${w.x},${w.z}`);
    assert.equal(shipFloor(w.x, w.z, level), level, f.id);
  }
});

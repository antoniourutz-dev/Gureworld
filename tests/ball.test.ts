import assert from 'node:assert/strict';
import test from 'node:test';
import { fieldOf, onField } from '../src/ball/field';
import { banks, nextKick } from '../src/ball/quiz';
import { seeded } from '../src/grand/logic/util';
import { skyIds } from '../src/sky/plan';
import { CollisionSystem } from '../src/systems/CollisionSystem';
import { InteractionSystem } from '../src/systems/InteractionSystem';

test('each kick has one right ball among four different ones, in every language', () => {
  for (const id of skyIds) {
    const r = seeded(5);
    let last = '';
    for (let n = 0; n < 120; n++) {
      const k = nextKick(r, id, n % 20, last);
      assert.equal(k.balls.length, 4, id);
      for (const l of ['es', 'eu', 'en'] as const) assert.equal(new Set(k.balls.map((b) => b[l])).size, 4, `${id}: ${k.ask[l]}`);
      if (id === 'ku') {
        const [a, b] = k.ask.es.split(' × ').map(Number);
        assert.equal(+k.balls[k.right].es, a * b);
      } else {
        assert.equal(banks[id].find((p) => p[0].es === k.ask.es)![1].es, k.balls[k.right].es);
        assert.notEqual(k.ask.es, last);
      }
      last = k.ask.es;
    }
  }
});
test('goal, balls and balloon stand on free ground in every world', () => {
  for (const id of skyIds) {
    const f = fieldOf(id),
      free = (x: number, z: number, r: number) => {
        const q = CollisionSystem.resolveHorizontal(x, z, 0.1, r, id);
        return Math.hypot(q.x - x, q.z - z) < 0.01;
      };
    assert.ok(free(f.goal.x, f.goal.z, 2), id + ' goal');
    assert.ok(free(f.balloon[0], f.balloon[2], 1.9), id + ' balloon');
    for (const [x, z] of f.balls) assert.ok(free(x, z, 0.6), `${id} ball ${x},${z}`);
    assert.ok(onField(id, f.goal.x, f.goal.z));
    for (const t of InteractionSystem.getInteractablesForScene(id)) if (!t.id.startsWith('balloon')) assert.ok(Math.hypot(t.position[0] - f.balloon[0], t.position[2] - f.balloon[2]) > 5, `${id}: ${t.id} is next to the balloon`);
  }
});

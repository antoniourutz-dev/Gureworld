import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialGameState } from '../src/systems/ProgressManager';
import { airSpeed, climbRate } from '../src/sky/flight';
import { ceiling, courses, isleDoor, isleGround, isles, isleWalls, ringR, rootDepth, skyIds } from '../src/sky/plan';
import { bits, courseStars, crown, decide, dragonAge, finishCourse, restoreSky, scales, solveExhibit, startDragon } from '../src/sky/progress';
import { chapters, finale, traitOf } from '../src/sky/story';

const plane = { cruise: 21, boost: 32, climb: 9 };
const p0 = () => ({ ...createInitialGameState().pedagogical, sky: restoreSky() });

test('islands do not touch, and their doors stand on them', () => {
  isles.forEach((a, i) => {
    const [x, y, z] = isleDoor(a);
    assert.equal(isleGround(x, z, y), a.y);
    assert.ok(a.y + 8 < ceiling);
    isles.forEach((b, j) => j > i && assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > a.r + b.r + 4 || Math.abs(a.y - b.y) > 24, `${a.id} touches ${b.id}`));
  });
  assert.equal(isleGround(0, 0, 0), -Infinity, 'the square is not under an island');
});
test('rock pushes back and open air does not', () => {
  const a = isles[0],
    out = isleWalls(a.x + 1, a.z, a.y - 3, 0.5);
  assert.ok(Math.hypot(out.x - a.x, out.z - a.z) > 5);
  assert.deepEqual(isleWalls(a.x + 1, a.z, a.y + 1, 0.5), { x: a.x + 1, z: a.z });
});
test('every ring can be crossed in order, away from rock and within reach', () => {
  for (const c of courses) {
    assert.ok(c.par[0] > c.par[1] && c.par[1] > c.par[2]);
    let length = 0;
    c.rings.forEach(([x, y, z], i) => {
      assert.ok(y > ringR + 2 && y < ceiling - 2, `${c.id} ring ${i} at height ${y}`);
      assert.ok(Math.hypot(x, z) < 130);
      for (const s of isles) assert.ok(Math.hypot(x - s.x, z - s.z) > s.r + 1.5 || y > s.y + ringR || y < s.y - rootDepth(s) - 1, `${c.id} ring ${i} is inside ${s.id}`);
      if (i) {
        const q = c.rings[i - 1],
          flat = Math.hypot(x - q[0], z - q[2]);
        length += Math.hypot(flat, y - q[1]);
        assert.ok(Math.abs(y - q[1]) / (flat / plane.cruise) < plane.climb, `${c.id} ring ${i} is too steep`);
      }
    });
    assert.ok(length / plane.boost < c.par[2], `${c.id}: three stars are impossible (${(length / plane.boost).toFixed(0)} s)`);
  }
});
test('flight is soft at the ground and at the ceiling', () => {
  const at = (lift: number, y: number, over = y) => climbRate(plane, { lift, fast: false, over, y });
  assert.ok(at(1, 20) > 5);
  assert.equal(at(0, 20), 0);
  assert.ok(at(1, ceiling) <= 0);
  assert.ok(at(0, ceiling + 3) < 0);
  assert.ok(at(-1, 0.2) > at(-1, 30), 'dives ease near the ground');
  assert.ok(airSpeed(plane, { lift: 0, fast: false, over: 0, y: 0 }) < plane.cruise);
});
test('each challenge pays once and the saved sky survives damage', () => {
  const a = solveExhibit(p0(), 'ku.zatiak', 1);
  assert.ok(a.fresh && a.next.totalPoints > p0().totalPoints);
  assert.ok(!solveExhibit(a.next, 'ku.zatiak', 1).fresh);
  assert.equal(bits(a.next.sky.exhibits['ku.zatiak']), 1);
  const bad = restoreSky({ exhibits: { 'ku.zatiak': 99, '__proto__x': 2, bad: 3 }, courses: { haizea: -4 as never }, dragon: { begun: false, choices: { ku: 1, nope: 0 } as never, crowned: true } } as never);
  assert.equal(bad.exhibits['ku.zatiak'], 3);
  assert.equal(Object.keys(bad.exhibits).length, 1);
  assert.deepEqual(bad.courses, {});
  assert.ok(bad.dragon.begun && !bad.dragon.crowned);
});
test('better laps pay only for new stars', () => {
  const c = courses[0],
    slow = finishCourse(p0(), c, c.par[0] + 9);
  assert.equal(slow.stars, 1);
  const again = finishCourse(slow.next, c, c.par[0] + 20);
  assert.equal(again.gain, 0);
  assert.equal(again.next.sky.courses[c.id], slow.next.sky.courses[c.id]);
  assert.equal(finishCourse(again.next, c, c.par[2] - 1).gain, 2);
  assert.equal(courseStars(c, undefined), 0);
});
test('the dragon grows with the scales and takes after the player', () => {
  let p = startDragon(p0());
  assert.equal(dragonAge(p.sky), 0);
  assert.equal(crown(p), p, 'no crown without scales');
  const ages: number[] = [];
  for (const id of skyIds) ages.push(dragonAge((p = decide(p, id, 0)).sky));
  assert.deepEqual(ages, [1, 1, 1, 2, 2, 2, 2, 2]);
  assert.equal(scales(p.sky), 8);
  p = crown(p);
  assert.equal(dragonAge(p.sky), 3);
  assert.equal(crown(p), p, 'crowned once');
  // Every nature can be reached.
  const seen = new Set<string>();
  for (let n = 0; n < 256; n++) {
    const s = restoreSky({ dragon: { begun: true, crowned: true, choices: Object.fromEntries(skyIds.map((id, i) => [id, (n >> i) & 1])) } } as never);
    seen.add(traitOf(s));
  }
  assert.deepEqual([...seen].sort(), ['brave', 'curious', 'kind']);
});
test('the story is told in three languages, and no choice is a trick', () => {
  for (const id of skyIds) {
    const c = chapters[id];
    for (const x of [c.who, c.hello, c.ask, ...c.ways.flatMap((w) => [w.label, w.then])]) for (const l of ['es', 'eu', 'en'] as const) assert.ok(x[l].length > 3, id);
    assert.notEqual(c.ways[0].trait, c.ways[1].trait);
  }
  for (const k of ['brave', 'curious', 'kind'] as const) assert.ok(finale.deed[k].eu);
});

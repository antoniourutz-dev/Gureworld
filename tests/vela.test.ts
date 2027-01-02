import assert from 'node:assert/strict';
import test from 'node:test';
import { afloat } from '../src/viaje/craft';
import { aim, coach, drillIds, drills, givesWay, launch, nextLine, play, raceCount, type Run, type Sign } from '../src/viaje/vela/course';
import { bestBoom, newDinghy, newMind, pilot, pull, rad, sailOn, sheetFor, toWind, topFor } from '../src/viaje/vela/sailing';

const wind = { from: 0, knots: 11 },
  dt = 1 / 30;
function hold(angle: number, sheet: number, secs = 30) {
  const b = newDinghy(0, 0, -angle * rad, wind);
  for (let t = 0; t < secs; t += dt) sailOn(b, wind, { steer: 0, sheet }, dt);
  return b;
}
test('a dinghy behaves like a real one', () => {
  // Nobody sails against the wind, and reaching is the fastest.
  assert.ok(hold(0, 0).v <= 0 && hold(25, 0.1).v <= 0);
  const v = (a: number) => hold(a, sheetFor(bestBoom(a * rad))).v;
  assert.ok(v(90) > v(47) && v(100) > v(180) && v(47) > 3);
  for (const a of [47, 70, 90, 130, 180]) {
    const good = v(a);
    assert.ok(good > topFor(11) * pull(a * rad) * 0.97);
    // Too loose, it shakes; too tight, it brakes.
    if (a < 120) assert.ok(hold(a, 1).v < good * 0.75, `loose at ${a}`);
    if (a > 60) assert.ok(hold(a, 0).v < good * 0.8, `tight at ${a}`);
  }
  // The boom is always to leeward, and the boat heels that way.
  const left = hold(90, 0.4);
  assert.ok(toWind(left, wind) > 0 && left.boom < 0 && left.heel > 0);
  const right = hold(-90, 0.4);
  assert.ok(right.boom > 0 && right.heel < 0);
});
test('stopped against the wind, the tiller always gets you out', () => {
  const b = newDinghy(0, 0, 0, wind);
  let t = 0;
  while (Math.abs(toWind(b, wind)) < 50 * rad && t < 20) (sailOn(b, wind, { steer: 1, sheet: 0.3 }, dt), (t += dt));
  assert.ok(t < 5);
});
test('a loose gybe slams the boom and a careful one does not', () => {
  const go = (sheet: number) => {
    const b = hold(170, sheetFor(bestBoom(170 * rad)));
    for (let t = 0; t < 1.5; t += dt) sailOn(b, wind, { steer: 0, sheet }, dt);
    for (let t = 0; t < 6; t += dt) {
      const n = sailOn(b, wind, { steer: -1, sheet }, dt);
      if (n) return n;
    }
  };
  assert.equal(go(1), 'slam');
  assert.equal(go(0.1), 'gybe');
});
function finish(run: Run, max: number, shown = true, auto = false) {
  const s = launch(run, auto);
  s.shown = shown;
  const seen: string[] = [];
  let t = 0,
    place = 0;
  while (!s.over && t < max) {
    for (const e of play(s, { steer: 0, ease: 0 }, dt)) {
      seen.push(e.kind);
      if (e.kind === 'finish') place = e.place;
    }
    for (const b of [s.boat, ...s.rivals.map((r) => r.boat)]) assert.ok(Number.isFinite(b.x + b.z + b.v) && afloat(b.x, b.z), 'on land');
    t += dt;
  }
  return { s, seen, t, place };
}
test('every exercise can be finished, and shows what it is for', () => {
  for (const id of drillIds) {
    const o = finish({ kind: 'drill', id }, 150);
    assert.ok(o.s.over, id);
    if (id === 'tack') assert.ok(o.s.tacks >= 1);
    if (id === 'gybe') assert.ok(o.seen.filter((k) => k === 'gybe' || k === 'slam').length >= 2);
    // With nobody at the helm nothing is given away.
    if (id !== 'tiller') assert.ok(!finish({ kind: 'drill', id }, 40, false).s.over, id + ' alone');
  }
});
test('every race can be finished and won, and the others finish too', () => {
  for (let i = 0; i < raceCount; i++)
    for (const level of [0, 1, 2])
      for (const seed of [1, 2, 3]) {
        const o = finish({ kind: 'race', i, level, seed }, 400);
        assert.ok(o.s.over, `race ${i} ${level} ${seed}`);
        assert.ok(o.place <= 2, `race ${i} ${level} ${seed}: ${o.place}`);
        let t = 0;
        while (o.s.rivals.some((r) => r.done === null) && t < 200) (play(o.s, { steer: 0, ease: 0 }, dt), (t += dt));
        assert.ok(o.s.rivals.every((r) => r.done !== null), `rivals ${i} ${level} ${seed}`);
      }
});
test('port gives way to starboard, and windward to leeward', () => {
  const w = wind,
    at = (x: number, z: number, a: number) => newDinghy(x, z, -a * rad, w);
  const port = at(0, 0, 50),
    star = at(-3, 3, -50);
  assert.ok(givesWay(port, star, w) && !givesWay(star, port, w));
  const up = at(0, 3, 90),
    low = at(0, 0, 90);
  assert.ok(givesWay(up, low, w) && !givesWay(low, up, w));
});
test('the coach says what to do with the sail', () => {
  const s = launch({ kind: 'drill', id: 'courses' });
  s.boat.sheet = 1;
  for (let i = 0; i < 20; i++) ((s.sheet = 1), play(s, { steer: 0, ease: 0 }, dt));
  assert.match(coach(s)!.es, /caza/);
  for (let i = 0; i < 90; i++) ((s.sheet = 0), play(s, { steer: 0, ease: 0 }, dt));
  assert.match(coach(s)!.es, /larga/);
});
test('with Kimu on the sheet, a beginner who only steers starts and finishes every race', () => {
  for (const i of [0, 1, 2]) {
    const s = launch({ kind: 'race', i, level: 0, seed: 5 }, true),
      mind = newMind();
    let end: Sign | undefined;
    for (let t = 0; t < 400 && !end; t += 0.05) end = play(s, { steer: nextLine(s) && s.t > -4 ? pilot(s.boat, s.wind, aim(nextLine(s)!), mind).steer : 0, ease: 0 }, 0.05).find((e) => e.kind === 'finish');
    assert.ok(end, 'race ' + i);
    assert.ok(!s.early, 'the boat waits for the horn');
  }
});

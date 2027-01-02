import test from 'node:test';
import assert from 'node:assert/strict';
import { askFor, lampNames } from '../src/aventura/lamps';
import { steps as chapter } from '../src/aventura/chapter1';
import { seeded } from '../src/grand/logic/util';
import { ProgressManager } from '../src/systems/ProgressManager';
import { closet } from '../src/systems/closet';
import { joinJob, loadJob, names, roadJob, solve, sumJob } from '../src/viaje/jobs';
import { berth, club, groundAt, onStrip, parked, piers, roadAt, roadHalf, roads, strips, trips, villageIds, villages, wayBetween, type AirId } from '../src/viaje/land';
import { aroundCar, besideCar, chauffeur, driveCar, fly, newCar, newFeet, newPlane, routeOf, walk } from '../src/viaje/motion';
import { choose, finishErrand, finishStep, hoist, landed, named, over, paints, practise, raced, raceOpen, repaint, restoreViaje, sailor } from '../src/viaje/progress';
import { errand, letterHelp, letters, steps } from '../src/viaje/story';
import { tales } from '../src/viaje/tales';
import { homes, letterHomes, pushOut, spotOf, spots, trees, walkable, type SpotId } from '../src/viaje/towns';

const fresh = () => ProgressManager.loadSync().pedagogical;
const all = [...(Object.keys(spots) as SpotId[]), ...letterHomes.map((m) => `house_${m}` as SpotId)];

test('roads are gentle, and nothing stands on them or on the runways', () => {
  for (const r of roads)
    r.p.forEach((p, i) => {
      if (i) assert.ok(Math.abs(p.y - r.p[i - 1].y) / Math.hypot(p.x - r.p[i - 1].x, p.z - r.p[i - 1].z) < 0.3, `${r.a}-${r.b} is too steep`);
      assert.ok(p.y > 1.5, 'a road is under water');
      assert.ok(pushOut(p.x, p.z, 1.2).hit === 0, `something stands on ${r.a}-${r.b} at ${p.x.toFixed(0)}, ${p.z.toFixed(0)}`);
    });
  for (const t of trees) assert.ok(!onStrip(t.x, t.z, 20));
  for (const s of Object.values(strips)) assert.ok(Math.abs(groundAt(s.x, s.z) - s.y) < 0.4, s.id);
  for (const h of homes) {
    const r = roadAt(h.x, h.z);
    assert.ok(!r || r.d > roadHalf + h.d / 2);
  }
});
test('every place of the story can be stood on, and every village has its homes', () => {
  for (const id of all) {
    const s = spotOf(id);
    assert.ok(walkable(s.x, s.z) && pushOut(s.x, s.z, 0.4).hit < 0.05, `${id} is blocked`);
    assert.ok(pushOut(s.x + Math.sin(s.yaw) * 1.7, s.z + Math.cos(s.yaw) * 1.7, 0.4).hit < 0.05, `nobody can stand in front of ${id}`);
  }
  for (const v of villageIds) assert.ok(homes.filter((h) => h.village === v).length >= 8, v);
  assert.equal(new Set(homes.filter((h) => h.mark).map((h) => h.mark)).size, 4);
  for (const p of Object.values(parked)) assert.equal(pushOut(p.x, p.z, 3).hit, 0);
});
test('the car reaches every errand by road without a bump', () => {
  const on = ['car', 'market', 'press', 'bell', 'orchard'] as const;
  for (const a of on)
    for (const b of on) {
      if (a === b) continue;
      const A = spots[a],
        B = spots[b],
        w = wayBetween(A.x, A.z, B.x, B.z),
        c = newCar(A.x, A.z, Math.atan2(w[1].x - A.x, w[1].z - A.z));
      let i = 0,
        t = 0,
        bump = 0;
      while (t < 150 && Math.hypot(c.x - B.x, c.z - B.z) > B.r) {
        const q = chauffeur(c, w, i);
        i = q.i;
        driveCar(c, q.k, 1 / 30);
        bump = Math.max(bump, c.bump);
        t += 1 / 30;
      }
      assert.ok(t < 90, `${a} → ${b} takes ${t.toFixed(0)} s`);
      assert.ok(bump < 0.3, `${a} → ${b} bumps`);
    }
  assert.equal(trips('port', 'snow').length, 2);
});
test('the car and the walker never enter the sea or a house', () => {
  const r = seeded(5);
  for (let k = 0; k < 12; k++) {
    const c = newCar(villages.portuzar.x, villages.portuzar.z, r() * 6),
      f = newFeet(villages.portuzar.x, villages.portuzar.z, 0);
    let steer = 0,
      dir = r() * 6;
    for (let i = 0; i < 1500; i++) {
      if (i % 60 === 0) [steer, dir] = [r() * 2 - 1, r() * 6.28];
      driveCar(c, { gas: 1, steer }, 1 / 30);
      walk(f, dir, true, i % 90 === 0, 1 / 30);
      assert.ok(Number.isFinite(c.x + c.y + c.z + f.x + f.y));
      assert.ok(groundAt(f.x, f.z) > 0.2 || walkable(f.x, f.z), 'walks on water');
    }
    assert.ok(walkable(c.x, c.z));
    assert.ok(pushOut(f.x, f.z, 0.38).hit < 0.3);
  }
});
test('every flight ends on the runway, whatever the pilot does', () => {
  const ids = Object.keys(strips) as AirId[];
  for (const a of ids)
    for (const b of ids) {
      if (a === b) continue;
      const r = routeOf(a, b);
      assert.ok(r.gates.length >= 2);
      for (const stick of [{ turn: 0, climb: 0 }, { turn: 1, climb: 0 }, { turn: -1, climb: 1 }, { turn: 0, climb: -1 }]) {
        const p = newPlane(r);
        let t = 0,
          gates = 0;
        while (p.phase !== 'stop' && t < 300) {
          for (const n of fly(p, r, stick, 1 / 30)) if (n.kind === 'gate') gates++;
          assert.ok(p.y >= Math.max(0, groundAt(p.x, p.z)) - 0.6, `${a} → ${b} goes under the ground`);
          t += 1 / 30;
        }
        assert.equal(p.phase, 'stop', `${a} → ${b} ${JSON.stringify(stick)} never lands`);
        assert.equal(gates, r.gates.length);
        assert.ok(p.landing && p.landing.stars >= 1 && p.landing.stars <= 3);
        assert.equal(onStrip(p.x, p.z, 14), b);
      }
    }
  // Leaning on the stick chooses the ring on that side.
  const r = routeOf('harana', 'haizealde');
  for (const [turn, climb, ring] of [[1, 0, 0], [-1, 0, 1], [0, 1, 2], [0, 0, null]] as const) {
    const p = newPlane(r);
    let got: unknown = 'none';
    for (let t = 0; t < 60 && got === 'none'; t += 1 / 30) for (const n of fly(p, r, { turn, climb }, 1 / 30)) if (n.kind === 'gate') got = n.ring;
    assert.equal(got, ring);
  }
});
test('the work can always be done, at every level', () => {
  for (const level of [0, 1, 2]) {
    for (let s = 1; s < 80; s++) {
      const r = seeded(s * 97);
      const l = loadJob(level, r);
      assert.equal(l.right, Math.ceil(l.want / l.per));
      assert.ok(l.right <= 12);
      for (const what of ['money', 'weight'] as const) {
        const j = sumJob(level, r, what),
          w = solve(j.goal, j.tokens);
        assert.ok(w && w.reduce((a, b) => a + b, 0) === j.goal, `${what} ${j.goal}`);
      }
    }
    const road = roadJob(level),
      best = Math.min(...road.ways.map((w) => w.min));
    assert.equal(road.ways[road.right].min, best);
    assert.ok(road.ways[0].min !== road.ways[1].min);
    // The shorter road is never the answer: distance alone is not enough.
    assert.ok(road.ways[road.right].km >= Math.min(...road.ways.map((w) => w.km)));
  }
  for (const id of Object.keys(names) as (keyof typeof names)[]) {
    const j = joinJob(id, seeded(3));
    assert.ok(j.parts.every((p) => j.pieces.includes(p)) && new Set(j.pieces).size === 4);
  }
});
test('there is always a short question to fly through', () => {
  for (const lamp of ['norabide', 'denbora', 'prezio', 'zama', 'sumendi', 'izen'] as const)
    for (const level of [0, 1, 2])
      for (const lang of ['es', 'eu', 'en'] as const) {
        assert.ok(lampNames[lamp][lang]);
        const fits = Array.from({ length: 60 }, (_, i) => askFor(lamp, level, seeded(i * 97 + 5))).filter((q) => q.options.every((o) => o[lang].length <= 17) && q.text[lang].length <= 120);
        if (lamp === 'norabide' || lamp === 'denbora') assert.ok(fits.length > 20, `${lamp} ${level} ${lang}`);
      }
});
test('the story and the errands are told in three languages', () => {
  const list = [...steps, ...Array.from({ length: 40 }, (_, n) => errand(n)).flat()];
  for (const s of list)
    for (const lang of ['es', 'eu', 'en'] as const) {
      assert.ok(s.goal[lang]);
      for (const t of [...s.say, ...(s.after ? [s.after] : [])]) assert.ok(t[lang] && t[lang].length < 130, `${s.id} ${lang} is too long`);
    }
  assert.equal(new Set(steps.map((s) => s.id)).size, steps.length);
  for (const m of letterHomes) for (const l of ['eu', 'en', 'fr'] as const) assert.ok(letters[m][l] && letterHelp[m].es);
  assert.ok(chapter.length > 0);
});
test('progress counts once, survives bad data and pays the prize at the end', () => {
  let p = fresh();
  const pilot = closet.find((g) => g.id === 'story_pilot')!;
  assert.ok(!pilot.open!(p));
  for (let i = 0; i < steps.length; i++) {
    const out = finishStep(p, i);
    assert.equal(finishStep(out.next, i).xp, 0);
    p = out.next;
  }
  assert.ok(over(p.viaje) && named(p.viaje).length === 4 && pilot.open!(p));
  assert.equal(finishErrand(p, 3).xp, 0);
  p = finishErrand(p, 0).next;
  assert.equal(p.viaje.errands, 1);
  assert.equal(repaint(p, 5).next, p);
  assert.equal(repaint(p, 2).next.viaje.paint, 2);
  p = landed(p, 3).next;
  assert.deepEqual([p.viaje.flights, p.viaje.landing], [1, 3]);
  assert.ok(practise(p, 'norabide', 0, 10).next.aventura.lamps.norabide);
  assert.deepEqual(restoreViaje({ step: -4, errands: 'x' as never, paint: 99, landing: 8, tale: 'whale', whale: 99, finds: ['light', 'light', 'nothing', 3] as never }), { step: 0, errands: 0, flights: 0, landing: 0, paint: 0, tale: 'names', whale: 0, summit: 0, vela: 0, cups: [0, 0, 0], times: [0, 0, 0], cloth: 0, finds: ['light'] });
  assert.equal(restoreViaje({ errands: 0, paint: paints.length - 1 }).paint, 0);
  assert.equal(over(restoreViaje({ step: steps.length })), true);
});
test('the sailing course pays once, its races open one by one, and older saves keep what they had', () => {
  let p = fresh();
  p = choose(p, 'vela').next;
  assert.equal(p.viaje.tale, 'vela');
  for (let i = 0; i < tales.vela.steps.length; i++) {
    const out = finishStep(p, i, 'vela');
    assert.ok(out.xp > 0);
    assert.equal(finishStep(out.next, i, 'vela').xp, 0);
    p = out.next;
  }
  // The first story waits where it was.
  assert.ok(sailor(p.viaje) && p.viaje.tale === 'names' && p.viaje.step === 0);
  assert.equal(raced(p, 1, 3, 90).next, p);
  const first = raced(p, 0, 2, 95.4);
  assert.deepEqual([first.next.viaje.cups, first.next.viaje.times], [[2, 0, 0], [95, 0, 0]]);
  const worse = raced(first.next, 0, 1, 120);
  assert.deepEqual([worse.next.viaje.cups, worse.next.viaje.times], [[2, 0, 0], [95, 0, 0]]);
  assert.ok(worse.xp < first.xp && raceOpen(worse.next.viaje, 1) && !raceOpen(worse.next.viaje, 2));
  assert.equal(hoist(worse.next, 1).next.viaje.cloth, 1);
  assert.equal(hoist(worse.next, 5).next, worse.next);
  const old = { step: 9, errands: 0, flights: 4, landing: 2, paint: 1, tale: 'whale' as const, whale: 3, summit: 0, finds: ['light'] };
  assert.deepEqual(restoreViaje(old), { ...old, vela: 0, cups: [0, 0, 0], times: [0, 0, 0], cloth: 0 });
  const now = hoist(worse.next, 1).next.viaje;
  assert.deepEqual(restoreViaje(JSON.parse(JSON.stringify(now))), now);
});
test('the sailing school can be walked to, and its pier leads to the dinghy', () => {
  for (const id of ['club', 'berth'] as const) {
    const s = spots[id];
    assert.ok(walkable(s.x, s.z) && pushOut(s.x, s.z, 0.4).hit < 0.01, id);
  }
  assert.ok(groundAt(berth.x, berth.z) < -0.8, 'the dinghy floats');
  for (let d = 12; d < 62; d++) assert.ok(walkable(club.x + Math.sin(club.yaw) * d, club.z + Math.cos(club.yaw) * d), 'step ' + d);
});
test('nobody gets stuck on a quay, on a pier or when leaving the car', () => {
  const back = (x: number, z: number, hx: number, hz: number, why: string) => {
    const f = newFeet(x, z, 0);
    // Out towards the water until the very edge, and then back to firm ground.
    for (let i = 0; i < 60; i++) walk(f, Math.atan2(x - hx, z - hz), true, false, 1 / 30);
    const d = Math.hypot(f.x - hx, f.z - hz);
    for (let i = 0; i < 30; i++) walk(f, Math.atan2(hx - f.x, hz - f.z), true, false, 1 / 30);
    assert.ok(d - Math.hypot(f.x - hx, f.z - hz) > 4, `stuck ${why} at ${f.x.toFixed(1)}, ${f.z.toFixed(1)}`);
  };
  for (let x = 14; x <= 126; x += 2) back(x, 408, x, 398, 'on the quay');
  for (const p of piers) {
    const l = Math.hypot(p.x1 - p.x0, p.z1 - p.z0),
      dx = (p.x1 - p.x0) / l,
      dz = (p.z1 - p.z0) / l;
    for (let t = 12; t < l; t += 4)
      for (const s of [-1.5, 0, 1.5]) back(p.x0 + dx * t + dz * s, p.z0 + dz * t - dx * s, p.x0 + dx * (t - 9), p.z0 + dz * (t - 9), `on the pier of ${p.isle}`);
  }
  // A car at the edge, facing any way: the driver gets out on land, and the car drives off.
  for (let x = 20; x <= 120; x += 10)
    for (let a = 0; a < 8; a++) {
      const c = newCar(x, 406.5, (a * Math.PI) / 4);
      for (let i = 0; i < 90; i++) driveCar(c, { gas: 1, steer: 0 }, 1 / 30);
      const e = besideCar(c),
        f = newFeet(e.x, e.z, 0);
      assert.ok(walkable(e.x, e.z) && pushOut(e.x, e.z, 0.38).hit < 0.02, 'gets out over the water or in a wall');
      for (let i = 0; i < 90; i++) (walk(f, Math.atan2(70 - f.x, 372 - f.z), true, false, 1 / 30), aroundCar(f, c));
      assert.ok(Math.hypot(f.x - e.x, f.z - e.z) > 2, 'stuck beside the car');
      const from = { x: c.x, z: c.z };
      for (let i = 0; i < 90; i++) driveCar(c, { gas: -1, steer: 0 }, 1 / 30);
      assert.ok(Math.hypot(c.x - from.x, c.z - from.z) > 3, `the car cannot reverse from ${x}, course ${a}`);
    }
  // Wherever somebody is dropped near the harbour, they end up on land.
  for (const [x, z] of [[70, 413], [128, 416], [8, 412], [112, 421], [290, 395]]) {
    const f = newFeet(x, z, 0);
    walk(f, null, false, false, 1 / 30);
    assert.ok(walkable(f.x, f.z));
  }
});

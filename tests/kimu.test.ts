import test from 'node:test';
import assert from 'node:assert/strict';
import { askFor, seas, type LampId } from '../src/aventura/lamps';
import { lampIds } from '../src/aventura/progress';
import { seeded } from '../src/grand/logic/util';
import { consult, example, reckon } from '../src/kimu/brain';
import { lessons, words } from '../src/kimu/lessons';
import { ProgressManager } from '../src/systems/ProgressManager';
import { closet } from '../src/systems/closet';
import { afloat, canLand, copilot, helmsman, hover, laneAt, lanesOn, newBoat, newHeli, sail, seaWay, toLane, under } from '../src/viaje/craft';
import { finds } from '../src/viaje/finds';
import { docks, groundAt, ledges, metres, pads, roadAt, type DockId } from '../src/viaje/land';
import { at, choose, discover, finishStep, free, opened, told } from '../src/viaje/progress';
import { bins, chartJob, fillJob, radio, songJob, sortJob, taleIds, tales } from '../src/viaje/tales';
import { fires, out, pool, pushOut, walkable } from '../src/viaje/towns';

const langs = ['es', 'eu', 'en'] as const,
  isles = Object.keys(docks) as DockId[];

test('Kimu has a lesson for everything that is learnt, short enough to be read', () => {
  for (const id of lampIds)
    for (const l of langs) {
      assert.ok(lessons[id].what[l].length > 20 && lessons[id].what[l].length < 170, `${id} ${l}`);
      assert.ok(lessons[id].trick[l].length > 20 && lessons[id].trick[l].length < 150, `${id} ${l}`);
    }
  for (const w of words) for (const l of langs) assert.ok(w.text[l].length < 175 && w.keys, w.title.es);
});
test('Kimu answers in three languages, forgives a typing mistake and never invents', () => {
  const first = (q: string) => consult(q)[0]?.title.es;
  assert.equal(first('¿Por qué hay mareas?'), 'Marea');
  assert.equal(first('zer da marea?'), 'Marea');
  assert.equal(first('what is a tide'), 'Marea');
  assert.equal(first('electricdad'), 'Electricidad');
  assert.equal(first('zatikiak'), 'Fracciones');
  assert.equal(first('Picasso'), 'Pablo Picasso');
  for (const q of ['', '???', 'asdfgh', 'qué es', 'quien fue zzzz']) assert.equal(consult(q).length, 0, q);
  assert.match(reckon('cuánto es 7 x 8')!.text.es, /= 56$/);
  assert.match(reckon('45+27')!.text.eu, /72$/);
  assert.match(reckon('7 − 12')!.text.en, /−5$/);
  assert.match(reckon('85 entre 4')!.text.es, /21 y sobran 1/);
  assert.equal(reckon('8 / 0')!.title.es, '8 ÷ 0');
  assert.equal(reckon('hola'), null);
});
test('the solved example is never the question on the screen', () => {
  for (const id of lampIds)
    for (const level of [0, 1, 2])
      for (let n = 1; n < 6; n++) {
        const q = askFor(id as LampId, level, seeded(n * 97 + 11)),
          e = example(id as LampId, level, q.text.es, n, 'es');
        assert.ok(e.steps.length && e.options[e.right].es);
        if (seas.includes(id as 'mapa')) assert.notEqual(e.text.es, q.text.es, id);
      }
});
test('every discovery can be reached and has one right answer', () => {
  assert.equal(new Set(finds.map((f) => f.id)).size, finds.length);
  assert.ok(finds.length >= 24);
  for (const f of finds) {
    assert.ok(walkable(f.x, f.z) && pushOut(f.x, f.z, 0.5).hit < 0.05, `${f.id} is blocked`);
    const r = roadAt(f.x, f.z);
    assert.ok(!r || r.d > 4, `${f.id} is on the road`);
    for (const l of langs) {
      assert.equal(new Set(f.options.map((o) => o[l])).size, 3, f.id);
      assert.ok(f.fact[l] && f.fact[l].length < 160 && f.ask[l] && f.why[l], `${f.id} ${l}`);
    }
  }
});
test('boats reach every pier without touching the land, by themselves or against the rocks', () => {
  for (const a of isles)
    for (const b of isles) {
      if (a === b) continue;
      const way = seaWay(docks[a], docks[b]),
        lanes = lanesOn(way);
      assert.ok(lanes.length >= 2, `${a} → ${b} has ${lanes.length} channels`);
      for (const g of lanes)
        for (const i of [0, 1, 2]) {
          const c = laneAt(g, i);
          assert.ok(afloat(c.x, c.z));
          assert.equal(toLane(g, c).lane, i);
        }
      const s = newBoat(a);
      let i = 0,
        t = 0;
      while (t < 220 && Math.hypot(s.x - docks[b].x, s.z - docks[b].z) > 9) {
        const q = helmsman(s, way, i);
        i = q.i;
        sail(s, q.k, 1 / 30);
        assert.ok(groundAt(s.x, s.z) < 0, `${a} → ${b} on land`);
        t += 1 / 30;
      }
      assert.ok(t < 140, `${a} → ${b} takes ${t.toFixed(0)} s`);
    }
  const r = seeded(9);
  for (let k = 0; k < 10; k++) {
    const s = newBoat(isles[k % 3]);
    let steer = 0;
    for (let i = 0; i < 2400; i++) {
      if (i % 80 === 0) steer = r() * 2 - 1;
      sail(s, { gas: 1, steer }, 1 / 30);
      assert.ok(Number.isFinite(s.x + s.z + s.yaw) && groundAt(s.x, s.z) < 0.2, 'the boat climbs the beach');
    }
  }
  for (const id of ['slick', 'song', 'mother'] as const) assert.ok(groundAt(out[id].x, out[id].z) < -10);
});
test('the helicopter never enters the hill, lands on every pad and reaches every ledge and fire', () => {
  const goals = [...ledges.map((l) => ({ x: l.x, z: l.z, up: 10 })), ...isles.map((k) => ({ x: pads[k].x, z: pads[k].z, up: 0 })), { ...pool, up: 5 }, ...fires.map((f) => ({ x: f.x, z: f.z, up: 26 }))];
  assert.equal(fires.length, 3);
  for (const a of isles)
    for (const g of goals) {
      const h = newHeli(a);
      let t = 0,
        ok = false;
      while (t < 120 && !ok) {
        hover(h, copilot(h, g), 1 / 30);
        assert.ok(h.y >= under(h.x, h.z) - 0.6);
        t += 1 / 30;
        ok = t > 3 && Math.hypot(h.x - g.x, h.z - g.z) < 6 && Math.abs(h.y - under(g.x, g.z) - g.up) < 2 && (g.up > 0 || h.landed);
      }
      assert.ok(ok, `${a} never gets to ${g.x}, ${g.z}`);
    }
  for (const p of Object.values(pads)) assert.ok(canLand(p.x, p.z));
  for (const l of ledges) assert.ok(Math.abs(groundAt(l.x, l.z) - l.y) < 0.6);
  assert.equal(new Set(ledges.map((l) => metres(l.y))).size, ledges.length);
  const r = seeded(4);
  for (let k = 0; k < 8; k++) {
    const h = newHeli('haizealde');
    let g = { turn: 0, go: 1, lift: 1 };
    for (let i = 0; i < 2400; i++) {
      if (i % 70 === 0) g = { turn: r() * 2 - 1, go: r() * 1.6 - 0.4, lift: r() * 2 - 1 };
      hover(h, g, 1 / 30);
      assert.ok(Number.isFinite(h.x + h.y + h.z) && h.y > under(h.x, h.z) - 1.2 && h.y < 250);
    }
  }
});
test('the work of the new adventures can always be done', () => {
  for (const level of [0, 1, 2])
    for (let s = 1; s < 120; s++) {
      const r = seeded(s * 31);
      const c = chartJob(level, r);
      assert.equal(new Set(c.points.map((p) => p.name)).size, 3);
      for (const p of c.points) assert.ok(p.x !== p.y && p.x >= c.from && p.x <= c.to && p.y >= c.from && p.y <= c.to);
      if (level === 2) assert.ok(c.points[0].x < 0 && c.points[1].y < 0);
      const f = fillJob(level, r);
      assert.ok(Number.isInteger(f.right) && f.right > 0 && f.right <= f.parts && Number.isInteger(f.tank / f.parts), f.text.es);
      const k = sortJob(r);
      assert.equal(k.length, 6);
      assert.equal(new Set(k.map((x) => x.bin)).size, Object.keys(bins).length);
      assert.equal(songJob(level, r).length, 3 + level);
      const saved = [[], [1], [1, 3]][s % 3],
        q = radio(level, r, saved);
      assert.ok(q.places.length === 3 && q.places.every((p) => !saved.includes(p)));
      assert.equal(q.ask.options[q.ask.right].es, `${metres(ledges[q.places[q.ask.right]].y)} m`);
      for (const l of langs) assert.ok(q.ask.text[l].length < 135, q.ask.text[l]);
    }
});
test('the adventures are told in three languages, open in their time and pay once', () => {
  let p = ProgressManager.loadSync().pedagogical;
  for (const id of taleIds)
    for (const s of tales[id].steps) for (const l of langs) for (const t of [s.goal, ...s.say, ...(s.after ? [s.after] : [])]) assert.ok(t[l] && t[l].length < 130, `${s.id} ${l}`);
  assert.equal(choose(p, 'whale').next, p);
  for (let i = 0; i < 9; i++) p = finishStep(p, i).next;
  assert.ok(opened(p.viaje, 'whale') && opened(p.viaje, 'summit'));
  for (const id of ['whale', 'summit'] as const) {
    p = choose(p, id).next;
    assert.equal(p.viaje.tale, id);
    const hat = closet.find((g) => g.id === (id === 'whale' ? 'story_captain' : 'story_rescue'))!;
    assert.ok(!hat.open!(p));
    const n = tales[id].steps.length;
    for (let i = 0; i < n; i++) {
      const o = finishStep(p, i, id);
      assert.ok(o.xp > 0);
      assert.equal(finishStep(o.next, i, id).xp, 0);
      p = o.next;
    }
    assert.ok(told(p.viaje, id) && hat.open!(p));
    // The story of the names goes on where it was.
    assert.ok(p.viaje.tale === 'names' && at(p.viaje) === 9 && !free(p.viaje));
  }
  const sprout = closet.find((g) => g.id === 'story_sprout')!;
  for (const f of finds.slice(0, 12)) {
    assert.ok(!sprout.open!(p));
    p = discover(p, f.id, 0).next;
    assert.equal(discover(p, f.id, 0).xp, 0);
  }
  assert.ok(sprout.open!(p));
  assert.equal(discover(p, 'nothing', 0).xp, 0);
});

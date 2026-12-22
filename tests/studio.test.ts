/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  completeStudio,
  bridges,
  circuit,
  crops,
  emptyScore,
  fits,
  followsMelody,
  grow,
  hasBand,
  hasBeat,
  melody,
  restoreStudio,
  studioInfo,
  swap,
  symmetry,
  tilesFor,
  worlds,
} from '../src/play/model';
import { wave } from '../src/play/wave';
import { createInitialGameState, ProgressManager } from '../src/systems/ProgressManager';
import { subjects } from '../src/valley/learning';

test('every world has three distinct studio activities in each map language', () => {
  assert.deepEqual(new Set(worlds), new Set(subjects));
  for (const lang of ['es', 'eu', 'en'] as const) {
    for (const id of subjects) {
      const names = studioInfo(lang)[id];
      assert.equal(new Set(names).size, 4);
      assert.ok(names.every(Boolean));
    }
  }
});
test('old saves keep their journey and start with an empty independent studio', () => {
  const game = createInitialGameState();
  game.pedagogical.totalPoints = 343;
  const { studio, ...old } = game.pedagogical;
  const before = Object.getOwnPropertyDescriptor(globalThis, 'window');
  try {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: { localStorage: { getItem: () => JSON.stringify({ ...game, pedagogical: old }) } },
    });
    const restored = ProgressManager.loadSync().pedagogical;
    assert.deepEqual(restored.studio, studio);
    assert.equal(restored.totalPoints, 343);
    assert.deepEqual(restored.journey, old.journey);
  } finally {
    if (before) Object.defineProperty(globalThis, 'window', before);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});
test('invalid tracks and badge masks cannot inject notes, invalid tempos or earned wins', () => {
  const song = emptyScore();
  song.tracks[0][15] = 4097;
  song.tracks[2][4] = 31;
  assert.deepEqual(restoreStudio({ badges: { ku: 8, bira: -1, arte: 3.5, doinu: 7 }, song }), {
    badges: { doinu: 7 },
    song,
  });
  for (const bpm of [-1, 0, 161, 80.5, NaN])
    assert.deepEqual(restoreStudio({ song: { ...song, bpm } }).song, emptyScore());
  song.tracks[2][4] = 32;
  assert.deepEqual(restoreStudio({ song }).song, emptyScore());
  song.tracks.pop();
  assert.deepEqual(restoreStudio({ song }).song, emptyScore());
});
test('a melody recovers after a false start and three tracks must intersect', () => {
  const sequence = [...melody.slice(0, 4), 2, ...melody].reduce<number[]>(followsMelody, []);
  assert.deepEqual(sequence, melody);
  const song = emptyScore();
  song.tracks[2].splice(8, 8, 1, 4, 2, 4, 5, 4, 6, 0);
  assert.equal(hasBeat(song.tracks[2]), true);
  song.tracks[2][12] = 6;
  assert.equal(hasBeat(song.tracks[2]), false);
  song.tracks[0].splice(0, 2, 1, 2);
  song.tracks[1].splice(0, 2, 2, 4);
  assert.equal(hasBand(song), false);
  song.tracks[2][0] = 1;
  assert.equal(hasBand(song), true);
});
test('WAV uses signed little-endian 16 bit PCM and clips without integer wrap', async () => {
  const data = await wave(Float32Array.from([-2, 0, 2]), 44100).arrayBuffer();
  const view = new DataView(data);
  assert.equal(new TextDecoder().decode(data.slice(8, 12)), 'WAVE');
  assert.equal(view.getUint32(24, true), 44100);
  assert.equal(view.getUint32(40, true), 6);
  assert.equal(view.getInt16(44, true), -32767);
  assert.equal(view.getInt16(48, true), 32767);
});
test('all switch positions conserve power and opening one parallel branch leaves the other unchanged', () => {
  for (let level = 0; level < 3; level++) {
    let solvable = false;
    for (const cells of [1, 2, 3])
      for (const a of [false, true])
        for (const b of [false, true]) {
          const { ia, ib, total, watts, V, solved } = circuit(level, cells, a, b);
          assert.equal(watts[0] + watts[1], V * total);
          if (!a) assert.equal(ia, 0);
          if (level === 1) assert.equal(ia, ib);
          if (level === 2) assert.equal(ib, circuit(2, cells, !a, b).ib);
          solvable ||= solved;
        }
    assert.ok(solvable);
  }
  assert.equal(circuit(1, 2, true, true).ia, 0.25);
  assert.equal(circuit(2, 2, false, true).solved, true);
});
test('each bridge has an exact solution with pieces on the teaching grid', () => {
  const solutions = [
    [6, 6],
    [4, 2, 6],
    [6, 1, 2, 3],
  ];
  bridges.forEach(({ pieces, ticks }, i) => {
    assert.ok(pieces.every((n) => Number.isInteger((n * ticks) / 12)));
    assert.ok(fits(i, solutions[i]));
    assert.ok(!fits(i, [...solutions[i], 1]));
    assert.ok(!fits(i, [4, 4, 4]));
  });
});
test('all plants have achievable water and light ranges with distinct feedback', () => {
  crops.forEach(({ sun, range: [lo, hi] }, i) => {
    for (let water = lo; water <= hi; water++) {
      const next = grow(i, sun, water);
      assert.equal(next.issue, 'ok');
      assert.ok(next.water >= 0 && next.water < water);
    }
    assert.equal(grow(i, sun, lo - 1).issue, 'dry');
    assert.equal(grow(i, sun, hi + 1).issue, 'wet');
    assert.notEqual(grow(i, 2, lo).issue, 'ok');
  });
});
test('each history mosaic starts scrambled, is reversible and can be completed by swaps', () => {
  for (let i = 0; i < 3; i++) {
    const initial = tilesFor(i);
    assert.ok(initial.every((v, n) => v !== n));
    assert.deepEqual(swap(swap(initial, 0, 2), 2, 0), initial);
    const sorted = initial.reduce((row, _, n) => swap(row, n, row.indexOf(n)), initial);
    assert.deepEqual(
      sorted,
      initial.map((_, n) => n),
    );
  }
});
test('mirror doubles each set of rotations with no duplicate transforms', () => {
  for (const turns of [1, 3, 4, 6]) {
    assert.equal(new Set(symmetry(turns, false)).size, turns);
    assert.equal(new Set(symmetry(turns, true)).size, turns * 2);
  }
});

test('the 21 badges pay once, independently of story stars and completed reviews', () => {
  const initial = createInitialGameState().pedagogical;
  let p = initial;
  for (const world of worlds) {
    for (const i of [1, 2, 0]) {
      p = completeStudio(p, world, i);
      assert.equal(completeStudio(p, world, i), p);
    }
    assert.equal(p.studio.badges[world], 7);
  }
  assert.equal(p.totalPoints, initial.totalPoints + 315);
  assert.equal(p.journey, initial.journey);
  assert.equal(p.studio.song, initial.studio.song);
  assert.equal(completeStudio(p, 'bira', 6), p);
});

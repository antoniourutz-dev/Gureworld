import { useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import type { WorldRuntimeState } from '../../world/RuntimeBridge';
import { stageY } from '../../grand/stage';
import { ship, whereAt, wide } from '../ship';
import { past, tellPast } from '../store';
import { book, bookPalette, Built, cask, crate, cyl, Flame, glow, hoop, mat, once, orb, Parts, PI, rbox, Sheet, slow, stool, table, turned, write, type P3, type Palette } from './Kit';

/** The Victoria, whole: hold, decks, castles, cabin, rigging and the sea around. The bow points to +x. */
export const pal = once(
  (): Palette => ({
    deck: mat('planks', '#b98a58'),
    low: mat('planks', '#8d6844'),
    hull: mat('planks', '#7a4f30', { both: true }),
    skin: mat('planks', '#8a5b38', { both: true }),
    wood: mat('wood', '#8a5a36'),
    dark: mat('wood', '#4f3423'),
    rope: mat('cloth', '#c9ab78'),
    tar: mat('cloth', '#4a3a2c'),
    iron: mat('metal', '#474d52', { rough: 0.55 }),
    brass: mat('metal', '#dba84a'),
    sack: mat('cloth', '#b9996a'),
    clove: mat('plain', '#4a2417'),
    bread: mat('plain', '#c08a4c'),
    red: mat('plain', '#a8322a'),
    paint: mat('wood', '#a33a2c'),
    gold: mat('wood', '#d9a441'),
    glass: mat('gloss', '#dff0f2'),
    sand: mat('plain', '#d9b878'),
    stone: mat('rock', '#8b8a84'),
    brick: mat('brick', '#a85a3c'),
    blanket: mat('cloth', '#35587a'),
    linen: mat('cloth', '#efe6d0'),
    cloth: mat('cloth', '#e8dcc0', { both: true }),
    sail: mat('cloth', '#efe4c9', { both: true, glow: '#5a5038', power: 0.3 }),
    coal: mat('rock', '#231d1a', { glow: '#ff5a1a', power: 0.5 }),
    ...bookPalette(),
  }),
);
/** Speed of the ship, from the sail to the sea. */
export const live = { speed: 3 };
const { castle: C, stern, bow, beam, high, hold } = ship;
const keel = -3.4;
/** Half width of the hull at a height: it narrows towards the keel, and more at the bow. */
const half = (x: number, y: number) => {
  const k = y < 0 ? y / keel : 0;
  return wide(x) * (y < 0 ? 1 - (0.14 + 0.4 * Math.max(0, (x - 6) / 7.6)) * k * k : 1 - 0.022 * y);
};
/** One strake of the side, from x0 to x1 and from y0 to y1. */
export function plate(s: number, x0: number, x1: number, y0: number, y1: number, out = 0) {
  const n = Math.max(2, Math.round((x1 - x0) / 0.5)),
    m = Math.max(1, Math.round((y1 - y0) / 0.55)),
    p: number[] = [],
    idx: number[] = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) {
      const x = x0 + ((x1 - x0) * i) / n,
        y = y0 + ((y1 - y0) * j) / m;
      p.push(x, y, s * (half(x, y) + out));
    }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = i * (m + 1) + j,
        b = a + m + 1;
      idx.push(...(s > 0 ? [a, b, a + 1, b, b + 1, a + 1] : [a, a + 1, b, b, a + 1, b + 1]));
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/** A line that follows the side of the ship. */
export const line = (s: number, x0: number, x1: number, y: (x: number) => number, out = 0, n = 14): P3[] => Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [x, y(x), s * (half(x, y(x)) + out)] as const; });
const top = high + 0.95;
const side = (s: number) => {
  const p = new Parts<string>();
  p.add('hull', plate(s, stern, bow, keel, -0.05)).add('skin', plate(s, -C, C, -0.05, 1.05)).add('skin', plate(s, stern, -C, -0.05, top)).add('skin', plate(s, C, bow, -0.05, top));
  // Thick planks along the side, and the rails on top
  for (const [y, r] of [[-0.25, 0.1], [-1.05, 0.085], [-1.9, 0.075]] as const) p.tube('dark', line(s, stern, bow - 0.1, () => y, 0.03, 22), r, 6, 2);
  for (const [a, b] of [[stern, -C], [C, bow - 0.15]] as const) {
    p.tube('dark', line(s, a, b, () => top, 0.02), 0.09, 7, 2).tube('paint', line(s, a, b, () => high - 0.1, 0.05), 0.075, 6, 2).tube('gold', line(s, a, b, () => high + 0.42, 0.04), 0.035, 6, 2);
    p.tube('dark', line(s, a, b, () => 1.05, 0.03), 0.07, 6, 2);
  }
  p.tube('dark', line(s, -C, C, () => 1.08, 0), 0.1, 8, 2);
  for (const q of [-C, C]) p.add('dark', rbox(0.24, top + 0.15, 0.24, 0.04), [q, top / 2, s * half(q, 1)]);
  for (let i = 0; i < 11; i++) { const x = -7.1 + i * 1.42; p.add('wood', rbox(0.13, 1.02, 0.14, 0.02), [x, 0.5, s * (half(x, 0) - 0.1)]); }
  // Ribs of the hold
  for (let i = 0; i < 14; i++) { const x = -7.2 + i * 1.11; p.tube('dark', [0, -0.7, -1.4, -2.1, -2.75].map((y) => [x, y, s * (half(x, y) - 0.07)] as const), 0.075, 6, 3); }
  p.tube('wood', line(s, -7.4, 7.4, () => -0.35, -0.2), 0.1, 6, 2);
  // Two small guns look out of their ports
  for (const x of [-6.0, 6.2]) p.add('dark', rbox(0.62, 0.52, 0.06, 0.02), [x, 0.5, s * (half(x, 0.5) + 0.03)]).add('paint', rbox(0.62, 0.05, 0.5, 0.02), [x, 0.83, s * (half(x, 0.5) + 0.26)], [s * -0.25, 0, 0]).bar('iron', [x, 0.5, s * (half(x, 0.5) - 0.2)], [x, 0.52, s * (half(x, 0.5) + 0.42)], 0.1, 0.085, 14);
  // Shrouds with ratlines, up to the crow's nest and to the other masts
  for (const [foot, x, y, z, base, n] of [[-1.1, 0.02, ship.nest.y - 0.15, 1.12, 1.08, 15], [8.7, 9.6, 6.4, 0.25, top, 8], [-11.5, -10.6, 6.2, 0.2, top, 8]] as const) {
    const at = (i: number): P3 => { const q = foot + i * 0.62; return [q, base, s * (half(q, base) + 0.1)]; },
      tip: P3 = [x, y, s * z],
      mid = (i: number, t: number): P3 => { const a = at(i); return [a[0] + (tip[0] - a[0]) * t, a[1] + (tip[1] - a[1]) * t, a[2] + (tip[2] - a[2]) * t]; };
    for (let i = 0; i < 4; i++) p.bar('tar', at(i), tip, 0.018, 0.014, 5).add('dark', orb(0.07), at(i), [0, 0, 0], [1, 1, 0.5]);
    for (let k = 1; k < n; k++) p.bar('rope', mid(0, k / (n + 0.6)), mid(3, k / (n + 0.6)), 0.01, 0.01, 4);
  }
  return p.done();
};
const sides = once(() => [side(-1), side(1)] as const);
/** A deck between two points of the ship, with an opening for the stairs if there is one. */
function planks(x0: number, x1: number, y: number, hole?: [number, number, number, number], inset = 0.02) {
  const s = new T.Shape(),
    n = 16,
    at = (i: number) => x0 + ((x1 - x0) * i) / n;
  s.moveTo(x0, -(half(x0, y) - inset));
  for (let i = 1; i <= n; i++) s.lineTo(at(i), -(half(at(i), y) - inset));
  for (let i = n; i >= 0; i--) s.lineTo(at(i), half(at(i), y) - inset);
  if (hole) {
    const [a, b, c, d] = hole,
      h = new T.Path();
    h.moveTo(a, -c).lineTo(b, -c).lineTo(b, -d).lineTo(a, -d).closePath();
    s.holes.push(h);
  }
  return new T.ShapeGeometry(s, 1).rotateX(-PI / 2).translate(0, y, 0);
}
type Flight = { from: number; to: number; z: readonly [number, number] };
function steps(p: Parts<string>, s: Flight, y0: number, y1: number, rails = true) {
  const n = Math.round(Math.abs(y1 - y0) / 0.235),
    w = s.z[1] - s.z[0] - 0.1,
    m = (s.z[0] + s.z[1]) / 2,
    run = s.to - s.from;
  for (let i = 0; i < n; i++) p.add('wood', rbox(Math.abs(run) / n + 0.07, 0.06, w, 0.012), [s.from + (run * (i + 0.5)) / n, y0 + ((y1 - y0) * (i + 1)) / n - (y1 > y0 ? 0.03 : 0.2), m]);
  for (const z of [s.z[0] + 0.03, s.z[1] - 0.03]) {
    p.bar('dark', [s.from, y0 - 0.12, z], [s.to, y1 - 0.12, z], 0.07, 0.07, 6);
    if (rails) {
      p.bar('dark', [s.from, y0 + 0.9, z], [s.to, y1 + 0.9, z], 0.035, 0.035, 8);
      for (const k of [0.03, 0.5, 0.97]) p.bar('wood', [s.from + run * k, y0 + (y1 - y0) * k - 0.1, z], [s.from + run * k, y0 + (y1 - y0) * k + 0.9, z], 0.03, 0.03, 8);
    }
  }
}
const down = ship.down,
  mainDeck = once(() => {
    const p = new Parts<string>();
    p.add('deck', planks(-C, C, 0, [down.to, down.from, down.z[0], down.z[1]]));
    // Rim and rail of the hatch
    for (const z of down.z) p.add('dark', rbox(down.from - down.to, 0.14, 0.1, 0.02), [(down.from + down.to) / 2, 0.06, z]).bar('dark', [down.to, 0.92, z], [down.from - 0.1, 0.92, z], 0.032, 0.032, 8);
    p.add('dark', rbox(0.1, 0.14, down.z[1] - down.z[0], 0.02), [down.to, 0.06, (down.z[0] + down.z[1]) / 2]).bar('dark', [down.to, 0.92, down.z[0]], [down.to, 0.92, down.z[1]], 0.032, 0.032, 8);
    for (const [x, z] of [[down.to, down.z[0]], [down.to, down.z[1]], [(down.from + down.to) / 2, down.z[0]], [(down.from + down.to) / 2, down.z[1]], [down.from - 0.1, down.z[0]], [down.from - 0.1, down.z[1]]] as const) p.bar('wood', [x, 0, z], [x, 0.94, z], 0.032, 0.032, 8);
    steps(p, ship.aft, 0, high);
    steps(p, ship.fore, 0, high);
    // Cargo hatch with its grating, and the capstan
    p.add('dark', rbox(1.7, 0.16, 1.4, 0.03), [2.4, 0.08, -2.9]);
    for (let i = 0; i < 6; i++) p.add('wood', rbox(1.5, 0.05, 0.06, 0.01), [2.4, 0.18, -3.42 + i * 0.21]).add('wood', rbox(0.06, 0.05, 1.2, 0.01), [1.8 + i * 0.24, 0.19, -2.9]);
    crate(p, 'wood', [2.6, 0, -3.95], 0.8, 0.9, 0.55, 0);
    cask(p, 'wood', 'iron', [6.9, 0, -3.9], 0.34, 0.9);
    cask(p, 'wood', 'iron', [6.2, 0, -4.1], 0.3, 0.72);
    crate(p, 'wood', [6.9, 0, 2.6], 0.7, 0.6, 0.7, -0.2);
    cask(p, 'wood', 'iron', [-6.9, 0, -3.9], 0.36, 0.95);
    for (const [x, z] of [[-3.9, -4.0], [4.4, -3.95], [1.2, -4.05], [3.6, 4.0]] as const) for (let i = 0; i < 5; i++) p.add('rope', hoop(0.3 - (i % 2) * 0.035, 0.035), [x, 0.04 + i * 0.055, z], [PI / 2, 0, 0]);
    // Bucket and a line of washing: eighteen men live here
    p.add('wood', turned([[0, 0], [0.13, 0], [0.17, 0.26], [0.155, 0.26], [0.12, 0.03], [0, 0.03]], 18), [-3.3, 0, 4.0]).add('iron', hoop(0.165, 0.01, PI), [-3.3, 0.25, 4.0]);
    return p.done();
  }),
  pump = once(() => {
    const p = new Parts<string>();
    p.add('wood', cyl(0.16, 3.6, 0.15, 14), [-2.9, -0.95, -3.7]).add('dark', hoop(0.165, 0.025), [-2.9, 0.75, -3.7], [PI / 2, 0, 0]).add('dark', hoop(0.165, 0.025), [-2.9, 0.15, -3.7], [PI / 2, 0, 0]).add('wood', rbox(0.34, 0.1, 0.12, 0.02), [-2.66, 0.45, -3.7]);
    return p.done();
  }),
  lever = once(() => new Parts<string>().bar('wood', [-0.25, 0.05, 0], [1.1, -0.12, 0], 0.045, 0.035).bar('iron', [-0.2, 0.05, 0], [-0.2, -0.5, 0], 0.018).done());
/** The wall of a castle, with its open door, and the rail above it. `s` is the side: -1 aft, 1 fore. */
const wall = (s: number) => {
  const p = new Parts<string>(),
    x = s * C,
    w = half(x, 1),
    d = ship.doorway;
  for (const [a, b] of [[-w, -d], [d, w]] as const) p.add('skin', rbox(0.12, high, b - a, 0.02), [x, high / 2, (a + b) / 2]);
  p.add('skin', rbox(0.12, 0.35, d * 2, 0.02), [x, high - 0.17, 0]).add('paint', rbox(0.2, 0.16, w * 2, 0.03), [x, high + 0.02, 0]).add('gold', rbox(0.24, 0.05, w * 2, 0.015), [x, high - 0.1, 0]);
  for (const z of [-d, d]) p.add('dark', rbox(0.2, 2.02, 0.12, 0.02), [x, 1, z]);
  // The door stands open against the wall
  p.add('wood', rbox(0.07, 1.92, d * 1.9, 0.02), [x + s * 0.14, 0.97, -d * 2.02]);
  for (const y of [0.5, 1.45]) p.add('iron', rbox(0.03, 0.07, d * 1.5, 0.01), [x - s * 0.0 + s * 0.19, y, -d * 2.0]);
  for (let i = 0; i < 9; i++) { const z = -w + 0.5 + (i * (w + 3.1)) / 9; p.add('wood', turned([[0.05, 0], [0.035, 0.1], [0.06, 0.3], [0.03, 0.55], [0.05, 0.8]], 10), [x, high + 0.08, z]); }
  p.add('dark', rbox(0.13, 0.09, w + 3.4, 0.03), [x, high + 0.92, (3.4 - w) / 2]);
  return p.done();
};
const walls = once(() => [wall(-1), wall(1)] as const);
const roofs = once(() => {
  const a = new Parts<string>().add('deck', planks(stern, -C, high)),
    f = new Parts<string>().add('deck', planks(C, bow - 0.2, high));
  // Mizzen mast with its slanting yard and triangular sail
  const mast = (p: Parts<string>, x: number, h: number, r: number) => p.add('wood', cyl(r, h - 0.0, r * 0.62, 18), [x, h / 2, 0]).add('dark', hoop(r + 0.03, 0.04), [x, high + 0.1, 0], [PI / 2, 0, 0]);
  mast(a, -10.6, 7.6, 0.15);
  a.bar('wood', [-7.6, 3.5, 0.25], [-13.9, 8.6, 0.25], 0.075, 0.05);
  const tri = new T.BufferGeometry(),
    v: number[] = [],
    ix: number[] = [],
    N = 10;
  for (let i = 0; i <= N; i++)
    for (let j = 0; j <= N - i; j++) {
      const u = i / N,
        w = j / N,
        q = 1 - u - w,
        bag = 1.1 * Math.sqrt(Math.max(0, u * w * q)) * 3;
      v.push(-7.8 * q - 13.6 * u - 13.2 * w, 3.55 * q + 8.3 * u + 3.75 * w, 0.25 + bag);
    }
  const id = (i: number, j: number) => { let k = 0; for (let a = 0; a < i; a++) k += N - a + 1; return k + j; };
  for (let i = 0; i < N; i++) for (let j = 0; j < N - i; j++) { ix.push(id(i, j), id(i + 1, j), id(i, j + 1)); if (j < N - i - 1) ix.push(id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)); }
  tri.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  tri.setIndex(ix);
  tri.computeVertexNormals();
  a.add('sail', tri);
  a.bar('rope', [-13.2, 3.75, 0.25], [-13.9, top, 0.1], 0.016, 0.016, 5);
  // Lantern of the stern, a chest to sit on and hens for the sick
  a.bar('iron', [stern + 0.1, top - 0.3, 0], [stern - 0.35, top + 0.65, 0], 0.03).add('brass', turned([[0.05, 0], [0.24, 0.08], [0.3, 0.16], [0.3, 0.2]], 8), [stern - 0.35, top + 0.6, 0]).add('brass', turned([[0.31, 0], [0.33, 0.04], [0.12, 0.26], [0.05, 0.3], [0.07, 0.36], [0, 0.42]], 8), [stern - 0.35, top + 1.3, 0]);
  for (let i = 0; i < 8; i++) a.bar('brass', [stern - 0.35 + Math.cos(i * 0.785) * 0.29, top + 0.78, Math.sin(i * 0.785) * 0.29], [stern - 0.35 + Math.cos(i * 0.785) * 0.3, top + 1.32, Math.sin(i * 0.785) * 0.3], 0.014, 0.014, 5);
  crate(a, 'wood', [-12.6, high, -2.9], 1.3, 0.55, 0.7, 0.08);
  for (let i = 0; i < 9; i++) a.bar('wood', [-9.2 + i * 0.14, high, -3.65], [-9.2 + i * 0.14, high + 0.55, -3.65], 0.014, 0.014, 5);
  a.add('wood', rbox(1.3, 0.05, 0.62, 0.01), [-8.65, high + 0.57, -3.9]).add('wood', rbox(1.3, 0.05, 0.62, 0.01), [-8.65, high + 0.03, -3.9]);
  // Foremast with its square sail, the bowsprit and the anchors
  mast(f, 9.6, 7.9, 0.17);
  f.bar('wood', [9.75, 7.2, -2.5], [9.75, 7.2, 2.5], 0.075, 0.075);
  const sq = new T.PlaneGeometry(4.6, 2.7, 14, 8).rotateY(PI / 2),
    q = sq.getAttribute('position') as T.BufferAttribute;
  for (let i = 0; i < q.count; i++) { const y = q.getY(i) / 1.35, z = q.getZ(i) / 2.3; q.setX(i, (1 - z * z) * (0.35 + 0.65 * (1 - y * y)) * 0.75); }
  sq.computeVertexNormals();
  f.add('sail', sq, [9.8, 5.78, 0]);
  for (const s of [-1, 1]) f.bar('rope', [9.85, 4.45, s * 2.3], [8.0, top, s * 3.9], 0.014, 0.014, 5);
  f.bar('wood', [11.4, top - 0.55, 0], [18.6, top + 2.2, 0], 0.17, 0.08, 12).bar('tar', [18.2, top + 2.05, 0], [9.6, 7.4, 0], 0.02, 0.02, 5).bar('tar', [13.6, top + 0.3, 0], [0.1, 9.0, 0], 0.02, 0.02, 5);
  f.add('linen', new T.CapsuleGeometry(0.11, 2.3, 5, 10), [16.4, top + 1.2, 0], [PI / 2, 0, 0]);
  for (const s of [-1, 1]) {
    // Ring, shank, stock and flukes
    const z = s * 1.15;
    f.bar('iron', [10.5, high + 0.12, z], [12.1, high + 0.2, z * 0.86], 0.05).bar('wood', [10.55, high + 0.13, z - 0.55], [10.55, high + 0.13, z + 0.55], 0.065, 0.065).add('iron', hoop(0.12, 0.02), [10.3, high + 0.12, z], [0, 0, 0]);
    f.tube('iron', [[11.75, high + 0.16, z - 0.62], [12.1, high + 0.12, z - 0.3], [12.2, high + 0.18, z * 0.86], [12.1, high + 0.12, z + 0.3], [11.75, high + 0.16, z + 0.62]], 0.045, 8, 5);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) f.add('rope', hoop(0.42 - (i % 2) * 0.05, 0.05), [8.7, high + 0.05 + i * 0.07, s * 2.9], [PI / 2, 0, 0]);
  return [a.done(), f.done()] as const;
});
const mainmast = once(() => {
  const p = new Parts<string>();
  p.add('wood', cyl(0.24, 12.1, 0.12, 20), [0, 3.35, 0]).add('dark', turned([[0.34, 0], [0.36, 0.1], [0.28, 0.2], [0.26, 0.3]], 22), [0, 0, 0]);
  for (const y of [1.6, 2.9, 4.4, 6.1]) p.add('iron', cyl(0.235 - y * 0.008, 0.07), [0, y, 0]);
  // The crow's nest: a floor of planks and a rail of staves
  const r = ship.nest.r + 0.1,
    y = ship.nest.y;
  p.add('wood', turned([[0.16, -0.5], [r * 0.7, -0.12], [r, -0.06], [r, 0], [0, 0]], 30), [0, y, 0]).add('dark', hoop(r, 0.05), [0, y, 0], [PI / 2, 0, 0]).add('dark', hoop(r + 0.07, 0.05), [0, y + 0.92, 0], [PI / 2, 0, 0]).add('dark', hoop(r + 0.05, 0.03), [0, y + 0.5, 0], [PI / 2, 0, 0]);
  for (let i = 0; i < 22; i++) { const a = (i / 22) * PI * 2; p.bar('wood', [Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * (r + 0.07), y + 0.93, Math.sin(a) * (r + 0.07)], 0.026, 0.026, 6); }
  return p.done();
});
const transom = once(() => {
  const p = new Parts<string>(),
    s = new T.Shape(),
    n = 10,
    at = (i: number) => -3.2 + ((top + 3.2) * i) / n;
  s.moveTo(-half(stern, at(0)) * 0.72, at(0));
  for (let i = 1; i <= n; i++) s.lineTo(-half(stern, at(i)), at(i));
  for (let i = n; i >= 0; i--) s.lineTo(half(stern, at(i)) * (i ? 1 : 0.72), at(i));
  p.add('hull', new T.ShapeGeometry(s).rotateY(-PI / 2), [stern, 0, 0]);
  for (const y of [-0.25, 1.05, high]) p.add(y === high ? 'paint' : 'dark', rbox(0.16, 0.16, half(stern, y) * 2, 0.03), [stern - 0.04, y, 0]);
  for (const z of [-1.7, 1.7]) {
    p.add('glass', new T.PlaneGeometry(0.9, 0.75).rotateY(PI / 2), [stern + 0.05, 1.6, z]);
    for (const x of [stern - 0.03, stern + 0.07]) { p.add('dark', rbox(0.06, 0.95, 0.09, 0.02), [x, 1.6, z - 0.48]).add('dark', rbox(0.06, 0.95, 0.09, 0.02), [x, 1.6, z + 0.48]).add('dark', rbox(0.06, 0.09, 1.05, 0.02), [x, 2.02, z]).add('dark', rbox(0.06, 0.09, 1.05, 0.02), [x, 1.18, z]).add('dark', rbox(0.05, 0.85, 0.04, 0.01), [x, 1.6, z]); }
  }
  // Rudder
  p.add('hull', rbox(0.75, 4.4, 0.16, 0.03), [stern - 0.42, -1.5, 0]);
  for (const y of [-2.6, -1.2, 0.2]) p.add('iron', rbox(0.95, 0.09, 0.2, 0.02), [stern - 0.35, y, 0]);
  return p.done();
});
const stem = once(() => new Parts<string>().tube('dark', [[bow - 2.3, keel, 0], [bow - 0.7, -2.2, 0], [bow - 0.05, 0, 0], [bow + 0.05, top + 0.2, 0]], 0.16, 8, 6).add('skin', rbox(0.5, top + 0.1, wide(bow) * 1.9, 0.1), [bow - 0.2, top / 2, 0]).done());
// ---- Inside
const cabin = once(() => {
  const p = new Parts<string>();
  p.add('deck', planks(stern, -C, 0));
  // Tiller, held by two tackles, and the compass in its box
  p.bar('wood', [stern - 0.1, 1.05, 0], [-11.5, 1.0, 0], 0.11, 0.07).add('dark', orb(0.085), [-11.5, 1.0, 0]);
  for (const s of [-1, 1]) p.bar('rope', [-11.8, 1.0, 0], [-12.4, 0.9, s * 2.9], 0.018, 0.018, 5).add('dark', orb(0.07), [-12.4, 0.9, s * 2.9]);
  p.add('dark', rbox(0.5, 0.95, 0.42, 0.03), [-9.5, 0.47, 1.05]).add('brass', cyl(0.15, 0.05, 0.15, 26), [-9.5, 0.97, 1.05]).add('linen', cyl(0.13, 0.055, 0.13, 26), [-9.5, 0.972, 1.05]).add('red', rbox(0.2, 0.01, 0.02, 0.003), [-9.5, 1.005, 1.05], [0, 0.6, 0]);
  // Captain's bunk, with its chest
  p.add('wood', rbox(2.1, 0.45, 0.95, 0.03), [-11.6, 0.23, 3.55]).add('linen', rbox(2.0, 0.16, 0.86, 0.07), [-11.6, 0.53, 3.55]).add('blanket', rbox(1.35, 0.1, 0.9, 0.05), [-11.3, 0.62, 3.55]).add('linen', rbox(0.4, 0.14, 0.62, 0.07), [-12.35, 0.67, 3.55]).add('wood', rbox(0.08, 0.9, 0.95, 0.02), [-12.68, 0.45, 3.55]);
  p.add('dark', rbox(0.95, 0.42, 0.55, 0.03), [-9.5, 0.21, 3.7]).add('dark', cyl(0.275, 0.95, 0.275, 20), [-9.5, 0.42, 3.7], [0, 0, PI / 2], [0.55, 1, 1]).add('iron', rbox(0.05, 0.6, 0.58, 0.01), [-9.8, 0.3, 3.7]).add('iron', rbox(0.05, 0.6, 0.58, 0.01), [-9.2, 0.3, 3.7]).add('brass', rbox(0.12, 0.14, 0.03, 0.01), [-9.5, 0.42, 3.42]);
  table(p, 'wood', [-10.7, -3.45], 2.1, 0.95, 0.78, { round: true });
  stool(p, 'wood', -10.2, -2.75, 0.46);
  book(p, 'bookB', [-11.5, 0.78, -3.55], 0.3, 1.1);
  p.add('brass', turned([[0.06, 0], [0.07, 0.01], [0.02, 0.03], [0.018, 0.1], [0.03, 0.12]], 16), [-9.85, 0.78, -3.7]).add('linen', cyl(0.018, 0.12), [-9.85, 0.95, -3.7]);
  // Coat and sword on the wall
  p.add('bookB', rbox(0.5, 0.95, 0.12, 0.06), [-8.6, 1.3, -half(-8.6, 1.3) + 0.14]).bar('iron', [-9.3, 0.8, -half(-9.3, 1) + 0.1], [-9.15, 1.7, -half(-9.2, 1) + 0.1], 0.018);
  return p.done();
});
const galley = once(() => {
  const p = new Parts<string>();
  p.add('deck', planks(C, bow - 0.3, 0));
  // The stove: bricks and sand, so the ship does not catch fire
  p.add('brick', rbox(1.3, 0.5, 0.95, 0.03), [11.1, 0.25, 1.55]).add('sand', rbox(1.1, 0.06, 0.75, 0.02), [11.1, 0.51, 1.55]).add('iron', hoop(0.34, 0.02), [11.1, 0.82, 1.55], [PI / 2, 0, 0]);
  for (let i = 0; i < 3; i++) p.bar('iron', [11.1 + Math.cos(i * 2.1) * 0.34, 0.82, 1.55 + Math.sin(i * 2.1) * 0.34], [11.1 + Math.cos(i * 2.1) * 0.42, 0.5, 1.55 + Math.sin(i * 2.1) * 0.42], 0.018);
  for (let i = 0; i < 12; i++) p.add('coal', new T.IcosahedronGeometry(0.06, 0), [11.1 + Math.cos(i * 2.4) * 0.05 * Math.sqrt(i + 1), 0.56, 1.55 + Math.sin(i * 2.4) * 0.05 * Math.sqrt(i + 1)], [i, i, 0]);
  p.add('iron', turned([[0, 0], [0.2, 0.02], [0.3, 0.14], [0.31, 0.3], [0.27, 0.36], [0.25, 0.34], [0.27, 0.28], [0.25, 0.14], [0, 0.05]], 26), [11.1, 0.82, 1.55]).add('bread', cyl(0.255, 0.02), [11.1, 1.06, 1.55]).bar('wood', [11.2, 1.0, 1.6], [11.42, 1.5, 1.75], 0.014);
  table(p, 'wood', [9.9, -2.95], 1.5, 0.75, 0.74);
  stool(p, 'wood', 9.3, -2.25, 0.44);
  p.add('dark', turned([[0, 0], [0.07, 0], [0.075, 0.12], [0.065, 0.12], [0.06, 0.02], [0, 0.02]], 16), [10.35, 0.74, -2.8]);
  // Mats and chests of the sailors, rolled sails
  for (const [x, z, t] of [[8.9, 3.3, 0.1], [9.9, 3.1, 0.25]] as const) p.add('sack', rbox(0.75, 0.07, 1.5, 0.03), [x, 0.04, z - 0.35], [0, t, 0]).add('blanket', new T.CapsuleGeometry(0.11, 0.5, 5, 10), [x + 0.1, 0.17, z + 0.1], [0, t, PI / 2]);
  for (let i = 0; i < 3; i++) p.add('linen', new T.CapsuleGeometry(0.17, 1.9, 6, 12), [8.5 + i * 0.16, 0.18 + (i === 1 ? 0.3 : 0), -3.45 + (i - 1) * 0.3], [0, 0.15, PI / 2]);
  cask(p, 'wood', 'iron', [11.9, 0, -1.6], 0.3, 0.75);
  for (let i = 0; i < 7; i++) p.add('tar', hoop(0.42 - (i % 2) * 0.05, 0.055), [12.1, 0.06 + i * 0.09, 0.1], [PI / 2, 0, 0]);
  return p.done();
});
const below = once(() => {
  const p = new Parts<string>();
  p.add('low', planks(-7.7, 7.7, hold, undefined, 0.05));
  for (const s of [-1, 1]) p.add('hull', rbox(0.14, -hold + 0.05, half(s * 7.7, -1.5) * 2, 0.02), [s * 7.7, hold / 2, 0]);
  p.add('dark', rbox(15, 0.22, 0.4, 0.04), [0, hold + 0.1, 0]).add('dark', rbox(1.3, 0.3, 0.8, 0.05), [0, hold + 0.15, 0]);
  steps(p, down, 0, hold);
  // Water casks on both sides, sacks of cloves, crates
  for (let i = 0; i < 7; i++) cask(p, 'wood', 'iron', [0.2 + i * 1.02, hold, 3.85], 0.45, 1.15);
  for (let i = 0; i < 4; i++) cask(p, 'wood', 'iron', [0.75 + i * 1.02, hold + 1.15, 4.0], 0.36, 0.85);
  const bag = [[0, 0], [0.33, 0.02], [0.42, 0.2], [0.38, 0.46], [0.3, 0.6], [0.34, 0.64], [0.28, 0.62], [0.22, 0.54], [0, 0.53]] as const;
  for (let i = 0; i < 13; i++) { const row = Math.floor(i / 7), k = i % 7; p.add('sack', turned(bag, 20), [1.3 + k * 0.84 + row * 0.42, hold + row * 0.52, -3.75 - (k % 2) * 0.16], [0, i * 1.7, (i % 3) * 0.05 - 0.05], [1, 0.94, 1]); }
  p.add('sack', turned(bag, 22), [3.0, hold, -3.0]);
  for (let i = 0; i < 90; i++) p.add('clove', i % 3 ? new T.ConeGeometry(0.014, 0.07, 5) : orb(0.02), [3.0 + Math.cos(i * 2.4) * 0.026 * Math.sqrt(i), hold + 0.56 + (i % 5) * 0.008, -3.0 + Math.sin(i * 2.4) * 0.026 * Math.sqrt(i)], [i, i * 2, 0]);
  crate(p, 'wood', [-6.3, hold, -3.3], 1.1, 0.95, 0.9, 0.06);
  crate(p, 'wood', [-5.2, hold, -3.5], 0.85, 0.7, 0.8, -0.1);
  crate(p, 'wood', [-6.2, hold + 0.95, -3.35], 0.75, 0.6, 0.65, 0.2);
  // Ballast: stones from the river, between the ribs
  for (let i = 0; i < 64; i++) { const x = -4.1 + ((i * 0.618) % 1) * 4.6, r = 0.13 + ((i * 7) % 5) * 0.03; p.add('stone', new T.IcosahedronGeometry(r, 1), [x, hold + r * 0.6 + (i % 4) * 0.1, -3.2 - ((i * 0.37) % 1) * 1.0], [i, i * 1.3, 0], [1.25, 0.8, 1]); }
  for (let i = 0; i < 6; i++) p.add('rope', hoop(0.44 - (i % 2) * 0.05, 0.05), [-6.6, hold + 0.05 + i * 0.08, 0.7], [PI / 2, 0, 0]);
  p.add('linen', new T.CapsuleGeometry(0.2, 2.4, 6, 12), [6.6, hold + 0.22, -0.6], [0, 1.45, PI / 2]).add('linen', new T.CapsuleGeometry(0.2, 2.2, 6, 12), [7.0, hold + 0.22, -0.5], [0, 1.6, PI / 2]);
  return p.done();
});
const rat = once(() => new Parts<string>().add('tar', orb(0.07), [0, 0.07, 0], [0, 0, 0], [1.7, 0.95, 0.95]).add('tar', orb(0.045), [0.13, 0.085, 0], [0, 0, 0], [1.3, 0.9, 0.9]).add('tar', orb(0.018), [0.11, 0.125, 0.03]).add('tar', orb(0.018), [0.11, 0.125, -0.03]).tube('rope', [[-0.11, 0.06, 0], [-0.2, 0.04, 0.03], [-0.3, 0.05, -0.02]], 0.008, 5, 4).done());
const skiff = once(() => {
  const p = new Parts<string>(),
    g = new T.SphereGeometry(1, 24, 12, 0, PI * 2, PI / 2, PI / 2);
  p.add('hull', g, [0, 0.45, 0], [0, 0, 0], [2.1, 0.7, 0.8]).add('dark', new T.TorusGeometry(1, 0.05, 8, 40).rotateX(PI / 2), [0, 0.45, 0], [0, 0, 0], [2.1, 1, 0.8]);
  for (const x of [-0.8, 0, 0.8]) p.add('wood', rbox(0.25, 0.05, 1.35 - Math.abs(x) * 0.3, 0.01), [x, 0.36, 0]);
  return p.bar('rope', [1.9, 0.5, 0], [5.0, 2.2, -0.6], 0.016, 0.016, 5).done();
});
const dolphin = once(() => {
  const p = new Parts<string>();
  p.add('bookB', orb(0.3), [0, 0, 0], [0, 0, 0], [2.5, 0.85, 0.8]).add('linen', orb(0.27), [0.05, -0.06, 0], [0, 0, 0], [2.2, 0.7, 0.72]).add('bookB', new T.ConeGeometry(0.09, 0.34, 10), [0.82, -0.03, 0], [0, 0, -PI / 2]);
  p.add('bookB', new T.ConeGeometry(0.13, 0.36, 4), [-0.1, 0.32, 0], [0, 0, 0.5], [1, 1, 0.25]);
  for (const s of [-1, 1]) p.add('bookB', new T.ConeGeometry(0.1, 0.4, 4), [-0.86, 0, s * 0.16], [s * PI / 2, 0, 0.6], [1, 1, 0.25]).add('bookB', new T.ConeGeometry(0.08, 0.34, 4), [0.3, -0.16, s * 0.28], [s * 2.1, 0, -0.5], [1, 1, 0.3]);
  return p.done();
});
const seaMat = () =>
  new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, run: { value: 0 }, go: { value: 1 } },
    vertexShader: `uniform float t, run; varying vec3 w; varying vec2 o; varying float d;
      float s(vec2 p){ return sin(p.x * 0.33 + t * 0.9) * 0.2 + sin(p.y * 0.41 - t * 0.7 + p.x * 0.12) * 0.17 + sin((p.x + p.y) * 0.9 + t * 1.6) * 0.05; }
      void main(){ vec4 m = modelMatrix * vec4(position, 1.0); o = m.xz; w = m.xyz; w.x += run; m.y += s(w.xz); vec4 v = viewMatrix * m; d = length(v.xyz); gl_Position = projectionMatrix * v; }`,
    fragmentShader: `uniform float t, go; varying vec3 w; varying vec2 o; varying float d;
      float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){
        // No water inside the ship, and foam along her sides and behind her
        float b = o.x < -8.0 ? 4.72 - pow(max(0.0, (-8.0 - o.x) / 6.2), 1.6) * 1.05 : o.x > 6.0 ? 4.72 * sqrt(max(0.02, 1.0 - pow((o.x - 6.0) / 8.6, 2.0))) : 4.72;
        float gap = abs(o.y) - b * 0.9; bool by = o.x > -14.25 && o.x < 13.5; if (gap < 0.0 && abs(o.x) < 7.72) discard;
        vec2 p = w.xz; float a = sin(p.x * 0.33 + t * 0.9) * 0.2 + sin(p.y * 0.41 - t * 0.7 + p.x * 0.12) * 0.17;
        float f = n(p * 1.4 + vec2(t * 0.35, t * 0.2)) * 0.6 + n(p * 3.6 - vec2(t * 0.5, t * 0.3)) * 0.4; float far = 1.0 - exp(-d * 0.012);
        vec3 c = mix(vec3(0.0, 0.07, 0.16), vec3(0.01, 0.24, 0.33), smoothstep(-0.35, 0.4, a) * 0.7 + f * 0.35);
        c += vec3(0.75, 0.9, 0.95) * smoothstep(0.73, 0.86, f + a * 0.34) * 0.75 * (1.0 - far); c += vec3(1.0, 0.95, 0.8) * smoothstep(0.86, 0.95, n(p * 7.0 + t)) * 0.3 * (1.0 - far);
        float foam = by && gap > 0.0 ? smoothstep(1.5 + 0.5 * smoothstep(4.0, 13.0, o.x), 0.0, gap) : 0.0; float back = -14.25 - o.x;
        if (back > 0.0) foam = max(foam, smoothstep(3.0 + back * 0.12, 1.2, abs(o.y)) * exp(-back * 0.045));
        if (o.x >= 13.5) foam = max(foam, smoothstep(2.2, 0.3, length(vec2(o.x - 13.2, o.y))));
        c = mix(c, vec3(0.86, 0.95, 0.97), foam * smoothstep(0.28, 0.62, n(p * 2.3 + t * 0.4) * 0.6 + n(p * 5.5 - t * 0.6) * 0.5) * clamp(go, 0.25, 1.0));
        gl_FragColor = vec4(mix(c, vec3(0.6, 0.8, 0.9), clamp(far * 1.02, 0.0, 1.0)), 1.0);
        #include <colorspace_fragment>
      }`,
  });
/** A small lamp that swings with the ship. */
function Lamp({ at, light = 0 }: { at: P3; light?: number }) {
  const g = useRef<T.Group>(null);
  useFrame(({ clock }) => void (g.current!.rotation.x = Math.sin(clock.elapsedTime * 0.9 + at[0]) * 0.16));
  return (
    <group ref={g} position={at as [number, number, number]}>
      <mesh material={pal().iron} position-y={-0.2}><cylinderGeometry args={[0.012, 0.012, 0.4, 6]} /></mesh>
      <mesh material={pal().brass} position-y={-0.52}><cylinderGeometry args={[0.1, 0.12, 0.24, 8]} /></mesh>
      <mesh material={glow('#ffdc8a')} position-y={-0.52}><cylinderGeometry args={[0.103, 0.123, 0.14, 8]} /></mesh>
      {light > 0 && <pointLight position-y={-0.6} color="#ffc27a" intensity={light} distance={9} decay={1.5} />}
    </group>
  );
}
const colours = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = '#f4ead2';
  g.fillRect(0, 0, w, h);
  // The ragged cross of Burgundy
  g.strokeStyle = '#b5322a';
  g.lineWidth = h * 0.09;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(w * 0.1, h / 2 - s * h * 0.42);
    g.lineTo(w * 0.9, h / 2 + s * h * 0.42);
    g.stroke();
    for (let i = 1; i < 6; i++) { const k = i / 6, x = w * (0.1 + 0.8 * k), y = h / 2 + s * h * 0.42 * (2 * k - 1), a = (i % 2 ? 1 : -1) * h * 0.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.02, y + a); g.lineWidth = h * 0.06; g.stroke(); g.lineWidth = h * 0.09; }
  }
};
export function Room({ low, rt }: { low: boolean; rt: RefObject<WorldRuntimeState> }) {
  const m = useMemo(seaMat, []),
    birds = useRef<T.Group>(null),
    near = useRef<T.Group>(null),
    far = useRef<T.Group>(null),
    deck = useRef<T.Group>(null),
    back = useRef<T.Group>(null),
    rats = useRef<(T.Group | null)[]>([]),
    fish = useRef<(T.Group | null)[]>([]),
    boat = useRef<T.Group>(null),
    flag = useRef<T.Group>(null),
    arm = useRef<T.Group>(null),
    inner = useRef<(T.Group | null)[]>([]),
    roof = useRef<(T.Group | null)[]>([]),
    front = useRef<(T.Group | null)[]>([]),
    bottom = useRef<T.Group>(null);
  useFrame(({ clock, camera }, raw) => {
    const t = clock.elapsedTime,
      dt = Math.min(raw, 0.05),
      p = rt.current!.playerPos,
      c = camera.position,
      spot = whereAt(p.x, p.y - stageY);
    if (past().place !== spot) tellPast({ place: spot });
    // Whatever stands between the eye and the player opens, like a doll's house.
    near.current!.visible = c.z < half(Math.max(stern, Math.min(bow, c.x)), 0) || c.y - stageY > 9;
    far.current!.visible = c.z > -half(Math.max(stern, Math.min(bow, c.x)), 0) || c.y - stageY > 9;
    back.current!.visible = c.x > stern - 0.3;
    deck.current!.visible = spot !== 'hold';
    bottom.current!.visible = spot === 'hold' || Math.hypot(p.x - (down.from + down.to) / 2, p.z - 2.4) < 6;
    [-1, 1].forEach((s, i) => {
      const indoors = spot === (s < 0 ? 'cabin' : 'fore'),
        eye = s * c.x > C - 0.3 && c.y - stageY < top + 1 && !(spot === 'castle' && s * p.x > C),
        gone = spot === 'hold';
      inner.current[i]!.visible = !gone && (indoors || s * c.x < C + 1 || spot !== 'castle');
      roof.current[i]!.visible = !gone && !indoors && !eye;
      front.current[i]!.visible = !gone && !eye && !(indoors && s * c.x < C);
    });
    m.uniforms.t.value = t;
    m.uniforms.go.value = live.speed / 5;
    m.uniforms.run.value += dt * live.speed * 1.1;
    birds.current!.children.forEach((b, i) => {
      const a = t * 0.16 + i * 2.2;
      b.position.set(Math.cos(a) * (13 + i * 3), 9 + i * 1.3 + Math.sin(t * 0.6 + i), -12 + Math.sin(a) * 6);
      b.rotation.y = -a;
      b.children.forEach((w, k) => (w.rotation.z = (k ? -1 : 1) * (0.25 + Math.sin(t * 6 + i * 2) * 0.4)));
    });
    fish.current.forEach((g, i) => {
      if (!g) return;
      const k = (t * 0.3 + i * 0.27) % 1,
        up = k < 0.42 ? k / 0.42 : -1;
      g.visible = up >= 0;
      g.position.set(3 + i * 2.6 + k * 7, -2.7 + Math.sin(Math.max(0, up) * PI) * 1.9, -8.5 - i * 1.5);
      g.rotation.z = Math.cos(Math.max(0, up) * PI) * 0.75;
    });
    rats.current.forEach((g, i) => {
      if (!g) return;
      // Short runs, with a pause to sniff
      const k = (t * 0.11 + i * 0.47) % 1,
        go = Math.min(1, k * 3),
        from = i ? 5.6 : -5.8,
        to = i ? 2.4 : -1.9;
      g.position.set(from + (to - from) * (go * go * (3 - 2 * go)), hold, (i ? 2.95 : -2.85) + Math.sin(go * 6) * 0.1);
      g.rotation.y = i ? PI : 0;
      g.scale.y = 1 + Math.sin(t * 17) * 0.05;
      g.visible = k < 0.9;
    });
    boat.current!.position.y = -2.45 + Math.sin(t * 1.1) * 0.16;
    boat.current!.rotation.z = Math.sin(t * 0.9 + 1) * 0.06;
    flag.current!.rotation.y = PI / 2 + Math.sin(t * 2.1) * 0.16;
    flag.current!.rotation.z = Math.sin(t * 3.3) * 0.04;
    arm.current!.rotation.z = slow(arm.current!.rotation.z, 0.12 + Math.sin(t * 2.4) * 0.3, 6, dt);
  });
  return (
    <>
      <mesh rotation-x={-PI / 2} position-y={-2.3} material={m} frustumCulled={false}>
        <planeGeometry args={[560, 560, low ? 120 : 200, low ? 120 : 200]} />
      </mesh>
      <group ref={far}><Built of={sides()[0]} p={pal()} /></group>
      <group ref={near}><Built of={sides()[1]} p={pal()} /></group>
      <Built of={mainmast()} p={pal()} />
      <Built of={stem()} p={pal()} />
      <Built of={pump()} p={pal()} />
      <group ref={arm} position={[-2.9, 0.86, -3.7]}><Built of={lever()} p={pal()} /></group>
      <group ref={back}><Built of={transom()} p={pal()} /></group>
      <group ref={deck}>
        <Built of={mainDeck()} p={pal()} />
        <Lamp at={[-7.5, 2.2, -2.6]} />
        <Lamp at={[7.5, 2.2, -1.8]} />
      </group>
      {[0, 1].map((i) => (
        <group key={i}>
          <group ref={(e) => void (front.current[i] = e)}><Built of={walls()[i]} p={pal()} /></group>
          <group ref={(e) => void (roof.current[i] = e)}>
            <Built of={roofs()[i]} p={pal()} />
            {i === 0 && (
              <>
                <mesh material={glow('#ffdf9a')} position={[stern - 0.35, top + 1.03, 0]}><cylinderGeometry args={[0.2, 0.2, 0.5, 8]} /></mesh>
                <mesh material={pal().wood} position={[stern + 0.15, top + 1.4, 1.5]}><cylinderGeometry args={[0.03, 0.045, 3.2, 8]} /></mesh>
                <group ref={flag} position={[stern + 0.15, top + 2.3, 1.5]}><group rotation-y={PI / 2}>{[0, PI].map((r) => <Sheet key={r} position={[-1.0, 0, 0]} rotation-y={r} w={1.95} h={1.25} px={384} paint={colours} />)}</group></group>
              </>
            )}
          </group>
          <group ref={(e) => void (inner.current[i] = e)}>
            <Built of={i ? galley() : cabin()} p={pal()} />
            {i ? (
              <>
                <Flame position={[11.1, 0.56, 1.55]} size={1.7} light={5} reach={6} />
                <Lamp at={[9.3, 2.25, 0.2]} light={low ? 0 : 3} />
              </>
            ) : (
              <>
                <Lamp at={[-10.2, 2.25, -1.6]} light={low ? 0 : 5} />
                <Sheet position={[-10.95, 0.79, -3.42]} rotation-x={-PI / 2} rotation-z={0.06} w={1.05} h={0.66} px={640} paint={chart} />
              </>
            )}
          </group>
        </group>
      ))}
      <group ref={bottom}>
        <Built of={below()} p={pal()} />
        {[0, 1].map((i) => <group key={i} ref={(e) => void (rats.current[i] = e)}><Built of={rat()} p={pal()} /></group>)}
        <Lamp at={[1.6, -0.15, 0.3]} light={9} />
        <Lamp at={[-5.0, -0.15, -1.4]} light={low ? 0 : 7} />
      </group>
      <group ref={boat} position={[-19.4, -2.45, 0.6]}><Built of={skiff()} p={pal()} /></group>
      {[0, 1, 2].map((i) => <group key={i} ref={(e) => void (fish.current[i] = e)}><Built of={dolphin()} p={pal()} /></group>)}
      <group ref={birds}>
        {[0, 1, 2].map((i) => (
          <group key={i}>
            {[-1, 1].map((s) => <group key={s}><mesh position={[s * 0.42, 0, 0]} rotation-x={-PI / 2} material={mat('plain', '#ffffff', { both: true })} scale={[1, 0.3, 1]}><circleGeometry args={[0.45, 16]} /></mesh></group>)}
            <mesh material={mat('plain', '#f2f5f7')} scale={[0.5, 0.5, 2]}><sphereGeometry args={[0.18, 12, 8]} /></mesh>
          </group>
        ))}
      </group>
      {/* Islands far away */}
      {[[-90, -170, 34, 9], [-55, -185, 22, 6], [120, -160, 44, 13]].map(([x, z, r, h], i) => <mesh key={i} position={[x, -3, z]} scale={[r, h, r * 0.5]} material={mat('plain', '#7fa7b4')}><sphereGeometry args={[1, 24, 12, 0, PI * 2, 0, PI / 2]} /></mesh>)}
    </>
  );
}
const chart = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = '#eddcb4';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#a8865a';
  g.lineWidth = 1.5;
  for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; g.beginPath(); g.moveTo(w * 0.42, h * 0.52); g.lineTo(w * 0.42 + Math.cos(a) * w, h * 0.52 + Math.sin(a) * w); g.stroke(); }
  g.fillStyle = '#c9ab72';
  g.strokeStyle = '#5a3f22';
  g.lineWidth = 3;
  // Africa and Iberia on the right, with the islands on the way home
  g.beginPath();
  g.moveTo(w, h * 0.05); g.lineTo(w * 0.8, h * 0.08); g.lineTo(w * 0.78, h * 0.2); g.lineTo(w * 0.86, h * 0.24); g.lineTo(w * 0.74, h * 0.4); g.lineTo(w * 0.7, h * 0.58); g.lineTo(w * 0.8, h * 0.7); g.lineTo(w * 0.94, h * 0.72); g.lineTo(w, h);
  g.fill(); g.stroke();
  for (const [x, y] of [[0.66, 0.36], [0.68, 0.38], [0.56, 0.54], [0.58, 0.56], [0.48, 0.2]]) { g.beginPath(); g.arc(w * x, h * y, 5, 0, 7); g.fill(); g.stroke(); }
  g.strokeStyle = '#a8322a';
  g.setLineDash([10, 7]);
  g.beginPath(); g.moveTo(w * 0.66, h); g.quadraticCurveTo(w * 0.45, h * 0.75, w * 0.56, h * 0.54); g.quadraticCurveTo(w * 0.42, h * 0.3, w * 0.5, h * 0.2); g.quadraticCurveTo(w * 0.66, h * 0.12, w * 0.78, h * 0.18); g.stroke();
  g.setLineDash([]);
  write(g, 'N', w * 0.42, h * 0.1, 26, '#8a2a1a', 'Georgia, serif');
};
export { beam };

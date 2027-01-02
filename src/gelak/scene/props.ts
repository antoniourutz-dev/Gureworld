import * as T from 'three';
import { barrel, books, cask, chair, crate, cyl, flask, hoop, jar, orb, pane, rbox, shelves, stool, table, turned } from '../../denbora/scene/Kit';
import { put, type P3, type S } from './build';

/** Furniture. Each piece is drawn with its back to the wall, facing +z. */
const PI = Math.PI;
type Q = (p: S) => void;
const seedy = (i: number) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
const bookColors = { bookA: 'cloth:#7a2f2a', bookB: 'cloth:#2f4f6a', bookC: 'cloth:#4a5a34', bookD: 'cloth:#8a6a34', page: 'paper:#efe4c8' } as Record<string, string>;
/** Borrowed pieces name their materials their own way. */
function named(p: S, names: Record<string, string>, f: Q) {
  const q = Object.create(p) as S & { add: S['add'] };
  q.add = ((m: string, ...rest: [T.BufferGeometry]) => (p.add(names[m] ?? m, ...rest), q)) as S['add'];
  f(q);
}
export type Goods = 'books' | 'jars' | 'bottles' | 'plates' | 'bread' | 'cheese' | 'boxes' | 'flasks' | 'hats' | 'mail';
function goods(p: S, kind: Goods, y: number, w: number, d: number, seed: number) {
  if (kind === 'books') return named(p, bookColors, (q) => void books(q, [0, y, d * 0.5], w - 0.1, Math.round(seed)));
  const step = { jars: 0.2, bottles: 0.17, plates: 0.34, bread: 0.38, cheese: 0.5, boxes: 0.42, flasks: 0.26, hats: 0.5, mail: 0.3 }[kind],
    n = Math.floor((w - 0.14) / step);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + 0.07 + step * (i + 0.5),
      r = seedy(seed * 31 + i),
      z = d * 0.5,
      tint = (list: string[]) => list[Math.floor(r * list.length)];
    if (kind === 'jars') p.add(tint(['gloss:#c9713f', 'gloss:#4f8f7a', 'gloss:#e3c27a', 'gloss:#8a4a5a']), jar(0.075, 0.24), [x, y, z]);
    if (kind === 'bottles') p.add(tint(['gloss:#2f6a4a', 'gloss:#7a3a2a', 'gloss:#3a5a7a']), turned([[0, 0], [0.055, 0], [0.058, 0.18], [0.02, 0.25], [0.022, 0.32], [0, 0.32]], 14), [x, y, z]);
    if (kind === 'plates') p.add(tint(['gloss:#f3efe4', 'gloss:#8fb6d6', 'gloss:#f0d7a4']), cyl(0.14, 0.02), [x, y + 0.14, z - 0.05], [PI / 2 - 0.15, 0, 0]);
    if (kind === 'bread') p.add(tint(['plain:#c98a45', 'plain:#b9752f', 'plain:#dba35c']), orb(0.13), [x, y + 0.1, z], [0, r, 0], [1.25, 0.75, 0.9]);
    if (kind === 'cheese') p.add(tint(['gloss:#f0c95a', 'gloss:#f5ecd2', 'gloss:#d98a3a']), cyl(0.19, 0.14), [x, y + 0.07, z]);
    if (kind === 'boxes') p.add(tint(['wood:#b98752', 'wood:#8a5f38', 'paper:#d9b98a']), rbox(0.34, 0.2 + r * 0.1, 0.26, 0.02), [x, y + 0.13, z]);
    if (kind === 'flasks') p.add('clear', flask(1.25), [x, y, z]).add(tint(['veil:#3fb6e0', 'veil:#e0523f', 'veil:#54c26a', 'veil:#f0b63a']), turned([[0, 0.01], [0.1, 0.01], [0.1, 0.06], [0.07, 0.11], [0, 0.11]], 16), [x, y, z]);
    if (kind === 'hats') p.add(tint(['cloth:#2c3440', 'cloth:#8a2f3a', 'cloth:#3a5a8a']), turned([[0, 0], [0.2, 0.01], [0.2, 0.03], [0.12, 0.04], [0.11, 0.2], [0, 0.2]], 20), [x, y, z]);
    if (kind === 'mail') p.add(tint(['paper:#f4ead2', 'paper:#e9d2b0', 'paper:#dfe6ea']), rbox(0.24, 0.16, 0.03 + r * 0.05, 0.004), [x, y + 0.08, z], [-0.18, 0, 0]);
  }
}
export const shelf = (w: number, kinds: Goods[], wood = 'wood:#6f4a2c', gap = 0.52): Q => (p) => {
  shelves(p, wood, [0, 0.28, 0], w, kinds.length, gap, 0.36);
  p.add(wood, rbox(w + 0.04, kinds.length * gap + 0.35, 0.03, 0.005), [0, 0.1 + (kinds.length * gap) / 2, 0.015]).add(wood, rbox(w + 0.14, 0.09, 0.44, 0.02), [0, 0.28 + kinds.length * gap, 0.2]);
  kinds.forEach((k, i) => goods(p, k, 0.3 + i * gap, w, 0.36, i * 7 + w * 3));
};
export const windowed = (w = 1.7, h = 2, light = '#cfeaff', frame = 'wood:#f0e6d2', y = 2.5, bars: [number, number] = [2, 3]): Q => (p) => void named(p, { f: frame, l: 'glow:' + light }, (q) => void pane(q, 'f', 'l', [0, y, 0.02], w, h, 0, bars));
export const arched = (w = 1.5, h = 2.2, light = '#cfeaff', frame = 'plaster:#efe6d4', y = 1.3): Q => (p) => {
  const s = new T.Shape();
  s.moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(w / 2, h - w / 2).absarc(0, h - w / 2, w / 2, 0, PI, false).lineTo(-w / 2, 0);
  p.add('glow:' + light, new T.ShapeGeometry(s, 24), [0, y, 0.02]);
  for (const a of [-1, 1]) p.add(frame, rbox(0.14, h - w / 2, 0.14, 0.02), [(a * w) / 2, y + (h - w / 2) / 2, 0.06]);
  p.add(frame, hoop(w / 2, 0.075, PI), [0, y + h - w / 2, 0.06]).add(frame, rbox(w + 0.34, 0.1, 0.26, 0.02), [0, y - 0.03, 0.1]).add(frame, rbox(0.05, h, 0.05, 0.01), [0, y + h / 2, 0.05]).add(frame, rbox(w, 0.05, 0.05, 0.01), [0, y + h * 0.45, 0.05]);
};
export const counter = (w: number, body: string, top: string, on: Goods | null = null): Q => (p) => {
  p.add(body, rbox(w, 0.86, 0.62, 0.03), [0, 0.43, 0.36]).add(top, rbox(w + 0.12, 0.08, 0.74, 0.02), [0, 0.9, 0.36]);
  for (let i = 0; i < Math.round(w / 0.7); i++) p.add(top, rbox(0.5, 0.6, 0.03, 0.01), [-w / 2 + (w / Math.round(w / 0.7)) * (i + 0.5), 0.44, 0.68]);
  if (on) goods(p, on, 0.94, w, 0.72, w * 5);
};
export const fireplace: Q = (p) => {
  for (const s of [-1, 1]) p.add('rock:#a39a8c', rbox(0.42, 1.5, 0.7, 0.05), [s * 0.95, 0.75, 0.35]);
  p.add('rock:#a39a8c', rbox(2.5, 0.36, 0.78, 0.05), [0, 1.62, 0.38]).add('wood:#5a3a24', rbox(2.7, 0.12, 0.86, 0.03), [0, 1.86, 0.42]).add('rock:#958c7e', rbox(1.7, 4, 0.5, 0.06), [0, 3.95, 0.24]);
  p.add('plain:#1c1512', rbox(1.5, 1.4, 0.1), [0, 0.7, 0.08]).add('rock:#6d655c', rbox(1.6, 0.1, 0.8), [0, 0.05, 0.42]);
  for (const [x, a] of [[-0.18, 0.4], [0.2, -0.5], [0, 1.4]]) p.add('wood:#5a3a22', cyl(0.07, 0.8), [x, 0.17, 0.36], [PI / 2, 0, a]);
  p.add('glow:#ff8a2a', new T.ConeGeometry(0.2, 0.6, 10), [0, 0.5, 0.34]).add('glow:#ffd76a', new T.ConeGeometry(0.11, 0.4, 10), [0.03, 0.42, 0.4]).add('glow:#ff8a2a', new T.ConeGeometry(0.11, 0.36, 10), [-0.2, 0.38, 0.36]);
};
export const pot: Q = (p) => void p.add('metal:#4a4d52', turned([[0, 0], [0.26, 0.02], [0.34, 0.2], [0.3, 0.42], [0.33, 0.46], [0.28, 0.46]]), [0, 0, 0]);
export const casks = (n: number): Q => (p) => {
  for (let i = 0; i < n; i++) cask(p, 'wood:#8f5f35', 'metal:#5c5f64', [(i - (n - 1) / 2) * 1.02, 0, 0.5], 0.44, 1.05);
};
/** A big barrel on its side. */
export const tun: Q = (p) => {
  put(p, 0, 0, 0, 0, (q) => void q.add('wood:#8a5a30', barrel(0.85, 1.9), [0, 1.0, 0.05], [PI / 2, 0, 0]));
  for (const z of [0.25, 0.6, 1.4, 1.75]) p.add('metal:#4f5358', hoop(0.83, 0.035), [0, 1.0, z]);
  p.add('wood:#6d4526', rbox(1.5, 0.3, 0.2), [0, 0.15, 0.5]).add('wood:#6d4526', rbox(1.5, 0.3, 0.2), [0, 0.15, 1.5]).add('metal:#d0a04a', cyl(0.05, 0.25), [0, 0.45, 2], [PI / 2, 0, 0]);
};
export const crates = (fruit: string[] = []): Q => (p) => {
  crate(p, 'wood:#b3834f', [-0.42, 0, 0.45], 0.8, 0.5, 0.6);
  crate(p, 'wood:#a5743f', [0.45, 0, 0.42], 0.8, 0.5, 0.6, 0.1);
  crate(p, 'wood:#bd8f5b', [0, 0.52, 0.42], 0.8, 0.42, 0.56, -0.06);
  const heap = (x: number, y: number, c: string, k: number) => {
    for (let i = 0; i < 9; i++) p.add('gloss:' + c, orb(0.1), [x - 0.24 + (i % 3) * 0.24, y + seedy(i + k) * 0.05, 0.28 + Math.floor(i / 3) * 0.16]);
  };
  fruit.forEach((c, i) => heap([0, -0.55, 0.58][i], i ? 0.54 : 0.97, c, i * 9));
};
export const sacks: Q = (p) => {
  for (const [x, z, s] of [[-0.35, 0.4, 1], [0.35, 0.45, 0.9], [0, 0.8, 0.75]]) p.add('cloth:#cbb48a', turned([[0, 0], [0.3, 0.02], [0.36, 0.25], [0.28, 0.55], [0.11, 0.66], [0.17, 0.78], [0, 0.74]]), [x, 0, z], [0, 0, 0], s);
};
export const plant = (c = '#4b8f46', potc = 'gloss:#b9603c'): Q => (p) => {
  p.add(potc, turned([[0, 0], [0.2, 0], [0.28, 0.42], [0.31, 0.46], [0.24, 0.44], [0, 0.38]]), [0, 0, 0.4]);
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4,
      r = 0.16 + seedy(i) * 0.28,
      h = 0.75 + seedy(i + 4) * 0.75;
    p.tube('plain:' + c, [[0, 0.4, 0.4], [Math.cos(a) * r * 0.5, h * 0.8, 0.4 + Math.sin(a) * r * 0.5], [Math.cos(a) * r, h, 0.4 + Math.sin(a) * r]], 0.012, 5, 3).add('plain:' + c, orb(0.13), [Math.cos(a) * r, h, 0.4 + Math.sin(a) * r], [0.3, -a, 0.4], [1.5, 0.22, 0.75]);
  }
};
export const lamp = (y = 1.9, c = '#ffd98a'): Q => (p) => void p.add('metal:#3d4046', turned([[0, 0], [0.2, 0], [0.18, 0.05], [0.03, 0.08], [0.03, y], [0, y]]), [0, 0, 0.4]).add('glow:' + c, orb(0.15), [0, y + 0.13, 0.4]).add('metal:#c9a04a', turned([[0.06, 0.24], [0.2, 0.0]], 20), [0, y + 0.16, 0.4]);
export const sconce = (y = 2.4, c = '#ffd98a'): Q => (p) => void p.tube('metal:#c29a48', [[0, y - 0.2, 0], [0, y - 0.25, 0.2], [0, y, 0.26]], 0.022).add('glow:' + c, orb(0.1), [0, y + 0.1, 0.26], [0, 0, 0], [0.9, 1.3, 0.9]).add('metal:#c29a48', cyl(0.1, 0.03), [0, y, 0.26]);
export const hanging = (c = '#ffe2a0', drop = 0.9): Q => (p) => void p.bar('metal:#3a3d42', [0, 6, 0], [0, 5 - drop, 0], 0.012).add('glow:' + c, orb(0.17), [0, 4.9 - drop, 0]).add('metal:#b98f42', turned([[0.05, 0.28], [0.1, 0.24], [0.32, 0.02]], 24), [0, 4.88 - drop, 0]);
export const column = (c = 'plaster:#ece2cc', h = 5.9): Q => (p) => void p.add(c, rbox(0.72, 0.24, 0.72, 0.03), [0, 0.12, 0.36]).add(c, turned([[0.3, 0.24], [0.33, 0.3], [0.26, 0.38], [0.22, h - 0.5], [0.3, h - 0.34], [0.34, h - 0.24]], 22), [0, 0, 0.36]).add(c, rbox(0.74, 0.24, 0.74, 0.03), [0, h - 0.12, 0.36]);
export const drape = (w: number, c: string, h = 4.4): Q => (p) => {
  const s = new T.PlaneGeometry(w, h, Math.round(w * 14), 1),
    a = s.attributes.position;
  for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin((a.getX(i) / w) * Math.round(w * 2.2) * PI * 2) * 0.09);
  s.computeVertexNormals();
  p.add('cloth:' + c, s, [0, h / 2 + 0.05, 0.22]).add('metal:#c9a04a', cyl(0.035, w + 0.3), [0, h + 0.1, 0.2], [0, 0, PI / 2]);
};
export const picture = (w: number, h: number, bg: string, marks: [string, number, number, number][] = [], frame = 'gloss:#b98f42', y = 2.6): Q => (p) => {
  p.add(frame, rbox(w + 0.16, h + 0.16, 0.06, 0.02), [0, y, 0.03]).add('paper:' + bg, rbox(w, h, 0.02, 0.004), [0, y, 0.065]);
  for (const [c, x, v, r] of marks) p.add('plain:' + c, cyl(r, 0.012), [x * w * 0.5, y + v * h * 0.5, 0.08], [PI / 2, 0, 0]);
};
export const sea: [string, number, number, number][] = [['#2f7fb8', -0.3, -0.45, 0.16], ['#2f7fb8', 0.3, -0.45, 0.16], ['#f2b84a', 0.4, 0.4, 0.1], ['#f6f3ea', 0, -0.1, 0.12]];
export const gear = (r: number, c: string, n = 14): Q => (p) => {
  p.add(c, hoop(r, r * 0.13), [0, 0, 0]).add(c, cyl(r * 0.22, 0.16), [0, 0, 0], [PI / 2, 0, 0]);
  for (let i = 0; i < n; i++) p.add(c, rbox(r * 0.2, r * 0.24, 0.12, 0.01), [Math.cos((i / n) * 2 * PI) * r * 1.2, Math.sin((i / n) * 2 * PI) * r * 1.2, 0], [0, 0, (i / n) * 2 * PI + PI / 2]);
  for (let i = 0; i < 5; i++) p.bar(c, [0, 0, 0], [Math.cos(i * 1.257) * r, Math.sin(i * 1.257) * r, 0], 0.045 * r + 0.02);
};
export const gears: Q = (p) => {
  put(p, 0, 2.6, 0.16, 0, gear(0.85, 'metal:#b98a3c'));
  put(p, 1.55, 3.45, 0.2, 0, gear(0.52, 'metal:#8f979e', 11));
  put(p, -1.2, 1.35, 0.2, 0, gear(0.6, 'metal:#a8683a', 12));
};
export const pipes = (w: number, c = 'metal:#b87a4a'): Q => (p) => {
  for (const [y, k] of [[3.6, 0], [3.2, 0.3], [1.1, 0.1]]) p.tube(c, [[-w / 2, y, 0.16], [w / 2 - 0.5 - k, y, 0.16], [w / 2 - k, y - 0.3, 0.16], [w / 2 - k, 0.1, 0.16]], 0.075, 12, 8);
  for (const x of [-0.3, 0.1]) p.add('metal:#d9dfe4', cyl(0.2, 0.08), [x * w, 3.6, 0.3], [PI / 2, 0, 0]).add('paper:#fbf7ea', cyl(0.17, 0.02), [x * w, 3.6, 0.35], [PI / 2, 0, 0]).add('gloss:#d8432f', rbox(0.02, 0.15, 0.01), [x * w + 0.03, 3.65, 0.37], [0, 0, -0.6]);
  p.add('gloss:#d8432f', hoop(0.16, 0.03), [0.2 * w, 1.1, 0.34]);
};
/** A glass column with something glowing inside. */
export const reactorCore = (c: string, h = 3.4): Q => (p) => {
  p.add('metal:#5a6570', turned([[0, 0], [0.62, 0], [0.62, 0.3], [0.5, 0.42], [0, 0.42]]), [0, 0, 0.7]).add('metal:#5a6570', turned([[0, 0], [0.5, 0], [0.62, 0.14], [0.62, 0.42], [0, 0.42]]), [0, h, 0.7]).add('clear', cyl(0.44, h - 0.4), [0, (h + 0.4) / 2, 0.7]).add('glow:' + c, cyl(0.16, h - 0.5), [0, (h + 0.4) / 2, 0.7]);
  for (let i = 0; i < 4; i++) p.add('metal:#c0a050', hoop(0.47, 0.03), [0, 0.8 + i * ((h - 1) / 3), 0.7], [PI / 2, 0, 0]);
};
export const telescope: Q = (p) => {
  for (let i = 0; i < 3; i++) p.bar('wood:#6a4526', [Math.cos(i * 2.1) * 0.5, 0, 0.7 + Math.sin(i * 2.1) * 0.5], [0, 1.15, 0.7], 0.035, 0.03);
  p.bar('metal:#c9a04a', [-0.45, 0.85, 1.0], [0.55, 1.95, 0.35], 0.1, 0.15, 20).add('gloss:#2c3a52', cyl(0.17, 0.1), [0.53, 1.93, 0.36], [0.3, 0, -0.72]).bar('metal:#9a7838', [-0.62, 0.66, 1.1], [-0.42, 0.88, 0.98], 0.05);
};
export const globe: Q = (p) => void p.add('wood:#6a4526', turned([[0, 0], [0.3, 0], [0.26, 0.06], [0.05, 0.14], [0.05, 0.7], [0, 0.7]]), [0, 0, 0.5]).add('gloss:#3f86bd', orb(0.4), [0, 1.15, 0.5]).add('metal:#c9a04a', hoop(0.45, 0.025), [0, 1.15, 0.5], [0, 0, 0.4]).add('plain:#7aa64e', orb(0.2), [0.18, 1.28, 0.74], [0, 0, 0], [1, 0.8, 0.5]).add('plain:#c9a45e', orb(0.17), [-0.2, 1.05, 0.76], [0, 0, 0], [0.8, 1.1, 0.5]);
export const desk = (on: Goods | null = 'books'): Q => (p) => {
  table(p, 'wood:#7a5030', [0, 0.55], 1.8, 0.8, 0.82, { round: true, drawer: 'metal:#c9a04a' });
  if (on) goods(p, on, 0.83, 1.2, 0.6, 3);
  chair(p, 'wood:#6a4528', 0.2, 1.25, PI, 'cloth:#8a3f38');
};
export const bed = (c: string): Q => (p) => {
  p.add('wood:#7a4f2c', rbox(1.7, 1.25, 0.1, 0.05), [0, 0.7, 0.06]).add('wood:#7a4f2c', rbox(1.7, 0.6, 0.1, 0.04), [0, 0.35, 2.3]).add('wood:#7a4f2c', rbox(1.6, 0.26, 2.2, 0.03), [0, 0.34, 1.2]).add('cloth:#f4efe4', rbox(1.5, 0.26, 2.15, 0.1), [0, 0.58, 1.2]).add('cloth:' + c, rbox(1.62, 0.2, 1.5, 0.09), [0, 0.68, 1.5]);
  for (const s of [-1, 1]) p.add('cloth:#fffaf0', rbox(0.62, 0.2, 0.42, 0.09), [s * 0.36, 0.78, 0.4]);
};
export const wardrobe = (c = 'wood:#7d5230'): Q => (p) => {
  p.add(c, rbox(1.7, 2.5, 0.66, 0.04), [0, 1.3, 0.36]).add(c, rbox(1.86, 0.14, 0.78, 0.04), [0, 2.6, 0.38]).add(c, rbox(1.8, 0.14, 0.74, 0.03), [0, 0.08, 0.37]);
  for (const s of [-1, 1]) p.add('wood:#94643a', rbox(0.74, 2.1, 0.04, 0.03), [s * 0.41, 1.34, 0.7]).add('metal:#d0a64a', orb(0.035), [s * 0.08, 1.3, 0.75]);
};
export const press = (c = 'metal:#3c4148'): Q => (p) => {
  for (const s of [-1, 1]) p.add(c, rbox(0.2, 2.3, 0.4, 0.05), [s * 0.8, 1.15, 0.8]).add('metal:#c9a04a', orb(0.13), [s * 0.8, 2.42, 0.8]);
  p.add(c, rbox(1.9, 0.3, 0.5, 0.05), [0, 2.1, 0.8]).add('metal:#aab2ba', cyl(0.12, 0.9), [0, 1.65, 0.8]).add('wood:#7a5030', rbox(1.3, 0.16, 0.8, 0.03), [0, 1.18, 0.8]).add('wood:#8a5f38', rbox(1.5, 0.2, 1.7, 0.03), [0, 0.82, 0.9]).add('paper:#fbf4e2', rbox(0.9, 0.02, 0.7), [0, 0.935, 1.3]).bar('wood:#5a3a22', [0.1, 1.85, 0.9], [1.0, 1.85, 1.5], 0.045);
  for (const s of [-1, 1]) for (const z of [0.2, 1.6]) p.add('wood:#6a4526', rbox(0.14, 0.75, 0.14, 0.02), [s * 0.62, 0.37, z]);
};
/** Sheets drying on a line. */
export const sheets = (w: number, n: number): Q => (p) => {
  p.tube('cloth:#b9a582', [[-w / 2, 3.5, 0.3], [0, 3.35, 0.3], [w / 2, 3.5, 0.3]], 0.012, 5, 6);
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (w / n) * (i + 0.5),
      y = 2.96 + Math.abs(x / w) * 0.25;
    p.add('paper:#fbf4e2', rbox(0.56, 0.74, 0.012), [x, y, 0.3], [0.05 * ((i % 3) - 1), 0.06 * ((i % 2) - 0.5), 0]);
    for (let k = 0; k < 5; k++) p.add('plain:#54473a', rbox(0.38 - (k % 2) * 0.1, 0.022, 0.004), [x, y + 0.22 - k * 0.1, 0.312]);
  }
};
export const bench = (w = 2, c = 'wood:#8a5f38'): Q => (p) => {
  p.add(c, rbox(w, 0.08, 0.42, 0.03), [0, 0.48, 0.4]).add(c, rbox(w, 0.34, 0.06, 0.02), [0, 0.85, 0.16], [-0.12, 0, 0]);
  for (const s of [-1, 1]) p.add(c, rbox(0.1, 0.48, 0.4, 0.02), [s * (w / 2 - 0.15), 0.24, 0.38]).add(c, rbox(0.08, 0.55, 0.07, 0.02), [s * (w / 2 - 0.15), 0.72, 0.18], [-0.12, 0, 0]);
};
export const seats = (n: number, c: string): Q => (p) => {
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 0.72;
    p.add('cloth:' + c, rbox(0.56, 0.16, 0.5, 0.07), [x, 0.46, 0.5]).add('cloth:' + c, rbox(0.56, 0.72, 0.14, 0.07), [x, 0.86, 0.22], [-0.1, 0, 0]).add('wood:#5a3a22', rbox(0.08, 0.66, 0.5, 0.03), [x + 0.36, 0.33, 0.46]);
  }
  p.add('wood:#5a3a22', rbox(0.08, 0.66, 0.5, 0.03), [-((n - 1) / 2) * 0.72 - 0.36, 0.33, 0.46]);
};
export const bunting = (w: number, colors: string[], y = 4.3): Q => (p) => {
  const n = Math.round(w / 0.5),
    sag = (k: number) => y - Math.sin(k * PI) * 0.45;
  p.tube('cloth:#f0e6d2', Array.from({ length: 9 }, (_, i) => [-w / 2 + (w * i) / 8, sag(i / 8), 0] as P3), 0.014, 5, 4);
  for (let i = 0; i < n; i++) p.add('cloth:' + colors[i % colors.length], new T.ConeGeometry(0.2, 0.36, 3), [-w / 2 + (w * (i + 0.5)) / n, sag((i + 0.5) / n) - 0.2, 0], [PI, 0, 0], [1, 1, 0.12]);
};
export const ivy = (w: number): Q => (p) => {
  for (let i = 0; i < w * 26; i++) p.add(i % 3 ? 'plain:#4f8a3f' : 'plain:#77ad4e', orb(0.1), [(seedy(i) - 0.5) * w, 4.7 - seedy(i + 50) ** 2 * 2.6, 0.06 + seedy(i + 9) * 0.1], [0.4, 0, seedy(i) * 3], [1.3, 1, 0.35]);
};
export const ladder = (h = 3.6): Q => (p) => {
  for (const s of [-1, 1]) p.bar('wood:#9a6c3c', [s * 0.25, 0, 0.9], [s * 0.22, h, 0.12], 0.04);
  for (let i = 1; i < h / 0.34; i++) p.bar('wood:#9a6c3c', [-0.24, i * 0.34, 0.9 - (i * 0.34 * 0.78) / h], [0.24, i * 0.34, 0.9 - (i * 0.34 * 0.78) / h], 0.026);
};
export const rug = (w: number, d: number, c: string, edge: string): Q => (p) => void p.add('cloth:' + edge, rbox(w, 0.02, d, 0.01), [0, 0.012, 0]).add('cloth:' + c, rbox(w - 0.3, 0.022, d - 0.3, 0.01), [0, 0.016, 0]).add('cloth:' + edge, rbox(w - 0.7, 0.022, d - 0.7, 0.01), [0, 0.019, 0]).add('cloth:' + c, rbox(w - 0.78, 0.022, d - 0.78, 0.01), [0, 0.022, 0]);
export const round = (r: number, c: string, edge: string): Q => (p) => void p.add(edge, cyl(r, 0.02, r, 48), [0, 0.012, 0]).add(c, cyl(r - 0.18, 0.022, r - 0.18, 48), [0, 0.018, 0]).add(edge, cyl(r * 0.45, 0.022, r * 0.45, 40), [0, 0.022, 0]).add(c, cyl(r * 0.45 - 0.1, 0.022, r * 0.45 - 0.1, 40), [0, 0.026, 0]);
export const awning = (w: number, a: string, b: string): Q => (p) => {
  const n = Math.round(w / 0.4);
  for (let i = 0; i < n; i++) p.add('cloth:' + (i % 2 ? a : b), rbox(w / n, 0.03, 1.1, 0.005), [-w / 2 + (w * (i + 0.5)) / n, 2.75, 0.52], [0.42, 0, 0]).add('cloth:' + (i % 2 ? a : b), rbox(w / n, 0.26, 0.03, 0.005), [-w / 2 + (w * (i + 0.5)) / n, 2.42, 1.03]);
  for (const s of [-1, 1]) p.bar('wood:#7a5030', [s * (w / 2 - 0.08), 0, 0.98], [s * (w / 2 - 0.08), 2.5, 0.98], 0.045);
};
export const reeds: Q = (p) => {
  for (let i = 0; i < 12; i++) {
    const x = (seedy(i) - 0.5) * 1.5,
      z = 0.3 + seedy(i + 7) * 0.5,
      h = 1 + seedy(i + 3) * 0.9;
    p.tube('plain:#5f9a48', [[x, 0, z], [x + 0.05, h * 0.6, z], [x + 0.14, h, z]], 0.02, 5, 3);
    if (i % 2) p.add('cloth:#6a4526', cyl(0.05, 0.3, 0.05, 10), [x + 0.14, h + 0.1, z]);
  }
  p.add('rock:#8f9488', new T.IcosahedronGeometry(0.34, 1), [0.5, 0.16, 0.8], [0, 0, 0], [1.2, 0.7, 1]).add('rock:#a2a69a', new T.IcosahedronGeometry(0.24, 1), [-0.6, 0.12, 0.85], [0, 1, 0], [1.3, 0.7, 1]);
};
export const skeleton: Q = (p) => {
  const b = 'gloss:#f2ead8';
  p.add('wood:#5a3a24', cyl(0.36, 0.08), [0, 0.04, 0.5]).bar('metal:#6a6f76', [0, 0.06, 0.42], [0, 1.9, 0.42], 0.02).add(b, orb(0.17), [0, 2.02, 0.5], [0, 0, 0], [0.85, 1.1, 1]).bar(b, [0, 1.85, 0.48], [0, 1.0, 0.48], 0.035);
  for (const s of [-1, 1]) p.add('plain:#2a2420', orb(0.042), [s * 0.06, 2.03, 0.65]).bar(b, [0, 1.72, 0.5], [s * 0.27, 1.68, 0.5], 0.022).bar(b, [s * 0.27, 1.68, 0.5], [s * 0.33, 1.28, 0.52], 0.024).bar(b, [s * 0.33, 1.28, 0.52], [s * 0.31, 0.92, 0.6], 0.02).bar(b, [s * 0.1, 0.98, 0.5], [s * 0.14, 0.52, 0.52], 0.032).bar(b, [s * 0.14, 0.52, 0.52], [s * 0.13, 0.1, 0.5], 0.026);
  for (let i = 0; i < 6; i++) p.add(b, hoop(0.15 + Math.sin(((i + 1) / 7) * PI) * 0.06, 0.014), [0, 1.66 - i * 0.085, 0.53], [PI / 2, 0, 0], [1, 0.72, 1]);
  p.add(b, hoop(0.13, 0.04), [0, 1.0, 0.5], [PI / 2 - 0.3, 0, 0], [1.1, 0.7, 1]);
};
export const train: Q = (p) => {
  p.add('gloss:#2f5d46', rbox(3.6, 1.9, 0.5, 0.1), [0, 1.35, 0.3]).add('gloss:#1f3f30', rbox(3.7, 0.24, 0.6, 0.08), [0, 2.38, 0.3]).add('metal:#c9a04a', rbox(3.6, 0.06, 0.02), [0, 1.05, 0.56]);
  for (const x of [-1.25, 0, 1.25]) p.add('glow:#ffe6ac', rbox(0.86, 0.66, 0.02), [x, 1.68, 0.56]).add('wood:#7a4f2c', rbox(0.04, 0.66, 0.03), [x, 1.68, 0.57]);
  for (const x of [-1.2, -0.5, 0.5, 1.2]) p.add('metal:#4a4f55', cyl(0.28, 0.1), [x, 0.3, 0.5], [PI / 2, 0, 0]);
  p.add('metal:#8a9096', rbox(3.9, 0.06, 0.06), [0, 0.03, 0.55]);
};
export const mill: Q = (p) => {
  p.add('rock:#a9a294', cyl(0.95, 0.5, 0.95, 36), [0, 0.25, 1]).add('wood:#8a5f38', cyl(0.14, 2.3), [0, 1.5, 1]).add('wood:#7a5030', rbox(1.5, 0.22, 1.5, 0.05), [0, 1.0, 1]).add('wood:#6a4526', rbox(2.5, 0.3, 0.32, 0.05), [0, 2.6, 1]);
  for (const s of [-1, 1]) p.add('wood:#6a4526', rbox(0.28, 2.6, 0.32, 0.04), [s * 1.1, 1.3, 1]);
  for (let i = 0; i < 9; i++) p.add('metal:#8a7a5a', hoop(0.145, 0.03), [0, 1.3 + i * 0.13, 1], [PI / 2 + 0.14, 0, 0]);
  for (let i = 0; i < 20; i++) p.add(i % 3 ? 'gloss:#c73a2c' : 'gloss:#a9b83c', orb(0.1), [Math.cos(i * 2.4) * (0.35 + (i % 4) * 0.12), 0.55 + (i % 3) * 0.08, 1 + Math.sin(i * 2.4) * (0.35 + (i % 4) * 0.12)]);
};
export const lens: Q = (p) => {
  p.add('metal:#8a7038', turned([[0, 0], [0.6, 0], [0.5, 0.2], [0.34, 0.9], [0.55, 1], [0, 1]]), [0, 0, 0.9]).add('glow:#fff2b8', orb(0.22), [0, 1.75, 0.9]);
  for (let i = 0; i < 7; i++) p.add(i === 3 ? 'veil:#fff3c8' : 'veil:#a8e0ea', hoop(0.62 - Math.abs(i - 3) * 0.08, 0.05), [0, 1.2 + i * 0.18, 0.9], [PI / 2, 0, 0]);
  for (let i = 0; i < 6; i++) p.bar('metal:#c9a04a', [Math.cos(i * 1.047) * 0.66, 1, 0.9 + Math.sin(i * 1.047) * 0.66], [Math.cos(i * 1.047) * 0.66, 2.5, 0.9 + Math.sin(i * 1.047) * 0.66], 0.022);
  p.add('metal:#8a7038', turned([[0.7, 0], [0.4, 0.3], [0.08, 0.42], [0, 0.42]]), [0, 2.5, 0.9]);
};
export const stoolAt = (x: number, z: number): Q => (p) => void stool(p, 'wood:#8a5f38', x, z);
export const ovens: Q = (p) => {
  p.add('brick:#b5684a', rbox(2.8, 2.3, 1, 0.05), [0, 1.15, 0.5]).add('brick:#a65c40', rbox(1.1, 3.8, 0.7, 0.05), [0, 4.1, 0.4]);
  for (const s of [-1, 1]) p.add('plain:#1e1512', cyl(0.42, 0.06, 0.42, 30), [s * 0.68, 1.3, 1.0], [PI / 2, 0, 0]).add('glow:#ff9a3a', orb(0.2), [s * 0.68, 1.14, 1.0], [0, 0, 0], [1.3, 0.5, 0.3]).add('rock:#8a8278', hoop(0.44, 0.07, PI), [s * 0.68, 1.3, 1.03]).add('plain:#c98a45', orb(0.13), [s * 0.68 + 0.12, 1.02, 1.05], [0, 0, 0], [1.4, 0.7, 0.8]);
  p.add('rock:#9a9186', rbox(2.95, 0.12, 1.16, 0.03), [0, 0.86, 0.56]);
};

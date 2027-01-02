import { memo, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { cyl, hoop, orb, rbox, turned } from '../denbora/scene/Kit';
import { Draw, put, stuff, useParts, type P3, type S } from '../gelak/scene/build';
import { bench, casks, column, crates, drape, globe, lens, picture, pipes, plant, press, reactorCore, reeds, sacks, telescope } from '../gelak/scene/props';
import type { looks } from './Kit';

/** The place around each game: a village clearing, a concert hall, a quay, a square in Paris… */
const PI = Math.PI;
type Q = (p: S) => void;
const seedy = (i: number) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;

// ---- Big pieces, facing +z ----
const tree = (c = '#4f9a3f', s = 1, trunk = '#7a5030'): Q => (p) => {
  p.tube('wood:' + trunk, [[0, 0, 0], [0.1 * s, 1.2 * s, 0], [0, 2.4 * s, 0.1]], 0.2 * s, 9, 4);
  for (const [x, y, z, r] of [[0, 3.3, 0, 1.25], [0.85, 2.8, 0.3, 0.9], [-0.9, 2.9, 0.1, 0.95], [0.1, 2.7, 0.9, 0.85], [0, 4.1, -0.1, 0.8]]) p.add('plain:' + c, new T.IcosahedronGeometry(r * s, 2), [x * s, y * s, z * s], [x, y, 0]);
};
const pine = (c = '#2f7a4a', s = 1): Q => (p) => {
  p.add('wood:#6a4526', cyl(0.16 * s, 1.2 * s), [0, 0.6 * s, 0]);
  for (let i = 0; i < 4; i++) p.add('plain:' + c, new T.ConeGeometry((1.45 - i * 0.3) * s, 1.5 * s, 11), [0, (1.5 + i * 0.85) * s, 0], [0, i, 0]);
};
/** A Basque farmhouse: low roof, white walls and red timber. */
export const caserio = (paint = '#a5332a'): Q => (p) => {
  const w = 2.9,
    roof = new T.Shape().moveTo(-w, 2.7).lineTo(0, 4.5).lineTo(w, 2.7).lineTo(-w, 2.7);
  p.add('rock:#b5a98f', rbox(w * 2, 1.3, 4, 0.05), [0, 0.65, -2]).add('plaster:#fbf6ea', rbox(w * 2, 1.5, 4, 0.03), [0, 2, -2]).add('plaster:#fbf6ea', new T.ExtrudeGeometry(roof, { depth: 4, bevelEnabled: false }), [0, 0, -4]);
  for (const s of [-1, 1]) p.add('brick:#b85a3a', rbox(3.7, 0.16, 4.9, 0.04), [s * 1.62, 3.72, -1.95], [0, 0, -s * 0.555]);
  for (const x of [-2.8, -1.4, 0, 1.4, 2.8]) p.add('wood:' + paint, rbox(0.14, x ? 1.5 : 2.6, 0.08, 0.02), [x, x ? 2 : 2.6, 0.02]);
  p.add('wood:' + paint, rbox(w * 2, 0.16, 0.1, 0.02), [0, 1.36, 0.02]).add('wood:' + paint, rbox(w * 2, 0.14, 0.1, 0.02), [0, 2.72, 0.02]);
  p.add('plain:#2b2018', rbox(1.2, 1.2, 0.06, 0.02), [0, 0.6, 0.02]).add('wood:' + paint, hoop(0.6, 0.09, PI), [0, 1.05, 0.04]);
  for (const x of [-2.1, -0.7, 0.7, 2.1]) p.add('glow:#ffe6ac', rbox(0.5, 0.6, 0.03, 0.01), [x, 2.02, 0.03]).add('wood:' + paint, rbox(0.17, 0.64, 0.06, 0.01), [x - 0.35, 2.02, 0.05]).add('wood:' + paint, rbox(0.17, 0.64, 0.06, 0.01), [x + 0.35, 2.02, 0.05]);
  p.add('rock:#a59a86', rbox(0.6, 1.3, 0.6, 0.05), [1.6, 4, -2.8]);
  for (let i = 0; i < 8; i++) p.add(i % 2 ? 'plain:#d8432f' : 'plain:#f08a9a', orb(0.1), [-2.3 + i * 0.66, 1.52, 0.16]);
};
/** Paris houses: pale stone, balconies and blue slate. */
export const paris = (w = 5, shop = '#8a2f3a'): Q => (p) => {
  p.add('plaster:#efe6d4', rbox(w, 7, 3, 0.05), [0, 3.5, -1.5]).add('plain:#55647c', turned([[w * 0.5, 7], [w * 0.47, 7.1], [w * 0.41, 8.8], [0, 9.1]], 4), [0, 0, -1.5], [0, PI / 4, 0], [1.38, 1, 0.84]).add('plaster:#e2d8c2', rbox(w + 0.3, 0.24, 3.3, 0.05), [0, 6.95, -1.5]);
  const n = Math.round(w / 1.25);
  for (let f = 0; f < 3; f++) {
    p.add('plaster:#e2d8c2', rbox(w + 0.14, 0.14, 0.24, 0.03), [0, 2.1 + f * 1.65, 0.08]);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 1.2,
        y = 2.95 + f * 1.65;
      p.add((i + f) % 3 ? 'glow:#cfe4f4' : 'glow:#ffe2a4', new T.BoxGeometry(0.56, 1.05, 0.04), [x, y, 0.02]).add('plain:#f8f4ea', new T.BoxGeometry(0.05, 1.05, 0.06), [x, y, 0.04]);
      for (const s of [-1, 1]) p.add('wood:#8fa6b8', new T.BoxGeometry(0.2, 1.08, 0.06), [x + s * 0.4, y, 0.05]);
      p.add('metal:#2c343e', new T.BoxGeometry(0.9, 0.05, 0.05), [x, y - 0.18, 0.28]);
      for (let k = 0; k < 6; k++) p.bar('metal:#2c343e', [x - 0.42 + k * 0.17, y - 0.56, 0.28], [x - 0.42 + k * 0.17, y - 0.18, 0.28], 0.014, 0.014, 5);
    }
  }
  p.add('wood:' + shop, rbox(w - 0.3, 1.8, 0.12, 0.03), [0, 0.95, 0.02]).add('glow:#ffe9b8', rbox(w - 1.7, 1.05, 0.05, 0.02), [-0.5, 1, 0.1]).add('wood:#2f2620', rbox(0.8, 1.55, 0.05, 0.02), [w / 2 - 0.85, 0.82, 0.1]);
  for (let i = 0; i < 9; i++) p.add('cloth:' + (i % 2 ? '#fff8ea' : shop), rbox((w - 0.2) / 9, 0.04, 1.1, 0.005), [-w / 2 + 0.1 + ((w - 0.2) / 9) * (i + 0.5), 1.92, 0.55], [0.4, 0, 0]);
};
const terrace = (c: string): Q => (p) => {
  p.add('metal:#3a3f46', cyl(0.04, 2.5), [0, 1.25, 0]).add('cloth:' + c, new T.ConeGeometry(1.5, 0.62, 8), [0, 2.55, 0]).add('cloth:#fff8ea', new T.ConeGeometry(0.75, 0.33, 8), [0, 2.73, 0]).add('wood:#c99a62', cyl(0.62, 0.06), [0, 0.78, 0]).add('metal:#3a3f46', cyl(0.3, 0.05), [0, 0.03, 0]);
  for (const a of [0.5, 2.6, 4.7]) p.add('wood:#9a6c3c', cyl(0.24, 0.06), [Math.cos(a) * 1.05, 0.48, Math.sin(a) * 1.05]).add('metal:#3a3f46', cyl(0.03, 0.46), [Math.cos(a) * 1.05, 0.23, Math.sin(a) * 1.05]).add('wood:#9a6c3c', rbox(0.42, 0.42, 0.05, 0.03), [Math.cos(a) * 1.28, 0.82, Math.sin(a) * 1.28], [0, PI / 2 - a, 0]);
  p.add('gloss:#ffffff', cyl(0.09, 0.1, 0.11), [0.2, 0.87, 0.1]).add('gloss:#c98a45', orb(0.1), [-0.2, 0.87, -0.05], [0, 0, 0], [1.4, 0.6, 0.8]);
};
const lantern = (c = '#2c343e', h = 3.4): Q => (p) => void p.add('metal:' + c, turned([[0, 0], [0.26, 0], [0.22, 0.22], [0.09, 0.36], [0.06, h - 0.3], [0.13, h - 0.2], [0, h - 0.2]], 16)).add('glow:#ffe6a8', turned([[0, 0], [0.13, 0], [0.22, 0.4], [0, 0.4]], 6), [0, h - 0.2, 0]).add('metal:' + c, turned([[0.27, 0], [0.06, 0.2], [0, 0.32]], 6), [0, h + 0.2, 0]);
const eiffel: Q = (p) => {
  const m = 'metal:#8a6f56',
    at = (y: number) => 3.1 * Math.exp(-y * 0.17) - 0.02;
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i < 9; i++) {
    const y0 = i * 1.75,
      y1 = y0 + 1.75;
    p.bar(m, [a * at(y0), y0, b * at(y0)], [a * at(y1), y1, b * at(y1)], 0.15 - i * 0.011);
    p.bar(m, [a * at(y0), y0, b * at(y0)], [-a * at(y1), y1, b * at(y1)], 0.045, 0.045, 5).bar(m, [a * at(y0), y0, b * at(y0)], [a * at(y1), y1, -b * at(y1)], 0.045, 0.045, 5);
  }
  for (const y of [3.5, 7.2, 14.6]) p.add(m, rbox(at(y) * 2 + 0.7, 0.34, at(y) * 2 + 0.7, 0.05), [0, y, 0]);
  for (const r of [0, PI / 2]) p.add(m, hoop(2.1, 0.11, PI), [0, 1.2, 0], [0, r, 0]);
  p.bar(m, [0, 15, 0], [0, 18.4, 0], 0.2, 0.03).add('glow:#ffe6a8', orb(0.18), [0, 18.4, 0]);
};
export const lighthouse: Q = (p) => {
  for (let i = 0; i < 6; i++) p.add(i % 2 ? 'plaster:#fbf7ee' : 'plaster:#d9452f', turned([[1.7 - i * 0.16, i * 1.5], [1.7 - (i + 1) * 0.16, (i + 1) * 1.5], [0, (i + 1) * 1.5]], 30));
  p.add('metal:#2c3f52', turned([[0, 9], [1.3, 9], [1.3, 9.2], [0, 9.2]], 26)).add('glow:#fff2b8', cyl(0.5, 1.3), [0, 9.9, 0]).add('clear', cyl(0.72, 1.4), [0, 9.9, 0]).add('gloss:#d9452f', turned([[0.95, 10.6], [0.3, 11.4], [0, 11.6]], 24));
  for (let i = 0; i < 14; i++) p.bar('metal:#2c3f52', [Math.cos(i * 0.449) * 1.22, 9.2, Math.sin(i * 0.449) * 1.22], [Math.cos(i * 0.449) * 1.22, 9.75, Math.sin(i * 0.449) * 1.22], 0.025);
  p.add('metal:#2c3f52', hoop(1.22, 0.035), [0, 9.75, 0], [PI / 2, 0, 0]).add('wood:#2f5f7a', rbox(0.9, 1.7, 0.1, 0.04), [0, 0.85, 1.66]);
  for (const y of [3.2, 5.6]) p.add('glow:#ffe6ac', rbox(0.4, 0.66, 0.1, 0.04), [0, y, 1.62 - y * 0.105]);
};
export const cottage = (wall: string, roof: string): Q => (p) => {
  const s = new T.Shape().moveTo(-1.9, 2.4).lineTo(0, 4).lineTo(1.9, 2.4).lineTo(-1.9, 2.4);
  p.add('planks:' + wall, rbox(3.8, 2.4, 3, 0.04), [0, 1.2, -1.5]).add('planks:' + wall, new T.ExtrudeGeometry(s, { depth: 3, bevelEnabled: false }), [0, 0, -3]);
  for (const k of [-1, 1]) p.add('planks:' + roof, rbox(2.75, 0.12, 3.5, 0.03), [k * 1.08, 3.28, -1.5], [0, 0, -k * 0.7]);
  p.add('wood:#fff8ea', rbox(0.96, 1.7, 0.08, 0.03), [0.8, 0.85, 0.02]).add('wood:#2f5f7a', rbox(0.78, 1.56, 0.1, 0.02), [0.8, 0.8, 0.04]).add('wood:#fff8ea', rbox(1.04, 1.04, 0.07, 0.03), [-0.85, 1.4, 0.02]).add('glow:#ffe9b0', rbox(0.84, 0.84, 0.1, 0.01), [-0.85, 1.4, 0.02]).add('wood:#fff8ea', rbox(0.05, 0.84, 0.13), [-0.85, 1.4, 0.02]).add('glow:#ffe9b0', cyl(0.3, 0.1), [0, 3.1, 0.02], [PI / 2, 0, 0]);
};
const sailboat = (hull: string, sail: string): Q => (p) => {
  p.add('gloss:' + hull, turned([[0, 0], [0.5, 0.05], [0.9, 0.5], [1, 0.95], [0.9, 0.95], [0, 0.7]], 28), [0, 0, 0], [0, 0, 0], [2.3, 1, 1]).add('wood:#c99a62', rbox(3.4, 0.08, 1.3, 0.3), [0, 0.86, 0]).bar('wood:#8a5f38', [0.1, 0.8, 0], [0.1, 6, 0], 0.08, 0.05).bar('wood:#8a5f38', [0.1, 1.5, 0], [-2, 1.5, 0], 0.05);
  const main = new T.Shape().moveTo(0, 0).lineTo(-2, 0).quadraticCurveTo(-0.9, 2.2, 0, 4.1).lineTo(0, 0),
    jib = new T.Shape().moveTo(0, 0).lineTo(1.9, 0.1).quadraticCurveTo(0.6, 1.6, 0, 3.5).lineTo(0, 0);
  for (const [s, x, y, c] of [[main, 0, 1.6, sail], [jib, 0.2, 1.4, '#fffaf0']] as const) p.add('cloth:' + c, new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), [x, y, 0]);
  for (let i = 0; i < 4; i++) p.add('gloss:#ffffff', hoop(0.17, 0.06), [-1.2 + i * 0.75, 0.62, 0.95]);
};
const bollard: Q = (p) => void p.add('metal:#2f3a44', turned([[0, 0], [0.3, 0], [0.22, 0.14], [0.17, 0.55], [0.32, 0.68], [0.28, 0.8], [0, 0.84]], 18)).tube('cloth:#d9c08a', [[0.25, 0.4, 0], [0, 0.34, 0.26], [-0.25, 0.38, 0], [0, 0.44, -0.25], [0.25, 0.4, 0]], 0.05, 6, 5);
const ruin = (h = 5): Q => (p) => {
  for (let i = 0; i < 4; i++) put(p, (i - 1.5) * 1.7, 0.5, -0.3, 0, column('rock:#e2d2ac', i === 3 ? h * 0.55 : h));
  p.add('rock:#d2c098', rbox(7.4, 0.25, 2, 0.04), [0, 0.13, 0]).add('rock:#d2c098', rbox(6.9, 0.25, 1.6, 0.04), [0, 0.38, 0]).add('rock:#d9c9a0', rbox(4.5, 0.6, 1, 0.05), [-0.85, h + 0.8, 0.05]).add('rock:#cdbb92', new T.CylinderGeometry(0, 2.5, 1.1, 3, 1), [-0.85, h + 1.6, 0.05], [0, PI, 0], [1, 1, 0.3]).add('rock:#cdbb92', rbox(0.7, 0.6, 0.7, 0.08), [2.9, 0.75, 1], [0.3, 0.5, 0.1]);
};
export const tower = (c = '#b8ab94'): Q => (p) => {
  p.add('brick:' + c, turned([[0, 0], [1.9, 0], [1.65, 0.7], [1.6, 7], [1.95, 7.5], [1.95, 8.2], [0, 8.2]], 26));
  for (let i = 0; i < 9; i++) p.add('brick:' + c, rbox(0.66, 0.7, 0.44, 0.03), [Math.cos(i * 0.698) * 1.75, 8.5, Math.sin(i * 0.698) * 1.75], [0, -i * 0.698 + PI / 2, 0]);
  for (const y of [2.6, 5]) p.add('plain:#2b2420', rbox(0.3, 0.95, 0.2, 0.08), [0, y, 1.55]);
  p.add('wood:#6a4526', rbox(1, 1.7, 0.2, 0.1), [0, 0.9, 1.72]).bar('wood:#6a4526', [0, 8.2, 0], [0, 11, 0], 0.05).add('cloth:#c8402f', rbox(1.3, 0.75, 0.03, 0.01), [0.66, 10.5, 0]);
};
const obelisk: Q = (p) => void p.add('rock:#d9bd84', rbox(1.5, 0.5, 1.5, 0.05), [0, 0.25, 0]).add('rock:#e3c992', new T.CylinderGeometry(0.44, 0.72, 5.4, 4), [0, 3.2, 0], [0, PI / 4, 0]).add('metal:#e0b040', new T.ConeGeometry(0.46, 0.75, 4), [0, 6.25, 0], [0, PI / 4, 0]);
export const solidOn = (k: number, c: string): Q => (p) => {
  const g = [new T.BoxGeometry(1.5, 1.5, 1.5), new T.IcosahedronGeometry(1.05), new T.ConeGeometry(0.95, 1.8, 4), new T.DodecahedronGeometry(1), new T.OctahedronGeometry(1.15), new T.TorusGeometry(0.8, 0.3, 14, 30)][k % 6];
  p.add('rock:#e9dfc6', turned([[0, 0], [0.95, 0], [0.9, 0.25], [0.6, 0.4], [0.55, 1.5], [0.9, 1.7], [0.95, 1.9], [0, 1.9]], 28)).add('gloss:' + c, g, [0, 3.1, 0], [0.5, 0.7, 0.15]);
};
export const arcade = (c = 'plaster:#f2e8d0', roof = '#3f6fb8'): Q => (p) => {
  for (let i = 0; i < 4; i++) put(p, (i - 1.5) * 2, 0, 0, 0, column(c, 3.6));
  for (let i = 0; i < 3; i++) p.add(c, hoop(0.85, 0.15, PI), [(i - 1) * 2, 3.55, 0.36]);
  p.add(c, rbox(6.9, 0.75, 1, 0.05), [0, 4.85, 0.36]).add('brick:' + roof, rbox(7.3, 0.2, 2.2, 0.04), [0, 5.45, -0.1], [0.28, 0, 0]).add(c, rbox(6.9, 5, 0.2, 0.03), [0, 2.5, -1.5]);
  for (let i = 0; i < 3; i++) p.add('gloss:' + ['#f0b63a', '#d8553a', '#3fa68a'][i], cyl(0.55, 0.06, 0.55, [3, 4, 6][i]), [(i - 1) * 2, 2.4, -1.36], [PI / 2, 0, 0]);
};
const abacus: Q = (p) => {
  for (const s of [-1, 1]) p.add('wood:#8a5226', rbox(0.3, 4.4, 0.4, 0.06), [s * 2.4, 2.2, 0]);
  for (const y of [0.3, 4.3]) p.add('wood:#8a5226', rbox(5.1, 0.3, 0.45, 0.06), [0, y, 0]);
  for (let r = 0; r < 5; r++) {
    p.bar('metal:#c9a04a', [-2.3, 0.95 + r * 0.72, 0], [2.3, 0.95 + r * 0.72, 0], 0.04);
    for (let i = 0; i < 7; i++) p.add('gloss:' + ['#d8432f', '#f0b63a', '#2f8a5a', '#2f6fd0', '#8a4fc0'][r], orb(0.27), [-2 + i * 0.46 + (i > (r * 3) % 6 ? 1.1 : 0), 0.95 + r * 0.72, 0], [0, 0, 0], [0.75, 1, 1]);
  }
};
const organ: Q = (p) => {
  p.add('wood:#6a3a24', rbox(7, 2.2, 1.6, 0.08), [0, 1.1, 0]).add('wood:#7f4a2e', rbox(7.3, 0.25, 1.9, 0.05), [0, 2.3, 0]).add('gloss:#fbf7ee', rbox(3, 0.12, 0.5, 0.02), [0, 1.5, 0.95]);
  for (let i = 0; i < 10; i++) p.add('gloss:#22201f', rbox(0.11, 0.13, 0.3, 0.02), [-1.3 + i * 0.28, 1.58, 0.85]);
  for (let i = 0; i < 15; i++) {
    const h = 6.2 - Math.abs(i - 7) * 0.42 + (i % 2) * 0.3;
    p.add('metal:#e0b85a', cyl(0.2, h), [(i - 7) * 0.46, 2.4 + h / 2, 0.1]).add('metal:#e0b85a', new T.ConeGeometry(0.2, 0.3, 20), [(i - 7) * 0.46, 2.4 + h + 0.1, 0.1]).add('plain:#2b1a12', rbox(0.2, 0.14, 0.06), [(i - 7) * 0.46, 3, 0.29]);
  }
};
const drum = (c: string): Q => (p) => {
  p.add('gloss:' + c, cyl(1.1, 1.5, 1.1, 36), [0, 0.95, 0]).add('paper:#fff6e2', cyl(1.05, 0.06, 1.05, 36), [0, 1.72, 0]);
  for (const y of [0.24, 1.68]) p.add('metal:#d9b25a', hoop(1.1, 0.07), [0, y, 0], [PI / 2, 0, 0]);
  for (let i = 0; i < 12; i++) p.bar('cloth:#fff6e2', [Math.cos(i * 0.5236) * 1.12, 0.3, Math.sin(i * 0.5236) * 1.12], [Math.cos((i + 1) * 0.5236) * 1.12, 1.62, Math.sin((i + 1) * 0.5236) * 1.12], 0.03, 0.03, 5);
  p.bar('wood:#c99a62', [-0.7, 1.85, 0.2], [0.6, 2.15, -0.3], 0.05).add('wood:#c99a62', orb(0.12), [0.62, 2.16, -0.3]);
};
const grandPiano: Q = (p) => {
  const s = new T.Shape().moveTo(-1.5, 0).lineTo(1.5, 0).lineTo(1.5, 1.4).quadraticCurveTo(1.4, 2.3, 0.5, 2.6).quadraticCurveTo(-0.5, 3, -0.7, 3.6).quadraticCurveTo(-1.4, 3.9, -1.5, 3).lineTo(-1.5, 0);
  p.add('gloss:#1f1c22', new T.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false }), [0, 1.4, 0], [-PI / 2, 0, 0]).add('gloss:#1f1c22', new T.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }), [0.35, 2.1, 0], [-PI / 2, -0.7, 0]).add('gloss:#fbf7ee', rbox(2.7, 0.08, 0.5, 0.02), [0, 1.45, 0.2]).add('gloss:#1f1c22', rbox(3, 0.16, 0.7, 0.03), [0, 1.34, 0.22]);
  for (let i = 0; i < 14; i++) if (i % 7 !== 2 && i % 7 !== 6) p.add('gloss:#1f1c22', rbox(0.09, 0.1, 0.3, 0.01), [-1.2 + i * 0.19, 1.52, 0.1]);
  for (const [x, z] of [[-1.25, 0], [1.25, 0], [-0.9, -2.9]]) p.add('gloss:#1f1c22', turned([[0.06, 0], [0.09, 0.2], [0.13, 1.3], [0, 1.4]], 14), [x, 0, z]);
};
const spotlight = (c: string): Q => (p) => {
  p.add('metal:#3a3f4c', rbox(1, 0.12, 1, 0.04), [0, 0.06, 0]).add('metal:#3a3f4c', cyl(0.07, 4.2), [0, 2.1, 0]).add('metal:#2a2e3a', turned([[0, 0], [0.34, 0.05], [0.5, 0.9], [0.44, 0.9], [0, 0.8]], 24), [0, 4.3, -0.3], [1.1, 0, 0]).add('glow:' + c, cyl(0.42, 0.05), [0, 4.66, 0.44], [1.1, 0, 0]);
};
/** Rows of velvet seats rising away from the stage. */
const stalls = (c: string): Q => (p) => {
  for (let r = 0; r < 3; r++) {
    p.add('wood:#4a2c20', rbox(6.4, 0.5 + r * 0.5, 1.15, 0.04), [0, 0.25 + r * 0.25, -r * 1.15]);
    for (let i = 0; i < 7; i++) p.add('cloth:' + c, rbox(0.66, 0.2, 0.6, 0.08), [(i - 3) * 0.86, 0.72 + r * 0.5, -r * 1.15 + 0.1]).add('cloth:' + c, rbox(0.66, 0.85, 0.16, 0.08), [(i - 3) * 0.86, 1.1 + r * 0.5, -r * 1.15 - 0.24]);
  }
};
export const dome: Q = (p) => {
  p.add('plaster:#eef2f6', cyl(2.8, 3, 2.8, 36), [0, 1.5, 0]).add('metal:#9fb4c6', new T.SphereGeometry(2.9, 36, 18, 0, PI * 2, 0, PI / 2), [0, 3, 0]).add('metal:#3f7fc4', hoop(2.88, 0.13), [0, 3, 0], [PI / 2, 0, 0]).add('plain:#14233f', rbox(0.95, 3, 0.9, 0.1), [0, 4.3, 1.95], [-0.62, 0, 0]);
  p.bar('metal:#dfe6ec', [0, 4.1, 1.2], [0, 6.3, 3.3], 0.3, 0.42, 22).add('glow:#9fe0ff', cyl(0.36, 0.05), [0, 6.33, 3.33], [0.76, 0, 0]).add('metal:#3f7fc4', rbox(1, 1.8, 0.1, 0.04), [0, 0.9, 2.78]);
  for (const a of [-0.8, 0.8]) p.add('glow:#9fe0ff', rbox(0.9, 0.6, 0.06, 0.03), [Math.sin(a) * 2.8, 1.8, Math.cos(a) * 2.8], [0, a, 0]);
};
const dish: Q = (p) => {
  p.add('metal:#8fa0b0', turned([[0, 0], [0.8, 0], [0.5, 0.3], [0.2, 0.5], [0.2, 2.2], [0, 2.2]], 20)).add('plaster:#f4f7fa', turned([[0, 0], [0.9, 0.16], [1.7, 0.62], [2.1, 1.15], [2.04, 1.18], [1.65, 0.7], [0.88, 0.24], [0, 0.08]], 36), [0, 2.4, 0], [0.8, 0.3, 0]);
  p.bar('metal:#8fa0b0', [0, 2.5, 0], [0.35, 3.7, 1.25], 0.05).add('glow:#ff7a5a', orb(0.13), [0.35, 3.74, 1.28]);
};
const rocket: Q = (p) => {
  p.add('gloss:#f4f7fa', turned([[0.6, 0.9], [0.95, 1.6], [1, 3.6], [0.7, 5.4], [0.2, 6.5], [0, 6.7]], 30)).add('gloss:#d8432f', turned([[0.72, 5.32], [0.2, 6.52], [0, 6.75]], 30)).add('metal:#5a6570', turned([[0.3, 1], [0.62, 0.4], [0.5, 0.4], [0, 0.9]], 24)).add('metal:#c9a04a', hoop(0.42, 0.08), [0, 4, 0.92], [-0.1, 0, 0]).add('glow:#8fe0ff', cyl(0.38, 0.05), [0, 4, 0.93], [PI / 2 - 0.1, 0, 0]);
  for (let i = 0; i < 3; i++) {
    const s = new T.Shape().moveTo(0, 0).lineTo(1, -1.1).lineTo(1, -0.1).lineTo(0, 1.6).lineTo(0, 0);
    p.add('gloss:#d8432f', new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }), [Math.cos(i * 2.094 + 0.5) * 0.85, 1.2, Math.sin(i * 2.094 + 0.5) * 0.85], [0, -i * 2.094 - 0.5, 0]);
  }
};
const mushrooms: Q = (p) => {
  for (const [x, z, s, c] of [[0, 0, 1, '#d8432f'], [0.95, 0.5, 0.62, '#e8852c'], [-0.8, 0.6, 0.72, '#d8432f']] as const) {
    p.add('plaster:#f6ecd8', turned([[0, 0], [0.26, 0], [0.18, 0.5], [0.2, 1.1], [0, 1.1]], 18), [x, 0, z], [0, 0, 0], s).add('gloss:' + c, turned([[0, 1], [0.85, 0.95], [0.78, 1.3], [0.4, 1.62], [0, 1.72]], 28), [x, 0, z], [0, 0, 0], s);
    for (let i = 0; i < 6; i++) p.add('gloss:#fff8ea', orb(0.1 * s), [x + Math.cos(i * 1.05) * 0.55 * s, 1.42 * s, z + Math.sin(i * 1.05) * 0.55 * s], [0, 0, 0], [1, 0.5, 1]);
  }
};
const boulders: Q = (p) => {
  for (const [x, z, s] of [[0, 0, 1.25], [1.4, 0.3, 0.8], [-1.2, 0.5, 0.65], [0.5, 0.9, 0.4]]) p.add('rock:#9a9f94', new T.IcosahedronGeometry(s, 2), [x, s * 0.45, z], [x, s, z], [1.2, 0.85, 1]).add('plain:#77a04e', orb(s * 0.7), [x, s * 1.02, z], [0, 0, 0], [1.1, 0.3, 0.95]);
};
const flowers = (a: string, b: string): Q => (p) => {
  for (let i = 0; i < 26; i++) {
    const x = (seedy(i) - 0.5) * 3,
      z = (seedy(i + 40) - 0.5) * 1.6,
      h = 0.3 + seedy(i + 9) * 0.35;
    p.bar('plain:#4f8a3f', [x, 0, z], [x, h, z], 0.02, 0.02, 5).add('plain:' + (i % 3 ? a : b), new T.IcosahedronGeometry(0.1, 1), [x, h, z], [0, 0, 0], [1, 0.7, 1]);
  }
  for (let i = 0; i < 12; i++) p.add('plain:#5f9a48', new T.IcosahedronGeometry(0.3, 1), [(seedy(i + 3) - 0.5) * 3, 0.1, (seedy(i + 77) - 0.5) * 1.6], [0, 0, 0], [1, 0.55, 1]);
};
const waterfall: Q = (p) => {
  for (let i = 0; i < 26; i++) p.add('rock:#8a9084', new T.IcosahedronGeometry(1.3 + seedy(i) * 0.9, 1), [(seedy(i + 5) - 0.5) * 9, seedy(i + 20) * 6, -1.6 - seedy(i + 31) * 1.6], [i, i * 2, 0]);
  p.add('glow:#c9f0fb', rbox(1.9, 7, 0.3, 0.14), [0, 3.5, -0.5]).add('veil:#e8fbff', rbox(2.3, 7, 0.4, 0.18), [0, 3.5, -0.4]).add('veil:#5fc3e6', cyl(3, 0.14, 3, 36), [0, 0.1, 1.2]);
  for (let i = 0; i < 11; i++) p.add('rock:#9aa094', new T.IcosahedronGeometry(0.45, 1), [Math.cos(i * 0.33 - 0.1) * 3, 0.15, 1.2 + Math.sin(i * 0.33 - 0.1) * 3], [i, 0, 0]);
  for (let i = 0; i < 9; i++) p.add('plain:#4f8f3f', orb(0.8), [(i - 4) * 1.1, 6.6 + seedy(i) * 0.6, -1.5], [0, 0, 0], [1.1, 0.6, 1]);
};
const easel = (bg: string, a: string, b: string, c: string): Q => (p) => {
  for (const s of [-1, 1]) p.bar('wood:#b08350', [s * 1.1, 0, 0.5], [s * 0.3, 4.6, -0.1], 0.09);
  p.bar('wood:#b08350', [0, 0, -1.5], [0, 4.4, -0.15], 0.08).add('wood:#b08350', rbox(3, 0.16, 0.34, 0.04), [0, 1.3, 0.42]);
  put(p, 0, 2.7, 0.34, 0, (q) => {
    q.add('wood:#e9d9b8', rbox(2.9, 2.5, 0.12, 0.02)).add('paper:' + bg, rbox(2.72, 2.32, 0.02, 0.005), [0, 0, 0.07]);
    q.add('plain:' + a, cyl(0.46, 0.02, 0.46, 30), [0.6, 0.5, 0.09], [PI / 2, 0, 0]).add('plain:' + b, new T.CylinderGeometry(0.85, 0.85, 0.02, 3), [-0.5, -0.4, 0.09], [PI / 2, 0, PI]).add('plain:' + c, rbox(2.72, 0.5, 0.02, 0.005), [0, -0.9, 0.095]);
  });
};
const tubes: Q = (p) => {
  ['#e0392c', '#f5bd22', '#2f74e0'].forEach((c, i) => {
    p.add('metal:#dfe4e8', turned([[0, 0], [0.5, 0], [0.5, 1.9], [0.2, 2.15], [0.2, 2.3], [0, 2.3]], 24), [(i - 1) * 1.25, 0, 0], [0, 0, 0], [1, 1, 0.6]).add('gloss:' + c, cyl(0.515, 0.9, 0.515), [(i - 1) * 1.25, 1, 0], [0, 0, 0], [1, 1, 0.62]).add('gloss:' + c, cyl(0.27, 0.34, 0.27, 12), [(i - 1) * 1.25, 2.45, 0]);
    p.add('gloss:' + c, orb(0.75), [(i - 1) * 1.3, 0.03, 1.25], [0, 0, 0], [1.1, 0.06, 0.8]);
  });
};
const pencils: Q = (p) => {
  p.add('gloss:#3f6fb0', turned([[0, 0], [1.1, 0], [1.1, 2.2], [1, 2.2], [1, 0.2], [0, 0.2]], 30));
  ['#e0392c', '#f5bd22', '#2f8a5a', '#8a4fc0', '#e8852c'].forEach((c, i) => {
    const a = i * 1.257,
      top: P3 = [Math.cos(a) * 1.1, 4.3 + (i % 2) * 0.5, Math.sin(a) * 1.1];
    p.bar('gloss:' + c, [Math.cos(a) * 0.5, 0.4, Math.sin(a) * 0.5], top, 0.2, 0.2, 6).bar('wood:#ecc990', top, [top[0] * 1.14, top[1] + 0.5, top[2] * 1.14], 0.2, 0.02, 6);
  });
};
/** A museum wall with two paintings. */
const gallery = (wall: string, list: [string, string, string][]): Q => (p) => {
  p.add('plaster:' + wall, rbox(7.2, 6, 0.4, 0.04), [0, 3, -0.2]).add('wood:#5a3a2a', rbox(7.3, 0.4, 0.5, 0.04), [0, 0.2, -0.18]).add('gloss:#c9a04a', rbox(7.3, 0.24, 0.6, 0.06), [0, 5.9, -0.16]);
  list.forEach(([bg, a, b], i) => put(p, (i - (list.length - 1) / 2) * 3.3, 0.5, 0, 0, picture(2.4, 1.9, bg, [[a, -0.4, 0.3, 0.3], [b, 0.3, -0.2, 0.46], [a, 0.55, 0.55, 0.16]], 'gloss:#c9a04a', 2.7)));
};
const ropes: Q = (p) => {
  for (const x of [-1.6, 0, 1.6]) p.add('metal:#d9b25a', turned([[0, 0], [0.24, 0], [0.2, 0.08], [0.04, 0.12], [0.04, 0.95], [0.1, 1.05], [0, 1.12]], 18), [x, 0, 0]);
  for (const x of [-0.8, 0.8]) p.tube('cloth:#a8202f', [[x - 0.8, 0.95, 0], [x, 0.62, 0], [x + 0.8, 0.95, 0]], 0.05, 7, 7);
};
const hut: Q = (p) => void p.add('wood:#8a5f38', rbox(2.6, 1, 0.9, 0.04), [0, 0.5, 0]).add('wood:#c99a62', rbox(2.8, 0.1, 1.1, 0.03), [0, 1.05, 0]);

interface Setting {
  deck: string;
  band: string;
  rim: string;
  ground: string;
  /** The land beyond, to the horizon. */
  beyond: string;
  /** Behind the game, in the middle. */
  hero: Q;
  /** A ring around it, nearest first, from left to right behind the player’s view. */
  ring: Q[];
  /** Farther away. */
  far: Q[];
  /** Low things, near the camera. */
  low: Q[];
  /** What runs below when the game is over a gap. */
  flow?: string;
}
type Id = keyof typeof looks;
export const settings: Partial<Record<Id, Setting>> = {
  ku: { deck: 'tiles:#f0dca8', band: 'tiles:#3f7fc4', rim: 'rock:#e0d2ae', ground: 'tiles:#d9c596', beyond: 'plain:#b9cf86', hero: abacus, ring: [arcade(), solidOn(0, '#d8553a'), solidOn(1, '#3f8fd8'), arcade(), solidOn(2, '#f0b63a'), solidOn(3, '#3fa68a')], far: [arcade('plaster:#f2e8d0', '#b85a3a'), tree('#7fae4a', 1.3)], low: [flowers('#f0b63a', '#d8553a'), bench(2.6, 'rock:#e0d2ae')], flow: '#2f9fd0' },
  doinu: { deck: 'planks:#a8683f', band: 'wood:#5a2f4a', rim: 'gloss:#c9a04a', ground: 'planks:#5a3348', beyond: 'plain:#3d2440', hero: organ, ring: [stalls('#a8304f'), drum('#d8432f'), spotlight('#ffe6a8'), grandPiano, spotlight('#ffb8e0'), drum('#2f6fd0'), stalls('#a8304f')], far: [drape(9, '#7a2347', 11), drape(9, '#8f2b52', 11)], low: [ropes, plant('#4b8f46', 'gloss:#8a4fc0')], flow: '#7a5ad0' },
  bira: { deck: 'plain:#7ab850', band: 'rock:#c9bfa6', rim: 'rock:#b0a68e', ground: 'plain:#6aa846', beyond: 'plain:#62a042', hero: caserio(), ring: [tree('#4f9a3f', 1.25), caserio('#2f6a4a'), pine('#2f7a4a', 1.2), casks(3), tree('#6aae48', 1.2), caserio('#2f4f8a'), pine('#3f8a52', 1.3)], far: [pine('#2f7a4a', 1.9), tree('#5a9a45', 1.9), pine('#357f50', 2.2)], low: [flowers('#f6f0e0', '#f0b63a'), boulders, sacks], flow: '#3fa0b8' },
  zientzia: { deck: 'tiles:#dfe7ee', band: 'metal:#4f8fc4', rim: 'metal:#8fb4d0', ground: 'tiles:#54708f', beyond: 'plain:#35506e', hero: dome, ring: [reactorCore('#4fd0e0', 4), dish, rocket, pipes(6, 'metal:#9fb4c6'), telescope, reactorCore('#f0b63a', 4), globe], far: [dish, dome, rocket], low: [hut, plant('#5fa07a', 'gloss:#3f7fc4')], flow: '#2f6fd0' },
  natura: { deck: 'plain:#78bd4c', band: 'plain:#5fa03f', rim: 'rock:#9a9f8c', ground: 'plain:#67a843', beyond: 'plain:#5f9f40', hero: waterfall, ring: [tree('#3f8f3a', 1.5), boulders, mushrooms, tree('#6ab04a', 1.3), reeds, tree('#4f9f40', 1.6), mushrooms], far: [tree('#4a913c', 2.3), pine('#2f7a4a', 2.3), tree('#5fa546', 2)], low: [flowers('#f08a9a', '#f0c93a'), boulders, reeds], flow: '#3fb0d8' },
  historia: { deck: 'rock:#e6d09a', band: 'rock:#b98f52', rim: 'rock:#cbb07a', ground: 'rock:#d8bd84', beyond: 'plain:#d2b67c', hero: ruin(5.4), ring: [ruin(4.6), obelisk, tower(), column('rock:#e2d2ac', 4), casks(2), press(), ruin(3.8), obelisk], far: [tower('#a89a80'), ruin(6), tree('#8fa04a', 1.6)], low: [boulders, crates()], flow: '#3f9fb8' },
  arte: { deck: 'planks:#e9d6b4', band: 'gloss:#e0568f', rim: 'gloss:#f5bd22', ground: 'planks:#d8b890', beyond: 'plain:#cfe0a8', hero: easel('#cfe6f4', '#f5bd22', '#2f8a5a', '#3f8fd0'), ring: [tubes, easel('#fbe3c8', '#e0392c', '#8a4fc0', '#f08a5a'), pencils, easel('#dff0d8', '#e8852c', '#2f74e0', '#4f9a3f'), tubes, pencils, easel('#f4dcec', '#f5bd22', '#e0392c', '#8a4fc0')], far: [gallery('#fbeff2', [['#cfe6f4', '#f5bd22', '#3f8fd0'], ['#fbe3c8', '#e0392c', '#8a4fc0']]), gallery('#f6f0e0', [['#dff0d8', '#e8852c', '#4f9a3f'], ['#f4dcec', '#f5bd22', '#e0392c']])], low: [plant('#4b8f46', 'gloss:#e0568f'), hut], flow: '#e878ac' },
  artistak: { deck: 'planks:#a86f42', band: 'wood:#5a2f22', rim: 'gloss:#c9a04a', ground: 'tiles:#8f7a72', beyond: 'plain:#7d8f6a', hero: gallery('#7a3444', [['#cfe6f4', '#f5bd22', '#3f8fd0'], ['#fbe3c8', '#e0392c', '#8a4fc0']]), ring: [gallery('#3f5f7a', [['#dff0d8', '#e8852c', '#4f9a3f'], ['#f4dcec', '#f5bd22', '#e0392c']]), column(), gallery('#4f6a52', [['#f6e6c0', '#2f74e0', '#e0392c'], ['#dbe6f4', '#8a4fc0', '#f5bd22']]), column(), gallery('#7a3444', [['#fbe3c8', '#2f8a5a', '#e8852c'], ['#e4dcf4', '#e0392c', '#2f74e0']])], far: [column('plaster:#ece2cc', 7), column('plaster:#ece2cc', 7)], low: [ropes, bench(2.4, 'cloth:#a8202f')] },
  french: { deck: 'tiles:#d8d0c0', band: 'tiles:#4f6fa8', rim: 'rock:#c9c0ae', ground: 'tiles:#b4aea4', beyond: 'plain:#8fae68', hero: eiffel, ring: [paris(5, '#8a2f3a'), terrace('#d8432f'), paris(5.6, '#2f5d46'), lantern(), paris(5, '#3458b8'), terrace('#3458b8'), paris(5.6, '#a5632a')], far: [paris(6, '#4a5a7a'), tree('#5f9a48', 1.8), paris(6, '#6a3a4a')], low: [lantern('#2c343e', 1.1), flowers('#d8432f', '#fff6ea'), bench(2.2, 'wood:#3f6f4a')], flow: '#4f86c8' },
  english: { deck: 'planks:#c08a54', band: 'gloss:#d9523a', rim: 'wood:#8a5f38', ground: 'planks:#8f6a48', beyond: 'plain:#2f9fd0', hero: lighthouse, ring: [cottage('#e8f0f0', '#c8492f'), crates(['#e8852c', '#f0c93a', '#6fa83a']), cottage('#f4d9a8', '#2f5f7a'), casks(3), cottage('#bfdce6', '#c8492f'), lens, cottage('#f0c8b8', '#2f5f7a')], far: [sailboat('#d9452f', '#f5bd22'), sailboat('#2f6fd0', '#f4f0e4'), sailboat('#2f8a5a', '#e8852c')], low: [bollard, sacks, bollard], flow: '#2f9fd0' },
};
/** Water that is never still. */
function Flow({ color, w, d, y }: { color: string; w: number; d: number; y: number }) {
  const m = useMemo(
    () =>
      new T.ShaderMaterial({
        uniforms: { t: { value: 0 }, c: { value: new T.Color(color) } },
        vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
        fragmentShader: `uniform float t; uniform vec3 c; varying vec3 w;
float h(vec2 p){ return sin(p.x * 0.55 + t) * sin(p.y * 0.4 - t * 0.7) + 0.5 * sin(p.x * 1.3 - p.y * 0.9 + t * 1.6) + 0.3 * sin(p.y * 2.1 + p.x * 1.7 + t * 2.1); }
void main(){ float a = h(w.xz + vec2(0.0, t * 1.4)); float foam = smoothstep(1.12, 1.3, a + 0.2 * sin(w.x * 5.0 + w.z * 4.0)); gl_FragColor = vec4(mix(c * (0.72 + 0.24 * a), vec3(0.95, 1.0, 1.0), foam * 0.75 + 0.08), 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
      }),
    [color],
  );
  useFrame((_, dt) => void (m.uniforms.t.value += Math.min(dt, 0.05)));
  return (
    <mesh position-y={y} rotation-x={-PI / 2} material={m}>
      <planeGeometry args={[w, d]} />
    </mesh>
  );
}
const polar = (a: number, r: number): [number, number, number] => [Math.sin(a) * r, -Math.cos(a) * r, -a];
/** A game on the ground, with its world all around it. `r` is where the player can walk. */
export const Arena = memo(function Arena({ id, r, bare }: { id: Id; r: number; bare: boolean }) {
  const s = settings[id]!,
    sea = id === 'english' && !bare;
  const made = useParts((p) => {
    p.add(s.band, new T.RingGeometry(r - 1.1, r - 0.55, 72), [0, 0.008, 0], [-PI / 2, 0, 0]).add(s.band, new T.RingGeometry(3.1, 3.35, 60), [0, 0.008, 0], [-PI / 2, 0, 0]);
    p.add(s.rim, turned([[r + 0.45, -0.5], [r + 1.1, -0.5], [r + 1.05, 0.16], [r + 0.5, 0.22], [r + 0.45, 0]], 72));
    // Small lights along the edge show where it ends.
    for (let i = 0; i < 24; i++) p.add('glow:#fff0b8', orb(0.11), [Math.sin(i * 0.2618 + 0.13) * (r + 0.78), 0.24, Math.cos(i * 0.2618 + 0.13) * (r + 0.78)]);
    if (bare) return void p.add('rock:#a39680', turned([[r - 2, -12], [r - 0.6, -4], [r + 0.9, -0.5]], 40));
    const stand = (a: number, d: number, f: Q, y = -0.3, size = 1) => {
      const [x, z, yaw] = polar(a, d);
      put(p, x, y, z, yaw, f, size);
    };
    stand(0, r + 6.2, s.hero);
    s.ring.forEach((f, i) => {
      const side = i % 2 ? 1 : -1,
        k = 0.52 + (i >> 1) * 0.46;
      stand(side * k, r + 5 + (i % 3) * 0.7, f);
    });
    for (let i = 0; i < 12; i++) stand(-1.75 + i * 0.318, r + 14 + (i % 3) * 2.4, s.far[i % s.far.length], sea ? -1.2 : -0.3, 1.15);
    for (let i = 0; i < 6; i++) stand(PI + (i - 2.5) * 0.5, r + 2.6 + (i % 2) * 0.7, s.low[i % s.low.length]);
  }, [id, r, bare]);
  return (
    <>
      <mesh rotation-x={-PI / 2} position-y={0.002} material={stuff(s.deck)} receiveShadow>
        <circleGeometry args={[r + 0.5, 72]} />
      </mesh>
      {!bare && (
        <mesh rotation-x={-PI / 2} position-y={-0.3} material={stuff(s.ground)} receiveShadow>
          <circleGeometry args={[r + 11, 64]} />
        </mesh>
      )}
      {!bare && !sea && (
        <mesh rotation-x={-PI / 2} position-y={-0.34} material={stuff(s.beyond)} receiveShadow>
          <circleGeometry args={[150, 48]} />
        </mesh>
      )}
      {sea && (
        <>
          <mesh position-y={-1.3} material={stuff('wood:#6a4526')}>
            <cylinderGeometry args={[r + 11, r + 11, 2, 64, 1, true]} />
          </mesh>
          <Flow color={s.flow!} w={320} d={320} y={-1.1} />
        </>
      )}
      <Draw of={made} />
    </>
  );
});
/** A river between two banks, for the games where one can fall. */
export const Gorge = memo(function Gorge({ id, far = 34 }: { id: Id; far?: number }) {
  const s = settings[id]!,
    wide = 13.5;
  const made = useParts((p) => {
    const all = [...s.ring, s.hero, ...s.far];
    for (const side of [-1, 1]) {
      let i = side > 0 ? 3 : 0;
      for (let z = 8; z > -far; z -= 7.6, i++) put(p, side * (wide + 4.2 + (i % 2) * 1.2), -2, z, -side * (PI / 2 - 0.25), all[i % all.length]);
      for (let z = 4; z > -far - 6; z -= 12, i++) put(p, side * (wide + 15), -2, z, -side * (PI / 2 - 0.2), s.far[(i >> 1) % s.far.length], 1.3);
      for (let z = 10; z > -far; z -= 5.2, i++) put(p, side * (wide + 1.1), -2, z, -side * PI * 0.5, s.low[i % s.low.length]);
      // The cut of the bank: rocks of all sizes down to the water.
      for (let k = 0; k < 44; k++) p.add('rock:#a39680', new T.IcosahedronGeometry(1.5 + seedy(k) * 1.3, 1), [side * (wide + 0.9 + seedy(k + 9) * 1.2), -3.6 - seedy(k + 30) * 7, 16 - ((k * 1.7) % (far + 30))], [k, k * 2, 0], [0.8, 1.1, 1.2]);
    }
    put(p, 0, -2, -far - 8, 0, s.hero, 1.5);
  }, [id, far]);
  return (
    <>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (wide + 40), -2.03, -20]} rotation-x={-PI / 2} material={stuff(s.beyond)} receiveShadow>
          <planeGeometry args={[80, 150]} />
        </mesh>
      ))}
      <mesh position={[0, -2.05, -far - 44]} rotation-x={-PI / 2} material={stuff(s.beyond)}>
        <planeGeometry args={[200, 80]} />
      </mesh>
      <mesh position={[0, -6.5, -far - 4]} material={stuff('rock:#a39680')}>
        <boxGeometry args={[40, 9, 0.5]} />
      </mesh>
      <Flow color={s.flow ?? '#3f9fd0'} w={34} d={120} y={-9.6} />
      <Draw of={made} />
    </>
  );
});

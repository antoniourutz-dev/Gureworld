import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Label } from '../../grand/Kit';
import { AudioManager } from '../../systems/AudioManager';
import type { AppLanguage } from '../../types/world';
import { bitsOf, noteName, rounds, scale } from '../trials';
import { gear } from './Gate';
import { bookPalette, books, Built, chair, cyl, Flame, glow, jar, mat, once, orb, pane, Parts, PI, ran, rbox, script, Sheet, Shell, shelves, slow, table, turned, write, type MachineProps, type P3, type Palette } from './Kit';

/** Ada's drawing room in London, with the machines she thought about. */
const pal = once(
  (): Palette => ({
    wood: mat('wood', '#8a4f2d'),
    dark: mat('wood', '#5b2f1e'),
    panel: mat('wood', '#e6dcc8'),
    brass: mat('metal', '#e3b24e'),
    steel: mat('metal', '#a3b0b8'),
    iron: mat('metal', '#33383d', { rough: 0.55 }),
    copper: mat('metal', '#c86f41'),
    velvet: mat('cloth', '#6d2f4a'),
    curtain: mat('cloth', '#7a3f8c', { both: true }),
    marble: mat('gloss', '#e9e4da'),
    white: mat('gloss', '#f7f1e2'),
    ember: glow('#ff7a2a'),
    sky: glow('#fff1d0'),
    green: mat('plain', '#5a8a4a'),
    rose: mat('plain', '#e58aa0'),
    blue: mat('gloss', '#3f6fa0'),
    thread: mat('cloth', '#efe2c0'),
    black: mat('gloss', '#1c1a20'),
    ...bookPalette(),
  }),
);
export const outside = () => pal().sky as T.MeshBasicMaterial;
const W = 7.4,
  D = 5.4;
const room = once(() => {
  const p = new Parts<string>();
  // Panelling and cornice
  for (const [x, z, l, turn] of [[0, -D + 0.03, W * 2, 0], [-W + 0.03, 0, D * 2, PI / 2], [W - 0.03, 0, D * 2, -PI / 2]] as const) {
    p.add('panel', rbox(l, 0.95, 0.05, 0.01), [x, 0.47, z], [0, turn, 0]).add('panel', rbox(l, 0.09, 0.13, 0.03), [x, 0.98, z], [0, turn, 0]).add('panel', rbox(l, 0.2, 0.24, 0.05), [x, 3.95, z], [0, turn, 0]);
    const n = Math.round(l / 1.25);
    for (let i = 0; i < n; i++) { const u = -l / 2 + ((i + 0.5) * l) / n, at: P3 = turn ? [x + (turn > 0 ? 0.03 : -0.03), 0.5, u] : [u, 0.5, z + 0.03]; p.add('panel', rbox(l / n - 0.26, 0.6, 0.03, 0.012), at, [0, turn, 0]); }
  }
  // Tall windows with curtains
  for (const x of [-2.15, 2.75]) {
    pane(p, 'panel', 'sky', [x, 2.35, -D + 0.02], 1.25, 2.2, 0, [2, 4]);
    p.bar('brass', [x - 1.05, 3.62, -D + 0.2], [x + 1.05, 3.62, -D + 0.2], 0.03).add('brass', orb(0.055), [x - 1.08, 3.62, -D + 0.2]).add('brass', orb(0.055), [x + 1.08, 3.62, -D + 0.2]);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) p.add('curtain', turned([[0.02, 0], [0.085, 0.02], [0.075, 0.9], [0.05, 1.5], [0.075, 2.1], [0.07, 3.15], [0, 3.16]], 12), [x + s * (0.68 + i * 0.075), 0.44, -D + 0.2 + (i % 2) * 0.05]);
  }
  pane(p, 'panel', 'sky', [-W + 0.02, 2.35, 0.9], 1.5, 2.2, PI / 2, [2, 4]);
  // Fireplace
  const f: P3 = [W - 0.02, 0, -0.35];
  p.add('marble', rbox(0.4, 1.3, 0.3, 0.02), [f[0] - 0.2, 0.65, f[2] - 0.8]).add('marble', rbox(0.4, 1.3, 0.3, 0.02), [f[0] - 0.2, 0.65, f[2] + 0.8]).add('marble', rbox(0.42, 0.3, 1.9, 0.02), [f[0] - 0.2, 1.24, f[2]]).add('marble', rbox(0.55, 0.08, 2.15, 0.02), [f[0] - 0.25, 1.43, f[2]]).add('black', new T.PlaneGeometry(1.32, 1.1), [f[0] - 0.05, 0.55, f[2]], [0, -PI / 2, 0]).add('marble', rbox(0.9, 0.05, 2.1, 0.015), [f[0] - 0.45, 0.025, f[2]]);
  for (let i = 0; i < 5; i++) p.bar('dark', [f[0] - 0.28, 0.14 + (i % 2) * 0.08, f[2] - 0.35 + i * 0.05], [f[0] - 0.2, 0.18 + (i % 2) * 0.1, f[2] + 0.3 - i * 0.03], 0.05);
  for (let i = 0; i < 9; i++) p.bar('iron', [f[0] - 0.4, 0.06, f[2] - 0.44 + i * 0.11], [f[0] - 0.4, 0.4, f[2] - 0.44 + i * 0.11], 0.012);
  p.add('brass', turned([[0.13, 0], [0.14, 0.03], [0.08, 0.06], [0.09, 0.26], [0.03, 0.34], [0, 0.35]], 24), [f[0] - 0.25, 1.47, f[2]]).add('white', cyl(0.075, 0.02), [f[0] - 0.35, 1.63, f[2]], [0, 0, PI / 2]);
  for (const z of [-0.75, 0.75]) p.add('blue', turned([[0, 0], [0.06, 0], [0.1, 0.12], [0.05, 0.26], [0.07, 0.3], [0, 0.29]], 22), [f[0] - 0.25, 1.47, f[2] + z]);
  // Library
  for (const z of [3.4]) { shelves(p, 'dark', [-W + 0.03, 0.9, z], 2.6, 5, 0.5, 0.32, PI / 2); for (let i = 0; i < 4; i++) books(p, [-W + 0.2, 0.92 + i * 0.5, z], 2.4, 3 + i * 9, PI / 2); }
  // Tables, chairs, sofa
  table(p, 'dark', [-6.45, 1.2], 0.95, 1.35, 0.9, { round: true, leg: 0.1, drawer: 'brass' });
  table(p, 'dark', [6.45, 0.9 + 0.75], 0.85, 0.9, 0.9, { round: true, leg: 0.09 });
  table(p, 'dark', [-2.8, 3.9], 1.5, 0.85, 0.72, { round: true, leg: 0.09, drawer: 'brass' });
  table(p, 'dark', [4.2, 4.0], 1.3, 0.85, 0.72, { round: true, leg: 0.09 });
  chair(p, 'dark', -5.55, 1.3, -PI / 2, 'velvet');
  chair(p, 'dark', -2.1, 3.1, 0.2, 'velvet');
  p.add('velvet', rbox(0.85, 0.36, 1.7, 0.14), [6.65, 0.4, 3.6]).add('velvet', rbox(0.28, 0.85, 1.7, 0.12), [7.0, 0.75, 3.6]).add('velvet', rbox(0.8, 0.55, 0.24, 0.11), [6.65, 0.55, 2.72]).add('velvet', rbox(0.8, 0.55, 0.24, 0.11), [6.65, 0.55, 4.48]);
  for (const x of [6.35, 6.95]) for (const z of [2.85, 4.35]) p.add('dark', turned([[0.02, 0], [0.04, 0.1], [0.05, 0.22]], 10), [x, 0, z]);
  // Lamp, ink and flowers
  p.add('white', turned([[0, 0], [0.07, 0], [0.1, 0.1], [0.04, 0.24], [0.06, 0.28], [0, 0.27]], 22), [4.62, 0.72, 4.2]);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.05 + (i % 3) * 0.05; p.bar('green', [4.62, 0.97, 4.2], [4.62 + Math.cos(a) * r, 1.16 + (i % 4) * 0.045, 4.2 + Math.sin(a) * r], 0.006, 0.005, 5).add('rose', new T.IcosahedronGeometry(0.045, 1), [4.62 + Math.cos(a) * r, 1.18 + (i % 4) * 0.045, 4.2 + Math.sin(a) * r]); }
  p.add('blue', jar(0.035, 0.08), [-2.25, 0.72, 3.75]).bar('white', [-2.25, 0.76, 3.75], [-2.14, 1.05, 3.68], 0.004, 0.014, 6);
  p.add('brass', turned([[0.09, 0], [0.1, 0.02], [0.03, 0.05], [0.025, 0.2], [0.05, 0.22], [0.03, 0.22]], 20), [-6.6, 0.9, 1.65]).add('white', cyl(0.022, 0.12), [-6.6, 1.17, 1.65]);
  return p.done();
});
export function Room({ low }: { low: boolean }) {
  return (
    <>
      <Shell w={W} d={D} h={4.05} floor={mat('planks', '#8a5a3c')} wall={mat('plaster', '#c98f9c')} />
      <Built of={room()} p={pal()} />
      <Sheet position={[0.2, 0.012, 1.0]} rotation-x={-PI / 2} w={6.6} h={4.4} px={1024} paint={(g, w, h) => {
        g.fillStyle = '#5c2440'; g.fillRect(0, 0, w, h);
        for (const [m, c, t] of [[18, '#e0b45a', 8], [46, '#2f5a6a', 26], [84, '#e0b45a', 5]] as const) { g.strokeStyle = c; g.lineWidth = t; g.strokeRect(m, m, w - m * 2, h - m * 2); }
        for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) { const X = 145 + x * 92, Y = 135 + y * 103; for (let i = 0; i < 6; i++) { g.save(); g.translate(X, Y); g.rotate((i * PI) / 3); g.fillStyle = (x + y) % 2 ? '#c98a9c' : '#d9b060'; g.beginPath(); g.ellipse(0, -15, 7, 15, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#2f5a6a'; g.beginPath(); g.arc(X, Y, 6, 0, 7); g.fill(); }
      }} />
      {/* Striped paper with small flowers on the back wall */}
      <Sheet position={[0, 2.45, -D + 0.012]} w={W * 2} h={2.86} px={2048} paint={(g, w, h) => {
        g.fillStyle = '#d9a5ad'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 74; i++) { g.fillStyle = i % 2 ? '#cf959f' : '#e2b4ba'; g.fillRect((i * w) / 74, 0, w / 74, h); }
        for (let x = 0; x < 37; x++) for (let y = 0; y < 8; y++) { const X = ((x + 0.25) * w) / 37, Y = ((y + (x % 2) * 0.5) * h) / 8 + 14; g.fillStyle = '#8a4a5a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(X + Math.cos(i * 1.257) * 5, Y + Math.sin(i * 1.257) * 5, 3.4, 0, 7); g.fill(); } g.fillStyle = '#f3dc9a'; g.beginPath(); g.arc(X, Y, 3, 0, 7); g.fill(); }
      }} />
      {/* Drawing of the engine, framed */}
      <mesh position={[0.35, 3.05, -D + 0.04]} material={pal().brass} castShadow><boxGeometry args={[1.5, 1.05, 0.06]} /></mesh>
      <Sheet position={[0.35, 3.05, -D + 0.075]} w={1.36} h={0.92} px={700} paint={(g, w, h) => { g.fillStyle = '#efe6cf'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a4038'; g.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const x = 90 + ((i * 173) % 520), y = 90 + ((i * 97) % 270), r = 34 + ((i * 31) % 50); for (const k of [1, 0.8, 0.3]) { g.beginPath(); g.arc(x, y, r * k, 0, 7); g.stroke(); } } write(g, 'Analytical Engine', w / 2, h - 34, 38, '#4a4038', script); }} />
      <Flame position={[7.12, 0.24, -0.35]} size={2.4} light={low ? 0 : 4.5} reach={5} />
      <Flame position={[7.12, 0.22, -0.15]} size={1.7} />
      <Flame position={[7.12, 0.22, -0.56]} size={1.8} />
      <Flame position={[-6.6, 1.23, 1.65]} size={0.7} />
    </>
  );
}
const wings = once(() => new Parts<string>().add('dark', rbox(0.62, 0.03, 0.46, 0.01), [0, 0.0, 0]).done());
export const things: Record<string, () => React.ReactNode> = {
  txartel: () => <Card at={[0, 0.0, 0]} flat />,
  erretratu: () => (
    <group position={[-0.02, 0.0, 0.62]} rotation-y={-0.9}>
      <mesh position={[0, 0.24, 0]} rotation-x={-0.14} material={pal().brass} castShadow><boxGeometry args={[0.44, 0.54, 0.035]} /></mesh>
      <Sheet position={[0, 0.243, 0.021]} rotation-x={-0.14} w={0.36} h={0.46} px={360} paint={(g, w, h) => {
        const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#4a3a34'); q.addColorStop(1, '#241c1c'); g.fillStyle = q; g.fillRect(0, 0, w, h);
        g.fillStyle = '#1b1b24'; g.beginPath(); g.ellipse(w / 2, h * 1.02, 150, 165, 0, 0, 7); g.fill();
        g.fillStyle = '#f3ece0'; g.beginPath(); g.moveTo(w / 2 - 45, 300); g.lineTo(w / 2, 390); g.lineTo(w / 2 + 45, 300); g.fill();
        g.fillStyle = '#e6b795'; g.beginPath(); g.ellipse(w / 2, 205, 62, 80, 0, 0, 7); g.fill(); g.fillRect(w / 2 - 24, 260, 48, 60);
        g.fillStyle = '#33211a'; for (let i = 0; i < 13; i++) { g.beginPath(); g.arc(w / 2 + Math.cos(PI + (i / 12) * PI) * 64, 172 + Math.sin(PI + (i / 12) * PI) * 62, 24, 0, 7); g.fill(); }
        for (const s of [-1, 1]) { g.fillStyle = '#2a1c18'; g.beginPath(); g.arc(w / 2 + s * 24, 206, 6, 0, 7); g.fill(); g.fillRect(w / 2 + s * 24 - 15, 186, 30, 5); }
        g.fillStyle = '#b5695a'; g.beginPath(); g.ellipse(w / 2, 249, 17, 5, 0, 0, 7); g.fill();
      }} />
    </group>
  ),
  gutun: () => <Sheet position-y={0.0} rotation={[-PI / 2, 0, 0.3]} w={0.46} h={0.36} px={420} paint={(g, w, h) => { g.fillStyle = '#f2e8d0'; g.fillRect(0, 0, w, h); write(g, 'My dear Ada,', 26, 42, 40, '#3a3050', script, 'left'); g.fillStyle = '#5a5070'; for (let i = 0; i < 6; i++) g.fillRect(26, 84 + i * 30, 300 + ((i * 47) % 70), 4); write(g, 'M. Somerville', w - 26, h - 32, 38, '#3a3050', script, 'right'); }} />,
  hegaldi: () => (
    <group rotation-y={0.25} position-y={0.0}>
      <Built of={wings()} p={pal()} />
      <Sheet position-y={0.02} rotation-x={-PI / 2} w={0.58} h={0.42} px={560} paint={(g, w, h) => { g.fillStyle = '#f0e6cc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4a4a6a'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2, h * 0.52); g.quadraticCurveTo(w / 2 + s * 110, h * 0.1, w / 2 + s * 240, h * 0.34); g.quadraticCurveTo(w / 2 + s * 130, h * 0.46, w / 2, h * 0.62); g.stroke(); for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(w / 2 + s * i * 32, h * 0.3); g.lineTo(w / 2 + s * i * 37, h * (0.42 + i * 0.004)); g.stroke(); } } write(g, 'Flyology', w / 2, h * 0.85, 52, '#4a4a6a', script); }} />
    </group>
  ),
};

// ---------------------------------------------------------------- the loom
/** One card with its holes. */
function Card({ at, flat, bits = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0], cols = 5 }: { at: P3; flat?: boolean; bits?: number[]; cols?: number }) {
  const key = bits.join('');
  return (
    <Sheet position={at} rotation={flat ? [-PI / 2, 0, 0.3] : [0, 0, 0]} w={flat ? 0.44 : 0.95} h={flat ? 0.3 : 0.62} px={420} deps={[key, cols]} paint={(g, w, h) => {
      const rows = bits.length / cols;
      g.fillStyle = '#e6d2a2'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#a98a50'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
      bits.forEach((b, i) => { const x = ((i % cols) + 0.5) * (w / cols), y = (Math.floor(i / cols) + 0.5) * (h / rows); g.beginPath(); g.arc(x, y, Math.min(w / cols, h / rows) * 0.3, 0, 7); if (b) { g.fillStyle = '#1a1614'; g.fill(); } else { g.strokeStyle = '#c4a86e'; g.lineWidth = 3; g.stroke(); } });
    }} />
  );
}
const loom = once(() => {
  const p = new Parts<string>();
  for (const x of [-1.05, 1.05]) {
    p.add('wood', rbox(0.13, 2.7, 0.13, 0.02), [x, 1.35, -0.5]).add('wood', rbox(0.13, 1.15, 0.13, 0.02), [x, 0.57, 0.6]).add('wood', rbox(0.11, 0.13, 1.2, 0.02), [x, 0.98, 0.05]).add('wood', rbox(0.11, 0.11, 1.2, 0.02), [x, 0.2, 0.05]);
    p.add('brass', orb(0.07), [x, 2.76, -0.5]);
  }
  for (const y of [2.62, 2.05]) p.add('wood', rbox(2.25, 0.13, 0.15, 0.02), [0, y, -0.5]);
  p.add('dark', cyl(0.085, 2.2), [0, 0.96, 0.6], [0, 0, PI / 2]).add('dark', cyl(0.085, 2.2), [0, 1.02, -0.5], [0, 0, PI / 2]).add('wood', rbox(2.1, 0.1, 0.34, 0.02), [0, 0.42, 1.05]).add('wood', rbox(0.1, 0.42, 0.3, 0.02), [-0.9, 0.21, 1.05]).add('wood', rbox(0.1, 0.42, 0.3, 0.02), [0.9, 0.21, 1.05]);
  // The card reader on top, with the chain of cards
  p.add('dark', rbox(1.25, 0.16, 0.42, 0.02), [0, 2.76, -0.42]).add('brass', cyl(0.1, 1.1), [0, 2.98, -0.35], [0, 0, PI / 2]).add('brass', cyl(0.05, 1.3), [0, 2.98, -0.35], [0, 0, PI / 2]);
  for (let i = 0; i < 26; i++) p.bar('thread', [-0.95 + i * 0.076, 1.04, -0.5], [-0.95 + i * 0.076, 1.02, 0.02], 0.004, 0.004, 4).bar('thread', [-0.5 + i * 0.04, 2.7, -0.42], [-0.95 + i * 0.076, 1.42, -0.22], 0.003, 0.003, 3);
  for (let i = 0; i < 26; i++) p.bar('steel', [-0.95 + i * 0.076, 1.42, -0.22], [-0.95 + i * 0.076, 1.0, -0.22], 0.004, 0.004, 4);
  return p.done();
});
const shuttle = once(() => new Parts<string>().add('dark', new T.CapsuleGeometry(0.035, 0.2, 6, 14), [0, 0, 0], [0, 0, PI / 2], [1, 1, 0.8]).add('copper', new T.ConeGeometry(0.03, 0.08, 12), [0.17, 0, 0], [0, 0, -PI / 2]).add('copper', new T.ConeGeometry(0.03, 0.08, 12), [-0.17, 0, 0], [0, 0, PI / 2]).done());
const comb = once(() => { const p = new Parts<string>().add('wood', rbox(2.0, 0.07, 0.07, 0.015), [0, 0.2, 0]).add('wood', rbox(2.0, 0.07, 0.07, 0.015), [0, -0.05, 0]); for (let i = 0; i < 40; i++) p.bar('steel', [-0.95 + i * 0.0487, -0.03, 0], [-0.95 + i * 0.0487, 0.18, 0], 0.003, 0.003, 3); return p.done(); });
/** The cloth repeats what the card says. */
function weave(g: CanvasRenderingContext2D, w: number, h: number, bits: number[], cols: number, done = 1, tileX = 4) {
  const rows = bits.length / cols,
    s = w / (cols * tileX),
    H = h * done;
  g.fillStyle = '#efe4cb';
  g.fillRect(0, 0, w, h);
  for (let y = 0; y * s < H; y++)
    for (let x = 0; x < cols * tileX; x++) {
      if (bits[(y % rows) * cols + (x % cols)]) { g.fillStyle = '#7a3aa0'; g.fillRect(x * s, h - H + y * s, s + 0.5, Math.min(s, H - y * s) + 0.5); }
    }
  g.globalAlpha = 0.13;
  for (let i = 0; i < w; i += 5) { g.fillStyle = i % 10 ? '#fff' : '#000'; g.fillRect(i, h - H, 2, H); }
  for (let i = 0; i < H; i += 5) { g.fillStyle = i % 10 ? '#fff' : '#000'; g.fillRect(0, h - H + i, w, 2); }
  g.globalAlpha = 1;
}
const demo = [0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 0, 0];
function Loom({ open, task, v }: MachineProps) {
  const binary = !!task?.data.binary,
    cols = binary ? 4 : 5,
    bits = task ? v : demo,
    goal = task ? bitsOf(task.data.goal, binary ? 12 : 20) : demo,
    shut = useRef<T.Group>(null),
    beater = useRef<T.Group>(null),
    roll = useRef<T.Group>(null),
    map = useMemo(() => {
      const c = document.createElement('canvas');
      c.width = 760;
      c.height = 460;
      const t = new T.CanvasTexture(c);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    }, []),
    last = useRef('');
  useEffect(() => () => map.dispose(), [map]);
  useFrame(({ clock }) => {
    const r = ran(open),
      t = clock.elapsedTime,
      work = r >= 0 && r < 3,
      k = !task ? 1 : r < 0 ? 0 : Math.min(1, r / 2.9),
      step = Math.floor(k * 24) / 24,
      key = bits.join('') + step + cols;
    if (key !== last.current) {
      last.current = key;
      const c = map.image as HTMLCanvasElement,
        g = c.getContext('2d')!;
      if (step > 0) weave(g, 760, 460, bits, cols, step, binary ? 4 : 4);
      else ((g.fillStyle = '#efe4cb'), g.fillRect(0, 0, 760, 460));
      map.needsUpdate = true;
      if (work) AudioManager.playPianoNote(130 + (Math.round(step * 24) % 2) * 34, 0.09, 0.12, 'piano');
    }
    shut.current!.position.x = work ? Math.sin(r * 12) * 0.9 : -0.8;
    beater.current!.position.z = 0.03 + (work ? Math.max(0, Math.cos(r * 24)) * 0.13 : 0);
    roll.current!.rotation.x = work ? Math.floor(r * 6) * 0.5 : Math.sin(t * 0.3) * 0.02;
  });
  return (
    <>
      <Built of={loom()} p={pal()} />
      <group ref={shut} position={[-0.8, 1.09, 0.12]}><Built of={shuttle()} p={pal()} /></group>
      <group ref={beater} position={[0, 1.03, 0.03]}><Built of={comb()} p={pal()} /></group>
      <group ref={roll} position={[0, 2.98, -0.35]}><mesh material={pal().copper}><cylinderGeometry args={[0.02, 0.02, 0.01, 6]} /></mesh></group>
      {/* Cloth coming down towards us */}
      <mesh position={[0, 1.045, 0.36]} rotation-x={-PI / 2} receiveShadow><planeGeometry args={[1.9, 0.5]} /><meshStandardMaterial map={map} roughness={0.95} /></mesh>
      <mesh position={[0, 0.72, 0.69]} rotation-x={-0.05} castShadow><planeGeometry args={[1.9, 0.62]} /><meshStandardMaterial map={map} roughness={0.95} side={T.DoubleSide} /></mesh>
      <Card at={[0, 1.78, -0.35]} bits={bits} cols={cols} />
      <group position={[-0.0, 2.32, -0.4]}>{[-0.42, 0.42].map((x) => <mesh key={x} position={[x, 0.08, 0]} material={pal().thread}><cylinderGeometry args={[0.006, 0.006, 0.66, 5]} /></mesh>)}</group>
      {open && !!task?.data.show && (
        <group position={[-1.5, 1.98, 0.15]}>
          <mesh position-z={-0.015} material={pal().brass}><boxGeometry args={[0.86, 0.7, 0.02]} /></mesh>
          <Sheet w={0.78} h={0.624} px={400} lit deps={[goal.join('')]} paint={(g, w, h) => weave(g, w, h, goal, cols, 1, 1)} />
        </group>
      )}
      {open && binary && [0, 1, 2].map((q) => <Label key={q} text={String([8, 4, 2, 1].reduce((s, n, i) => s + (bits[q * 4 + i] ? n : 0), 0))} size={0.2} position={[0.68, 1.98 - q * 0.205, -0.3]} />)}
    </>
  );
}

// ---------------------------------------------------------------- the engine
const engine = once(() => {
  const p = new Parts<string>();
  p.add('dark', rbox(2.9, 0.42, 1.25, 0.04), [0, 0.21, 0]).add('brass', rbox(2.96, 0.05, 1.3, 0.02), [0, 0.44, 0]).add('steel', rbox(2.7, 0.06, 1.05, 0.02), [0, 2.36, -0.05]).add('brass', rbox(2.76, 0.03, 1.1, 0.012), [0, 2.41, -0.05]);
  for (const x of [-1.28, -0.43, 0.43, 1.28]) for (const z of [-0.5, 0.42]) p.add('steel', turned([[0.05, 0], [0.032, 0.08], [0.032, 1.78], [0.05, 1.88]], 14), [x, 0.46, z]);
  for (const x of [-1.28, 1.28]) p.add('brass', turned([[0.03, 0], [0.06, 0.05], [0.03, 0.1], [0, 0.18]], 14), [x, 2.42, 0.42]);
  // The mill at the back: a forest of toothed wheels
  for (let c = 0; c < 7; c++) for (let r = 0; r < 4; r++) gear(p, (c + r) % 3 ? 'brass' : 'copper', 0.15 + ((c * 3 + r) % 3) * 0.022, 14, 0.03, [-1.1 + c * 0.37, 0.75 + r * 0.4, -0.42], 4);
  return p.done();
});
const disc = once(() => new Parts<string>().add('brass', cyl(0.125, 0.09, 0.125, 34)).add('steel', cyl(0.128, 0.012, 0.128, 34), [0, 0.05, 0]).add('steel', cyl(0.128, 0.012, 0.128, 34), [0, -0.05, 0]).done());
const crank = once(() => new Parts<string>().add('iron', cyl(0.05, 0.16), [0, 0, 0], [0, 0, PI / 2]).bar('iron', [0.08, 0, 0], [0.08, 0.3, 0], 0.024).bar('dark', [0.08, 0.3, 0], [0.26, 0.3, 0], 0.034).done());
const big = once(() => gear(new Parts<string>(), 'brass', 0.33, 26, 0.05, [0, 0, 0], 6).done());
const pinion = once(() => gear(new Parts<string>(), 'copper', 0.2, 16, 0.05, [0, 0, 0], 4).done());
/** Digits around a wheel, seen one at a time. */
const digits = once(() => {
  const c = document.createElement('canvas');
  c.width = 1000;
  c.height = 90;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fbf3df';
  g.fillRect(0, 0, 1000, 90);
  for (let i = 0; i < 10; i++) write(g, String(i), 50 + i * 100, 49, 82, '#2a1f18', 'Georgia, serif');
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
});
const ops = [['+ 3'], ['× 2'], ['× 2', '+ 1'], ['+ 1', '× 2']];
function Engine({ open, task, v }: MachineProps) {
  const d = task?.data ?? {},
    kind = task ? (d.kind ?? v[0] + 2) : 1,
    times = task ? (d.kind !== undefined ? v[0] : v[1]) : 0,
    from = task ? d.from : 7,
    wheels = useRef<(T.Mesh | null)[]>([]),
    gears = useRef<(T.Group | null)[]>([]),
    arm = useRef<T.Group>(null),
    glowing = useRef<(T.Mesh | null)[]>([]),
    turn = useRef([0, 0, 0, 0]),
    spin = useRef(0),
    beat = useRef(0);
  const list = useMemo(() => { const l = [from]; for (let i = 0; i < times; i++) l.push(rounds[kind](l[l.length - 1])); return l; }, [from, times, kind]);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05),
      r = ran(open),
      k = r < 0 ? 0 : Math.min(1, r / 3.2),
      at = Math.min(times, Math.floor(k * times + 0.001)),
      n = list[at],
      work = r >= 0 && r < 3.2 && times > 0;
    if (r < 0 || r < 0.05) beat.current = 0;
    if (at !== beat.current) ((beat.current = at), AudioManager.playPianoNote(220 * 2 ** (at / 6), 0.25, 0.16, 'crystal'));
    // Each wheel turns forwards to its digit, as real ones do.
    for (let i = 0; i < 4; i++) {
      const digit = Math.floor(n / 10 ** i) % 10,
        now = turn.current[i];
      let to = Math.floor(now / 10) * 10 + digit;
      if (to < now - 0.02) to += 10;
      if (to - now > 9.5) to -= 10;
      turn.current[i] = slow(now, to, 13, dt);
      const w = wheels.current[i];
      if (w) w.rotation.y = -(turn.current[i] / 10) * PI * 2;
    }
    if (work) spin.current += dt * 5;
    arm.current!.rotation.x = spin.current;
    gears.current.forEach((g, i) => g && (g.rotation.z = (i % 2 ? -1.65 : 1) * spin.current * 0.6));
    glowing.current.forEach((m, i) => m && (m.visible = work && Math.floor(k * times * ops[kind].length) % ops[kind].length === i));
  });
  return (
    <>
      <Built of={engine()} p={pal()} />
      {/* Number wheels: units on the right */}
      <group position={[0, 1.5, 0.62]} scale={1.65}>
      <mesh material={pal().dark} castShadow><boxGeometry args={[1.38, 0.42, 0.1]} /></mesh>
      <mesh material={pal().brass} position-z={-0.01}><boxGeometry args={[1.44, 0.48, 0.08]} /></mesh>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[0.48 - i * 0.32, 0, 0]}>
          <mesh material={pal().brass}><torusGeometry args={[0.135, 0.02, 8, 30]} /></mesh>
          <group scale={[1, 1.9, 1]} position-z={-0.02}><Built of={disc()} p={pal()} still /></group>
          <mesh ref={(e) => void (wheels.current[i] = e)} position-z={-0.02}>
            <cylinderGeometry args={[0.13, 0.13, 0.17, 40, 1, true, -PI / 10, PI * 2]} />
            <meshStandardMaterial map={digits()} roughness={0.4} />
          </mesh>
          {/* Only one digit shows at a time */}
          {[-1, 1].map((q) => <mesh key={q} position={[q * 0.1, 0, 0.1]} material={pal().dark}><boxGeometry args={[0.095, 0.24, 0.05]} /></mesh>)}
        </group>
      ))}
      </group>
      <group ref={(e) => void (gears.current[0] = e)} position={[-1.02, 1.2, 0.46]}><Built of={big()} p={pal()} /></group>
      <group ref={(e) => void (gears.current[1] = e)} position={[-0.62, 0.83, 0.46]}><Built of={pinion()} p={pal()} /></group>
      <group ref={(e) => void (gears.current[2] = e)} position={[1.02, 1.0, 0.46]}><Built of={big()} p={pal()} /></group>
      <group ref={(e) => void (gears.current[3] = e)} position={[1.05, 1.6, 0.46]}><Built of={pinion()} p={pal()} /></group>
      <group ref={arm} position={[1.5, 1.0, 0.2]}><Built of={crank()} p={pal()} /></group>
      {/* The cards that say what to do */}
      {ops[kind].map((o, i) => (
        <group key={o} position={[(i - (ops[kind].length - 1) / 2) * 0.78, 2.13, 0.62]} scale={1.35}>
          <Sheet w={0.5} h={0.3} px={300} deps={[o]} paint={(g, w, h) => { g.fillStyle = '#e6d2a2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a98a50'; g.lineWidth = 7; g.strokeRect(4, 4, w - 8, h - 8); write(g, o, w / 2, h / 2 + 4, 92, '#3a2414'); for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(35 + q * 57, 20, 6, 0, 7); g.fillStyle = '#1a1614'; g.fill(); } }} />
          <mesh ref={(e) => void (glowing.current[i] = e)} position-z={-0.004} material={glow('#ffd24a')}><planeGeometry args={[0.57, 0.37]} /></mesh>
        </group>
      ))}
      {open && <Label text={`⟳ × ${times}`} size={0.2} position={[1.5, 1.6, 0.3]} bg="#8a4fb0" />}
    </>
  );
}

// ---------------------------------------------------------------- music from numbers
const organ = once(() => {
  const p = new Parts<string>();
  p.add('dark', rbox(2.2, 0.9, 0.62, 0.03), [0, 0.45, 0]).add('dark', rbox(2.2, 0.95, 0.36, 0.03), [0, 1.36, -0.14]).add('wood', rbox(2.3, 0.07, 0.46, 0.02), [0, 1.87, -0.14]).add('dark', rbox(2.26, 0.06, 0.34, 0.02), [0, 0.9, 0.42]);
  for (const x of [-1.02, 1.02]) p.add('wood', turned([[0.05, 0], [0.06, 0.05], [0.035, 0.12], [0.055, 0.5], [0.04, 0.75], [0.06, 0.88]], 14), [x, 0, 0.5]).add('wood', rbox(0.09, 0.2, 0.34, 0.03), [x * 1.05, 1.0, 0.42]);
  // The drum with its pins, behind a brass frame
  p.add('brass', cyl(0.17, 1.7), [0, 1.42, 0.06], [0, 0, PI / 2]).add('wood', rbox(1.9, 0.05, 0.12, 0.01), [0, 1.2, 0.06]);
  for (let i = 0; i < 150; i++) { const a = i * 2.4, x = -0.8 + ((i * 37) % 160) / 100; p.add('steel', cyl(0.006, 0.03, 0.004, 5), [x, 1.42 + Math.cos(a) * 0.18, 0.06 + Math.sin(a) * 0.18], [a, 0, 0]); }
  return p.done();
});
const tints = ['#e2553d', '#f08a2c', '#f2c12e', '#63b545', '#35a8c2', '#4b6fd6', '#9a56c9'];
function Music({ open, task, v, lang }: MachineProps) {
  const d = task?.data ?? { n: 4, a: 1, b: 3, c: 5, d: 0, shift: 0 },
    notes = useMemo(() => {
      if (!task) return [1, 3, 5, 8];
      if (d.shift) return [d.a, d.b, d.c, d.d].map((n) => n + v[0]);
      return [...[d.a, d.b, d.c, d.d].slice(0, d.n - 1), v[0]];
    }, [task, v[0]]),
    keys = useRef<(T.Group | null)[]>([]),
    hats = useRef<(T.Group | null)[]>([]),
    drum = useRef<T.Group>(null),
    beat = useRef(-1);
  useFrame((_, raw) => {
    const r = ran(open),
      every = 2.6 / notes.length,
      at = r < 0 ? -1 : Math.floor((r - 0.15) / every);
    if (r < 0 || r < 0.05) beat.current = -1;
    if (at !== beat.current && at >= 0 && at < notes.length) ((beat.current = at), AudioManager.playPianoNote(scale(notes[at]), 1.1, 0.42, 'piano'));
    const on = at >= 0 && at < notes.length ? notes[at] : 0;
    keys.current.forEach((g, i) => g && (g.rotation.x = slow(g.rotation.x, on === i + 1 ? 0.09 : 0, 20, Math.min(raw, 0.05))));
    hats.current.forEach((g, i) => g && g.scale.setScalar(slow(g.scale.x, at === i ? 1.45 : 1, 14, Math.min(raw, 0.05))));
    if (r >= 0 && r < 3) drum.current!.rotation.x += Math.min(raw, 0.05) * 1.6;
  });
  const colour = (n: number) => tints[(n - 1) % 7];
  return (
    <>
      <group ref={drum}>{null}</group>
      <Built of={organ()} p={pal()} />
      {Array.from({ length: 14 }, (_, i) => (
        <group key={i} position={[-0.91 + i * 0.14, 0.955, 0.28]} ref={(e) => void (keys.current[i] = e)}>
          <mesh position-z={0.14} material={pal().white} castShadow><boxGeometry args={[0.132, 0.03, 0.28]} /></mesh>
          <mesh position={[0, 0.017, 0.22]} rotation-x={-PI / 2} material={glow(colour(i + 1))}><circleGeometry args={[0.036, 18]} /></mesh>
          {[0, 1, 3, 4, 5].includes(i % 7) && i < 13 && <mesh position={[0.07, 0.028, 0.07]} material={pal().black}><boxGeometry args={[0.07, 0.04, 0.16]} /></mesh>}
        </group>
      ))}
      {/* What is going to be played: height is pitch */}
      {(open || !task) && (
        <group position={[0, 2.12, 0.1]}>
          {notes.map((n, i) => {
            const asked = !!task && (d.shift ? true : i === notes.length - 1);
            return (
              <group key={i} position={[(i - (notes.length - 1) / 2) * 0.42, n * 0.045, 0]} ref={(e) => void (hats.current[i] = e)}>
                <mesh material={glow(colour(n))}><circleGeometry args={[0.13, 28]} /></mesh>
                <mesh position-z={-0.004} material={glow(asked ? '#ffffff' : '#3a2030')}><circleGeometry args={[0.152, 28]} /></mesh>
                {open && <Label text={String(n)} size={0.19} position={[0, 0, 0.02]} bg={colour(n)} fg="#ffffff" />}
                {open && <Label text={(noteName(n) as Record<AppLanguage, string>)[lang]} size={0.13} position={[0, -0.24, 0.02]} />}
              </group>
            );
          })}
        </group>
      )}
    </>
  );
}
export const machines = [Loom, Engine, Music];

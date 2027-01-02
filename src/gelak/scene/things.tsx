import * as T from 'three';
import { memo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { cyl, flask, hoop, orb, rbox, turned } from '../../denbora/scene/Kit';
import { Draw, Parts, type S } from './build';

const PI = Math.PI;
const organs: Record<string, (p: S) => void> = {
  brain: (p) => {
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) p.add('gloss:#e59aa4', orb(0.17), [s * 0.13, 0.36 + Math.sin(i * 1.25) * 0.1, -0.22 + i * 0.11], [0, 0, 0], [1, 0.95, 0.9]);
    p.add('gloss:#c9707f', orb(0.13), [0, 0.17, -0.18]).bar('gloss:#e2b3a0', [0, 0.2, -0.05], [0, 0, 0.02], 0.06, 0.045);
  },
  lungs: (p) => {
    p.pair('gloss:#e07f8c', orb(0.21), [0.2, 0.3, 0], [0, 0, 0.18], [0.85, 1.45, 0.75]);
    p.bar('gloss:#f1ddc9', [0, 0.35, 0], [0, 0.78, 0], 0.05);
    for (const s of [-1, 1]) p.bar('gloss:#f1ddc9', [0, 0.4, 0], [s * 0.16, 0.3, 0.05], 0.035);
  },
  heart: (p) => {
    p.add('gloss:#c4262e', orb(0.24), [0, 0.3, 0], [0, 0, 0.35], [0.95, 1.2, 0.85]).add('gloss:#a81e28', orb(0.14), [0.15, 0.46, 0.02]);
    p.tube('gloss:#d8434a', [[0.02, 0.5, 0], [0.04, 0.72, 0], [-0.12, 0.76, 0], [-0.17, 0.6, 0]], 0.055).bar('gloss:#4f74c4', [-0.12, 0.42, 0.06], [-0.16, 0.72, 0.1], 0.045);
  },
  liver: (p) => void p.add('gloss:#8a3a2c', orb(0.3), [-0.08, 0.26, 0], [0, 0, 0.18], [1.15, 0.68, 0.7]).add('gloss:#7a3226', orb(0.2), [0.26, 0.3, 0], [0, 0, 0.1], [1.2, 0.55, 0.65]).add('gloss:#4f9a4a', orb(0.07), [0, 0.1, 0.16]),
  stomach: (p) => void p.tube('gloss:#e7a08a', [[0.02, 0.74, 0], [0.04, 0.55, 0]], 0.055).tube('gloss:#e08f7c', [[0.05, 0.56, 0], [0.16, 0.42, 0], [0.1, 0.24, 0], [-0.1, 0.16, 0]], 0.16).tube('gloss:#e7a08a', [[-0.1, 0.16, 0], [-0.26, 0.18, 0], [-0.28, 0.06, 0]], 0.06),
  kidneys: (p) => {
    for (const s of [-1, 1]) p.tube('gloss:#a8443c', [[s * 0.17, 0.5, 0], [s * 0.28, 0.38, 0], [s * 0.18, 0.24, 0]], 0.1).tube('gloss:#e8c46a', [[s * 0.16, 0.36, 0], [s * 0.07, 0.2, 0], [s * 0.05, 0, 0]], 0.022);
  },
  gut: (p) => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i < 5; i++) pts.push([(i % 2 ? 1 : -1) * 0.17, 0.46 - i * 0.085, 0.08], [(i % 2 ? -1 : 1) * 0.17, 0.44 - i * 0.085, 0.08]);
    p.tube('gloss:#eeb0a4', pts, 0.045, 8, 4).tube('gloss:#c97a6c', [[0.26, 0.08, 0], [0.31, 0.3, 0], [0.28, 0.56, 0], [0, 0.6, 0], [-0.28, 0.56, 0], [-0.31, 0.3, 0], [-0.24, 0.05, 0]], 0.065);
  },
};
const planetLook: Record<string, [string, number, string?]> = { sun: ['glow:#ffc53a', 0.46], moon: ['rock:#c9c9cc', 0.22], mercury: ['rock:#9a8f86', 0.2], venus: ['gloss:#e6c27a', 0.28], earth: ['gloss:#2f74c8', 0.3], mars: ['rock:#c9583a', 0.24], jupiter: ['gloss:#d9ae82', 0.44], saturn: ['gloss:#e3cf96', 0.36], uranus: ['gloss:#9fdfe2', 0.33], neptune: ['gloss:#3c5fd0', 0.33] };
function planet(p: S, id: string) {
  const [m, r] = planetLook[id],
    y = 0.5;
  p.add(m, orb(r), [0, y, 0]);
  if (id === 'earth') for (const [a, b, s] of [[0.4, 0.3, 0.14], [1.6, -0.2, 0.17], [3, 0.4, 0.13], [4.4, -0.1, 0.16], [5.3, 0.5, 0.1]]) p.add('gloss:#4aa551', orb(s), [Math.cos(a) * Math.cos(b) * (r - s * 0.45) * 1.15, y + Math.sin(b) * r * 0.8, Math.sin(a) * Math.cos(b) * (r - s * 0.45) * 1.15], [0, 0, 0], 0.8);
  if (id === 'jupiter') {
    for (const [h, k] of [[0.2, 0.9], [0.04, 1.0], [-0.14, 0.95]]) p.add('gloss:#a8683f', hoop(Math.sqrt(r * r - h * h) - 0.018, 0.034), [0, y + h, 0], [PI / 2, 0, 0], k ? 1 : 1);
    p.add('gloss:#c4462c', orb(0.09), [0.1, y - 0.14, r - 0.06], [0, 0, 0], [1.4, 0.8, 0.7]);
  }
  if (id === 'saturn') for (const [q, c] of [[0.5, '#c9a86a'], [0.58, '#efe0b4'], [0.65, '#b8945a']] as const) p.add('gloss:' + c, hoop(q, 0.034), [0, y, 0], [PI / 2 - 0.4, 0.2, 0], [1, 1, 0.25]);
  if (id === 'uranus') p.add('gloss:#d8f4f4', hoop(0.46, 0.012), [0, y, 0], [0.2, 0.4, 0]);
  if (id === 'sun') p.add('veil:#ffd76a', orb(0.56), [0, y, 0]);
}
const fruit = (p: S, c: string, x: number, y: number, z: number, s = 1) => p.add('gloss:' + c, turned([[0, -0.15], [0.09, -0.16], [0.17, -0.06], [0.18, 0.05], [0.12, 0.14], [0.03, 0.12], [0, 0.1]], 20), [x, y, z], [0, 0, 0], s).bar('wood:#5a3a22', [x, y + 0.1 * s, z], [x + 0.03 * s, y + 0.22 * s, z], 0.014 * s);
const shapes: Record<string, (p: S, c: string, n: number) => void> = {
  apple: (p, c) => void fruit(p, c, 0, 0.3, 0, 1.5).add('gloss:#4d9a3c', orb(0.09), [0.13, 0.62, 0], [0, 0, 0.5], [1.3, 0.3, 0.7]),
  cup: (p, c) => void p.add('gloss:' + c, turned([[0, 0], [0.17, 0], [0.23, 0.12], [0.25, 0.42], [0.22, 0.42], [0.2, 0.14], [0, 0.08]]), [0, 0, 0]).add('gloss:' + c, hoop(0.12, 0.032, PI), [0.24, 0.24, 0], [0, 0, -PI / 2]).add('gloss:#fff7e6', hoop(0.245, 0.012), [0, 0.3, 0], [PI / 2, 0, 0]),
  hat: (p, c) => void p.add('cloth:' + c, turned([[0, 0], [0.46, 0.01], [0.47, 0.04], [0.25, 0.06], [0.24, 0.3], [0.2, 0.36], [0, 0.35]])).add('cloth:#fff3d8', cyl(0.252, 0.07), [0, 0.11, 0]),
  book: (p, c) => void p.add('cloth:' + c, rbox(0.52, 0.16, 0.66, 0.03), [0, 0.12, 0], [0.2, 0.3, 0]).add('paper:#f5ead0', rbox(0.49, 0.11, 0.64, 0.01), [0.025, 0.12, 0.015], [0.2, 0.3, 0]).add('metal:#d9b052', rbox(0.3, 0.012, 0.05), [0, 0.215, -0.1], [0.2, 0.3, 0]),
  ball: (p, c) => void p.add('gloss:' + c, orb(0.28), [0, 0.28, 0]).add('gloss:#fff7e6', hoop(0.278, 0.014), [0, 0.28, 0], [PI / 2 - 0.4, 0, 0]).add('gloss:#fff7e6', hoop(0.278, 0.014), [0, 0.28, 0], [0.2, 1.2, 0]),
  fish: (p, c) => void p.add('gloss:' + c, orb(0.24), [0, 0.3, 0], [0, 0, 0], [1.5, 0.85, 0.5]).add('gloss:' + c, new T.ConeGeometry(0.2, 0.28, 4), [-0.42, 0.3, 0], [0, 0, -PI / 2], [1, 1, 0.25]).add('gloss:#fff7e6', orb(0.05), [0.22, 0.36, 0.1]).add('gloss:#16222f', orb(0.028), [0.24, 0.36, 0.14]).add('gloss:#fff7e6', new T.ConeGeometry(0.1, 0.18, 4), [0, 0.52, 0], [0, 0, 0.3], [1, 1, 0.2]),
  key: (p, c) => void p.add('metal:' + c, hoop(0.15, 0.045), [0, 0.62, 0]).add('gloss:' + c, orb(0.05), [0, 0.62, 0]).bar('gloss:' + c, [0, 0.47, 0], [0, 0.04, 0], 0.04).add('gloss:' + c, rbox(0.16, 0.06, 0.05), [0.09, 0.1, 0]).add('gloss:' + c, rbox(0.12, 0.06, 0.05), [0.07, 0.2, 0]),
  candle: (p, c) => void p.add('metal:#caa04c', turned([[0, 0], [0.24, 0], [0.26, 0.05], [0.1, 0.06], [0.1, 0.12], [0, 0.12]])).add('gloss:' + c, cyl(0.085, 0.4), [0, 0.3, 0]).add('glow:#ffb63a', orb(0.055), [0, 0.59, 0], [0, 0, 0], [0.8, 1.7, 0.8]).bar('plain:#33261c', [0, 0.5, 0], [0, 0.56, 0], 0.01),
  log: (p) => void p.add('wood:#8a5a34', cyl(0.17, 0.7), [0, 0.18, 0], [0, 0.4, PI / 2]).add('wood:#e0b880', cyl(0.14, 0.712), [0, 0.18, 0], [0, 0.4, PI / 2]),
  cork: (p) => void p.add('wood:#d2a679', turned([[0, 0], [0.13, 0], [0.16, 0.4], [0, 0.42]]), [0, 0, 0]),
  pumpkin: (p) => {
    for (let i = 0; i < 9; i++) p.add('gloss:#e8852c', orb(0.2), [Math.cos((i * 2 * PI) / 9) * 0.16, 0.24, Math.sin((i * 2 * PI) / 9) * 0.16], [0, 0, 0], [1, 1.15, 1]);
    p.bar('wood:#5c7a36', [0, 0.42, 0], [0.05, 0.6, 0], 0.045, 0.03);
  },
  feather: (p) => void p.tube('paper:#fff8ea', [[-0.3, 0.1, 0], [0, 0.24, 0], [0.34, 0.5, 0]], 0.014).add('paper:#8fc2e0', orb(0.1), [0.1, 0.32, 0], [0, 0, 0.62], [3.1, 0.8, 0.14]),
  stone: (p) => void p.add('rock:#8d8f94', new T.IcosahedronGeometry(0.26, 1), [0, 0.22, 0], [0.3, 0.5, 0], [1.25, 0.85, 1]),
  coin: (p) => void p.add('metal:#e0b040', cyl(0.25, 0.06, 0.25, 36), [0, 0.28, 0], [PI / 2, 0, 0.3]).add('gloss:#f3d271', hoop(0.2, 0.016), [0, 0.28, 0.035], [0, 0, 0]).add('gloss:#f3d271', rbox(0.05, 0.2, 0.02), [0, 0.28, 0.035]),
  marble: (p) => void p.add('gloss:#3fb6a8', orb(0.2), [0, 0.2, 0]).add('gloss:#f6d04a', orb(0.12), [0.05, 0.22, 0.1]),
  spoon: (p) => void p.add('metal:#cfd6dc', orb(0.14), [0, 0.6, 0], [0.2, 0, 0], [0.8, 1.15, 0.3]).tube('metal:#cfd6dc', [[0, 0.46, 0], [0, 0.25, 0.03], [0, 0.02, 0]], 0.025),
  nail: (p) => void p.add('metal:#a8b0b8', cyl(0.035, 0.6), [0, 0.32, 0]).add('metal:#a8b0b8', cyl(0.11, 0.04), [0, 0.63, 0]).add('metal:#a8b0b8', new T.ConeGeometry(0.035, 0.12, 12), [0, -0.02, 0], [PI, 0, 0]),
  scissors: (p) => {
    for (const s of [-1, 1]) p.bar('metal:#c4ccd4', [s * 0.07, 0.3, s * 0.02], [-s * 0.12, 0.76, s * 0.02], 0.035, 0.012).add('gloss:#d8432f', hoop(0.1, 0.03), [s * 0.13, 0.18, s * 0.02]);
  },
  horseshoe: (p) => {
    p.add('metal:#8f979e', hoop(0.22, 0.055, PI * 1.35), [0, 0.34, 0], [0, 0, -PI * 0.175]);
  },
  screw: (p) => {
    p.add('metal:#aab4bd', cyl(0.05, 0.5), [0, 0.28, 0]).add('metal:#aab4bd', cyl(0.14, 0.09, 0.14, 6), [0, 0.57, 0]);
    for (let i = 0; i < 8; i++) p.add('metal:#8d969e', hoop(0.055, 0.014), [0, 0.07 + i * 0.05, 0], [PI / 2 + 0.15, 0, 0]);
  },
  ring: (p) => void p.add('metal:#f0bd3a', hoop(0.2, 0.04), [0, 0.25, 0], [0, 0.4, 0]).add('gloss:#4fd0e0', new T.OctahedronGeometry(0.1), [0, 0.53, 0]),
  bottle: (p) => void p.add('veil:#58b088', turned([[0, 0], [0.16, 0], [0.17, 0.4], [0.06, 0.55], [0.06, 0.75], [0, 0.75]])).add('wood:#caa070', cyl(0.05, 0.1), [0, 0.78, 0]),
  apples: (p, _c, n) => {
    p.add('wood:#b98752', rbox(0.95, 0.06, 0.75), [0, 0.05, 0]);
    for (const s of [-1, 1]) p.add('wood:#a87442', rbox(0.95, 0.2, 0.05), [0, 0.16, s * 0.36]).add('wood:#a87442', rbox(0.05, 0.2, 0.75), [s * 0.46, 0.16, 0]);
    for (let i = 0; i < n; i++) fruit(p, i % 4 === 3 ? '#8fb83a' : '#d5342c', -0.28 + (i % 3) * 0.28, 0.25 + Math.floor(i / 9) * 0.2, -0.22 + (Math.floor(i / 3) % 3) * 0.22, 0.72);
  },
  jar: (p, _c, n) => {
    const h = 0.14 + Math.min(1, n / 12) * 0.5;
    p.add('clear', turned([[0, 0], [0.24, 0], [0.24, 0.72], [0.17, 0.78], [0.17, 0.86]])).add('veil:#e8692c', cyl(0.21, h), [0, h / 2 + 0.02, 0]).add('wood:#caa070', cyl(0.18, 0.09), [0, 0.89, 0]);
  },
};
/** A wooden tile for words. Its text goes on a label above. */
const tile = (p: S) => void p.add('wood:#c99a62', rbox(0.9, 0.16, 0.6, 0.05), [0, 0.1, 0]).add('paper:#fff4dc', rbox(0.78, 0.03, 0.48, 0.03), [0, 0.185, 0]);
const kept = new Map<string, ReturnType<S['done']>>();
export function thingParts(shape: string | undefined, color = '#e0392c', n = 0) {
  const key = [shape, color, n].join();
  let made = kept.get(key);
  if (!made) {
    const p: S = new Parts<string>();
    if (!shape) tile(p);
    else if (shape.startsWith('organ_')) organs[shape.slice(6)](p);
    else if (shape.startsWith('planet_')) planet(p, shape.slice(7));
    else (shapes[shape] ?? tile)(p, color, n);
    kept.set(key, (made = p.done()));
  }
  return made;
}
export const thingShapes = Object.keys(shapes);
export const Thing3D = memo(function Thing3D({ shape, color, n, size = 1, spin = false }: { shape?: string; color?: string; n?: number; size?: number; spin?: boolean }) {
  const g = useRef<T.Group>(null);
  useFrame((_, dt) => void (spin && g.current && (g.current.rotation.y += dt * 0.5)));
  return (
    <group ref={g} scale={size}>
      <Draw of={thingParts(shape, color, n)} />
    </group>
  );
});
export const bubbleFlask = flask;

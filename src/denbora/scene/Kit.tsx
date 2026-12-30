import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useFrame, type ThreeElements } from '@react-three/fiber';
import '@fontsource/caveat/latin-600.css';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { AppLanguage } from '../../types/world';
import { Parts, sweep, type Made, type P3 } from '../../world/shapes';
import { past } from '../store';
import type { Task } from '../types';
import { clear, glow, mat } from './stuff';

export interface MachineProps {
  open: boolean;
  /** Task at hand, or null when nobody is using it. */
  task: Task | null;
  v: number[];
  lang: AppLanguage;
  low: boolean;
}
export type { P3 };
export const PI = Math.PI;
export type Palette = Record<string, T.Material>;
export const once = <V,>(f: () => V) => {
  let v: V | null = null;
  return () => (v ??= f());
};
export const rbox = (w: number, h: number, d: number, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export const cyl = (r: number, h: number, r2 = r, n = 24) => new T.CylinderGeometry(r2, r, h, n);
export const hoop = (r: number, t: number, arc = PI * 2) => new T.TorusGeometry(r, t, 8, 36, arc);
export const orb = (r: number) => new T.SphereGeometry(r, 22, 16);
/** A turned shape: radius and height, from bottom to top. */
export const turned = (list: readonly (readonly [number, number])[], n = 28) => new T.LatheGeometry(list.map(([r, y]) => new T.Vector2(r, y)), n);

/** Draws joined pieces. `mine` marks those that do not throw shadows. */
export function Built({ of, p, still }: { of: Made<string>; p: Palette; still?: boolean }) {
  return (
    <>
      {of.map(({ m, g }) => {
        const k = p[m] as T.MeshStandardMaterial;
        if (!k) throw new Error('No material for ' + m);
        const solid = !k.transparent && !still;
        return <mesh key={m} geometry={g} material={k} castShadow={solid} receiveShadow={!k.transparent} dispose={null} />;
      })}
    </>
  );
}
/** Seconds since the machine was set going, or -1. */
export const ran = (open: boolean) => (open && past().run ? (performance.now() - past().since) / 1000 : -1);
export const ease = (k: number) => { const t = Math.max(0, Math.min(1, k)); return t * t * (3 - 2 * t); };
export const slow = (now: number, to: number, k: number, dt: number) => T.MathUtils.damp(now, to, k, dt);

/** The inside of a room. The walls only show from within, so the camera can stand outside. */
export function Shell({ w, d, h, floor, wall, back = 0, beams }: { w: number; d: number; h: number; floor: T.Material; wall: T.Material; back?: number; beams?: T.Material }) {
  const g = useMemo(() => {
    const wide = new T.PlaneGeometry(w * 2, h).translate(0, h / 2, 0),
      deep = new T.PlaneGeometry(d * 2, h).translate(0, h / 2, 0),
      // The floor goes on towards the camera, so a tall screen has no gap below.
      base = new T.PlaneGeometry(w * 2 + 0.4, d * 2 + 9).rotateX(-PI / 2).translate(0, 0, 4.4),
      p = new Parts<string>();
    for (let i = 0; i < 5; i++) p.add('b', rbox(0.2, 0.24, d * 2, 0.03), [-w + ((i + 0.5) * w * 2) / 5, h - 0.1, 0]);
    // A skirting board hides the seam between floor and wall.
    p.add('b', rbox(w * 2, 0.16, 0.05, 0.01), [0, 0.08, -d + 0.02]).add('b', rbox(0.05, 0.16, d * 2, 0.01), [-w + 0.02, 0.08, 0]).add('b', rbox(0.05, 0.16, d * 2, 0.01), [w - 0.02, 0.08, 0]);
    return { wide, deep, base, beams: p.done() };
  }, [w, d, h]);
  useEffect(() => () => [g.wide, g.deep, g.base, ...g.beams.map((b) => b.g)].forEach((x) => x.dispose()), [g]);
  return (
    <>
      <mesh geometry={g.base} material={floor} receiveShadow />
      <mesh geometry={g.wide} material={wall} position={[0, 0, -d + back]} receiveShadow />
      <mesh geometry={g.wide} material={wall} position={[0, 0, d]} rotation-y={PI} receiveShadow />
      <mesh geometry={g.deep} material={wall} position={[-w, 0, 0]} rotation-y={PI / 2} receiveShadow />
      <mesh geometry={g.deep} material={wall} position={[w, 0, 0]} rotation-y={-PI / 2} receiveShadow />
      {beams && <Built of={g.beams} p={{ b: beams }} />}
    </>
  );
}
/** A picture drawn by code: papers, blackboards, sky charts. */
export function Sheet({ w, h, px = 512, paint, deps = [], lit = false, clear: see = false, ...rest }: { w: number; h: number; px?: number; paint: (g: CanvasRenderingContext2D, w: number, h: number) => void; deps?: unknown[]; lit?: boolean; clear?: boolean } & Omit<ThreeElements['mesh'], 'args'>) {
  const map = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = px;
    c.height = Math.round((px * h) / w);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [w, h, px]);
  // Handwriting arrives a moment later.
  const [inked, ink] = useState(false);
  useEffect(() => {
    let on = true;
    void document.fonts?.load('600 40px Caveat').then(() => on && ink(true)).catch(() => {});
    return () => void (on = false);
  }, []);
  useMemo(() => {
    const c = map.image as HTMLCanvasElement,
      g = c.getContext('2d')!;
    g.clearRect(0, 0, c.width, c.height);
    g.lineJoin = g.lineCap = 'round';
    paint(g, c.width, c.height);
    map.needsUpdate = true;
  }, [map, inked, ...deps]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh {...rest} receiveShadow={!lit}>
      <planeGeometry args={[w, h]} />
      {lit ? <meshBasicMaterial map={map} transparent={see} toneMapped={false} depthWrite={!see} /> : <meshStandardMaterial map={map} transparent={see} roughness={0.9} depthWrite={!see} />}
    </mesh>
  );
}
export const write = (g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, font = 'Fredoka, Nunito, sans-serif', align: CanvasTextAlign = 'center') => {
  g.font = `600 ${size}px ${font}`;
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(text, x, y);
};
/** Handwriting for notebooks and blackboards. */
export const script = 'Caveat, "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';

const flameShape = once(() => turned([[0, 0], [0.028, 0.014], [0.04, 0.045], [0.034, 0.085], [0.016, 0.13], [0, 0.17]], 16));
/** A flame that breathes. The light is optional: a few go a long way. */
export function Flame({ size = 1, light = 0, reach = 6, color = '#ffb35a', ...rest }: { size?: number; light?: number; reach?: number; color?: string } & ThreeElements['group']) {
  const g = useRef<T.Group>(null),
    l = useRef<T.PointLight>(null),
    seed = useMemo(() => Math.random() * 40, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + seed,
      f = Math.sin(t * 11) * 0.5 + Math.sin(t * 17.3 + 1) * 0.3 + Math.sin(t * 4.1) * 0.4;
    g.current!.scale.set(1 - f * 0.05, 1 + f * 0.12, 1 - f * 0.05);
    g.current!.rotation.z = Math.sin(t * 3.1) * 0.09;
    if (l.current) l.current.intensity = light * (1 + f * 0.09);
  });
  return (
    <group {...rest}>
      <group ref={g}>
        <mesh geometry={flameShape()} material={glow('#ff9a2e', 0.92)} scale={size} dispose={null} />
        <mesh geometry={flameShape()} material={glow('#fff2b0')} scale={size * 0.55} position-y={0.008 * size} dispose={null} />
      </group>
      {light > 0 && <pointLight ref={l} position-y={0.16 * size} color={color} intensity={light} distance={reach} decay={1.6} />}
    </group>
  );
}
/** Something that can be found: a soft ring and sparks until it has been seen. */
export function Find({ on, children, ...rest }: { on: boolean; children: ReactNode } & ThreeElements['group']) {
  const g = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    if (!g.current) return;
    const t = clock.elapsedTime;
    g.current.children.forEach((c, i) => {
      const a = t * 0.9 + i * 2.1;
      c.position.set(Math.cos(a) * 0.3, 0.12 + ((t * 0.35 + i * 0.33) % 1) * 0.55, Math.sin(a) * 0.3);
      c.scale.setScalar(Math.sin(((t * 0.35 + i * 0.33) % 1) * PI) * 1.1 + 0.001);
      c.rotation.set(t, t * 1.4, 0);
    });
  });
  return (
    <group {...rest}>
      {children}
      {on && (
        <group ref={g}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} material={glow('#ffe27a')}>
              <octahedronGeometry args={[0.045]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

// ---- Furniture, added to a set of parts ----
type S = Parts<string>;
/** A table with turned or square legs. */
export function table(p: S, m: string, [x, z]: readonly [number, number], w: number, d: number, h: number, o: { leg?: number; drawer?: string; round?: boolean } = {}) {
  const l = o.leg ?? 0.07;
  p.add(m, rbox(w, 0.06, d, 0.02), [x, h - 0.03, z]).add(m, rbox(w - 0.16, 0.11, 0.03, 0.01), [x, h - 0.12, z + d / 2 - 0.09]).add(m, rbox(w - 0.16, 0.11, 0.03, 0.01), [x, h - 0.12, z - d / 2 + 0.09]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) p.add(m, o.round ? turned([[l * 0.45, 0], [l * 0.5, 0.04], [l * 0.34, 0.1], [l * 0.55, h * 0.3], [l * 0.4, h * 0.45], [l * 0.62, h * 0.72], [l * 0.6, h - 0.06]], 14) : rbox(l, h - 0.05, l, 0.012), [x + a * (w / 2 - 0.1), o.round ? 0 : (h - 0.05) / 2, z + b * (d / 2 - 0.1)]);
  if (o.drawer) p.add(o.drawer, orb(0.022), [x, h - 0.12, z + d / 2 - 0.06]);
  return p;
}
export function stool(p: S, m: string, x: number, z: number, h = 0.5) {
  p.add(m, cyl(0.19, 0.05, 0.19, 26), [x, h, z]);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.4;
    p.bar(m, [x + Math.cos(a) * 0.2, 0, z + Math.sin(a) * 0.2], [x + Math.cos(a) * 0.12, h, z + Math.sin(a) * 0.12], 0.024, 0.02, 8);
  }
  return p;
}
export function chair(p: S, m: string, x: number, z: number, yaw: number, seat = m) {
  const at = (u: number, y: number, w: number): P3 => [x + Math.cos(yaw) * u + Math.sin(yaw) * w, y, z - Math.sin(yaw) * u + Math.cos(yaw) * w];
  p.add(seat, rbox(0.46, 0.06, 0.44, 0.025), at(0, 0.47, 0), [0, yaw, 0]);
  for (const u of [-0.19, 0.19]) {
    p.bar(m, at(u, 0, 0.18), at(u, 0.46, 0.17), 0.022, 0.022, 8).tube(m, [at(u, 0, -0.2), at(u, 0.47, -0.19), at(u * 0.98, 0.8, -0.23), at(u * 0.94, 1.04, -0.28)], 0.022, 8);
  }
  for (const y of [0.7, 0.85, 1.0]) p.tube(m, [at(-0.19, y, -0.215 - (y - 0.7) * 0.16), at(0, y + 0.015, -0.24 - (y - 0.7) * 0.16), at(0.19, y, -0.215 - (y - 0.7) * 0.16)], 0.017, 8);
  return p;
}
/** Shelves against a wall. */
export function shelves(p: S, m: string, [x, y, z]: P3, w: number, n: number, gap: number, d = 0.28, turn = 0) {
  const at = (u: number, h: number, q: number): P3 => [x + Math.cos(turn) * u + Math.sin(turn) * q, y + h, z - Math.sin(turn) * u + Math.cos(turn) * q];
  for (let i = 0; i < n; i++) p.add(m, rbox(w, 0.035, d, 0.008), at(0, i * gap, d / 2), [0, turn, 0]);
  for (const s of [-1, 1]) p.add(m, rbox(0.035, (n - 1) * gap + 0.3, d, 0.008), at((s * w) / 2, ((n - 1) * gap + 0.1) / 2, d / 2), [0, turn, 0]);
  return p;
}
const spines = ['bookA', 'bookB', 'bookC', 'bookD'];
export const bookPalette = (): Palette => ({ bookA: mat('cloth', '#7a2f2a'), bookB: mat('cloth', '#2f4f6a'), bookC: mat('cloth', '#4a5a34'), bookD: mat('cloth', '#8a6a34'), page: mat('paper', '#efe4c8') });
/** A row of books, none quite the same. */
export function books(p: S, [x, y, z]: P3, w: number, seed = 1, turn = 0) {
  let u = -w / 2,
    i = seed;
  while (u < w / 2 - 0.05) {
    const r = Math.abs(Math.sin(i * 12.9)) % 1,
      t = 0.028 + r * 0.03,
      h = 0.2 + Math.abs(Math.sin(i * 7.7)) * 0.09,
      lean = r > 0.86 ? 0.16 : 0;
    p.add(spines[i % 4], rbox(t, h, 0.17, 0.006), [x + Math.cos(turn) * (u + t / 2), y + h / 2, z - Math.sin(turn) * (u + t / 2)], [0, turn, lean]);
    u += t + 0.003 + lean * 0.2;
    i++;
  }
  return p;
}
export function book(p: S, m: string, [x, y, z]: P3, yaw = 0, s = 1) {
  return p.add(m, rbox(0.2 * s, 0.045 * s, 0.28 * s, 0.006), [x, y + 0.022 * s, z], [0, yaw, 0]).add('page', rbox(0.19 * s, 0.034 * s, 0.27 * s, 0.003), [x + 0.008, y + 0.022 * s, z + 0.004], [0, yaw, 0]);
}
/** Glassware: flasks, tubes and jars. */
export const flask = (s = 1) => turned([[0.0, 0], [0.075, 0.004], [0.088, 0.03], [0.07, 0.085], [0.03, 0.13], [0.024, 0.19], [0.032, 0.2]].map(([r, y]) => [r * s, y * s] as const), 26);
export const jar = (r = 0.05, h = 0.16) => turned([[0, 0], [r, 0], [r, h * 0.78], [r * 0.7, h * 0.9], [r * 0.7, h]], 24);
export const barrel = (r: number, h: number) => turned([[0, 0], [r * 0.84, 0], [r * 0.95, h * 0.2], [r, h * 0.5], [r * 0.95, h * 0.8], [r * 0.84, h], [r * 0.8, h], [r * 0.8, h - 0.04], [0, h - 0.04]], 30);
export function cask(p: S, wood: string, iron: string, [x, y, z]: P3, r: number, h: number) {
  p.add(wood, barrel(r, h), [x, y, z]);
  for (const k of [0.12, 0.3, 0.7, 0.88]) p.add(iron, cyl(r * (0.84 + 0.17 * Math.sin(k * PI)) + 0.004, 0.035), [x, y + h * k, z]);
  return p;
}
export function crate(p: S, m: string, [x, y, z]: P3, w: number, h: number, d: number, yaw = 0) {
  p.add(m, rbox(w, h, d, 0.012), [x, y + h / 2, z], [0, yaw, 0]);
  for (const s of [-1, 1]) for (const k of [0.12, 0.88]) p.add(m, rbox(w + 0.03, 0.07, 0.03, 0.008), [x + Math.sin(yaw) * s * (d / 2), y + h * k, z + Math.cos(yaw) * s * (d / 2)], [0, yaw, 0]);
  return p;
}
/** A window with its frame. The pane is lit from outside. */
export function pane(p: S, frame: string, light: string, [x, y, z]: P3, w: number, h: number, yaw = 0, bars: [number, number] = [2, 3]) {
  const at = (u: number, v: number, q: number): P3 => [x + Math.cos(yaw) * u + Math.sin(yaw) * q, y + v, z - Math.sin(yaw) * u + Math.cos(yaw) * q],
    r: P3 = [0, yaw, 0];
  p.add(light, new T.PlaneGeometry(w, h), at(0, 0, 0.012), r);
  for (const s of [-1, 1]) p.add(frame, rbox(0.09, h + 0.16, 0.09, 0.015), at((s * w) / 2, 0, 0.03), r).add(frame, rbox(w + 0.16, 0.09, 0.09, 0.015), at(0, (s * h) / 2, 0.03), r);
  for (let i = 1; i < bars[0]; i++) p.add(frame, rbox(0.035, h, 0.04, 0.008), at(-w / 2 + (w * i) / bars[0], 0, 0.03), r);
  for (let i = 1; i < bars[1]; i++) p.add(frame, rbox(w, 0.035, 0.04, 0.008), at(0, -h / 2 + (h * i) / bars[1], 0.03), r);
  return p.add(frame, rbox(w + 0.3, 0.05, 0.2, 0.012), at(0, -h / 2 - 0.07, 0.08), r);
}
export const rope = (points: P3[], r: number) => sweep(points.map(([x, y, z]) => [x, y, z, r]), 7, 6);
export { clear, glow, mat, Parts, sweep };

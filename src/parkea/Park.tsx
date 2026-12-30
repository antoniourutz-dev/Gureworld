import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { dress } from '../figure/paint';
import type { Motion } from '../figure/rig';
import { Label } from '../grand/Kit';
import { AudioManager } from '../systems/AudioManager';
import { Leaves, type Crown } from '../world/Nature';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { Parts, sweep, type Made, type P3 } from '../world/shapes';
import { live, tell, useLive } from './live';
import { inPark, notch, park3, period, ropes, seatY, spots, swing, torque } from './plan';

type M = 'wood' | 'log' | 'red' | 'blue' | 'green' | 'yellow' | 'metal' | 'rope' | 'iron' | 'stone' | 'sand' | 'leaf' | 'leaf2' | 'bark' | 'sack' | 'wicker' | 'dark';
const PI = Math.PI;
const once = <V,>(f: () => V) => {
  let v: V | null = null;
  return () => (v ??= f());
};
const box = (w: number, h: number, d: number, r = 0.03) => new RoundedBoxGeometry(w, h, d, 3, r);
const cyl = (r: number, h: number, r2 = r, n = 22) => new T.CylinderGeometry(r2, r, h, n);
const ring = (r: number, t: number, arc = PI * 2) => new T.TorusGeometry(r, t, 10, 40, arc);
const ball = (r: number) => new T.SphereGeometry(r, 20, 14);
/** A round tree top made of overlapping puffs. */
const cloud = (list: readonly (readonly [number, number, number, number])[]) =>
  list.map(([x, y, z, r]) => {
    const g = mergeVertices(new T.IcosahedronGeometry(r, 5).deleteAttribute('uv').deleteAttribute('normal')),
      p = g.attributes.position,
      v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const k = 1 + 0.05 * Math.sin(v.x * 13 + x * 9) * Math.sin(v.y * 12 + y * 5) + 0.035 * Math.sin(v.z * 21 + v.x * 17);
      p.setXYZ(i, v.x * k, v.y * k * 0.9, v.z * k);
    }
    g.computeVertexNormals();
    return { g, at: [x, y, z] as P3 };
  });

const models = once(() => {
  const base = new Parts<M>();
  base.add('sand', cyl(park3.r - 0.25, 0.06, park3.r - 0.4, 64), [0, 0.03, 0]);
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * PI * 2 + 0.05;
    // The path comes in from the south.
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) - PI / 2) < 0.2) continue;
    base.add('log', new T.CapsuleGeometry(0.11, 1.28, 5, 12), [Math.cos(a) * (park3.r - 0.2), 0.1, Math.sin(a) * (park3.r - 0.2)], [PI / 2, 0, a], [1, 1, 1]);
  }
  // Three swings under beams of three heights, like the pipes of an organ
  ropes.forEach(({ x, l }, i) => {
    const h = l + seatY,
      z = spots.kulunka.at[1],
      c = (['red', 'blue', 'green'] as const)[i],
      half = 0.62 + i * 0.05;
    base.tube(c, [[x - half - 0.12, h, z], [x, h, z], [x + half + 0.12, h, z]], 0.075, 14, 4);
    for (const s of [-1, 1])
      for (const d of [-1, 1]) base.bar('wood', [x + s * half, 0, z + d * h * 0.3], [x + s * half, h, z], 0.062, 0.05, 12);
    for (const s of [-1, 1]) {
      base.add('metal', ring(0.03, 0.01), [x + s * 0.26, h - 0.09, z], [0, PI / 2, 0]);
      base.bar('wood', [x + s * half, h * 0.36, z - h * 0.192], [x + s * half, h * 0.36, z + h * 0.192], 0.035);
    }
  });
  // Seesaw stand
  const [lx, lz] = spots.palanka.at;
  base.add('red', new T.ConeGeometry(0.42, 0.66, 4).rotateY(PI / 4), [lx, 0.33, lz], [0, 0, 0], [1, 1, 0.9]).add('metal', cyl(0.05, 0.72), [lx, 0.66, lz], [PI / 2, 0, 0]);
  for (const s of [-1, 1]) base.add('dark', ring(0.2, 0.075, PI), [lx + s * notch * 4, 0.02, lz], [0, 0, 0]);
  // Pump: an iron column on a stone step, with its spout
  const [px, pz] = spots.ponpa.at;
  base.add('stone', cyl(0.62, 0.16, 0.56, 28), [px, 0.12, pz]).add('stone', box(1.5, 0.12, 0.62, 0.05), [px, 0.1, pz + 0.72]);
  base.add('iron', new T.LatheGeometry([[0.2, 0], [0.21, 0.05], [0.135, 0.12], [0.115, 0.2], [0.115, 0.72], [0.15, 0.78], [0.165, 0.95], [0.165, 1.08], [0.135, 1.14], [0.05, 1.2], [0.045, 1.26], [0, 1.27]].map(([x, y]) => new T.Vector2(x, y)), 28), [px, 0.18, pz]);
  base.add('iron', sweep([[px, 1.08, pz + 0.1, 0.062], [px, 1.1, pz + 0.3, 0.055], [px, 1.05, pz + 0.5, 0.05], [px, 0.94, pz + 0.58, 0.058]], 16, 6)).add('metal', ring(0.064, 0.014), [px, 0.935, pz + 0.582], [PI / 2 + 0.25, 0, 0]);
  base.add('iron', box(0.05, 0.2, 0.09, 0.02), [px - 0.18, 1.36, pz]).add('metal', cyl(0.02, 0.13), [px - 0.18, 1.42, pz], [PI / 2, 0, 0]);
  // Tree trunk with roots, and the ladder that the owner forgot
  const [tx0, tz0] = spots.sagar.at;
  void tz0;
  const trunk = new Parts<M>();
  trunk.add('bark', sweep([[0, 0, 0, 0.3, 0.3], [0.02, 0.18, 0, 0.2, 0.21], [0.05, 0.7, 0.02, 0.155, 0.16], [-0.02, 1.25, 0, 0.14, 0.145], [0.03, 1.75, 0.03, 0.12, 0.12]], 16, 6));
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257 + 0.4;
    trunk.add('bark', sweep([[Math.cos(a) * 0.1, 0.2, Math.sin(a) * 0.1, 0.085], [Math.cos(a) * 0.27, 0.07, Math.sin(a) * 0.27, 0.06], [Math.cos(a) * 0.46, -0.02, Math.sin(a) * 0.46, 0.03]], 10, 4));
  }
  for (const [a, y, l] of [[0.3, 1.35, 0.85], [2.3, 1.5, 0.8], [4.3, 1.42, 0.85], [5.5, 1.65, 0.6]] as const) trunk.add('bark', sweep([[0, y, 0, 0.075], [Math.cos(a) * l * 0.55, y + 0.28, Math.sin(a) * l * 0.55, 0.055], [Math.cos(a) * l, y + 0.62, Math.sin(a) * l, 0.03]], 10, 4));
  void tx0;
  const crown = new Parts<M>();
  cloud([[0, 2.55, 0, 0.86], [0.72, 2.3, 0.18, 0.62], [-0.7, 2.32, 0.1, 0.64], [0.12, 2.28, 0.72, 0.6], [-0.1, 2.36, -0.7, 0.66], [0.35, 3.05, 0.1, 0.55], [-0.35, 2.98, -0.12, 0.54]]).forEach(({ g, at }, i) => crown.add(i % 3 === 1 ? 'leaf2' : 'leaf', g, at));

  const seat = new Parts<M>();
  seat.add('yellow', box(0.62, 0.055, 0.28, 0.026)).pair('metal', ball(0.022), [0.26, 0.03, 0]);
  const beam = new Parts<M>();
  beam.add('wood', box(notch * 8 + 0.72, 0.085, 0.36, 0.035), [0, 0.045, 0]).add('metal', box(0.3, 0.03, 0.4, 0.01), [0, 0.0, 0]);
  for (const s of [-1, 1])
    for (let i = 1; i <= 4; i++) beam.add(i % 2 ? 'blue' : 'yellow', box(0.05, 0.012, 0.37, 0.005), [s * i * notch, 0.092, 0]);
  const handle = new Parts<M>();
  handle.tube('metal', [[0, 0.02, 0.13], [0, 0.34, 0.15], [0, 0.4, 0.1], [0, 0.4, -0.1], [0, 0.34, -0.15], [0, 0.02, -0.13]], 0.017, 10);
  const lever = new Parts<M>();
  lever.add('iron', sweep([[0.18, 0, 0, 0.02, 0.028], [0, 0.03, 0, 0.022, 0.036], [-0.35, 0.02, 0, 0.02, 0.03], [-0.72, -0.16, 0, 0.017, 0.022]], 12, 6)).add('red', new T.CapsuleGeometry(0.026, 0.2, 6, 12), [-0.8, -0.21, 0], [0, 0, PI / 2 - 0.5]).bar('metal', [0.18, 0.0, 0], [0.18, -0.2, 0], 0.012);
  const bucket = new Parts<M>();
  bucket.add('metal', new T.LatheGeometry([[0, 0.012], [0.185, 0.012], [0.19, 0], [0.2, 0.0], [0.262, 0.5], [0.275, 0.51], [0.262, 0.52], [0.25, 0.5], [0.186, 0.02]].map(([x, y]) => new T.Vector2(x, y)), 36));
  for (const y of [0.14, 0.38]) bucket.add('metal', ring(0.2 + y * 0.125, 0.008), [0, y, 0], [PI / 2, 0, 0]);
  bucket.add('metal', ring(0.265, 0.009, PI), [0, 0.5, 0], [0.75, 0, 0]);
  const basket = new Parts<M>();
  for (let i = 0; i < 8; i++) basket.add('wicker', ring(0.215 + i * 0.008, 0.017), [0, 0.03 + i * 0.03, 0], [PI / 2, 0, 0]);
  basket.add('wicker', cyl(0.22, 0.03), [0, 0.02, 0]).add('wicker', ring(0.285, 0.024), [0, 0.262, 0], [PI / 2, 0, 0]).add('wicker', ring(0.27, 0.017, PI), [0, 0.25, 0]);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * PI * 2;
    basket.bar('wood', [Math.cos(a) * 0.215, 0.02, Math.sin(a) * 0.215], [Math.cos(a) * 0.278, 0.26, Math.sin(a) * 0.278], 0.007, 0.007, 5);
  }
  // A sack of cloth, tied at the neck
  const sack = new Parts<M>();
  const cloth = new T.SphereGeometry(1, 34, 24),
    q = cloth.attributes.position,
    v = new T.Vector3();
  for (let i = 0; i < q.count; i++) {
    v.fromBufferAttribute(q, i);
    const a = Math.atan2(v.z, v.x),
      up = Math.max(0, v.y),
      pinch = 1 - 0.72 * T.MathUtils.smoothstep(v.y, 0.45, 0.93),
      fold = 1 + 0.05 * Math.sin(a * 7) * up + 0.03 * Math.sin(a * 13 + v.y * 6);
    q.setXYZ(i, v.x * 0.24 * pinch * fold, Math.max(-0.17, v.y * 0.22 + 0.04 * up ** 3) + 0.17, v.z * 0.21 * pinch * fold);
  }
  cloth.computeVertexNormals();
  sack.add('sack', cloth).add('rope', ring(0.068, 0.014), [0, 0.375, 0], [PI / 2, 0, 0]);
  sack.add('sack', new T.ConeGeometry(0.1, 0.12, 14, 1, true), [0, 0.43, 0], [PI, 0, 0]);
  return { base: base.done(), trunk: trunk.done(), crown: crown.done(), seat: seat.done(), beam: beam.done(), handle: handle.done(), lever: lever.done(), bucket: bucket.done(), basket: basket.done(), sack: sack.done() };
});
function useMats() {
  const m = useMemo(() => {
    const std = (c: string, roughness: number, more: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: c, roughness, ...more }),
      gloss = (c: string) => new T.MeshPhysicalMaterial({ color: c, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.18 });
    return {
      wood: std('#b98249', 0.72),
      log: std('#9a6b3d', 0.85),
      red: gloss('#e0432f'),
      blue: gloss('#2f86d0'),
      green: gloss('#3aa049'),
      yellow: gloss('#ffc21f'),
      metal: std('#cfd8de', 0.25, { metalness: 0.95 }),
      rope: std('#e3cf9c', 0.95),
      iron: gloss('#1f6b57'),
      stone: std('#cfc6b4', 0.9),
      sand: std('#e6d3a3', 1),
      leaf: dress(std('#4f9a35', 0.8), { rim: 0.35, glow: '#f0ffb8' }),
      leaf2: dress(std('#6cb03c', 0.8), { rim: 0.35, glow: '#f0ffb8' }),
      bark: std('#7d5636', 0.9),
      sack: dress(std('#d8b981', 0.92), { rim: 0.25 }),
      wicker: std('#cf9b58', 0.85),
      dark: std('#2a2f36', 0.8),
      water: new T.MeshPhysicalMaterial({ color: '#4fb9ea', roughness: 0.06, transparent: true, opacity: 0.82, clearcoat: 1 }),
      jet: new T.MeshPhysicalMaterial({ color: '#a9e2fb', roughness: 0.05, transparent: true, opacity: 0.7 }),
      apple: new T.MeshPhysicalMaterial({ color: '#d92f28', roughness: 0.28, clearcoat: 0.8 }),
    };
  }, []);
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  return m;
}
type Mats = ReturnType<typeof useMats>;
function Build({ of, m }: { of: Made<M>; m: Mats }) {
  return (
    <>
      {of.map(({ m: k, g }) => (
        <mesh key={k} geometry={g} material={m[k as 'dark']} castShadow={k !== 'sand'} receiveShadow dispose={null} />
      ))}
    </>
  );
}
const apple = once(() => {
  const g = new T.SphereGeometry(0.075, 16, 12),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 0.075,
      r = Math.hypot(p.getX(i), p.getZ(i)) / 0.075;
    p.setY(i, p.getY(i) - 0.02 * Math.exp(-((r / 0.4) ** 2)) * Math.sign(y));
  }
  g.computeVertexNormals();
  return g;
});
const _o = new T.Object3D(),
  most = 48,
  seed = (i: number, k: number) => {
    const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
/** Baskets stand in a curve in front of the tree. */
const basketAt = (i: number, n: number): P3 => [(i - (n - 1) / 2) * 0.72 + 0.25, 0.07, 1.6 - Math.abs(i - (n - 1) / 2) * 0.06];
const crownOf: Crown[] = [{ x: 0, y: 2.55, z: 0, r: 1.42, h: 0.95, leaves: 95, tones: ['#2f6d2c', '#4f9a35', '#7dbb42', '#b3dc5e'] }];

export function Park({ rt, leafy }: { rt: RefObject<WorldRuntimeState>; leafy: boolean }) {
  const g = models(),
    m = useMats(),
    v = useLive();
  const root = useRef<T.Group>(null),
    seats = useRef<(T.Group | null)[]>([]),
    beam = useRef<T.Group>(null),
    sack = useRef<T.Group>(null),
    lever = useRef<T.Group>(null),
    water = useRef<T.Mesh>(null),
    jet = useRef<T.Mesh>(null),
    crown = useRef<T.Group>(null),
    fruit = useRef<T.InstancedMesh>(null);
  const s = useRef({ tip: 0, tipV: 0, level: 0, wobble: 0, fly: Array.from({ length: most }, () => 0), said: 0, at: 1 });
  useFrame(({ clock }, raw) => {
    const r = rt.current,
      dt = Math.min(raw, 0.05),
      t = clock.elapsedTime,
      q = s.current;
    if (!r || !root.current) return;
    const far = Math.hypot(r.playerPos.x - park3.x, r.playerPos.z - park3.z);
    root.current.visible = far < 75;
    if (!root.current.visible) return;
    const sit = (x: number, y: number, z: number, yaw: number, tilt: number, pose: Partial<Motion>) => {
      const [wx, wz] = inPark(x, z);
      r.perch = r.perch ?? { x: 0, y: 0, z: 0, yaw: 0, pose };
      Object.assign(r.perch, { x: wx, y, z: wz, yaw, tilt, pose });
    };

    // Swings
    ropes.forEach(({ x, l }, i) => {
      const w = v.swings[i],
        mine = v.open === 'kulunka' && v.seat === i;
      swing(w, l, dt, mine ? 0.035 : 0.09);
      // A breath of wind keeps the empty ones alive.
      if (!mine) w.w += Math.sin(t * Math.sqrt(9.8 / l) + i) * 0.03 * dt;
      const e = seats.current[i]!;
      e.rotation.x = -w.a;
      if (mine) {
        const z0 = spots.kulunka.at[1],
          y = l + seatY - Math.cos(w.a) * l + 0.03,
          z = z0 + Math.sin(w.a) * l,
          h = 0.42;
        const beat = T.MathUtils.clamp(w.w * Math.sqrt(l / 9.8) * 2.2, -1, 1);
        sit(x, y - Math.cos(w.a) * h, z + Math.sin(w.a) * h, 0, -w.a, { sit: h, bend: -0.22 * beat, hands: { L: [-0.27, 1.17, 0.05], R: [0.27, 1.17, 0.05] }, across: 0, lookX: -0.1 - beat * 0.15, feel: Math.abs(w.a) > 0.3 ? 'glad' : null });
      }
    });

    // Seesaw
    const k = v.lever,
      load = k && v.open === 'palanka' ? torque(k, v.at) : 0;
    const want = v.open !== 'palanka' || !k ? 0.17 : v.held ? Math.sin(t * 1.4) * 0.012 : load === 0 ? 0 : Math.sign(load) * 0.17;
    q.tipV += ((want - q.tip) * 34 - q.tipV * (v.held ? 9 : 4.2)) * dt;
    q.tip += q.tipV * dt;
    beam.current!.rotation.z = q.tip;
    q.at = T.MathUtils.damp(q.at, v.at, 12, dt);
    if (sack.current) sack.current.position.set(q.at * notch, 0.09 + Math.abs(v.at - q.at) * 0.5, 0);
    if (k && v.open === 'palanka') {
      const d = -k.mine * notch,
        [lx, lz] = spots.palanka.at,
        h = 0.42,
        c = Math.cos(q.tip),
        n = Math.sin(q.tip);
      // Facing the middle of the board, which tips the body forwards and back.
      sit(lx + d * c - (0.1 - h) * n, 0.7 + d * n + (0.1 - h) * c, lz, PI / 2, -q.tip, { sit: h, hands: { L: [-0.1, h + 0.35, 0.33], R: [0.1, h + 0.35, 0.33] }, across: 1, feel: !v.held && load === 0 ? 'glad' : !v.held ? 'wonder' : null });
    }

    // Pump: a stroke goes down fast and comes up slower.
    if (v.stroke > 0) {
      const was = v.stroke;
      v.stroke = Math.max(0, v.stroke - dt * 1.9);
      if (was > 0.62 && v.stroke <= 0.62) AudioManager.playSplash();
    }
    const down = v.stroke > 0.6 ? (1 - v.stroke) / 0.4 : v.stroke / 0.6;
    lever.current!.rotation.z = 0.42 * down * -1 + 0.2;
    const flow = v.stroke > 0.05 && v.stroke < 0.72 ? 1 : 0;
    jet.current!.visible = flow > 0;
    jet.current!.scale.set(1 + Math.sin(t * 40) * 0.08, 1, 1 + Math.cos(t * 37) * 0.08);
    const full = v.pump ? Math.min(1.12, v.litres / v.pump.goal) : 0.35;
    q.level = T.MathUtils.damp(q.level, full, 5, dt);
    water.current!.visible = q.level > 0.02;
    water.current!.position.y = 0.17 + 0.03 + q.level * 0.4;
    water.current!.scale.setScalar(0.19 + q.level * 0.05);
    if (v.open === 'ponpa') {
      const a = lever.current!.rotation.z,
        hx = -0.18 - 0.8 * Math.cos(a) + 0.21 * Math.sin(a),
        hy = 1.42 - 0.8 * Math.sin(a) - 0.21 * Math.cos(a);
      const [px, pz] = spots.ponpa.at,
        bx = -1.22;
      // Standing beside it, looking at the bucket, with both hands on the handle
      const f = (x: number, y: number, z: number): P3 => [-(z - 0.05), y, x - bx];
      sit(px + bx, 0.06, pz + 0.05, PI / 2, 0, { hands: { L: f(hx, hy, 0.05), R: f(hx + 0.05, hy, -0.06) }, across: 1, bend: 0.1 + down * 0.32, lookY: -0.35, lookX: 0.25, act: 'none' });
    }

    // Apple tree
    v.shake = Math.max(0, v.shake - dt);
    q.wobble = T.MathUtils.damp(q.wobble, v.shake > 0 ? 1 : 0, 8, dt);
    crown.current!.rotation.set(Math.sin(t * 23) * 0.035 * q.wobble + Math.sin(t * 0.8) * 0.008, 0, Math.sin(t * 27) * 0.05 * q.wobble + Math.sin(t * 0.6) * 0.01);
    const a = v.apples,
      total = a?.apples ?? 14;
    for (let i = 0; i < most; i++) {
      const on = i < total,
        ang = seed(i, 1) * PI * 2,
        lift = seed(i, 3),
        top: P3 = [Math.cos(ang) * (1.28 - lift * 0.12), 1.95 + lift * 0.75, Math.abs(Math.sin(ang)) * (1.32 - lift * 0.12) + 0.05],
        ground: P3 = [Math.cos(ang) * (0.75 + seed(i, 4) * 0.95), 0.13, Math.abs(Math.sin(ang)) * 0.95 + 0.25];
      const down2 = v.open === 'sagar' && v.fallen;
      q.fly[i] = down2 ? Math.min(1, q.fly[i] + dt * (1.5 + seed(i, 5))) : Math.max(0, q.fly[i] - dt * 3);
      const e = q.fly[i],
        fall = e < 0.72 ? (e / 0.72) ** 2 : 1 - Math.sin(((e - 0.72) / 0.28) * PI) * 0.1;
      let x = top[0] + (ground[0] - top[0]) * Math.min(1, e * 1.2),
        y = top[1] + (ground[1] - top[1]) * fall,
        z = top[2] + (ground[2] - top[2]) * Math.min(1, e * 1.2);
      if (a && v.shared > 0 && i < a.apples - a.left) {
        // One to each basket, round after round
        const n = i % a.baskets,
          row = Math.floor(i / a.baskets),
          go = T.MathUtils.clamp(v.shared * (a.apples * 0.11 + 1) - i * 0.11, 0, 1),
          ease = go * go * (3 - 2 * go),
          b = basketAt(n, a.baskets),
          w = row * 2.4;
        x += (b[0] + Math.cos(w) * 0.11 * (row % 5 ? 1 : 0) - x) * ease;
        z += (b[2] + Math.sin(w) * 0.11 * (row % 5 ? 1 : 0) - z) * ease;
        y += (0.14 + Math.floor(row / 5) * 0.11 + 0.07 - y) * ease + Math.sin(ease * PI) * 0.8;
      }
      _o.position.set(x, y, z);
      _o.rotation.set(seed(i, 6) * 2 + e * 5, ang, e * 3);
      _o.scale.setScalar(on ? 1 : 0.0001);
      _o.updateMatrix();
      fruit.current!.setMatrixAt(i, _o.matrix);
    }
    fruit.current!.instanceMatrix.needsUpdate = true;
    if (v.shared > 0 && v.shared < 1) {
      const was = v.shared;
      v.shared = Math.min(1, v.shared + dt / (1.2 + (a?.apples ?? 10) * 0.09));
      const n = Math.floor(v.shared * 8);
      if (n !== Math.floor(was * 8)) AudioManager.playPianoNote(392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][n % 8] / 12), 0.35, 0.22, 'crystal');
      if (v.shared === 1) tell({});
    }
    if (v.open === 'sagar') {
      const [tx, tz] = spots.sagar.at,
        push = Math.sin(t * 25) * 0.035 * q.wobble;
      if (v.shake > 0 || !v.fallen) sit(tx - 0.62 + push, 0.06, tz + 0.12, PI / 2, 0, { hands: { L: [-0.09, 1.2, 0.45 - push], R: [0.1, 1.05, 0.45 - push] }, across: 0.4, bend: 0.12, lookX: -0.3, act: 'none' });
      else sit(tx - 2.0, 0.06, tz + 0.7, PI / 2 - 0.5, 0, { act: v.shared === 1 ? 'clap' : 'hips', lookX: 0.2, lookY: -0.2 });
    }
  }, -1);
  const [lx, lz] = spots.palanka.at,
    [px, pz] = spots.ponpa.at,
    [ax, az] = spots.sagar.at,
    k = v.lever;
  return (
    <group ref={root} position={[park3.x, 0.04, park3.z]} name="parkea">
      <Build of={g.base} m={m} />
      {ropes.map(({ x, l }, i) => (
        <group key={i} ref={(e) => void (seats.current[i] = e)} position={[x, l + seatY, spots.kulunka.at[1]]}>
          <group position-y={-l}>
            <Build of={g.seat} m={m} />
          </group>
          {[-1, 1].map((d) => (
            <mesh key={d} position={[d * 0.26, -l / 2 - 0.04, 0]} material={m.rope} castShadow>
              <cylinderGeometry args={[0.014, 0.014, l - 0.08, 7]} />
            </mesh>
          ))}
        </group>
      ))}
      <group ref={beam} position={[lx, 0.66, lz]}>
        <Build of={g.beam} m={m} />
        {(k && v.open === 'palanka' ? [-k.mine] : [-3, 3]).map((d) => (
          <group key={d} position={[d * notch - Math.sign(d) * 0.36, 0.08, 0]}>
            <Build of={g.handle} m={m} />
          </group>
        ))}
        {v.open === 'palanka' && [1, 2, 3, 4].flatMap((n) => [-1, 1].map((d) => <Label key={n * d} text={String(n)} position={[d * n * notch, -0.16, 0.24]} size={0.24} bg={n % 2 ? '#2f86d0' : '#ffc21f'} fg={n % 2 ? '#ffffff' : '#45270d'} />))}
        {k && v.open === 'palanka' && (
          <>
            <group ref={sack} position={[v.at * notch, 0.09, 0]} scale={0.8 + k.kg * 0.007}>
              <Build of={g.sack} m={m} />
              <Label text={`${k.kg} kg`} position={[0, 0.66, 0.1]} size={0.27} bg="#fffaf0" fg="#17324b" />
            </group>
            {k.set && (
              <group position={[k.set.at * notch, 0.09, 0]} scale={0.8 + k.set.kg * 0.007}>
                <Build of={g.sack} m={m} />
                <Label text={`${k.set.kg} kg`} position={[0, 0.66, 0.1]} size={0.27} bg="#17324b" />
              </group>
            )}
            <Label text={`${k.me} kg`} position={[-k.mine * notch, 1.75, 0.1]} size={0.27} bg="#fffaf0" fg="#17324b" />
          </>
        )}
      </group>
      <group ref={lever} position={[px - 0.18, 1.42, pz]}>
        <Build of={g.lever} m={m} />
      </group>
      <group position={[px, 0.17, pz + 0.62]}>
        <Build of={g.bucket} m={m} />
      </group>
      <mesh ref={water} position={[px, 0.4, pz + 0.62]} rotation-x={-PI / 2} material={m.water}>
        <circleGeometry args={[1, 32]} />
      </mesh>
      <mesh ref={jet} position={[px, 0.6, pz + 0.6]} material={m.jet} visible={false}>
        <cylinderGeometry args={[0.042, 0.03, 0.66, 14]} />
      </mesh>
      <group position={[ax, 0, az]}>
        <Build of={g.trunk} m={m} />
        <group ref={crown}>
          <group position-y={leafy ? 0.5 : 0} scale={leafy ? 0.8 : 1}>
            <Build of={g.crown} m={m} />
          </group>
          {leafy && <Leaves list={crownOf} density={1} />}
        </group>
        <instancedMesh ref={fruit} args={[apple(), m.apple, most]} castShadow frustumCulled={false} />
        {Array.from({ length: v.open === 'sagar' && v.apples ? v.apples.baskets : 3 }, (_, i) => (
          <group key={i} position={basketAt(i, v.open === 'sagar' && v.apples ? v.apples.baskets : 3)}>
            <Build of={g.basket} m={m} />
            {v.open === 'sagar' && v.apples && v.shared === 1 && <Label text={String(v.apples.each)} position={[0, 0.72, 0.1]} size={0.32} bg="#2f8f46" />}
          </group>
        ))}
      </group>
    </group>
  );
}
export { period };

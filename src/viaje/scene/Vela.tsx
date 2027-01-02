import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as T from 'three';
import { animate } from '../../figure/rig';
import type { AvatarCustomization } from '../../types/world';
import { surfaceTime } from '../../world/Finish';
import { HeroBody, useHeroMats, useHeroRig, type Look } from '../../world/HeroBody';
import { inBody } from '../../world/rides';
import { atClub, berth, club, groundAt } from '../land';
import { cloths } from '../progress';
import type { Play } from '../store';
import { clubHut, rigged } from '../towns';
import { pointOn, type Line, type Rival, type Sailing } from '../vela/course';
import type { PartId } from '../vela/learn';
import type { Dinghy, Wind } from '../vela/sailing';
import { door, pane } from './buildings';
import { skin, Wake } from './Craft';
import { crate, Kit, stuffMaterial } from './kit';
import { looks } from './Life';

type G = RefObject<Play>;
const { damp, clamp, smoothstep, lerp } = T.MathUtils;
const once = <X,>(f: () => X) => {
  let v: X | undefined;
  return () => (v ??= f());
};

// ---- The dinghy ----
const beam = (t: number) => 0.86 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (t - 0.34) / 0.66), 2.3)), 0.74) * (0.84 + 0.16 * smoothstep(t, 0, 0.36)),
  keel = (t: number) => -0.3 + Math.pow(Math.max(0, (t - 0.58) / 0.42), 2) * 0.62,
  edge = (t: number) => 0.44 + t * t * 0.2,
  run = (t: number) => -2.1 + t * 4.2,
  mastZ = 0.74,
  boomY = 1.5,
  boomLong = 2.52,
  sailTop = 5.7;
/** Width of the sail at each height, 0 at the boom and 1 at the top. */
const chord = (v: number) => 2.38 * Math.pow(1 - v, 0.86) + 0.1 * Math.sin(v * Math.PI) + 0.05;
/** Where each piece is, in the space of the boat. */
export const partAt: Record<PartId, [number, number, number]> = {
  bow: [0, 0.66, 2.02],
  stern: [0.5, 0.42, -2.1],
  port: [0.84, 0.46, 0.25],
  starboard: [-0.84, 0.46, 0.25],
  mast: [0, 4.5, mastZ],
  boom: [0, boomY, mastZ - 1.45],
  sail: [0, 2.7, mastZ - 1.0],
  sheet: [0, 0.86, mastZ - 1.72],
  rudder: [0, 0.68, -1.5],
  board: [0, -0.72, 0.12],
};
const hull = once(() => {
  const cut = (a: number, b: number) => (t: number, s: number): [number, number] => {
    const k = a + (b - a) * s;
    return [beam(t) * Math.pow(Math.sin((k * Math.PI) / 2), 0.66), keel(t) + (edge(t) - keel(t)) * Math.pow(k, 1.5)];
  };
  const rail = (() => {
    const p: T.Vector3[] = [];
    for (let i = 0; i <= 22; i++) p.push(new T.Vector3(-beam(i / 22), edge(i / 22), run(i / 22) + (i === 22 ? 0.1 : 0)));
    for (let i = 21; i >= 0; i--) p.push(new T.Vector3(beam(i / 22), edge(i / 22), run(i / 22)));
    return new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'catmullrom', 0.2), 100, 0.036, 8);
  })();
  const k = new Kit();
  // Floor, side benches, the thwart, the fore deck and the stern board
  for (let i = 0; i < 8; i++) {
    const t = 0.02 + i * 0.082;
    k.box(Math.max(0.2, beam(t + 0.04) * 1.5), 0.04, 0.33, 0, 0.0, run(t) + 0.17, i % 2 ? '#d9b27c' : '#cfa56c', 'planks');
  }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.box(0.26, 0.05, 0.37, s * (beam(0.1 + i * 0.09) - 0.19), 0.34, run(0.05 + i * 0.09) + 0.18, i % 2 ? '#b8834a' : '#ad7740', 'planks');
  k.box(1.5, 0.05, 0.24, 0, 0.34, 0.3, '#a9743f', 'planks');
  for (let i = 0; i < 7; i++) {
    const t = 0.64 + i * 0.05;
    k.box(Math.max(0.08, beam(t + 0.05) * 1.9), 0.04, 0.215, 0, edge(t) - 0.03, run(t) + 0.1, i % 2 ? '#d9b27c' : '#cfa56c', 'planks');
  }
  k.box(1.42, 0.66, 0.06, 0, -0.2, -2.08, '#fbf7ec', 'planks', true);
  // Case of the centreboard, and the block where the sheet turns
  k.box(0.1, 0.36, 0.66, 0, 0.02, 0.12, '#a9743f', 'planks');
  k.cyl(0.05, 0.05, 0.12, 0, 0.04, -0.98, '#2b313a', 'metal', 12);
  for (const s of [-1, 1]) k.cyl(0.022, 0.022, 0.07, s * 0.55, edge(0.1), run(0.1), '#dfe6ea', 'metal', 8);
  return {
    low: skin(cut(0, 0.62), 22, 7, false, run, 0.1),
    band: skin(cut(0.62, 0.74), 22, 3, false, run, 0.1),
    high: skin(cut(0.74, 1), 22, 4, false, run, 0.1),
    // The lining ends under the fore deck, where the hull gets too narrow for it.
    inner: skin((t, s) => [beam(t * 0.68) * (0.73 + s * 0.24), edge(t * 0.68) * s], 18, 3, true, (t) => run(t * 0.68), 0),
    rail,
    wood: k.build(),
    blade: (() => {
      const s = new T.Shape();
      s.moveTo(0.02, 0.5);
      s.lineTo(-0.2, 0.5);
      s.quadraticCurveTo(-0.34, -0.3, -0.3, -0.72);
      s.quadraticCurveTo(-0.16, -0.84, -0.02, -0.7);
      s.closePath();
      return new T.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }).translate(0, 0, -0.018).rotateY(-Math.PI / 2);
    })(),
  };
});
const clothMap = (a: string, b: string, n: string) => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 1024;
  const x = c.getContext('2d')!;
  x.fillStyle = a;
  x.fillRect(0, 0, 512, 1024);
  x.fillStyle = b;
  // A wave along the foot and a band near the top
  x.beginPath();
  x.moveTo(0, 1024);
  x.lineTo(0, 850);
  x.bezierCurveTo(150, 760, 300, 930, 512, 800);
  x.lineTo(512, 1024);
  x.fill();
  x.fillRect(0, 150, 512, 70);
  // Seams of the panels
  x.strokeStyle = '#0000001c';
  x.lineWidth = 3;
  for (let i = 1; i < 9; i++) {
    x.beginPath();
    x.moveTo(0, i * 112);
    x.lineTo(512, i * 112 + 34);
    x.stroke();
  }
  x.fillStyle = b;
  x.font = '700 190px Fredoka, Nunito, sans-serif';
  x.textAlign = 'center';
  x.fillText(n, 236, 640);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const nu = 11,
  nv = 13;
const sailShape = () => {
  const g = new T.PlaneGeometry(1, 1, nu, nv),
    uv = g.getAttribute('uv') as T.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  return g;
};
/** Bends the cloth: full and round when it pulls, in waves when it flaps. */
function bend(g: T.BufferGeometry, side: number, full: number, flap: number, t: number) {
  const p = g.getAttribute('position') as T.BufferAttribute;
  for (let j = 0; j <= nv; j++) {
    const v = 1 - j / nv,
      w = chord(v);
    for (let i = 0; i <= nu; i++) {
      const u = 1 - i / nu,
        belly = Math.sin(Math.PI * Math.pow(u, 0.72)) * 0.17 * w * full * (0.45 + Math.sin(Math.PI * Math.min(1, v + 0.12)) * 0.75),
        // The top of the sail opens a little more than the foot.
        twist = u * v * v * 0.42 * full,
        wave = flap * Math.sin(u * 8.5 - t * 17 + v * 2.6) * 0.17 * u * (0.35 + v * 0.8);
      p.setXYZ(j * (nu + 1) + i, side * (belly + twist) + wave, boomY + 0.08 + v * (sailTop - boomY - 0.1), -u * w);
    }
  }
  p.needsUpdate = true;
  g.computeVertexNormals();
}
const A = new T.Vector3(),
  B = new T.Vector3(),
  up = new T.Vector3(0, 1, 0);
/** A rope or a stick of one metre, laid between two points. */
function stretch(m: T.Object3D, a: readonly number[], b: readonly number[]) {
  A.set(a[0], a[1], a[2]);
  B.set(b[0], b[1], b[2]);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  B.sub(A);
  m.scale.set(1, B.length(), 1);
  m.quaternion.setFromUnitVectors(up, B.normalize());
}
export interface Shown {
  boat: Dinghy;
  wind: Wind;
  y: number;
  /** Somebody at the helm. */
  crew: boolean;
  cheer: boolean;
  /** On the water, it rocks. */
  wet: boolean;
  /** Board and rudder down. */
  down: boolean;
}
/** One dinghy with its sail, ropes, rudder, and its sailor sitting on the side of the wind. */
function DinghyBoat({ of, look, a, b, n }: { of: () => Shown | null; look: Look | AvatarCustomization | null; a: string; b: string; n: string }) {
  const c = hull(),
    root = useRef<T.Group>(null),
    yard = useRef<T.Group>(null),
    helm = useRef<T.Group>(null),
    board = useRef<T.Mesh>(null),
    rope = useRef<T.Mesh>(null),
    tail = useRef<T.Mesh>(null),
    stick = useRef<T.Mesh>(null),
    vane = useRef<T.Group>(null),
    who = useRef<T.Group>(null);
  const map = useMemo(() => clothMap(a, b, n), [a, b, n]),
    sail = useMemo(sailShape, []);
  const m = useMemo(
    () => ({
      low: new T.MeshPhysicalMaterial({ color: b, roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.2, side: T.DoubleSide }),
      white: new T.MeshPhysicalMaterial({ color: '#fbf7ec', roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.15, side: T.DoubleSide }),
      wood: new T.MeshPhysicalMaterial({ color: '#9a6236', roughness: 0.42, clearcoat: 0.5 }),
      pole: new T.MeshStandardMaterial({ color: '#dfe6ea', metalness: 0.75, roughness: 0.3 }),
      rope: new T.MeshStandardMaterial({ color: '#f2b21f', roughness: 0.85 }),
      red: new T.MeshStandardMaterial({ color: '#e8412f', roughness: 0.6, side: T.DoubleSide }),
      // Cloth lets some sun through.
      sail: new T.MeshStandardMaterial({ map, roughness: 0.82, side: T.DoubleSide, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.22 }),
    }),
    [map, b],
  );
  useEffect(() => () => (Object.values(m).forEach((x) => x.dispose()), map.dispose()), [m, map]);
  useEffect(() => () => sail.dispose(), [sail]);
  const s = useRef({ side: 1, full: 0 });
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      o = of(),
      r = root.current!,
      t = clock.elapsedTime;
    r.visible = !!o;
    if (!o) return;
    const q = o.boat,
      e = s.current,
      k = clamp(q.v / 7, 0, 1);
    r.position.set(q.x, o.y + (o.wet ? Math.sin(t * 1.3 + q.yaw) * 0.06 + Math.sin(t * 4.7) * 0.03 * k : 0), q.z);
    r.rotation.set(o.wet ? -k * 0.05 + Math.sin(t * 1.1) * 0.025 : 0, q.yaw, q.heel + (o.wet ? Math.sin(t * 0.9 + 1) * 0.028 : 0), 'YXZ');
    e.full = damp(e.full, q.flap > 0.5 ? 0.12 : 0.35 + 0.65 * q.trim, 5, dt);
    yard.current!.rotation.y = -q.boom + (q.flap > 0.3 ? Math.sin(t * 6) * 0.05 * q.flap : 0);
    if (Math.hypot(camera.current.x - q.x, camera.current.z - q.z) < 160) bend(sail, q.side, e.full, q.flap, t + q.x);
    const tilt = q.rudder * -0.62;
    helm.current!.rotation.y = tilt;
    board.current!.position.y = o.down ? -0.5 : 0.12;
    vane.current!.rotation.y = o.wind.from - q.yaw + Math.sin(t * 5) * 0.06;
    // The sheet goes from the boom to its block, and from there to the hand.
    const mid = mastZ - Math.cos(q.boom) * 1.72,
      end = [Math.sin(q.boom) * 1.72, boomY - 0.05, mid] as const,
      block = [0, 0.18, -0.98] as const;
    stretch(rope.current!, block, end);
    e.side = damp(e.side, q.side, 4.2, dt);
    const on = o.crew;
    who.current!.visible = on;
    const tip = [Math.sin(tilt) * 1.02, 0.66, -2.0 + Math.cos(tilt) * 1.02] as const,
      x = -e.side * 0.6,
      aft = [x * 0.62, 0.86, -1.02] as const,
      fore = [x * 0.5, 0.84, -0.34 + q.sheet * 0.16] as const;
    stick.current!.visible = tail.current!.visible = on;
    if (!on) return;
    stretch(stick.current!, tip, aft);
    stretch(tail.current!, block, fore);
    // Facing across the boat, towards the sail, and a little forwards.
    const face = e.side * 1.12,
      w = who.current!;
    w.position.set(x, 0.04 + (1 - Math.abs(e.side)) * 0.05, -0.62);
    w.rotation.set(0, face, 0);
    w.rotation.x = -Math.min(0.3, Math.abs(q.heel) * 0.7);
    const hand = (p: readonly [number, number, number]) => {
      const [dx, dy, dz] = [p[0] - x, p[1] - 0.04, p[2] + 0.62],
        cs = Math.cos(face),
        sn = Math.sin(face);
      return inBody([dx * cs - dz * sn, dy, dx * sn + dz * cs], [0, 0, 0], 0.84);
    };
    const back = hand(aft),
      front = hand(fore);
    animate(rig, { speed: 0, grounded: true, vy: 0, turn: 0, land: 0, push: 0, act: o.cheer ? 'cheer' : 'none', sit: 0.47, lookY: clamp(-face * 0.8 + q.rudder * 0.5, -1, 1), lookX: -0.06, vx: Math.sin(o.wind.from) * -4, vz: Math.cos(o.wind.from) * -4, yaw: q.yaw + face, hands: e.side > 0 ? { R: back, L: front } : { L: back, R: front }, across: 0.5, seed: n.length }, dt, t);
  });
  const camera = useRef(new T.Vector3()),
    cam = useThree((x) => x.camera);
  useFrame(() => void camera.current.copy(cam.position), -1);
  const avatar = (look ?? looks.maren) as Look,
    mats = useHeroMats(avatar),
    rig = useHeroRig();
  return (
    <group ref={root} visible={false}>
      <mesh geometry={c.low} material={m.low} castShadow />
      <mesh geometry={c.band} material={m.white} />
      <mesh geometry={c.high} material={m.low} castShadow receiveShadow />
      <mesh geometry={c.inner} material={m.white} receiveShadow />
      <mesh geometry={c.rail} material={m.wood} castShadow />
      <mesh geometry={c.wood} material={stuffMaterial()} receiveShadow />
      <mesh material={m.pole} position={[0, (sailTop + 0.1) / 2, mastZ]} castShadow>
        <cylinderGeometry args={[0.032, 0.046, sailTop, 12]} />
      </mesh>
      <group ref={yard} position={[0, 0, mastZ]}>
        <mesh material={m.pole} position={[0, boomY, -boomLong / 2]} rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.032, 0.032, boomLong, 10]} />
        </mesh>
        <mesh geometry={sail} material={m.sail} castShadow frustumCulled={false} />
      </group>
      {/* Wind vane at the top of the mast: it points to where the wind comes from */}
      <group ref={vane} position={[0, sailTop + 0.28, mastZ]}>
        <mesh material={m.red} position={[0, 0, 0.16]} rotation-x={Math.PI / 2}>
          <coneGeometry args={[0.06, 0.2, 8]} />
        </mesh>
        <mesh material={m.red} position={[0, 0, -0.14]}>
          <boxGeometry args={[0.02, 0.15, 0.24]} />
        </mesh>
      </group>
      <mesh ref={board} material={m.wood} position={[0, -0.5, 0.12]} castShadow>
        <boxGeometry args={[0.045, 1.0, 0.5]} />
      </mesh>
      <group ref={helm} position={[0, 0, -2.14]}>
        <mesh geometry={c.blade} material={m.wood} castShadow />
        <mesh material={m.wood} position={[0, 0.64, 0.56]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.022, 0.03, 1.16, 8]} />
        </mesh>
      </group>
      <mesh ref={rope} material={m.rope}>
        <cylinderGeometry args={[0.016, 0.016, 1, 6]} />
      </mesh>
      <mesh ref={tail} material={m.rope}>
        <cylinderGeometry args={[0.016, 0.016, 1, 6]} />
      </mesh>
      <mesh ref={stick} material={m.pole}>
        <cylinderGeometry args={[0.016, 0.016, 1, 6]} />
      </mesh>
      <group ref={who} scale={0.84} visible={false}>
        {look && <HeroBody avatar={avatar} mats={mats} rig={rig} gear={false} />}
      </group>
    </group>
  );
}
const calm: Wind = { from: club.yaw + 2.2, knots: 6 };
const idle = (x: number, z: number, yaw: number): Dinghy => ({ x, z, yaw, v: 0, rudder: 0, sheet: 0.5, boom: 0.1, side: 1, heel: 0, flap: 0.35, trim: 0.5, bump: 0 });
/** The pupil's dinghy, sailing or tied to the pier. */
export function MyDinghy({ g, avatar, cloth }: { g: G; avatar: AvatarCustomization; cloth: number }) {
  const still = useMemo(() => ({ boat: idle(berth.x, berth.z, berth.yaw), wind: calm, y: 0.12, crew: false, cheer: false, wet: true, down: true }), []),
    live = useRef<Shown>({ ...still, crew: true });
  const of = () => {
    const p = g.current;
    if (p.mode !== 'vela' || !p.vela) return still;
    Object.assign(live.current, { boat: p.vela.boat, wind: p.vela.wind, cheer: p.cheer > 0 });
    return live.current;
  };
  return (
    <>
      <Wake of={() => (g.current.mode === 'vela' && g.current.vela ? g.current.vela.boat : null)} size={0.62} />
      <DinghyBoat of={of} look={avatar} a={cloths[cloth].a} b={cloths[cloth].b} n="1" />
    </>
  );
}
function RivalBoat({ g, i, r }: { g: G; i: number; r: Rival }) {
  const live = useRef<Shown>({ boat: r.boat, wind: calm, y: 0.12, crew: true, cheer: false, wet: true, down: true });
  const mine = () => g.current.vela?.rivals[i] ?? null;
  return (
    <>
      <Wake of={() => mine()?.boat ?? null} size={0.62} />
      <DinghyBoat
        of={() => {
          const q = mine();
          const s = g.current.vela;
          return q && s ? Object.assign(live.current, { boat: q.boat, wind: s.wind, cheer: q.done !== null && s.t - q.done < 4 }) : null;
        }}
        look={looks[r.name.toLowerCase() as 'maren']}
        a="#fbf7ec"
        b={r.color}
        n={String(i + 2)}
      />
    </>
  );
}

// ---- Marks ----
const label = (s: string, color: string) => {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 150;
  const x = c.getContext('2d')!;
  x.fillStyle = '#10283dee';
  x.beginPath();
  x.roundRect(4, 4, 632, 142, 60);
  x.fill();
  x.strokeStyle = color;
  x.lineWidth = 10;
  x.stroke();
  x.fillStyle = '#fffaf0';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '700 80px Fredoka, Nunito, sans-serif';
  x.fillText(s, 320, 80, 570);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
};
function Tag({ text, color, y }: { text: string; color: string; y: number }) {
  const map = useMemo(() => label(text, color), [text, color]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <sprite position={[0, y, 0]} scale={[9.6, 2.25, 1]} renderOrder={8}>
      <spriteMaterial map={map} depthWrite={false} sizeAttenuation />
    </sprite>
  );
}
/** An inflatable buoy that rocks with the waves. */
function Buoy({ x, z, color, band = '#fbf7ec', big = false, flag }: { x: number; z: number; color: string; band?: string; big?: boolean; flag?: string }) {
  const ref = useRef<T.Group>(null),
    k = big ? 1.5 : 1;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + x;
    ref.current!.position.y = 0.1 + Math.sin(t * 1.2) * 0.09;
    ref.current!.rotation.set(Math.sin(t * 0.9) * 0.07, 0, Math.cos(t * 1.1) * 0.07);
  });
  return (
    <group position={[x, 0, z]}>
      <group ref={ref} scale={k}>
        <mesh position={[0, 0.95, 0]} castShadow>
          <cylinderGeometry args={[0.62, 0.86, 2.1, 26]} />
          <meshPhysicalMaterial color={color} roughness={0.38} clearcoat={0.6} />
        </mesh>
        <mesh position={[0, 2.02, 0]} castShadow>
          <sphereGeometry args={[0.62, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial color={color} roughness={0.38} clearcoat={0.6} />
        </mesh>
        <mesh position={[0, 1.25, 0]}>
          <cylinderGeometry args={[0.72, 0.765, 0.42, 26, 1, true]} />
          <meshPhysicalMaterial color={band} roughness={0.38} clearcoat={0.6} />
        </mesh>
        {flag && (
          <>
            <mesh position={[0, 3.2, 0]}>
              <cylinderGeometry args={[0.035, 0.035, 2, 8]} />
              <meshStandardMaterial color="#dfe6ea" metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[0.45, 3.85, 0]}>
              <planeGeometry args={[0.9, 0.6]} />
              <meshStandardMaterial color={flag} side={T.DoubleSide} roughness={0.8} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}
/** The boat of the judges, at the right end of the line. */
const judge = once(() => {
  const k = new Kit();
  k.add(new T.SphereGeometry(1, 26, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0, 0.85, 0, '#1f4f86', 'plain', [1.45, 1.1, 3.6]);
  k.add(new T.CylinderGeometry(1, 1, 0.12, 26), 0, 0.86, 0, '#fbf7ec', 'planks', [1.47, 1, 3.64]);
  k.box(1.7, 1.5, 1.9, 0, 0.9, 0.1, '#fbf7ec', 'planks');
  for (const s of [-1, 1]) k.quad(...((s > 0 ? [[0.87, 1.5, 0.9], [0.87, 1.5, -0.7], [0.87, 2.15, -0.7], [0.87, 2.15, 0.9]] : [[-0.87, 1.5, -0.7], [-0.87, 1.5, 0.9], [-0.87, 2.15, 0.9], [-0.87, 2.15, -0.7]]) as [number[], number[], number[], number[]]), '#ffffff', 'glass');
  k.quad([-0.7, 1.5, 1.07], [0.7, 1.5, 1.07], [0.7, 2.15, 1.07], [-0.7, 2.15, 1.07], '#ffffff', 'glass');
  k.box(2.0, 0.1, 2.3, 0, 2.4, 0.1, '#e4572e');
  k.cyl(0.05, 0.04, 3.4, 0, 2.4, -0.4, '#dfe6ea', 'metal', 8);
  k.add(new T.PlaneGeometry(1.5, 1), 0.8, 5.1, -0.4, '#ff7a1f').add(new T.PlaneGeometry(1.5, 1).rotateY(Math.PI), 0.8, 5.1, -0.4, '#ff7a1f');
  return k.build();
});
function Judges({ x, z, yaw }: { x: number; z: number; yaw: number }) {
  const ref = useRef<T.Mesh>(null);
  useFrame(({ clock }) => {
    ref.current!.position.y = -0.25 + Math.sin(clock.elapsedTime) * 0.08;
    ref.current!.rotation.z = Math.sin(clock.elapsedTime * 0.8) * 0.03;
  });
  return <mesh ref={ref} geometry={judge()} material={stuffMaterial()} position={[x, 0, z]} rotation-y={yaw} castShadow />;
}
const o = new T.Object3D();
/** Floats along a line, from buoy to buoy. */
function Floats({ a, b, color }: { a: { x: number; z: number }; b: { x: number; z: number }; color: string }) {
  const n = Math.max(2, Math.round(Math.hypot(a.x - b.x, a.z - b.z) / 2.6)),
    ref = useRef<T.InstancedMesh>(null);
  useFrame(({ clock }) => {
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n;
      o.position.set(lerp(a.x, b.x, k), 0.16 + Math.sin(clock.elapsedTime * 1.4 + i * 0.7) * 0.07, lerp(a.z, b.z, k));
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(1);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]} frustumCulled={false}>
      <sphereGeometry args={[0.24, 12, 8]} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </instancedMesh>
  );
}
/** Arrows on the water that go round a mark and leave it on the left hand. */
function Round({ l }: { l: Line }) {
  const geo = useMemo(() => {
    const s = new T.Shape();
    s.moveTo(0, 1.1);
    s.lineTo(1.05, -0.1);
    s.lineTo(1.05, -0.75);
    s.lineTo(0, 0.4);
    s.lineTo(-1.05, -0.75);
    s.lineTo(-1.05, -0.1);
    s.closePath();
    return new T.ShapeGeometry(s).rotateX(Math.PI / 2).scale(1.2, 1, 1.5);
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  const ref = useRef<T.InstancedMesh>(null);
  useFrame(({ clock }) => {
    for (let i = 0; i < 6; i++) {
      // From the right hand of who arrives, turning to the left round the mark.
      const k = (i + ((clock.elapsedTime * 0.8) % 1)) / 6,
        a = Math.atan2(l.dx, l.dz) - Math.PI / 2 - 0.9 + k * 3.1,
        r = 10;
      o.position.set(l.x + Math.sin(a) * r, 0.24, l.z + Math.cos(a) * r);
      o.rotation.set(0, a + Math.PI / 2, 0);
      o.scale.setScalar(Math.max(0.01, Math.sin(k * Math.PI) * 1.1));
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[geo, undefined, 6]} frustumCulled={false} renderOrder={3}>
      <meshBasicMaterial color="#ffc21f" transparent opacity={0.9} side={T.DoubleSide} depthWrite={false} />
    </instancedMesh>
  );
}
export function CourseMarks({ s, at, lang }: { s: Sailing; at: number; lang: 'es' | 'eu' | 'en' }) {
  const now = at < 0 ? s.start : s.lines[at],
    line = s.start;
  const marks = s.lines.filter((l, i) => l.kind === 'mark' && s.lines.findIndex((q) => Math.hypot(q.x - l.x, q.z - l.z) < 1) === i);
  return (
    <>
      {s.lines.map((l, i) => {
        if (l.kind !== 'gate') return null;
        const L = pointOn(l, l.from),
          R = pointOn(l, l.to),
          past = i < at;
        return (
          <group key={i}>
            {/* As in any harbour: red on the left hand, green on the right */}
            <Buoy {...L} color={past ? '#b9c3ca' : '#e0352a'} />
            <Buoy {...R} color={past ? '#b9c3ca' : '#1f9d57'} />
            {l.name && !past && (
              <group position={[l.x, 0, l.z]}>
                <Tag text={l.name[lang]} color="#ffc21f" y={9.4} />
              </group>
            )}
          </group>
        );
      })}
      {marks.map((l, i) => (
        <group key={'m' + i}>
          <Buoy x={l.x} z={l.z} color="#ff6a1f" big />
          {l.name && now && Math.hypot(now.x - l.x, now.z - l.z) < 1 && (
            <group position={[l.x, 0, l.z]}>
              <Tag text={l.name[lang]} color="#ff6a1f" y={9.8} />
            </group>
          )}
        </group>
      ))}
      {now?.kind === 'mark' && <Round l={now} />}
      {line && (
        <>
          <Buoy {...pointOn(line, line.from)} color="#ffc21f" flag="#ff7a1f" />
          <Judges {...pointOn(line, line.to + 2)} yaw={Math.atan2(line.dx, line.dz) + 0.3} />
          <Floats a={pointOn(line, line.from)} b={pointOn(line, line.to)} color={at < 0 || now?.kind === 'finish' ? '#ffc21f' : '#fbf7ec'} />
        </>
      )}
    </>
  );
}
export function Fleet({ g, s, lang, at }: { g: G; s: Sailing; lang: 'es' | 'eu' | 'en'; at: number }) {
  return (
    <>
      <CourseMarks s={s} at={at} lang={lang} />
      <Breeze g={g} />
      {s.rivals.map((r, i) => (
        <RivalBoat key={i} g={g} i={i} r={r} />
      ))}
    </>
  );
}
/** The wind can be seen: white threads that run low over the water. */
function Breeze({ g }: { g: G }) {
  const [geo, mat] = useMemo(() => {
    const q = new T.InstancedBufferGeometry(),
      p = new T.PlaneGeometry(1, 1, 8, 1).rotateX(-Math.PI / 2),
      n = 46;
    q.index = p.index;
    q.setAttribute('position', p.getAttribute('position'));
    const seed = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) seed[i] = Math.abs(Math.sin(i * 127.1 + 3.3) * 43758.5) % 1;
    q.setAttribute('aSeed', new T.InstancedBufferAttribute(seed, 3));
    q.instanceCount = n;
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { uTime: surfaceTime, uAt: { value: new T.Vector2() }, uDir: { value: new T.Vector2(0, 1) }, uV: { value: 9 } },
      vertexShader: `attribute vec3 aSeed; uniform float uTime, uV; uniform vec2 uAt, uDir; varying vec2 vU; varying float vA;
        void main(){ vec2 side = vec2(-uDir.y, uDir.x), box = vec2(130.0); float life = fract(uTime * 0.16 + aSeed.z);
          vec2 c = aSeed.xy * box + uDir * uV * uTime * (0.9 + aSeed.z * 0.3); c = mod(c - uAt + box * 0.5, box) - box * 0.5 + uAt;
          float l = 5.0 + aSeed.x * 5.0, u = position.x; vec2 p = c + uDir * u * l + side * sin(u * 5.0 + uTime * 2.0 + aSeed.y * 9.0) * 0.35;
          vU = vec2(u + 0.5, position.z + 0.5); vA = sin(life * 3.1416) * (1.0 - smoothstep(38.0, 62.0, length(c - uAt)));
          gl_Position = projectionMatrix * viewMatrix * vec4(p.x, 0.9 + aSeed.y * 3.4 + position.z * 0.1 + sin(u * 4.0 + uTime * 1.6 + aSeed.z * 9.0) * 0.16, p.y, 1.0); }`,
      fragmentShader: 'varying vec2 vU; varying float vA; void main(){ float a = smoothstep(0.0, 0.55, vU.x) * (1.0 - smoothstep(0.86, 1.0, vU.x)) * vA * 0.8; if (a < 0.01) discard; gl_FragColor = vec4(vec3(1.0), a); }',
    });
    return [q, m] as const;
  }, []);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  useFrame(() => {
    const s = g.current.vela;
    if (!s) return;
    mat.uniforms.uAt.value.set(s.boat.x, s.boat.z);
    // It is drawn from where it comes to where it goes.
    mat.uniforms.uDir.value.set(-Math.sin(s.base.from), -Math.cos(s.base.from));
    mat.uniforms.uV.value = s.base.knots;
  });
  return <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={6} />;
}

// ---- The school on the beach ----
const school = once(() => {
  const k = new Kit(),
    y = club.y;
  k.at(clubHut.x, y, clubHut.z, club.yaw);
  // Hut on short posts, with a terrace that looks at the sea
  for (const x of [-4, 0, 4]) for (const z of [-2.4, 2.4, 5]) k.cyl(0.16, 0.16, 1.2, x, -0.9, z, '#6d4a32', 'planks', 8);
  k.box(9, 0.16, 8.4, 0, 0.12, 1.4, '#c39a63', 'planks');
  k.box(8.2, 3, 5.2, 0, 0.28, 0, '#fbf7ec', 'planks');
  k.box(8.26, 0.62, 5.26, 0, 0.28, 0, '#1f6fa8', 'planks');
  k.gable(8.2, 5.2, 1.7, 0, 3.28, 0, '#e4572e', 'tiles', '#fbf7ec', 'planks', 0.6);
  k.at(0, 0.28, 2.58);
  door(k, 0, 0, 1.25, 2.15, '#1f6fa8');
  for (const s of [-1, 1]) pane(k, s * 2.55, 1.05, 0, 1.5, 1.1, '#1f6fa8', undefined, s > 0 ? '#ffb21a' : '#e0457a');
  k.end();
  for (const s of [-1, 1]) {
    k.at(s * 4.14, 0.28, 0, (s * Math.PI) / 2);
    pane(k, 0, 1.05, 0, 1.6, 1.1, '#1f6fa8');
    k.end();
    k.cyl(0.07, 0.07, 1, s * 4.3, 0.28, 5.4, '#fbf7ec', 'plain', 8);
    for (let i = 0; i < 4; i++) k.cyl(0.05, 0.05, 0.95, s * 4.3, 0.28, 3 + i * 0.8, '#fbf7ec', 'plain', 8);
    k.box(0.1, 0.09, 2.8, s * 4.3, 1.2, 4.15, '#1f6fa8');
    k.box(3.1, 0.09, 0.1, s * 2.75, 1.2, 5.45, '#1f6fa8');
    for (let i = 0; i < 4; i++) k.cyl(0.05, 0.05, 0.95, s * (1.3 + i * 0.95), 0.28, 5.45, '#fbf7ec', 'plain', 8);
  }
  k.box(2.1, 0.12, 0.9, 0, 0.0, 6.0, '#b07f4b', 'planks', true);
  // Life jackets drying on the rail, paddles and ropes
  for (let i = 0; i < 4; i++) {
    const x = -3.9 + i * 0.66,
      c = ['#ff6a2a', '#f2c21f', '#ff6a2a', '#2fa39a'][i];
    k.ball(0.25, x, 0.98, 5.55, c, 'plain', [0.8, 1.15, 0.42], 12);
    k.box(0.38, 0.06, 0.24, x, 0.92, 5.56, '#22303c');
  }
  for (let i = 0; i < 3; i++) k.add(new T.TorusGeometry(0.27 - i * 0.03, 0.045, 8, 22).rotateX(Math.PI / 2), 2.6, 0.34 + i * 0.07, 4.3, '#f2b21f', 'straw');
  // Lifebuoy by the door
  for (let i = 0; i < 8; i++) k.add(new T.TorusGeometry(0.36, 0.09, 9, 8, Math.PI / 4).rotateZ((i * Math.PI) / 4), 1.25, 1.72, 2.72, i % 2 ? '#fbf7ec' : '#e8412f');
  k.end();
  // Rack with two hulls turned over
  const rack = atClub(-3, -10.5);
  k.at(rack.x, groundAt(rack.x, rack.z), rack.z, club.yaw + Math.PI / 2);
  for (const z of [-1.3, 1.3]) {
    for (const x of [-1, 1]) k.cyl(0.07, 0.07, 2, x, -0.1, z, '#9c7148', 'planks', 8);
    for (const h of [0.6, 1.55]) k.box(2.3, 0.1, 0.12, 0, h, z, '#9c7148', 'planks');
  }
  for (const [h, c] of [[0.72, '#2fa39a'], [1.67, '#ffd23e']] as const) {
    k.add(new T.SphereGeometry(1, 22, 9, 0, Math.PI * 2, 0, Math.PI / 2), 0, h, 0, c, 'plain', [0.72, 0.42, 1.95]);
    k.box(0.06, 0.1, 2.4, 0, h + 0.36, -0.1, '#fbf7ec');
  }
  k.end();
  // Spare buoys and a crate
  const heap = atClub(1, 11.5);
  [[0, 0, '#ff6a1f'], [1.25, 0.3, '#e0352a'], [0.5, 1.15, '#1f9d57']].forEach(([a, b, c]) => {
    const x = heap.x + (a as number),
      z = heap.z + (b as number),
      h = groundAt(x, z);
    k.cyl(0.52, 0.42, 1, x, h, z, c as string, 'plain', 20);
    k.ball(0.42, x, h + 1, z, c as string, 'plain', [1, 0.8, 1], 18);
  });
  const box = atClub(3.5, 11.2);
  crate(k, box.x, groundAt(box.x, box.z), box.z, 0.4, 0.9);
  // Trolley under the dinghy
  const ty = groundAt(rigged.x, rigged.z);
  k.at(rigged.x, ty, rigged.z, showYaw);
  for (const z of [-1, 0.9]) {
    k.box(1.3, 0.1, 0.14, 0, 1.02, z, '#4a5363', 'metal');
    for (const s of [-1, 1]) {
      k.cyl(0.05, 0.05, 1.05, s * 0.6, 0, z, '#4a5363', 'metal', 8);
      k.box(0.2, 0.28, 0.2, s * 0.56, 1.0, z, '#22303c');
    }
  }
  for (const s of [-1, 1]) {
    k.box(0.08, 0.08, 3.4, s * 0.6, 0.42, 0.3, '#4a5363', 'metal');
    k.add(new T.TorusGeometry(0.26, 0.1, 10, 22).rotateY(Math.PI / 2), s * 0.78, 0.33, -1, '#22303c');
  }
  k.end();
  // Bunting between two poles on the sand
  const P = [atClub(12, -11), atClub(12, 12)];
  for (const p of P) k.cyl(0.08, 0.06, 5.4, p.x, groundAt(p.x, p.z), p.z, '#fbf7ec', 'plain', 9);
  const cord = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return new T.Vector3(lerp(P[0].x, P[1].x, t), lerp(groundAt(P[0].x, P[0].z), groundAt(P[1].x, P[1].z), t) + 5.2 - Math.sin(t * Math.PI) * 1.1, lerp(P[0].z, P[1].z, t));
  });
  k.add(new T.TubeGeometry(new T.CatmullRomCurve3(cord), 40, 0.022, 5), 0, 0, 0, '#fbf7ec');
  for (let i = 0; i < 17; i++) {
    const t = (i + 0.5) / 17,
      x = lerp(P[0].x, P[1].x, t),
      z = lerp(P[0].z, P[1].z, t),
      h = lerp(groundAt(P[0].x, P[0].z), groundAt(P[1].x, P[1].z), t) + 5.2 - Math.sin(t * Math.PI) * 1.1,
      c = ['#e8412f', '#ffd23e', '#1f6fa8', '#2fa39a'][i % 4];
    k.at(x, h, z, club.yaw);
    k.tri([-0.32, 0, 0], [0, -0.66, 0], [0.32, 0, 0], c).tri([0.32, 0, 0], [0, -0.66, 0], [-0.32, 0, 0], c);
    k.end();
  }
  return k.build();
});
const showYaw = club.yaw - 1.15,
  showUp = 1.22;
const nameplate = once(() => {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 176;
  const x = c.getContext('2d')!;
  x.fillStyle = '#1f6fa8';
  x.fillRect(0, 0, 1024, 176);
  x.strokeStyle = '#fbf7ec';
  x.lineWidth = 9;
  x.strokeRect(14, 14, 996, 148);
  x.fillStyle = '#fbf7ec';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '700 104px Fredoka, Nunito, sans-serif';
  x.fillText('BELA ESKOLA', 512, 94);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
});
export function School({ g }: { g: G }) {
  const root = useRef<T.Group>(null),
    still = useMemo<Shown>(() => ({ boat: { ...idle(rigged.x, rigged.z, showYaw), boom: 0.34, flap: 0.12, trim: 0.75 }, wind: { from: showYaw + 1.2, knots: 5 }, y: groundAt(rigged.x, rigged.z) + showUp, crew: false, cheer: false, wet: false, down: true }), []),
    sign = atClub(-8 + 2.62, 0);
  const near = useRef(false);
  useFrame(() => {
    const p = g.current,
      e = p.mode === 'fly' && p.plane ? p.plane : p.mode === 'heli' ? p.heli : p.mode === 'drive' ? p.car : p.mode === 'sail' ? p.boat : p.feet;
    near.current = Math.hypot(e.x - club.x, e.z - club.z) < 620;
    root.current!.visible = near.current;
  });
  return (
    <group ref={root}>
      <mesh geometry={useMemo(school, [])} material={stuffMaterial()} castShadow receiveShadow />
      <mesh position={[sign.x + Math.sin(club.yaw) * 0.08, club.y + 3.62, sign.z + Math.cos(club.yaw) * 0.08]} rotation-y={club.yaw}>
        <planeGeometry args={[4.3, 0.74]} />
        <meshStandardMaterial map={nameplate()} roughness={0.6} />
      </mesh>
      <DinghyBoat of={() => (near.current ? still : null)} look={null} a="#fbf7ec" b="#1f6fa8" n="0" />
    </group>
  );
}

// ---- Looking at the parts of the boat ----
const pos = new T.Vector3();
/** From where the camera sees the whole dinghy on its trolley. */
export function partsView(aspect: number) {
  const y = groundAt(rigged.x, rigged.z) + showUp,
    a = showYaw + 2.2,
    far = aspect < 0.8 ? 13.2 : 10.4,
    // The sheet of paper with the words takes a side of the screen.
    aside = aspect < 0.8 ? 0 : 2.3;
  return {
    eye: [rigged.x + Math.sin(a) * far, y + 1.7, rigged.z + Math.cos(a) * far] as const,
    aim: [rigged.x + Math.cos(a) * aside, y + (aspect < 0.8 ? -0.3 : 1.9), rigged.z - Math.sin(a) * aside] as const,
  };
}
/** Carries the buttons of the page to where each piece is on the screen. */
export function PartDots({ dots }: { dots: RefObject<Partial<Record<PartId, HTMLElement | null>>> }) {
  const size = useThree((s) => s.size);
  useFrame(({ camera }) => {
    const y = groundAt(rigged.x, rigged.z) + showUp,
      c = Math.cos(showYaw),
      s = Math.sin(showYaw);
    for (const id of Object.keys(partAt) as PartId[]) {
      const el = dots.current[id];
      if (!el) continue;
      let [a, h, b] = partAt[id];
      // What hangs from the boom follows it.
      if (id === 'boom' || id === 'sail' || id === 'sheet') [a, b] = [Math.sin(0.34) * (mastZ - b) * (id === 'sheet' ? 0.5 : 1) + (id === 'sail' ? 0.2 : 0), mastZ - Math.cos(0.34) * (mastZ - b)];
      pos.set(rigged.x + a * c + b * s, y + h, rigged.z - a * s + b * c).project(camera);
      el.style.transform = `translate(${((pos.x + 1) / 2) * size.width}px, ${((1 - pos.y) / 2) * size.height}px) translate(-50%, -50%)`;
    }
  });
  return null;
}
/** Everything of the sailing course that is drawn in the world. */
export function VelaWorld({ g, avatar, cloth, lang }: { g: G; avatar: AvatarCustomization; cloth: number; lang: 'es' | 'eu' | 'en' }) {
  const [now, setNow] = useState<{ s: Sailing; at: number } | null>(null);
  useFrame(() => {
    const p = g.current,
      s = p.mode === 'vela' ? p.vela : null,
      at = s ? (s.started ? s.at : -1) : 0;
    if ((s ?? null) !== (now?.s ?? null) || (s && now!.at !== at)) setNow(s ? { s, at } : null);
  });
  return (
    <>
      <School g={g} />
      <MyDinghy g={g} avatar={avatar} cloth={cloth} />
      {now && <Fleet g={g} s={now.s} at={now.at} lang={lang} />}
    </>
  );
}

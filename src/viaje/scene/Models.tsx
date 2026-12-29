import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { animate } from '../../figure/rig';
import type { AvatarCustomization } from '../../types/world';
import { HeroBody, useHeroMats, useHeroRig } from '../../world/HeroBody';
import { groundAt, parked } from '../land';
import type { Play } from '../store';
import { crate, Kit, stuffMaterial } from './kit';

interface Ring {
  z: number;
  /** Half width, bottom and top. */
  w: number;
  y0: number;
  y1: number;
  /** 2 is an ellipse; more is squarer. */
  p?: number;
}
/** A smooth shell through several cross sections, closed at both ends. */
export function shell(rings: Ring[], sides = 28, soft = 4) {
  const R: Ring[] = [];
  const g = (i: number) => rings[Math.max(0, Math.min(rings.length - 1, i))],
    cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < rings.length - 1; i++)
    for (let k = 0; k < soft; k++) {
      const t = k / soft,
        [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)],
        f = (q: (r: Ring) => number) => cr(q(a), q(b), q(c), q(d), t);
      R.push({ z: f((r) => r.z), w: Math.max(0.005, f((r) => r.w)), y0: f((r) => r.y0), y1: f((r) => r.y1), p: f((r) => r.p ?? 2.6) });
    }
  R.push({ p: 2.6, ...rings[rings.length - 1] });
  const p: number[] = [],
    idx: number[] = [];
  R.forEach((r) => {
    for (let k = 0; k <= sides; k++) {
      const a = (k / sides) * Math.PI * 2,
        e = 2 / r.p!,
        s = Math.sin(a),
        c = Math.cos(a);
      p.push(r.w * Math.sign(s) * Math.abs(s) ** e, (r.y0 + r.y1) / 2 + ((r.y1 - r.y0) / 2) * Math.sign(c) * Math.abs(c) ** e, r.z);
    }
  });
  const n = sides + 1;
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < sides; k++) idx.push(i * n + k, (i + 1) * n + k, i * n + k + 1, i * n + k + 1, (i + 1) * n + k, (i + 1) * n + k + 1);
  for (const i of [0, R.length - 1]) {
    const c = p.length / 3,
      r = R[i];
    p.push(0, (r.y0 + r.y1) / 2, r.z);
    for (let k = 0; k < sides; k++) idx.push(...(i ? [c, i * n + k + 1, i * n + k] : [c, i * n + k, i * n + k + 1]));
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  // The seam along the top must not show.
  const nn = geo.getAttribute('normal');
  for (let i = 0; i < R.length; i++) {
    const a = i * n,
      b = a + sides,
      v = new T.Vector3(nn.getX(a) + nn.getX(b), nn.getY(a) + nn.getY(b), nn.getZ(a) + nn.getZ(b)).normalize();
    nn.setXYZ(a, v.x, v.y, v.z);
    nn.setXYZ(b, v.x, v.y, v.z);
  }
  if (nn.getY(Math.floor(R.length / 2) * n) < 0) {
    for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
    geo.setIndex(idx);
    geo.computeVertexNormals();
  }
  return geo;
}
const once = <V,>(f: () => V) => {
  let v: V | null = null;
  return () => (v ??= f());
};
const carParts = once(() => {
  const body = shell([
    { z: -1.86, w: 0.5, y0: 0.42, y1: 0.72, p: 3 },
    { z: -1.72, w: 0.74, y0: 0.32, y1: 0.86, p: 3.2 },
    { z: -1.2, w: 0.83, y0: 0.27, y1: 0.94, p: 3.4 },
    { z: -0.4, w: 0.85, y0: 0.26, y1: 0.88, p: 3.6 },
    { z: 0.45, w: 0.84, y0: 0.26, y1: 0.9, p: 3.4 },
    { z: 1.1, w: 0.76, y0: 0.27, y1: 0.86, p: 3 },
    { z: 1.62, w: 0.62, y0: 0.32, y1: 0.75, p: 2.8 },
    { z: 1.84, w: 0.4, y0: 0.42, y1: 0.62, p: 2.6 },
  ]);
  const fender = shell([
    { z: -0.62, w: 0.09, y0: 0.4, y1: 0.5, p: 2.2 },
    { z: -0.44, w: 0.16, y0: 0.42, y1: 0.72, p: 2.4 },
    { z: 0, w: 0.2, y0: 0.44, y1: 0.86, p: 2.4 },
    { z: 0.44, w: 0.16, y0: 0.42, y1: 0.7, p: 2.4 },
    { z: 0.62, w: 0.09, y0: 0.4, y1: 0.5, p: 2.2 },
  ], 18);
  const tub = shell([
    { z: -1.0, w: 0.5, y0: 0.7, y1: 0.925, p: 3 },
    { z: -0.8, w: 0.66, y0: 0.7, y1: 0.945, p: 4 },
    { z: 0.3, w: 0.66, y0: 0.7, y1: 0.925, p: 4 },
    { z: 0.5, w: 0.5, y0: 0.7, y1: 0.91, p: 3 },
  ], 24);
  const seat = shell([
    { z: -0.13, w: 0.24, y0: 0.02, y1: 0.56, p: 2.8 },
    { z: 0, w: 0.27, y0: 0, y1: 0.6, p: 3.2 },
    { z: 0.12, w: 0.24, y0: 0.02, y1: 0.55, p: 2.8 },
  ], 18);
  // Windscreen, bent round the driver.
  const glass = new T.CylinderGeometry(0.86, 0.98, 0.46, 24, 1, true, -0.78, 1.56);
  const edge = (() => {
    const p: T.Vector3[] = [];
    p.push(new T.Vector3(Math.sin(-0.78) * 0.98, -0.23, Math.cos(-0.78) * 0.98));
    for (let i = 0; i <= 14; i++) p.push(new T.Vector3(Math.sin(-0.78 + (i / 14) * 1.56) * 0.86, 0.23, Math.cos(-0.78 + (i / 14) * 1.56) * 0.86));
    p.push(new T.Vector3(Math.sin(0.78) * 0.98, -0.23, Math.cos(0.78) * 0.98));
    return new T.TubeGeometry(new T.CatmullRomCurve3(p, false, 'catmullrom', 0.1), 60, 0.02, 8);
  })();
  const rim = new T.TorusGeometry(1, 0.026, 8, 40, Math.PI * 2);
  const wheel = new T.LatheGeometry([[0.2, -0.1], [0.3, -0.12], [0.35, -0.08], [0.365, 0], [0.35, 0.08], [0.3, 0.12], [0.2, 0.1]].map(([x, y]) => new T.Vector2(x, y)), 30).rotateZ(Math.PI / 2);
  const hub = new T.CylinderGeometry(0.21, 0.23, 0.17, 26).rotateZ(Math.PI / 2);
  return { body, fender, tub, seat, glass, edge, rim, wheel, hub };
});
/** Soft round shade under anything that is not on high quality shadows. */
export function Blob({ w, l, o = 0.32 }: { w: number; l: number; o?: number }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.045} scale={[w, l, 1]} renderOrder={1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial transparent depthWrite={false} polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} uniforms={useMemo(() => ({ o: { value: o } }), [o])} vertexShader="varying vec2 u; void main(){ u = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }" fragmentShader="varying vec2 u; uniform float o; void main(){ gl_FragColor = vec4(0.02, 0.04, 0.05, o * (1.0 - smoothstep(0.25, 1.0, length(u)))); }" />
    </mesh>
  );
}
function cargoGeometry(kind: NonNullable<Play['cargo']>) {
  const k = new Kit();
  if (kind === 'letter') {
    k.box(0.62, 0.46, 0.44, 0, 0, 0, '#8a5a36', 'planks');
    for (let i = 0; i < 7; i++) k.at(-0.2 + i * 0.066, 0.4, (i % 3) * 0.07 - 0.08, 0.1 * i).box(0.03, 0.22, 0.3, 0, 0, 0, i % 2 ? '#fbf6ea' : '#f3e3c0').end();
  } else if (kind === 'stone') {
    k.add(new T.IcosahedronGeometry(0.34, 1), 0, 0.3, 0, '#3f3a40', 'stone');
  } else {
    const c = kind === 'apple' ? ['#d8342a', '#8fbf3a'] : ['#c9d3da', '#aebcc6'];
    crate(k, -0.34, 0, 0, 0.05, 0.62, c[0]);
    crate(k, 0.34, 0, 0.02, -0.04, 0.62, c[1]);
    crate(k, 0, 0.42, 0, 0.12, 0.58, c[0]);
  }
  return k.build();
}
/** The little red car: open, with chrome, leather and room for boxes at the back. */
export function Car({ g, avatar, color, shown }: { g: RefObject<Play>; avatar: AvatarCustomization; color: string; shown: boolean }) {
  const c = carParts();
  const root = useRef<T.Group>(null),
    tilt = useRef<T.Group>(null),
    wheels = useRef<(T.Group | null)[]>([]),
    helm = useRef<T.Group>(null),
    who = useRef<T.Group>(null),
    load = useRef<T.Mesh>(null),
    stop = useRef<T.MeshStandardMaterial>(null);
  const mats = useHeroMats(avatar),
    rig = useHeroRig();
  const m = useMemo(
    () => ({
      paint: new T.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 }),
      chrome: new T.MeshStandardMaterial({ color: '#dfe6ea', metalness: 1, roughness: 0.14, envMapIntensity: 1.5 }),
      dark: new T.MeshStandardMaterial({ color: '#1b1f25', roughness: 0.75 }),
      hide: new T.MeshStandardMaterial({ color: '#b77a45', roughness: 0.55 }),
      cream: new T.MeshPhysicalMaterial({ color: '#fbf3e0', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 }),
      tyre: new T.MeshStandardMaterial({ color: '#17191d', roughness: 0.92 }),
      glass: new T.MeshPhysicalMaterial({ color: '#d8eef6', roughness: 0.04, transparent: true, opacity: 0.24, side: T.DoubleSide, depthWrite: false, envMapIntensity: 2 }),
      lamp: new T.MeshStandardMaterial({ color: '#fff8dc', emissive: '#ffeaa8', emissiveIntensity: 0.7, roughness: 0.1 }),
    }),
    [],
  );
  useEffect(() => void m.paint.color.set(color), [color, m]);
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  const cargo = useMemo(() => ({ apple: cargoGeometry('apple'), fish: cargoGeometry('fish'), letter: cargoGeometry('letter'), stone: cargoGeometry('stone') }), []);
  const s = useRef({ v: 0, lean: 0, dive: 0, hop: 0 });
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      w = g.current.car,
      q = s.current,
      t = clock.elapsedTime,
      far = Math.hypot(g.current.feet.x - w.x, g.current.feet.z - w.z) > 420 && g.current.mode === 'walk';
    root.current!.visible = shown && !far && !(g.current.mode === 'fly');
    if (!root.current!.visible) return;
    root.current!.position.set(w.x, w.y, w.z);
    root.current!.rotation.set(w.pitch, w.yaw, w.roll, 'YXZ');
    const push = (w.v - q.v) / Math.max(0.001, dt);
    q.v = w.v;
    q.lean = T.MathUtils.damp(q.lean, w.steer * w.v * 0.022, 7, dt);
    q.dive = T.MathUtils.damp(q.dive, T.MathUtils.clamp(-push * 0.005, -0.05, 0.06), 7, dt);
    if (w.bump > 0.9) q.hop = 0.12;
    q.hop = T.MathUtils.damp(q.hop, 0, 6, dt);
    const on = g.current.mode === 'drive';
    tilt.current!.rotation.set(q.dive, 0, q.lean);
    tilt.current!.position.y = Math.sin(t * 27) * (on ? 0.0035 : 0) + Math.abs(Math.sin(w.spin * (w.off ? 1.4 : 0.35))) * Math.min(1, Math.abs(w.v) / 10) * (w.off ? 0.045 : 0.012) + q.hop * Math.abs(Math.sin(t * 22));
    wheels.current.forEach((e, i) => {
      if (!e) return;
      e.rotation.y = i < 2 ? w.steer : 0;
      e.children[0].rotation.x = w.spin;
    });
    helm.current!.rotation.z = -w.steer * 3.2;
    who.current!.visible = on;
    if (on) animate(rig, { speed: 0, grounded: true, vy: 0, turn: w.steer * 1.2, land: 0, push: 0, act: g.current.cheer > 0 ? 'cheer' : 'none', lookY: w.steer * 1.4, lookX: 0, vx: Math.sin(w.yaw) * w.v * 0.4, vz: Math.cos(w.yaw) * w.v * 0.4, yaw: w.yaw, ride: 'kotxe' }, dt, t);
    const k = g.current.cargo;
    load.current!.visible = !!k;
    if (k && load.current!.geometry !== cargo[k]) load.current!.geometry = cargo[k];
    if (stop.current) stop.current.emissiveIntensity = on && (g.current.input.y < -0.1 || (g.current.auto && push < -2)) ? 2.6 : 0.35;
  });
  return (
    <group ref={root}>
      <Blob w={1.15} l={2.15} o={0.42} />
      <group ref={tilt}>
        <mesh geometry={c.body} material={m.paint} castShadow receiveShadow />
        <mesh geometry={c.tub} material={m.dark} position={[0, 0.012, -0.03]} scale={[0.9, 1, 0.94]} />
        <mesh geometry={c.rim} material={m.hide} position={[0, 0.925, -0.25]} rotation-x={Math.PI / 2} scale={[0.66, 0.76, 1.5]} />
        {/* Bonnet stripe and doors */}
        <mesh material={m.cream} position={[0, 0.872, 1.02]} rotation-x={0.2} scale={[0.15, 0.03, 0.62]}>
          <sphereGeometry args={[1, 20, 12]} />
        </mesh>
        {[-1, 1].map((d) => (
          <group key={d}>
            <mesh geometry={c.fender} material={m.paint} position={[d * 0.75, 0, 1.12]} castShadow />
            <mesh geometry={c.fender} material={m.paint} position={[d * 0.78, 0, -1.12]} scale={[1, 1.04, 1.05]} castShadow />
            <mesh material={m.chrome} position={[d * 0.5, 0.68, 1.62]} rotation-x={Math.PI / 2} castShadow>
              <cylinderGeometry args={[0.155, 0.1, 0.2, 24]} />
            </mesh>
            <mesh material={m.lamp} position={[d * 0.5, 0.68, 1.71]} scale={[1, 1, 0.35]}>
              <sphereGeometry args={[0.138, 20, 12]} />
            </mesh>
            <mesh position={[d * 0.58, 0.62, -1.78]} scale={[1, 1.25, 0.4]}>
              <sphereGeometry args={[0.085, 16, 10]} />
              <meshStandardMaterial ref={d > 0 ? stop : undefined} color="#c41d14" emissive="#ff2a14" emissiveIntensity={0.35} roughness={0.2} />
            </mesh>
            <mesh material={m.chrome} position={[d * 0.855, 0.72, -0.28]} rotation-x={Math.PI / 2}>
              <capsuleGeometry args={[0.016, 0.16, 4, 8]} />
            </mesh>
            <mesh material={m.chrome} position={[d * 0.86, 0.995, 0.46]} scale={[1, 0.8, 0.5]}>
              <sphereGeometry args={[0.085, 18, 12]} />
            </mesh>
            <mesh material={m.chrome} position={[d * 0.81, 0.93, 0.46]} rotation-z={d * -0.7}>
              <cylinderGeometry args={[0.012, 0.012, 0.17, 8]} />
            </mesh>
            <mesh geometry={c.seat} material={m.hide} position={[d * 0.34, 0.76, -0.62]} rotation-x={-0.16} castShadow />
            <mesh material={m.dark} position={[d * 0.86, 0.36, 0]} rotation-x={Math.PI / 2}>
              <capsuleGeometry args={[0.055, 1.25, 4, 10]} />
            </mesh>
          </group>
        ))}
        {/* Bumpers, grille and plate */}
        {[1.86, -1.88].map((z) => (
          <mesh key={z} material={m.chrome} position={[0, 0.42, z]} rotation-z={Math.PI / 2} castShadow>
            <capsuleGeometry args={[0.055, 1.24, 6, 14]} />
          </mesh>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} material={m.chrome} position={[0, 0.5 + i * 0.055, 1.835 - i * 0.012]} rotation-z={Math.PI / 2}>
            <capsuleGeometry args={[0.013, 0.42, 4, 8]} />
          </mesh>
        ))}
        <mesh material={m.cream} position={[0, 0.58, -1.865]}>
          <boxGeometry args={[0.44, 0.13, 0.02]} />
        </mesh>
        <group position={[0, 1.09, -0.26]} rotation-x={-0.24} scale={[0.82, 1, 0.98]}>
          <mesh geometry={c.glass} material={m.glass} renderOrder={4} />
          <mesh geometry={c.edge} material={m.chrome} castShadow />
        </group>
        <group position={[0.34, 1.0, 0.2]} rotation-x={-0.95}>
          <group ref={helm}>
            <mesh material={m.dark}>
              <torusGeometry args={[0.17, 0.02, 10, 30]} />
            </mesh>
            {[0, 1, 2].map((i) => (
              <mesh key={i} material={m.chrome} rotation-z={(i * Math.PI * 2) / 3} position={[-Math.sin((i * Math.PI * 2) / 3) * 0.08, Math.cos((i * Math.PI * 2) / 3) * 0.08, 0]}>
                <boxGeometry args={[0.018, 0.16, 0.012]} />
              </mesh>
            ))}
          </group>
        </group>
        <group ref={who} position={[0.34, 0.2, -0.34]} scale={0.8}>
          <HeroBody avatar={avatar} mats={mats} rig={rig} gear={false} />
        </group>
        <mesh material={m.hide} position={[0, 0.955, -1.34]}>
          <boxGeometry args={[1.16, 0.03, 0.72]} />
        </mesh>
        {[-1, 1].map((d) => (
          <mesh key={d} material={m.chrome} position={[d * 0.6, 1.05, -1.34]} rotation-x={Math.PI / 2}>
            <capsuleGeometry args={[0.018, 0.66, 4, 8]} />
          </mesh>
        ))}
        <mesh ref={load} geometry={cargo.apple} material={stuffMaterial()} position={[0, 0.97, -1.34]} castShadow visible={false} />
      </group>
      {(
        [
          [-0.8, 1.12],
          [0.8, 1.12],
          [-0.82, -1.12],
          [0.82, -1.12],
        ] as const
      ).map(([x, z], i) => (
        <group key={i} ref={(e) => void (wheels.current[i] = e)} position={[x, 0.365, z]}>
          <group>
            <mesh geometry={c.wheel} material={m.tyre} castShadow />
            <mesh geometry={c.hub} material={m.cream} />
            <mesh material={m.chrome} position-x={Math.sign(x) * 0.08} scale={[0.35, 1, 1]}>
              <sphereGeometry args={[0.13, 18, 12]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

const wingShape = (span: number, chord: number) => {
  // A real wing section: thick in front, thin behind, round at the tips.
  const n = 22,
    m = 26,
    p: number[] = [],
    idx: number[] = [];
  for (let j = 0; j <= n; j++) {
    const s = -1 + (2 * j) / n,
      c = chord * Math.sqrt(Math.max(0.02, 1 - Math.abs(s) ** 7)),
      x = s * span;
    for (let i = 0; i <= m; i++) {
      const a = (i / m) * Math.PI * 2,
        u = (1 - Math.cos(a)) / 2,
        th = 0.13 * 5 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4),
        camber = 0.05 * 4 * u * (1 - u);
      p.push(x, (camber + (a < Math.PI ? th : -th)) * c, (0.35 - u) * c);
    }
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) idx.push(j * (m + 1) + i, (j + 1) * (m + 1) + i, j * (m + 1) + i + 1, (j + 1) * (m + 1) + i, (j + 1) * (m + 1) + i + 1, j * (m + 1) + i + 1);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
const planeParts = once(() => ({
  hull: shell([
    { z: -3.55, w: 0.05, y0: 0.36, y1: 0.62, p: 2.2 },
    { z: -2.4, w: 0.2, y0: 0.1, y1: 0.66, p: 2.3 },
    { z: -1.0, w: 0.42, y0: -0.2, y1: 0.76, p: 2.5 },
    { z: 0.2, w: 0.5, y0: -0.34, y1: 0.7, p: 2.6 },
    { z: 1.2, w: 0.49, y0: -0.36, y1: 0.62, p: 2.5 },
    { z: 1.75, w: 0.44, y0: -0.3, y1: 0.56, p: 2.3 },
  ], 32, 6),
  cowl: shell([
    { z: 1.55, w: 0.46, y0: -0.34, y1: 0.6, p: 2 },
    { z: 1.75, w: 0.54, y0: -0.42, y1: 0.68, p: 2 },
    { z: 2.12, w: 0.52, y0: -0.4, y1: 0.66, p: 2 },
    { z: 2.26, w: 0.42, y0: -0.3, y1: 0.56, p: 2 },
  ], 32, 5),
  top: wingShape(4.5, 1.32),
  low: wingShape(4.1, 1.2),
  tail: wingShape(1.35, 0.86),
  blade: (() => {
    const g = new T.SphereGeometry(1, 16, 10);
    g.scale(0.085, 0.62, 0.02);
    g.translate(0, 0.62, 0);
    return g;
  })(),
  fin: (() => {
    const s = new T.Shape();
    s.moveTo(0.35, 0);
    s.quadraticCurveTo(0.05, 0.72, -0.36, 1.02);
    s.quadraticCurveTo(-0.8, 1.06, -0.82, 0.62);
    s.lineTo(-0.7, 0);
    s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 14 });
    g.translate(0, 0, -0.025);
    g.rotateY(-Math.PI / 2);
    return g;
  })(),
}));
/** A biplane with canvas wings, wires and a round engine. The hero flies it with the wind in the hair. */
export function Biplane({ g, avatar, empty }: { g: RefObject<Play>; avatar: AvatarCustomization; empty?: boolean }) {
  const c = planeParts();
  const root = useRef<T.Group>(null),
    prop = useRef<T.Group>(null),
    disc = useRef<T.Mesh>(null),
    who = useRef<T.Group>(null),
    ail = useRef<(T.Group | null)[]>([]),
    wheels = useRef<T.Group>(null);
  const mats = useHeroMats(avatar),
    rig = useHeroRig();
  const m = useMemo(
    () => ({
      red: new T.MeshPhysicalMaterial({ color: '#d63a2a', roughness: 0.36, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
      cream: new T.MeshPhysicalMaterial({ color: '#fbf1da', roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
      wood: new T.MeshStandardMaterial({ color: '#8a5530', roughness: 0.42 }),
      metal: new T.MeshStandardMaterial({ color: '#c9d1d6', metalness: 0.95, roughness: 0.24, envMapIntensity: 1.3 }),
      dark: new T.MeshStandardMaterial({ color: '#20242b', roughness: 0.7 }),
      hide: new T.MeshStandardMaterial({ color: '#a9693a', roughness: 0.6 }),
      glass: new T.MeshPhysicalMaterial({ color: '#dff2fa', roughness: 0.04, transparent: true, opacity: 0.28, side: T.DoubleSide, depthWrite: false }),
      blur: new T.MeshBasicMaterial({ color: '#d9c8a8', transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false }),
    }),
    [],
  );
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      p = g.current.plane,
      r = root.current!;
    if (p) {
      r.position.set(p.x, p.y + 0.98, p.z);
      r.rotation.set(-p.pitch - (p.phase === 'roll' && p.v < 17 ? 0.13 * (1 - p.v / 17) : p.phase === 'down' || p.phase === 'stop' ? 0.13 * T.MathUtils.smoothstep(12 - p.v, 0, 10) : 0), p.yaw, p.roll, 'YXZ');
      prop.current!.rotation.z = p.prop;
      const fast = p.phase !== 'stop' && !empty;
      disc.current!.visible = fast;
      prop.current!.children.forEach((b, i) => i < 2 && (b.visible = !fast || p.v < 3));
      ail.current.forEach((a, i) => a && (a.rotation.x = p.roll * (i ? 0.5 : -0.5)));
      wheels.current!.rotation.x += p.phase === 'roll' || p.phase === 'down' ? (p.v * dt) / 0.3 : 0;
      animate(rig, { speed: 0, grounded: true, vy: 0, turn: -p.roll * 0.7, land: 0, push: 0, act: g.current.cheer > 0 ? 'cheer' : 'none', lookY: -p.roll * 0.9, lookX: 0, vx: Math.sin(p.yaw) * p.v * 0.5, vz: Math.cos(p.yaw) * p.v * 0.5, yaw: p.yaw, ride: 'hegazkina' }, dt, clock.elapsedTime);
    } else {
      const q = parked[g.current.field];
      r.position.set(q.x, groundAt(q.x, q.z) + 0.98, q.z);
      r.rotation.set(-0.13, q.yaw, 0, 'YXZ');
      disc.current!.visible = false;
      prop.current!.children.forEach((b) => (b.visible = true));
      prop.current!.rotation.z = 0.5;
    }
    who.current!.visible = !!p && !empty;
  });
  const strut = (x: number, z: number, x2: number, z2: number, y0: number, y1: number, r = 0.035) => {
    const a = new T.Vector3(x, y0, z),
      b = new T.Vector3(x2, y1, z2),
      l = a.distanceTo(b);
    return { p: a.clone().add(b).multiplyScalar(0.5), q: new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()), l, r };
  };
  const struts = useMemo(() => {
    const out = [];
    for (const s of [-1, 1]) {
      out.push(strut(s * 3.1, 0.62, s * 3.2, 0.92, -0.2, 1.5), strut(s * 3.1, -0.22, s * 3.2, 0.1, -0.2, 1.5), strut(s * 0.4, 0.95, s * 0.62, 0.95, 0.5, 1.5), strut(s * 0.4, 0.2, s * 0.62, 0.15, 0.6, 1.5));
      // Wires
      out.push(strut(s * 0.5, 0.5, s * 3.15, 0.75, -0.2, 1.5, 0.009), strut(s * 0.62, 0.55, s * 3.1, 0.35, 1.5, -0.2, 0.009));
      out.push(strut(s * 0.3, 1.05, s * 0.86, 1.2, -0.25, -0.68, 0.04), strut(s * 0.3, 0.4, s * 0.86, 1.2, -0.28, -0.68, 0.03));
    }
    out.push(strut(-0.9, 1.2, 0.9, 1.2, -0.68, -0.68, 0.032), strut(0, -3.2, 0, -3.42, 0.35, -0.12, 0.03));
    return out;
  }, []);
  return (
    <group ref={root}>
      <mesh geometry={c.hull} material={m.red} castShadow receiveShadow />
      <mesh geometry={c.cowl} material={m.metal} castShadow />
      <mesh material={m.dark} position={[0, 0.13, 2.14]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.41, 0.41, 0.26, 28]} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} material={m.metal} position={[Math.sin(i * 0.8976) * 0.27, 0.13 + Math.cos(i * 0.8976) * 0.27, 2.24]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.12, 12]} />
        </mesh>
      ))}
      <mesh geometry={c.top} material={m.cream} position={[0, 1.5, 0.55]} castShadow receiveShadow />
      <mesh geometry={c.low} material={m.cream} position={[0, -0.22, 0.25]} castShadow receiveShadow />
      {/* Red ends on the wings, and ailerons that answer the stick */}
      {[-1, 1].map((s, i) => (
        <group key={s}>
          <mesh material={m.red} position={[s * 3.72, 1.545, 0.5]} scale={[0.5, 0.075, 0.62]}>
            <sphereGeometry args={[1, 20, 10]} />
          </mesh>
          <group ref={(e) => void (ail.current[i] = e)} position={[s * 2.9, 1.5, -0.24]}>
            <mesh material={m.red} position-z={-0.12}>
              <boxGeometry args={[1.7, 0.035, 0.26]} />
            </mesh>
          </group>
          <mesh material={m.dark} position={[s * 0.9, -0.68, 1.2]} rotation-z={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.31, 0.31, 0.13, 24]} />
          </mesh>
          <mesh material={m.cream} position={[s * 0.975, -0.68, 1.2]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.17, 0.17, 0.02, 20]} />
          </mesh>
        </group>
      ))}
      <group ref={wheels} />
      <mesh geometry={c.tail} material={m.cream} position={[0, 0.5, -3.15]} castShadow />
      <mesh geometry={c.fin} material={m.red} position={[0, 0.5, -3.0]} castShadow />
      {struts.map((s, i) => (
        <mesh key={i} material={s.r > 0.02 ? m.wood : m.metal} position={s.p} quaternion={s.q} castShadow={s.r > 0.02}>
          <cylinderGeometry args={[s.r, s.r, s.l, 8]} />
        </mesh>
      ))}
      {/* Two cockpits with leather rims and little windscreens */}
      {[-0.62, 0.42].map((z) => (
        <group key={z} position={[0, 0.7, z]}>
          <mesh material={m.dark} scale={[0.31, 0.05, 0.36]}>
            <sphereGeometry args={[1, 22, 10]} />
          </mesh>
          <mesh material={m.hide} rotation-x={Math.PI / 2} scale={[0.31, 0.36, 0.55]} position-y={0.02}>
            <torusGeometry args={[1, 0.1, 8, 30]} />
          </mesh>
          <mesh material={m.glass} position={[0, 0.17, 0.12]} rotation-x={-0.5} renderOrder={4}>
            <cylinderGeometry args={[0.3, 0.34, 0.26, 18, 1, true, -0.8, 1.6]} />
          </mesh>
        </group>
      ))}
      <group ref={who} position={[0, -0.13, -0.72]} scale={0.78} visible={false}>
        <HeroBody avatar={avatar} mats={mats} rig={rig} gear={false} />
      </group>
      <group position={[0, 0.13, 2.36]}>
        <group ref={prop}>
          <mesh geometry={c.blade} material={m.wood} castShadow />
          <mesh geometry={c.blade} material={m.wood} rotation-z={Math.PI} castShadow />
        </group>
        <mesh material={m.red} rotation-x={Math.PI / 2}>
          <coneGeometry args={[0.13, 0.26, 18]} />
        </mesh>
        <mesh ref={disc} material={m.blur} renderOrder={5}>
          <circleGeometry args={[1.22, 34]} />
        </mesh>
      </group>
    </group>
  );
}

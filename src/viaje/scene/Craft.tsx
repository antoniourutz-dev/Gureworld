import { inBody, onWheel } from '../../world/rides';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { animate } from '../../figure/rig';
import type { AvatarCustomization } from '../../types/world';
import { surfaceTime } from '../../world/Finish';
import { HeroBody, useHeroMats, useHeroRig } from '../../world/HeroBody';
import { fastest } from '../craft';
import type { Play } from '../store';
import { Kit, stuffMaterial } from './kit';
import { shell } from '../../world/shapes';

type G = RefObject<Play>;
const { damp, clamp, smoothstep } = T.MathUtils;
const once = <X,>(f: () => X) => {
  let v: X | undefined;
  return () => (v ??= f());
};
const dead = (x: Record<string, T.Material>) => () => Object.values(x).forEach((m) => m.dispose());

// ---- The launch ----
const wide = (t: number) => 1.12 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (t - 0.4) / 0.6), 2.5)), 0.72) * (0.93 + 0.07 * smoothstep(t, 0, 0.3)),
  keel = (t: number) => -0.5 + Math.pow(Math.max(0, (t - 0.62) / 0.38), 2.1) * 0.95,
  edge = (t: number) => 0.66 + Math.pow(t, 2.4) * 0.52,
  launchAlong = (t: number) => -3.1 + t * 6.5,
  along = launchAlong;
/** Both sides of a hull from its sections. `along` turns 0 to 1 into metres, and `nose` is how far the stem leans out. */
export function skin(from: (t: number, s: number) => [number, number], n = 26, m = 9, flip = false, along = launchAlong, nose = 0.16) {
  const p: number[] = [],
    idx: number[] = [];
  for (const side of [-1, 1])
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        const [x, y] = from(i / n, j / m);
        p.push(side * x, y, along(i / n) + (i === n ? (j / m) * nose : 0));
      }
  const w = m + 1;
  for (const [k, base] of [[0, 0], [1, (n + 1) * w]] as const)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = base + i * w + j,
          q = [a, a + w, a + 1, a + 1, a + w, a + w + 1];
        if ((k === 0) !== flip) q.reverse();
        idx.push(...q);
      }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const boatParts = once(() => {
  const cut = (a: number, b: number) => (t: number, s: number): [number, number] => {
    const k = a + (b - a) * s;
    return [wide(t) * Math.pow(Math.sin((k * Math.PI) / 2), 0.62), keel(t) + (edge(t) - keel(t)) * Math.pow(k, 1.45)];
  };
  const rail = (() => {
    const pts: T.Vector3[] = [];
    for (let i = 0; i <= 24; i++) pts.push(new T.Vector3(-wide(i / 24), edge(i / 24), along(i / 24) + (i === 24 ? 0.16 : 0)));
    for (let i = 23; i >= 0; i--) pts.push(new T.Vector3(wide(i / 24), edge(i / 24), along(i / 24)));
    return new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.2), 110, 0.055, 8);
  })();
  const floor = new Kit();
  for (let i = 0; i < 11; i++) {
    const t = 0.02 + i * 0.083,
      w = wide(t + 0.04) * 1.62;
    if (w > 0.3) floor.box(w, 0.05, 0.52, 0, 0.12, along(t) + 0.27, i % 2 ? '#c8955a' : '#bd8a50', 'planks');
  }
  // Fore deck, stern board and the bench.
  for (let i = 0; i < 6; i++) {
    const t = 0.72 + i * 0.045;
    floor.box(Math.max(0.12, wide(t + 0.022) * 1.95), 0.06, 0.3, 0, edge(t) - 0.06, along(t) + 0.15, i % 2 ? '#c8955a' : '#bd8a50', 'planks');
  }
  floor.box(2.02, 0.98, 0.09, 0, -0.32, -3.06, '#f7f1e3', 'planks');
  floor.box(1.7, 0.34, 0.5, 0, 0.16, -2.5, '#a9743f', 'planks');
  floor.box(1.62, 0.11, 0.48, 0, 0.5, -2.5, '#e4572e');
  // Console with its dials
  floor.box(0.92, 0.86, 0.42, 0, 0.16, 0.62, '#f7f1e3');
  floor.quad([-0.44, 1.02, 0.41], [0.44, 1.02, 0.41], [0.44, 1.12, 0.8], [-0.44, 1.12, 0.8], '#26303c');
  for (const x of [-0.26, 0.26]) floor.add(new T.CylinderGeometry(0.075, 0.075, 0.02, 18), x, 1.085, 0.6, '#fdfdf8', 'lamp');
  // Boxes that rode along: ropes, a crate and a lifebuoy
  for (let i = 0; i < 4; i++) floor.add(new T.TorusGeometry(0.2 - i * 0.018, 0.035, 7, 22).rotateX(Math.PI / 2), 0.55, 0.22 + i * 0.055, 1.6, '#e8d9b0', 'straw');
  floor.box(0.5, 0.34, 0.4, -0.5, 0.17, 1.5, '#2f6f9a', 'planks');
  return {
    low: skin(cut(0, 0.56)),
    band: skin(cut(0.56, 0.72)),
    high: skin(cut(0.72, 1)),
    inner: skin((t, s) => [wide(t) * (0.8 + s * 0.17), 0.1 + (edge(t) - 0.1) * s], 26, 4, true),
    rail,
    floor: floor.build(),
    motor: mergeGeometries([
      shell([{ z: -0.34, w: 0.12, y0: 0.42, y1: 0.86, p: 2.6 }, { z: -0.2, w: 0.2, y0: 0.32, y1: 1.0, p: 2.8 }, { z: 0.1, w: 0.21, y0: 0.32, y1: 0.98, p: 2.8 }, { z: 0.24, w: 0.14, y0: 0.42, y1: 0.88, p: 2.6 }], 22, 5),
    ])!,
    buoy: Array.from({ length: 8 }, (_, i) => new T.TorusGeometry(0.29, 0.085, 10, 9, Math.PI / 4).rotateZ((i * Math.PI) / 4)),
  };
});
/** Foam behind the boat, wider the further it is. */
export function Wake({ of, size = 1 }: { of: () => { x: number; z: number; yaw: number; v: number } | null; size?: number }) {
  const ref = useRef<T.Mesh>(null),
    mat = useMemo(
      () =>
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: { uTime: surfaceTime, uV: { value: 0 } },
          vertexShader: 'varying vec2 v; void main(){ v = uv; vec3 p = position; float t = 1.0 - uv.y; p.x *= 0.34 + t * 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
          fragmentShader: `varying vec2 v; uniform float uTime, uV; float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
            void main(){ float t = 1.0 - v.y, x = abs(v.x - 0.5) * 2.0; float f = n(vec2(v.x * 26.0, t * 34.0 - uTime * 7.0)) * 0.6 + n(vec2(v.x * 60.0, t * 80.0 - uTime * 13.0)) * 0.4;
              float edge = smoothstep(0.5, 0.88, x) * (1.0 - smoothstep(0.88, 1.0, x)); float mid = (1.0 - smoothstep(0.0, 0.42, x)) * (1.0 - smoothstep(0.0, 0.5, t));
              float a = (edge * 1.3 + mid * 1.5) * smoothstep(0.32, 0.72, f + 0.12) * (1.0 - smoothstep(0.35, 1.0, t)) * uV; gl_FragColor = vec4(vec3(0.97), clamp(a, 0.0, 0.9)); }`,
        }),
      [],
    );
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame(() => {
    const b = of(),
      m = ref.current!;
    if (!b) return void (m.visible = false);
    mat.uniforms.uV.value = clamp((Math.abs(b.v) - 0.8) / 9, 0, 1);
    m.visible = mat.uniforms.uV.value > 0.01;
    const l = (9 + b.v * 0.9) * size;
    m.scale.set(8 * size, 1, l);
    m.position.set(b.x - Math.sin(b.yaw) * (l / 2 - 1.8 * size), 0.11, b.z - Math.cos(b.yaw) * (l / 2 - 1.8 * size));
    m.rotation.y = b.yaw;
  });
  return (
    <mesh ref={ref} material={mat} renderOrder={2} frustumCulled={false}>
      <primitive object={useMemo(() => new T.PlaneGeometry(1, 1, 8, 1).rotateX(-Math.PI / 2).rotateY(Math.PI), [])} attach="geometry" />
    </mesh>
  );
}
const boatWheel = { at: [0, 1.1, 0.34], r: 0.2, tilt: -0.5 } as const,
  boatSeat = [0, 0.17, -0.12] as const,
  heliSeat = [0, 0.5, 0.86] as const;
/** Itxaso's launch: wooden deck, windscreen, outboard motor and a lifebuoy. */
export function Launch({ g, avatar }: { g: G; avatar: AvatarCustomization }) {
  const c = boatParts(),
    root = useRef<T.Group>(null),
    helm = useRef<T.Group>(null),
    motor = useRef<T.Group>(null),
    prop = useRef<T.Mesh>(null),
    who = useRef<T.Group>(null),
    flag = useRef<T.Mesh>(null);
  const mats = useHeroMats(avatar),
    rig = useHeroRig();
  const m = useMemo(
    () => ({
      red: new T.MeshPhysicalMaterial({ color: '#c93a26', roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.2, side: T.DoubleSide }),
      white: new T.MeshPhysicalMaterial({ color: '#fbf6ea', roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.15, side: T.DoubleSide }),
      blue: new T.MeshPhysicalMaterial({ color: '#1f6fa8', roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.15, side: T.DoubleSide }),
      wood: new T.MeshPhysicalMaterial({ color: '#8a5530', roughness: 0.4, clearcoat: 0.6 }),
      chrome: new T.MeshStandardMaterial({ color: '#dfe6ea', metalness: 1, roughness: 0.16, envMapIntensity: 1.4 }),
      dark: new T.MeshStandardMaterial({ color: '#1b2128', roughness: 0.5 }),
      glass: new T.MeshPhysicalMaterial({ color: '#d8eef6', roughness: 0.04, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false }),
      orange: new T.MeshStandardMaterial({ color: '#ff6a2a', roughness: 0.6, side: T.DoubleSide }),
    }),
    [],
  );
  useEffect(() => dead(m), [m]);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      p = g.current,
      b = p.boat,
      t = clock.elapsedTime,
      on = p.mode === 'sail',
      k = Math.min(1, Math.abs(b.v) / fastest);
    const r = root.current!;
    // Higher waves when it runs, a slow rocking when it waits.
    r.position.set(b.x, 0.1 + Math.sin(t * 1.1) * 0.07 + k * 0.16 + Math.sin(t * 6.3) * 0.05 * k, b.z);
    r.rotation.set(b.pitch + Math.sin(t * 0.9) * 0.022 + Math.sin(t * 5.1) * 0.012 * k, b.yaw, -b.roll + Math.sin(t * 0.7 + 1) * 0.03, 'YXZ');
    helm.current!.rotation.z = b.steer * 2.6;
    motor.current!.rotation.y = -b.steer * 0.5;
    prop.current!.rotation.z = b.spin * 6;
    flag.current!.rotation.y = Math.PI / 2 + Math.sin(t * 5) * 0.14 * (0.4 + k);
    who.current!.visible = on;
    if (on) animate(rig, { speed: 0, grounded: true, vy: 0, turn: b.steer * 0.5, land: 0, push: 0, act: p.cheer > 0 ? 'cheer' : 'none', lookY: b.steer * 0.7, lookX: 0, vx: Math.sin(b.yaw) * b.v * 0.5, vz: Math.cos(b.yaw) * b.v * 0.5, yaw: b.yaw, hands: onWheel(boatWheel, b.steer * 2.6, boatSeat, 0.88), across: 0.3 }, dt, t);
  });
  return (
    <>
      <Wake of={() => g.current.boat} />
      <group ref={root}>
        <mesh geometry={c.low} material={m.red} castShadow />
        <mesh geometry={c.band} material={m.white} castShadow />
        <mesh geometry={c.high} material={m.blue} castShadow receiveShadow />
        <mesh geometry={c.inner} material={m.white} receiveShadow />
        <mesh geometry={c.rail} material={m.wood} castShadow />
        <mesh geometry={c.floor} material={stuffMaterial()} castShadow receiveShadow />
        {/* Windscreen and wheel */}
        <mesh material={m.glass} position={[0, 1.36, 0.34]} renderOrder={4}>
          <cylinderGeometry args={[0.72, 0.8, 0.5, 26, 1, true, -0.85, 1.7]} />
        </mesh>
        <mesh material={m.chrome} position={[0, 1.61, 0.34]} rotation={[Math.PI / 2, 0, Math.PI / 2 - 0.85]}>
          <torusGeometry args={[0.72, 0.018, 8, 34, 1.7]} />
        </mesh>
        <group position={[0, 1.1, 0.34]} rotation-x={-0.5}>
          <group ref={helm}>
            <mesh material={m.wood}>
              <torusGeometry args={[0.2, 0.022, 10, 30]} />
            </mesh>
            {[0, 1, 2].map((i) => (
              <mesh key={i} material={m.wood} rotation-z={(i * Math.PI) / 3}>
                <boxGeometry args={[0.52, 0.026, 0.026]} />
              </mesh>
            ))}
          </group>
        </group>
        <group ref={who} position={[...boatSeat]} scale={0.88}>
          <HeroBody avatar={avatar} mats={mats} rig={rig} gear={false} />
        </group>
        {/* Outboard motor */}
        <group ref={motor} position={[0, 0.1, -3.3]}>
          <mesh geometry={c.motor} material={m.dark} position={[0, 0.12, 0]} castShadow />
          <mesh material={m.orange} position={[0, 0.72, -0.05]}>
            <boxGeometry args={[0.43, 0.07, 0.42]} />
          </mesh>
          <mesh material={m.dark} position={[0, -0.1, -0.03]}>
            <boxGeometry args={[0.13, 0.95, 0.22]} />
          </mesh>
          <mesh material={m.dark} position={[0, -0.56, -0.05]} rotation-x={Math.PI / 2}>
            <capsuleGeometry args={[0.085, 0.3, 6, 12]} />
          </mesh>
          <mesh ref={prop} material={m.chrome} position={[0, -0.56, -0.3]}>
            <boxGeometry args={[0.4, 0.1, 0.02]} />
          </mesh>
        </group>
        {/* Lifebuoy on the console, bow light and flag */}
        <group position={[0, 0.62, 0.86]}>
          {c.buoy.map((x, i) => (
            <mesh key={i} geometry={x} material={i % 2 ? m.white : m.orange} castShadow />
          ))}
        </group>
        <mesh material={m.chrome} position={[0, 1.3, 3.1]}>
          <cylinderGeometry args={[0.02, 0.02, 0.32, 8]} />
        </mesh>
        <mesh position={[0, 1.48, 3.1]}>
          <sphereGeometry args={[0.065, 14, 10]} />
          <meshStandardMaterial color="#d8ffd8" emissive="#6dff8a" emissiveIntensity={1.4} />
        </mesh>
        <mesh material={m.chrome} position={[0.86, 1.95, -2.92]} rotation-x={-0.1}>
          <cylinderGeometry args={[0.018, 0.026, 2.7, 8]} />
        </mesh>
        <mesh ref={flag} material={m.orange} position={[0.86, 2.95, -3.42]}>
          <planeGeometry args={[0.84, 0.5]} />
        </mesh>
        {[-1, 1].map((s) =>
          [-1.7, 0.2].map((z) => (
            <mesh key={s + '' + z} material={m.white} position={[s * 1.16, 0.32, z]} castShadow>
              <capsuleGeometry args={[0.1, 0.34, 6, 12]} />
            </mesh>
          )),
        )}
      </group>
    </>
  );
}

// ---- The helicopter ----
const text = (s: string, color: string, back = 'transparent') => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const x = c.getContext('2d')!;
  if (back !== 'transparent') {
    x.fillStyle = back;
    x.fillRect(0, 0, 256, 128);
  }
  x.fillStyle = color;
  x.font = '700 104px Fredoka, Nunito, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(s, 128, 70);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
/** A rounded plate, a little thicker than paint. */
const slab = (w: number, h: number, r: number) => {
  const s = new T.Shape(),
    a = w / 2,
    b = h / 2;
  s.moveTo(-a + r, -b);
  s.lineTo(a - r, -b);
  s.quadraticCurveTo(a, -b, a, -b + r);
  s.lineTo(a, b - r);
  s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b);
  s.quadraticCurveTo(-a, b, -a, b - r);
  s.lineTo(-a, -b + r);
  s.quadraticCurveTo(-a, -b, -a + r, -b);
  return new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -0.03);
};
const airParts = once(() => {
  const bar = (p: [number, number, number][], r: number) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q)), false, 'catmullrom', 0.3), 30, r, 9);
  return {
    body: shell([
      { z: -1.75, w: 0.3, y0: 0.92, y1: 1.72, p: 2.2 },
      { z: -1.2, w: 0.72, y0: 0.58, y1: 2.0, p: 2.5 },
      { z: -0.4, w: 0.92, y0: 0.42, y1: 2.2, p: 2.7 },
      { z: 0.35, w: 0.94, y0: 0.4, y1: 2.2, p: 2.7 },
      { z: 0.72, w: 0.9, y0: 0.42, y1: 2.08, p: 2.6 },
    ], 34, 6),
    nose: shell([
      { z: 0.6, w: 0.9, y0: 0.42, y1: 2.12, p: 2.6 },
      { z: 1.1, w: 0.86, y0: 0.46, y1: 1.92, p: 2.4 },
      { z: 1.6, w: 0.68, y0: 0.55, y1: 1.6, p: 2.2 },
      { z: 1.98, w: 0.36, y0: 0.74, y1: 1.24, p: 2 },
    ], 34, 6),
    chin: shell([
      { z: 0.6, w: 0.915, y0: 0.4, y1: 0.98, p: 3 },
      { z: 1.1, w: 0.875, y0: 0.44, y1: 0.96, p: 2.8 },
      { z: 1.62, w: 0.69, y0: 0.53, y1: 0.94, p: 2.4 },
      { z: 2.02, w: 0.37, y0: 0.7, y1: 0.96, p: 2 },
    ], 30, 6),
    hump: shell([
      { z: -1.5, w: 0.16, y0: 1.7, y1: 2.04, p: 2.2 },
      { z: -0.9, w: 0.42, y0: 1.7, y1: 2.46, p: 2.5 },
      { z: 0.1, w: 0.44, y0: 1.8, y1: 2.5, p: 2.5 },
      { z: 0.55, w: 0.24, y0: 1.9, y1: 2.3, p: 2.2 },
    ], 24, 5),
    boom: shell([
      { z: -5.4, w: 0.1, y0: 1.62, y1: 1.86, p: 2 },
      { z: -4, w: 0.15, y0: 1.44, y1: 1.8, p: 2 },
      { z: -1.5, w: 0.3, y0: 1.06, y1: 1.76, p: 2.2 },
    ], 20, 5),
    fin: (() => {
      const s = new T.Shape();
      s.moveTo(0.42, -0.1);
      s.lineTo(-0.28, 1.0);
      s.lineTo(-0.68, 1.0);
      s.lineTo(-0.42, 0);
      s.lineTo(-0.66, -0.62);
      s.lineTo(-0.36, -0.62);
      s.closePath();
      return new T.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }).translate(0, 0, -0.035).rotateY(-Math.PI / 2);
    })(),
    skids: mergeGeometries([-1, 1].flatMap((s) => [bar([[s * 0.98, 0.32, 1.85], [s * 0.98, 0.08, 1.45], [s * 0.98, 0.06, 0], [s * 0.98, 0.06, -1.5]], 0.055), bar([[s * 0.98, 0.07, 0.85], [s * 0.86, 0.34, 0.8], [s * 0.5, 0.52, 0.75]], 0.045), bar([[s * 0.98, 0.07, -0.85], [s * 0.86, 0.34, -0.8], [s * 0.5, 0.56, -0.75]], 0.045)]))!,
    pane: slab(1.15, 0.62, 0.2),
    belt: slab(1.5, 0.52, 0.24),
    blade: new T.BoxGeometry(0.22, 0.028, 4.5).translate(0, 0, 2.5),
    small: new T.BoxGeometry(0.05, 0.72, 0.012).translate(0, 0.36, 0),
  };
});
/** A small person on the rescue rope. */
function Rescued({ color }: { color: string }) {
  return (
    <group scale={0.62}>
      <mesh position={[0, 0.95, 0]} castShadow>
        <capsuleGeometry args={[0.24, 0.5, 6, 14]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.62, 0]} castShadow>
        <sphereGeometry args={[0.24, 18, 14]} />
        <meshStandardMaterial color="#f0c9a4" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.7, -0.01]}>
        <sphereGeometry args={[0.255, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#2f7fd0" roughness={0.95} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.12, 0.32, 0]} castShadow>
            <capsuleGeometry args={[0.1, 0.44, 4, 10]} />
            <meshStandardMaterial color="#2c3440" roughness={0.9} />
          </mesh>
          <mesh position={[s * 0.27, 1.42, 0]} rotation-z={s * -0.35} castShadow>
            <capsuleGeometry args={[0.075, 0.5, 4, 10]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.1, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.27, 0.045, 8, 24]} />
        <meshStandardMaterial color="#ffc21f" roughness={0.5} />
      </mesh>
    </group>
  );
}
export const smokeColors = ['#ff6a3c', '#35a7ff', '#ffcc2e'];
export const hikers = ['#e8412f', '#2f9d66', '#a45ee0', '#ff9d1f', '#2f7fd0'];
/** Red and white, with an open door, a winch and room for a bucket underneath. */
export function Chopper({ g, avatar }: { g: G; avatar: AvatarCustomization }) {
  const c = airParts(),
    root = useRef<T.Group>(null),
    rotor = useRef<T.Group>(null),
    disc = useRef<T.Mesh>(null),
    back = useRef<T.Group>(null),
    stick = useRef<T.Group>(null),
    who = useRef<T.Group>(null),
    rope = useRef<T.Mesh>(null),
    hung = useRef<T.Group>(null),
    pail = useRef<T.Group>(null),
    wet = useRef<T.Mesh>(null),
    rain = useRef<T.Mesh>(null);
  const mats = useHeroMats(avatar),
    rig = useHeroRig();
  const m = useMemo(
    () => ({
      red: new T.MeshPhysicalMaterial({ color: '#dc3a28', roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.1 }),
      white: new T.MeshPhysicalMaterial({ color: '#fbf8f0', roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.1 }),
      dark: new T.MeshStandardMaterial({ color: '#1f252d', roughness: 0.6 }),
      metal: new T.MeshStandardMaterial({ color: '#b9c3ca', metalness: 0.9, roughness: 0.3 }),
      glass: new T.MeshPhysicalMaterial({ color: '#a9d8ea', roughness: 0.03, transparent: true, opacity: 0.32, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.8 }),
      blur: new T.MeshBasicMaterial({ color: '#2b3138', transparent: true, opacity: 0.13, side: T.DoubleSide, depthWrite: false }),
      orange: new T.MeshStandardMaterial({ color: '#ff7a1f', roughness: 0.6, side: T.DoubleSide }),
      water: new T.MeshStandardMaterial({ color: '#3aa6d8', roughness: 0.1 }),
      name: new T.MeshBasicMaterial({ map: text('112', '#dc3a28'), transparent: true, polygonOffset: true, polygonOffsetFactor: -4 }),
      rain: new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTime: surfaceTime, uK: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; vec3 p = position; p.xz *= 0.35 + (1.0 - uv.y) * 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }', fragmentShader: 'varying vec2 v; uniform float uTime, uK; float h(float n){ return fract(sin(n * 91.7) * 4375.5); } void main(){ float c = floor(v.x * 46.0), s = h(c); float y = fract(v.y * (2.0 + s) + uTime * (2.4 + s)); float a = smoothstep(0.55, 1.0, y) * smoothstep(0.0, 0.5, 1.0 - abs(fract(v.x * 46.0) - 0.5) * 2.0) * uK; float front = step(1.0 - v.y, uK * 1.4); gl_FragColor = vec4(vec3(0.72, 0.9, 1.0), a * front * 0.8); }' }),
    }),
    [],
  );
  useEffect(() => dead(m), [m]);
  const s = useRef({ rope: 0, pail: 0 });
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      p = g.current,
      h = p.heli,
      t = clock.elapsedTime,
      on = p.mode === 'heli',
      r = root.current!,
      e = p.mode === 'sail' ? p.boat : p.mode === 'fly' && p.plane ? p.plane : p.feet;
    r.visible = Math.hypot(e.x - h.x, e.z - h.z) < 700;
    if (!r.visible) return;
    if (!on) {
      h.rotor = damp(h.rotor, 0, 0.7, dt);
      h.spin += dt * h.rotor * 30;
    }
    r.position.set(h.x, h.y + (h.landed ? 0 : Math.sin(t * 1.7) * 0.12), h.z);
    r.rotation.set(h.pitch, h.yaw, -h.roll, 'YXZ');
    const fast = h.rotor > 0.7;
    rotor.current!.rotation.y = h.spin;
    rotor.current!.children.forEach((b) => (b.visible = !fast));
    disc.current!.visible = h.rotor > 0.45;
    m.blur.opacity = 0.05 + h.rotor * 0.13;
    back.current!.rotation.x = h.spin * 1.7;
    stick.current!.rotation.set(clamp(h.pitch * 1.2, -0.25, 0.25), 0, clamp(-h.roll * 1.1, -0.25, 0.25));
    who.current!.visible = on;
    if (on) animate(rig, { speed: 0, grounded: true, vy: 0, turn: h.turn * 0.6, land: 0, push: 0, act: p.cheer > 0 ? 'cheer' : 'none', lookY: h.turn * 0.9, lookX: p.winch ? 0.4 : 0, vx: 0, vz: 0, yaw: h.yaw, ride: 'kotxe', hands: { L: inBody([-0.26, 1.1 + clamp(h.pitch, -0.2, 0.2) * -0.2, 1.06], heliSeat, 0.8), R: inBody([0.02 + stick.current!.rotation.z * -0.5, 1.22, 1.2 + stick.current!.rotation.x * 0.5], heliSeat, 0.8) }, across: 0.2 }, dt, t);
    // The rope goes down, holds somebody and comes back.
    const w = p.winch,
      q = s.current,
      long = w ? Math.max(1, p.over >= 0 || w ? h.y - groundBelow(p) : 0) : 0;
    let l = 0;
    if (w) l = w.t < 1.3 ? smoothstep(w.t, 0, 1.3) * long : (1 - smoothstep(w.t, 1.7, 4)) * long;
    q.rope = w ? l : damp(q.rope, 0, 8, dt);
    rope.current!.visible = q.rope > 0.05;
    rope.current!.scale.y = q.rope + 1.4;
    rope.current!.position.y = 1.85 - (q.rope + 1.4) / 2;
    hung.current!.visible = !!w && w.t > 1.5;
    hung.current!.position.y = 1.85 - (q.rope + 1.4) - 0.55;
    // Bucket for the fire
    const douse = p.step?.job.do === 'douse' && on;
    q.pail = damp(q.pail, douse && !h.landed ? 1 : 0, 2, dt);
    pail.current!.visible = q.pail > 0.02;
    pail.current!.scale.setScalar(Math.max(0.001, q.pail));
    pail.current!.rotation.set(-h.pitch + clamp(h.v * 0.012, -0.3, 0.4), 0, h.roll);
    wet.current!.visible = p.water;
    m.rain.uniforms.uK.value = p.drop ? clamp(p.drop.t * 1.6, 0, 1) * (1 - smoothstep(p.drop.t, 1.5, 2.4)) : 0;
    rain.current!.visible = !!p.drop;
    if (p.drop) {
      const fall = Math.max(4, h.y - p.drop.y - 4);
      rain.current!.scale.set(1, fall, 1);
      rain.current!.position.y = -4.4 - fall / 2;
    }
  });
  return (
    <group ref={root}>
      <mesh geometry={c.body} material={m.red} castShadow receiveShadow />
      <mesh geometry={c.chin} material={m.white} castShadow />
      <mesh geometry={c.nose} material={m.glass} renderOrder={4} />
      <mesh geometry={c.hump} material={m.white} castShadow />
      <mesh geometry={c.boom} material={m.red} castShadow />
      <mesh geometry={c.fin} material={m.white} position={[0, 1.72, -5.2]} castShadow />
      <mesh material={m.white} position={[0, 1.62, -4.4]} castShadow>
        <boxGeometry args={[1.7, 0.06, 0.42]} />
      </mesh>
      <mesh geometry={c.skids} material={m.metal} castShadow />
      {/* A white belt, windows and the number everybody should know */}
      {[-1, 1].map((d) => (
        <group key={d}>
          <mesh geometry={c.pane} material={m.dark} position={[d * 0.955, 1.6, -0.3]} rotation-y={(d * Math.PI) / 2} rotation-order="YXZ" rotation-x={-0.17} />
          <mesh geometry={c.belt} material={m.white} position={[d * 0.93, 0.98, -0.2]} rotation-y={(d * Math.PI) / 2} rotation-order="YXZ" rotation-x={0.12} />
          <mesh material={m.name} position={[d * 0.982, 0.98, -0.2]} rotation-y={(d * Math.PI) / 2} rotation-order="YXZ" rotation-x={0.12}>
            <planeGeometry args={[0.96, 0.48]} />
          </mesh>
          <mesh material={m.metal} position={[d * 0.42, 2.24, -1.05]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.13, 0.15, 0.5, 14]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.38, 1.35]}>
        <sphereGeometry args={[0.1, 14, 10]} />
        <meshStandardMaterial color="#fff8dc" emissive="#fff0b0" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0, 2.78, -5.55]}>
        <sphereGeometry args={[0.07, 12, 8]} />
        <meshStandardMaterial color="#ff5a4a" emissive="#ff2a1a" emissiveIntensity={2} />
      </mesh>
      <mesh material={m.dark} position={[0, 1.06, 1.18]} scale={[0.6, 0.2, 0.2]}>
        <sphereGeometry args={[1, 18, 10]} />
      </mesh>
      {/* Stick between the knees and lever at the left */}
      <group ref={stick} position={[0.02, 0.66, 1.2]}>
        <mesh material={m.metal} position-y={0.24}>
          <cylinderGeometry args={[0.014, 0.018, 0.5, 10]} />
        </mesh>
        <mesh material={m.dark} position-y={0.54}>
          <capsuleGeometry args={[0.03, 0.12, 6, 12]} />
        </mesh>
      </group>
      <mesh material={m.metal} position={[-0.26, 0.92, 0.94]} rotation-x={0.6}>
        <cylinderGeometry args={[0.013, 0.013, 0.42, 10]} />
      </mesh>
      <mesh material={m.dark} position={[-0.26, 1.1, 1.06]} rotation-x={0.6}>
        <capsuleGeometry args={[0.028, 0.1, 6, 12]} />
      </mesh>
      <group ref={who} position={[...heliSeat]} scale={0.8}>
        <HeroBody avatar={avatar} mats={mats} rig={rig} gear={false} />
      </group>
      {/* Main rotor */}
      <mesh material={m.metal} position={[0, 2.62, -0.35]}>
        <cylinderGeometry args={[0.07, 0.1, 0.5, 12]} />
      </mesh>
      <group position={[0, 2.88, -0.35]}>
        <mesh material={m.dark}>
          <cylinderGeometry args={[0.2, 0.24, 0.12, 18]} />
        </mesh>
        <group ref={rotor}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} geometry={c.blade} material={m.dark} rotation-y={(i * Math.PI) / 2} castShadow />
          ))}
        </group>
        <mesh ref={disc} material={m.blur} rotation-x={-Math.PI / 2} renderOrder={5}>
          <ringGeometry args={[0.4, 4.75, 48]} />
        </mesh>
      </group>
      <group position={[0.16, 1.95, -5.42]}>
        <group ref={back}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} geometry={c.small} material={m.dark} rotation={[(i * Math.PI * 2) / 3, Math.PI / 2, 0]} />
          ))}
        </group>
        <mesh material={m.blur} rotation-y={Math.PI / 2} renderOrder={5}>
          <circleGeometry args={[0.72, 28]} />
        </mesh>
      </group>
      {/* Winch arm over the open door */}
      <mesh material={m.metal} position={[1.12, 2.02, 0.2]} rotation-z={Math.PI / 2} castShadow>
        <capsuleGeometry args={[0.07, 0.8, 4, 10]} />
      </mesh>
      <group position={[1.5, 0, 0.2]}>
        <mesh ref={rope} material={m.dark}>
          <cylinderGeometry args={[0.022, 0.022, 1, 6]} />
        </mesh>
        <group ref={hung} visible={false}>
          <Rescued color="#e8412f" />
        </group>
      </group>
      <group ref={pail} position={[0, 0.4, 0]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} material={m.dark} position={[Math.cos(i * 2.094) * 0.3, -1.7, Math.sin(i * 2.094) * 0.3]} rotation={[Math.sin(i * 2.094) * -0.17, 0, Math.cos(i * 2.094) * 0.17]}>
            <cylinderGeometry args={[0.014, 0.014, 3.4, 5]} />
          </mesh>
        ))}
        <mesh material={m.orange} position={[0, -4.0, 0]} castShadow>
          <cylinderGeometry args={[0.68, 0.5, 1.15, 26, 1, true]} />
        </mesh>
        <mesh material={m.orange} position={[0, -4.56, 0]}>
          <circleGeometry args={[0.5, 24]} />
        </mesh>
        <mesh ref={wet} material={m.water} position={[0, -3.58, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.65, 26]} />
        </mesh>
      </group>
      <mesh ref={rain} material={m.rain} visible={false} renderOrder={7}>
        <cylinderGeometry args={[4.4, 4.4, 1, 40, 1, true]} />
      </mesh>
    </group>
  );
}
import { groundAt, ledges } from '../land';
const groundBelow = (p: Play) => {
  const l = p.winch ? ledges[p.winch.at] : null;
  return l ? l.y : Math.max(0, groundAt(p.heli.x, p.heli.z));
};

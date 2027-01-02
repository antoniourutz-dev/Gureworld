import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { surfaceTime } from '../../world/Finish';
import { laneAt, laneWide } from '../craft';
import { finds } from '../finds';
import { groundAt, hash, ledges, metres } from '../land';
import { out } from '../towns';
import type { Play } from '../store';
import { hikers, smokeColors } from './Craft';
import { ringColors } from './Life';
import { Kit, stuffMaterial } from './kit';
import { shell } from '../../world/shapes';

type G = RefObject<Play>;
const { damp, clamp, smoothstep } = T.MathUtils;
const eye = (g: Play) => (g.mode === 'fly' && g.plane ? g.plane : g.mode === 'drive' ? g.car : g.mode === 'sail' ? g.boat : g.mode === 'heli' ? g.heli : g.mode === 'vela' && g.vela ? g.vela.boat : g.feet);
const label = (w: string, ring: string) => {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 160;
  const x = c.getContext('2d')!;
  x.fillStyle = '#10283dee';
  x.beginPath();
  x.roundRect(8, 8, 624, 144, 58);
  x.fill();
  x.strokeStyle = ring;
  x.lineWidth = 13;
  x.stroke();
  x.fillStyle = '#fffaf0';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = '700 82px Fredoka, Nunito, sans-serif';
  x.fillText(w, 320, 84, 550);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
};

// ---- Channels ----
/** Buoys in the colours of the answers. The sailor goes between two of the same colour. */
export function Channels({ g, words }: { g: G; words: string[] | null }) {
  const root = useRef<T.Group>(null),
    floats = useRef<(T.Group | null)[]>([]),
    tagRef = useRef<(T.Sprite | null)[]>([]);
  const buoy = useMemo(() => {
    const k = new Kit();
    k.cyl(0.95, 1.05, 0.55, 0, -0.3, 0, '#26303c', 'metal', 20);
    k.cyl(0.85, 0.62, 1.1, 0, 0.25, 0, '#ffffff', 'plain', 20);
    for (let i = 0; i < 4; i++) k.at(0, 1.3, 0, (i * Math.PI) / 2).box(0.06, 1.5, 0.06, 0.36, 0, 0.36, '#5b6772', 'metal').end();
    k.cyl(0.52, 0.52, 0.07, 0, 2.78, 0, '#26303c', 'metal', 16);
    return k.build();
  }, []);
  const tags = useMemo(() => words?.map((w, i) => label(w, ringColors[i])) ?? [], [words]);
  useEffect(() => () => tags.forEach((t) => t.dispose()), [tags]);
  useEffect(() => () => buoy.dispose(), [buoy]);
  useFrame(({ clock }) => {
    const p = g.current,
      l = p.mode === 'sail' ? p.lanes[p.laneAt] : undefined,
      r = root.current!,
      t = clock.elapsedTime;
    r.visible = !!l;
    if (!l) return;
    for (let i = 0; i < 3; i++) {
      const c = laneAt(l, i),
        on = p.pick === i;
      for (const s of [0, 1]) {
        const e = floats.current[i * 2 + s];
        if (!e) continue;
        const o = (laneWide / 2 - 1.7) * (s ? -1 : 1);
        e.position.set(c.x + l.dz * o, Math.sin(t * 1.3 + i * 2 + s) * 0.14, c.z - l.dx * o);
        e.rotation.set(Math.sin(t * 0.9 + i) * 0.07, 0, Math.sin(t * 1.1 + s * 2 + i) * 0.08);
        e.scale.setScalar(damp(e.scale.x, on ? 1.5 : 1.15, 6, 0.016));
      }
      const q = tagRef.current[i];
      if (q) {
        const d = Math.hypot(p.boat.x - c.x, p.boat.z - c.z),
          k = clamp(d / 70, 0.5, 2.1);
        q.visible = !!tags[i] && p.open;
        q.position.set(c.x, 5.4 + k * 1.6, c.z);
        q.scale.set(10.5 * k * (on ? 1.15 : 1), 2.62 * k * (on ? 1.15 : 1), 1);
      }
    }
  });
  return (
    <group ref={root} visible={false}>
      {[0, 1, 2].map((i) =>
        [0, 1].map((s) => (
          <group key={i + '.' + s} ref={(e) => void (floats.current[i * 2 + s] = e)}>
            <mesh geometry={buoy} material={stuffMaterial()} castShadow />
            <mesh position={[0, 0.8, 0]}>
              <cylinderGeometry args={[0.7, 0.8, 0.5, 20]} />
              <meshStandardMaterial color={ringColors[i]} roughness={0.4} />
            </mesh>
            <mesh position={[0, 3.12, 0]}>
              <sphereGeometry args={[0.42, 18, 12]} />
              <meshStandardMaterial color={ringColors[i]} emissive={ringColors[i]} emissiveIntensity={0.9} />
            </mesh>
          </group>
        )),
      )}
      {[0, 1, 2].map((i) => (
        <sprite key={'t' + i} ref={(e) => void (tagRef.current[i] = e)} renderOrder={8} visible={false}>
          <spriteMaterial map={tags[i] ?? null} depthTest={false} fog={false} />
        </sprite>
      ))}
    </group>
  );
}

// ---- Rubbish ----
export function Litter({ g }: { g: G }) {
  const refs = useRef<(T.Group | null)[]>([]),
    root = useRef<T.Group>(null);
  const things = useMemo(() => {
    const make = [
      (k: Kit) => k.cyl(0.24, 0.24, 0.75, 0, 0, 0, '#9fe0f2').cyl(0.24, 0.09, 0.22, 0, 0.75, 0, '#9fe0f2').cyl(0.1, 0.1, 0.12, 0, 0.97, 0, '#2f7fd0'),
      (k: Kit) => k.box(0.95, 0.55, 0.75, 0, -0.2, 0, '#b98a55', 'planks'),
      (k: Kit) => k.cyl(0.26, 0.26, 0.56, 0, 0, 0, '#d8402f', 'metal').cyl(0.27, 0.27, 0.05, 0, 0.55, 0, '#d5dce0', 'metal'),
      (k: Kit) => k.ball(0.5, 0, 0.05, 0, '#fdfdfd', 'snow', [1.2, 0.62, 0.95], 9).ball(0.2, 0.36, 0.3, 0, '#e8432f', 'plain', [0.5, 1.2, 0.3], 7),
      (k: Kit) => k.cyl(0.22, 0.22, 0.6, 0, 0, 0, '#3f9d5a', 'glass').cyl(0.22, 0.08, 0.3, 0, 0.6, 0, '#3f9d5a', 'glass').cyl(0.08, 0.08, 0.26, 0, 0.9, 0, '#3f9d5a', 'glass'),
      (k: Kit) => k.box(0.9, 0.1, 0.66, 0, 0.02, 0, '#f1ead8').box(0.86, 0.08, 0.6, 0.06, 0.12, 0.05, '#fdfaf0'),
    ];
    return make.map((f) => {
      const k = new Kit();
      f(k);
      return k.build();
    });
  }, []);
  useEffect(() => () => things.forEach((t) => t.dispose()), [things]);
  useFrame(({ clock }) => {
    const p = g.current,
      t = clock.elapsedTime,
      on = p.step?.job.do === 'clean';
    root.current!.visible = on;
    if (!on) return;
    p.floats.forEach((f, i) => {
      const e = refs.current[i];
      if (!e) return;
      // Picked up: it jumps on board and is gone.
      const goal = f.got ? 0 : 1.7;
      e.scale.setScalar(damp(e.scale.x, goal, f.got ? 7 : 4, 0.016));
      e.visible = e.scale.x > 0.05;
      e.position.set(f.x + (f.got ? (p.boat.x - f.x) * (1 - e.scale.x / 1.7) : 0), 0.05 + Math.sin(t * 1.4 + i * 1.7) * 0.13 + (f.got ? Math.sin((1 - e.scale.x / 1.7) * Math.PI) * 3 : 0), f.z + (f.got ? (p.boat.z - f.z) * (1 - e.scale.x / 1.7) : 0));
      e.rotation.set(0.9 + Math.sin(t + i) * 0.25, i + t * 0.14, Math.sin(t * 1.2 + i) * 0.3);
      e.parent!.children[i * 2 + 1].position.set(f.x, 3.4 + Math.sin(t * 2.6 + i) * 0.3, f.z);
      e.parent!.children[i * 2 + 1].visible = !f.got;
    });
  });
  return (
    <group ref={root} visible={false}>
      {things.flatMap((x, i) => [
        <group key={i} ref={(e) => void (refs.current[i] = e)} scale={1.7}>
          <mesh geometry={x} material={stuffMaterial()} castShadow />
        </group>,
        <mesh key={'m' + i} rotation-x={Math.PI}>
          <coneGeometry args={[0.55, 1, 4]} />
          <meshStandardMaterial color="#ffc21f" emissive="#ff9d1f" emissiveIntensity={0.7} />
        </mesh>,
      ])}
    </group>
  );
}

// ---- Whales ----
let whaleShape: T.BufferGeometry | null = null;
/** A humpback: long fins, a small hump, pleats under the chin and a tail with two lobes. */
function whale() {
  if (whaleShape) return whaleShape;
  const body = shell([
    { z: -7.2, w: 0.12, y0: -0.16, y1: 0.2, p: 2 },
    { z: -5.6, w: 0.34, y0: -0.42, y1: 0.46, p: 2 },
    { z: -3.4, w: 0.92, y0: -0.95, y1: 0.86, p: 2.1 },
    { z: -0.6, w: 1.55, y0: -1.5, y1: 1.18, p: 2.2 },
    { z: 2.2, w: 1.72, y0: -1.72, y1: 1.16, p: 2.3 },
    { z: 4.6, w: 1.32, y0: -1.36, y1: 0.82, p: 2.3 },
    { z: 6.3, w: 0.74, y0: -0.72, y1: 0.46, p: 2.2 },
    { z: 7.0, w: 0.25, y0: -0.22, y1: 0.22, p: 2 },
  ], 40, 9);
  const leaf = (pts: [number, number][], thick: number) => {
    const s = new T.Shape();
    s.moveTo(...pts[0]);
    s.splineThru([...pts.slice(1), pts[0]].map(([x, y]) => new T.Vector2(x, y)));
    const e = new T.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.07, bevelSegments: 3, curveSegments: 5 });
    return e.translate(0, 0, -thick / 2).rotateX(Math.PI / 2);
  };
  const parts: T.BufferGeometry[] = [body];
  for (const s of [-1, 1]) {
    // Tail
    const f = leaf([[0, 0.7], [s * 1.2, 0.25], [s * 2.75, -0.75], [s * 1.5, -0.72], [s * 0.35, -0.42], [0, -0.1]], 0.05);
    f.translate(0, 0.02, -7.3);
    parts.push(f);
    // Long front fins
    const a = leaf([[0, 0.55], [s * 1.5, 0.3], [s * 3.9, -1.5], [s * 3.6, -1.75], [s * 1.6, -0.75], [0, -0.55]], 0.09);
    a.rotateZ(s * -0.5).translate(s * 1.42, -0.75, 2.6);
    parts.push(a);
  }
  const hump = new T.SphereGeometry(1, 16, 10).scale(0.13, 0.42, 0.75).translate(0, 0.98, -2.2);
  parts.push(hump);
  const flat = parts.map((x) => {
    const q = x.index ? x.toNonIndexed() : x;
    for (const n of Object.keys(q.attributes)) if (n !== 'position' && n !== 'normal') q.deleteAttribute(n);
    return q;
  });
  const g = mergeGeometries(flat)!,
    p = g.getAttribute('position'),
    n = g.getAttribute('normal'),
    c = new T.Color(),
    col: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      spots = hash(Math.round(x * 2.2) + 50, Math.round(z * 2.2) * 7 + Math.round(y * 2));
    const pale = smoothstep(-(y + 0.25 + Math.max(0, -z) * 0.05), 0, 0.35) * (Math.abs(x) < 1.75 ? 1 : 0) + (Math.abs(x) > 2.1 && n.getY(i) < 0 ? 0.9 : 0);
    c.set('#2f4657').lerp(new T.Color('#dfe6e4'), clamp(pale, 0, 0.92));
    // Folds under the chin
    if (y < -0.35 && z > 0.4 && Math.abs(x) < 1.7) c.multiplyScalar(0.8 + 0.2 * Math.sign(Math.sin(x * 15)));
    if (spots > 0.93 && Math.abs(z) > 3) c.lerp(new T.Color('#c9d2d4'), 0.4);
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  return (whaleShape = g);
}
const skinOf = () => {
  const u = { uSwim: { value: 0 }, uAmp: { value: 1 } },
    m = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uSwim = u.uSwim;
    s.uniforms.uAmp = u.uAmp;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uSwim, uAmp;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      { float back = smoothstep(2.0, -7.5, position.z); transformed.y += sin(uSwim + position.z * 0.32) * back * back * 1.5 * uAmp; float fin = smoothstep(1.7, 4.8, abs(position.x)) * step(0.0, position.z); transformed.y += sin(uSwim * 0.5 + 0.6) * fin * 0.8; }`,
    );
  };
  return { m, u };
};
function Spout({ go }: { go: RefObject<number> }) {
  const n = 26,
    ref = useRef<T.Points>(null);
  const [geo, mat] = useMemo(() => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => hash(i, 5) - 0.5), 3));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 9 } }, vertexShader: 'uniform float uT; varying float a; void main(){ float d = position.y + 0.5; float t = clamp(uT * 1.1 - d * 0.5, 0.0, 1.0); vec3 p = vec3(position.x * (0.2 + t * 2.4), 0.8 + sin(t * 2.6) * (2.6 + d * 1.6), position.z * (0.2 + t * 2.4)); a = step(0.001, t) * (1.0 - t); vec4 v = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = 620.0 / -v.z; }', fragmentShader: 'varying float a; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0), (1.0 - smoothstep(0.2, 1.0, d)) * a * 0.55); }' });
    return [g, m] as const;
  }, []);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  useFrame(() => {
    mat.uniforms.uT.value = go.current;
    ref.current!.visible = go.current < 1.6;
  });
  return <points ref={ref} geometry={geo} material={mat} position={[0, 0.4, 4.2]} frustumCulled={false} renderOrder={6} />;
}
/** The calf and its mother: alone, behind the boat, and leaping together. */
export function Whales({ g }: { g: G }) {
  const calf = useRef<T.Group>(null),
    mother = useRef<T.Group>(null),
    puffA = useRef(9),
    puffB = useRef(9),
    home = useRef(0),
    spot = useRef({ x: 0, z: 0, yaw: 0 });
  const skins = useMemo(() => [skinOf(), skinOf()], []);
  useEffect(() => () => skins.forEach((s) => s.m.dispose()), [skins]);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      p = g.current,
      c = p.calf,
      t = clock.elapsedTime,
      a = calf.current!,
      b = mother.current!;
    puffA.current += dt;
    puffB.current += dt;
    if (puffA.current > 7) puffA.current = 0;
    if (puffB.current > 9) puffB.current = 0;
    a.visible = c.mode !== 'away';
    b.visible = c.mode === 'follow' || c.mode === 'home';
    if (c.mode === 'home' && !home.current) spot.current = { x: p.boat.x + Math.sin(p.boat.yaw) * 34, z: p.boat.z + Math.cos(p.boat.yaw) * 34, yaw: p.boat.yaw + 1.35 };
    home.current = c.mode === 'home' ? home.current + dt : 0;
    const swim = (o: T.Group, u: (typeof skins)[0]['u'], x: number, z: number, yaw: number, v: number, s: number, deep: number) => {
      u.uSwim.value += dt * (1.6 + v * 0.35);
      u.uAmp.value = 0.6 + Math.min(1, v / 9) * 0.5;
      const roll = Math.sin(t * 0.55 + s) * 0.5;
      o.position.set(x, deep + roll * s * 0.9, z);
      o.rotation.set(-Math.cos(t * 0.55 + s) * 0.09, yaw, 0, 'YXZ');
      o.scale.setScalar(s);
    };
    // Out of the water and back in a splash
    const leap = (o: T.Group, k: number, s: number, x: number, z: number, yaw: number) => {
      const y = k < 1 ? Math.sin(k * Math.PI) : 0;
      o.position.set(x + Math.sin(yaw) * k * 12, -1.6 * s + y * 10 * s, z + Math.cos(yaw) * k * 12);
      o.rotation.set(-(0.95 - k * 1.9), yaw, k * 1.6, 'YXZ');
      o.scale.setScalar(s);
    };
    const mx = out.mother.x,
      mz = out.mother.z,
      ang = t * 0.12,
      my = Math.atan2(-Math.sin(ang), Math.cos(ang));
    if (c.mode === 'alone') {
      // It circles from afar, and comes close when it hears its own song.
      const q = p.boat,
        s = Math.sin(q.yaw),
        k = Math.cos(q.yaw),
        near = p.busy && Math.hypot(q.x - c.x, q.z - c.z) < 60,
        gx = near ? q.x + s * 12.5 + k * 5.5 : out.song.x + Math.cos(t * 0.2) * 9,
        gz = near ? q.z + k * 12.5 - s * 5.5 : out.song.z + Math.sin(t * 0.2) * 9,
        d = Math.hypot(gx - c.x, gz - c.z);
      c.v = damp(c.v, Math.min(8, d * 0.8), 1.5, dt);
      const to = d > 1.2 ? Math.atan2(gx - c.x, gz - c.z) : q.yaw + 0.5;
      c.yaw += Math.atan2(Math.sin(to - c.yaw), Math.cos(to - c.yaw)) * Math.min(1, dt * 1.8);
      c.x += Math.sin(c.yaw) * c.v * dt;
      c.z += Math.cos(c.yaw) * c.v * dt;
      swim(a, skins[0].u, c.x, c.z, c.yaw, c.v + 1, 0.46, -0.06);
    }
    if (c.mode === 'follow') {
      swim(a, skins[0].u, c.x, c.z, c.yaw, c.v, 0.46, -0.04);
      swim(b, skins[1].u, mx + Math.cos(ang) * 16, mz + Math.sin(ang) * 16, my, 4, 1, -0.45);
    }
    if (c.mode === 'home') {
      const k = (home.current % 5.2) / 1.9,
        { x, z, yaw } = spot.current,
        s = Math.sin(yaw - 1.35),
        q = Math.cos(yaw - 1.35);
      if (k < 1) leap(b, k, 1, x - 8, z, yaw);
      else swim(b, skins[1].u, x + 4, z, yaw, 4, 1, -0.55);
      if (k > 0.35 && k < 1.35) leap(a, k - 0.35, 0.46, x - s * 9, z - q * 9, yaw);
      else swim(a, skins[0].u, x - s * 8, z - q * 8, yaw, 4, 0.46, -0.1);
    }
  });
  return (
    <>
      <group ref={calf} visible={false}>
        <mesh geometry={whale()} material={skins[0].m} castShadow frustumCulled={false} />
        <Eyes />
        <Spout go={puffA} />
      </group>
      <group ref={mother} visible={false}>
        <mesh geometry={whale()} material={skins[1].m} castShadow frustumCulled={false} />
        <Eyes />
        <Spout go={puffB} />
      </group>
    </>
  );
}
const Eyes = () => (
  <>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 1.47, -0.12, 4.05]} scale={[0.5, 1, 1]}>
        <mesh>
          <sphereGeometry args={[0.2, 16, 12]} />
          <meshStandardMaterial color="#10181f" roughness={0.08} />
        </mesh>
        <mesh position={[s * 0.17, 0.08, 0.06]}>
          <sphereGeometry args={[0.055, 10, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    ))}
  </>
);

// ---- Smoke, people on the ledges, and fire ----
const puffs = 34;
const puffShape = () => {
  const g = new T.InstancedBufferGeometry(),
    p = new T.PlaneGeometry(2, 2);
  g.index = p.index;
  g.setAttribute('position', p.getAttribute('position'));
  const seed = Array.from({ length: puffs }, (_, i) => (i + 0.5) / puffs);
  g.setAttribute('aSeed', new T.InstancedBufferAttribute(new Float32Array(seed), 1));
  g.instanceCount = puffs;
  return g;
};
const smoke = (color: string, tall: number, wide: number, thick: number) =>
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: surfaceTime, uColor: { value: new T.Color(color) }, uOn: { value: 1 } },
    vertexShader: `attribute float aSeed; uniform float uTime, uOn; varying vec2 v; varying float a;
      void main(){ v = position.xy; float t = fract(uTime * 0.13 + aSeed); vec3 c = vec3(sin(aSeed * 40.0 + t * 4.0) * ${(wide * 0.5).toFixed(1)} + t * t * ${(tall * 0.3).toFixed(1)}, t * ${tall.toFixed(1)}, cos(aSeed * 31.0 + t * 3.0) * ${(wide * 0.4).toFixed(1)});
        a = smoothstep(0.0, 0.08, t) * (1.0 - t) * uOn; vec4 m = modelViewMatrix * vec4(c, 1.0); m.xy += position.xy * (${(wide * 0.5).toFixed(1)} + t * ${wide.toFixed(1)}); gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform vec3 uColor; varying vec2 v; varying float a; void main(){ float d = 1.0 - smoothstep(0.0, 1.0, length(v)); gl_FragColor = vec4(uColor, d * d * a * ${thick.toFixed(2)});
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
/** Three signals of smoke in the mountain. The height of each one is written on it. */
export function Signals({ g, on }: { g: G; on: boolean }) {
  const refs = useRef<(T.Group | null)[]>([]),
    tagRef = useRef<(T.Sprite | null)[]>([]),
    waving = useRef<(T.Group | null)[]>([]);
  const kit = useMemo(() => ({ geo: puffShape(), mats: smokeColors.map((c) => smoke(c, 34, 4.2, 0.62)), tags: ledges.map((l) => smokeColors.map((c) => label(`${metres(l.y)} m`, c))) }), []);
  useEffect(() => () => (kit.geo.dispose(), kit.mats.forEach((m) => m.dispose()), kit.tags.flat().forEach((t) => t.dispose())), [kit]);
  useFrame(({ clock }) => {
    const p = g.current,
      t = clock.elapsedTime;
    for (let i = 0; i < 3; i++) {
      const e = refs.current[i],
        l = p.places[i];
      if (!e) continue;
      const show = on && l !== undefined && p.mode === 'heli' && p.step?.job.do === 'rescue';
      e.visible = show;
      const tag = tagRef.current[i];
      if (tag) tag.visible = show && !(p.winch || Math.hypot(p.heli.x - ledges[l]?.x, p.heli.z - ledges[l]?.z) < 26);
      if (!show) continue;
      const s = ledges[l];
      e.position.set(s.x, s.y, s.z);
      const d = Math.hypot(p.heli.x - s.x, p.heli.y - s.y, p.heli.z - s.z),
        k = clamp(d / 75, 0.32, 3.4);
      tag!.position.set(s.x, s.y + 8 + k * 3.4, s.z);
      tag!.scale.set(12 * k, 3 * k, 1);
      const m = (tag!.material as T.SpriteMaterial);
      if (m.map !== kit.tags[l][i]) {
        m.map = kit.tags[l][i];
        m.needsUpdate = true;
      }
      const who = waving.current[i]!;
      who.visible = i === p.right && !(p.winch?.at === l && p.winch.t > 1.5) && d < 75;
      who.rotation.y = Math.atan2(p.heli.x - s.x, p.heli.z - s.z);
      who.position.y = Math.abs(Math.sin(t * 4 + i)) * 0.14;
      (who.children[0] as T.Group).children.forEach((a, j) => (a.rotation.z = (j ? -1 : 1) * (2.5 + Math.sin(t * 9 + i) * 0.35)));
    }
  });
  return (
    <>
      {smokeColors.map((c, i) => (
        <group key={c} ref={(e) => void (refs.current[i] = e)} visible={false}>
          <mesh geometry={kit.geo} material={kit.mats[i]} position={[3.4, 0.2, 1]} frustumCulled={false} renderOrder={6} />
          <mesh position={[3.4, 0.16, 1]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.1, 0.1, 0.5, 10]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.7} />
          </mesh>
          {/* Tent and somebody who waves */}
          <mesh position={[-2.8, 0.75, -1.6]} rotation-y={0.6} castShadow>
            <coneGeometry args={[1.7, 1.7, 4]} />
            <meshStandardMaterial color={hikers[(i + 2) % 5]} roughness={0.85} flatShading />
          </mesh>
          <group ref={(e) => void (waving.current[i] = e)}>
            <group position={[0, 0.92, 0]}>
              {[-1, 1].map((s) => (
                <group key={s} position={[s * 0.17, 0, 0]}>
                  <mesh position={[0, -0.2, 0]}>
                    <capsuleGeometry args={[0.05, 0.32, 4, 8]} />
                    <meshStandardMaterial color={hikers[i]} roughness={0.85} />
                  </mesh>
                </group>
              ))}
            </group>
            <mesh position={[0, 0.68, 0]} castShadow>
              <capsuleGeometry args={[0.17, 0.36, 6, 12]} />
              <meshStandardMaterial color={hikers[i]} roughness={0.85} />
            </mesh>
            <mesh position={[0, 1.16, 0]} castShadow>
              <sphereGeometry args={[0.17, 16, 12]} />
              <meshStandardMaterial color="#f0c9a4" roughness={0.7} />
            </mesh>
            <mesh position={[0, 1.2, -0.01]}>
              <sphereGeometry args={[0.182, 16, 9, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#2f7fd0" roughness={0.95} />
            </mesh>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.09, 0.24, 0]}>
                <capsuleGeometry args={[0.07, 0.34, 4, 8]} />
                <meshStandardMaterial color="#2c3440" roughness={0.9} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
      {[0, 1, 2].map((i) => (
        <sprite key={i} ref={(e) => void (tagRef.current[i] = e)} renderOrder={8} visible={false}>
          <spriteMaterial depthTest={false} fog={false} />
        </sprite>
      ))}
    </>
  );
}
const flame = () =>
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { uTime: surfaceTime, uOn: { value: 1 } },
    vertexShader: `attribute float aSeed; uniform float uTime, uOn; varying vec2 v; varying float a;
      void main(){ v = position.xy; float t = fract(uTime * 0.75 + aSeed * 3.1); float r = 2.6 * sqrt(fract(aSeed * 7.3)); vec3 c = vec3(cos(aSeed * 44.0) * r * (1.0 - t * 0.6), t * 6.4 * uOn, sin(aSeed * 44.0) * r * (1.0 - t * 0.6)); a = smoothstep(0.0, 0.14, t) * (1.0 - t) * uOn;
        vec4 m = modelViewMatrix * vec4(c, 1.0); m.xy += position.xy * vec2(1.5, 2.3) * (1.0 - t * 0.55) * (0.3 + 0.7 * uOn); gl_Position = projectionMatrix * m; }`,
    fragmentShader: `varying vec2 v; varying float a; void main(){ float d = 1.0 - smoothstep(0.0, 1.0, length(v * vec2(1.0, 0.9 + v.y * 0.35))); vec3 c = mix(vec3(1.4, 0.18, 0.02), vec3(2.2, 1.35, 0.35), d); gl_FragColor = vec4(c * d * a * 1.5, d * a); }`,
  });
/** Fire in the woods: flames, light and a column of smoke that turns white when the water falls. */
export function Blazes({ g }: { g: G }) {
  const refs = useRef<(T.Group | null)[]>([]);
  const kit = useMemo(() => ({ geo: puffShape(), fire: [0, 1, 2].map(flame), dark: [0, 1, 2].map(() => smoke('#4a4542', 62, 9.5, 0.62)), steam: [0, 1, 2].map(() => smoke('#ffffff', 36, 9, 0.9)) }), []);
  useEffect(() => () => (kit.geo.dispose(), [...kit.fire, ...kit.dark, ...kit.steam].forEach((m) => m.dispose())), [kit]);
  const steam = useRef([0, 0, 0]);
  useFrame(({ clock }, raw) => {
    const p = g.current,
      dt = Math.min(raw, 0.05),
      t = clock.elapsedTime;
    p.fires.forEach((f, i) => {
      const e = refs.current[i];
      if (!e) return;
      const on = p.tale === 'summit' && p.burning;
      const s = steam.current;
      s[i] = damp(s[i], p.drop?.fire === i && p.drop.t > 1 ? 1 : 0, p.drop?.fire === i ? 4 : 0.35, dt);
      e.visible = on && (f.out < 1 || s[i] > 0.02);
      if (!e.visible) return;
      kit.fire[i].uniforms.uOn.value = 1 - f.out;
      kit.dark[i].uniforms.uOn.value = 1 - f.out;
      kit.steam[i].uniforms.uOn.value = s[i];
      (e.children[3] as T.PointLight).intensity = (1 - f.out) * (90 + Math.sin(t * 13 + i) * 22);
    });
  });
  return (
    <>
      {g.current.fires.map((f, i) => (
        <group key={i} ref={(e) => void (refs.current[i] = e)} position={[f.x, f.y, f.z]} visible={false}>
          <mesh geometry={kit.geo} material={kit.fire[i]} frustumCulled={false} renderOrder={6} />
          <mesh geometry={kit.geo} material={kit.dark[i]} position={[0, 4, 0]} frustumCulled={false} renderOrder={6} />
          <mesh geometry={kit.geo} material={kit.steam[i]} frustumCulled={false} renderOrder={7} />
          <pointLight color="#ff8a2a" distance={34} position={[0, 3, 0]} intensity={90} />
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.22, 0]} renderOrder={1}>
            <circleGeometry args={[4.4, 26]} />
            <meshBasicMaterial color="#1d1712" transparent opacity={0.55} depthWrite={false} polygonOffset polygonOffsetFactor={-6} polygonOffsetUnits={-6} />
          </mesh>
        </group>
      ))}
    </>
  );
}

// ---- What Kimu has seen ----
/** A little leaf of light over everything worth a look. It goes out once it is in the notebook. */
export function Marks({ g }: { g: G }) {
  const ref = useRef<T.InstancedMesh>(null),
    halo = useRef<T.InstancedMesh>(null);
  const geo = useMemo(() => {
    const s = new T.Shape();
    s.moveTo(0, -0.42);
    s.bezierCurveTo(0.42, -0.2, 0.4, 0.28, 0, 0.5);
    s.bezierCurveTo(-0.4, 0.28, -0.42, -0.2, 0, -0.42);
    return new T.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }).translate(0, 0, -0.04).scale(0.62, 0.62, 0.62);
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  const at = useMemo(() => finds.map((f) => ({ ...f, y: groundAt(f.x, f.z) + f.up })), []);
  useFrame(({ clock, camera }) => {
    const p = g.current,
      e = eye(p),
      t = clock.elapsedTime;
    at.forEach((f, i) => {
      const d = Math.hypot(e.x - f.x, e.z - f.z),
        on = !p.found.has(f.id) && d < 150 && !p.talk ? 1 : 0,
        s = on * clamp(d / 26, 1, 2.6);
      o.position.set(f.x, f.y + Math.sin(t * 2 + i) * 0.12, f.z);
      o.rotation.set(0, t * 1.4 + i, 0.25);
      o.scale.setScalar(s || 0.0001);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
      o.quaternion.copy(camera.quaternion);
      o.scale.setScalar((s || 0.0001) * (1 + Math.sin(t * 3 + i) * 0.12));
      o.updateMatrix();
      halo.current!.setMatrixAt(i, o.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    halo.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={ref} args={[geo, undefined, finds.length]} frustumCulled={false}>
        <meshStandardMaterial color="#4cd386" emissive="#2fdc7c" emissiveIntensity={0.75} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={halo} args={[undefined, undefined, finds.length]} frustumCulled={false} renderOrder={7}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial transparent depthWrite={false} blending={T.AdditiveBlending} vertexShader="varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }" fragmentShader="varying vec2 v; void main(){ float d = 1.0 - smoothstep(0.0, 1.0, length(v)); gl_FragColor = vec4(vec3(0.35, 1.0, 0.6) * d * d * 0.6, d * d * 0.6); }" />
      </instancedMesh>
    </>
  );
}
const o = new T.Object3D();

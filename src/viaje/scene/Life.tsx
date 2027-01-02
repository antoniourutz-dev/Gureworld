import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { animate, type Act } from '../../figure/rig';
import { surfaceTime } from '../../world/Finish';
import { HeroBody, useHeroMats, useHeroRig, type Look } from '../../world/HeroBody';
import type { AppLanguage } from '../../types/world';
import { groundAt, hash, roads, strips, villageIds, villages, yawOf, type VillageId } from '../land';
import { rings, ringR, wrap } from '../motion';
import { spotOf, spots, type SpotId } from '../towns';
import { names } from '../jobs';
import { people, type Who } from '../story';
import type { Play } from '../store';
import { Kit, stuffMaterial } from './kit';
import { Blob } from './Models';

type G = RefObject<Play>;
export const looks: Record<Exclude<Who, 'kimu'>, Look> = {
  nahia: { gender: 'chica', hairStyle: 'ponytail', hairColor: '#5b2e1c', jacketColor: '#2f5f8a', scarfColor: '#ffc21f', skinColor: '#e8b78f', headScale: 0.88, extra: 'goggles', lashes: true } as Look,
  itxaso: { gender: 'chica', hairStyle: 'bun', hairColor: '#8a8f96', jacketColor: '#f2c21f', scarfColor: '#2f6f9a', headScale: 0.88, lashes: true } as Look,
  mattin: { gender: 'chico', cut: 'overalls', bottom: 'jeans', legs: '#33507a', hairStyle: 'short', hairColor: '#7a7168', jacketColor: '#8a3a2c', scarfColor: '#f4eee0', headScale: 0.86, beard: true, hat: 'txapela' } as Look,
  edurne: { gender: 'chica', hairStyle: 'braids', hairColor: '#22242c', jacketColor: '#c8452f', scarfColor: '#ffffff', headScale: 0.88, hat: 'beanie', lashes: true } as Look,
  maren: { gender: 'chica', hairStyle: 'ponytail', hairColor: '#c2522a', jacketColor: '#1f7f8c', scarfColor: '#ffe08a', headScale: 0.88, lashes: true, hat: 'straw' } as Look,
  oier: { gender: 'chico', hairStyle: 'short', hairColor: '#2a1c14', jacketColor: '#dc3a28', scarfColor: '#ffffff', skinColor: '#d9a47c', headScale: 0.88, hat: 'rescue' } as Look,
  garazi: { gender: 'chica', hairStyle: 'bob', hairColor: '#d8a24a', jacketColor: '#ff6a2a', scarfColor: '#1f6fa8', headScale: 0.88, lashes: true } as Look,
  amets: { gender: 'chica', hairStyle: 'curly', hairColor: '#1c1512', jacketColor: '#f0ece2', scarfColor: '#ff7a3c', skinColor: '#8d5a3a', headScale: 0.88, glasses: true, lashes: true } as Look,
};
const strollers: Look[] = [
  { gender: 'chico', hairStyle: 'topcurls', hairColor: '#3a241a', jacketColor: '#3f9d5a', scarfColor: '#ffe08a', cut: 'tee', bottom: 'shorts', legs: '#23406f', shoes: 'sneakers' },
  { gender: 'chica', hairStyle: 'bob', hairColor: '#b5651d', jacketColor: '#a45ee0', scarfColor: '#8fe3ff', lashes: true },
  { gender: 'chico', hairStyle: 'surfer', hairColor: '#d8b06a', jacketColor: '#e8412f', scarfColor: '#ffffff', cut: 'shirt', print: 'waves', bottom: 'shorts', legs: '#f0e2c0', shoes: 'bare' },
  { gender: 'chica', hairStyle: 'long', hairColor: '#20222c', jacketColor: '#ffb21a', scarfColor: '#2f7fe6', skinColor: '#c98f64', lashes: true },
];
const eyeOf = (g: Play) => (g.mode === 'fly' && g.plane ? g.plane : g.mode === 'drive' ? g.car : g.mode === 'sail' ? g.boat : g.mode === 'heli' ? g.heli : g.mode === 'vela' && g.vela ? g.vela.boat : g.feet);

/** Exists only while the player is near enough to see it. */
function Near({ g, x, z, r, children }: { g: G; x: number; z: number; r: number; children: React.ReactNode }) {
  const [on, setOn] = useState(false),
    last = useRef(0);
  useFrame((_, dt) => {
    last.current += dt;
    if (last.current < 0.4) return;
    last.current = 0;
    const e = eyeOf(g.current),
      d = Math.hypot(e.x - x, e.z - z),
      want = d < (on ? r * 1.15 : r);
    if (want !== on) setOn(want);
  });
  return on ? <>{children}</> : null;
}
/** Somebody with a job, standing in one place and looking at who comes near. */
function Neighbour({ g, id, at }: { g: G; id: Exclude<Who, 'kimu'>; at: SpotId }) {
  const s = spotOf(at),
    mats = useHeroMats(looks[id]),
    rig = useHeroRig(),
    root = useRef<T.Group>(null),
    yaw = useRef(s.yaw);
  useFrame(({ clock }, dt) => {
    const p = g.current,
      e = eyeOf(p),
      d = Math.hypot(e.x - s.x, e.z - s.z),
      mine = p.step?.at === at && p.step.who === id,
      talking = p.talk === at;
    const face = d < 9 ? Math.atan2(e.x - s.x, e.z - s.z) : s.yaw;
    yaw.current += wrap(face - yaw.current) * Math.min(1, dt * 4);
    root.current!.rotation.y = yaw.current;
    const act: Act = p.cheer > 0 && d < 40 ? 'cheer' : talking ? 'talk' : mine && d < 45 && d > 6 && clock.elapsedTime % 5 < 2.6 ? 'wave' : id === 'edurne' || id === 'amets' ? 'read' : 'none';
    animate(rig, { speed: 0, grounded: true, vy: 0, turn: 0, land: 0, push: 0, act, lookY: 0, lookX: 0, vx: 0, vz: 0, yaw: yaw.current, seed: id.length }, dt, clock.elapsedTime);
  });
  return (
    <group ref={root} position={[s.x, groundAt(s.x, s.z), s.z]}>
      <Blob w={0.45} l={0.45} />
      <HeroBody avatar={looks[id]} mats={mats} rig={rig} />
    </group>
  );
}
/** People walking round the square. */
function Stroller({ g, v, i }: { g: G; v: VillageId; i: number }) {
  const look = strollers[(i + villageIds.indexOf(v)) % 4],
    mats = useHeroMats(look),
    rig = useHeroRig(),
    root = useRef<T.Group>(null),
    c = villages[v],
    s = useRef({ a: i * 2.1 + 0.4, wait: 0, v: 1.3 });
  // A stretch of the square without road.
  const [mid, wide, R] = { portuzar: [1.7, 0.75, 14.5], sagardi: [2.9, 0.55, 13], elurtza: [1.5, 0.7, 13], suharri: [1.4, 2.4, 12] }[v];
  useFrame(({ clock }, dt) => {
    const q = s.current,
      t = clock.elapsedTime,
      ph = q.a + t * 0.09,
      a = mid + Math.sin(ph) * wide,
      dir = Math.cos(ph),
      speed = Math.abs(dir) * wide * 0.09 * R,
      r = R + i * 1.7,
      x = c.x + Math.cos(a) * r,
      z = c.z + Math.sin(a) * r,
      yaw = Math.atan2(-Math.sin(a) * Math.sign(dir), Math.cos(a) * Math.sign(dir));
    const e = eyeOf(g.current),
      near = Math.hypot(e.x - x, e.z - z) < 4;
    root.current!.position.set(x, groundAt(x, z), z);
    root.current!.rotation.y += wrap((speed < 0.12 && near ? Math.atan2(e.x - x, e.z - z) : yaw) - root.current!.rotation.y) * Math.min(1, dt * 5);
    animate(rig, { speed: speed < 0.1 ? 0 : speed, grounded: true, vy: 0, turn: 0, land: 0, push: 0, act: g.current.cheer > 0 ? 'cheer' : speed < 0.1 ? 'wave' : 'none', lookY: 0, lookX: 0, vx: 0, vz: 0, yaw, seed: i + 3 }, dt, t);
  });
  return (
    <group ref={root}>
      <Blob w={0.45} l={0.45} />
      <HeroBody avatar={look} mats={mats} rig={rig} />
    </group>
  );
}
const homesOf: [Exclude<Who, 'kimu'>, SpotId][] = [
  ['nahia', 'hangar'],
  ['itxaso', 'market'],
  ['mattin', 'press'],
  ['edurne', 'bell'],
  ['amets', 'lab'],
  ['maren', 'camp'],
  ['oier', 'pad'],
  ['garazi', 'club'],
];
export function People({ g, low, teacher }: { g: G; low: boolean; teacher: 'club' | 'berth' }) {
  return (
    <>
      {homesOf.map(([id, home]) => [id, id === 'garazi' ? teacher : home] as const).map(([id, at]) => (
        <Near key={id + at} g={g} x={spots[at as 'market'].x} z={spots[at as 'market'].z} r={low ? 60 : 95}>
          <Neighbour g={g} id={id} at={at} />
        </Near>
      ))}
      {!low &&
        villageIds.map((v) => (
          <Near key={v} g={g} x={villages[v].x} z={villages[v].z} r={62}>
            {[0, 1, 2].map((i) => (
              <Stroller key={i} g={g} v={v} i={i} />
            ))}
          </Near>
        ))}
    </>
  );
}

// ---- Signs ----
function board(lines: [string, string?][], tone: string, blank: boolean) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 232 * lines.length;
  const x = c.getContext('2d')!;
  lines.forEach(([name, far], i) => {
    const y = i * 232;
    x.fillStyle = tone;
    x.beginPath();
    x.roundRect(6, y + 6, 756, 220, 26);
    x.fill();
    x.strokeStyle = '#ffffff';
    x.lineWidth = 9;
    x.beginPath();
    x.roundRect(18, y + 18, 732, 196, 19);
    x.stroke();
    x.fillStyle = '#ffffff';
    x.textBaseline = 'middle';
    x.font = '700 104px Fredoka, Nunito, sans-serif';
    x.textAlign = far ? 'left' : 'center';
    if (blank) {
      const g = x.createLinearGradient(0, y, 768, y);
      g.addColorStop(0, '#ffffff10');
      g.addColorStop(0.5, '#ffffffb0');
      g.addColorStop(1, '#ffffff10');
      x.fillStyle = g;
      x.fillRect(60, y + 70, 648, 92);
    } else x.fillText(name, far ? 52 : 384, y + 122, far ? 430 : 660);
    if (far) {
      x.textAlign = 'right';
      x.fillStyle = '#ffe58a';
      x.font = '700 70px Fredoka, Nunito, sans-serif';
      x.fillText(far, 716, y + 124);
    }
  });
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const signAt: Record<VillageId, SpotId> = { portuzar: 'signPort', sagardi: 'signApple', elurtza: 'signSnow', suharri: 'signSu' };
function NameSign({ id, on }: { id: VillageId; on: boolean }) {
  const s = spotOf(signAt[id]),
    map = useMemo(() => board([[names[id].join]], '#1f4f86', !on), [id, on]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <group position={[s.x, groundAt(s.x, s.z), s.z]} rotation-y={s.yaw}>
      {[-1.35, 1.35].map((x) => (
        <mesh key={x} position={[x, 1.3, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 2.6, 10]} />
          <meshStandardMaterial color="#d7dde0" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 2.15, 0.09]} castShadow>
        <planeGeometry args={[3.4, 1.03]} />
        <meshStandardMaterial map={map} transparent roughness={0.5} />
      </mesh>
      <mesh position={[0, 2.15, 0.03]}>
        <boxGeometry args={[3.3, 0.94, 0.07]} />
        <meshStandardMaterial color="#9aa6ad" metalness={0.4} roughness={0.5} />
      </mesh>
    </group>
  );
}
/** The post where the ways part: names and kilometres. */
function Crossing({ named }: { named: Set<VillageId> }) {
  const k = roads[0].p[0],
    x = k.x + 8.5,
    z = k.z - 9.5;
  const list = useMemo(() => {
    const [a, b, , d] = roads.map((r) => Math.round(r.long / 100));
    return [
      { id: 'portuzar' as const, km: a, yaw: 0 },
      { id: 'sagardi' as const, km: a + b, yaw: 0 },
      { id: 'elurtza' as const, km: d, yaw: 0 },
    ];
  }, []);
  const map = useMemo(() => board(list.map((l) => [names[l.id].join, l.km + ' km']), '#1f7a4a', false), [list]);
  const blank = useMemo(() => list.map((l) => (named.has(l.id) ? null : board([['']], '#1f7a4a', true))), [list, named]);
  useEffect(() => () => map.dispose(), [map]);
  useEffect(() => () => blank.forEach((b) => b?.dispose()), [blank]);
  return (
    <group position={[x, groundAt(x, z), z]} rotation-y={yawOf(262)}>
      {[-1.4, 1.4].map((a) => (
        <mesh key={a} position={[a, 1.7, -0.06]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 3.4, 10]} />
          <meshStandardMaterial color="#d7dde0" metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 2.2, 0]} castShadow>
        <boxGeometry args={[3.9, 3.5 * 0.99, 0.07]} />
        <meshStandardMaterial color="#1f7a4a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.2, 0.045]}>
        <planeGeometry args={[3.8, 3.44]} />
        <meshStandardMaterial map={map} transparent roughness={0.5} />
      </mesh>
      {blank.map(
        (b, i) =>
          b && (
            <mesh key={i} position={[0, 2.2 + 1.147 * (1 - i), 0.055]}>
              <planeGeometry args={[3.8, 1.147]} />
              <meshStandardMaterial map={b} roughness={0.5} />
            </mesh>
          ),
      )}
    </group>
  );
}
export function Signs({ named }: { named: Set<VillageId> }) {
  return (
    <>
      {villageIds.map((id) => (
        <NameSign key={id} id={id} on={named.has(id)} />
      ))}
      <Crossing named={named} />
    </>
  );
}

// ---- Mist, smoke and light ----
const quad = () => {
  const g = new T.InstancedBufferGeometry(),
    p = new T.PlaneGeometry(2, 2);
  g.index = p.index;
  g.setAttribute('position', p.getAttribute('position'));
  return g;
};
const veil = (color: string, rise: boolean) =>
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uOn: { value: 1 }, uTime: surfaceTime, uColor: { value: new T.Color(color) } },
    vertexShader: `attribute vec4 aAt; attribute float aSeed; uniform float uTime, uOn; varying vec2 vU; varying float vA;
      void main(){ vU = position.xy; vec3 c = aAt.xyz; float s = aAt.w; vA = 1.0;
        ${rise ? 'float t = fract(uTime * 0.035 + aSeed); c.y += t * 95.0; c.x += t * t * 60.0 + sin(aSeed * 40.0 + t * 5.0) * 5.0; s *= 0.35 + t * 1.5; vA = smoothstep(0.0, 0.1, t) * (1.0 - t) * 0.8;' : 'c.x += sin(uTime * 0.12 + aSeed * 20.0) * 5.0; c.y += (1.0 - uOn) * 22.0; s *= 1.0 + (1.0 - uOn) * 0.6;'}
        vec4 v = viewMatrix * vec4(c, 1.0); vA *= smoothstep(4.0, 26.0, -v.z); v.xy += position.xy * s; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOn; varying vec2 vU; varying float vA;
      void main(){ float d = 1.0 - smoothstep(0.0, 1.0, length(vU * vec2(1.0, ${rise ? '1.0' : '1.45'}))); float a = d * d * vA * uOn * ${rise ? '0.5' : '0.52'}; if (a < 0.004) discard; gl_FragColor = vec4(uColor, a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
function Mist({ id, on }: { id: VillageId; on: boolean }) {
  const v = villages[id];
  const [geo, mat] = useMemo(() => {
    const g = quad(),
      at: number[] = [],
      seed: number[] = [];
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        R = Math.sqrt(i / 26) * (v.r + 16),
        x = v.x + Math.cos(a) * R,
        z = v.z + Math.sin(a) * R;
      at.push(x, Math.max(0, groundAt(x, z)) + 3 + hash(i, 4) * 7, z, 13 + hash(i, 5) * 13);
      seed.push(hash(i, 6));
    }
    g.setAttribute('aAt', new T.InstancedBufferAttribute(new Float32Array(at), 4));
    g.setAttribute('aSeed', new T.InstancedBufferAttribute(new Float32Array(seed), 1));
    g.instanceCount = 26;
    const m = veil('#eef4f7', false);
    m.uniforms.uOn.value = on ? 1 : 0;
    return [g, m] as const;
  }, [v]);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  const mesh = useRef<T.Mesh>(null);
  useFrame((_, dt) => {
    const u = mat.uniforms.uOn;
    u.value = T.MathUtils.damp(u.value, on ? 1 : 0, 0.75, dt);
    mesh.current!.visible = u.value > 0.01;
  });
  return <mesh ref={mesh} geometry={geo} material={mat} frustumCulled={false} renderOrder={6} />;
}
function Plume() {
  const [geo, mat] = useMemo(() => {
    const g = quad(),
      at: number[] = [],
      seed: number[] = [];
    for (let i = 0; i < 22; i++) {
      at.push(930 + (hash(i, 1) - 0.5) * 12, 78, -1190 + (hash(i, 2) - 0.5) * 12, 24 + hash(i, 3) * 10);
      seed.push(i / 22);
    }
    g.setAttribute('aAt', new T.InstancedBufferAttribute(new Float32Array(at), 4));
    g.setAttribute('aSeed', new T.InstancedBufferAttribute(new Float32Array(seed), 1));
    g.instanceCount = 22;
    return [g, veil('#cfd3d8', true)] as const;
  }, []);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  return (
    <>
      <mesh geometry={geo} material={mat} frustumCulled={false} renderOrder={6} />
      {/* The lake of lava inside the crater */}
      <mesh position={[930, 74, -1190]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[22, 30]} />
        <shaderMaterial
          uniforms={useMemo(() => ({ uTime: surfaceTime }), [])}
          vertexShader="varying vec2 v; void main(){ v = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
          fragmentShader={`varying vec2 v; uniform float uTime; float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
            void main(){ float a = n(v * 0.4 + uTime * 0.08) * 0.6 + n(v * 1.1 - uTime * 0.12) * 0.4; float k = abs(a - 0.5) * 2.0; vec3 c = mix(vec3(3.2, 1.5, 0.25), vec3(0.30, 0.03, 0.01), smoothstep(0.05, 0.42, k)); gl_FragColor = vec4(c, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            }`}
        />
      </mesh>
    </>
  );
}
export function Weather({ named, calm }: { named: Set<VillageId>; calm: boolean }) {
  return (
    <>
      {villageIds.map((id) => (
        <Mist key={id} id={id} on={!named.has(id)} />
      ))}
      <Plume key={String(calm)} />
    </>
  );
}

/** A soft pillar of light where the player is awaited. */
export function Beacon({ g }: { g: G }) {
  const root = useRef<T.Group>(null),
    ring = useRef<T.Mesh>(null),
    arrow = useRef<T.Group>(null);
  const mat = useMemo(() => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uTime: surfaceTime }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 v; uniform float uTime; void main(){ float a = pow(1.0 - v.y, 1.7) * (0.55 + 0.12 * sin(uTime * 2.0 + v.y * 14.0)); gl_FragColor = vec4(vec3(1.0, 0.72, 0.2) * a, a); }' }), []);
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame(({ clock }) => {
    const p = g.current,
      t = p.target,
      r = root.current!;
    r.visible = !!t && !p.busy && p.mode !== 'fly';
    if (!t || !r.visible) return;
    const e = eyeOf(p),
      d = Math.hypot(e.x - t.x, e.z - t.z),
      y = Math.max(0, groundAt(t.x, t.z)),
      k = clock.elapsedTime;
    r.position.set(t.x, y, t.z);
    // Thicker from afar, so that it can always be found.
    const w = T.MathUtils.clamp(d / 60, 0.5, 5);
    r.children[0].scale.set(w, T.MathUtils.clamp(d / 8, 5, 60), w);
    r.children[0].visible = d > 13;
    ring.current!.scale.setScalar(1 + Math.sin(k * 2.4) * 0.05);
    arrow.current!.position.y = 2.75 + Math.min(3, d / 30) + Math.sin(k * 3) * 0.18;
    arrow.current!.rotation.y = k * 1.4;
    arrow.current!.scale.setScalar(T.MathUtils.clamp(d / 16, 0.62, 5));
  });
  return (
    <group ref={root}>
      <mesh material={mat} renderOrder={7}>
        <cylinderGeometry args={[1, 1, 1, 24, 1, true]} />
      </mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position-y={0.12} renderOrder={2}>
        <ringGeometry args={[1.25, 1.55, 44]} />
        <meshBasicMaterial color="#ffc21f" transparent opacity={0.9} depthWrite={false} polygonOffset polygonOffsetFactor={-6} polygonOffsetUnits={-6} />
      </mesh>
      <group ref={arrow}>
        <mesh rotation-x={Math.PI}>
          <coneGeometry args={[0.34, 0.62, 4]} />
          <meshStandardMaterial color="#ffc21f" emissive="#ff9d1f" emissiveIntensity={0.7} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}
/** Arrows painted by light on the road ahead: the way to the errand. */
export function Guide({ g }: { g: G }) {
  const ref = useRef<T.InstancedMesh>(null),
    n = 11;
  const geo = useMemo(() => {
    const s = new T.Shape();
    s.moveTo(0, 0.95);
    s.lineTo(0.95, 0);
    s.lineTo(0.95, -0.55);
    s.lineTo(0, 0.4);
    s.lineTo(-0.95, -0.55);
    s.lineTo(-0.95, 0);
    s.closePath();
    // The point looks towards +z.
    return new T.ShapeGeometry(s).rotateX(Math.PI / 2).scale(1.15, 1, 1.75);
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame(({ clock }) => {
    const p = g.current,
      m = ref.current!;
    m.visible = p.mode === 'drive' && p.way.length > 2;
    if (!m.visible) return;
    const w = p.way,
      gap = 7.5;
    let i = p.wayAt,
      d = 0,
      k = 0,
      next = 10 - ((clock.elapsedTime * 5) % gap);
    while (i < w.length - 2 && k < n) {
      const a = w[i],
        b = w[i + 1],
        l = Math.hypot(b.x - a.x, b.z - a.z);
      while (d + l > next && k < n) {
        const t = (next - d) / l,
          x = a.x + (b.x - a.x) * t,
          z = a.z + (b.z - a.z) * t,
          yaw = Math.atan2(b.x - a.x, b.z - a.z);
        o.position.set(x, groundAt(x, z) + 0.12, z);
        const e = 1.5,
          up = (groundAt(x + Math.sin(yaw) * e, z + Math.cos(yaw) * e) - groundAt(x - Math.sin(yaw) * e, z - Math.cos(yaw) * e)) / (2 * e);
        o.rotation.set(-Math.atan(up), yaw, 0, 'YXZ');
        const s = Math.min(1, (next - 6) / 8) * Math.min(1, (n - k) / 3) * 1.15;
        o.scale.set(s, 1, s);
        o.updateMatrix();
        m.setMatrixAt(k++, o.matrix);
        next += gap;
      }
      d += l;
      i++;
    }
    m.count = k;
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[geo, undefined, n]} frustumCulled={false} renderOrder={2}>
      <meshBasicMaterial color="#ffc21f" transparent opacity={0.82} side={T.DoubleSide} depthWrite={false} polygonOffset polygonOffsetFactor={-6} polygonOffsetUnits={-6} />
    </instancedMesh>
  );
}
const o = new T.Object3D();

// ---- In the air ----
export const ringColors = ['#ff6a3c', '#35a7ff', '#ffcc2e'];
/** Three rings for three answers. */
export function Gates({ g, words }: { g: G; words: string[] | null }) {
  const root = useRef<T.Group>(null),
    hoops = useRef<(T.Group | null)[]>([]);
  const tags = useMemo(
    () =>
      words?.map((w, i) => {
        const c = document.createElement('canvas');
        c.width = 640;
        c.height = 160;
        const x = c.getContext('2d')!;
        x.fillStyle = '#10283dee';
        x.beginPath();
        x.roundRect(4, 4, 632, 152, 60);
        x.fill();
        x.strokeStyle = ringColors[i];
        x.lineWidth = 12;
        x.stroke();
        x.fillStyle = '#fffaf0';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.font = '700 82px Fredoka, Nunito, sans-serif';
        x.fillText(w, 320, 84, 560);
        const t = new T.CanvasTexture(c);
        t.colorSpace = T.SRGBColorSpace;
        return t;
      }) ?? [],
    [words],
  );
  useEffect(() => () => tags.forEach((t) => t.dispose()), [tags]);
  useFrame(({ clock }) => {
    const p = g.current,
      q = p.plane,
      r = root.current!,
      gate = q && p.route ? p.route.gates[q.gate] : null;
    r.visible = !!gate && (q!.phase === 'climb' || q!.phase === 'gate') && p.open;
    if (!gate || !r.visible) return;
    r.position.set(gate.x, gate.y, gate.z);
    r.rotation.y = Math.atan2(gate.dx, gate.dz);
    hoops.current.forEach((h, i) => {
      if (!h) return;
      const on = q!.ring === i;
      h.scale.setScalar(T.MathUtils.damp(h.scale.x, on ? 1.16 : 1, 6, 0.016) + Math.sin(clock.elapsedTime * 3 + i) * 0.004);
      h.children[0].rotation.z = clock.elapsedTime * (on ? 1.4 : 0.35);
    });
  });
  return (
    <group ref={root} visible={false}>
      {rings.map(([x, y], i) => (
        // Seen from behind, the left of the pilot is +x.
        <group key={i} position={[-x, y, 0]} ref={(e) => void (hoops.current[i] = e)}>
          <group>
            {Array.from({ length: 10 }, (_, k) => (
              <mesh key={k} rotation-z={(k / 10) * Math.PI * 2}>
                <torusGeometry args={[ringR, 0.75, 10, 10, 0.4]} />
                <meshStandardMaterial color={k % 2 ? '#fffaf0' : ringColors[i]} emissive={ringColors[i]} emissiveIntensity={k % 2 ? 0.25 : 0.75} roughness={0.35} />
              </mesh>
            ))}
          </group>
          {tags[i] && (
            <sprite position={[0, 0, 0]} scale={[17, 4.25, 1]} renderOrder={8}>
              <spriteMaterial map={tags[i]} depthTest={false} fog={false} />
            </sprite>
          )}
        </group>
      ))}
    </group>
  );
}
/** Small hoops that lead down to the runway. */
export function Slope({ g }: { g: G }) {
  const root = useRef<T.Group>(null);
  useFrame(() => {
    const p = g.current,
      q = p.plane,
      r = p.route,
      e = root.current!;
    e.visible = !!q && !!r && (q.phase === 'line' || q.phase === 'final');
    if (!e.visible || !r) return;
    const run = { x: Math.sin(r.yaw), z: Math.cos(r.yaw) };
    e.children.forEach((c, i) => {
      const d = 130 + i * 62;
      c.position.set(r.touch.x - run.x * d, r.touch.y + (d - 70) * 0.128, r.touch.z - run.z * d);
      c.rotation.y = r.yaw;
      c.visible = (c.position.x - q!.x) * run.x + (c.position.z - q!.z) * run.z > 4;
    });
  });
  return (
    <group ref={root} visible={false}>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i}>
          <torusGeometry args={[7, 0.32, 8, 34]} />
          <meshBasicMaterial color="#9dff8a" transparent opacity={0.75} />
        </mesh>
      ))}
    </group>
  );
}

// ---- Boats, gulls, sheep and fireworks ----
function hull(tone: string, sail: boolean) {
  const k = new Kit();
  const w = 1.05,
    l = 3.2;
  // Clinker sides: a pointed bow and a flat stern.
  const at = (t: number, up: number) => [Math.sin(Math.PI * Math.min(1, 0.32 + t * 0.68)) ** 0.8 * w * (0.62 + up * 0.38), -0.35 + up * 1.05 + t * t * 0.35, -l * 0.8 + t * l * 1.9];
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 3; j++) {
      const [a, b, c, d] = [at(i / 10, j / 3), at((i + 1) / 10, j / 3), at((i + 1) / 10, (j + 1) / 3), at(i / 10, (j + 1) / 3)],
        col = j === 2 ? '#fbf6ea' : tone;
      const m = (p: number[]) => [-p[0], p[1], p[2]];
      k.quad(b, a, d, c, col, 'planks');
      k.quad(m(a), m(b), m(c), m(d), col, 'planks');
      k.quad(a, b, c, d, '#a9743f', 'planks');
      k.quad(m(b), m(a), m(d), m(c), '#a9743f', 'planks');
    }
  k.box(1.5, 0.06, 4.6, 0, 0.12, 0.2, '#a9743f', 'planks');
  k.box(1.3, 1, 0.1, 0, -0.35, -l * 0.79, tone, 'planks');
  if (sail) {
    k.cyl(0.06, 0.04, 6.2, 0, 0.2, 0.8, '#8a5530', 'planks', 8);
    for (const s of [0, 1]) {
      const a = [0.04, 1.1, 0.7],
        b = [0.55, 1.2, -2.1],
        c = [0.02, 5.9, 0.75];
      if (s) k.tri(b, a, c, '#fff7e4');
      else k.tri(a, b, c, '#fff7e4');
      const d = [0.02, 1.0, 0.95],
        e = [0.3, 0.9, 3.1],
        f = [0.02, 5.4, 0.88];
      if (s) k.tri(d, e, f, tone);
      else k.tri(e, d, f, tone);
    }
  } else {
    k.box(1.15, 1.25, 1.3, 0, 0.15, -0.6, '#fbf6ea', 'planks');
    k.box(1.3, 0.1, 1.5, 0, 1.4, -0.6, tone);
    k.quad([-0.45, 0.8, 0.06], [0.45, 0.8, 0.06], [0.45, 1.25, 0.06], [-0.45, 1.25, 0.06], '#ffffff', 'glass');
    k.cyl(0.05, 0.03, 1.8, 0, 1.4, -0.9, '#8a5530', 'planks', 8);
  }
  return k.build();
}
export function Boats() {
  const v = villages.portuzar;
  const list = useMemo(
    () => [
      ...[-26, -18, 20, 28].flatMap((x, i) => [0, 1, 2].filter((j) => (i + j) % 3 !== 1).map((j) => ({ x: v.x + x, z: v.z + 50 + j * 8.4, yaw: x === -18 || x === 28 ? 0.06 : -0.05, s: 0.9, go: 0, kind: (i + j) % 2 }))),
      ...[0, 1, 2, 3, 4].map((i) => ({ x: v.x - 140 + i * 75, z: v.z + 150 + ((i * 47) % 90), yaw: 1.3 + i, s: 1.5, go: 26 + i * 6, kind: 1 })),
    ],
    [v],
  );
  const geo = useMemo(() => [hull('#2f7fb8', false), hull('#c8452f', true)], []);
  useEffect(() => () => geo.forEach((x) => x.dispose()), [geo]);
  const refs = useRef<(T.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    list.forEach((b, i) => {
      const m = refs.current[i];
      if (!m) return;
      const a = t * 0.05 + i,
        x = b.x + Math.cos(a) * b.go,
        z = b.z + Math.sin(a) * b.go;
      m.position.set(x, 0.12 + Math.sin(t * 0.9 + i * 2) * 0.1, z);
      m.rotation.set(Math.sin(t * 0.8 + i) * 0.03, b.go ? Math.atan2(-Math.sin(a), Math.cos(a)) : b.yaw, Math.sin(t * 0.7 + i * 1.7) * 0.05 + (b.go ? 0.08 : 0));
    });
  });
  return (
    <>
      {list.map((b, i) => (
        <mesh key={i} ref={(e) => void (refs.current[i] = e)} geometry={geo[b.kind]} material={stuffMaterial()} scale={b.s} castShadow />
      ))}
    </>
  );
}
export function Gulls() {
  const n = 16,
    ref = useRef<T.InstancedMesh>(null);
  const [geo, mat] = useMemo(() => {
    const g = new T.BufferGeometry();
    // Body, then two wings of two pieces each.
    const p = [0, 0, 0.42, 0.07, 0.02, 0, 0, 0, -0.4, 0, 0, 0.42, 0, 0, -0.4, -0.07, 0.02, 0, 0.05, 0.03, 0.16, 0.62, 0.1, 0.1, 0.05, 0.03, -0.12, 0.62, 0.1, 0.1, 0.55, 0.08, -0.14, 0.05, 0.03, -0.12, 0.62, 0.1, 0.1, 1.2, 0.02, -0.16, 0.55, 0.08, -0.14, -0.05, 0.03, 0.16, -0.05, 0.03, -0.12, -0.62, 0.1, 0.1, -0.62, 0.1, 0.1, -0.05, 0.03, -0.12, -0.55, 0.08, -0.14, -0.62, 0.1, 0.1, -0.55, 0.08, -0.14, -1.2, 0.02, -0.16];
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    const m = new T.MeshStandardMaterial({ color: '#ffffff', side: T.DoubleSide, roughness: 0.8 });
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = surfaceTime;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>
        { float seed = float(gl_InstanceID) * 1.7; float glide = smoothstep(-0.2, 0.5, sin(uTime * 0.6 + seed)); transformed.y += abs(position.x) * abs(position.x) * sin(uTime * 8.0 + seed) * 0.42 * glide; }`);
    };
    return [g, m] as const;
  }, []);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    for (let i = 0; i < n; i++) {
      const c = i < 11 ? villages.portuzar : { x: -260, z: 330 },
        r = 26 + (i % 5) * 13,
        a = t * (0.16 + (i % 3) * 0.03) + i * 1.9;
      o.position.set(c.x + Math.cos(a) * r, 21 + (i % 4) * 5 + Math.sin(t * 0.5 + i) * 2.5, c.z + 42 + Math.sin(a) * r);
      o.rotation.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), 0.3);
      o.scale.setScalar(0.9);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} />;
}
export function Flock() {
  const ref = useRef<T.InstancedMesh>(null);
  const geo = useMemo(() => {
    const k = new Kit();
    k.ball(0.5, 0, 0.78, 0, '#f6f1e6', 'snow', [0.82, 0.8, 1.15], 14);
    for (let i = 0; i < 9; i++) k.ball(0.24, Math.cos(i * 2.4) * 0.3, 0.86 + Math.sin(i * 1.7) * 0.16, -0.42 + i * 0.105, '#fbf7ee', 'snow', [1, 1, 1], 9);
    k.ball(0.2, 0, 1.0, 0.68, '#2c2826', 'plain', [0.8, 1, 1.25], 12);
    for (const s of [-1, 1]) {
      k.ball(0.09, s * 0.2, 1.06, 0.6, '#2c2826', 'plain', [1.5, 0.5, 0.8], 8);
      for (const z of [-0.3, 0.3]) k.cyl(0.055, 0.06, 0.5, s * 0.22, 0, z, '#2c2826', 'plain', 7);
    }
    return k.build();
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  const list = useMemo(() => {
    const out: { x: number; z: number; a: number }[] = [];
    for (let i = 0; i < 26; i++) {
      const [cx, cz] = [[96, 40], [-20, 70], [170, 190]][i % 3];
      out.push({ x: cx + Math.cos(i * 2.4) * (4 + (i % 9) * 2.6), z: cz + Math.sin(i * 2.4) * (4 + (i % 9) * 2.6), a: i });
    }
    return out;
  }, []);
  useEffect(() => {
    list.forEach((s, i) => {
      o.position.set(s.x, groundAt(s.x, s.z) - 0.03, s.z);
      o.rotation.set(0, s.a, 0);
      o.scale.setScalar(0.85 + (i % 4) * 0.08);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    ref.current!.computeBoundingSphere();
  }, [list]);
  return <instancedMesh ref={ref} args={[geo, stuffMaterial(), list.length]} castShadow />;
}
/** Sparks over the harbour on the night of the party. */
export function Fireworks() {
  const per = 90,
    shells = 9;
  const [geo, mat] = useMemo(() => {
    const p: number[] = [],
      seed: number[] = [],
      c: number[] = [],
      q = new T.Color();
    for (let s = 0; s < shells; s++) {
      q.set(['#ffd23e', '#ff6a5a', '#7ad8ff', '#b5ff8a', '#ff9be0'][s % 5]);
      for (let i = 0; i < per; i++) {
        const y = 1 - (2 * (i + 0.5)) / per,
          r = Math.sqrt(1 - y * y),
          a = i * 2.39996;
        p.push(Math.cos(a) * r, y, Math.sin(a) * r);
        seed.push(s);
        c.push(q.r, q.g, q.b);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('aSeed', new T.Float32BufferAttribute(seed, 1));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { uTime: surfaceTime },
      vertexShader: `attribute float aSeed; attribute vec3 color; uniform float uTime; varying vec3 vC; varying float vA;
        void main(){ float cyc = uTime * 0.42 + aSeed * 0.37; float n = floor(cyc), t = fract(cyc); float h = fract(sin(n * 12.9 + aSeed * 78.2) * 43758.5);
          vec3 c = vec3(${villages.portuzar.x.toFixed(1)} + (h - 0.5) * 120.0, 38.0 + fract(h * 7.0) * 26.0, ${(villages.portuzar.z + 95).toFixed(1)} + fract(h * 13.0) * 40.0);
          float e = 1.0 - exp(-t * 5.0); vec3 p = c + position * e * (15.0 + fract(h * 31.0) * 9.0); p.y -= t * t * 13.0; vA = (1.0 - t) * smoothstep(0.0, 0.03, t); vC = color * 1.8;
          vec4 v = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = 900.0 / -v.z * (0.5 + vA); }`,
      fragmentShader: 'varying vec3 vC; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = (1.0 - smoothstep(0.1, 1.0, d)) * vA; gl_FragColor = vec4(vC * a, a); }',
    });
    return [g, m] as const;
  }, []);
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  return <points geometry={geo} material={mat} frustumCulled={false} renderOrder={9} />;
}
/** Windsocks that fill with the breeze. */
export function Socks() {
  return (
    <>
      {Object.values(strips).map((s) => {
        const a = yawOf(s.course),
          x = s.x - 20 * Math.cos(a) - s.half * 0.55 * Math.sin(a),
          z = s.z + 20 * Math.sin(a) - s.half * 0.55 * Math.cos(a);
        return <Sock key={s.id} x={x} y={s.y + 5.8} z={z} />;
      })}
    </>
  );
}
function Sock({ x, y, z }: { x: number; y: number; z: number }) {
  const ref = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    ref.current!.rotation.y = 0.9 + Math.sin(t * 0.4) * 0.3;
    ref.current!.children.forEach((c, i) => (c.position.y = -i * 0.05 + Math.sin(t * 3 - i * 0.8) * 0.035 * i));
  });
  return (
    <group ref={ref} position={[x, y, z]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position-z={0.35 + i * 0.5} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.27 - i * 0.035, 0.3 - i * 0.035, 0.5, 14, 1, true]} />
          <meshStandardMaterial color={i % 2 ? '#fffaf0' : '#e8412f'} side={T.DoubleSide} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}
export { people };

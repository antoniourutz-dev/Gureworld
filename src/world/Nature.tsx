import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { groundHeightAt, riverCenterX } from '../systems/CollisionSystem';
import type { WorldRuntimeState } from './RuntimeBridge';
import { clearance, footprints, home, landmarkSpots, places, placeIds, trees } from './villagePlan';

const reach = 150;
const size = 896;
const smooth = T.MathUtils.smoothstep;
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise(x: number, y: number) {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    fx = x - ix,
    fy = y - iy;
  const u = fx * fx * (3 - 2 * fx),
    v = fy * fy * (3 - 2 * fy);
  return (
    (hash(ix, iy) * (1 - u) + hash(ix + 1, iy) * u) * (1 - v) + (hash(ix, iy + 1) * (1 - u) + hash(ix + 1, iy + 1) * u) * v
  );
}

/** Ground colours painted from the plan. Alpha stores how much grass may grow at each point. */
let painted: T.DataTexture | null = null;
let painting: Generator<void, T.DataTexture> | null = null;
const strokes = () => {
  const { done, value } = (painting ??= paint()).next();
  if (done) painted = value;
};
/** Paints a few rows at a time while the player is still on the map. It takes more than a second in all. */
export function paintAhead() {
  const turn = () => {
    const end = performance.now() + 7;
    while (!painted && performance.now() < end) strokes();
    if (!painted) setTimeout(turn, 30);
  };
  setTimeout(turn, 30);
}
export function groundTexture() {
  while (!painted) strokes();
  return painted;
}
function* paint(): Generator<void, T.DataTexture> {
  const data = new Uint8Array(size * size * 4);
  const meadow = new T.Color('#86bf4e').convertLinearToSRGB(),
    lush = new T.Color('#5fa345').convertLinearToSRGB(),
    dry = new T.Color('#b5cc5e').convertLinearToSRGB(),
    soil = new T.Color('#c9b07a').convertLinearToSRGB(),
    sand = new T.Color('#dccb98').convertLinearToSRGB();
  const tints = placeIds.map((id) => ({ ...places[id], tint: new T.Color(places[id].ground).convertLinearToSRGB() }));
  const c = new T.Color();
  // Most of the valley is open meadow. Measure coarse cells first and skip the fine pass there.
  const cell = 14,
    wideCells = Math.ceil(size / cell),
    step = (2 * reach) / size;
  const open = Array.from({ length: wideCells * wideCells }, (_, n) =>
    clearance(((n % wideCells) + 0.5) * cell * step - reach, (Math.floor(n / wideCells) + 0.5) * cell * step - reach) > cell * step * 0.72 + 2,
  );
  for (let j = 0; j < size; j++) {
    yield;
    for (let i = 0; i < size; i++) {
      const x = ((i + 0.5) / size) * 2 * reach - reach,
        z = ((j + 0.5) / size) * 2 * reach - reach;
      const wide = noise(x * 0.07 + 9, z * 0.07 + 4),
        fine = noise(x * 0.55, z * 0.55);
      c.copy(meadow).lerp(lush, smooth(wide, 0.42, 0.85)).lerp(dry, smooth(1 - wide, 0.62, 0.95) * 0.7);
      for (const g of tints) {
        const near = 1 - smooth(Math.hypot(x - g.x, z - g.z), 7, 17);
        if (near > 0) c.lerp(g.tint, near * 0.62);
      }
      const gap = open[Math.floor(j / cell) * wideCells + Math.floor(i / cell)] ? 9 : clearance(x, z),
        bank = Math.abs(x - riverCenterX(z));
      const worn = 1 - smooth(gap + (fine - 0.5) * 1.1, 0.1, 1.15);
      c.lerp(soil, worn * 0.85);
      c.lerp(sand, 1 - smooth(bank + (fine - 0.5) * 1.5, 5.6, 7.4));
      c.multiplyScalar(0.93 + fine * 0.13);
      const grass = Math.min(smooth(gap, 0.25, 1.4), smooth(bank, 6.4, 8), 1 - smooth(Math.hypot(x, z), 132, 141));
      const k = (j * size + i) * 4;
      data[k] = Math.min(255, c.r * 255);
      data[k + 1] = Math.min(255, c.g * 255);
      data[k + 2] = Math.min(255, c.b * 255);
      data[k + 3] = Math.min(255, Math.max(0, grass * (0.62 + 0.38 * wide)) * 255);
    }
  }
  const painted = new T.DataTexture(data, size, size);
  painted.colorSpace = T.SRGBColorSpace;
  painted.magFilter = T.LinearFilter;
  painted.minFilter = T.LinearMipmapLinearFilter;
  painted.generateMipmaps = true;
  painted.anisotropy = 4;
  painted.needsUpdate = true;
  return painted;
}

/** Terrain keeps its vertex colours on the hills and takes the painted ground inside the valley. */
export function useGroundMaterial() {
  const mat = useMemo(() => {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
    m.onBeforeCompile = (s) => {
      s.uniforms.uGround = { value: groundTexture() };
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vPlan;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPlan = position.xz;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vPlan;\nuniform sampler2D uGround;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float inside = 1.0 - smoothstep(126.0, 142.0, length(vPlan));
          diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(uGround, vPlan / ${(2 * reach).toFixed(1)} + 0.5).rgb, inside);`,
        );
    };
    return m;
  }, []);
  useEffect(() => () => mat.dispose(), [mat]);
  return mat;
}

const upNormal = `float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;`;

/** A square of grass travels with the player. Blades bend in the wind and part around the feet. */
export function Grass({ rt, count }: { rt: RefObject<WorldRuntimeState>; count: number }) {
  const field = 46;
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uAt: { value: new T.Vector2() }, uFeet: { value: new T.Vector3() }, uGround: { value: groundTexture() } }),
    [],
  );
  const geo = useMemo(() => {
    const g = new T.InstancedBufferGeometry();
    const p: number[] = [],
      n: number[] = [];
    for (let b = 0; b < 4; b++) {
      const a = b * 1.75 + 0.4,
        ox = Math.cos(a * 2.3) * 0.11,
        oz = Math.sin(a * 2.3) * 0.11,
        w = 0.034,
        h = 0.72 + (b % 3) * 0.17;
      const cx = Math.cos(a) * w,
        cz = Math.sin(a) * w,
        lx = Math.sin(a) * 0.13,
        lz = -Math.cos(a) * 0.13;
      const v = [
        [ox - cx, 0, oz - cz],
        [ox + cx, 0, oz + cz],
        [ox - cx * 0.7 + lx * 0.35, h * 0.55, oz - cz * 0.7 + lz * 0.35],
        [ox + cx * 0.7 + lx * 0.35, h * 0.55, oz + cz * 0.7 + lz * 0.35],
        [ox + lx, h, oz + lz],
      ];
      for (const i of [0, 1, 2, 2, 1, 3, 2, 3, 4]) {
        p.push(...v[i]);
        n.push(0, 1, 0);
      }
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    const off = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      off[i * 4] = ((i * 0.754877666) % 1) * field;
      off[i * 4 + 1] = ((i * 0.569840296) % 1) * field;
      off[i * 4 + 2] = hash(i, 3) * 6.283;
      off[i * 4 + 3] = 0.3 + hash(i, 8) * 0.3;
    }
    g.setAttribute('aOff', new T.InstancedBufferAttribute(off, 4));
    g.instanceCount = count;
    return g;
  }, [count]);
  const mat = useMemo(() => {
    const m = new T.MeshLambertMaterial({ side: T.DoubleSide });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          attribute vec4 aOff; uniform float uTime; uniform vec2 uAt; uniform vec3 uFeet; uniform sampler2D uGround; varying vec3 vBlade;`,
        )
        .replace(
          '#include <begin_vertex>',
          `const float F = ${field.toFixed(1)};
          vec2 rel = mod(aOff.xy - uAt + F * 0.5, F) - F * 0.5;
          vec2 spot = uAt + rel;
          vec4 ground = texture2D(uGround, spot / ${(2 * reach).toFixed(1)} + 0.5);
          float grow = smoothstep(0.12, 0.7, ground.a) * (1.0 - smoothstep(F * 0.33, F * 0.49, length(rel))) * aOff.w;
          float ca = cos(aOff.z), sa = sin(aOff.z);
          vec3 transformed = vec3(position.x * ca - position.z * sa, position.y, position.x * sa + position.z * ca) * vec3(grow * 1.7, grow, grow * 1.7);
          float tip = position.y * position.y;
          float gust = sin(uTime * 1.5 + spot.x * 0.23 + spot.y * 0.17) * 0.5 + sin(uTime * 3.1 + spot.x * 0.7 - spot.y * 0.5) * 0.22;
          transformed.xz += vec2(0.26, 0.17) * (gust + 0.35) * tip * grow;
          vec2 away = spot - uFeet.xz;
          float press = (1.0 - smoothstep(0.2, 1.15, length(away))) * step(uFeet.y, 0.6);
          transformed.xz += normalize(away + 0.001) * press * tip * 0.34;
          transformed.y *= 1.0 - press * 0.6;
          transformed.xz += spot;
          vBlade = ground.rgb * mix(0.62, 1.32, position.y) + vec3(0.05, 0.05, 0.0) * position.y;`,
        );
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vBlade;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb = vBlade;')
        .replace('#include <normal_fragment_begin>', upNormal);
    };
    return m;
  }, [uniforms]);
  useEffect(() => () => geo.dispose(), [geo]);
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame(({ clock, camera }) => {
    const r = rt.current;
    if (!r) return;
    uniforms.uTime.value = clock.elapsedTime;
    uniforms.uFeet.value.copy(r.playerPos);
    // Centre the square ahead of the lens so none of it is spent behind the camera.
    const e = camera.matrixWorld.elements;
    uniforms.uAt.value.set(camera.position.x - e[8] * 15, camera.position.z - e[10] * 15);
  });
  return <mesh geometry={geo} material={mat} frustumCulled={false} receiveShadow />;
}

function leafTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  x.translate(128, 128);
  for (let i = 0; i < 74; i++) {
    const a = i * 2.39996,
      r = Math.sqrt(i / 74) * 92;
    x.save();
    x.translate(Math.cos(a) * r, Math.sin(a) * r);
    x.rotate(a + (hash(i, 1) - 0.5) * 1.8);
    const v = 200 + Math.round(hash(i, 5) * 55);
    x.fillStyle = `rgb(${v},${v},${v})`;
    x.beginPath();
    x.ellipse(0, 0, 23, 11.5, 0, 0, 7);
    x.fill();
    x.strokeStyle = '#ffffff70';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(-18, 0);
    x.lineTo(18, 0);
    x.stroke();
    x.restore();
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export type Crown = { x: number; y: number; z: number; r: number; h: number; leaves: number; tones: string[] };
const summer = ['#3f7f35', '#5f9f3c', '#8cc24a', '#bfe065'];
const autumn = ['#a63f1f', '#d6671f', '#f09a26', '#ffd34f'];
const forest = [
  ['#2f6d3c', '#4b8f45', '#76b04c', '#a3cd58'],
  ['#35733a', '#5b9a3e', '#8bbb48', '#b9d45a'],
  ['#2c6a4b', '#46905a', '#6fb468', '#9fd07e'],
];

/** Every crown in the valley: the planned shade trees, the great oak and the wild forest. */
export function crowns(wild: { x: number; y: number; z: number; s: number }[]): Crown[] {
  const oak = landmarkSpots.natura;
  return [
    ...trees.map(([x, z, s, golden]) => ({ x, y: 5 * s, z, r: 2.75 * s, h: 2.35 * s, leaves: 110, tones: golden ? autumn : summer })),
    // Leafy beds at the foot of each tree and around the fountain
    ...trees.flatMap(([x, z]) => Array.from({ length: 6 }, (_, j) => ({ x: x + Math.sin(j * 1.047) * 1.02, y: 0.36, z: z + Math.cos(j * 1.047) * 1.02, r: 0.62, h: 0.42, leaves: 11, tones: forest[j % 3] }))),
    ...Array.from({ length: 44 }, (_, i) => (i / 44) * Math.PI * 2)
      .filter((a) => Math.min(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) >= 0.5)
      .map((a, i) => ({ x: Math.sin(a) * 3.58, y: 0.32, z: Math.cos(a) * 3.58, r: 0.46, h: 0.34, leaves: 12, tones: forest[i % 3] })),
    { x: oak.x, y: 11.4, z: oak.z, r: 7.4, h: 4.7, leaves: 620, tones: summer },
    ...wild.map((t, i) => ({ x: t.x, y: t.y + 4.1 * t.s, z: t.z, r: 2.35 * t.s, h: 2.3 * t.s, leaves: 58, tones: forest[i % 3] })),
  ];
}

const card = (depth: boolean) => (s: { vertexShader: string; fragmentShader: string; uniforms: Record<string, T.IUniform> }, time: T.IUniform) => {
  s.uniforms.uTime = time;
  s.vertexShader = s.vertexShader
    .replace(
      '#include <common>',
      `#include <common>
      attribute vec4 aAt; attribute vec3 aOut; attribute vec2 aTurn; attribute vec3 aTone; uniform float uTime; varying vec3 vTone;`,
    )
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(aOut + vec3(0.0, 0.35, 0.0));')
    .replace(
      '#include <begin_vertex>',
      `vec3 side = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
      vec3 lift = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
      float roll = aTurn.x + sin(uTime * 1.3 + aAt.x * 0.4 + aTurn.x * 3.0) * 0.09;
      vec2 q = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * position.xy * aAt.w;
      vec3 transformed = aAt.xyz + side * q.x + lift * q.y;
      transformed.x += sin(uTime * 1.1 + aAt.x * 0.3 + aAt.z * 0.2) * 0.09;
      vTone = aTone;`,
    );
  if (!depth)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTone;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vTone;')
      .replace('#include <normal_fragment_begin>', upNormal);
};

export function Leaves({ list, density }: { list: Crown[]; density: number }) {
  const time = useMemo(() => ({ value: 0 }), []);
  const geo = useMemo(() => {
    const g = new T.InstancedBufferGeometry();
    const plane = new T.PlaneGeometry();
    g.index = plane.index;
    for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, plane.getAttribute(k));
    const at: number[] = [],
      out: number[] = [],
      turn: number[] = [],
      tone: number[] = [];
    const c = new T.Color(),
      d = new T.Color();
    let k = 0;
    for (const t of list) {
      const n = Math.round(t.leaves * density);
      for (let i = 0; i < n; i++) {
        k++;
        const y = 1 - (2 * (i + 0.5)) / n,
          ring = Math.sqrt(1 - y * y),
          a = i * 2.39996 + k * 0.01;
        // Three overlapping puffs give the outline its lumps
        const puff = 0.74 + 0.26 * Math.abs(Math.sin(a * 1.5 + t.x) * Math.cos(y * 3.2 + t.z));
        const nx = Math.cos(a) * ring,
          nz = Math.sin(a) * ring;
        const deep = 0.72 + 0.28 * hash(k, 2);
        at.push(t.x + nx * t.r * puff * deep, t.y + y * t.h * puff * deep, t.z + nz * t.r * puff * deep);
        at.push(t.r * (0.62 + hash(k, 4) * 0.24) * Math.min(1, 11 / Math.sqrt(n)) * 1.05);
        out.push(nx, y, nz);
        turn.push(hash(k, 6) * 6.28, 0);
        const f = Math.max(0, Math.min(2.99, ((y + 1) / 2) * 2.7 + (hash(k, 9) - 0.5) * 0.9)),
          b = Math.floor(f);
        c.set(t.tones[b]).lerp(d.set(t.tones[b + 1]), f - b);
        tone.push(c.r, c.g, c.b);
      }
    }
    g.setAttribute('aAt', new T.InstancedBufferAttribute(new Float32Array(at), 4));
    g.setAttribute('aOut', new T.InstancedBufferAttribute(new Float32Array(out), 3));
    g.setAttribute('aTurn', new T.InstancedBufferAttribute(new Float32Array(turn), 2));
    g.setAttribute('aTone', new T.InstancedBufferAttribute(new Float32Array(tone), 3));
    g.instanceCount = k;
    return g;
  }, [list, density]);
  const [mat, shade, map] = useMemo(() => {
    const map = leafTexture();
    const m = new T.MeshLambertMaterial({ map, alphaTest: 0.42, side: T.DoubleSide });
    m.onBeforeCompile = (s) => card(false)(s, time);
    const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: 0.42, side: T.DoubleSide });
    d.onBeforeCompile = (s) => card(true)(s, time);
    return [m, d, map] as const;
  }, [time]);
  useEffect(() => () => geo.dispose(), [geo]);
  useEffect(
    () => () => {
      mat.dispose();
      shade.dispose();
      map.dispose();
    },
    [mat, shade, map],
  );
  useFrame(({ clock }) => {
    time.value = clock.elapsedTime;
  });
  return <mesh geometry={geo} material={mat} customDepthMaterial={shade} frustumCulled={false} castShadow receiveShadow />;
}

/** Daisies, poppies and bluebells in drifts, never on a trail. */
export function Blossoms({ count }: { count: number }) {
  const ref = useRef<T.InstancedMesh>(null);
  const geo = useMemo(() => {
    const p: number[] = [],
      col: number[] = [],
      n: number[] = [];
    const tri = (a: number[], b: number[], c: number[], q: number[]) => {
      p.push(...a, ...b, ...c);
      for (let i = 0; i < 3; i++) {
        col.push(...q);
        n.push(0, 1, 0);
      }
    };
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3,
        w = 0.42;
      const at = (r: number, t: number, y: number) => [Math.cos(t) * r, y, Math.sin(t) * r];
      tri([0, 1, 0], at(0.26, a - w, 1.03), at(0.3, a, 1.07), [1, 1, 1]);
      tri([0, 1, 0], at(0.3, a, 1.07), at(0.26, a + w, 1.03), [1, 1, 1]);
      tri([0, 1.06, 0], at(0.09, a, 1.06), at(0.09, a + 1.05, 1.06), [1.4, 0.75, 0.05]);
    }
    for (const a of [0, 1.57]) {
      const x = Math.cos(a) * 0.025,
        z = Math.sin(a) * 0.025;
      tri([-x, 0, -z], [x, 0, z], [0, 1, 0], [0.12, 0.42, 0.08]);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    return g;
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  useLayoutEffect(() => {
    const o = new T.Object3D(),
      c = new T.Color();
    const tones = ['#ffffff', '#ff8fb0', '#ffe169', '#b79bff', '#ff7a5c', '#8fd3ff'];
    let n = 0;
    for (let k = 0; n < count && k < count * 12; k++) {
      const drift = Math.floor(k / 9);
      const a = hash(drift, 21) * 6.283,
        r = 17 + Math.sqrt(hash(drift, 33)) * 104;
      const x = Math.cos(a) * r + (hash(k, 41) - 0.5) * 3.6,
        z = Math.sin(a) * r + (hash(k, 43) - 0.5) * 3.6;
      if (clearance(x, z) < 0.7 || Math.abs(x - riverCenterX(z)) < 7.4) continue;
      o.position.set(x, groundHeightAt(x, z), z);
      o.rotation.set((hash(k, 5) - 0.5) * 0.5, hash(k, 7) * 6.28, (hash(k, 9) - 0.5) * 0.5);
      o.scale.setScalar(0.34 + hash(k, 11) * 0.22);
      o.updateMatrix();
      ref.current!.setMatrixAt(n, o.matrix);
      ref.current!.setColorAt(n, c.set(tones[drift % tones.length]));
      n++;
    }
    ref.current!.count = n;
    ref.current!.instanceMatrix.needsUpdate = true;
    ref.current!.computeBoundingSphere();
  }, [count]);
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshLambertMaterial
        vertexColors
        side={T.DoubleSide}
        onBeforeCompile={(s) => {
          s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', upNormal);
        }}
      />
    </instancedMesh>
  );
}

/** Rock grain, ledges and patches of grass, worked out per pixel so that the slopes hold up at any size. */
const relief = `
varying vec3 vLand;
float h3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float grain(vec3 p) { return n3(p * vec3(0.16, 0.34, 0.16)) * 0.55 + n3(p * vec3(0.42, 0.9, 0.42)) * 0.3 + n3(p * 1.3) * 0.15; }`;
/** Real relief around the valley: meadows, limestone and a little snow on the highest crests. */
export function Peaks() {
  const geo = useMemo(() => {
    const around = 420,
      rows = 34;
    const p: number[] = [],
      idx: number[] = [];
    // The slopes used to be laid on a coarse net: its shape is kept, with ledges and gullies in between.
    for (let j = 0; j < rows; j++)
      for (let i = 0; i <= around; i++) {
        const a = ((i % around) / around) * Math.PI * 2,
          k = j / (rows - 1),
          r = 172 + k * 92;
        const x = Math.cos(a) * r,
          z = Math.sin(a) * r;
        const ridge = 1 - Math.abs(noise(x * 0.021 + 31, z * 0.021 + 17) * 2 - 1);
        const crag = 1 - Math.abs(noise(x * 0.062 + 5, z * 0.062 + 2) * 2 - 1);
        const fine = 1 - Math.abs(noise(x * 0.17 + 9, z * 0.17 + 4) * 2 - 1);
        const h = Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.62) * (13 + ridge * ridge * 60 + crag * 15 + fine * 5 * Math.min(1, k * 2)) - 7;
        p.push(x, j ? h : -8, z);
      }
    for (let j = 0; j < rows - 1; j++)
      for (let i = 0; i < around; i++) {
        const a = j * (around + 1) + i,
          b = a + around + 1;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    // The ring closes on itself without a seam in the light.
    const n = g.attributes.normal;
    for (let j = 0; j < rows; j++) {
      const a = j * (around + 1),
        b = a + around,
        v = new T.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
      n.setXYZ(a, v.x, v.y, v.z);
      n.setXYZ(b, v.x, v.y, v.z);
    }
    return g;
  }, []);
  const mat = useMemo(() => {
    const m = new T.MeshLambertMaterial({ side: T.DoubleSide });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLand; varying vec3 vUpward;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLand = position; vUpward = normal;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vUpward;' + relief)
        .replace(
          '#include <color_fragment>',
          `float g0 = grain(vLand);
          float steepness = 1.0 - abs(normalize(vUpward).y);
          float bed = sin(vLand.y * 1.15 + g0 * 7.0);
          vec3 grass = mix(vec3(0.115, 0.30, 0.075), vec3(0.045, 0.17, 0.07), smoothstep(0.35, 0.62, n3(vLand * 0.07)));
          grass *= 0.78 + g0 * 0.5;
          vec3 rock = mix(vec3(0.33, 0.335, 0.30), vec3(0.50, 0.485, 0.42), g0) * (0.9 + 0.1 * bed);
          float bare = smoothstep(33.0, 54.0, vLand.y + (g0 - 0.5) * 34.0 + steepness * 10.0);
          float white = smoothstep(54.0, 60.0, vLand.y + (g0 - 0.5) * 22.0 - steepness * 5.0);
          diffuseColor.rgb = mix(mix(grass, rock, bare), vec3(0.93, 0.96, 1.0), white);`,
        )
        .replace(
          '#include <normal_fragment_begin>',
          `#include <normal_fragment_begin>
          {
            vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition);
            float up = (g0 * 5.0 + bed * 0.12) * mix(0.5, 1.0, bare) * (1.0 - white * 0.75);
            vec3 r1 = cross(dy, normal), r2 = cross(normal, dx);
            float det = dot(dx, r1);
            vec3 slope = sign(det) * (dFdx(up) * r1 + dFdy(up) * r2);
            normal = normalize(abs(det) * normal + slope * 1.0);
          }`,
        );
    };
    return m;
  }, []);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  return <mesh geometry={geo} material={mat} frustumCulled={false} />;
}

/** A flower with six cupped petals and a round heart. Its colour comes from each instance. */
export function flowerHead() {
  const p: number[] = [],
    col: number[] = [],
    idx: number[] = [];
  const put = (x: number, y: number, z: number, c: number[]) => (p.push(x, y, z), col.push(...c), p.length / 3 - 1);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.2,
      at = (r: number, t: number, y: number, c: number[]) => put(Math.cos(a + t) * r, y, Math.sin(a + t) * r, c);
    const o = at(0.1, 0, 0.05, [0.62, 0.6, 0.6]),
      l = at(1.02, -0.44, 0.34, [0.95, 0.95, 0.95]),
      m = at(0.85, 0, 0.18, [0.82, 0.82, 0.82]),
      t = at(1.42, 0, 0.42, [1.15, 1.15, 1.15]),
      r = at(1.02, 0.44, 0.34, [0.95, 0.95, 0.95]);
    idx.push(o, m, l, o, r, m, m, t, l, m, r, t);
  }
  const top = put(0, 0.42, 0, [1.7, 1.35, 0.35]);
  const rim = Array.from({ length: 6 }, (_, i) => put(Math.cos(i * 1.0472) * 0.36, 0.18, Math.sin(i * 1.0472) * 0.36, [1.35, 0.95, 0.2]));
  for (let i = 0; i < 6; i++) idx.push(top, rim[(i + 1) % 6], rim[i]);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Soft contact shade where walls meet the ground, which shadow maps alone miss. */
export function WallShade({ map }: { map: T.Texture }) {
  return (
    <>
      {footprints.concat({ ...footprints[0], id: 'home', minX: home.x - 5.2, maxX: home.x + 5.2, minZ: home.z - 4.8, maxZ: home.z + 4.8 }).map((b) => (
        <mesh key={b.id} position={[(b.minX + b.maxX) / 2, 0.075, (b.minZ + b.maxZ) / 2]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[(b.maxX - b.minX) * 1.55, (b.maxZ - b.minZ) * 1.55]} />
          <meshBasicMaterial map={map} transparent opacity={0.55} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

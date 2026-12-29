import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { createPortal, useFrame } from '@react-three/fiber';
import * as T from 'three';
import { dress } from './paint';

/** What a dragon is doing. Whoever moves it writes here every frame. */
export interface DragonMotion {
  /** Metres per second over the ground. */
  speed: number;
  /** 0 on the ground, 1 in the air. */
  air: number;
  vy: number;
  turn: number;
  /** Shows joy: jumps on the ground, loops its tail in the air. */
  joy: number;
}
export const calm = (): DragonMotion => ({ speed: 0, air: 0, vy: 0, turn: 0, joy: 0 });
/** 1 hatchling, 2 young, 3 grown. */
export type DragonAge = 1 | 2 | 3;
export interface DragonTone {
  scale: string;
  belly: string;
  wing: string;
  horn: string;
}
export const tones: Record<'brave' | 'curious' | 'kind' | 'plain', DragonTone> = {
  plain: { scale: '#2fae8c', belly: '#ffe3a3', wing: '#ff9d52', horn: '#fff1d2' },
  brave: { scale: '#e0503a', belly: '#ffdc8f', wing: '#ffb52e', horn: '#fff1d2' },
  curious: { scale: '#3f78e0', belly: '#d9f0ff', wing: '#9c7bff', horn: '#ffe9a8' },
  kind: { scale: '#38b36b', belly: '#fff0b8', wing: '#ff8fb4', horn: '#fff1d2' },
};
const build = { 1: { head: 1.62, neck: 0.62, body: 0.86, wing: 0.55, tail: 0.72, leg: 0.8 }, 2: { head: 1.24, neck: 0.85, body: 0.94, wing: 0.82, tail: 0.9, leg: 0.95 }, 3: { head: 1, neck: 1, body: 1, wing: 1.12, tail: 1.05, leg: 1 } } as const;

/** Rounded body along Z. Each ring: z, height, half width, half depth. */
function loft(rings: [number, number, number, number][], n = 26) {
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  rings.forEach(([z, y, w, h], i) => {
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * Math.PI * 2;
      pos.push(Math.sin(a) * w, y + Math.cos(a) * h, z);
      uv.push(k / n, i / (rings.length - 1));
    }
  });
  for (let i = 0; i < rings.length - 1; i++)
    for (let k = 0; k < n; k++) {
      const a = i * (n + 1) + k,
        b = a + n + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // The seam at the top would show as a line of light.
  const m = g.attributes.normal;
  rings.forEach((_, i) => {
    const a = i * (n + 1),
      b = a + n;
    const x = m.getX(a) + m.getX(b),
      y = m.getY(a) + m.getY(b),
      z = m.getZ(a) + m.getZ(b),
      l = Math.hypot(x, y, z) || 1;
    m.setXYZ(a, x / l, y / l, z / l);
    m.setXYZ(b, x / l, y / l, z / l);
  });
  return g;
}
const smooth = (points: [number, number, number, number][], n: number) => {
  const a = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(p[0], p[1], 0))),
    b = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(p[2], p[3], 0)));
  return Array.from({ length: n }, (_, i): [number, number, number, number] => {
    const p = a.getPoint(i / (n - 1)),
      q = b.getPoint(i / (n - 1));
    return [p.x, p.y, Math.max(0.004, q.x), Math.max(0.004, q.y)];
  });
};
const tailBones = 7,
  neckBones = 3;
type Ring = { z: number; y: number; w: number; h: number };
const mix = T.MathUtils.lerp;
/** The whole spine is one skin, from the tip of the tail to the back of the head, so no joint can open. */
function spine(age: DragonAge) {
  const k = build[age],
    B = k.body,
    tl = 0.31 * k.tail,
    nl = 0.3 * k.neck;
  const z0 = -0.78 * B,
    z1 = 0.78 * B,
    back = z0 - tl * (tailBones + 0.55),
    front = z1 + nl * neckBones;
  // Height and half sizes along the animal.
  const keys: [number, number, number, number][] = [
    [back, 0.02, 0.006, 0.006],
    [z0 - tl * 6, 0.02, 0.045 * B, 0.05 * B],
    [z0 - tl * 4, 0.02, 0.085 * B, 0.09 * B],
    [z0 - tl * 2, 0.02, 0.135 * B, 0.14 * B],
    [z0, 0.02, 0.215 * B, 0.22 * B],
    [-0.5 * B, 0.01, 0.345 * B, 0.34 * B],
    [-0.1 * B, -0.01, 0.435 * B, 0.42 * B],
    [0.3 * B, 0.03 * B, 0.42 * B, 0.44 * B],
    [0.6 * B, 0.12 * B, 0.31 * B, 0.35 * B],
    [z1, 0.2 * B, 0.215 * B, 0.24 * B],
    [z1 + nl, 0.2 * B, 0.165 * B, 0.18 * B],
    [z1 + nl * 2, 0.2 * B, 0.145 * B, 0.155 * B],
    [front, 0.2 * B, 0.14 * B * (age === 1 ? 1.25 : 1), 0.145 * B * (age === 1 ? 1.25 : 1)],
  ];
  const at = (z: number): Ring => {
    let i = 0;
    while (i < keys.length - 2 && z > keys[i + 1][0]) i++;
    const a = keys[i],
      b = keys[i + 1],
      u = T.MathUtils.clamp((z - a[0]) / (b[0] - a[0]), 0, 1),
      p = keys[i - 1] ?? a,
      q = keys[i + 2] ?? b;
    const curve = (n: 1 | 2 | 3) => {
      const m0 = ((b[n] - p[n]) / (b[0] - p[0] || 1)) * (b[0] - a[0]),
        m1 = ((q[n] - a[n]) / (q[0] - a[0] || 1)) * (b[0] - a[0]),
        u2 = u * u,
        u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * a[n] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[n] + (u3 - u2) * m1;
    };
    return { z, y: curve(1), w: Math.max(0.004, curve(2)), h: Math.max(0.004, curve(3)) };
  };
  const rings = 92,
    n = 34,
    pos: number[] = [],
    side: number[] = [],
    si: number[] = [],
    sw: number[] = [],
    idx: number[] = [];
  // Bones: 0 body, 1..7 tail, 8..10 neck. The weight slides from one to the next around each joint.
  const joints = [...Array.from({ length: tailBones }, (_, i) => z0 - tl * i), ...Array.from({ length: neckBones }, (_, i) => z1 + nl * i)];
  const weigh = (z: number): [number, number, number] => {
    if (z < 0) {
      const u = (z0 - z) / tl,
        i = Math.floor(u + 0.5),
        f = T.MathUtils.smoothstep(u + 0.5 - i, 0, 1);
      const bone = (c: number) => (c <= 0 ? 0 : Math.min(tailBones, c));
      return [bone(i), bone(i + 1), f];
    }
    const u = (z - z1) / nl,
      i = Math.floor(u + 0.5),
      f = T.MathUtils.smoothstep(u + 0.5 - i, 0, 1);
    const bone = (c: number) => (c <= 0 ? 0 : tailBones + Math.min(neckBones, c));
    return [bone(i), bone(i + 1), f];
  };
  for (let i = 0; i <= rings; i++) {
    const r = at(mix(back, front, i / rings)),
      [a, b, f] = weigh(r.z);
    for (let k2 = 0; k2 <= n; k2++) {
      const q = (k2 / n) * Math.PI * 2,
        c = Math.cos(q);
      // A little flatter under the belly.
      pos.push(Math.sin(q) * r.w, r.y + (c < 0 ? c * 0.93 : c) * r.h, r.z);
      side.push(c, r.z);
      si.push(a, b, 0, 0);
      sw.push(1 - f, f, 0, 0);
    }
  }
  for (let i = 0; i < rings; i++)
    for (let k2 = 0; k2 < n; k2++) {
      const a = i * (n + 1) + k2,
        b = a + n + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('aSide', new T.Float32BufferAttribute(side, 2));
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = g.attributes.normal;
  for (let i = 0; i <= rings; i++) {
    const a = i * (n + 1),
      b = a + n,
      v = new T.Vector3(m.getX(a) + m.getX(b), m.getY(a) + m.getY(b), m.getZ(a) + m.getZ(b)).normalize();
    m.setXYZ(a, v.x, v.y, v.z);
    m.setXYZ(b, v.x, v.y, v.z);
  }
  return { g, at, joints, tl, nl, z0, z1, neckY: 0.2 * B };
}
/** One leg, thick at the hip and round at the paw. It starts inside the body. */
function limb() {
  const rows: [number, number, number, number][] = [
    [0.3, 0, 0.02, 0.05],
    [0.2, 0, 0.09, 0.15],
    [0.06, 0, 0.135, 0.19],
    [-0.12, 0.01, 0.145, 0.185],
    [-0.28, 0.025, 0.112, 0.135],
    [-0.42, 0, 0.082, 0.094],
    [-0.54, -0.005, 0.08, 0.094],
    [-0.62, 0.035, 0.11, 0.145],
    [-0.67, 0.055, 0.12, 0.17],
    [-0.695, 0.055, 0.09, 0.14],
    [-0.7, 0.055, 0.01, 0.01],
  ];
  const pts = rows.map(([y, z, w, d]) => [new T.Vector3(y, z, 0), new T.Vector3(w, d, 0)] as const),
    a = new T.CatmullRomCurve3(pts.map((p) => p[0])),
    b = new T.CatmullRomCurve3(pts.map((p) => p[1]));
  const n = 20,
    m = 30,
    pos: number[] = [],
    idx: number[] = [];
  for (let i = 0; i <= m; i++) {
    const p = a.getPoint(i / m),
      q = b.getPoint(i / m);
    for (let k = 0; k <= n; k++) {
      const t = (k / n) * Math.PI * 2;
      pos.push(Math.sin(t) * Math.max(0.004, q.x), p.x, p.y + Math.cos(t) * Math.max(0.004, q.y));
    }
  }
  for (let i = 0; i < m; i++)
    for (let k = 0; k < n; k++) {
      const p = i * (n + 1) + k,
        q = p + n + 1;
      idx.push(p, q, p + 1, p + 1, q, q + 1);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('aSide', new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2).fill(1), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const elbow = 1.05,
  reach = 2.5;
/** A wing in one piece: the skin, the arm and the fingers bend together at the elbow. Vertex colour 1 is skin and 0 is arm. */
function wing() {
  const lead = new T.CatmullRomCurve3([new T.Vector3(0, 0, 0.22), new T.Vector3(0.5, 0, 0.42), new T.Vector3(elbow, 0, 0.4), new T.Vector3(1.75, 0, 0.18), new T.Vector3(reach, 0, -0.42)]);
  const pos: number[] = [],
    col: number[] = [],
    si: number[] = [],
    sw: number[] = [],
    idx: number[] = [];
  const add = (p: T.Vector3, skin: number) => {
    pos.push(p.x, p.y, p.z);
    col.push(skin);
    const f = T.MathUtils.smoothstep(p.x, elbow - 0.16, elbow + 0.16);
    si.push(0, 1, 0, 0);
    sw.push(1 - f, f, 0, 0);
    return pos.length / 3 - 1;
  };
  const tips = [0, 0.3, 0.52, 0.74, 1];
  const rear = (u: number) => {
    let i = 0;
    while (i < tips.length - 2 && u > tips[i + 1]) i++;
    const f = (u - tips[i]) / (tips[i + 1] - tips[i]);
    return -0.66 + 0.24 * u ** 3 + Math.sin(f * Math.PI) * 0.2;
  };
  const point = (u: number, v: number) => {
    const p = lead.getPoint(u);
    return new T.Vector3(p.x - v * 0.1 * u, -Math.sin(v * Math.PI * 0.8) * 0.1 * Math.sin(Math.min(1, u * 1.1) * Math.PI), mix(p.z, rear(u), v));
  };
  const U = 44,
    V = 9;
  for (let i = 0; i <= U; i++) for (let k = 0; k <= V; k++) add(point(i / U, k / V), 1);
  for (let i = 0; i < U; i++)
    for (let k = 0; k < V; k++) {
      const a = i * (V + 1) + k,
        b = a + V + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const tube = (path: (t: number) => T.Vector3, r0: number, r1: number, steps: number) => {
    const n = 8,
      start = pos.length / 3;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        p = path(t),
        d = path(Math.min(1, t + 0.01)).sub(path(Math.max(0, t - 0.01))).normalize(),
        x = new T.Vector3(0, 1, 0).cross(d).normalize(),
        y = d.clone().cross(x),
        r = mix(r0, r1, t);
      for (let k = 0; k <= n; k++) {
        const a = (k / n) * Math.PI * 2;
        add(p.clone().addScaledVector(x, Math.cos(a) * r).addScaledVector(y, Math.sin(a) * r), 0);
      }
    }
    for (let i = 0; i < steps; i++)
      for (let k = 0; k < n; k++) {
        const a = start + i * (n + 1) + k,
          b = a + n + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
  };
  tube((t) => lead.getPoint(t), 0.062, 0.014, 40);
  for (const u of [0.42, 0.52, 0.74]) tube((t) => point(u, t).add(new T.Vector3(0, 0.012, 0)), 0.026, 0.008, 8);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('aSkin', new T.Float32BufferAttribute(col, 1));
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4));
  g.setIndex(idx);
  g.computeVertexNormals();
  const left = g.clone();
  left.scale(-1, 1, 1);
  const order = Array.from(left.index!.array);
  for (let i = 0; i < order.length; i += 3) [order[i + 1], order[i + 2]] = [order[i + 2], order[i + 1]];
  left.setIndex(order);
  left.computeVertexNormals();
  return [left, g] as const;
}
/** Belly plates below and small scales on the back, drawn by the shader over the whole skin. */
function scaly(m: T.MeshStandardMaterial, belly: string) {
  const base = m.onBeforeCompile,
    tint = { value: new T.Color(belly) };
  m.onBeforeCompile = (s, r) => {
    base.call(m, s, r);
    s.uniforms.uBelly = tint;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aSide; varying vec2 vSide;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSide = aSide;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSide; uniform vec3 uBelly;').replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      { float down = smoothstep(.36, .44, -vSide.x);
        float seam = abs(fract(vSide.y * 6.5) - .5) * 2.;
        vec3 plate = uBelly * mix(.76, 1., smoothstep(.0, .22, 1. - seam)) * mix(.94, 1.05, fract(vSide.y * 6.5));
        float across = acos(clamp(vSide.x, -1., 1.)) * 7.; float row = vSide.y * 15.; across += .5 * mod(floor(row), 2.);
        vec2 q = vec2(fract(across) - .5, fract(row)); float edge = smoothstep(.5, .62, length(vec2(q.x * 1.1, q.y - .35)));
        vec3 back = diffuseColor.rgb * mix(1.05, .84, edge) * mix(.86, 1.08, smoothstep(-.3, 1., vSide.x));
        diffuseColor.rgb = mix(back, plate, down); }`,
    );
  };
  const key = m.customProgramCacheKey();
  m.customProgramCacheKey = () => key + '-scaly';
  return m;
}
/** Arm colour over the skin of the wing, and light that comes through it. */
function winged(m: T.MeshStandardMaterial, arm: string) {
  const tint = { value: new T.Color(arm) };
  m.onBeforeCompile = (s) => {
    s.uniforms.uArm = tint;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSkin; varying float vSkin;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkin = aSkin;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSkin; uniform vec3 uArm;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(uArm, diffuseColor.rgb, step(.5, vSkin));').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= step(.5, vSkin);');
  };
  m.customProgramCacheKey = () => 'dragon-wing';
  return m;
}
const spines = new Map<DragonAge, ReturnType<typeof spine>>();
const spineOf = (age: DragonAge) => spines.get(age) ?? spines.set(age, spine(age)).get(age)!;
const shapes = (() => {
  let made: ReturnType<typeof make> | null = null;
  const make = () => ({
    leg: limb(),
    wing: wing(),
    skull: loft(smooth([[-0.36, -0.02, 0.05, 0.06], [-0.26, 0, 0.17, 0.18], [-0.06, 0.055, 0.262, 0.245], [0.14, 0.035, 0.24, 0.2], [0.34, -0.02, 0.18, 0.128], [0.52, -0.025, 0.15, 0.108], [0.63, -0.035, 0.1, 0.075], [0.67, -0.04, 0.015, 0.02]], 32), 30),
    jaw: loft(smooth([[-0.2, 0.05, 0.08, 0.05], [-0.04, 0.02, 0.175, 0.07], [0.16, 0, 0.17, 0.062], [0.38, 0.005, 0.135, 0.046], [0.53, 0.015, 0.07, 0.03], [0.57, 0.02, 0.01, 0.01]], 18), 22),
  });
  return () => (made ??= make());
})();

export function Dragon({ age, tone, motion, scale = 1 }: { age: DragonAge; tone: DragonTone; motion: RefObject<DragonMotion>; scale?: number }) {
  const k = build[age],
    g = shapes();
  const root = useRef<T.Group>(null),
    head = useRef<T.Group>(null),
    jaw = useRef<T.Mesh>(null),
    lids = useRef<T.Group>(null);
  const legs = useRef<(T.Group | null)[]>([]);
  const m = useMemo(
    () => ({
      hide: scaly(dress(new T.MeshStandardMaterial({ color: tone.scale, roughness: 0.46 }), { rim: 0.5, glow: '#eafff6' }), tone.belly),
      scale: dress(new T.MeshStandardMaterial({ color: tone.scale, roughness: 0.46 }), { rim: 0.5, glow: '#eafff6' }),
      belly: dress(new T.MeshStandardMaterial({ color: tone.belly, roughness: 0.6 }), { rim: 0.2 }),
      wing: new T.MeshStandardMaterial({ color: tone.wing, emissive: tone.wing, emissiveIntensity: 0.22, roughness: 0.55, side: T.DoubleSide }),
      sail: winged(new T.MeshStandardMaterial({ color: tone.wing, emissive: tone.wing, emissiveIntensity: 0.26, roughness: 0.55, side: T.DoubleSide }), tone.scale),
      horn: new T.MeshStandardMaterial({ color: tone.horn, roughness: 0.4 }),
      eye: new T.MeshPhysicalMaterial({ color: '#fffdf4', roughness: 0.15, clearcoat: 1 }),
      iris: new T.MeshPhysicalMaterial({ color: '#ffb01f', emissive: '#c25a00', emissiveIntensity: 0.35, roughness: 0.15, clearcoat: 1 }),
      dark: new T.MeshPhysicalMaterial({ color: '#17131c', roughness: 0.12, clearcoat: 1 }),
      shine: new T.MeshBasicMaterial({ color: '#ffffff' }),
    }),
    [tone],
  );
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  const rig = useMemo(() => {
    const sp = spineOf(age),
      all = Array.from({ length: 1 + tailBones + neckBones }, () => new T.Bone());
    all.forEach((b, i) => {
      if (!i) return;
      const first = i === 1 || i === 1 + tailBones;
      (first ? all[0] : all[i - 1]).add(b);
      if (i <= tailBones) b.position.set(0, first ? 0.02 : 0, first ? sp.z0 : -sp.tl);
      else b.position.set(0, first ? sp.neckY : 0, first ? sp.z1 : sp.nl);
    });
    const mesh = new T.SkinnedMesh(sp.g, m.hide);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.add(all[0]);
    mesh.bind(new T.Skeleton(all));
    // Spikes along the back, each on the bone that carries it.
    const cone = new T.ConeGeometry(0.052, 0.2, 7);
    cone.translate(0, 0.075, 0);
    for (let z = sp.z0 - sp.tl * 6.3; z < sp.z1 + sp.nl * 2.7; z += 0.235 * k.body) {
      const r = sp.at(z),
        near = z < sp.z0 ? Math.min(tailBones, 1 + Math.floor((sp.z0 - z) / sp.tl)) : z > sp.z1 ? 1 + tailBones + Math.min(neckBones - 1, Math.floor((z - sp.z1) / sp.nl)) : 0;
      const spike = new T.Mesh(cone, m.horn),
        bone = all[near],
        from = near === 0 ? [0, 0] : near <= tailBones ? [0.02, sp.z0 - sp.tl * (near - 1)] : [sp.neckY, sp.z1 + sp.nl * (near - 1 - tailBones)];
      spike.position.set(0, r.y + r.h * 0.96 - from[0], z - from[1]);
      spike.rotation.x = -0.45;
      spike.scale.setScalar(0.42 + r.h * 1.5);
      bone.add(spike);
    }
    const wings = [0, 1].map((side) => {
      const shoulder = new T.Bone(),
        joint = new T.Bone(),
        w = new T.SkinnedMesh(g.wing[side], m.sail);
      shoulder.add(joint);
      joint.position.x = (side ? 1 : -1) * elbow;
      w.castShadow = true;
      w.frustumCulled = false;
      w.add(shoulder);
      w.bind(new T.Skeleton([shoulder, joint]));
      return { w, shoulder, joint };
    });
    return { mesh, tail: all.slice(1, 1 + tailBones), neck: all.slice(1 + tailBones), wings, cone, nl: sp.nl };
  }, [age, m, g, k.body]);
  useEffect(() => () => (rig.cone.dispose(), rig.mesh.skeleton.dispose(), rig.wings.forEach((x) => x.w.skeleton.dispose())), [rig]);
  const s = useRef({ flap: 0, step: 0, air: 0, blink: 2, turn: 0 });

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      t = clock.elapsedTime,
      q = motion.current,
      v = s.current;
    if (!q || !root.current) return;
    const damp = T.MathUtils.damp;
    v.air = damp(v.air, q.air, 6, dt);
    v.turn = damp(v.turn, q.turn, 6, dt);
    const effort = 0.55 + Math.max(0, q.vy) * 0.09 + (q.speed < 6 ? 0.45 : 0) + q.joy * 0.4;
    v.flap += dt * T.MathUtils.lerp(1.4, 5.4 * Math.min(1.5, effort) + 1.2, v.air) * (age === 1 ? 1.8 : 1);
    v.step += dt * q.speed * 1.9;
    const beat = Math.sin(v.flap),
      walk = (1 - v.air) * Math.min(1, q.speed / 3);
    root.current.position.y = beat * -0.09 * v.air + Math.abs(Math.sin(v.step)) * 0.05 * walk + Math.max(0, Math.sin(t * 7)) * 0.22 * q.joy * (1 - v.air) + Math.sin(t * 1.7) * 0.012;
    root.current.rotation.x = -T.MathUtils.clamp(q.vy * 0.045, -0.45, 0.45) * v.air;
    root.current.rotation.z = -v.turn * 0.55 * v.air;
    rig.neck.forEach((n, i) => {
      n.rotation.x = T.MathUtils.lerp([-0.95, 0.1, 0.42][i], [-0.3, 0.12, 0.16][i], v.air) + Math.sin(t * 1.6 + i) * 0.03;
      n.rotation.y = v.turn * 0.24 + Math.sin(t * 0.6 + i * 0.4) * 0.07 * (1 - v.air);
    });
    if (head.current) {
      head.current.rotation.x = T.MathUtils.lerp(0.42, 0.02, v.air) + Math.sin(t * 1.6 + 2) * 0.04;
      head.current.rotation.z = Math.sin(t * 0.45) * 0.14 * (1 - v.air);
    }
    if (jaw.current) jaw.current.rotation.x = 0.06 + Math.max(0, Math.sin(t * 0.9)) * 0.05 + q.joy * 0.34;
    rig.tail.forEach((n, i) => {
      n.rotation.y = Math.sin(t * (1.6 + q.joy * 5) - i * 0.55) * (0.1 + q.joy * 0.1) - v.turn * 0.12;
      n.rotation.x = T.MathUtils.lerp(i < 2 ? -0.16 : 0.09, 0.02, v.air) + Math.sin(v.flap - i * 0.5) * 0.045 * v.air;
    });
    legs.current.forEach((n, i) => n && (n.rotation.x = T.MathUtils.lerp(Math.sin(v.step + [0, Math.PI, Math.PI, 0][i]) * 0.6 * walk, i < 2 ? 0.9 : 1.15, v.air)));
    for (const side of [0, 1]) {
      const { shoulder: w, joint: tip } = rig.wings[side],
        d = side ? 1 : -1;
      // Folded against the back on the ground, a full beat in the air.
      w.rotation.set(0, d * T.MathUtils.lerp(0.72, -0.05, v.air), d * T.MathUtils.lerp(0.78 + Math.sin(t * 1.5) * 0.03, beat * 0.62 + 0.12, v.air), 'YZX');
      tip.rotation.set(0, d * T.MathUtils.lerp(1.55, -0.08, v.air), d * T.MathUtils.lerp(-0.35, Math.sin(v.flap - 0.9) * 0.55, v.air), 'YZX');
    }
    v.blink -= dt;
    if (v.blink < -0.13) v.blink = 1.6 + ((t * 7.3) % 3);
    if (lids.current) lids.current.scale.y = v.blink < 0 ? 0.08 : 1;
  });

  return (
    <group scale={scale}>
      <group ref={root}>
        <group position-y={0.72 * k.leg + 0.08}>
          <primitive object={rig.mesh} />
          {createPortal(
              <group ref={head} position-z={rig.nl + 0.12 * k.head} scale={k.head}>
                <mesh geometry={g.skull} material={m.scale} castShadow dispose={null} />
                <mesh ref={jaw} geometry={g.jaw} material={m.belly} position={[0, -0.115, 0.06]} dispose={null} />
                <group ref={lids} position={[0, 0.115, 0.1]}>
                  {[-1, 1].map((d) => (
                    <group key={d} position={[d * 0.185, 0, 0]} rotation-y={d * 0.78}>
                      <mesh material={m.eye} scale={[0.98, 1.12, 0.62]}>
                        <sphereGeometry args={[0.105, 20, 16]} />
                      </mesh>
                      <mesh material={m.iris} position={[-d * 0.008, 0, 0.034]} scale={[0.92, 1.1, 0.55]}>
                        <sphereGeometry args={[0.078, 18, 14]} />
                      </mesh>
                      <mesh material={m.dark} position={[-d * 0.01, 0, 0.054]} scale={[0.62, 1.25, 0.5]}>
                        <sphereGeometry args={[0.052, 16, 12]} />
                      </mesh>
                      {/* Upper lid */}
                      <mesh material={m.scale} rotation={[-0.3, 0, -d * 0.16]} scale={[1.06, 1.18, 0.8]}>
                        <sphereGeometry args={[0.108, 20, 8, 0, Math.PI * 2, 0, 1.12]} />
                      </mesh>
                      <mesh material={m.shine} position={[0.022, 0.034, 0.079]}>
                        <sphereGeometry args={[0.015, 10, 8]} />
                      </mesh>
                    </group>
                  ))}
                </group>
                {[-1, 1].map((d) => (
                  <group key={d}>
                    <mesh position={[d * 0.075, 0.035, 0.545]} material={m.dark}>
                      <sphereGeometry args={[0.02, 10, 8]} />
                    </mesh>
                    <mesh position={[d * 0.13, 0.31, -0.13]} rotation={[-0.75, 0, -d * 0.28]} material={m.horn} castShadow>
                      <coneGeometry args={[0.05, age === 1 ? 0.13 : 0.34, 10]} />
                    </mesh>
                    <mesh position={[d * 0.27, 0.05, -0.16]} rotation={[-0.4, 0, -d * 1.25]} scale={[0.4, 1, 1]} material={m.wing}>
                      <coneGeometry args={[0.1, 0.27, 10]} />
                    </mesh>
                  </group>
                ))}
              </group>,
            rig.neck[neckBones - 1],
          )}
          {createPortal(
            <mesh position-z={-0.42 * k.tail} rotation={[-Math.PI / 2, 0, 0]} scale={[1.1, 1, 0.22]} material={m.wing} castShadow>
              <coneGeometry args={[0.17, 0.4, 4]} />
            </mesh>,
            rig.tail[tailBones - 1],
          )}
          {(
            [
              [-0.25, 0.46],
              [0.25, 0.46],
              [-0.24, -0.46],
              [0.24, -0.46],
            ] as const
          ).map(([x, z], i) => (
            <group key={i} ref={(e) => void (legs.current[i] = e)} position={[x * k.body, -0.1, z * k.body]} scale={k.leg}>
              <mesh geometry={g.leg} material={m.scale} castShadow dispose={null} />
              {[-0.07, 0, 0.07].map((a) => (
                <mesh key={a} position={[a, -0.675, 0.225]} rotation-x={1.45} material={m.horn}>
                  <coneGeometry args={[0.026, 0.09, 7]} />
                </mesh>
              ))}
            </group>
          ))}
          {[0, 1].map((side) => {
            const d = side ? 1 : -1;
            return (
              <group key={side} position={[d * 0.2 * k.body, 0.3 * k.body, 0.18 * k.body]} scale={k.wing * 1.3}>
                <primitive object={rig.wings[side].w} />
              </group>
            );
          })}
        </group>
      </group>
    </group>
  );
}

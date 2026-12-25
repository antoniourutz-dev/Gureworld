import { useEffect, useMemo, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import type { WorldRuntimeState } from './RuntimeBridge';

/** One clock for every moving surface: clouds, water, neon seams and grass. */
export const surfaceTime = { value: 0 };
export function SurfaceClock() {
  useFrame(({ clock }) => void (surfaceTime.value = clock.elapsedTime));
  return null;
}
const noise = `
  float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  vec2 h22(vec2 p){ float n = h21(p); return vec2(n, h21(p + n + 7.1)); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0.0, a = 0.5; for(int i=0;i<4;i++){ s += a*vn(p); p = mat2(1.6,1.2,-1.2,1.6)*p + 3.1; a *= 0.5; } return s; }`;

export interface SkyLook {
  top: string;
  mid: string;
  horizon: string;
  /** Direction of the sun or moon. */
  sun: [number, number, number];
  glow: string;
  cloud: string;
  shade: string;
  /** 0 clear to 1 overcast. */
  cover: number;
  stars?: number;
}
export function skyMaterial(k: SkyLook) {
  return new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      uTop: { value: new T.Color(k.top) },
      uMid: { value: new T.Color(k.mid) },
      uHorizon: { value: new T.Color(k.horizon) },
      uGlow: { value: new T.Color(k.glow) },
      uCloud: { value: new T.Color(k.cloud) },
      uShade: { value: new T.Color(k.shade) },
      uSun: { value: new T.Vector3(...k.sun).normalize() },
      uCover: { value: k.cover },
      uStars: { value: k.stars ?? 0 },
      uTime: surfaceTime,
    },
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uTop, uMid, uHorizon, uGlow, uCloud, uShade, uSun; uniform float uCover, uStars, uTime; varying vec3 vDir;
      ${noise}
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 c = mix(uHorizon, uMid, smoothstep(0.0, 0.34, h));
        c = mix(c, uTop, smoothstep(0.28, 0.88, h));
        float s = max(0.0, dot(d, uSun));
        if (uStars > 0.0) {
          vec2 q = d.xz / (0.35 + abs(d.y)) * 46.0; vec2 cell = floor(q); float r = h21(cell);
          vec2 o = fract(q) - 0.5 - (h22(cell) - 0.5) * 0.7;
          float tw = 0.65 + 0.35 * sin(uTime * (1.0 + r * 3.0) + r * 40.0);
          c += uStars * step(0.86, r) * smoothstep(0.1 + r * 0.05, 0.0, length(o)) * tw * smoothstep(0.02, 0.25, h);
        }
        c += uGlow * (pow(s, 700.0) * 2.2 + pow(s, 42.0) * 0.32 + pow(s, 6.0) * 0.16);
        if (uCover > 0.0 && d.y > 0.015) {
          vec2 q = d.xz / (d.y + 0.16) * 0.95 + vec2(uTime * 0.006, uTime * 0.002);
          float n = fbm(q * 1.35);
          float body = smoothstep(1.0 - uCover, 1.24 - uCover, n + 0.24);
          float lit = fbm(q * 1.35 + uSun.xz * 0.17);
          vec3 cl = mix(uShade, uCloud, clamp(0.55 + (n - lit) * 3.2 + s * 0.35, 0.0, 1.0));
          cl += uGlow * pow(s, 9.0) * 0.35;
          c = mix(c, cl, body * smoothstep(0.015, 0.2, d.y) * 0.94);
        }
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

export type Paving = 'marble' | 'parquet' | 'flags' | 'tech' | 'terrazzo' | 'sand' | 'meadow' | 'forest';
/** Each function returns colour in rgb and height in a. Height also bends the light. */
const pave: Record<Paving, string> = {
  marble: `vec4 pave(vec2 p){
    float r = length(p); float ring = floor(r / 1.55); float n = max(6.0, floor(ring * 5.0 + 6.0)); float a = (atan(p.y, p.x) / 6.28318 + 0.5) * n + mod(ring, 2.0) * 0.5;
    vec2 id = vec2(ring, floor(a)); float t = h21(id + 3.7);
    float jr = min(fract(r / 1.55), 1.0 - fract(r / 1.55)) * 1.55; float ja = min(fract(a), 1.0 - fract(a)) * 6.28318 * r / n; float j = min(jr, ja);
    float v = abs(fbm(p * 0.9 + t * 9.0 + fbm(p * 2.3 + t * 3.0) * 1.7) - 0.47);
    vec3 c = mix(vec3(0.80, 0.86, 0.93), vec3(0.62, 0.74, 0.88), step(0.72, t)); c = mix(c, vec3(0.93, 0.95, 0.97), step(t, 0.35));
    c = mix(c, c * vec3(0.62, 0.72, 0.85), smoothstep(0.045, 0.0, v) * 0.55);
    float gold = step(0.5, 1.0 - step(0.5, abs(mod(ring, 4.0) - 3.0))) * smoothstep(0.075, 0.06, fract(r / 1.55) * 1.55);
    float g = smoothstep(0.018, 0.034, j); c = mix(c * 0.5, c, g); c = mix(c, vec3(0.86, 0.62, 0.22), gold);
    return vec4(c, g * 0.03); }`,
  parquet: `vec4 pave(vec2 p){
    float r = length(p); float ring = floor(r / 0.62); float n = floor(ring * 1.9 + 8.0); float a = (atan(p.y, p.x) / 6.28318 + 0.5) * n + h21(vec2(ring, 2.0));
    vec2 id = vec2(ring, floor(a)); float t = h21(id);
    float jr = min(fract(r / 0.62), 1.0 - fract(r / 0.62)) * 0.62; float ja = min(fract(a), 1.0 - fract(a)) * 6.28318 * r / n; float j = min(jr, ja);
    float grain = vn(vec2(fract(a) * 6.28318 * r / n * 1.3 + t * 20.0, r * 19.0 + t * 50.0)) * 0.6 + vn(vec2(fract(a) * 3.0 + t * 9.0, r * 52.0)) * 0.4;
    vec3 c = mix(vec3(0.47, 0.24, 0.10), vec3(0.74, 0.45, 0.20), t * 0.7 + grain * 0.42);
    float inlay = step(5.5, mod(ring, 8.0)) * step(mod(ring, 8.0), 6.5); c = mix(c, mix(vec3(0.24, 0.10, 0.06), vec3(0.95, 0.70, 0.30), step(0.55, fract(a))), inlay * 0.85);
    float g = smoothstep(0.004, 0.016, j); return vec4(c * mix(0.42, 1.0, g), g * 0.012 + grain * 0.003); }`,
  flags: `vec4 pave(vec2 p){
    vec2 q = p * 0.78 + (vec2(vn(p * 0.8), vn(p * 0.8 + 9.0)) - 0.5) * 0.35; vec2 i = floor(q), f = fract(q); float a = 9.0, b = 9.0; vec2 id;
    for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o = vec2(x, y); vec2 w = o + h22(i + o) * 0.82 - f; float d = dot(w, w); if(d < a){ b = a; a = d; id = i + o; } else if(d < b) b = d; }
    float e = sqrt(b) - sqrt(a); float t = h21(id + 1.3); float dust = fbm(p * 2.4 + t * 5.0);
    vec3 c = mix(vec3(0.63, 0.49, 0.32), vec3(0.88, 0.75, 0.55), t * 0.65 + dust * 0.4); c = mix(c, vec3(0.72, 0.50, 0.38), step(0.84, t) * 0.6);
    float g = smoothstep(0.03, 0.12, e + (vn(p * 9.0) - 0.5) * 0.03); vec3 moss = mix(vec3(0.33, 0.36, 0.16), vec3(0.42, 0.33, 0.21), vn(p * 1.4));
    return vec4(mix(moss, c, g), g * 0.035 + dust * 0.012); }`,
  tech: `vec4 pave(vec2 p){
    vec2 s = vec2(1.0, 1.7320508); vec2 q = p / 1.5; vec2 a = mod(q, s) - s * 0.5, b = mod(q - s * 0.5, s) - s * 0.5; vec2 g = dot(a, a) < dot(b, b) ? a : b; vec2 id = q - g;
    vec2 k = abs(g); float e = 0.5 - max(k.x, dot(k, normalize(s))); float t = h21(floor(id * 7.0));
    vec3 c = mix(vec3(0.075, 0.12, 0.22), vec3(0.13, 0.21, 0.35), t) * (0.86 + 0.28 * vn(p * 8.0 + t * 30.0)); c = mix(c, vec3(0.20, 0.33, 0.50), step(0.86, t));
    c += vec3(0.05, 0.08, 0.12) * smoothstep(0.012, 0.0, abs(e - 0.075));
    float wide = fwidth(p.x) + fwidth(p.y); float ln = smoothstep(0.02 + wide * 0.35, 0.008, e) * smoothstep(0.5, 0.1, wide); c = mix(c, vec3(0.115, 0.185, 0.31), smoothstep(0.12, 0.5, wide)); glowOut = vec3(0.10, 0.75, 1.0) * ln * (0.35 + 0.65 * smoothstep(0.75, 1.0, sin(length(id) * 1.1 - uTime * 1.6) * 0.5 + 0.5));
    return vec4(mix(c, vec3(0.05, 0.25, 0.36), ln), smoothstep(0.0, 0.05, e) * 0.02); }`,
  terrazzo: `vec4 pave(vec2 p){
    vec3 c = vec3(0.90, 0.85, 0.77) * (0.95 + 0.08 * vn(p * 3.0)); float hh = 0.0;
    for(int l=0;l<2;l++){ vec2 q = p * (l == 0 ? 3.1 : 6.7) + float(l) * 17.0; vec2 i = floor(q), f = fract(q) - 0.5; vec2 o = (h22(i) - 0.5) * 0.5; float t = h21(i + 5.0); float ang = t * 6.28; vec2 w = mat2(cos(ang), sin(ang), -sin(ang), cos(ang)) * (f - o);
      float chip = smoothstep(0.0, 0.03, 0.2 * (0.6 + t) - max(abs(w.x) * 0.8 + abs(w.y) * 0.5, abs(w.y) * 1.2)); vec3 k = t < 0.2 ? vec3(0.80, 0.28, 0.42) : t < 0.4 ? vec3(0.24, 0.50, 0.72) : t < 0.58 ? vec3(0.92, 0.66, 0.24) : t < 0.75 ? vec3(0.30, 0.58, 0.48) : vec3(0.62, 0.55, 0.52); c = mix(c, k, chip * 0.8); }
    float r = length(p); float band = smoothstep(0.03, 0.0, abs(abs(r - 9.4) - 0.16)); c = mix(c, vec3(0.80, 0.60, 0.26), band); return vec4(c, hh); }`,
  sand: `vec4 pave(vec2 p){
    float w = fbm(p * 0.5); float rip = sin((p.y * 0.9 + p.x * 0.35 + w * 5.0) * 5.2) * 0.5 + 0.5; float g = vn(p * 60.0);
    vec3 c = mix(vec3(0.86, 0.70, 0.44), vec3(0.97, 0.86, 0.62), rip * 0.55 + w * 0.5) * (0.93 + g * 0.12);
    c = mix(c, vec3(0.70, 0.54, 0.34), smoothstep(20.4, 22.4, length(p) + w) * 0.8); float sh = step(0.985, h21(floor(p * 5.0))); c = mix(c, vec3(1.0, 0.95, 0.9), sh * smoothstep(0.32, 0.22, length(fract(p * 5.0) - 0.5)));
    return vec4(c, rip * 0.022 + g * 0.004); }`,
  meadow: `vec4 pave(vec2 p){
    float w = fbm(p * 0.35 + 4.0), g = vn(p * 7.0), b = vn(p * 23.0);
    vec3 c = mix(vec3(0.20, 0.42, 0.10), vec3(0.42, 0.62, 0.18), w * 1.1); c = mix(c, vec3(0.60, 0.70, 0.26), smoothstep(0.58, 0.8, vn(p * 0.6 + 2.0)) * 0.5); c *= 0.80 + g * 0.24 + b * 0.18;
    float path = trail(p) + (g - 0.5) * 0.5; float t = smoothstep(0.35, -0.15, path); vec3 soil = mix(vec3(0.60, 0.46, 0.28), vec3(0.78, 0.63, 0.40), fbm(p * 2.0)) * (0.88 + b * 0.2);
    return vec4(mix(c, soil, t), g * 0.03 * (1.0 - t) + b * 0.01); }`,
  forest: `vec4 pave(vec2 p){
    float w = fbm(p * 0.4 + 4.0), g = vn(p * 7.0), b = vn(p * 23.0);
    vec3 c = mix(vec3(0.075, 0.22, 0.12), vec3(0.20, 0.40, 0.16), w * 1.15) * (0.82 + g * 0.24 + b * 0.18); vec2 lf = p * 4.2; float lt = h21(floor(lf)); c = mix(c, lt > 0.95 ? vec3(0.62, 0.36, 0.12) : vec3(0.42, 0.38, 0.12), step(0.9, lt) * smoothstep(0.3, 0.18, length((fract(lf) - 0.5) * vec2(1.0, 1.7))));
    float path = trail(p) + (g - 0.5) * 0.6; float t = smoothstep(0.35, -0.15, path); vec3 soil = mix(vec3(0.24, 0.20, 0.13), vec3(0.42, 0.35, 0.22), fbm(p * 2.0)) * (0.85 + b * 0.25);
    return vec4(mix(c, soil, t), g * 0.03 * (1.0 - t) + b * 0.01); }`,
};
/** Distance to the worn paths that link the gate, the three stations and the middle of an island. */
export function trailGap(x: number, z: number) {
  const line = Math.min(Math.abs(x) + Math.max(0, Math.abs(z) - 15) * 2, Math.abs(z + 2.5) + Math.max(0, Math.abs(x) - 12) * 2) - 1.15;
  return Math.min(line, Math.abs(Math.hypot(x, z) - 4.4) - 1.1);
}
const trailGlsl = `float trail(vec2 p){ float l = min(abs(p.x) + max(0.0, abs(p.y) - 15.0) * 2.0, abs(p.y + 2.5) + max(0.0, abs(p.x) - 12.0) * 2.0) - 1.15; return min(l, abs(length(p) - 4.4) - 1.1); }`;

function groundMaterial(kind: Paving) {
  const m = new T.MeshStandardMaterial({ roughness: kind === 'marble' ? 0.28 : kind === 'parquet' ? 0.42 : kind === 'tech' ? 0.36 : kind === 'terrazzo' ? 0.4 : 0.95, metalness: kind === 'tech' ? 0.45 : 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = surfaceTime;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = vec2(position.x, -position.y);');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 vAt; uniform float uTime; vec3 glowOut = vec3(0.0); float groundH = 0.0;\n${noise}\n${trailGlsl}\n${pave[kind]}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ vec4 g = pave(vAt); diffuseColor.rgb = pow(g.rgb, vec3(1.85)); groundH = g.a; }')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1);
          float far = 1.0 - smoothstep(8.0, 24.0, length(vViewPosition));
          vec3 grad = sign(det) * (dFdx(groundH) * r1 + dFdy(groundH) * r2) * 0.85 * far; normal = normalize(abs(det) * normal - grad); }`,
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += glowOut;');
  };
  m.customProgramCacheKey = () => 'pave-' + kind;
  return m;
}
/** The floor of an island. Drawn by the graphics card, so it stays sharp at any distance. */
export function IslandGround({ kind, r = 22, y = 0.012 }: { kind: Paving; r?: number; y?: number }) {
  const m = useMemo(() => groundMaterial(kind), [kind]);
  useEffect(() => () => m.dispose(), [m]);
  return (
    <mesh position-y={y} rotation-x={-Math.PI / 2} material={m} receiveShadow>
      <circleGeometry args={[r, 72]} />
    </mesh>
  );
}

/** Real blades of grass on an island, away from paths, that part around the feet. */
export function Turf({ rt, count, r = 22, low, high, clear = [] }: { rt: RefObject<WorldRuntimeState>; count: number; r?: number; low: string; high: string; clear?: readonly (readonly [number, number, number])[] }) {
  const uniforms = useMemo(() => ({ uTime: surfaceTime, uFeet: { value: new T.Vector3() }, uLow: { value: new T.Color(low) }, uHigh: { value: new T.Color(high) } }), [low, high]);
  const geo = useMemo(() => {
    const g = new T.InstancedBufferGeometry();
    const p: number[] = [],
      n: number[] = [];
    for (let b = 0; b < 5; b++) {
      const a = b * 1.26 + 0.4,
        ox = Math.cos(a * 2.3) * 0.13,
        oz = Math.sin(a * 2.3) * 0.13,
        h = 0.7 + (b % 3) * 0.18,
        cx = Math.cos(a) * 0.026,
        cz = Math.sin(a) * 0.026,
        lx = Math.sin(a) * 0.17,
        lz = -Math.cos(a) * 0.17;
      const v = [[ox - cx, 0, oz - cz], [ox + cx, 0, oz + cz], [ox - cx * 0.7 + lx * 0.35, h * 0.55, oz - cz * 0.7 + lz * 0.35], [ox + cx * 0.7 + lx * 0.35, h * 0.55, oz + cz * 0.7 + lz * 0.35], [ox + lx, h, oz + lz]];
      for (const i of [0, 1, 2, 2, 1, 3, 2, 3, 4]) {
        p.push(...v[i]);
        n.push(0, 1, 0);
      }
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    const at: number[] = [];
    for (let i = 0, k = 0; at.length < count * 4 && i < count * 3; i++) {
      const d = Math.sqrt((i + 0.5) / (count * 1.35)) * r,
        a = i * 2.39996;
      if (d > r) break;
      const x = Math.sin(a) * d,
        z = Math.cos(a) * d,
        gap = trailGap(x, z);
      if (gap < 0.25 || clear.some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr)) continue;
      const s = Math.sin(i * 12.9898) * 43758.5453,
        f = s - Math.floor(s);
      at.push(x, z, a * 7, (0.22 + f * 0.26) * Math.min(1, 0.45 + gap * 0.5));
      k++;
    }
    g.setAttribute('aAt', new T.InstancedBufferAttribute(new Float32Array(at), 4));
    g.instanceCount = at.length / 4;
    return g;
  }, [count, r, clear]);
  const mat = useMemo(() => {
    const m = new T.MeshLambertMaterial({ side: T.DoubleSide });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aAt; uniform float uTime; uniform vec3 uFeet, uLow, uHigh; varying vec3 vBlade;').replace(
        '#include <begin_vertex>',
        `float ca = cos(aAt.z), sa = sin(aAt.z); float grow = aAt.w;
         vec3 transformed = vec3(position.x * ca - position.z * sa, position.y, position.x * sa + position.z * ca) * vec3(grow * 2.0, grow, grow * 2.0);
         float tip = position.y * position.y; float gust = sin(uTime * 1.5 + aAt.x * 0.31 + aAt.y * 0.22) * 0.5 + sin(uTime * 3.1 + aAt.x * 0.9 - aAt.y * 0.6) * 0.22;
         transformed.xz += vec2(0.26, 0.17) * (gust + 0.35) * tip * grow; vec2 away = aAt.xy - uFeet.xz; float press = (1.0 - smoothstep(0.2, 1.15, length(away))) * step(uFeet.y, 0.6);
         transformed.xz += normalize(away + 0.001) * press * tip * 0.34; transformed.y *= 1.0 - press * 0.6; transformed.xz += aAt.xy;
         vBlade = mix(uLow, uHigh, position.y * 0.85 + fract(aAt.w * 91.0) * 0.25);`,
      );
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vBlade;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb = vBlade;')
        .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
    };
    return m;
  }, [uniforms]);
  useEffect(() => () => geo.dispose(), [geo]);
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame(() => void uniforms.uFeet.value.copy(rt.current!.playerPos));
  return <mesh geometry={geo} material={mat} frustumCulled={false} receiveShadow />;
}

/** Moving ripples, a bright rim and a sky tint for any flat water. */
export function wet<M extends T.MeshStandardMaterial>(m: M) {
  m.roughness = 0.08;
  m.metalness = 0.05;
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = surfaceTime;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWet;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWet = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWet; uniform float uTime;\n${noise}
        float swell(vec2 p){ return fbm(p * 1.3 + vec2(uTime * 0.22, uTime * 0.13)) + fbm(p * 2.1 - vec2(uTime * 0.17, uTime * 0.26)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float w = swell(vWet.xz + vWet.y * vec2(0.0, 1.4)); float line = 1.0 - smoothstep(0.0, 0.05, abs(w - 1.02));
          diffuseColor.rgb = mix(diffuseColor.rgb * 0.72, diffuseColor.rgb * 1.25, w * 0.62) + vec3(0.5, 0.6, 0.6) * line * 0.5; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec2 q = vWet.xz + vWet.y * vec2(0.0, 1.4); float e = 0.08; float a = swell(q), bx = swell(q + vec2(e, 0.0)), bz = swell(q + vec2(0.0, e));
          normal = normalize(normal + (viewMatrix * vec4((a - bx) / e, 0.0, (a - bz) / e, 0.0)).xyz * 0.22); }`);
  };
  m.customProgramCacheKey = () => 'wet';
  return m;
}

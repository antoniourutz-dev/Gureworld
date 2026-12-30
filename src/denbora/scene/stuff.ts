import * as T from 'three';

/** Surfaces of the past, drawn per pixel: planks, plaster, bricks, tiles, rock, cloth and worn metal. No image files. */
export type Kind = 'wood' | 'planks' | 'plaster' | 'brick' | 'tiles' | 'rock' | 'cloth' | 'paper' | 'metal' | 'gloss' | 'plain';
const common = `
varying vec3 vSpot; varying vec3 vWay;
float q1(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float qn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(q1(i), q1(i+vec2(1,0)), f.x), mix(q1(i+vec2(0,1)), q1(i+vec2(1,1)), f.x), f.y); }
float qf(vec2 p){ float s = 0.0, a = 0.5; for(int i=0;i<4;i++){ s += a*qn(p); p = mat2(1.6,1.2,-1.2,1.6)*p + 3.1; a *= 0.5; } return s; }
vec2 flatten(){ vec3 n = abs(vWay); return n.y > 0.62 ? vSpot.xz : n.x > n.z ? vSpot.zy : vSpot.xy; }`;
/** Each one gives a tint in rgb and a height in a. `q` is in metres. */
const draw: Record<Kind, string> = {
  plain: 'vec4 stuff(vec2 q){ return vec4(vec3(0.97 + 0.06 * qn(q * 9.0)), 0.0); }',
  wood: `vec4 stuff(vec2 q){ float bend = qn(q * vec2(0.9, 2.6)) * 0.5; float g = qn(vec2(q.x * 2.2 + bend, q.y * 46.0 + bend * 9.0)); float f = qn(vec2(q.x * 9.0, q.y * 150.0));
    float ring = sin((q.y * 24.0 + qf(q * vec2(0.8, 2.0)) * 11.0)) * 0.5 + 0.5; return vec4(vec3(0.72 + g * 0.26 + f * 0.1 + ring * 0.12), g * 0.0016 + f * 0.0008); }`,
  planks: `vec4 stuff(vec2 q){ float w = 0.24; float row = floor(q.y / w); float off = q1(vec2(row, 3.0)) * 2.6; float col = floor((q.x + off) / 2.6); float t = q1(vec2(row, col));
    vec2 e = vec2(fract((q.x + off) / 2.6) * 2.6, fract(q.y / w) * w); float j = min(min(e.y, w - e.y), min(e.x, 2.6 - e.x)); float g = qn(vec2(q.x * 2.4 + t * 30.0, q.y * 48.0 + t * 90.0)); float f = qn(vec2(q.x * 10.0 + t * 9.0, q.y * 160.0));
    float nail = smoothstep(0.014, 0.008, length(vec2(min(e.x, 2.6 - e.x) - 0.05, abs(e.y - w * 0.5) - w * 0.28))); float s = smoothstep(0.0, 0.012, j);
    return vec4(vec3((0.62 + t * 0.32 + g * 0.24 + f * 0.09) * mix(0.32, 1.0, s) * (1.0 - nail * 0.5)), s * 0.006 + g * 0.002); }`,
  plaster: `vec4 stuff(vec2 q){ float a = qf(q * 1.1), b = qf(q * 7.0 + 3.0); float c = smoothstep(0.012, 0.0, abs(qf(q * 0.8 + 7.0) - 0.47)) * smoothstep(0.45, 0.6, qn(q * 0.5)); return vec4(vec3(0.86 + a * 0.22 + (b - 0.5) * 0.1 - c * 0.22), b * 0.006 - c * 0.003); }`,
  brick: `vec4 stuff(vec2 q){ float h = 0.09, w = 0.24; float row = floor(q.y / h); vec2 e = vec2(q.x + mod(row, 2.0) * w * 0.5, q.y); float t = q1(vec2(row, floor(e.x / w))); vec2 f = vec2(fract(e.x / w) * w, fract(e.y / h) * h); float j = min(min(f.x, w - f.x), min(f.y, h - f.y)); float s = smoothstep(0.004, 0.013, j + (qn(q * 60.0) - 0.5) * 0.004);
    return vec4(mix(vec3(0.95, 0.92, 0.86) * 0.95, vec3(0.7 + t * 0.4 + qn(q * 40.0) * 0.14), s), s * 0.007 + qn(q * 50.0) * 0.002); }`,
  tiles: `vec4 stuff(vec2 q){ vec2 i = floor(q / 0.5), f = fract(q / 0.5) * 0.5; float t = q1(i); float j = min(min(f.x, 0.5 - f.x), min(f.y, 0.5 - f.y)); float s = smoothstep(0.004, 0.016, j); return vec4(vec3((0.78 + t * 0.22 + qf(q * 5.0 + t * 9.0) * 0.18) * mix(0.45, 1.0, s)), s * 0.006); }`,
  rock: `vec4 stuff(vec2 q){ float a = qf(q * 0.9), b = qf(q * 3.2 + 5.0), c = qf(q * 14.0); float drip = smoothstep(0.55, 0.85, qn(vec2(q.x * 3.0, q.y * 0.35))); return vec4(mix(vec3(0.7, 0.68, 0.66), vec3(1.12, 1.06, 0.96), a * 0.9 + b * 0.35) * (0.86 + c * 0.24) * mix(vec3(1.0), vec3(1.12, 1.02, 0.86), drip), a * 0.05 + b * 0.028 + c * 0.007); }`,
  cloth: `vec4 stuff(vec2 q){ float w = sin(q.x * 900.0) * sin(q.y * 900.0); return vec4(vec3(0.9 + 0.08 * w + (qn(q * 6.0) - 0.5) * 0.14), w * 0.0006); }`,
  paper: `vec4 stuff(vec2 q){ return vec4(vec3(0.92 + qf(q * 12.0) * 0.12) * mix(vec3(1.0), vec3(0.96, 0.88, 0.74), qn(q * 3.0) * 0.5), 0.0); }`,
  metal: `vec4 stuff(vec2 q){ float a = qf(q * 7.0), s = qn(vec2(q.x * 6.0, q.y * 240.0)); return vec4(vec3(0.8 + a * 0.28 + s * 0.06), a * 0.0012); }`,
  gloss: 'vec4 stuff(vec2 q){ return vec4(vec3(0.98 + 0.04 * qn(q * 14.0)), 0.0); }',
};
const look: Record<Kind, { rough: number; metal?: number; coat?: number }> = { plain: { rough: 0.8 }, wood: { rough: 0.55, coat: 0.18 }, planks: { rough: 0.78 }, plaster: { rough: 0.95 }, brick: { rough: 0.95 }, tiles: { rough: 0.7 }, rock: { rough: 0.95 }, cloth: { rough: 0.95 }, paper: { rough: 0.9 }, metal: { rough: 0.32, metal: 0.82 }, gloss: { rough: 0.24, coat: 0.7 } };
const made = new Map<string, T.MeshStandardMaterial>();
export function mat(kind: Kind, color: string, more: { glow?: string; power?: number; both?: boolean; rough?: number } = {}) {
  const key = [kind, color, more.glow, more.power, more.both, more.rough].join();
  let m = made.get(key);
  if (m) return m;
  const k = look[kind],
    base = { color, roughness: more.rough ?? k.rough, metalness: k.metal ?? 0, side: more.both ? T.DoubleSide : T.FrontSide, emissive: more.glow ?? '#000000', emissiveIntensity: more.power ?? 1 };
  m = k.coat ? new T.MeshPhysicalMaterial({ ...base, clearcoat: k.coat, clearcoatRoughness: 0.3 }) : new T.MeshStandardMaterial(base);
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpot; varying vec3 vWay;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = position; vWay = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + common + draw[kind])
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec4 made0 = stuff(flatten()); diffuseColor.rgb *= made0.rgb;')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        { vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition); vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1);
          float near = smoothstep(16.0, 5.0, length(vViewPosition));
          vec3 g = sign(det) * (dFdx(made0.a) * r1 + dFdy(made0.a) * r2) * 1.6 * near; normal = normalize(abs(det) * normal + g); }`,
      );
  };
  m.customProgramCacheKey = () => 'stuff-' + kind;
  made.set(key, m);
  return m;
}
/** Light that is not lit: flames, screens, tubes. */
const glows = new Map<string, T.MeshBasicMaterial>();
export function glow(color: string, opacity = 1) {
  const key = color + opacity;
  let m = glows.get(key);
  if (!m) glows.set(key, (m = new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, toneMapped: false, depthWrite: opacity >= 1 })));
  return m;
}
export const clear = new T.MeshPhysicalMaterial({ color: '#e8f8ff', roughness: 0.04, transparent: true, opacity: 0.24, clearcoat: 1, depthWrite: false, side: T.DoubleSide });

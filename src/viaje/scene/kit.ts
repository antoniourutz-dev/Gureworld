import * as T from 'three';
import { surfaceTime } from '../../world/Finish';

/** What each face is made of. One material draws them all, so a whole village is one piece. */
export const stuff = { plain: 0, plaster: 1, planks: 2, tiles: 3, stone: 4, glass: 5, lamp: 6, snow: 7, metal: 8, slate: 9, straw: 10 } as const;
export type Stuff = keyof typeof stuff;
const c = new T.Color(),
  v = new T.Vector3(),
  n = new T.Vector3();

/** Builds walls, roofs and small things into a single geometry. Pattern coordinates are in metres. */
export class Kit {
  p: number[] = [];
  nn: number[] = [];
  col: number[] = [];
  g: number[] = [];
  private m = new T.Matrix4();
  private stack: T.Matrix4[] = [];
  private nm = new T.Matrix3();
  at(x: number, y: number, z: number, yaw = 0, s = 1) {
    this.stack.push(this.m.clone());
    this.m.multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)), new T.Vector3(s, s, s)));
    this.nm.setFromMatrix4(this.m);
    return this;
  }
  tip(x: number, y: number, z: number) {
    this.stack.push(this.m.clone());
    this.m.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(x, y, z)));
    this.nm.setFromMatrix4(this.m);
    return this;
  }
  end(k = 1) {
    while (k--) this.m = this.stack.pop() ?? new T.Matrix4();
    this.nm.setFromMatrix4(this.m);
    return this;
  }
  /** One corner. `u` and `w` run along the face, in metres. */
  private vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, w: number, kind: number) {
    v.set(x, y, z).applyMatrix4(this.m);
    n.set(nx, ny, nz).applyMatrix3(this.nm).normalize();
    this.p.push(v.x, v.y, v.z);
    this.nn.push(n.x, n.y, n.z);
    this.col.push(c.r, c.g, c.b);
    this.g.push(u, w, kind);
  }
  /** Flat four-sided face, corners anticlockwise seen from outside. */
  quad(a: number[], b: number[], d: number[], e: number[], color: string, kind: Stuff = 'plain', shift = 0) {
    c.set(color);
    const A = new T.Vector3(...(a as [number, number, number])),
      U = new T.Vector3(...(b as [number, number, number])).sub(A),
      E = new T.Vector3(...(e as [number, number, number])).sub(A),
      N = new T.Vector3().crossVectors(U, E).normalize(),
      lu = U.clone().normalize(),
      lv = new T.Vector3().crossVectors(N, lu),
      k = stuff[kind];
    for (const q of [a, b, d, a, d, e]) {
      const r = new T.Vector3(...(q as [number, number, number])).sub(A);
      this.vert(q[0], q[1], q[2], N.x, N.y, N.z, r.dot(lu) + shift, r.dot(lv), k);
    }
    return this;
  }
  tri(a: number[], b: number[], d: number[], color: string, kind: Stuff = 'plain') {
    c.set(color);
    const A = new T.Vector3(...(a as [number, number, number])),
      U = new T.Vector3(...(b as [number, number, number])).sub(A),
      E = new T.Vector3(...(d as [number, number, number])).sub(A),
      N = new T.Vector3().crossVectors(U, E).normalize(),
      lu = U.clone().normalize(),
      lv = new T.Vector3().crossVectors(N, lu);
    for (const q of [a, b, d]) {
      const r = new T.Vector3(...(q as [number, number, number])).sub(A);
      this.vert(q[0], q[1], q[2], N.x, N.y, N.z, r.dot(lu), r.dot(lv), stuff[kind]);
    }
    return this;
  }
  /** Box standing on `y`, centred in x and z. */
  box(w: number, h: number, d: number, x: number, y: number, z: number, color: string, kind: Stuff = 'plain', bottom = false) {
    const a = x - w / 2,
      b = x + w / 2,
      e = y + h,
      f = z - d / 2,
      g = z + d / 2;
    this.quad([a, y, g], [b, y, g], [b, e, g], [a, e, g], color, kind);
    this.quad([b, y, f], [a, y, f], [a, e, f], [b, e, f], color, kind, 3.7);
    this.quad([b, y, g], [b, y, f], [b, e, f], [b, e, g], color, kind, 7.1);
    this.quad([a, y, f], [a, y, g], [a, e, g], [a, e, f], color, kind, 11.3);
    this.quad([a, e, g], [b, e, g], [b, e, f], [a, e, f], color, kind);
    if (bottom) this.quad([a, y, f], [b, y, f], [b, y, g], [a, y, g], color, kind);
    return this;
  }
  /** Any three.js geometry, painted in one colour. */
  add(geo: T.BufferGeometry, x: number, y: number, z: number, color: string | ((x: number, y: number, z: number) => string), kind: Stuff = 'plain', s: [number, number, number] = [1, 1, 1]) {
    const q = geo.index ? geo.toNonIndexed() : geo,
      p = q.getAttribute('position'),
      m = q.getAttribute('normal');
    if (typeof color === 'string') c.set(color);
    for (let i = 0; i < p.count; i++) {
      const [a, b, d] = [p.getX(i) * s[0], p.getY(i) * s[1], p.getZ(i) * s[2]];
      if (typeof color !== 'string') c.set(color(a, b, d));
      const ang = Math.atan2(a, d) * Math.hypot(a, d);
      this.vert(a + x, b + y, d + z, m.getX(i) / s[0], m.getY(i) / s[1], m.getZ(i) / s[2], ang, b, stuff[kind]);
    }
    return this;
  }
  cyl(r0: number, r1: number, h: number, x: number, y: number, z: number, color: string, kind: Stuff = 'plain', sides = 14) {
    const g = new T.CylinderGeometry(r1, r0, h, sides);
    return this.add(g, x, y + h / 2, z, color, kind);
  }
  ball(r: number, x: number, y: number, z: number, color: string, kind: Stuff = 'plain', s: [number, number, number] = [1, 1, 1], det = 14) {
    return this.add(new T.SphereGeometry(r, det, Math.ceil(det * 0.7)), x, y, z, color, kind, s);
  }
  /** Two slopes with eaves, thickness and the gable walls below. `d` runs along the ridge. */
  gable(w: number, d: number, rise: number, x: number, y: number, z: number, roof: string, kind: Stuff, wall: string, wallKind: Stuff, over = 0.55, thick = 0.2) {
    const hw = w / 2 + over,
      hd = d / 2 + over,
      drop = (over * rise) / (w / 2),
      top = y + rise,
      low = y - drop;
    for (const s of [-1, 1]) {
      const a = [x + s * hw, low + thick, z + s * hd],
        b = [x + s * hw, low + thick, z - s * hd],
        e = [x, top + thick, z - s * hd],
        f = [x, top + thick, z + s * hd];
      this.quad(a, b, e, f, roof, kind);
      // Underside and the edges that give it body.
      this.quad([x, top, z + s * hd], [x, top, z - s * hd], [x + s * hw, low, z - s * hd], [x + s * hw, low, z + s * hd], '#7a5638', 'planks');
      this.quad([x + s * hw, low, z + s * hd], [x + s * hw, low, z - s * hd], b, a, '#6b4a30');
      for (const q of [-1, 1]) {
        const zz = z + q * hd,
          l = [[x + s * hw, low, zz], [x + s * hw, low + thick, zz], [x, top + thick, zz], [x, top, zz]];
        if (s * q > 0) l.reverse();
        this.quad(l[3], l[2], l[1], l[0], '#6b4a30');
      }
    }
    this.tri([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x, top, z + d / 2], wall, wallKind);
    this.tri([x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], [x, top, z - d / 2], wall, wallKind);
    return this;
  }
  get count() {
    return this.p.length / 3;
  }
  build() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.nn, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aStuff', new T.Float32BufferAttribute(this.g, 3));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

export function crate(k: Kit, x: number, y: number, z: number, yaw = 0, s = 0.72, fruit?: string) {
  k.at(x, y, z, yaw);
  k.box(s, s * 0.62, s * 0.8, 0, 0, 0, '#c08a50', 'planks');
  if (fruit) for (let i = 0; i < 9; i++) k.ball(s * 0.15, ((i % 3) - 1) * s * 0.28, s * 0.64, (Math.floor(i / 3) - 1) * s * 0.24, fruit, 'plain', [1, 1, 1], 7);
  k.end();
}

let shared: T.MeshStandardMaterial | null = null;
/** Plaster, planks, tiles, stone and glass, drawn by the graphics card without a single picture to download. */
export function stuffMaterial() {
  if (shared) return shared;
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = surfaceTime;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aStuff; varying vec3 vStuff; varying float vHigh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvStuff = aStuff; vHigh = position.y;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vStuff; varying float vHigh; uniform float uTime;
        float kh(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
        float kn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(kh(i), kh(i+vec2(1,0)), f.x), mix(kh(i+vec2(0,1)), kh(i+vec2(1,1)), f.x), f.y); }
        float kRough, kMetal, kGlow; vec2 kBump;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        { vec2 q = vStuff.xy; float k = floor(vStuff.z + 0.5); float far = clamp(1.0 - (fwidth(q.x) + fwidth(q.y)) * 3.2, 0.0, 1.0);
          kRough = 0.86; kMetal = 0.0; kGlow = 0.0; kBump = vec2(0.0); vec3 col = diffuseColor.rgb;
          if (k == 1.0) { float a = kn(q * 0.55), b = kn(q * 7.0); col *= 0.93 + a * 0.1 + (b - 0.5) * 0.07 * far; col = mix(col, col * vec3(0.8, 0.77, 0.7), smoothstep(0.9, 0.0, q.y) * 0.4 * (0.5 + a)); kBump = (vec2(kn(q * 9.0 + 0.1), kn(q * 9.0 + 5.1)) - 0.5) * 0.24 * far; }
          else if (k == 2.0) { float w = q.x / 0.2; float id = floor(w), f = fract(w); float t = kh(vec2(id, 3.0)); float gr = kn(vec2(q.x * 34.0 + t * 9.0, q.y * 1.6 + t * 30.0)); col *= 0.8 + t * 0.22 + (gr - 0.4) * 0.34 * far; float e = min(f, 1.0 - f); col *= mix(1.0, smoothstep(0.0, 0.09, e) * 0.55 + 0.45, far); kBump.x = (smoothstep(0.12, 0.0, f) - smoothstep(0.88, 1.0, f)) * 0.6 * far; kRough = 0.8; }
          else if (k == 3.0) { float row = floor(q.y / 0.34); vec2 p = vec2(q.x / 0.27 + mod(row, 2.0) * 0.5, q.y / 0.34); vec2 f = fract(p); float t = kh(vec2(floor(p.x), row)); float lip = smoothstep(0.0, 0.2, f.y); col *= (0.76 + t * 0.34) * mix(1.0, 0.5 + 0.5 * lip, far) * (0.9 + 0.2 * kn(q * 0.5)); float r = (f.x - 0.5) * 2.0; col *= mix(1.0, 1.0 - 0.32 * r * r, far); kBump = vec2(r * 0.85, -0.18) * far; }
          else if (k == 4.0) { float row = floor(q.y / 0.38); float w = 0.62; vec2 p = vec2(q.x / w + kh(vec2(row, 1.0)) , q.y / 0.38); vec2 f = fract(p); vec2 id = floor(p); float t = kh(id + 2.0); float e = min(min(f.x, 1.0 - f.x) * w, min(f.y, 1.0 - f.y) * 0.38) + (kn(q * 12.0) - 0.5) * 0.03; float j = smoothstep(0.008, 0.045, e); col *= mix(1.0, 0.72 + t * 0.4, 0.4 + 0.6 * far) * (0.86 + kn(q * 5.0) * 0.26); col = mix(mix(col, vec3(0.62, 0.57, 0.48), 0.75), col, mix(1.0, j, far)); kBump = (f - 0.5) * (1.0 - smoothstep(0.02, 0.1, e)) * 1.3 * far + (vec2(kn(q * 11.0), kn(q * 11.0 + 7.0)) - 0.5) * 0.36 * far; kRough = 0.92; }
          else if (k == 5.0) { kRough = 0.07; kMetal = 0.25; col = mix(vec3(0.045, 0.075, 0.1), vec3(0.24, 0.32, 0.36), smoothstep(0.0, 1.2, q.y)); }
          else if (k == 6.0) { kGlow = 1.0; }
          else if (k == 7.0) { col *= 0.95 + 0.07 * kn(q * 2.0); kRough = 0.72; kBump = (vec2(kn(q * 1.6), kn(q * 1.6 + 4.0)) - 0.5) * 0.4; }
          else if (k == 8.0) { kRough = 0.34; kMetal = 0.75; }
          else if (k == 9.0) { float row = floor(q.y / 0.26); vec2 p = vec2(q.x / 0.3 + mod(row, 2.0) * 0.5, q.y / 0.26); vec2 f = fract(p); float t = kh(vec2(floor(p.x), row) + 4.0); col *= (0.74 + t * 0.4) * mix(1.0, 0.55 + 0.45 * smoothstep(0.0, 0.14, f.y) * smoothstep(0.0, 0.05, f.x), far); kRough = 0.55 + t * 0.2; }
          else if (k == 10.0) { float g = kn(vec2(q.x * 26.0, q.y * 2.4)); col *= 0.74 + g * 0.46; kBump = vec2(g - 0.5, 0.0) * far; }
          diffuseColor.rgb = col; }`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = kRough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = kMetal;')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        { vec3 px = dFdx(vViewPosition), py = dFdy(vViewPosition); vec2 ux = dFdx(vStuff.xy), uy = dFdy(vStuff.xy);
          float det = ux.x * uy.y - ux.y * uy.x; if (abs(det) > 1e-9 && dot(kBump, kBump) > 1e-6) { vec3 tu = normalize((px * uy.y - py * ux.y) * sign(det)), tv = normalize((py * ux.x - px * uy.x) * sign(det)); normal = normalize(normal - (tu * kBump.x + tv * kBump.y)); } }`,
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * kGlow * 1.5;');
  };
  m.customProgramCacheKey = () => 'viaje-stuff';
  return (shared = m);
}

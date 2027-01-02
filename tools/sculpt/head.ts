import { CatmullRomCurve3, Vector3 } from 'three';
import { bell, clamp, curve, cut, egg, join, meet, noise, step, stick, type Field } from './field';
import type { Hair } from '../../src/figure/head';
import { salon, shave, shaved } from './styles';

/** Head space: the origin sits between the ears and the scale of the head bone comes later. */
export const face: Field = (x, y, z) => {
  const u = Math.abs(x);
  let d = egg(x, y - 0.034, z + 0.014, 0.2085, 0.2, 0.2115);
  d = join(d, egg(x, y + 0.062, z - 0.03, 0.166, 0.158, 0.163), 0.09);
  // Full cheeks, a small chin and the line of the jaw
  d = join(d, egg(u - 0.096, y + 0.08, z - 0.09, 0.08, 0.072, 0.078), 0.06);
  d = join(d, egg(x, y + 0.173, z - 0.092, 0.052, 0.04, 0.05), 0.055);
  // Shallow hollows where the eyes sit
  d = cut(d, egg(u - 0.086, y - 0.004, z - 0.247, 0.062, 0.056, 0.04), 0.05);
  // Nose: a soft bridge and a button
  d = join(d, stick(x, y, z, [0, 0.03, 0.186], [0, -0.026, 0.196], 0.01, 0.013), 0.045);
  d = join(d, egg(x, y + 0.039, z - 0.2075, 0.0165, 0.0135, 0.0165), 0.018);
  d = join(d, egg(u - 0.0115, y + 0.0435, z - 0.1985, 0.0085, 0.0075, 0.01), 0.01);
  // The little cushion of the mouth and the dent under the lower lip
  d = join(d, egg(x, y + 0.1, z - 0.17, 0.066, 0.036, 0.034), 0.035);
  d = cut(d, egg(x, y + 0.134, z - 0.2125, 0.032, 0.009, 0.016), 0.014);
  // Ears with a rim and a bowl
  const ex = u - 0.2035 - (z + 0.02) * -0.32,
    ey = y + 0.018 - (z + 0.012) * 0.16,
    ez = z + 0.016;
  let ear = egg(ex, ey, ez, 0.0165, 0.05, 0.036);
  ear = cut(ear, egg(ex - 0.0165, ey - 0.006, ez - 0.005, 0.0135, 0.034, 0.022), 0.006);
  ear = join(ear, egg(ex - 0.004, ey + 0.004, ez - 0.0235, 0.007, 0.011, 0.006), 0.006);
  d = join(d, ear, 0.012);
  // Neck, going down into the collar
  const k0 = Math.hypot(x / 0.056, (z + 0.024) / 0.056);
  const throat = meet(meet((k0 - 1) * 0.056, y + 0.1, 0.02), -0.255 - y, 0.01);
  return join(d, throat, 0.05);
};
const cast = (f: Field, dx: number, dy: number, dz: number) => {
  let r = 0.42;
  for (let i = 0; i < 90; i++) {
    const d = f(dx * r, dy * r, dz * r);
    r -= d * 0.7;
    if (Math.abs(d) < 1e-5) break;
  }
  return r;
};
export const dir = (yaw: number, pitch: number) => [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
/** Skull without nose or ears: hair grows from here. */
export const skull: Field = (x, y, z) => join(egg(x, y - 0.034, z + 0.014, 0.2085, 0.2, 0.2115), egg(x, y + 0.062, z - 0.03, 0.166, 0.158, 0.163), 0.09);
const V = (x: number, y: number, z: number) => new Vector3(x, y, z);
export const root = (yaw: number, pitch: number, k = 1.08) => {
  const [a, b, c] = dir(yaw, pitch),
    r = cast(skull, a, b, c) * k;
  return V(a * r, b * r, c * r);
};
/** A picture laid on the face, following its shape. */
export function decal(yaw: number, pitch: number, w: number, h: number, lift: number, flip = false, n = 12) {
  const p: number[] = [],
    nrm: number[] = [],
    uv: number[] = [],
    i: number[] = [];
  const at = (a: number, b: number) => {
    const [x, y, z] = dir(yaw + a * w, pitch + b * h),
      r = cast(face, x, y, z) + lift;
    return V(x * r, y * r, z * r);
  };
  for (let r = 0; r <= n; r++)
    for (let c = 0; c <= n; c++) {
      const a = c / n - 0.5,
        b = r / n - 0.5,
        q = at(a, b),
        t = at(a + 0.01, b).sub(at(a - 0.01, b)),
        s = at(a, b + 0.01).sub(at(a, b - 0.01));
      p.push(q.x, q.y, q.z);
      const m = t.cross(s).normalize();
      nrm.push(m.x, m.y, m.z);
      uv.push(flip ? 0.5 - a : a + 0.5, b + 0.5);
    }
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const a = r * (n + 1) + c;
      i.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1);
    }
  return { p: new Float32Array(p), n: new Float32Array(nrm), uv: new Float32Array(uv), i: new Uint32Array(i) };
}
/** An eyebrow of the right (1) or left (-1) half, around its own middle. */
export function brow(s: number) {
  const pts = [-0.19, -0.07, 0.06, 0.18].map((k, i) => {
    const [x, y, z] = dir(s * (0.41 + k), 0.395 + [0, 0.04, 0.045, 0.002][i]),
      r = cast(face, x, y, z) + 0.0035;
    return [x * r, y * r, z * r];
  });
  const [mx, my, mz] = dir(s * 0.41, 0.42),
    r = cast(face, mx, my, mz),
    at = [mx * r, my * r, mz * r];
  const f: Field = (x, y, z) => {
    const p = [x + at[0], y + at[1], z + at[2]];
    let d = 1;
    [[0.0095, 0.0118], [0.0118, 0.0095], [0.0095, 0.003]].forEach(([a, b], i) => (d = join(d, stick(p[0], p[1], p[2], pts[i], pts[i + 1], a, b), 0.004)));
    return d;
  };
  return { at, f };
}

/** A short full beard with a moustache. */
export const beard: Field = (x, y, z) => {
  const u = Math.abs(x),
    a = Math.atan2(u, z);
  // It comes down from the ears, along the jaw, and leaves the mouth free.
  const upper = y + 0.075 - 0.075 * step(0.75, 1.35, a) + 0.012 * step(0.5, 0.0, a);
  let d = meet(face(x, y, z) - 0.014 - 0.003 * noise(x * 90, y * 60, z * 90) - 0.0016 * Math.sin(a * 60 + y * 80), upper, 0.016);
  d = meet(d, a - 1.5, 0.03);
  d = cut(d, egg(x, y + 0.108, z - 0.21, 0.046, 0.019, 0.05), 0.012);
  return cut(d, face(x, y, z) + 0.004, 0.004);
};

// ---- Hair ----
export type { Hair };
export const styles: Hair[] = ['short', 'bob', 'long', 'long_fringe', 'ponytail', 'curly', 'braids', 'bun', 'pigtails', 'spiky', 'afro', 'crest', 'buzz', 'fade', 'quiff', 'curtain', 'sidepart', 'topcurls', 'mullet', 'surfer', 'samurai', 'dreads', 'pixie', 'wavy', 'sidebraid', 'spacebuns', 'halfup'];
export interface Lock {
  q: Vector3[];
  t: Vector3[];
  b: Vector3[];
  n: Vector3[];
  w: number[];
  h: number[];
  mid: Vector3;
  reach: number;
  id: number;
}
const span = 40;
export function lock(points: Vector3[], width: number, thick: number, tip = 0.55, outward?: Vector3): Lock {
  const c = new CatmullRomCurve3(points),
    k: Lock = { q: [], t: [], b: [], n: [], w: [], h: [], mid: V(0, 0, 0), reach: 0, id: Math.random() };
  for (let i = 0; i <= span; i++) {
    const u = i / span,
      q = c.getPoint(u),
      t = c.getTangent(u).normalize(),
      n = (outward ?? q).clone().normalize(),
      b = t.clone().cross(n).normalize();
    n.copy(b).cross(t).normalize();
    const taper = (u < 0.14 ? 0.66 + u * 2.43 : 1) * (u > tip ? Math.sqrt(Math.max(0, 1 - ((u - tip) / (1 - tip)) ** 2.2)) : 1);
    k.q.push(q);
    k.t.push(t);
    k.b.push(b);
    k.n.push(n);
    k.w.push(Math.max(0.003, width * taper));
    k.h.push(Math.max(0.003, thick * taper));
    k.mid.add(q);
  }
  k.mid.multiplyScalar(1 / (span + 1));
  k.reach = Math.max(...k.q.map((q) => q.distanceTo(k.mid))) + width;
  return k;
}
/** Distance to one lock, and where on it: along (0 to 1) and across (-1 to 1). */
function toLock(k: Lock, x: number, y: number, z: number, out?: { u: number; v: number; t: Vector3 }) {
  let best = 1e9,
    bi = 0,
    bt = 0;
  // The nearest sample first, then the two stretches beside it.
  let near = 0;
  for (let i = 0; i <= span; i++) {
    const q = k.q[i],
      d = (x - q.x) ** 2 + (y - q.y) ** 2 + (z - q.z) ** 2;
    if (d < best) [best, near] = [d, i];
  }
  best = 1e9;
  for (let i = Math.max(0, near - 1); i < Math.min(span, near + 1); i++) {
    const a = k.q[i], b = k.q[i + 1],
      ex = b.x - a.x, ey = b.y - a.y, ez = b.z - a.z,
      px = x - a.x, py = y - a.y, pz = z - a.z,
      h = clamp((px * ex + py * ey + pz * ez) / (ex * ex + ey * ey + ez * ez)),
      d = (px - ex * h) ** 2 + (py - ey * h) ** 2 + (pz - ez * h) ** 2;
    if (d < best) [best, bi, bt] = [d, i, h];
  }
  const L = (a: number[]) => a[bi] + (a[bi + 1] - a[bi]) * bt,
    M = (a: Vector3[], c: 'x' | 'y' | 'z') => a[bi][c] + (a[bi + 1][c] - a[bi][c]) * bt;
  const px = x - M(k.q, 'x'), py = y - M(k.q, 'y'), pz = z - M(k.q, 'z');
  const w = L(k.w), h = L(k.h),
    u = px * M(k.b, 'x') + py * M(k.b, 'y') + pz * M(k.b, 'z'),
    v = px * M(k.n, 'x') + py * M(k.n, 'y') + pz * M(k.n, 'z'),
    l = px * M(k.t, 'x') + py * M(k.t, 'y') + pz * M(k.t, 'z');
  if (out) {
    out.u = u / w;
    out.v = (bi + bt) / span;
    out.t.set(M(k.t, 'x'), M(k.t, 'y'), M(k.t, 'z')).normalize();
  }
  return egg(u, v, l, w, h, h);
}
export function fringe(kind: 'swept' | 'straight' | 'boy') {
  const out: Lock[] = [];
  if (kind === 'straight')
    for (let i = -4; i <= 4; i++) {
      const y = i * 0.2;
      out.push(lock([root(y * 0.7, 1.1, 1.05), root(y * 0.93, 0.74, 1.12), root(y, 0.44, 1.125), root(y * 1.03, 0.27 + 0.025 * Math.abs(i % 2), 1.07)], 0.032, 0.0165, 0.74));
    }
  else if (kind === 'swept')
    for (let i = 0; i < 7; i++) {
      const part = -0.36,
        s = i < 2 ? -1 : 1,
        k = i < 2 ? i : (i - 2) / 4;
      const end = part + s * (0.28 + k * (s < 0 ? 0.6 : 1.12));
      out.push(lock([root(part + s * 0.03, 1.2 - k * 0.08, 1.05), root(part + (end - part) * 0.42, 0.93 - k * 0.04, 1.15), root(end * 0.93, 0.58 - k * 0.12, 1.15), root(end + s * 0.04, 0.29 - k * 0.45, 1.075)], 0.045, 0.021, 0.48));
    }
  else
    for (let i = 0; i < 7; i++) {
      const y = -0.88 + i * 0.285,
        lift = 1.16 + 0.03 * Math.sin(i * 2.1);
      out.push(lock([root(y * 0.5 - 0.22, 1.22, 1.05), root(y * 0.78, 0.9, lift + 0.03), root(y + 0.05, 0.62, lift), root(y + 0.2, 0.36 + 0.06 * (i % 3), 1.085)], 0.042, 0.023, 0.38));
    }
  return out;
}
/** Direction, across, tone, along, and which lock it is: 0 for the scalp. */
type Flow = [number, number, number, number, number, number, number];
export interface HairField {
  f: Field;
  /** Direction the hair runs, distance across its lock, a number for the lock and how far from the root. */
  flow: (x: number, y: number, z: number, own?: number) => Flow;
}
export function hair(kind: Hair): HairField {
  const list: Lock[] = [],
    balls: { at: Vector3; r: Vector3; turn: number }[] = [];
  const pair = (pts: number[][], w: number, t: number, tip = 0.6) => {
    for (const s of [-1, 1]) list.push(lock(pts.map(([x, y, z]) => V(x * s, y, z)), w, t, tip));
  };
  if (kind === 'long' || kind === 'long_fringe') {
    list.push(...fringe(kind === 'long' ? 'swept' : 'straight'));
    const wave = kind === 'long' ? 0.02 : 0.004;
    for (let i = 0; i < 9; i++) {
      const k = (i - 4) / 4,
        a = Math.PI + k * 1.45,
        x = Math.sin(a),
        z = Math.cos(a),
        len = 0.6 - Math.abs(k) * 0.09 + ((i * 7) % 3) * 0.02;
      list.push(lock([root(a, 0.82, 1.04), V(x * 0.255, 0.04, z * 0.262 - 0.008), V(x * 0.262 + wave * Math.sin(i), -0.16, z * 0.27 - 0.028), V(x * 0.236 - wave * Math.sin(i * 2), -0.36, z * 0.262 - 0.048), V(x * 0.2 + wave * 1.6 * Math.sin(i * 1.7), -len, z * 0.226 - 0.05)], 0.064, 0.025, 0.55, V(x, 0.1, z)));
    }
    // Loose locks over the mane
    for (let i = 0; i < 11; i++) {
      const j = Math.sin(i * 4.7 + 0.6),
        a = Math.PI + ((i - 5) / 5) * 1.3 + j * 0.07,
        end = -0.3 - 0.2 * Math.abs(Math.sin(i * 2.3)),
        w = (r: number, y: number, t: number, back: number) => V(Math.sin(t) * r, y, Math.cos(t) * r - back);
      list.push(lock([root(a - j * 0.05, 0.98 + j * 0.1, 1.06), w(0.268, 0.03, a, 0.006), w(0.28 + wave * j * 0.6, -0.15, a + j * 0.05, 0.026), w(0.262 - wave * j * 0.6, end * 0.75, a + j * 0.09, 0.046), w(0.236, end, a + j * 0.12, 0.05)], 0.026 + 0.012 * Math.abs(j), 0.0145, 0.35, V(Math.sin(a), 0.1, Math.cos(a))));
    }
    pair([[0.165, 0.15, 0.115], [0.222, 0.03, 0.078], [0.226, -0.13, 0.076], [0.204, -0.32, 0.108]], 0.034, 0.02, 0.42);
    pair([[0.18, 0.13, 0.06], [0.238, -0.02, 0.018], [0.24, -0.21, 0.012], [0.212, -0.44, 0.028]], 0.045, 0.025, 0.52);
  }
  if (kind === 'bob') {
    list.push(...fringe('swept'));
    for (let i = 0; i < 11; i++) {
      const a = Math.PI + ((i - 5) / 5) * 1.92,
        x = Math.sin(a),
        z = Math.cos(a);
      list.push(lock([root(a, 0.8, 1.04), V(x * 0.255, 0.04, z * 0.256), V(x * 0.272, -0.1, z * 0.268), V(x * 0.254, -0.212, z * 0.246), V(x * 0.192, -0.252 - (i % 2) * 0.012, z * 0.184)], 0.056, 0.021, 0.66, V(x, 0.15, z)));
    }
    // A layer on top, cut at different lengths, so that no two locks look the same
    for (let i = 0; i < 15; i++) {
      const j = Math.sin(i * 5.3 + 1),
        a = Math.PI + ((i - 7) / 7) * 1.72 + j * 0.06,
        b = a + 0.1 * Math.sin(i * 2.9),
        end = -0.13 - 0.075 * Math.abs(Math.sin(i * 1.9)),
        w = (r: number, y: number, t = b) => V(Math.sin(t) * r, y, Math.cos(t) * r * 0.985);
      list.push(lock([root(a - j * 0.05, 1.02 + j * 0.1, 1.06), w(0.243, 0.1, a), w(0.277, -0.01), w(0.288, end * 0.6 - 0.01), w(0.272, end)], 0.027 + 0.011 * Math.abs(j), 0.0145, 0.3, V(Math.sin(a), 0.15, Math.cos(a))));
    }
  }
  if (kind === 'short') {
    list.push(...fringe('boy'));
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 9; i++) {
        const j = Math.sin(row * 7.1 + i * 3.7),
          a = Math.PI + ((i - 4) / 4) * (1.84 - row * 0.06) + (row % 2) * 0.2,
          top = 1.1 - row * 0.44 + j * 0.05,
          out = 1.135 - row * 0.012;
        list.push(lock([root(a - j * 0.06, top + 0.2, 1.04), root(a + j * 0.05, top - 0.12, out), root(a + j * 0.13, top - 0.42, out + 0.015), root(a + j * 0.24, top - 0.7 - j * 0.07, 1.07)], 0.042, 0.02, 0.3));
      }
    // A whorl at the crown: locks that turn outwards and lie down, with their tips a little loose
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.283 + 0.3,
        k = i === 2 ? 1 : 0.45,
        at = (r: number, t: number, y: number) => V(Math.sin(a + t) * r, y, -0.055 + Math.cos(a + t) * r);
      list.push(lock([at(0.012, 0, 0.216), at(0.05, 0.25, 0.236), at(0.095, 0.6, 0.232 + 0.012 * k), at(0.135, 0.95, 0.212 + 0.026 * k)], 0.036, 0.015, 0.35, V(0, 1, 0)));
    }
    pair([[0.172, 0.14, 0.09], [0.217, 0.07, 0.076], [0.219, -0.01, 0.068], [0.2, -0.08, 0.074]], 0.031, 0.016, 0.38);
  }
  if (kind === 'ponytail') {
    list.push(...fringe('swept'));
    for (let i = 0; i < 6; i++) {
      const s = (i - 2.5) / 2.5;
      list.push(lock([V(0, 0.15, -0.2), V(s * 0.05, 0.2, -0.3), V(s * 0.09, 0.07, -0.385), V(s * 0.085 + 0.012 * Math.sin(i * 2), -0.14, -0.37), V(s * 0.045, -0.35 + Math.abs(s) * 0.07, -0.325)], 0.05, 0.036, 0.45, V(s, 0.2, -1)));
    }
    pair([[0.168, 0.13, 0.1], [0.22, 0.0, 0.078], [0.212, -0.15, 0.094]], 0.022, 0.013, 0.36);
  }
  if (kind === 'braids') {
    list.push(...fringe('straight'));
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) balls.push({ at: V(s * (0.225 - i * 0.004) + (i % 2 ? 0.012 : -0.012), -0.075 - i * 0.056, -0.025 + i * 0.012), r: V(0.045 - i * 0.003, 0.045, 0.042 - i * 0.002), turn: (i % 2 ? 1 : -1) * 0.6 });
  }
  if (kind === 'bun') {
    list.push(...fringe('swept'));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      list.push(lock([V(0, 0.15, -0.2), V(Math.cos(a) * 0.075, 0.16 + Math.sin(a) * 0.075, -0.238), V(Math.cos(a + 0.9) * 0.082, 0.16 + Math.sin(a + 0.9) * 0.082, -0.298), V(Math.cos(a + 1.8) * 0.03, 0.16 + Math.sin(a + 1.8) * 0.03, -0.335)], 0.042, 0.03, 0.7, V(Math.cos(a), Math.sin(a), -0.6)));
    }
    pair([[0.168, 0.13, 0.1], [0.222, 0.02, 0.072], [0.21, -0.11, 0.084]], 0.02, 0.012, 0.32);
  }
  if (kind === 'pigtails') {
    list.push(...fringe('straight'));
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const k = (i - 2) / 2;
        list.push(lock([V(s * 0.212, 0.1, -0.04 + k * 0.012), V(s * 0.275, 0.115 - Math.abs(k) * 0.01, -0.045 + k * 0.03), V(s * 0.328, 0.055, -0.05 + k * 0.06), V(s * 0.352, -0.055, -0.045 + k * 0.08), V(s * 0.34, -0.19, -0.03 + k * 0.078), V(s * 0.298, -0.32 + Math.abs(k) * 0.06, k * 0.045)], 0.05, 0.038, 0.42, V(s, 0.9, k)));
      }
  }
  if (kind === 'spiky')
    for (let i = 0; i < 34; i++) {
      const y = 1 - ((i + 0.5) / 34) * 1.24,
        a = i * 2.39996,
        r = Math.sqrt(Math.max(0, 1 - y * y)),
        d = V(Math.cos(a) * r, y, Math.sin(a) * r);
      if (d.z > 0.2 && d.y < 0.46) continue;
      const b = d.clone().multiplyScalar(cast(skull, d.x, d.y, d.z) * 1.0),
        up = d.clone().add(V(0, 0.75, d.z > 0 ? 0.4 : -0.15)).normalize(),
        len = 0.11 + 0.05 * Math.abs(Math.sin(i * 1.7));
      list.push(lock([b, b.clone().addScaledVector(d, len * 0.42), b.clone().addScaledVector(d, len * 0.5).addScaledVector(up, len * 0.8)], 0.052, 0.038, 0.1, up.clone().cross(V(0.3, 0.1, 1))));
    }
  if (kind === 'crest')
    for (let i = 0; i < 10; i++) {
      const p = 0.62 + i * 0.245,
        d = V(0, Math.sin(p), Math.cos(p)),
        at = d.clone().multiplyScalar(cast(skull, d.x, d.y, d.z));
      for (const s of [-1, 1]) list.push(lock([at.clone().add(V(s * 0.03, 0, 0)), at.clone().addScaledVector(d, 0.09).add(V(s * 0.024, 0.01, 0)), at.clone().addScaledVector(d, 0.19 - Math.abs(i - 4) * 0.009).add(V(s * 0.008, 0.02, -0.04))], 0.04, 0.034, 0.16, V(1, 0, 0.2)));
    }
  if (kind === 'curly')
    for (let i = 0; i < 46; i++) {
      const y = 1 - ((i + 0.5) / 46) * 1.36,
        a = i * 2.39996,
        r = Math.sqrt(Math.max(0, 1 - y * y)),
        d = V(Math.cos(a) * r, y, Math.sin(a) * r);
      if (d.z > 0.25 && d.y < 0.46) continue;
      const at = d.clone().multiplyScalar(cast(skull, d.x, d.y, d.z) * 1.1),
        u = V(-d.z, 0.4, d.x).normalize();
      list.push(lock(Array.from({ length: 6 }, (_, k) => at.clone().addScaledVector(u, Math.sin(k * 1.35) * 0.045).addScaledVector(d, 0.018 + k * 0.007).add(V(Math.cos(k * 1.35) * 0.034, -k * 0.011, 0))), 0.031, 0.026, 0.8));
    }
  salon[kind]?.({ list, balls });
  list.forEach((k, i) => (k.id = ((i * 0.618) % 1) * 0.9 + 0.05));
  const big = kind === 'afro',
    short = shaved(kind);
  // Where the hair begins, from the forehead round to the nape
  const line = curve([[0, 0.158], [0.45, 0.148], [0.85, 0.105], [1.15, 0.035], [1.42, 0.0], [1.7, -0.052], [2.1, -0.112], [3.15, -0.142]]);
  const thick = { curly: 0.016, afro: 0.02 }[kind as string] ?? 0.0165;
  const scalp: Field = (x, y, z) => {
    const a = Math.atan2(x, z),
      comb = 0.0012 * Math.sin(a * 19) * step(0.7, 1.2, Math.abs(a)) * step(0.14, 0.05, y);
    const edge = line(Math.abs(a))[0] - y - (Math.hypot(x, z) < 0.05 ? 1 : 0);
    let d = meet(skull(x, y, z) - (short ? shave(kind, y, a).thick : thick + comb), edge, short ? 0.008 : 0.022);
    if (big) {
      const puff = egg(x, y - 0.062, z + 0.04, 0.325, 0.312, 0.312) - 0.02 * noise(x * 17, y * 17, z * 17) - 0.009 * noise(x * 41, y * 41, z * 41);
      // The face stays open
      d = join(d, cut(puff, egg(x, y + 0.075, z - 0.26, 0.2, 0.215, 0.25), 0.03), 0.02);
    }
    return d;
  };
  const f: Field = (x, y, z) => {
    let d = scalp(x, y, z);
    for (const k of list) {
      const far = Math.hypot(x - k.mid.x, y - k.mid.y, z - k.mid.z) - k.reach;
      if (far > 0.03) d = Math.min(d, far);
      else d = join(d, toLock(k, x, y, z), 0.0105);
    }
    for (const b of balls) {
      const c = Math.cos(b.turn), s = Math.sin(b.turn),
        px = x - b.at.x, py = y - b.at.y;
      d = join(d, egg(px * c + py * s, -px * s + py * c, z - b.at.z, b.r.x, b.r.y * 0.82, b.r.z), 0.007);
    }
    // The hair never pokes through the face
    // Clipped hair is too thin to be a shell of its own, so it goes on under the skin.
    return cut(d, face(x, y, z) + (short && y > -0.16 && z < 0.12 ? 0.016 : 0.004), 0.004);
  };
  const o = { u: 0, v: 0, t: V(0, 0, 0) };
  const flow: HairField['flow'] = (x, y, z, own) => {
    let best = own === undefined || own === 0 ? scalp(x, y, z) + 0.002 : 1e9;
    const a = Math.atan2(x, z),
      n = Math.hypot(x, y, z) || 1,
      down = V(-x * y, x * x + z * z, -z * y).multiplyScalar(-1 / (n * n)).normalize();
    let r: Flow = [down.x, down.y, down.z, Math.sin(a * 11.5), 0.5, clamp(0.34 - y * 1.6), 0];
    // A tone of 1 says that clippers went through here, and the last number how much skin they left covered.
    if (short) r = [down.x, down.y, down.z, 0, 1, shave(kind, y, a).cover, 0];
    if (own === 0) return r;
    list.forEach((k, i) => {
      if (own !== undefined ? own !== i + 1 : Math.hypot(x - k.mid.x, y - k.mid.y, z - k.mid.z) > k.reach + 0.02) return;
      const d = toLock(k, x, y, z, o);
      if (d < best) {
        best = d;
        r = [o.t.x, o.t.y, o.t.z, clamp(o.u, -1, 1), k.id, o.v, i + 1];
      }
    });
    balls.forEach((b, i) => {
      if (own !== undefined && own !== 1000 + i) return;
      const c = Math.cos(b.turn), s = Math.sin(b.turn),
        px = x - b.at.x, py = y - b.at.y,
        d = egg(px * c + py * s, -px * s + py * c, z - b.at.z, b.r.x, b.r.y * 0.82, b.r.z);
      if (d < best) {
        best = d;
        r = [c, s, 0, clamp((-px * s + py * c) / b.r.y, -1, 1), 0.3 + 0.4 * Number(b.turn > 0), 0.5, 1000 + i];
      }
    });
    return r;
  };
  return { f, flow };
}
export { bell, step };

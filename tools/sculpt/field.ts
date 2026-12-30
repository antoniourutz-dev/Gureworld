// A tiny sculpting kit. A shape is a function that says how far a point is from its surface (negative inside).
import { MeshoptSimplifier } from 'meshoptimizer';

export type Field = (x: number, y: number, z: number) => number;
export type Box = [number, number, number, number, number, number];
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const step = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const bell = (v: number, at: number, w: number) => Math.exp(-(((v - at) / w) ** 2));
/** Joins two shapes with a rounded seam of width k, cuts one from another, or keeps only what they share. */
export const join = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - (h * h * h * k) / 6;
};
export const cut = (a: number, b: number, k: number) => -join(-a, b, k);
export const meet = (a: number, b: number, k: number) => -join(-a, -b, k);
export const egg = (x: number, y: number, z: number, a: number, b: number, c: number) => {
  const k0 = Math.hypot(x / a, y / b, z / c),
    k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c));
  return k1 < 1e-9 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
};
export const stick = (x: number, y: number, z: number, a: readonly number[], b: readonly number[], r0: number, r1 = r0) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2],
    px = x - a[0], py = y - a[1], pz = z - a[2],
    h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz));
  return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - mix(r0, r1, h);
};
/** A flat rounded rectangle, by half sizes. */
export const box2 = (x: number, y: number, w: number, h: number, r: number) => {
  const a = Math.abs(x) - w + r,
    b = Math.abs(y) - h + r;
  return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(0, Math.max(a, b)) - r;
};
/** Smooth curve through values given at rising positions. */
export function curve(pts: readonly (readonly number[])[]) {
  const n = pts[0].length - 1;
  return (at: number) => {
    let i = 0;
    while (i < pts.length - 2 && at > pts[i + 1][0]) i++;
    const p = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]],
      t = clamp((at - p[1][0]) / (p[2][0] - p[1][0])),
      out: number[] = [];
    for (let k = 1; k <= n; k++) {
      const h = p[2][0] - p[1][0],
        m1 = p[0] === p[1] ? 0 : ((p[2][k] - p[0][k]) / (p[2][0] - p[0][0])) * h,
        m2 = p[2] === p[3] ? 0 : ((p[3][k] - p[1][k]) / (p[3][0] - p[1][0])) * h,
        t2 = t * t,
        t3 = t2 * t;
      out.push((2 * t3 - 3 * t2 + 1) * p[1][k] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p[2][k] + (t3 - t2) * m2);
    }
    return out;
  };
}
const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
export function noise(x: number, y: number, z: number) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z),
    s = (t: number) => t * t * (3 - 2 * t),
    fx = s(x - ix), fy = s(y - iy), fz = s(z - iz);
  let v = 0;
  for (let i = 0; i < 8; i++) {
    const a = i & 1, b = (i >> 1) & 1, c = i >> 2;
    v += hash(ix + a, iy + b, iz + c) * (a ? fx : 1 - fx) * (b ? fy : 1 - fy) * (c ? fz : 1 - fz);
  }
  return v * 2 - 1;
}
export const slope = (f: Field, x: number, y: number, z: number, h = 0.0018): [number, number, number] => {
  const a = f(x + h, y, z) - f(x - h, y, z),
    b = f(x, y + h, z) - f(x, y - h, z),
    c = f(x, y, z + h) - f(x, y, z - h),
    l = Math.hypot(a, b, c) || 1;
  return [a / l, b / l, c / l];
};
export interface Mesh {
  p: Float32Array;
  n: Float32Array;
  i: Uint32Array;
}
/** Turns a field into triangles: one vertex per cell, moved onto the true surface, then thinned where it is flat. */
export async function mesh(f: Field, box: Box, cell: number, triangles: number, error = 0.0008, shine = 0.035): Promise<Mesh> {
  const [x0, y0, z0, x1, y1, z1] = box,
    nx = Math.ceil((x1 - x0) / cell) + 1,
    ny = Math.ceil((y1 - y0) / cell) + 1,
    nz = Math.ceil((z1 - z0) / cell) + 1;
  const v = new Float32Array(nx * ny * nz),
    at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[at(i, j, k)] = f(x0 + i * cell, y0 + j * cell, z0 + k * cell);
  const id = new Int32Array(nx * ny * nz).fill(-1),
    pos: number[] = [];
  const edges = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const c: number[] = [];
        let inside = 0;
        for (let q = 0; q < 8; q++) {
          const w = v[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))];
          c.push(w);
          if (w < 0) inside++;
        }
        if (!inside || inside === 8) continue;
        let sx = 0, sy = 0, sz = 0, n = 0;
        for (const [a, b] of edges)
          if (c[a] < 0 !== c[b] < 0) {
            const t = c[a] / (c[a] - c[b]);
            sx += mix(a & 1, b & 1, t);
            sy += mix((a >> 1) & 1, (b >> 1) & 1, t);
            sz += mix(a >> 2, b >> 2, t);
            n++;
          }
        id[at(i, j, k)] = pos.length / 3;
        pos.push(x0 + (i + sx / n) * cell, y0 + (j + sy / n) * cell, z0 + (k + sz / n) * cell);
      }
  const idx: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) idx.push(a, c, b, a, d, c);
    else idx.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const o = v[at(i, j, k)] < 0;
        if (o !== v[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !o);
        if (o !== v[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !o);
        if (o !== v[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !o);
      }
  const p = new Float32Array(pos);
  for (let i = 0; i < p.length; i += 3)
    for (let r = 0; r < 3; r++) {
      const d = f(p[i], p[i + 1], p[i + 2]);
      if (Math.abs(d) < 1e-5) break;
      const [a, b, c] = slope(f, p[i], p[i + 1], p[i + 2]),
        m = clamp(d, -cell * 0.5, cell * 0.5) * 0.8;
      p[i] -= a * m;
      p[i + 1] -= b * m;
      p[i + 2] -= c * m;
    }
  const bend = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 3) bend.set(slope(f, p[i], p[i + 1], p[i + 2]), i);
  await MeshoptSimplifier.ready;
  const size = Math.max(x1 - x0, y1 - y0, z1 - z0);
  let i: Uint32Array = new Uint32Array(idx);
  if (!i.length) throw new Error('empty shape');
  // As faithful as the budget allows.
  const full = i;
  for (let e = error; ; e *= 1.35) {
    [i] = MeshoptSimplifier.simplifyWithAttributes(full, p, 3, bend, 3, [shine, shine, shine], null, Math.min(full.length, triangles * 3), e / size, []) as [Uint32Array, number];
    if (i.length <= triangles * 3.3 || e > 0.02) break;
  }
  // Keep only the vertices still in use.
  const map = new Map<number, number>(),
    q: number[] = [],
    nrm: number[] = [];
  const out = i.map((a) => {
    let b = map.get(a);
    if (b === undefined) {
      map.set(a, (b = map.size));
      const [x, y, z] = [p[a * 3], p[a * 3 + 1], p[a * 3 + 2]];
      q.push(x, y, z);
      nrm.push(...slope(f, x, y, z));
    }
    return b;
  });
  return { p: new Float32Array(q), n: new Float32Array(nrm), i: out };
}
/** How open the sky is above a point, from 0.3 in a deep fold to 1 in the open. */
export function light(f: Field, x: number, y: number, z: number, n: readonly number[], reach = 0.11) {
  let hid = 0;
  for (let k = 1; k <= 5; k++) {
    const h = (reach * k * k) / 25 + 0.003,
      d = f(x + n[0] * h, y + n[1] * h, z + n[2] * h);
    hid += (Math.max(0, h - d) / h) * 0.62 ** (k - 1);
  }
  return clamp(1 - hid * 0.42, 0.3, 1);
}

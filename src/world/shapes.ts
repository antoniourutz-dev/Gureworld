import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface Ring {
  z: number;
  /** Half width, bottom and top. */
  w: number;
  y0: number;
  y1: number;
  /** 2 is an ellipse; more is squarer. */
  p?: number;
}
/** A smooth shell through several cross sections, closed at both ends. */
export function shell(rings: Ring[], sides = 28, soft = 4) {
  const R: Ring[] = [];
  const g = (i: number) => rings[Math.max(0, Math.min(rings.length - 1, i))],
    cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < rings.length - 1; i++)
    for (let k = 0; k < soft; k++) {
      const t = k / soft,
        [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)],
        f = (q: (r: Ring) => number) => cr(q(a), q(b), q(c), q(d), t);
      R.push({ z: f((r) => r.z), w: Math.max(0.005, f((r) => r.w)), y0: f((r) => r.y0), y1: f((r) => r.y1), p: f((r) => r.p ?? 2.6) });
    }
  R.push({ p: 2.6, ...rings[rings.length - 1] });
  const p: number[] = [],
    idx: number[] = [];
  R.forEach((r) => {
    for (let k = 0; k <= sides; k++) {
      const a = (k / sides) * Math.PI * 2,
        e = 2 / r.p!,
        s = Math.sin(a),
        c = Math.cos(a);
      p.push(r.w * Math.sign(s) * Math.abs(s) ** e, (r.y0 + r.y1) / 2 + ((r.y1 - r.y0) / 2) * Math.sign(c) * Math.abs(c) ** e, r.z);
    }
  });
  const n = sides + 1;
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < sides; k++) idx.push(i * n + k, (i + 1) * n + k, i * n + k + 1, i * n + k + 1, (i + 1) * n + k, (i + 1) * n + k + 1);
  for (const i of [0, R.length - 1]) {
    const c = p.length / 3,
      r = R[i];
    p.push(0, (r.y0 + r.y1) / 2, r.z);
    for (let k = 0; k < sides; k++) idx.push(...(i ? [c, i * n + k + 1, i * n + k] : [c, i * n + k, i * n + k + 1]));
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  // The seam along the top must not show.
  const nn = geo.getAttribute('normal');
  for (let i = 0; i < R.length; i++) {
    const a = i * n,
      b = a + sides,
      v = new T.Vector3(nn.getX(a) + nn.getX(b), nn.getY(a) + nn.getY(b), nn.getZ(a) + nn.getZ(b)).normalize();
    nn.setXYZ(a, v.x, v.y, v.z);
    nn.setXYZ(b, v.x, v.y, v.z);
  }
  if (nn.getY(Math.floor(R.length / 2) * n) < 0) {
    for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
    geo.setIndex(idx);
    geo.computeVertexNormals();
  }
  return geo;
}
/** A real wing section: thick in front, thin behind, round at the tips. */
export const wingShape = (span: number, chord: number) => {
  const n = 22,
    m = 26,
    p: number[] = [],
    idx: number[] = [];
  for (let j = 0; j <= n; j++) {
    const s = -1 + (2 * j) / n,
      c = chord * Math.sqrt(Math.max(0.02, 1 - Math.abs(s) ** 7)),
      x = s * span;
    for (let i = 0; i <= m; i++) {
      const a = (i / m) * Math.PI * 2,
        u = (1 - Math.cos(a)) / 2,
        th = 0.13 * 5 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4),
        camber = 0.05 * 4 * u * (1 - u);
      p.push(x, (camber + (a < Math.PI ? th : -th)) * c, (0.35 - u) * c);
    }
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) idx.push(j * (m + 1) + i, (j + 1) * (m + 1) + i, j * (m + 1) + i + 1, (j + 1) * (m + 1) + i, (j + 1) * (m + 1) + i + 1, j * (m + 1) + i + 1);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

export type P3 = readonly [number, number, number];
/** A tube with an oval section that changes along the way: necks, legs, handlebars. Points are x, y, z, half width, half height. */
export function sweep(points: readonly (readonly [number, number, number, number, number?])[], sides = 14, steps = 5) {
  const mid = new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)), false, 'centripetal');
  const n = (points.length - 1) * steps,
    p: number[] = [],
    idx: number[] = [];
  const t = new T.Vector3(),
    side = new T.Vector3(1, 0, 0),
    up = new T.Vector3();
  const size = (u: number, k: 3 | 4) => {
    const f = u * (points.length - 1),
      i = Math.min(points.length - 2, Math.floor(f)),
      q = f - i,
      e = q * q * (3 - 2 * q);
    const v = (j: number) => points[j][k] ?? points[j][3];
    return v(i) * (1 - e) + v(i + 1) * e;
  };
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    mid.getTangent(u, t);
    // The last side is kept as straight as possible, so the tube never twists.
    side.addScaledVector(t, -side.dot(t)).normalize();
    if (side.lengthSq() < 0.5) side.set(0, 0, 1).addScaledVector(t, -t.z).normalize();
    up.crossVectors(t, side);
    const c = mid.getPoint(u),
      a = size(u, 3),
      b = size(u, 4);
    for (let k = 0; k < sides; k++) {
      const w = (k / sides) * Math.PI * 2,
        x = Math.cos(w) * a,
        y = Math.sin(w) * b;
      p.push(c.x + side.x * x + up.x * y, c.y + side.y * x + up.y * y, c.z + side.z * x + up.z * y);
    }
  }
  for (let i = 0; i < n; i++)
    for (let k = 0; k < sides; k++) {
      const a = i * sides + k,
        b = i * sides + ((k + 1) % sides);
      idx.push(a, b, a + sides, b, b + sides, a + sides);
    }
  for (const end of [0, n]) {
    const c = p.length / 3,
      q = mid.getPoint(end / n);
    p.push(q.x, q.y, q.z);
    for (let k = 0; k < sides; k++) {
      const a = end * sides + k,
        b = end * sides + ((k + 1) % sides);
      if (end) idx.push(a, b, c);
      else idx.push(b, a, c);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Collects pieces by material and joins them, so a detailed machine costs a handful of draw calls. */
export class Parts<M extends string> {
  private all = new Map<M, T.BufferGeometry[]>();
  add(m: M, g: T.BufferGeometry, p: P3 = [0, 0, 0], r: P3 = [0, 0, 0], s: P3 | number = 1) {
    const k = typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s);
    const q = g.index ? g.toNonIndexed() : g.clone();
    for (const name of Object.keys(q.attributes)) if (name !== 'position' && name !== 'normal') q.deleteAttribute(name);
    q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), k));
    if (k.x * k.y * k.z < 0) {
      const a = q.attributes.position,
        b = q.attributes.normal;
      for (const w of [a, b]) for (let i = 0; i < w.count; i += 3) for (let c = 0; c < 3; c++) [w.array[(i + 1) * 3 + c], w.array[(i + 2) * 3 + c]] = [w.array[(i + 2) * 3 + c], w.array[(i + 1) * 3 + c]];
    }
    if (!this.all.has(m)) this.all.set(m, []);
    this.all.get(m)!.push(q);
    return this;
  }
  /** Both sides at once: the piece and its mirror image. */
  pair(m: M, g: T.BufferGeometry, p: P3, r: P3 = [0, 0, 0], s: P3 = [1, 1, 1]) {
    this.add(m, g, p, r, s);
    return this.add(m, g, [-p[0], p[1], p[2]], [r[0], -r[1], -r[2]], [-s[0], s[1], s[2]]);
  }
  bar(m: M, a: P3, b: P3, r: number, r2 = r, sides = 10) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b),
      g = new T.CylinderGeometry(r2, r, A.distanceTo(B), sides);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()));
    const c = A.add(B).multiplyScalar(0.5);
    return this.add(m, g, [c.x, c.y, c.z]);
  }
  tube(m: M, points: P3[], r: number, sides = 9, steps = 6) {
    return this.add(m, sweep(points.map(([x, y, z]) => [x, y, z, r]), sides, steps));
  }
  done() {
    return [...this.all].map(([m, list]) => ({ m, g: mergeVertices(mergeGeometries(list)!, 1e-4) }));
  }
}
export type Made<M extends string> = ReturnType<Parts<M>['done']>;

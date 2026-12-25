import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Bones of every person in the world. Rest positions are in model space, feet at y = 0. */
export const joints = {
  body: [0, 0, 0],
  chest: [0, 0, 0],
  legL: [-0.115, 0.716, 0],
  kneeL: [-0.115, 0.407, 0],
  footL: [-0.115, 0.112, 0],
  legR: [0.115, 0.716, 0],
  kneeR: [0.115, 0.407, 0],
  footR: [0.115, 0.112, 0],
  armL: [-0.262, 1.279, 0],
  elbowL: [-0.262, 1.045, 0],
  armR: [0.262, 1.279, 0],
  elbowR: [0.262, 1.045, 0],
} as const;
export type Joint = keyof typeof joints;
export const jointNames = Object.keys(joints) as Joint[];
const id = (j: Joint) => jointNames.indexOf(j);
export const inverses = jointNames.map((j) => new THREE.Matrix4().makeTranslation(-joints[j][0], -joints[j][1], -joints[j][2]));

type Weights = Partial<Record<Joint, number>>;
/** One horizontal slice of a limb: height, radii, centre and which bones move it. */
interface Slice {
  y: number;
  rx: number;
  rz?: number;
  x?: number;
  z?: number;
  w: Weights | ((angle: number) => Weights);
  /** Ripple for pleats and folds. */
  fold?: number;
}
export type Cloth = 'jacket' | 'trousers' | 'boots' | 'skin' | 'trim' | 'leather';
export const cloths: Cloth[] = ['jacket', 'trousers', 'boots', 'skin', 'trim', 'leather'];

function pack(w: Weights): [number[], number[]] {
  const e = (Object.entries(w) as [Joint, number][]).filter(([, v]) => v > 0.001).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const sum = e.reduce((s, [, v]) => s + v, 0);
  while (e.length < 4) e.push(['body', 0]);
  return [e.map(([j]) => id(j)), e.map(([, v]) => v / sum)];
}
const mix = (a: Weights, b: Weights, k: number) => {
  const out: Weights = {};
  for (const j of new Set([...Object.keys(a), ...Object.keys(b)]) as Set<Joint>) out[j] = (a[j] ?? 0) * (1 - k) + (b[j] ?? 0) * k;
  return out;
};
const cat = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** Skin a smooth surface over the slices, so a joint bends instead of breaking apart. */
function loft(slices: Slice[], seg = 18, sub = 3) {
  const p: number[] = [],
    si: number[] = [],
    sw: number[] = [],
    idx: number[] = [];
  const at = (i: number) => slices[Math.max(0, Math.min(slices.length - 1, i))];
  const rows = (slices.length - 1) * sub + 1;
  const row = (r: number) => {
    const i = Math.min(slices.length - 2, Math.floor(r / sub)),
      t = r / sub - i;
    const s = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const f = (g: (q: Slice) => number) => cat(g(s[0]), g(s[1]), g(s[2]), g(s[3]), t);
    return {
      y: f((q) => q.y),
      rx: Math.max(0.001, f((q) => q.rx)),
      rz: Math.max(0.001, f((q) => q.rz ?? q.rx)),
      x: f((q) => q.x ?? 0),
      z: f((q) => q.z ?? 0),
      fold: f((q) => q.fold ?? 0),
      w: (a: number) => mix(typeof s[1].w === 'function' ? s[1].w(a) : s[1].w, typeof s[2].w === 'function' ? s[2].w(a) : s[2].w, t),
    };
  };
  const push = (x: number, y: number, z: number, w: Weights) => {
    p.push(x, y, z);
    const [a, b] = pack(w);
    si.push(...a);
    sw.push(...b);
  };
  for (let r = 0; r < rows; r++) {
    const s = row(r);
    for (let k = 0; k < seg; k++) {
      const a = (k / seg) * Math.PI * 2,
        f = 1 + s.fold * Math.cos(a * 9);
      push(s.x + Math.sin(a) * s.rx * f, s.y, s.z + Math.cos(a) * s.rz * f, s.w(a));
    }
  }
  for (let r = 0; r < rows - 1; r++)
    for (let k = 0; k < seg; k++) {
      const a = r * seg + k,
        b = r * seg + ((k + 1) % seg);
      idx.push(a, a + seg, b, b, a + seg, b + seg);
    }
  // Close both ends.
  for (const end of [0, rows - 1]) {
    const s = row(end);
    const c = p.length / 3;
    push(s.x, s.y, s.z, s.w(0));
    for (let k = 0; k < seg; k++) {
      const a = end * seg + k,
        b = end * seg + ((k + 1) % seg);
      if (end) idx.push(a, c, b);
      else idx.push(b, c, a);
    }
  }
  // Slices usually run from top to bottom. Turn the faces out if so.
  if (slices[0].y > slices[slices.length - 1].y) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx);
  // Triangles above were laid for rising slices: k grows from +z to +x.
  for (let i = 0, ix = g.index!; i < ix.count; i += 3) {
    const b = ix.getX(i + 1);
    ix.setX(i + 1, ix.getX(i + 2));
    ix.setX(i + 2, b);
  }
  g.computeVertexNormals();
  return g;
}
/** A stiff piece that follows one bone. */
function solid(g: THREE.BufferGeometry, bone: Joint, pos: number[], scale: number[] = [1, 1, 1], rot: number[] = [0, 0, 0], floor = -9) {
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale)));
  const n = g.attributes.position.count;
  if (floor > -9) for (let i = 0; i < n; i++) g.attributes.position.setY(i, Math.max(floor, g.attributes.position.getY(i)));
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(Array.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : id(bone))), 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(Array.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : 1)), 4));
  return g;
}
const ball = (r: number) => new THREE.SphereGeometry(r, 16, 12);
const pill = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 4, 8);

export type Cut = 'tunic' | 'jacket' | 'dress' | 'coat';
const cache = new Map<Cut, THREE.BufferGeometry>();
export function bodyGeometry(cut: Cut) {
  const old = cache.get(cut);
  if (old) return old;
  const parts: Record<Cloth, THREE.BufferGeometry[]> = { jacket: [], trousers: [], boots: [], skin: [], trim: [], leather: [] };
  const low = { body: 1 },
    high = { chest: 1 };
  /** Hems follow the thighs a little, so a stride pushes the cloth. */
  const hem = (k: number) => (a: number) => {
    const s = Math.sin(a);
    return { body: 1 - k, legL: k * (0.5 - s * 0.5), legR: k * (0.5 + s * 0.5) };
  };
  const top: Slice[] = [
    { y: 0.86, rx: 0.2, rz: 0.158, w: { body: 0.7, chest: 0.3 } },
    { y: 0.98, rx: 0.212, rz: 0.166, w: { body: 0.25, chest: 0.75 } },
    { y: 1.12, rx: 0.228, rz: 0.172, w: high },
    { y: 1.24, rx: 0.226, rz: 0.16, w: high },
    { y: 1.33, rx: 0.17, rz: 0.13, w: high },
    { y: 1.4, rx: 0.098, rz: 0.094, w: high },
  ];
  const skirt: Record<Cut, Slice[]> = {
    tunic: [
      { y: 0.575, rx: 0.322, rz: 0.29, fold: 0.045, w: hem(0.62) },
      { y: 0.67, rx: 0.276, rz: 0.236, fold: 0.028, w: hem(0.4) },
      { y: 0.78, rx: 0.214, rz: 0.17, w: low },
    ],
    jacket: [
      { y: 0.67, rx: 0.236, rz: 0.19, w: hem(0.22) },
      { y: 0.72, rx: 0.232, rz: 0.184, w: low },
      { y: 0.79, rx: 0.21, rz: 0.168, w: low },
    ],
    dress: [
      { y: 0.3, rx: 0.36, rz: 0.33, fold: 0.05, w: hem(0.55) },
      { y: 0.5, rx: 0.3, rz: 0.268, fold: 0.036, w: hem(0.4) },
      { y: 0.66, rx: 0.248, rz: 0.208, fold: 0.015, w: hem(0.2) },
      { y: 0.79, rx: 0.202, rz: 0.16, w: low },
    ],
    coat: [
      { y: 0.42, rx: 0.292, rz: 0.258, fold: 0.018, w: hem(0.5) },
      { y: 0.6, rx: 0.262, rz: 0.222, w: hem(0.3) },
      { y: 0.79, rx: 0.216, rz: 0.172, w: low },
    ],
  };
  parts.jacket.push(loft([...skirt[cut], ...top], 36));
  parts.trousers.push(loft([{ y: 0.6, rx: 0.09, rz: 0.1, w: low }, { y: 0.68, rx: 0.196, rz: 0.155, w: low }, { y: 0.76, rx: 0.2, rz: 0.156, w: low }, { y: 0.84, rx: 0.17, rz: 0.13, w: low }], 22));
  parts.skin.push(loft([{ y: 1.3, rx: 0.082, w: high }, { y: 1.4, rx: 0.074, w: high }, { y: 1.52, rx: 0.076, w: high }], 16, 2));
  // Stand-up collar
  parts.trim.push(loft([{ y: 1.355, rx: 0.13, rz: 0.12, w: high }, { y: 1.39, rx: 0.116, rz: 0.11, w: high }, { y: 1.425, rx: 0.112, rz: 0.108, w: high }], 20, 2));
  for (const s of [-1, 1] as const) {
    const S = s < 0 ? 'L' : 'R';
    const arm = `arm${S}` as Joint,
      elbow = `elbow${S}` as Joint,
      leg = `leg${S}` as Joint,
      knee = `knee${S}` as Joint,
      foot = `foot${S}` as Joint;
    const X = 0.262 * s,
      L = 0.115 * s;
    parts.jacket.push(
      loft([
        { y: 1.352, x: 0.17 * s, rx: 0.045, rz: 0.06, w: { chest: 0.95, [arm]: 0.05 } },
        { y: 1.33, x: 0.205 * s, rx: 0.078, rz: 0.088, w: { chest: 0.6, [arm]: 0.4 } },
        { y: 1.275, x: 0.246 * s, rx: 0.084, rz: 0.092, w: { chest: 0.16, [arm]: 0.84 } },
        { y: 1.18, x: X, rx: 0.078, rz: 0.082, w: { [arm]: 1 } },
        { y: 1.095, x: X, rx: 0.073, rz: 0.076, w: { [arm]: 0.82, [elbow]: 0.18 } },
        { y: 1.045, x: X, rx: 0.073, rz: 0.077, w: { [arm]: 0.5, [elbow]: 0.5 } },
        { y: 0.995, x: X, rx: 0.071, rz: 0.074, w: { [arm]: 0.18, [elbow]: 0.82 } },
        { y: 0.92, x: X, rx: 0.07, rz: 0.073, w: { [elbow]: 1 } },
        { y: 0.872, x: X, rx: 0.079, rz: 0.081, w: { [elbow]: 1 } },
      ]),
    );
    parts.trim.push(loft([{ y: 0.895, x: X, rx: 0.081, w: { [elbow]: 1 } }, { y: 0.88, x: X, rx: 0.0855, w: { [elbow]: 1 } }, { y: 0.855, x: X, rx: 0.084, w: { [elbow]: 1 } }, { y: 0.848, x: X, rx: 0.07, w: { [elbow]: 1 } }], 18, 2));
    // Hand: wrist, palm, four fingers resting in a soft curl, and a thumb
    parts.skin.push(loft([{ y: 0.88, x: X, rx: 0.046, w: { [elbow]: 1 } }, { y: 0.83, x: X, rx: 0.041, rz: 0.048, w: { [elbow]: 1 } }, { y: 0.785, x: X, rx: 0.037, rz: 0.064, w: { [elbow]: 1 } }, { y: 0.742, x: X - s * 0.004, rx: 0.031, rz: 0.06, w: { [elbow]: 1 } }, { y: 0.728, x: X - s * 0.006, rx: 0.018, rz: 0.045, w: { [elbow]: 1 } }], 14, 2));
    [0.046, 0.017, -0.013, -0.041].forEach((z, i) => {
      const l = [0.034, 0.042, 0.038, 0.026][i];
      parts.skin.push(solid(pill(0.0168, l), elbow, [X - s * 0.012, 0.723 - l * 0.4, z], [1, 1, 1], [0, 0, -s * 0.24]));
      parts.skin.push(solid(pill(0.0155, l * 0.7), elbow, [X - s * 0.03, 0.692 - l * 0.86, z], [1, 1, 1], [0, 0, -s * 0.62]));
    });
    parts.skin.push(solid(pill(0.0185, 0.04), elbow, [X - s * 0.022, 0.78, 0.071], [1, 1, 1], [-0.62, 0, -s * 0.35]));
    parts.trousers.push(
      loft([
        { y: 0.77, x: L * 0.72, rx: 0.09, rz: 0.11, w: { body: 0.8, [leg]: 0.2 } },
        { y: 0.69, x: L * 0.94, rx: 0.112, rz: 0.124, w: { body: 0.3, [leg]: 0.7 } },
        { y: 0.58, x: L, rx: 0.103, rz: 0.112, w: { [leg]: 1 } },
        { y: 0.47, x: L, rx: 0.09, rz: 0.097, w: { [leg]: 0.85, [knee]: 0.15 } },
        { y: 0.407, x: L, rx: 0.087, rz: 0.095, w: { [leg]: 0.5, [knee]: 0.5 } },
        { y: 0.35, x: L, rx: 0.084, rz: 0.089, w: { [leg]: 0.15, [knee]: 0.85 } },
        { y: 0.25, x: L, rx: 0.08, rz: 0.086, w: { [knee]: 1 } },
        { y: 0.19, x: L, rx: 0.074, w: { [knee]: 1 } },
      ]),
    );
    parts.boots.push(
      loft([
        { y: 0.272, x: L, rx: 0.096, rz: 0.1, w: { [knee]: 1 } },
        { y: 0.255, x: L, rx: 0.102, rz: 0.106, w: { [knee]: 1 } },
        { y: 0.19, x: L, rx: 0.088, rz: 0.094, w: { [knee]: 0.9, [foot]: 0.1 } },
        { y: 0.13, x: L, rx: 0.081, rz: 0.092, z: 0.004, w: { [knee]: 0.4, [foot]: 0.6 } },
        { y: 0.08, x: L, rx: 0.083, rz: 0.112, z: 0.022, w: { [foot]: 1 } },
        { y: 0.035, x: L, rx: 0.087, rz: 0.13, z: 0.034, w: { [foot]: 1 } },
      ]),
    );
    parts.boots.push(solid(ball(1), foot, [L, 0.062, 0.1], [0.088, 0.066, 0.108], [0.08, 0, 0], 0.02));
    parts.leather.push(
      loft([
        { y: 0.04, x: L, rx: 0.093, rz: 0.156, z: 0.052, w: { [foot]: 1 } },
        { y: 0.03, x: L, rx: 0.098, rz: 0.164, z: 0.053, w: { [foot]: 1 } },
        { y: 0.006, x: L, rx: 0.097, rz: 0.162, z: 0.053, w: { [foot]: 1 } },
        { y: 0, x: L, rx: 0.088, rz: 0.152, z: 0.053, w: { [foot]: 1 } },
      ], 22, 1),
    );
    parts.trim.push(solid(new THREE.TorusGeometry(0.099, 0.0135, 8, 24), knee, [L, 0.262, 0], [1, 1.05, 1.2], [Math.PI / 2, 0, 0]));
    // Laces
    for (const [y, z] of [[0.17, 0.092], [0.14, 0.098], [0.112, 0.118]]) parts.trim.push(solid(pill(0.0075, 0.062), y > 0.15 ? knee : foot, [L, y, z], [1, 1, 1], [0, 0, Math.PI / 2]));
  }
  const merged = cloths.map((c) => {
    const list = parts[c].map((g) => {
      if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
      return g;
    });
    return mergeGeometries(list)!;
  });
  const g = mergeGeometries(merged, true)!;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.6);
  Object.values(parts).flat().forEach((x) => x.dispose());
  merged.forEach((x) => x.dispose());
  cache.set(cut, g);
  return g;
}

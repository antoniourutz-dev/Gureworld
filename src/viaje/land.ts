/** The land of Haizealde: heights, roads, villages and every solid thing. No drawing here. */
export type VillageId = 'portuzar' | 'sagardi' | 'elurtza' | 'suharri';
export type AirId = 'harana' | 'haizealde' | 'suharri';
/** Balea has no runway: only boats and helicopters go there. */
export type IsleId = AirId | 'balea';
export const villageIds: VillageId[] = ['portuzar', 'sagardi', 'elurtza', 'suharri'];

const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n));
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const hash = (x: number, y: number) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export function noise(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j,
    a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v);
  return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b);
}
export function fbm(x: number, y: number, o = 4) {
  let s = 0,
    k = 0.5,
    n = 0;
  for (let i = 0; i < o; i++) {
    s += noise(x, y) * k;
    n += k;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 9.7;
    k *= 0.5;
  }
  return s / n;
}

export interface Village {
  id: VillageId;
  isle: IsleId;
  x: number;
  z: number;
  y: number;
  r: number;
}
export const villages: Record<VillageId, Village> = {
  portuzar: { id: 'portuzar', isle: 'haizealde', x: 70, z: 366, y: 3.2, r: 60 },
  sagardi: { id: 'sagardi', isle: 'haizealde', x: 280, z: 60, y: 15, r: 58 },
  elurtza: { id: 'elurtza', isle: 'haizealde', x: -30, z: -190, y: 50, r: 56 },
  suharri: { id: 'suharri', isle: 'suharri', x: 1060, z: -960, y: 9, r: 44 },
};
export interface Strip {
  id: AirId;
  x: number;
  z: number;
  /** Compass course of the runway, in degrees. */
  course: number;
  half: number;
  y: number;
}
export const strips: Record<AirId, Strip> = {
  harana: { id: 'harana', x: -2100, z: 150, course: 90, half: 130, y: 8 },
  haizealde: { id: 'haizealde', x: -230, z: 150, course: 90, half: 130, y: 7 },
  suharri: { id: 'suharri', x: 980, z: -1060, course: 45, half: 105, y: 9 },
};
/** North is −z and east is +x. */
export const course = (dx: number, dz: number) => ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
export const heading = (deg: number) => ({ x: Math.sin((deg * Math.PI) / 180), z: -Math.cos((deg * Math.PI) / 180) });
export const yawOf = (deg: number) => {
  const h = heading(deg);
  return Math.atan2(h.x, h.z);
};
/** Where the plane waits in each airfield. */
export const parked: Record<AirId, { x: number; z: number; yaw: number }> = {
  haizealde: { x: -262, z: 178, yaw: yawOf(90) },
  harana: { x: -2070, z: 182, yaw: yawOf(90) },
  suharri: { x: 1015, z: -1052, yaw: yawOf(45) },
};
function toStrip(s: Strip, x: number, z: number) {
  const h = heading(s.course),
    dx = x - s.x,
    dz = z - s.z,
    along = dx * h.x + dz * h.z,
    side = -dx * h.z + dz * h.x;
  return { along, side, d: Math.hypot(Math.max(0, Math.abs(along) - s.half), side) };
}
export const onStrip = (x: number, z: number, wide = 11): AirId | null => {
  for (const s of Object.values(strips)) {
    const p = toStrip(s, x, z);
    if (Math.abs(p.along) < s.half + 6 && Math.abs(p.side) < wide) return s.id;
  }
  return null;
};

// ---- Piers and pads ----
export type DockId = 'haizealde' | 'suharri' | 'balea';
export interface Pier {
  isle: IsleId;
  /** From the shore to the end over the water. */
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  half: number;
  y: number;
}
export const balea = { x: 330, z: 900, r: 128 };
const pierFrom = (isle: IsleId, cx: number, cz: number, dx: number, dz: number, a: number, b: number): Pier => {
  const l = Math.hypot(dx, dz);
  return { isle, x0: cx + (dx / l) * a, z0: cz + (dz / l) * a, x1: cx + (dx / l) * b, z1: cz + (dz / l) * b, half: 1.7, y: 1.5 };
};
/** The sailing school: a hut on the beach east of the harbour, and its pier. `yaw` looks out to sea. */
export const club = { x: 246, z: 352, y: 3.6, yaw: Math.atan2(0.8, 0.6) };
/** A place of the school: metres towards the sea and metres to its left. */
export const atClub = (out: number, left: number) => ({ x: club.x + Math.sin(club.yaw) * out + Math.cos(club.yaw) * left, z: club.z + Math.cos(club.yaw) * out - Math.sin(club.yaw) * left });
export const piers: Pier[] = [pierFrom('balea', balea.x, balea.z, -0.42, -0.91, 98, 148), pierFrom('suharri', 1010, -1090, 0.36, 0.93, 236, 288), pierFrom('haizealde', club.x, club.z, 0.8, 0.6, 21, 68)];
/** Where the dinghy is tied up, and where its sailor steps on and off. */
export const berth = { ...atClub(63, -3.1), yaw: club.yaw, on: atClub(63, 0) };
const pierYaw = (p: Pier) => Math.atan2(p.x1 - p.x0, p.z1 - p.z0);
/** Where the boat waits, and where the sailor steps on and off. */
export const docks: Record<DockId, { x: number; z: number; yaw: number; on: { x: number; z: number } }> = {
  haizealde: { x: 112, z: 421, yaw: 0, on: { x: 112, z: 406.6 } },
  ...(Object.fromEntries(
    piers.filter((p) => p.isle !== 'haizealde').map((p) => {
      const a = pierYaw(p),
        s = Math.sin(a),
        c = Math.cos(a);
      return [p.isle, { x: p.x1 - s * 5 + c * 3.4, z: p.z1 - c * 5 - s * 3.4, yaw: a, on: { x: p.x1 - s * 5, z: p.z1 - c * 5 } }];
    }),
  ) as Record<'suharri' | 'balea', { x: number; z: number; yaw: number; on: { x: number; z: number } }>),
};
/** Where the helicopter waits on each island. */
export const pads: Record<DockId, { x: number; z: number; y: number; yaw: number }> = {
  haizealde: { x: -46, z: -148, y: 50, yaw: Math.PI * 0.9 },
  suharri: { x: 1034, z: -1004, y: 9, yaw: 0.6 },
  balea: { x: 356, z: 842, y: 6, yaw: Math.PI },
};
/** Ledges of the mountain where somebody can wait for help. Ten metres on the signs are one here. */
export const ledges: { x: number; z: number; y: number }[] = [
  { x: 144, z: -192, y: 70 },
  { x: -174, z: -261, y: 90 },
  { x: 66, z: -273, y: 110 },
  { x: -120, z: -351, y: 130 },
  { x: -63, z: -294, y: 150 },
];
export const metres = (y: number) => Math.max(0, Math.round(y) * 10);
const alongPier = (p: Pier, x: number, z: number) => {
  const dx = p.x1 - p.x0,
    dz = p.z1 - p.z0,
    l = Math.hypot(dx, dz),
    t = ((x - p.x0) * dx + (z - p.z0) * dz) / l;
  return { t, l, side: Math.abs((x - p.x0) * dz - (z - p.z0) * dx) / l };
};
export function pierAt(x: number, z: number): Pier | null {
  for (const p of piers) {
    if (Math.abs(x - p.x0) > 60 || Math.abs(z - p.z0) > 60) continue;
    const q = alongPier(p, x, z);
    if (q.t > -0.4 && q.t < q.l && q.side < p.half) return p;
  }
  return null;
}

// ---- Roads ----
export const roadHalf = 4.4;
export type Knot = 'port' | 'apple' | 'snow' | 'field';
interface Way {
  a: Knot;
  b: Knot;
  p: [number, number][];
}
const ways: Way[] = [
  { a: 'field', b: 'port', p: [[-90, 232], [-20, 268], [40, 312], [70, 366]] },
  { a: 'port', b: 'apple', p: [[70, 366], [148, 338], [225, 262], [272, 170], [284, 110], [280, 60]] },
  { a: 'apple', b: 'snow', p: [[280, 60], [276, -20], [226, -92], [140, -108], [78, -146], [20, -184], [-30, -190]] },
  { a: 'snow', b: 'field', p: [[-30, -190], [-104, -178], [-176, -122], [-190, -40], [-138, 26], [-68, 84], [-58, 170], [-90, 232]] },
];
export const lane: [number, number][] = [[-90, 232], [-130, 214], [-168, 202], [-206, 196]];
export interface Stop {
  x: number;
  z: number;
  y: number;
  /** Unit tangent. */
  tx: number;
  tz: number;
  /** Metres from the start. */
  s: number;
}
export interface Road {
  a: Knot;
  b: Knot | 'park';
  p: Stop[];
  long: number;
}
function spline(c: [number, number][], step = 3): [number, number][] {
  const out: [number, number][] = [],
    g = (i: number) => c[Math.max(0, Math.min(c.length - 1, i))];
  for (let i = 0; i < c.length - 1; i++) {
    const [p0, p1, p2, p3] = [g(i - 1), g(i), g(i + 1), g(i + 2)],
      n = Math.max(2, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n,
        f = (a: number, b: number, d: number, e: number) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(c[c.length - 1]);
  return out;
}

/** The land before anybody lived there. */
function wild(isle: IsleId, x: number, z: number) {
  if (isle === 'haizealde') {
    const r = Math.hypot(x, z),
      a = Math.atan2(z, x),
      shore = 446 + (fbm(Math.cos(a) * 1.6 + 4, Math.sin(a) * 1.6 + 8, 3) - 0.5) * 70 - r;
    if (shore < 0) return Math.max(-16, shore * 0.13);
    const hills = (fbm(x * 0.0072 + 11, z * 0.0072 + 3) - 0.32) * 46,
      d = Math.hypot(x + 74, z + 312),
      ridge = 1 - Math.abs(fbm(x * 0.013 + 2, z * 0.013 + 5) * 2 - 1),
      peak = 172 * Math.exp(-(d * d) / (2 * 92 * 92)) * (0.66 + ridge * 0.42),
      d2 = Math.hypot(x - 150, z + 260),
      peak2 = 92 * Math.exp(-(d2 * d2) / (2 * 70 * 70)) * (0.7 + ridge * 0.35);
    return smooth(0, 46, shore) * 4 + smooth(20, 130, shore) * Math.max(0, hills) + smooth(0, 60, shore) * (peak + peak2) + smooth(0, 10, shore) * 0.4;
  }
  if (isle === 'balea') {
    const r = Math.hypot(x - balea.x, z - balea.z),
      a = Math.atan2(z - balea.z, x - balea.x),
      shore = balea.r + (fbm(Math.cos(a) * 1.8 + 50, Math.sin(a) * 1.8 + 31, 3) - 0.5) * 44 - r;
    if (shore < 0) return Math.max(-16, shore * 0.15);
    // The back of a whale: high in the south, low where the boats arrive.
    const d = Math.hypot((x - 338) * 0.8, z - 936);
    return smooth(0, 34, shore) * 3.4 + smooth(8, 60, shore) * (34 * Math.exp(-(d * d) / (2 * 34 * 34)) + Math.max(0, fbm(x * 0.02 + 3, z * 0.02 + 8) - 0.35) * 12) + smooth(0, 10, shore) * 0.4;
  }
  const s = strips[isle],
    cx = isle === 'harana' ? s.x : 1010,
    cz = isle === 'harana' ? s.z : -1090,
    r = Math.hypot(x - cx, z - cz),
    a = Math.atan2(z - cz, x - cx),
    shore = (isle === 'harana' ? 232 : 262) + (fbm(Math.cos(a) * 1.7 + 20, Math.sin(a) * 1.7 + 2, 3) - 0.5) * 60 - r;
  if (shore < 0) return Math.max(-16, shore * 0.14);
  const hill = Math.max(0, fbm(x * 0.012 + 31, z * 0.012 + 7) - 0.3) * (isle === 'harana' ? 34 : 14);
  let h = smooth(0, 40, shore) * 4 + smooth(12, 90, shore) * hill + smooth(0, 10, shore) * 0.4;
  if (isle === 'suharri') {
    // A cone with its crater.
    const d = Math.hypot(x - 930, z + 1190) * (1 + (noise(x * 0.03, z * 0.03) - 0.5) * 0.12),
      cone = d < 24 ? 96 - (24 - d) * 1.5 : 96 * Math.exp(-(d - 24) / 52);
    h += smooth(0, 30, shore) * cone;
  }
  return h;
}
const flat = (h: number, to: number, d: number, inner: number, outer: number) => (d >= outer ? h : mix(to, h, smooth(inner, outer, d)));
export const camp = { x: 312, z: 838, y: 5 };
export const tower = { x: 338, z: 930, y: 37 };
/** Homes and runways need level ground. */
function settled(isle: IsleId, x: number, z: number) {
  let h = wild(isle, x, z);
  for (const v of Object.values(villages)) if (v.isle === isle) h = flat(h, v.y, Math.hypot(x - v.x, z - v.z), v.r, v.r + 52);
  if (isle !== 'balea') h = flat(h, strips[isle].y, toStrip(strips[isle], x, z).d, 44, 92);
  if (isle !== 'harana') {
    const p = pads[isle];
    h = flat(h, p.y, Math.hypot(x - p.x, z - p.z), 8, 24);
  }
  if (isle === 'balea') {
    h = flat(h, camp.y, Math.hypot(x - camp.x, z - camp.z), 14, 34);
    h = flat(h, tower.y, Math.hypot(x - tower.x, z - tower.z), 7, 24);
  }
  if (isle === 'haizealde') h = flat(h, club.y, Math.hypot(x - club.x, z - club.z), 13, 30);
  if (isle === 'haizealde') for (const l of ledges) h = flat(h, l.y, Math.hypot(x - l.x, z - l.z), 6, 24);
  for (const p of piers)
    if (p.isle === isle) {
      // Deep enough for a keel all along the planks.
      const q = alongPier(p, x, z),
        k = smooth(17, 32, q.t) * (1 - smooth(10, 26, q.side)),
        // A gentle way down to the planks.
        low = smooth(-18, -4, q.t) * (1 - smooth(3, 18, q.side));
      if (low > 0) h = mix(h, Math.min(h, 1.45), low);
      if (k > 0) h = mix(h, Math.min(h, -4.5), k);
    }
  if (isle === 'haizealde') {
    // The harbour is dug in front of the quay.
    const v = villages.portuzar,
      dz = z - (v.z + 44),
      dx = Math.abs(x - v.x) - 58;
    if (dz > 0) h = mix(Math.min(h, -6), h, smooth(0, 14, Math.max(dx, 0)));
  }
  return h;
}
function lay(a: Knot, b: Knot | 'park', c: [number, number][]): Road {
  const pts = spline(c);
  let y = pts.map(([x, z]) => settled('haizealde', x, z));
  const first = y[0],
    last = y[y.length - 1];
  // Nobody builds a road that jumps: it takes the hill little by little.
  for (let k = 0; k < 420; k++) y = y.map((h, i) => (i === 0 ? first : i === y.length - 1 ? last : (y[i - 1] + h * 0.4 + y[i + 1]) / 2.4));
  let s = 0;
  const p = pts.map(([x, z], i) => {
    const q = pts[Math.max(0, i - 1)],
      n = pts[Math.min(pts.length - 1, i + 1)],
      l = Math.hypot(n[0] - q[0], n[1] - q[1]) || 1;
    if (i) s += Math.hypot(x - q[0], z - q[1]);
    return { x, z, y: y[i], tx: (n[0] - q[0]) / l, tz: (n[1] - q[1]) / l, s };
  });
  return { a, b, p, long: s };
}
export const roads: Road[] = [...ways.map((w) => lay(w.a, w.b, w.p)), lay('field', 'park', lane)];
// All ways meet at the same height.
for (const k of ['field', 'port', 'apple', 'snow'] as Knot[]) {
  const ends = roads.flatMap((r) => [r.a === k ? r.p[0] : null, r.b === k ? r.p[r.p.length - 1] : null]).filter((e): e is Stop => !!e),
    y = ends.reduce((n, e) => n + e.y, 0) / ends.length;
  for (const e of ends) e.y = y;
}
const cell = 16,
  key = (i: number, j: number) => i * 4096 + j,
  near = new Map<number, Stop[]>();
for (const r of roads)
  for (const p of r.p) {
    const i = Math.floor(p.x / cell) + 2048,
      j = Math.floor(p.z / cell) + 2048;
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const k = key(i + a, j + b);
        if (!near.has(k)) near.set(k, []);
        near.get(k)!.push(p);
      }
  }
/** The closest point of a road, when there is one within some metres. */
export function roadAt(x: number, z: number) {
  const l = near.get(key(Math.floor(x / cell) + 2048, Math.floor(z / cell) + 2048));
  if (!l) return null;
  let best: Stop | null = null,
    d = 1e9;
  for (const p of l) {
    const q = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (q < d) [d, best] = [q, p];
  }
  const b = best!,
    side = -(x - b.x) * b.tz + (z - b.z) * b.tx;
  return { p: b, d: Math.sqrt(d) < 2.4 ? Math.abs(side) : Math.max(Math.abs(side), Math.sqrt(Math.max(0, d - 4))), side };
}
export function height(isle: IsleId, x: number, z: number) {
  let h = settled(isle, x, z);
  if (isle === 'haizealde') {
    const r = roadAt(x, z);
    if (r) h = flat(h, r.p.y - 0.1, r.d, roadHalf + 1.6, 15);
  }
  return h;
}

// ---- One grid of heights for each island ----
export interface Isle {
  id: IsleId;
  x: number;
  z: number;
  half: number;
  step: number;
  n: number;
  h: Float32Array;
}
export const isleBox: Record<IsleId, { x: number; z: number; half: number; step: number }> = {
  haizealde: { x: 0, z: 0, half: 510, step: 3 },
  harana: { x: -2100, z: 150, half: 288, step: 4 },
  suharri: { x: 1010, z: -1090, half: 318, step: 3 },
  balea: { x: balea.x, z: balea.z, half: 195, step: 3 },
};
export const isleIds = Object.keys(isleBox) as IsleId[];
const baked = new Map<IsleId, Isle>();
export function isleOf(id: IsleId): Isle {
  const old = baked.get(id);
  if (old) return old;
  const b = isleBox[id],
    n = Math.round((b.half * 2) / b.step) + 1,
    h = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) h[j * n + i] = height(id, b.x - b.half + i * b.step, b.z - b.half + j * b.step);
  const isle = { id, ...b, n, h };
  baked.set(id, isle);
  return isle;
}
const inside = (id: IsleId, x: number, z: number) => Math.abs(x - isleBox[id].x) < isleBox[id].half - 4 && Math.abs(z - isleBox[id].z) < isleBox[id].half - 4;
export const isleAt = (x: number, z: number): IsleId | null => isleIds.find((id) => inside(id, x, z)) ?? null;
/** Height of the drawn triangles, so that wheels and shoes touch what is seen. */
export function groundAt(x: number, z: number): number {
  const id = isleAt(x, z);
  if (!id) return -16;
  // The stones of the quay are level right up to the edge.
  if (Math.abs(x - 70) < 59 && z > 402 && z < 411.4) return villages.portuzar.y;
  const plank = pierAt(x, z);
  if (plank) return plank.y;
  if (id === 'haizealde') {
    const r = roadAt(x, z);
    if (r && r.d < roadHalf + 0.6) return r.p.y + 0.02;
  }
  const g = isleOf(id),
    u = (x - g.x + g.half) / g.step,
    v = (z - g.z + g.half) / g.step,
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    q = j * g.n + i,
    h = g.h;
  // Same diagonal as the mesh.
  return a + b < 1 ? h[q] + (h[q + 1] - h[q]) * a + (h[q + g.n] - h[q]) * b : h[q + g.n + 1] + (h[q + g.n] - h[q + g.n + 1]) * (1 - a) + (h[q + 1] - h[q + g.n + 1]) * (1 - b);
}
export function slopeAt(x: number, z: number, e = 1.4) {
  return { x: (groundAt(x + e, z) - groundAt(x - e, z)) / (2 * e), z: (groundAt(x, z + e) - groundAt(x, z - e)) / (2 * e) };
}

/** Slope felt by wheels. Past the edge of a quay there is no hill, only air: that side does not count. */
export function rideAt(x: number, z: number, e: number) {
  const h = groundAt(x, z),
    one = (a: number, b: number) => {
      const up = (a - h) / e,
        down = (h - b) / e;
      return Math.abs(up) > 1.1 ? (Math.abs(down) > 1.1 ? 0 : down) : Math.abs(down) > 1.1 ? up : (up + down) / 2;
    };
  return { x: one(groundAt(x + e, z), groundAt(x - e, z)), z: one(groundAt(x, z + e), groundAt(x, z - e)) };
}

// ---- The way from one place to another ----
export const knotOf: Partial<Record<VillageId | 'field', Knot>> = { portuzar: 'port', sagardi: 'apple', elurtza: 'snow', field: 'field' };
/** Real metres are drawn ten times smaller than the signs say, as on a map. */
export const km = (metres: number) => Math.round(metres / 10) / 10;
const between = (a: Knot, b: Knot) => roads.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a));
const ring: Knot[] = ['field', 'port', 'apple', 'snow'];
export interface Trip {
  knots: Knot[];
  long: number;
}
/** The two ways round between two knots, the shorter first. */
export function trips(a: Knot, b: Knot): Trip[] {
  if (a === b) return [];
  const go = (dir: 1 | -1): Trip => {
    const knots = [a];
    let i = ring.indexOf(a),
      long = 0;
    while (ring[i] !== b) {
      const j = (i + dir + 4) % 4;
      long += between(ring[i], ring[j])!.long;
      knots.push(ring[j]);
      i = j;
    }
    return { knots, long };
  };
  return [go(1), go(-1)].sort((p, q) => p.long - q.long);
}
export function follow(t: Trip): Stop[] {
  const out: Stop[] = [];
  for (let i = 1; i < t.knots.length; i++) {
    const r = between(t.knots[i - 1], t.knots[i])!,
      p = r.a === t.knots[i - 1] ? r.p : [...r.p].reverse();
    out.push(...(i > 1 ? p.slice(1) : p));
  }
  return out;
}
/** Points to follow by road between any two places of the big island. */
export function wayBetween(x0: number, z0: number, x1: number, z1: number): { x: number; z: number }[] {
  const all = roads.flatMap((r, i) => r.p.map((p, k) => ({ p, i, k }))),
    close = (x: number, z: number) => all.reduce((a, b) => ((a.p.x - x) ** 2 + (a.p.z - z) ** 2 <= (b.p.x - x) ** 2 + (b.p.z - z) ** 2 ? a : b)),
    A = close(x0, z0),
    B = close(x1, z1),
    end = { x: x1, z: z1 };
  if (A.i === B.i) {
    const r = roads[A.i].p;
    return [...(A.k <= B.k ? r.slice(A.k, B.k + 1) : r.slice(B.k, A.k + 1).reverse()), end];
  }
  let best: { x: number; z: number }[] = [],
    len = 1e9;
  const ends = (n: number) => [roads[n].a, roads[n].b].filter((k): k is Knot => k !== 'park');
  for (const a of ends(A.i))
    for (const b of ends(B.i)) {
      const r1 = roads[A.i],
        r2 = roads[B.i],
        head = r1.a === a ? r1.p.slice(0, A.k + 1).reverse() : r1.p.slice(A.k),
        tail = r2.a === b ? r2.p.slice(0, B.k + 1) : r2.p.slice(B.k).reverse();
      for (const t of a === b ? [{ knots: [a], long: 0 }] : trips(a, b)) {
        const l = (r1.a === a ? A.p.s : r1.long - A.p.s) + t.long + (r2.a === b ? B.p.s : r2.long - B.p.s);
        if (l < len) [len, best] = [l, [...head, ...follow(t), ...tail, end]];
      }
    }
  return best;
}

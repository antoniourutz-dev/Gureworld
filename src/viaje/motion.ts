import { groundAt, heading, onStrip, roadAt, rideAt, roadHalf, strips, type AirId } from './land';
import { footing, pushOut, standable, walkable } from './towns';

const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

// ---- Car ----
export interface Wheels {
  x: number;
  y: number;
  z: number;
  yaw: number;
  v: number;
  steer: number;
  pitch: number;
  roll: number;
  spin: number;
  /** 0 to 1: how much the tyres slip. */
  slip: number;
  off: boolean;
  bump: number;
}
export const topSpeed = 27;
export const newCar = (x: number, z: number, yaw: number): Wheels => ({ x, z, yaw, y: groundAt(x, z), v: 0, steer: 0, pitch: 0, roll: 0, spin: 0, slip: 0, off: false, bump: 0 });
export interface Pedals {
  /** 1 forward, −1 brake and then reverse. */
  gas: number;
  /** 1 to the left. */
  steer: number;
}
export function driveCar(c: Wheels, k: Pedals, dt: number) {
  const road = roadAt(c.x, c.z),
    good = (road && road.d < roadHalf + 1) || onStrip(c.x, c.z, 13) !== null,
    best = good ? topSpeed : 14;
  c.off = !good;
  if (k.gas > 0.05) c.v += (c.v < 0 ? 22 : 10.5 * (1 - Math.max(0, c.v / best) ** 2)) * k.gas * dt;
  else if (k.gas < -0.05) c.v += (c.v > 0.5 ? -24 : c.v > -7 ? -7 : 0) * -k.gas * dt;
  else c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), 3.4 * dt);
  if (c.v > best) c.v = damp(c.v, best, 1.6, dt);
  // Hills are felt.
  const f = { x: Math.sin(c.yaw), z: Math.cos(c.yaw) },
    g = rideAt(c.x, c.z, 1.8),
    up = g.x * f.x + g.z * f.z;
  c.v -= up * 5 * dt * Math.min(1, Math.abs(c.v) / 2);
  const most = 0.62 / (1 + Math.abs(c.v) * 0.085);
  c.steer = damp(c.steer, k.steer * most, 7, dt);
  c.yaw += ((c.v * Math.tan(c.steer)) / 2.5) * dt;
  c.slip = damp(c.slip, clamp((Math.abs(c.steer * c.v) - 3.2) * 0.35, 0, 1), 6, dt);
  const nx = c.x + Math.sin(c.yaw) * c.v * dt,
    nz = c.z + Math.cos(c.yaw) * c.v * dt;
  c.bump = Math.max(0, c.bump - dt * 3);
  if (!walkable(nx, nz) || Math.abs(groundAt(nx, nz) - c.y) > 2.2) {
    c.v *= -0.25;
    c.bump = 1;
  } else {
    c.x = nx;
    c.z = nz;
  }
  // The nose and the tail are two round bumpers.
  for (const s of [1.05, -1.05]) {
    const px = c.x + Math.sin(c.yaw) * s,
      pz = c.z + Math.cos(c.yaw) * s,
      p = pushOut(px, pz, 0.98);
    if (p.hit > 0.002) {
      const into = -(p.nx * Math.sin(c.yaw) + p.nz * Math.cos(c.yaw)) * Math.sign(c.v || 1);
      c.x += p.x - px;
      c.z += p.z - pz;
      if (into > 0.35 && Math.abs(c.v) > 2) c.bump = Math.max(c.bump, Math.min(1, Math.abs(c.v) / 12));
      c.v *= 1 - clamp(into, 0, 1) * Math.min(1, dt * 14);
      // Sliding along a wall turns the nose away from it.
      const side = p.nx * Math.cos(c.yaw) - p.nz * Math.sin(c.yaw);
      c.yaw += side * Math.sign(s) * Math.min(0.05, Math.abs(c.v) * dt * 0.18);
    }
  }
  const h = groundAt(c.x, c.z);
  c.y = damp(c.y, h, 22, dt);
  const r = { x: Math.cos(c.yaw), z: -Math.sin(c.yaw) };
  c.pitch = damp(c.pitch, -Math.atan(up), 9, dt);
  c.roll = damp(c.roll, Math.atan(g.x * r.x + g.z * r.z), 9, dt);
  c.spin += (c.v * dt) / 0.36;
}
/** Pedals of somebody who knows the way. */
export function chauffeur(c: Wheels, way: { x: number; z: number }[], from: number): { k: Pedals; i: number; left: number } {
  let i = Math.min(from, way.length - 1);
  const dist = (j: number) => Math.hypot(way[j].x - c.x, way[j].z - c.z);
  while (i < way.length - 1 && dist(i) < 4.5) i++;
  for (let j = i; j < Math.min(way.length, i + 6); j++) if (dist(j) < dist(i)) i = j;
  const see = 7 + Math.abs(c.v) * 0.62;
  let j = i;
  while (j < way.length - 1 && dist(j) < see) j++;
  // Keep to the right, as on every road here.
  const a = way[Math.max(0, j - 1)],
    b = way[j],
    l = Math.hypot(b.x - a.x, b.z - a.z) || 1,
    keep = j < way.length - 3 ? 1.9 : 0,
    tx = b.x - ((b.z - a.z) / l) * keep,
    tz = b.z + ((b.x - a.x) / l) * keep,
    turn = wrap(Math.atan2(tx - c.x, tz - c.z) - c.yaw);
  let left = dist(i);
  for (let q = i; q < way.length - 1 && left < 200; q++) left += Math.hypot(way[q + 1].x - way[q].x, way[q + 1].z - way[q].z);
  let bend = 0;
  for (let q = i; q < Math.min(way.length - 4, i + 12); q += 2) {
    const u = Math.atan2(way[q + 2].x - way[q].x, way[q + 2].z - way[q].z),
      w = Math.atan2(way[q + 4].x - way[q + 2].x, way[q + 4].z - way[q + 2].z);
    bend = Math.max(bend, Math.abs(wrap(w - u)));
  }
  const want = Math.min(20 - Math.min(10, bend * 26) - Math.min(9, Math.abs(turn) * 9), Math.max(2.6, left * 0.5));
  return { k: { steer: clamp(turn * 2.4, -1, 1), gas: clamp((want - c.v) * 0.5, -1, 1) }, i, left };
}

// ---- On foot ----
export interface Feet {
  x: number;
  y: number;
  z: number;
  yaw: number;
  v: number;
  vy: number;
  air: boolean;
}
export const newFeet = (x: number, z: number, yaw: number): Feet => ({ x, z, yaw, y: groundAt(x, z), v: 0, vy: 0, air: false });
/** `dir` is where to go in the world, or null when standing. */
export function walk(p: Feet, dir: number | null, run: boolean, jump: boolean, dt: number) {
  const want = dir === null ? 0 : run ? 7.6 : 4.6;
  p.v = damp(p.v, want, want > p.v ? 9 : 13, dt);
  if (dir !== null) p.yaw += clamp(wrap(dir - p.yaw), -11 * dt, 11 * dt);
  const a = dir === null ? p.yaw : p.yaw + wrap(dir - p.yaw) * 0.6,
    nx = p.x + Math.sin(a) * p.v * dt,
    nz = p.z + Math.cos(a) * p.v * dt;
  // Only the climb ahead counts: with the drop of a quay behind, the way back is level.
  const step = p.v * dt + 1.4,
    steep = (groundAt(p.x + Math.sin(a) * step, p.z + Math.cos(a) * step) - groundAt(p.x, p.z)) / step > 1.05;
  if (walkable(nx, nz) && !steep) {
    p.x = nx;
    p.z = nz;
  } else p.v *= 0.5;
  const q = pushOut(p.x, p.z, 0.38);
  // Nobody is ever left over the water, wherever a push or a car has put them.
  const f = walkable(q.x, q.z) ? q : footing(q.x, q.z);
  p.x = f.x;
  p.z = f.z;
  const h = groundAt(p.x, p.z);
  if (!p.air && jump) {
    p.air = true;
    p.vy = 6.2;
  }
  if (p.air) {
    p.vy -= 17 * dt;
    p.y += p.vy * dt;
    if (p.y <= h) {
      p.y = h;
      p.vy = 0;
      p.air = false;
    }
  } else p.y = damp(p.y, h, 26, dt);
}

/** Where the driver gets out: on the left, or on the first side with room to stand. */
export function besideCar(c: Wheels) {
  for (const [side, ahead] of [[1.9, 0], [-1.9, 0], [0, -3], [0, 3]]) {
    const x = c.x + Math.cos(c.yaw) * side + Math.sin(c.yaw) * ahead,
      z = c.z - Math.sin(c.yaw) * side + Math.cos(c.yaw) * ahead;
    if (standable(x, z) && Math.abs(groundAt(x, z) - groundAt(c.x, c.z)) < 1.5) return { x, z };
  }
  return footing(c.x, c.z);
}
/** The car is solid for those on foot, but it never pushes them off the ground or into a wall. */
export function aroundCar(p: Feet, c: Wheels) {
  const dx = p.x - c.x,
    dz = p.z - c.z,
    u = dx * Math.cos(c.yaw) - dz * Math.sin(c.yaw),
    v = dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw);
  if (Math.abs(u) >= 1.25 || Math.abs(v) >= 2.25) return;
  const push = Math.min(1.25 - Math.abs(u), 0.2) * (Math.sign(u) || 1),
    x = p.x + Math.cos(c.yaw) * push,
    z = p.z - Math.sin(c.yaw) * push;
  if (!standable(x, z)) return;
  p.x = x;
  p.z = z;
}

// ---- Plane ----
export interface P3 {
  x: number;
  y: number;
  z: number;
}
export interface Gate extends P3 {
  /** Unit vector of the course through the gate. */
  dx: number;
  dz: number;
}
export interface Route {
  from: AirId;
  to: AirId;
  start: P3 & { yaw: number };
  out: P3;
  gates: Gate[];
  /** Lining up with the runway. */
  line: P3;
  final: P3;
  touch: P3;
  end: P3;
  yaw: number;
  metres: number;
}
/** The three rings of a gate, seen by the pilot: left, right and above. The way between them is empty. */
export const rings: [number, number][] = [
  [-27, -7],
  [27, -7],
  [0, 21],
];
export const ringR = 11.5;
export const ringAt = (g: Gate, i: number): P3 => ({ x: g.x - g.dz * rings[i][0], y: g.y + rings[i][1], z: g.z + g.dx * rings[i][0] });
export function routeOf(from: AirId, to: AirId): Route {
  const A = strips[from],
    B = strips[to],
    dx = B.x - A.x,
    dz = B.z - A.z,
    l = Math.hypot(dx, dz),
    pick = (c: number) => {
      const h = heading(c);
      return h.x * dx + h.z * dz >= 0 ? h : { x: -h.x, z: -h.z };
    },
    a = pick(A.course),
    b = pick(B.course),
    high = from === 'suharri' || to === 'suharri' ? 158 : 108;
  const start = { x: A.x - a.x * (A.half - 8), y: A.y, z: A.z - a.z * (A.half - 8), yaw: Math.atan2(a.x, a.z) },
    out = { x: A.x + a.x * (A.half + 250), y: 74, z: A.z + a.z * (A.half + 250) },
    final = { x: B.x - b.x * (B.half + 330), y: B.y + 40, z: B.z - b.z * (B.half + 330) },
    line = { x: B.x - b.x * (B.half + 560), y: B.y + 72, z: B.z - b.z * (B.half + 560) },
    gx = line.x - out.x,
    gz = line.z - out.z,
    gl = Math.hypot(gx, gz),
    n = Math.max(2, Math.min(3, Math.floor(gl / 240)));
  return {
    from,
    to,
    start,
    out,
    gates: Array.from({ length: n }, (_, i) => {
      const t = (i + 0.72) / (n + 0.1);
      return { x: out.x + gx * t, y: high, z: out.z + gz * t, dx: gx / gl, dz: gz / gl };
    }),
    line,
    final,
    touch: { x: B.x - b.x * (B.half - 30), y: B.y, z: B.z - b.z * (B.half - 30) },
    end: { x: B.x + b.x * B.half, y: B.y, z: B.z + b.z * B.half },
    yaw: Math.atan2(b.x, b.z),
    metres: l,
  };
}
export type Phase = 'roll' | 'climb' | 'gate' | 'line' | 'final' | 'down' | 'stop';
export interface Plane extends P3 {
  yaw: number;
  pitch: number;
  roll: number;
  v: number;
  phase: Phase;
  gate: number;
  /** Ring chosen for the gate ahead. */
  ring: number | null;
  lean: [number, number];
  prop: number;
  /** Filled in when the wheels touch the ground. */
  landing: { soft: number; side: number; stars: number } | null;
  pulled: boolean;
  /** Seconds since the runway came in sight. The longer, the more Kimu helps. */
  late: number;
  again: boolean;
}
export const newPlane = (r: Route): Plane => ({ ...r.start, pitch: 0, roll: 0, v: 0, phase: 'roll', gate: 0, ring: null, lean: [0, 0], prop: 0, landing: null, pulled: false, late: 0, again: false });
export interface Stick {
  /** 1 to the left. */
  turn: number;
  /** 1 up. */
  climb: number;
}
export type News = { kind: 'gate'; gate: number; ring: number | null } | { kind: 'up' } | { kind: 'touch'; stars: number } | { kind: 'stop' };
export const cruise = 33;
/** One step of the flight. With the stick at rest the plane follows its course; the pilot can always lead it. */
export function fly(p: Plane, r: Route, k: Stick, dt: number, slow = false): News[] {
  const news: News[] = [];
  p.prop += dt * (18 + p.v * 1.4);
  const f = { x: Math.sin(p.yaw), z: Math.cos(p.yaw) };
  if (p.phase === 'roll') {
    p.v += (p.v < 6 ? 3.4 : 7.6) * dt;
    const s = strips[r.from];
    p.x += f.x * p.v * dt;
    p.z += f.z * p.v * dt;
    p.y = s.y;
    const ran = (p.x - r.start.x) * f.x + (p.z - r.start.z) * f.z;
    if (p.v > 21 && (k.climb > 0.3 || ran > s.half * 1.5)) {
      p.phase = 'climb';
      p.pulled = k.climb > 0.3;
      news.push({ kind: 'up' });
    }
    p.roll = damp(p.roll, 0, 6, dt);
    p.pitch = damp(p.pitch, p.v > 19 ? 0.05 : 0, 4, dt);
    return news;
  }
  if (p.phase === 'down' || p.phase === 'stop') {
    const e = r.end,
      left = (e.x - p.x) * Math.sin(r.yaw) + (e.z - p.z) * Math.cos(r.yaw);
    p.v = Math.max(0, p.v - (left < 60 ? 9 : 6.2) * dt);
    // The wheels bring it back to the middle line.
    const side = (p.x - r.touch.x) * Math.cos(r.yaw) - (p.z - r.touch.z) * Math.sin(r.yaw);
    p.yaw += clamp(wrap(r.yaw - clamp(side * 0.05, -0.2, 0.2) - p.yaw), -0.7 * dt, 0.7 * dt);
    p.x += f.x * p.v * dt;
    p.z += f.z * p.v * dt;
    p.y = damp(p.y, strips[r.to].y, 8, dt);
    p.pitch = damp(p.pitch, 0, 3.5, dt);
    p.roll = damp(p.roll, 0, 5, dt);
    if (p.v < 0.4 && p.phase === 'down') {
      p.phase = 'stop';
      news.push({ kind: 'stop' });
    }
    return news;
  }
  let aim: P3 = r.out;
  if (p.phase === 'climb' && ((p.x - r.out.x) * f.x + (p.z - r.out.z) * f.z > -30 || Math.hypot(p.x - r.out.x, p.z - r.out.z) < 60)) p.phase = 'gate';
  if (p.phase === 'gate') {
    const g = r.gates[p.gate];
    if (!g) p.phase = 'line';
    else {
      const ahead = (g.x - p.x) * g.dx + (g.z - p.z) * g.dz;
      if (ahead < 330 && ahead > 26) {
        // Leaning on the stick is choosing a ring.
        p.lean[0] = damp(p.lean[0], k.turn, 7, dt);
        p.lean[1] = damp(p.lean[1], k.climb, 7, dt);
        if (Math.abs(p.lean[0]) > 0.62) p.ring = p.lean[0] > 0 ? 0 : 1;
        else if (p.lean[1] > 0.62) p.ring = 2;
      }
      const t = p.ring === null ? g : ringAt(g, p.ring);
      aim = { x: t.x + g.dx * 40, y: t.y, z: t.z + g.dz * 40 };
      if (ahead < 0) {
        news.push({ kind: 'gate', gate: p.gate, ring: p.ring });
        p.gate++;
        p.ring = null;
        p.lean = [0, 0];
        if (p.gate >= r.gates.length) p.phase = 'line';
      }
    }
  }
  const run = { x: Math.sin(r.yaw), z: Math.cos(r.yaw) },
    before = (q: P3) => (q.x - p.x) * run.x + (q.z - p.z) * run.z;
  if (p.phase === 'line') {
    aim = r.line;
    if (p.again ? Math.hypot(r.line.x - p.x, r.line.z - p.z) < 70 : before(r.line) < 40) {
      p.phase = 'final';
      p.again = false;
    }
  }
  if (p.phase === 'final') {
    const d = before(r.touch);
    // Down a gentle slope to the first third of the runway.
    aim = { x: r.touch.x - run.x * Math.max(0, d - 70), y: r.touch.y + Math.max(0, d - 70) * 0.128, z: r.touch.z - run.z * Math.max(0, d - 70) };
    if (d < 70) aim = { x: p.x + run.x * 60 + (r.touch.x + run.x * (60 - d) - (p.x + run.x * 60)), y: d < 26 ? r.touch.y - 6 : r.touch.y, z: p.z + run.z * 60 + (r.touch.z + run.z * (60 - d) - (p.z + run.z * 60)) };
  }
  if (p.phase === 'line' || p.phase === 'final' || p.phase === 'climb') p.late += dt;
  else p.late = 0;
  const ax = aim.x - p.x,
    az = aim.z - p.z,
    ad = Math.max(1, Math.hypot(ax, az)),
    close = p.phase === 'final',
    d = close ? before(r.touch) : 999,
    autoTurn = clamp(wrap(Math.atan2(ax, az) - p.yaw) * (close ? 2.6 : 1.9), -1, 1),
    autoUp = clamp(Math.atan2(aim.y - p.y, ad) / 0.4, -1, 1),
    hand = p.phase === 'gate' && r.gates[p.gate] ? 0.35 : (close ? 0.4 : 0.8) * clamp(1.5 - p.late / 26, 0, 1),
    turn = clamp(k.turn * hand + autoTurn * (1 - Math.abs(k.turn) * hand), -1, 1),
    climb = clamp(k.climb * hand + autoUp * (1 - Math.abs(k.climb) * hand), -1, 1);
  p.roll = damp(p.roll, -turn * (close ? 0.42 : 0.72), 3.4, dt);
  p.pitch = damp(p.pitch, climb * 0.4, 3.2, dt);
  p.yaw += (-p.roll / 0.72) * (close ? 0.62 : 0.86) * dt;
  p.v = damp(p.v, close ? (d < 90 ? 20 : 25) : slow ? 23 : cruise, 0.9, dt);
  p.x += Math.sin(p.yaw) * Math.cos(p.pitch) * p.v * dt;
  p.z += Math.cos(p.yaw) * Math.cos(p.pitch) * p.v * dt;
  const vy = Math.sin(p.pitch) * p.v;
  p.y += vy * dt;
  const floor = Math.max(0, groundAt(p.x, p.z));
  const strip = onStrip(p.x, p.z, 16);
  if (close && strip === r.to && p.y <= floor + 0.35) {
    const side = Math.abs((p.x - r.touch.x) * Math.cos(r.yaw) - (p.z - r.touch.z) * Math.sin(r.yaw)),
      soft = -vy,
      stars = 1 + (soft < 3.4 ? 1 : 0) + (side < 4 ? 1 : 0);
    p.landing = { soft, side, stars };
    p.phase = 'down';
    p.y = floor;
    news.push({ kind: 'touch', stars });
  } else if (!(close && strip === r.to)) {
    // Never into the hill or the sea: warm air lifts the wings.
    const least = floor + (close ? 4 : p.phase === 'climb' ? 2 : 22);
    if (p.y < least) {
      p.y = damp(p.y, least, 2.5, dt);
      if (p.y < floor + 1.5) p.y = floor + 1.5;
      p.pitch = Math.max(p.pitch, 0.08);
    }
  } else if (p.y < floor) p.y = floor;
  if (p.phase === 'final' && before(r.end) < 20) {
    // Too long: round again.
    p.phase = 'line';
    p.again = true;
  }
  return news;
}

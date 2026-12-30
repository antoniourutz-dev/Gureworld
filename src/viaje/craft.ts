import { balea, docks, groundAt, isleAt, ledges, pads, piers, type DockId } from './land';
import { wrap } from './motion';
import { pushOut } from './towns';

/** The boat and the helicopter: how they move, and how Kimu takes the wheel. No drawing here. */
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
export interface P2 {
  x: number;
  z: number;
}
/** Where boats and helicopters may go. */
export const world = { x0: -640, x1: 1420, z0: -1500, z1: 1180 };

// ---- Boat ----
export interface Boat extends P2 {
  yaw: number;
  v: number;
  steer: number;
  pitch: number;
  roll: number;
  /** Seconds since it left, for the engine. */
  spin: number;
  bump: number;
}
export const newBoat = (id: DockId): Boat => ({ x: docks[id].x, z: docks[id].z, yaw: docks[id].yaw, v: 0, steer: 0, pitch: 0, roll: 0, spin: 0, bump: 0 });
export const fastest = 21;
/** The two old piers of the harbour, with the boats tied to them. */
const moored = (x: number, z: number, gap: number) => z > 408 && z < 438 + gap && [48, 94].some((p) => Math.abs(x - p) < 5.2 + gap);
/** Enough water under the keel. */
export const afloat = (x: number, z: number) => !moored(x, z, 0) && x > world.x0 && x < world.x1 && z > world.z0 && z < world.z1 && groundAt(x, z) < -1.1;
export function sail(b: Boat, k: { gas: number; steer: number }, dt: number, slow = false) {
  const best = slow ? 9.5 : fastest;
  if (k.gas > 0.05) b.v += (b.v < 0 ? 9 : 7.5 * (1 - Math.max(0, b.v / best) ** 2)) * k.gas * dt;
  else if (k.gas < -0.05) b.v += (b.v > 0.4 ? -11 : b.v > -4 ? -4 : 0) * -k.gas * dt;
  else b.v -= b.v * Math.min(1, 0.42 * dt);
  if (b.v > best) b.v = damp(b.v, best, 1.4, dt);
  // Water answers late: the bow turns a little after the wheel.
  b.steer = damp(b.steer, k.steer, 2.6, dt);
  b.yaw += b.steer * (0.24 + Math.min(1, Math.abs(b.v) / 7) * 0.62) * Math.min(1, Math.abs(b.v) / 1.6) * Math.sign(b.v || 1) * dt;
  const nx = b.x + Math.sin(b.yaw) * b.v * dt,
    nz = b.z + Math.cos(b.yaw) * b.v * dt,
    s = Math.sin(b.yaw) * 3.1,
    c = Math.cos(b.yaw) * 3.1;
  b.bump = Math.max(0, b.bump - dt * 3);
  const free = (x: number, z: number) => afloat(x, z) && afloat(x + s * 0.5, z + c * 0.5) && afloat(x + s, z + c) && afloat(x - s * 0.7, z - c * 0.7);
  if (free(nx, nz)) {
    b.x = nx;
    b.z = nz;
  } else {
    if (Math.abs(b.v) > 2) b.bump = Math.min(1, Math.abs(b.v) / 12);
    // Along the shore instead of into it.
    const e = 2.5,
      gx = groundAt(b.x + s + e, b.z + c) - groundAt(b.x + s - e, b.z + c),
      gz = groundAt(b.x + s, b.z + c + e) - groundAt(b.x + s, b.z + c - e),
      l = Math.hypot(gx, gz) || 1,
      ox = b.x - (gx / l) * 3.4 * dt,
      oz = b.z - (gz / l) * 3.4 * dt;
    b.v *= 1 - Math.min(1, 3.4 * dt);
    if (afloat(ox, oz)) {
      b.x = ox;
      b.z = oz;
    }
    b.yaw += clamp(wrap(Math.atan2(-gx, -gz) - b.yaw), -0.6 * dt, 0.6 * dt);
  }
  b.pitch = damp(b.pitch, -clamp(b.v / fastest, -0.3, 1) * 0.11, 2.2, dt);
  b.roll = damp(b.roll, b.steer * Math.min(1, Math.abs(b.v) / fastest) * 0.2, 3, dt);
  b.spin += dt * (4 + Math.abs(b.v) * 2.4);
}

// ---- The way by sea ----
const cell = 24,
  W = Math.floor((world.x1 - world.x0) / cell),
  H = Math.floor((world.z1 - world.z0) / cell);
let open: Uint8Array | null = null;
const cx = (i: number) => world.x0 + (i + 0.5) * cell,
  cz = (j: number) => world.z0 + (j + 0.5) * cell;
function sea() {
  if (open) return open;
  open = new Uint8Array(W * H);
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      let ok = true;
      for (const [a, b] of [[0, 0], [13, 0], [-13, 0], [0, 13], [0, -13]]) if (!isDeep(cx(i) + a, cz(j) + b)) ok = false;
      open[j * W + i] = ok ? 1 : 0;
    }
  return open;
}
const isDeep = (x: number, z: number) => !moored(x, z, 1.5) && (!isleAt(x, z) || groundAt(x, z) < -1.9);
const clearWay = (a: P2, b: P2) => {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 7);
  for (let i = 1; i < n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n,
      z = a.z + ((b.z - a.z) * i) / n;
    for (const [u, v] of [[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]]) if (!isDeep(x + u, z + v)) return false;
  }
  return true;
};
/** Points to follow over deep water, round the islands. */
export function seaWay(a: P2, b: P2): P2[] {
  if (clearWay(a, b)) return [{ ...a }, { ...b }];
  const o = sea(),
    near = (p: P2) => {
      let best = -1,
        d = 1e9;
      const I = Math.floor((p.x - world.x0) / cell),
        J = Math.floor((p.z - world.z0) / cell);
      for (let j = J - 4; j <= J + 4; j++)
        for (let i = I - 4; i <= I + 4; i++) {
          if (i < 0 || j < 0 || i >= W || j >= H || !o[j * W + i]) continue;
          const q = Math.hypot(cx(i) - p.x, cz(j) - p.z);
          if (q < d) [d, best] = [q, j * W + i];
        }
      return best;
    },
    s = near(a),
    e = near(b);
  if (s < 0 || e < 0) return [{ ...a }, { ...b }];
  const cost = new Float32Array(W * H).fill(1e9),
    from = new Int32Array(W * H).fill(-1),
    list = [s];
  cost[s] = 0;
  // Plain and small: the best open cell is looked for by hand.
  const guess = (k: number) => Math.hypot((k % W) - (e % W), Math.floor(k / W) - Math.floor(e / W));
  while (list.length) {
    let m = 0;
    for (let i = 1; i < list.length; i++) if (cost[list[i]] + guess(list[i]) < cost[list[m]] + guess(list[m])) m = i;
    const k = list[m];
    list[m] = list[list.length - 1];
    list.pop();
    if (k === e) break;
    const i = k % W,
      j = Math.floor(k / W);
    for (let q = -1; q <= 1; q++)
      for (let p = -1; p <= 1; p++) {
        const u = i + p,
          v = j + q,
          t = v * W + u;
        if ((!p && !q) || u < 0 || v < 0 || u >= W || v >= H || !o[t]) continue;
        const c = cost[k] + Math.hypot(p, q);
        if (c < cost[t] - 1e-4) {
          if (cost[t] > 1e8) list.push(t);
          cost[t] = c;
          from[t] = k;
        }
      }
  }
  const all: P2[] = [{ ...b }];
  for (let k = e; k >= 0; k = from[k]) all.push({ x: cx(k % W), z: cz(Math.floor(k / W)) });
  all.push({ ...a });
  all.reverse();
  // Pull the string tight.
  const out = [all[0]];
  let i = 0;
  while (i < all.length - 1) {
    let j = all.length - 1;
    while (j > i + 1 && !clearWay(all[i], all[j])) j--;
    out.push(all[j]);
    i = j;
  }
  return out;
}
/** Wheel and engine of somebody who knows the way. Stops at the end. */
export function helmsman(b: Boat, way: P2[], from: number): { k: { gas: number; steer: number }; i: number; left: number } {
  let i = Math.min(from, way.length - 1);
  const d = (j: number) => Math.hypot(way[j].x - b.x, way[j].z - b.z);
  while (i < way.length - 1 && d(i) < 13) i++;
  const turn = wrap(Math.atan2(way[i].x - b.x, way[i].z - b.z) - b.yaw);
  let left = d(i);
  for (let q = i; q < way.length - 1; q++) left += Math.hypot(way[q + 1].x - way[q].x, way[q + 1].z - way[q].z);
  const want = Math.min(fastest, left * 0.42 + 0.8, Math.abs(turn) > 0.8 ? 5 : Math.abs(turn) > 0.35 ? 11 : 99);
  return { k: { steer: clamp(turn * 2.2, -1, 1), gas: clamp((want - b.v) * 0.6, -1, 1) }, i, left };
}

// ---- Channels between buoys: one for each answer ----
export interface Lane extends P2 {
  /** Unit vector of the course. */
  dx: number;
  dz: number;
}
export const laneWide = 23;
/** Three places on the way where the pupil has to choose a channel. */
export function lanesOn(way: P2[], n = 3): Lane[] {
  const seg = way.slice(1).map((p, i) => ({ a: way[i], b: p, l: Math.hypot(p.x - way[i].x, p.z - way[i].z) })),
    all = seg.reduce((s, q) => s + q.l, 0),
    out: Lane[] = [];
  const at = (s: number): Lane => {
    for (const q of seg) {
      if (s <= q.l || q === seg[seg.length - 1]) return { x: q.a.x + ((q.b.x - q.a.x) * s) / q.l, z: q.a.z + ((q.b.z - q.a.z) * s) / q.l, dx: (q.b.x - q.a.x) / q.l, dz: (q.b.z - q.a.z) / q.l };
      s -= q.l;
    }
    throw new Error('empty way');
  };
  const wide = (p: Lane) => [-1.6, -1, 0, 1, 1.6].every((w) => [-22, 0, 22].every((f) => isDeep(p.x - p.dz * w * laneWide + p.dx * f, p.z + p.dx * w * laneWide + p.dz * f)));
  for (let i = 0; i < n; i++) {
    const s0 = Math.max(120, (all * (i + 0.75)) / (n + 0.35));
    // A little further on when there is no room.
    for (let k = 0; k < 24; k++) {
      const p = at(Math.min(all - 60, s0 + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 9));
      if (wide(p) && !out.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 95)) {
        out.push(p);
        break;
      }
    }
  }
  return out;
}
/** Centre of one channel: 0 left, 1 middle, 2 right, as the sailor sees them. */
export const laneAt = (g: Lane, i: number): P2 => ({ x: g.x + g.dz * laneWide * (1 - i), z: g.z - g.dx * laneWide * (1 - i) });
/** How far ahead of a gate the boat still is, and which channel it is in. */
export function toLane(g: Lane, p: P2) {
  const ahead = (g.x - p.x) * g.dx + (g.z - p.z) * g.dz,
    side = (p.x - g.x) * g.dz - (p.z - g.z) * g.dx,
    n = Math.round(1 - side / laneWide);
  return { ahead, lane: Math.abs(side) < laneWide * 1.5 ? clamp(n, 0, 2) : null };
}

// ---- Helicopter ----
export interface Heli extends P2 {
  y: number;
  yaw: number;
  v: number;
  vy: number;
  pitch: number;
  roll: number;
  turn: number;
  /** 0 stopped, 1 at full speed. */
  rotor: number;
  spin: number;
  landed: boolean;
}
export const newHeli = (id: DockId): Heli => ({ x: pads[id].x, z: pads[id].z, y: pads[id].y, yaw: pads[id].yaw, v: 0, vy: 0, pitch: 0, roll: 0, turn: 0, rotor: 0, spin: 0, landed: true });
export const ceiling = 236;
export const topAir = 34;
export interface Grip {
  /** 1 to the left. */
  turn: number;
  /** 1 forward. */
  go: number;
  /** 1 up. */
  lift: number;
}
export const under = (x: number, z: number) => Math.max(0, groundAt(x, z));
/** Flat, dry and empty: the skids can stand here. */
export function canLand(x: number, z: number) {
  const h = groundAt(x, z);
  if (h < 0.7 || pushOut(x, z, 3.2).hit > 0) return false;
  for (const [a, b] of [[2.2, 0], [-2.2, 0], [0, 2.2], [0, -2.2]]) if (Math.abs(groundAt(x + a, z + b) - h) > 0.75) return false;
  return true;
}
export function hover(h: Heli, k: Grip, dt: number): 'up' | 'down' | null {
  const floor = under(h.x, h.z);
  let news: 'up' | 'down' | null = null;
  h.rotor = damp(h.rotor, h.landed && k.lift < 0.1 ? 0.32 : 1, h.landed ? 0.9 : 2, dt);
  h.spin += dt * (2 + h.rotor * 34);
  if (h.landed) {
    h.v = h.vy = 0;
    h.pitch = damp(h.pitch, 0, 6, dt);
    h.roll = damp(h.roll, 0, 6, dt);
    h.y = floor;
    if (k.lift > 0.1 && h.rotor > 0.62) {
      h.landed = false;
      h.vy = 2.4;
      news = 'up';
    }
    return news;
  }
  h.turn = damp(h.turn, k.turn, 4, dt);
  h.yaw += h.turn * 1.25 * dt;
  const f = { x: Math.sin(h.yaw), z: Math.cos(h.yaw) };
  let want = k.go > 0 ? k.go * topAir : k.go * 8;
  // The far sea has a wind that nobody flies against.
  const out = h.x + f.x * 40 < world.x0 || h.x + f.x * 40 > world.x1 || h.z + f.z * 40 < world.z0 || h.z + f.z * 40 > world.z1;
  if (out && want > 0) want = 0;
  h.v = damp(h.v, want, want > h.v ? 0.75 : 1.5, dt);
  h.x = clamp(h.x + f.x * h.v * dt, world.x0, world.x1);
  h.z = clamp(h.z + f.z * h.v * dt, world.z0, world.z1);
  const high = h.y - floor;
  // Never into the hill: it climbs by itself when the ground comes up.
  const look = clamp(Math.abs(h.v) * 1.5, 0, 46),
    ahead = Math.max(floor, under(h.x + f.x * look, h.z + f.z * look), under(h.x + f.x * look * 0.5, h.z + f.z * look * 0.5)),
    safe = Math.abs(h.v) > 3 ? ahead + 7 : -9;
  let up = k.lift > 0 ? k.lift * 11 : k.lift * (high < 9 ? 3.4 : 9);
  if (h.y < safe) up = Math.max(up, Math.min(14, (safe - h.y) * 1.8));
  if (h.y > ceiling && up > 0) up = 0;
  h.vy = damp(h.vy, up, 3, dt);
  h.y += h.vy * dt;
  // Trees and roofs are soft for those who come from above.
  if (high < 9) {
    const q = pushOut(h.x, h.z, 2.6);
    if (q.hit > 0) {
      h.x += (q.x - h.x) * Math.min(1, dt * 5);
      h.z += (q.z - h.z) * Math.min(1, dt * 5);
    }
  }
  const now = under(h.x, h.z),
    wet = groundAt(h.x, h.z) < 0.7;
  if (wet && h.y < now + 3) {
    h.y = damp(h.y, now + 3, 5, dt);
    h.vy = Math.max(h.vy, 0);
  } else if (h.y <= now + 0.05) {
    h.y = now;
    if (canLand(h.x, h.z) && Math.abs(h.v) < 4) {
      h.landed = true;
      h.v = h.vy = 0;
      news = 'down';
    } else {
      h.y = now + 0.05;
      h.vy = 1.5;
    }
  }
  h.pitch = damp(h.pitch, clamp((want - h.v) * 0.02 + h.v * 0.006, -0.26, 0.3), 3, dt);
  h.roll = damp(h.roll, -h.turn * (0.08 + Math.min(1, Math.abs(h.v) / topAir) * 0.3), 3, dt);
  return news;
}
/** Kimu flies: over the hills, then down to the height that is asked for. */
export function copilot(h: Heli, to: P2 & { up: number }): Grip {
  const dx = to.x - h.x,
    dz = to.z - h.z,
    d = Math.hypot(dx, dz),
    turn = d > 3 ? wrap(Math.atan2(dx, dz) - h.yaw) : 0;
  let top = 0;
  for (let i = 0; i <= 8; i++) top = Math.max(top, under(h.x + (dx * Math.min(1, (i * 26) / Math.max(d, 1))), h.z + dz * Math.min(1, (i * 26) / Math.max(d, 1))));
  const end = under(to.x, to.z) + to.up,
    y = d > 20 ? Math.max(top + 16, end) : end,
    go = Math.abs(turn) > 0.9 ? 0 : clamp((d - 2) / 46, 0, 1) * Math.cos(turn),
    // First up, and then away.
    wait = h.y < top + 8 && d > 20 ? 0.12 : 1;
  return { turn: clamp(turn * 2, -1, 1), go: d < 3 ? clamp(-h.v * 0.1, -0.4, 0) : (go * wait) / 1, lift: h.landed ? (d > 6 || to.up > 1 ? 1 : 0) : clamp((y - h.y) * 0.22, -1, 1) };
}
export { balea, ledges, piers };

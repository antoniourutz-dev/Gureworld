import * as THREE from 'three';

/** One lap around the valley. Control points of a closed curve, in metres. */
const shape: [number, number][] = [
  [0, 0], [60, -6], [112, 6], [138, 46], [118, 88], [74, 92], [52, 122], [70, 166], [48, 204], [-6, 206], [-38, 176], [-24, 138], [-52, 108], [-98, 104], [-122, 64], [-104, 18], [-56, 4],
];
export const half = 7.2;
export const laps = 3;
const curve = new THREE.CatmullRomCurve3(shape.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'catmullrom', 0.5);
export const length = curve.getLength();
export const count = 640;
export interface Point {
  x: number;
  z: number;
  /** Unit direction of travel. */
  tx: number;
  tz: number;
  /** Signed curvature: how hard the road bends, positive to the left of travel. */
  bend: number;
}
export const road: Point[] = (() => {
  const p = curve.getSpacedPoints(count);
  const out = Array.from({ length: count }, (_, i) => {
    const a = p[(i + count - 1) % count],
      b = p[(i + 1) % count],
      n = Math.hypot(b.x - a.x, b.z - a.z);
    return { x: p[i].x, z: p[i].z, tx: (b.x - a.x) / n, tz: (b.z - a.z) / n, bend: 0 };
  });
  const step = length / count;
  out.forEach((q, i) => {
    const a = out[(i + count - 4) % count],
      b = out[(i + 4) % count];
    q.bend = (a.tx * b.tz - a.tz * b.tx) / (8 * step);
  });
  return out;
})();
export const at = (i: number) => road[((Math.round(i) % count) + count) % count];
/** Closest point of the road, searched around the last one so shortcuts do not count. */
export function locate(x: number, z: number, from: number, span = 26) {
  let best = from,
    d = Infinity;
  for (let k = -span; k <= span; k++) {
    const q = at(from + k),
      e = (q.x - x) ** 2 + (q.z - z) ** 2;
    if (e < d) {
      d = e;
      best = from + k;
    }
  }
  const q = at(best);
  return { i: ((best % count) + count) % count, side: (x - q.x) * -q.tz + (z - q.z) * q.tx };
}
/** Boost arrows and coins, as [road point, sideways metres]. */
export const boosts: [number, number][] = [[60, 0], [205, -2.6], [330, 2.4], [455, 0], [575, -2]];
export const coins: [number, number][] = [30, 34, 38, 128, 132, 136, 262, 266, 270, 392, 396, 400, 520, 524, 528].map((i, k) => [i, Math.sin(k * 1.9) * 4]);

export interface Car {
  x: number;
  z: number;
  /** Where the nose points, and where the car is really going. */
  yaw: number;
  vx: number;
  vz: number;
  i: number;
  /** Total road points covered, for the ranking. */
  done: number;
  boost: number;
  slide: number;
  steer: number;
  finish: number;
}
export function grid(slot: number): Car {
  const i = count - 10 - slot * 5,
    q = at(i),
    side = slot % 2 ? 3 : -3;
  return { x: q.x - q.tz * side, z: q.z + q.tx * side, yaw: Math.atan2(q.tx, q.tz), vx: 0, vz: 0, i, done: i - count, boost: 0, slide: 0, steer: 0, finish: 0 };
}
export const speedOf = (c: Car) => Math.hypot(c.vx, c.vz);
export interface Drive {
  gas: number;
  steer: number;
  brake: boolean;
}
export const top = 40;
/** One step of a car: push along the nose, grip sideways, slow grass, soft walls. */
export function drive(c: Car, k: Drive, dt: number, best = top) {
  const { side } = locate(c.x, c.z, c.i);
  const grass = Math.abs(side) > half + 0.6;
  c.boost = Math.max(0, c.boost - dt);
  const limit = (grass && !c.boost ? 0.45 : 1) * (best + (c.boost ? 15 : 0));
  c.steer += (k.steer - c.steer) * Math.min(1, dt * 7);
  const v = speedOf(c);
  const sliding = k.brake && v > 14 && Math.abs(k.steer) > 0.2;
  c.slide += ((sliding ? 1 : 0) - c.slide) * Math.min(1, dt * 6);
  // Little steering at a standstill, less again flat out, more while sliding.
  c.yaw += c.steer * dt * Math.min(1, 0.3 + v / 9) * (2.15 - 0.62 * Math.min(1, v / best)) * (1 + c.slide * 0.42);
  const fx = Math.sin(c.yaw),
    fz = Math.cos(c.yaw);
  let along = c.vx * fx + c.vz * fz,
    across = c.vx * fz - c.vz * fx;
  const push = (k.brake && !sliding ? -34 : k.gas * 21) + (c.boost ? 34 : 0);
  along += push * dt;
  if (along > limit) along += (limit - along) * Math.min(1, dt * (grass ? 3.4 : 1.7));
  along -= along * dt * 0.16;
  if (along < -7) along = -7;
  across *= Math.exp(-dt * (c.slide > 0.4 ? 2.3 : 8.5));
  c.vx = fx * along + fz * across;
  c.vz = fz * along - fx * across;
  c.x += c.vx * dt;
  c.z += c.vz * dt;
  const next = locate(c.x, c.z, c.i);
  let d = next.i - c.i;
  if (d > count / 2) d -= count;
  if (d < -count / 2) d += count;
  c.done += d;
  c.i = next.i;
  const wall = half + 5.4;
  if (Math.abs(next.side) > wall) {
    const q = at(c.i),
      s = Math.sign(next.side),
      over = Math.abs(next.side) - wall;
    c.x += q.tz * s * over;
    c.z -= q.tx * s * over;
    // The wall turns the nose back along the road, so nobody stays stuck against it.
    const want = Math.atan2(q.tx + q.tz * s * 0.5, q.tz - q.tx * s * 0.5) - c.yaw;
    c.yaw += Math.atan2(Math.sin(want), Math.cos(want)) * Math.min(1, dt * 3.2);
    const out = (c.vx * -q.tz + c.vz * q.tx) * s;
    if (out > 0) {
      c.vx += q.tz * s * out * 1.35;
      c.vz -= q.tx * s * out * 1.35;
      c.vx *= 0.93;
      c.vz *= 0.93;
    }
  }
  return { grass, side: next.side };
}
/** A rival: aims ahead along its own line, brakes for bends and never quite gives up. */
export function rival(c: Car, n: number, lead: number, t: number): { k: Drive; best: number } {
  const v = speedOf(c);
  const ahead = 7 + v * 0.36;
  const q = at(c.i + ahead / (length / count));
  const line = Math.sin(t * 0.31 + n * 2.1) * 2.6 + (n - 2) * 1.1;
  const gx = q.x - q.tz * line - c.x,
    gz = q.z + q.tx * line - c.z;
  let a = Math.atan2(gx, gz) - c.yaw;
  a = Math.atan2(Math.sin(a), Math.cos(a));
  let bend = 0;
  for (let k = 4; k < 26; k += 3) bend = Math.max(bend, Math.abs(at(c.i + k).bend));
  const safe = Math.min(top, Math.sqrt(26 / Math.max(0.006, bend)));
  // Rivals ease off when far ahead and hurry when far behind, so the race stays a race.
  const best = Math.min(safe, top * (0.86 + n * 0.022) * (1 - Math.max(-0.1, Math.min(0.14, lead / 420))));
  return { k: { gas: v < best ? 1 : 0, steer: Math.max(-1, Math.min(1, a * 2.4)), brake: v > best + 7 }, best };
}
/** Cars that touch push each other apart and share some speed. */
export function bump(a: Car, b: Car) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    d = Math.hypot(dx, dz) || 0.01,
    min = 2.5;
  if (d >= min) return false;
  const nx = dx / d,
    nz = dz / d,
    gap = (min - d) / 2;
  a.x -= nx * gap;
  a.z -= nz * gap;
  b.x += nx * gap;
  b.z += nz * gap;
  const rel = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
  if (rel > 0) {
    a.vx -= nx * rel * 0.7;
    a.vz -= nz * rel * 0.7;
    b.vx += nx * rel * 0.7;
    b.vz += nz * rel * 0.7;
  }
  return rel > 3;
}

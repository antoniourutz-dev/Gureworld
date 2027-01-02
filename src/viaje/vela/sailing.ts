import { wrap } from '../motion';

/** How a small dinghy answers to the wind, the tiller and the mainsheet. No drawing here. */
const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n)),
  damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt)),
  mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const rad = Math.PI / 180;
export interface Wind {
  /** Yaw that looks straight at where the wind comes from. */
  from: number;
  knots: number;
}
export interface Dinghy {
  x: number;
  z: number;
  yaw: number;
  v: number;
  /** 1 turns to the left. */
  rudder: number;
  /** 0 pulled right in, 1 all the way out. */
  sheet: number;
  /** Angle of the boom in radians. Positive is over the left side. */
  boom: number;
  /** Side of the boom: 1 left, −1 right. */
  side: 1 | -1;
  heel: number;
  /** 0 full sail, 1 shaking like a flag. */
  flap: number;
  /** 0 to 1: how well the sail is set for this course. */
  trim: number;
  bump: number;
}
export const newDinghy = (x: number, z: number, yaw: number, wind: Wind): Dinghy => {
  const a = wrap(wind.from - yaw);
  return { x, z, yaw, v: 0, rudder: 0, sheet: 1, boom: 0, side: a >= 0 ? -1 : 1, heel: 0, flap: 1, trim: 0, bump: 0 };
};
/** Angle between the bow and the wind. Positive when the wind comes over the left side, which is port. */
export const toWind = (b: { yaw: number }, w: Wind) => wrap(w.from - b.yaw);
/** Nobody can sail closer to the wind than this. */
export const noGo = 38 * rad;
export const closeHauled = 47 * rad;
/** Courses by their angle to the wind, in degrees. */
export type Course = 'irons' | 'close' | 'beam' | 'broad' | 'run';
export const courseOf = (angle: number): Course => {
  const a = Math.abs(angle) / rad;
  return a < 38 ? 'irons' : a < 70 ? 'close' : a < 110 ? 'beam' : a < 158 ? 'broad' : 'run';
};
/** The best angle for the boom: in when beating, out when running. */
export function bestBoom(angle: number) {
  const a = Math.abs(angle) / rad;
  return (a < 45 ? 12 : a < 90 ? mix(12, 42, (a - 45) / 45) : mix(42, 86, (a - 90) / 90)) * rad;
}
const least = 6 * rad,
  most = 88 * rad;
export const boomLimit = (sheet: number) => mix(least, most, sheet);
export const sheetFor = (boom: number) => clamp((boom - least) / (most - least));
/** Part of the full speed that each course gives. */
const polar: [number, number][] = [[0, 0], [32, 0], [38, 0.3], [45, 0.64], [60, 0.82], [90, 1], [115, 1], [135, 0.93], [180, 0.76]];
export function pull(angle: number) {
  const a = Math.abs(angle) / rad;
  for (let i = 1; i < polar.length; i++) if (a <= polar[i][0]) return mix(polar[i - 1][1], polar[i][1], (a - polar[i - 1][0]) / (polar[i][0] - polar[i - 1][0]));
  return polar[polar.length - 1][1];
}
/** 1 when the sail is well set. Too loose and it shakes; too tight and it brakes. */
export function trimOf(angle: number, boom: number) {
  const best = bestBoom(angle),
    a = Math.abs(angle),
    gap = boom - best,
    ok = 7 * rad;
  if (Math.abs(gap) <= ok) return 1;
  if (gap > 0) return clamp(1 - (gap - ok) / Math.max(0.1, (a - best) * 0.72));
  return 1 - 0.68 * clamp((-gap - ok) / Math.max(0.1, best - least));
}
export const topFor = (knots: number) => 3.4 + 0.4 * knots;
export interface Helm {
  /** 1 to the left. */
  steer: number;
  /** Where the sheet should be, 0 to 1. */
  sheet: number;
}
export type Turned = 'tack' | 'gybe' | 'slam' | null;
/** One step of sailing. `grip` scales the speed of rivals. */
export function sailOn(b: Dinghy, w: Wind, k: Helm, dt: number, grip = 1): Turned {
  let news: Turned = null;
  b.rudder = damp(b.rudder, clamp(k.steer, -1, 1), 5, dt);
  b.sheet += clamp(clamp(k.sheet) - b.sheet, -0.9 * dt, 1.3 * dt);
  // A boat without way can still be turned a little, so nobody is ever stuck facing the wind.
  b.yaw = wrap(b.yaw + b.rudder * (0.36 + 0.64 * Math.min(1, Math.abs(b.v) / 3.6)) * 0.92 * dt);
  const a = toWind(b, w),
    A = Math.abs(a),
    lee: 1 | -1 = a >= 0 ? -1 : 1;
  if (lee !== b.side && (A < Math.PI / 2 || Math.PI - A > 9 * rad)) {
    const hard = A >= Math.PI / 2 && Math.abs(b.boom) > 52 * rad;
    news = A < Math.PI / 2 ? 'tack' : hard ? 'slam' : 'gybe';
    b.side = lee;
    // The boom that flies across takes the speed away.
    if (hard) {
      b.v *= 0.55;
      b.bump = 1;
    }
  }
  const want = b.side * Math.min(boomLimit(b.sheet), A, most);
  b.boom = damp(b.boom, want, A > 2 ? 5 : 7, dt);
  b.trim = trimOf(a, Math.min(boomLimit(b.sheet), A));
  const power = pull(a) * b.trim,
    top = topFor(w.knots);
  b.flap = damp(b.flap, A < noGo ? 1 : clamp(boomLimit(b.sheet) > bestBoom(a) ? 1 - b.trim : 0), 5, dt);
  const goal = A < 32 * rad ? -0.7 : top * power * grip;
  b.v = damp(b.v, goal, goal > b.v ? 0.62 : A < noGo ? 0.3 : 0.5, dt);
  b.v -= b.v * Math.abs(b.rudder) * 0.09 * dt;
  b.bump = Math.max(0, b.bump - dt * 1.6);
  // Beating, the boat also slips a little sideways, away from the wind.
  const slip = Math.sin(A) * (A < 1.4 ? 0.28 : 0.1) * b.side;
  b.x += (Math.sin(b.yaw) * b.v + Math.cos(b.yaw) * slip) * dt;
  b.z += (Math.cos(b.yaw) * b.v - Math.sin(b.yaw) * slip) * dt;
  b.heel = damp(b.heel, -b.side * clamp(power * (w.knots / 12) * mix(0.36, 0.06, clamp((A - 0.8) / 2)), 0, 0.5), 2.4, dt);
  return news;
}

// ---- Somebody who already knows how to sail ----
export interface Mind {
  /** Side the wind comes from while beating: 1 left, −1 right. 0 when sailing straight. */
  tack: 0 | 1 | -1;
  /** How far past the mark it goes before tacking, in radians. */
  wide: number;
}
export const newMind = (wide = 44): Mind => ({ tack: 0, wide: wide * rad });
/** Takes the boat to a point, in zigzag when it lies against the wind. */
export function pilot(b: Dinghy, w: Wind, to: { x: number; z: number }, m: Mind): Helm {
  const d = Math.atan2(to.x - b.x, to.z - b.z),
    far = Math.hypot(to.x - b.x, to.z - b.z),
    t = wrap(w.from - d),
    a = toWind(b, w);
  let goal = d;
  if (Math.abs(t) >= closeHauled) m.tack = 0;
  else {
    if (!m.tack) m.tack = Math.abs(a) > 2.2 ? (t >= 0 ? 1 : -1) : a >= 0 ? 1 : -1;
    if (m.tack * t < -(far < 42 ? closeHauled - 0.01 : m.wide)) m.tack = -m.tack as 1 | -1;
    goal = w.from - m.tack * closeHauled;
  }
  let turn = wrap(goal - b.yaw);
  // The long way round, through the stern, would be a gybe: when beating it turns through the wind.
  if (m.tack && Math.abs(a) < 1.6 && Math.sign(a) !== m.tack) turn = m.tack > 0 ? -Math.abs(turn) : Math.abs(turn);
  const gybing = Math.abs(a) > 2.3 && Math.sign(wrap(w.from - goal)) !== Math.sign(a) && Math.abs(turn) > 0.25;
  return { steer: clamp(turn * 2.6, -1, 1), sheet: gybing ? 0.3 : sheetFor(bestBoom(a)) };
}

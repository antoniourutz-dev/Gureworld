import { seeded, tx, type Text } from '../../grand/logic/util';
import { wrap } from '../motion';
import { bestBoom, courseOf, newDinghy, newMind, pilot, rad, sailOn, sheetFor, topFor, toWind, type Course, type Dinghy, type Mind, type Wind } from './sailing';

/** Exercises and races on the water: where the marks are, when they have been rounded and who wins. No drawing here. */
export interface P2 {
  x: number;
  z: number;
}
/** Open water between the big island and Balea. */
export const ground = { x: 600, z: 520, r: 250 };
/** Places are written as metres across the wind (to the right, looking at it) and metres against it. */
export const spot = (w: number, a: number, b: number): P2 => ({ x: ground.x - Math.cos(w) * a + Math.sin(w) * b, z: ground.z + Math.sin(w) * a + Math.cos(w) * b });
/** A line that has to be crossed in one direction, between two distances to the right of its centre. */
export interface Line extends P2 {
  dx: number;
  dz: number;
  from: number;
  to: number;
  kind: 'gate' | 'mark' | 'start' | 'finish';
  name?: Text;
}
const line = (w: number, a: number, b: number, da: number, db: number, from: number, to: number, kind: Line['kind'], name?: Text): Line => {
  const p = spot(w, a, b),
    q = spot(w, a + da, b + db),
    l = Math.hypot(da, db);
  return { ...p, dx: (q.x - p.x) / l, dz: (q.z - p.z) / l, from, to, kind, name };
};
/** Metres past the line, and to the right of its centre. */
export const along = (l: Line, p: P2) => ({ past: (p.x - l.x) * l.dx + (p.z - l.z) * l.dz, right: -(p.x - l.x) * l.dz + (p.z - l.z) * l.dx });
export const pointOn = (l: Line, right: number, past = 0): P2 => ({ x: l.x - l.dz * right + l.dx * past, z: l.z + l.dx * right + l.dz * past });
/** What happened between two moments: crossed well, by the wrong side, or nothing. */
export function crossed(l: Line, a: P2, b: P2): 'yes' | 'wrong' | null {
  const p = along(l, a),
    q = along(l, b);
  if (p.past >= 0 || q.past < 0) return null;
  return q.right >= l.from && q.right <= l.to ? 'yes' : l.kind === 'mark' && q.right < 0 && q.right > -46 ? 'wrong' : null;
}
/** Where to steer for. A mark is left on the left hand, with some room. */
export const aim = (l: Line, lane = 9): P2 => (l.kind === 'mark' ? pointOn(l, lane, 5) : pointOn(l, l.kind === 'start' || l.kind === 'finish' ? lane - 9 : 0, 3));

// ---- Exercises ----
export const drillIds = ['tiller', 'sheet', 'courses', 'tack', 'gybe'] as const;
export type DrillId = (typeof drillIds)[number];
export interface Drill {
  wind: number;
  knots: number;
  start: [number, number];
  /** Angle to the wind at the start, in degrees. Positive with the wind on the left. */
  angle: number;
  lines: (w: number) => Line[];
  /** What Kimu and the boat do alone, so that only one thing is learnt at a time. */
  helps: 'sheet' | 'rudder' | null;
}
export const names: Record<Course, Text> = {
  irons: tx('Contra el viento', 'Haizearen kontra', 'Into the wind'),
  close: tx('Ceñida', 'Bolina', 'Close-hauled'),
  beam: tx('Través', 'Zeharka', 'Beam reach'),
  broad: tx('Largo', 'Largoa', 'Broad reach'),
  run: tx('Popa', 'Txopaz', 'Running'),
};
const west = Math.atan2(-1, -0.5),
  gate = (w: number, a: number, b: number, da: number, db: number, name?: Text, half = 13) => line(w, a, b, da, db, -half, half, 'gate', name);
export const drills: Record<DrillId, Drill> = {
  tiller: { wind: west, knots: 9, start: [-105, 0], angle: 90, helps: 'sheet', lines: (w) => [gate(w, -55, -8, 1, -0.1), gate(w, -5, 14, 1, 0.3), gate(w, 48, -14, 1, -0.5), gate(w, 100, 4, 1, 0.25)] },
  sheet: { wind: west, knots: 10, start: [-90, 0], angle: 90, helps: 'rudder', lines: () => [] },
  courses: { wind: west, knots: 11, start: [-95, 15], angle: 90, helps: null, lines: (w) => [gate(w, -25, 15, 1, 0, names.beam), gate(w, 45, -42, 70, -57, names.broad), gate(w, 50, -108, 0, -1, names.run)] },
  tack: { wind: west, knots: 11, start: [-30, -75], angle: 55, helps: null, lines: (w) => [gate(w, 34, -14, 0.6, 1, names.close, 17), gate(w, -34, 62, -0.6, 1, names.close, 17)] },
  gybe: { wind: west, knots: 11, start: [-62, 88], angle: 130, helps: null, lines: (w) => [gate(w, 22, 26, 1, -0.75), gate(w, -44, -34, -1, -0.9), gate(w, 20, -98, 1, -1)] },
};
/** Courses to hold while only the sheet is in the hand, and seconds with a good sail for each. */
export const holds = [90, 52, 165] as const;
export const holdFor = 4;

// ---- Races ----
export const raceCount = 3;
export interface Race {
  title: Text;
  about: Text;
  knots: number;
  /** The wind comes and goes, and turns a little. */
  gusts: boolean;
}
export const races: Race[] = [
  { title: tx('Ida y vuelta', 'Joan-etorria', 'There and back'), about: tx('Ceñida y popa', 'Bolina eta txopa', 'Beat and run'), knots: 11, gusts: false },
  { title: tx('El triángulo', 'Triangelua', 'The triangle'), about: tx('Todos los rumbos', 'Norabide guztiak', 'Every point of sail'), knots: 12, gusts: false },
  { title: tx('Copa de Haizealde', 'Haizealdeko Kopa', 'Haizealde Cup'), about: tx('Dos vueltas con rachas', 'Bi itzuli, haize-boladekin', 'Two laps with gusts'), knots: 14, gusts: true },
];
/** Yaw of the wind in each race: a little different every day. */
export const raceWind = (i: number, seed: number) => west + [0.15, -0.35, 0.5][i] + (seeded(seed * 31 + i)() - 0.5) * 0.5;
export const startHalf = 30;
export function raceLines(i: number, w: number): { start: Line; legs: Line[] } {
  const buoy = (a: number, b: number, da: number, db: number, name: Text) => line(w, a, b, da, db, 1.5, 48, 'mark', name),
    up = tx('Boya de barlovento', 'Haizealdeko buia', 'Windward mark'),
    down = tx('Boya de sotavento', 'Haizebeko buia', 'Leeward mark'),
    wing = tx('Boya del largo', 'Alboko buia', 'Wing mark'),
    end = tx('Meta', 'Helmuga', 'Finish');
  const start = line(w, 0, -60, 0, 1, -startHalf, startHalf, 'start'),
    home = line(w, 0, -60, 0, -1, -startHalf, startHalf, 'finish', end);
  if (i === 1) return { start, legs: [buoy(0, 82, 0, 1, up), buoy(-92, 6, -1, -0.8, wing), buoy(0, -84, 1, -1, down), line(w, 0, -60, 0, 1, -startHalf, startHalf, 'finish', end)] };
  return { start, legs: i === 0 ? [buoy(0, 74, 0, 1, up), home] : [buoy(0, 74, 0, 1, up), buoy(0, -84, 0, -1, down), buoy(0, 74, 0, 1, up), home] };
}
export interface Rival {
  name: string;
  color: string;
  boat: Dinghy;
  mind: Mind;
  grip: number;
  /** Place on the start line, in metres to the right. */
  slot: number;
  late: number;
  leg: number;
  done: number | null;
}
const crews = [
  { name: 'Maren', color: '#1f9aa8' },
  { name: 'Itxaso', color: '#f2b21f' },
  { name: 'Oier', color: '#dc3a28' },
];
export type Run = { kind: 'drill'; id: DrillId } | { kind: 'race'; i: number; level: number; seed: number } | { kind: 'free' };
export type Sign =
  | { kind: 'passed'; left: number }
  | { kind: 'wrong' }
  | { kind: 'hold'; i: number }
  | { kind: 'done' }
  | { kind: 'count'; n: number }
  | { kind: 'gun' }
  | { kind: 'early' }
  | { kind: 'foul'; who: string }
  | { kind: 'touch' }
  | { kind: 'finish'; place: number; time: number }
  | { kind: 'tack' | 'gybe' | 'slam' };
export const countdown = 15;
export const earlyCost = 5;
export interface Sailing {
  run: Run;
  wind: Wind;
  /** Mean wind, before gusts. */
  base: Wind;
  boat: Dinghy;
  mind: Mind;
  lines: Line[];
  start: Line | null;
  at: number;
  /** Seconds since the gun. Negative before it. */
  t: number;
  started: boolean;
  early: boolean;
  rivals: Rival[];
  /** Kimu sails and the pupil watches. */
  shown: boolean;
  /** The sheet sets itself, a little worse than a good hand. */
  auto: boolean;
  /** Where the hand holds the sheet. */
  sheet: number;
  hold: number;
  held: number;
  tack: 1 | -1;
  tacks: number;
  over: boolean;
  foul: number;
}
export function launch(run: Run, auto = false): Sailing {
  const d = run.kind === 'drill' ? drills[run.id] : null,
    from = d ? d.wind : run.kind === 'race' ? raceWind(run.i, run.seed) : west,
    wind: Wind = { from, knots: d ? d.knots : run.kind === 'race' ? races[run.i].knots : 11 },
    r = run.kind === 'race' ? raceLines(run.i, from) : null,
    p = d ? spot(from, ...d.start) : run.kind === 'race' ? spot(from, -14, -98) : spot(from, 0, 0),
    boat = newDinghy(p.x, p.z, from - (d ? d.angle : run.kind === 'race' ? 62 : 90) * rad, wind);
  const s: Sailing = { run, wind: { ...wind }, base: wind, boat, mind: newMind(), lines: d ? d.lines(from) : (r?.legs ?? []), start: r?.start ?? null, at: 0, t: r ? -countdown : 0, started: !r, early: false, rivals: [], shown: false, auto, sheet: d && d.helps !== 'rudder' ? sheetFor(bestBoom(d.angle * rad)) : 1, hold: 0, held: 0, tack: 1, tacks: 0, over: false, foul: 0 };
  if (run.kind === 'race') {
    // Better sailors for those who know more, and for the last races.
    const q = 0.74 + run.level * 0.055 + run.i * 0.02;
    s.rivals = crews.map((c, i) => {
      const slot = [-22, 8, 22][i],
        at = spot(from, slot + 12, -92 - i * 5);
      return { ...c, boat: newDinghy(at.x, at.z, from + (i === 1 ? -60 : 60) * rad, wind), mind: newMind([40, 45, 34][i]), grip: q + [0.085, 0.0, 0.045][i], slot, late: [1.2, 3.2, 2][i], leg: 0, done: null };
    });
  }
  return s;
}
/** The line that comes next, if there is one. */
export const nextLine = (s: Sailing): Line | null => (!s.started && s.start ? s.start : (s.lines[s.at] ?? null));
/** Metres still to go, to know who is ahead. */
function left(s: Sailing, p: P2, leg: number) {
  let d = 0,
    from: P2 = p;
  for (let i = leg; i < s.lines.length; i++) {
    d += Math.hypot(s.lines[i].x - from.x, s.lines[i].z - from.z);
    from = s.lines[i];
  }
  return d;
}
export function place(s: Sailing) {
  const mine = left(s, s.boat, s.started ? s.at : 0);
  return 1 + s.rivals.filter((r) => r.done !== null || (!s.over && left(s, r.boat, r.leg) < mine)).length;
}
export interface Touch {
  steer: number;
  /** Letting out is positive. */
  ease: number;
}
/** Course that the boat holds by itself while the pupil only trims. */
const steerTo = (b: Dinghy, w: Wind, angle: number) => Math.max(-1, Math.min(1, wrap(w.from - angle - b.yaw) * 2.4));
/** One step of whatever is going on. */
export function play(s: Sailing, k: Touch, dt: number): Sign[] {
  const out: Sign[] = [],
    b = s.boat,
    d = s.run.kind === 'drill' ? drills[s.run.id] : null,
    was = { x: b.x, z: b.z };
  if (s.run.kind === 'race' && races[s.run.i].gusts) {
    s.wind.knots = s.base.knots + 2.6 * Math.sin(s.t * 0.47) + 1.2 * Math.sin(s.t * 1.13);
    s.wind.from = s.base.from + 0.1 * Math.sin(s.t * 0.16);
  }
  const w = s.wind;
  // ---- The pupil's boat ----
  const next = nextLine(s);
  let steer = k.steer;
  s.sheet = Math.max(0, Math.min(1, s.sheet + k.ease * 0.75 * dt));
  if (d?.helps === 'rudder') {
    const angle = holds[s.hold] * rad,
      e = (b.x - ground.x) * -Math.cos(w.from) + (b.z - ground.z) * Math.sin(w.from);
    // Turns round before leaving the bay.
    if (e > 130) s.tack = -1;
    if (e < -130) s.tack = 1;
    steer = steerTo(b, w, s.tack * angle);
  }
  if (s.shown) {
    const q = next ? pilot(b, w, aim(next), s.mind) : null;
    if (q && d?.helps !== 'rudder') steer = q.steer;
    s.sheet = q?.sheet ?? sheetFor(bestBoom(toWind(b, w)));
    // Waits behind the line until it is time.
    if (!s.started && next && s.t < 1 - Math.hypot(b.x - next.x, b.z - next.z) / (topFor(w.knots) * 0.62)) [steer, s.sheet] = [steerTo(b, w, 58 * rad), 1];
  } else if (d?.helps === 'sheet') s.sheet = sheetFor(bestBoom(toWind(b, w)));
  // Loose while waiting for the horn, and full just in time to cross the line.
  else if (s.auto && d?.helps !== 'rudder' && s.t > -4) s.sheet = sheetFor(bestBoom(toWind(b, w)));
  const help = s.auto && !s.shown && !d && s.run.kind === 'race';
  const turned = sailOn(b, w, { steer, sheet: s.sheet }, dt, help ? 0.93 : 1);
  if (turned) {
    if (turned === 'tack') s.tacks++;
    out.push({ kind: turned });
  }
  s.t += dt;
  s.foul = Math.max(0, s.foul - dt);

  // ---- Exercises ----
  if (d && !s.over) {
    if (d.helps === 'rudder') {
      const settled = Math.abs(Math.abs(toWind(b, w)) / rad - holds[s.hold]) < 9;
      if (settled && b.trim > 0.93 && b.v > 1) s.held += dt;
      else s.held = Math.max(0, s.held - dt * 0.4);
      if (s.held >= holdFor) {
        s.held = 0;
        s.hold++;
        out.push({ kind: 'hold', i: s.hold });
        if (s.hold >= holds.length) {
          s.hold = holds.length - 1;
          s.over = true;
          out.push({ kind: 'done' });
        }
      }
    } else if (next && crossed(next, was, b) === 'yes') {
      s.at++;
      out.push({ kind: 'passed', left: s.lines.length - s.at });
      if (s.at >= s.lines.length) {
        s.over = true;
        out.push({ kind: 'done' });
      }
    }
  }
  if (s.run.kind !== 'race') return out;

  // ---- Races ----
  const before = s.t - dt;
  if (s.t < 0) {
    const n = Math.ceil(-s.t);
    if (n !== Math.ceil(-before) && n <= 5) out.push({ kind: 'count', n });
  } else if (before < 0) out.push({ kind: 'gun' });
  if (!s.over) {
    if (!s.started && crossed(s.start!, was, b) === 'yes') {
      s.started = true;
      if (s.t < 0) {
        s.early = true;
        out.push({ kind: 'early' });
      }
    } else if (s.started && next) {
      const c = crossed(next, was, b);
      if (c === 'wrong') out.push({ kind: 'wrong' });
      if (c === 'yes') {
        s.at++;
        if (s.at < s.lines.length) out.push({ kind: 'passed', left: s.lines.length - s.at });
        else {
          s.over = true;
          const time = s.t + (s.early ? earlyCost : 0);
          out.push({ kind: 'finish', place: 1 + s.rivals.filter((r) => r.done !== null && r.done <= time).length, time });
        }
      }
    }
  }
  // ---- The others ----
  for (const r of s.rivals) {
    const q = r.boat,
      old = { x: q.x, z: q.z },
      go = s.start!;
    let helm;
    if (s.t < r.late - Math.hypot(q.x - pointOn(go, r.slot).x, q.z - pointOn(go, r.slot).z) / (topFor(w.knots) * 0.62)) helm = { steer: steerTo(q, w, Math.sign(toWind(q, w) || 1) * 58 * rad), sheet: 1 };
    else if (along(go, q).past < 0 && !r.leg && r.done === null && s.t < 30) helm = pilot(q, w, pointOn(go, r.slot, 6), r.mind);
    else if (r.leg < s.lines.length) helm = pilot(q, w, aim(s.lines[r.leg], 8 + (r.slot + 22) * 0.12), r.mind);
    else helm = { steer: steerTo(q, w, 90 * rad * r.boat.side * -1), sheet: 0.9 };
    sailOn(q, w, helm, dt, r.grip);
    const l = s.lines[r.leg];
    if (l && s.t > 0 && crossed(l, old, q) === 'yes') {
      r.leg++;
      if (r.leg >= s.lines.length) r.done = s.t;
    }
  }
  // Boats never go through each other. Whoever had to give way loses speed.
  for (let i = 0; i < s.rivals.length; i++) {
    const q = s.rivals[i].boat;
    for (let j = i + 1; j < s.rivals.length; j++) apart(q, s.rivals[j].boat, 4.6, 0.5);
    const near = Math.hypot(q.x - b.x, q.z - b.z);
    if (near < 4.4) {
      if (!s.foul && s.started && !s.over) {
        s.foul = 5;
        if (givesWay(b, q, w)) {
          b.v *= 0.35;
          out.push({ kind: 'foul', who: s.rivals[i].name });
        } else {
          q.v *= 0.35;
          out.push({ kind: 'touch' });
        }
      }
      apart(b, q, 4.4, 0.35);
    }
  }
  return out;
}
function apart(a: P2, b: P2, gap: number, share: number) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    d = Math.hypot(dx, dz) || 0.01;
  if (d >= gap) return;
  const m = (gap - d) / d;
  a.x -= dx * m * share;
  a.z -= dz * m * share;
  b.x += dx * m * (1 - share);
  b.z += dz * m * (1 - share);
}
/** True when `a` has to keep clear of `b`: port tack gives way; on the same tack, the one behind or to windward does. */
export function givesWay(a: Dinghy, b: Dinghy, w: Wind) {
  const ta = toWind(a, w) >= 0,
    tb = toWind(b, w) >= 0;
  // Wind over the left side is port tack.
  if (ta !== tb) return ta;
  const ahead = (b.x - a.x) * Math.sin(a.yaw) + (b.z - a.z) * Math.cos(a.yaw);
  if (ahead > 3.4) return true;
  if (ahead < -3.4) return false;
  const up = (p: P2) => p.x * Math.sin(w.from) + p.z * Math.cos(w.from);
  return up(a) > up(b);
}
/** Short words from the shore: what to do with the sail or the tiller at this very moment. */
export function coach(s: Sailing): Text | null {
  const b = s.boat,
    d = s.run.kind === 'drill' ? drills[s.run.id] : null,
    a = Math.abs(toWind(b, s.wind)) / rad,
    boom = (6 + 82 * b.sheet) * rad,
    best = bestBoom(a * rad);
  if (s.over || s.shown || (s.run.kind === 'race' && s.t < 0)) return null;
  if (d?.helps !== 'rudder' && a < 36) return b.v < 1.6 ? tx('La proa mira al viento y te frenas. Gira hacia un lado.', 'Branka haizeari begira dago eta gelditzen zara. Biratu alde batera.', 'Your bow faces the wind and you stop. Turn to one side.') : null;
  if (d?.helps === 'sheet' || s.auto) return null;
  if (b.trim > 0.93) return null;
  if (boom > best) return tx('La vela flamea: caza escota.', 'Belak dardar egiten du: bildu eskota.', 'The sail is flapping: pull in the sheet.');
  return tx('La vela va muy cerrada: larga escota.', 'Bela itxiegi doa: askatu eskota.', 'The sail is too tight: ease the sheet.');
}
/** Three stars for winning, two for coming second and one for finishing. */
export const starsFor = (place: number) => (place === 1 ? 3 : place === 2 ? 2 : 1);

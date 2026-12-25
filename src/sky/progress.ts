import type { SavedGameState } from '../types/world';
import { courses, skyIds, type Course, type SkyId } from './plan';

export interface Sky {
  /** Challenges solved at each machine of the islands: bits 1, 2 and 4. */
  exhibits: Record<string, number>;
  /** Best time of each ring course, in tenths of a second. */
  courses: Partial<Record<Course['id'], number>>;
  /** Balls kicked into the goal of each world. */
  goals: Partial<Record<SkyId, number>>;
  dragon: {
    /** The egg has been found. */
    begun: boolean;
    /** What was decided on each island. One decision, one scale. */
    choices: Partial<Record<SkyId, 0 | 1>>;
    /** The last chapter has been lived. */
    crowned: boolean;
  };
}
export function restoreSky(raw?: Partial<Sky>): Sky {
  const s: Sky = { exhibits: {}, courses: {}, goals: {}, dragon: { begun: false, choices: {}, crowned: false } };
  for (const [k, v] of Object.entries(raw?.exhibits ?? {})) if (/^[a-z]{2,20}\.[a-zA-Z]{2,24}$/.test(k) && Number.isInteger(v) && v > 0) s.exhibits[k] = v & 7;
  for (const c of courses) {
    const t = raw?.courses?.[c.id];
    if (typeof t === 'number' && t > 0 && t < 99999) s.courses[c.id] = Math.round(t);
  }
  for (const id of skyIds) {
    const n = raw?.goals?.[id];
    if (Number.isInteger(n) && n! > 0) s.goals[id] = Math.min(n!, 9999);
  }
  const d = raw?.dragon;
  for (const id of skyIds) if (d?.choices?.[id] === 0 || d?.choices?.[id] === 1) s.dragon.choices[id] = d.choices[id];
  s.dragon.begun = !!d?.begun || scales(s) > 0;
  s.dragon.crowned = !!d?.crowned && scales(s) === skyIds.length;
  return s;
}
export const scales = (s: Sky) => Object.keys(s.dragon.choices).length;
/** 0 is still an egg. */
export const dragonAge = (s: Sky): 0 | 1 | 2 | 3 => (s.dragon.crowned ? 3 : scales(s) >= 4 ? 2 : scales(s) >= 1 ? 1 : 0);
export const bits = (n = 0) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
export const solvedAt = (s: Sky, world: SkyId) => Object.entries(s.exhibits).reduce((n, [k, v]) => (k.startsWith(world + '.') ? n + bits(v) : n), 0);
export const courseStars = (c: Course, tenths?: number) => (!tenths ? 0 : 1 + +(tenths <= c.par[1] * 10) + +(tenths <= c.par[2] * 10));

type Pedagogical = SavedGameState['pedagogical'];
const pay = (p: Pedagogical, xp: number, coins: number, sky: Sky): Pedagogical => ({ ...p, totalPoints: p.totalPoints + xp, coins: p.coins + coins, sky });

/** Each challenge pays once. */
export function solveExhibit(p: Pedagogical, key: string, goal: 0 | 1 | 2) {
  const had = p.sky.exhibits[key] ?? 0,
    bit = 1 << goal;
  if (had & bit) return { fresh: false, xp: 0, coins: 0, next: p };
  const xp = 15 + goal * 10,
    coins = 5 + goal * 3;
  return { fresh: true, xp, coins, next: pay(p, xp, coins, { ...p.sky, exhibits: { ...p.sky.exhibits, [key]: had | bit } }) };
}
export function finishCourse(p: Pedagogical, c: Course, seconds: number) {
  const t = Math.max(1, Math.round(seconds * 10)),
    old = p.sky.courses[c.id],
    gain = Math.max(0, courseStars(c, t) - courseStars(c, old));
  const best = old ? Math.min(old, t) : t;
  return { stars: courseStars(c, t), record: !old || t < old, gain, next: pay(p, gain * 25, gain * 15, { ...p.sky, courses: { ...p.sky.courses, [c.id]: best } }) };
}
/** Goals pay a little, and less once the ball is an old friend. */
export function scoreBall(p: Pedagogical, id: SkyId): Pedagogical {
  const n = (p.sky.goals[id] ?? 0) + 1;
  return pay(p, n <= 20 ? 8 : 1, n <= 20 ? 2 : n % 5 ? 0 : 1, { ...p.sky, goals: { ...p.sky.goals, [id]: n } });
}
export const startDragon = (p: Pedagogical): Pedagogical => (p.sky.dragon.begun ? p : pay(p, 20, 0, { ...p.sky, dragon: { ...p.sky.dragon, begun: true } }));
export function decide(p: Pedagogical, id: SkyId, choice: 0 | 1): Pedagogical {
  const first = p.sky.dragon.choices[id] === undefined;
  return pay(p, first ? 80 : 0, first ? 30 : 0, { ...p.sky, dragon: { ...p.sky.dragon, begun: true, choices: { ...p.sky.dragon.choices, [id]: choice } } });
}
export const crown = (p: Pedagogical): Pedagogical => (p.sky.dragon.crowned || scales(p.sky) < skyIds.length ? p : pay(p, 400, 150, { ...p.sky, dragon: { ...p.sky.dragon, crowned: true } }));

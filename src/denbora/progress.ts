import { light, train } from '../aventura/progress';
import type { LampId, Past } from '../aventura/lamps';
import { subjectOf } from '../aventura/lamps';
import type { SavedGameState } from '../types/world';
import { eraIds, findIds, type EraId } from './plan';
import { mine } from './talk';

type P = SavedGameState['pedagogical'];
export interface Denbora {
  /** Levels done at each experiment of each time, as bits 1, 2 and 4. */
  done: Record<EraId, [number, number, number]>;
  /** Gears given back by the person who found them. */
  gears: EraId[];
  finds: string[];
  /** What was answered to each doubt: 0 or 1. */
  doubts: Partial<Record<EraId, 0 | 1>>;
  /** Question chosen for the last gear. */
  mine: number | null;
  trips: number;
}
const whole = (n: unknown, max: number) => (Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max ? (n as number) : 0);
export const lampOf: Record<EraId, Past> = { ekain: 'pigmentu', erroma: 'arkua', guanahani: 'truke', victoria: 'latitude', harresia: 'harresi', galileo: 'orbita', ada: 'programa', curie: 'erradio' };
/** All three experiments understood, at least once each. */
export const ready = (d: Denbora, id: EraId) => d.done[id].every((b) => b > 0);
export const restoreDenbora = (raw?: Partial<Denbora>): Denbora => {
  const done = Object.fromEntries(eraIds.map((id) => [id, [0, 1, 2].map((i) => whole(raw?.done?.[id]?.[i], 7))])) as Denbora['done'];
  const d: Denbora = {
    done,
    gears: [],
    finds: Array.isArray(raw?.finds) ? findIds.filter((f) => raw.finds!.includes(f)) : [],
    doubts: Object.fromEntries(eraIds.filter((id) => raw?.doubts?.[id] === 0 || raw?.doubts?.[id] === 1).map((id) => [id, raw!.doubts![id]])),
    mine: null,
    trips: whole(raw?.trips, 99999),
  };
  d.gears = Array.isArray(raw?.gears) ? eraIds.filter((id) => raw.gears!.includes(id) && ready(d, id)) : [];
  // Whoever chose a question when there were only five gears keeps it.
  if (d.gears.length >= 5 && Number.isInteger(raw?.mine) && raw!.mine! >= 0 && raw!.mine! < mine.length) d.mine = raw!.mine!;
  return d;
};
export interface Gain {
  fresh: boolean;
  xp: number;
  coins: number;
  next: P;
}
const pay = (p: P, d: Denbora, xp: number, coins: number, fresh = true): Gain => ({ fresh, xp, coins, next: { ...p, totalPoints: p.totalPoints + xp, coins: p.coins + coins, denbora: d } });
export const same = (p: P): Gain => ({ fresh: false, xp: 0, coins: 0, next: p });

/** An experiment worked. The first time at each level pays in full; later ones are practice. */
export function solveTrial(p: P, id: EraId, i: 0 | 1 | 2, level: 0 | 1 | 2, slips: number, day: number): Gain {
  const d = p.denbora,
    had = d.done[id][i],
    bit = 1 << level,
    fresh = !(had & bit),
    lamp: LampId = lampOf[id];
  const row = d.done[id].map((b, k) => (k === i ? b | bit : b)) as [number, number, number],
    xp = fresh ? 20 + level * 10 : 4,
    coins = fresh ? 8 + level * 4 : 2;
  const out = pay(p, { ...d, done: { ...d.done, [id]: row } }, xp, coins, fresh);
  let a = train(p.aventura, subjectOf(lamp), Math.min(2, slips));
  if (row.every((b) => b > 0)) a = light(a, lamp, day);
  return { ...out, next: { ...out.next, aventura: a } };
}
export const discover = (p: P, find: string): Gain => (p.denbora.finds.includes(find) || !findIds.includes(find) ? same(p) : pay(p, { ...p.denbora, finds: findIds.filter((f) => f === find || p.denbora.finds.includes(f)) }, 12, 6));
export const answerDoubt = (p: P, id: EraId, way: 0 | 1): Gain => pay(p, { ...p.denbora, doubts: { ...p.denbora.doubts, [id]: way } }, id in p.denbora.doubts ? 0 : 8, 0, !(id in p.denbora.doubts));
/** The person of the time gives back the gear. */
export const takeGear = (p: P, id: EraId): Gain => (p.denbora.gears.includes(id) || !ready(p.denbora, id) ? same(p) : pay(p, { ...p.denbora, gears: eraIds.filter((e) => e === id || p.denbora.gears.includes(e)) }, 60, 40));
/** The last gear carries a question of one's own. It can be changed whenever they want. */
export function askMine(p: P, n: number): Gain {
  const d = p.denbora;
  if ((d.gears.length < eraIds.length && d.mine === null) || n < 0 || n >= mine.length) return same(p);
  const fresh = d.mine === null;
  return pay(p, { ...d, mine: n }, fresh ? 150 : 0, fresh ? 120 : 0, fresh);
}
/** The century is set right and the machine leaves. */
export function depart(p: P, slips: number, day: number): Gain {
  const first = !p.aventura.lamps.mende,
    out = pay(p, { ...p.denbora, trips: p.denbora.trips + 1 }, first ? 20 : slips ? 2 : 5, first ? 8 : 1, first);
  return { ...out, next: { ...out.next, aventura: light(train(p.aventura, 'historia', slips), 'mende', day) } };
}
export const levelsDone = (d: Denbora, id: EraId) => d.done[id].reduce((s, b) => s + (b & 1) + ((b >> 1) & 1) + ((b >> 2) & 1), 0);

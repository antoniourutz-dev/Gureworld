import type { SavedGameState } from '../types/world';
import { light, train } from '../aventura/progress';
import { subjectOf, type LampId } from '../aventura/lamps';
import { villageIds, type VillageId } from './land';
import { findOf } from './finds';
import { steps, type Step } from './story';
import { taleIds, tales, type TaleId } from './tales';
import { raceCount } from './vela/course';

type P = SavedGameState['pedagogical'];
export interface Viaje {
  /** Step of the story. When it reaches the end, errands begin. */
  step: number;
  errands: number;
  flights: number;
  /** Best landing, 1 to 3 stars. */
  landing: number;
  paint: number;
  /** The adventure being played. */
  tale: TaleId;
  /** Steps done in the adventures by boat and by helicopter. */
  whale: number;
  summit: number;
  /** Steps done in the sailing course. */
  vela: number;
  /** Best stars and best time, in seconds, of each race. 0 is not sailed yet. */
  cups: number[];
  times: number[];
  /** Pattern of the sail. */
  cloth: number;
  /** Discoveries in Kimu's notebook. */
  finds: string[];
}
const own = { names: 'step', whale: 'whale', summit: 'summit', vela: 'vela' } as const;
export const at = (v: Viaje, t: TaleId = v.tale) => v[own[t]];
export const told = (v: Viaje, t: TaleId) => at(v, t) >= tales[t].steps.length;
/** An adventure can begin when the village it starts in has its name again. */
export const opened = (v: Viaje, t: TaleId) => !tales[t].after || named(v).includes(tales[t].after!);
/** Between adventures there are errands. */
export const free = (v: Viaje) => told(v, v.tale);
export const stepOf = (v: Viaje): Step | null => tales[v.tale].steps[at(v)] ?? null;
export const hasBoat = (v: Viaje) => v.whale > 0;
export const hasHeli = (v: Viaje) => v.summit > 0;
/** Races open when the course is over, one after the other. */
export const sailor = (v: Viaje) => told(v, 'vela');
export const raceOpen = (v: Viaje, i: number) => i === 0 || (sailor(v) && v.cups[i - 1] > 0);
export const cupStars = (v: Viaje) => v.cups.reduce((a, b) => a + b, 0);
/** Sails to choose from. Each one is won with stars. */
export const cloths = [
  { a: '#fbf7ec', b: '#dc3a28', need: 0 },
  { a: '#ffd23e', b: '#1f6fa8', need: 2 },
  { a: '#2fa39a', b: '#fff8df', need: 4 },
  { a: '#8c5bd0', b: '#ffd23e', need: 6 },
  { a: '#e4572e', b: '#fbf7ec', need: 8 },
  { a: '#17324b', b: '#ffd23e', need: 9 },
] as const;
/** Colours for the car. Each one is earned with errands. */
export const paints = [
  { color: '#d8382c', need: 0 },
  { color: '#2f7fd0', need: 0 },
  { color: '#f0b41e', need: 1 },
  { color: '#3f9d5a', need: 3 },
  { color: '#8c5bd0', need: 6 },
  { color: '#20262e', need: 10 },
] as const;
const whole = (n: unknown, max: number) => (Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max ? (n as number) : 0);
export const restoreViaje = (raw?: Partial<Viaje>): Viaje => {
  const errands = whole(raw?.errands, 99999),
    paint = whole(raw?.paint, paints.length - 1);
  const list = (l: unknown, max: number) => Array.from({ length: raceCount }, (_, i) => whole(Array.isArray(l) ? l[i] : 0, max)),
    cups = list(raw?.cups, 3),
    cloth = whole(raw?.cloth, cloths.length - 1);
  const v: Viaje = {
    step: whole(raw?.step, steps.length),
    whale: whole(raw?.whale, tales.whale.steps.length),
    summit: whole(raw?.summit, tales.summit.steps.length),
    vela: whole(raw?.vela, tales.vela.steps.length),
    cups,
    times: list(raw?.times, 3600).map((t, i) => (cups[i] ? t : 0)),
    cloth: cloths[cloth].need <= cups.reduce((a, b) => a + b, 0) ? cloth : 0,
    tale: 'names',
    finds: Array.isArray(raw?.finds) ? [...new Set(raw.finds.filter((f): f is string => typeof f === 'string' && !!findOf(f)))] : [],
    errands,
    flights: whole(raw?.flights, 99999),
    landing: whole(raw?.landing, 3),
    paint: paints[paint].need <= errands ? paint : 0,
  };
  const t = raw?.tale;
  if (t && taleIds.includes(t) && opened(v, t)) v.tale = t;
  return v;
};
export const over = (v: Viaje) => v.step >= steps.length;
/** Villages whose name has come back. */
export const named = (v: Viaje): VillageId[] => villageIds.filter((id) => v.step > steps.findIndex((s) => s.job.do === 'join' && s.job.village === id));
export const hasCar = (v: Viaje) => v.step > 1;
export interface Gain {
  xp: number;
  coins: number;
  next: P;
}
const give = (p: P, xp: number, coins: number, v: Partial<Viaje>, a = p.aventura): Gain => ({ xp, coins, next: { ...p, totalPoints: p.totalPoints + xp, coins: p.coins + coins, aventura: a, viaje: { ...p.viaje, ...v } } });
/** A step of the adventure is done. It only counts once. */
export function finishStep(p: P, from: number, tale: TaleId = 'names'): Gain {
  const n = tales[tale].steps.length;
  if (at(p.viaje, tale) !== from || from >= n) return { xp: 0, coins: 0, next: p };
  const last = from === n - 1,
    v: Partial<Viaje> = { [own[tale]]: from + 1 };
  // After an adventure, whatever was left half done goes on.
  if (last && tale !== 'names') v.tale = 'names';
  return give(p, last ? 200 : 20, last ? 120 : 8, v);
}
/** Changes to another adventure. Nothing is lost: each one waits where it was. */
export const choose = (p: P, tale: TaleId): Gain => (opened(p.viaje, tale) ? give(p, 0, 0, { tale }) : { xp: 0, coins: 0, next: p });
export const discover = (p: P, id: string, slips: number): Gain => (findOf(id) && !p.viaje.finds.includes(id) ? give(p, slips ? 10 : 15, slips ? 3 : 5, { finds: [...p.viaje.finds, id] }) : { xp: 0, coins: 0, next: p });
export const finishErrand = (p: P, n: number): Gain => (p.viaje.errands === n && free(p.viaje) ? give(p, 40, 25, { errands: n + 1 }) : { xp: 0, coins: 0, next: p });
/** Something answered on the way: the level moves and its lamp is lit. */
export const practise = (p: P, lamp: LampId, slips: number, day: number): Gain => give(p, slips ? 4 : 10, slips ? 1 : 3, {}, light(train(p.aventura, subjectOf(lamp), slips), lamp, day));
export const landed = (p: P, stars: number): Gain => give(p, 5 * stars, 2 * stars, { flights: p.viaje.flights + 1, landing: Math.max(p.viaje.landing, stars) });
export const repaint = (p: P, i: number): Gain => (paints[i] && paints[i].need <= p.viaje.errands ? give(p, 0, 0, { paint: i }) : { xp: 0, coins: 0, next: p });
/** A race sailed to the end. New stars pay well; sailing it again pays a little. */
export function raced(p: P, i: number, stars: number, secs: number): Gain {
  const v = p.viaje;
  if (i < 0 || i >= raceCount || !raceOpen(v, i) || stars < 1 || stars > 3) return { xp: 0, coins: 0, next: p };
  const fresh = Math.max(0, stars - v.cups[i]),
    t = Math.max(1, Math.round(secs));
  return give(p, 10 + fresh * 20, 4 + fresh * 10, { cups: v.cups.map((c, k) => (k === i ? Math.max(c, stars) : c)), times: v.times.map((c, k) => (k === i ? (c ? Math.min(c, t) : t) : c)) });
}
export const hoist = (p: P, i: number): Gain => (cloths[i] && cloths[i].need <= cupStars(p.viaje) ? give(p, 0, 0, { cloth: i }) : { xp: 0, coins: 0, next: p });

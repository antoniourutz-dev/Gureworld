import type { SavedGameState } from '../types/world';
import { light, train } from '../aventura/progress';
import { subjectOf, type LampId } from '../aventura/lamps';
import { villageIds, type VillageId } from './land';
import { findOf } from './finds';
import { steps, type Step } from './story';
import { taleIds, tales, type TaleId } from './tales';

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
  /** Discoveries in Kimu's notebook. */
  finds: string[];
}
const own = { names: 'step', whale: 'whale', summit: 'summit' } as const;
export const at = (v: Viaje, t: TaleId = v.tale) => v[own[t]];
export const told = (v: Viaje, t: TaleId) => at(v, t) >= tales[t].steps.length;
/** An adventure can begin when the village it starts in has its name again. */
export const opened = (v: Viaje, t: TaleId) => !tales[t].after || named(v).includes(tales[t].after!);
/** Between adventures there are errands. */
export const free = (v: Viaje) => told(v, v.tale);
export const stepOf = (v: Viaje): Step | null => tales[v.tale].steps[at(v)] ?? null;
export const hasBoat = (v: Viaje) => v.whale > 0;
export const hasHeli = (v: Viaje) => v.summit > 0;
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
  const v: Viaje = {
    step: whole(raw?.step, steps.length),
    whale: whole(raw?.whale, tales.whale.steps.length),
    summit: whole(raw?.summit, tales.summit.steps.length),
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

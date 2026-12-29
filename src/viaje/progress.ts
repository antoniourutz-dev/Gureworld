import type { SavedGameState } from '../types/world';
import { light, train } from '../aventura/progress';
import { subjectOf, type LampId } from '../aventura/lamps';
import { villageIds, type VillageId } from './land';
import { steps } from './story';

type P = SavedGameState['pedagogical'];
export interface Viaje {
  /** Step of the story. When it reaches the end, errands begin. */
  step: number;
  errands: number;
  flights: number;
  /** Best landing, 1 to 3 stars. */
  landing: number;
  paint: number;
}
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
  return { step: whole(raw?.step, steps.length), errands, flights: whole(raw?.flights, 99999), landing: whole(raw?.landing, 3), paint: paints[paint].need <= errands ? paint : 0 };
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
/** A step of the story is done. It only counts once. */
export function finishStep(p: P, from: number): Gain {
  if (p.viaje.step !== from || from >= steps.length) return { xp: 0, coins: 0, next: p };
  const last = from === steps.length - 1;
  return give(p, last ? 200 : 20, last ? 120 : 8, { step: from + 1 });
}
export const finishErrand = (p: P, n: number): Gain => (p.viaje.errands === n && over(p.viaje) ? give(p, 40, 25, { errands: n + 1 }) : { xp: 0, coins: 0, next: p });
/** Something answered on the way: the level moves and its lamp is lit. */
export const practise = (p: P, lamp: LampId, slips: number, day: number): Gain => give(p, slips ? 4 : 10, slips ? 1 : 3, {}, light(train(p.aventura, subjectOf(lamp), slips), lamp, day));
export const landed = (p: P, stars: number): Gain => give(p, 5 * stars, 2 * stars, { flights: p.viaje.flights + 1, landing: Math.max(p.viaje.landing, stars) });
export const repaint = (p: P, i: number): Gain => (paints[i] && paints[i].need <= p.viaje.errands ? give(p, 0, 0, { paint: i }) : { xp: 0, coins: 0, next: p });

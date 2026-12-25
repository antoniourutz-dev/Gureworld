import { ceiling } from './plan';

/** Pure flight: turns what the player asks for into climb, speed and lean. */
export interface Flyer {
  cruise: number;
  boost: number;
  climb: number;
}
export interface Ask {
  /** 1 climbs, -1 dives, 0 keeps the height. */
  lift: number;
  fast: boolean;
  /** Height above whatever is below. */
  over: number;
  y: number;
}
export function climbRate(f: Flyer, a: Ask) {
  // Softer near the ground and near the ceiling, so nobody bumps against either.
  const up = Math.min(1, Math.max(0, (ceiling - a.y) / 9)),
    down = Math.min(1, 0.28 + a.over / 9);
  const v = a.lift > 0 ? f.climb * a.lift * up : a.lift < 0 ? f.climb * 1.25 * a.lift * down : 0;
  return a.y > ceiling ? Math.min(v, -2) : v * (a.fast ? 1.25 : 1);
}
/** Speed grows as the ground is left behind. */
export const airSpeed = (f: Flyer, a: Ask) => (a.fast ? f.boost : f.cruise) * Math.min(1, 0.55 + a.over * 0.09);
/** A jump from high up opens the parachute. */
export const chuteAt = 7;
export const chuteFall = 4.6;

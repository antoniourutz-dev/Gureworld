import { valley } from './villagePlan';

/** Where the helicopter waits. Apart from heli.ts, so that reading a saved game does not load the valley. */
export interface Spot {
  x: number;
  y: number;
  z: number;
  yaw: number;
}
/** A saved place, or nothing if the save is older or broken. */
export function readSpot(raw: unknown): Spot | undefined {
  const s = raw as Partial<Spot> | null | undefined;
  if (!s || ![s.x, s.y, s.z, s.yaw].every((n) => typeof n === 'number' && Number.isFinite(n))) return undefined;
  if (Math.hypot(s.x!, s.z!) > valley.edge || s.y! < -3 || s.y! > 110) return undefined;
  return { x: s.x!, y: s.y!, z: s.z!, yaw: s.yaw! };
}

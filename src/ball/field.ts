import type { SkyId } from '../sky/plan';

export interface Field {
  goal: { x: number; z: number; yaw: number };
  balls: [number, number][];
  /** The balloon that goes up to the knowledge island. */
  balloon: [number, number, number];
}
export const goalPost = { w: 4.4, h: 2.3, deep: 1.1 };
const facing = (x: number, z: number) => ({ x, z, yaw: Math.atan2(-x, -z * 0.8) });
const south: Field = { goal: facing(15.2, 11.2), balls: [[8.6, 3.6], [10.4, 5.4], [7.2, 6.4], [9.2, 8.2]], balloon: [-15, 0, 11.4] };
/** Science has its two big stations in the south, so its lawn is in the north. */
const north: Field = { goal: facing(14.6, -12), balls: [[6.4, -6.8], [8.6, -8.2], [6.2, -9.6], [8.8, -10.8]], balloon: [-14.6, 0, -11.8] };
/** History keeps a monument in every corner. */
const side: Field = { goal: facing(18.4, 4.2), balls: [[8.4, 1.6], [10.8, 2.8], [8.2, 4.8], [10.6, 5.8]], balloon: [-18.4, 0, 4.2] };
export const fieldOf = (id: string): Field => (id === 'zientzia' ? north : id === 'historia' ? side : south);
/** Plants and rocks leave the pitch and the balloon free. */
export function onField(id: string, x: number, z: number, r = 1) {
  const f = fieldOf(id),
    [bx, , bz] = f.balloon,
    l = Math.hypot(f.goal.x, f.goal.z),
    along = (x * f.goal.x + z * f.goal.z) / l,
    across = Math.abs(x * f.goal.z - z * f.goal.x) / l;
  return Math.hypot(x - bx, z - bz) < 3.4 + r || (along > 7 && along < 25 && across < 3.4 + r) || Math.hypot(x - bx * 0.72, z - bz * 0.72) < 2.6 + r;
}

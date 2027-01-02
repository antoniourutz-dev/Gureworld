import { useSyncExternalStore } from 'react';
import type { Picture } from './logic/ku';
import { exhibitAt } from './content';
import { square, standsOf, type QuarterId } from './plan';

export interface QuarterView {
  id: QuarterId | null;
  /** Stand at the controls. */
  open: number | null;
  browsing: boolean;
  dials: number[][];
  runs: number[];
  /** What the workshop draws: the numbers of the problem on the table. */
  pic: Picture | null;
  /** The answer is out, so the scene can show it. */
  told: boolean;
  /** Floors of the tower being built. */
  floors: number;
  /** Grows with every right answer. */
  cheers: number;
  /** What a musician plays: the instrument, or the piece on stage. */
  playing: string | null;
}
const empty: QuarterView = { id: null, open: null, browsing: false, dials: [], runs: [], pic: null, told: false, floors: 0, cheers: 0, playing: null };
let view = empty;
const listeners = new Set<() => void>();
export const quarter = () => view;
export function tellQuarter(patch: Partial<QuarterView>) {
  view = { ...view, ...patch };
  listeners.forEach((f) => f());
}
export function enterQuarter(id: QuarterId) {
  if (view.id === id) return;
  const all = standsOf[id].map((_, i) => exhibitAt(id, i)?.e);
  view = { ...empty, id, dials: all.map((e) => e?.dials.map((d) => d.start) ?? []), runs: all.map(() => 0) };
}
export const setQuarterDial = (m: number, i: number, value: number) => tellQuarter({ dials: view.dials.map((d, k) => (k === m ? d.map((x, j) => (j === i ? value : x)) : d)) });
export const useQuarter = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    quarter,
    quarter,
  );
/** Stands look to the middle of the square; the one in the middle looks to the bridge. */
export const facing = (id: QuarterId, i: number) => {
  // Beds are all seen from the south.
  if (id === 'natura' && !standsOf[id][i].r) return 0;
  const s = standsOf[id][i],
    dx = square.x - s.x,
    dz = square.z - s.z;
  return Math.hypot(dx, dz) < 8 ? 0 : Math.atan2(dx, dz);
};
/** From the point of view of a stand to the world. */
export function fromStand(id: QuarterId, i: number, x: number, z: number) {
  const s = standsOf[id][i],
    a = facing(id, i);
  return { x: s.x + x * Math.cos(a) + z * Math.sin(a), z: s.z - x * Math.sin(a) + z * Math.cos(a) };
}
/** The piece on stage, or nothing. It goes on while the player walks about. */
export const usePlaying = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => view.playing,
    () => null,
  );

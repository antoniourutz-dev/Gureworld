import { useSyncExternalStore } from 'react';
import type { SkyId } from '../sky/plan';
import { halls } from './halls';

export interface SaberView {
  id: SkyId | null;
  /** Machine at the controls. */
  open: number | null;
  /** Machine or guardian close enough to use. */
  near: number | 'guardian' | 'exit' | null;
  dials: number[][];
  runs: number[];
}
const empty: SaberView = { id: null, open: null, near: null, dials: [], runs: [0, 0, 0, 0] };
let view = empty;
const listeners = new Set<() => void>();
export const saber = () => view;
export function tellSaber(patch: Partial<SaberView>) {
  view = { ...view, ...patch };
  listeners.forEach((f) => f());
}
export function enterSaber(id: SkyId) {
  if (view.id !== id) view = { ...empty, id, dials: halls[id].map((e) => e.dials.map((d) => d.start)), runs: [0, 0, 0, 0] };
}
export const leaveSaber = () => tellSaber(empty);
export const setDial = (machine: number, i: number, value: number) => tellSaber({ dials: view.dials.map((d, k) => (k === machine ? d.map((x, j) => (j === i ? value : x)) : d)) });
export const useSaber = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    saber,
    saber,
  );

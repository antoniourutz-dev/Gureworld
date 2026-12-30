import { useSyncExternalStore } from 'react';
import type { Swing } from './plan';
import type { AppleTask, LeverTask, PumpTask, ToyId } from './plan';

/** What the machines are doing right now. The panel writes wishes here and the scene carries them out. */
export const live = {
  open: null as ToyId | null,
  // Swings: which one is taken and how each one moves
  seat: 1,
  swings: [0.12, -0.1, 0.08].map((a): Swing => ({ a, w: 0, took: 0, since: 0 })),
  // Seesaw
  lever: null as LeverTask | null,
  at: 1,
  held: true,
  // Pump
  pump: null as PumpTask | null,
  litres: 0,
  strokes: 0,
  stroke: 0,
  empty: false,
  // Tree
  apples: null as AppleTask | null,
  shake: 0,
  fallen: false,
  shared: 0,
};
export type Live = typeof live;
let v = 0;
const listeners = new Set<() => void>();
export const tell = (patch: Partial<Live>) => {
  Object.assign(live, patch);
  v++;
  listeners.forEach((f) => f());
};
export const useLive = () => {
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => v,
    () => v,
  );
  return live;
};

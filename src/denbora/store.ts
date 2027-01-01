import { useSyncExternalStore } from 'react';
import type { EraId } from './plan';
import type { Denbora } from './progress';
import type { Task } from './types';

export interface Live {
  era: EraId | null;
  /** Experiment, person, door or discovery close enough to use. */
  near: string | null;
  open: number | null;
  task: Task | null;
  v: number[];
  /** Grows each time something is set going, and when that happened. */
  run: number;
  since: number;
  busy: boolean;
  talking: boolean;
  /** Finger or mouse over the scene, from -1 to 1. */
  hand: { x: number; y: number; down: boolean };
  found: string[];
  /** Which part of a big place the player is in. */
  place: string;
  /** The place has been drawn, so the tunnel can open. */
  seen: boolean;
}
const empty: Live = { era: null, near: null, open: null, task: null, v: [], run: 0, since: 0, busy: false, talking: false, hand: { x: 0, y: 0, down: false }, found: [], place: 'deck', seen: false };
let now: Live = { ...empty };
const listeners = new Set<() => void>();
export const past = () => now;
export function tellPast(patch: Partial<Live>) {
  now = { ...now, ...patch };
  listeners.forEach((f) => f());
}
export const leavePast = () => tellPast({ ...empty, hand: { x: 0, y: 0, down: false } });
export const setSlot = (i: number, value: number) => tellPast({ v: now.v.map((x, k) => (k === i ? value : x)) });
export const usePast = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    past,
    past,
  );

/** What the machine of the valley shows. */
let shown: Denbora | null = null;
export function showClock(d: Denbora) {
  if (d === shown) return;
  shown = d;
  listeners.forEach((f) => f());
}
export const useClock = () => useSyncExternalStore((f) => (listeners.add(f), () => listeners.delete(f)), () => shown, () => shown);

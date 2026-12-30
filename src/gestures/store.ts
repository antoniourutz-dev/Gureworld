import { useSyncExternalStore } from 'react';
import type { Tongue } from './gestures';

export interface Line {
  id: string;
  tongue: Tongue;
  /** Whether somebody close has answered. */
  back: boolean;
  fresh: boolean;
  set: boolean;
  n: number;
}
interface State {
  open: boolean;
  /** Language chosen by hand, or null to go round all four. */
  tongue: Tongue | null;
  last: string;
  line: Line | null;
}
let state: State = { open: false, tongue: null, last: 'wave', line: null };
const listeners = new Set<() => void>();
export const talk = {
  get: () => state,
  set(patch: Partial<State>) {
    state = { ...state, ...patch };
    listeners.forEach((f) => f());
  },
  /** A neighbour has answered. */
  heard(n: number) {
    if (state.line?.n === n && !state.line.back) talk.set({ line: { ...state.line, back: true } });
  },
};
export const useTalk = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => state,
    () => state,
  );

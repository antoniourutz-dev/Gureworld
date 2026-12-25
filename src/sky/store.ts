import { useSyncExternalStore } from 'react';
import type { Course } from './plan';

/** What the sky tells the screen: the course in progress and its result. */
export interface SkyView {
  course: Course['id'] | null;
  at: number;
  total: number;
  /** performance.now() at the first ring. */
  since: number;
  /** Page of the last chapter on stage: 0 none, 1 fog, 2 the deed, 3 the farewell. */
  finale: 0 | 1 | 2 | 3;
  done: { id: Course['id']; seconds: number; stars: number; record: boolean } | null;
}
let view: SkyView = { course: null, at: 0, total: 0, since: 0, done: null, finale: 0 };
const listeners = new Set<() => void>();
export const skyView = () => view;
export function tellSky(patch: Partial<SkyView>) {
  view = { ...view, ...patch };
  listeners.forEach((f) => f());
}
export const useSkyView = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    skyView,
    skyView,
  );

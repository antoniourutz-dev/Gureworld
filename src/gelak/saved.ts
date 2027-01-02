import { useSyncExternalStore } from 'react';
import { initialGelak, type GelakProgress } from './progress';

/** The stars, shared with the scene, which is drawn apart from the page. */
let now: GelakProgress = initialGelak();
const listeners = new Set<() => void>();
export function tellGelak(g: GelakProgress | undefined) {
  if (!g || g === now) return;
  now = g;
  listeners.forEach((f) => f());
}
export const useGelak = () =>
  useSyncExternalStore(
    (f) => (listeners.add(f), () => void listeners.delete(f)),
    () => now,
    () => now,
  );

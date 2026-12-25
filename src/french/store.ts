import { useSyncExternalStore } from 'react';
import type { SpotId } from './talks';

export interface TalkView {
  open: SpotId | null;
  mood: 'talk' | 'happy' | '';
}
let view: TalkView = { open: null, mood: '' };
const listeners = new Set<() => void>();
export function tellTalk(patch: Partial<TalkView>) {
  view = { ...view, ...patch };
  listeners.forEach((f) => f());
}
export const useTalk = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => view,
    () => view,
  );

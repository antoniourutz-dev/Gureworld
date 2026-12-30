import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { LampId } from '../aventura/lamps';
import type { Text } from '../grand/logic/util';

/** What the pupil is doing now, so that Kimu can help with exactly that. */
export interface Topic {
  /** The ground for everything else: any other topic goes over it. */
  base?: boolean;
  /** What is being learnt, and how hard it is. */
  lamp?: LampId;
  level?: number;
  /** The question on the screen. */
  text?: Text;
  hint?: Text;
  /** An answer has been chosen already: no offers for now. */
  calm?: boolean;
  /** Takes one wrong answer away. */
  drop?: (() => void) | null;
  /** What has to be done next. */
  goal?: Text;
  /** How to move, or the rules. */
  how?: Text[];
  /** Kimu can take the pupil there. */
  lead?: { label: Text; go: () => void } | null;
  more?: { id: string; label: Text; go: () => void }[];
}
interface State {
  topic: Topic;
  open: boolean;
  /** Kimu has noticed that something is hard. */
  nudge: '' | 'stuck' | 'lost';
}
let state: State = { topic: {}, open: false, nudge: '' };
const topics: { id: number; t: Topic }[] = [],
  listeners = new Set<() => void>();
let next = 1;
function set(p: Partial<State>) {
  state = { ...state, ...p };
  listeners.forEach((f) => f());
}
const gather = () => set({ topic: Object.assign({}, ...[...topics].sort((a, b) => Number(!!b.t.base) - Number(!!a.t.base)).map((x) => Object.fromEntries(Object.entries(x.t).filter(([, v]) => v !== undefined)))) });
export const kimu = {
  open: () => set({ open: true, nudge: '' }),
  close: () => set({ open: false }),
  /** Offers help, without getting in the way. */
  nudge: (n: State['nudge']) => state.nudge !== n && !state.open && set({ nudge: n }),
  peek: () => state,
};
export const useKimu = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => void listeners.delete(f);
    },
    () => state,
    () => state,
  );
/** Seconds without an answer before Kimu offers a hand. */
export const patience = 25;
/** Tells Kimu what is going on while this is on the screen. The newest topic wins, piece by piece. */
export function useTopic(t: Topic | null, deps: unknown[]) {
  const id = useRef(0);
  useEffect(() => {
    if (!t) return;
    id.current = next++;
    topics.push({ id: id.current, t });
    gather();
    const mine = id.current,
      slow = t.text && !t.calm ? setTimeout(() => kimu.nudge('stuck'), patience * 1000) : 0;
    return () => {
      clearTimeout(slow);
      topics.splice(topics.findIndex((x) => x.id === mine), 1);
      gather();
      if (t.text) set({ nudge: '' });
    };
    // The caller says what counts as a change.
  }, deps);
}

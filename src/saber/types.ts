import type { Text } from '../grand/logic/util';

export interface Dial {
  label: Text;
  min: number;
  max: number;
  step: number;
  start: number;
  /** How the value reads. The number itself when missing. */
  show?: (v: number) => string | Text;
  /** Colours to choose from, shown instead of a number. */
  swatch?: string[];
}
export interface Challenge {
  ask: Text;
  ok: (v: number[]) => boolean;
  /** One way to solve it. The tests check it works and that the machine does not start solved. */
  key: number[];
}
export interface Exhibit {
  id: string;
  name: Text;
  dials: Dial[];
  /** From easy to expert. */
  cards: [Text, Text, Text];
  goals: [Challenge, Challenge, Challenge];
  /** Machines that have to be started: the button and the seconds until the result. */
  go?: { label: Text; wait: number };
}
/** Three machines and, last, the great one in the middle. */
export type Hall = [Exhibit, Exhibit, Exhibit, Exhibit];
export const dial = (label: Text, min: number, max: number, start: number, step = 1, show?: Dial['show']): Dial => ({ label, min, max, step, start, show });
export const goal = (ask: Text, key: number[], ok: (v: number[]) => boolean): Challenge => ({ ask, key, ok });

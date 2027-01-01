import type { Rng, Text } from '../grand/logic/util';

export type Show = (v: number) => string | Text;
export type Ctrl =
  | { k: 'slide'; label: Text; min: number; max: number; step: number; show?: Show }
  | { k: 'pick'; label: Text; of: Text[] }
  /** Holes that are open or closed, row by row. */
  | { k: 'grid'; label: Text; w: number; h: number; locked?: number; /** What each one stands for, when they are not plain holes. */ names?: Text[] }
  /** Points to join in order: the value is how many have been joined. */
  | { k: 'trace'; label: Text; n: number };
export interface Task {
  ask: Text;
  ctrl: Ctrl[];
  start: number[];
  /** One way to do it. The tests check that it works and that nothing starts solved. */
  key: number[];
  /** Numbers for the drawing. */
  data: Record<string, number>;
  /** What has to be set going, and how long it takes. */
  go?: { label: Text; wait: number };
  ok: (v: number[]) => boolean;
  /** What has been seen, right or wrong, with its own numbers. */
  tell: (v: number[]) => Text;
  hint: Text;
}
export interface Trial {
  id: string;
  name: Text;
  /** What it is and why it matters, before starting. */
  what: Text;
  levels: (level: 0 | 1 | 2, r: Rng) => Task;
}
/** Where each control keeps its numbers. */
export const slots = (c: Ctrl[]) => {
  let at = 0;
  return c.map((x) => {
    const from = at;
    at += x.k === 'grid' ? x.w * x.h : 1;
    return from;
  });
};
export const sizeOf = (c: Ctrl[]) => c.reduce((n, x) => n + (x.k === 'grid' ? x.w * x.h : 1), 0);

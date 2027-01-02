import type { Text } from '../../grand/logic/util';

export type Voice = 'eu-ES' | 'en-GB' | 'fr-FR';
interface Base {
  /** What is practised, so that it can come back. */
  key: string;
  ask: Text;
  voice?: Voice;
  /** Translation, when the question is in another language. */
  help?: Text;
  /** Said after a mistake. */
  why: Text;
  /** Said when it works. */
  fact?: Text;
}
export interface Thing {
  id: string;
  /** Written on it. */
  text?: string;
  /** Model to draw. Without one it is a wooden sign with its text. */
  shape?: string;
  color?: string;
  size?: number;
  /** What it is worth in a sum. */
  n?: number;
}
export interface Spot {
  id: string;
  text?: Text;
  /** Things that belong here. */
  take: string[];
  /** How many fit. */
  cap: number;
}
/** Take things to where they belong. */
export interface Carry extends Base {
  kind: 'carry';
  mode: 'sum' | 'sort' | 'slots' | 'fetch' | 'place';
  things: Thing[];
  spots: Spot[];
  /** Right things needed to finish. In a sum, none: the total decides. */
  need: number;
  /** Sum wanted, and what was there from the start. */
  goal?: number;
  from?: number;
  unit?: number;
  /** Language to say the finished sentence in. */
  speak?: Voice;
  /** A sentence with gaps (null) for the spots, in order. */
  line?: (string | null)[];
  /** What the machine of the room draws. */
  scene?: string;
}
/** Things arrive one by one. The player stands by the box where each one goes. */
export interface Belt extends Base {
  kind: 'belt';
  bins: Text[];
  items: { text: string; bin: number; why: Text }[];
}
export interface Dial {
  name: Text;
  min: number;
  max: number;
  step: number;
  start: number;
  /** After the last comes the first. */
  round?: boolean;
  show?: 'hour' | 'minute' | 'angle';
}
/** Wheels to set. Then the machine is tried. */
export interface Dials extends Base {
  kind: 'dials';
  game: 'line' | 'arc' | 'mirror' | 'atom' | 'react' | 'clock';
  dials: Dial[];
  answer: number[];
  data: Record<string, unknown>;
}
/** An equation on a pair of scales: ax + b = cx + d. */
export interface Scales extends Base {
  kind: 'scales';
  a: number;
  b: number;
  c: number;
  d: number;
}
export type Task = Carry | Belt | Dials | Scales;

import { useSyncExternalStore } from 'react';
import type { LoadId } from './machines';

/** What the 3D valley has to show of the story. The panels write it and the scene reads it. */
export interface StoryView {
  on: boolean;
  chapter: number;
  step: number;
  /** Litres falling on the wheel, and from which height. */
  litres: number;
  high: boolean;
  loads: LoadId[];
  /** Street lamps: switched on or not. */
  lit: boolean;
  /** Review lanterns: how many float and how many have come back. */
  lanterns: number;
  back: number;
  target: [number, number] | null;
}
const start: StoryView = { on: false, chapter: 0, step: 0, litres: 0, high: false, loads: [], lit: true, lanterns: 0, back: 0, target: null };
export let story: StoryView = start;
const heard = new Set<() => void>();
export function tellStory(patch: Partial<StoryView>) {
  if ((Object.keys(patch) as (keyof StoryView)[]).every((k) => story[k] === patch[k])) return;
  story = { ...story, ...patch };
  heard.forEach((f) => f());
}
export const useStory = () =>
  useSyncExternalStore(
    (f) => (heard.add(f), () => void heard.delete(f)),
    () => story,
  );

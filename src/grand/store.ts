import { useSyncExternalStore } from 'react';
import type { AppLanguage } from '../types/world';
import type { GrandId, Level } from './progress';
import type { Text } from './logic/util';

export interface View {
  play: { id: GrandId; level: Level; key: number; misses: string[] } | null;
  prompt: string;
  /** Translation shown only when asked for. */
  help: string;
  /** Language of the prompt, so it can be read aloud. */
  voice: 'eu-ES' | 'en-GB' | 'fr-FR' | null;
  step: number;
  total: number;
  errors: number;
  note: { n: number; good: boolean; text: string } | null;
  act: string | null;
  clock: { n: number; seconds: number } | null;
  /** Small row of pieces: a chain, a melody, the paint in hand. */
  row: { label: string; color: string; on: boolean }[];
  result: { errors: number; missed: string[]; solved: string[]; reasons: string[] } | null;
}
const empty: View = { play: null, prompt: '', help: '', voice: null, step: 0, total: 1, errors: 0, note: null, act: null, clock: null, row: [], result: null };
let view = empty;
const listeners = new Set<() => void>();
export function show(patch: Partial<View>) {
  view = { ...view, ...patch };
  listeners.forEach((f) => f());
}
export const peek = () => view;
export const useView = () =>
  useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => view,
    () => view,
  );
export const clearView = () => show(empty);

/** The game puts its action here. The E key and the on-screen button call it. */
export const hand = { act: null as (() => void) | null, pause: null as (() => void) | null };

export function say(line: string, lang: string) {
  const synth = typeof window === 'undefined' ? undefined : window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return false;
  const voice = synth.getVoices().find((v) => v.lang.startsWith(lang.slice(0, 2)));
  // Without a Basque voice another accent would teach the wrong sounds.
  if (!voice && lang.startsWith('eu')) return false;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(line);
  u.lang = lang;
  if (voice) u.voice = voice;
  u.rate = 0.92;
  synth.speak(u);
  return true;
}
/** Bookkeeping for one play: feedback, mistakes and what to practise next. */
export class Round {
  errors = 0;
  missed = new Set<string>();
  solved = new Set<string>();
  reasons: string[] = [];
  private n = 0;
  constructor(readonly lang: AppLanguage) {}
  t(x: Text) {
    return x[this.lang];
  }
  note(good: boolean, text: string) {
    show({ note: { n: ++this.n, good, text } });
  }
  /** `keep` is what the results show under 'to remember', when it should say more than the hint. */
  bad(key: string, why: string, keep = why) {
    this.errors++;
    this.missed.add(key);
    if (!this.reasons.includes(keep)) this.reasons.push(keep);
    show({ errors: this.errors });
    this.note(false, why);
  }
  good(key: string, text = '') {
    this.solved.add(key);
    if (text) this.note(true, text);
  }
  end() {
    show({
      act: null,
      clock: null,
      result: { errors: this.errors, missed: [...this.missed], solved: [...this.solved].filter((k) => !this.missed.has(k)), reasons: this.reasons.slice(-3) },
    });
  }
}
export const starsFor = (errors: number) => (errors <= 1 ? 3 : errors <= 4 ? 2 : 1);

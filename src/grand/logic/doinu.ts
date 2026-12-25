import { tx, type Rng, type Text } from './util';

export const notes = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'];
export const pitch = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
export type Turn = 'echo' | 'read' | 'back' | 'up' | 'down';
export interface Tune {
  turn: Turn;
  heard: number[];
  answer: number[];
  prompt: Text;
}
const prompts: Record<Turn, Text> = {
  echo: tx('Escucha y repite la melodía', 'Entzun eta errepikatu doinua', 'Listen and repeat the melody'),
  read: tx('Lee el pentagrama y toca', 'Irakurri pentagrama eta jo', 'Read the staff and play'),
  back: tx('Tócala del final al principio', 'Jo amaieratik hasierara', 'Play it from end to start'),
  up: tx('Tócala una nota más aguda', 'Jo nota bat gorago', 'Play it one note higher'),
  down: tx('Tócala una nota más grave', 'Jo nota bat beherago', 'Play it one note lower'),
};
/** Short singable lines: steps and small jumps, no note twice in a row. */
export function line(r: Rng, n: number, low = 0, high = 7) {
  const out = [low + Math.floor(r() * (high - low + 1))];
  while (out.length < n) {
    const jump = r() < 0.68 ? 1 : 2,
      next = out[out.length - 1] + (r() < 0.5 ? jump : -jump);
    if (next >= low && next <= high) out.push(next);
  }
  return out;
}
export function doinuTunes(level: number, r: Rng): Tune[] {
  if (level === 2)
    return (['back', 'up', 'down', 'back'] as const).map((turn, i) => {
      const heard = line(r, i < 2 ? 3 : 4, 1, 6);
      const answer = turn === 'back' ? [...heard].reverse() : heard.map((n) => n + (turn === 'up' ? 1 : -1));
      return { turn, heard, answer, prompt: prompts[turn] };
    });
  const turn = level ? 'read' : 'echo';
  return (level ? [3, 4, 4, 5] : [3, 4, 5, 6]).map((n) => {
    const heard = line(r, n);
    return { turn, heard, answer: heard, prompt: prompts[turn] };
  });
}

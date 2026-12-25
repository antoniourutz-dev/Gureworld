import { shuffle, type Rng } from './util';

export const grid = 8;
/** Paint as bits, so stepping with a second colour mixes it: 1 red, 2 yellow, 4 blue. */
export const paints: Record<number, string> = {
  0: '#fffaf0',
  1: '#e8412f',
  2: '#ffd021',
  4: '#2f74e0',
  3: '#f58a1f',
  5: '#8b4bc9',
  6: '#36b052',
  7: '#7a5638',
};
export interface Piece {
  /** Colours of the finished picture, row by row. The left half is given. */
  target: number[];
  turn: 'mirror' | 'spin';
}
export const partner = (i: number, turn: Piece['turn']) => {
  const x = i % grid,
    y = Math.floor(i / grid);
  return turn === 'mirror' ? y * grid + (grid - 1 - x) : (grid - 1 - y) * grid + (grid - 1 - x);
};
export const given = (i: number) => i % grid < grid / 2;
export function artePiece(level: number, r: Rng): Piece {
  const turn = level === 2 ? 'spin' : 'mirror',
    count = [6, 7, 8][level];
  const left = Array.from({ length: grid * grid }, (_, i) => i).filter(given);
  const cells = shuffle(r, left).slice(0, count);
  const mixes = [3, 5, 6],
    pure = [1, 2, 4];
  const target = Array<number>(grid * grid).fill(0);
  cells.forEach((c, i) => {
    const colour = level && i < [0, 3, 4][level] ? mixes[i % 3] : pure[i % 3];
    target[c] = target[partner(c, turn)] = colour;
  });
  return { target, turn };
}
export const blank = (p: Piece) => p.target.map((c, i) => (given(i) ? c : 0));
export const paintCell = (now: number, brush: number) => (brush === 8 ? 0 : now | brush);
/** A step is wrong when no later step can fix it without water. */
export const spoiled = (now: number, target: number) => (now & ~target) !== 0;
export const matched = (p: Piece, cells: number[]) => p.target.filter((c, i) => !given(i) && c && cells[i] === c).length;
export const finished = (p: Piece, cells: number[]) => p.target.every((c, i) => cells[i] === c);

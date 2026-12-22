import { mirror, mismatch, size, studyWindow } from '../valley/mosaic';
import type { Stop } from '../valley/learning';

export const side = 6;
export const cells = (n: number) => Array.from({ length: n }, (_, i) => i);
export function plot(board: number[]) {
  const land = new Set(board);
  const adjacent = (n: number) =>
    [n - side, n + side, ...(n % side ? [n - 1] : []), ...(n % side === side - 1 ? [] : [n + 1])].filter(
      (i) => land.has(i),
    );
  const connected = new Set(board.slice(0, 1));
  for (const n of connected) for (const neighbour of adjacent(n)) connected.add(neighbour);
  return {
    area: land.size,
    border: board.reduce((sum, n) => sum + 4 - adjacent(n).length, 0),
    joined: connected.size === land.size,
  };
}
export function field({ seed, level }: Stop) {
  const w = 3 + (seed % 2),
    h = level === 0 ? 2 : 3;
  const answer = cells(w * h).map((i) => Math.floor(i / w) * side + (i % w));
  // Cut a notch in a non-corner edge. The perimeter grows by two.
  if (level === 2) answer.splice(1, 1);
  return { answer, ...plot(answer) };
}

export function optics({ seed, level }: Stop) {
  const height = 2 + (seed % 2);
  const distance = level === 0 ? 4 : level === 1 ? 3 : 2;
  const target = (height * 12) / distance;
  return { height, distance, target, answer: [height, distance] };
}
export const projection = ([height, distance]: number[]) => (height * 12) / distance;
export const distances = [2, 3, 4, 6, 8];
export const keys = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
export function phrase({ level, seed }: Stop) {
  const root = seed % 3;
  const motif = [
    [0, 1, 2],
    [0, 2, 1, 0],
    [0, 0, 3, 2, 1, 0],
  ][level].map((n) => n + root);
  const answer =
    level === 0 ? motif : level === 1 ? motif.map((n) => n + 2) : motif.map((n) => root + 4 - (n - root));
  return { motif, answer };
}

// Each patch has a cost and a list of mandatory connections in this simplified habitat.
export const habitat = [
  { cost: 2, needs: [] }, // flowering meadow
  { cost: 1, needs: [0] }, // bee
  { cost: 2, needs: [] }, // oak
  { cost: 1, needs: [2] }, // caterpillar
  { cost: 2, needs: [2, 3] }, // blue tit
  { cost: 2, needs: [4] }, // sparrowhawk
  { cost: 1, needs: [] }, // pond
  { cost: 2, needs: [6] }, // frog
];
export function reserve({ level, seed }: Stop) {
  const water = seed % 2 === 1;
  const goal = [
    [1, water ? 6 : 2],
    [1, 4],
    [5, water ? 7 : 1],
  ][level];
  const supported = new Set(goal);
  for (const i of supported) for (const food of habitat[i].needs) supported.add(food);
  const answer = [...supported];
  return { goal, answer, budget: cost(answer) };
}
export const cost = (board: number[]) => board.reduce((s, n) => s + habitat[n].cost, 0);
export const rgb = (channels: number[]) =>
  'rgb(' + channels.map((n) => Math.round((n * 255) / 4)).join(',') + ')';
export function artwork({ seed, level }: Stop) {
  if (level === 0)
    return {
      initial: [1, 1, 1],
      answer: [
        [4, 2, 0],
        [0, 3, 4],
        [3, 0, 4],
        [1, 4, 2],
      ][seed % 4],
    };
  if (level === 1) return { initial: [4, 4, 4], answer: [1, 2, 3] };
  const initial = studyWindow(seed);
  return { initial, answer: initial.map((n, i) => n || initial[mirror(i, 0)]) };
}
export function reflectionError(board: number[]) {
  const i = mismatch(board, 0);
  return i === -1 ? null : [1 + Math.floor(i / size), 1 + (mirror(i, 0) % size)];
}

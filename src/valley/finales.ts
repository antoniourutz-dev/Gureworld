import { blank, exhibition } from './mosaic';
import type { WorldId, PedagogicalProgress } from '../types/world';
import { currentStreak, dateKey, levels, lights, subjects } from './learning';
import type { Lanterns, Path } from './stories';

export const voyages = [1522, 1903];
export const loads = [
  [1, 2, 3, 6, 8],
  [2, 3, 4, 8, 9],
];
export const rhythms = [
  [0, 2, 3, 6],
  [0, 1, 4, 6, 7],
];
export const gardens = [
  { flowers: [9, 4, 2], rocks: [6, 11] },
  { flowers: [10, 5, 7], rocks: [1, 4] },
];
// Positions in the village are read from left to right, then top to bottom.
export const routes = [
  [6, 3, 4, 5, 2],
  [6, 7, 4, 1, 0],
];
export const directions: Record<number, string> = {
  '-3': 'gora',
  '3': 'behera',
  '-1': 'ezkerrera',
  '1': 'eskuinera',
};

export function initialBoard(id: WorldId): number[] {
  switch (id) {
    case 'arte':
      return blank();
    case 'historia':
      return [1, 9, 6, 9];
    case 'zientzia':
      return [0, 1];
    case 'natura':
      return [8];
    case 'bira':
      return [6];
    default:
      return [];
  }
}

export function neighbour(from: number, to: number, width: number) {
  return (
    Math.abs((from % width) - (to % width)) + Math.abs(Math.floor(from / width) - Math.floor(to / width)) ===
    1
  );
}

// Mirror 0 is / and mirror 1 is \. The second mirror lies directly above or below the first.
export function beam(path: Path, board: number[]) {
  const turn = board[0] === 0 ? -1 : 1;
  const aligned = board[0] === path;
  const right = board[0] === board[1];
  const y = 60 + 40 * turn;
  const points = aligned
    ? [
        [0, 60],
        [80, 60],
        [80, y],
        [right ? 160 : 0, y],
      ]
    : [
        [0, 60],
        [80, 60],
        [80, 60 + 60 * turn],
      ];
  return { points, hit: aligned && right };
}

export function weight(path: Path, board: number[]) {
  const left = loads[path].reduce((sum, w, i) => sum + (board.includes(i) ? 0 : w), 0);
  const right = loads[path].reduce((sum, w, i) => sum + (board.includes(i) ? w : 0), 0);
  return { left, right };
}

export function solvedFinale(id: WorldId, path: Path, board: number[]) {
  if ((path !== 0 && path !== 1) || !board.every(Number.isSafeInteger)) return false;
  if (id === 'arte') return exhibition(board, path);
  if (id === 'zientzia' && !board.every((v) => v === 0 || v === 1)) return false;
  const unique = new Set(board).size === board.length;
  switch (id) {
    case 'historia':
      return board.length === 4 && board.every((n) => n >= 0 && n <= 9) && +board.join('') === voyages[path];
    case 'zientzia':
      return board.length === 2 && beam(path, board).hit;
    case 'natura':
      return (
        board[0] === 8 &&
        board.at(-1) === 3 &&
        unique &&
        board.every(
          (n, i) =>
            n >= 0 && n < 12 && !gardens[path].rocks.includes(n) && (!i || neighbour(board[i - 1], n, 4)),
        ) &&
        gardens[path].flowers.every((n) => board.includes(n))
      );
    case 'bira':
      return routes[path].length === board.length && routes[path].every((n, i) => n === board[i]);
    case 'ku': {
      const { left, right } = weight(path, board);
      return unique && board.every((n) => n >= 0 && n < loads[path].length) && left === right;
    }
    case 'doinu':
      return unique && board.length === rhythms[path].length && rhythms[path].every((n) => board.includes(n));
  }
}

export function restoreLanterns(raw: Lanterns | undefined, cleared: string[]): Lanterns {
  const lanterns: Lanterns = {};
  for (const id of subjects) {
    const path = raw?.[id];
    if (
      (path === 0 || path === 1) &&
      Array.from({ length: levels }, (_, i) => cleared.includes(id + '-' + i)).every(Boolean)
    )
      lanterns[id] = path;
  }
  return lanterns;
}

export const bonus = { xp: 30, coins: 10 };
export function lightLantern(p: PedagogicalProgress, id: WorldId, path: Path, board: number[], day: number) {
  if ((path !== 0 && path !== 1) || lights(p.journey, id) !== levels || !solvedFinale(id, path, board))
    return p;
  const first = p.lanterns[id] === undefined;
  return {
    ...p,
    gallery: id === 'arte' ? { ...p.gallery, [path]: [...board] } : p.gallery,
    lanterns: { ...p.lanterns, [id]: path },
    totalPoints: p.totalPoints + (first ? bonus.xp : 0),
    coins: p.coins + (first ? bonus.coins : 0),
    studyStreakDays: p.lastStudyDate === dateKey(day) ? p.studyStreakDays : currentStreak(p, day) + 1,
    lastStudyDate: dateKey(day),
  };
}

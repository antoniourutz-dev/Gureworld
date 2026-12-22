import type { Path } from './stories';

export const palette = ['#fff4cf', '#1676aa', '#ef5469', '#ffb332', '#0e977e', '#7544bd'];
export const size = 6;
export const blank = () => Array<number>(size * size).fill(0);
export type Gallery = Partial<Record<Path, number[]>>;

// The two axes reflect the centres of cells, so the middle seam lies between rows or columns.
export function mirror(i: number, path: Path) {
  const x = i % size,
    y = Math.floor(i / size);
  return path === 0 ? y * size + size - 1 - x : (size - 1 - y) * size + x;
}

export function mismatch(board: number[], path: Path) {
  return board.findIndex((color, i) => board[mirror(i, path)] !== color);
}

export function exhibition(board: number[], path: Path) {
  if (
    !Array.isArray(board) ||
    board.length !== size * size ||
    !Array.from(board).every((n) => Number.isInteger(n) && n >= 0 && n < palette.length)
  )
    return false;
  const painted = board.filter(Boolean);
  return painted.length >= 8 && new Set(painted).size >= 2 && mismatch(board, path) === -1;
}

export function restoreGallery(raw?: Gallery): Gallery {
  const gallery: Gallery = {};
  for (const path of [0, 1] as const) {
    const cells = raw?.[path];
    if (cells && exhibition(cells, path)) gallery[path] = [...cells];
  }
  return gallery;
}

export function studyWindow(seed: number) {
  const first = blank();
  const pattern = seed % 2 ? [6, 7, 13, 14, 20, 26] : [2, 7, 8, 12, 19, 26];
  pattern.forEach((i, j) => {
    first[i] = 1 + ((j + seed) % 5);
  });
  return first;
}

export function exampleWindow(path: Path) {
  const cells = blank();
  for (const [j, i] of [0, 7, 8, 13, 20, 24, 25, 32].entries()) {
    const k = path ? (i % size) * size + Math.floor(i / size) : i;
    cells[k] = cells[mirror(k, path)] = 1 + ((j + path) % 5);
  }
  return cells;
}

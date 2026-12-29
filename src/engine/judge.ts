export interface Beat {
  wait: number;
  n: number;
  sum: number;
  /** Good stretches in a row. */
  easy: number;
  /** Highest resolution that has proved smooth. */
  ceiling: number;
}
export const lowest = 0.62;
const span = 70;
/** One frame of the watch. Gives a new resolution, 'slow' when pixels are no longer enough, or null to leave it as it is. */
export function judge(b: Beat, dt: number, res: number): number | 'slow' | null {
  if (dt > 0.4) return null; // Another tab, or a world loading
  if ((b.wait -= dt) > 0) return null;
  b.sum += dt;
  if (++b.n < span) return null;
  const mean = b.sum / b.n;
  b.n = b.sum = 0;
  if (mean > 0.0225) {
    b.easy = 0;
    b.wait = 1;
    b.ceiling = Math.min(b.ceiling, Math.max(lowest, res - 0.04));
    // The further from 60 frames, the bigger the step.
    const next = Math.max(lowest, Math.round(res * Math.max(0.78, Math.sqrt(0.018 / mean)) * 50) / 50);
    if (next < res - 0.01) return next;
    return mean > 0.03 ? 'slow' : null;
  }
  if (mean < 0.0178 && res < b.ceiling && ++b.easy >= 4) {
    b.easy = 0;
    b.wait = 1;
    return Math.min(b.ceiling, Math.round((res + 0.08) * 50) / 50);
  }
  return null;
}

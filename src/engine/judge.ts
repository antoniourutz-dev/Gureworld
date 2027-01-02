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
/** A slow device does not have to suffer seventy slow frames before something is done. */
const longest = 1.4;
/** One frame of the watch. Gives a new resolution, 'slow' when pixels are no longer enough, or null to leave it as it is. */
export function judge(b: Beat, dt: number, res: number): number | 'slow' | null {
  if (dt > 0.4) return null; // Another tab, or a world loading
  if ((b.wait -= dt) > 0) return null;
  b.sum += dt;
  if (++b.n < span && b.sum < longest) return null;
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

export interface Level {
  res: number;
  slow: number;
}
/**
 * The first choice, made behind the curtain from a handful of frames. Here the effects may go before the pixels:
 * a device that is far from fluid needs a big step, and a sharp picture without glow looks better than a blurred one with it.
 * Null when it is already fluid or nothing else can be done.
 */
export function guess(mean: number, at: Level, effects: boolean): Level | null {
  if (mean <= 0.0205) return null;
  if (effects && at.slow === 0 && mean > 0.028) return { ...at, slow: 1 };
  const res = Math.max(lowest, Math.round(at.res * Math.sqrt(0.0155 / mean) * 50) / 50);
  if (res < at.res - 0.01) return { ...at, res };
  // Not even so: less grass, and then fewer leaves. The first step is the effects, already gone.
  return mean > 0.03 && at.slow < 3 ? { ...at, slow: Math.max(1, at.slow) + 1 } : null;
}
const key = 'gureworld_pace_3',
  week = 7 * 864e5;
/** Seconds the effects may take by themselves. More than this leaves no room for the world. */
export const dear = 0.009;
/**
 * What suited this device last time. It is tried afresh every week, in case that day it was busy.
 * `sure` is false when it was so slow that it may have been busy with something else: it is measured again, this time without the effects.
 */
export function recall(quality: string, now = Date.now()): (Level & { sure: boolean }) | null {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (!v || v.quality !== quality || !(now - v.at < week) || !(v.res >= lowest && v.res <= 1) || ![0, 1, 2, 3].includes(v.slow)) return null;
    return v.slow > 1 ? { res: 1, slow: 1, sure: false } : { res: v.res, slow: v.slow, sure: true };
  } catch {
    return null;
  }
}
export function remember(quality: string, { res, slow }: Level, now = Date.now()) {
  try {
    const old = JSON.parse(localStorage.getItem(key) ?? 'null'),
      // Playing every day must not put the weekly trial off for ever.
      at = old?.quality === quality && now - old.at < week ? old.at : now;
    localStorage.setItem(key, JSON.stringify({ quality, res, slow, at }));
  } catch {
    // Without storage it is measured every time.
  }
}

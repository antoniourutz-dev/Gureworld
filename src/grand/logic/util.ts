import type { AppLanguage } from '../../types/world';
export type Text = Record<AppLanguage, string>;
export const tx = (es: string, eu: string, en: string): Text => ({ es, eu, en });
export type Rng = () => number;
/** Small seeded generator, so tests can replay any round. */
export function seeded(seed: number): Rng {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = <T>(r: Rng, list: readonly T[]) => list[Math.floor(r() * list.length)];
export function shuffle<T>(r: Rng, list: readonly T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/** Put earlier mistakes first, then fill with fresh material. */
export function recallFirst<T>(r: Rng, all: readonly T[], key: (t: T) => string, misses: string[], n: number) {
  const due = shuffle(r, all.filter((x) => misses.includes(key(x)))).slice(0, Math.ceil(n / 2));
  return [...due, ...shuffle(r, all.filter((x) => !due.includes(x)))].slice(0, n);
}

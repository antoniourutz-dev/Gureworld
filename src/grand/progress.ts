import type { SavedGameState } from '../types/world';

export const grandIds = ['ku', 'doinu', 'bira', 'zientzia', 'natura', 'historia', 'arte', 'english'] as const;
export type GrandId = (typeof grandIds)[number];
export type Level = 0 | 1 | 2;
export interface Grand {
  /** Best stars for each of the three levels. */
  stars: Partial<Record<GrandId, [number, number, number]>>;
  /** What went wrong lately, newest last. The next round starts from here. */
  misses: Partial<Record<GrandId, string[]>>;
  post: { delivered: number; best: number; stamps: string[]; misses: string[] };
}
const int = (x: unknown, max: number) => (typeof x === 'number' && Number.isInteger(x) && x >= 0 ? Math.min(x, max) : 0);
const words = (x: unknown, n: number) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string' && v.length < 40).slice(-n) : []);

export function restoreGrand(raw?: Partial<Grand>): Grand {
  const g: Grand = { stars: {}, misses: {}, post: { delivered: 0, best: 0, stamps: [], misses: [] } };
  for (const id of grandIds) {
    const s = raw?.stars?.[id];
    if (Array.isArray(s)) g.stars[id] = [int(s[0], 3), int(s[1], 3), int(s[2], 3)];
    const m = words(raw?.misses?.[id], 8);
    if (m.length) g.misses[id] = m;
  }
  g.post = {
    delivered: int(raw?.post?.delivered, 99999),
    best: int(raw?.post?.best, 9999),
    stamps: [...new Set(words(raw?.post?.stamps, 40))],
    misses: words(raw?.post?.misses, 8),
  };
  return g;
}
export const starsOf = (g: Grand, id: GrandId) => g.stars[id] ?? [0, 0, 0];
export const starSum = (g: Grand, id: GrandId) => starsOf(g, id).reduce((a, b) => a + b, 0);
export const allStars = (g: Grand) => grandIds.reduce((n, id) => n + starSum(g, id), 0);
/** Each level opens once the one before has a star. */
export const levelOpen = (g: Grand, id: GrandId, l: Level) => l === 0 || starsOf(g, id)[l - 1] > 0;

export interface Result {
  id: GrandId;
  level: Level;
  stars: number;
  /** Keys that failed, and keys that were solved cleanly. */
  missed: string[];
  solved: string[];
}
/** Only improvement pays, so replaying is for fun and practice. */
export function scoreGrand(p: SavedGameState['pedagogical'], r: Result) {
  const g = p.grand;
  const old = starsOf(g, r.id);
  const gain = Math.max(0, r.stars - old[r.level]);
  const stars: [number, number, number] = [...old];
  stars[r.level] = Math.max(old[r.level], r.stars);
  const misses = [...(g.misses[r.id] ?? []).filter((k) => !r.solved.includes(k) && !r.missed.includes(k)), ...new Set(r.missed)].slice(-8);
  const xp = gain * 30 + (r.stars ? 10 : 5),
    coins = gain * 12;
  return {
    xp,
    coins,
    gain,
    next: {
      ...p,
      totalPoints: p.totalPoints + xp,
      coins: p.coins + coins,
      grand: { ...g, stars: { ...g.stars, [r.id]: stars }, misses: { ...g.misses, [r.id]: misses } },
    },
  };
}

export interface PostResult {
  score: number;
  stamps: string[];
  missed: string[];
  solved: string[];
}
export function scorePost(p: SavedGameState['pedagogical'], r: PostResult) {
  const g = p.grand,
    fresh = r.stamps.filter((s) => !g.post.stamps.includes(s)).length;
  const xp = r.stamps.length * 12 + fresh * 20,
    coins = Math.round(r.score / 12);
  return {
    xp,
    coins,
    fresh,
    record: r.score > g.post.best,
    next: {
      ...p,
      totalPoints: p.totalPoints + xp,
      coins: p.coins + coins,
      grand: {
        ...g,
        post: {
          delivered: g.post.delivered + r.stamps.length,
          best: Math.max(g.post.best, r.score),
          stamps: [...new Set([...g.post.stamps, ...r.stamps])],
          misses: [...g.post.misses.filter((k) => !r.solved.includes(k) && !r.missed.includes(k)), ...new Set(r.missed)].slice(-8),
        },
      },
    },
  };
}

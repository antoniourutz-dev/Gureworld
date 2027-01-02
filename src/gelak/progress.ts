import { gelaIds, roomCount, type GelaId, type RoomNo } from './plan';

export interface GelakProgress {
  /** Stars of each room. None: not passed yet. */
  stars: Record<GelaId, number[]>;
  /** What was missed, to bring it back. */
  misses: Partial<Record<GelaId, string[]>>;
}
export const initialGelak = (): GelakProgress => ({ stars: Object.fromEntries(gelaIds.map((id) => [id, Array<number>(roomCount).fill(0)])) as GelakProgress['stars'], misses: {} });
/** Cleans what comes from a save, old or broken. A room counts only if the ones before it are passed. */
export function restoreGelak(raw: unknown): GelakProgress {
  const out = initialGelak();
  const from = (raw && typeof raw === 'object' ? raw : {}) as { stars?: Record<string, unknown>; misses?: Record<string, unknown> };
  for (const id of gelaIds) {
    const list = from.stars?.[id];
    if (Array.isArray(list))
      for (let i = 0; i < roomCount; i++) {
        const n = Math.floor(Number(list[i]));
        if (!(n >= 1)) break;
        out.stars[id][i] = Math.min(3, n);
      }
    const m = from.misses?.[id];
    if (Array.isArray(m)) out.misses[id] = m.filter((x): x is string => typeof x === 'string' && x.length < 60).slice(-12);
  }
  return out;
}
export const passed = (p: GelakProgress | undefined, id: GelaId) => (p?.stars?.[id] ?? []).filter((n) => n > 0).length;
/** The first room is always open; the rest, once the one before is passed. */
export const isOpen = (p: GelakProgress | undefined, id: GelaId, room: number) => room <= passed(p, id);
export function scoreGela(p: GelakProgress | undefined, id: GelaId, room: RoomNo, stars: number, missed: string[], solved: string[]): { next: GelakProgress; first: boolean; xp: number } {
  const next = restoreGelak(p);
  if (!isOpen(next, id, room)) return { next, first: false, xp: 0 };
  const before = next.stars[id][room],
    now = Math.max(1, Math.min(3, Math.round(stars)));
  next.stars[id][room] = Math.max(before, now);
  next.misses[id] = [...new Set([...(next.misses[id] ?? []).filter((m) => !solved.includes(m)), ...missed])].slice(-12);
  return { next, first: !before, xp: before ? 5 * Math.max(0, now - before) + 3 : 20 + room * 10 + now * 5 };
}
type Learning = { gelak: GelakProgress; totalPoints: number; coins: number };
/** What a finished room leaves in the pupil's progress. */
export function passRoom<P extends Learning>(p: P, id: GelaId, room: RoomNo, stars: number, missed: string[], solved: string[]) {
  const out = scoreGela(p.gelak, id, room, stars, missed, solved),
    coins = out.first ? 12 + room * 4 : 0;
  return { xp: out.xp, coins, first: out.first, next: { ...p, gelak: out.next, totalPoints: p.totalPoints + out.xp, coins: p.coins + coins } };
}

import type { SavedGameState } from '../types/world';
import { phraseKey, spots, type Level, type SpotId } from './talks';

export interface French {
  /** Best stars of each conversation, as `spot.level`. */
  talks: Record<string, number>;
  /** Sentences said out loud, as `spot.level.line`. */
  said: string[];
}
const all = spots.flatMap((s) => [0, 1, 2].flatMap((l) => [0, 1, 2].map((i) => phraseKey(s, l, i))));
export function restoreFrench(raw?: Partial<French>): French {
  return {
    talks: Object.fromEntries(spots.flatMap((s) => [0, 1, 2].flatMap((l) => { const n = raw?.talks?.[`${s}.${l}`]; return Number.isInteger(n) && n! > 0 && n! < 4 ? [[`${s}.${l}`, n!]] : []; }))),
    said: Array.isArray(raw?.said) ? all.filter((k) => raw.said!.includes(k)) : [],
  };
}
type P = SavedGameState['pedagogical'];
export const talkOpen = (f: French, s: SpotId, l: Level) => l === 0 || (f.talks[`${s}.${l - 1}`] ?? 0) > 0;
/** Sentences used in finished conversations: that is what the map counts. */
export const phrases = (f: French) => Object.keys(f.talks).length * 3;
export const saidAt = (f: French, s: SpotId) => f.said.filter((k) => k.startsWith(s + '.')).length;
export function scoreTalk(p: P, s: SpotId, l: Level, stars: number) {
  const key = `${s}.${l}`,
    gain = Math.max(0, stars - (p.french.talks[key] ?? 0)),
    xp = gain * (20 + l * 10) + 4,
    coins = gain * (6 + l * 2);
  return { xp, coins, gain, next: { ...p, totalPoints: p.totalPoints + xp, coins: p.coins + coins, french: gain ? { ...p.french, talks: { ...p.french.talks, [key]: stars } } : p.french } };
}
export function scoreSaid(p: P, key: string) {
  if (p.french.said.includes(key) || !all.includes(key)) return { fresh: false, next: p };
  return { fresh: true, next: { ...p, totalPoints: p.totalPoints + 12, coins: p.coins + 3, french: { ...p.french, said: [...p.french.said, key] } } };
}

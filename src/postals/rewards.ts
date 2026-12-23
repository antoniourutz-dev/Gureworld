import type { SavedGameState } from '../types/world';

export type PostalRewardKind = 'save' | 'export';

export interface PostalRewardOutcome {
  nextState: SavedGameState;
  xpAwarded: number;
  coinsAwarded: number;
  unlockedArtist: boolean;
  unlockedMaster: boolean;
}

const RICH_EXPORT_FORMATS = new Set(['gif', 'webm', 'mp4', 'pdf']);

/**
 * Pure progression helper for saving or exporting postcards in Taller de Postales.
 * Zero heavy dependencies so both 2D ValleyMap (main.tsx) and 3D World (App.tsx)
 * can invoke it without pulling Konva into the entry bundle.
 */
export function applyPostalReward(
  prev: SavedGameState,
  kind: PostalRewardKind,
  format?: string
): PostalRewardOutcome {
  const prevCreated = prev.narrative.postalsCreated ?? 0;
  const prevExported = prev.narrative.postalsExported ?? 0;

  const nextCreated = kind === 'save' ? prevCreated + 1 : prevCreated;
  const nextExported = kind === 'export' ? prevExported + 1 : prevExported;
  const totalWorks = nextCreated + nextExported;

  const hadArtist = prev.pedagogical.earnedBadges.includes('postal_artist');
  const hadMaster = prev.pedagogical.earnedBadges.includes('postal_master');

  const unlockArtist = !hadArtist;
  const qualifiesMaster =
    (kind === 'export' && Boolean(format && RICH_EXPORT_FORMATS.has(format))) ||
    totalWorks >= 3;
  const unlockMaster = qualifiesMaster && !hadMaster;

  const baseXp = kind === 'export' ? 40 : 30;
  const baseCoins = kind === 'export' ? 25 : 20;
  const bonusXp = (unlockArtist ? 65 : 0) + (unlockMaster ? 110 : 0);
  const xpAwarded = baseXp + bonusXp;
  const coinsAwarded = baseCoins + (unlockMaster ? 35 : 0);

  const nextBadges = [...prev.pedagogical.earnedBadges];
  if (unlockArtist) nextBadges.push('postal_artist');
  if (unlockMaster) nextBadges.push('postal_master');

  return {
    xpAwarded,
    coinsAwarded,
    unlockedArtist: unlockArtist,
    unlockedMaster: unlockMaster,
    nextState: {
      ...prev,
      narrative: {
        ...prev.narrative,
        postalsCreated: nextCreated,
        postalsExported: nextExported,
      },
      pedagogical: {
        ...prev.pedagogical,
        totalPoints: prev.pedagogical.totalPoints + xpAwarded,
        coins: (prev.pedagogical.coins ?? 0) + coinsAwarded,
        earnedBadges: nextBadges,
      },
    },
  };
}

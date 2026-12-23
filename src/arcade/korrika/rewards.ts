import { earnedXp, type RunStats } from './game/rules';
import type { GuardianId } from './game/guardians';

export interface KorrikaRunSummary {
  guardianId: GuardianId;
  score: number;
  distance: number;
  solvedCount: number;
  attemptedCount: number;
  maxStreak: number;
  bossesDefeated: number;
  xpEarned: number;
  coinsEarned: number;
}

/**
 * Translates a completed Korrika World run into balanced Gureworld progression
 * rewards (30-level XP curve + IkasiGune Denda coins + badge triggers).
 */
export function computeKorrikaGureworldRewards(
  guardianId: GuardianId,
  stats: RunStats,
): KorrikaRunSummary {
  const score = Math.max(0, Math.round(stats.score));
  const distance = Math.max(0, Math.round(stats.distance));
  const rawXp = earnedXp(stats);
  const hasProgress = score > 0 || stats.solvedCount > 0 || distance >= 12;
  const xpEarned = hasProgress ? Math.max(15, Math.min(350, Math.round(rawXp))) : 0;
  const coinsEarned = hasProgress
    ? Math.max(
        5,
        Math.min(
          140,
          Math.round(stats.coins * 0.8 + stats.solvedCount * 4 + stats.bossesDefeated * 20),
        ),
      )
    : 0;

  return {
    guardianId,
    score,
    distance,
    solvedCount: stats.solvedCount,
    attemptedCount: stats.attemptedCount,
    maxStreak: stats.maxStreak,
    bossesDefeated: stats.bossesDefeated,
    xpEarned,
    coinsEarned,
  };
}

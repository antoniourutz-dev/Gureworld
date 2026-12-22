import type { WorldId, SavedGameState } from '../types/world';
import { TREASURE_CHESTS } from '../systems/CollisionSystem';
import { mission, matches } from './tasks';
import { currentStreak, dateKey, studyDay } from '../valley/learning';

const locks: Record<string, WorldId> = {
  chest_plaza_east: 'ku',
  chest_sonora_oak: 'doinu',
  chest_jolas_deck: 'arte',
  chest_river_bank: 'natura',
  chest_arena_edge: 'bira',
  chest_arcade_plaza: 'zientzia',
  chest_historia_arch: 'historia',
};
export const subjectOf = (i: number) => locks[TREASURE_CHESTS[i]?.id];
export function openCache(s: SavedGameState, i: number, answer: number[], day = studyDay()) {
  const chest = TREASURE_CHESTS[i],
    id = subjectOf(i);
  const p = s.pedagogical,
    n = s.narrative;
  if (!chest || !id || n.collectedChests.includes(chest.id) || !matches(mission(id, 0, 2, 'es'), answer))
    return s;
  const collectedChests = [...n.collectedChests, chest.id];
  const badge = collectedChests.length >= 3 && !p.earnedBadges.includes('treasure_finder');
  return {
    ...s,
    narrative: { ...n, collectedChests },
    pedagogical: {
      ...p,
      coins: p.coins + chest.coins,
      totalPoints: p.totalPoints + chest.xp + (badge ? 80 : 0),
      studyStreakDays: p.lastStudyDate === dateKey(day) ? p.studyStreakDays : currentStreak(p, day) + 1,
      lastStudyDate: dateKey(day),
      earnedBadges: badge ? [...p.earnedBadges, 'treasure_finder'] : p.earnedBadges,
    },
  };
}

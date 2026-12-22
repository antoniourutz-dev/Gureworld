import type { PedagogicalProgress, WorldId } from '../types/world';
import { currentStreak, dateKey, studyDay } from '../valley/learning';
import type { StudioProgress } from '../play/model';
import { matches, mission } from './tasks';

export const coast: WorldId[] = ['ku', 'zientzia', 'natura', 'bira', 'doinu', 'historia', 'arte'];
export const levels = [0, 1, 2];
export const keyFor = (id: WorldId, level: number) => id + '-' + level;
export type RecordEntry = {
  solved: number; // completed checks, including scheduled recalls
  errors: number;
  helped: boolean;
  firstAlone: boolean;
  lastAlone: boolean;
  due: number;
  retained: number;
};
export type Beacon = { log: Record<string, RecordEntry>; lit: boolean };
const empty = (): RecordEntry => ({
  solved: 0,
  errors: 0,
  helped: false,
  firstAlone: false,
  lastAlone: false,
  due: 0,
  retained: 0,
});
export const entry = (b: Beacon, id: WorldId, level: number) => b.log[keyFor(id, level)] ?? empty();
// Reserve the next variant for delayed recall, even if the learner asks for a worked example today.
export const taskRound = (e: RecordEntry, today = studyDay()) => e.solved + (e.due > today ? 1 : 0);
export const fragments = (b: Beacon, id: WorldId) => levels.filter((l) => entry(b, id, l).solved > 0).length;
export const treasures = (b: Beacon) => coast.filter((id) => fragments(b, id) === 3);
export const unlocked = (studio: StudioProgress, id: WorldId, level: number) =>
  !!((studio.badges[id] ?? 0) & (1 << level));
export function restoreBeacon(raw?: Beacon, studio?: StudioProgress): Beacon {
  const b: Beacon = { log: {}, lit: false };
  if (!raw?.log || !studio) return b;
  for (const id of coast)
    for (const l of levels) {
      const key = keyFor(id, l),
        v = raw.log[key];
      if (!v || !unlocked(studio, id, l)) continue;
      if (
        ![v.solved, v.errors, v.due, v.retained].every((n) => Number.isSafeInteger(n) && n >= 0) ||
        ![v.helped, v.firstAlone, v.lastAlone].every((x) => typeof x === 'boolean') ||
        v.due > 10000000 ||
        (v.solved === 0 && (v.due || v.firstAlone || v.lastAlone)) ||
        (v.solved > 0 && !v.due) ||
        v.retained > Math.max(0, v.solved - 1) ||
        (v.retained && !v.lastAlone)
      )
        continue;
      b.log[key] = {
        solved: v.solved,
        errors: v.errors,
        due: v.due,
        retained: v.retained,
        helped: v.helped || v.errors > 0,
        firstAlone: v.firstAlone,
        lastAlone: v.lastAlone,
      };
    }
  b.lit = raw.lit === true && treasures(b).length === coast.length;
  return b;
}
export function itinerary(p: PedagogicalProgress, today = studyDay(), limit?: WorldId) {
  const list = (limit ? [limit] : coast).flatMap((id) =>
    levels.map((level) => {
      const e = entry(p.beacon, id, level),
        open = unlocked(p.studio, id, level);
      const due = e.solved > 0 && e.due <= today;
      // Prioritise supported work, then due recall, unfinished applications, then a new game.
      const score = due
        ? e.lastAlone
          ? 1
          : 0
        : e.solved
          ? 6
          : open
            ? e.helped
              ? 2
              : 3
            : fragments(p.beacon, id)
              ? 4
              : 5;
      return { id, level, e, due, open, score };
    }),
  );
  return list.sort((a, b) => a.score - b.score || a.e.due - b.e.due);
}
export function recordAnswer(
  p: PedagogicalProgress,
  id: WorldId,
  level: number,
  round: number,
  answer: number[] | null,
  today = studyDay(),
): PedagogicalProgress {
  if (!coast.includes(id) || !levels.includes(level) || !unlocked(p.studio, id, level)) return p;
  const b = p.beacon,
    old = entry(b, id, level);
  // Voluntary practice before the due date never replaces evidence or postpones recall.
  if (old.solved !== round || old.due > today) return p;
  const correct = answer !== null && matches(mission(id, level, round, 'es'), answer);
  const alone = !old.helped;
  const retained = alone && old.solved ? old.retained + 1 : 0;
  const e: RecordEntry = correct
    ? {
        solved: old.solved + 1,
        errors: 0,
        helped: false,
        firstAlone: old.solved ? old.firstAlone : alone,
        lastAlone: alone,
        retained,
        due: today + (!alone ? 1 : !retained ? 3 : retained === 1 ? 7 : 14),
      }
    : { ...old, errors: old.errors + (answer === null ? 0 : 1), helped: true };
  const beacon = { ...b, log: { ...b.log, [keyFor(id, level)]: e } };
  if (!correct) return { ...p, beacon };
  const first = !old.solved,
    bonus = first && fragments(beacon, id) === 3;
  return {
    ...p,
    beacon,
    totalPoints: p.totalPoints + (first ? 20 : 0) + (bonus ? 30 : 0),
    coins: p.coins + (first ? 5 : 0) + (bonus ? 10 : 0),
    studyStreakDays: p.lastStudyDate === dateKey(today) ? p.studyStreakDays : currentStreak(p, today) + 1,
    lastStudyDate: dateKey(today),
  };
}
// Each recovered component has a number of pulses. The boat expects them in increasing order.
export const signal = [3, 6, 1, 4, 7, 2, 5];
export function lightBeacon(p: PedagogicalProgress, order: number[]): PedagogicalProgress {
  if (
    p.beacon.lit ||
    treasures(p.beacon).length !== coast.length ||
    order.length !== coast.length ||
    !signal.every((_, j) => signal[order[j]] === j + 1)
  )
    return p;
  return {
    ...p,
    beacon: { ...p.beacon, lit: true },
    totalPoints: p.totalPoints + 100,
    coins: p.coins + 30,
    earnedBadges: p.earnedBadges.includes('itsasargi') ? p.earnedBadges : [...p.earnedBadges, 'itsasargi'],
  };
}

import type { WorldId, PedagogicalProgress } from '../types/world';

export const subjects: WorldId[] = ['historia', 'zientzia', 'natura', 'ku', 'bira', 'doinu', 'arte'];
export const levels = 3;
export const dailySize = 5;
export type Stop = { subject: WorldId; level: number; seed: number };
export type Evidence = { due: number; interval: number; independent: boolean };
export interface Journey {
  cleared: string[];
  assisted: string[];
  review: Record<string, Evidence>;
  daily?: { day: number; route: Stop[]; results: boolean[] };
}

export const stopId = ({ subject, level }: Stop) => subject + '-' + level;
const validKeys = subjects.flatMap((subject) => Array.from({ length: levels }, (_, i) => subject + '-' + i));
export function restoreJourney(raw?: Journey): Journey {
  const cleared = Array.isArray(raw?.cleared) ? validKeys.filter((key) => raw.cleared.includes(key)) : [];
  const review: Journey['review'] = {};
  for (const key of validKeys) {
    const item = raw?.review?.[key];
    if (
      item &&
      Number.isInteger(item.due) &&
      Number.isInteger(item.interval) &&
      item.interval >= 1 &&
      item.interval <= 14 &&
      typeof item.independent === 'boolean'
    )
      review[key] = item;
  }
  const daily = raw?.daily;
  const valid =
    daily &&
    Number.isInteger(daily.day) &&
    Array.isArray(daily.results) &&
    daily.results.length <= dailySize &&
    daily.results.every((v) => typeof v === 'boolean') &&
    Array.isArray(daily.route) &&
    daily.route.length === dailySize &&
    daily.route.every(
      (s) =>
        s &&
        subjects.includes(s.subject) &&
        Number.isInteger(s.seed) &&
        s.seed >= 0 &&
        Number.isInteger(s.level) &&
        s.level >= 0 &&
        s.level < levels,
    );
  const assisted = validKeys.filter((key) => Array.isArray(raw?.assisted) && raw.assisted.includes(key));
  return { cleared, review, assisted, daily: valid ? daily : undefined };
}

// Local civil dates, compared as integers to avoid daylight-saving and UTC boundary errors.
export function studyDay(now = new Date()) {
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
}
export function dateKey(day: number) {
  return new Date(day * 86400000).toISOString().slice(0, 10);
}
export function currentStreak(p: PedagogicalProgress, day: number) {
  return p.lastStudyDate === dateKey(day) || p.lastStudyDate === dateKey(day - 1) ? p.studyStreakDays : 0;
}
export function trail(subject: WorldId, seed = 0): Stop[] {
  return Array.from({ length: levels }, (_, level) => ({ subject, level, seed }));
}
export function lights(journey: Journey, subject: WorldId) {
  return trail(subject).filter((s) => journey.cleared.includes(stopId(s))).length;
}

export function dailyPlan(journey: Journey, day: number) {
  if (journey.daily?.day === day) return journey.daily;
  const stops = subjects.map((_, i) => {
    const subject = subjects[(day + i) % subjects.length];
    const options = trail(subject, day);
    const due = options
      .filter((s) => journey.review[stopId(s)]?.due <= day)
      .sort((a, b) => {
        const first = journey.review[stopId(a)];
        const second = journey.review[stopId(b)];
        return Number(first.independent) - Number(second.independent) || first.due - second.due;
      })[0];
    const next = options.find((s) => !journey.review[stopId(s)]);
    const task = due ?? next ?? options[(day + subjects.indexOf(subject)) % levels];
    const evidence = due && journey.review[stopId(due)];
    return { task, priority: evidence ? (evidence.independent ? 1 : 0) : 2, due: evidence?.due ?? day };
  });
  const route = stops
    .sort((a, b) => a.priority - b.priority || a.due - b.due)
    .slice(0, dailySize)
    .map((s) => s.task);
  return { day, route, results: [] as boolean[] };
}

export interface Solution {
  stop: Stop;
  independent: boolean;
  day: number;
  dailyIndex?: number;
}

// The same reducer is used in the map, the 3D city and the reward preview.
export function solve(p: PedagogicalProgress, solution: Solution): PedagogicalProgress {
  const { stop, day, dailyIndex } = solution;
  const key = stopId(stop);
  const journey = { ...p.journey };
  const independent = solution.independent && !journey.assisted.includes(key);
  const previous = journey.review[key];
  journey.assisted = journey.assisted.filter((item) => item !== key);
  const next = { ...p, journey };
  let xp = 0,
    coins = 0;
  if (dailyIndex !== undefined) {
    const plan = dailyPlan(journey, day);
    if (
      plan.results.length !== dailyIndex ||
      !plan.route[dailyIndex] ||
      stopId(plan.route[dailyIndex]) !== key
    )
      return p;
    const results = [...plan.results, independent];
    journey.daily = { ...plan, results };
    if (results.length === dailySize) {
      const correct = results.filter(Boolean).length;
      next.dailyBlitzCompletedCount++;
      next.bestBlitzScore = Math.max(p.bestBlitzScore, Math.round((100 * correct) / dailySize));
      coins = 35;
      xp = 25 * correct + 25;
      if (correct >= 3 && !p.earnedBadges.includes('blitz_champion')) {
        next.earnedBadges = [...p.earnedBadges, 'blitz_champion'];
        xp += 60;
      }
    }
  } else if (!journey.cleared.includes(key)) {
    journey.cleared = [...journey.cleared, key];
    xp = 15;
    coins = 5;
    if (journey.cleared.length === validKeys.length && !p.earnedBadges.includes('valley_keeper')) {
      next.earnedBadges = [...p.earnedBadges, 'valley_keeper'];
      xp += 100;
    }
  }
  // An immediate repeat after help is practice, not evidence of retention.
  // A first workshop has its own recall interval, even after an introductory daily puzzle.
  const firstWorkshop = dailyIndex === undefined && !p.journey.cleared.includes(key);
  const interval = !independent
    ? 1
    : previous && !firstWorkshop
      ? Math.min(14, previous.interval * 2 + 1)
      : 3;
  if (firstWorkshop || !previous || !independent || previous.due <= day) {
    journey.review = { ...journey.review, [key]: { due: day + interval, interval, independent } };
  }
  if (p.lastStudyDate !== dateKey(day)) {
    next.studyStreakDays = currentStreak(p, day) + 1;
    next.lastStudyDate = dateKey(day);
  }
  next.totalPoints += xp;
  next.coins += coins;
  return next;
}

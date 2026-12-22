import type { WorldId, AppLanguage, PedagogicalProgress } from '../types/world';
import { currentStreak, dateKey, studyDay } from '../valley/learning';
import { names, translator } from '../valley/puzzles';
import { coast } from '../beacon/progress';

export const ports = ['cafe', 'route', 'radio'] as const;
export type Port = (typeof ports)[number];
export type LabId = WorldId | Port;
export const isPort = (id: LabId): id is Port => ports.some((p) => p === id);
export const labs: LabId[] = [...coast, ...ports];
export const levels = [0, 1, 2];
export const titles = (lang: AppLanguage) => ({
  ...names(lang),
  cafe: 'Harbour Café',
  route: 'Town Trail',
  radio: 'Radio Pip',
});
export const labName = (lang: AppLanguage) => translator(lang)('Laboratorio 3D', '3D laborategia', '3D lab');
export type Evidence = {
  wins: number;
  help: boolean;
  solo: boolean;
  recall: number;
  due: number;
  draft?: number[];
};
export type LabBook = Partial<Record<LabId, Evidence[]>>;
const empty = (): Evidence => ({ wins: 0, help: false, solo: false, recall: 0, due: 0 });
export const evidence = (book: LabBook, id: LabId, l: number) => book[id]?.[l] ?? empty();
export const stars = (b: LabBook, id: LabId) => levels.filter((l) => evidence(b, id, l).wins > 0).length;
export const medals = (b: LabBook) => labs.filter((id) => stars(b, id) === 3);
export const portStars = (b: LabBook) => ports.reduce((s, id) => s + stars(b, id), 0);
export const labRound = (e: Evidence, day: number) => e.wins + (e.due > day ? 1 : 0);
export function plan(b: LabBook, day = studyDay(), ids = labs) {
  return ids
    .flatMap((id) =>
      levels.map((l) => {
        const e = evidence(b, id, l);
        const due = e.wins > 0 && e.due <= day;
        return {
          id,
          l,
          e,
          due,
          order: due ? (e.solo ? 1 : 0) : e.wins ? 5 : e.help ? 2 : stars(b, id) ? 3 : 4,
        };
      }),
    )
    .sort((a, b) => a.order - b.order || a.e.due - b.e.due);
}
export function readLabs(raw?: LabBook): LabBook {
  const b: LabBook = {};
  for (const id of labs)
    if (Array.isArray(raw?.[id])) {
      b[id] = levels.map((l) => {
        const e = raw![id]![l];
        if (
          !e ||
          ![e.wins, e.due, e.recall].every((n) => Number.isSafeInteger(n) && n >= 0 && n < 1e7) ||
          !e.wins !== !e.due ||
          e.recall > Math.max(0, e.wins - 1) ||
          typeof e.solo !== 'boolean' ||
          typeof e.help !== 'boolean' ||
          (e.recall && !e.solo)
        )
          return empty();
        const draft =
          !isPort(id) &&
          e.wins &&
          Array.isArray(e.draft) &&
          e.draft.length <= 8 &&
          e.draft.every((x) => Number.isInteger(x) && x >= 0 && x <= 16)
            ? e.draft
            : undefined;
        return {
          wins: e.wins,
          due: e.due,
          solo: e.solo,
          help: e.help,
          recall: e.recall,
          ...(draft ? { draft } : {}),
        };
      });
    }
  return b;
}
// Only numeric configurations are kept. Voice, transcripts and written replies are ephemeral.
export function mark(
  p: PedagogicalProgress,
  id: LabId,
  l: number,
  round: number,
  success: boolean,
  day = studyDay(),
  draft?: number[],
) {
  if (!labs.includes(id) || !levels.includes(l)) return p;
  const b = p.labs,
    e = evidence(b, id, l);
  if (e.wins !== round || e.due > day || (!success && e.help)) return p;
  const recall = !e.help && e.wins ? e.recall + 1 : 0;
  const next: Evidence = success
    ? {
        wins: e.wins + 1,
        solo: !e.help,
        help: false,
        recall,
        due: day + (e.help ? 1 : !recall ? 3 : recall === 1 ? 7 : 14),
        ...(!isPort(id) && draft ? { draft: [...draft] } : {}),
      }
    : { ...e, help: true };
  const book = { ...b, [id]: levels.map((j) => (j === l ? next : evidence(b, id, j))) };
  if (!success) return { ...p, labs: book };
  const reward = e.wins ? 0 : 25;
  const badge = portStars(book) === 9 ? 'harbour_voice' : '';
  const all = medals(book).length === labs.length;
  return {
    ...p,
    labs: book,
    totalPoints: p.totalPoints + reward,
    coins: p.coins + (reward ? 5 : 0),
    earnedBadges: [
      ...new Set([...p.earnedBadges, ...(badge ? [badge] : []), ...(all ? ['lab_explorer'] : [])]),
    ],
    studyStreakDays: p.lastStudyDate === dateKey(day) ? p.studyStreakDays : currentStreak(p, day) + 1,
    lastStudyDate: dateKey(day),
  };
}

import type { PedagogicalProgress as Progress } from '../types/world';
import { evidence, stars, ports, type LabBook, type LabId, type Port, levels } from '../labs/progress';
import { studyDay, lights, currentStreak, dateKey } from '../valley/learning';
import { lines, passed, metric, isGrade, passMark, type Grade } from '../../shared/voice';

export const islands = ['ku', 'natura', 'bira', 'historia', 'arte', 'doinu', 'zientzia', 'english'] as const;
export type Island = (typeof islands)[number];
export const isIsland = (id: string): id is Island => islands.some((i) => i === id);
export const pairs: [Island, Island][] = islands.map((id, i) => [id, islands[(i + 1) % islands.length]]);
export const namesakes = ['Muxu', 'Garo', 'Hodei', 'Buztan', 'Tinta', 'Kili', 'Orbita', 'Bits'];
export const colours = [
  '#ff9951',
  '#69d77a',
  '#35ccc0',
  '#e79e65',
  '#fa72ab',
  '#ab92ff',
  '#69aeff',
  '#4dd9f6',
];
export const signal = 'ITSASOAK';
export type Voyage = {
  chapter: number;
  steps: Island[];
  misses: number;
  friend: Island | null;
  ending: 'dawn' | 'stars' | null;
  // Only passing scores and a bounded retry count, never voice data or transcriptions.
  voice: { best: number; retries: number }[];
};
const count = (v: unknown, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max;
export function restoreVoyage(v?: Voyage, labs?: LabBook): Voyage {
  const chapter = count(v?.chapter, islands.length) ? v!.chapter : 0;
  const voice = lines.map((_, i) => {
    const s = v?.voice?.[i];
    return {
      best: metric(s?.best) && s!.best >= passMark ? s!.best : 0,
      retries: count(s?.retries, 99) ? s!.retries : 0,
    };
  });
  const englishPort: Port = chapter === 6 ? 'radio' : 'route';
  const steps = (pairs[chapter] ?? []).filter(
    (id) =>
      Array.isArray(v?.steps) &&
      v.steps.includes(id) &&
      (id !== 'english' ||
        voice
          .slice(chapter === 6 ? 18 : 9, chapter === 6 ? 27 : 18)
          .some((_, j, a) => j % 3 === 0 && a.slice(j, j + 3).every((x) => x.best)) ||
        (!!labs && levels.some((l) => evidence(labs, englishPort, l).wins > 0))),
  );
  return {
    chapter,
    steps,
    voice,
    misses: steps.length === 2 && count(v?.misses, 99) ? v!.misses : 0,
    friend: v?.friend && islands.slice(0, chapter).includes(v.friend) ? v.friend : null,
    ending: chapter === islands.length && (v?.ending === 'dawn' || v?.ending === 'stars') ? v.ending : null,
  };
}
export const voiceStart = (id: Port, l: number) => 9 * ports.indexOf(id) + 3 * l;
export const voiceWins = (v: Voyage, id: Port, l: number) =>
  v.voice.slice(voiceStart(id, l), voiceStart(id, l) + 3).filter((s) => s.best).length;
export const spoken = (v: Voyage) => v.voice.filter((s) => s.best > 0).length;
export const voiceCleared = (v: Voyage) =>
  ports.reduce((n, id) => n + levels.filter((l) => voiceWins(v, id, l) === 3).length, 0);
function reward(p: Progress, n: number, day = studyDay()) {
  return {
    ...p,
    totalPoints: p.totalPoints + n,
    coins: p.coins + n / 5,
    studyStreakDays: p.lastStudyDate === dateKey(day) ? p.studyStreakDays : currentStreak(p, day) + 1,
    lastStudyDate: dateKey(day),
  };
}
export function recordSpeech(p: Progress, i: number, result: Grade) {
  const v = p.voyage,
    row = v.voice[i];
  if (!row || !Number.isInteger(i) || !isGrade(result)) return p;
  const clear = passed(result);
  const voice = v.voice.slice();
  voice[i] = clear
    ? { ...row, best: Math.max(row.best, result.score) }
    : { ...row, retries: Math.min(row.retries + 1, 99) };
  const next = { ...v, voice };
  const q = { ...p, voyage: next };
  if (!clear || row.best) return q;
  const bonus = reward(q, 10);
  if (spoken(next) === lines.length) bonus.earnedBadges = [...new Set([...bonus.earnedBadges, 'pip_echo'])];
  return bonus;
}
// Each district can develop independently, even before its chapter.
export function growth(p: Progress, id: Island) {
  const home = islands.indexOf(id) < p.voyage.chapter;
  if (id === 'english') {
    const total = ports.reduce((s, k) => s + stars(p.labs, k), 0);
    return (
      Number(!!(total || spoken(p.voyage))) +
      Number(total >= 3 || voiceCleared(p.voyage) >= 1) +
      Number(home || voiceCleared(p.voyage) >= 3)
    );
  }
  const lab = stars(p.labs, id),
    lessons = lights(p.journey, id);
  const games = levels.filter((l) => (p.studio.badges[id] ?? 0) & (1 << l)).length;
  const skill = lab + games + lessons;
  return Number(skill > 0) + Number(skill >= 2 || home) + Number(skill >= 5 || (home && skill >= 2));
}
export type Assignment = {
  subject: Island;
  id: LabId;
  l: number;
  reason: 'retry' | 'advance' | 'review' | 'start' | 'support' | 'master';
  priority: number;
};
export function tutor(p: Progress, day = studyDay()): Assignment[] {
  const v = p.voyage;
  return (pairs[v.chapter] ?? [])
    .filter((subject) => !v.steps.includes(subject))
    .map((subject): Assignment => {
      if (subject === 'english') {
        const id: Port = v.chapter === 6 ? 'radio' : 'route';
        const next = levels
          .map((l) => {
            const row = v.voice.slice(voiceStart(id, l), voiceStart(id, l) + 3);
            return {
              l,
              tries: row.some((x) => x.retries && !x.best),
              partial: row.some((x) => x.best),
              done: row.every((x) => x.best),
            };
          })
          .filter((x) => !x.done)
          .sort((a, b) => Number(b.tries) - Number(a.tries) || Number(b.partial) - Number(a.partial))[0];
        const retry = next?.tries || next?.partial;
        return {
          id,
          subject,
          l: next?.l ?? 2,
          reason: retry ? 'retry' : !next ? 'master' : next.l ? 'advance' : 'start',
          priority: retry ? 0 : 3,
        };
      }
      const rows = levels.map((l) => ({ l, e: evidence(p.labs, subject, l) }));
      const assign = (l: number, reason: Assignment['reason'], priority: number) => ({
        subject,
        id: subject,
        l,
        reason,
        priority,
      });
      const stuck = rows.find((x) => x.e.help);
      if (stuck) return assign(stuck.l, 'retry', 0);
      const due = rows
        .filter((x) => x.e.wins && x.e.due <= day)
        .sort((a, b) => Number(a.e.solo) - Number(b.e.solo) || a.e.due - b.e.due)[0];
      if (due) return assign(due.l, 'review', 1);
      const weak = rows.find((x) => x.e.wins && !x.e.solo);
      if (weak) return assign(weak.l, 'support', 2);
      const next = rows.find((x) => !x.e.wins);
      if (!next) return assign(2, 'master', 5);
      const trained = lights(p.journey, subject) >= 2 && (p.studio.badges[subject] ?? 0) === 7;
      if (!next.l && trained && !rows[1].e.wins) return assign(1, 'advance', 4);
      return assign(next.l, next.l ? 'advance' : 'start', 3);
    })
    .sort((a, b) => a.priority - b.priority);
}
export function arrive(p: Progress, task: Assignment, allowConversationFallback = false) {
  const v = p.voyage;
  if (!pairs[v.chapter]?.includes(task.subject) || v.steps.includes(task.subject) || !levels.includes(task.l))
    return p;
  if (task.subject === 'english') {
    const port = v.chapter === 6 ? 'radio' : 'route';
    if (task.id !== port) return p;
    const oralCleared = voiceWins(v, port, task.l) === 3;
    const conversationCleared = allowConversationFallback && evidence(p.labs, port, task.l).wins > 0;
    if (!oralCleared && !conversationCleared) return p;
  } else if (task.subject !== task.id || !evidence(p.labs, task.id, task.l).wins) return p;
  return { ...p, voyage: { ...v, steps: [...v.steps, task.subject] } };
}
export function unlock(p: Progress, n: number, correct: boolean): Progress {
  const v = p.voyage;
  if (v.chapter !== n || !pairs[n] || v.steps.length !== 2) return p;
  if (!correct) return { ...p, voyage: { ...v, misses: Math.min(99, v.misses + 1) } };
  const next = reward(p, 50);
  return {
    ...next,
    voyage: { ...v, chapter: n + 1, friend: islands[n], steps: [], misses: 0 },
    earnedBadges: n === 7 ? [...new Set([...next.earnedBadges, 'island_crew'])] : next.earnedBadges,
  };
}

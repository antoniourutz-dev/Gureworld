import type { PedagogicalProgress } from '../types/world';
import { currentStreak, dateKey, studyDay } from '../valley/learning';

export const stops = ['ku','natura','bira','historia','arte','doinu','zientzia','english','french'] as const;
export type StopId = typeof stops[number];
export type Logbook = Partial<Record<StopId, number>>;
export function restoreMail(raw?: Logbook): Logbook {
  const clean: Logbook = {};
  for (const id of stops) {
    const n=raw?.[id];
    if (n===1 || n===2 || n===3) clean[id]=n;
  }
  return clean;
}
export function delivered(p: PedagogicalProgress,id: StopId) {
  return p.airMail?.[id] ?? 0;
}
export const letters = (p: PedagogicalProgress) => stops.reduce((n,id)=>n+delivered(p,id),0);
export function post(p: PedagogicalProgress,id: StopId,step: number): PedagogicalProgress {
  if (!stops.includes(id) || step!==delivered(p,id) || step>=3) return p;
  const day=studyDay();
  return {
    ...p, airMail:{...p.airMail,[id]:step+1},
    totalPoints:p.totalPoints+10, coins:p.coins+(step===2 ? 5 : 0),
    studyStreakDays:p.lastStudyDate===dateKey(day) ? p.studyStreakDays : currentStreak(p,day)+1,
    lastStudyDate:dateKey(day),
  };
}

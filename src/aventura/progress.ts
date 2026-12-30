import { phraseKeys } from '../gestures/gestures';
import { jauziWorlds } from '../grand/logic/jauzi';
import { tx, type Text } from '../grand/logic/util';
import type { SavedGameState } from '../types/world';
import { ideas, pasts, seas, toys, travels, subjectOf, type LampId, type Subject } from './lamps';

export type Mode = 'story' | 'free' | null;
/** 3 to 6 are years of primary school and 7 is the first of secondary. */
export const grades = [3, 4, 5, 6, 7] as const;
export type Grade = (typeof grades)[number];
export const gradeNames: Record<Grade, Text> = {
  3: tx('3.º Primaria', 'LH 3', 'Age 8–9'),
  4: tx('4.º Primaria', 'LH 4', 'Age 9–10'),
  5: tx('5.º Primaria', 'LH 5', 'Age 10–11'),
  6: tx('6.º Primaria', 'LH 6', 'Age 11–12'),
  7: tx('1.º ESO', 'DBH 1', 'Age 12–13'),
};
export interface Lamp {
  /** How many times in a row it has been remembered, on different days. */
  box: number;
  /** Day number when it starts to dim. */
  due: number;
}
export interface Skill {
  level: number;
  /** Right in a row when positive, wrong in a row when negative. */
  run: number;
}
export interface Aventura {
  mode: Mode;
  grade: Grade | null;
  /** Chapters finished. */
  chapter: number;
  /** Step inside the chapter being played. */
  step: number;
  choices: Record<string, string>;
  lamps: Partial<Record<LampId, Lamp>>;
  skill: Partial<Record<Subject, Skill>>;
  /** Phrases already used with a gesture, as "wave.eu". */
  said: string[];
}
type P = SavedGameState['pedagogical'];
export const lampIds: LampId[] = [...ideas, ...travels, ...seas, ...toys, ...pasts, ...jauziWorlds];
/** Days between one memory and the next. */
export const waits = [1, 3, 7, 30, 60];
export const maxLights = 4;
export const today = (now = new Date()) => Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
const whole = (n: unknown, max: number) => (Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max ? (n as number) : 0);
export function restoreAventura(raw?: Partial<Aventura>): Aventura {
  const lamps: Aventura['lamps'] = {};
  for (const id of lampIds) {
    const l = raw?.lamps?.[id];
    if (l && Number.isInteger(l.due)) lamps[id] = { box: whole(l.box, waits.length - 1), due: l.due };
  }
  const skill: Aventura['skill'] = {};
  for (const id of jauziWorlds) {
    const s = raw?.skill?.[id];
    if (s) skill[id] = { level: whole(s.level, 2), run: Number.isInteger(s.run) ? Math.max(-3, Math.min(3, s.run)) : 0 };
  }
  return {
    mode: raw?.mode === 'story' || raw?.mode === 'free' ? raw.mode : null,
    grade: grades.includes(raw?.grade as Grade) ? (raw!.grade as Grade) : null,
    chapter: whole(raw?.chapter, 9),
    step: whole(raw?.step, 40),
    choices: Object.fromEntries(Object.entries(raw?.choices ?? {}).filter(([k, v]) => k.length < 24 && typeof v === 'string' && v.length < 40)),
    lamps,
    skill,
    said: phraseKeys.filter((k) => Array.isArray(raw?.said) && raw.said.includes(k)),
  };
}
export const baseLevel = (g: Grade | null) => (g === null || g <= 4 ? 0 : g <= 6 ? 1 : 2);
export const levelOf = (a: Aventura, s: Subject) => a.skill[s]?.level ?? baseLevel(a.grade);
/** Three right in a row go up. Two wrong in a row come down. */
export function train(a: Aventura, s: Subject, slips: number): Aventura {
  // One slip on the way to the answer is part of thinking: it does not count for or against.
  if (slips === 1) return a;
  const ok = slips === 0;
  const now = a.skill[s] ?? { level: baseLevel(a.grade), run: 0 };
  let level = now.level,
    run = ok ? Math.max(0, now.run) + 1 : Math.min(0, now.run) - 1;
  if (run >= 3 && level < 2) [level, run] = [level + 1, 0];
  if (run <= -2 && level > 0) [level, run] = [level - 1, 0];
  return { ...a, skill: { ...a.skill, [s]: { level, run: Math.max(-3, Math.min(3, run)) } } };
}
/** Something new has been learnt. A lamp that already exists is left as it is. */
export const light = (a: Aventura, id: LampId, day: number): Aventura => (a.lamps[id] ? a : { ...a, lamps: { ...a.lamps, [id]: { box: 0, due: day + waits[0] } } });
/** Lamps of the worlds where something has been learnt playing freely. */
export function gather(p: P, day: number): Aventura {
  let a = p.aventura;
  const done = (id: Subject) => (id === 'french' ? Object.keys(p.french.talks).length > 0 : (p.grand.stars[id as keyof typeof p.grand.stars] ?? []).some((n) => n > 0)) || (p.grand.stars[('jauzi_' + id) as keyof typeof p.grand.stars] ?? []).some((n) => n > 0);
  for (const id of jauziWorlds) if (!a.lamps[id] && done(id)) a = light(a, id, day);
  return a;
}
export const isDim = (l: Lamp | undefined, day: number) => !!l && l.due <= day;
/** What has to be remembered today, the oldest first, never more than a few. */
export const dim = (a: Aventura, day: number): LampId[] =>
  lampIds
    .filter((id) => isDim(a.lamps[id], day))
    .sort((x, y) => a.lamps[x]!.due - a.lamps[y]!.due)
    .slice(0, maxLights);
export const shining = (a: Aventura, day: number) => lampIds.filter((id) => a.lamps[id] && !isDim(a.lamps[id], day)).length;
export const lampCount = (a: Aventura) => Object.keys(a.lamps).length;
/** The answer to one lamp. Only what is remembered with no slips waits longer next time. */
export function revive(p: P, id: LampId, slips: number, day: number) {
  const clean = slips === 0;
  const a = p.aventura,
    lamp = a.lamps[id];
  if (!lamp || !isDim(lamp, day)) return { xp: 0, coins: 0, next: p };
  const box = clean ? Math.min(waits.length - 1, lamp.box + 1) : 0,
    xp = clean ? 15 : 8,
    coins = clean ? 8 : 4;
  const next = train({ ...a, lamps: { ...a.lamps, [id]: { box, due: day + waits[box] } } }, subjectOf(id), slips);
  return { xp, coins, next: { ...p, totalPoints: p.totalPoints + xp, coins: p.coins + coins, aventura: next } };
}
const change = (p: P, patch: Partial<Aventura>): { next: P } => ({ next: { ...p, aventura: { ...p.aventura, ...patch } } });
export const begin = (p: P, mode: Mode, grade: Grade | null = p.aventura.grade) => change(p, { mode, grade });
export const advance = (p: P, from: number) => (p.aventura.step === from ? change(p, { step: from + 1 }) : { next: p });
export const choose = (p: P, key: string, value: string) => change(p, { choices: { ...p.aventura.choices, [key]: value } });
/** One thing understood inside the story: it lights its lamp and moves the level of its subject. */
export function learn(p: P, id: LampId, slips: number, day: number) {
  const fresh = !p.aventura.lamps[id],
    xp = fresh ? 25 : 0,
    coins = fresh ? (slips ? 8 : 14) : 0;
  return { fresh, xp, coins, next: { ...p, totalPoints: p.totalPoints + xp, coins: p.coins + coins, aventura: light(fresh ? train(p.aventura, subjectOf(id), slips) : p.aventura, id, day) } };
}
/** One go at something that can be played again and again: new things light a lamp, dim ones shine again, and the rest is practice. */
export function practise(p: P, id: LampId, slips: number, day: number) {
  if (!p.aventura.lamps[id]) return { ...learn(p, id, slips, day), kind: 'new' as const };
  if (isDim(p.aventura.lamps[id], day)) return { ...revive(p, id, slips, day), kind: 'back' as const };
  const xp = slips ? 3 : 6,
    coins = slips ? 1 : 3;
  return { xp, coins, kind: 'more' as const, next: { ...p, totalPoints: p.totalPoints + xp, coins: p.coins + coins, aventura: train(p.aventura, subjectOf(id), slips) } };
}
export function finish(p: P, chapter: number) {
  const fresh = p.aventura.chapter < chapter,
    xp = fresh ? 150 : 0,
    coins = fresh ? 90 : 0;
  return { fresh, xp, coins, next: fresh ? { ...p, totalPoints: p.totalPoints + xp, coins: p.coins + coins, aventura: { ...p.aventura, chapter, step: 0 } } : p };
}

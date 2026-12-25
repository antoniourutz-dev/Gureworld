import type { SavedGameState } from '../types/world';
import { bits } from '../sky/progress';
import { machinesOf } from './content';
import { pieces } from './music/pieces';
import type { QuarterId } from './plan';
import { workshopIds, type Level, type WorkshopId } from './logic/ku';
import { canCook, cook, cropIds, crops, dishes, emptyPlot, plotCount, type Basket, type CropId, type Plot } from './logic/natura';

export interface Quarters {
  /** Best stars of each series of problems, as `stand.level`. */
  workshop: Record<string, number>;
  /** Highest floor reached in the tower. */
  tower: number;
  garden: { plots: Plot[]; basket: Basket; picked: Basket; dishes: Record<string, number> };
  /** Pieces listened to the end, and tunes played well: stars by name. */
  music: { heard: string[]; tunes: Record<string, number> };
}
const num = (x: unknown, lo: number, hi: number, or: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : or);
const crop = (x: unknown): CropId | null => ((cropIds as readonly unknown[]).includes(x) ? (x as CropId) : null);
export function restoreQuarters(raw?: Partial<Quarters>): Quarters {
  const g = raw?.garden;
  const counts = (b: unknown): Basket => Object.fromEntries(cropIds.flatMap((c) => { const n = Math.floor(num((b as Basket | undefined)?.[c], 0, 9999, 0)); return n ? [[c, n]] : []; }));
  const levels: [string, number][] = Object.entries(raw?.workshop ?? {}).filter(([k, n]) => { const [id, l] = k.split('.'); return (workshopIds as readonly string[]).includes(id) && ['0', '1', '2'].includes(l) && Number.isInteger(n) && n > 0 && n < 4; });
  return {
    workshop: Object.fromEntries(levels),
    tower: Math.floor(num(raw?.tower, 0, 999, 0)),
    garden: {
      plots: Array.from({ length: plotCount }, (_, i) => {
        const p = g?.plots?.[i];
        if (!p) return emptyPlot();
        const c = crop(p.crop);
        return { crop: c, at: num(p.at, 0, 1e14, 0), grown: num(p.grown, 0, 1, 0), water: num(p.water, 0, 100, 60), weeds: num(p.weeds, 0, 100, 0), bug: p.bug === 1 || p.bug === 2 ? p.bug : 0, soil: num(p.soil, 10, 100, 70), fed: !!p.fed, last: crop(p.last) };
      }),
      basket: counts(g?.basket),
      picked: counts(g?.picked),
      dishes: Object.fromEntries(dishes.flatMap((d) => { const n = Math.floor(num(g?.dishes?.[d.id], 0, 9999, 0)); return n ? [[d.id, n]] : []; })),
    },
    music: {
      heard: Array.isArray(raw?.music?.heard) ? [...new Set(raw.music.heard.filter((x) => typeof x === 'string' && /^[a-z0-9_]{2,30}$/.test(x)))].slice(0, 60) : [],
      tunes: Object.fromEntries(Object.entries(raw?.music?.tunes ?? {}).filter(([k, n]) => /^[a-z0-9_]{2,30}$/.test(k) && Number.isInteger(n) && n > 0 && n < 4)),
    },
  };
}
type P = SavedGameState['pedagogical'];
const pay = (p: P, xp: number, coins: number, patch: Partial<Quarters>): P => ({ ...p, totalPoints: p.totalPoints + xp, coins: p.coins + coins, quarters: { ...p.quarters, ...patch } });

/** A level opens with one star in the one before. */
export const levelOpen = (q: Quarters, id: WorkshopId, level: Level) => level === 0 || (q.workshop[`${id}.${level - 1}`] ?? 0) > 0;
export const workshopStars = (q: Quarters, id: WorkshopId) => [0, 1, 2].reduce((n, l) => n + (q.workshop[`${id}.${l}`] ?? 0), 0);
export function scoreSeries(p: P, id: WorkshopId, level: Level, stars: number) {
  const key = `${id}.${level}`,
    old = p.quarters.workshop[key] ?? 0,
    gain = Math.max(0, stars - old),
    xp = gain * (20 + level * 10) + 5,
    coins = gain * (6 + level * 3);
  return { xp, coins, gain, next: pay(p, xp, coins, { workshop: gain ? { ...p.quarters.workshop, [key]: stars } : p.quarters.workshop }) };
}
export function scoreTower(p: P, floors: number) {
  const record = floors > p.quarters.tower,
    gain = Math.max(0, floors - p.quarters.tower),
    xp = gain * 12 + floors * 2,
    coins = gain * 4;
  return { xp, coins, record, next: pay(p, xp, coins, { tower: Math.max(floors, p.quarters.tower) }) };
}
export const setPlot = (p: P, i: number, plot: Plot): P => pay(p, 0, 0, { garden: { ...p.quarters.garden, plots: p.quarters.garden.plots.map((o, k) => (k === i ? plot : o)) } });
export function gather(p: P, i: number, id: CropId, got: number, plot: Plot) {
  const g = p.quarters.garden,
    first = !g.picked[id],
    xp = got * 4 + (first ? 25 : 0) + Math.round(crops[id].mins),
    coins = got + (first ? 8 : 0);
  const add = (b: Basket) => ({ ...b, [id]: (b[id] ?? 0) + got });
  return { xp, coins, first, next: pay(p, xp, coins, { garden: { ...g, plots: g.plots.map((o, k) => (k === i ? plot : o)), basket: add(g.basket), picked: add(g.picked) } }) };
}
export function serve(p: P, dish: string) {
  const g = p.quarters.garden,
    d = dishes.find((x) => x.id === dish);
  if (!d || !canCook(d, g.basket)) return { xp: 0, coins: 0, next: p };
  const first = !g.dishes[dish],
    xp = first ? 70 : 20,
    coins = first ? 30 : 10;
  return { xp, coins, next: pay(p, xp, coins, { garden: { ...g, basket: cook(d, g.basket), dishes: { ...g.dishes, [dish]: (g.dishes[dish] ?? 0) + 1 } } }) };
}
export function hear(p: P, piece: string): { fresh: boolean; next: P } {
  const m = p.quarters.music;
  if (m.heard.includes(piece)) return { fresh: false, next: p };
  return { fresh: true, next: pay(p, 15, 4, { music: { ...m, heard: [...m.heard, piece] } }) };
}
export function scoreTune(p: P, tune: string, stars: number) {
  const m = p.quarters.music,
    gain = Math.max(0, stars - (m.tunes[tune] ?? 0)),
    xp = gain * 20 + 3,
    coins = gain * 6;
  return { xp, coins, gain, next: pay(p, xp, coins, { music: gain ? { ...m, tunes: { ...m.tunes, [tune]: stars } } : m }) };
}
/** How much of a quarter has been lived. */
export function quarterDone(id: QuarterId, p: P): [number, number] {
  const q = p.quarters,
    m = machinesOf[id];
  if (m) return [m.list.reduce((n, e) => n + bits(p.sky.exhibits[`${m.key}.${e.id}`]), 0), m.list.length * 3];
  if (id === 'ku') return [workshopIds.reduce((n, w) => n + workshopStars(q, w), 0), 54];
  if (id === 'natura') return [cropIds.filter((c) => q.garden.picked[c]).length + dishes.filter((d) => q.garden.dishes[d.id]).length, cropIds.length + dishes.length];
  return [q.music.heard.length, pieces.length];
}

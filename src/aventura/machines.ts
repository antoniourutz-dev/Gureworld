import { shuffle, tx, type Rng, type Text } from '../grand/logic/util';

/** First repair: something has to join the two ends of the cable. */
export interface Thing {
  id: string;
  name: Text;
  metal: boolean;
  icon: string;
}
const things: Thing[] = [
  { id: 'coin', name: tx('Moneda', 'Txanpona', 'Coin'), metal: true, icon: '🪙' },
  { id: 'key', name: tx('Llave', 'Giltza', 'Key'), metal: true, icon: '🔑' },
  { id: 'spoon', name: tx('Cuchara', 'Koilara', 'Spoon'), metal: true, icon: '🥄' },
  { id: 'stick', name: tx('Palo seco', 'Makila lehorra', 'Dry stick'), metal: false, icon: '🪵' },
  { id: 'glass', name: tx('Vaso', 'Edalontzia', 'Glass'), metal: false, icon: '🥛' },
  { id: 'sock', name: tx('Calcetín', 'Galtzerdia', 'Sock'), metal: false, icon: '🧦' },
  { id: 'duck', name: tx('Pato de goma', 'Gomazko ahatea', 'Rubber duck'), metal: false, icon: '🦆' },
];
/** Fewer tries with the bulb, and more to think, as the level goes up. */
export const wireRules = [
  { things: 4, tests: 9 },
  { things: 5, tests: 2 },
  { things: 6, tests: 1 },
];
export function wireThings(level: number, r: Rng): Thing[] {
  const n = wireRules[level].things,
    good = shuffle(r, things.filter((x) => x.metal)).slice(0, level === 0 ? 1 : 2);
  return shuffle(r, [...good, ...shuffle(r, things.filter((x) => !x.metal)).slice(0, n - good.length)]);
}

/** Second repair: pieces that have to fill the gap exactly. `size` counts in the smallest unit. */
export interface Reel {
  gap: number;
  label: Text;
  pieces: { size: number; name: Text }[];
}
const m = (n: number) => tx(String(n).replace('.', ',') + ' m', String(n).replace('.', ',') + ' m', n + ' m');
const f = (a: string) => tx(a, a, a);
export const reels: Reel[] = [
  { gap: 12, label: tx('Faltan 12 m justos', '12 m zehatz falta dira', 'Exactly 12 m are missing'), pieces: [7, 4, 6, 3, 9, 2].map((n) => ({ size: n, name: m(n) })) },
  { gap: 100, label: tx('Faltan 10 m justos', '10 m zehatz falta dira', 'Exactly 10 m are missing'), pieces: [45, 25, 38, 30, 17, 62].map((n) => ({ size: n, name: m(n / 10) })) },
  { gap: 24, label: tx('Falta 1 tramo entero', 'Zati oso 1 falta da', 'One whole stretch is missing'), pieces: [[8, '1/3'], [12, '1/2'], [6, '1/4'], [4, '1/6'], [3, '1/8'], [2, '1/12']].map(([n, s]) => ({ size: n as number, name: f(s as string) })) },
];
export const reelSum = (reel: Reel, on: number[]) => on.reduce((s, i) => s + reel.pieces[i].size, 0);

/** The mill: litres each second and how far they fall. */
export const millRules = [
  { goal: 4, most: 800, high: false, loss: 0 },
  { goal: 6, most: 400, high: true, loss: 0 },
  { goal: 4, most: 400, high: true, loss: 0.2 },
];
export const millStep = [100, 50, 50];
/** Every 100 litres falling the short jump give 1 kW. The long one is twice as high. */
export const millMade = (litres: number, high: boolean) => (litres / 100) * (high ? 2 : 1);
export const millSends = (level: number, litres: number, high: boolean) => millMade(litres, high) * (1 - millRules[level].loss);

/** Sharing what arrives. Nothing fits all at once, so somebody waits. */
export type LoadId = 'oven' | 'school' | 'fountain' | 'radio';
export interface Load {
  id: LoadId;
  name: Text;
  kw: number;
  label?: Text;
  icon: string;
}
const oven = tx('Horno de pan', 'Ogi-labea', 'Bread oven'),
  school = tx('Escuela', 'Eskola', 'School'),
  fountain = tx('Fuente', 'Iturria', 'Fountain'),
  radio = tx('Radio', 'Irratia', 'Radio');
export const shares: { total: number; loads: Load[] }[] = [
  { total: 4, loads: [{ id: 'oven', name: oven, kw: 3, icon: '🥖' }, { id: 'school', name: school, kw: 2, icon: '🏫' }, { id: 'fountain', name: fountain, kw: 1, icon: '⛲' }, { id: 'radio', name: radio, kw: 1, icon: '📻' }] },
  { total: 6, loads: [{ id: 'oven', name: oven, kw: 3.5, icon: '🥖' }, { id: 'school', name: school, kw: 2.75, icon: '🏫' }, { id: 'fountain', name: fountain, kw: 1.25, icon: '⛲' }, { id: 'radio', name: radio, kw: 0.75, icon: '📻' }] },
  {
    total: 4,
    loads: [
      { id: 'oven', name: oven, kw: 2.4, label: tx('60 %', '% 60', '60%'), icon: '🥖' },
      { id: 'school', name: school, kw: 2, label: tx('la mitad', 'erdia', 'half'), icon: '🏫' },
      { id: 'fountain', name: fountain, kw: 1, label: tx('1/4', '1/4', '1/4'), icon: '⛲' },
      { id: 'radio', name: radio, kw: 0.4, label: tx('10 %', '% 10', '10%'), icon: '📻' },
    ],
  },
];
export const shareSum = (level: number, on: LoadId[]) => Math.round(shares[level].loads.filter((l) => on.includes(l.id)).reduce((s, l) => s + l.kw, 0) * 100) / 100;
/** Good when it fits and nothing else would fit in what is left. */
export function shareState(level: number, on: LoadId[]): 'over' | 'spare' | 'good' {
  const { total, loads } = shares[level],
    used = shareSum(level, on);
  if (used > total) return 'over';
  return loads.some((l) => !on.includes(l.id) && used + l.kw <= total) ? 'spare' : 'good';
}

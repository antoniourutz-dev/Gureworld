import { pick, shuffle, type Rng } from './util';

/** Ground plan of the clearing. The front of each place faces the entrance (+z). */
export const spots = {
  etxe: { x: 0, z: -7.2, r: 1.7, ra: 'etxera', ren: 'etxearen', es: 'casa', en: 'house' },
  zuhaitz: { x: -7, z: 0, r: 0.9, ra: 'zuhaitzera', ren: 'zuhaitzaren', es: 'árbol', en: 'tree' },
  iturri: { x: 7, z: 0, r: 1.3, ra: 'iturrira', ren: 'iturriaren', es: 'fuente', en: 'fountain' },
  harri: { x: 0, z: 7.6, r: 1, ra: 'harrira', ren: 'harriaren', es: 'roca', en: 'rock' },
} as const;
export type Spot = keyof typeof spots;
export const colours = {
  gorri: { hex: '#e8412f', def: 'gorria', es: 'rojo', en: 'red' },
  urdin: { hex: '#2f7fe6', def: 'urdina', es: 'azul', en: 'blue' },
  hori: { hex: '#ffc91f', def: 'horia', es: 'amarillo', en: 'yellow' },
  berde: { hex: '#33b14c', def: 'berdea', es: 'verde', en: 'green' },
} as const;
export type Colour = keyof typeof colours;
export const things = {
  sagar: { es: 'manzana', en: 'apple' },
  pilota: { es: 'pelota', en: 'ball' },
  liburu: { es: 'libro', en: 'book' },
  lore: { es: 'flor', en: 'flower' },
} as const;
export type Thing = keyof typeof things;
export interface Item {
  id: number;
  thing: Thing;
  colour: Colour;
  x: number;
  z: number;
}
export interface Order {
  key: string;
  line: string;
  es: string;
  en: string;
  thing: Thing;
  colour: Colour;
  count: number;
  goal: { x: number; z: number; r: number };
}
const numbers = ['', '', 'bi', 'hiru'];
const the = { sagar: 'la', pilota: 'la', liburu: 'el', lore: 'la' };
const paint = (c: Colour, t: Thing, n = 1) => {
  const w = colours[c].es;
  const fem = t !== 'liburu' ? w.replace(/o$/, 'a') : w;
  return n === 1 ? fem : /[aeiou]$/.test(fem) ? fem + 's' : fem + 'es';
};
const plural = (t: Thing) => (t === 'lore' ? 'flores' : things[t].es + 's');
const where = {
  aurrean: { dz: 1, es: 'delante de', en: 'in front of' },
  atzean: { dz: -1, es: 'detrás de', en: 'behind' },
} as const;
const placeEs = { etxe: 'la casa', zuhaitz: 'el árbol', iturri: 'la fuente', harri: 'la roca' };
const contract = (s: string) => s.replace(' a el ', ' al ').replace(' de el ', ' del ');

export function biraItems(level: number, r: Rng): Item[] {
  const all = (Object.keys(things) as Thing[]).flatMap((thing) => (Object.keys(colours) as Colour[]).map((colour) => ({ thing, colour })));
  const kinds = shuffle(r, all);
  const list = level < 2 ? kinds.slice(0, 9) : kinds.slice(0, 4).flatMap((k, i) => Array.from({ length: i < 2 ? 3 : 2 }, () => k));
  // Two loose rings around the centre, clear of every place.
  return shuffle(r, list).map((k, i, a) => {
    const angle = (i / a.length) * Math.PI * 2 + 0.3,
      radius = i % 2 ? 4.4 : 2.9;
    return { ...k, id: i, x: Math.sin(angle) * radius, z: Math.cos(angle) * radius };
  });
}
export function biraOrder(level: number, items: Item[], misses: string[], r: Rng): Order {
  const due = items.filter((i) => misses.includes(i.thing) || misses.includes(i.colour));
  const it = due.length && r() < 0.55 ? pick(r, due) : pick(r, items);
  const spot = pick(r, Object.keys(spots) as Spot[]),
    s = spots[spot];
  const def = `${it.thing} ${colours[it.colour].def}`;
  const es = `${the[it.thing]} ${things[it.thing].es} ${paint(it.colour, it.thing)}`,
    en = `the ${colours[it.colour].en} ${things[it.thing].en}`;
  const base = { key: it.thing + '+' + it.colour, thing: it.thing, colour: it.colour, count: 1 };
  if (level === 1) {
    if (r() < 0.34)
      return {
        ...base,
        line: `Utzi ${def} zuhaitzaren eta iturriaren artean`,
        es: `Deja ${es} entre el árbol y la fuente`,
        en: `Leave ${en} between the tree and the fountain`,
        goal: { x: 0, z: 0, r: 1.9 },
      };
    const w = pick(r, Object.keys(where) as (keyof typeof where)[]);
    return {
      ...base,
      line: `Utzi ${def} ${s.ren} ${w}`,
      es: contract(`Deja ${es} ${where[w].es} ${placeEs[spot]}`),
      en: `Leave ${en} ${where[w].en} the ${s.en}`,
      goal: { x: s.x, z: s.z + where[w].dz * (s.r + 1.15), r: 1.35 },
    };
  }
  const same = items.filter((i) => i.thing === it.thing && i.colour === it.colour).length;
  const count = level === 2 ? Math.min(same, r() < 0.5 ? 2 : 3) : 1;
  const goal = { x: s.x, z: s.z, r: s.r + 1.6 };
  if (count < 2) return { ...base, line: `Eraman ${def} ${s.ra}`, es: contract(`Lleva ${es} a ${placeEs[spot]}`), en: `Take ${en} to the ${s.en}`, goal };
  return {
    ...base,
    count,
    line: `Eraman ${numbers[count]} ${it.thing} ${it.colour} ${s.ra}`,
    es: contract(`Lleva ${count === 2 ? 'dos' : 'tres'} ${plural(it.thing)} ${paint(it.colour, it.thing, 2)} a ${placeEs[spot]}`),
    en: `Take ${count === 2 ? 'two' : 'three'} ${colours[it.colour].en} ${things[it.thing].en}s to the ${s.en}`,
    goal,
  };
}
export const fits = (o: Order, i: Item) => o.thing === i.thing && o.colour === i.colour;
export const inside = (g: Order['goal'], x: number, z: number) => Math.hypot(x - g.x, z - g.z) <= g.r;

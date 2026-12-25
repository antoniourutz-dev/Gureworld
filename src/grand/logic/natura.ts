import { recallFirst, shuffle, tx, type Rng, type Text } from './util';

export const living = {
  sun: tx('Sol', 'Eguzkia', 'Sun'),
  grass: tx('Hierba', 'Belarra', 'Grass'),
  leaf: tx('Hojas de roble', 'Haritz-hostoak', 'Oak leaves'),
  acorn: tx('Bellota', 'Ezkurra', 'Acorn'),
  phyto: tx('Fitoplancton', 'Fitoplanktona', 'Phytoplankton'),
  hopper: tx('Saltamontes', 'Matxinsaltoa', 'Grasshopper'),
  grub: tx('Oruga', 'Beldarra', 'Caterpillar'),
  mouse: tx('Ratón de campo', 'Basasagua', 'Wood mouse'),
  rabbit: tx('Conejo', 'Untxia', 'Rabbit'),
  zoo: tx('Zooplancton', 'Zooplanktona', 'Zooplankton'),
  frog: tx('Rana', 'Igela', 'Frog'),
  robin: tx('Petirrojo', 'Txantxangorria', 'Robin'),
  anchovy: tx('Anchoa', 'Antxoa', 'Anchovy'),
  owl: tx('Cárabo', 'Urubia', 'Tawny owl'),
  fox: tx('Zorro', 'Azeria', 'Fox'),
  heron: tx('Garza', 'Lertxuna', 'Heron'),
  hawk: tx('Gavilán', 'Gabiraia', 'Sparrowhawk'),
  bonito: tx('Bonito', 'Hegaluzea', 'Albacore tuna'),
} satisfies Record<string, Text>;
export type Being = keyof typeof living;
export const still: Being[] = ['sun', 'grass', 'leaf', 'acorn', 'phyto'];
/** Everything each one can really eat, kept wide so a decoy is never secretly right. */
export const diet: Record<Being, Being[]> = {
  sun: [],
  grass: ['sun'],
  leaf: ['sun'],
  acorn: ['sun'],
  phyto: ['sun'],
  hopper: ['grass', 'leaf'],
  grub: ['leaf', 'grass'],
  mouse: ['acorn', 'grass', 'leaf', 'hopper', 'grub'],
  rabbit: ['grass', 'leaf'],
  zoo: ['phyto'],
  frog: ['hopper', 'grub'],
  robin: ['hopper', 'grub'],
  anchovy: ['zoo', 'phyto'],
  owl: ['mouse', 'rabbit', 'frog', 'robin', 'hopper'],
  fox: ['rabbit', 'mouse', 'frog', 'robin', 'hopper', 'grub', 'acorn'],
  heron: ['frog', 'anchovy', 'mouse', 'hopper'],
  hawk: ['robin', 'mouse'],
  bonito: ['anchovy', 'zoo'],
};
export const chains: Being[][][] = [
  [
    ['grass', 'rabbit', 'fox'],
    ['acorn', 'mouse', 'owl'],
    ['grass', 'hopper', 'frog', 'heron'],
    ['phyto', 'zoo', 'anchovy', 'bonito'],
  ],
  [
    ['sun', 'grass', 'hopper', 'frog', 'heron'],
    ['sun', 'leaf', 'grub', 'robin', 'hawk'],
    ['sun', 'phyto', 'zoo', 'anchovy', 'bonito'],
    ['sun', 'acorn', 'mouse', 'owl'],
  ],
];
export interface Web {
  chain: Being[];
  /** Level three walks back from the hunter to the source of energy. */
  back: boolean;
  others: Being[];
}
export const linked = (a: Being, b: Being) => diet[a].includes(b) || diet[b].includes(a);
export function naturaWebs(level: number, misses: string[], r: Rng): Web[] {
  const list = shuffle(r, recallFirst(r, chains[Math.min(level, 1)], (c) => c[c.length - 1], misses, level ? 3 : 4));
  // Short chains come first so the rule is learnt on an easy one.
  list.sort((a, b) => a.length - b.length);
  return list.map((c) => ({
    chain: level === 2 ? [...c].reverse() : c,
    back: level === 2,
    others: shuffle(r, (Object.keys(living) as Being[]).filter((x) => !c.includes(x) && !c.some((y) => linked(x, y)))).slice(0, 3),
  }));
}

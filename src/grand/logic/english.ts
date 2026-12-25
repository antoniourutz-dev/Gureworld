import { pick, recallFirst, type Rng } from './util';

export const flags = {
  red: { x: -6.5, z: -5, hex: '#e8412f' },
  blue: { x: 6.5, z: -5, hex: '#2f7fe6' },
  yellow: { x: -6.5, z: 5, hex: '#ffc91f' },
  green: { x: 6.5, z: 5, hex: '#33b14c' },
} as const;
export type Flag = keyof typeof flags;
export const props = {
  barrel: { x: -4.4, z: -1.2, r: 0.8 },
  anchor: { x: 4.4, z: -1.2, r: 0.8 },
  boat: { x: 0, z: -7.4, r: 1.5 },
  crate: { x: 0, z: 6.4, r: 0.9 },
} as const;
export type Prop = keyof typeof props;
export type Act = { kind: 'jump' } | { kind: 'wave' } | { kind: 'still' } | { kind: 'go'; x: number; z: number; r: number };
export interface Command {
  key: string;
  text: string;
  acts: Act[];
  es: string;
  eu: string;
}
const go = (x: number, z: number, r = 1.5): Act => ({ kind: 'go', x, z, r });
const colourEs = { red: 'roja', blue: 'azul', yellow: 'amarilla', green: 'verde' };
const colourEu = { red: 'gorri', blue: 'urdin', yellow: 'hori', green: 'berde' };
const propEs = { barrel: 'el barril', anchor: 'el ancla', boat: 'el barco', crate: 'la caja' };
const propEu = { barrel: 'upelaren', anchor: 'ainguraren', boat: 'itsasontziaren', crate: 'kutxaren' };
const de = (s: string) => ('de ' + s).replace('de el ', 'del ');

const basics: Command[] = [
  { key: 'jump', text: 'jump!', acts: [{ kind: 'jump' }], es: 'salta', eu: 'egin salto' },
  { key: 'wave', text: 'wave hello!', acts: [{ kind: 'wave' }], es: 'saluda', eu: 'agurtu' },
  { key: 'still', text: 'freeze! Don’t move!', acts: [{ kind: 'still' }], es: 'no te muevas', eu: 'ez mugitu' },
  ...(Object.keys(flags) as Flag[]).map((f) => ({
    key: f,
    text: `run to the ${f} flag!`,
    acts: [go(flags[f].x, flags[f].z)],
    es: `corre a la bandera ${colourEs[f]}`,
    eu: `joan bandera ${{ red: 'gorrira', blue: 'urdinera', yellow: 'horira', green: 'berdera' }[f]}`,
  })),
];
const around: Command[] = (Object.keys(props) as Prop[]).flatMap((p) => {
  const o = props[p];
  return [
    { key: 'behind-' + p, text: `stand behind the ${p}.`, acts: [go(o.x, o.z - o.r - 1.2, 1.25)], es: `ponte detrás ${de(propEs[p])}`, eu: `jarri ${propEu[p]} atzean` },
    { key: 'front-' + p, text: `stand in front of the ${p}.`, acts: [go(o.x, o.z + o.r + 1.2, 1.25)], es: `ponte delante ${de(propEs[p])}`, eu: `jarri ${propEu[p]} aurrean` },
  ];
});
around.push({
  key: 'between',
  text: 'stand between the barrel and the anchor.',
  acts: [go(0, -1.2, 1.7)],
  es: 'ponte entre el barril y el ancla',
  eu: 'jarri upelaren eta ainguraren artean',
});
const moves: Command[] = (Object.keys(flags) as Flag[]).flatMap((f) => {
  const at = go(flags[f].x, flags[f].z);
  return [
    { key: 'then-' + f, text: `first jump, then touch the ${f} flag.`, acts: [{ kind: 'jump' } as Act, at], es: `primero salta y luego toca la bandera ${colourEs[f]}`, eu: `lehenengo egin salto, gero ukitu bandera ${colourEu[f]}a` },
    { key: 'before-' + f, text: `before you wave, touch the ${f} flag.`, acts: [at, { kind: 'wave' } as Act], es: `antes de saludar, toca la bandera ${colourEs[f]}`, eu: `agurtu baino lehen, ukitu bandera ${colourEu[f]}a` },
    { key: 'after-' + f, text: `jump after you touch the ${f} flag.`, acts: [at, { kind: 'jump' } as Act], es: `salta después de tocar la bandera ${colourEs[f]}`, eu: `egin salto bandera ${colourEu[f]}a ukitu ondoren` },
  ];
});
export const commands = [basics, around, moves];
export interface Turn extends Command {
  /** Without "Pip says" the right answer is to do nothing. */
  says: boolean;
  seconds: number;
}
export function pipTurns(level: number, misses: string[], r: Rng, n = 7): Turn[] {
  const list = recallFirst(r, commands[level], (c) => c.key, misses, n);
  const traps = new Set<number>();
  while (traps.size < 2) traps.add(1 + Math.floor(r() * (n - 1)));
  return list.map((c, i) => {
    // "Freeze" cannot be a trap: ignoring it and obeying it look the same.
    const command = traps.has(i) && c.key === 'still' ? pick(r, commands[level].filter((x) => x.key !== 'still' && !list.includes(x)).concat(commands[level][0])) : c;
    const says = !traps.has(i);
    return { ...command, says, seconds: says ? [8, 10, 12][level] : 4 };
  });
}

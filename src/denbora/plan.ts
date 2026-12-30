import { tx, type Text } from '../grand/logic/util';

/** Places of the past that can be visited, from the oldest to the newest. */
export const eraIds = ['ekain', 'victoria', 'galileo', 'ada', 'curie'] as const;
export type EraId = (typeof eraIds)[number];
export const eraOf = (s: string | null): EraId | null => {
  const id = s?.startsWith('past_') ? (s.slice(5) as EraId) : null;
  return id && eraIds.includes(id) ? id : null;
};
type V2 = [number, number];
export interface Era {
  id: EraId;
  /** Negative before our era. */
  year: number;
  when: Text;
  where: Text;
  name: Text;
  hue: string;
  /** Half width and half depth of the room. */
  room: V2;
  /** The three experiments: centre, width that cannot be walked through and how to look at them. */
  stands: [Stand, Stand, Stand];
  /** Where the person of the time stands, and where they look. */
  person: { at: V2; yaw: number };
  door: V2;
  /** Four things to discover, with the height they are at. */
  finds: { id: string; at: [number, number, number] }[];
}
export interface Stand {
  at: V2;
  r: number;
  /** Where the player stands to use it, and turned which way. */
  you: V2;
  yaw: number;
  shot: { y: number; d: number; yaw: number; pitch: number; /** How far to the side of the centre. */ x?: number };
}
const stand = (x: number, z: number, r: number, shot: Partial<Stand['shot']> = {}, you: V2 = [-r - 0.42, 0.62], yaw = 2.1): Stand => ({ at: [x, z], r, you: [x + you[0], z + you[1]], yaw, shot: { y: 1.35, d: 5.4, yaw: 0, pitch: 0.17, ...shot } });

export const eras: Record<EraId, Era> = {
  ekain: {
    id: 'ekain',
    year: -13000,
    when: tx('Hace unos 15.000 años', 'Duela 15.000 urte inguru', 'About 15,000 years ago'),
    where: tx('Cueva de Ekain, Gipuzkoa', 'Ekain kobazuloa, Gipuzkoa', 'Ekain cave, Gipuzkoa'),
    name: tx('La cueva de los caballos', 'Zaldien kobazuloa', 'The cave of horses'),
    hue: '#c8612a',
    room: [7.4, 5.6],
    stands: [stand(-4.6, -4.1, 1.15, { y: 1.45, d: 5.0 }), stand(4.9, -2.6, 1.0, { y: 0.8, d: 4.4, pitch: 0.34 }), stand(0.3, -4.6, 1.0, { y: 1.55, d: 5.4 }, [-1.75, 1.0], 2.6)],
    person: { at: [2.4, -0.3], yaw: -0.5 },
    door: [0, 4.7],
    finds: [
      { id: 'orratz', at: [-6.4, 0.42, 1.0] },
      { id: 'hartz', at: [6.3, 0.3, 1.5] },
      { id: 'maskor', at: [-2.9, 0.3, 3.9] },
      { id: 'txirula', at: [3.6, 0.3, 4.0] },
    ],
  },
  victoria: {
    id: 'victoria',
    year: 1522,
    when: tx('Julio de 1522', '1522ko uztaila', 'July 1522'),
    where: tx('Nao Victoria, océano Atlántico', 'Victoria ontzia, Atlantiko ozeanoa', 'The ship Victoria, Atlantic Ocean'),
    name: tx('La primera vuelta al mundo', 'Munduari lehen bira', 'The first trip round the world'),
    hue: '#2f7fb8',
    room: [7.6, 4.6],
    stands: [stand(-5.0, -2.5, 0.85, { y: 1.5, d: 4.6, pitch: 0.06 }), stand(4.9, -2.4, 0.95, { y: 1.35, d: 4.6 }), stand(0, -1.1, 0.75, { y: 3.5, d: 9.6, yaw: -1.12, pitch: 0.16, x: 0.8 }, [-1.5, 0.75], 1.9)],
    person: { at: [2.5, 0.9], yaw: -0.5 },
    door: [0, 3.9],
    finds: [
      { id: 'iltze', at: [-2.3, 0.55, -3.7] },
      { id: 'ordulari', at: [2.6, 1.0, -3.8] },
      { id: 'gaileta', at: [-6.7, 0.5, 1.6] },
      { id: 'egunkari', at: [6.6, 0.75, 1.9] },
    ],
  },
  galileo: {
    id: 'galileo',
    year: 1610,
    when: tx('Enero de 1610', '1610eko urtarrila', 'January 1610'),
    where: tx('Azotea de Galileo, Padua', 'Galileoren terraza, Padua', 'Galileo’s rooftop, Padua'),
    name: tx('La noche de las cuatro lunas', 'Lau ilargien gaua', 'The night of the four moons'),
    hue: '#4a56b8',
    room: [7.4, 5.2],
    stands: [stand(-4.6, -2.8, 1.0, { y: 1.45, d: 4.8, pitch: 0.12 }), stand(0.4, -3.7, 0.9, { y: 1.75, d: 5.0, pitch: 0.06 }), stand(4.9, -2.3, 1.55, { y: 1.2, d: 5.7, pitch: 0.2, x: 0.25 })],
    person: { at: [1.9, -0.4], yaw: -0.5 },
    door: [0, 4.4],
    finds: [
      { id: 'konpas', at: [-6.5, 0.95, 0.9] },
      { id: 'ilargi', at: [-2.2, 1.0, -4.5] },
      { id: 'urerloju', at: [6.5, 0.5, 2.0] },
      { id: 'liburu', at: [3.5, 0.95, 3.9] },
    ],
  },
  ada: {
    id: 'ada',
    year: 1843,
    when: tx('Verano de 1843', '1843ko uda', 'Summer of 1843'),
    where: tx('Casa de Ada Lovelace, Londres', 'Ada Lovelaceren etxea, Londres', 'Ada Lovelace’s house, London'),
    name: tx('La máquina que teje números', 'Zenbakiak ehuntzen dituen makina', 'The machine that weaves numbers'),
    hue: '#8a4fb0',
    room: [7.4, 5.4],
    stands: [stand(-4.7, -3.2, 1.35, { y: 1.45, d: 5.4 }), stand(0.4, -3.7, 1.45, { y: 1.4, d: 5.1, x: 0.15 }), stand(5.0, -3.0, 1.15, { y: 1.35, d: 4.9 })],
    person: { at: [2.7, 0.2], yaw: -0.5 },
    door: [0, 4.5],
    finds: [
      { id: 'txartel', at: [-6.5, 0.95, 1.2] },
      { id: 'erretratu', at: [6.5, 0.95, 0.9] },
      { id: 'gutun', at: [-2.8, 0.75, 3.9] },
      { id: 'hegaldi', at: [4.2, 0.75, 4.0] },
    ],
  },
  curie: {
    id: 'curie',
    year: 1898,
    when: tx('Invierno de 1898', '1898ko negua', 'Winter of 1898'),
    where: tx('Laboratorio de Marie Curie, París', 'Marie Curieren laborategia, Paris', 'Marie Curie’s laboratory, Paris'),
    name: tx('El brillo escondido', 'Ezkutuko distira', 'The hidden glow'),
    hue: '#2f9a86',
    room: [7.4, 5.4],
    stands: [stand(-4.6, -3.3, 1.3, { y: 1.4, d: 5.2 }), stand(0.4, -3.5, 1.15, { y: 1.15, d: 5.4, pitch: 0.24, x: 0.75 }), stand(4.9, -3.4, 1.25, { y: 1.45, d: 5.0 })],
    person: { at: [2.6, 0.1], yaw: -0.5 },
    door: [0, 4.5],
    finds: [
      { id: 'koaderno', at: [-6.5, 0.95, 1.0] },
      { id: 'bizikleta', at: [6.4, 0.6, 1.4] },
      { id: 'plaka', at: [-2.7, 0.95, 3.9] },
      { id: 'taula', at: [3.8, 0.75, 4.0] },
    ],
  },
};
export const findIds = eraIds.flatMap((e) => eras[e].finds.map((f) => f.id));
/** The machine in the valley, and the place to stand in front of it. */
export { byClock, clockSpot } from '../world/villagePlan';

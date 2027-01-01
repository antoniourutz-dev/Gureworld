import { tx, type Text } from '../grand/logic/util';

/** Places of the past that can be visited, from the oldest to the newest. */
export const eraIds = ['ekain', 'erroma', 'guanahani', 'victoria', 'harresia', 'galileo', 'ada', 'curie'] as const;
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
  /** `side`: from where a talk is seen, when something stands in the way. */
  person: { at: V2; yaw: number; side?: number };
  door: V2;
  /** Things to discover, with the height they are at. */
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
  erroma: {
    id: 'erroma',
    year: 95,
    when: tx('Hacia el año 95', '95. urte inguruan', 'About the year 95'),
    where: tx('Coliseo, Roma', 'Koliseoa, Erroma', 'The Colosseum, Rome'),
    name: tx('El secreto de la arena', 'Arenaren sekretua', 'The secret of the arena'),
    hue: '#b8452f',
    room: [7.6, 5.6],
    stands: [stand(-4.7, -3.0, 1.5, { y: 1.15, d: 6.0, pitch: 0.24 }), stand(0.5, -4.0, 1.55, { y: 1.75, d: 6.0, pitch: 0.1 }), stand(5.3, -3.2, 1.35, { y: 1.7, d: 5.6, pitch: 0.1 })],
    person: { at: [2.5, 0.0], yaw: -0.5, side: -0.9 },
    door: [0, 4.7],
    finds: [
      { id: 'kaskoa', at: [-6.7, 0.55, 0.9] },
      { id: 'zurezpata', at: [-3.4, 0.3, 3.9] },
      { id: 'garagarra', at: [6.7, 0.6, 0.9] },
      { id: 'bela_erraldoia', at: [4.0, 0.35, 4.0] },
    ],
  },
  guanahani: {
    id: 'guanahani',
    year: 1492,
    when: tx('12 de octubre de 1492', '1492ko urriaren 12a', '12 October 1492'),
    where: tx('Isla de Guanahaní, Bahamas', 'Guanahani uhartea, Bahamak', 'Guanahani island, the Bahamas'),
    name: tx('El día en que se encontraron dos mundos', 'Bi mundu elkartu ziren eguna', 'The day two worlds met'),
    hue: '#1f9a8c',
    room: [7.6, 5.6],
    stands: [stand(-4.7, -3.0, 1.1, { y: 1.05, d: 4.8, pitch: 0.26 }), stand(0.3, -3.8, 1.25, { y: 1.35, d: 5.6, pitch: 0.12 }), stand(5.1, -3.0, 1.45, { y: 0.85, d: 5.2, pitch: 0.36 })],
    person: { at: [2.5, 0.1], yaw: -0.5 },
    door: [0, 4.7],
    finds: [
      { id: 'hamaka', at: [-6.5, 0.9, 1.2] },
      { id: 'kanoa', at: [6.6, 0.45, 1.3] },
      { id: 'txilin', at: [-2.9, 0.3, 4.0] },
      { id: 'papagai', at: [3.9, 0.9, 4.0] },
    ],
  },
  harresia: {
    id: 'harresia',
    year: 1571,
    when: tx('Otoño de 1571', '1571ko udazkena', 'Autumn of 1571'),
    where: tx('Gran Muralla, al norte de Pekín', 'Harresi Handia, Pekinetik iparraldera', 'The Great Wall, north of Beijing'),
    name: tx('El dragón de piedra', 'Harrizko herensugea', 'The stone dragon'),
    hue: '#a8762a',
    room: [7.6, 5.0],
    stands: [stand(-4.8, -2.7, 1.35, { y: 1.5, d: 6.2, pitch: 0.12 }), stand(0.4, -3.1, 1.6, { y: 1.1, d: 6.2, pitch: 0.18 }), stand(5.1, -2.7, 1.0, { y: 1.2, d: 4.2, pitch: 0.2 })],
    person: { at: [2.5, 0.2], yaw: -0.5 },
    door: [0, 4.1],
    finds: [
      { id: 'morteroa', at: [-6.6, 0.5, 1.0] },
      { id: 'adreilu', at: [6.6, 0.5, 1.2] },
      { id: 'eskorga', at: [-3.0, 0.5, 3.5] },
      { id: 'kometa', at: [3.8, 0.5, 3.5] },
    ],
  },
  victoria: {
    id: 'victoria',
    year: 1522,
    when: tx('Julio de 1522', '1522ko uztaila', 'July 1522'),
    where: tx('Nao Victoria, océano Atlántico', 'Victoria ontzia, Atlantiko ozeanoa', 'The ship Victoria, Atlantic Ocean'),
    name: tx('La primera vuelta al mundo', 'Munduari lehen bira', 'The first trip round the world'),
    hue: '#2f7fb8',
    room: [14.2, 4.72],
    stands: [stand(-5.0, -2.5, 0.85, { y: 1.5, d: 4.6, pitch: 0.06 }), stand(4.9, -2.4, 0.95, { y: 1.35, d: 4.6 }), stand(0, -1.1, 0.75, { y: 3.5, d: 9.6, yaw: -1.12, pitch: 0.16, x: 0.8 }, [-1.5, 0.75], 1.9)],
    person: { at: [2.5, 0.9], yaw: -0.5, side: -0.9 },
    door: [0, 3.9],
    // The ship can be walked from the hold to the crow's nest: see ship.ts
    finds: [
      { id: 'iltze', at: [3.0, -2.15, -3.0] },
      { id: 'ordulari', at: [2.6, 1.0, -3.8] },
      { id: 'gaileta', at: [9.7, 0.74, -2.85] },
      { id: 'egunkari', at: [-10.1, 0.78, -3.3] },
      { id: 'lema', at: [-11.7, 1.05, 0.0] },
      { id: 'zama', at: [-1.6, -2.3, -3.2] },
      { id: 'ponpa', at: [-2.9, 0.8, -3.6] },
      { id: 'aingura', at: [11.3, 2.5, 1.1] },
      { id: 'ostertz', at: [0.78, 8.5, -0.45] },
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
    person: { at: [2.7, 0.2], yaw: -0.5, side: -0.9 },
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

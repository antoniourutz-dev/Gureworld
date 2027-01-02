import { tx, type Text } from '../grand/logic/util';

/** Houses of rooms: one in each of these worlds, with six rooms that open one after the other. */
export const gelaIds = ['ku', 'zientzia', 'bira', 'french', 'english'] as const;
export type GelaId = (typeof gelaIds)[number];
export const roomCount = 6;
export type RoomNo = 0 | 1 | 2 | 3 | 4 | 5;
export type GelaKey = `gela_${GelaId}`;
export const isGela = (s: string): s is GelaId => (gelaIds as readonly string[]).includes(s);
export const gelaOf = (s: string | null): GelaId | null => (s?.startsWith('gela_') && isGela(s.slice(5)) ? (s.slice(5) as GelaId) : null);

/** School years each room is for. */
export const stages: Text[] = [
  tx('Primaria · 1.º y 2.º', 'Lehen Hezkuntza · 1-2', 'Primary · years 1-2'),
  tx('Primaria · 3.º y 4.º', 'Lehen Hezkuntza · 3-4', 'Primary · years 3-4'),
  tx('Primaria · 5.º y 6.º', 'Lehen Hezkuntza · 5-6', 'Primary · years 5-6'),
  tx('ESO · 1.º y 2.º', 'DBH · 1-2', 'Secondary · years 1-2'),
  tx('ESO · 3.º y 4.º', 'DBH · 3-4', 'Secondary · years 3-4'),
  tx('Bachillerato', 'Batxilergoa', 'Final years'),
];
export const houses: Record<GelaId, { name: Text; hint: Text; hue: string }> = {
  ku: { name: tx('La torre de los números', 'Zenbakien dorrea', 'The Tower of Numbers'), hint: tx('Del mercado a la cúpula de los cometas', 'Azokatik kometen kupularaino', 'From the market to the comet dome'), hue: '#2f6fd0' },
  zientzia: { name: tx('La casa de los experimentos', 'Esperimentuen etxea', 'The House of Experiments'), hint: tx('Del estanque al reactor', 'Urmaeletik erreaktoreraino', 'From the pond to the reactor'), hue: '#1f8fa6' },
  bira: { name: tx('La casa torre', 'Dorretxea', 'The Tower House'), hint: tx('De la cocina a la plaza de los bertsos', 'Sukaldetik bertso-plazaraino', 'From the kitchen to the verse square'), hue: '#2f8a5a' },
  french: { name: tx('Le Grand Hôtel', 'Le Grand Hôtel', 'Le Grand Hôtel'), hint: tx('De la panadería al teatro, en francés', 'Okindegitik antzokira, frantsesez', 'From the bakery to the theatre, in French'), hue: '#3458b8' },
  english: { name: tx('The Old Lighthouse', 'The Old Lighthouse', 'The Old Lighthouse'), hint: tx('De la cocina del farero al teatro, en inglés', 'Farozainaren sukaldetik antzokira, ingelesez', 'From the galley to the theatre'), hue: '#c8492f' },
};
type Six = [Text, Text, Text, Text, Text, Text];
export const roomNames: Record<GelaId, Six> = {
  ku: [
    tx('El mercado', 'Azoka', 'The market'),
    tx('La fábrica de las tablas', 'Biderketa-taulen lantegia', 'The times-table factory'),
    tx('La cocina de las fracciones', 'Zatikien sukaldea', 'The fraction kitchen'),
    tx('La balanza de la incógnita', 'Ezezagunaren balantza', 'The scales of the unknown'),
    tx('El taller de las rectas', 'Zuzenen tailerra', 'The workshop of lines'),
    tx('La cúpula de los cometas', 'Kometen kupula', 'The comet dome'),
  ],
  zientzia: [
    tx('El estanque', 'Urmaela', 'The pond'),
    tx('La sala del cuerpo', 'Gorputzaren gela', 'The body room'),
    tx('El planetario', 'Planetarioa', 'The planetarium'),
    tx('La galería de los espejos', 'Ispiluen galeria', 'The gallery of mirrors'),
    tx('La fábrica de átomos', 'Atomoen lantegia', 'The atom factory'),
    tx('El reactor', 'Erreaktorea', 'The reactor'),
  ],
  bira: [
    tx('La cocina', 'Sukaldea', 'The kitchen'),
    tx('El desván', 'Ganbara', 'The attic'),
    tx('El reloj de la torre', 'Dorreko erlojua', 'The tower clock'),
    tx('El lagar', 'Dolarea', 'The cider press'),
    tx('La imprenta', 'Inprenta', 'The printing house'),
    tx('La plaza de los bertsos', 'Bertso-plaza', 'The verse square'),
  ],
  french: [
    tx('La boulangerie', 'La boulangerie', 'La boulangerie'),
    tx('La chambre', 'La chambre', 'La chambre'),
    tx('La gare', 'La gare', 'La gare'),
    tx('La fromagerie', 'La fromagerie', 'La fromagerie'),
    tx('L’imprimerie', 'L’imprimerie', 'L’imprimerie'),
    tx('Le théâtre', 'Le théâtre', 'Le théâtre'),
  ],
  english: [
    tx('The galley', 'The galley', 'The galley'),
    tx('The captain’s cabin', 'The captain’s cabin', 'The captain’s cabin'),
    tx('The clock room', 'The clock room', 'The clock room'),
    tx('The post office', 'The post office', 'The post office'),
    tx('The print shop', 'The print shop', 'The print shop'),
    tx('The playhouse', 'The playhouse', 'The playhouse'),
  ],
};

/** Half width and half depth of every room, the wall between two of them, and the doorway. */
export const hall = { w: 7.2, d: 6, gap: 0.8, door: 4.7, span: 1.15 };
/** Each room starts where the door of the last one leads. */
export const centre = (i: number) => ({ x: i * hall.door, z: -i * (hall.d * 2 + hall.gap) });
export interface Post {
  x: number;
  z: number;
  r: number;
}
/** Keeps a walker in room i or, with the door open, lets them through into the next. `late`: still coming in from the one before. Posts are measured from the middle of the room. */
export function keepIn(i: number, open: boolean, posts: Post[], x: number, z: number, radius = 0.4, late = false) {
  const c = centre(i);
  for (const p of posts) {
    const dx = x - c.x - p.x,
      dz = z - c.z - p.z,
      d = Math.hypot(dx, dz) || 0.001,
      min = p.r + radius;
    if (d < min) ((x = c.x + p.x + (dx / d) * min), (z = c.z + p.z + (dz / d) * min));
  }
  const spot = (x0: number, x1: number, z0: number, z1: number) => ({ x: Math.max(x0, Math.min(x1, x)), z: Math.max(z0, Math.min(z1, z)) });
  // Furniture stands along the walls, so walkers keep off them.
  const room = (k: number) => {
    const m = centre(k);
    return spot(m.x - hall.w + 1.1, m.x + hall.w - 1.1, m.z - hall.d + 1.05, m.z + hall.d - 0.5);
  };
  const all = [room(i), ...(late ? [spot(c.x - hall.span, c.x + hall.span, c.z + hall.d - 1, c.z + hall.d + hall.gap + 1.4)] : [])];
  if (open) {
    const n = centre(i + 1);
    all.push(spot(n.x - hall.span + radius, n.x + hall.span - radius, n.z + hall.d - 1.2, c.z - hall.d + 1.4));
    if (i + 1 < roomCount) all.push(room(i + 1));
  }
  return all.reduce((a, b) => (Math.hypot(b.x - x, b.z - z) < Math.hypot(a.x - x, a.z - z) ? b : a));
}
/** The door of each house in its world, and the way it faces. */
export const gates: Record<GelaId, { x: number; z: number; yaw: number }> = {
  ku: { x: 0, z: -11.6, yaw: 0 },
  zientzia: { x: 0, z: -11.6, yaw: 0 },
  bira: { x: 0, z: -11.6, yaw: 0 },
  french: { x: -7.6, z: -12.6, yaw: 0.5 },
  english: { x: -9.8, z: -11.6, yaw: 0.62 },
};
/** A point seen from a gate: to its side and in front. */
export const fromGate = (id: GelaId, side: number, front: number): [number, number] => {
  const g = gates[id];
  return [g.x + Math.cos(g.yaw) * side + Math.sin(g.yaw) * front, g.z - Math.sin(g.yaw) * side + Math.cos(g.yaw) * front];
};
/** What the house takes up: nobody walks through it. */
export const wallsOf = (id: GelaId) => [-1.75, 0, 1.75].map((side) => fromGate(id, side, -1.5)).map(([x, z]) => ({ x, z, r: 1.55 }));

import { tx, type Text } from '../grand/logic/util';

/**
 * Second quarter of the worlds that have one: a big round square beyond a bridge, north of the first.
 * Collisions, scenery and drawing all read the shape from here.
 */
export const quarterIds = ['zientzia', 'historia', 'ku', 'natura', 'doinu', 'french'] as const;
export type QuarterId = (typeof quarterIds)[number];
export const isQuarter = (s: string): s is QuarterId => (quarterIds as readonly string[]).includes(s);
export const mainRim = 21.5;
export const square = { x: 0, z: -72, r: 27 };
export const bridge = { half: 3.1, from: -19, to: -47 };
export interface StandAt {
  x: number;
  z: number;
  /** Footprint. Zero can be walked over. */
  r: number;
}
/** n places round the square, leaving the bridge side open. */
function ring(n: number, d: number, r: number, gap = 0.72): StandAt[] {
  return Array.from({ length: n }, (_, i) => {
    // The first is on the left of whoever comes in, and the walk goes clockwise.
    const a = gap + ((Math.PI * 2 - gap * 2) * i) / (n - 1);
    return { x: +(square.x - Math.sin(a) * d).toFixed(2), z: +(square.z + Math.cos(a) * d).toFixed(2), r };
  });
}
const middle = (r: number): StandAt => ({ x: square.x, z: square.z, r });
export const standsOf: Record<QuarterId, StandAt[]> = {
  zientzia: [...ring(10, 19.5, 2.5), middle(5.6)],
  historia: [...ring(8, 19, 2.7), middle(4.6)],
  ku: [...ring(6, 18, 3), middle(4)],
  natura: [
    ...[-1, 0, 1].flatMap((row) => [-1.5, -0.5, 0.5, 1.5].map((c) => ({ x: c * 6.4, z: square.z - 1.5 + row * 6.2, r: 0 }))),
    { x: -17.5, z: square.z + 9.5, r: 2.1 },
    { x: 17.5, z: square.z + 9.5, r: 1.7 },
  ],
  doinu: [...ring(10, 19.5, 2), { x: 0, z: square.z - 3, r: 5.6 }],
  french: [...ring(4, 17.5, 3.1, 1.05), middle(5)],
};
export const quarterNames: Record<QuarterId, Text> = {
  zientzia: tx('Avenida de la Energía', 'Energiaren Etorbidea', 'Energy Avenue'),
  historia: tx('Paseo de las Épocas', 'Aroen Pasealekua', 'Walk of the Ages'),
  ku: tx('Taller de Problemas', 'Problemen Tailerra', 'Problem Workshop'),
  natura: tx('Las Huertas', 'Baratzeak', 'The Gardens'),
  doinu: tx('El Auditorio', 'Auditorioa', 'The Auditorium'),
  french: tx('La cour des mots', 'La cour des mots', 'La cour des mots'),
};
export const quarterHints: Record<QuarterId, Text> = {
  zientzia: tx('De la hoguera a las olas: haz tu propia electricidad', 'Sutik olatuetara: egin zure elektrizitatea', 'From fire to waves: make your own electricity'),
  historia: tx('Habla con gente de ocho épocas y usa sus inventos', 'Hitz egin zortzi arotako jendearekin eta erabili haien asmakizunak', 'Talk to people from eight ages and use their inventions'),
  ku: tx('Problemas nuevos cada vez, a tu nivel', 'Problema berriak aldiro, zure mailan', 'New problems every time, at your level'),
  natura: tx('Siembra, riega y recoge tu cosecha', 'Erein, ureztatu eta bildu zure uzta', 'Sow, water and gather your harvest'),
  french: tx('Relojes, colores y números en francés', 'Erlojuak, koloreak eta zenbakiak frantsesez', 'Clocks, colours and numbers in French'),
  doinu: tx('Diez instrumentos y música para escuchar', 'Hamar musika-tresna eta entzuteko musika', 'Ten instruments and music to listen to'),
};
/** Where the quick way there leaves the player, looking north. */
export const quarterDoor = { x: 0, z: square.z + 23.5, yaw: Math.PI };

const inSquare = (x: number, z: number, pad = 0) => Math.hypot(x - square.x, z - square.z) < square.r + pad;
const onBridge = (x: number, z: number, pad = 0) => Math.abs(x - square.x) < bridge.half + pad && z < bridge.from + pad && z > bridge.to - pad;
/** Scenery leaves this ground free. */
export const inQuarter = (id: string, x: number, z: number, pad = 0) => isQuarter(id) && (inSquare(x, z, pad) || onBridge(x, z, pad));

/** Keeps a walker on the world: first square, bridge or second square, whichever is nearest. */
export function keepOn(id: string, x: number, z: number, radius: number) {
  const d = Math.hypot(x, z);
  if (d <= mainRim) return { x, z };
  const spots = [{ x: (x * mainRim) / d, z: (z * mainRim) / d }];
  if (isQuarter(id)) {
    const half = bridge.half - radius,
      bx = Math.max(-half, Math.min(half, x)),
      bz = Math.max(bridge.to, Math.min(bridge.from, z));
    spots.push({ x: bx, z: bz });
    const dx = x - square.x,
      dz = z - square.z,
      e = Math.hypot(dx, dz) || 1,
      rim = square.r - 1.4;
    spots.push(e <= rim ? { x, z } : { x: square.x + (dx * rim) / e, z: square.z + (dz * rim) / e });
  }
  let best = spots[0];
  for (const s of spots) if (Math.hypot(s.x - x, s.z - z) < Math.hypot(best.x - x, best.z - z)) best = s;
  if (isQuarter(id) && z < bridge.to)
    for (const p of standsOf[id]) {
      if (!p.r) continue;
      const dx = best.x - p.x,
        dz = best.z - p.z,
        e = Math.hypot(dx, dz) || 0.001,
        min = p.r + 0.6 + radius;
      if (e < min) best = { x: p.x + (dx / e) * min, z: p.z + (dz / e) * min };
    }
  return best;
}

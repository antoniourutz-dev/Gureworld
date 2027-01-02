import { helipad, places } from '../world/villagePlan';

/** Everything that hangs over the valley. Collisions, scenery, the map and the tests read it. */
export const skyIds = ['ku', 'doinu', 'bira', 'zientzia', 'natura', 'historia', 'arte', 'english'] as const;
export type SkyId = (typeof skyIds)[number];
export interface Isle {
  id: SkyId | 'habia';
  x: number;
  y: number;
  z: number;
  /** Radius of the flat top. */
  r: number;
}
const height: Record<SkyId, number> = { ku: 40, doinu: 46, bira: 42, zientzia: 50, natura: 38, historia: 44, arte: 36, english: 34 };
/** Each island floats near the arch of its world, a little towards the square, so it is found by looking up. */
export const isles: Isle[] = [
  ...skyIds.map((id): Isle => {
    const p = places[id],
      d = Math.hypot(p.x, p.z),
      k = Math.max(0, d - 16) / d;
    return { id, x: Math.round(p.x * k), y: height[id], z: Math.round(p.z * k), r: 9 };
  }),
  { id: 'habia', x: 0, y: 76, z: -44, r: 11 },
];
export const isle = (id: Isle['id']) => isles.find((i) => i.id === id)!;
/** Where the arch of an island stands, and where a visitor comes back out. */
export const isleDoor = (i: Isle): [number, number, number] => [i.x, i.y, i.z - 3.4];
export const isleBack = (i: Isle): [number, number, number] => [i.x, i.y + 0.05, i.z];
/** Rock hangs this far below the grass. */
export const rootDepth = (i: Isle) => i.r * 1.15;
export const ceiling = 104;

/** Solid grass of an island, for someone at or above it. */
export function isleGround(x: number, z: number, y: number) {
  let best = -Infinity;
  for (const i of isles) if (y >= i.y - 0.7 && i.y > best && (x - i.x) ** 2 + (z - i.z) ** 2 < (i.r + 0.2) ** 2) best = i.y;
  return best;
}
/** Pushes a flyer out of the rock below the grass. */
export function isleWalls(x: number, z: number, y: number, radius: number) {
  for (const i of isles) {
    const down = i.y - 0.7 - y;
    if (down <= 0 || y + 1.6 < i.y - rootDepth(i)) continue;
    const r = i.r * Math.max(0.12, 1 - Math.max(0, down - 1.6) / rootDepth(i)) + radius,
      dx = x - i.x,
      dz = z - i.z,
      d = Math.hypot(dx, dz) || 0.001;
    if (d < r) {
      x = i.x + (dx / d) * r;
      z = i.z + (dz / d) * r;
    }
  }
  return { x, z };
}

export interface Course {
  id: 'haizea' | 'hodeiak' | 'herensuge' | 'posta' | 'soros';
  rotorOnly?: boolean;
  color: string;
  /** Seconds for one, two and three stars. */
  par: [number, number, number];
  rings: [number, number, number][];
}
const spiral = (n: number, a0: number, turn: number, r0: number, r1: number, y0: number, y1: number, cx = 0, cz = 0) =>
  Array.from({ length: n }, (_, i): [number, number, number] => {
    const k = i / (n - 1),
      a = a0 + turn * k,
      r = r0 + (r1 - r0) * k;
    return [Math.round(cx + Math.sin(a) * r), Math.round(y0 + (y1 - y0) * k + Math.sin(k * 9) * 3), Math.round(cz + Math.cos(a) * r)];
  });
export const courses: Course[] = [
  { id: 'haizea', color: '#ffd23e', par: [75, 48, 34], rings: spiral(9, 0.5, 4.4, 34, 44, 13, 27) },
  { id: 'hodeiak', color: '#6fd8ff', par: [95, 62, 46], rings: spiral(12, 2.4, -5.6, 58, 82, 26, 60) },
  { id: 'herensuge', color: '#ff7a5c', par: [105, 70, 52], rings: spiral(14, 4.2, 9.2, 88, 30, 30, 92, 0, -8) },
  // Climb straight from the H, then trace a gentle arc to the river.
  {
    id: 'posta', rotorOnly: true, color: '#47ffdf', par: [120, 58, 34],
    rings: [
      [helipad.x, 12, helipad.z], [-17, 15, -47], [-13, 19, -26], [3, 21, -11],
      [24, 21, 0], [45, 18, 8], [65, 16, 5], [78, 13, -10], [78, 11, -32],
    ],
  },
  // Follow the coastline north, clear the treetops and bring the kit back to the airfield.
  {
    id: 'soros', rotorOnly: true, color: '#ffac62', par: [135, 62, 33],
    rings: [
      [78, 13, -50], [72, 18, -70], [59, 23, -86], [37, 29, -93],
      [13, 31, -95], [-12, 27, -96], [-32, 23, -88], [-42, 18, -67],
      [-37, 14, -52], [-19, 10, -48],
    ],
  },
];
export const ringR = 4.2;
/** The inside of an island, as the app names it. */
export type InsideId = `saber_${SkyId}`;
export const insideOf = (s: string | null) => (s?.startsWith('saber_') ? (s.slice(6) as SkyId) : null);

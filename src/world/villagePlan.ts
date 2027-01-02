/**
 * The one plan of the valley. Scenery, collisions, signs, trails, the minimap and fast travel all read it,
 * and tests/plan.test.ts fails if two places overlap or something blocks a trail.
 *
 * Four quarters surround the square so each direction means something:
 *   north  hill of challenges   Ku, Doinu, Arena
 *   east   riverside            English Harbour, Arte; Zientzia and French across the bridge
 *   south  old forest           Bira, Natura, Historia (and home)
 *   west   play quarter         Plaza Sonora, Jolas Parkea, Arcade
 */
export type PlaceId = 'ku' | 'doinu' | 'bira' | 'natura' | 'historia' | 'english' | 'french' | 'arte' | 'zientzia' | 'arcade';
type Vec3 = [number, number, number];

/** The valley floor is flat out to `flat` metres. Walkers stop at `edge`, where the hills begin. */
export const valley = { flat: 134, edge: 137, river: 78, bridge: [70.5, 85.5] as const };

const place = (x: number, z: number, faceX: number, faceZ: number, color: string, ground: string) => {
  const n = Math.hypot(faceX, faceZ);
  const f = [faceX / n, faceZ / n] as const;
  /** Forward along the way people arrive, sideways to the right of the arch. */
  const at = (forward: number, side = 0): Vec3 => [
    x + f[0] * forward + f[1] * side,
    0,
    z + f[1] * forward - f[0] * side,
  ];
  return { x, z, f, yaw: Math.atan2(f[0], f[1]), color, ground, at, door: at(2.2), back: at(6.4) };
};

export const places = {
  ku: place(-70, -70, 1, 1, '#f0a020', '#c9b552'),
  doinu: place(54, -74, -54, 74, '#a45ee0', '#a9b86a'),
  bira: place(-70, 70, 1, -1, '#17a897', '#4f9a52'),
  natura: place(-26, 92, 26, -42, '#34b45a', '#4c9f3c'),
  historia: place(28, 100, -28, -50, '#e0693a', '#c8b67c'),
  english: place(60, -34, 0, 1, '#ee5b3a', '#d8c78c'),
  french: place(102, -38, 0, 1, '#3f6fe0', '#c9c4b0'),
  arte: place(60, 34, 0, -1, '#e8488a', '#b9c07c'),
  zientzia: place(116, 0, -1, 0, '#2d8ce0', '#8fb48a'),
  arcade: place(-104, 0, 1, 0, '#c455e6', '#8cb86a'),
} satisfies Record<PlaceId, ReturnType<typeof place>>;
export const placeIds = Object.keys(places) as PlaceId[];

/** A tall landmark behind each arch, the same one that stands for the world on the picture map. */
export const landmarkSpots = Object.fromEntries(
  (
    [
      ['ku', -12, 0, 3.1],
      ['doinu', -12.5, 0, 3.9],
      ['bira', -12.5, 0, 3.4],
      ['natura', -11.8, 0, 2.4],
      ['historia', -13, 0, 5.4],
      ['english', -10.6, 0, 2.3],
      ['french', -11, 0, 3],
      ['arte', -10.2, 0, 2.9],
      ['zientzia', -11, -5, 4.4],
      ['arcade', -10, 0, 3],
    ] as const
  ).map(([id, back, side, r]) => {
    const [x, , z] = places[id].at(back, side);
    return [id, { x, z, r }];
  }),
) as Record<PlaceId, { x: number; z: number; r: number }>;
/** One small themed group at each side of an arch. */
export const propSpots = placeIds.flatMap((id) => [-1, 1].map((side) => ({ id, side, at: places[id].at(0.6, side * 6.6) })));

export const home = { x: 50, z: 66, door: [50, 0, 60.4] as Vec3, back: [50, 0, 58] as Vec3 };
export const garden = { x: 20, z: 46, w: 6.2, d: 4.8 };
export const arena = { x: 0, z: -98, r: 17.5 };
export const sonora = { x: -46, z: 0, r: 7 };
/** A mown strip where the plane for Haizealde waits. */
export const airfield = { x: -17, z: -56, r: 6.2, half: 17 };
/** The north apron, clear of the windsock, the biplane and its boarding point. */
export const helipad = { x: airfield.x, z: airfield.z - 10, radius: 3.8 };
export function atHelipad(p: {x: number; y: number; z: number}) {
  return Math.abs(p.y) < 1.5 && Math.hypot(p.x - helipad.x, p.z - helipad.z) <= helipad.radius;
}
/** Swings, seesaw, pump and apple tree: see src/parkea. */
/** The time machine and its clockmaker: see src/denbora. */
export const clockSpot = { x: -34, z: -11, r: 6.2, yaw: 0.72 };
/** A point beside the machine: metres to its right and in front of it. */
export const byClock = (right: number, front: number): [number, number] => {
  const c = Math.cos(clockSpot.yaw),
    s = Math.sin(clockSpot.yaw);
  return [clockSpot.x + right * c + front * s, clockSpot.z - right * s + front * c];
};
export const machines = { x: 31, z: -21, r: 7.4 };
export const park = { x: -76, z: -30, r: 9.2 };
/** Eight even slots on the square leave its four avenues and four diagonals open. */
export const square = {
  r: 15.6,
  shop: [11.6, 0, -4.9] as Vec3,
  stories: [-11.6, 0, -4.9] as Vec3,
  sign: [11.4, 0, 4.9] as Vec3,
  board: [-11.4, 0, 4.9] as Vec3,
  benches: [
    [-4.9, -11.9, 0],
    [4.9, -11.9, 0],
    [-4.9, 12.4, Math.PI],
    [4.9, 12.4, Math.PI],
  ] as const,
};

/** Trails keep the colour of the world they lead to. */
export const trails = [
  { id: 'north', from: [0, -14.6], to: [0, -82.5], w: 3.8, color: '#d9534a' },
  { id: 'ku', from: [-10.6, -10.6], to: [-66.6, -66.6], w: 3.6, color: places.ku.color },
  { id: 'doinu', from: [9, -12.33], to: [51.2, -70.2], w: 3.6, color: places.doinu.color },
  { id: 'east', from: [14.6, 0], to: [71, 0], w: 3.8, color: places.zientzia.color },
  { id: 'bridge-end', from: [85, 0], to: [111.4, 0], w: 3.8, color: places.zientzia.color },
  { id: 'english', from: [60, -1.9], to: [60, -29.4], w: 3.4, color: places.english.color },
  { id: 'french', from: [102, -1.9], to: [102, -33.4], w: 3.4, color: places.french.color },
  { id: 'arte', from: [60, 1.9], to: [60, 29.4], w: 3.4, color: places.arte.color },
  { id: 'home', from: [8.8, 11.9], to: [49.3, 59.6], w: 3.2, color: '#d79a3c' },
  { id: 'south', from: [0, 14.6], to: [0, 50.4], w: 3.8, color: '#6fae3c' },
  { id: 'natura', from: [0, 50], to: [-23.6, 88.1], w: 3.4, color: places.natura.color },
  { id: 'historia', from: [0, 50], to: [25.8, 96], w: 3.4, color: places.historia.color },
  { id: 'bira', from: [-10.6, 10.6], to: [-66.6, 66.6], w: 3.6, color: places.bira.color },
  { id: 'west', from: [-14.6, 0], to: [-99.4, 0], w: 3.6, color: places.arcade.color },
  { id: 'park', from: [-68, -1.8], to: [-68, -26.6], w: 3, color: '#f2c21c' },
] as const;

/** Timber houses fill the gaps between trails and face the square. */
export const houses = [
  // centre X/Z, frontage, depth, eaves, angle, trim
  [-10, -25, 7.2, 6, 6.6, 0, '#982e24'],
  [10, -25, 7.4, 6, 5.8, 0, '#145348'],
  [-23, -10.4, 6.7, 5.6, 5.6, Math.PI / 2, '#326354'],
  [-23, 10.4, 6.9, 6, 6.2, Math.PI / 2, '#8e2921'],
  [-10, 25, 7, 6, 6.4, Math.PI, '#9b4123'],
  [10, 25, 7, 6, 5.8, Math.PI, '#245845'],
  [23, 10.4, 7, 6, 6, -Math.PI / 2, '#973820'],
  [23, -10.4, 6.8, 6, 5.6, -Math.PI / 2, '#355676'],
  [-79.5, 78.8, 7.2, 6, 5.6, Math.PI / 2, '#17695f'],
  [89, 16.3, 7.6, 6, 5.8, Math.PI, '#9b3322'],
] as const;
export const footprints = houses.map(([x, z, width, depth, h, angle], i) => {
  const side = Math.abs(Math.sin(angle)) > 0.5;
  const dx = (side ? depth : width) * 0.5,
    dz = (side ? width : depth) * 0.5;
  return {
    id: 'caserio_' + i,
    minX: x - dx,
    maxX: x + dx,
    minZ: z - dz,
    maxZ: z + dz,
    minY: -1,
    maxY: h + 3,
    blocksCamera: true,
  };
});

/** Lamps mark the gates of the square, the bridge and every arch. */
export const lamps: [number, number][] = [
  ...[-3, 3].flatMap((s): [number, number][] => [
    [s, -15],
    [s, 15],
    [-15, s],
    [15, s],
    [69.4, s * 1.15],
    [87.6, s * 1.15],
  ]),
  ...placeIds.flatMap((id) =>
    [-3.3, 3.3].map((side): [number, number] => {
      const [x, , z] = places[id].at(6.2, side);
      return [x, z];
    }),
  ),
];

/** The line that brings electricity from the mill, along the east trail and over the river. */
export const cableZ = 3.7;
export const cablePosts: [number, number][] = [17, 25, 33, 41, 49, 57, 63.4, 71, 86.2].map((x) => [x, cableZ]);

/** The bakery and the school, two small houses by the south gate. */
export const ovenAt: [number, number] = [-5.3, 19.6];
export const schoolAt: [number, number] = [5.3, 19.6];

/** Shade trees flank the diagonals, then thin out towards the quarters. x, z, size, autumn. */
const planted: [number, number, number, boolean?][] = [
  ...(['ku', 'doinu', 'bira', 'home'] as const).flatMap((id): [number, number, number, boolean?][] => {
    const { from, to } = trails.find((t) => t.id === id)!;
    const a = Math.atan2(to[0] - from[0], to[1] - from[1]);
    return [-0.2, 0.2].map((d) => [Math.sin(a + d) * 19, Math.cos(a + d) * 19, 0.72, id === 'ku']);
  }),
  // Avenues: a pair of trees every few steps along the long trails
  ...trails.flatMap((t, i): [number, number, number, boolean?][] => {
    const dx = t.to[0] - t.from[0],
      dz = t.to[1] - t.from[1],
      len = Math.hypot(dx, dz);
    const list: [number, number, number, boolean?][] = [];
    for (let d = 15; d < len - 11; d += 11)
      for (const s of [-1, 1]) {
        const off = t.w / 2 + 3.1 + ((d * 7 + i * 3 + s) % 4) * 0.5;
        list.push([t.from[0] + (dx * d) / len + (dz / len) * s * off, t.from[1] + (dz * d) / len - (dx / len) * s * off, 0.72 + ((d + i) % 5) * 0.06, t.id === 'ku' || t.id === 'historia']);
      }
    return list;
  }),
  [92, -9, 1.1],
  [58, 72, 0.95],
  [41, 70, 0.9],
];

const distToTrail = (x: number, z: number, t: (typeof trails)[number]) => {
  const [ax, az] = t.from,
    [bx, bz] = t.to;
  const dx = bx - ax,
    dz = bz - az;
  const k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - ax - dx * k, z - az - dz * k) - t.w / 2;
};

/** Round areas that belong to one place. */
export const zones: { id: string; x: number; z: number; r: number }[] = [
  { id: 'square', x: 0, z: 0, r: square.r },
  { id: 'sonora', ...sonora },
  { id: 'arena', ...arena },
  { id: 'home', x: home.x, z: home.z, r: 6.4 },
  { id: 'garden', x: garden.x, z: garden.z, r: 3.9 },
  { id: 'park', ...park },
  { id: 'machines', ...machines },
  { id: 'clock', x: clockSpot.x, z: clockSpot.z, r: clockSpot.r },
  { id: 'airfield', x: airfield.x, z: airfield.z, r: airfield.r },
  ...placeIds.map((id) => ({ id, x: places[id].x, z: places[id].z, r: 5.2 })),
  ...placeIds.map((id) => ({ id: id + '-landmark', ...landmarkSpots[id] })),
];

/** How far a point is from anything built. Negative means inside. */
export function clearance(x: number, z: number, ignore: string[] = []) {
  let d = Infinity;
  for (const t of trails) if (!ignore.includes(t.id)) d = Math.min(d, distToTrail(x, z, t));
  for (const o of zones) if (!ignore.includes(o.id)) d = Math.min(d, Math.hypot(x - o.x, z - o.z) - o.r);
  for (const b of footprints) {
    if (ignore.includes(b.id)) continue;
    const dx = Math.max(b.minX - x, 0, x - b.maxX),
      dz = Math.max(b.minZ - z, 0, z - b.maxZ);
    d = Math.min(d, dx || dz ? Math.hypot(dx, dz) : -1);
  }
  for (const p of propSpots) d = Math.min(d, Math.hypot(x - p.at[0], z - p.at[2]) - 1.6);
  if (!ignore.includes('airfield')) d = Math.min(d, Math.max(Math.abs(x - airfield.x) - 5.8, Math.abs(z - airfield.z) - airfield.half - 0.8));
  return d;
}

export const trees = planted.filter(([x, z], i) => clearance(x, z) > 1 && !(Math.abs(x - airfield.x) < 7.5 && Math.abs(z - airfield.z) < airfield.half + 3) && [ovenAt, schoolAt].every((o) => Math.hypot(o[0] - x, o[1] - z) > 3.4) && Math.abs(x - valley.river) > 14 && !planted.slice(0, i).some((t) => Math.hypot(t[0] - x, t[1] - z) < 4));

/** Riding along a trail is faster than cutting across the grass. */
export const onTrail = (x: number, z: number) => trails.some((t) => distToTrail(x, z, t) < 0.4);

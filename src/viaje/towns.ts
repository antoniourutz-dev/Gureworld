import { atClub, berth, camp, club, docks, groundAt, hash, heading, height, ledges, noise, onStrip, pads, parked, pierAt, tower, roadAt, roadHalf, slopeAt, strips, villages, villageIds, yawOf, type VillageId } from './land';

/** Homes, trees, rocks and everything that stops a car. */
export interface Home {
  x: number;
  z: number;
  y: number;
  yaw: number;
  /** Front, depth and height of the walls. */
  w: number;
  d: number;
  h: number;
  village: VillageId;
  tone: number;
  seed: number;
  /** A house that a letter can be sent to. */
  mark?: LetterHome;
}
export type LetterHome = 'red' | 'blue' | 'tower' | 'tree';
export type SpotId = 'strip' | 'hangar' | 'car' | 'market' | 'quay' | 'press' | 'orchard' | 'bell' | 'lab' | 'suStrip' | 'haStrip' | `house_${LetterHome}` | 'signPort' | 'signApple' | 'signSnow' | 'signSu' | 'camp' | 'pad' | 'dockHome' | 'dockBalea' | 'dockSu' | 'club' | 'berth' | OutSpot;
/** Places that nobody can walk to. */
export type OutSpot = 'slick' | 'song' | 'mother' | 'ridge' | 'blaze';
export interface Spot {
  x: number;
  z: number;
  /** Where the person standing here looks, in three.js yaw. */
  yaw: number;
  r: number;
}
const at = (v: VillageId, dx: number, dz: number, yaw: number, r = 9): Spot => ({ x: villages[v].x + dx, z: villages[v].z + dz, yaw, r });
export const out: Record<OutSpot, Spot & { by: 'boat' | 'heli' }> = {
  slick: { x: 196, z: 664, yaw: 0, r: 62, by: 'boat' },
  song: { x: 24, z: 770, yaw: 0, r: 34, by: 'boat' },
  mother: { x: -250, z: 600, yaw: 0, r: 40, by: 'boat' },
  ridge: { x: -60, z: -290, yaw: 0, r: 130, by: 'heli' },
  blaze: { x: 252, z: -198, yaw: 0, r: 110, by: 'heli' },
};
export const isOut = (id: SpotId): id is OutSpot => id in out;
export const spots: Record<Exclude<SpotId, `house_${LetterHome}` | OutSpot>, Spot> = {
  strip: { x: -262, z: 170, yaw: yawOf(140), r: 9 },
  hangar: { x: -222, z: 184, yaw: yawOf(110), r: 8 },
  car: { x: -196, z: 188, yaw: yawOf(90), r: 5 },
  market: at('portuzar', -9, 17, yawOf(20)),
  quay: at('portuzar', 18, 38, yawOf(0)),
  press: at('sagardi', 19, 5, yawOf(270)),
  orchard: at('sagardi', 25, -46, yawOf(270)),
  bell: at('elurtza', 7, -17, yawOf(180)),
  lab: at('suharri', -8, -6, yawOf(200), 8),
  suStrip: { x: 1006, z: -1062, yaw: yawOf(45), r: 9 },
  haStrip: { x: -2070, z: 172, yaw: yawOf(140), r: 9 },
  camp: { x: camp.x + 3, z: camp.z - 2, yaw: yawOf(330), r: 8 },
  pad: { x: pads.haizealde.x + 7.4, z: pads.haizealde.z + 4, yaw: yawOf(300), r: 8 },
  dockHome: { ...docks.haizealde.on, yaw: yawOf(180), r: 8 },
  dockBalea: { ...docks.balea.on, yaw: yawOf(150), r: 8 },
  dockSu: { ...docks.suharri.on, yaw: yawOf(20), r: 8 },
  club: { ...atClub(6, -4), yaw: club.yaw + Math.PI * 0.86, r: 8 },
  berth: { ...berth.on, yaw: club.yaw, r: 8 },
  signPort: { x: 26, z: 310, yaw: yawOf(320), r: 10 },
  signApple: { x: 293, z: 134, yaw: yawOf(185), r: 10 },
  signSnow: { x: 36, z: -166, yaw: yawOf(80), r: 10 },
  signSu: at('suharri', -24, -22, yawOf(225), 10),
};
/** Ground that must stay free inside each village. */
const keep: Record<VillageId, [number, number, number][]> = {
  portuzar: [[0, 0, 17], [-10, 20, 13], [18, 34, 13], [-58, 34, 8], [40, 30, 9], [-34, 34, 10], [-44, -56, 9], [42, 38, 8]],
  sagardi: [[0, 0, 13], [22, 6, 14], [26, -46, 13], [13, 74, 9]],
  elurtza: [[0, 0, 14], [7, -21, 13], [64, 16, 9], [-16, 42, 15]],
  suharri: [[0, 0, 11], [-8, -6, 8], [-24, -22, 9], [16, -12, 11]],
};
export interface Block {
  x: number;
  z: number;
  /** A round thing has only `r`. A house has its two halves and its turn. */
  r: number;
  hw?: number;
  hd?: number;
  yaw?: number;
}
const span: Record<VillageId, [number, number, number]> = { portuzar: [7.4, 7.2, 3], sagardi: [12.5, 10.5, 2], elurtza: [8.6, 8.4, 2], suharri: [8, 7, 1] };
export const letterHomes: LetterHome[] = ['red', 'blue', 'tower', 'tree'];
function build(): Home[] {
  const out: Home[] = [];
  for (const id of villageIds) {
    const v = villages[id],
      [w0, d0, floors] = span[id],
      max = { portuzar: 24, sagardi: 12, elurtza: 17, suharri: 8 }[id];
    let n = 0;
    for (let i = 0; i < 900 && n < max; i++) {
      const a = i * 2.39996,
        R = (id === 'suharri' ? 13 : 16) + Math.sqrt(i / 900) * (v.r + 6),
        x = v.x + Math.cos(a) * R,
        z = v.z + Math.sin(a) * R,
        s = hash(i + 7, villageIds.indexOf(id) * 31 + 5),
        w = w0 * (0.9 + s * 0.28),
        d = d0 * (0.92 + hash(i, 3) * 0.2),
        room = Math.hypot(w, d) / 2;
      if (id === 'portuzar' && z > v.z + 34) continue;
      if (keep[id].some(([kx, kz, r]) => Math.hypot(v.x + kx - x, v.z + kz - z) < r + room * 0.86)) continue;
      const road = roadAt(x, z);
      if (road && road.d < roadHalf + room + 1.4) continue;
      if (out.some((o) => Math.hypot(o.x - x, o.z - z) < room + Math.hypot(o.w, o.d) / 2 + 0.5)) continue;
      const y = groundAt(x, z);
      if (y < 1.4 || Math.abs(y - v.y) > 5) continue;
      // The door looks at the road when it is near, and at the square when it is not.
      const to = road && road.d < 19 ? Math.atan2(road.p.x - x, road.p.z - z) : Math.atan2(v.x - x, v.z - z);
      const fl = Math.max(1, floors - (hash(i, 9) < 0.4 ? 1 : 0));
      out.push({ x, z, y: Math.min(y, v.y), yaw: Math.round(to / (Math.PI / 8)) * (Math.PI / 8), w, d, h: fl * 2.9 + (id === 'sagardi' ? 1.2 : 0.5), village: id, tone: Math.floor(hash(i, 12) * 6), seed: i });
      n++;
    }
  }
  // Four homes of Sagardi receive letters: each one can be told from the others.
  const own = out.filter((h) => h.village === 'sagardi').sort((p, q) => Math.hypot(p.x - 280, p.z - 60) - Math.hypot(q.x - 280, q.z - 60));
  letterHomes.forEach((m, i) => own[i * 2] && (own[i * 2].mark = m));
  return out;
}
export const homes = build();
export const doorOf = (h: Home, out = 3.2): { x: number; z: number } => ({ x: h.x + Math.sin(h.yaw) * (h.d / 2 + out), z: h.z + Math.cos(h.yaw) * (h.d / 2 + out) });
export function spotOf(id: SpotId): Spot {
  if (id.startsWith('house_')) {
    const h = homes.find((q) => q.mark === id.slice(6))!;
    return { ...doorOf(h, 2.2), yaw: h.yaw, r: 4.4 };
  }
  return isOut(id) ? out[id] : spots[id as keyof typeof spots];
}

// ---- Trees and rocks ----
export type Kind = 'pine' | 'oak' | 'apple' | 'palm';
export interface Tree {
  x: number;
  y: number;
  z: number;
  s: number;
  kind: Kind;
  turn: number;
}
const free = (x: number, z: number, gap = 0) => {
  if (onStrip(x, z, 42) || Object.values(strips).some((s) => Math.hypot(s.x - x, s.z - z) < 36)) return false;
  if (Object.values(pads).some((p) => Math.hypot(p.x - x, p.z - z) < 17) || Math.hypot(tower.x - x, tower.z - z) < 11 || Math.hypot(camp.x - x, camp.z - z) < 15) return false;
  if (ledges.some((p) => Math.hypot(p.x - x, p.z - z) < 11)) return false;
  // The beach of the sailing school stays open, and so does its view of the sea.
  if (Math.hypot(club.x - x, club.z - z) < 17 || Math.hypot(atClub(20, 0).x - x, atClub(20, 0).z - z) < 15) return false;
  const r = roadAt(x, z);
  if (r && r.d < roadHalf + 3.4 + gap) return false;
  for (const h of homes) if (Math.abs(h.x - x) < 11 && Math.abs(h.z - z) < 11) return false;
  for (const s of Object.values(spots)) if (Math.hypot(s.x - x, s.z - z) < 8) return false;
  return true;
};
function plant(): Tree[] {
  const out: Tree[] = [];
  const add = (kind: Kind, x: number, z: number, s: number) => out.push({ x, y: groundAt(x, z) - 0.1, z, s, kind, turn: hash(x | 0, z | 0) * 6.28 });
  // Woods come in patches, with meadows between them.
  for (let i = -36; i <= 36; i++)
    for (let j = -36; j <= 36; j++) {
      const x = i * 12.5 + (hash(i, j) - 0.5) * 11,
        z = j * 12.5 + (hash(j, i + 90) - 0.5) * 11,
        y = groundAt(x, z);
      if (y < 2.6 || y > 104) continue;
      const wood = noise(x * 0.013 + 40, z * 0.013 + 12),
        p = hash(i + 200, j + 77);
      if (p > smoothPatch(wood) || !free(x, z)) continue;
      const v = villageIds.find((k) => Math.hypot(villages[k].x - x, villages[k].z - z) < villages[k].r + 8);
      if (v && p > 0.12) continue;
      const g = slopeAt(x, z);
      if (Math.hypot(g.x, g.z) > 0.85) continue;
      const cold = y > 34 + noise(x * 0.05, z * 0.05) * 16;
      add(cold ? 'pine' : p < 0.06 ? 'pine' : 'oak', x, z, 0.78 + hash(i, j + 300) * 0.6);
    }
  // The orchard, in rows.
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 12; j++) {
      const x = 322 + i * 9.4,
        z = -28 + j * 10.4;
      if (free(x, z, -2) && groundAt(x, z) > 3) add('apple', x, z, 0.86 + hash(i, j) * 0.2);
    }
  for (const [cx, cz, r, n, kind] of [
    [-2100, 150, 215, 150, 'oak'],
    [1010, -1090, 240, 120, 'palm'],
    [330, 900, 122, 74, 'pine'],
  ] as const)
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996,
        R = Math.sqrt((i + 0.5) / n) * r,
        x = cx + Math.cos(a) * R,
        z = cz + Math.sin(a) * R,
        y = groundAt(x, z),
        g = slopeAt(x, z);
      if (y < 2 || y > 34 || Math.hypot(g.x, g.z) > 0.5 || !free(x, z)) continue;
      if (Math.hypot(villages.suharri.x - x, villages.suharri.z - z) < 40 && i % 3) continue;
      add(kind, x, z, 0.8 + hash(i, 4) * 0.5);
    }
  return out;
}
const smoothPatch = (w: number) => Math.max(0.02, Math.min(0.94, (w - 0.4) * 4.2));
export const trees = plant();
export const rocks = (() => {
  const out: { x: number; y: number; z: number; s: number; turn: number }[] = [];
  for (let i = 0; i < 900 && out.length < 190; i++) {
    const su = i % 5 === 0,
      a = i * 2.39996,
      R = Math.sqrt((i % 300) / 300) * (su ? 240 : 440),
      x = (su ? 1010 : 0) + Math.cos(a) * R,
      z = (su ? -1090 : 0) + Math.sin(a) * R,
      y = groundAt(x, z);
    if (y < 0.4 || !free(x, z, 1) || villageIds.some((k) => Math.hypot(villages[k].x - x, villages[k].z - z) < villages[k].r)) continue;
    out.push({ x, y, z, s: 0.5 + hash(i, 8) ** 2 * 2.4, turn: a });
  }
  return out;
})();
/** Trees that catch fire in the story, far from any home. */
export const fires = (() => {
  const c = trees.filter((t) => t.kind !== 'apple' && t.x > 230 && t.x < 420 && t.z > -290 && t.z < -60 && t.y < 60 && villageIds.every((k) => Math.hypot(villages[k].x - t.x, villages[k].z - t.z) > villages[k].r + 40));
  const got: Tree[] = [];
  for (const t of c) if (got.length < 3 && got.every((g) => Math.hypot(g.x - t.x, g.z - t.z) > 58)) got.push(t);
  return got.map((t) => ({ x: t.x + 1.5, y: t.y, z: t.z + 1.5 }));
})();
/** Clean water near the fires, to fill the bucket. */
export const pool = { x: 476, z: -168 };
export const lighthouse = { x: villages.portuzar.x - 58, z: villages.portuzar.z + 34 };
export const belfry = { x: villages.elurtza.x + 7, z: villages.elurtza.z - 26 };
export const pressHouse = { x: villages.sagardi.x + 31, z: villages.sagardi.z + 8 };
export const dome = { x: villages.suharri.x + 16, z: villages.suharri.z - 12 };
export const hangar = { x: -232, z: 204, yaw: Math.PI };
export const tents = [
  { x: camp.x - 5, z: camp.z + 5, yaw: 0.5 },
  { x: camp.x + 3.6, z: camp.z + 7.4, yaw: -0.25 },
];
/** Hut of the sailing school, and the dinghy on its trolley that shows the parts of a boat. */
export const clubHut = atClub(-8, 0);
export const rigged = atClub(5, 6.5);
export const stalls = [
  [-16, 24, 0.2],
  [-6, 27, -0.05],
  [4, 26, -0.2],
].map(([x, z, yaw]) => ({ x: villages.portuzar.x + x, z: villages.portuzar.z + z, yaw: yaw + Math.PI }));

// ---- What stops you ----
const cell = 14,
  grid = new Map<number, Block[]>();
const k2 = (i: number, j: number) => (i + 2048) * 4096 + j + 2048;
function solid(b: Block) {
  const r = b.hw ? Math.hypot(b.hw, b.hd!) : b.r;
  for (let i = Math.floor((b.x - r - 2) / cell); i <= Math.floor((b.x + r + 2) / cell); i++)
    for (let j = Math.floor((b.z - r - 2) / cell); j <= Math.floor((b.z + r + 2) / cell); j++) {
      const k = k2(i, j);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k)!.push(b);
    }
}
for (const h of homes) solid({ x: h.x, z: h.z, r: 0, hw: h.w / 2 + 0.1, hd: h.d / 2 + 0.1, yaw: h.yaw });
for (const t of trees) solid({ x: t.x, z: t.z, r: t.kind === 'apple' ? 0.28 : 0.42 * t.s });
for (const r of rocks) if (r.s > 0.9) solid({ x: r.x, z: r.z, r: r.s * 0.8 });
for (const s of stalls) solid({ x: s.x, z: s.z, r: 0, hw: 2, hd: 0.8, yaw: s.yaw });
solid({ x: lighthouse.x, z: lighthouse.z, r: 3 });
solid({ x: belfry.x, z: belfry.z, r: 0, hw: 4, hd: 6.4, yaw: 0 });
solid({ x: pressHouse.x, z: pressHouse.z, r: 0, hw: 5, hd: 7, yaw: 0 });
solid({ x: tower.x, z: tower.z, r: 3.1 });
for (const t of tents) solid({ x: t.x, z: t.z, r: 0, hw: 2.1, hd: 2.6, yaw: t.yaw });
solid({ ...clubHut, r: 0, hw: 4.3, hd: 2.9, yaw: club.yaw });
solid({ ...rigged, r: 1.25 });
solid({ x: dome.x, z: dome.z, r: 5.4 });
solid({ x: hangar.x, z: hangar.z, r: 0, hw: 11, hd: 7.4, yaw: 0 });
/** Moves a round body out of whatever it has entered. */
export function pushOut(x: number, z: number, r: number) {
  let hit = 0,
    nx = 0,
    nz = 0;
  for (const b of grid.get(k2(Math.floor(x / cell), Math.floor(z / cell))) ?? []) {
    if (b.hw) {
      const c = Math.cos(b.yaw!),
        s = Math.sin(b.yaw!),
        dx = x - b.x,
        dz = z - b.z,
        u = dx * c - dz * s,
        v = dx * s + dz * c,
        ox = b.hw + r - Math.abs(u),
        oz = b.hd! + r - Math.abs(v);
      if (ox <= 0 || oz <= 0) continue;
      const m = Math.min(ox, oz),
        a = ox < oz ? Math.sign(u) || 1 : 0,
        q = ox < oz ? 0 : Math.sign(v) || 1;
      nx = a * c + q * s;
      nz = -a * s + q * c;
      x += nx * m;
      z += nz * m;
      hit = Math.max(hit, m);
    } else {
      const dx = x - b.x,
        dz = z - b.z,
        d = Math.hypot(dx, dz) || 0.001,
        m = b.r + r - d;
      if (m <= 0) continue;
      nx = dx / d;
      nz = dz / d;
      x += nx * m;
      z += nz * m;
      hit = Math.max(hit, m);
    }
  }
  return { x, z, hit, nx, nz };
}
/** Dry land where shoes and wheels may go. */
export function walkable(x: number, z: number) {
  const p = villages.portuzar;
  if (Math.abs(x - p.x) < 56 && z < p.z + 43 && z > p.z) return true;
  return height0(x, z) > 0.35 || !!pierAt(x, z);
}
/** Firm ground with nothing on it. */
export const standable = (x: number, z: number) => walkable(x, z) && pushOut(x, z, 0.4).hit < 0.01;
/** The closest place where somebody can stand. */
export function footing(x: number, z: number) {
  if (standable(x, z)) return { x, z };
  for (let r = 0.3; r < 40; r += 0.3 + r * 0.06)
    for (let i = 0; i < 24; i++) {
      const a = i * 0.2618,
        q = { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r };
      if (standable(q.x, q.z)) return q;
    }
  return { x, z };
}
const height0 = (x: number, z: number) => groundAt(x, z);
export { heading, height, parked };

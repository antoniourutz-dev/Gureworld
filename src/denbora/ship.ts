/** The Victoria, from the hold to the crow's nest. Metres from the foot of the mainmast, with the bow towards +x. */
export const ship = {
  /** Walls of the two castles. */
  castle: 7.75,
  stern: -14.2,
  bow: 13.6,
  /** Half width amidships. */
  beam: 4.72,
  /** Height of the castle decks and of the floor of the hold, seen from the main deck. */
  high: 2.35,
  hold: -2.7,
  holdEnd: 7.5,
  /** Stairs: from the main deck end to the other one. */
  down: { from: -2.5, to: -5.9, z: [1.85, 3.05] as const },
  aft: { from: -5.0, to: -7.75, z: [3.45, 4.7] as const },
  fore: { from: 5.0, to: 7.75, z: [3.45, 4.7] as const },
  nest: { y: 7.6, r: 1.25 },
  /** Foot of the shrouds, to climb and to come back. */
  shrouds: [0.1, -4.05] as const,
  doorway: 0.75,
};
const { castle, beam, high, hold } = ship;
/** Half width of the hull at deck height. */
export const wide = (x: number) => {
  if (x < -8) return beam - ((-8 - x) / 6.2) ** 1.6 * 1.05;
  if (x > 6) return beam * Math.sqrt(Math.max(0.04, 1 - ((x - 6) / 8.6) ** 2));
  return beam;
};
type Stair = { from: number; to: number; z: readonly [number, number] };
const along = (s: Stair, x: number) => (x - s.from) / (s.to - s.from);
const on = (s: Stair, x: number, z: number, slack = 0) => { const k = along(s, x); return k >= 0 && k <= 1 && z > s.z[0] - slack && z < s.z[1] + slack; };
/** Height of the floor that somebody at height `y` stands on. */
export function shipFloor(x: number, z: number, y: number) {
  const here: number[] = [];
  const reach = y + 0.5;
  if (Math.hypot(x, z) < ship.nest.r + 0.1) here.push(ship.nest.y);
  if (Math.abs(x) >= castle) here.push(high);
  if (!on(ship.down, x, z)) here.push(0);
  else here.push(hold * along(ship.down, x));
  for (const s of [ship.aft, ship.fore]) if (on(s, x, z)) here.push(high * along(s, x));
  if (Math.abs(x) < ship.holdEnd) here.push(hold);
  const best = Math.max(...here.filter((h) => h <= reach));
  return Number.isFinite(best) ? best : hold;
}
const R = 0.42;
/** Keeps somebody at height `y` inside the ship, out of the walls and off the open hatch. */
export function shipWalls(x: number, z: number, y: number) {
  if (y > ship.nest.y - 1.2) {
    // Round the mast, inside the basket
    const d = Math.hypot(x, z) || 0.001,
      k = Math.max(0.46, Math.min(ship.nest.r - 0.3, d)) / d;
    return { x: x * k, z: z * k };
  }
  const box = (x0: number, x1: number, z0: number, z1: number) => {
    if (x <= x0 || x >= x1 || z <= z0 || z >= z1) return;
    const out = [x - x0, x1 - x, z - z0, z1 - z],
      m = out.indexOf(Math.min(...out));
    if (m === 0) x = x0;
    else if (m === 1) x = x1;
    else if (m === 2) z = z0;
    else z = z1;
  };
  const inside = (w: number) => (z = Math.max(-w, Math.min(w, z)));
  const { down, aft, fore } = ship;
  if (y < -0.45) {
    x = Math.max(-ship.holdEnd + R, Math.min(ship.holdEnd - R, x));
    // The steps are solid from below and from the sides; on them, one stays between the rails.
    if (y < hold + 0.35) box(down.to + 1.0, down.from + R, down.z[0] - R, down.z[1] + R);
    else if (on(down, x, z, 0.3)) z = Math.max(down.z[0] + 0.25, Math.min(down.z[1] - 0.25, z));
    inside(beam - 1.75);
    return { x, z };
  }
  // Coming up through the hatch, or walking round it
  if (y < 1.6) {
    const k = along(down, x);
    if (on(down, x, z) && (y < -0.04 || k < 0.14)) z = Math.max(down.z[0] + 0.25, Math.min(down.z[1] - 0.25, z));
    else if (k > 0.02) box(down.to - R, down.from + 0.05, down.z[0] - R, down.z[1] + R);
    // Under the stairs to the castles
    for (const s of [aft, fore]) {
      const rise = high * along(s, x);
      if (rise > y + 0.5 && z > s.z[0] - R) z = s.z[0] - R;
    }
  }
  const side = Math.sign(x) || 1,
    upstairs = y > high - 0.45,
    stairs = z > aft.z[0] - 0.05;
  // The walls of the castles have a door below and a rail above, open at the stairs.
  const gap = Math.abs(Math.abs(x) - castle);
  if (gap < R) {
    const open = upstairs ? stairs : Math.abs(z) < ship.doorway - 0.18 || (stairs && y > 1.2);
    if (!open) x = side * (castle + (Math.abs(x) > castle ? R : -R));
    else if (!upstairs && !stairs) z = Math.max(-ship.doorway + 0.3, Math.min(ship.doorway - 0.3, z));
  }
  // Masts of the castles; indoors, the tiller and the stove
  for (const [a, b, r] of upstairs ? ([[-10.6, 0, 0.5], [9.6, 0, 0.5]] as const) : ([[-10.6, 0, 0.45], [9.6, 0, 0.45], [11.1, 1.55, 0.95], [-9.5, 1.05, 0.62]] as const)) {
    const d = Math.hypot(x - a, z - b) || 0.001;
    if (d < r) ((x = a + ((x - a) / d) * r), (z = b + ((z - b) / d) * r));
  }
  if (!upstairs && Math.abs(x) > castle) box(ship.stern, -11.1, -0.45, 0.45);
  x = Math.max(ship.stern + (upstairs ? 0.7 : 1.1), Math.min(ship.bow - (upstairs ? 1.6 : 2.2), x));
  inside(wide(x) - (!upstairs && Math.abs(x) > castle + 0.3 ? 1.5 : 0.5));
  return { x, z };
}
/** Where somebody is, to know which decks to open to the eye. */
export type Spot = 'deck' | 'hold' | 'cabin' | 'fore' | 'nest' | 'castle';
export const whereAt = (x: number, y: number): Spot => (y > 5 ? 'nest' : y < -0.7 ? 'hold' : Math.abs(x) < castle ? 'deck' : y > 1.5 ? 'castle' : x < 0 ? 'cabin' : 'fore');

import { STATIC_SPOTS } from '../systems/InteractionSystem';
import { BOUNCE_PADS, CollisionSystem, MUSICAL_STONES, groundHeightAt, isOnBridge, riverCenterX } from '../systems/CollisionSystem';
import { stage } from '../grand/stage';
import type { VehicleId } from '../systems/vehicles';
import type { SceneId } from '../types/world';
import { readSpot, type Spot } from './spot';
import { airfield, helipad, lamps, places, placeIds, trees, valley } from './villagePlan';

/**
 * Hegaz, the helicopter. There is only one in the valley: somebody walks up to it, flies it and leaves it
 * wherever there is room, and there it waits, also in the saved game. No drawing here.
 */
export interface Heli extends Spot {
  aboard: boolean;
  /** Coming down on its own towards this place. */
  to: Spot | null;
  /** 0 is stopped and 1 is enough to take off. */
  rpm: number;
}
/** The part of the running game that matters here. */
export interface Flight {
  heli: Heli;
  /** What the player chose to ride, kept while flying. */
  own: VehicleId;
  scene: SceneId;
  vehicle: VehicleId;
  hoverboardActive: boolean;
  playerPos: { x: number; y: number; z: number };
  playerYaw: number;
}

export const homeSpot: Spot = { x: helipad.x, y: 0, z: helipad.z, yaw: 0 };
/** How near the cabin somebody has to be to get in. */
export const reach = 3.8;
/** Width of the helicopter against walls while it flies. */
export const girth = 1.7;
const spool = 1.1,
  sink = 6.5,
  glide = 15;

export const aboard = (r: Pick<Flight, 'scene' | 'vehicle' | 'hoverboardActive'>) => r.scene === 'exterior' && r.hoverboardActive && r.vehicle === 'helikoptero';
export const awayFromPad = (h: { x: number; z: number }) => Math.hypot(h.x - helipad.x, h.z - helipad.z) > 6;

export function createHeli(saved?: unknown): Heli {
  const s = readSpot(saved);
  // The valley may have changed since the game was saved.
  return { ...(s ? landingSpot(s.x, s.z, s.y, s.yaw) : homeSpot), aboard: false, to: null, rpm: 0 };
}

/** The wild trees drawn in the valley, which depend on the graphics quality. */
export const woods: { x: number; z: number }[] = [];

/** Whether there is room to leave it: level ground, away from walls, trees, water, doors and people. */
export function fits(x: number, z: number, y: number) {
  if (Math.hypot(x, z) > valley.edge - 4) return false;
  const ground = groundHeightAt(x, z, 'exterior', y);
  for (const [a, b] of [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) if (Math.abs(groundHeightAt(x + a, z + b, 'exterior', y) - ground) > 0.45) return false;
  const near = (px: number, pz: number, r: number) => (x - px) ** 2 + (z - pz) ** 2 < r * r;
  const high = ground > 20;
  for (const s of STATIC_SPOTS) if (Math.abs(s[1] - ground) < 6 && near(s[0], s[2], 3.2)) return false;
  if (high) return true;
  if (isOnBridge(x, z) || Math.abs(x - riverCenterX(z)) < 6.6) return false;
  for (const b of CollisionSystem.getBoxes('exterior')) if (near(Math.max(b.minX, Math.min(x, b.maxX)), Math.max(b.minZ, Math.min(z, b.maxZ)), 2.1)) return false;
  for (const c of CollisionSystem.getCylinders('exterior')) if (near(c.x, c.z, c.radius + 2)) return false;
  for (const id of placeIds) if (near(places[id].x, places[id].z, 5.2)) return false;
  for (const t of trees) if (near(t[0], t[1], 2.6)) return false;
  for (const t of woods) if (near(t.x, t.z, 2.4)) return false;
  for (const l of lamps) if (near(l[0], l[1], 1.9)) return false;
  for (const p of [...BOUNCE_PADS, ...MUSICAL_STONES]) if (near(p.x, p.z, p.radius + 1.6)) return false;
  // The plane to Haizealde
  return !near(airfield.x, airfield.z + 8, 5);
}
/** The nearest place with room, starting right below. */
export function landingSpot(x: number, z: number, y: number, yaw = 0): Spot {
  const at = (a: number, b: number): Spot => ({ x: a, y: groundHeightAt(a, b, 'exterior', y), z: b, yaw });
  if (fits(x, z, y)) return at(x, z);
  for (let r = 0.75; r < 60; r += r < 8 ? 0.75 : 2)
    for (let i = 0, n = Math.max(12, Math.round(r * 4)); i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        px = x + Math.sin(a) * r,
        pz = z + Math.cos(a) * r;
      if (fits(px, pz, y)) return at(px, pz);
    }
  return { ...homeSpot };
}
/** Where the pilot puts their feet: left door, right door or in front. */
export function stepOff(h: Spot): [number, number] {
  let best: [number, number] = [h.x, h.z],
    off = Infinity;
  for (const a of [Math.PI / 2, -Math.PI / 2, 0]) {
    const x = h.x + Math.sin(h.yaw + a) * 1.95,
      z = h.z + Math.cos(h.yaw + a) * 1.95,
      p = CollisionSystem.resolveHorizontal(x, z, h.y, 0.48, 'exterior'),
      d = Math.hypot(p.x - x, p.z - z);
    if (d < 0.05 && Math.abs(groundHeightAt(x, z, 'exterior', h.y) - h.y) < 0.6) return [x, z];
    if (d < off) (off = d), (best = [p.x, p.z]);
  }
  return best;
}

/** Cabin and tail, as two lines with a thickness: from, to, radius. */
const solid = [
  [0.55, -0.85, 0.85],
  [-0.85, -3.8, 0.24],
] as const;
/** Pushes somebody out of the parked helicopter. Sliding round it never gets stuck. */
export function around(h: Heli, x: number, z: number, y: number, radius: number, most = Infinity) {
  if (h.aboard || y > h.y + 2.1 || y + 1.7 < h.y) return { x, z };
  const fx = Math.sin(h.yaw),
    fz = Math.cos(h.yaw);
  for (const [a, b, r] of solid) {
    const along = Math.max(b, Math.min(a, (x - h.x) * fx + (z - h.z) * fz)),
      cx = h.x + fx * along,
      cz = h.z + fz * along,
      d = Math.hypot(x - cx, z - cz),
      push = Math.min(most, r + radius - d);
    if (push <= 0) continue;
    const nx = d > 0.01 ? (x - cx) / d : fz,
      nz = d > 0.01 ? (z - cz) / d : -fx;
    // A little sideways, towards the nose and then past it, so that walking straight into it goes round.
    const side = Math.min(push * 0.45, 0.08) * (nx * fz - nz * fx > 0 === nx * fx + nz * fz < 0.8 ? 1 : -1);
    x += nx * push - nz * side;
    z += nz * push + nx * side;
  }
  return { x, z };
}

/** One step of the helicopter: with its pilot, coming down alone, or parked. */
export function tend(r: Flight, dt: number) {
  const h = r.heli,
    flying = aboard(r);
  if (flying && !stage.on) {
    h.aboard = true;
    h.to = null;
    h.x = r.playerPos.x;
    h.y = r.playerPos.y;
    h.z = r.playerPos.z;
    h.yaw = r.playerYaw;
    h.rpm = Math.min(1, h.rpm + dt / spool);
    return;
  }
  // However the flight ended, it stays where the pilot left it and lands by itself.
  if (h.aboard) {
    h.aboard = false;
    if (r.vehicle === 'helikoptero') r.vehicle = r.own;
    const to = landingSpot(h.x, h.z, h.y, h.yaw);
    h.to = Math.hypot(to.x - h.x, to.y - h.y, to.z - h.z) > 0.03 ? to : null;
  }
  const to = h.to;
  if (!to) {
    h.rpm = Math.max(0, h.rpm - dt / 3.2);
    return;
  }
  if (r.scene !== 'exterior' || stage.on) return settle(h);
  // Autorotation: the air that comes up through the blades keeps them turning.
  h.rpm = Math.max(0.85, h.rpm);
  const dx = to.x - h.x,
    dz = to.z - h.z,
    d = Math.hypot(dx, dz),
    step = Math.min(d, Math.min(glide, 1.5 + d * 1.6) * dt);
  if (d > 1e-4) {
    h.x += (dx / d) * step;
    h.z += (dz / d) * step;
  }
  const goal = to.y + Math.min(30, Math.max(0, d - step - 0.15) * 0.8),
    fall = Math.min(sink, 0.9 + Math.abs(h.y - goal) * 1.5) * dt;
  h.y += Math.max(-fall, Math.min(fall, goal - h.y));
  h.yaw += Math.atan2(Math.sin(to.yaw - h.yaw), Math.cos(to.yaw - h.yaw)) * Math.min(1, dt * 1.4);
  if (Math.hypot(to.x - h.x, to.y - h.y, to.z - h.z) < 0.03) settle(h);
}
export function settle(h: Heli) {
  if (h.to) Object.assign(h, h.to, { to: null });
}
/** From the H, Kimu brings it back by remote control. */
export function callBack(h: Heli) {
  const dx = h.x - helipad.x,
    dz = h.z - helipad.z,
    d = Math.hypot(dx, dz) || 1,
    from = Math.min(d, 42);
  Object.assign(h, { x: helipad.x + (dx / d) * from, z: helipad.z + (dz / d) * from, y: Math.max(h.y, Math.min(30, from * 0.8)), yaw: Math.atan2(-dx, -dz), rpm: 1, to: { ...homeSpot } });
}
/** What goes in the saved game: always a place where it can wait. */
export function savedSpot(h: Heli): Spot {
  const s = h.to ?? (h.aboard ? landingSpot(h.x, h.z, h.y, h.yaw) : h);
  const r = (n: number) => Math.round(n * 100) / 100;
  return { x: r(s.x), y: r(s.y), z: r(s.z), yaw: r(s.yaw) };
}

const winds = {
  es: ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'],
  eu: ['iparraldean', 'ipar-ekialdean', 'ekialdean', 'hego-ekialdean', 'hegoaldean', 'hego-mendebaldean', 'mendebaldean', 'ipar-mendebaldean'],
  en: ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'],
};
/** Distance and direction from one place to another. North is up on the map. */
export function bearing(from: { x: number; z: number }, to: { x: number; z: number }, lang: keyof typeof winds) {
  const dx = to.x - from.x,
    dz = to.z - from.z,
    wind = winds[lang][(Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) + 8) % 8],
    m = Math.round(Math.hypot(dx, dz));
  return { es: `a ${m} m, al ${wind}`, eu: `${m} m-ra, ${wind}`, en: `${m} m to the ${wind}` }[lang];
}

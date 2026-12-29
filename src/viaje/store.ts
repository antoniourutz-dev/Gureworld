import { newCar, newFeet, newPlane, routeOf, type Feet, type Plane, type Route, type Wheels } from './motion';
import type { AirId, VillageId } from './land';
import { parked, spots, type SpotId } from './towns';
import type { Cargo, Step } from './story';

export type Mode = 'walk' | 'drive' | 'fly';
export type Near = 'talk' | 'car' | 'out' | 'plane' | 'letter' | null;
/** Everything that moves. It is read in every frame, so React never sees it. */
export interface Play {
  mode: Mode;
  feet: Feet;
  car: Wheels;
  plane: Plane | null;
  route: Route | null;
  /** Where the plane waits. */
  field: AirId;
  input: { x: number; y: number; run: boolean; jump: boolean; brake: boolean };
  /** Camera around the hero, in radians. */
  look: { yaw: number; pitch: number; idle: number };
  auto: boolean;
  way: { x: number; z: number }[];
  wayAt: number;
  target: { id: SpotId; x: number; z: number; r: number } | null;
  near: Near;
  door: string | null;
  /** A panel is open: the world goes on, the hero waits. */
  busy: boolean;
  /** Work covers the right half of the picture. */
  panel: boolean;
  talk: SpotId | null;
  act: 'none' | 'talk' | 'cheer' | 'wave' | 'reach';
  /** From where the camera looks at a conversation. */
  side: number;
  cheer: number;
  cargo: Cargo | null;
  named: Set<VillageId>;
  /** Questions that the rings of this flight answer. */
  open: boolean;
  shake: number;
  step: Step | null;
}
export const newPlay = (field: AirId): Play => {
  const s = { harana: spots.haStrip, haizealde: spots.strip, suharri: spots.suStrip }[field],
    x = s.x - (field === 'harana' ? 7 : 5),
    z = s.z + 7;
  return {
    mode: 'walk',
    feet: newFeet(x, z, Math.atan2(s.x - x, s.z - z)),
    car: newCar(spots.car.x, spots.car.z, spots.car.yaw),
    plane: null,
    route: null,
    field,
    input: { x: 0, y: 0, run: false, jump: false, brake: false },
    look: { yaw: Math.atan2(s.x - x, s.z - z) + Math.PI, pitch: 0.24, idle: 9 },
    auto: false,
    way: [],
    wayAt: 0,
    target: null,
    near: null,
    door: null,
    busy: false,
    panel: false,
    talk: null,
    act: 'none',
    side: 0,
    cheer: 0,
    cargo: null,
    named: new Set(),
    open: false,
    shake: 0,
    step: null,
  };
};
export function takeOff(g: Play, to: AirId) {
  g.route = routeOf(g.field, to);
  g.plane = newPlane(g.route);
  g.mode = 'fly';
  g.auto = false;
}
/** After landing the hero stands by the plane. */
export function getOut(g: Play) {
  g.field = g.route!.to;
  const p = parked[g.field],
    x = p.x + 5.2,
    z = p.z - 5.6;
  g.feet = newFeet(x, z, p.yaw);
  g.mode = 'walk';
  g.plane = null;
  g.route = null;
  g.look = { yaw: p.yaw + Math.PI * 0.86, pitch: 0.24, idle: 0 };
}

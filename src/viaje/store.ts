import { newBoat, newHeli, type Boat, type Heli, type Lane } from './craft';
import { newCar, newFeet, newPlane, routeOf, type Feet, type Plane, type Route, type Wheels } from './motion';
import { docks, isleAt, type AirId, type DockId, type IsleId, type VillageId } from './land';
import { fires, footing, out, parked, spots, type SpotId } from './towns';
import type { Cargo, Step } from './story';
import type { TaleId } from './tales';
import { launch, type Run, type Sailing } from './vela/course';

export type Mode = 'walk' | 'drive' | 'fly' | 'sail' | 'heli' | 'vela';
export type Near = 'talk' | 'car' | 'out' | 'plane' | 'letter' | 'boat' | 'ashore' | 'heli' | 'leave' | 'winch' | 'fill' | 'drop' | 'find' | 'dinghy' | null;
/** Everything that moves. It is read in every frame, so React never sees it. */
export interface Play {
  mode: Mode;
  feet: Feet;
  car: Wheels;
  plane: Plane | null;
  route: Route | null;
  /** Where the plane waits. */
  field: AirId;
  input: { x: number; y: number; run: boolean; jump: boolean; brake: boolean; lift: number };
  /** Camera around the hero, in radians. */
  look: { yaw: number; pitch: number; idle: number };
  auto: boolean;
  way: { x: number; z: number }[];
  wayAt: number;
  /** `go` is a boat, plane or helicopter on the way there, not the place itself. */
  target: { id: string; x: number; z: number; r: number; go?: boolean } | null;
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
  boat: Boat;
  heli: Heli;
  /** What goes on with the sailing dinghy, while it is out. */
  vela: Sailing | null;
  /** The boat on its trolley fills the picture, to look at its parts. */
  parts: boolean;
  /** Channels between buoys on this crossing, the next one, and the one that was chosen. */
  lanes: Lane[];
  laneAt: number;
  pick: number | null;
  calf: { x: number; z: number; yaw: number; v: number; mode: 'away' | 'alone' | 'follow' | 'home'; far: boolean };
  /** Rubbish that floats. */
  floats: { x: number; z: number; got: boolean }[];
  /** Ledges with smoke in this rescue, those already empty, and the one under the helicopter. */
  places: number[];
  /** Which of the three has somebody. */
  right: number;
  saved: number[];
  over: number;
  winch: { at: number; t: number } | null;
  fires: { x: number; y: number; z: number; out: number }[];
  /** The woods are on fire: from the rescue until the last flame is out. */
  burning: boolean;
  tale: TaleId;
  water: boolean;
  drop: { x: number; y: number; z: number; t: number; fire: number } | null;
  /** Where Kimu flies the helicopter to, when it is not the target. */
  want: { x: number; z: number; up: number } | null;
  /** Discoveries already in the notebook, and the one that Kimu is looking at. */
  found: Set<string>;
  find: string | null;
}
/** Rubbish in a wide circle, always in the same places. */
const litter = () => Array.from({ length: 6 }, (_, i) => ({ x: out.slick.x + Math.cos(i * 1.047 + 0.4) * (15 + (i % 3) * 13), z: out.slick.z + Math.sin(i * 1.047 + 0.4) * (15 + (i % 3) * 13), got: false }));
export const newPlay = (field: AirId, isle: IsleId = field): Play => {
  const s = { harana: spots.haStrip, haizealde: spots.strip, suharri: spots.suStrip }[field],
    x = s.x - (field === 'harana' ? 7 : 5),
    z = s.z + 7,
    d: DockId = isle === 'harana' ? 'haizealde' : isle,
    on = isle === 'balea' ? docks.balea.on : null;
  return {
    mode: 'walk',
    feet: on ? newFeet(on.x, on.z, docks.balea.yaw + Math.PI) : newFeet(x, z, Math.atan2(s.x - x, s.z - z)),
    car: newCar(spots.car.x, spots.car.z, spots.car.yaw),
    plane: null,
    route: null,
    field,
    input: { x: 0, y: 0, run: false, jump: false, brake: false, lift: 0 },
    look: { yaw: on ? docks.balea.yaw : Math.atan2(s.x - x, s.z - z) + Math.PI, pitch: 0.24, idle: 9 },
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
    boat: newBoat(d),
    heli: newHeli(d),
    vela: null,
    parts: false,
    lanes: [],
    laneAt: 0,
    pick: null,
    calf: { x: out.song.x, z: out.song.z, yaw: 0, v: 0, mode: 'away', far: false },
    floats: litter(),
    places: [],
    right: 0,
    saved: [],
    over: -1,
    winch: null,
    fires: fires.map((f) => ({ ...f, out: 0 })),
    burning: false,
    tale: 'names',
    water: false,
    drop: null,
    want: null,
    found: new Set(),
    find: null,
  };
};
export function takeOff(g: Play, to: AirId) {
  g.route = routeOf(g.field, to);
  g.plane = newPlane(g.route);
  g.mode = 'fly';
  g.auto = false;
}
/** Boat, plane and helicopter are always waiting on the island where the player is. */
export function gather(g: Play, isle: IsleId) {
  if (isle !== 'balea') g.field = isle;
  if (isle === 'harana') return;
  if (g.mode !== 'sail' && Math.hypot(g.boat.x - docks[isle].x, g.boat.z - docks[isle].z) > 30) g.boat = newBoat(isle);
  if (g.mode !== 'heli' && (!g.heli.landed || isleAt(g.heli.x, g.heli.z) !== isle)) g.heli = newHeli(isle);
}
/** Ties up the boat and steps on the pier. */
export function moor(g: Play, id: DockId) {
  const d = docks[id];
  g.boat = newBoat(id);
  g.feet = newFeet(d.on.x, d.on.z, d.yaw + Math.PI);
  g.look = { yaw: d.yaw, pitch: 0.24, idle: 0 };
  g.mode = 'walk';
  g.auto = false;
  g.lanes = [];
  g.laneAt = 0;
  g.pick = null;
  gather(g, id);
}
/** Out on the water under sail, with the marks of an exercise or a race. */
export function castOff(g: Play, run: Run, auto = false) {
  g.vela = launch(run, auto);
  g.mode = 'vela';
  g.auto = false;
  g.way = [];
  g.look = { yaw: 0, pitch: 0.2, idle: 9 };
  g.feet.x = g.vela.boat.x;
  g.feet.z = g.vela.boat.z;
}
/** On foot at the sailing school: at its pier, or in front of the teacher. */
export function atSchool(g: Play, where: 'club' | 'berth' = 'club') {
  const s = spots[where],
    out = where === 'club' ? 5 : 0,
    x = s.x + Math.sin(s.yaw) * out,
    z = s.z + Math.cos(s.yaw) * out;
  g.mode = 'walk';
  g.vela = null;
  g.plane = null;
  g.route = null;
  g.auto = false;
  g.lanes = [];
  g.feet = newFeet(x, z, s.yaw + Math.PI);
  g.look = { yaw: where === 'club' ? s.yaw + 0.5 : s.yaw, pitch: 0.24, idle: 0 };
  gather(g, 'haizealde');
}
/** Back to the runway of the valley, where the first adventure begins. */
export const goHome = (g: Play) => void Object.assign(g, newPlay('harana'));
/** Out of the helicopter, on the left side. */
export function stepOut(g: Play) {
  const h = g.heli,
    { x, z } = footing(h.x + Math.cos(h.yaw) * 3.1, h.z - Math.sin(h.yaw) * 3.1);
  g.feet = newFeet(x, z, h.yaw + Math.PI / 2);
  g.look = { yaw: h.yaw + Math.PI, pitch: 0.24, idle: 9 };
  g.mode = 'walk';
  g.auto = false;
  g.want = null;
  const isle = isleAt(x, z);
  if (isle) gather(g, isle);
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
  gather(g, g.field);
}

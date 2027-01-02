import * as T from 'three';
import type { Spot } from '../figure/rig';
import { vehicleById, type VehicleId } from '../systems/vehicles';

/** The line a bike's fork turns about, from the front axle up. */
export const fork = { at: new T.Vector3(0, 0.34, 0.62), up: new T.Vector3(0, 0.7, -0.25).normalize() };
export const crank = { y: 0.34, z: 0.02, r: 0.13 };
const q = new T.Quaternion(),
  v = new T.Vector3();
export function turnFork(p: Spot, a: number): Spot {
  q.setFromAxisAngle(fork.up, a);
  v.set(...p).sub(fork.at).applyQuaternion(q).add(fork.at);
  return [v.x, v.y, v.z];
}
export const wheelAt = { car: [0, 0.925, 0.27, -0.62] as const, r: 0.155 };

export interface Seat {
  /** Height and distance back of the rider. */
  up: number;
  back: number;
  hands?: { L: Spot; R: Spot };
  feet?: { L: Spot; R: Spot };
  across: number;
  /** How far the whole machine leans, rider included. */
  roll?: number;
}
/** Where a rider sits, holds on and rests the feet, in the space of the vehicle. `turn` is -1 to 1 and `go` the ground covered. */
export function seatOf(id: VehicleId, turn: number, go: number): Seat {
  const up = vehicleById(id).seat;
  if (id === 'bici') {
    const a = go * 1.35,
      foot = (s: number): Spot => [s * 0.13, crank.y + Math.sin(a + (s > 0 ? 0 : Math.PI)) * crank.r + 0.018, crank.z - Math.cos(a + (s > 0 ? 0 : Math.PI)) * crank.r + 0.02];
    return { up, back: -0.2, hands: { L: turnFork([-0.262, 1.125, 0.13], turn * 0.4), R: turnFork([0.262, 1.125, 0.13], turn * 0.4) }, feet: { L: foot(-1), R: foot(1) }, across: 1, roll: turn * -0.26 };
  }
  if (id === 'pottoka') return { up, back: -0.05, hands: { L: [-0.075, 1.5, 0.3], R: [0.075, 1.5, 0.3] }, feet: { L: [-0.375, 0.645, 0.09], R: [0.375, 0.645, 0.09] }, across: 0.25, roll: turn * -0.08 };
  if (id === 'kotxe') {
    const [x, y, z, tilt] = wheelAt.car,
      hold = (s: number): Spot => {
        const a = turn * -1.1 + (s > 0 ? 0.35 : Math.PI - 0.35),
          h = Math.sin(a) * wheelAt.r;
        return [x + Math.cos(a) * wheelAt.r, y + h * Math.cos(tilt), z + h * Math.sin(tilt)];
      };
    return { up, back: -0.16, hands: { L: hold(-1), R: hold(1) }, across: 0.35 };
  }
  if (id === 'helikoptero') return {
    up, back: 0.02, across: 0.23,
    hands: { L: [-0.27, 1.06, 0.24], R: [0.08 + turn * 0.07, 1.18, 0.38] },
    feet: { L: [-0.16, 0.57, 0.57], R: [0.16, 0.57, 0.57] },
  };
  if (id === 'hegazkina') return { up, back: -0.06, hands: { L: [-0.04 + turn * 0.05, 1.17, 0.27], R: [0.04 + turn * 0.05, 1.25, 0.28] }, across: 0.2 };
  if (id === 'herensuge') return { up, back: 0, across: 0.4 };
  return { up, back: 0, across: 1 };
}
/** The same places as the rider feels them: `height` scales the body and `lift` is how far it was raised. */
export function forRider(k: Seat, height: number, lift: number) {
  const f = ([x, y, z]: Spot): Spot => [x / height, y / height - lift, (z - k.back) / height];
  return { hands: k.hands && { L: f(k.hands.L), R: f(k.hands.R) }, feet: k.feet && { L: f(k.feet.L), R: f(k.feet.R) }, across: k.across };
}

/** Both hands on a wheel, for somebody placed at `body` and drawn at `scale`. `turn` is how far the wheel has gone round. */
export function onWheel(wheel: { at: Spot; r: number; tilt: number }, turn: number, body: Spot, scale: number) {
  const way = Math.max(-1.05, Math.min(1.05, turn)),
    hold = (s: number): Spot => {
      const a = way + (s > 0 ? 0.3 : Math.PI - 0.3),
        h = Math.sin(a) * wheel.r;
      return inBody([wheel.at[0] + Math.cos(a) * wheel.r, wheel.at[1] + h * Math.cos(wheel.tilt), wheel.at[2] + h * Math.sin(wheel.tilt)], body, scale);
    };
  return { L: hold(-1), R: hold(1) };
}
export const inBody = (p: Spot, body: Spot, scale: number): Spot => [(p[0] - body[0]) / scale, (p[1] - body[1]) / scale, (p[2] - body[2]) / scale];

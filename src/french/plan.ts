import type { SpotId } from './talks';

/** Where each conversation happens. `yaw` is where the stall looks; `you` is where the pupil stands. */
export const spotAt: Record<SpotId, { at: [number, number]; yaw: number; you: [number, number]; host: [number, number] }> = {
  cafe: { at: [-12.6, -6.5], yaw: 1.05, you: [-7.9, -3.7], host: [-10, -4.9] },
  metro: { at: [12.6, -6.5], yaw: -1.05, you: [7.9, -3.7], host: [10, -4.9] },
  marche: { at: [-13.4, 6.4], yaw: 1.9, you: [-8.3, 4.6], host: [-10.4, 5.4] },
};
export const wheelAt: [number, number] = [12.2, 7];
/** What cannot be walked through: x from and to, z from and to, height. */
export const placeBoxes: [number, number, number, number, number][] = [
  [-15.8, -10.9, -9.7, -5.4, 6],
  [10.9, 15.8, -9.7, -5.4, 6],
  [-16, -11.4, 3.6, 9.2, 5],
  [8.9, 15.5, 3.7, 10.3, 5],
];

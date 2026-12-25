import type { SkyId } from '../sky/plan';
import { arte } from './logic/arte';
import { bira } from './logic/bira';
import { doinu } from './logic/doinu';
import { english } from './logic/english';
import { historia } from './logic/historia';
import { ku } from './logic/ku';
import { natura } from './logic/natura';
import { zientzia } from './logic/zientzia';
import type { Hall } from './types';

export const halls: Record<SkyId, Hall> = { ku, doinu, bira, zientzia, natura, historia, arte, english };
/** Where each machine stands. The last is the great one. */
export const stands = [
  { x: -17, z: -2, r: 2.9 },
  { x: 17, z: -2, r: 2.9 },
  { x: 11.5, z: 7, r: 2.9 },
  { x: 0, z: -12, r: 6.2 },
] as const;
export const hallRim = 27;
export const guardianAt = [-7.5, 9.5] as const;
export const exitAt = [-14.5, 16.5] as const;

import type { Look } from '../world/HeroBody';
import { cast } from '../systems/WaterSong';
import type { Who } from './chapter1';

const dressed = (c: { shirt: string; scarf: string; hair: string }) => ({ jacketColor: c.shirt, scarfColor: c.scarf, hairColor: c.hair });
export const looks: Record<Exclude<Who, 'kimu'>, Look> = {
  itziar: { gender: 'chica', hairStyle: 'short', hairColor: '#1d1a22', jacketColor: '#e8eef4', scarfColor: '#22b8e0', cut: 'coat', glasses: true, skinColor: '#c98f68', headScale: 1.24, eyeColor: '#3a2416' },
  ibon: { ...dressed(cast.ibon), gender: 'chico', hairStyle: 'short', beard: true },
  leire: { ...dressed(cast.leire), gender: 'chica', hairStyle: 'bun', glasses: true },
  ane: { ...dressed(cast.ane), gender: 'chica', hairStyle: 'ponytail', hat: 'txapela', eyeColor: '#5a8a4a' },
};
export const npcOf: Record<Who, string> = { kimu: 'kimu', itziar: 'story_itziar', ibon: cast.ibon.id, leire: cast.leire.id, ane: cast.ane.id };
export interface Shot {
  see: [number, number];
  /** Where the pupil stands. */
  you?: [number, number];
  y?: number;
  d: number;
  yaw: number;
  pitch?: number;
}
const PI = Math.PI;
/** Cameras of the chapter. The ones that end in `_do` are for the machine of that step. */
export const shots: Record<string, Shot> = {
  dark: { see: [0, 7.4], you: [-0.9, 8.6], y: 0.5, d: 7, yaw: 0.12, pitch: 0.14 },
  gate: { see: [17.6, 2], you: [16.4, 1.4], y: 0.5, d: 6, yaw: PI - 0.35 },
  wire: { see: [29, 3], you: [28.2, 1.7], y: 0.6, d: 6.6, yaw: PI - 0.2 },
  reel: { see: [67, 1.5], you: [65.9, 0.9], y: 0.5, d: 6.4, yaw: PI - 0.3 },
  reel_do: { see: [67.2, 2.4], you: [65.9, 0.9], y: 1.7, d: 7.6, yaw: PI - 0.2 },
  wire_do: { see: [29, 3], you: [28.2, 1.7], y: 1.5, d: 6.4, yaw: PI - 0.2 },
  mill: { see: [87.2, 10.4], you: [88.2, 9.3], y: 0.5, d: 7, yaw: 2.85 },
  mill_do: { see: [84.2, 11.8], you: [89.2, 11.2], y: 2.5, d: 8.6, yaw: 2.12, pitch: 0.3 },
  share: { see: [-3.8, 4.4], you: [-2.9, 5.4], y: 0.5, d: 6, yaw: 0.9 },
  share_do: { see: [0, 20], you: [0, 8.6], y: 1.5, d: 15.5, yaw: PI, pitch: 0.24 },
  lights: { see: [0, 3], you: [0, 8.6], y: 2.4, d: 21, yaw: 0, pitch: 0.24 },
  word: { see: [0, 7.4], you: [-0.9, 8.6], y: 0.6, d: 7, yaw: 0.12, pitch: 0.14 },
  lamps: { see: [0, 3.6], you: [-0.9, 7.2], y: 2.3, d: 8.4, yaw: 0.03, pitch: 0.12 },
};

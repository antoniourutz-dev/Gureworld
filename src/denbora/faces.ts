import type { Look } from '../world/HeroBody';
import type { EraId } from './plan';

/** How the people of each time look. Also used for their portraits. */
export const faces: Record<EraId, Look> = {
  ekain: { gender: 'chica', hairStyle: 'long', hairColor: '#2a1a12', jacketColor: '#7d5836', scarfColor: '#c39a68', skinColor: '#b77f58', eyeColor: '#3a2417', legs: '#6d4a2e', sole: '#5a3b24', trim: '#4d3320', cord: '#4d3320', headScale: 1.26 },
  erroma: { gender: 'chica', hairStyle: 'braids', hairColor: '#3a2318', jacketColor: '#b8452f', scarfColor: '#e8cf9a', cut: 'dress', skinColor: '#d9a37c', eyeColor: '#4a3020', legs: 'skin', sole: 'skin', trim: '#8a5430', cord: '#b98a4e', headScale: 1.2 },
  guanahani: { gender: 'chica', hairStyle: 'long', hairColor: '#14100f', jacketColor: '#e9dfc8', scarfColor: '#d8572f', cut: 'dress', skinColor: '#a86b43', eyeColor: '#2a1a12', legs: 'skin', sole: 'skin', trim: 'skin', cord: '#c9a36a', headScale: 1.26 },
  harresia: { gender: 'chica', hairStyle: 'bun', hairColor: '#17130f', jacketColor: '#3f6a86', scarfColor: '#c9a257', cut: 'coat', skinColor: '#e6b98f', eyeColor: '#2e2018', legs: '#39404a', sole: '#22252b', trim: '#23262d', headScale: 1.22 },
  victoria: { gender: 'chico', hairStyle: 'short', hairColor: '#3b281b', jacketColor: '#7a2b2a', scarfColor: '#e0b865', cut: 'coat', beard: true, hat: 'txapela', skinColor: '#e0ab86', eyeColor: '#4a2f1e', legs: '#3c342c', sole: '#2b201a', trim: '#e9dcc0', headScale: 1.16 },
  galileo: { gender: 'chico', hairStyle: 'short', hairColor: '#8a5a38', jacketColor: '#3a2f45', scarfColor: '#e8dcc2', cut: 'gown', beard: true, eyeColor: '#4a3524', trim: '#efe6d2', sole: '#2b201a', headScale: 1.16 },
  ada: { gender: 'chica', hairStyle: 'bun', hairColor: '#2c1d17', jacketColor: '#6d3f94', scarfColor: '#f1dcff', cut: 'gown', eyeColor: '#3b2a20', trim: '#f1e6f6', sole: '#2c2320', headScale: 1.18 },
  curie: { gender: 'chica', hairStyle: 'bun', hairColor: '#8b6b48', jacketColor: '#2c3440', scarfColor: '#4c5a6a', cut: 'gown', eyeColor: '#6d8ba0', trim: '#1d232c', sole: '#221c1a', cord: '#232a34', headScale: 1.16 },
};
export const eneritz: Look = { gender: 'chica', hairStyle: 'bun', hairColor: '#d8d2cb', jacketColor: '#3f6f78', scarfColor: '#e8b04a', cut: 'dress', glasses: true, headScale: 1.2, eyeColor: '#4a6a3a', extra: 'goggles' };

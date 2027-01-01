import { tx, type Text } from '../grand/logic/util';
import type { Ctrl, Show } from './types';

export const slide = (label: Text, min: number, max: number, step = 1, show?: Show): Ctrl => ({ k: 'slide', label, min, max, step, show });
export const choose = (label: Text, of: Text[]): Ctrl => ({ k: 'pick', label, of });
export const same = (s: string | number): Text => tx(String(s), String(s), String(s));
export const num = (n: number): Text => {
  const s = String(Math.round(n * 100) / 100);
  return tx(s.replace('.', ','), s.replace('.', ','), s);
};
export const unit = (u: string): Show => (v) => { const n = num(v), g = u === '°' ? '' : ' '; return { es: n.es + g + u, eu: n.eu + g + u, en: n.en + g + u }; };

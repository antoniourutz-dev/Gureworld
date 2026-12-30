import { pick, tx, type Rng, type Text } from '../grand/logic/util';
import { machines } from '../world/villagePlan';

/** A playground where four machines show how the world works. Everything here is measured in metres from its centre. */
export const park3 = machines;
export const toys = ['kulunka', 'palanka', 'ponpa', 'sagar'] as const;
export type ToyId = (typeof toys)[number];
export const toyNames: Record<ToyId, Text> = {
  kulunka: tx('Los columpios que miden', 'Neurtzen duten kulunkak', 'The swings that measure'),
  palanka: tx('El balancín de los pesos', 'Pisuen zabua', 'The weighing seesaw'),
  ponpa: tx('La bomba de agua', 'Ur-ponpa', 'The water pump'),
  sagar: tx('El manzano de repartir', 'Banatzeko sagarrondoa', 'The sharing apple tree'),
};
export const toyHints: Record<ToyId, Text> = {
  kulunka: tx('Súbete y mide el tiempo', 'Igo eta neurtu denbora', 'Hop on and time it'),
  palanka: tx('Busca el equilibrio', 'Bilatu oreka', 'Find the balance'),
  ponpa: tx('Llena el cubo justo', 'Bete ontzia zehatz', 'Fill the bucket exactly'),
  sagar: tx('Sacude y reparte', 'Astindu eta banatu', 'Shake and share'),
};
/** Where each machine stands, and where the player stops to use it. */
export const spots: Record<ToyId, { at: [number, number]; you: [number, number] }> = {
  kulunka: { at: [-3.4, -2.6], you: [-3.4, 0.4] },
  palanka: { at: [3.5, -3.2], you: [3.4, -1.2] },
  ponpa: { at: [4.2, 3.0], you: [3.0, 3.6] },
  sagar: { at: [-4.3, 3.0], you: [-3.0, 3.8] },
};
export const inPark = (x: number, z: number): [number, number] => [park3.x + x, park3.z + z];
const int = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));

// ---- Swings: the time of a swing depends on its rope and on nothing else ----
export const ropes = [
  { x: -5.35, l: 1.4 },
  { x: -3.75, l: 2.4 },
  { x: -1.9, l: 3.8 },
] as const;
export const seatY = 0.52;
/** Seconds to go and come back. */
export const period = (l: number) => 2 * Math.PI * Math.sqrt(l / 9.8);
export interface Swing {
  /** Angle from the vertical, positive forwards, and how fast it changes. */
  a: number;
  w: number;
  /** Time between passes through the lowest point, going forwards. */
  took: number;
  since: number;
}
export function swing(s: Swing, l: number, dt: number, drag = 0.04) {
  const n = 4,
    h = dt / n;
  for (let i = 0; i < n; i++) {
    const was = s.a;
    s.w += (-(9.8 / l) * Math.sin(s.a) - drag * s.w) * h;
    s.a += s.w * h;
    s.since += h;
    if (was < 0 && s.a >= 0) {
      // A pass cut short, such as the first one, is not a whole swing.
      if (s.since > 0.93 * period(l)) s.took = s.since;
      s.since = 0;
    }
  }
}
/** A push only helps if it goes the same way as the swing. */
export const push = (s: Swing, l: number) => {
  const high = Math.abs(s.a) + Math.abs(s.w) * Math.sqrt(l / 9.8);
  if (high > 0.85) return false;
  s.w += (s.w >= -0.02 ? 1 : -1) * 0.62 * Math.sqrt(9.8 / l) * 0.42;
  return true;
};

// ---- Seesaw: weight times distance, the same on both sides ----
export const notch = 0.62;
export interface LeverTask {
  /** Kilos and mark of the player, on the left. */
  me: number;
  mine: number;
  /** A sack that is already there. */
  set: { kg: number; at: number } | null;
  /** The one to place, and where it goes. */
  kg: number;
  at: number;
}
const easy: [number, number, number][] = [[30, 2, 2], [30, 1, 1], [15, 2, 4], [60, 2, 1], [15, 1, 2], [60, 4, 2]],
  medium: [number, number, number][] = [[20, 2, 3], [40, 4, 3], [45, 3, 2], [10, 1, 3], [90, 3, 1], [15, 2, 4]];
export function leverTask(level: number, r: Rng): LeverTask {
  if (level < 2) {
    const [kg, mine, at] = pick(r, level < 1 ? easy : medium);
    return { me: 30, mine, set: null, kg, at };
  }
  for (;;) {
    const mine = int(r, 2, 4),
      a = pick(r, [10, 15, 20, 30]),
      da = int(r, 1, 4),
      rest = 30 * mine - a * da,
      at = int(r, 1, 4);
    if (rest > 0 && at !== da && rest % at === 0 && [10, 15, 20, 25, 30, 40, 45].includes(rest / at)) return { me: 30, mine, set: { kg: a, at: da }, kg: rest / at, at };
  }
}
/** Positive when the player's side goes down. */
export const torque = (k: LeverTask, at: number) => k.me * k.mine - (k.set ? k.set.kg * k.set.at : 0) - k.kg * at;

// ---- Pump: the same amount each time ----
export interface PumpTask {
  /** Litres of each stroke, of the mark, and already in the bucket. */
  each: number;
  goal: number;
  start: number;
  strokes: number;
}
export function pumpTask(level: number, r: Rng): PumpTask {
  if (level < 1) {
    const each = int(r, 2, 5),
      strokes = int(r, 3, 6);
    return { each, strokes, start: 0, goal: each * strokes };
  }
  if (level < 2) {
    const each = int(r, 3, 6),
      strokes = int(r, 4, 7),
      start = int(r, 2, 9);
    return { each, strokes, start, goal: start + each * strokes };
  }
  const each = pick(r, [1.5, 2.5, 0.75, 1.25]),
    strokes = pick(r, [4, 6, 8]);
  return { each, strokes, start: 0, goal: each * strokes };
}

// ---- Apple tree: sharing in equal parts ----
export interface AppleTask {
  apples: number;
  baskets: number;
  each: number;
  left: number;
}
export function appleTask(level: number, r: Rng): AppleTask {
  const baskets = level < 1 ? int(r, 2, 4) : int(r, 3, 6),
    each = level < 1 ? int(r, 2, 5) : int(r, 3, 6),
    left = level < 2 ? 0 : int(r, 1, baskets - 1);
  return { apples: baskets * each + left, baskets, each, left };
}

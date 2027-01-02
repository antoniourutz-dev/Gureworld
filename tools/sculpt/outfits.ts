import type { Cloth, Cut, Feet, Legs } from '../../src/figure/mesh';
import { boxes, chest, garment, hand, inArm, inLeg, neck, oval, side, sleeve, sleeveFolds } from './body';
import { bell, box2, clamp, curve, cut, egg, join, meet, noise, step, stick, type Box, type Field } from './field';

/** One or more shapes of the same cloth: where to look for them, how fine and what share of the triangles they get. */
export interface Bit { f: Field; at: Box[]; cell: number; share?: number }
export type Suit = { coat: Field; trousersTo: number } & Partial<Record<Cloth, Bit[]>>;

const both = (b: Box): Box[] => [b, [-b[3], b[1], b[2], -b[0], b[4], b[5]]];
const around = (y0: number, y1: number, r = 0.3): Box => [-r, y0, -r, r, y1, r];
const up = 1.44;

interface Top {
  low: number[][];
  hem: number;
  /** Where the sleeve ends and how much wider than a jacket it is there. */
  to?: number;
  fat?: number;
  flare?: number;
  /** Folds of the cloth, from 0 to 1. */
  soft?: number;
  quilt?: number;
  tail?: number;
  neck: 'crew' | 'high' | 'folded' | 'hood' | 'cross' | 'rib';
}
/** A garment for the chest and the arms, straight down to its hem. */
function top({ low, hem, to = 0.41, fat = 0, flare = 0, soft = 1, quilt = 0, tail = 0, neck: collar }: Top): Field {
  const shape = curve([...low, ...chest]);
  return (x, y, z) => {
    const s = side(x),
      a = Math.atan2(x, z);
    const [rx, rz, zc] = shape(clamp(y, low[0][0], up));
    const puffy = (v: number, n: number) => quilt * (Math.abs(Math.sin((v / n) * Math.PI)) ** 0.55 - 0.35);
    const wide = fat + (quilt ? puffy(y, 0.083) * step(1.43, 1.36, y) : 0);
    let body = oval(x, z - zc, rx + wide, rz + wide) - 0.0028 * soft * noise(x * 9 + 3, y * 7, z * 9);
    const down = Math.sin(a * 11 + 2.2 * Math.sin(a * 2.3 + 1) + y * 9);
    body -= 0.0062 * soft * bell(y, hem + 0.075, 0.05) * (0.5 + 0.5 * down) ** 1.4;
    body -= 0.0045 * soft * bell(y, 1.12, 0.09) * bell(Math.abs(x), 0.17, 0.05) * (0.5 + 0.5 * Math.sin((y * 1.1 - Math.abs(x) * 0.9) * 105 + s)) ** 1.5;
    body = join(body, stick(Math.abs(x), y, z, [0.05, 1.335, -0.012], [0.225, 1.288, -0.004], 0.05 + fat, 0.052 + fat), 0.05);
    body = meet(body, y - (collar === 'crew' ? 1.392 + 0.2 * (-z - 0.02) : 1.43), 0.014);
    // Shirt tails are longer in front and behind than at the sides.
    body = meet(body, hem + tail * Math.abs(Math.sin(a)) ** 3 - y, 0.012);
    const [lx, t] = inArm(x, y);
    let d = body;
    if (t > -0.12) {
      const phi = Math.atan2(lx, z),
        r = sleeve(Math.min(t, to < 0.3 ? 0.14 : to))[0] + sleeveFolds(phi, t, s) * soft * (to < 0.3 ? 0.4 : 1) + fat * 0.8 + flare * step(0, to, t) + (quilt ? puffy(t, 0.083) * 0.8 * step(-0.02, 0.06, t) * step(0.4, 0.36, t) : 0);
      let arm = oval(lx, z, r, r * 1.05);
      arm = meet(arm, t - to, to < 0.4 ? 0.006 : 0.012);
      if (to < 0.4) arm = cut(arm, Math.max(oval(lx, z, r - 0.014, r * 1.05 - 0.014), to - 0.05 - t), 0.004);
      arm = meet(arm, -t - 0.03, 0.05);
      d = join(body, arm, 0.075);
    }
    const back = 0.5 - 0.5 * Math.cos(a);
    if (collar === 'hood') {
      const q = Math.hypot(x / 1.08, z + 0.012) - 0.108 - back * 0.022,
        tilt = y - 1.386 - back * 0.026;
      d = join(d, Math.hypot(q, tilt) - (0.029 + back * 0.016 + 0.003 * Math.sin(a * 7 + 1)), 0.026);
      d = join(d, egg(x, y - 1.345, z + 0.145, 0.137 + 0.006 * Math.sin(y * 90 + x * 20), 0.078, 0.076), 0.034);
      d = cut(d, egg(x, y - 1.441, z + 0.1, 0.09, 0.045, 0.056), 0.02);
      // The pouch of the hoodie, open at both sides
      const py = y - hem - 0.115,
        edge = 0.118 - 0.055 * step(0.0, 0.075, py);
      d = join(d, Math.max(d - 0.0085, Math.abs(x) - edge, Math.abs(py) - 0.075, -z), 0.004);
    }
    if (collar === 'high') {
      const q = Math.hypot(x, z + 0.01) - 0.116 - 0.006 * Math.cos(a * 2);
      d = join(d, Math.max(Math.abs(q) - 0.014 - 0.006 * Math.abs(Math.sin(((y - 1.36) / 0.045) * Math.PI)) ** 0.6, Math.abs(y - 1.398) - 0.045) - 0.004, 0.018);
    }
    if (collar === 'folded') {
      const front = Math.max(0, Math.cos(a)),
        q = Math.hypot(x, z + 0.008) - 0.105 - (1.43 - y) * 0.52;
      d = join(d, Math.max(Math.abs(q) - 0.0085, y - 1.424, 1.348 - 0.052 * front ** 6 * step(0.0, 0.05, Math.abs(x)) - y), 0.008);
    }
    if (collar === 'cross') {
      // Two lapels, the left one over the right one
      const lap = (sx: number) => Math.abs(x * sx - 0.008 - (y - 1.07) * 0.245 * 1.02) - 0.021;
      if (z > 0 && y > 0.8) d = join(d, Math.max(d - 0.0105, lap(1), 0.98 - y), 0.003);
      if (z > 0 && y > 1.1) d = join(d, Math.max(d - 0.0065, lap(-1), 1.1 - y), 0.003);
      const q = Math.hypot(x, z + 0.008) - 0.104 - (1.43 - y) * 0.4;
      d = join(d, Math.max(Math.abs(q) - 0.01, Math.abs(y - 1.395) - 0.03, z - 0.06), 0.008);
    }
    return d;
  };
}
const straight = [[0.6, 0.229, 0.187, 0], [0.7, 0.231, 0.189, 0], [0.8, 0.228, 0.185, 0], [0.9, 0.219, 0.175, 0]];
const loose = [[0.6, 0.222, 0.18, 0], [0.7, 0.236, 0.194, 0], [0.76, 0.246, 0.203, 0], [0.85, 0.238, 0.194, 0], [0.92, 0.224, 0.18, 0]];
const tucked = [[0.7, 0.2, 0.162, 0], [0.76, 0.203, 0.164, 0], [0.84, 0.214, 0.174, 0], [0.9, 0.212, 0.171, 0]];

/** A ring of ribbed wool at a height, hugging the body. */
const ribbed = (coat: Field, at: number, half: number, out = 0.003, n = 44): Field => (x, y, z) => Math.max(coat(x, y, z) - out - 0.0016 * Math.cos(Math.atan2(x, z) * n), Math.abs(y - at) - half);
const cuffs = (n = 18): Field => (x, y, z) => {
  const [lx, t] = inArm(x, y),
    r = 0.0575 + 0.0013 * Math.cos(Math.atan2(lx, z) * n) + 0.004 * bell(t, 0.404, 0.02);
  return cut(Math.max(oval(lx, z, r, r), Math.abs(t - 0.405) - 0.02) - 0.003, oval(lx, z, 0.046, 0.046), 0.004);
};
const cuffAt = both(boxes.arm(1, 0.38, 0.43, 0.075));
/** A ring of thread or wool round a short sleeve. */
const sleeveEnd = (coat: Field, to: number, half = 0.008, out = 0.0028): Field => (x, y, z) => {
  const [lx, t] = inArm(x, y);
  return Math.max(coat(x, y, z) - out, Math.abs(t - to + half + 0.001) - half, Math.hypot(lx, z) - 0.13, 0.03 - t);
};
const crewNeck: Field = (x, y, z) => {
  const a = Math.atan2(x, z),
    q = Math.hypot(x, z + 0.008) - 0.1085 - 0.004 * Math.cos(a);
  return Math.hypot(q, (y - 1.391 - 0.2 * (-z - 0.02)) * 0.75) - 0.0108 - 0.0008 * Math.cos(a * 52);
};
/** Shoulders and throat under an open neck. */
const throat: Field = (x, y, z) => join(neck(x, y, z), meet(oval(x, z + 0.008, 0.1 - clamp((y - 1.35) / 0.09) * 0.03, 0.098 - clamp((y - 1.35) / 0.09) * 0.03), Math.abs(y - 1.37) - 0.05, 0.02), 0.02);
const forearm = curve([[0.04, 0.05], [0.12, 0.0545], [0.2, 0.0505], [0.25, 0.048], [0.3, 0.047], [0.36, 0.0415], [0.42, 0.035]]);
/** An arm without a sleeve, from under the cloth to the fingers. */
const bareArm: Field = (x, y, z) => {
  const [lx, t] = inArm(x, y),
    [r] = forearm(clamp(t, 0.04, 0.42));
  const arm = Math.max(oval(lx, z, r * 0.97, r * 1.04), 0.07 - t, t - 0.42);
  return t < 0.33 ? arm : join(arm, hand(x, y, z), 0.014);
};
const armAt = both(boxes.arm(1, 0.07, 0.65, 0.085));
const handAt = both(boxes.arm(1));
const neckAt: Box[] = [[-0.13, 1.28, -0.13, 0.13, 1.55, 0.13]];
const bareArms: Bit[] = [{ f: bareArm, at: armAt, cell: 0.0036, share: 0.9 }, { f: throat, at: neckAt, cell: 0.007, share: 0.1 }];
const hands: Bit[] = [{ f: hand, at: handAt, cell: 0.0033, share: 0.9 }, { f: throat, at: neckAt, cell: 0.007, share: 0.1 }];

const button = (coat: Field, list: number[][], r = 0.0098): Field => (x, y, z) => {
  if (z < 0) return 1;
  let d = 1;
  for (const [bx, by] of list) d = Math.min(d, cut(Math.max(coat(x, y, z) - 0.0085, Math.hypot(x - bx, y - by) - r), Math.max(Math.hypot(x - bx, y - by) - r * 0.45, 0.005 - coat(x, y, z)), 0.002) - 0.001);
  return d;
};
const frontAt: Box = [-0.2, 0.62, 0.04, 0.2, 1.42, 0.28];
/** A strip down the front. */
const strip = (coat: Field, half: number, from: number, to: number, out: number, at = 0): Field => (x, y, z) => Math.max(coat(x, y, z) - out, Math.abs(x - at) - half, from - y, y - to, -z);
/** Two cords that come out of the hood. */
const cords = (coat: Field): Field => (x, y, z) => {
  if (z < 0) return 1;
  const u = Math.abs(x),
    low = x > 0 ? 1.165 : 1.145,
    way = 0.043 + 0.008 * Math.sin((y - 1.1) * 14) + 0.012 * step(1.3, 1.38, y);
  const lift = coat(x, y, z) - 0.005;
  const cord = Math.max(Math.hypot(u - way, lift) - 0.0062 - 0.0008 * Math.sin(y * 420), low - y, y - 1.385);
  return Math.min(cord, Math.max(Math.hypot(u - way, lift) - 0.0088, Math.abs(y - low) - 0.014));
};
/** A band of cloth round the waist, with soft folds, and the two ends that hang at one side. */
const waistBand = (coat: Field, at: number, half: number, ends: [x: number, y: number, tilt: number][], n: number, thick = 0.009): Field => (x, y, z) => {
  const a = Math.atan2(x, z),
    roll = Math.sin(((y - at) / half) * Math.PI * n * 0.5 + 0.9 * Math.sin(a * 2 + 1));
  let d = Math.max(coat(x, y, z) - thick - 0.0026 * roll, Math.abs(y - at - 0.003 * Math.sin(a * 3)) - half, oval(x, z, 0.265, 0.225)) - 0.002;
  if (z > 0 || Math.abs(x) > 0.1)
    for (const [ex, len, tilt] of ends) {
      const px = x - ex - (at - y) * tilt,
        hang = at + half * 0.4 - y;
      d = join(d, Math.max(Math.abs(coat(x, Math.max(y, at - half), z) - 0.0165 - 0.05 * Math.max(0, hang - half)) - 0.0045, Math.abs(px) - 0.021 - 0.03 * clamp(hang / 0.3) * (n > 1 ? 1 : 0.2), hang - len, -hang, -z) - 0.0015, 0.004);
    }
  return ends.length && z > 0 ? join(d, egg(x - ends[0][0], y - at, coat(x, y, z) - 0.016, 0.026, 0.024, 0.013), 0.006) : d;
};

function tee(extra: Partial<Suit> = {}): Suit {
  const coat = top({ low: straight, hem: 0.69, to: 0.178, flare: 0.011, fat: 0.002, soft: 0.8, neck: 'crew' });
  return {
    coat,
    trousersTo: 0.69,
    jacket: [{ f: coat, at: [[-0.5, 0.65, -0.3, 0.5, 1.45, 0.3]], cell: 0.0056 }],
    skin: bareArms,
    accent: [{ f: crewNeck, at: [around(1.34, 1.44, 0.14)], cell: 0.0042, share: 0.5 }, { f: sleeveEnd(coat, 0.178), at: both(boxes.arm(1, 0.13, 0.2, 0.12)), cell: 0.0046, share: 0.5 }],
    ...extra,
  };
}
export const suits: Partial<Record<Cut, () => Suit>> = {
  tee: () => tee(),
  hoodie: () => {
    const coat = top({ low: loose, hem: 0.71, fat: 0.004, neck: 'hood' });
    return {
      coat, trousersTo: 0.69,
      jacket: [{ f: coat, at: [[-0.6, 0.66, -0.34, 0.6, 1.5, 0.34]], cell: 0.0058 }],
      skin: hands,
      accent: [{ f: cuffs(), at: cuffAt, cell: 0.0038, share: 0.55 }, { f: (x, y, z) => cut(Math.max(oval(x, z, 0.2335 + 0.0015 * Math.cos(Math.atan2(x, z) * 44), 0.1915 + 0.0015 * Math.cos(Math.atan2(x, z) * 44)), Math.abs(y - 0.69) - 0.03) - 0.004, oval(x, z, 0.215, 0.173), 0.006), at: [around(0.65, 0.73, 0.26)], cell: 0.0044, share: 0.45 }],
      trim: [{ f: cords(coat), at: [[-0.09, 1.11, 0.04, 0.09, 1.41, 0.27]], cell: 0.0027 }],
    };
  },
  shirt: () => {
    // Worn open over a white T-shirt
    const whole = top({ low: straight, hem: 0.645, tail: 0.05, fat: 0.006, neck: 'folded' });
    const gap = (y: number) => 0.03 + 0.045 * clamp((1.3 - y) / 0.62);
    const coat: Field = (x, y, z) => {
      let d = z > 0 ? cut(whole(x, y, z), Math.max(Math.abs(x) - gap(y), -0.021 - whole(x, y, z), y - 1.4), 0.004) : whole(x, y, z);
      // A pocket on each side and a turned edge along the opening
      const px = Math.abs(x) - 0.125,
        py = y - 1.1;
      if (z > 0) {
        d = join(d, Math.max(whole(x, y, z) - 0.0042, box2(px, py, 0.041, 0.048, 0.01)), 0.003);
        d = join(d, Math.max(whole(x, y, z) - 0.0078, box2(px, py - 0.042, 0.043, 0.014, 0.006)), 0.002);
        d = join(d, Math.max(whole(x, y, z) - 0.0035, Math.abs(Math.abs(x) - gap(y) - 0.013) - 0.012, y - 1.33, 0.66 - y), 0.002);
      }
      return d;
    };
    const under: Field = (x, y, z) => Math.max(whole(x, y, z) + 0.0125, Math.abs(x) - 0.13, -z, y - 1.394 - 0.2 * (-z - 0.02), 0.668 - y);
    return {
      coat, trousersTo: 0.64,
      jacket: [{ f: coat, at: [[-0.6, 0.6, -0.32, 0.6, 1.47, 0.32]], cell: 0.0054 }],
      skin: hands,
      trim: [{ f: under, at: [[-0.15, 0.64, 0.02, 0.15, 1.42, 0.24]], cell: 0.0058, share: 0.75 }, { f: (x, y, z) => Math.max(crewNeck(x, y, z), -z + 0.02), at: [around(1.33, 1.43, 0.14)], cell: 0.0042, share: 0.25 }],
      accent: [{ f: (x, y, z) => { const [lx, t] = inArm(x, y); return cut(Math.max(oval(lx, z, 0.0625, 0.0635), Math.abs(t - 0.398) - 0.028) - 0.002, oval(lx, z, 0.046, 0.046), 0.004); }, at: cuffAt, cell: 0.0044 }],
      metal: [{ f: button(whole, [0.76, 0.87, 0.98, 1.09, 1.2].map((y) => [gap(y) + 0.013, y])), at: [frontAt], cell: 0.0032 }],
    };
  },
  bomber: () => {
    const whole = top({ low: loose, hem: 0.72, fat: 0.006, neck: 'rib' });
    // The seam between the sleeve and the body
    const seam = (x: number, y: number) => Math.abs(x) - 0.198 - clamp((1.34 - y) * 0.36, 0, 0.082);
    const welt: Field = (x, y, z) => {
      const px = Math.abs(x) - 0.135,
        py = y - 0.9;
      return Math.max(whole(x, y, z) - 0.006, box2(px * 0.84 - py * 0.54, px * 0.54 + py * 0.84, 0.0085, 0.052, 0.006), -z);
    };
    const body: Field = (x, y, z) => meet(whole(x, y, z), seam(x, y), 0.005),
      arms: Field = (x, y, z) => meet(whole(x, y, z) + 0.0012, -seam(x, y), 0.005);
    const collar: Field = (x, y, z) => {
      const a = Math.atan2(x, z),
        q = Math.hypot(x, z + 0.008) - 0.1075 - (1.44 - y) * 0.22;
      return Math.max(Math.abs(q) - 0.0115 - 0.0012 * Math.cos(a * 50), Math.abs(y - 1.392 + 0.02 * Math.cos(a)) - 0.032) - 0.003;
    };
    const hem: Field = (x, y, z) => {
      const w = 0.0015 * Math.cos(Math.atan2(x, z) * 44);
      return cut(Math.max(oval(x, z, 0.2335 + w, 0.1915 + w), Math.abs(y - 0.696) - 0.034) - 0.004, oval(x, z, 0.215, 0.173), 0.006);
    };
    return {
      coat: whole, trousersTo: 0.69,
      jacket: [{ f: body, at: [[-0.34, 0.68, -0.3, 0.34, 1.46, 0.3]], cell: 0.0058 }],
      skin: hands,
      accent: [{ f: arms, at: both([0.16, 0.84, -0.16, 0.62, 1.42, 0.16]), cell: 0.0056, share: 1.3 }, { f: cuffs(), at: cuffAt, cell: 0.004, share: 0.3 }],
      trim: [{ f: collar, at: [around(1.33, 1.45, 0.16)], cell: 0.0044, share: 0.34 }, { f: hem, at: [around(0.65, 0.74, 0.26)], cell: 0.0044, share: 0.33 }, { f: welt, at: [[-0.21, 0.83, 0.04, 0.21, 0.97, 0.26]], cell: 0.0036, share: 0.18 }, { f: strip(whole, 0.0035, 0.73, 1.37, 0.0035), at: [[-0.02, 0.7, 0.05, 0.02, 1.4, 0.27]], cell: 0.0028, share: 0.15 }],
      metal: [{ f: button(whole, [0.78, 0.9, 1.02, 1.14, 1.26].map((y) => [0.022, y]), 0.0125), at: [frontAt], cell: 0.0032 }],
    };
  },
  puffer: () => {
    const coat = top({ low: loose, hem: 0.69, fat: 0.018, soft: 0.35, quilt: 0.021, neck: 'high' });
    return {
      coat, trousersTo: 0.69,
      jacket: [{ f: coat, at: [[-0.64, 0.64, -0.34, 0.64, 1.5, 0.34]], cell: 0.0057 }],
      skin: hands,
      accent: [{ f: cuffs(), at: cuffAt, cell: 0.0038, share: 0.5 }, { f: (x, y, z) => cut(Math.max(oval(x, z, 0.239, 0.197), Math.abs(y - 0.684) - 0.013) - 0.005, oval(x, z, 0.222, 0.18), 0.006), at: [around(0.655, 0.72, 0.27)], cell: 0.0048, share: 0.3 }, { f: strip(coat, 0.017, 0.7, 1.43, 0.004), at: [[-0.03, 0.67, 0.05, 0.03, 1.46, 0.3]], cell: 0.0044, share: 0.3 }],
      trim: [{ f: strip(coat, 0.0055, 0.7, 1.435, 0.0085), at: [[-0.015, 0.67, 0.05, 0.015, 1.46, 0.3]], cell: 0.0028 }],
      metal: [{ f: (x, y, z) => Math.max(coat(x, y, z) - 0.014, box2(x, y - 1.33, 0.0075, 0.021, 0.004), -z), at: [[-0.03, 1.29, 0.05, 0.03, 1.37, 0.28]], cell: 0.003 }],
    };
  },
  overalls: () => {
    const base = tee(),
      coat = base.coat;
    const bib: Field = (x, y, z) => {
      const u = Math.abs(x),
        a = Math.atan2(u, z);
      const lift = coat(x, y, z);
      // Waist all round, a bib in front, a smaller one behind and two straps
      const waist = Math.max(lift - 0.0085, Math.abs(y - 0.755) - 0.085 - 0.02 * Math.cos(a * 2));
      const plate = Math.max(lift - 0.0085, u - (z > 0 ? 0.122 - 0.03 * step(0.9, 1.16, y) : 0.12 - 0.07 * step(0.85, 1.12, y)), (z > 0 ? y - 1.165 : y - 1.12), 0.75 - y);
      const strap = Math.max(lift - 0.0115, Math.abs(u - (z > 0 ? 0.081 + 0.02 * step(1.16, 1.33, y) : 0.1 - 0.075 * step(1.33, 1.08, y))) - 0.0165, 1.06 - y);
      let d = Math.min(join(waist, plate, 0.006), strap);
      if (z > 0) d = join(d, Math.max(lift - 0.0125, box2(x, y - 1.055, 0.062, 0.05, 0.012)), 0.002);
      d = cut(d, Math.max(Math.abs(y - 0.842) - 0.0016, 0.007 - lift), 0.002);
      return Math.max(d, -lift - 0.004);
    };
    return tee({
      trousersTo: 0.69,
      // Tucked in, so that it does not show over the thighs when running.
      jacket: base.jacket!.map((b) => ({ ...b, f: (x: number, y: number, z: number) => Math.max(b.f(x, y, z), 0.79 - y) })),
      trousers: [{ f: bib, at: [[-0.26, 0.64, -0.23, 0.26, 1.42, 0.24]], cell: 0.0048 }],
      metal: [{ f: (x, y, z) => Math.max(coat(x, y, z) - 0.0165, Math.min(Math.hypot(Math.abs(x) - 0.081, y - 1.135) - 0.0125, Math.max(box2(Math.abs(x) - 0.081, y - 1.158, 0.022, 0.014, 0.004), -box2(Math.abs(x) - 0.081, y - 1.158, 0.015, 0.0075, 0.002)), Math.hypot(Math.abs(x) - 0.2, y - 0.79) - 0.011), -z), at: [[-0.24, 0.75, 0.02, 0.24, 1.2, 0.25]], cell: 0.0032 }],
    });
  },
  sash: () => {
    // A white shirt and a long sash, as dancers and pelota players wear
    const shirt = top({ low: tucked, hem: 0.715, fat: 0.003, neck: 'folded' });
    const coat: Field = (x, y, z) => { const d = shirt(x, y, z); return z > 0 ? join(d, Math.max(d - 0.0035, Math.abs(x) - 0.0165, y - 1.38, 0.72 - y), 0.002) : d; };
    return {
      coat, trousersTo: 0.79,
      jacket: [{ f: coat, at: [[-0.6, 0.68, -0.3, 0.6, 1.47, 0.3]], cell: 0.0056 }],
      skin: hands,
      accent: [{ f: waistBand(shirt, 0.778, 0.062, [[-0.15, 0.35, -0.12], [-0.118, 0.29, 0.04]], 4), at: [[-0.29, 0.42, -0.27, 0.29, 0.87, 0.33]], cell: 0.0046 }],
      trim: [{ f: (x, y, z) => { const [lx, t] = inArm(x, y); return cut(Math.max(oval(lx, z, 0.0605, 0.0615), Math.abs(t - 0.4) - 0.024) - 0.002, oval(lx, z, 0.046, 0.046), 0.004); }, at: cuffAt, cell: 0.0042, share: 0.7 }, { f: button(shirt, [0.88, 0.99, 1.1, 1.21, 1.32].map((y) => [0, y]), 0.0075), at: [[-0.02, 0.85, 0.05, 0.02, 1.35, 0.26]], cell: 0.003, share: 0.3 }],
    };
  },
  gi: () => {
    const whole = top({ low: [[0.5, 0.262, 0.222, 0], [0.62, 0.25, 0.21, 0], [0.74, 0.226, 0.184, 0], [0.8, 0.211, 0.169, 0], [0.88, 0.216, 0.174, 0]], hem: 0.585, to: 0.345, flare: 0.022, fat: 0.003, neck: 'cross' });
    // The neck is open in front, in a V.
    const vee = (x: number, y: number) => Math.abs(x) - (y - 1.13) * 0.235;
    const coat: Field = (x, y, z) => (z > 0 ? cut(whole(x, y, z), Math.max(vee(x, y), -0.02 - whole(x, y, z)), 0.003) : whole(x, y, z));
    const breast: Field = (x, y, z) => Math.max(whole(x, y, z) + 0.012, vee(x, y) - 0.02, -z, y - 1.4);
    return {
      coat, trousersTo: 0.6,
      jacket: [{ f: coat, at: [[-0.58, 0.55, -0.32, 0.58, 1.47, 0.32]], cell: 0.0056 }],
      skin: [{ f: bareArm, at: both(boxes.arm(1, 0.27, 0.65, 0.07)), cell: 0.0035, share: 0.85 }, { f: throat, at: neckAt, cell: 0.007, share: 0.08 }, { f: breast, at: [[-0.1, 1.1, 0.03, 0.1, 1.42, 0.22]], cell: 0.006, share: 0.07 }],
      accent: [{ f: waistBand(whole, 0.8, 0.0235, [[0.018, 0.25, 0.28], [-0.018, 0.23, -0.3]], 1, 0.0095), at: [[-0.28, 0.5, -0.24, 0.28, 0.86, 0.33]], cell: 0.0044 }],
    };
  },
};

// ---- From the waist down ----
const over = { jacket: garment('jacket', false), tunic: garment('tunic', false) };
/** Whatever is worn on top, the waist stays underneath. */
const tuck = (f: Field, from = 0.74): Field => (x, y, z) => Math.max(f(x, y, z), y > from ? Math.max(over.jacket(x, y, z), over.tunic(x, y, z), oval(x, z, 0.192, 0.152)) + 0.006 - 0.1 * step(from + 0.05, from, y) : -1);
const seat: Field = (x, y, z) => meet(egg(x, y - 0.77, z + 0.006, 0.192, 0.135, 0.15), y - 0.87, 0.02);
interface Leg { shape: number[][]; end: number; soft?: number; more?: (d: number, lx: number, h: number, z: number, s: number, a: number) => number }
function leg({ shape, end, soft = 1, more }: Leg): Field {
  const at = curve(shape);
  return tuck((x, y, z) => {
    const s = side(x),
      [lx, h] = inLeg(x, y),
      a = Math.atan2(lx, z);
    const wave = (f: number, k: number) => (0.5 + 0.5 * Math.sin(h * f + k + 1.3 * Math.sin(a + s) + 0.7 * Math.sin(a * 2 - s))) ** 1.5;
    const f = soft * (0.0062 * bell(h, 0.405, 0.05) * (0.6 - 0.4 * Math.cos(a)) * wave(105, s) + 0.006 * bell(h, end + 0.05, 0.035) * wave(120, 2 + s) + 0.0035 * bell(h, 0.62, 0.06) * (0.5 + 0.5 * Math.cos(a)) * wave(70, s * 2));
    const [rx, rz] = at(clamp(h, shape[0][0], 0.77));
    let d = oval(lx, z, rx + f, rz + f);
    d = meet(d, end - h, 0.006);
    d = cut(d, Math.max(oval(lx, z, rx - 0.01, rz - 0.01), h - end - 0.03), 0.003);
    d = meet(d, h - 0.8, 0.05);
    if (more) d = more(d, lx, h, z, s, a);
    return join(d, seat(x, y, z), 0.055);
  });
}
const hips = [[0.58, 0.096, 0.107], [0.69, 0.102, 0.12], [0.77, 0.098, 0.12]];
const calf = curve([[0.06, 0.041, 0.043, 0], [0.12, 0.0415, 0.045, -0.004], [0.2, 0.053, 0.06, -0.01], [0.28, 0.0585, 0.0655, -0.011], [0.35, 0.0545, 0.06, -0.004], [0.407, 0.057, 0.063, 0.003], [0.47, 0.0625, 0.069, 0.001], [0.6, 0.075, 0.085, 0]]);
/** A bare leg, from under the hem down to the ankle. */
const bareLeg = (from: number): Field => (x, y, z) => {
  const [lx, h] = inLeg(x, y),
    [rx, rz, zc] = calf(clamp(h, 0.06, 0.6));
  let d = oval(lx, z - zc, rx, rz);
  d = join(d, egg(lx, h - 0.412, z - 0.045, 0.033, 0.036, 0.026), 0.022);
  return Math.max(d, h - from, 0.06 - h);
};
const legAt = (y0: number, y1 = 0.93): Box[] => [[-0.34, y0, -0.22, 0.34, y1, 0.22]];
const shinAt = (y1: number): Box[] => both([0.02, 0.05, -0.12, 0.3, y1, 0.13]);
const seam = (d: number, lx: number, z: number) => (lx > 0 ? cut(d, Math.max(Math.abs(z) - 0.0016, -d - 0.0035), 0.002) : d);
export const bottoms: Record<Exclude<Legs, 'trousers'>, () => Partial<Record<Cloth, Bit[]>>> = {
  jeans: () => ({
    trousers: [{ f: leg({ shape: [[0.1, 0.073, 0.083], [0.2, 0.0765, 0.0865], [0.3, 0.081, 0.09], [0.407, 0.085, 0.093], [0.47, 0.087, 0.096], ...hips], end: 0.108, more: (d, lx, h, z) => seam(join(d, Math.max(d - 0.0035, Math.abs(h - 0.127) - 0.019), 0.002), lx, z) }), at: legAt(0.07), cell: 0.0064 }],
  }),
  shorts: () => ({
    trousers: [{ f: leg({ shape: [[0.4, 0.1, 0.113], [0.5, 0.1, 0.113], ...hips], end: 0.435, soft: 0.8, more: (d, lx, h, z) => seam(join(d, Math.max(d - 0.003, Math.abs(h - 0.452) - 0.016), 0.002), lx, z) }), at: legAt(0.39), cell: 0.0064 }],
    skin: [{ f: bareLeg(0.52), at: shinAt(0.56), cell: 0.0062 }],
  }),
  cargo: () => ({
    trousers: [{
      f: leg({
        shape: [[0.1, 0.0735, 0.08], [0.17, 0.0795, 0.087], [0.24, 0.0825, 0.0895], [0.32, 0.092, 0.1], [0.407, 0.0965, 0.106], [0.5, 0.0985, 0.109], ...hips], end: 0.108, soft: 1.25,
        more: (d, lx, h, z) => {
          // A big pocket with its flap outside each thigh, and darts at the knee
          const bag = Math.max(d - 0.0125, box2(z + 0.004, h - 0.485, 0.05, 0.058, 0.012), -lx),
            flap = Math.max(d - 0.0165, box2(z + 0.004, h - 0.532, 0.0535, 0.0185, 0.006), -lx);
          return join(join(join(d, bag, 0.004), flap, 0.002), Math.max(d - 0.004, Math.abs(h - 0.124) - 0.016), 0.002);
        },
      }), at: [[-0.36, 0.07, -0.22, 0.36, 0.93, 0.22]], cell: 0.0062,
    }],
  }),
  joggers: () => ({
    trousers: [{ f: leg({ shape: [[0.1, 0.0565, 0.065], [0.155, 0.059, 0.069], [0.19, 0.0765, 0.085], [0.25, 0.083, 0.09], [0.33, 0.086, 0.094], [0.407, 0.089, 0.097], [0.5, 0.092, 0.101], ...hips], end: 0.108, soft: 1.1, more: (d, _, h, __, ___, a) => d - 0.0014 * Math.cos(a * 22) * step(0.165, 0.155, h) }), at: legAt(0.07), cell: 0.0062 }],
    // Two stripes down each side
    trim: [{ f: (() => { const f = leg({ shape: [[0.1, 0.0565, 0.065], [0.155, 0.059, 0.069], [0.19, 0.0765, 0.085], [0.25, 0.083, 0.09], [0.33, 0.086, 0.094], [0.407, 0.089, 0.097], [0.5, 0.092, 0.101], ...hips], end: 0.108, soft: 1.1 }); return (x: number, y: number, z: number) => { const [lx, h] = inLeg(x, y); return Math.max(f(x, y, z) - 0.0036, -f(x, y, z) - 0.008, Math.abs(Math.abs(z) - 0.0155) - 0.0062, -lx + 0.02, 0.175 - h, h - 0.69); }; })(), at: both([0.1, 0.15, -0.05, 0.34, 0.72, 0.05]), cell: 0.0042 }],
  }),
  skirt: () => {
    const shape = curve([[0.44, 0.292, 0.262], [0.56, 0.262, 0.228], [0.68, 0.226, 0.188], [0.76, 0.2, 0.158], [0.86, 0.19, 0.148]]);
    const skirt: Field = tuck((x, y, z) => {
      const a = Math.atan2(x, z),
        down = clamp((0.78 - y) / 0.3),
        // Knife pleats: each one climbs slowly and falls at once
        p = (((a / 6.2832) * 22) % 1 + 1) % 1,
        fold = 0.017 * down * (p < 0.82 ? p / 0.82 : (1 - p) / 0.18),
        [rx, rz] = shape(clamp(y, 0.44, 0.86));
      let d = Math.max(oval(x, z, rx + fold, rz + fold) * 0.9, 0.47 - y, y - 0.86);
      d = cut(d, Math.max(oval(x, z, rx - 0.012, rz - 0.012), y - 0.6), 0.004);
      return d;
    }, 0.74);
    return {
      trousers: [{ f: skirt, at: [[-0.34, 0.44, -0.31, 0.34, 0.9, 0.31]], cell: 0.0056 }],
      skin: [{ f: bareLeg(0.62), at: shinAt(0.66), cell: 0.0062 }],
    };
  },
};

// ---- Shoes ----
const foot: Field = (x, y, z) => {
  const [lx, h] = inLeg(x, y);
  let d = egg(lx + 0.002, h - 0.046, z - 0.05, 0.076, 0.056, 0.138);
  d = join(d, egg(lx, h - 0.05, z - 0.118, 0.07, 0.046, 0.068), 0.02);
  // Heel and ankle
  d = join(d, meet(oval(lx, z + 0.014, 0.061, 0.07), Math.abs(h - 0.075) - 0.062, 0.02), 0.04);
  return d;
};
const sock = (to: number, thick = 0.0075): Field => (x, y, z) => {
  const [lx, h] = inLeg(x, y),
    [rx, rz, zc] = calf(clamp(h, 0.06, 0.6)),
    rib = 0.0012 * Math.cos(Math.atan2(lx, z) * 26);
  return Math.max(oval(lx, z - zc, rx + thick + rib, rz + thick + rib) - 0.003 * step(to - 0.03, to - 0.02, h), 0.07 - h, h - to);
};
const shoeAt = both([0.02, -0.03, -0.14, 0.31, 0.2, 0.24]);
export const shoes: Record<Exclude<Feet, 'boots'>, () => Partial<Record<Cloth, Bit[]>>> = {
  sneaker: () => {
    const upper: Field = (x, y, z) => {
      const [lx, h] = inLeg(x, y);
      let d = meet(foot(x, y, z), 0.026 - h, 0.006);
      const topline = 0.125 + 0.02 * step(-0.03, -0.08, z) - 0.012 * step(0.0, 0.05, z);
      d = meet(d, h - topline, 0.008);
      // The opening, a padded collar and the tongue
      d = cut(d, Math.max(oval(lx, z + 0.014, 0.049, 0.057), 0.085 - h), 0.008);
      return join(d, Math.max(egg(lx, h - 0.118, z - 0.05 - (0.118 - h) * 0.9, 0.032, 0.05, 0.0125), h - 0.155), 0.006);
    };
    const rubber: Field = (x, y, z) => {
      const [lx, h] = inLeg(x, y),
        waist = 1 - 0.1 * bell(z, 0.012, 0.05);
      let d = Math.max(oval(lx, z - 0.05, 0.0865 * waist, 0.15), Math.abs(h - 0.019) - 0.016) - 0.004;
      d = cut(d, Math.max(Math.abs(h - 0.024) - 0.0016, -d - 0.004), 0.002);
      // The cap of the toes
      d = Math.min(d, Math.max(foot(x, y, z) - 0.0048, 0.137 - z + (h - 0.03) * 0.5, h - 0.075));
      return d;
    };
    const laces: Field = (x, y, z) => {
      const [lx, h] = inLeg(x, y);
      if (z < 0.02) return 1;
      const on = upper(x, y, z) - 0.004;
      let d = 1;
      for (let i = 0; i < 5; i++) d = Math.min(d, Math.max(Math.hypot(on, (z - 0.062 - i * 0.0155 - Math.abs(lx) * 0.16) * 0.9) - 0.0048, Math.abs(lx) - 0.031, 0.05 - h));
      for (const s of [-1, 1]) d = Math.min(d, Math.max(Math.hypot(Math.hypot((lx - s * 0.019) * 0.85, z - 0.058 + Math.abs(lx) * 0.2) - 0.0125, on - 0.005) - 0.0036, 0.06 - h));
      return d;
    };
    const stripe: Field = (x, y, z) => {
      const [lx, h] = inLeg(x, y),
        q = (z - 0.018) + (h - 0.06) * 0.7;
      return Math.max(foot(x, y, z) - 0.0042, Math.min(Math.abs(q) - 0.0062, Math.abs(q - 0.026) - 0.0062, Math.max(0.045 - h, Math.abs(z + 0.075) - 0.02, Math.abs(lx) - 0.035)), 0.036 - h, h - 0.102, 0.025 - Math.abs(lx) + (z < -0.05 ? 1 * -0.1 : 0));
    };
    return {
      boots: [{ f: upper, at: shoeAt, cell: 0.0046 }],
      trim: [{ f: rubber, at: shoeAt, cell: 0.0042, share: 0.45 }, { f: laces, at: both([0.04, 0.03, 0.01, 0.2, 0.17, 0.19]), cell: 0.0027, share: 0.35 }, { f: sock(0.195), at: shinAt(0.26), cell: 0.0044, share: 0.2 }],
      accent: [{ f: stripe, at: shoeAt, cell: 0.0034 }],
    };
  },
  bare: () => {
    const naked: Field = (x, y, z) => {
      const [lx, h] = inLeg(x, y),
        // The big toe is on the inner side.
        u = -lx;
      let d = egg(lx, h - 0.034, z - 0.045, 0.052, 0.034, 0.1);
      d = join(d, egg(lx, h - 0.03, z - 0.1, 0.059, 0.026, 0.045), 0.02);
      d = join(d, egg(lx, h - 0.036, z + 0.03, 0.042, 0.038, 0.044), 0.03);
      const [rx, rz, zc] = calf(clamp(h, 0.06, 0.6));
      d = join(d, Math.max(oval(lx, z - zc, rx * (1.03 - 0.08 * step(0.13, 0.2, h)), rz * (1.03 - 0.08 * step(0.13, 0.2, h))), h - 0.24, 0.03 - h), 0.045);
      d = join(d, egg(Math.abs(lx) - 0.039, h - 0.088, z + 0.002, 0.011, 0.014, 0.014), 0.012);
      [[0.036, 0.147, 0.0175], [0.0115, 0.153, 0.0132], [-0.0095, 0.148, 0.0124], [-0.029, 0.139, 0.0118], [-0.046, 0.126, 0.0112]].forEach(([tx, tz, r]) => (d = join(d, egg(u - tx, h - 0.019, z - tz, r * 0.94, r, r * 1.45), 0.006)));
      return meet(d, 0.003 - h, 0.006);
    };
    return { skin: [{ f: naked, at: both([0.02, -0.03, -0.14, 0.31, 0.28, 0.24]), cell: 0.0042 }] };
  },
  espartina: () => {
    const upper: Field = (x, y, z) => {
      const [lx, h] = inLeg(x, y);
      let d = meet(foot(x, y, z) + 0.002, 0.022 - h, 0.006);
      d = meet(d, h - 0.082 - 0.02 * step(-0.02, -0.07, z) + 0.02 * step(0.01, 0.06, z) * step(0.09, 0.06, z), 0.006);
      return cut(d, Math.max(egg(lx, h - 0.11, z - 0.012, 0.05, 0.055, 0.082), 0.05 - h), 0.008);
    };
    const rope: Field = (x, y, z) => {
      const [lx, h] = inLeg(x, y),
        a = Math.atan2(lx / 0.08, (z - 0.05) / 0.145);
      // Plaited rope, in three turns
      return Math.max(oval(lx, z - 0.05, 0.083 * (1 - 0.1 * bell(z, 0.012, 0.05)), 0.146) - 0.0035 * Math.abs(Math.sin(((h - 0.002) / 0.0105) * Math.PI)) - 0.0016 * Math.sin(a * 60 + h * 500), Math.abs(h - 0.016) - 0.0155);
    };
    const ribbons: Field = (x, y, z) => {
      const [lx, h] = inLeg(x, y),
        a = Math.atan2(lx, z),
        [rx, rz, zc] = calf(clamp(h, 0.06, 0.6)),
        on = oval(lx, z - zc, rx + 0.009, rz + 0.009);
      // Crossed in front of the ankle and tied round it
      const turns = Math.min(Math.abs(h - 0.115 - 0.033 * Math.cos(a) - 0.02 * Math.sin(a)), Math.abs(h - 0.115 - 0.033 * Math.cos(a) + 0.02 * Math.sin(a)), Math.abs(h - 0.182), Math.abs(h - 0.158 - 0.022 * Math.sin(a)));
      return Math.max(Math.abs(on) - 0.0028, turns - 0.0058);
    };
    return {
      boots: [{ f: upper, at: shoeAt, cell: 0.0044 }],
      trim: [{ f: rope, at: shoeAt, cell: 0.0038, share: 0.6 }, { f: sock(0.2, 0.005), at: shinAt(0.27), cell: 0.0046, share: 0.4 }],
      accent: [{ f: ribbons, at: shinAt(0.24), cell: 0.0036 }],
    };
  },
};
const collared = suits.sash!().coat;
/** A kerchief folded in a triangle and tied at the neck, for parties. */
export const kerchief: Field = (x, y, z) => {
  const a = Math.atan2(x, z),
    back = 0.5 - 0.5 * Math.cos(a),
    lie = Math.max(Math.min(over.jacket(x, y, z), collared(x, y, z)), oval(x, z + 0.004, 0.118, 0.11) - (1.42 - y) * 0.9);
  // The point hangs behind, the knot sits in front.
  const low = 1.372 - 0.19 * Math.max(0, back - 0.45) * 1.82 * (1 - Math.min(1, Math.abs(Math.sin(a)) * 1.02)) ** 0.9 - 0.03 * back,
    fold = 0.0025 * Math.sin(a * 9 + y * 60);
  let d = Math.max(Math.abs(lie - 0.0155 - fold) - 0.0045, low - y, y - 1.425) - 0.002;
  const q = Math.hypot(x, z + 0.006) - 0.116;
  d = join(d, Math.hypot(q, y - 1.398 + 0.012 * Math.cos(a)) - 0.0155 - fold, 0.012);
  d = join(d, egg(x, y - 1.374, z - 0.128, 0.021, 0.019, 0.017), 0.008);
  for (const s of [-1, 1]) d = join(d, Math.max(box2((x * s - 0.03) * 0.78 + (y - 1.335) * 0.6, (y - 1.335) * 0.78 - (x * s - 0.03) * 0.6, 0.0125, 0.043, 0.008), Math.abs(Math.min(over.jacket(x, y, z), collared(x, y, z)) - 0.014) - 0.005, -z), 0.006);
  return cut(d, egg(x, y - 1.42, z + 0.008, 0.088, 0.13, 0.086), 0.006);
};

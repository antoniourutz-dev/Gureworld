import { bell, box2, clamp, curve, cut, egg, join, meet, mix, noise, step, stick, type Box, type Field } from './field';
import { pose, type Cut as AnyCut } from '../../src/figure/mesh';

/** The first five cuts. The rest are in outfits.ts. */
export type Cut = Extract<AnyCut, 'tunic' | 'jacket' | 'dress' | 'coat' | 'gown'>;

/** The body is modelled with the arms away from the sides and the legs apart, so nothing touches what it should not. */

const [ca, sa, cl, sl] = [Math.cos(pose.arm), Math.sin(pose.arm), Math.cos(pose.leg), Math.sin(pose.leg)];
const shoulder = [0.262, 1.279],
  hip = [0.115, 0.716];
/** Space of the right arm: x away from the body, t down the arm from the shoulder. The left one is its mirror. */
export const inArm = (x: number, y: number) => {
  const dx = Math.abs(x) - shoulder[0],
    dy = y - shoulder[1];
  return [ca * dx + sa * dy, sa * dx - ca * dy];
};
/** Space of the standing leg, in metres of the resting body. */
export const inLeg = (x: number, y: number) => {
  const dx = Math.abs(x) - hip[0],
    dy = y - hip[1];
  return [cl * dx + sl * dy, -sl * dx + cl * dy + hip[1]];
};
export const oval = (x: number, z: number, a: number, b: number) => {
  const k0 = Math.hypot(x / a, z / b),
    k1 = Math.hypot(x / (a * a), z / (b * b));
  return k1 < 1e-6 ? -Math.min(a, b) : (k0 * (k0 - 1)) / k1;
};
export const side = (x: number) => (x < 0 ? -1 : 1);

export const chest = [[0.99, 0.207, 0.162, 0.002], [1.1, 0.211, 0.163, 0.006], [1.19, 0.207, 0.152, 0.004], [1.265, 0.196, 0.136, -0.002], [1.325, 0.157, 0.118, -0.006], [1.375, 0.116, 0.104, -0.008], [1.44, 0.1, 0.098, -0.008]];
const low: Record<Cut, number[][]> = {
  jacket: [[0.66, 0.218, 0.176, 0], [0.7, 0.223, 0.181, 0], [0.735, 0.243, 0.198, 0], [0.79, 0.241, 0.197, 0], [0.89, 0.219, 0.176, 0]],
  tunic: [[0.53, 0.318, 0.288, 0], [0.61, 0.287, 0.252, 0], [0.7, 0.251, 0.212, 0], [0.76, 0.224, 0.18, 0], [0.8, 0.203, 0.161, 0], [0.84, 0.203, 0.163, 0], [0.9, 0.208, 0.166, 0]],
  dress: [[0.27, 0.358, 0.33, 0], [0.45, 0.312, 0.284, 0], [0.62, 0.262, 0.23, 0], [0.74, 0.231, 0.187, 0], [0.8, 0.203, 0.161, 0], [0.85, 0.202, 0.163, 0]],
  gown: [[0.045, 0.43, 0.41, -0.015], [0.2, 0.39, 0.37, -0.01], [0.42, 0.33, 0.305, -0.005], [0.62, 0.266, 0.235, 0], [0.74, 0.229, 0.186, 0], [0.8, 0.2, 0.159, 0], [0.85, 0.2, 0.162, 0]],
  coat: [[0.39, 0.292, 0.262, 0], [0.55, 0.268, 0.236, 0], [0.7, 0.236, 0.2, 0], [0.8, 0.216, 0.177, 0], [0.9, 0.213, 0.17, 0]],
};
export const hemOf: Record<Cut, number> = { jacket: 0.7, tunic: 0.565, dress: 0.3, coat: 0.42, gown: 0.07 };
export const sleeve = curve([[-0.06, 0.05], [0, 0.07], [0.06, 0.081], [0.14, 0.074], [0.234, 0.07], [0.3, 0.071], [0.345, 0.077], [0.375, 0.071], [0.4, 0.055], [0.43, 0.05]]);

/** Cloth gathers where it bends and where it is held. */
export function sleeveFolds(phi: number, t: number, s: number) {
  const inner = 0.55 + 0.45 * Math.cos(phi - 0.4);
  const wave = (f: number, k: number) => (0.5 + 0.5 * Math.sin(t * f + k + 1.5 * Math.sin(phi + s) + 0.8 * Math.sin(phi * 2 + s * 2))) ** 1.5;
  return 0.0066 * bell(t, 0.232, 0.062) * inner * wave(92, s * 1.3) + 0.0056 * bell(t, 0.345, 0.034) * wave(118, 2 + s) + 0.0034 * bell(t, 0.07, 0.05) * wave(70, 4 + s) * (0.5 - 0.5 * Math.cos(phi));
}
export function garment(kind: Cut, hood = true): Field {
  const shape = curve([...low[kind], ...chest]),
    skirted = kind !== 'jacket',
    bottom = hemOf[kind];
  return (x, y, z) => {
    const s = side(x),
      a = Math.atan2(x, z);
    let [rx, rz, zc] = shape(clamp(y, low[kind][0][0], 1.44));
    // Pleats open towards the hem.
    if (skirted) {
      const down = clamp((0.79 - y) / (0.79 - bottom)),
        n = kind === 'coat' ? 5 : kind === 'gown' ? 13 : 9,
        k = (kind === 'coat' ? 0.01 : 0.021) * down ** 1.2 * Math.cos(a * n + 0.7 * Math.sin(a * 2 + 1));
      rx += k;
      rz += k;
    }
    let body = oval(x, z - zc, rx, rz);
    const loose = noise(x * 9 + 3, y * 7, z * 9);
    body -= 0.0028 * loose;
    // Folds: hanging from the waist, pulled from the armpits, and slack above the hem.
    const down = Math.sin(a * 11 + 2.2 * Math.sin(a * 2.3 + 1) + y * 9);
    body -= kind === 'jacket' ? 0.0062 * bell(y, 0.775, 0.048) * (0.5 + 0.5 * down) ** 1.4 : 0.0044 * bell(y, 0.865, 0.045) * (0.5 + 0.5 * down) ** 1.5;
    body -= 0.0045 * bell(y, 1.12, 0.09) * bell(Math.abs(x), 0.17, 0.05) * (0.5 + 0.5 * Math.sin((y * 1.1 - Math.abs(x) * 0.9) * 105 + s)) ** 1.5;
    // The slope from the neck to the shoulders
    body = join(body, stick(Math.abs(x), y, z, [0.05, 1.335, -0.012], [0.225, 1.288, -0.004], 0.05, 0.052), 0.05);
    body = meet(body, y - 1.43, 0.02);
    body = meet(body, bottom - y, skirted ? 0.008 : 0.016);
    // The skirt is cloth, not a block: it is hollow underneath.
    if (skirted) body = cut(body, Math.max(oval(x, z - zc, rx - 0.016, rz - 0.016), y - bottom - 0.075), 0.006);
    const [lx, t] = inArm(x, y);
    let d = body;
    if (t > -0.12) {
      const phi = Math.atan2(lx, z),
        r = sleeve(t)[0] + sleeveFolds(phi, t, s);
      let arm = oval(lx, z, r, r * 1.05);
      arm = meet(arm, t - 0.41, 0.012);
      arm = meet(arm, -t - 0.03, 0.05);
      d = join(body, arm, 0.075);
    }
    if (!hood) return d;
    if (kind === 'jacket' || kind === 'tunic') {
      // A hood lies on the shoulders: a soft roll round the neck and a pouch behind.
      const back = 0.5 - 0.5 * Math.cos(a),
        q = Math.hypot(x / 1.08, z + 0.012) - 0.105 - back * 0.018,
        tilt = y - 1.383 - back * 0.022;
      const roll = Math.hypot(q, tilt) - (0.024 + back * 0.012 + 0.003 * Math.sin(a * 7 + 1));
      d = join(d, roll, 0.026);
      const pouch = egg(x, y - 1.352, z + 0.135, 0.128 + 0.006 * Math.sin(y * 90 + x * 20), 0.062, 0.066);
      d = join(d, pouch, 0.034);
      d = cut(d, egg(x, y - 1.437, z + 0.095, 0.082, 0.04, 0.05), 0.02);
    } else {
      // A folded collar with two points
      const front = Math.max(0, Math.cos(a)),
        q = Math.hypot(x, z + 0.008) - 0.103 - (1.43 - y) * 0.5;
      const flap = Math.max(Math.abs(q) - 0.008, y - 1.425, 1.352 - 0.045 * front ** 6 * step(0.0, 0.05, Math.abs(x)) - y);
      d = join(d, flap, 0.008);
    }
    // Slanted pockets with a flap
    if ((kind === 'jacket' || kind === 'coat') && z > 0 && y < 1.02) {
      const px = Math.abs(x) - 0.112,
        py = y - 0.9 - px * 0.22;
      const flap = Math.max(d - 0.0075, box2(px, py, 0.046, 0.017, 0.01)),
        bag = Math.max(d - 0.0035, box2(px, py + 0.05, 0.043, 0.048, 0.014));
      d = join(join(d, bag, 0.004), flap, 0.003);
    }
    return d;
  };
}
/** Ribbed cuffs and, on the jacket, a ribbed hem. */
export function ribs(kind: Cut): Field {
  return (x, y, z) => {
    const [lx, t] = inArm(x, y),
      phi = Math.atan2(lx, z);
    const r = 0.0575 + 0.0013 * Math.cos(phi * 18) + 0.004 * bell(t, 0.404, 0.02);
    let d = Math.max(oval(lx, z, r, r), Math.abs(t - 0.405) - 0.02) - 0.003;
    d = cut(d, oval(lx, z, 0.046, 0.046), 0.004);
    if (kind === 'jacket') {
      const a = Math.atan2(x, z),
        w = 0.0015 * Math.cos(a * 44);
      d = Math.min(d, cut(Math.max(oval(x, z, 0.2265 + w, 0.1845 + w), Math.abs(y - 0.684) - 0.032) - 0.004, oval(x, z, 0.211, 0.169), 0.006));
    }
    return d;
  };
}
export const zip = (coat: Field, kind: Cut): Field => {
  const top = 1.372,
    foot = kind === 'jacket' ? 0.665 : 0.825;
  return (x, y, z) => {
    if (kind === 'coat' || kind === 'dress' || kind === 'gown') return Math.max(coat(x, y, z) - 0.0035, box2(x - (kind === 'coat' ? 0.012 : 0), y - 1.08, 0.0045, 0.27, 0.002), -z);
    const tooth = 0.0011 * Math.sign(Math.sin(y * 560));
    return Math.max(coat(x, y, z) - 0.0052 - (Math.abs(x) < 0.006 ? tooth : 0), Math.abs(x) - 0.0098, y - top, foot - y, -z);
  };
};
export const belt = (coat: Field): Field => (x, y, z) => Math.max(coat(x, y, z) - 0.0085, Math.abs(y - 0.801) - 0.021, oval(x, z, 0.24, 0.2)) - 0.0015;
export const metal = (coat: Field, kind: Cut): Field => {
  const on = (f: number) => (x: number, y: number, z: number) => coat(x, y, z) - f;
  const near = on(0.012);
  return (x, y, z) => {
    if (z < 0) return 1;
    let d = 1;
    if (kind === 'tunic' || kind === 'dress' || kind === 'gown') {
      const frame = Math.max(box2(x, y - 0.801, 0.036, 0.03, 0.008), -box2(x, y - 0.801, 0.024, 0.018, 0.005));
      d = Math.min(Math.max(near(x, y, z) - 0.004, frame), Math.max(near(x, y, z) - 0.003, box2(x + 0.004, y - 0.801, 0.022, 0.0035, 0.002)));
    }
    if (kind === 'jacket') d = Math.min(d, Math.max(near(x, y, z), box2(x, y - 1.33, 0.0075, 0.021, 0.004)));
    if (kind === 'tunic') d = Math.min(d, Math.max(near(x, y, z), box2(x, y - 1.3, 0.0075, 0.021, 0.004)));
    if (kind === 'coat') for (const h of [0.86, 0.98, 1.1, 1.22]) d = Math.min(d, Math.max(near(x, y, z) + 0.002, Math.hypot(x - 0.042, y - h) - 0.0125) - 0.001);
    if (kind === 'jacket' || kind === 'coat') {
      const at = 0.892;
      d = Math.min(d, Math.max(near(x, y, z) - 0.001, Math.hypot(Math.abs(x) - 0.112, y - at) - 0.0085));
    }
    return d;
  };
};

export const thigh = curve([[0.1, 0.07, 0.074], [0.2, 0.077, 0.08], [0.29, 0.083, 0.088], [0.35, 0.083, 0.088], [0.407, 0.086, 0.094], [0.47, 0.087, 0.095], [0.58, 0.096, 0.107], [0.69, 0.102, 0.12], [0.77, 0.098, 0.12]]);
export const trousers: Field = (x, y, z) => {
  const s = side(x),
    [lx, h] = inLeg(x, y),
    a = Math.atan2(lx, z);
  const wave = (f: number, k: number) => (0.5 + 0.5 * Math.sin(h * f + k + 1.3 * Math.sin(a + s) + 0.7 * Math.sin(a * 2 - s))) ** 1.5;
  const f = 0.0062 * bell(h, 0.405, 0.05) * (0.6 - 0.4 * Math.cos(a)) * wave(105, s) + 0.0085 * bell(h, 0.292, 0.036) * wave(112, 2 + s) + 0.0035 * bell(h, 0.62, 0.06) * (0.5 + 0.5 * Math.cos(a)) * wave(70, s * 2);
  const [rx, rz] = thigh(clamp(h, 0.1, 0.77));
  let leg = oval(lx, z, rx + f, rz + f);
  leg = meet(leg, 0.18 - h, 0.01);
  leg = meet(leg, h - 0.8, 0.05);
  let seat = egg(x, y - 0.77, z + 0.006, 0.192, 0.135, 0.15);
  seat = meet(seat, y - 0.87, 0.02);
  return join(leg, seat, 0.055);
};
/** A band of colour round the hem of skirts. */
export const band = (coat: Field, kind: Cut): Field => (x, y, z) => Math.max(coat(x, y, z) - 0.0062, y - hemOf[kind] - 0.034 - 0.0025 * Math.sin(Math.atan2(x, z) * 26));
export const boots: Field = (x, y, z) => {
  const [lx, h] = inLeg(x, y);
  const s = curveShaft(clamp(h, 0.06, 0.29));
  let d = oval(lx, z - s[2], s[0], s[1]);
  d = meet(d, h - 0.262, 0.012);
  let foot = egg(lx + 0.003, h - 0.05, z - 0.056, 0.0835, 0.064, 0.142);
  foot = join(foot, egg(lx, h - 0.058, z - 0.128, 0.077, 0.058, 0.068), 0.02);
  d = join(d, foot, 0.055);
  // Creases where the foot bends, a tongue under the laces and a stitched toe cap
  d = join(d, Math.max(d - 0.0055, box2(lx, h - 0.17, 0.024, 0.085, 0.012), -z), 0.003);
  return meet(d, 0.022 - h, 0.008);
};
const curveShaft = curve([[0.06, 0.076, 0.088, 0.004], [0.12, 0.075, 0.084, 0], [0.18, 0.082, 0.09, -0.002], [0.24, 0.091, 0.098, 0], [0.29, 0.096, 0.102, 0]]);
export const sole: Field = (x, y, z) => {
  const [lx, h] = inLeg(x, y);
  const waist = 1 - 0.13 * bell(z, 0.012, 0.045);
  let d = Math.max(oval(lx, z - 0.052, 0.094 * waist, 0.158), Math.abs(h - 0.016) - 0.012) - 0.004;
  // Tread and a separate heel
  d = cut(d, Math.max(Math.abs(z + 0.002) - 0.014, h - 0.009), 0.004);
  d = cut(d, Math.max(0.0045 - Math.abs(((((z + 1) % 0.03) + 0.03) % 0.03) - 0.015) + 0.0, h - 0.005) * 1, 0.002);
  return d;
};
/** Fleece round the top of the boot and laces with a bow. */
export const lacing: Field = (x, y, z) => {
  const [lx, h] = inLeg(x, y),
    a = Math.atan2(lx, z);
  let d = Math.hypot(oval(lx, z, 0.096, 0.102), (h - 0.262) * 0.86) - 0.0165 - 0.0042 * noise(a * 7, h * 85, z * 60) - 0.0028 * noise(x * 120, h * 120, z * 120);
  if (z > 0)
    for (let i = 0; i < 4; i++) {
      const y0 = 0.115 + i * 0.031,
        lift = boots(x, y, z) - 0.0068,
        band = Math.abs(h - y0 - Math.abs(lx) * (i % 2 ? 0.28 : -0.28));
      d = Math.min(d, Math.max(Math.hypot(lift, band) - 0.0058, Math.abs(lx) - 0.034));
    }
  if (z > 0) {
    const l = boots(x, y, z) - 0.013,
      u = Math.abs(lx) - 0.026,
      w = h - 0.222;
    d = Math.min(d, Math.hypot(Math.hypot(u, w * 1.25) - 0.017, l) - 0.005);
    d = Math.min(d, Math.hypot(lx, w, l) - 0.0085);
  }
  return d;
};

/** Hands and neck. The palm faces the body, the thumb points ahead. */
const fingers = [[0.0475, 0.076, 0.0148], [0.0165, 0.087, 0.0151], [-0.0148, 0.081, 0.0146], [-0.0445, 0.064, 0.0132]];
const finger = (i: number, lx: number, t: number, z: number) => {
  const [fz, l, r] = fingers[i],
    a = [0.005, 0.532, fz * 0.94],
    b = [0.0075, 0.55 + l * 0.42, fz],
    c = [0.004, 0.55 + l - r * 0.4, fz * 1.03];
  return join(stick(lx, t, z, a, b, r * 1.04, r), stick(lx, t, z, b, c, r, r * 0.84), 0.006);
};
const thumbAt = (lx: number, t: number, z: number) => join(stick(lx, t, z, [-0.01, 0.468, 0.036], [-0.016, 0.515, 0.066], 0.021, 0.0178), stick(lx, t, z, [-0.016, 0.515, 0.066], [-0.0185, 0.556, 0.0795], 0.0178, 0.0142), 0.01);
/** How much a point of the hand belongs to the thumb, and whether its finger is the first one. */
export const digits = (lx: number, t: number, z: number) => {
  const all = [0, 1, 2, 3].map((i) => finger(i, lx, t, z)),
    th = thumbAt(lx, t, z);
  return { thumb: step(0.003, -0.003, th - Math.min(...all)) * step(0.012, 0.004, th), first: all[0] < Math.min(all[1], all[2], all[3]) };
};
export const hand: Field = (x, y, z) => {
  const [lx, t] = inArm(x, y);
  // Forearm and palm, thicker at the base of the thumb
  let d = stick(lx, t, z, [0, 0.36, 0], [0, 0.45, 0.002], 0.041, 0.034);
  d = join(d, egg(lx - 0.001, t - 0.495, z - 0.001, 0.0265, 0.062, 0.0595), 0.03);
  d = join(d, egg(lx + 0.014, t - 0.482, z - 0.034, 0.0215, 0.037, 0.026), 0.018);
  let f = 1;
  for (let i = 0; i < 4; i++) f = join(f, finger(i, lx, t, z), 0.0035);
  d = join(d, f, 0.013);
  d = join(d, thumbAt(lx, t, z), 0.016);
  return meet(d, 0.375 - t, 0.01);
};
export const neck: Field = (x, y, z) => meet(meet(oval(x, z + 0.008, 0.071, 0.07), y - 1.53, 0.02), 1.3 - y, 0.02);

/** Straps of the backpack: bands that hug the jacket, over the shoulder and down to the ribs. */
export const straps = (coat: Field): Field => (x, y, z) => {
  const u = Math.abs(x),
    way = z > 0 ? 0.118 + 0.026 * step(1.15, 0.95, y) : 0.118;
  const band = Math.max(coat(x, y, z) - 0.0125, Math.abs(u - way) - 0.0205, (z > 0 ? 0.985 : 1.16) - y) - 0.0015;
  const pad = Math.max(coat(x, y, z) - 0.018, Math.abs(u - way) - 0.0155, 1.1 - y) - 0.003;
  return join(band, pad, 0.004);
};
/** Two loose turns of knitted wool round the neck. */
export const scarf: Field = (x, y, z) => {
  const a = Math.atan2(x, z),
    knit = (u: number) => 0.0009 * Math.sin(a * 58 + Math.abs(Math.sin(u * 70)) * 2) + 0.0022 * noise(x * 15, y * 15, z * 15);
  const turn = (h: number, r: number, thick: number, lean: number, k: number) => {
    const ry = h + lean * Math.cos(a + k) + 0.006 * Math.sin(a * 3 + k * 4),
      q = Math.hypot(x * 0.98, z + 0.006) - r - 0.006 * Math.sin(a * 2 + k);
    // Deep soft folds run along the wool.
    const fold = 0.0085 * Math.sin(Math.atan2(y - ry, q) * 3 + a * 1.6 + k) * (0.6 + 0.4 * Math.sin(a * 2.3 + k));
    return egg(q, y - ry, 0, thick + fold, thick * 1.05 + fold * 0.5, 1) - knit(y - ry);
  };
  let d = join(turn(1.362, 0.14, 0.043, -0.016, 0.3), turn(1.427, 0.122, 0.041, 0.014, 2.1), 0.006);
  // The knot, off to one side
  d = join(d, egg(x + 0.092, y - 1.376, z + 0.128, 0.042, 0.05, 0.036) - knit(y), 0.014);
  // Under the turns, wool that follows the collar, so that the jacket never shows through
  const lie = Math.max(garment('jacket')(x, y, z) - 0.013 - knit(y), Math.abs(y - 1.392 + z * 0.05) - 0.044, Math.hypot(x, z + 0.006) - 0.176);
  d = join(d, lie, 0.012);
  return cut(d, egg(x, y - 1.4, z + 0.008, 0.074, 0.2, 0.072), 0.012);
};
/** The loose end, hanging from the origin down, with a fringe. */
export const scarfTail: Field = (x, y, z) => {
  const t = -y,
    w = 0.05 + 0.012 * step(0.05, 0.3, t),
    wave = 0.007 * Math.sin(x * 60 + t * 9) + 0.006 * Math.sin(t * 20);
  let d = Math.max(box2(x, z - wave, w, 0.0125, 0.012), t - 0.325, -t - 0.02) - 0.002 - 0.0016 * Math.sin(t * 150) * Math.cos(x * 210);
  for (let i = 0; i < 8; i++) d = join(d, stick(x, t, z, [-0.054 + i * 0.0155, 0.32, wave], [-0.056 + i * 0.016 + 0.003 * Math.sin(i * 2), 0.383 + 0.006 * Math.cos(i * 3), wave], 0.0058, 0.0042), 0.003);
  return d;
};

export const boxes = {
  coat: (k: Cut): Box => [-0.6, hemOf[k] - 0.04, k === 'gown' ? -0.5 : -0.4, 0.6, 1.5, k === 'gown' ? 0.5 : 0.4],
  /** Around a stretch of the arm, from t0 to t1. */
  arm: (s: 1 | -1, t0 = 0.36, t1 = 0.65, r = 0.07): Box => {
    const x0 = shoulder[0] + sa * t0 - r,
      x1 = shoulder[0] + sa * t1 + r,
      y0 = shoulder[1] - ca * t1 - r * 0.6,
      y1 = shoulder[1] - ca * t0 + r * 0.6;
    return s > 0 ? [x0, y0, -0.09, x1, y1, 0.12] : [-x1, y0, -0.09, -x0, y1, 0.12];
  },
};
export { mix };

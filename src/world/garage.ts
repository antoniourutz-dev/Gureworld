import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { lockGeometry } from '../figure/head';
import { wheelAt } from './rides';
import { Parts, shell, sweep, wingShape, type P3 } from './shapes';

/** Everything the vehicles of the valley are made of. Built once, on first use. */
export type Stuff = 'paint' | 'trim' | 'cream' | 'rubber' | 'chrome' | 'leather' | 'wood' | 'wicker' | 'dark' | 'lamp' | 'red' | 'amber' | 'green' | 'coat' | 'mealy' | 'hoof' | 'eye' | 'white' | 'apple' | 'glow' | 'deck';
const once = <V,>(f: () => V) => {
  let v: V | null = null;
  return () => (v ??= f());
};
const P = () => new Parts<Stuff>();
const PI = Math.PI;
const ball = (r: number, a = 16, b = 12) => new T.SphereGeometry(r, a, b);
const rod = (r: number, h: number, n = 16, r2 = r) => new T.CylinderGeometry(r2, r, h, n);
const ring = (r: number, t: number, a = 8, b = 40, arc = PI * 2) => new T.TorusGeometry(r, t, a, b, arc);
const round = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 3, r);

/** An arc over a wheel. Angles go from the front (0) over the top. */
const mudguard = (r: number, w: number, from: number, to: number) => {
  const n = 22,
    p: number[] = [],
    idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const a = from + ((to - from) * i) / n,
      soft = Math.min(1, Math.min(i, n - i) / 2.5);
    for (let k = 0; k <= 6; k++) {
      const u = (k / 6) * 2 - 1,
        q = r - u * u * w * 0.55;
      p.push(u * w * (0.55 + 0.45 * soft), Math.sin(a) * q, Math.cos(a) * q);
    }
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) idx.push(i * 7 + k, i * 7 + k + 1, i * 7 + k + 7, i * 7 + k + 1, i * 7 + k + 8, i * 7 + k + 7);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

export const bikeParts = once(() => {
  const wheel = P();
  wheel.add('rubber', ring(0.312, 0.03, 10, 48), [0, 0, 0], [0, PI / 2, 0]);
  wheel.pair('cream', ring(0.306, 0.0135, 8, 48), [0.0245, 0, 0], [0, PI / 2, 0]);
  wheel.add('chrome', ring(0.281, 0.0125, 8, 48), [0, 0, 0], [0, PI / 2, 0], [1, 1, 1.5]);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * PI * 2,
      lean = i % 2 ? 0.34 : -0.34,
      x = i % 4 < 2 ? 0.032 : -0.032;
    wheel.bar('chrome', [x, Math.sin(a + lean) * 0.022, Math.cos(a + lean) * 0.022], [0, Math.sin(a) * 0.278, Math.cos(a) * 0.278], 0.0026, 0.0026, 5);
  }
  wheel.add('chrome', rod(0.021, 0.09, 14), [0, 0, 0], [0, 0, PI / 2]);
  wheel.pair('chrome', ball(0.014, 10, 8), [0.052, 0, 0]);
  wheel.add('amber', round(0.012, 0.05, 0.022, 0.005), [0, 0.18, 0]);

  const frame = P();
  frame.tube('paint', [[0, 0.87, 0.432], [0, 0.6, 0.27], [0, 0.41, 0.12], [0, 0.34, 0.02]], 0.029, 12);
  frame.tube('paint', [[0, 0.93, 0.41], [0, 0.69, 0.22], [0, 0.55, 0.04], [0, 0.53, -0.07]], 0.019, 10);
  frame.bar('paint', [0, 0.34, 0.02], [0, 0.72, -0.15], 0.025, 0.025, 12);
  frame.bar('chrome', [0, 0.7, -0.143], [0, 0.82, -0.183], 0.016);
  frame.add('chrome', rod(0.031, 0.03, 14), [0, 0.715, -0.148], [-0.33, 0, 0]);
  frame.bar('paint', [0, 0.8, 0.456], [0, 0.965, 0.397], 0.035, 0.035, 14);
  frame.bar('chrome', [0, 0.955, 0.4], [0, 0.985, 0.39], 0.038, 0.034, 14);
  for (const s of [-1, 1]) {
    frame.bar('paint', [s * 0.05, 0.34, -0.56], [s * 0.035, 0.34, 0], 0.0125);
    frame.bar('paint', [s * 0.05, 0.34, -0.56], [s * 0.022, 0.69, -0.14], 0.0115);
    frame.bar('chrome', [s * 0.055, 0.34, -0.56], [s * 0.075, 0.755, -0.62], 0.007);
    frame.bar('chrome', [s * 0.075, 0.755, -0.32], [s * 0.075, 0.755, -0.76], 0.0085);
    frame.add('chrome', ring(0.024, 0.006, 6, 14), [s * 0.05, 0.795, -0.265], [PI / 2, 0, 0]);
    frame.add('chrome', ring(0.024, 0.006, 6, 14), [s * 0.05, 0.812, -0.265], [PI / 2, 0, 0]);
  }
  for (const z of [-0.33, -0.75]) frame.bar('chrome', [-0.075, 0.755, z], [0.075, 0.755, z], 0.0085);
  for (let i = 0; i < 4; i++) frame.add('wood', round(0.03, 0.013, 0.44, 0.005), [-0.054 + i * 0.036, 0.768, -0.54]);
  frame.add('paint', mudguard(0.375, 0.047, 0.62, 3.55), [0, 0.34, -0.56]);
  // Saddle, wide at the back
  frame.add('leather', sweep([[0, 0.845, 0.055, 0.017, 0.014], [0, 0.852, -0.02, 0.032, 0.022], [0, 0.85, -0.14, 0.062, 0.026], [0, 0.857, -0.24, 0.112, 0.029], [0, 0.866, -0.31, 0.098, 0.024], [0, 0.866, -0.335, 0.06, 0.014]], 18, 5));
  // Chain, sprockets and guard on the right
  frame.add('chrome', rod(0.03, 0.012, 16), [0.058, 0.34, -0.56], [0, 0, PI / 2]);
  frame.bar('dark', [0.06, 0.41, 0.02], [0.06, 0.369, -0.56], 0.0058, 0.0058, 6);
  frame.bar('dark', [0.06, 0.27, 0.02], [0.06, 0.311, -0.56], 0.0058, 0.0058, 6);
  frame.add('paint', sweep([[0.07, 0.4, 0.06, 0.007, 0.028], [0.07, 0.425, -0.08, 0.009, 0.035], [0.07, 0.4, -0.42, 0.008, 0.024], [0.07, 0.385, -0.54, 0.005, 0.012]], 10, 4));
  frame.add('red', ball(0.028, 14, 10), [0, 0.7, -0.795], [0, 0, 0], [1.1, 0.9, 0.5]);
  frame.add('chrome', rod(0.034, 0.02, 16), [0, 0.7, -0.785], [PI / 2, 0, 0], [1.1, 1, 0.95]);
  frame.bar('chrome', [-0.045, 0.31, -0.04], [-0.085, 0.13, -0.17], 0.0085);

  const cranks = P();
  cranks.add('chrome', ring(0.062, 0.008, 6, 26), [0.06, 0, 0], [0, PI / 2, 0]);
  for (let i = 0; i < 5; i++) cranks.bar('chrome', [0.06, 0, 0], [0.06, Math.sin(i * 1.2566) * 0.062, Math.cos(i * 1.2566) * 0.062], 0.006, 0.006, 6);
  cranks.add('chrome', rod(0.018, 0.17, 12), [0, 0, 0], [0, 0, PI / 2]);
  cranks.bar('chrome', [0.085, 0, 0], [0.085, 0, -0.13], 0.011, 0.009);
  cranks.bar('chrome', [-0.085, 0, 0], [-0.085, 0, 0.13], 0.011, 0.009);
  const pedal = P();
  pedal.add('rubber', round(0.085, 0.022, 0.034, 0.006), [0.045, 0, 0.027]).add('rubber', round(0.085, 0.022, 0.034, 0.006), [0.045, 0, -0.027]);
  pedal.add('chrome', rod(0.007, 0.1, 8), [0.045, 0, 0], [0, 0, PI / 2]).add('amber', round(0.05, 0.01, 0.004, 0.002), [0.045, 0, 0.045]).add('amber', round(0.05, 0.01, 0.004, 0.002), [0.045, 0, -0.045]);

  const front = P();
  for (const s of [-1, 1]) {
    front.tube('chrome', [[s * 0.056, 0.34, 0.62], [s * 0.054, 0.52, 0.568], [s * 0.05, 0.74, 0.482]], 0.013, 10);
    front.tube('rubber', [[s * 0.268, 1.122, 0.065], [s * 0.264, 1.125, 0.13], [s * 0.258, 1.13, 0.195]], 0.0205, 12);
    front.tube('chrome', [[s * 0.255, 1.112, 0.2], [s * 0.263, 1.1, 0.16], [s * 0.268, 1.094, 0.1]], 0.006, 7);
    // Basket stays
    front.bar('chrome', [s * 0.09, 0.86, 0.6], [s * 0.05, 0.5, 0.57], 0.005, 0.005, 6);
  }
  front.add('chrome', round(0.13, 0.035, 0.045, 0.012), [0, 0.745, 0.478]);
  front.bar('chrome', [0, 0.97, 0.393], [0, 1.08, 0.354], 0.0165);
  front.tube('chrome', [[-0.268, 1.122, 0.06], [-0.255, 1.132, 0.22], [-0.16, 1.105, 0.335], [0, 1.082, 0.354], [0.16, 1.105, 0.335], [0.255, 1.132, 0.22], [0.268, 1.122, 0.06]], 0.0125, 10);
  front.add('chrome', new T.SphereGeometry(0.031, 18, 10, 0, PI * 2, 0, PI * 0.5), [-0.13, 1.112, 0.325], [-0.2, 0, 0]).add('dark', rod(0.029, 0.01, 16), [-0.13, 1.108, 0.326], [-0.2, 0, 0]);
  front.add('paint', mudguard(0.373, 0.045, 0.35, 2.75), [0, 0.34, 0.62]);
  front.add('chrome', sweep([[0, 0.79, 0.5, 0.02], [0, 0.79, 0.54, 0.046], [0, 0.79, 0.6, 0.053], [0, 0.79, 0.615, 0.054]], 18, 4)).add('lamp', ball(0.047, 18, 12), [0, 0.79, 0.612], [0, 0, 0], [1, 1, 0.42]);
  // Wicker basket, woven round upright stakes, with the day's shopping
  const loop = (y: number, k: number, r: number) => ring(1, r / k, 6, 40).rotateX(PI / 2).scale(k * 1.12, k, k * 0.86).translate(0, y, 0.63);
  for (let i = 0; i < 9; i++) front.add('wicker', loop(0.865 + i * 0.022, 0.128 + i * 0.0038, 0.0085));
  front.add('wicker', loop(1.066, 0.165, 0.0135)).add('wicker', rod(0.128, 0.012, 24), [0, 0.862, 0.63], [0, 0, 0], [1.12, 1, 0.86]);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * PI * 2;
    front.bar('wood', [Math.cos(a) * 0.132 * 1.12, 0.862, 0.63 + Math.sin(a) * 0.132 * 0.86], [Math.cos(a) * 0.163 * 1.12, 1.064, 0.63 + Math.sin(a) * 0.163 * 0.86], 0.0055, 0.0055, 5);
  }
  front.add('apple', ball(0.047, 16, 12), [0.075, 1.055, 0.66]).add('apple', ball(0.043, 16, 12), [0.02, 1.045, 0.71]);
  front.add('trim', round(0.13, 0.17, 0.035, 0.006), [-0.055, 1.06, 0.61], [-0.25, 0.3, 0.1]).add('cream', round(0.122, 0.162, 0.026, 0.003), [-0.053, 1.064, 0.611], [-0.25, 0.3, 0.1]);
  return { wheel: wheel.done(), frame: frame.done(), cranks: cranks.done(), pedal: pedal.done(), front: front.done() };
});

/** Locks of coarse hair with their own shading. */
const hairs = (list: { from: P3; via: P3; to: P3; w: number; out: P3 }[]) =>
  mergeGeometries(list.map(({ from, via, to, w, out }) => lockGeometry([new T.Vector3(...from), new T.Vector3(...via), new T.Vector3(...to)], w, w * 0.4, 0.5, 7, 9, new T.Vector3(...out))))!;
export const ponyParts = once(() => {
  const body = P();
  body.add('coat', sweep([[0, 0.9, -0.66, 0.06, 0.07], [0, 0.93, -0.58, 0.2, 0.22], [0, 0.94, -0.4, 0.262, 0.275], [0, 0.89, -0.12, 0.285, 0.3], [0, 0.885, 0.14, 0.278, 0.3], [0, 0.93, 0.36, 0.232, 0.275], [0, 1.0, 0.52, 0.15, 0.2], [0, 1.02, 0.58, 0.07, 0.1]], 26, 5));
  body.pair('coat', ball(1, 26, 18), [0.125, 0.87, -0.43], [0, 0, 0], [0.142, 0.27, 0.235]).pair('coat', ball(1, 26, 18), [0.12, 0.86, 0.36], [0, 0, 0], [0.128, 0.26, 0.2]);
  // Blanket, saddle and girth
  const wrap = (r0: number, z0: number, z1: number, a: number, m: Stuff, drop = 0) => {
    const n = 28,
      p: number[] = [],
      idx: number[] = [];
    for (let i = 0; i <= n; i++)
      for (let k = 0; k <= 4; k++) {
        const w = -a + (2 * a * i) / n,
          z = z0 + ((z1 - z0) * k) / 4,
          rx = 0.285 + r0,
          ry = 0.3 + r0;
        p.push(Math.sin(w) * rx * (1 + drop * Math.abs(w)), 0.888 + Math.cos(w) * ry, z);
      }
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) idx.push(i * 5 + k, i * 5 + k + 1, i * 5 + k + 5, i * 5 + k + 1, i * 5 + k + 6, i * 5 + k + 5);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    body.add(m, g);
  };
  wrap(0.012, -0.38, 0.22, 1.55, 'trim');
  wrap(0.0145, -0.38, -0.345, 1.55, 'cream');
  wrap(0.0145, 0.185, 0.22, 1.55, 'cream');
  wrap(0.022, -0.17, 0.12, 1.72, 'hoof', 0.03);
  wrap(0.01, 0.0, 0.06, PI, 'hoof');
  body.add('hoof', sweep([[0, 1.29, -0.33, 0.1, 0.035], [0, 1.25, -0.27, 0.165, 0.045], [0, 1.212, -0.12, 0.155, 0.045], [0, 1.212, 0.04, 0.125, 0.045], [0, 1.255, 0.14, 0.085, 0.045], [0, 1.3, 0.17, 0.04, 0.03]], 18, 5));
  body.add('chrome', ball(0.022, 12, 10), [0, 1.33, 0.175]);
  for (const s of [-1, 1]) {
    body.bar('leather', [s * 0.3, 1.02, 0.03], [s * 0.365, 0.745, 0.08], 0.012, 0.012, 8);
    body.add('chrome', ring(0.058, 0.0085, 8, 22, PI), [s * 0.372, 0.665, 0.085], [0, 0.15 * s, 0]);
    body.add('chrome', round(0.13, 0.013, 0.05, 0.005), [s * 0.372, 0.655, 0.085]);
  }
  const head = P();
  // Neck and head in one sweep, so the throat stays smooth
  head.add('coat', sweep([[0, 0.93, 0.36, 0.15, 0.21], [0, 1.08, 0.5, 0.14, 0.215], [0, 1.25, 0.63, 0.108, 0.165], [0, 1.41, 0.745, 0.088, 0.125], [0, 1.49, 0.81, 0.082, 0.1]], 22, 6));
  head.add('coat', sweep([[0, 1.545, 0.745, 0.045, 0.05], [0, 1.535, 0.8, 0.098, 0.105], [0, 1.48, 0.885, 0.112, 0.128], [0, 1.4, 0.98, 0.094, 0.112], [0, 1.31, 1.075, 0.07, 0.083], [0, 1.245, 1.15, 0.07, 0.074], [0, 1.215, 1.19, 0.045, 0.048]], 22, 6));
  head.add('mealy', sweep([[0, 1.315, 1.075, 0.062, 0.07], [0, 1.272, 1.125, 0.0745, 0.081], [0, 1.24, 1.165, 0.0735, 0.076], [0, 1.212, 1.2, 0.047, 0.05], [0, 1.205, 1.21, 0.02, 0.02]], 20, 5));
  for (const s of [-1, 1]) {
    head.add('eye', ball(0.032, 18, 14), [s * 0.0955, 1.475, 0.905], [0, 0, 0], [0.75, 1.1, 1.05]);
    head.add('white', ball(0.0085, 8, 6), [s * 0.119, 1.49, 0.918]);
    head.add('mealy', ring(0.034, 0.0075, 6, 18, PI), [s * 0.1025, 1.478, 0.905], [0, PI / 2, 0], [1, 1.05, 1]);
    head.add('dark', ball(0.0135, 10, 8), [s * 0.041, 1.247, 1.224], [0, 0, 0], [0.8, 1.1, 0.7]);
    // Bridle
    head.bar('leather', [s * 0.082, 1.345, 1.03], [s * 0.106, 1.57, 0.81], 0.0085, 0.0085, 6);
    head.add('chrome', ring(0.021, 0.005, 6, 16), [s * 0.079, 1.265, 1.105], [0, PI / 2, 0]);
    head.tube('leather', [[s * 0.081, 1.262, 1.1], [s * 0.15, 1.25, 0.86], [s * 0.15, 1.36, 0.6], [s * 0.085, 1.49, 0.31]], 0.0075, 6);
    const ear = sweep([[s * 0.052, 1.6, 0.78, 0.03, 0.02], [s * 0.066, 1.66, 0.785, 0.034, 0.02], [s * 0.074, 1.72, 0.8, 0.018, 0.012], [s * 0.076, 1.75, 0.812, 0.003, 0.003]], 12, 4);
    head.add('coat', ear);
  }
  for (const [y, z, r, t] of [[1.372, 1.01, 0.1, 0.12], [1.545, 0.835, 0.104, 0.116]] as const) head.add('leather', ring(1, 0.075, 6, 30), [0, y, z], [0.86 - (y > 1.5 ? 0.35 : 0), 0, 0], [r, t, 0.11]);

  const mane = hairs([
    ...Array.from({ length: 13 }, (_, i) => {
      const u = i / 12,
        y = 1.22 + u * 0.4,
        z = 0.34 + u * 0.36,
        s = i % 3 === 2 ? -1 : 1;
      return { from: [0, y, z] as P3, via: [s * 0.13, y - 0.05, z + 0.01] as P3, to: [s * (0.175 - u * 0.03), y - 0.27 - (i % 2) * 0.05, z + 0.05] as P3, w: 0.052, out: [s, 0.55, 0] as P3 };
    }),
    ...[-0.045, 0, 0.045].map((x) => ({ from: [x * 0.6, 1.62, 0.77] as P3, via: [x * 1.2, 1.625, 0.88] as P3, to: [x * 1.5, 1.49, 0.99] as P3, w: 0.036, out: [0, 0.6, 1] as P3 })),
  ]);
  const tail = hairs(
    Array.from({ length: 11 }, (_, i) => {
      const a = (i / 10 - 0.5) * 2.2,
        x = Math.sin(a) * 0.075;
      return { from: [x * 0.35, 0.02, 0] as P3, via: [x * 1.2, -0.12, -0.15 - Math.cos(a) * 0.05] as P3, to: [x * 1.1, -0.6 - (i % 3) * 0.05, -0.12 - Math.cos(a) * 0.03] as P3, w: 0.046, out: [Math.sin(a), 0.2, -Math.cos(a)] as P3 };
    }),
  );
  const upper = P().add('coat', sweep([[0, 0.14, 0, 0.07, 0.1], [0, 0.02, 0, 0.092, 0.125], [0, -0.16, 0, 0.066, 0.082], [0, -0.32, 0.008, 0.05, 0.056]], 16, 4));
  const lower = P().add('hoof', sweep([[0, 0.03, 0, 0.048, 0.053], [0, -0.03, 0.004, 0.051, 0.057], [0, -0.16, 0, 0.035, 0.041], [0, -0.28, 0.004, 0.046, 0.052]], 14, 4)).add('dark', rod(0.068, 0.085, 18, 0.05), [0, -0.338, 0.012], [0, 0, 0], [1, 1, 1.1]);
  const tuft = hairs(Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * PI * 2;
    return { from: [Math.sin(a) * 0.036, -0.21, Math.cos(a) * 0.04] as P3, via: [Math.sin(a) * 0.06, -0.265, Math.cos(a) * 0.066] as P3, to: [Math.sin(a) * 0.074, -0.345, Math.cos(a) * 0.082] as P3, w: 0.024, out: [Math.sin(a), 0, Math.cos(a)] as P3 };
  }));
  return { body: body.done(), head: head.done(), mane, tail, upper: upper.done(), lower: lower.done(), tuft };
});

export const carParts = once(() => {
  const body = P();
  body.add('paint', shell([
    { z: -1.2, w: 0.36, y0: 0.38, y1: 0.6, p: 2.8 },
    { z: -1.08, w: 0.5, y0: 0.29, y1: 0.73, p: 3 },
    { z: -0.72, w: 0.565, y0: 0.23, y1: 0.8, p: 3.4 },
    { z: -0.1, w: 0.575, y0: 0.21, y1: 0.735, p: 3.6 },
    { z: 0.4, w: 0.55, y0: 0.21, y1: 0.76, p: 3.3 },
    { z: 0.82, w: 0.46, y0: 0.23, y1: 0.72, p: 2.9 },
    { z: 1.12, w: 0.35, y0: 0.28, y1: 0.61, p: 2.6 },
    { z: 1.24, w: 0.22, y0: 0.35, y1: 0.52, p: 2.4 },
  ], 32, 5));
  const fender = shell([
    { z: -0.48, w: 0.06, y0: 0.3, y1: 0.38, p: 2.2 },
    { z: -0.33, w: 0.125, y0: 0.33, y1: 0.56, p: 2.4 },
    { z: 0, w: 0.15, y0: 0.36, y1: 0.69, p: 2.4 },
    { z: 0.33, w: 0.125, y0: 0.33, y1: 0.56, p: 2.4 },
    { z: 0.47, w: 0.06, y0: 0.32, y1: 0.4, p: 2.2 },
  ], 18, 5);
  body.pair('paint', fender, [0.555, 0, 0.8]).pair('paint', fender, [0.565, 0.01, -0.76], [0, 0, 0], [1.05, 1.03, 1]);
  // Open top: a dark well with a padded edge
  body.add('dark', shell([{ z: -0.62, w: 0.34, y0: 0.5, y1: 0.8, p: 3 }, { z: -0.5, w: 0.45, y0: 0.5, y1: 0.795, p: 4 }, { z: 0.24, w: 0.44, y0: 0.5, y1: 0.772, p: 4 }, { z: 0.38, w: 0.34, y0: 0.5, y1: 0.765, p: 3 }], 24, 4));
  const edge: P3[] = [];
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * PI * 2,
      e = 2 / 3.4,
      c = Math.cos(a),
      s = Math.sin(a);
    edge.push([0.452 * Math.sign(c) * Math.abs(c) ** e, 0.785 - s * 0.012, -0.12 + 0.5 * Math.sign(s) * Math.abs(s) ** e]);
  }
  body.tube('leather', edge, 0.028, 9, 4);
  // Bench with ribs, dashboard with dials
  for (let i = 0; i < 6; i++) body.add('leather', sweep([[-0.325 + i * 0.13, 0.66, -0.4, 0.068, 0.05], [-0.325 + i * 0.13, 0.82, -0.47, 0.07, 0.06], [-0.325 + i * 0.13, 1.03, -0.53, 0.068, 0.055], [-0.325 + i * 0.13, 1.09, -0.545, 0.035, 0.025]], 12, 4));
  body.add('cream', new T.CapsuleGeometry(0.03, 0.74, 6, 12), [0, 1.085, -0.555], [0, 0, PI / 2]);
  body.add('wood', sweep([[-0.37, 0.8, 0.31, 0.028, 0.055], [-0.2, 0.83, 0.38, 0.03, 0.075], [0, 0.838, 0.41, 0.03, 0.08], [0.2, 0.83, 0.38, 0.03, 0.075], [0.37, 0.8, 0.31, 0.028, 0.055]], 14, 5));
  for (const x of [-0.2, 0.2]) body.add('chrome', ring(0.052, 0.008, 8, 26), [x, 0.835, 0.352], [-0.2, x * 0.5, 0]).add('white', rod(0.05, 0.008, 24), [x, 0.835, 0.354], [PI / 2 - 0.2, 0, 0]);
  body.bar('dark', [0, 0.82, 0.4], [wheelAt.car[0], wheelAt.car[1], wheelAt.car[2]], 0.016);
  // Lamps, grille, bumpers and mirrors
  for (const s of [-1, 1]) {
    body.add('chrome', sweep([[s * 0.335, 0.66, 0.83, 0.03], [s * 0.335, 0.67, 0.94, 0.098], [s * 0.335, 0.67, 1.06, 0.118], [s * 0.335, 0.67, 1.085, 0.12]], 26, 5));
    body.add('lamp', ball(0.104, 24, 16), [s * 0.335, 0.67, 1.078], [0, 0, 0], [1, 1, 0.36]);
    body.add('chrome', ring(0.107, 0.012, 8, 32), [s * 0.335, 0.67, 1.092]);
    body.add('chrome', sweep([[s * 0.575, 0.93, 0.34, 0.066, 0.048], [s * 0.575, 0.93, 0.37, 0.07, 0.052], [s * 0.575, 0.93, 0.42, 0.035, 0.026]], 18, 4)).bar('chrome', [s * 0.47, 0.78, 0.36], [s * 0.56, 0.915, 0.375], 0.009);
    body.add('eye', rod(0.058, 0.004, 24), [s * 0.575, 0.93, 0.338], [PI / 2, 0, 0], [1, 1, 0.75]);
    body.bar('chrome', [s * 0.584, 0.6, -0.17], [s * 0.584, 0.6, -0.03], 0.0125);
    body.tube('dark', [[s * 0.576, 0.74, 0.24], [s * 0.5815, 0.52, 0.25], [s * 0.571, 0.31, 0.22]], 0.0042, 5);
    body.tube('dark', [[s * 0.576, 0.75, -0.3], [s * 0.5815, 0.52, -0.3], [s * 0.571, 0.31, -0.28]], 0.0042, 5);
    body.add('dark', round(0.13, 0.05, 0.76, 0.02), [s * 0.61, 0.235, 0.02]).add('chrome', round(0.012, 0.03, 0.74, 0.005), [s * 0.677, 0.24, 0.02]);
    body.add('chrome', rod(0.03, 0.14, 14, 0.032), [s * 0.2, 0.27, -1.22], [PI / 2, 0, 0]);
  }
  for (const [z, y, bow] of [[1.27, 0.33, 0.09], [-1.25, 0.36, -0.07]] as const) {
    body.tube('chrome', [[-0.52, y, z - bow], [-0.28, y, z], [0, y, z + bow * 0.25], [0.28, y, z], [0.52, y, z - bow]], 0.042, 12);
    body.pair('chrome', ball(0.05, 14, 10), [0.2, y + 0.02, z + bow * 0.3], [0, 0, 0], [0.7, 1.5, 0.8]);
  }
  for (let i = 0; i < 7; i++) body.bar('chrome', [-0.135 + i * 0.045, 0.375, 1.262 - Math.abs(i - 3) ** 2 * 0.006], [-0.135 + i * 0.045, 0.525, 1.243 - Math.abs(i - 3) ** 2 * 0.006], 0.0095);
  body.add('cream', sweep([[0, 0.79, 0.44, 0.05, 0.012], [0, 0.745, 0.8, 0.06, 0.014], [0, 0.64, 1.09, 0.045, 0.014], [0, 0.565, 1.2, 0.02, 0.01]], 12, 5));
  body.add('chrome', new T.ConeGeometry(0.02, 0.07, 10), [0, 0.61, 1.2], [1.1, 0, 0]);
  body.tube('chrome', [[-0.4, 0.75, -0.7], [-0.4, 1.2, -0.72], [-0.28, 1.36, -0.72], [0, 1.39, -0.72], [0.28, 1.36, -0.72], [0.4, 1.2, -0.72], [0.4, 0.75, -0.7]], 0.022, 10);
  // Spare wheel behind and the aerial
  body.add('rubber', ring(0.2, 0.075, 12, 36), [0, 0.72, -1.18], [-0.35, 0, 0]).add('trim', ball(0.165, 24, 12), [0, 0.725, -1.17], [-0.35, 0, 0], [1, 1, 0.42]).add('chrome', ball(0.04, 14, 10), [0, 0.74, -1.235]);
  body.tube('chrome', [[0.44, 0.76, -0.86], [0.445, 1.2, -0.9], [0.43, 1.72, -1.02]], 0.006, 6);
  const helm = P();
  helm.add('leather', ring(wheelAt.r, 0.0165, 10, 36)).add('chrome', rod(0.036, 0.022, 20), [0, 0, 0.004], [PI / 2, 0, 0]).add('trim', ball(0.026, 14, 10), [0, 0, -0.012], [0, 0, 0], [1, 1, 0.5]);
  for (let i = 0; i < 3; i++) helm.add('chrome', round(0.022, wheelAt.r, 0.006, 0.003), [Math.sin(i * 2.0944) * wheelAt.r * 0.5, -Math.cos(i * 2.0944) * wheelAt.r * 0.5, 0], [0, 0, i * 2.0944]);
  const wheel = P();
  wheel.add('rubber', new T.LatheGeometry([[0.17, -0.09], [0.245, -0.1], [0.285, -0.08], [0.297, -0.03], [0.297, 0.03], [0.285, 0.08], [0.245, 0.1], [0.17, 0.09]].map(([x, y]) => new T.Vector2(x, y)), 36), [0, 0, 0], [0, 0, PI / 2]);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * PI * 2;
    for (const s of [-1, 1]) wheel.add('rubber', new T.BoxGeometry(0.062, 0.012, 0.034), [s * 0.04, Math.cos(a + s * 0.06) * 0.299, Math.sin(a + s * 0.06) * 0.299], [a + s * 0.06, 0, 0]);
  }
  wheel.pair('cream', ring(0.222, 0.018, 8, 36), [0.091, 0, 0], [0, PI / 2, 0]);
  wheel.pair('chrome', ring(0.172, 0.016, 8, 36), [0.086, 0, 0], [0, PI / 2, 0]).add('dark', rod(0.165, 0.09, 28), [0, 0, 0], [0, 0, PI / 2]);
  for (let i = 0; i < 6; i++) wheel.pair('paint', round(0.03, 0.15, 0.05, 0.012), [0.07, Math.cos((i / 6) * PI * 2) * 0.09, Math.sin((i / 6) * PI * 2) * 0.09], [(i / 6) * PI * 2, 0, 0]);
  wheel.pair('chrome', ball(0.05, 18, 12), [0.085, 0, 0], [0, 0, 0], [0.5, 1, 1]);
  // Bent glass with a bright edge
  const glass = new T.CylinderGeometry(0.53, 0.6, 0.27, 24, 1, true, -0.82, 1.64).translate(0, 0.9, -0.14);
  const rim: P3[] = [[Math.sin(-0.82) * 0.6, 0.765, Math.cos(0.82) * 0.6 - 0.14]];
  for (let i = 0; i <= 12; i++) rim.push([Math.sin(-0.82 + (i / 12) * 1.64) * 0.53, 1.035, Math.cos(-0.82 + (i / 12) * 1.64) * 0.53 - 0.14]);
  rim.push([Math.sin(0.82) * 0.6, 0.765, Math.cos(0.82) * 0.6 - 0.14]);
  body.tube('chrome', rim, 0.0125, 8, 3);
  const cloth = new T.PlaneGeometry(0.34, 0.2, 10, 1).translate(0.17, 0, 0);
  return { body: body.done(), helm: helm.done(), wheel: wheel.done(), glass, cloth };
});

export const planeParts = once(() => {
  const pts = [[0.02, -1.95], [0.075, -1.9], [0.17, -1.2], [0.33, -0.4], [0.42, 0.3], [0.41, 0.85], [0.37, 1.05]].map(([x, y]) => new T.Vector2(x, y));
  const body = P();
  body.add('paint', new T.LatheGeometry(new T.SplineCurve(pts).getPoints(44), 36), [0, 0, 0], [PI / 2, 0, 0], [1, 1, 1.04]);
  body.add('trim', shell([{ z: 0.9, w: 0.42, y0: -0.435, y1: 0.435, p: 2 }, { z: 1.02, w: 0.462, y0: -0.475, y1: 0.475, p: 2 }, { z: 1.26, w: 0.45, y0: -0.463, y1: 0.463, p: 2 }, { z: 1.36, w: 0.385, y0: -0.4, y1: 0.4, p: 2 }], 36, 5));
  body.add('dark', rod(0.34, 0.03, 32), [0, 0, 1.36], [PI / 2, 0, 0]);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * PI * 2 + 0.2;
    for (let k = 0; k < 4; k++) body.add('chrome', rod(0.052 - k * 0.003, 0.014, 14), [Math.sin(a) * (0.17 + k * 0.038), Math.cos(a) * (0.17 + k * 0.038), 1.385], [0, 0, -a]);
  }
  body.pair('chrome', sweep([[0.3, -0.34, 1.05, 0.032], [0.36, -0.4, 0.8, 0.034], [0.36, -0.41, 0.52, 0.034]], 12, 4), [0, 0, 0]);
  body.add('cream', ring(0.33, 0.014, 6, 40), [0, 0, -0.42], [0, 0, 0], [1.02, 1.05, 1]);
  // Cockpit
  body.add('dark', ball(1, 24, 14), [0, 0.33, -0.02], [0, 0, 0], [0.3, 0.13, 0.44]).add('leather', ring(0.3, 0.038, 9, 36), [0, 0.405, -0.02], [PI / 2, 0, 0], [1, 1.5, 1]);
  body.add('leather', sweep([[0, 0.38, -0.42, 0.15, 0.05], [0, 0.56, -0.47, 0.13, 0.06], [0, 0.63, -0.5, 0.06, 0.03]], 14, 4));
  body.add('wood', rod(0.265, 0.02, 24), [0, 0.4, 0.4], [PI / 2 - 0.2, 0, 0], [1, 1, 0.5]);
  for (const x of [-0.12, 0, 0.12]) body.add('white', rod(0.042, 0.01, 18), [x, 0.46 - Math.abs(x) * 0.1, 0.383], [PI / 2 - 0.2, 0, 0]).add('chrome', ring(0.043, 0.006, 6, 20), [x, 0.46 - Math.abs(x) * 0.1, 0.38], [-0.2, 0, 0]);
  body.bar('dark', [0, 0.2, 0.2], [0, 0.6, 0.28], 0.012).add('leather', new T.CapsuleGeometry(0.022, 0.09, 5, 10), [0, 0.6, 0.28], [0.2, 0, 0]);
  // Wings, struts and wires
  const low = wingShape(2.12, 0.9),
    top = wingShape(2.25, 0.96);
  body.add('trim', low, [0, -0.14, 0.36]).add('paint', top, [0, 1.6, 0.6]);
  for (const s of [-1, 1]) {
    for (const x of [1.5]) {
      body.add('wood', sweep([[s * x, -0.09, 0.56, 0.021, 0.042], [s * x, 0.75, 0.68, 0.026, 0.05], [s * x, 1.59, 0.8, 0.021, 0.042]], 10, 4)).add('wood', sweep([[s * x, -0.1, 0.02, 0.021, 0.038], [s * x, 0.75, 0.14, 0.025, 0.045], [s * x, 1.59, 0.26, 0.021, 0.038]], 10, 4));
      body.bar('chrome', [s * 0.4, -0.08, 0.55], [s * x, 1.58, 0.79], 0.0055, 0.0055, 5).bar('chrome', [s * 0.44, 1.58, 0.79], [s * x, -0.08, 0.55], 0.0055, 0.0055, 5);
    }
    body.bar('chrome', [s * 0.24, 0.32, 0.72], [s * 0.42, 1.6, 0.8], 0.016).bar('chrome', [s * 0.24, 0.3, 0.42], [s * 0.42, 1.6, 0.36], 0.016);
    body.add(s > 0 ? 'red' : 'green', ball(0.036, 12, 10), [s * 2.24, 1.625, 0.72]);
    const star = new T.Shape();
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * PI * 2,
        r = i % 2 ? 0.115 : 0.27;
      if (i) star.lineTo(Math.sin(a) * r, Math.cos(a) * r);
      else star.moveTo(0, r);
    }
    body.add('cream', new T.ExtrudeGeometry(star, { depth: 0.01, bevelEnabled: false }), [s * 1.3, 1.712, 0.58], [-PI / 2 + 0.03, 0, 0]);
    // Undercarriage with springs and fairings
    body.bar('chrome', [s * 0.24, -0.3, 0.72], [s * 0.42, -0.62, 0.62], 0.021).bar('chrome', [s * 0.24, -0.32, 0.34], [s * 0.42, -0.62, 0.6], 0.016);
    body.add('paint', shell([{ z: -0.3, w: 0.012, y0: -0.05, y1: 0.02, p: 2 }, { z: -0.1, w: 0.07, y0: -0.07, y1: 0.12, p: 2.3 }, { z: 0.1, w: 0.086, y0: -0.05, y1: 0.17, p: 2.4 }, { z: 0.23, w: 0.045, y0: 0, y1: 0.1, p: 2.2 }], 18, 4), [s * 0.45, -0.6, 0.6]);
  }
  body.bar('chrome', [-0.42, -0.62, 0.61], [0.42, -0.62, 0.61], 0.014);
  body.add('paint', wingShape(0.82, 0.5), [0, 0.06, -1.62]);
  body.add('rubber', ring(0.05, 0.026, 8, 18), [0, -0.27, -1.75], [0, PI / 2, 0]).bar('chrome', [0, -0.05, -1.7], [0, -0.26, -1.75], 0.012);
  const fin = new T.Shape();
  fin.moveTo(0.2, 0);
  fin.quadraticCurveTo(0.08, 0.42, -0.14, 0.56);
  fin.quadraticCurveTo(-0.24, 0.58, -0.24, 0.42);
  fin.lineTo(-0.24, 0);
  fin.closePath();
  const flat = (s: T.Shape) => new T.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.016, bevelThickness: 0.014, bevelSegments: 3, curveSegments: 14 }).translate(0, 0, -0.011).rotateY(-PI / 2);
  body.add('paint', flat(fin), [0, 0.06, -1.6]);
  const rud = new T.Shape();
  rud.moveTo(0, -0.1);
  rud.lineTo(0, 0.52);
  rud.quadraticCurveTo(-0.24, 0.56, -0.26, 0.24);
  rud.quadraticCurveTo(-0.25, -0.02, 0, -0.1);
  const rudder = P().add('trim', flat(rud));
  const flap = (w: number, d: number, m: Stuff) => P().add(m, shell([{ z: 0, w, y0: -0.018, y1: 0.018, p: 3 }, { z: -d * 0.5, w: w * 0.99, y0: -0.012, y1: 0.012, p: 3 }, { z: -d, w: w * 0.9, y0: -0.004, y1: 0.004, p: 3 }], 20, 2)).done();
  const prop = P();
  for (const s of [0, 1]) prop.add('wood', sweep([[0, 0.05, 0, 0.032, 0.03], [0.012, 0.2, 0, 0.055, 0.018], [0.01, 0.45, 0, 0.07, 0.012], [-0.01, 0.68, 0, 0.052, 0.009], [-0.02, 0.76, 0, 0.014, 0.005]], 14, 5), [0, 0, 0], [0, 0.32, s * PI], 1).add('cream', sweep([[-0.008, 0.66, 0, 0.0555, 0.0105], [-0.015, 0.72, 0, 0.044, 0.009], [-0.021, 0.766, 0, 0.012, 0.0055]], 14, 4), [0, 0, 0], [0, 0.32, s * PI]);
  prop.add('chrome', new T.LatheGeometry([[0.001, 0.2], [0.05, 0.17], [0.095, 0.08], [0.11, 0], [0.105, -0.04]].map(([x, y]) => new T.Vector2(x, y)), 26), [0, 0, 0], [PI / 2, 0, 0]);
  const wheel = P().add('rubber', ring(0.125, 0.055, 12, 28), [0, 0, 0], [0, PI / 2, 0]).add('cream', rod(0.1, 0.07, 24), [0, 0, 0], [0, 0, PI / 2]).add('chrome', rod(0.024, 0.1, 12), [0, 0, 0], [0, 0, PI / 2]);
  return { body: body.done(), rudder: rudder.done(), elevator: flap(0.72, 0.2, 'trim'), aileron: flap(0.5, 0.2, 'cream'), prop: prop.done(), wheel: wheel.done(), glass: new T.CylinderGeometry(0.29, 0.34, 0.24, 24, 1, true, -1, 2).translate(0, 0.56, 0.12) };
});

/** The flying board, seen from above: a rounded plank with raised ends. */
export const boardParts = once(() => {
  const g = P(),
    line: P3[] = [];
  g.add('deck', sweep([[0, 0.075, -0.78, 0.1, 0.012], [0, 0.04, -0.68, 0.215, 0.026], [0, 0.005, -0.46, 0.28, 0.036], [0, 0, 0, 0.292, 0.04], [0, 0.005, 0.46, 0.28, 0.036], [0, 0.045, 0.68, 0.215, 0.026], [0, 0.09, 0.79, 0.1, 0.012]], 24, 6));
  g.add('dark', sweep([[0, 0.057, -0.6, 0.18, 0.012], [0, 0.037, -0.42, 0.235, 0.012], [0, 0.034, 0, 0.25, 0.012], [0, 0.037, 0.42, 0.235, 0.012], [0, 0.059, 0.6, 0.18, 0.012]], 18, 5));
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * PI * 2,
      z = Math.sin(a) * 0.775,
      lift = Math.max(0, Math.abs(z) - 0.46) ** 1.6 * 0.42;
    line.push([Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.55 * 0.292, lift - 0.005, z]);
  }
  g.tube('glow', line, 0.0135, 7, 2);
  for (const z of [-0.43, 0.43]) {
    g.add('chrome', new T.LatheGeometry([[0.1, 0.05], [0.155, 0.035], [0.165, 0], [0.14, -0.045], [0.12, -0.05]].map(([x, y]) => new T.Vector2(x, y)), 28), [0, -0.06, z]);
    g.add('glow', ring(0.128, 0.016, 8, 30), [0, -0.108, z], [PI / 2, 0, 0]).add('dark', rod(0.12, 0.02, 24), [0, -0.09, z]);
  }
  g.pair('trim', round(0.035, 0.07, 0.24, 0.015), [0.2, -0.06, -0.02], [0, 0, 0.3]);
  for (const s of [-1, 1]) g.add('trim', round(0.018, 0.014, 0.34, 0.006), [s * 0.1, 0.05, 0], [0, 0, 0]);
  g.add('lamp', round(0.13, 0.03, 0.03, 0.012), [0, 0.07, 0.755], [-0.3, 0, 0]).add('red', round(0.13, 0.024, 0.026, 0.01), [0, 0.055, -0.752], [0.3, 0, 0]);
  return g.done();
});

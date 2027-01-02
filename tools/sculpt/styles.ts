import { Vector3 } from 'three';
import type { Hair } from '../../src/figure/head';
import { mix, step } from './field';
import { fringe, lock, root, type Lock } from './head';

/** The second season of hairdos. Each one only says where its locks go: the scalp, the strands and the seams are made in head.ts. */
export interface Ball { at: Vector3; r: Vector3; turn: number }
export interface Salon {
  list: Lock[];
  balls: Ball[];
}
const V = (x: number, y: number, z: number) => new Vector3(x, y, z);
const wob = (i: number, k = 1) => Math.sin(i * 4.7 * k + 0.6 * k);

/** How short the sides are cut: 0 is shaved and 1 is the usual scalp. `even` is clippers all over. */
const clippers: Partial<Record<Hair, { from: number; to: number; least: number; most: number }>> = {
  buzz: { from: -0.1, to: 0.12, least: 0.42, most: 0.86 },
  fade: { from: -0.1, to: 0.115, least: 0.2, most: 1 },
  quiff: { from: -0.1, to: 0.115, least: 0.3, most: 1 },
  topcurls: { from: -0.1, to: 0.1, least: 0.22, most: 1 },
  samurai: { from: -0.1, to: 0.12, least: 0.3, most: 1 },
};
export const shaved = (kind: Hair) => !!clippers[kind];
/** Thickness of the scalp and how much hair covers the skin at a height. */
export function shave(kind: Hair, y: number, a: number) {
  const c = clippers[kind]!,
    up = step(c.from, c.to, y + 0.02 * Math.cos(a));
  return { thick: kind === 'buzz' ? 0.0105 : mix(0.0085, 0.0165, step(0.06, 0.15, y)), cover: mix(c.least, c.most, up) };
}

/** A point over the head: `x` to one side, `q` from the forehead (0.5) over the top (1.57) to the back (2.6), `k` how far from the skull. */
const over = (x: number, q: number, k: number) => {
  const d = V(x, Math.sin(q), Math.cos(q)).normalize();
  return root(Math.atan2(d.x, d.z), Math.asin(d.y), k);
};
/** The same from ear to ear: `z` towards the face and `q` from one side (-1.4) over the top (0) to the other. */
const across = (z: number, q: number, k: number) => {
  const d = V(Math.sin(q), Math.cos(q), z).normalize();
  return root(Math.atan2(d.x, d.z), Math.asin(d.y), k);
};

/** Locks that lie down over the back and the sides, row over row. */
function nape(s: Salon, rows: number, drop: number, width = 0.042, from = 1.1) {
  for (let row = 0; row < rows; row++)
    for (let i = 0; i < 9; i++) {
      const j = Math.sin(row * 7.1 + i * 3.7),
        a = Math.PI + ((i - 4) / 4) * (1.84 - row * 0.06) + (row % 2) * 0.2,
        top = from - row * 0.44 + j * 0.05,
        out = 1.135 - row * 0.012;
      s.list.push(lock([root(a - j * 0.06, top + 0.2, 1.04), root(a + j * 0.05, top - 0.12, out), root(a + j * 0.13, top - 0.42, out + 0.015), root(a + j * 0.2, top - drop - j * 0.07, 1.07)], width, 0.02, 0.3));
    }
}
/** A knot of hair turned on itself. */
function knot(s: Salon, at: Vector3, out: Vector3, size: number, n = 7) {
  const side = V(0, 1, 0.01).cross(out).normalize(),
    up = out.clone().cross(side).normalize();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283,
      p = (r: number, t: number, h: number) => at.clone().addScaledVector(side, Math.cos(a + t) * r * size).addScaledVector(up, Math.sin(a + t) * r * size).addScaledVector(out, h * size);
    s.list.push(lock([p(0.25, 0, -0.35), p(0.92, 0.2, 0.05), p(1, 1, 0.62), p(0.62, 1.8, 1.12), p(0.12, 2.5, 1.22)], size * 0.52, size * 0.36, 0.72, p(1, 0.8, 0.5).sub(at)));
  }
}
/** A curl: a short spiral that stands on the head. */
function curl(s: Salon, d: Vector3, base: Vector3, k: number, size = 1) {
  const u = V(-d.z, 0.4, d.x).normalize();
  s.list.push(lock(Array.from({ length: 6 }, (_, q) => base.clone().addScaledVector(u, Math.sin(q * 1.35 + k) * 0.042 * size).addScaledVector(d, 0.014 + q * 0.0105 * size).add(V(Math.cos(q * 1.35 + k) * 0.032 * size, -q * 0.007, 0))), 0.029 * size, 0.025 * size, 0.8));
}
/** Long hair that waves as it falls, parted in the middle. */
function mane(s: Salon, length: number, wave: number, spread = 1.5) {
  for (let i = 0; i < 9; i++) {
    const k = (i - 4) / 4,
      a = Math.PI + k * spread,
      w = (r: number, y: number, back: number, q: number) => V(Math.sin(a + wave * Math.sin(q + i)) * r, y, Math.cos(a + wave * Math.sin(q + i)) * r - back);
    const len = length - Math.abs(k) * 0.05 + ((i * 7) % 3) * 0.02;
    s.list.push(lock([root(a, 0.84, 1.04), w(0.258, 0.04, 0.008, 0), w(0.272, -0.13, 0.024, 1.7), w(0.262, -0.28, 0.04, 3.6), w(0.25, -len * 0.82, 0.046, 5.2), w(0.215, -len, 0.048, 6.4)], 0.062, 0.027, 0.6, V(Math.sin(a), 0.1, Math.cos(a))));
  }
  for (let i = 0; i < 12; i++) {
    const j = wob(i),
      a = Math.PI + ((i - 5.5) / 5.5) * (spread - 0.1) + j * 0.06,
      end = -length * (0.55 + 0.35 * Math.abs(Math.sin(i * 2.3))),
      w = (r: number, y: number, back: number, q: number) => V(Math.sin(a + wave * 1.3 * Math.sin(q + i * 2)) * r, y, Math.cos(a + wave * 1.3 * Math.sin(q + i * 2)) * r - back);
    s.list.push(lock([root(a, 1 + j * 0.1, 1.06), w(0.27, 0.03, 0.006, 0), w(0.292, -0.1, 0.022, 1.9), w(0.284, end * 0.55, 0.036, 3.8), w(0.276, end * 0.8, 0.046, 5.4), w(0.25, end, 0.05, 6.6)], 0.029 + 0.012 * Math.abs(j), 0.016, 0.42, V(Math.sin(a), 0.1, Math.cos(a))));
  }
}
/** Two curtains that open from a part in the middle. `low` is where their tips end. */
function curtains(s: Salon, low: number, puff: number, n = 5) {
  for (const d of [-1, 1])
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1),
        y = low + k * 0.2;
      s.list.push(lock([root(d * 0.06, 1.18 + k * 0.3, 1.05), root(d * (0.3 + k * 0.5), 1.0 + k * 0.06, puff), root(d * (0.66 + k * 0.42), 0.62 + k * 0.1, puff + 0.015), root(d * (0.84 + k * 0.46), y + 0.3, puff - 0.01), root(d * (0.8 + k * 0.5), y, 1.1)], 0.045, 0.022, 0.5));
    }
}

export const salon: Partial<Record<Hair, (s: Salon) => void>> = {
  buzz: () => {},
  fade: (s) => {
    // A short, messy crop: everything falls forward from the crown.
    for (let row = 0; row < 5; row++)
      for (let i = 0; i < 7; i++) {
        const j = wob(row * 7 + i),
          x = ((i - 3) / 3) * 0.68 + (row % 2 ? 0.1 : 0) + j * 0.05,
          q = 2.3 - row * 0.36 + j * 0.06,
          up = 0.035 * Math.abs(j) + (row === 4 ? 0.02 : 0);
        s.list.push(lock([over(x, q + 0.12, 1.04), over(x + j * 0.03, q - 0.08, 1.17 + up), over(x + j * 0.1, q - (row === 4 ? 0.22 : 0.32), 1.19 + up), over(x + j * 0.2, q - 0.56 + (row === 4 ? 0.2 - 0.07 * (i % 2) : 0), 1.13 + up)], 0.033, 0.022, 0.3));
      }
  },
  quiff: (s) => {
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 7; i++) {
        const k = (i - 3) / 3,
          j = wob(row * 5 + i),
          b = root(k * (0.62 + row * 0.12), 0.72 + row * 0.235, 1.02),
          h = (0.118 - row * 0.022) * (1 - 0.28 * k * k) + j * 0.008,
          lean = k * 0.02 + 0.012;
        s.list.push(lock([b, b.clone().add(V(lean * 0.4, h * 0.62, 0.034 - row * 0.01)), b.clone().add(V(lean, h * 1.02, -0.012 - row * 0.012)), b.clone().add(V(lean * 1.5, h * 0.95, -0.085)), b.clone().add(V(lean * 1.6, h * 0.55 - row * 0.012, -0.145))], 0.038, 0.027, 0.42, V(k * 0.4, 0.5, 1 - row * 0.32)));
      }
    // The crown follows the quiff and lies down.
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + ((i - 3) / 3) * 1.15;
      s.list.push(lock([root(a, 1.45, 1.1), root(a, 1.12, 1.19), root(a, 0.8, 1.15), root(a + 0.08 * wob(i), 0.5, 1.06)], 0.044, 0.02, 0.35));
    }
  },
  curtain: (s) => {
    curtains(s, 0.02, 1.17);
    nape(s, 3, 0.74);
  },
  sidepart: (s) => {
    // One clean line on the left, everything combed away from it.
    const part = -0.5;
    for (let layer = 0; layer < 2; layer++)
      for (let i = 0; i < 8 - layer; i++) {
        const z = 0.98 - i * 0.27 - layer * 0.13,
          front = Math.max(0, 1 - i * 0.55) * (1 - layer);
        s.list.push(lock([across(z, part, 1.05), across(z + 0.05 * front, part + 0.3, 1.16 + 0.07 * front + layer * 0.02), across(z, part + 0.85, 1.17 + 0.05 * front + layer * 0.02), across(z * 0.92 - 0.06, part + 1.45, 1.16), across(z * 0.8 - 0.12, part + 1.95 - layer * 0.2, 1.07)], 0.044, 0.021, 0.55));
      }
    for (let i = 0; i < 6; i++) {
      const z = 0.86 - i * 0.3;
      s.list.push(lock([across(z, part - 0.03, 1.05), across(z, part - 0.28, 1.12), across(z * 0.92 - 0.04, part - 0.62, 1.125), across(z * 0.8 - 0.1, part - 0.98, 1.06)], 0.042, 0.018, 0.5));
    }
    nape(s, 2, 0.66, 0.045, 0.72);
  },
  topcurls: (s) => {
    for (let i = 0; i < 62; i++) {
      const y = 1 - ((i + 0.5) / 62) * 0.56,
        a = i * 2.39996,
        r = Math.sqrt(1 - y * y),
        d = V(Math.cos(a) * r, y, Math.sin(a) * r),
        p = Math.asin(y);
      if (Math.abs(Math.atan2(d.x, d.z)) > 0.8 && y < 0.76) continue;
      curl(s, d, root(Math.atan2(d.x, d.z), p, 1.08), i, 0.8 + 0.18 * Math.abs(wob(i)));
    }
    // A few fall on the forehead.
    for (let i = 0; i < 6; i++) curl(s, V(Math.sin(-0.6 + i * 0.24), 0.45, 1).normalize(), root(-0.62 + i * 0.25, 0.6 + 0.05 * (i % 2), 1.08), i * 2, 0.8);
  },
  mullet: (s) => {
    s.list.push(...fringe('boy'));
    nape(s, 2, 0.7);
    // Long behind, and only behind
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < 8; i++) {
        const k = (i - 3.5) / 3.5,
          j = wob(i + row * 9),
          a = Math.PI + k * (0.92 - row * 0.1) + row * 0.07,
          len = 0.345 - row * 0.07 - 0.05 * Math.abs(k) + 0.02 * j,
          w = (r: number, y: number, t = 0) => V(Math.sin(a + t) * r, y, Math.cos(a + t) * r - 0.012);
        s.list.push(lock([root(a, 0.42 + row * 0.25, 1.05), w(0.246 + row * 0.014, -0.02), w(0.24 + row * 0.014, -0.14, j * 0.04), w(0.23 + row * 0.012, -len * 0.8, j * 0.08), w(0.262, -len, j * 0.12)], 0.043, 0.021, 0.45, V(Math.sin(a), 0.1, Math.cos(a))));
      }
  },
  surfer: (s) => {
    curtains(s, -0.3, 1.18, 6);
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < 11; i++) {
        const j = wob(i + row * 13),
          a = Math.PI + ((i - 5) / 5) * 1.72 + row * 0.12,
          end = -0.205 + row * 0.06 - 0.03 * Math.abs(j),
          t = (q: number) => a + 0.1 * Math.sin(q + i * 1.9),
          w = (r: number, y: number, q: number) => V(Math.sin(t(q)) * r, y, Math.cos(t(q)) * r * 0.99);
        s.list.push(lock([root(a, 0.9 + row * 0.2, 1.05), w(0.25 + row * 0.014, 0.05, 0), w(0.268 + row * 0.014, -0.05, 1.8), w(0.256 + row * 0.016, end * 0.72, 3.7), w(0.248 + 0.012 * Math.abs(j), end, 5.6)], 0.045 - row * 0.006, 0.021, 0.58, V(Math.sin(a), 0.15, Math.cos(a))));
      }
  },
  samurai: (s) => {
    const at = V(0, 0.235, -0.1);
    for (let i = 0; i < 15; i++) {
      const a = ((i - 7) / 7) * 2.5,
        p = 0.84 - 0.02 * Math.abs(i - 7),
        b = root(a, p, 1.0),
        m = root(a * 0.94, p + 0.36, 1.13);
      m.lerp(at, 0.12);
      s.list.push(lock([b, root(a, p + 0.16, 1.1), m, at.clone().lerp(m, 0.3).add(V(0, 0.016, 0)), at.clone().add(V(0, 0.014, 0))], 0.036, 0.017, 0.72));
    }
    knot(s, V(0, 0.262, -0.11), V(0, 0.93, -0.36).normalize(), 0.076);
  },
  dreads: (s) => {
    for (let i = 0; i < 46; i++) {
      const y = 1 - ((i + 0.5) / 46) * 1.02,
        a = i * 2.39996,
        r = Math.sqrt(Math.max(0, 1 - y * y)),
        d = V(Math.cos(a) * r, y, Math.sin(a) * r),
        yaw = Math.atan2(d.x, d.z),
        face = Math.abs(yaw) < 0.95;
      if (face && y < 0.56) continue;
      const p = Math.asin(y),
        b = root(yaw, p, 1.04),
        // Those in front are short and go to the sides; the rest hang down.
        turn = (face ? Math.sign(d.x || 1) * Math.max(0, 1.12 - Math.abs(yaw)) : 0) + 0.1 * wob(i),
        low = face ? 0.02 + 0.03 * wob(i) : -0.1 - 0.075 * Math.abs(wob(i, 1.7)) - (Math.abs(yaw) > 2 ? 0.05 : 0),
        R = 0.262 + 0.02 * wob(i, 2.3),
        w = (q: number, h: number) => V(Math.sin(yaw + turn) * q, h, Math.cos(yaw + turn) * q);
      s.list.push(lock([b, root(yaw + turn * 0.3, p * 0.82 + 0.03, 1.16), root(yaw + turn * 0.7, p * 0.5 + 0.1, 1.2), w(R, mix(0.08, low, 0.55)), w(R - 0.004, low)], 0.0205, 0.0195, 0.86, V(Math.sin(yaw + turn), 0.3, Math.cos(yaw + turn))));
    }
  },
  pixie: (s) => {
    // Short nape, long fringe swept to one side
    for (let i = 0; i < 8; i++) {
      const k = i / 7,
        end = -0.5 + k * 1.5;
      s.list.push(lock([root(-0.62, 1.16 - k * 0.1, 1.05), root(-0.4 + k * 0.5, 1.02, 1.17), root(end * 0.72, 0.72 - k * 0.14, 1.18), root(end + 0.08, 0.44 - k * 0.36, 1.11)], 0.04, 0.021, 0.36));
    }
    for (let i = 0; i < 3; i++) s.list.push(lock([root(-0.64, 1.0 + i * 0.14, 1.05), root(-0.86, 0.72 + i * 0.1, 1.13), root(-1.06, 0.36 + i * 0.1, 1.12), root(-1.1, 0.04 + i * 0.08, 1.07)], 0.036, 0.018, 0.34));
    nape(s, 3, 0.78, 0.036);
    for (const d of [-1, 1]) s.list.push(lock([V(d * 0.18, 0.13, 0.09), V(d * 0.222, 0.05, 0.085), V(d * 0.223, -0.04, 0.084), V(d * 0.198, -0.125, 0.102)], 0.026, 0.014, 0.28));
  },
  wavy: (s) => {
    curtains(s, -0.34, 1.17, 6);
    mane(s, 0.56, 0.13);
    for (const d of [-1, 1]) {
      s.list.push(lock([V(d * 0.18, 0.13, 0.07), V(d * 0.24, -0.02, 0.04), V(d * 0.222, -0.14, 0.075), V(d * 0.25, -0.27, 0.05), V(d * 0.214, -0.42, 0.085)], 0.045, 0.026, 0.5));
      s.list.push(lock([V(d * 0.19, 0.12, 0.02), V(d * 0.25, -0.04, -0.02), V(d * 0.235, -0.2, 0.01), V(d * 0.255, -0.34, -0.02), V(d * 0.215, -0.48, 0.02)], 0.048, 0.027, 0.5));
    }
  },
  sidebraid: (s) => {
    s.list.push(...fringe('swept'));
    // Everything goes round the nape towards the right shoulder.
    for (let i = 0; i < 8; i++) {
      const h = 0.1 - i * 0.032;
      s.list.push(lock([root(-1.5, h * 2.4 + 0.2, 1.05), root(-2.5, h * 2.2 - 0.05, 1.12), root(2.7, h * 1.9 - 0.3, 1.14), root(1.9, h * 1.4 - 0.5, 1.13), V(0.19, -0.155, 0.02)], 0.036, 0.02, 0.72));
    }
    for (let i = 0; i < 10; i++) {
      const k = i / 9,
        big = 1 - 0.42 * k ** 1.6;
      s.balls.push({ at: V(0.196 + 0.012 * Math.sin(k * 3) + (i % 2 ? 0.014 : -0.014) * big, -0.16 - i * 0.042, 0.035 + 0.075 * Math.sin(Math.min(1, k * 1.5) * 1.57)), r: V(0.05 * big, 0.043, 0.045 * big), turn: (i % 2 ? 1 : -1) * 0.62 });
    }
    s.list.push(lock([V(0.2, -0.55, 0.11), V(0.2, -0.6, 0.114), V(0.196, -0.655, 0.11)], 0.03, 0.027, 0.25, V(0, 0, 1)));
    s.list.push(lock([V(-0.168, 0.13, 0.1), V(-0.222, 0.02, 0.072), V(-0.21, -0.11, 0.084)], 0.02, 0.012, 0.32));
  },
  spacebuns: (s) => {
    s.list.push(...fringe('straight'));
    for (const d of [-1, 1]) {
      const at = V(d * 0.142, 0.205, -0.045),
        out = V(d * 0.62, 0.78, -0.1).normalize();
      for (let i = 0; i < 6; i++) {
        const a = d * (0.5 + i * 0.44);
        s.list.push(lock([root(a, 0.3 + 0.12 * Math.sin(i), 1.06), root(a, 0.56, 1.12), at.clone().lerp(root(a, 0.8, 1.13), 0.5), at], 0.04, 0.017, 0.75));
      }
      knot(s, at, out, 0.072);
      s.list.push(lock([V(d * 0.172, 0.12, 0.1), V(d * 0.222, 0.01, 0.078), V(d * 0.214, -0.13, 0.092)], 0.02, 0.012, 0.3));
    }
  },
  halfup: (s) => {
    s.list.push(...fringe('swept'));
    mane(s, 0.5, 0.05, 1.45);
    const at = V(0, 0.155, -0.215);
    for (const d of [-1, 1])
      for (let i = 0; i < 4; i++) s.list.push(lock([root(d * (0.95 + i * 0.1), 0.42 + i * 0.16, 1.07), root(d * (1.55 + i * 0.12), 0.52 + i * 0.14, 1.19), root(d * (2.3 + i * 0.1), 0.56 + i * 0.1, 1.24), at], 0.03, 0.018, 0.8));
    knot(s, V(0, 0.16, -0.235), V(0, 0.42, -0.9).normalize(), 0.062);
    for (const d of [-1, 1]) s.list.push(lock([V(d * 0.17, 0.13, 0.11), V(d * 0.224, 0.0, 0.08), V(d * 0.226, -0.15, 0.08), V(d * 0.2, -0.3, 0.108)], 0.028, 0.016, 0.4));
  },
};

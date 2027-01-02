import * as T from 'three';
import { camp, docks, hash, pads, piers, strips, tower, villages, yawOf, type VillageId } from '../land';
import { belfry, dome, hangar, homes, lighthouse, pressHouse, stalls, tents, type Home } from '../towns';
import { crate, Kit, type Stuff } from './kit';

const port = ['#e8b64a', '#d9694f', '#5b9bc4', '#e9e2d2', '#7fb08a', '#d98b9a'],
  farm = ['#f4eee0', '#f1e8d6', '#efe9dc'],
  wood = ['#7c2f28', '#2f5a3c', '#7c2f28', '#29506e', '#5d3a22', '#7c2f28'];
/** A window with frame, bars, sill and shutters. The wall looks towards +z. */
export function pane(k: Kit, x: number, y: number, z: number, w: number, h: number, frame: string, shutter?: string, flowers?: string) {
  k.box(w + 0.22, h + 0.22, 0.09, x, y - 0.11, z + 0.02, frame);
  k.quad([x - w / 2, y, z + 0.075], [x + w / 2, y, z + 0.075], [x + w / 2, y + h, z + 0.075], [x - w / 2, y + h, z + 0.075], '#ffffff', 'glass');
  k.box(0.055, h, 0.04, x, y, z + 0.09, frame);
  k.box(w, 0.055, 0.04, x, y + h * 0.55, z + 0.09, frame);
  k.box(w + 0.42, 0.09, 0.26, x, y - 0.2, z + 0.1, '#d9cfba', 'stone');
  if (shutter) for (const s of [-1, 1]) k.box(w * 0.5, h + 0.1, 0.07, x + s * (w * 0.76 + 0.1), y - 0.05, z + 0.05, shutter, 'planks');
  if (flowers) {
    k.box(w + 0.1, 0.2, 0.24, x, y - 0.12, z + 0.22, '#8a4a2c', 'planks');
    for (let i = 0; i < 5; i++) k.ball(0.13, x - w / 2 + (i + 0.5) * (w / 5), y + 0.16 + (i % 2) * 0.05, z + 0.24, i % 2 ? flowers : '#4d8f3c', 'plain', [1, 0.9, 1], 6);
  }
}
export function door(k: Kit, x: number, z: number, w: number, h: number, color: string, arch = false) {
  k.box(w + 0.34, h + 0.2, 0.12, x, 0, z + 0.02, '#cfc4ae', 'stone');
  k.box(w, h, 0.12, x, 0, z + 0.07, color, 'planks');
  k.ball(0.055, x + w * 0.36, h * 0.48, z + 0.16, '#e7c25a', 'metal', [1, 1, 1], 8);
  k.box(w + 0.7, 0.14, 0.7, x, -0.02, z + 0.34, '#b9ad98', 'stone');
  if (arch) k.add(new T.CylinderGeometry(w / 2 + 0.17, w / 2 + 0.17, 0.13, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), x, h, z + 0.03, '#cfc4ae', 'stone');
}
function lantern(k: Kit, x: number, y: number, z: number) {
  k.box(0.05, 0.05, 0.34, x, y + 0.3, z + 0.17, '#23272e', 'metal');
  k.box(0.17, 0.24, 0.17, x, y, z + 0.32, '#ffd98a', 'lamp');
  k.box(0.23, 0.05, 0.23, x, y + 0.24, z + 0.32, '#23272e', 'metal');
}
function chimney(k: Kit, x: number, y: number, z: number, h = 1.5) {
  k.box(0.72, h, 0.72, x, y, z, '#b5a68e', 'stone');
  k.box(0.9, 0.14, 0.9, x, y + h, z, '#8f8371', 'stone');
  for (const s of [-1, 1]) k.cyl(0.12, 0.1, 0.32, x + s * 0.18, y + h + 0.14, z, '#b5583a', 'plain', 9);
}
/** Beams crossed over the plaster, as in the farmhouses of the Basque Country. */
function beams(k: Kit, w: number, h0: number, h1: number, z: number, color: string, n: number) {
  k.box(w, 0.22, 0.1, 0, h0, z + 0.03, color, 'planks');
  k.box(w, 0.22, 0.1, 0, h1 - 0.22, z + 0.03, color, 'planks');
  for (let i = 0; i <= n; i++) k.box(0.2, h1 - h0, 0.1, -w / 2 + 0.1 + (i * (w - 0.2)) / n, h0, z + 0.03, color, 'planks');
}
function house(k: Kit, h: Home) {
  const { w, d, h: H, seed } = h,
    r = (n: number) => hash(seed, n),
    f = d / 2,
    floors = Math.max(1, Math.round(H / 3));
  const sides = (draw: (len: number, depth: number, front: boolean) => void) => {
    for (let i = 0; i < 4; i++) {
      k.at(0, 0, 0, (i * Math.PI) / 2);
      draw(i % 2 ? d : w, (i % 2 ? w : d) / 2, i === 0);
      k.end();
    }
  };
  if (h.village === 'portuzar') {
    const wall = port[h.tone],
      trim = h.tone === 3 ? '#2f6f9a' : '#fbf6ea',
      sh = ['#2f6f9a', '#f4ead2', '#fbf6ea', '#c8452f', '#fbf6ea', '#3e6b57'][h.tone];
    k.box(w, H, d, 0, -0.6, 0, wall, 'plaster');
    k.box(w + 0.14, 1.15, d + 0.14, 0, -0.6, 0, '#a89c88', 'stone');
    sides((len, z, front) => {
      for (const s of [-1, 1]) k.box(0.24, H - 0.6, 0.08, s * (len / 2 - 0.12), 0, z + 0.02, trim);
      const n = len > 7.4 ? 3 : 2;
      for (let y = 0; y < floors; y++)
        for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * (len / n);
          if (front && y === 0 && i === 0) door(k, x, z, 1.1, 2.15, sh, r(3) > 0.5);
          else if (r(y * 7 + i + (front ? 0 : 40)) < 0.86) pane(k, x, 1.05 + y * 2.85, z, 0.86, 1.2, trim, y || !front ? sh : undefined, front && y && r(i + 20) > 0.4 ? '#e2466a' : undefined);
        }
      // A wooden gallery hangs over the street.
      if (front && floors > 1) {
        const y = floors > 2 ? 5.65 : 2.8;
        k.box(len * 0.92, 0.14, 1.1, 0, y, z + 0.55, trim, 'planks');
        k.box(len * 0.92, 0.09, 0.09, 0, y + 0.98, z + 1.06, trim);
        for (let i = 0; i <= 14; i++) k.box(0.055, 0.9, 0.055, -len * 0.45 + (i * len * 0.9) / 14, y + 0.12, z + 1.06, trim);
        for (const s of [-1, 1]) k.box(0.12, 0.5, 0.9, s * len * 0.4, y - 0.46, z + 0.45, trim);
        lantern(k, len * 0.2, 2.2, z);
      }
    });
    k.gable(w, d, w * 0.34, 0, H - 0.6, 0, r(1) > 0.4 ? '#c4603a' : '#b1512f', 'tiles', wall, 'plaster', 0.5);
    chimney(k, w * 0.24, H - 0.4, -d * 0.2, w * 0.34 + 0.2);
  } else if (h.village === 'sagardi') {
    const mark = h.mark,
      paint = mark === 'red' ? '#a8261c' : mark === 'blue' ? '#1f5f9e' : wood[h.tone];
    k.box(w, H, d, 0, -0.8, 0, farm[h.tone % 3], 'plaster');
    k.box(w + 0.16, 3.3, d + 0.16, 0, -0.8, 0, '#b8a88c', 'stone');
    sides((len, z, front) => {
      beams(k, len, 2.75, H - 0.8, z, paint, Math.round(len / 1.7));
      const n = Math.round(len / 3.4);
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * (len / n);
        pane(k, x, 3.35, z + 0.03, 0.95, 1.25, paint, paint, front ? (r(i) > 0.4 ? '#e8432f' : '#f3b0c4') : undefined);
        if (front && Math.abs(x) < 0.4) continue;
        if (!(front && n % 2 === 0 && Math.abs(x) < 2)) pane(k, x, 0.85, z + 0.09, 0.8, 0.95, paint);
      }
      if (front) {
        door(k, 0, z + 0.06, 2.5, 2.3, paint, true);
        for (const s of [-1, 1]) lantern(k, s * 1.9, 2.0, z + 0.06);
        for (let i = 0; i < 7; i++) k.cyl(0.13, 0.13, 0.9, len / 2 - 1.8 + (i % 4) * 0.27, Math.floor(i / 4) * 0.25, z + 0.6, '#a97c4c', 'planks', 7);
      }
    });
    k.gable(w, d, w * 0.27, 0, H - 0.8, 0, '#bd5b36', 'tiles', farm[h.tone % 3], 'plaster', 1.15, 0.24);
    // The timber goes up into the gable.
    for (const s of [-1, 1])
      for (const x of [-0.25, 0, 0.25]) k.box(0.2, w * 0.27 * (1 - Math.abs(x) * 2) - 0.1, 0.1, x * w, H - 0.8, s * (f + 0.03), paint, 'planks');
    k.box(w * 0.5, 0.18, 0.1, 0, H - 0.8 + w * 0.1, f + 0.04, paint, 'planks');
    chimney(k, -w * 0.22, H - 0.6, -d * 0.18, w * 0.27 + 0.4);
    if (mark === 'tower') {
      // A pigeon tower, seen from far away.
      k.at(w / 2 + 1.6, 0, -d * 0.12);
      k.box(3.2, 10.4, 3.2, 0, -0.8, 0, '#b8a88c', 'stone');
      sidesOf(k, 1.6, (z) => pane(k, 0, 7.4, z, 0.7, 1, '#e9ddc4'));
      k.add(new T.ConeGeometry(2.7, 2.6, 4).rotateY(Math.PI / 4), 0, 10.9, 0, '#bd5b36', 'tiles');
      k.end();
    }
    if (mark === 'tree') {
      k.cyl(0.42, 0.3, 3.2, w / 2 + 2.2, -0.2, f - 0.4, '#6d4a32', 'planks', 9);
      for (const [x, y, z, s] of [[0, 4.6, 0, 2], [1.2, 3.9, 0.4, 1.4], [-1.1, 4, -0.3, 1.5], [0.1, 5.8, 0.2, 1.3]]) k.ball(s, w / 2 + 2.2 + x, y, f - 0.4 + z, '#5c9a35', 'straw', [1, 0.86, 1], 10);
      for (let i = 0; i < 16; i++) k.ball(0.17, w / 2 + 2.2 + Math.cos(i * 2.4) * 1.75, 3.6 + ((i * 0.37) % 2.2), f - 0.4 + Math.sin(i * 2.4) * 1.75, '#ffb21a', 'plain', [1, 1, 1], 7);
    }
  } else if (h.village === 'elurtza') {
    k.box(w, H * 0.55, d, 0, -0.8, 0, '#9d9a94', 'stone');
    k.box(w + 0.3, H * 0.5, d + 0.3, 0, H * 0.55 - 0.8, 0, ['#7a4e2f', '#8a5a36', '#6a4229'][h.tone % 3], 'planks');
    sides((len, z, front) => {
      const n = len > 8 ? 3 : 2;
      for (let y = 0; y < floors; y++)
        for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * (len / n);
          if (front && y === 0 && i === n - 1) door(k, x, z, 1.15, 2.1, '#8a2f22');
          else pane(k, x, 0.95 + y * 2.75, z + (y ? 0.15 : 0), 0.82, 1, '#f1e6cf', y ? '#a8382a' : undefined, front && y && r(i) > 0.5 ? '#e8432f' : undefined);
        }
      if (front) {
        lantern(k, 0.2, 2.1, z);
        k.box(len, 0.16, 1.2, 0, H * 0.55 - 0.86, z + 0.7, '#6a4229', 'planks');
        k.box(len, 0.1, 0.1, 0, H * 0.55 + 0.1, z + 1.24, '#5a3823');
        for (let i = 0; i <= 12; i++) k.box(0.13, 0.86, 0.05, -len / 2 + 0.1 + (i * (len - 0.2)) / 12, H * 0.55 - 0.72, z + 1.24, '#8a5a36', 'planks');
      }
    });
    const up = w * 0.52;
    k.gable(w + 0.3, d + 0.3, up, 0, H * 1.05 - 0.8, 0, '#4d5662', 'slate', '#7a4e2f', 'planks', 0.95, 0.2);
    // Snow lies on the slates.
    k.gable(w - 0.7, d + 0.1, up * 0.86, 0, H * 1.05 - 0.8 + up * 0.14 + 0.3, 0, '#f6fbff', 'snow', '#f6fbff', 'snow', 0.55, 0.26);
    chimney(k, w * 0.2, H + 0.6, d * 0.15, up * 0.7 + 0.5);
  } else {
    // Low homes of dark stone with grass on the roof.
    k.box(w, H, d, 0, -0.6, 0, '#5b5a60', 'stone');
    sides((len, z, front) => {
      const n = 3;
      for (let i = 0; i < n; i++) {
        const x = (i - 1) * (len / 3);
        if (front && i === 1) door(k, x, z, 1.15, 2.05, ['#e8b64a', '#d9694f', '#4aa3b8'][h.tone % 3]);
        else pane(k, x, 0.95, z, 0.9, 0.95, '#f3ead6');
      }
      if (front) lantern(k, 1.0, 2.0, z);
    });
    k.gable(w, d, w * 0.36, 0, H - 0.6, 0, '#6f9c40', 'straw', '#5b5a60', 'stone', 0.6, 0.42);
    chimney(k, w * 0.25, H, 0, w * 0.3);
  }
}
function sidesOf(k: Kit, half: number, draw: (z: number) => void) {
  for (let i = 0; i < 4; i++) {
    k.at(0, 0, 0, (i * Math.PI) / 2);
    draw(half);
    k.end();
  }
}
function lampPost(k: Kit, x: number, y: number, z: number) {
  k.cyl(0.16, 0.12, 0.4, x, y, z, '#2b313a', 'metal', 10);
  k.cyl(0.06, 0.05, 3, x, y + 0.3, z, '#2b313a', 'metal', 8);
  k.box(0.3, 0.42, 0.3, x, y + 3.3, z, '#ffe2a0', 'lamp');
  k.add(new T.ConeGeometry(0.32, 0.26, 4).rotateY(Math.PI / 4), x, y + 3.84, z, '#2b313a', 'metal');
}
function bench(k: Kit, x: number, y: number, z: number, yaw: number) {
  k.at(x, y, z, yaw);
  for (let i = 0; i < 3; i++) k.box(1.9, 0.06, 0.15, 0, 0.44, -0.2 + i * 0.19, '#a06a3c', 'planks');
  for (let i = 0; i < 2; i++) k.box(1.9, 0.15, 0.06, 0, 0.62 + i * 0.22, -0.32, '#a06a3c', 'planks');
  for (const s of [-1, 1]) k.box(0.09, 0.9, 0.5, s * 0.78, 0, -0.1, '#2b313a', 'metal');
  k.end();
}
function barrel(k: Kit, x: number, y: number, z: number, s = 1) {
  k.add(new T.CylinderGeometry(0.42, 0.42, 1.05, 14, 5), x, y + 0.53 * s, z, '#9a6536', 'planks', [s, s, s]);
  for (const b of [0.18, 0.86]) k.cyl(0.45 * s, 0.45 * s, 0.07 * s, x, y + b * s, z, '#3a3f47', 'metal', 14);
}
const fence = (k: Kit, x0: number, z0: number, x1: number, z1: number, y: (x: number, z: number) => number) => {
  const l = Math.hypot(x1 - x0, z1 - z0),
    n = Math.max(1, Math.round(l / 2.4)),
    yaw = Math.atan2(x1 - x0, z1 - z0);
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n,
      z = z0 + ((z1 - z0) * i) / n,
      h = y(x, z);
    k.box(0.14, 1.15, 0.14, x, h - 0.1, z, '#8a6340', 'planks');
    if (i < n) {
      const X = x + (x1 - x0) / n / 2,
        Z = z + (z1 - z0) / n / 2,
        up = y(x + (x1 - x0) / n, z + (z1 - z0) / n) - h;
      for (const t of [0.42, 0.84]) {
        k.at(X, h + t + up / 2, Z, yaw).tip(-Math.atan2(up, l / n), 0, 0);
        k.box(0.06, 0.12, l / n, 0, 0, 0, '#9c7148', 'planks', true);
        k.end(2);
      }
    }
  }
};
function awning(k: Kit, x: number, y: number, z: number, yaw: number, color: string, goods: string[]) {
  k.at(x, y, z, yaw);
  for (const a of [-1.9, 1.9]) for (const b of [-0.8, 0.8]) k.box(0.1, 2.5, 0.1, a, 0, b, '#8a6340', 'planks');
  k.box(3.9, 0.12, 1.5, 0, 0.86, 0, '#a9743f', 'planks');
  k.box(3.8, 0.8, 0.08, 0, 0.06, 0.7, color, 'planks');
  for (let i = 0; i < 10; i++) {
    const a = -2.2 + i * 0.44,
      col = i % 2 ? '#fffaf0' : color;
    k.quad([a, 2.25, 1.35], [a + 0.44, 2.25, 1.35], [a + 0.44, 2.75, -0.2], [a, 2.75, -0.2], col);
    k.quad([a + 0.44, 2.25, -1.2], [a, 2.25, -1.2], [a, 2.75, -0.2], [a + 0.44, 2.75, -0.2], col);
    k.quad([a, 2.0, 1.37], [a + 0.44, 2.0, 1.37], [a + 0.44, 2.25, 1.35], [a, 2.25, 1.35], col);
    // The cloth is seen from below too.
    k.quad([a, 2.74, -0.2], [a + 0.44, 2.74, -0.2], [a + 0.44, 2.24, 1.35], [a, 2.24, 1.35], col);
  }
  goods.forEach((g, i) => crate(k, -1.35 + i * 0.9, 0.98, 0.12, 0, 0.78, g));
  k.end();
}
export type Ground = (x: number, z: number) => number;
/** Everything built in one village, in a single piece. */
export function townGeometry(id: VillageId, ground: Ground) {
  const k = new Kit(),
    v = villages[id];
  for (const h of homes)
    if (h.village === id) {
      k.at(h.x, h.y, h.z, h.yaw);
      house(k, h);
      k.end();
    }
  const y = v.y;
  if (id === 'portuzar') {
    // Quay with bollards, ladders and tyres.
    const qz = v.z + 44;
    k.box(118, 9, 5, v.x, y - 9 + 0.08, qz - 1.2, '#9a9080', 'stone');
    k.box(118, 0.22, 0.9, v.x, y + 0.08, qz + 0.9, '#c7bba4', 'stone');
    for (let i = 0; i < 12; i++) {
      k.cyl(0.2, 0.17, 0.55, v.x - 52 + i * 9.4, y + 0.3, qz + 0.85, '#2b313a', 'metal', 10);
      k.cyl(0.27, 0.27, 0.12, v.x - 52 + i * 9.4, y + 0.78, qz + 0.85, '#2b313a', 'metal', 10);
      k.add(new T.TorusGeometry(0.42, 0.15, 7, 14), v.x - 48 + i * 9.4, y - 0.8, qz + 1.42, '#1d2126');
    }
    // Two wooden piers for the boats.
    for (const px of [-22, 24]) {
      k.box(3.2, 0.24, 26, v.x + px, y - 1.0, qz + 14, '#9c7148', 'planks');
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) k.cyl(0.17, 0.17, 7, v.x + px + s * 1.55, y - 6.6, qz + 3 + i * 3.7, '#6d4a32', 'planks', 8);
    }
    stalls.forEach((s, i) => awning(k, s.x, ground(s.x, s.z), s.z, s.yaw, ['#d8452f', '#2f7fb8', '#e0a021'][i], [['#c9d3da', '#e39a86', '#9fb4c2', '#d8dee2'], ['#d8452f', '#7fb83c', '#ffb21a', '#a45ee0'], ['#e8d9b0', '#c98a4a', '#f2c14e', '#8a5a36']][i]));
    // Lighthouse
    k.at(lighthouse.x, ground(lighthouse.x, lighthouse.z) - 0.6, lighthouse.z);
    k.cyl(3.6, 3.4, 1.6, 0, 0, 0, '#a89c88', 'stone', 24);
    for (let i = 0; i < 6; i++) k.cyl(2.5 - i * 0.17, 2.5 - (i + 1) * 0.17, 2.7, 0, 1.6 + i * 2.7, 0, i % 2 ? '#d8402f' : '#fbf6ea', 'plaster', 26);
    k.cyl(2.2, 2.2, 0.22, 0, 17.8, 0, '#2b313a', 'metal', 24);
    for (let i = 0; i < 18; i++) k.box(0.05, 0.95, 0.05, Math.cos((i / 18) * 6.283) * 2.1, 18, Math.sin((i / 18) * 6.283) * 2.1, '#2b313a', 'metal');
    k.add(new T.TorusGeometry(2.1, 0.05, 6, 30).rotateX(Math.PI / 2), 0, 18.95, 0, '#2b313a', 'metal');
    k.cyl(1.15, 1.15, 1.9, 0, 18, 0, '#ffe9a8', 'lamp', 16);
    for (let i = 0; i < 8; i++) k.box(0.08, 1.9, 0.08, Math.cos((i / 8) * 6.283) * 1.2, 18, Math.sin((i / 8) * 6.283) * 1.2, '#2b313a', 'metal');
    k.add(new T.ConeGeometry(1.6, 1.4, 20), 0, 20.6, 0, '#d8402f', 'metal');
    k.ball(0.2, 0, 21.4, 0, '#e7c25a', 'metal');
    k.at(0, 1.6, 0, 0.4);
    door(k, 0, 2.42, 1, 2, '#2f6f9a', true);
    k.end(2);
    for (let i = 0; i < 9; i++) crate(k, v.x + 26 + (i % 3) * 0.95, y + 0.1 + Math.floor(i / 6) * 0.5, v.z + 37 + Math.floor((i % 6) / 3) * 0.9, i * 0.05, 0.86, i > 5 ? '#c9d3da' : undefined);
    for (let i = 0; i < 4; i++) barrel(k, v.x - 30 + i * 0.95, y + 0.06, v.z + 38 + (i % 2) * 0.5);
  }
  if (id === 'sagardi') {
    // The cider house: big barrels in a row and a press.
    k.at(pressHouse.x, y, pressHouse.z, -Math.PI / 2);
    k.box(14, 5.2, 10, 0, -0.6, 0, '#f4eee0', 'plaster');
    k.box(14.2, 2.6, 10.2, 0, -0.6, 0, '#b8a88c', 'stone');
    beams(k, 14, 2.1, 4.6, 5, '#7c2f28', 8);
    door(k, 0, 5.06, 3.2, 2.7, '#7c2f28', true);
    for (const x of [-4.6, 4.6]) pane(k, x, 2.6, 5.04, 1.1, 1.2, '#7c2f28', '#7c2f28', '#e8432f');
    k.gable(10, 14, 2.7, 0, 4.6, 0, '#bd5b36', 'tiles', '#f4eee0', 'plaster', 1.2, 0.24);
    k.end();
    for (let i = 0; i < 4; i++) {
      k.at(v.x + 21.6, y + 0.95, v.z - 4 - i * 2.2, 0).tip(0, 0, Math.PI / 2);
      k.add(new T.CylinderGeometry(0.82, 0.82, 1.9, 18, 1), 0, 0, 0, '#a86a34', 'planks');
      for (const q of [-0.7, 0, 0.7]) k.cyl(0.86, 0.86, 0.08, 0, q - 0.04, 0, '#3a3f47', 'metal', 18);
      k.end(2);
    }
    for (let i = 0; i < 6; i++) crate(k, v.x + 14.6 + (i % 3) * 1, y, v.z + 11 + Math.floor(i / 3) * 0.9, 0.1, 0.86, i % 2 ? '#d8342a' : '#8fbf3a');
    // Meadows with fences around the orchard, and hay.
    fence(k, 316, -36, 316, 40, ground);
    fence(k, 316, 78, 316, 92, ground);
    fence(k, 316, 92, 402, 92, ground);
    for (const [x, z] of [[228, 118], [236, 124], [222, 128], [246, -8]]) {
      const h = ground(x, z);
      k.cyl(1.5, 1.7, 1.6, x, h, z, '#d9b456', 'straw', 16);
      k.add(new T.ConeGeometry(1.75, 1.9, 16), x, h + 2.5, z, '#e0bd62', 'straw');
    }
  }
  if (id === 'elurtza') {
    // Church with a tall bell tower
    k.at(belfry.x, y, belfry.z);
    k.box(7.4, 6.4, 12, 0, -0.8, 0, '#b3aea4', 'stone');
    k.gable(7.4, 12, 4.4, 0, 5.6, 0, '#4d5662', 'slate', '#b3aea4', 'stone', 0.5, 0.2);
    k.gable(6.4, 12, 3.8, 0, 6.5, 0, '#f6fbff', 'snow', '#f6fbff', 'snow', 0.3, 0.24);
    k.box(4.4, 15, 4.4, 0, -0.8, 6.6, '#a8a297', 'stone');
    door(k, 0, 8.8, 1.7, 2.5, '#5d3a22', true);
    k.at(0, 0, 6.6);
    sidesOf(k, 2.2, (z) => {
      k.box(1.5, 2.2, 0.1, 0, 10.6, z, '#1f262e');
      k.box(1.9, 0.16, 0.3, 0, 10.45, z + 0.06, '#cfc4ae', 'stone');
      k.add(new T.CircleGeometry(0.95, 26), 0, 8.4, z + 0.08, '#fbf6ea');
      k.add(new T.TorusGeometry(0.95, 0.08, 6, 26), 0, 8.4, z + 0.08, '#c99a2e', 'metal');
      k.box(0.07, 0.72, 0.04, 0, 8.4, z + 0.11, '#1f262e');
      k.tip(0, 0, 0).box(0.5, 0.07, 0.04, 0.24, 8.37, z + 0.11, '#1f262e').end();
    });
    k.end();
    k.add(new T.CylinderGeometry(0.28, 0.62, 0.95, 16), 0, 11.6, 6.6, '#c99a2e', 'metal');
    k.add(new T.ConeGeometry(3.5, 6, 4).rotateY(Math.PI / 4), 0, 17.2, 6.6, '#4d5662', 'slate');
    k.add(new T.ConeGeometry(2.1, 3.5, 4).rotateY(Math.PI / 4), 0, 18.7, 6.6, '#f6fbff', 'snow');
    k.box(0.09, 1.3, 0.09, 0, 20.1, 6.6, '#c99a2e', 'metal');
    k.end();
    for (let i = 0; i < 22; i++) k.at(v.x + 20, y + 0.16 + Math.floor(i / 8) * 0.3, v.z + 12.6 + (i % 8) * 0.31 + (Math.floor(i / 8) % 2) * 0.15).tip(0, 0, Math.PI / 2).cyl(0.15, 0.15, 1.5, 0, -0.75, 0, i % 3 ? '#8a6340' : '#a97c4c', 'planks', 8).end(2);
    // A snowman
    const sx = v.x - 13,
      sz = v.z + 9;
    k.ball(0.75, sx, y + 0.55, sz, '#f6fbff', 'snow').ball(0.52, sx, y + 1.5, sz, '#f6fbff', 'snow').ball(0.36, sx, y + 2.15, sz, '#f6fbff', 'snow');
    k.at(sx, y + 2.15, sz, 2.2).tip(Math.PI / 2, 0, 0).add(new T.ConeGeometry(0.07, 0.42, 8), 0, 0.5, 0, '#f08a24').end();
    for (const s of [-1, 1]) k.ball(0.05, s * 0.13, 0.09, 0.33, '#1a1f28', 'plain', [1, 1, 1], 7);
    k.end();
    k.cyl(0.38, 0.38, 0.05, sx, y + 2.44, sz, '#a8382a').cyl(0.24, 0.22, 0.34, sx, y + 2.48, sz, '#a8382a');
  }
  if (id === 'suharri') {
    // Observatory for the volcano and the sky
    k.at(dome.x, y, dome.z, yawOf(230));
    k.cyl(5.2, 5.2, 4.4, 0, -0.6, 0, '#f0ece2', 'plaster', 32);
    k.cyl(5.35, 5.35, 1.2, 0, -0.6, 0, '#5b5a60', 'stone', 32);
    k.add(new T.SphereGeometry(5.1, 34, 14, 0, Math.PI * 2, 0, Math.PI / 2), 0, 3.8, 0, '#c9d3da', 'metal');
    k.cyl(5.3, 5.3, 0.3, 0, 3.7, 0, '#2b313a', 'metal', 32);
    k.tip(-0.75, 0, 0).cyl(0.6, 0.75, 4.6, 0, 2.2, 3.6, '#17324b', 'metal', 18).cyl(0.62, 0.62, 0.05, 0, 6.8, 3.6, '#9fd8ff', 'glass', 18).end();
    door(k, 0, 5.16, 1.2, 2.1, '#e8b64a');
    for (const a of [-0.7, 0.7]) k.at(0, 0, 0, a), pane(k, 0, 1.1, 5.16, 1, 1, '#f3ead6'), k.end();
    k.end();
    for (let i = 0; i < 5; i++) crate(k, v.x - 13 + (i % 3) * 0.9, y, v.z - 3 + Math.floor(i / 3) * 0.8, 0.1, 0.78, i > 2 ? '#3a3338' : undefined);
  }
  // Fountain, benches and lamps in every square, away from the road.
  const [fx, fz] = { portuzar: [-9, 9], sagardi: [-10, 4], elurtza: [-6, 10], suharri: [5, 5] }[id];
  const Y = ground(v.x + fx, v.z + fz);
  k.at(v.x + fx, Y, v.z + fz);
  k.cyl(2.1, 2.1, 0.62, 0, -0.1, 0, '#b9ad98', 'stone', 26);
  k.cyl(1.8, 1.8, 0.03, 0, 0.53, 0, '#7fd0e6', 'glass', 26);
  k.cyl(0.36, 0.26, 1.5, 0, 0.4, 0, '#b9ad98', 'stone', 14);
  k.cyl(0.3, 0.95, 0.26, 0, 1.8, 0, '#b9ad98', 'stone', 20);
  k.ball(0.24, 0, 2.2, 0, '#b9ad98', 'stone');
  k.end();
  for (let i = 0; i < 12; i++) {
    const a = i * 0.5236 + 0.26,
      R = i % 2 ? 11.8 : 21,
      x = v.x + Math.cos(a) * R,
      z = v.z + Math.sin(a) * R;
    if (blocked(x, z)) continue;
    // Close to the middle there are only benches: a post would stand before the camera.
    if (i % 2) {
      if (i % 4 === 1) bench(k, x, ground(x, z), z, Math.atan2(v.x - x, v.z - z));
    } else lampPost(k, x, ground(x, z), z);
  }
  return k.build();
}
/** Piers of the islands, helipads, and Maren's camp under the old lookout. */
export function shoreGeometry(ground: Ground) {
  const k = new Kit();
  for (const p of piers) {
    const l = Math.hypot(p.x1 - p.x0, p.z1 - p.z0);
    k.at(p.x0, 0, p.z0, Math.atan2(p.x1 - p.x0, p.z1 - p.z0));
    for (let i = 0; i < Math.floor(l / 0.62); i++) k.box(3.4, 0.12, 0.56, 0, p.y - 0.12, 0.3 + i * 0.62, i % 3 ? '#b07f4b' : '#a4713f', 'planks', true);
    for (let z = 5; z < l; z += 6) {
      for (const s of [-1, 1]) {
        k.cyl(0.19, 0.17, 8.4, s * 1.72, p.y - 7.4, z, '#6d4a32', 'planks', 9);
        k.cyl(0.21, 0.21, 0.08, s * 1.72, p.y + 0.98, z, '#fbf6ea', 'plain', 9);
      }
      k.box(3.3, 0.16, 0.2, 0, p.y - 0.36, z, '#7a5638', 'planks');
    }
    for (const s of [-1, 1]) k.cyl(0.13, 0.11, 0.4, s * 1.35, p.y, l - 2.2, '#2b313a', 'metal', 9);
    lampPost(k, -1.3, p.y, l - 7);
    k.end();
  }
  // Gangway from the high quay down to the launch
  const q = docks.haizealde,
    top = villages.portuzar.y,
    z0 = villages.portuzar.z + 44.6;
  k.at(q.x, top, z0).tip(0.42, 0, 0);
  k.box(1.9, 0.12, 7, 0, 0, 3.5, '#a4713f', 'planks', true);
  for (let i = 0; i < 9; i++) k.box(1.7, 0.05, 0.09, 0, 0.12, 0.6 + i * 0.74, '#6d4a32', 'planks');
  for (const s of [-1, 1]) {
    for (const z of [0.3, 3.5, 6.7]) k.cyl(0.05, 0.05, 1, s * 0.92, 0.1, z, '#fbf6ea', 'plain', 8);
    k.box(0.06, 0.07, 6.5, s * 0.92, 1.06, 3.5, '#fbf6ea');
  }
  k.end(2);
  // An arch with a wheel says from afar where the boat is.
  for (const d of Object.values(docks)) {
    const a = d === q ? { x: d.x + 5.4, z: z0 - 0.8, y: top, w: 1.35 } : { x: d.on.x - Math.sin(d.yaw) * 9, z: d.on.z - Math.cos(d.yaw) * 9, y: 1.5, w: 1.5 };
    k.at(a.x, a.y, a.z, d.yaw + Math.PI);
    for (const s of [-1, 1]) k.cyl(0.11, 0.09, 3.3, s * a.w, 0, 0, '#8a5530', 'planks', 9);
    k.box(a.w * 2 + 0.7, 0.62, 0.12, 0, 3.05, 0, '#17496b', 'planks');
    for (const z of [0.09, -0.09]) k.at(0, 3.36, z).add(new T.TorusGeometry(0.2, 0.045, 7, 20), 0, 0, 0, '#ffd23e').box(0.62, 0.05, 0.05, 0, -0.025, 0, '#ffd23e').box(0.05, 0.62, 0.05, 0, -0.31, 0, '#ffd23e').end();
    k.end();
  }
  for (const p of Object.values(pads)) {
    k.at(p.x, p.y, p.z, p.yaw);
    k.cyl(5.9, 5.8, 0.1, 0, -0.04, 0, '#59636f', 'plain', 48);
    k.add(new T.RingGeometry(4.5, 4.9, 44).rotateX(-Math.PI / 2), 0, 0.075, 0, '#ffd23e');
    for (const x of [-1.05, 1.05]) k.box(0.5, 0.02, 3, x, 0.06, 0, '#fbf6ea');
    k.box(1.7, 0.02, 0.5, 0, 0.06, 0, '#fbf6ea');
    for (let i = 0; i < 8; i++) k.ball(0.13, Math.cos(i * 0.7854) * 5.5, 0.12, Math.sin(i * 0.7854) * 5.5, i % 2 ? '#ffe9a8' : '#7dffa0', 'lamp', [1, 0.8, 1], 8);
    k.end();
  }
  // Lookout
  k.at(tower.x, tower.y - 0.4, tower.z, 0.7);
  for (let i = 0; i < 4; i++) k.cyl(2.7 - i * 0.18, 2.7 - (i + 1) * 0.18, 2.3, 0, i * 2.3, 0, '#a89c88', 'stone', 22);
  k.cyl(2.5, 2.6, 0.4, 0, 9.2, 0, '#8f8371', 'stone', 22);
  for (let i = 0; i < 9; i++) k.at(0, 9.6, 0, i * 0.698).box(0.8, 0.7, 0.36, 0, 0, 2.36, '#a89c88', 'stone').end();
  door(k, 0, 2.62, 1.1, 2.1, '#7c2f28', true);
  k.cyl(0.07, 0.05, 4.4, 0, 9.6, 0, '#8a6340', 'planks', 8);
  k.quad([0.05, 12.9, 0], [1.7, 12.7, 0.2], [1.7, 13.7, 0.2], [0.05, 13.9, 0], '#e4572e');
  k.quad([0.05, 13.9, 0], [1.7, 13.7, 0.2], [1.7, 12.7, 0.2], [0.05, 12.9, 0], '#e4572e');
  k.end();
  // Tents, table with instruments, fire and the jaw of a whale
  tents.forEach((t, i) => {
    const y = ground(t.x, t.z),
      col = ['#f2c14e', '#2f7f8c'][i];
    k.at(t.x, y, t.z, t.yaw + Math.PI);
    k.gable(4, 5, 2.5, 0, 0.12, 0, col, 'plain', col, 'plain', 0.12, 0.05);
    k.tri([-0.7, 0.13, 2.53], [0.7, 0.13, 2.53], [0, 2, 2.53], '#2b2a26');
    k.box(4.2, 0.12, 5.2, 0, 0, 0, '#8a5a36', 'planks');
    k.end();
  });
  k.at(camp.x - 1.5, ground(camp.x - 1.5, camp.z - 5), camp.z - 5, 0.3);
  k.box(2.6, 0.1, 1.1, 0, 0.86, 0, '#a9743f', 'planks');
  for (const a of [-1.15, 1.15]) for (const b of [-0.42, 0.42]) k.box(0.09, 0.86, 0.09, a, 0, b, '#8a6340', 'planks');
  k.box(0.72, 0.5, 0.07, -0.6, 0.98, -0.2, '#26303c').quad([-0.92, 1.02, -0.155], [-0.28, 1.02, -0.155], [-0.28, 1.44, -0.155], [-0.92, 1.44, -0.155], '#7fe0ff', 'lamp');
  k.box(0.7, 0.03, 0.5, 0.3, 0.96, 0.1, '#f4ead2').cyl(0.13, 0.13, 0.26, 0.95, 0.96, -0.1, '#ff6a2a', 'plain', 12);
  k.end();
  const fx = camp.x - 1,
    fz = camp.z + 1.6,
    fy = ground(fx, fz);
  for (let i = 0; i < 9; i++) k.ball(0.24, fx + Math.cos(i * 0.698) * 0.85, fy + 0.08, fz + Math.sin(i * 0.698) * 0.85, '#8b8478', 'stone', [1, 0.8, 1], 7);
  for (let i = 0; i < 4; i++) k.at(fx, fy + 0.18, fz, i * 0.8).tip(0, 0, 1.2).cyl(0.09, 0.08, 1.1, 0, -0.5, 0, '#5a3f2b', 'planks', 7).end(2);
  k.ball(0.28, fx, fy + 0.3, fz, '#ff8a2a', 'lamp', [1, 1.3, 1], 9);
  // Two ribs make a gate, as in the old whaling villages.
  for (const s of [-1, 1]) {
    const x = camp.x - 13,
      z = camp.z - 10.4,
      y = ground(x, z);
    k.add(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(s * 1.7, -0.4, 0), new T.Vector3(s * 1.9, 1.6, 0), new T.Vector3(s * 1.3, 3.2, 0), new T.Vector3(s * 0.16, 4.1, 0)]), 22, 0.2, 9), x, y, z, '#efe8d6', 'plaster');
  }
  for (let i = 0; i < 5; i++) k.at(camp.x + 7.5 + (i % 3) * 0.9, ground(camp.x + 7.5, camp.z - 5) + Math.floor(i / 3) * 0.5, camp.z - 5, 0.05 * i).box(0.8, 0.5, 0.6, 0, 0, 0, i % 2 ? '#2f6f9a' : '#e4572e', 'planks').end();
  return k.build();
}
import { roadAt, roadHalf } from '../land';
import { pushOut } from '../towns';
const blocked = (x: number, z: number) => {
  const r = roadAt(x, z);
  return (!!r && r.d < roadHalf + 1) || pushOut(x, z, 1.2).hit > 0;
};
/** Hangar, windsock and lights of the three runways. */
export function fieldGeometry(ground: Ground) {
  const k = new Kit();
  for (const s of Object.values(strips)) {
    const yaw = yawOf(s.course);
    k.at(s.x, s.y, s.z, yaw);
    for (let i = -6; i <= 6; i++)
      for (const q of [-1, 1]) {
        const z = (i / 6) * s.half;
        k.cyl(0.13, 0.1, 0.34, q * 12.4, 0, z, '#2b313a', 'metal', 8);
        k.ball(0.13, q * 12.4, 0.4, z, Math.abs(i) === 6 ? '#ff5a3c' : '#ffe9a8', 'lamp', [1, 1, 1], 8);
      }
    // Mast for the wind
    k.cyl(0.09, 0.06, 6, -20, 0, -s.half * 0.55, '#fbf6ea', 'metal', 9);
    k.end();
  }
  k.at(hangar.x, ground(hangar.x, hangar.z), hangar.z, hangar.yaw);
  k.box(22, 5, 14, 0, -0.4, 0, '#d8dde0', 'metal');
  k.add(new T.CylinderGeometry(11.6, 11.6, 14.6, 30, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), 0, 4.4, 0, '#c8452f', 'metal', [1, 0.42, 1]);
  k.box(13, 4.4, 0.2, 0, -0.1, 7.02, '#1f262e');
  for (const s of [-1, 1]) k.box(6.4, 4.5, 0.2, s * 6.8, -0.1, 7.2, '#e8edf0', 'planks');
  k.box(9, 1.1, 0.16, 0, 5.4, 7.3, '#17324b');
  k.end();
  for (let i = 0; i < 6; i++) barrel(k, hangar.x + 13 + (i % 3) * 0.95, strips.haizealde.y, hangar.z - 6 + Math.floor(i / 3) * 0.95);
  // A small hut in the home airfield
  const h = strips.harana;
  k.at(h.x + 30, h.y, h.z + 44, Math.PI);
  k.box(9, 4, 6, 0, -0.4, 0, '#f4eee0', 'plaster');
  door(k, -1.6, 3, 1.2, 2.1, '#7c2f28');
  pane(k, 2, 1.1, 3, 1.8, 1.1, '#7c2f28');
  k.gable(9, 6, 2.1, 0, 3.6, 0, '#bd5b36', 'tiles', '#f4eee0', 'plaster', 0.8);
  k.end();
  return k.build();
}

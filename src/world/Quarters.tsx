import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import type { SkyPreset } from '../types/world';
import { garden, landmarkSpots, places, placeIds, propSpots, trails, type PlaceId } from './villagePlan';

/**
 * Landmarks, props and coloured trail borders for the four quarters.
 * Every piece is an instance of six shapes, so the whole set costs a handful of draw calls.
 */
type Shape = 'box' | 'post' | 'drum' | 'cone' | 'ball' | 'dome' | 'light';
type Part = { m: T.Matrix4; c: string };
const PI = Math.PI;
const cream = '#fff0cf',
  wood = '#7a4a2c',
  dark = '#4b2e24',
  stone = '#cdbfa3',
  gold = '#ffc44b',
  tile = '#c7502c',
  navy = '#1c3f60';

function build(leafy: boolean) {
  const parts: Record<Shape, Part[]> = { box: [], post: [], drum: [], cone: [], ball: [], dome: [], light: [] };
  const o = new T.Object3D();
  let base = new T.Matrix4();
  type Turn = [number, number, number];
  const add = (s: Shape, c: string, p: number[], size: number[], r: Turn = [0, 0, 0]) => {
    o.position.set(p[0], p[1], p[2]);
    o.rotation.set(r[0], r[1], r[2]);
    o.scale.set(size[0], size[1], size[2]);
    o.updateMatrix();
    parts[s].push({ m: new T.Matrix4().multiplyMatrices(base, o.matrix), c });
  };
  // Local axes: +z is the front, towards the people arriving.
  const stand = (x: number, z: number, yaw: number, k = 1) => {
    base = new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(k, k, k)).setPosition(x, 0, z);
  };
  const flag = (x: number, y: number, z: number, c: string) => {
    add('post', dark, [x, y + 0.8, z], [0.07, 1.6, 0.07]);
    add('box', c, [x + 0.55, y + 1.3, z], [1.05, 0.6, 0.06]);
  };

  const landmark: Record<PlaceId, () => void> = {
    // Windmill and its counted rows of crops
    ku() {
      add('post', stone, [0, 0.5, 0], [3, 1, 3]);
      add('drum', cream, [0, 4.6, 0], [2.6, 8, 2.6]);
      for (const y of [2.2, 5.4]) add('post', wood, [0, y, 0], [2.42 - y * 0.075, 0.22, 2.42 - y * 0.075]);
      add('cone', tile, [0, 9.9, 0], [2.5, 2.8, 2.5]);
      add('box', wood, [0, 1.9, 2.4], [1.3, 2.4, 0.4]);
      add('box', navy, [0, 5.1, 2.05], [0.9, 1.1, 0.3]);
      add('post', dark, [0, 8.1, 2.1], [0.24, 1.7, 0.24], [PI / 2, 0, 0]);
      for (let r = 0; r < 4; r++)
        for (let k = 0; k <= r; k++) add('ball', r % 2 ? '#f0b429' : '#7bb93f', [4.4 + r * 0.9, 0.35, 2 - k * 1.1], [0.4, 0.55, 0.4]);
    },
    // Bandstand with a golden horn
    doinu() {
      add('post', stone, [0, 0.35, 0], [3.8, 0.7, 3.8]);
      add('post', '#e7cda2', [0, 0.75, 0], [3.4, 0.14, 3.4]);
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) * PI) / 4;
        add('post', gold, [Math.sin(a) * 3.1, 2.9, Math.cos(a) * 3.1], [0.14, 4.4, 0.14]);
        add('ball', '#b98ae8', [Math.sin(a) * 3.2, 5, Math.cos(a) * 3.2], [0.42, 0.6, 0.42]);
      }
      add('cone', '#7f49bd', [0, 6.3, 0], [4.3, 2.5, 4.3]);
      add('cone', '#9d68d8', [0, 7.9, 0], [2, 2.4, 2]);
      add('ball', gold, [0, 9.3, 0], [0.4, 0.4, 0.4]);
      add('cone', gold, [2.1, 9, 1.2], [1.25, 2.4, 1.25], [-0.7 + PI, 0, 0.75]);
      add('post', '#d79326', [1.2, 7.8, 0.4], [0.16, 1.8, 0.16], [0.4, 0, -0.8]);
      for (let i = 0; i < 7; i++) add('box', '#fffdf4', [-1.5 + i * 0.5, 1.5, 0.9], [0.46, 0.16, 1.3]);
      for (const i of [0, 1, 3, 4, 5]) add('box', '#20222c', [-1.25 + i * 0.5, 1.64, 0.6], [0.24, 0.16, 0.75]);
      add('box', '#5a2f7e', [0, 1.08, 0.7], [3.8, 0.7, 1.7]);
    },
    // The farmhouse is one of the village houses. Standing stones circle its lawn.
    bira() {
      for (let i = 0; i < 7; i++) {
        const a = 0.35 + (i / 6) * 2.45;
        add('box', i % 2 ? '#a9a797' : '#bbb8a6', [Math.cos(a) * 6.4, 0.75, 2.2 + Math.sin(a) * 3.6], [0.8, 1.6 + (i % 3) * 0.35, 0.5], [0, -a, 0.05]);
      }
    },
    // Great oak with a tree house
    natura() {
      add('drum', '#7c4e2e', [0, 4, 0], [2, 8.2, 2]);
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3;
        add('ball', '#6b4227', [Math.sin(a) * 1.9, 0.25, Math.cos(a) * 1.9], [0.9, 0.55, 0.9]);
        add('post', '#7c4e2e', [Math.sin(a) * 2, 7.6, Math.cos(a) * 2], [0.4, 4.4, 0.4], [Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9]);
      }
      const green = ['#2f7d38', '#3f9843', '#5cb147', '#84c84a'];
      for (let i = 0; i < (leafy ? 0 : 26); i++) {
        const a = i * 2.4,
          t = i / 26,
          r = 5.2 * Math.sqrt(1 - t * 0.82) * (0.55 + 0.45 * ((i * 7) % 5) * 0.25);
        add('ball', green[Math.min(3, Math.floor(t * 4.4))], [Math.sin(a) * r, 8.4 + t * 5, Math.cos(a) * r], [2.7 - t, 2 - t * 0.5, 2.7 - t], [0, a, 0]);
      }
      add('box', '#9a6236', [0, 4.7, 2.6], [3.6, 0.25, 2.8]);
      add('box', '#e8c48a', [0, 5.8, 2.5], [2.2, 2, 1.7]);
      add('box', navy, [0, 5.8, 3.38], [0.75, 0.9, 0.08]);
      for (const s of [-1, 1]) add('box', tile, [s * 0.72, 7.05, 2.5], [1.8, 0.18, 2.4], [0, 0, -s * 0.6]);
      for (let i = 0; i < 8; i++) add('box', wood, [1.3, 0.6 + i * 0.55, 3.95 - i * 0.02], [0.9, 0.1, 0.12]);
      for (const s of [-0.42, 0.42]) add('box', wood, [1.3 + s, 2.45, 3.93], [0.1, 4.8, 0.1]);
    },
    // Castle
    historia() {
      const wall = '#dcc79c',
        trim = '#c3a873';
      for (const x of [-4, 4])
        for (const z of [-3.2, 3.2]) {
          add('post', wall, [x, 4, z], [1.35, 8, 1.35]);
          add('post', trim, [x, 8, z], [1.6, 0.6, 1.6]);
          add('cone', '#c4432f', [x, 9.8, z], [1.75, 3, 1.75]);
        }
      flag(-4, 11, 3.2, '#ef5b42');
      flag(4, 11, 3.2, '#ef5b42');
      for (const z of [-3.2, 3.2]) add('box', wall, [0, 2.7, z], [7, 5.4, 0.9]);
      for (const x of [-4, 4]) add('box', wall, [x, 2.7, 0], [0.9, 5.4, 5.6]);
      for (let i = -3; i <= 3; i++) for (const z of [-3.2, 3.2]) if (i % 2) add('box', trim, [i * 0.95, 5.75, z], [0.8, 0.7, 1]);
      add('box', wall, [0, 5.4, -0.6], [3.6, 10.8, 3.4]);
      add('box', trim, [0, 10.9, -0.6], [4.1, 0.5, 3.9]);
      add('cone', '#c4432f', [0, 13, -0.6], [2.9, 4, 2.9]);
      flag(0, 14.8, -0.6, gold);
      add('box', dark, [0, 1.6, 3.68], [2, 3.2, 0.12]);
      add('dome', dark, [0, 3.2, 3.62], [1, 1, 0.14]);
      for (const x of [-1, 1]) add('box', navy, [x * 0.8, 8.4, 1.13], [0.5, 1.2, 0.08]);
    },
    // An iron tower on four legs
    french() {
      const iron = '#8a6a4c';
      for (const x of [-1, 1])
        for (const z of [-1, 1]) {
          add('box', iron, [x * 2.05, 1.7, z * 2.05], [0.75, 3.7, 0.75], [z * -0.24, 0, x * 0.24]);
          add('box', iron, [x * 1.15, 5, z * 1.15], [0.55, 3.6, 0.55], [z * -0.17, 0, x * 0.17]);
          add('box', stone, [x * 2.5, 0.2, z * 2.5], [1.3, 0.4, 1.3]);
        }
      add('box', iron, [0, 3.45, 0], [4.1, 0.42, 4.1]);
      add('box', iron, [0, 6.8, 0], [2.3, 0.36, 2.3]);
      add('drum', iron, [0, 9.7, 0], [0.75, 5.8, 0.75]);
      add('box', iron, [0, 12.6, 0], [0.9, 0.3, 0.9]);
      add('light', '#ffe58a', [0, 13, 0], [0.34, 0.34, 0.34]);
      add('post', iron, [0, 13.9, 0], [0.07, 1.6, 0.07]);
      for (const [x, c] of [[0.35, '#2f5fd0'], [0.75, '#fffdf4'], [1.15, '#e8414f']] as const) add('box', c, [x, 14.3, 0], [0.4, 0.7, 0.05]);
    },
    // Striped lighthouse
    english() {
      for (let i = 0; i < 7; i++) add('ball', '#9a9384', [Math.sin(i * 0.9) * 2, 0.2, Math.cos(i * 0.9) * 2], [1, 0.7, 1], [i, i, 0]);
      for (let i = 0; i < 5; i++) {
        const r = 1.75 - i * 0.16;
        add('post', i % 2 ? '#fff6e2' : '#e2513a', [0, 1.4 + i * 1.8, 0], [r, 1.8, r]);
      }
      add('post', navy, [0, 10, 0], [1.6, 0.3, 1.6]);
      add('light', '#ffe58a', [0, 10.8, 0], [0.8, 0.8, 0.8]);
      for (let i = 0; i < 6; i++) add('post', navy, [Math.sin((i * PI) / 3) * 0.95, 10.8, Math.cos((i * PI) / 3) * 0.95], [0.06, 1.4, 0.06]);
      add('cone', '#e2513a', [0, 12.2, 0], [1.4, 1.5, 1.4]);
    },
    // Three stained-glass sails
    arte() {
      const glass = ['#ff5f6d', '#ffb438', '#ffe066', '#3ecf8e', '#36b9f0', '#8d59e8'];
      for (const [k, x] of [-2, 0, 2].entries()) {
        const h = k === 1 ? 7 : 5;
        add('box', '#493260', [x, h / 2 + 0.3, 0], [1.9, h + 0.5, 0.3], [0, 0, 0]);
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < (k === 1 ? 7 : 5); j++)
            add('box', glass[(i * 2 + j * 5 + k) % 6], [x + (i - 1) * 0.54, 0.95 + j * 0.93, 0], [0.48, 0.85, 0.42]);
        add('cone', gold, [x, h + 1.3, 0], [0.55, 1.4, 0.3]);
      }
      add('post', stone, [0, 0.2, 0], [2.9, 0.4, 2.2]);
    },
    // Observatory
    zientzia() {
      add('post', '#f3ead8', [0, 1.8, 0], [4.2, 3.6, 4.2]);
      add('post', '#d8c9a6', [0, 3.7, 0], [4.4, 0.35, 4.4]);
      for (let i = 0; i < 10; i++) add('post', '#fffaf0', [Math.sin((i * PI) / 5) * 4.2, 1.9, Math.cos((i * PI) / 5) * 4.2], [0.24, 3.5, 0.24]);
      add('dome', '#3f9aa5', [0, 3.9, 0], [3.7, 3.9, 3.7]);
      add('box', navy, [0, 6.4, 1.7], [1.1, 3.4, 2.2], [-0.6, 0, 0]);
      add('drum', '#c98d35', [0, 7.6, 2.8], [0.85, 4.6, 0.85], [0.95, 0, 0]);
      add('post', gold, [0, 8.9, 4.65], [0.75, 0.3, 0.75], [0.95, 0, 0]);
      add('box', navy, [0, 1.4, 4.2], [1.5, 2.6, 0.3]);
    },
    // Oversized arcade machine
    arcade() {
      add('box', '#36216e', [0, 4.4, -0.3], [4.4, 8.8, 3]);
      add('box', '#e455c4', [-2.3, 4.4, -0.3], [0.2, 9, 3.2]);
      add('box', '#38cdf0', [2.3, 4.4, -0.3], [0.2, 9, 3.2]);
      add('box', '#120c2c', [0, 5.8, 1.3], [3.6, 2.9, 0.25], [-0.12, 0, 0]);
      add('box', '#5a3aa6', [0, 3.2, 1.8], [4.2, 0.35, 2], [0.2, 0, 0]);
      add('light', '#ffd84a', [0, 8.1, 1.25], [1.9, 0.5, 0.2]);
      const ghost = ['.xxx.', 'xxxxx', 'x.x.x', 'xxxxx', 'x.x.x'];
      ghost.forEach((row, j) => [...row].forEach((on, i) => on === 'x' && add('light', '#59f0c2', [(i - 2) * 0.42, 6.6 - j * 0.42, 1.5 + (6.6 - j * 0.42 - 5.8) * -0.12], [0.18, 0.18, 0.06])));
      add('post', dark, [-1.1, 3.75, 2], [0.09, 0.9, 0.09]);
      add('ball', '#ff4d5e', [-1.1, 4.3, 2], [0.32, 0.32, 0.32]);
      for (const [i, c] of ['#ffd84a', '#59f0c2', '#ff6aa8'].entries()) add('ball', c, [0.3 + i * 0.6, 3.5, 2], [0.22, 0.14, 0.22]);
    },
  };

  const props: Record<PlaceId, (s: number) => void> = {
    // Dice you can count: 1, 2 and 3 pips
    ku(s) {
      for (const [k, [x, y, z]] of [[-0.62, 0.5, 0.1], [0.62, 0.5, 0], [0, 1.5, 0.05]].entries()) {
        add('box', ['#f0a020', '#2f8fd8', '#e85b45'][s < 0 ? k : 2 - k], [x, y, z], [1, 1, 1], [0, k * 0.2, 0]);
        for (let i = 0; i <= k; i++) add('ball', '#fffdf2', [x + (i - k / 2) * 0.28, y + (i - k / 2) * -0.28, z + 0.53], [0.1, 0.1, 0.05]);
      }
    },
    doinu(s) {
      add('post', s < 0 ? '#d9534a' : '#7f49bd', [0, 0.55, 0], [0.95, 1.1, 0.95]);
      for (const y of [0.1, 1.05]) add('post', gold, [0, y, 0], [1.02, 0.14, 1.02]);
      add('post', cream, [0, 1.13, 0], [0.9, 0.06, 0.9]);
      add('ball', navy, [-0.25, 2.1, 0], [0.32, 0.24, 0.2]);
      add('box', navy, [0.03, 2.6, 0], [0.08, 1.1, 0.08]);
      add('box', navy, [0.25, 3.05, 0], [0.5, 0.18, 0.08], [0, 0, -0.4]);
    },
    bira(s) {
      add('box', '#0f7e74', [0, 1, 0], [1.7, 0.14, 1.2], [0.5, 0, 0]);
      for (const x of [-0.42, 0.42]) add('box', '#fffaf0', [x, 1.12, 0], [0.78, 0.1, 1.05], [0.5, 0, x * 0.25]);
      for (let i = 0; i < 4; i++) for (const x of [-0.42, 0.42]) add('box', s < 0 ? '#2b5b77' : '#a8452e', [x, 1.32 - i * 0.12, -0.2 + i * 0.22], [0.5, 0.03, 0.06], [0.5, 0, 0]);
      add('box', '#a9a797', [0, 0.4, 0], [1, 0.9, 0.7]);
    },
    natura(s) {
      for (const [x, z, k] of [[0, 0, 1.15], [0.95, 0.35, 0.7], [-0.85, 0.4, 0.55]]) {
        add('post', '#fff3dc', [x, 0.55 * k, z], [0.24 * k, 1.1 * k, 0.24 * k]);
        add('dome', s < 0 ? '#e5483a' : '#f0a02c', [x, 1.02 * k, z], [0.85 * k, 0.72 * k, 0.85 * k]);
        for (let i = 0; i < 5; i++) add('ball', '#fffaf0', [x + Math.sin(i * 1.26) * 0.55 * k, 1.5 * k, z + Math.cos(i * 1.26) * 0.55 * k], [0.12 * k, 0.09 * k, 0.12 * k]);
      }
    },
    historia(s) {
      add('box', '#d9c69c', [0, 0.2, 0], [1.6, 0.4, 1.6]);
      add('post', '#efe0bd', [0, s < 0 ? 1.6 : 1.05, 0], [0.5, s < 0 ? 2.5 : 1.4, 0.5]);
      add('box', '#d9c69c', [0, s < 0 ? 2.95 : 1.85, 0], [1.4, 0.26, 1.4], [0, 0, s < 0 ? 0 : 0.12]);
      add('drum', '#b75c36', [1.05, 0.4, 0.7], [0.4, 0.8, 0.4], [PI, 0, 0]);
    },
    french(s) {
      if (s < 0) {
        // A table for two
        add('post', '#fffdf4', [0, 1.05, 0], [0.8, 0.1, 0.8]);
        add('post', navy, [0, 0.52, 0], [0.09, 1, 0.09]);
        add('post', '#c9392b', [0, 1.2, 0], [0.14, 0.24, 0.14]);
        for (const x of [-1.05, 1.05]) {
          add('box', '#c9392b', [x, 0.55, 0], [0.5, 0.1, 0.5]);
          add('box', '#c9392b', [x * 1.24, 1, 0], [0.09, 0.9, 0.5]);
        }
        add('post', dark, [0, 1.9, -0.5], [0.06, 3.6, 0.06]);
        add('cone', '#2f5fd0', [0, 3.6, -0.5], [1.7, 0.7, 1.7]);
      } else {
        // A bicycle with a basket of bread
        for (const x of [-0.8, 0.8]) add('post', dark, [x, 0.62, 0], [0.62, 0.08, 0.62], [PI / 2, 0, 0]);
        add('box', '#e8414f', [0, 1, 0], [1.2, 0.1, 0.1], [0, 0, 0.2]);
        add('box', '#e8414f', [-0.3, 0.8, 0], [0.1, 0.9, 0.1], [0, 0, 0.3]);
        add('box', wood, [0.95, 1.35, 0], [0.55, 0.42, 0.5]);
        for (const x of [0.8, 0.95, 1.1]) add('ball', '#dba55c', [x, 1.75, 0], [0.09, 0.45, 0.09], [0, 0, x - 0.95]);
      }
    },
    english(s) {
      add('box', '#b57f47', [0, 0.5, 0], [1.1, 1, 1.1]);
      add('box', '#c99556', [s * 0.2, 1.35, 0], [0.8, 0.7, 0.8], [0, 0.4, 0]);
      for (const y of [0.15, 0.85]) add('box', wood, [0, y, 0.57], [1.12, 0.12, 0.05]);
      add('ball', '#e2513a', [s * 1, 0.42, 0.65], [0.42, 0.42, 0.42]);
      add('post', '#fff6e2', [s * 1, 0.42, 0.65], [0.435, 0.14, 0.435]);
    },
    arte(s) {
      for (const x of [-0.55, 0.55]) add('box', wood, [x, 1.1, 0], [0.12, 2.3, 0.12], [0, 0, x * -0.16]);
      add('box', wood, [0, 1.1, -0.4], [0.12, 2.3, 0.12], [0.3, 0, 0]);
      add('box', '#fffdf4', [0, 1.5, 0.1], [1.6, 1.25, 0.1]);
      const c = s < 0 ? ['#36b9f0', '#ffd23e', '#e8488a'] : ['#8d59e8', '#3ecf8e', '#ff7a45'];
      add('box', c[0], [-0.35, 1.62, 0.17], [0.6, 0.7, 0.03]);
      add('ball', c[1], [0.35, 1.72, 0.17], [0.28, 0.28, 0.03]);
      add('box', c[2], [0.25, 1.15, 0.17], [0.9, 0.22, 0.03]);
    },
    zientzia(s) {
      add('post', navy, [0, 0.9, 0], [0.12, 1.8, 0.12]);
      add('post', navy, [0, 0.1, 0], [0.7, 0.2, 0.7]);
      add('ball', s < 0 ? '#f0a02c' : '#3c8fe0', [0, 2.3, 0], [0.75, 0.75, 0.75]);
      add('post', s < 0 ? '#ffe3a0' : '#7fd0c6', [0, 2.3, 0], [1.25, 0.06, 1.25], [0.35, 0, 0.2]);
    },
    arcade(s) {
      const c = s < 0 ? '#59d8f0' : '#ff6ac0';
      add('box', '#36216e', [0, 1, 0], [1, 2, 1]);
      add('light', c, [0, 1.35, 0.52], [0.36, 0.3, 0.03]);
      add('post', gold, [0, 2.75, 0], [0.5, 0.14, 0.5], [PI / 2, 0.3, 0]);
      add('post', '#fff0a8', [0, 2.75, 0], [0.34, 0.17, 0.34], [PI / 2, 0.3, 0]);
    },
  };

  for (const id of placeIds) {
    const l = landmarkSpots[id];
    stand(l.x, l.z, id === 'bira' ? PI / 2 : places[id].yaw);
    landmark[id]();
  }
  for (const p of propSpots) {
    stand(p.at[0], p.at[2], places[p.id].yaw);
    props[p.id](p.side);
  }

  // Kitchen garden for Aitor's chapter
  stand(garden.x, garden.z, 0);
  for (let i = 0; i < 4; i++) {
    const z = -1.6 + i * 1.1;
    add('box', '#75492d', [0, 0.1, z], [garden.w - 0.8, 0.22, 0.62]);
    for (let j = 0; j < 7; j++) add('ball', ['#8fce4b', '#e8542e', '#5fae3d', '#f0a22c'][i], [-2.3 + j * 0.77, 0.36, z], [0.24, i % 2 ? 0.2 : 0.27, 0.24]);
  }
  for (let j = 0; j <= 6; j++) add('box', '#d9b27c', [-garden.w / 2 + (j * garden.w) / 6, 0.4, garden.d / 2], [0.14, 0.9, 0.1]);
  add('box', '#d9b27c', [0, 0.55, garden.d / 2], [garden.w, 0.1, 0.08]);

  // Two coloured borders follow each trail, with a small arrow every few steps
  base = new T.Matrix4();
  for (const t of trails) {
    const dx = t.to[0] - t.from[0],
      dz = t.to[1] - t.from[1],
      len = Math.hypot(dx, dz),
      yaw = Math.atan2(dx, dz);
    // Leave the first steps after a fork open so borders do not cross
    const skip = t.id === 'natura' || t.id === 'historia' ? 5 : 0;
    const cx = (t.from[0] + t.to[0]) / 2 + (dx / len) * (skip / 2),
      cz = (t.from[1] + t.to[1]) / 2 + (dz / len) * (skip / 2);
    for (const s of [-1, 1])
      add('box', t.color, [cx + (Math.cos(yaw) * s * t.w) / 2, 0.06, cz - (Math.sin(yaw) * s * t.w) / 2], [0.26, 0.12, len - skip], [0, yaw, 0]);
    for (let d = 3; d < len - 2; d += 6) {
      const x = t.from[0] + (dx * d) / len,
        z = t.from[1] + (dz * d) / len;
      for (const s of [-1, 1])
        add('box', t.color, [x + Math.cos(yaw) * s * 0.27, 0.062, z - Math.sin(yaw) * s * 0.27], [0.2, 0.03, 0.95], [0, yaw - s * 0.62, 0]);
    }
  }
  return parts;
}

function Batch({ shape, items, evening }: { shape: Shape; items: Part[]; evening: boolean }) {
  const ref = useRef<T.InstancedMesh>(null);
  const geometry = useMemo(() => {
    switch (shape) {
      case 'post':
        return new T.CylinderGeometry(1, 1, 1, 18);
      case 'drum':
        return new T.CylinderGeometry(0.68, 1, 1, 14);
      case 'cone':
        return new T.ConeGeometry(1, 1, 14);
      case 'ball':
        return new T.IcosahedronGeometry(1, 1);
      case 'dome':
        return new T.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2);
      case 'light':
        return new T.BoxGeometry(2, 2, 2);
      default:
        return new T.BoxGeometry();
    }
  }, [shape]);
  useLayoutEffect(() => () => geometry.dispose(), [geometry]);
  useLayoutEffect(() => {
    const color = new T.Color();
    items.forEach(({ m, c }, i) => {
      ref.current!.setMatrixAt(i, m);
      ref.current!.setColorAt(i, color.set(c));
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
    ref.current!.computeBoundingSphere();
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[geometry, undefined, items.length]} castShadow={shape !== 'light'} receiveShadow={shape !== 'light'}>
      {shape === 'light' ? (
        <meshBasicMaterial toneMapped={!evening} />
      ) : (
        <meshStandardMaterial roughness={0.82} flatShading={shape === 'ball' || shape === 'box'} />
      )}
    </instancedMesh>
  );
}

/** The sails turn slowly and speed up as you walk to the mill. */
function Sails() {
  const ref = useRef<T.Group>(null);
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useFrame(({ camera }, dt) => {
    if (reduced || !ref.current) return;
    const near = Math.hypot(camera.position.x - landmarkSpots.ku.x, camera.position.z - landmarkSpots.ku.z) < 26;
    ref.current.rotation.z -= Math.min(dt, 0.05) * (near ? 1.1 : 0.45);
  });
  return (
    <group position={[landmarkSpots.ku.x, 0, landmarkSpots.ku.z]} rotation-y={places.ku.yaw}>
      <group ref={ref} position={[0, 8.1, 3]}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} rotation-z={(i * PI) / 2 + 0.4}>
            <mesh position={[0, 2.6, 0]} castShadow>
              <boxGeometry args={[0.18, 5.2, 0.14]} />
              <meshStandardMaterial color={wood} />
            </mesh>
            <mesh position={[0.62, 3.1, 0]} castShadow>
              <boxGeometry args={[1.05, 3.8, 0.07]} />
              <meshStandardMaterial color="#fffaf0" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export function Quarters({ sky, leafy }: { sky: SkyPreset; leafy: boolean }) {
  const parts = useMemo(() => build(leafy), [leafy]);
  const evening = sky === 'night' || sky === 'sunset';
  return (
    <group name="quarters">
      {(Object.keys(parts) as Shape[]).map((s) => (
        <Batch key={s} shape={s} items={parts[s]} evening={evening} />
      ))}
      <Sails />
    </group>
  );
}

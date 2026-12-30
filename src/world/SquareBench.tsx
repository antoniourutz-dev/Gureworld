import { useMemo } from 'react';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { flowerHead } from './Nature';
import { softLump } from './LivingWorld';
import { Parts, type P3 } from './shapes';

type M = 'wood' | 'iron' | 'stone' | 'leaf' | 'red' | 'gold' | 'white';
let made: ReturnType<Parts<M>['done']> | null = null;
function build() {
  const p = new Parts<M>(),
    slat = (w: number, h: number, d: number) => new RoundedBoxGeometry(w, h, d, 3, 0.022);
  // Seat curved to fit a back, on two cast iron ends
  for (let i = 0; i < 5; i++) p.add('wood', slat(2.2, 0.045, 0.105), [0, 0.5 + 0.018 * Math.abs(i - 2) - (i === 0 ? 0.008 : 0), 0.26 - i * 0.12], [i === 0 ? 0.22 : 0, 0, 0]);
  for (let i = 0; i < 4; i++) p.add('wood', slat(2.2, 0.1, 0.04), [0, 0.64 + i * 0.125, -0.285 - i * 0.034 - i * i * 0.004], [-0.2 - i * 0.05, 0, 0]);
  for (const x of [-0.92, 0.92]) {
    const c = (list: [number, number][], r = 0.024) => p.tube('iron', list.map(([z, y]): P3 => [x, y, z]), r, 10, 5);
    c([[0.34, 0.02], [0.27, 0.16], [0.3, 0.34], [0.33, 0.47], [0.1, 0.47], [-0.2, 0.46], [-0.27, 0.6], [-0.35, 0.86], [-0.42, 1.1]]);
    c([[-0.4, 0.02], [-0.29, 0.18], [-0.24, 0.34], [-0.2, 0.46]]);
    c([[-0.3, 0.74], [-0.05, 0.79], [0.2, 0.77], [0.33, 0.73], [0.34, 0.65], [0.27, 0.64]], 0.027);
    c([[0.27, 0.16], [0.1, 0.24], [-0.1, 0.25], [-0.28, 0.17]], 0.016);
    p.add('iron', new T.SphereGeometry(0.042, 12, 9), [x, 0.03, 0.34]).add('iron', new T.SphereGeometry(0.042, 12, 9), [x, 0.03, -0.4]);
  }
  // Stone trough with a rim, full of leaves and flowers
  p.add('stone', new RoundedBoxGeometry(2.36, 0.56, 0.9, 3, 0.05), [0, 0.28, -1.2]).add('stone', new RoundedBoxGeometry(2.5, 0.13, 1.04, 3, 0.05), [0, 0.6, -1.2]);
  const flower = flowerHead();
  for (let i = 0; i < 9; i++) p.add('leaf', softLump, [-0.95 + (i % 5) * 0.475 + (i > 4 ? 0.23 : 0), 0.72, -1.36 + (i > 4 ? 0.34 : 0)], [0, i * 1.7, 0], [0.31, 0.24 + (i % 3) * 0.05, 0.3]);
  for (let i = 0; i < 26; i++) {
    const s = Math.sin(i * 7.3) * 0.5 + 0.5,
      q = Math.sin(i * 3.9 + 1) * 0.5 + 0.5;
    p.add((['red', 'gold', 'white'] as const)[i % 3], flower, [-1.05 + (i / 25) * 2.1, 0.92 + s * 0.09, -1.5 + q * 0.62], [(q - 0.3) * 0.9, i, (s - 0.5) * 0.7], 0.062 + s * 0.02);
  }
  return (made ??= p.done());
}
/** A bench of the square, with room for two. */
export function SquareBench() {
  const parts = useMemo(build, []);
  return (
    <>
      {parts.map(({ m, g }) => (
        <mesh key={m} geometry={g} castShadow receiveShadow dispose={null}>
          {m === 'iron' ? (
            <meshPhysicalMaterial color="#1f3a34" roughness={0.45} metalness={0.4} clearcoat={0.5} />
          ) : (
            <meshStandardMaterial color={{ wood: '#a8663a', stone: '#d8cdb8', leaf: '#3f8a45', red: '#e2453a', gold: '#ffc42e', white: '#fff6ea' }[m]} roughness={m === 'wood' ? 0.6 : 0.88} side={m === 'red' || m === 'gold' || m === 'white' ? T.DoubleSide : T.FrontSide} />
          )}
        </mesh>
      ))}
    </>
  );
}

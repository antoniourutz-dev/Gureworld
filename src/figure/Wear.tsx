import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AvatarBackpackId, AvatarHatId, FaceId, HandId, ShoesId } from '../types/world';
import type { Feet } from './mesh';

// Everything the dressing room adds to the body. Heads are 0.24 wide, before the scale of the head bone.
const paints = new Map<string, THREE.MeshStandardMaterial>();
const paint = (color: string, rough = 0.6, metal = 0, glow = 0) => {
  const key = [color, rough, metal, glow].join();
  let m = paints.get(key);
  if (!m) paints.set(key, (m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, side: THREE.DoubleSide, ...(glow ? { emissive: color, emissiveIntensity: glow } : {}) })));
  return m;
};
const glass = (color: string, opacity: number) => {
  const key = 'glass' + color + opacity;
  let m = paints.get(key);
  if (!m) paints.set(key, (m = new THREE.MeshStandardMaterial({ color, roughness: 0.06, metalness: 0.2, transparent: true, opacity, depthWrite: false })));
  return m;
};
const lathe = (pts: number[][], n = 40) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
const flat = (draw: (s: THREE.Shape) => void, depth = 0.014, bevel = 0.004) => {
  const s = new THREE.Shape();
  draw(s);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 14 });
  g.translate(0, 0, -depth / 2);
  return g;
};
export const starShape = (s: THREE.Shape, r: number, inner = 0.46) => {
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2,
      q = i % 2 ? r * inner : r;
    if (i) s.lineTo(Math.sin(a) * q, Math.cos(a) * q);
    else s.moveTo(0, q);
  }
  s.closePath();
};
export const heartShape = (s: THREE.Shape, r: number) => {
  s.moveTo(0, -r);
  s.bezierCurveTo(-r * 0.5, -r * 0.55, -r * 1.15, -r * 0.1, -r * 1.05, r * 0.45);
  s.bezierCurveTo(-r * 0.95, r * 1.05, -r * 0.2, r * 1.05, 0, r * 0.5);
  s.bezierCurveTo(r * 0.2, r * 1.05, r * 0.95, r * 1.05, r * 1.05, r * 0.45);
  s.bezierCurveTo(r * 1.15, -r * 0.1, r * 0.5, -r * 0.55, 0, -r);
};
type V3 = [number, number, number];
function M({ g, m, p, r, s }: { g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3; s?: V3 | number }) {
  return <mesh geometry={g} material={m} position={p} rotation={r} scale={s} castShadow dispose={null} />;
}
let made: ReturnType<typeof make> | null = null;
const kit = () => (made ??= make());
function make() {
  const ball = new THREE.SphereGeometry(1, 24, 16),
    dome = new THREE.SphereGeometry(1, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  // Folds of the wool: the surface goes in and out around the head
  const wool = lathe([[0.262, 0.0], [0.268, 0.05], [0.258, 0.12], [0.22, 0.19], [0.14, 0.24], [0, 0.262]], 72);
  const p = wool.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 1 + 0.018 * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 24);
    p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
  }
  wool.computeVertexNormals();
  const fin = flat((s) => { s.moveTo(-0.055, 0); s.quadraticCurveTo(-0.03, 0.07, -0.05, 0.115); s.quadraticCurveTo(0.045, 0.08, 0.055, 0); s.closePath(); }, 0.02, 0.006);
  const tricorn = new THREE.CylinderGeometry(0.31, 0.262, 0.1, 60, 3, true);
  const t = tricorn.attributes.position;
  for (let i = 0; i < t.count; i++) {
    const a = Math.atan2(t.getX(i), t.getZ(i)),
      up = t.getY(i) / 0.1 + 0.5,
      k = Math.cos(a * 3) * 0.5 + 0.5;
    const out = 1 + up * (k * 0.2 - 0.02);
    t.setXYZ(i, t.getX(i) * out, t.getY(i) + up * (0.06 - k * 0.07), t.getZ(i) * out);
  }
  tricorn.computeVertexNormals();
  const cone = lathe([[0.275, 0], [0.25, 0.05], [0.19, 0.18], [0.12, 0.34], [0.05, 0.47], [0, 0.52]]);
  const c = cone.attributes.position;
  for (let i = 0; i < c.count; i++) {
    const k = Math.max(0, c.getY(i) - 0.2);
    c.setX(i, c.getX(i) + k * k * 1.1);
    c.setZ(i, c.getZ(i) - k * k * 0.5);
  }
  cone.computeVertexNormals();
  return {
    ball, dome, wool, fin, tricorn, cone,
    ring: new THREE.TorusGeometry(1, 0.1, 10, 48),
    thin: new THREE.TorusGeometry(1, 0.045, 8, 48),
    rod: new THREE.CylinderGeometry(1, 1, 1, 16),
    spike: new THREE.ConeGeometry(1, 1, 18),
    box: new THREE.BoxGeometry(1, 1, 1),
    brim: lathe([[0.2, 0.01], [0.3, 0.004], [0.38, -0.012], [0.42, -0.004], [0.42, 0.008], [0.38, 0.0], [0.3, 0.016], [0.2, 0.024]], 48),
    puff: lathe([[0.2, 0], [0.205, 0.1], [0.215, 0.13], [0.27, 0.18], [0.285, 0.25], [0.24, 0.31], [0.13, 0.335], [0, 0.34]], 48),
    earCat: flat((s) => { s.moveTo(-0.07, 0); s.quadraticCurveTo(-0.045, 0.08, 0, 0.135); s.quadraticCurveTo(0.045, 0.08, 0.07, 0); s.closePath(); }, 0.024, 0.01),
    star: flat((s) => starShape(s, 1), 0.3, 0.08),
    heart: flat((s) => heartShape(s, 1), 0.3, 0.08),
    starRim: flat((s) => { starShape(s, 0.082, 0.56); const h = new THREE.Path(); for (let i = 9; i >= 0; i--) { const a = (i / 10) * Math.PI * 2, q = i % 2 ? 0.035 : 0.06; if (i === 9) h.moveTo(Math.sin(a) * q, Math.cos(a) * q); else h.lineTo(Math.sin(a) * q, Math.cos(a) * q); } h.closePath(); s.holes.push(h); }, 0.012, 0.003),
    lens: new THREE.CircleGeometry(1, 40),
    whisker: flat((s) => { s.moveTo(0, 0.012); s.bezierCurveTo(0.03, 0.03, 0.06, 0.0, 0.1, 0.022); s.bezierCurveTo(0.075, -0.035, 0.03, -0.032, 0, -0.012); s.closePath(); }, 0.014, 0.004),
    shell: lathe([[0, 0.17], [0.08, 0.16], [0.16, 0.125], [0.215, 0.06], [0.235, 0.0]], 8),
    wing: flat((s) => { s.moveTo(0, 0); s.bezierCurveTo(0.16, 0.1, 0.46, 0.2, 0.56, 0.1); s.bezierCurveTo(0.6, 0.02, 0.4, -0.06, 0, 0); }, 0.004, 0.002),
    body: flat((s) => { s.moveTo(0, -0.2); s.bezierCurveTo(-0.2, -0.22, -0.2, -0.04, -0.12, 0.0); s.bezierCurveTo(-0.08, 0.04, -0.16, 0.1, -0.14, 0.19); s.bezierCurveTo(-0.06, 0.15, -0.05, 0.1, 0, 0.1); s.bezierCurveTo(0.05, 0.1, 0.06, 0.13, 0.12, 0.15); s.bezierCurveTo(0.12, 0.08, 0.08, 0.04, 0.12, 0.0); s.bezierCurveTo(0.2, -0.05, 0.2, -0.22, 0, -0.2); }, 0.05, 0.014),
    kite: flat((s) => { s.moveTo(0, 0.42); s.lineTo(0.27, 0.12); s.lineTo(0, -0.36); s.lineTo(-0.27, 0.12); s.closePath(); }, 0.008, 0.003),
    flag: (() => { const g = new THREE.PlaneGeometry(0.3, 0.2, 14, 4); g.translate(0.15, 0, 0); return g; })(),
    feather: flat((s) => { s.moveTo(0, 0); s.quadraticCurveTo(0.09, 0.02, 0.13, 0.09); s.quadraticCurveTo(0.05, 0.075, 0, 0.035); s.closePath(); }, 0.008, 0.003),
    nose: lathe([[0, 0.36], [0.05, 0.3], [0.09, 0.2], [0.105, 0.08], [0.105, -0.16], [0.08, -0.22]], 28),
    basket: lathe([[0, -0.2], [0.14, -0.2], [0.17, -0.1], [0.2, 0.06], [0.215, 0.1], [0.19, 0.1], [0.17, 0.02]], 28),
  };
}
const wearable: AvatarHatId[] = ['beanie', 'pilot', 'straw', 'helmet', 'miner', 'cat', 'bunny', 'pirate', 'wizard', 'chef', 'space', 'dragon', 'party', 'captain', 'rescue', 'sprout', 'cap_back', 'bucket', 'headband'];
/** Hats that leave the hair as it is. */
export const airy = (h: string) => h === 'cat' || h === 'bunny' || h === 'space' || h === 'party' || h === 'sprout' || h === 'headband';

export function Headwear({ id, tint }: { id: AvatarHatId; tint: string }) {
  if (!wearable.includes(id)) return null;
  const k = kit();
  switch (id) {
    case 'beanie':
      return (
        <group position={[0, 0.075, -0.012]} rotation-x={-0.1}>
          <M g={k.wool} m={paint(tint, 0.95)} s={[1.04, 1, 1.04]} />
          <M g={k.ring} m={paint('#fff3dc', 0.95)} p={[0, 0.03, 0]} r={[Math.PI / 2, 0, 0]} s={[0.268, 0.268, 0.36]} />
          <M g={k.ball} m={paint('#fff3dc', 1)} p={[0, 0.3, 0]} s={0.066} />
        </group>
      );
    case 'straw':
      return (
        <group position={[0, 0.135, -0.01]} rotation-x={-0.08}>
          <M g={k.brim} m={paint('#eccb7c', 0.92)} />
          <M g={k.dome} m={paint('#f3d68d', 0.92)} s={[0.258, 0.19, 0.258]} />
          <M g={k.ring} m={paint(tint, 0.7)} p={[0, 0.034, 0]} r={[Math.PI / 2, 0, 0]} s={[0.252, 0.252, 0.24]} />
          <M g={k.ball} m={paint('#ffffff')} p={[0.17, 0.05, 0.2]} s={[0.034, 0.034, 0.012]} r={[0, 0.7, 0]} />
          <M g={k.ball} m={paint('#ffc93d', 0.6)} p={[0.178, 0.05, 0.208]} s={0.013} />
        </group>
      );
    case 'helmet':
      return (
        <group position={[0, 0.085, 0]} rotation-x={-0.06}>
          <M g={k.dome} m={paint('#ff7a2f', 0.32)} s={[0.272, 0.24, 0.3]} />
          {[-0.1, 0, 0.1].map((x) => (
            <M key={x} g={k.box} m={paint('#26303c', 0.5)} p={[x, 0.2 - Math.abs(x) * 0.36, 0.03]} r={[0, 0, -x * 2]} s={[0.032, 0.05, 0.3]} />
          ))}
          <M g={k.ring} m={paint('#fff8ea', 0.4)} p={[0, 0.008, 0]} r={[Math.PI / 2, 0, 0]} s={[0.268, 0.296, 0.2]} />
        </group>
      );
    case 'pilot':
      return (
        <group position={[0, 0.075, -0.012]} rotation-x={-0.1}>
          <M g={k.wool} m={paint('#7a4a2a', 0.6)} s={[1.05, 1, 1.06]} />
          <M g={k.ring} m={paint('#f0dfc0', 0.95)} p={[0, 0.02, 0]} r={[Math.PI / 2, 0, 0]} s={[0.27, 0.27, 0.22]} />
          {/* Flaps over the ears, and the goggles up on the forehead */}
          {[-1, 1].map((s) => (
            <group key={s}>
              <M g={k.ball} m={paint('#7a4a2a', 0.6)} p={[s * 0.262, -0.075, 0]} r={[0, 0, s * 0.12]} s={[0.035, 0.12, 0.085]} />
              <M g={k.rod} m={paint('#d9a92e', 0.3, 0.8)} p={[s * 0.087, 0.118, 0.262]} r={[Math.PI / 2 - 0.42, 0, s * -0.22]} s={[0.075, 0.04, 0.068]} />
              <M g={k.ball} m={paint('#8fd8ee', 0.08, 0.1, 0.25)} p={[s * 0.09, 0.124, 0.278]} r={[-0.42, s * 0.22, 0]} s={[0.062, 0.056, 0.022]} />
            </group>
          ))}
          <M g={k.ring} m={paint('#3a2a1e', 0.8)} p={[0, 0.105, -0.005]} r={[Math.PI / 2 - 0.12, 0, 0]} s={[0.262, 0.27, 0.42]} />
        </group>
      );
    case 'captain':
      return (
        <group position={[0, 0.115, -0.01]} rotation-x={-0.12}>
          <M g={k.rod} m={paint('#17324b', 0.7)} p={[0, 0.03, 0]} s={[0.262, 0.09, 0.27]} />
          <M g={k.ball} m={paint('#fffdf6', 0.75)} p={[0, 0.115, -0.012]} s={[0.315, 0.072, 0.32]} />
          <M g={k.ring} m={paint('#17324b', 0.6)} p={[0, 0.096, -0.008]} r={[Math.PI / 2, 0, 0]} s={[0.3, 0.306, 0.1]} />
          <M g={k.ring} m={paint('#e7b93c', 0.3, 0.8)} p={[0, 0.022, 0.002]} r={[Math.PI / 2, 0, 0]} s={[0.262, 0.272, 0.13]} />
          {/* A shiny peak and a golden anchor */}
          <M g={k.ball} m={paint('#10202f', 0.18, 0.2)} p={[0, -0.012, 0.225]} r={[0.34, 0, 0]} s={[0.2, 0.016, 0.135]} />
          <group position={[0, 0.062, 0.276]} rotation-x={-0.1}>
            <M g={k.rod} m={paint('#e7b93c', 0.3, 0.8)} s={[0.007, 0.07, 0.007]} />
            <M g={k.thin} m={paint('#e7b93c', 0.3, 0.8)} p={[0, 0.042, 0]} s={0.013} />
            <M g={k.rod} m={paint('#e7b93c', 0.3, 0.8)} p={[0, 0.018, 0]} r={[0, 0, Math.PI / 2]} s={[0.006, 0.05, 0.006]} />
            {[-1, 1].map((s) => (
              <M key={s} g={k.rod} m={paint('#e7b93c', 0.3, 0.8)} p={[s * 0.018, -0.022, 0]} r={[0, 0, s * -0.95]} s={[0.007, 0.045, 0.007]} />
            ))}
          </group>
        </group>
      );
    case 'rescue':
      return (
        <group position={[0, 0.082, 0]} rotation-x={-0.08}>
          <M g={k.dome} m={paint('#f4f6f8', 0.24)} s={[0.278, 0.262, 0.29]} />
          <M g={k.ring} m={paint('#e4372b', 0.35)} p={[0, 0.02, 0]} r={[Math.PI / 2, 0, 0]} s={[0.272, 0.284, 0.3]} />
          {/* Ear pads, and the visor pushed up */}
          {[-1, 1].map((s) => (
            <M key={s} g={k.ball} m={paint('#26303c', 0.5)} p={[s * 0.268, -0.055, 0.01]} s={[0.036, 0.09, 0.075]} />
          ))}
          <M g={k.ball} m={paint('#ff9d1f', 0.12, 0.3)} p={[0, 0.098, 0.13]} r={[-0.35, 0, 0]} s={[0.222, 0.062, 0.172]} />
          <M g={k.box} m={paint('#e4372b', 0.4)} p={[0, 0.208, 0.168]} r={[-0.75, 0, 0]} s={[0.026, 0.088, 0.02]} />
          <M g={k.box} m={paint('#e4372b', 0.4)} p={[0, 0.208, 0.168]} r={[-0.75, 0, 0]} s={[0.088, 0.026, 0.02]} />
        </group>
      );
    case 'sprout':
      return (
        <group position={[0, 0.262, 0.01]}>
          <M g={k.rod} m={paint('#5fae3c', 0.7)} p={[0, 0.05, 0]} s={[0.013, 0.12, 0.013]} />
          <M g={k.ring} m={paint('#e0ba63', 0.25, 0.8)} p={[0, 0.0, 0]} r={[Math.PI / 2, 0, 0]} s={[0.062, 0.062, 0.12]} />
          {[-1, 1].map((s) => (
            <M key={s} g={k.ball} m={paint('#4cd386', 0.45)} p={[s * 0.078, 0.142, 0]} r={[0.2, 0, s * -0.85]} s={[0.036, 0.098, 0.018]} />
          ))}
          <M g={k.ball} m={paint('#b8ffd6', 0.3, 0, 0.8)} p={[0, 0.122, 0]} s={0.024} />
        </group>
      );
    case 'cap_back':
      // Worn back to front: the peak shades the neck and the strap crosses the forehead.
      return (
        <group position={[0, 0.088, -0.006]} rotation-x={-0.1}>
          <M g={k.dome} m={paint(tint, 0.78)} s={[0.256, 0.216, 0.262]} />
          <M g={k.ring} m={paint('#23262f', 0.8)} p={[0, 0.008, 0]} r={[Math.PI / 2, 0, 0]} s={[0.239, 0.245, 0.15]} />
          <M g={k.ball} m={paint('#23262f', 0.7)} p={[0, -0.006, -0.285]} r={[-0.3, 0, 0]} s={[0.185, 0.014, 0.13]} />
          <M g={k.ball} m={paint('#23262f', 0.7)} p={[0, 0.222, 0]} s={[0.022, 0.012, 0.022]} />
          {/* The opening over the strap */}
          <M g={k.ball} m={paint('#fff6e2', 0.8)} p={[0, 0.066, 0.24]} r={[-0.28, 0, 0]} s={[0.078, 0.036, 0.022]} />
          {[-0.85, 0.85, 2.3, -2.3].map((a) => (
            <M key={a} g={k.ball} m={paint('#23262f', 0.7)} p={[Math.sin(a) * 0.205, 0.13, Math.cos(a) * 0.21]} s={0.009} />
          ))}
        </group>
      );
    case 'bucket':
      return (
        <group position={[0, 0.082, -0.006]} rotation-x={-0.06} scale={[0.95, 0.97, 0.96]}>
          <M g={bucketHat()} m={paint('#c9b58a', 0.92)} />
          <M g={k.ring} m={paint(tint, 0.8)} p={[0, 0.052, 0]} r={[Math.PI / 2, 0, 0]} s={[0.244, 0.244, 0.16]} />
          {[-1, 1].map((s) => [0, 1].map((i) => <M key={s * 2 + i} g={k.ring} m={paint('#8c7a52', 0.5, 0.4)} p={[s * 0.243, 0.105, i * 0.04 - 0.02]} r={[0, Math.PI / 2, 0]} s={[0.009, 0.009, 0.03]} />))}
        </group>
      );
    case 'headband':
      return (
        <group position={[0, 0.118, -0.008]} rotation-x={-0.16} scale={0.97}>
          <M g={sweatband()} m={paint(tint, 0.95)} />
          <M g={k.box} m={paint('#ffffff', 0.9)} p={[0, 0, 0.262]} s={[0.05, 0.02, 0.008]} />
        </group>
      );
    case 'miner':
      return (
        <group position={[0, 0.1, 0]} rotation-x={-0.1}>
          <M g={k.dome} m={paint('#ffc61f', 0.36)} s={[0.272, 0.23, 0.28]} />
          <M g={k.brim} m={paint('#f0b20c', 0.4)} s={[0.82, 1, 0.86]} p={[0, 0, 0.02]} />
          <M g={k.box} m={paint('#f0b20c', 0.4)} p={[0, 0.215, 0]} s={[0.05, 0.03, 0.34]} />
          <M g={k.rod} m={paint('#5a6472', 0.4, 0.6)} p={[0, 0.1, 0.27]} r={[Math.PI / 2, 0, 0]} s={[0.062, 0.05, 0.062]} />
          <M g={k.ball} m={paint('#fff6c8', 0.2, 0, 1.6)} p={[0, 0.1, 0.292]} s={[0.05, 0.05, 0.024]} />
        </group>
      );
    case 'cat':
      return (
        <group>
          <M g={halfRing()} m={paint('#2b2d38', 0.6)} r={[-0.05, 0, 0]} p={[0, 0.03, 0.02]} />
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.142, 0.21, 0.04]} rotation={[-0.1, 0, s * -0.38]}>
              <M g={k.earCat} m={paint('#2b2d38', 0.85)} />
              <M g={k.earCat} m={paint('#ff9ec0', 0.85)} p={[0, 0.012, 0.018]} s={[0.6, 0.66, 0.7]} />
            </group>
          ))}
        </group>
      );
    case 'bunny':
      return (
        <group>
          <M g={halfRing()} m={paint('#fffaf2', 0.8)} r={[-0.05, 0, 0]} p={[0, 0.03, 0.02]} />
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.09, 0.27, 0.02]} rotation={[-0.12, 0, s * (s > 0 ? -0.42 : -0.14)]}>
              <M g={k.ball} m={paint('#fffaf2', 0.95)} p={[0, 0.13, 0]} s={[0.056, 0.17, 0.034]} />
              <M g={k.ball} m={paint('#ffb3c9', 0.95)} p={[0, 0.125, 0.014]} s={[0.032, 0.13, 0.026]} />
            </group>
          ))}
        </group>
      );
    case 'pirate':
      return (
        <group position={[0, 0.12, 0]} rotation-x={-0.08}>
          <M g={k.dome} m={paint('#20222c', 0.8)} s={[0.262, 0.2, 0.262]} />
          <M g={k.tricorn} m={paint('#272a36', 0.75)} p={[0, 0.05, 0]} />
          <M g={k.star} m={paint('#ffd248', 0.3, 0.6)} p={[0, 0.075, 0.345]} r={[-0.1, 0, 0]} s={0.042} />
          <M g={k.feather} m={paint('#e8413f', 0.8)} p={[0.2, 0.1, 0.12]} r={[0, 0.8, 0.5]} s={2} />
        </group>
      );
    case 'wizard':
      return (
        <group position={[0, 0.13, -0.01]} rotation-x={-0.1}>
          <M g={k.brim} m={paint('#3d2f8f', 0.8)} s={[0.98, 1, 0.98]} />
          <M g={k.cone} m={paint('#4a3aa8', 0.8)} />
          <M g={k.ring} m={paint('#ffcf4a', 0.35, 0.5)} p={[0, 0.036, 0]} r={[Math.PI / 2, 0, 0]} s={[0.262, 0.262, 0.2]} />
          {([[0.06, 0.13, 0.214, 0.036], [-0.1, 0.2, 0.152, 0.026], [0.05, 0.29, 0.13, 0.022]] as const).map(([x, y, z, r]) => (
            <M key={y} g={k.star} m={paint('#ffe27a', 0.3, 0.2, 0.7)} p={[x, y, z]} r={[-0.4, x * 3, x * 5]} s={r} />
          ))}
        </group>
      );
    case 'chef':
      return (
        <group position={[0.01, 0.12, -0.02]} rotation={[-0.1, 0, -0.08]}>
          <M g={k.puff} m={paint('#fffdf8', 0.9)} s={[1.22, 1, 1.22]} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <M key={i} g={k.ball} m={paint('#fffdf8', 0.9)} p={[Math.sin(i * 0.9) * 0.2, 0.25 + (i % 2) * 0.02, Math.cos(i * 0.9) * 0.2]} s={[0.13, 0.085, 0.13]} />
          ))}
        </group>
      );
    case 'space':
      return (
        <group position={[0, 0.04, 0]}>
          <M g={k.ring} m={paint('#f4f6fa', 0.35)} p={[0, -0.25, 0]} r={[Math.PI / 2, 0, 0]} s={[0.24, 0.24, 0.42]} />
          <M g={k.ball} m={glass('#bfe9ff', 0.2)} s={0.375} />
          {[-1, 1].map((s) => (
            <M key={s} g={k.rod} m={paint('#ff8a3c', 0.4)} p={[s * 0.365, 0, 0]} r={[0, 0, Math.PI / 2]} s={[0.075, 0.05, 0.075]} />
          ))}
          <M g={k.rod} m={paint('#c9d2dd', 0.3, 0.6)} p={[0.39, 0.14, 0]} s={[0.008, 0.2, 0.008]} />
          <M g={k.ball} m={paint('#ff5147', 0.3, 0, 1)} p={[0.39, 0.25, 0]} s={0.022} />
        </group>
      );
    case 'dragon':
      return (
        <group position={[0, 0.04, -0.02]}>
          <mesh material={paint('#3fae5a', 0.85)} rotation-x={-0.32} scale={[0.292, 0.29, 0.292]} castShadow>
            <sphereGeometry args={[1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          </mesh>
          {[-0.05, 0.28, 0.62, 0.98, 1.34].map((a, i) => (
            <M key={a} g={k.fin} m={paint('#ffb52e', 0.7)} p={[0, Math.cos(a) * 0.284, -Math.sin(a) * 0.284]} r={[-a, Math.PI / 2, 0]} s={1.05 - i * 0.12} />
          ))}
          {[-1, 1].map((s) => (
            <group key={s}>
              <M g={k.spike} m={paint('#fff0cc', 0.5)} p={[s * 0.16, 0.285, 0.05]} r={[0.1, 0, s * -0.35]} s={[0.032, 0.12, 0.032]} />
              <M g={k.ball} m={paint('#fffdf3', 0.3)} p={[s * 0.098, 0.236, 0.172]} s={0.046} />
              <M g={k.ball} m={paint('#1d2b22', 0.2)} p={[s * 0.1, 0.246, 0.206]} s={0.022} />
              {[0, 1, 2].map((i) => (
                <M key={i} g={k.spike} m={paint(i % 2 ? '#ffb52e' : '#2f8f49', 0.75)} p={[s * (0.3 - i * 0.012), 0.13 - i * 0.055, -0.03 - i * 0.02]} r={[-0.35 - i * 0.2, 0, s * (-1.05 - i * 0.28)]} s={[0.055, 0.17 - i * 0.025, 0.026]} />
              ))}
            </group>
          ))}
        </group>
      );
    default:
      return (
        <group position={[0.05, 0.25, 0.02]} rotation={[-0.08, 0, -0.22]}>
          <M g={k.spike} m={paint(tint, 0.5)} p={[0, 0.13, 0]} s={[0.115, 0.3, 0.115]} />
          {([[0.1, 0.6], [0.055, 2.4], [0.05, 0]] as const).map(([r, a], i) => (
            <M key={i} g={k.ball} m={paint(['#ffd83d', '#5fe0ff', '#ff7ab0'][i], 0.4)} p={[Math.sin(a) * r, 0.05 + i * 0.075, Math.cos(a) * r]} s={0.02} />
          ))}
          <M g={k.ball} m={paint('#ffd83d', 0.8)} p={[0, 0.29, 0]} s={0.034} />
        </group>
      );
  }
}
let pail: THREE.LatheGeometry | null = null;
const bucketHat = () => (pail ??= lathe([[0.345, -0.05], [0.338, -0.056], [0.3, -0.016], [0.268, 0.018], [0.262, 0.03], [0.25, 0.1], [0.236, 0.175], [0.22, 0.196], [0.14, 0.208], [0, 0.212]], 48));
let towel: THREE.LatheGeometry | null = null;
const sweatband = () => (towel ??= lathe([[0.228, -0.03], [0.25, -0.032], [0.256, -0.012], [0.256, 0.012], [0.248, 0.032], [0.226, 0.03]], 48));
let half: THREE.TorusGeometry | null = null;
const halfRing = () => (half ??= new THREE.TorusGeometry(0.262, 0.012, 8, 40, Math.PI));

/** Glasses, masks and jokes for the face. */
export function Facewear({ id }: { id: FaceId }) {
  if (id === 'none') return null;
  const k = kit();
  const pair = (rim: THREE.BufferGeometry, m: THREE.Material, pane: THREE.Material, s: number, r: number, shape: THREE.BufferGeometry = k.lens) => (
    <group>
      {[-1, 1].map((d) => (
        <group key={d} position={[d * 0.089, 0.004, 0.232]} rotation-y={d * 0.28}>
          <M g={rim} m={m} s={s} />
          <M g={shape} m={pane} p={[0, 0, 0.002]} s={r} />
          <M g={k.box} m={m} p={[d * 0.092, 0.018, -0.07]} r={[0, d * 0.32, 0]} s={[0.009, 0.012, 0.17]} />
        </group>
      ))}
      <M g={k.box} m={m} p={[0, 0.012, 0.25]} s={[0.05, 0.011, 0.011]} />
    </group>
  );
  switch (id) {
    case 'sun':
      return pair(k.ring, paint('#1b1d26', 0.3), paint('#2b3550', 0.05, 0.6), 0.066, 0.064);
    case 'heart':
      return pair(k.heart, paint('#ff3f74', 0.35), paint('#ff8fb4', 0.1, 0.3), 0.07, 0.05, k.heart);
    case 'star':
      return pair(k.starRim, paint('#ffc93d', 0.3, 0.4), glass('#7fe3ff', 0.55), 1, 0.045);
    case 'patch':
      return (
        <group>
          <M g={k.ball} m={paint('#1c1e28', 0.8)} p={[0.089, 0.002, 0.222]} r={[0, 0.28, 0]} s={[0.064, 0.056, 0.02]} />
          <M g={k.thin} m={paint('#1c1e28', 0.8)} p={[0, 0.045, 0]} r={[Math.PI / 2 + 0.02, 0.42, 0]} s={[0.262, 0.256, 0.16]} />
        </group>
      );
    case 'moustache':
      return (
        <group position={[0, -0.074, 0.244]}>
          {[-1, 1].map((d) => (
            <M key={d} g={k.whisker} m={paint('#4a2c1c', 0.85)} r={[0, d * 0.25, 0]} s={[d, 1.15, 1]} />
          ))}
        </group>
      );
    case 'clown':
      return <M g={k.ball} m={paint('#f2281f', 0.18)} p={[0, -0.038, 0.262]} s={0.04} />;
    default:
      return (
        <group>
          {[-1, 1].map((d) => (
            <mesh key={d} position={[d * 0.089, 0.006, 0.222]} rotation={[0, d * 0.28, d * 0.12]} scale={[1.32, 0.98, 0.6]} material={paint('#7a35c9', 0.4)}>
              <torusGeometry args={[0.06, 0.02, 10, 36]} />
            </mesh>
          ))}
          <M g={k.box} m={paint('#7a35c9', 0.4)} p={[0, 0.01, 0.24]} s={[0.034, 0.038, 0.014]} />
          <M g={k.thin} m={paint('#7a35c9', 0.6)} p={[0, 0.012, 0]} r={[Math.PI / 2, 0, 0]} s={[0.252, 0.246, 0.2]} />
          <M g={k.star} m={paint('#ffd83d', 0.3, 0.3)} p={[0.182, 0.052, 0.202]} r={[0, 0.7, 0.2]} s={0.026} />
        </group>
      );
  }
}

export function Backwear({ id, tint }: { id: AvatarBackpackId; tint: string }) {
  const wings = useRef<THREE.Group>(null);
  const flame = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    wings.current?.children.forEach((w, i) => (w.rotation.y = (i % 2 ? 1 : -1) * (0.32 + Math.sin(t * 14 + (i > 1 ? 0.7 : 0)) * 0.16)));
    if (flame.current) flame.current.scale.y = 0.1 + Math.abs(Math.sin(t * 17)) * 0.05;
  });
  if (!['turtle', 'guitar', 'fairy', 'basket', 'rocket', 'kite'].includes(id)) return null;
  const k = kit();
  switch (id) {
    case 'turtle':
      return (
        <group position={[0, 1.05, -0.17]} rotation-x={-Math.PI / 2}>
          <mesh geometry={k.shell} material={paint('#4c9a4a', 0.7)} scale={[1.02, 1.05, 1.24]} castShadow dispose={null} />
          <M g={k.ring} m={paint('#e8c98a', 0.7)} r={[Math.PI / 2, 0, 0]} s={[0.236, 0.29, 0.32]} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <M key={i} g={k.ball} m={paint(i % 2 ? '#6fbf5c' : '#7fce68', 0.65)} p={[Math.sin((i / 6) * 6.283) * 0.135, 0.12, Math.cos((i / 6) * 6.283) * 0.165]} s={[0.05, 0.025, 0.055]} />
          ))}
          <M g={k.ball} m={paint('#8ad974', 0.65)} p={[0, 0.17, 0]} s={[0.066, 0.025, 0.07]} />
        </group>
      );
    case 'guitar':
      return (
        <group position={[-0.01, 1.05, -0.2]} rotation={[0.03, Math.PI, -0.62]}>
          <M g={k.body} m={paint('#e3262f', 0.2)} p={[0, -0.06, 0]} />
          <M g={k.box} m={paint('#fff6e2', 0.4)} p={[0.03, -0.1, 0.04]} s={[0.14, 0.16, 0.008]} />
          <M g={k.box} m={paint('#c98f52', 0.5)} p={[0, 0.27, 0.03]} s={[0.044, 0.6, 0.026]} />
          <M g={k.box} m={paint('#e3262f', 0.25)} p={[0.012, 0.62, 0.028]} r={[0, 0, -0.16]} s={[0.075, 0.15, 0.028]} />
          {[-0.02, -0.11].map((y) => <M key={y} g={k.box} m={paint('#1f2129', 0.4)} p={[0, y - 0.03, 0.05]} s={[0.085, 0.025, 0.014]} />)}
          {[-0.012, 0, 0.012].map((x) => <M key={x} g={k.box} m={paint('#f2f4f8', 0.2, 0.8)} p={[x, 0.2, 0.052]} s={[0.003, 0.82, 0.003]} />)}
        </group>
      );
    case 'fairy':
      return (
        <group ref={wings} position={[0, 1.17, -0.14]}>
          {([[1, 0.42], [-1, 0.42], [1, -0.4], [-1, -0.4]] as const).map(([s, a], i) => (
            <group key={i}>
              <group rotation-z={s * a} scale={[s * (a > 0 ? 1.45 : 1.1), 1.5, 1]}>
                <M g={k.wing} m={glass('#7fe6ff', 0.72)} />
                <M g={k.wing} m={glass('#d79bff', 0.75)} p={[0.05, 0.004, -0.006]} s={[0.55, 0.55, 1]} />
              </group>
            </group>
          ))}
        </group>
      );
    case 'basket':
      return (
        <group position={[0, 1.02, -0.3]}>
          <M g={k.basket} m={paint('#c08a4b', 0.95)} s={[1.02, 1.1, 0.8]} />
          {[-0.12, -0.03, 0.06].map((y) => <M key={y} g={k.thin} m={paint('#96632c', 0.95)} p={[0, y, 0]} r={[Math.PI / 2, 0, 0]} s={[0.17 + (y + 0.12) * 0.2, 0.14 + (y + 0.12) * 0.16, 0.24]} />)}
          <M g={k.ball} m={paint('#e23c2e', 0.35)} p={[-0.08, 0.13, 0.02]} s={0.074} />
          <M g={k.ball} m={paint('#ff9d2a', 0.7)} p={[0.08, 0.13, 0.03]} s={[0.085, 0.07, 0.085]} />
          <M g={k.spike} m={paint('#ff7a1f', 0.7)} p={[0.02, 0.17, -0.06]} r={[2.8, 0, 0.3]} s={[0.036, 0.2, 0.036]} />
          {[-0.4, 0, 0.4].map((a) => <M key={a} g={k.ball} m={paint('#4fae44', 0.8)} p={[-0.02 + a * 0.12, 0.29, -0.09]} r={[0, 0, -a]} s={[0.018, 0.075, 0.01]} />)}
        </group>
      );
    case 'rocket':
      return (
        <group position={[0, 1.05, -0.28]}>
          <M g={k.nose} m={paint('#f7f8fb', 0.3)} s={[1.15, 1.1, 1.15]} />
          <M g={k.nose} m={paint('#e8372c', 0.35)} p={[0, 0.268, 0]} s={[0.74, 0.42, 0.74]} />
          <M g={k.rod} m={paint('#ffc93d', 0.3, 0.5)} p={[0, 0.1, -0.115]} r={[Math.PI / 2, 0, 0]} s={[0.058, 0.03, 0.058]} />
          <M g={k.ball} m={paint('#5fc8ff', 0.1, 0.2)} p={[0, 0.1, -0.128]} s={[0.044, 0.044, 0.016]} />
          {[0, 1, 2].map((i) => <M key={i} g={k.fin} m={paint('#e8372c', 0.35)} p={[Math.sin(i * 2.094 + Math.PI) * 0.15, -0.23, Math.cos(i * 2.094 + Math.PI) * 0.15]} r={[0, i * 2.094 + Math.PI / 2, 0]} s={[1.5, 1.7, 1]} />)}
          <mesh ref={flame} geometry={k.spike} material={paint('#ffb02e', 0.4, 0, 1.8)} position={[0, -0.33, 0]} rotation-x={Math.PI} scale={[0.06, 0.14, 0.06]} dispose={null} />
        </group>
      );
    default:
      return (
        <group position={[0, 1.18, -0.2]} rotation={[0.1, 0, 0.32]}>
          <M g={k.kite} m={paint('#ff5a3c', 0.6)} />
          <M g={k.box} m={paint('#ffd23d', 0.6)} p={[0, 0.12, -0.009]} s={[0.5, 0.05, 0.008]} />
          <M g={k.box} m={paint('#ffd23d', 0.6)} p={[0, 0.03, -0.009]} s={[0.05, 0.74, 0.008]} />
          {[0, 1, 2, 3].map((i) => <M key={i} g={k.earCat} m={paint(['#4fb8ff', '#ffd23d', '#8fe06a', '#ff8fc0'][i], 0.6)} p={[Math.sin(i * 1.4) * 0.05, -0.42 - i * 0.1, 0]} r={[0, 0, 1.57 + Math.sin(i * 2) * 0.4]} s={0.6} />)}
          <M g={k.ball} m={paint(tint, 0.6)} p={[0, 0.12, -0.015]} s={[0.035, 0.035, 0.012]} />
        </group>
      );
  }
}

/** Held in the right hand. The arm comes up by itself, see `hold` in the rig. */
export function Handheld({ id }: { id: HandId }) {
  const a = useRef<THREE.Group>(null);
  const cloth = useMemo(() => (id === 'flag' ? kit().flag.clone() : null), [id]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (a.current) {
      if (id === 'lantern' || id === 'watch') a.current.rotation.x = Math.sin(t * 2.4) * 0.14;
      if (id === 'balloon') a.current.rotation.set(Math.sin(t * 1.3) * 0.1 + 0.12, 0, Math.sin(t * 1.7) * 0.08 - 0.3);
      if (id === 'wand') a.current.rotation.z = t * 0.9;
    }
    if (cloth) {
      const p = cloth.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 17 - t * 6) * 0.1 * p.getX(i));
      p.needsUpdate = true;
      cloth.computeVertexNormals();
    }
  });
  if (id === 'none') return null;
  const k = kit(),
    wood = paint('#8a5a32', 0.8);
  // The fist is the origin and Y points to the sky
  const what = () => {
    switch (id) {
      case 'lantern':
        return (
          <group>
            <M g={k.rod} m={wood} p={[0, 0, 0.05]} r={[Math.PI / 2, 0, 0]} s={[0.013, 0.26, 0.013]} />
            <group position={[0, -0.01, 0.16]} ref={a}>
              <M g={k.thin} m={paint('#c98f35', 0.35, 0.8)} p={[0, -0.045, 0]} s={0.05} />
              <M g={k.spike} m={paint('#c98f35', 0.35, 0.8)} p={[0, -0.12, 0]} s={[0.085, 0.06, 0.085]} />
              <M g={k.rod} m={paint('#ffdf7a', 0.3, 0, 1.7)} p={[0, -0.21, 0]} s={[0.052, 0.12, 0.052]} />
              {[0, 1, 2, 3].map((i) => <M key={i} g={k.box} m={paint('#c98f35', 0.35, 0.8)} p={[Math.sin(i * 1.571 + 0.78) * 0.064, -0.21, Math.cos(i * 1.571 + 0.78) * 0.064]} s={[0.011, 0.13, 0.011]} />)}
              <M g={k.rod} m={paint('#c98f35', 0.35, 0.8)} p={[0, -0.284, 0]} s={[0.075, 0.022, 0.075]} />
            </group>
          </group>
        );
      case 'watch': {
        const gold = paint('#e3ae44', 0.25, 0.85);
        return (
          <group>
            <M g={k.thin} m={gold} p={[0, 0, 0.03]} r={[Math.PI / 2, 0, 0]} s={0.03} />
            <group ref={a} position={[0, -0.02, 0.05]}>
              {Array.from({ length: 9 }, (_, i) => <M key={i} g={k.thin} m={gold} p={[0, -0.012 - i * 0.017, 0]} r={[0, i % 2 ? Math.PI / 2 : 0, 0]} s={0.011} />)}
              <M g={k.thin} m={gold} p={[0, -0.178, 0]} s={0.02} />
              <group position={[0, -0.262, 0]} rotation-x={Math.PI / 2}>
                <M g={k.rod} m={gold} s={[0.076, 0.032, 0.076]} />
                <M g={k.rod} m={paint('#fff8e6', 0.4)} p={[0, 0.004, 0]} s={[0.064, 0.032, 0.064]} />
                {Array.from({ length: 12 }, (_, i) => <M key={i} g={k.box} m={paint('#2a2f3a', 0.6)} p={[Math.sin(i * 0.5236) * 0.052, 0.021, Math.cos(i * 0.5236) * 0.052]} r={[0, i * 0.5236, 0]} s={[0.005, 0.002, i % 3 ? 0.009 : 0.016]} />)}
                <M g={k.box} m={paint('#2a2f3a', 0.6)} p={[0.011, 0.023, -0.014]} r={[0, -0.66, 0]} s={[0.006, 0.002, 0.036]} />
                <M g={k.box} m={paint('#c0392b', 0.6)} p={[-0.014, 0.024, -0.016]} r={[0, 0.72, 0]} s={[0.0045, 0.002, 0.046]} />
              </group>
            </group>
          </group>
        );
      }
      case 'spyglass':
        return (
          <group rotation={[0.35, 0, 0]}>
            <M g={k.rod} m={paint('#8a2f2a', 0.6)} p={[0, 0.02, 0.1]} r={[Math.PI / 2, 0, 0]} s={[0.034, 0.2, 0.034]} />
            <M g={k.rod} m={paint('#5a3424', 0.5)} p={[0, 0.02, -0.06]} r={[Math.PI / 2, 0, 0]} s={[0.026, 0.14, 0.026]} />
            {[[-0.13, 0.031], [0.005, 0.037], [0.1, 0.037], [0.2, 0.041]].map(([z, r]) => <M key={z} g={k.rod} m={paint('#e3ae44', 0.25, 0.85)} p={[0, 0.02, z]} r={[Math.PI / 2, 0, 0]} s={[r, 0.018, r]} />)}
            <M g={k.rod} m={paint('#9fd6ee', 0.08, 0.1)} p={[0, 0.02, 0.207]} r={[Math.PI / 2, 0, 0]} s={[0.034, 0.008, 0.034]} />
          </group>
        );
      case 'balloon':
        return (
          <group ref={a}>
            <M g={k.rod} m={paint('#fff', 0.8)} p={[0, 0.4, 0]} s={[0.0035, 0.8, 0.0035]} />
            <M g={k.ball} m={paint('#ff4f6d', 0.12)} p={[0, 0.98, 0]} s={[0.17, 0.205, 0.17]} />
            <M g={k.ball} m={paint('#ffd7e0', 0.1, 0, 0.4)} p={[0.07, 1.06, 0.12]} s={[0.024, 0.04, 0.014]} />
            <M g={k.spike} m={paint('#ff4f6d', 0.3)} p={[0, 0.775, 0]} s={[0.025, 0.035, 0.025]} />
          </group>
        );
      case 'wand':
        return (
          <group rotation-x={0.35}>
            <M g={k.rod} m={paint('#5b3fb8', 0.35)} p={[0, 0.13, 0]} s={[0.012, 0.38, 0.012]} />
            <group ref={a} position={[0, 0.38, 0]}>
              <M g={k.star} m={paint('#ffe25a', 0.25, 0.2, 0.9)} s={0.085} />
            </group>
          </group>
        );
      case 'flag':
        return (
          <group rotation-x={0.12}>
            <M g={k.rod} m={wood} p={[0, 0.26, 0]} s={[0.011, 0.74, 0.011]} />
            <M g={k.ball} m={paint('#ffc93d', 0.3, 0.6)} p={[0, 0.64, 0]} s={0.022} />
            <mesh geometry={cloth!} material={paint('#2ea873', 0.7)} position={[0.008, 0.51, 0]} dispose={null} />
          </group>
        );
      case 'bouquet':
        return (
          <group rotation-x={0.3}>
            <M g={k.spike} m={paint('#fff0c9', 0.8)} p={[0, 0.04, 0]} r={[Math.PI, 0, 0]} s={[0.09, 0.24, 0.09]} />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const r = i ? 0.068 : 0,
                q = (i / 6) * 6.283;
              return (
                <group key={i} position={[Math.sin(q) * r, 0.18 + (i ? 0 : 0.035), Math.cos(q) * r]}>
                  <M g={k.ball} m={paint(['#ff5f8f', '#ffffff', '#ffb52e', '#b98cff'][i % 4], 0.7)} s={[0.046, 0.034, 0.046]} />
                  <M g={k.ball} m={paint('#ffd83d', 0.7)} p={[0, 0.03, 0]} s={0.014} />
                </group>
              );
            })}
            {[0.5, 2.6, 4.7].map((q) => <M key={q} g={k.ball} m={paint('#4a9a3e', 0.8)} p={[Math.sin(q) * 0.095, 0.14, Math.cos(q) * 0.095]} r={[0, q, 0.5]} s={[0.05, 0.012, 0.03]} />)}
          </group>
        );
      default:
        return (
          <group rotation-x={0.3}>
            <M g={k.rod} m={wood} p={[0, 0.03, 0]} s={[0.016, 0.2, 0.016]} />
            <M g={k.ring} m={paint('#d9a93a', 0.25, 0.8)} p={[0, 0.235, 0]} s={0.1} />
            <M g={k.lens} m={glass('#c9f1ff', 0.45)} p={[0, 0.235, 0]} s={0.098} />
          </group>
        );
    }
  };
  return (
    <group position={[0.004, -0.3, 0.012]} rotation-x={1.32}>
      {what()}
    </group>
  );
}

export const shoeLook: Record<ShoesId, [color: string, rough: number, metal: number, glow: number]> = {
  none: ['#6b4630', 0.52, 0.05, 0],
  red: ['#d92f2a', 0.4, 0.05, 0],
  wellies: ['#ffc61f', 0.16, 0.05, 0],
  light: ['#35d9ff', 0.25, 0.2, 0.85],
  winged: ['#fff6e2', 0.5, 0.05, 0],
  gold: ['#f0b52a', 0.22, 0.85, 0.12],
  sneakers: ['#f7f5ef', 0.5, 0.02, 0],
  runners: ['#e23b2e', 0.48, 0.02, 0],
  skate: ['#23262f', 0.75, 0.02, 0],
  espartinak: ['#fbf8f0', 0.9, 0, 0],
  bare: ['#6b4630', 0.5, 0, 0],
};
/** The shape of each pair. What is not here is a boot. */
export const shoeShape: Partial<Record<ShoesId, Feet>> = { sneakers: 'sneaker', runners: 'sneaker', skate: 'sneaker', espartinak: 'espartina', bare: 'bare' };
export function Ankle({ id, side }: { id: ShoesId; side: 1 | -1 }) {
  if (id !== 'winged') return null;
  const k = kit();
  return (
    <group position={[side * 0.075, 0.08, -0.03]} rotation={[0.2, side * -1.15, 0]}>
      {[0, 1, 2].map((i) => <M key={i} g={k.feather} m={paint('#ffffff', 0.7)} p={[0, i * 0.03, 0]} r={[0, 0, 0.25 + i * 0.28]} s={[side * (1.9 - i * 0.25), 1.8, 1]} />)}
    </group>
  );
}

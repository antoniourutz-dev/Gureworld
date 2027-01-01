import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { onField } from '../ball/field';
import type { SceneId } from '../types/world';
import { inQuarter, isQuarter, square } from '../quarter/plan';
import { friends } from '../systems/Atlas';
import { Scattered } from '../engine/Economy';
type Shape = 'block' | 'stone' | 'spire' | 'drum' | 'glint' | 'ring' | 'shadow';
type Part = { matrix: T.Matrix4; color: string };
const PI = Math.PI,
  TAU = 2 * PI;
const amber = '#ffc656',
  parchment = '#fff2ca',
  sea = '#2ec7cf',
  rose = '#ff7096',
  blue = '#25539f',
  bark = '#542f35';
const gems = [sea, amber, rose, '#89cd60', '#906aff'];

// Keep the skyline outside the walkable disc. All detailing shares seven draw calls.
function landscape(id: SceneId, low: boolean, count: number) {
  const groups: Record<Shape, Part[]> = {
    block: [],
    stone: [],
    spire: [],
    drum: [],
    glint: [],
    ring: [],
    shadow: [],
  };
  const obj = new T.Object3D();
  let seed = 69273;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function add(
    kind: Shape,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rz = 0,
    rx = 0,
    ry = 0,
  ) {
    // The bridge and the square beyond it are built by the quarter itself.
    if (z < -18.5 && inQuarter(id, x, z, Math.min(5, Math.max(w, d) * 0.7))) return;
    obj.position.set(x, y, z);
    obj.rotation.set(rx, ry, rz);
    obj.scale.set(w, h, d);
    obj.updateMatrix();
    groups[kind].push({ matrix: obj.matrix.clone(), color: c });
  }
  function shade(x: number, z: number, r: number) {
    add('shadow', '#ffffff', x, 0.067, z, r, 0.001, r * 0.77);
  }
  const green = id === 'natura',
    forest = green || id === 'bira',
    history = id === 'historia',
    keys = id === 'doinu',
    space = id === 'zientzia',
    math = id === 'ku',
    arcade = id === 'arcade';
  const garden = ['#115448', '#317b43', '#98c64c', '#4f9d38', '#8ac957'];
  const leaves = green ? garden : ['#10283a', '#124244', '#1f755a', '#328362', '#43ad8b'];
  const blossom = green ? ['#ffd462', '#ff8288', '#fff5db', '#e39beb'] : ['#ffc55d', '#79ebd3', '#ffe782'];
  function bush(x: number, z: number, r: number) {
    if (id !== 'etxea' && onField(id, x, z, 0.6)) return;
    shade(x, z, r * 3.1);
    for (let j = 0; j < 6; j++) {
      const a = (j * TAU) / 6;
      add(
        'stone',
        leaves[j % 5],
        x + r * 0.6 * Math.sin(a),
        r * 0.34,
        z + r * 0.6 * Math.cos(a),
        r * 0.58,
        r * (0.5 + random() * 0.38),
        r * 0.62,
        0.3 * a,
      );
      if (j % 2 === 0)
        add(
          'stone',
          blossom[Math.floor(random() * blossom.length)],
          x + r * 0.68 * Math.sin(a),
          r * 1.04,
          z + r * 0.68 * Math.cos(a),
          r * 0.236,
          r * 0.239,
          r * 0.236,
          a,
        );
    }
  }
  function pine(x: number, z: number, h: number) {
    add('drum', bark, x, h * 0.26, z, h * 0.045, h * 0.53, h * 0.05);
    for (let j = 0; j < 3; j++) {
      const r = h * (0.268 - 0.043 * j);
      add('spire', leaves[j + 1], x, h * (0.45 + 0.19 * j), z, r, h * 0.57, r, 0, 0, x + j);
    }
  }
  if (id === 'etxea') {
    // Framed collection gallery, woven rug, reading lamps and books.
    add('block', bark, 0, 2.7, -5.56, 6.6, 2.2, 0.22);
    add('block', '#124752', 0, 2.7, -5.41, 6.29, 1.93, 0.11);
    for (let j = 0; j < 6; j++) {
      const x = (j - 2.5) * 0.995;
      add('ring', j < count ? amber : '#5b8892', x, 2.8, -5.26, 0.39, 0.39, 0.42);
      add(
        j < count ? 'glint' : 'stone',
        j < count ? friends[j].color : '#375667',
        x,
        2.8,
        -5.24,
        0.235,
        0.29,
        0.12,
        0.12,
      );
      add('block', parchment, x, 2.22, -5.26, 0.32, 0.052, 0.04);
    }
    for (const s of [-1, 1]) {
      add('block', bark, s * 5, 1.61, -5.41, 2.16, 3.22, 0.55);
      for (let j = 0; j < 4; j++) {
        for (let k = 0; k < 8; k++)
          add(
            'block',
            gems[(k + j) % 5],
            s * 5 + 0.23 * (k - 3.5),
            0.44 + j * 0.744,
            -5.1,
            0.19,
            0.4 + 0.25 * random(),
            0.39,
          );
        add('block', '#96573a', s * 5, 0.112 + j * 0.744, -5.04, 2.19, 0.1, 0.61);
      }
      for (let j = -9; j <= 9; j++)
        add('block', parchment, j * 0.26, 0.044, s * 1.84 + 0.4, 0.12, 0.028, 0.16, 0, 0, PI / 4);
      add('drum', bark, s * 4.9, 3.98, -2, 0.026, 1.68, 0.026);
      add('glint', '#ffdc91', s * 4.9, 3.12, -2, 0.38, 0.45, 0.38);
      bush(s * 5, -3, 0.74);
    }
    return groups;
  }
  if (id === 'exterior') return groups;
  // The skyline goes round both squares.
  for (let j = 0; j < (isQuarter(id) ? 88 : 44); j++) {
    const far = j > 43,
      a = (j * TAU) / 44;
    const h = 7 + random() * 15,
      r = (far ? 40 : 36) + random() * 14,
      x = r * Math.cos(a) + (far ? square.x : 0),
      z = r * Math.sin(a) + (far ? square.z : 0);
    if (isQuarter(id) && (far ? Math.hypot(x, z) < 33 : inQuarter(id, x, z, 9))) continue;
    if (forest || history) {
      add(
        'spire',
        forest ? leaves[j % 3] : ['#894237', '#c26f4c', '#d48b5c'][j % 3],
        x,
        h * 0.26 - 3,
        z,
        9,
        h,
        9,
        0,
        0,
        a,
      );
      if (forest && !far) pine(x * 0.73, z * 0.73, 6 + random() * 12);
    }
    if (math || keys) {
      const y = 2 + 5 * Math.sin(j * 1.8);
      for (let k = -1; k <= 1; k++)
        add(
          'stone',
          keys ? '#ffd3ac' : '#f1faff',
          x + 2.6 * k,
          y - Math.abs(k) * 1.5,
          z,
          4.7,
          2 + 1.5 * random(),
          4.4,
        );
    }
    if (arcade || space) {
      const height = h * (space ? 0.54 : 1);
      add('block', arcade ? '#2a194f' : '#152856', x, height * 0.5 - 2, z, 4.2, height, 3, 0, 0, -a);
      add('block', arcade ? '#703181' : '#266695', x, height - 2, z, 3.6, 0.65, 2.6);
      for (let k = 0; k < (low ? 3 : 7); k++)
        add('glint', gems[(j * 2 + k) % 5], x * 0.962, random() * height - 1.6, z * 0.962, 0.18, 0.12, 0.18);
      add('glint', arcade ? rose : sea, x, height - 1, z, 0.16, 0.18, 0.16);
    }
  }
  if (forest) {
    for (let j = 0; j < 24; j++) {
      const a = (TAU * (j + 0.5)) / 24,
        r = 17 + random() * 4,
        x = Math.sin(a) * r,
        z = Math.cos(a) * r;
      if ((Math.abs(x) < 4 && z > 0) || onField(id, x, z, 1.4)) continue;
      const h = 4 + random() * 6;
      if (j % 2) pine(x, z, h);
      else {
        add('drum', bark, x, h * 0.35, z, 0.47, h * 0.75, 0.47, 0.045);
        for (let k = 0; k < 7; k++) {
          const b = (TAU * k) / 7;
          add(
            'stone',
            leaves[k % 5],
            x + Math.cos(b) * 1.57,
            h * 0.75 + Math.sin(k * 2),
            z + Math.sin(b) * 1.57,
            2.32,
            2.1,
            2.32,
            b,
          );
        }
      }
      shade(x, z, 7);
      bush(x * 0.89, z * 0.89, 1.08);
    }
    for (let j = 0; j < (low ? 22 : 47); j++) {
      const a = TAU * random(),
        r = 5 + random() * 11,
        x = r * Math.sin(a),
        z = r * Math.cos(a);
      if (Math.abs(x) < 3.2 || Math.abs(z) < 1.9) continue;
      bush(x, z, 0.32 + random() * 0.63);
    }
    for (const s of [-1, 1]) {
      for (let k = 0; k < 12; k++) {
        const x = s * (2.5 + 0.6 * random()),
          z = k * 0.78 - 10;
        bush(x, z, 0.32 + 0.15 * random());
      }
      for (let k = 0; k < 9; k++) bush(s * (1.9 + random() * 0.47), k * 0.61 + 6.6, 0.23 + random() * 0.22);
      for (let j = 0; j < 5; j++) {
        const x = s * (4.6 + j * 0.27 + 0.55 * Math.sin(j * 2.7 + s)),
          z = 5.7 + j * 0.85,
          sz = 0.68 + 0.54 * random();
        add('drum', parchment, x, 0.24 * sz, z, 0.135 * sz, 0.48 * sz, 0.135 * sz);
        add('stone', green ? '#f4523b' : '#9e7ae4', x, 0.5 * sz, z, 0.4 * sz, 0.25 * sz, 0.4 * sz);
        add('glint', '#ffe6ab', x, 0.63 * sz, z + 0.244 * sz, 0.068 * sz, 0.066 * sz, 0.074 * sz);
      }
      if (!green) {
        for (let j = 0; j < 5; j++) {
          const x = s * (3.68 + 0.54 * j),
            z = -6 - j * 0.9;
          add('drum', bark, x, 2, z, 0.17, 4, 0.17);
          add('glint', '#ffbc47', x, 3.27, z, 0.31, 0.52, 0.31);
          add('spire', '#854a38', x, 3.85, z, 0.51, 0.42, 0.51);
        }
      }
    }
    if (!green) {
      for (let j = -12; j <= 12; j++) {
        const y = 6.4 + j * j * 0.018;
        add('block', bark, j * 0.75, y, -8, 0.81, 0.045, 0.059, j * 0.047);
        if (j % 2 === 0) {
          add('drum', bark, j * 0.75, y - 0.34, -8, 0.024, 0.72, 0.024);
          add('glint', j % 4 ? '#ffcd72' : '#89ffe1', j * 0.75, y - 0.85, -8, 0.21, 0.35, 0.21);
        }
      }
    }
  }
  if (history) {
    for (let j = 0; j < 32; j++) {
      const a = (j * TAU) / 32,
        x = Math.cos(a) * 25,
        z = Math.sin(a) * 25,
        h = 7 + random() * 3;
      add('block', '#b46d46', x, h * 0.46, z, 5, h, 0.92, 0, 0, PI / 2 - a);
      for (let k = -1; k < 2; k++)
        add(
          'block',
          '#e49b62',
          x + Math.sin(a) * k * 1.6,
          h * 0.96,
          z - Math.cos(a) * k * 1.6,
          0.97,
          0.99,
          1.08,
          0,
          0,
          PI / 2 - a,
        );
      if (j % 4 === 0) {
        add('drum', '#e59859', x, 5.3, z, 2.23, 11, 2.23);
        add('spire', '#873336', x, 13.2, z, 2.84, 5.11, 2.84);
        add('block', '#fa6953', x + 0.74, 16.35, z, 1.56, 1, 0.08);
        add('drum', bark, x, 15.98, z, 0.06, 2.46, 0.06);
      }
    }
  }
  if (math || keys || history || space) {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 6; j++) {
        const x = s * (4.6 + j * 2.7),
          z = -12.3 - j * 0.9,
          h = 6.5 + (j % 3) * 1.32;
        if (history || math) {
          const c = history ? '#efd092' : '#85b9eb';
          add('drum', c, x, h * 0.5, z, 0.47, h, 0.47);
          for (const y of [0.26, h - 0.25])
            add('block', history ? '#db995b' : blue, x, y, z, 1.49, 0.55, 1.49);
          add('drum', amber, x, h - 0.75, z, 0.55, 0.15, 0.55);
          add('block', history ? '#b53934' : blue, x, h - 1.65, z + 0.55, 0.84, 2.42, 0.09);
          add('block', amber, x, h - 2, z + 0.62, 0.44, 0.44, 0.08, PI / 4);
          add('spire', history ? '#b54229' : sea, x, h + 0.91, z, 0.84, 1.92, 0.84);
          if (math) add('ring', amber, x, h + 1, z, 1.38, 1.38, 0.8, 0, 0.26, 0.18 * s);
        }
        if (space) {
          const r = s * (7 + j * 3);
          add('drum', '#23405e', r, h * 0.5, -16, 0.34, h, 0.34);
          add('drum', sea, r, h - 0.3, -16, 0.39, 0.47, 0.39);
          add('ring', '#7ee0ff', r, h, -16, 1.59, 1.59, 1, 0.12, s * 0.48, 0);
          add('glint', sea, r, h, -16, 0.53, 0.53, 0.53);
        }
      }
      if (keys) {
        for (let j = 0; j < 14; j++) {
          const h = 4 + Math.sin(0.55 * j) * 2.1 + j * 0.42,
            x = s * (4 + j * 0.79),
            z = -14 - Math.cos(j * 0.33) * 2.1;
          add('drum', j % 2 ? amber : '#c17335', x, h * 0.5, z, 0.37, h, 0.37);
          add('drum', '#73353b', x, h - 0.24, z, 0.41, 0.19, 0.41);
          add('block', bark, x, h - 1, z + 0.355, 0.42, 0.57, 0.046);
          add('drum', '#fadb82', x, 1.28, z, 0.39, 0.16, 0.39);
        }
      }
      const accent = math ? blue : history ? '#ac4932' : keys ? '#933957' : '#194374';
      const trim = space ? sea : amber;
      for (let j = 0; j < 25; j++) {
        const z = j - 12;
        add('block', accent, s * 2.04, 0.074, z, 0.25, 0.054, 0.94);
        add('block', trim, s * 2.25, 0.075, z, 0.06, 0.053, 0.96);
        if (j % 3 === 0) add('block', trim, s * 2.56, 0.075, z, 0.3, 0.04, 0.3, 0, 0, PI / 4);
      }
      // Planters frame the way in and the main stage. The floor between stays free to play.
      for (let j = 0; j < 2; j++) {
        const x = s * (j ? 4.4 : 5),
          z = j ? -10 : 14.4;
        add('drum', accent, x, 0.264, z, 0.64, 0.54, 0.64);
        add('drum', trim, x, 0.54, z, 0.65, 0.1, 0.65);
        if (history) pine(x, z, 2.89);
        else if (keys) {
          add('drum', bark, x, 1.12, z, 0.051, 1.35, 0.052);
          add('glint', '#ffe094', x, 1.78, z, 0.26, 0.38, 0.26);
        } else {
          for (let k = -1; k <= 1; k++)
            add(
              'spire',
              gems[(j + k + 6) % 5],
              x + k * 0.28,
              0.87,
              z,
              0.26,
              k === 0 ? 1.86 : 1.04,
              0.26,
              k * -0.36,
            );
        }
        shade(x, z, 2.63);
      }
    }
  }
  if (arcade) {
    for (let j = -16; j <= 16; j++) {
      add('block', '#6b398f', j, 0.033, 0, 0.025, 0.02, 27);
      add('block', '#393590', 0, 0.033, j, 27, 0.02, 0.025);
    }
  }
  return groups;
}
/** A soft, uneven mound for bushes, crowns and boulders: darker underneath, lighter on top. */
const mound = (detail: number) => {
  const g = new T.IcosahedronGeometry(1, detail);
  const p = g.attributes.position,
    c = new Float32Array(p.count * 3),
    v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const n = Math.sin(v.x * 5.1 + 1) * Math.sin(v.y * 4.7 + 2) * Math.sin(v.z * 5.3) * 0.17 + Math.sin(v.x * 11 + v.y * 9) * Math.sin(v.z * 12 - v.y * 7) * 0.05;
    p.setXYZ(i, v.x * (1 + n), v.y * (1 + n), v.z * (1 + n));
    const k = 0.62 + 0.42 * T.MathUtils.smoothstep(v.y, -0.8, 0.9) + n * 0.9;
    c.set([k, k, k], i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  // Shared directions keep the surface smooth across faces.
  const flat = g.clone();
  flat.computeVertexNormals();
  const sum = new Map<string, T.Vector3>();
  const key = (i: number) => [p.getX(i), p.getY(i), p.getZ(i)].map((x) => x.toFixed(3)).join();
  for (let i = 0; i < p.count; i++) {
    const k = key(i);
    if (!sum.has(k)) sum.set(k, new T.Vector3());
    sum.get(k)!.add(v.fromBufferAttribute(flat.attributes.normal, i));
  }
  for (let i = 0; i < p.count; i++) {
    const n = sum.get(key(i))!;
    v.copy(n).normalize();
    g.attributes.normal.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
};
const lump = mound(5);
/** The same shape with fewer faces, for crowns and flower beds on modest devices. */
export const softLump = mound(3);
/** The same lump with a quarter of the triangles, for devices that need them. */
export const lightLump = mound(1);
/** Distances for a lump one metre wide: a great crown keeps its shape for longer than a small bush. */
const lumps = [
  { shape: lump, reach: 8 },
  { shape: softLump, reach: 20 },
  { shape: lightLump, reach: Infinity },
];
function Layer({ shape, items, shadow }: { shape: Shape; items: Part[]; shadow: T.Texture }) {
  const ref = useRef<T.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!,
      color = new T.Color();
    items.forEach((v, j) => {
      mesh.setMatrixAt(j, v.matrix);
      mesh.setColorAt(j, color.set(v.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} receiveShadow={shape !== 'shadow'}>
      {shape === 'block' ? (
        <boxGeometry />
      ) : shape === 'drum' ? (
        <cylinderGeometry args={[1, 1, 1, 12]} />
      ) : shape === 'spire' ? (
        <coneGeometry args={[1, 1, 8]} />
      ) : shape === 'shadow' ? (
        <circleGeometry
          args={[1, 18]}
          onUpdate={(g) => {
            if (!g.userData.flat) {
              g.rotateX(-PI / 2);
              g.userData.flat = true;
            }
          }}
        />
      ) : shape === 'ring' ? (
        <torusGeometry args={[1, 0.072, 6, 24]} />
      ) : shape === 'stone' ? (
        <primitive object={lump} attach="geometry" dispose={null} />
      ) : (
        <sphereGeometry args={[1, 10, 8]} />
      )}
      {shape === 'shadow' ? (
        <meshBasicMaterial transparent map={shadow} opacity={0.8} depthWrite={false} />
      ) : shape === 'glint' ? (
        <meshBasicMaterial toneMapped={false} />
      ) : (
        <meshStandardMaterial roughness={0.73} flatShading={shape === 'spire'} vertexColors={shape === 'stone'} />
      )}
    </instancedMesh>
  );
}
export function LivingWorld({
  scene,
  low,
  shadow,
  count,
}: {
  scene: SceneId;
  low: boolean;
  shadow: T.Texture;
  count: number;
}) {
  const parts = useMemo(() => landscape(scene, low, count), [scene, low, count]);
  return (
    <group name="landscape">
      {(Object.keys(parts) as Shape[]).map((k) =>
        k === 'stone' && parts[k].length ? (
          <Scattered key={k} spots={parts[k]} tiers={lumps} bySize>
            <meshStandardMaterial roughness={0.73} vertexColors />
          </Scattered>
        ) : parts[k].length ? <Layer key={k} shape={k} items={parts[k]} shadow={shadow} /> : null,
      )}
      {scene !== 'etxea' && <Wanderers key={scene} scene={scene} />}
    </group>
  );
}
function Wanderers({ scene }: { scene: SceneId }) {
  const band = useRef<T.Group>(null),
    orbit = scene === 'zientzia' || scene === 'arcade',
    music = scene === 'doinu',
    math = scene === 'ku';
  const colors = scene === 'bira' ? ['#ffe390', '#ffa659', '#77ffee'] : gems;
  const birds = scene === 'historia' || scene === 'exterior';
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useFrame(({ clock }) => {
    const t = reduced ? 0 : clock.elapsedTime;
    band.current!.children.forEach((o, j) => {
      const a = j * 2.4 + t * (orbit ? 0.16 : 0.26),
        r = orbit ? 17 + j * 0.48 : birds ? 15 : 7 + 3 * Math.sin(j);
      const y = orbit
        ? 6 + Math.sin(a * 2) * 2
        : birds
          ? 7.2 + j * 0.21
          : music || math
            ? 2 + j * 0.57
            : 1.43;
      o.position.set(Math.sin(a) * r, y + 0.55 * Math.sin(a * 5), Math.cos(a) * r);
      o.rotation.y = math ? t * 0.7 + j : birds || orbit ? a + PI / 2 : -a;
      o.rotation.z = 0.14 * Math.sin(t * 2 + j);
      if (!music && !orbit && !math)
        o.children.forEach(
          (wing, k) => (wing.rotation.z = (k ? 1 : -1) * (0.39 + Math.sin(t * (birds ? 5 : 12) + j) * 0.63)),
        );
    });
  });
  return (
    <group ref={band}>
      {Array.from({ length: orbit ? 5 : 9 }, (_, j) => (
        <group key={j}>
          {orbit ? (
            <>
              <mesh>
                <boxGeometry args={[1.1, 0.86, 0.93]} />
                <meshStandardMaterial color="#dbe4ff" />
              </mesh>
              {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 1.6, 0, 0]}>
                  <boxGeometry args={[1.91, 0.1, 1.4]} />
                  <meshStandardMaterial color={scene === 'arcade' ? rose : blue} />
                </mesh>
              ))}
              <mesh position={[0, 0.55, 0]}>
                <sphereGeometry args={[0.21, 10, 8]} />
                <meshBasicMaterial color={sea} />
              </mesh>
            </>
          ) : music ? (
            <>
              <mesh scale={[1, 0.75, 0.66]}>
                <sphereGeometry args={[0.29, 14, 9]} />
                <meshStandardMaterial color={amber} />
              </mesh>
              <mesh position={[0.22, 0.43, 0]}>
                <boxGeometry args={[0.093, 0.94, 0.18]} />
                <meshStandardMaterial color={amber} />
              </mesh>
              <mesh position={[0.42, 0.78, 0]} rotation={[0, 0, -0.27]}>
                <boxGeometry args={[0.48, 0.21, 0.12]} />
                <meshStandardMaterial color={amber} />
              </mesh>
            </>
          ) : math ? (
            <mesh rotation={[0.5, 0, 0.3]}>
              <icosahedronGeometry args={[0.36, 0]} />
              <meshStandardMaterial color={colors[j % 5]} flatShading />
            </mesh>
          ) : (
            [-1, 1].map((s) => (
              <group key={s}>
                <mesh
                  position={[s * (birds ? 0.32 : 0.126), 0, 0]}
                  scale={birds ? [0.45, 0.065, 0.17] : [0.16, 0.045, 0.23]}
                >
                  <octahedronGeometry />
                  <meshStandardMaterial
                    color={birds ? '#f6efe3' : colors[j % colors.length]}
                    emissive={birds ? '#000000' : colors[j % colors.length]}
                    emissiveIntensity={0.42}
                  />
                </mesh>
              </group>
            ))
          )}
        </group>
      ))}
    </group>
  );
}

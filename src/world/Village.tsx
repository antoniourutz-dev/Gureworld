import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import type { WorldRuntimeState } from './RuntimeBridge';
import { concert, beatMs } from '../systems/WaterSong';
import { houses, lamps, trees } from './villagePlan';
import { lightLump, softLump } from './LivingWorld';
import { flowerHead } from './Nature';
import { Scattered } from '../engine/Economy';
import type { GraphicsQuality, SkyPreset } from '../types/world';

/** A flower seen from close by, and the eight faces that stand for it from further away. */
const petalled = flowerHead();
const bud = (() => {
  const g = new T.OctahedronGeometry(0.86, 0);
  // Its colour is the average of the petals, so that a flower bed does not change when somebody comes close.
  const c = petalled.attributes.color,
    sum = [0, 0, 0];
  for (let i = 0; i < c.count; i++) for (let k = 0; k < 3; k++) sum[k] += c.getComponent(i, k) / c.count;
  g.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: g.attributes.position.count * 3 }, (_, i) => sum[i % 3]), 3));
  return g;
})();
const flowers = [{ shape: petalled, reach: 17 }, { shape: bud, reach: Infinity }],
  shrubs = [{ shape: softLump, reach: 20 }, { shape: lightLump, reach: Infinity }];
type Part = { matrix: T.Matrix4; color: string };
type Shape = 'timber' | 'leaves' | 'blooms' | 'roof' | 'glow' | 'shade' | 'garden' | 'metal';
const PI = Math.PI;
const wood = '#472527',
  shell = '#fff1ca',
  gold = '#ffc44b';

// Batch the tiny architectural details by shape instead of issuing a draw per flower or beam.
function buildVillage(simple: boolean, leafy: boolean) {
  const parts: Record<Shape, Part[]> = {
    timber: [],
    leaves: [],
    blooms: [],
    roof: [],
    glow: [],
    shade: [],
    garden: [],
    metal: [],
  };
  const obj = new T.Object3D(),
    base = new T.Matrix4();
  let seed = 4077;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function add(
    group: Shape,
    color: string,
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
    obj.position.set(x, y, z);
    obj.rotation.set(rx, ry, rz);
    obj.scale.set(w, h, d);
    obj.updateMatrix();
    parts[group].push({ matrix: new T.Matrix4().multiplyMatrices(base, obj.matrix), color });
  }
  function box(c: string, x: number, y: number, z: number, w: number, h: number, d: number, rz = 0, rx = 0) {
    add('timber', c, x, y, z, w, h, d, rz, rx);
  }
  function shadow(x: number, z: number, w: number, d: number, height = 0.086) {
    add('shade', '#281f39', x, height, z, w, 1, d);
  }
  const flowers = ['#ff5961', '#ffbc16', '#fff8d5', '#fc5b95', '#9879fa'];
  for (const [index, [cx, cz, w, d, h, yaw, trim]] of houses.entries()) {
    base.makeRotationY(yaw).setPosition(cx, 0, cz);
    const front = d / 2,
      half = w / 2,
      height = w * 0.34;
    const facade = [shell, '#ffe9c2', '#f6cd9a', '#f6ebde'][index % 4];
    shadow(0, 0, w * 1.9, d * 1.9);
    box(facade, 0, h / 2 - 0.05, 0, w, h + 0.1, d);
    box('#a4927b', 0, 0.35, 0, w + 0.12, 0.7, d + 0.12);
    // Triangular gable and an overhanging two-pitch clay roof.
    add('roof', facade, 0, h, 0, w, height, d);
    for (const side of [-1, 1]) {
      const slope = -side * Math.atan(height / half);
      const length = Math.hypot(height, half);
      box('#9e3923', side * half * 0.52, h + height * 0.48 + 0.11, 0, length + 1.12, 0.28, d + 1.25, slope);
      box(wood, side * half * 0.52, h + height * 0.48 - 0.04, front + 0.62, length + 1.14, 0.24, 0.14, slope);
      box(trim, side * half, h * 0.5, 0, 0.24, h, d + 0.25);
      box(wood, side * half * 0.54, h * 0.5, front + 0.045, 0.14, h, 0.14);
      box('#b1a08b', side * (half + 0.02), 1.3, 0, 0.12, 1.9, d - 0.6);
      for (let i = 0; i < (simple ? 5 : 12); i++) {
        const t = i / (simple ? 5 : 12);
        box(
          i % 2 ? '#cd4d21' : '#dc6531',
          side * half * 1.15 * t,
          h + height * (1 - t * 1.15) + 0.29,
          0,
          0.13,
          0.09,
          d + 1.33,
          slope,
        );
      }
      box(wood, side * half * 0.23, h + height * 0.34, front + 0.07, 0.14, height * 0.64, 0.16, -side * 0.75);
    }
    for (const y of [2.83, h - 0.12]) box(trim, 0, y, 0, w + 0.22, 0.24, d + 0.24);
    for (const x of [-0.65, 0.65]) box(trim, x, 1.31, front + 0.15, 0.15, 2.65, 0.18);
    box(wood, 0, 1.28, front + 0.04, 1.25, 2.56, 0.14);
    box(trim, 0, 1.18, front + 0.14, 0.97, 2.3, 0.14);
    box(gold, 0.31, 1.12, front + 0.24, 0.12, 0.12, 0.09);
    box(wood, 0, h + height * 0.42, front + 0.09, 0.21, height * 0.83, 0.18);
    box('#b08668', -w * 0.24, h + height * 0.67, -1, 0.81, 2.8, 0.82);
    box('#773b2e', -w * 0.24, h + height * 0.67 + 1.4, -1, 1, 0.26, 1);
    for (const row of [0, 1]) {
      for (const side of [-1, 0, 1]) {
        if (!row && !side) continue;
        const x = side * w * 0.327,
          y = row ? (h + 2.85) / 2 : 1.55;
        box(wood, x, y, front + 0.12, 1.28, 1.66, 0.22);
        add('glow', '#ffcb71', x, y, front + 0.245, 1.01, 1.34, 0.045);
        box(wood, x, y, front + 0.28, 0.08, 1.39, 0.06);
        box(wood, x, y + 0.14, front + 0.28, 1.1, 0.09, 0.08);
        for (const s of [-1, 1]) box(trim, x + 0.83 * s, y, front + 0.15, 0.38, 1.55, 0.14);
        box('#784031', x, y - 0.83, front + 0.29, 1.54, 0.25, 0.49);
        add('leaves', '#3b7734', x, y - 0.64, front + 0.47, 0.77, 0.21, 0.23);
        for (let j = 0; j < (simple ? 4 : 9); j++)
          add(
            'blooms',
            flowers[(j + index) % 3],
            x - 0.68 + rand() * 1.36,
            y - 0.65 + rand() * 0.21,
            front + 0.64,
            0.104,
            0.11,
            0.11,
          );
      }
    }
    for (const side of [-1, 1]) {
      for (const z of [-1.4, 1.4]) {
        box(wood, side * (half + 0.04), h - 0.96, z, 0.21, 1.7, 1.35);
        add('glow', '#ffc779', side * (half + 0.16), h - 0.96, z, 0.05, 1.42, 1.11);
        box(wood, side * (half + 0.21), h - 0.96, z, 0.07, 1.44, 0.1);
      }
    }
    if (index % 2 === 0)
      for (let i = -4; i <= 4; i++)
        box(i % 2 ? trim : '#fff1cd', i * 0.36, 2.71, front + 0.73, 0.36, 0.13, 1.58, 0, 0.29);
    if (index === 1) {
      // Bell tower with a four-sided spire and clock facing the fountain.
      const y = h + 3.7;
      box('#f3c88a', 0, y - 0.45, 0, 3.8, 7.5, 3.8);
      for (const dy of [-1.42, 1.5, 3.36]) box(trim, 0, y + dy, 0, 4.24, 0.23, 4.24);
      for (const x of [-1, 0, 1]) box(wood, x, y + 2.4, 1.91, 0.54, 1.39, 0.14);
      add('metal', wood, 0, y, 1.96, 1.26, 0.19, 1.26, 0, PI / 2);
      add('metal', '#ffe4a0', 0, y, 2.08, 1.08, 0.12, 1.08, 0, PI / 2);
      box(wood, 0.23, y + 0.27, 2.17, 0.097, 0.78, 0.08, -0.7);
      box(wood, -0.23, y + 0.12, 2.19, 0.1, 0.56, 0.08, 1.07);
      for (let i = 0; i < 12; i++)
        box(wood, 0.91 * Math.cos((i * PI) / 6), y + 0.91 * Math.sin((i * PI) / 6), 2.16, 0.09, 0.09, 0.06);
      for (let k = 0; k < 12; k++)
        box('#285368', 0, y + 3.6 + k * 0.32, 0, 4.9 - k * 0.39, 0.36, 4.9 - k * 0.39);
      add('metal', gold, 0, y + 7.86, 0, 0.08, 1.7, 0.08);
      box('#df412e', 0.75, y + 8.23, 0, 1.5, 0.7, 0.08);
    }
  }
  base.identity();
  // Lime trees, warm light on the upper branches, low flower beds and contact shadows.
  for (const [i, [x, z, s, golden]] of trees.entries()) {
    add('metal', '#68402c', x, 1.94 * s, z, 0.34 * s, 3.88 * s, 0.34 * s);
    shadow(x - 0.7, z - 0.26, 8.1 * s, 6.2 * s);
    const summer = ['#255b32', '#348142', '#62a936', '#a2c83f'];
    const autumn = ['#9d3621', '#ce6121', '#ec9420', '#ffcf3d'];
    const palette = golden ? autumn : summer;
    for (let j = 0; j < (leafy ? 0 : simple ? 11 : 22); j++) {
      const a = j * 2.4,
        r = (1.34 + rand() * 0.6) * s;
      const tier = j % 4;
      const reach = (tier === 3 ? 0.62 : 1.84) * s * rand();
      add(
        'leaves',
        palette[tier],
        x + Math.sin(a) * reach,
        (3.56 + tier * 0.67 + rand() * 0.66) * s,
        z + Math.cos(a) * reach,
        r,
        r * 0.79,
        r,
        0.2 * rand(),
        0.1,
        a,
      );
    }
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6;
      const xx = x + Math.sin(a) * 0.95,
        zz = z + Math.cos(a) * 0.95;
      add('leaves', j % 2 ? '#46852d' : '#6da632', xx, 0.33, zz, 0.57, 0.45, 0.54);
      for (let k = 0; k < (simple ? 1 : 3); k++)
        add(
          'blooms',
          flowers[(i + j) % 5],
          xx + rand() * 0.52 - 0.26,
          0.64 + rand() * 0.26,
          zz + rand() * 0.7 - 0.35,
          0.129,
          0.15,
          0.13,
          (rand() - 0.5) * 0.9,
          (rand() - 0.5) * 0.9,
          rand() * 3,
        );
    }
  }
  shadow(0, 0, 9.3, 9.3);
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * 2 * PI;
    if (Math.min(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) < 0.52) continue;
    const x = Math.sin(a) * 3.58,
      z = Math.cos(a) * 3.58;
    add('leaves', i % 2 ? '#226043' : '#488c3a', x, 0.26, z, 0.47, 0.35, 0.47);
    for (let j = 0; j < 4; j++)
      add(
        'garden',
        flowers[(i + j) % 5],
        x + rand() * 0.58 - 0.29,
        0.54 + rand() * 0.26,
        z + rand() * 0.56 - 0.28,
        0.14,
        0.16,
        0.13,
        (rand() - 0.5) * 0.9,
        (rand() - 0.5) * 0.9,
        rand() * 3,
      );
  }
  // Lamps along the alleys and the bridge. The last chapter lights their glass.
  for (const [x, z] of lamps) {
    box(wood, x, 2.47, z, 0.62, 0.13, 0.62);
    box(wood, x, 3.15, z, 0.76, 0.14, 0.76);
    for (const a of [-0.24, 0.24])
      for (const b of [-0.24, 0.24]) box(wood, x + a, 2.8, z + b, 0.06, 0.64, 0.06);
  }
  return parts;
}

function Batch({
  kind,
  parts,
  shadow,
  evening,
  festival,
  light,
  out,
}: {
  /** Fewer triangles. */
  light: boolean;
  kind: Shape;
  parts: Part[];
  shadow: T.Texture;
  evening: boolean;
  festival: boolean;
  out: boolean;
}) {
  const ref = useRef<T.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!,
      color = new T.Color();
    parts.forEach(({ matrix, color: hex }, i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color.set(hex));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [parts]);
  const soft = kind === 'leaves' || kind === 'garden' || kind === 'blooms';
  const geom = useMemo(() => {
    switch (kind) {
      case 'roof': {
        const triangle = new T.Shape();
        triangle.moveTo(-0.5, 0);
        triangle.lineTo(0.5, 0);
        triangle.lineTo(0, 1);
        triangle.closePath();
        return new T.ExtrudeGeometry(triangle, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
      }
      case 'metal':
        return new T.CylinderGeometry(1, 1, 1, 14);
      case 'leaves':
        return (light ? lightLump : softLump).clone();
      case 'garden':
      case 'blooms':
        return light ? new T.SphereGeometry(1, 6, 4) : flowerHead();
      case 'shade':
        return new T.PlaneGeometry().rotateX(-PI / 2);
      default:
        return new T.BoxGeometry();
    }
  }, [kind, light]);
  useLayoutEffect(() => () => geom.dispose(), [geom]);
  return (
    <instancedMesh
      ref={ref}
      args={[geom, undefined, parts.length]}
      castShadow={kind === 'timber' || kind === 'leaves' || kind === 'roof'}
      receiveShadow={kind !== 'shade'}
    >
      {kind === 'shade' ? (
        <meshBasicMaterial transparent map={shadow} opacity={0.88} depthWrite={false} />
      ) : kind === 'glow' ? (
        <meshStandardMaterial
          color={!out && (evening || festival) ? '#ffcd79' : '#47627d'}
          emissive="#ff9e38"
          emissiveIntensity={!out && (evening || festival) ? 1.9 : 0.03}
        />
      ) : (
        <meshStandardMaterial roughness={0.89} flatShading={!soft} vertexColors={kind === 'leaves' || (!light && (kind === 'garden' || kind === 'blooms'))} side={kind === 'garden' || kind === 'blooms' ? T.DoubleSide : T.FrontSide} />
      )}
    </instancedMesh>
  );
}

export function Village({
  leafy,
  quality,
  sky,
  stage,
  shadow,
  out = false,
}: {
  /** No electricity: the lamps stay dark at night. */
  out?: boolean;
  /** Leaf cards draw the crowns, so skip the solid ones. */
  leafy: boolean;
  quality: GraphicsQuality;
  sky: SkyPreset;
  stage: number;
  shadow: T.Texture;
}) {
  const parts = useMemo(() => buildVillage(quality === 'low', leafy), [quality === 'low', leafy]);
  return (
    <group name="ibar-caserios">
      {(Object.keys(parts) as Shape[]).map((k) =>
        k === 'garden' && stage < 4 ? null : k === 'leaves' && leafy ? (
          <Scattered key={k} spots={parts.leaves} tiers={shrubs} castShadow>
            <meshStandardMaterial roughness={0.89} vertexColors />
          </Scattered>
        ) : (k === 'garden' || k === 'blooms') && leafy ? (
          <Scattered key={k} spots={parts[k]} tiers={flowers}>
            <meshStandardMaterial roughness={0.89} vertexColors side={T.DoubleSide} />
          </Scattered>
        ) : (
          <Batch
            key={k}
            kind={k}
            light={!leafy}
            parts={parts[k]}
            shadow={shadow}
            evening={sky === 'night' || sky === 'sunset'}
            festival={stage === 6}
            out={out}
          />
        ),
      )}
    </group>
  );
}

type RuntimeRef = React.MutableRefObject<WorldRuntimeState>;
export function FountainSong({ stage, runtimeRef }: { stage: number; runtimeRef: RuntimeRef }) {
  const arcs = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const a = (i * PI) / 4;
        const path = new T.CatmullRomCurve3(
          Array.from({ length: 15 }, (_, j) => {
            const t = j / 14,
              radius = 0.46 + 2.03 * t;
            return new T.Vector3(
              radius * Math.sin(a),
              2.08 + Math.sin(t * PI) * 0.91 - t * t * 1.19,
              radius * Math.cos(a),
            );
          }),
        );
        return new T.TubeGeometry(path, 24, 0.045, 5, false);
      }),
    [],
  );
  useLayoutEffect(() => () => arcs.forEach((g) => g.dispose()), [arcs]);
  const lanterns = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    if (lanterns.current)
      lanterns.current.children.forEach((lamp, i) => {
        const t = clock.elapsedTime;
        const a = i * 2.4 + t * 0.075,
          r = 5 + 1.6 * (i % 4);
        lamp.position.set(
          r * Math.cos(a),
          4.0 + (i % 6) + Math.sin(t + i) * 0.37 + Math.max(0, Math.sin(a)) * 3.8,
          r * Math.sin(a),
        );
        lamp.rotation.z = Math.sin(t * 0.89 + i) * 0.12;
      });
  });
  return (
    <>
      <mesh position={[0, 0.86, 0]}>
        <cylinderGeometry args={[2.8, 2.8, 0.045, 48]} />
        <meshStandardMaterial color="#0fa7b4" emissive="#00c8cd" emissiveIntensity={0.22} />
      </mesh>
      {[0.85, 2.11].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[PI / 2, 0, 0]}>
          <torusGeometry args={[i ? 1.22 : 2.91, 0.092, 8, 56]} />
          <meshStandardMaterial color="#d59040" metalness={0.48} roughness={0.4} />
        </mesh>
      ))}
      {arcs.map((g, i) => (
        <mesh key={i} geometry={g} visible={stage >= 3 || i % 2 === 0}>
          <meshStandardMaterial
            color="#83edff"
            transparent
            opacity={0.8}
            emissive={stage === 6 ? '#ffc837' : '#10c4ec'}
            emissiveIntensity={stage === 6 ? 1.6 : 0.58}
          />
        </mesh>
      ))}
      {stage === 6 && <SingingLights runtimeRef={runtimeRef} />}
      {stage === 6 && (
        <group ref={lanterns}>
          {Array.from({ length: 18 }, (_, i) => (
            <group key={i}>
              <mesh>
                <cylinderGeometry args={[0.21, 0.17, 0.48, 8]} />
                <meshBasicMaterial color={i % 3 ? '#ffcf55' : '#ff7851'} toneMapped={false} />
              </mesh>
              <mesh position={[0, -0.245, 0]}>
                <cylinderGeometry args={[0.18, 0.18, 0.07, 8]} />
                <meshStandardMaterial color="#732f22" />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </>
  );
}

// A single radial UV layout keeps the alternating courses continuous at the seam.
export function PlazaPaving() {
  const tile = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 1536;
    const ctx = c.getContext('2d')!;
    ctx.translate(768, 768);
    ctx.scale(1.5, 1.5);
    ctx.fillStyle = '#8c765f';
    ctx.fillRect(-512, -512, 1024, 1024);
    const tau = 2 * PI;
    const palette = ['#dcb88a', '#e4c69e', '#e9cda6', '#e7c296', '#edcba3', '#ddbf9a'];
    for (let i = 0; i < 32; i++) {
      const n = 8 * Math.max(1, Math.round((i + 0.5) * 0.51));
      for (let j = 0; j < n; j++) {
        const a = (tau * (j + (i % 2) * 0.5)) / n;
        ctx.beginPath();
        ctx.arc(0, 0, i * 16 + 8, a + 0.0014, a + tau / n - 0.0014);
        ctx.lineWidth = 15;
        ctx.strokeStyle = [7, 12, 25, 30].includes(i)
          ? '#386063'
          : [8, 24, 29].includes(i)
            ? '#bd7536'
            : palette[(i * 73 + j * 31 + (j % 7)) % 6];
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, i * 16 + 1.6, a + 0.002, a + tau / n - 0.002);
        ctx.strokeStyle = '#fff0ca99';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    for (let i = 0; i < 24; i++) {
      ctx.rotate(PI / 12);
      ctx.beginPath();
      ctx.moveTo(132, 0);
      ctx.lineTo(162, -12);
      ctx.lineTo(i % 3 === 0 ? 226 : 192, 0);
      ctx.lineTo(162, 12);
      ctx.closePath();
      ctx.fillStyle = '#286064';
      ctx.fill();
      ctx.strokeStyle = '#ffdd8e';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(146, 0);
      ctx.lineTo(162, -6);
      ctx.lineTo(176, 0);
      ctx.lineTo(162, 6);
      ctx.fillStyle = '#f6ba55';
      ctx.fill();
    }
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);
  useLayoutEffect(() => () => tile.dispose(), [tile]);
  return (
    <mesh position={[0, 0.082, 0]} rotation={[-PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[15.4, 96]} />
      <meshStandardMaterial map={tile} roughness={0.95} />
    </mesh>
  );
}

// Billboards stay readable as the camera travels around the square.
function SingingLights({ runtimeRef }: { runtimeRef: RuntimeRef }) {
  const ref = useRef<T.Group>(null);
  const notes = useRef<T.Group>(null);
  const sparks = useRef<T.Points>(null);
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const positions = useMemo(() => new Float32Array(360 * 3), []);
  const [star, note] = useMemo(
    () =>
      [false, true].map((music) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 128;
        const c = canvas.getContext('2d')!;
        const glow = c.createRadialGradient(64, 64, 0, 64, 64, 64);
        glow.addColorStop(0, music ? '#fff9acba' : '#ffffef');
        glow.addColorStop(0.21, music ? '#ffcd4388' : '#fff097e0');
        glow.addColorStop(1, '#ff912500');
        c.fillStyle = glow;
        c.fillRect(0, 0, 128, 128);
        c.fillStyle = '#fffdcd';
        c.beginPath();
        if (music) {
          c.ellipse(49, 87, 18, 12, -0.45, 0, PI * 2);
          c.fillRect(58, 25, 9, 61);
          c.moveTo(65, 25);
          c.bezierCurveTo(71, 43, 108, 38, 86, 75);
          c.bezierCurveTo(91, 53, 73, 55, 65, 46);
        } else {
          for (let j = 0; j < 8; j++) {
            const a = (j * PI) / 4,
              r = j % 2 ? 7 : 53;
            c.lineTo(64 + r * Math.cos(a), 64 + r * Math.sin(a));
          }
        }
        c.fill();
        const tex = new T.CanvasTexture(canvas);
        tex.colorSpace = T.SRGBColorSpace;
        return tex;
      }),
    [],
  );
  useLayoutEffect(
    () => () => {
      star.dispose();
      note.dispose();
    },
    [star, note],
  );
  useFrame(() => {
    const start = runtimeRef.current.festivalStart;
    if (!ref.current || !notes.current || !sparks.current) return;
    ref.current.visible = start !== null;
    if (start === null) return;
    const t = reduced ? 3 : (performance.now() - start - 240) / 1000;
    for (let i = 0; i < positions.length / 3; i++) {
      const u = (t * 0.21 + i * 0.618034 + 1) % 1;
      const a = i * 2.4 + t * 0.48 + u * 3.2;
      const r = 1 + u * 4 + Math.sin(i * 17) * 0.72;
      positions[3 * i] = Math.cos(a) * r;
      positions[3 * i + 1] = 1 + u * 7.9;
      positions[3 * i + 2] = Math.sin(a) * r;
    }
    sparks.current.geometry.attributes.position.needsUpdate = true;
    notes.current.children.forEach((s, i) => {
      const age = t - (i * beatMs) / 1000;
      s.visible = age >= 0 && age < 3.6;
      if (!s.visible) return;
      const a = i * 2.4 + age * 0.58;
      s.position.set(Math.sin(a) * age, 2.38 + age * (1.15 + concert[i] * 0.29), Math.cos(a) * age);
      s.scale.setScalar(Math.min(1, age * 4, 3.6 - age) * 1.25);
    });
  });
  return (
    <group ref={ref} visible={false}>
      <points ref={sparks} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          transparent
          map={star}
          size={0.29}
          blending={T.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </points>
      <group ref={notes}>
        {concert.map((_, i) => (
          <sprite key={i}>
            <spriteMaterial
              map={note}
              depthWrite={false}
              transparent
              toneMapped={false}
              rotation={Math.sin(i * 1.6) * 0.28}
            />
          </sprite>
        ))}
      </group>
    </group>
  );
}

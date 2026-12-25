import { createContext, useContext, useEffect, useMemo, useRef, type ComponentProps, type ReactNode } from 'react';
import { useFrame, type ThreeElements } from '@react-three/fiber';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { AppLanguage } from '../types/world';
import { Label as Tag, type GameProps } from '../grand/Kit';

export interface SceneProps {
  v: number[];
  /** Grows each time the machine is started. */
  run: number;
  lang: AppLanguage;
  rt: GameProps['rt'];
  /** Someone is at the controls. */
  open: boolean;
}
export type V3 = [number, number, number];

/** Only the machine at work shows its readings. */
export const Quiet = createContext(false);
export const Label = (p: ComponentProps<typeof Tag>) => (useContext(Quiet) ? null : <Tag {...p} />);

type Finish = 'matt' | 'satin' | 'metal' | 'glow' | 'glass' | 'flat';
const paints = new Map<string, T.Material>();
/** One material per colour and finish, shared by every machine. */
export function paint(color: string, finish: Finish = 'satin') {
  const key = color + finish;
  let m = paints.get(key);
  if (!m) {
    m =
      finish === 'flat'
        ? new T.MeshBasicMaterial({ color, toneMapped: false })
        : finish === 'glass'
          ? new T.MeshPhysicalMaterial({ color, roughness: 0.06, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide })
          : new T.MeshStandardMaterial({
              color,
              roughness: { matt: 0.9, satin: 0.42, metal: 0.26, glow: 0.4 }[finish],
              metalness: finish === 'metal' ? 0.32 : 0.02,
              emissive: finish === 'glow' ? color : '#000000',
              emissiveIntensity: finish === 'glow' ? 0.95 : 0,
            });
    paints.set(key, m);
  }
  return m;
}
const unit = {
  box: new RoundedBoxGeometry(1, 1, 1, 3, 0.05),
  brick: new RoundedBoxGeometry(1, 1, 1, 2, 0.12),
  ball: new T.SphereGeometry(0.5, 36, 24),
  rod: new T.CylinderGeometry(0.5, 0.5, 1, 32),
  cone: new T.ConeGeometry(0.5, 1, 32),
  disc: new T.CircleGeometry(0.5, 48),
};
type Shape = keyof typeof unit;
/** A primitive with a colour. Sizes are full width, height and depth. */
export function P({ is = 'box', c, f, s = 1, ...rest }: { is?: Shape; c: string; f?: Finish; s?: number | V3 } & Omit<ThreeElements['mesh'], 'scale' | 'geometry' | 'material'>) {
  const still = f === 'glass' || f === 'flat';
  return <mesh {...rest} geometry={unit[is]} material={paint(c, f)} scale={s} castShadow={!still} receiveShadow={!still} dispose={null} />;
}
/** A bar from one point to another. */
export function Bar({ a, b, w = 0.1, c, f }: { a: V3; b: V3; w?: number; c: string; f?: Finish }) {
  const { at, q, len } = useMemo(() => {
    const p = new T.Vector3(...a),
      d = new T.Vector3(...b).sub(p);
    return { at: p.clone().addScaledVector(d, 0.5), len: d.length(), q: new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()) };
  }, [...a, ...b]);
  return <mesh position={at} quaternion={q} scale={[w, Math.max(0.001, len), w]} geometry={unit.rod} material={paint(c, f)} castShadow dispose={null} />;
}
/** Travels smoothly to wherever it is told to be. */
export function Move({ p, r, s, k = 6, children, from }: { p?: V3; r?: V3; s?: number | V3; k?: number; children?: ReactNode; from?: V3 }) {
  const g = useRef<T.Group>(null);
  const born = useRef(false);
  useFrame((_, raw) => {
    const o = g.current!,
      dt = Math.min(raw, 0.05),
      z: V3 = typeof s === 'number' ? [s, s, s] : (s ?? [1, 1, 1]),
      e = born.current ? 1 - Math.exp(-k * dt) : from ? 0 : 1;
    if (!born.current && from) o.position.set(...from);
    born.current = true;
    if (p) o.position.set(o.position.x + (p[0] - o.position.x) * e, o.position.y + (p[1] - o.position.y) * e, o.position.z + (p[2] - o.position.z) * e);
    if (r) o.rotation.set(o.rotation.x + (r[0] - o.rotation.x) * e, o.rotation.y + (r[1] - o.rotation.y) * e, o.rotation.z + (r[2] - o.rotation.z) * e);
    if (s !== undefined) {
      o.scale.set(o.scale.x + (z[0] - o.scale.x) * e, o.scale.y + (z[1] - o.scale.y) * e, o.scale.z + (z[2] - o.scale.z) * e);
      o.visible = Math.min(o.scale.x, o.scale.y, o.scale.z) > 0.004;
    }
  });
  return <group ref={g}>{children}</group>;
}
/** A number that glides to its target. Read `.current` inside a frame. */
export function useGlide(target: number, k = 5) {
  const now = useRef(target);
  useFrame((_, raw) => void (now.current += (target - now.current) * (1 - Math.exp(-k * Math.min(raw, 0.05)))));
  return now;
}
/** Turns forever. */
export function Spin({ speed = 0.5, axis = 'y', children }: { speed?: number; axis?: 'x' | 'y' | 'z'; children: ReactNode }) {
  const g = useRef<T.Group>(null);
  useFrame((_, dt) => void (g.current!.rotation[axis] += Math.min(dt, 0.05) * speed));
  return <group ref={g}>{children}</group>;
}
/** Many copies of one shape, placed in one go. */
export function Many({ is = 'ball', n, c, f, at, tick }: { is?: Shape; n: number; c: string; f?: Finish; at: (i: number, o: T.Object3D, tint: T.Color, t: number) => void; tick?: boolean }) {
  const ref = useRef<T.InstancedMesh>(null);
  const tools = useMemo(() => ({ o: new T.Object3D(), c: new T.Color() }), []);
  const lay = (t: number) => {
    const m = ref.current;
    if (!m) return;
    for (let i = 0; i < n; i++) {
      tools.o.position.set(0, 0, 0);
      tools.o.rotation.set(0, 0, 0);
      tools.o.scale.setScalar(1);
      tools.c.set('#ffffff');
      at(i, tools.o, tools.c, t);
      tools.o.updateMatrix();
      m.setMatrixAt(i, tools.o.matrix);
      m.setColorAt(i, tools.c);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  };
  useEffect(() => lay(0));
  useFrame(({ clock }) => void (tick && lay(clock.elapsedTime)));
  return <instancedMesh key={n} ref={ref} args={[unit[is], paint(c, f), n]} castShadow={f !== 'flat'} receiveShadow={f !== 'flat'} frustumCulled={false} dispose={null} />;
}
/** A flat sign that stays where it is put. */
export function Plate({ text, w = 3, h = 0.8, bg = '#17324b', fg = '#ffffff', ...rest }: { text: string; w?: number; h?: number; bg?: string; fg?: string } & ThreeElements['group']) {
  const map = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = Math.round((1024 * h) / w);
    const g = c.getContext('2d')!;
    if (bg !== 'none') {
      g.fillStyle = bg;
      g.fillRect(0, 0, c.width, c.height);
    }
    let size = c.height * 0.62;
    const font = (n: number) => `700 ${n}px Fredoka, Nunito, system-ui, sans-serif`;
    g.font = font(size);
    const wide = g.measureText(text).width;
    if (wide > 930) size *= 930 / wide;
    g.font = font(size);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = fg;
    g.fillText(text, 512, c.height * 0.53);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [text, w, h, bg, fg]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <group {...rest}>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={map} transparent={bg === 'none'} toneMapped={false} />
      </mesh>
    </group>
  );
}
/** Runs something when a value changes, but not when it appears. */
export function useChange(deps: unknown[], f: () => void) {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else f();
  }, deps);
}

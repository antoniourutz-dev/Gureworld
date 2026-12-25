import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { P, Many, paint, type V3 } from '../saber/parts';

/** Puffs that rise, grow and fade. */
export function Smoke({ at = [0, 0, 0], n = 14, c = '#59606a', rise = 3.4, size = 0.5, lean = 0.5, speed = 0.4 }: { at?: V3; n?: number; c?: string; rise?: number; size?: number; lean?: number; speed?: number }) {
  if (n <= 0) return null;
  return (
    <group position={at}>
      <Many n={n} c={c} f="matt" tick at={(i, o, _, t) => {
        const k = (t * speed + i / n) % 1;
        o.position.set(Math.sin(i * 2.4 + k * 3) * 0.16 * size * 2 + k * lean, k * rise, Math.cos(i * 1.7 + k * 2) * 0.16 * size * 2);
        o.scale.setScalar(size * (0.35 + k * 1.15) * Math.min(1, (1 - k) * 4));
      }} />
    </group>
  );
}
/** Drops or sparks running along a line, again and again. */
export function Flow({ path, n = 16, c, size = 0.12, speed = 1, f = 'glow' }: { path: V3[]; n?: number; c: string; size?: number; speed?: number; f?: 'glow' | 'satin' }) {
  const curve = useMemo(() => new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)), false, 'centripetal'), [JSON.stringify(path)]);
  const at = useMemo(() => new T.Vector3(), []);
  const run = useRef(0);
  useFrame((_, dt) => void (run.current += Math.min(dt, 0.05) * speed));
  return (
    <Many n={n} c={c} f={f} tick at={(i, o) => {
      const k = (((run.current + i / n) % 1) + 1) % 1;
      curve.getPointAt(k, at);
      o.position.copy(at);
      o.scale.setScalar(size);
    }} />
  );
}
/** Something that turns at a speed that can change. */
export function Turn({ speed, axis = 'z', children, ...rest }: { speed: number; axis?: 'x' | 'y' | 'z'; children: React.ReactNode; position?: V3 }) {
  const g = useRef<T.Group>(null),
    now = useRef(0);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    now.current += (speed - now.current) * (1 - Math.exp(-2.5 * dt));
    g.current!.rotation[axis] += now.current * dt;
  });
  return (
    <group {...rest}>
      <group ref={g}>{children}</group>
    </group>
  );
}
/** A house whose windows light up. */
export function House({ lit, c = '#fff4dd', roof = '#c2502f', w = 1, h = 0.8, d = 0.9, ...rest }: { lit: boolean; c?: string; roof?: string; w?: number; h?: number; d?: number; position?: V3; 'rotation-y'?: number }) {
  return (
    <group {...rest}>
      <P c={c} f="matt" s={[w, h, d]} position-y={h / 2} />
      <mesh position-y={h + 0.2} rotation-y={Math.PI / 4} scale={[w * 0.86, 0.45, d * 0.86]} material={paint(roof, 'matt')} castShadow>
        <coneGeometry args={[0.92, 1, 4]} />
      </mesh>
      {[-0.24, 0.24].map((x) => (
        <P key={x} c={lit ? '#ffd35a' : '#4b5b70'} f={lit ? 'glow' : 'satin'} s={[0.2 * w, 0.26, 0.05]} position={[x * w, h * 0.55, d / 2 + 0.01]} />
      ))}
    </group>
  );
}
/** A bulb that is as bright as it is told. */
export function Bulb({ on, ...rest }: { on: number; position?: V3 }) {
  const m = useMemo(() => new T.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffc93d', roughness: 0.3 }), []);
  useFrame((_, dt) => void (m.emissiveIntensity += (on * 2.6 - m.emissiveIntensity) * Math.min(1, dt * 6)));
  return (
    <group {...rest}>
      <mesh material={m}>
        <sphereGeometry args={[0.42, 28, 20]} />
      </mesh>
      <P is="rod" c="#9aa7b4" f="metal" s={[0.36, 0.34, 0.36]} position-y={-0.5} />
    </group>
  );
}

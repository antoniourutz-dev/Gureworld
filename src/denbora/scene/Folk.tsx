import { useRef, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { animate, type Act, type Motion } from '../../figure/rig';
import { HeroBody, useHeroMats, useHeroRig, type Look } from '../../world/HeroBody';

type Hold = readonly [number, number, number, number?, number?, number?];
export interface Scene1 {
  act?: Act;
  /** Where the body goes from its place, in its own space. */
  x?: number;
  z?: number;
  yaw?: number;
  L?: Hold;
  R?: Hold;
  more?: Partial<Motion>;
}
/** Somebody busy in the background. `play` says what the hands do at each moment, and what they hold follows them. */
export function Actor({ look, at, yaw, tall = 1.08, play, left, right, seed = 1, far = 34 }: { look: Look; at: readonly [number, number, number?]; yaw: number; tall?: number; play: (t: number) => Scene1; left?: ReactNode; right?: ReactNode; seed?: number; far?: number }) {
  const mats = useHeroMats(look),
    rig = useHeroRig(),
    root = useRef<T.Group>(null),
    L = useRef<T.Group>(null),
    R = useRef<T.Group>(null),
    was = useRef({ x: 0, z: 0 });
  useFrame(({ clock, camera }, raw) => {
    const g = root.current!,
      t = clock.elapsedTime,
      dt = Math.max(0.001, Math.min(raw, 0.05)),
      s = play(t),
      a = yaw + (s.yaw ?? 0);
    const x = at[0] + Math.sin(a) * (s.z ?? 0) + Math.cos(a) * (s.x ?? 0),
      z = at[1] + Math.cos(a) * (s.z ?? 0) - Math.sin(a) * (s.x ?? 0),
      speed = Math.min(3, Math.hypot(x - was.current.x, z - was.current.z) / dt);
    was.current = { x, z };
    g.position.set(x, at[2] ?? 0, z);
    g.rotation.y = a;
    g.visible = Math.hypot(camera.position.x - x, camera.position.z - z) < far;
    if (!g.visible) return;
    const hands = s.L || s.R ? { L: s.L && ([s.L[0], s.L[1], s.L[2]] as const), R: s.R && ([s.R[0], s.R[1], s.R[2]] as const) } : undefined;
    animate(rig, { speed: s.x || s.z ? speed : 0, grounded: true, vy: 0, turn: 0, land: 0, push: 0, act: s.act ?? 'none', lookY: 0, lookX: 0, vx: 0, vz: 0, yaw: a, seed, hands, across: 0.5, ...s.more }, dt, t);
    for (const [q, h] of [[L.current, s.L], [R.current, s.R]] as const) if (q && h) { q.position.set(h[0], h[1], h[2]); q.rotation.set(h[3] ?? 0, h[4] ?? 0, h[5] ?? 0); }
  });
  return (
    <group ref={root}>
      <group scale={tall}>
        <HeroBody avatar={look} mats={mats} rig={rig} scarf={false} gear={false} />
        {left && <group ref={L}>{left}</group>}
        {right && <group ref={R}>{right}</group>}
      </group>
    </group>
  );
}
const headShape = new T.SphereGeometry(0.15, 10, 8).translate(0, 0.52, 0);
/** A crowd that rises in waves, for the price of two meshes. */
export function Crowd({ seats, low }: { seats: (i: number) => readonly [number, number, number, number] | null; low: boolean }) {
  const bodies = useRef<T.InstancedMesh>(null),
    heads = useRef<T.InstancedMesh>(null),
    time = useRef({ value: 0 }),
    n = low ? 420 : 1100,
    ready = useRef(false);
  const shake = (m: T.MeshStandardMaterial | null) => {
    if (!m || m.userData.done) return;
    m.userData.done = true;
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = time.current;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat who = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.11; transformed.y += 0.34 * pow(max(0.0, sin(uT * 1.5 + who)), 6.0) + 0.03 * sin(uT * 5.0 + who * 40.0);');
    };
  };
  useFrame(({ clock }) => {
    time.current.value = clock.elapsedTime;
    if (ready.current) return;
    ready.current = true;
    const o = new T.Object3D(),
      c = new T.Color();
    let k = 0;
    for (let i = 0; i < n; i++) {
      const s = seats(i / n);
      if (!s) continue;
      const q = Math.abs(Math.sin(i * 91.7)) % 1;
      o.position.set(s[0], s[1] + 0.3, s[2]);
      o.rotation.y = s[3];
      o.scale.setScalar(0.92 + q * 0.16);
      o.updateMatrix();
      bodies.current!.setMatrixAt(k, o.matrix);
      bodies.current!.setColorAt(k, c.set(['#f2e9d6', '#e9dcc0', '#f6f1e6', '#c9583f', '#d9a441', '#6f8fa8', '#e6d3b4', '#8a5a86'][Math.floor(q * 8)]));
      heads.current!.setMatrixAt(k, o.matrix);
      heads.current!.setColorAt(k, c.set(['#d9a37c', '#e6b892', '#a86f4a', '#c98f66'][i % 4]));
      k++;
    }
    for (const m of [bodies.current!, heads.current!]) ((m.count = k), (m.instanceMatrix.needsUpdate = true), m.computeBoundingSphere());
  });
  return (
    <>
      <instancedMesh ref={bodies} args={[undefined, undefined, n]}>
        <capsuleGeometry args={[0.2, 0.42, 4, 8]} />
        <meshStandardMaterial ref={shake} roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, n]}>
        <primitive object={headShape} attach="geometry" dispose={null} />
        <meshStandardMaterial ref={shake} roughness={0.8} />
      </instancedMesh>
    </>
  );
}

let soft: T.CanvasTexture | null = null;
/** A round blur, for smoke and mist. */
export const puff = () => {
  if (soft) return soft;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!,
    q = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  q.addColorStop(0, '#ffffffd0');
  q.addColorStop(0.45, '#ffffff70');
  q.addColorStop(1, '#ffffff00');
  g.fillStyle = q;
  g.fillRect(0, 0, 128, 128);
  return (soft = new T.CanvasTexture(c));
};

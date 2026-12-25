import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { AudioManager } from '../systems/AudioManager';
import { groundHeightAt } from '../systems/CollisionSystem';
import type { WorldRuntimeState } from './RuntimeBridge';
import { clearance, trails } from './villagePlan';

type Rt = RefObject<WorldRuntimeState>;
const pastures: [number, number][] = [
  [-38, 26],
  [-41, 29],
  [-35, 24],
  [38, -28],
  [41, -31],
  [-24, -44],
  [98, -20],
  [12, 70],
  [-60, 14],
  [38, 22],
];

/**
 * Latxa sheep graze on the meadows. They look up as you come close, hop when you run past,
 * and follow you for a while if you wave at them.
 */
export function Flock({ rt }: { rt: Rt }) {
  const root = useRef<T.Group>(null);
  const mats = useMemo(
    () => ({
      wool: new T.MeshStandardMaterial({ color: '#e9dfca', roughness: 1, flatShading: true }),
      face: new T.MeshStandardMaterial({ color: '#3a3230', roughness: 0.8 }),
      eye: new T.MeshBasicMaterial({ color: '#ffffff' }),
      bell: new T.MeshStandardMaterial({ color: '#f2b632', metalness: 0.5, roughness: 0.35 }),
      heart: new T.MeshBasicMaterial({ color: '#ff5d86' }),
    }),
    [],
  );
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);
  const heart = useMemo(() => {
    const s = new T.Shape();
    s.moveTo(0, -0.2);
    s.bezierCurveTo(-0.42, 0.1, -0.18, 0.38, 0, 0.16);
    s.bezierCurveTo(0.18, 0.38, 0.42, 0.1, 0, -0.2);
    return new T.ShapeGeometry(s);
  }, []);
  useEffect(() => () => heart.dispose(), [heart]);
  const herd = useRef(pastures.map(([x, z], i) => ({ x, z, yaw: i * 1.7, hop: 0, fond: 0, rest: 0, walk: 0 })));
  useFrame(({ clock }, raw) => {
    const r = rt.current;
    if (!r || !root.current) return;
    const dt = Math.min(raw, 0.05),
      t = clock.elapsedTime;
    herd.current.forEach((s, i) => {
      const g = root.current!.children[i];
      const dx = r.playerPos.x - s.x,
        dz = r.playerPos.z - s.z,
        d = Math.hypot(dx, dz);
      s.rest -= dt;
      s.fond = Math.max(0, s.fond - dt);
      if (r.emoteTimer > 0 && d < 10 && s.fond < 1) {
        s.fond = 14;
        s.hop = 1;
        AudioManager.playBaa(0.9 + (i % 4) * 0.12);
      } else if (d < 2.6 && r.isMoving && s.rest <= 0) {
        s.rest = 4;
        s.hop = 1;
        AudioManager.playBaa(0.9 + (i % 4) * 0.12);
      }
      let go = 0,
        aim = s.yaw;
      if (s.fond > 0) {
        aim = Math.atan2(dx, dz);
        if (d > 2.6 + (i % 3) * 0.7) go = Math.min(5.4, 1.4 + d * 0.5);
      } else if (d < 7) aim = Math.atan2(dx, dz);
      else {
        const home = Math.hypot(pastures[i][0] - s.x, pastures[i][1] - s.z);
        if (home > 5) {
          aim = Math.atan2(pastures[i][0] - s.x, pastures[i][1] - s.z);
          go = 2;
        } else if (Math.sin(t * 0.23 + i * 2.1) > 0.55) {
          aim = s.yaw + Math.sin(t * 0.4 + i) * dt * 2;
          go = 0.55;
        }
      }
      s.yaw += Math.atan2(Math.sin(aim - s.yaw), Math.cos(aim - s.yaw)) * (1 - Math.exp(-dt * 4));
      const nx = s.x + Math.sin(s.yaw) * go * dt,
        nz = s.z + Math.cos(s.yaw) * go * dt;
      // Trails are fine to cross. Walls and water are not.
      if (go && clearance(nx, nz, trails.map((q) => q.id)) > 0.5 && groundHeightAt(nx, nz) > -0.12) {
        s.x = nx;
        s.z = nz;
        s.walk += go * dt * 5;
      }
      s.hop = Math.max(0, s.hop - dt * 2.1);
      g.position.set(s.x, groundHeightAt(s.x, s.z) + Math.sin(s.hop * Math.PI) * 0.55 + Math.abs(Math.sin(s.walk)) * 0.06, s.z);
      g.rotation.y = s.yaw;
      const head = g.children[1],
        love = g.children[2];
      const graze = d > 7 && !go && Math.sin(t * 0.5 + i * 1.3) > -0.2;
      head.rotation.x = T.MathUtils.damp(head.rotation.x, graze ? 0.95 + Math.sin(t * 5 + i) * 0.06 : 0, 5, dt);
      love.visible = s.fond > 0;
      love.position.y = 1.75 + Math.sin(t * 4 + i) * 0.1;
      love.rotation.y = -s.yaw + r.cameraYaw;
      for (let k = 0; k < 4; k++) g.children[3 + k].rotation.x = Math.sin(s.walk + (k % 3 ? Math.PI : 0)) * (go ? 0.5 : 0);
    });
  });
  return (
    <group ref={root}>
      {pastures.map((_, i) => (
        <group key={i} scale={i === 2 || i === 4 ? 0.68 : 1}>
          <group>
            {[
              [0, 0.72, 0, 0.44],
              [0, 0.76, -0.32, 0.36],
              [0, 0.78, 0.28, 0.35],
              [0.2, 0.84, -0.1, 0.32],
              [-0.2, 0.84, 0.08, 0.32],
              [0, 0.98, -0.05, 0.31],
            ].map(([x, y, z, s], j) => (
              <mesh key={j} position={[x, y, z]} material={mats.wool} castShadow>
                <icosahedronGeometry args={[s, 1]} />
              </mesh>
            ))}
          </group>
          <group position={[0, 0.9, 0.52]}>
            <mesh material={mats.face} position={[0, 0.02, 0.17]} scale={[0.78, 0.92, 1.25]} castShadow>
              <sphereGeometry args={[0.2, 14, 10]} />
            </mesh>
            <mesh material={mats.wool} position={[0, 0.19, 0.02]}>
              <icosahedronGeometry args={[0.18, 1]} />
            </mesh>
            {[-1, 1].map((s) => (
              <group key={s}>
                <mesh material={mats.eye} position={[s * 0.11, 0.08, 0.32]}>
                  <sphereGeometry args={[0.038, 8, 6]} />
                </mesh>
                <mesh material={mats.face} position={[s * 0.115, 0.08, 0.35]}>
                  <sphereGeometry args={[0.018, 6, 6]} />
                </mesh>
                <mesh material={mats.face} position={[s * 0.23, 0.06, 0.08]} rotation-z={s * -0.5} scale={[1.5, 0.55, 0.8]}>
                  <sphereGeometry args={[0.08, 8, 6]} />
                </mesh>
              </group>
            ))}
            <mesh material={mats.bell} position={[0, -0.2, 0.06]}>
              <coneGeometry args={[0.08, 0.13, 10]} />
            </mesh>
          </group>
          <mesh geometry={heart} material={mats.heart} visible={false} />
          {[
            [-0.17, 0.27],
            [0.17, 0.27],
            [-0.17, -0.27],
            [0.17, -0.27],
          ].map(([x, z], j) => (
            <group key={j} position={[x, 0.46, z]}>
              <mesh material={mats.face} position={[0, -0.22, 0]} castShadow>
                <cylinderGeometry args={[0.055, 0.05, 0.46, 7]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

const sparks = trails.flatMap((t) => {
  const dx = t.to[0] - t.from[0],
    dz = t.to[1] - t.from[1],
    len = Math.hypot(dx, dz);
  const n = Math.max(2, Math.floor((len - 1) / 2.7));
  return Array.from({ length: n }, (_, i) => {
    const k = (i + 0.7) / n;
    return { trail: t.id as string, color: t.color as string, x: t.from[0] + dx * k, z: t.from[1] + dz * k };
  });
});

/**
 * A line of sparks runs along each trail. Notes climb a pentatonic scale while you keep the chain going,
 * so following a trail plays a tune. A finished trail stays empty until the next day.
 */
export function Sparks({ rt, done, onTrail }: { rt: Rt; done: string[]; onTrail: (id: string) => void }) {
  const ref = useRef<T.InstancedMesh>(null);
  const got = useRef(new Set<number>());
  const chain = useRef({ n: 0, at: 0 });
  const o = useMemo(() => new T.Object3D(), []);
  const finish = useRef(onTrail);
  finish.current = onTrail;
  useLayoutEffect(() => {
    const c = new T.Color();
    sparks.forEach((s, i) => ref.current!.setColorAt(i, c.set(s.color).lerp(new T.Color('#fff2a8'), 0.22).multiplyScalar(1.9)));
    ref.current!.instanceColor!.needsUpdate = true;
  }, []);
  useFrame(({ clock }) => {
    const r = rt.current;
    if (!r || !ref.current) return;
    const t = clock.elapsedTime;
    sparks.forEach((s, i) => {
      const gone = got.current.has(i) || done.includes(s.trail);
      if (!gone && !r.controlsLocked) {
        const dx = r.playerPos.x - s.x,
          dz = r.playerPos.z - s.z;
        if (dx * dx + dz * dz < 1.45 && r.playerPos.y < 2) {
          got.current.add(i);
          const c = chain.current;
          c.n = t - c.at < 1.6 ? c.n + 1 : 0;
          c.at = t;
          const step = [0, 2, 4, 7, 9][c.n % 5] + 12 * Math.min(2, Math.floor(c.n / 5));
          AudioManager.playPianoNote(392 * 2 ** (step / 12), 0.5, 0.26, 'crystal');
          r.fxQueue.push({ x: s.x, y: 1, z: s.z, color: s.color, kind: 'jump' });
          if (sparks.every((q, j) => q.trail !== s.trail || got.current.has(j))) finish.current(s.trail);
        }
      }
      o.position.set(s.x, gone ? -50 : 0.85 + Math.sin(t * 2.6 + i * 0.7) * 0.12, s.z);
      o.rotation.set(0, t * 1.8 + i * 0.4, 0);
      o.scale.set(0.2, 0.31, 0.2);
      o.updateMatrix();
      ref.current!.setMatrixAt(i, o.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, sparks.length]} frustumCulled={false}>
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}

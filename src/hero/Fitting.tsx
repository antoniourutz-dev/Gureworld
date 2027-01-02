import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { AvatarCustomization } from '../types/world';
import type { Shelf } from '../systems/closet';
import { animate } from '../figure/rig';
import { HeroBody, useHeroMats, useHeroRig } from '../world/HeroBody';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { StepTrail } from '../world/StepTrail';

/** What the camera looks at for each shelf: height, how many metres fit, and the turn of the body. */
const frames: Record<Shelf | 'home', [y: number, tall: number, turn: number]> = {
  hat: [1.86, 1.35, 0.3],
  face: [1.72, 1.05, 0.12],
  hair: [1.7, 1.35, 0.55],
  extra: [1.35, 2.3, 0.35],
  jacket: [1.15, 1.7, 0.25],
  outfit: [1.06, 2.5, 0.35],
  legs: [0.55, 1.45, 0.45],
  back: [1.25, 2.1, 2.6],
  hand: [1.25, 2.6, -0.45],
  shoes: [0.45, 1.3, 0.6],
  trail: [1, 3.1, 1.3],
  ride: [1, 2.7, 0.9],
  home: [1.05, 2.6, 0.3],
};
export type Frame = [y: number, tall: number, turn: number, side?: number];
export function Model({ avatar, shelf, spin, still, frame }: { avatar: AvatarCustomization; shelf: Shelf | 'home'; spin: React.RefObject<number>; still?: boolean; frame?: Frame }) {
  const mats = useHeroMats(avatar),
    rig = useHeroRig(),
    root = useRef<THREE.Group>(null),
    path = useRef<THREE.Group>(null);
  const rt = useRef({ playerPos: new THREE.Vector3() } as WorldRuntimeState);
  const { camera, size } = useThree();
  const now = useRef({ y: 0, tall: 0, turn: 0, on: false });
  const tried = useRef(9);
  const look = JSON.stringify(avatar);
  useEffect(() => void (tried.current = 0), [look]);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      t = still ? 1.2 : clock.elapsedTime,
      [y, tall, turn] = frame ?? frames[shelf],
      n = now.current,
      k = n.on && !still ? 1 - Math.exp(-7 * dt) : 1;
    n.on = true;
    n.y += (y - n.y) * k;
    n.tall += (tall - n.tall) * k;
    n.turn += (turn - n.turn) * k;
    tried.current += dt;
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = 24;
    const fit = Math.max(n.tall, (n.tall * 0.72 * size.height) / size.width);
    const h = n.y * (avatar.height ?? 1),
      side = frame?.[3] ?? (shelf === 'trail' ? -0.42 : 0);
    cam.position.set(side, h + 0.08, fit / (2 * Math.tan((cam.fov * Math.PI) / 360)));
    cam.lookAt(side, h, 0);
    cam.updateProjectionMatrix();
    root.current!.rotation.y = n.turn + spin.current + (still ? 0 : Math.sin(t * 0.7) * 0.16);
    const run = shelf === 'trail' ? 6.4 : 0;
    animate(rig, { speed: run, grounded: true, vy: 0, turn: 0, land: 0, push: 0, act: !still && tried.current < 1 && shelf !== 'trail' && shelf !== 'back' && shelf !== 'legs' && shelf !== 'shoes' ? 'cheer' : 'none', lookY: 0, lookX: 0, vx: 0, vz: run, yaw: 0, ride: shelf === 'ride' ? 'patinete' : null }, still ? 0.05 : dt, t);
    // The floor runs backwards under the runner, and what falls stays on it.
    if (path.current) {
      rt.current.playerPos.z += run * dt;
      path.current.position.z = -rt.current.playerPos.z;
    }
  });
  return (
    <group ref={root}>
      <group scale={avatar.height ?? 1} position-y={shelf === 'ride' ? 0.24 : 0}>
        <HeroBody avatar={avatar} mats={mats} rig={rig} />
      </group>
      {shelf === 'ride' && (
        <group position-y={0.17}>
          <mesh material={mats.boardDeck}>
            <boxGeometry args={[0.56, 0.09, 1.38]} />
          </mesh>
          <mesh position-y={-0.05} material={mats.boardGlow}>
            <boxGeometry args={[0.46, 0.05, 1.18]} />
          </mesh>
        </group>
      )}
      {shelf === 'trail' && (
        <group ref={path}>{avatar.trail && avatar.trail !== 'none' && <StepTrail key={avatar.trail} rt={rt} id={avatar.trail} />}</group>
      )}
    </group>
  );
}
export const Lights = () => (
  <>
    <hemisphereLight args={['#fffaf0', '#8fa58a', 1.75]} />
    <directionalLight position={[3, 5, 6]} intensity={1.9} color="#fff3d8" />
    <directionalLight position={[-5, 3, -3]} intensity={1.1} color="#bfe3ff" />
  </>
);
/** The mirror of the dressing room. Drag to turn. */
export default function Fitting({ avatar, shelf }: { avatar: AvatarCustomization; shelf: Shelf | 'home' }) {
  const spin = useRef(0),
    from = useRef<number | null>(null);
  useEffect(() => void (spin.current = 0), [shelf]);
  const canvas = useMemo(
    () => ({
      onPointerDown: (e: React.PointerEvent) => {
        from.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onPointerMove: (e: React.PointerEvent) => {
        if (from.current === null) return;
        spin.current += (e.clientX - from.current) * 0.012;
        from.current = e.clientX;
      },
      onPointerUp: () => void (from.current = null),
      onPointerCancel: () => void (from.current = null),
    }),
    [],
  );
  return (
    <div className="cl-mirror" {...canvas}>
      <Canvas dpr={[1, 2]} camera={{ fov: 24 }} gl={{ alpha: true, antialias: true }}>
        <Lights />
        <mesh rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.62, 40]} />
          <meshStandardMaterial color="#f1dfb4" roughness={0.9} />
        </mesh>
        <Model avatar={avatar} shelf={shelf} spin={spin} />
      </Canvas>
    </div>
  );
}

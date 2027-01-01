import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { HeroId } from '../types/world';
import { heroes, type Hero } from '../systems/heroes';
import { animate } from '../figure/rig';
import { HeroBody, useHeroMats, useHeroRig } from '../world/HeroBody';

const gap = 1.24,
  /** Height of a row, with the label. */
  storey = 2.93;
/** The same question hero.css asks: three columns on a tall screen. */
const columnsOf = (size: { width: number; height: number }) => (size.width < size.height ? 3 : heroes.length);
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fit exactly one hero per column, so the HTML buttons on top always line up. */
function Fit() {
  const { camera, size } = useThree();
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    camera.fov = 22;
    camera.aspect = size.width / size.height;
    const columns = columnsOf(size),
      rows = Math.ceil(heroes.length / columns),
      drop = ((rows - 1) * storey) / 2;
    const width = gap * columns;
    const d = width / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
    /* A single row leaves air above, for the tallest one to jump. */
    const eye = rows > 1 ? 1.03 : 1.24;
    camera.position.set(0, eye + 0.32 - drop, d);
    camera.lookAt(0, eye - drop, 0);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

function Actor({ hero, x, y, chosen }: { hero: Hero; x: number; y: number; chosen: boolean }) {
  const avatar = useMemo(
    () => ({ ...hero.avatar, hat: 'none' as const, backpack: 'classic' as const, hoverboardSkin: 'cyan' as const }),
    [hero],
  );
  const mats = useHeroMats(avatar);
  const rig = useHeroRig();
  const root = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const age = useRef(9);
  const calm = useMemo(still, []);
  useEffect(() => {
    if (chosen) age.current = 0;
  }, [chosen]);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    const t = calm ? 0 : clock.elapsedTime + x;
    age.current += dt;
    const damp = THREE.MathUtils.damp;
    const g = root.current!;
    const hop = !calm && chosen && age.current < 0.6 ? Math.sin((age.current / 0.6) * Math.PI) * 0.22 : 0;
    g.position.y = 0.12 + hop;
    g.position.z = damp(g.position.z, chosen ? 0.22 : 0, 9, dt);
    g.rotation.y = damp(g.rotation.y, chosen ? 0.32 * Math.sin(t * 0.8) : -x * 0.07, 6, dt);
    const s = damp(g.scale.x, chosen ? 1 : 0.92, 9, dt);
    g.scale.setScalar(s);
    ring.current!.visible = chosen;
    animate(rig, { speed: 0, grounded: hop < 0.02, vy: age.current < 0.3 ? 5 : -3, turn: 0, land: chosen && age.current > 0.6 && age.current < 0.8 ? 0.8 : 0, push: 0, act: chosen ? (age.current < 1.5 ? 'cheer' : t % 9 < 2.4 ? 'wave' : 'none') : 'none', lookY: chosen ? 0 : x * 0.12, lookX: 0, vx: 0, vz: 0, yaw: g.rotation.y, seed: x }, dt, t);
  });
  return (
    <group position={[x, y, 0]}>
      <mesh position={[0, 0.055, 0.2]}>
        <cylinderGeometry args={[0.55, 0.6, 0.11, 36]} />
        <meshStandardMaterial color={chosen ? '#ffe9a6' : '#e2d3ae'} roughness={0.9} />
      </mesh>
      <mesh ref={ring} position={[0, 0.115, 0.2]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.45, 0.52, 40]} />
        <meshBasicMaterial color={hero.avatar.jacketColor} />
      </mesh>
      <group ref={root} scale={0.94}>
        <group scale={hero.avatar.height}>
          <HeroBody avatar={avatar} mats={mats} rig={rig} />
        </group>
      </group>
    </group>
  );
}

function Row({ value }: { value: HeroId }) {
  const columns = columnsOf(useThree((s) => s.size));
  return (
    <>
      {heroes.map((h, i) => (
        <Actor key={h.id} hero={h} x={((i % columns) - (columns - 1) / 2) * gap} y={-Math.floor(i / columns) * storey} chosen={h.id === value} />
      ))}
    </>
  );
}

export default function HeroStage({ value }: { value: HeroId }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ fov: 22 }} gl={{ alpha: true, antialias: true }}>
      <Fit />
      <hemisphereLight args={['#fffaf0', '#8fa58a', 1.75]} />
      <directionalLight position={[3, 5, 6]} intensity={1.9} color="#fff3d8" />
      <directionalLight position={[-5, 3, -3]} intensity={1.1} color="#bfe3ff" />
      <Row value={value} />
    </Canvas>
  );
}

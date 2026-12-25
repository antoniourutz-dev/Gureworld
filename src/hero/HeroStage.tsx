import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { HeroId } from '../types/world';
import { heroes, type Hero } from '../systems/heroes';
import { HeroBody, useHeroMats, useHeroRig } from '../world/HeroBody';

const gap = 1.24;
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fit exactly one hero per column, so the HTML buttons on top always line up. */
function Fit() {
  const { camera, size } = useThree();
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    camera.fov = 22;
    camera.aspect = size.width / size.height;
    const width = gap * heroes.length;
    const d = width / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
    camera.position.set(0, 1.45, d);
    camera.lookAt(0, 1.07, 0);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

function Actor({ hero, x, chosen }: { hero: Hero; x: number; chosen: boolean }) {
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
    const wave = chosen;
    const r = rig.rightArmRef.current!,
      l = rig.leftArmRef.current!;
    r.rotation.z = damp(r.rotation.z, wave ? 2.5 + Math.sin(t * 7) * 0.24 : 0.12, 10, dt);
    r.rotation.x = damp(r.rotation.x, wave ? -0.35 : 0, 10, dt);
    l.rotation.z = -0.12;
    rig.elbowL.current!.rotation.x = -0.22;
    rig.elbowR.current!.rotation.x = damp(rig.elbowR.current!.rotation.x, wave ? -0.45 : -0.22, 10, dt);
    rig.shoulders.current!.position.y = 0.009 * Math.sin(t * 2.4);
    rig.headRef.current!.rotation.z = (chosen ? 0.07 : 0.025) * Math.sin(t * 1.6);
    rig.gaze.current!.scale.y = calm ? 1 : 0.08 + 0.92 * THREE.MathUtils.smoothstep(Math.abs(Math.sin(t * 0.9 + x * 2)), 0.014, 0.1);
    rig.scarfEnd.current!.rotation.z = -0.61 + Math.sin(t * 3) * 0.08;
    if (rig.smile.current) rig.smile.current.scale.y = chosen ? 1.4 : 1;
  });
  return (
    <group position={[x, 0, 0]}>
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

export default function HeroStage({ value }: { value: HeroId }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ fov: 22 }} gl={{ alpha: true, antialias: true }}>
      <Fit />
      <hemisphereLight args={['#fffaf0', '#8fa58a', 1.75]} />
      <directionalLight position={[3, 5, 6]} intensity={1.9} color="#fff3d8" />
      <directionalLight position={[-5, 3, -3]} intensity={1.1} color="#bfe3ff" />
      {heroes.map((h, i) => (
        <Actor key={h.id} hero={h} x={(i - 1.5) * gap} chosen={h.id === value} />
      ))}
    </Canvas>
  );
}

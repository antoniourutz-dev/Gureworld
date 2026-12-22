import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { WorldId, SceneId } from '../types/world';
import { beaconPosition } from '../systems/InteractionSystem';
import { coast, fragments, type Beacon } from '../beacon/progress';
import { paints } from '../beacon/Coast';

export function BeaconChest({ scene, beacon }: { scene: SceneId; beacon: Beacon }) {
  const id = scene as WorldId,
    idx = coast.indexOf(id);
  if (idx < 0) return null;
  return <Casket color={paints[idx]} count={fragments(beacon, id)} />;
}

function Casket({ color, count }: { color: string; count: number }) {
  const jewel = useRef<Group>(null),
    lid = useRef<Group>(null);
  const still = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useFrame(({ clock }, dt) => {
    const t = still ? 0 : clock.elapsedTime;
    const target = count === 3 ? -1.49 : 0;
    lid.current!.rotation.x = still
      ? target
      : lid.current!.rotation.x + (target - lid.current!.rotation.x) * (1 - Math.exp(-dt * 5));
    jewel.current!.rotation.y = t * 1.35;
    jewel.current!.position.y = 1.33 + 0.085 * Math.sin(2.4 * t);
  });
  const gold = '#ffc557',
    wood = '#783a24',
    rim = '#283954';
  const block = (x: number, y: number, z: number, w: number, h: number, d: number, tint: string) => (
    <mesh position={[x, y, z]} castShadow receiveShadow>
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial color={tint} metalness={tint === gold ? 0.43 : 0.1} roughness={0.49} />
    </mesh>
  );
  return (
    <group position={beaconPosition} rotation-y={-0.32}>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.93, 1, 0.25, 8]} />
        <meshStandardMaterial color={rim} />
      </mesh>
      <mesh position={[0, 0.25, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.87, 0.04, 6, 24]} />
        <meshBasicMaterial color={color} />
      </mesh>
      {block(0, 0.58, 0, 1.36, 0.63, 0.87, wood)}
      {block(0, 0.32, 0, 1.45, 0.12, 0.96, gold)}
      {block(0, 0.89, 0, 1.44, 0.085, 0.95, rim)}
      {block(0, 0.94, 0, 1.21, 0.04, 0.68, '#251935')}
      {[-1, 1].map((s) => (
        <group key={s}>{block(s * 0.539, 0.6, 0, 0.112, 0.58, 0.926, gold)}</group>
      ))}
      <group ref={lid} position={[0, 0.92, -0.45]}>
        <mesh position={[0, 0.01, 0.45]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.445, 0.445, 1.37, 16, 1, false, -Math.PI, Math.PI]} />
          <meshStandardMaterial color={color} />
        </mesh>
        {block(0, 0.02, 0.45, 1.42, 0.09, 0.96, gold)}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.54, 0.01, 0.45]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.45, 0.066, 8, 18, Math.PI]} />
            <meshStandardMaterial color={gold} metalness={0.36} />
          </mesh>
        ))}
      </group>
      {[-1, 0, 1].map((s) => (
        <mesh key={s} position={[s * 0.3, 0.615, 0.448]} rotation-z={Math.PI / 4}>
          <boxGeometry args={[0.162, 0.162, 0.065]} />
          <meshStandardMaterial
            color={s + 1 < count ? '#fff5b0' : rim}
            emissive={s + 1 < count ? gold : '#000'}
          />
        </mesh>
      ))}
      <group ref={jewel} visible={count === 3}>
        <mesh scale={[1, 1.28, 1]}>
          <octahedronGeometry args={[0.32]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.42} flatShading />
        </mesh>
        <mesh rotation-x={1.12}>
          <torusGeometry args={[0.4, 0.022, 6, 28]} />
          <meshBasicMaterial color="#ffe976" />
        </mesh>
      </group>
    </group>
  );
}

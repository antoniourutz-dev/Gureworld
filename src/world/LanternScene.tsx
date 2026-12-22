import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { WorldId, SceneId } from '../types/world';
import { lanternPosition } from '../systems/InteractionSystem';
import { subjects } from '../valley/learning';
import type { Lanterns } from '../valley/stories';

const inks: Record<WorldId, string> = {
  arte: '#ff70a9',
  historia: '#ff6942',
  ku: '#ffad20',
  zientzia: '#51c9ff',
  natura: '#52ec93',
  bira: '#37e1d1',
  doinu: '#d68bff',
};

// A different cut-paper emblem for each lantern. Only the front is shown at the entrance.
function seal(id: WorldId) {
  const shape = new THREE.Shape();
  const circle = (x: number, y: number, r: number) => {
    const disk = new THREE.Shape();
    disk.absarc(x, y, r, 0, Math.PI * 2, false);
    return disk;
  };
  if (id === 'arte') {
    const palette = circle(0, 0, 0.25);
    for (const [x, y] of [
      [-0.12, 0.06],
      [0, 0.14],
      [0.13, 0.05],
      [0.06, -0.11],
    ])
      palette.holes.push(circle(x, y, 0.044));
    return [palette];
  }
  if (id === 'historia') {
    const face = circle(0, 0, 0.26);
    face.holes.push(circle(0, 0, 0.222));
    shape.moveTo(-0.025, 0.18);
    shape.lineTo(0.025, 0.18);
    shape.lineTo(0.025, 0.015);
    shape.lineTo(0.15, -0.065);
    shape.lineTo(0.12, -0.11);
    shape.lineTo(-0.025, 0);
    return [face, shape];
  }
  if (id === 'bira') {
    shape.moveTo(-0.26, 0.1);
    shape.lineTo(0, -0.065);
    shape.lineTo(0.26, 0.1);
    shape.lineTo(0.26, -0.16);
    shape.lineTo(-0.26, -0.16);
    const flap = new THREE.Shape();
    flap.moveTo(-0.26, 0.16);
    flap.lineTo(0.26, 0.16);
    flap.lineTo(0, -0.013);
    return [flap, shape];
  }
  if (id === 'doinu') {
    shape.moveTo(-0.11, -0.13);
    shape.lineTo(-0.11, 0.17);
    shape.lineTo(0.2, 0.25);
    shape.lineTo(0.2, -0.07);
    shape.lineTo(0.15, -0.07);
    shape.lineTo(0.15, 0.14);
    shape.lineTo(-0.06, 0.08);
    shape.lineTo(-0.06, -0.13);
    return [circle(-0.15, -0.13, 0.09), circle(0.11, -0.07, 0.09), shape];
  }
  const count = id === 'natura' ? 6 : id === 'ku' ? 4 : 5;
  for (let i = 0; i < count; i++) {
    const a = (2 * Math.PI * i) / count;
    const point = (r: number, angle: number) => new THREE.Vector2(Math.sin(angle) * r, Math.cos(angle) * r);
    const tip = point(0.29, a),
      valley = point(0.11, a + Math.PI / count);
    if (i === 0) shape.moveTo(tip.x, tip.y);
    else shape.lineTo(tip.x, tip.y);
    if (id === 'ku') {
      const corner = point(0.25, a + 0.58);
      shape.lineTo(corner.x, corner.y);
    }
    shape.lineTo(valley.x, valley.y);
  }
  return [shape];
}

// A canopy of lights in the academy, and one light per completed story in the plaza.
// Both routes use the same instance buffer but trace different arcs.
function Parade({ ids, lanterns, plaza }: { ids: WorldId[]; lanterns: Lanterns; plaza: boolean }) {
  const lights = useRef<THREE.InstancedMesh>(null);
  const orbit = useRef<THREE.Group>(null);
  const count = plaza ? ids.length : 16;
  const reduced = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  useLayoutEffect(() => {
    const bulb = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const id = ids[i % ids.length];
      const side = lanterns[id] === 1 ? -1 : 1;
      const a = (i * Math.PI * 2) / count;
      if (plaza) bulb.position.set(Math.sin(a) * 3.2, 4.8 + 0.35 * side, Math.cos(a) * 3.2);
      else bulb.position.set(Math.sin(a) * 7, 4.9 + side * Math.sin(a * 3) * 1.1, Math.cos(a) * 7);
      const r = plaza ? 0.34 : 0.17 + (i % 3) * 0.035;
      bulb.scale.set(r, 1.45 * r, r);
      bulb.rotation.z = Math.sin(a) * 0.2;
      bulb.updateMatrix();
      lights.current!.setMatrixAt(i, bulb.matrix);
      lights.current!.setColorAt(
        i,
        new THREE.Color(plaza || i % 2 === 0 ? inks[id] : side === 1 ? '#ffe786' : '#ffb4c6')
      );
    }
    lights.current!.instanceMatrix.needsUpdate = true;
    if (lights.current!.instanceColor) lights.current!.instanceColor.needsUpdate = true;
    lights.current!.computeBoundingSphere();
  }, [ids, count, plaza, lanterns]);
  useFrame(({ clock }) => {
    if (reduced || !orbit.current) return;
    const time = clock.elapsedTime;
    orbit.current.rotation.y = time * 0.055;
    orbit.current.position.y = 0.24 * Math.sin(time * 1.1);
  });
  return (
    <group ref={orbit}>
      <instancedMesh ref={lights} args={[undefined, undefined, count]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

export function LanternScene({ scene, lanterns }: { scene: SceneId; lanterns: Lanterns }) {
  const id = subjects.find((s) => s === scene);
  const lit = id !== undefined && lanterns[id] !== undefined;
  const cutout = useMemo(() => (id ? seal(id) : []), [id]);
  const ids = useMemo(
    () => subjects.filter((s) => lanterns[s] !== undefined && (scene === 'exterior' || scene === s)),
    [scene, lanterns],
  );
  if (!id) return ids.length ? <Parade ids={ids} plaza lanterns={lanterns} /> : null;
  const ink = inks[id];
  return (
    <>
      {lit && <Parade ids={ids} plaza={false} lanterns={lanterns} />}
      <group position={lanternPosition} rotation-y={0.25}>
        <mesh position-y={0.18}>
          <cylinderGeometry args={[0.53, 0.68, 0.33, 8]} />
          <meshStandardMaterial color="#24465c" />
        </mesh>
        <mesh position-y={0.55}>
          <cylinderGeometry args={[0.18, 0.32, 0.5, 8]} />
          <meshStandardMaterial color="#be8742" />
        </mesh>
        <mesh position-y={1.32}>
          <sphereGeometry args={[0.64, 12, 10]} />
          <meshStandardMaterial
            color={lit ? '#ffcd49' : ink}
            emissive={lit ? '#ff982d' : ink}
            emissiveIntensity={lit ? 1.6 : 0.23}
          />
        </mesh>
        {[0.8, 1.85].map((y) => (
          <mesh key={y} position-y={y}>
            <cylinderGeometry args={[0.46, 0.46, 0.13, 12]} />
            <meshStandardMaterial color="#62363b" metalness={0.3} />
          </mesh>
        ))}
        <mesh position={[0, 1.33, 0.65]}>
          <shapeGeometry args={[cutout]} />
          <meshBasicMaterial color="#143248" side={THREE.DoubleSide} />
        </mesh>
      </group>
    </>
  );
}

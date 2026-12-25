import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { placeIds, places } from '../world/villagePlan';
import { Goal, Model } from './Kit';

/** A postbox ring at every door, all alike, and the parcel that rides on the player's back. */
export function PostScene({ rt }: { rt: React.MutableRefObject<WorldRuntimeState> }) {
  const parcel = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const p = rt.current.playerPos,
      yaw = rt.current.playerYaw;
    parcel.current!.position.set(p.x - Math.sin(yaw) * 0.55, p.y + 2.55 + Math.sin(clock.elapsedTime * 5) * 0.05, p.z - Math.cos(yaw) * 0.55);
    parcel.current!.rotation.y = yaw;
  });
  return (
    <>
      {placeIds.map((id) => {
        const [x, , z] = places[id].at(5.2),
          [bx, , bz] = places[id].at(5.2, 4.1);
        return (
          <group key={id}>
            <group position-y={0.1}>
              <Goal x={x} z={z} r={3.4} color="#fff1a0" strong />
            </group>
            <group position={[bx, 0, bz]} rotation-y={places[id].yaw}>
              <mesh position-y={0.8} castShadow>
                <cylinderGeometry args={[0.46, 0.5, 1.6, 20]} />
                <meshStandardMaterial color="#f2c21c" roughness={0.45} />
              </mesh>
              <mesh position-y={1.6} castShadow>
                <sphereGeometry args={[0.52, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#d9a30f" roughness={0.4} />
              </mesh>
              <mesh position={[0, 1.22, 0.46]}>
                <boxGeometry args={[0.52, 0.1, 0.08]} />
                <meshStandardMaterial color="#26313d" />
              </mesh>
            </group>
          </group>
        );
      })}
      <group ref={parcel}>
        <Model id="parcel" scale={0.7} />
      </group>
    </>
  );
}

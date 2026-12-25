import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Label } from '../grand/Kit';
import { isleLook } from '../sky/look';
import { isleNames } from '../sky/names';
import type { SkyId } from '../sky/plan';
import type { AppLanguage } from '../types/world';
import { fieldOf } from './field';

const cream = new T.Color('#fff3da');
const wicker = new T.MeshStandardMaterial({ color: '#b07a3c', roughness: 0.85 });
const rim = new T.MeshStandardMaterial({ color: '#6f4524', roughness: 0.6 });
/** Tied at the edge of each world, it goes up to its island in the sky. */
export function Balloon({ id, lang }: { id: SkyId; lang: AppLanguage }) {
  const body = useRef<T.Group>(null),
    flame = useRef<T.Mesh>(null);
  const envelope = useMemo(() => {
    const g = new T.SphereGeometry(2.5, 72, 36),
      p = g.attributes.position,
      c = new T.Color(),
      hue = new T.Color(isleLook[id].hue),
      col: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 2.5,
        a = Math.atan2(p.getZ(i), p.getX(i)),
        // Pear shape, gathered at the mouth, with a bulge in every gore
        k = (y < 0 ? 1 - 0.62 * (-y) ** 1.6 : 1) * (0.965 + 0.035 * Math.abs(Math.cos(a * 6)));
      p.setXYZ(i, p.getX(i) * k, y * 2.5 * (y < 0 ? 1.34 : 1.08), p.getZ(i) * k);
      c.copy(Math.sin(a * 6) > 0 !== (y > -0.05 && y < 0.24) ? hue : cream);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, [id]);
  const ropes = useMemo(() => {
    const p: number[] = [];
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.push(x * 0.68, 1.2, z * 0.68, x * 0.62, 3.1, z * 0.62);
    return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3));
  }, []);
  useEffect(() => () => (envelope.dispose(), ropes.dispose()), [envelope, ropes]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    body.current!.position.y = 0.28 + Math.sin(t * 0.9) * 0.14;
    body.current!.rotation.set(Math.sin(t * 0.7) * 0.022, 0, Math.sin(t * 0.55) * 0.028);
    flame.current!.scale.set(1, 0.7 + Math.max(0, Math.sin(t * 1.3)) * 1.1 + Math.sin(t * 31) * 0.08, 1);
  });
  return (
    <group position={fieldOf(id).balloon}>
      <mesh position-y={0.06} receiveShadow material={rim}>
        <cylinderGeometry args={[1.75, 1.9, 0.12, 40]} />
      </mesh>
      <group ref={body}>
        <mesh position-y={0.6} material={wicker} castShadow>
          <cylinderGeometry args={[0.98, 0.84, 1.15, 4, 1, false, Math.PI / 4]} />
        </mesh>
        <mesh position-y={1.2} rotation-x={Math.PI / 2} rotation-z={Math.PI / 4} material={rim}>
          <torusGeometry args={[0.98, 0.075, 10, 4]} />
        </mesh>
        <lineSegments geometry={ropes}>
          <lineBasicMaterial color="#5a3a1e" />
        </lineSegments>
        <mesh ref={flame} position-y={2.5}>
          <coneGeometry args={[0.2, 0.75, 14]} />
          <meshBasicMaterial color="#ffb52e" toneMapped={false} />
        </mesh>
        <mesh geometry={envelope} position-y={6.1} castShadow>
          <meshStandardMaterial vertexColors roughness={0.55} side={T.DoubleSide} />
        </mesh>
      </group>
      <Label text={isleNames[id][lang]} bg={isleLook[id].hue} size={0.62} position={[0, 2, 1.4]} />
    </group>
  );
}

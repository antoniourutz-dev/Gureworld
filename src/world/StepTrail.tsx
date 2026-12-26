import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { TrailId } from '../types/world';
import { heartShape, starShape } from '../figure/Wear';
import type { WorldRuntimeState } from './RuntimeBridge';

const colours: Record<Exclude<TrailId, 'none'>, string[]> = {
  stars: ['#ffe25a', '#fff6c2', '#ffb93d'],
  leaves: ['#7ccf4e', '#f0a02f', '#d9582e'],
  bubbles: ['#bdeeff', '#e4d2ff', '#ffffff'],
  notes: ['#ff6fb0', '#6fd8ff', '#ffd84a'],
  hearts: ['#ff4f7d', '#ff9dbb', '#ff2f5e'],
  sparks: ['#7df3ff', '#b28cff', '#fff27a'],
};
const shape = (id: TrailId) => {
  const s = new THREE.Shape();
  if (id === 'bubbles') return new THREE.SphereGeometry(0.085, 12, 9);
  if (id === 'sparks') return new THREE.OctahedronGeometry(0.075, 0);
  if (id === 'hearts') heartShape(s, 0.085);
  else if (id === 'stars') starShape(s, 0.115);
  else if (id === 'leaves') {
    s.moveTo(0, -0.11);
    s.quadraticCurveTo(0.09, 0, 0, 0.12);
    s.quadraticCurveTo(-0.09, 0, 0, -0.11);
  } else {
    s.absellipse(0, -0.06, 0.052, 0.038, 0, Math.PI * 2);
    s.moveTo(0.035, -0.06);
    s.lineTo(0.052, -0.06);
    s.lineTo(0.052, 0.07);
    s.lineTo(0.11, 0.04);
    s.lineTo(0.11, 0.07);
    s.lineTo(0.035, 0.12);
    s.closePath();
  }
  return new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: false, curveSegments: 8 });
};
const count = 26;
const spare = new THREE.Object3D();
/** What the explorer leaves behind when running. */
export function StepTrail({ rt, id }: { rt: React.MutableRefObject<WorldRuntimeState>; id: Exclude<TrailId, 'none'> }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const bits = useMemo(() => Array.from({ length: count }, () => ({ x: 0, y: 0, z: 0, age: 9, spin: 0, side: 0 })), []);
  const next = useRef({ i: 0, gone: 0, x: 0, z: 0 });
  const geometry = useMemo(() => shape(id), [id]);
  const material = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.4, emissive: '#fff', emissiveIntensity: 0.12, transparent: id === 'bubbles', opacity: id === 'bubbles' ? 0.62 : 1, side: THREE.DoubleSide }), [id]);
  const tinted = useRef('');
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05),
      m = mesh.current!,
      n = next.current,
      p = rt.current.playerPos;
    if (tinted.current !== id) {
      const c = new THREE.Color();
      for (let i = 0; i < count; i++) m.setColorAt(i, c.set(colours[id][i % 3]));
      m.instanceColor!.needsUpdate = true;
      tinted.current = id;
    }
    const d = Math.hypot(p.x - n.x, p.z - n.z);
    n.x = p.x;
    n.z = p.z;
    n.gone = d > 3 ? 0 : n.gone + d;
    if (n.gone > 0.34 && d / Math.max(dt, 0.001) > 3) {
      n.gone = 0;
      n.i = (n.i + 1) % count;
      const side = (n.i % 2 ? 1 : -1) * (0.12 + ((n.i * 7) % 5) * 0.03);
      Object.assign(bits[n.i], { x: p.x + side, y: p.y + 0.24, z: p.z - side * 0.6, age: 0, spin: n.i * 1.7, side });
    }
    bits.forEach((b, i) => {
      b.age += dt;
      const k = Math.min(1, b.age / 1.5),
        s = k >= 1 ? 0 : Math.sin(Math.min(1, k * 5) * 1.57) * (1 - k * k);
      spare.position.set(b.x + Math.sin(b.age * 3 + i) * 0.1, b.y + b.age * (id === 'leaves' ? 0.24 : 0.52), b.z + Math.cos(b.age * 2.4 + i) * 0.1);
      spare.rotation.set(id === 'leaves' ? b.age * 3 + i : 0, b.spin + b.age * 2.2, b.side * 2);
      spare.scale.setScalar(s * 1.45);
      spare.updateMatrix();
      m.setMatrixAt(i, spare.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[geometry, material, count]} frustumCulled={false} />;
}

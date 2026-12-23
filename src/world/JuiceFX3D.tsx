import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FxBurstEvent, WorldRuntimeState } from './RuntimeBridge';

interface ParticleSlot {
  active: boolean;
  life: number;
  maxLife: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  spin: number;
  scale: number;
}

interface RingPulse {
  active: boolean;
  life: number;
  maxLife: number;
  x: number;
  y: number;
  z: number;
  maxScale: number;
  color: THREE.Color;
}

const MAX_PARTICLES = 96;
const MAX_RINGS = 6;
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

/**
 * JuiceFX3D: Pooled, 2-draw-call 3D celebration burst emitter (glowing octahedron sparkles
 * + expanding shockwave rings) driven directly from runtimeRef.current.fxQueue at 60 Hz.
 */
export const JuiceFX3D: React.FC<{ runtimeRef: React.MutableRefObject<WorldRuntimeState> }> = ({
  runtimeRef,
}) => {
  const instRef = useRef<THREE.InstancedMesh>(null);
  const ringGroupRef = useRef<THREE.Group>(null);

  const particles = useRef<ParticleSlot[]>(
    Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      life: 0,
      maxLife: 0.6,
      x: 0,
      y: -100,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spin: 0,
      scale: 0.14,
    }))
  );
  const nextParticleIdx = useRef(0);

  const rings = useRef<RingPulse[]>(
    Array.from({ length: MAX_RINGS }, () => ({
      active: false,
      life: 0,
      maxLife: 0.45,
      x: 0,
      y: -100,
      z: 0,
      maxScale: 2.2,
      color: new THREE.Color('#fde047'),
    }))
  );
  const nextRingIdx = useRef(0);

  const geo = useMemo(() => new THREE.OctahedronGeometry(0.14, 0), []);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        toneMapped: false,
      }),
    []
  );

  const ringGeo = useMemo(() => new THREE.RingGeometry(0.65, 0.92, 24), []);
  const ringMats = useMemo(
    () =>
      Array.from(
        { length: MAX_RINGS },
        () =>
          new THREE.MeshBasicMaterial({
            color: '#fde047',
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            toneMapped: false,
          })
      ),
    []
  );

  useEffect(() => {
    const inst = instRef.current;
    if (inst) {
      _dummy.scale.setScalar(0);
      _dummy.position.set(0, -100, 0);
      _dummy.updateMatrix();
      for (let i = 0; i < MAX_PARTICLES; i++) {
        inst.setMatrixAt(i, _dummy.matrix);
        inst.setColorAt(i, _color.set('#fde047'));
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    }
    return () => {
      geo.dispose();
      mat.dispose();
      ringGeo.dispose();
      ringMats.forEach((m) => m.dispose());
    };
  }, [geo, mat, ringGeo, ringMats]);

  const spawnBurst = (ev: FxBurstEvent, inst: THREE.InstancedMesh) => {
    const count = ev.kind === 'star' || ev.kind === 'relic' ? 18 : ev.kind === 'ring' ? 16 : 10;
    const speedBase = ev.kind === 'bounce' ? 5.6 : ev.kind === 'jump' ? 3.2 : 4.6;
    _color.set(ev.color);

    for (let i = 0; i < count; i++) {
      const idx = nextParticleIdx.current;
      nextParticleIdx.current = (idx + 1) % MAX_PARTICLES;
      const slot = particles.current[idx];
      const angle = (i / count) * Math.PI * 2 + (idx % 5) * 0.27;
      const speed = speedBase * (0.55 + ((i * 37) % 10) * 0.08);
      slot.active = true;
      slot.life = 0;
      slot.maxLife = ev.kind === 'jump' ? 0.42 : 0.72;
      slot.x = ev.x + Math.cos(angle) * 0.22;
      slot.y = ev.y + 0.15;
      slot.z = ev.z + Math.sin(angle) * 0.22;
      slot.vx = Math.cos(angle) * speed;
      slot.vy = (ev.kind === 'bounce' ? 4.8 : 2.6) + ((i * 19) % 10) * 0.34;
      slot.vz = Math.sin(angle) * speed;
      slot.spin = 4 + (i % 5) * 2.1;
      slot.scale = ev.kind === 'jump' ? 0.75 : 1.15;
      inst.setColorAt(idx, _color);
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

    const rIdx = nextRingIdx.current;
    nextRingIdx.current = (rIdx + 1) % MAX_RINGS;
    const ring = rings.current[rIdx];
    ring.active = true;
    ring.life = 0;
    ring.maxLife = ev.kind === 'jump' ? 0.35 : 0.52;
    ring.x = ev.x;
    ring.y = ev.y + 0.08;
    ring.z = ev.z;
    ring.maxScale = ev.kind === 'ring' ? 3.1 : ev.kind === 'jump' ? 1.5 : 2.3;
    ring.color.set(ev.color);
    ringMats[rIdx].color.copy(ring.color);
  };

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const inst = instRef.current;
    const rt = runtimeRef.current;
    if (!inst || !rt) return;

    while (rt.fxQueue.length > 0) {
      const ev = rt.fxQueue.shift();
      if (ev) spawnBurst(ev, inst);
    }

    let dirty = false;
    const list = particles.current;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = list[i];
      if (!p.active) continue;
      dirty = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _dummy.position.set(0, -100, 0);
        _dummy.scale.setScalar(0);
        _dummy.updateMatrix();
        inst.setMatrixAt(i, _dummy.matrix);
        continue;
      }
      const k = p.life / p.maxLife;
      p.vy -= 9.5 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vx *= 1 - Math.min(0.9, dt * 2.2);
      p.vz *= 1 - Math.min(0.9, dt * 2.2);
      const s = p.scale * (1 - k * k);
      _dummy.position.set(p.x, p.y, p.z);
      _dummy.rotation.set(p.life * p.spin, p.life * p.spin * 1.3, 0);
      _dummy.scale.setScalar(Math.max(0.001, s));
      _dummy.updateMatrix();
      inst.setMatrixAt(i, _dummy.matrix);
    }
    if (dirty) {
      inst.instanceMatrix.needsUpdate = true;
    }

    if (ringGroupRef.current) {
      const children = ringGroupRef.current.children;
      for (let i = 0; i < MAX_RINGS; i++) {
        const ring = rings.current[i];
        const mesh = children[i];
        if (!mesh) continue;
        if (!ring.active) {
          mesh.visible = false;
          continue;
        }
        ring.life += dt;
        if (ring.life >= ring.maxLife) {
          ring.active = false;
          mesh.visible = false;
          continue;
        }
        const k = ring.life / ring.maxLife;
        const eased = 1 - (1 - k) * (1 - k);
        mesh.visible = true;
        mesh.position.set(ring.x, ring.y + eased * 0.25, ring.z);
        mesh.scale.setScalar(0.45 + eased * ring.maxScale);
        ringMats[i].opacity = (1 - k) * 0.82;
      }
    }
  });

  return (
    <group name="juice-fx-3d">
      <instancedMesh ref={instRef} args={[geo, mat, MAX_PARTICLES]} frustumCulled={false} />
      <group ref={ringGroupRef}>
        {ringMats.map((m, idx) => (
          <mesh key={idx} geometry={ringGeo} material={m} rotation={[-Math.PI / 2, 0, 0]} visible={false} />
        ))}
      </group>
    </group>
  );
};

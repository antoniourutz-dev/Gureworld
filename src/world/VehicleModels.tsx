import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import type { WorldRuntimeState } from './RuntimeBridge';

/** Bike, pony and car. The hoverboard stays in CharacterController with its own trail. */
export function VehicleModels({ rt, color, trim }: { rt: RefObject<WorldRuntimeState>; color: string; trim: string }) {
  const root = useRef<T.Group>(null),
    bike = useRef<T.Group>(null),
    pony = useRef<T.Group>(null),
    car = useRef<T.Group>(null);
  const roll = useRef(0);
  const m = useMemo(
    () => ({
      paint: new T.MeshStandardMaterial({ roughness: 0.32, metalness: 0.15 }),
      trim: new T.MeshStandardMaterial({ roughness: 0.45 }),
      cream: new T.MeshStandardMaterial({ color: '#fff3d8', roughness: 0.5 }),
      black: new T.MeshStandardMaterial({ color: '#23272e', roughness: 0.8 }),
      metal: new T.MeshStandardMaterial({ color: '#d5dbe0', roughness: 0.3, metalness: 0.5 }),
      leather: new T.MeshStandardMaterial({ color: '#7b4526', roughness: 0.65 }),
      coat: new T.MeshStandardMaterial({ color: '#9a5a34', roughness: 0.75 }),
      mane: new T.MeshStandardMaterial({ color: '#33211a', roughness: 0.9 }),
      lamp: new T.MeshBasicMaterial({ color: '#fff3b0' }),
      red: new T.MeshBasicMaterial({ color: '#ff5140' }),
    }),
    [],
  );
  useEffect(() => {
    m.paint.color.set(color);
    m.trim.color.set(trim);
  }, [m, color, trim]);
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);

  useFrame(({ clock }, raw) => {
    const r = rt.current;
    if (!r || !root.current) return;
    const dt = Math.min(raw, 0.05),
      t = clock.elapsedTime;
    const kind = r.scene === 'exterior' ? r.vehicle : 'patinete';
    root.current.visible = r.hoverboardActive && kind !== 'patinete' && kind !== 'hegazkina' && kind !== 'herensuge';
    bike.current!.visible = kind === 'bici';
    pony.current!.visible = kind === 'pottoka';
    car.current!.visible = kind === 'kotxe';
    if (!root.current.visible) return;
    const speed = Math.hypot(r.playerVel.x, r.playerVel.z);
    roll.current += speed * dt;
    const s = roll.current;
    if (kind === 'bici') {
      for (const w of [0, 1]) bike.current!.children[w].rotation.x = s / 0.36;
      bike.current!.children[2].rotation.x = s * 0.8;
      bike.current!.rotation.z = -r.steer * 0.32;
    } else if (kind === 'kotxe') {
      for (let i = 0; i < 4; i++) {
        const w = car.current!.children[i];
        w.children[0].rotation.x = s / 0.3;
        if (i < 2) w.rotation.y = r.steer * 0.5;
      }
      const body = car.current!.children[4];
      body.position.y = Math.sin(t * 22) * 0.006 + Math.sin(s * 1.4) * 0.012;
      body.rotation.z = r.steer * 0.09;
      body.rotation.x = -Math.min(0.05, speed * 0.002);
    } else {
      const g = pony.current!,
        gait = Math.min(1, speed / 6),
        phase = s * 0.95;
      g.position.y = Math.abs(Math.sin(phase)) * 0.13 * gait;
      g.rotation.x = Math.sin(phase * 2) * 0.045 * gait;
      for (let i = 0; i < 4; i++) g.children[i].rotation.x = Math.sin(phase * 2 + [0, 0.7, 2.6, 3.3][i]) * 0.75 * gait;
      g.children[4].rotation.x = Math.sin(phase * 2 + 1) * 0.12 * gait + Math.sin(t * 1.4) * 0.04;
      g.children[5].rotation.z = Math.sin(t * 3) * 0.2;
      g.children[5].rotation.x = 0.35 + gait * 0.6;
    }
  });

  const box = (p: number[], q: number[], mat: T.Material, key?: number, rx = 0) => (
    <mesh key={key} position={p as [number, number, number]} rotation-x={rx} material={mat} castShadow>
      <boxGeometry args={q as [number, number, number]} />
    </mesh>
  );
  const bar = (a: number[], b: number[], r: number, mat: T.Material, key?: number) => {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b);
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    return (
      <mesh key={key} position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} material={mat} castShadow>
        <cylinderGeometry args={[r, r, A.distanceTo(B), 10]} />
      </mesh>
    );
  };
  return (
    <group ref={root} visible={false}>
      <group ref={bike}>
        {[0.62, -0.58].map((z) => (
          <group key={z} position={[0, 0.36, z]}>
            <mesh rotation-y={Math.PI / 2} material={m.black} castShadow>
              <torusGeometry args={[0.33, 0.045, 10, 30]} />
            </mesh>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i} rotation-x={(i * Math.PI) / 4} material={m.metal}>
                <boxGeometry args={[0.014, 0.62, 0.014]} />
              </mesh>
            ))}
          </group>
        ))}
        <group position={[0, 0.36, 0]}>
          {[-1, 1].map((s) => (
            <group key={s}>
              {bar([s * 0.08, 0, 0], [s * 0.08, s * 0.17, 0], 0.016, m.metal)}
              {box([s * 0.16, s * 0.17, 0], [0.13, 0.03, 0.09], m.black)}
            </group>
          ))}
        </group>
        {bar([0, 0.36, 0], [0, 0.86, -0.24], 0.032, m.paint)}
        {bar([0, 0.36, 0], [0, 0.86, 0.42], 0.034, m.paint)}
        {bar([0, 0.8, -0.2], [0, 0.88, 0.42], 0.03, m.paint)}
        {bar([0, 0.36, -0.58], [0, 0.36, 0], 0.024, m.paint)}
        {bar([0, 0.36, -0.58], [0, 0.8, -0.2], 0.022, m.paint)}
        {bar([0, 0.36, 0.62], [0, 1.14, 0.36], 0.028, m.metal)}
        {bar([-0.28, 1.16, 0.3], [0.28, 1.16, 0.3], 0.024, m.black)}
        {box([0, 0.9, -0.25], [0.2, 0.07, 0.3], m.leather)}
        {box([0, 0.98, 0.62], [0.36, 0.24, 0.26], m.leather)}
        <mesh position={[0, 1.02, 0.78]} material={m.lamp}>
          <sphereGeometry args={[0.055, 10, 8]} />
        </mesh>
      </group>

      <group ref={pony}>
        {[
          [-0.17, 0.42],
          [0.17, 0.42],
          [-0.17, -0.42],
          [0.17, -0.42],
        ].map(([x, z], i) => (
          <group key={i} position={[x, 0.62, z]}>
            <mesh position={[0, -0.22, 0]} material={m.coat} castShadow>
              <capsuleGeometry args={[0.085, 0.36, 5, 10]} />
            </mesh>
            <mesh position={[0, -0.52, 0.01]} material={m.mane} castShadow>
              <cylinderGeometry args={[0.085, 0.105, 0.16, 10]} />
            </mesh>
          </group>
        ))}
        <group position={[0, 0.98, 0.52]}>
          <mesh position={[0, 0.24, 0.13]} rotation-x={0.55} material={m.coat} castShadow>
            <capsuleGeometry args={[0.16, 0.4, 6, 12]} />
          </mesh>
          <mesh position={[0, 0.52, 0.42]} rotation-x={1.15} material={m.coat} castShadow>
            <capsuleGeometry args={[0.13, 0.27, 6, 12]} />
          </mesh>
          <mesh position={[0, 0.42, 0.64]} material={m.cream} scale={[1, 0.85, 0.85]}>
            <sphereGeometry args={[0.125, 14, 10]} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[s * 0.115, 0.57, 0.4]} material={m.mane}>
                <sphereGeometry args={[0.033, 10, 8]} />
              </mesh>
              <mesh position={[s * 0.09, 0.74, 0.24]} rotation-z={-s * 0.2} material={m.coat}>
                <coneGeometry args={[0.055, 0.17, 8]} />
              </mesh>
            </group>
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[0, 0.72 - i * 0.12, 0.27 - i * 0.11]} material={m.mane} scale={[0.6, 1, 0.9]}>
              <sphereGeometry args={[0.13, 10, 8]} />
            </mesh>
          ))}
        </group>
        <group position={[0, 1.04, -0.62]}>
          <mesh position={[0, -0.26, 0]} material={m.mane} castShadow>
            <capsuleGeometry args={[0.095, 0.46, 5, 10]} />
          </mesh>
        </group>
        <mesh position={[0, 0.9, 0]} rotation-x={Math.PI / 2} material={m.coat} scale={[1, 1, 0.98]} castShadow>
          <capsuleGeometry args={[0.31, 0.72, 8, 18]} />
        </mesh>
        <mesh position={[0, 1.02, -0.05]} rotation-x={Math.PI / 2} material={m.trim}>
          <cylinderGeometry args={[0.325, 0.325, 0.6, 18, 1, false, 1.9, 2.5]} />
        </mesh>
        {box([0, 1.235, -0.05], [0.3, 0.07, 0.42], m.leather)}
      </group>

      <group ref={car} scale={1.12}>
        {[
          [-0.56, 0.68],
          [0.56, 0.68],
          [-0.56, -0.66],
          [0.56, -0.66],
        ].map(([x, z]) => (
          <group key={x + ':' + z} position={[x, 0.3, z]}>
            <group>
              <mesh rotation-z={Math.PI / 2} material={m.black} castShadow>
                <cylinderGeometry args={[0.3, 0.3, 0.22, 20]} />
              </mesh>
              <mesh rotation-z={Math.PI / 2} material={m.cream}>
                <cylinderGeometry args={[0.16, 0.16, 0.24, 6]} />
              </mesh>
            </group>
          </group>
        ))}
        <group>
          <mesh position={[0, 0.42, 0]} material={m.paint} scale={[1.02, 0.52, 1.72]} castShadow>
            <sphereGeometry args={[0.66, 24, 14]} />
          </mesh>
          {box([0, 0.36, 0], [0.98, 0.26, 1.9], m.paint)}
          <mesh position={[0, 0.66, -0.1]} material={m.black} scale={[0.86, 0.3, 0.98]}>
            <sphereGeometry args={[0.52, 20, 10]} />
          </mesh>
          {box([0, 0.86, -0.56], [0.72, 0.5, 0.16], m.leather, 1, -0.16)}
          {box([0, 0.56, 0.99], [0.96, 0.1, 0.12], m.metal)}
          {box([0, 0.36, -1.02], [0.96, 0.1, 0.12], m.metal)}
          {box([0, 0.72, 0.72], [0.22, 0.03, 0.78], m.cream, 2, 0.16)}
          <mesh position={[0, 0.94, 0.42]} rotation-x={-0.5} material={m.metal}>
            <torusGeometry args={[0.17, 0.025, 8, 22]} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[s * 0.36, 0.52, 0.98]} material={m.lamp}>
                <sphereGeometry args={[0.11, 14, 10]} />
              </mesh>
              <mesh position={[s * 0.36, 0.5, -1]} material={m.red}>
                <sphereGeometry args={[0.07, 10, 8]} />
              </mesh>
            </group>
          ))}
          {bar([0.42, 0.7, -0.75], [0.42, 1.75, -0.95], 0.014, m.metal)}
          {box([0.42, 1.62, -1.12], [0.02, 0.24, 0.36], m.trim)}
        </group>
      </group>
    </group>
  );
}

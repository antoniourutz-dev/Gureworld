import { useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Vector3 } from 'three';
import { Band, Block, Disc, Orb } from '../labs/Models';
import { islands, colours, isIsland, type Island, type Voyage } from '../voyage/progress';
import type { WorldRuntimeState } from './RuntimeBridge';
import type { SceneId, InteractableTarget } from '../types/world';
import { InteractionSystem } from '../systems/InteractionSystem';

const gold = '#ffc15c',
  navy = '#143755',
  cloud = '#fff2ca';
function Companion({
  id,
  rt,
  hasFamiliar,
}: {
  id: Island;
  rt: RefObject<WorldRuntimeState>;
  hasFamiliar?: boolean;
}) {
  const ref = useRef<Group>(null),
    tail = useRef<Group>(null),
    eyes = useRef<Group>(null);
  const target = useRef(new Vector3());
  const i = islands.indexOf(id),
    c = colours[i];
  useFrame(({ clock }, delta) => {
    const obj = ref.current,
      r = rt.current;
    if (!obj || !r) return;
    const dt = Math.min(0.05, delta),
      t = clock.elapsedTime;
    // Atlas Familiar occupies playerYaw + 1.93 (r=1.35); step behind-left when both are equipped.
    const a = r.playerYaw + (hasFamiliar ? 2.52 : 2.03);
    const radius = hasFamiliar ? 1.74 : 1.22;
    const baseHeight = hasFamiliar ? 1.08 : 0.84;
    const bounce = r.isMoving
      ? 0.18 * Math.abs(Math.sin(t * (r.isRunning ? 11 : 7)))
      : 0.068 * Math.sin(2 * t);
    const dest = target.current.set(
      r.playerPos.x + Math.sin(a) * radius,
      r.playerPos.y + baseHeight + bounce,
      r.playerPos.z + Math.cos(a) * radius,
    );
    if (dest.distanceToSquared(obj.position) > 16) obj.position.copy(dest);
    obj.position.lerp(dest, 1 - Math.exp(-dt * (r.isRunning ? 7 : 4)));
    const desired = r.playerYaw + Math.PI + 0.22 * Math.sin(t * 1.6);
    const arc = desired - obj.rotation.y;
    obj.rotation.y += Math.atan2(Math.sin(arc), Math.cos(arc)) * (1 - Math.exp(-dt * 5));
    obj.rotation.z = 0.09 * Math.sin(t * 3) + (r.isMoving ? 0.14 : 0);
    tail.current!.rotation.z = 0.45 * Math.sin(t * 5);
    eyes.current!.scale.y = (t + i * 0.4) % 3.7 < 0.12 ? 0.1 : 1;
  });
  return (
    <group ref={ref} scale={0.65}>
      <group ref={tail} position={[0, -0.2, -0.25]}>
        <Orb p={[0, 0.18, -0.34]} size={[0.17, 0.23, 0.42]} c={c} />
        <Orb p={[0, 0.24, -0.62]} size={[0.11, 0.16, 0.22]} c={cloud} />
      </group>
      <Orb p={[0, -0.16, 0]} size={[0.42, 0.43, 0.43]} c={c} />
      <Orb p={[0, 0.15, 0.06]} size={[0.63, 0.52, 0.52]} c={c} />
      <Orb p={[0, 0.045, 0.36]} size={[0.518, 0.35, 0.232]} c={cloud} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <group
            position={[s * 0.385, 0.55, 0.09]}
            rotation-z={-s * [0.6, 0.37, 1.08, 0.38, 0.84, 0.18, 0.54, 1.3][i]}
          >
            {[0, 3, 6, 7].includes(i) ? (
              <Disc p={[0, 0.09, 0]} r={0.21} top={0.028} h={0.53} c={c} />
            ) : (
              <Orb p={[0, 0.12, 0]} size={[0.175, i === 5 ? 0.42 : 0.31, 0.13]} c={c} />
            )}
            <Orb p={[0, 0.062, 0.1]} size={[0.088, 0.18, 0.052]} c="#ffbd98" />
          </group>
          <Orb p={[0.38 * s, -0.38, 0.22]} size={[0.145, 0.147, 0.179]} c={cloud} />
          <Orb p={[0.35 * s, -0.015, 0.545]} size={[0.075, 0.046, 0.026]} c="#fc917d" />
        </group>
      ))}
      <group position-y={0.145} ref={eyes}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <Orb p={[0.221 * s, 0, 0.56]} size={[0.073, 0.115, 0.049]} c="#10243a" />
            <Orb p={[0.221 * s - 0.018, 0.04, 0.604]} size={[0.023, 0.031, 0.013]} c="white" light />
          </group>
        ))}
      </group>
      <Orb p={[0, 0.032, 0.595]} size={[0.063, 0.044, 0.03]} c={navy} />
      <mesh position={[0, 0.47, 0.47]}>
        <octahedronGeometry args={[0.105]} />
        <meshStandardMaterial color={gold} emissive="#ef7812" emissiveIntensity={0.42} />
      </mesh>
    </group>
  );
}
function Landmark({ id, level }: { id: Island; level: number }) {
  const c = colours[islands.indexOf(id)];
  switch (id) {
    case 'ku':
      return (
        <group rotation={[0.7, 0.3, 0.5]}>
          <Block p={[0, 0, 0]} size={[0.92, 0.92, 0.92]} c={c} />
          {[-1, 1].map((s) => (
            <group key={s}>
              <Orb p={[0.76 * s, 0, 0]} size={[0.21, 0.21, 0.21]} c={gold} />
              <Orb p={[0, 0.76 * s, 0]} size={[0.21, 0.21, 0.21]} c={gold} />
            </group>
          ))}
        </group>
      );
    case 'natura':
      return (
        <>
          <Disc p={[0, -0.3, 0]} r={0.18} top={0.12} h={1.35} c="#823a26" />
          {[-1, 0, 1].map((s) => (
            <group key={s}>
              <Orb
                p={[0.44 * s, 0.69 - 0.34 * Math.abs(s), 0]}
                size={[0.56, 0.63, 0.54]}
                c={s ? c : '#0f9f71'}
              />
              <Orb p={[0.45 * s, 0.27 - 0.21 * Math.abs(s), 0.435]} size={[0.137, 0.16, 0.14]} c="#ea5b37" />
            </group>
          ))}
        </>
      );
    case 'bira':
      return (
        <group rotation-x={0.46}>
          {[-1, 1].map((s) => (
            <group key={s} position-x={0.5 * s} rotation-z={s * 0.31}>
              <Block p={[0, -0.05, 0]} size={[1, 0.26, 1.27]} c="#14665c" />
              <Block p={[0, 0.14, 0]} size={[0.94, 0.19, 1.22]} c={cloud} />
              {[-1, 0, 1].map((j) => (
                <Block key={j} p={[0, 0.242, j * 0.28]} size={[0.64, 0.015, 0.07]} c={navy} />
              ))}
            </group>
          ))}
          <Orb p={[0, 0.84, 0]} size={[0.22, 0.42, 0.12]} c={c} rz={-0.5} />
        </group>
      );
    case 'historia':
      return (
        <>
          <Disc p={[0, -0.21, 0]} r={0.72} top={0.66} c={cloud} h={1.3} />
          <Disc p={[0, 0.41, 0]} r={0.806} h={0.16} c={c} />
          <Disc p={[0, 0.99, 0]} r={0.931} top={0} h={1.08} c="#c44c3d" />
          {[0, 1, 2, 3].map((j) => (
            <group rotation-y={(j * Math.PI) / 2} key={j}>
              <Block p={[0, -0.18, 0.69]} size={[0.31, 0.59, 0.064]} c="#225673" />
            </group>
          ))}
        </>
      );
    case 'arte':
      return (
        <>
          {['#ff626a', '#ffb438', '#ffed73', '#39e593', '#3cc6ff', '#813ae0'].map((col, j) => (
            <group rotation-z={(j * Math.PI) / 3} key={col}>
              <Orb p={[0, 0.57, 0]} size={[0.28, 0.6, 0.16]} c={col} />
            </group>
          ))}
          <Orb p={[0, 0, 0.15]} size={[0.325, 0.325, 0.28]} c={cloud} />
        </>
      );
    case 'doinu':
      return (
        <>
          <Block p={[0.12, 0.66, 0]} size={[1.14, 0.24, 0.21]} c={gold} rz={0.15} />
          {[-1, 1].map((s) => (
            <group key={s} position={[0.46 * s, s * 0.08, 0]}>
              <Block p={[0.14, 0, 0]} size={[0.17, 1.36, 0.2]} c={gold} />
              <Orb p={[-0.1, -0.62, 0]} size={[0.389, 0.29, 0.26]} c={c} rz={0.31} />
            </group>
          ))}
        </>
      );
    case 'zientzia':
      return (
        <group rotation-z={0.44}>
          <Orb p={[0, 0, 0]} size={[0.67, 0.67, 0.67]} c={c} />
          <group rotation-x={1.24}>
            <Band p={[0, 0, 0]} r={1.02} w={0.102} c={gold} />
            <Orb p={[0.98, 0, 0]} size={[0.14, 0.14, 0.14]} c={cloud} />
          </group>
        </group>
      );
    case 'english':
      return (
        <>
          <group scale={[1.41, 0.63, 1]}>
            <Disc p={[0, -0.45, 0]} r={0.48} top={0.81} h={0.8} c="#a14834" />
          </group>
          <Disc p={[0, 0.54, 0]} r={0.044} c={gold} h={1.41} />
          <mesh position={[0.4, 0.56, 0]}>
            <coneGeometry args={[0.512, 1.08, 3]} />
            <meshStandardMaterial color={cloud} />
          </mesh>
          <Block p={[-0.27, 1.11, 0]} size={[0.54, 0.28, 0.05]} c={level > 2 ? gold : '#fd5c35'} />
        </>
      );
  }
}
function Sanctuary({ id, level, open }: { id: Island; level: number; open: () => void }) {
  const ref = useRef<Group>(null),
    spin = useRef<Group>(null);
  const c = colours[islands.indexOf(id)];
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (!ref.current || !spin.current) return;
    ref.current.position.y = 0.6 + 0.12 * Math.sin(1.7 * t);
    spin.current.rotation.y = 0.6 + 0.69 * Math.sin(t * 0.84);
    spin.current.position.y = 1.44 + 0.063 * Math.sin(t * 2.35);
  });
  return (
    <group
      position={[-3.8, 0, 3.8]}
      onClick={(e) => {
        e.stopPropagation();
        open();
      }}
    >
      <group ref={ref} scale={level === 3 ? 1.18 : 0.93}>
        <Disc p={[0, 0, 0]} r={0.32} top={1.32} h={0.81} c={navy} />
        <Disc p={[0, 0.39, 0]} r={1.34} h={0.12} c={gold} />
        <Disc p={[0, 0.49, 0]} r={1.24} h={0.11} c={c} />
        <group ref={spin} scale={0.77}>
          <Landmark id={id} level={level} />
        </group>
        {level > 1 && <Band p={[0, 1.63, -0.44]} r={1.49} c={gold} w={0.074} />}
        {level === 3 &&
          [-1, 1].map((s) => (
            <group key={s} position={[s * 1.29, 0.91, -0.1]}>
              <Disc p={[0, 0, 0]} r={0.104} top={0.39} h={0.42} c={navy} />
              <mesh position-y={0.57}>
                <octahedronGeometry args={[0.3]} />
                <meshStandardMaterial color={gold} emissive="#ff8823" emissiveIntensity={0.46} />
              </mesh>
            </group>
          ))}
      </group>
      {level > 1 &&
        [-1, 1].map((s) => (
          <group key={s} position={[s * 10.4 + 3.8, level === 3 ? 7.4 : 5.8, -11]} scale={1.6}>
            <Disc p={[0, 0, 0]} r={0.2} top={1.46} h={1.69} c={navy} />
            <Disc p={[0, 0.87, 0]} r={1.5} h={0.15} c={c} />
            <group position-y={1.96}>
              <Landmark level={level} id={id} />
            </group>
          </group>
        ))}
    </group>
  );
}
export function Growth({
  v,
  level,
  scene,
  rt,
  act,
  hasFamiliar,
}: {
  v: Voyage;
  level: number;
  scene: SceneId;
  rt: RefObject<WorldRuntimeState>;
  act: (a: InteractableTarget) => void;
  hasFamiliar?: boolean;
}) {
  return (
    <>
      {v.friend && <Companion id={v.friend} rt={rt} hasFamiliar={hasFamiliar} />}
      {isIsland(scene) && level > 0 && (
        <Sanctuary
          id={scene}
          level={level}
          open={() => {
            const target = InteractionSystem.getInteractablesForScene(scene).find(
              (x) => x.type === 'workbench',
            );
            if (target) act(target);
          }}
        />
      )}
      {v.ending &&
        (scene === 'english' || scene === 'exterior') &&
        Array.from({ length: 8 }, (_, j) => (
          <Orb
            key={j}
            p={[(j - 3.5) * 3.1, 10.6 + Math.sin(j * 0.93), -13]}
            c={v.ending === 'stars' ? '#9ae6ff' : '#ffce55'}
            size={[0.26, 0.26, 0.26]}
            light
          />
        ))}
    </>
  );
}

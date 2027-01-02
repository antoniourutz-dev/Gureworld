import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { dress } from '../figure/paint';
import { bikeParts, boardParts, carParts, ponyParts, type Stuff } from './garage';
import { crank, fork, wheelAt } from './rides';
import type { WorldRuntimeState } from './RuntimeBridge';
import type { Made } from './shapes';

/** One set of materials for every machine: lacquer, chrome, leather, rubber and coat. */
export function useStuff(color: string, trim: string) {
  const m = useMemo(() => {
    const std = (c: string, roughness: number, more: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: c, roughness, ...more });
    const gloss = (c: string, rough = 0.34) => new T.MeshPhysicalMaterial({ color: c, roughness: rough, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.15 });
    return {
      paint: gloss('#888'),
      trim: gloss('#888', 0.42),
      cream: std('#fbf1da', 0.42),
      rubber: std('#1c1f24', 0.9),
      chrome: std('#dde4e9', 0.17, { metalness: 1, envMapIntensity: 1.5 }),
      leather: std('#8c5228', 0.55),
      wood: std('#a86f3c', 0.5),
      wicker: std('#c9975a', 0.85),
      dark: std('#23272e', 0.75),
      lamp: std('#fff8dc', 0.12, { emissive: '#ffe6a0', emissiveIntensity: 0.75 }),
      red: std('#c41d14', 0.2, { emissive: '#ff2a14', emissiveIntensity: 0.4 }),
      amber: std('#ff9a1f', 0.25, { emissive: '#ff8a00', emissiveIntensity: 0.35 }),
      green: std('#17a558', 0.2, { emissive: '#12c060', emissiveIntensity: 0.6 }),
      coat: dress(std('#9a5c34', 0.68), { rim: 0.4, glow: '#ffd9b0' }),
      mealy: dress(std('#d9b793', 0.75), { rim: 0.3 }),
      hoof: dress(std('#4a2c1d', 0.66), { rim: 0.35, glow: '#ffd9b0' }),
      eye: std('#17100d', 0.06, { envMapIntensity: 1.6 }),
      white: std('#ffffff', 0.3, { emissive: '#ffffff', emissiveIntensity: 0.25 }),
      apple: std('#d8342a', 0.3),
      glow: std('#38bdf8', 0.2, { emissive: '#06b6d4', emissiveIntensity: 1.6 }),
      deck: std('#1e2f3d', 0.32, { metalness: 0.6 }),
      mane: std('#2e1c14', 0.6, { vertexColors: true, side: T.DoubleSide }),
      glass: new T.MeshPhysicalMaterial({ color: '#dff2fa', roughness: 0.04, transparent: true, opacity: 0.26, side: T.DoubleSide, depthWrite: false, envMapIntensity: 2 }),
      flag: std('#fff', 0.8, { side: T.DoubleSide }),
    } satisfies Record<Stuff | 'mane' | 'glass' | 'flag', T.Material>;
  }, []);
  useEffect(() => {
    m.paint.color.set(color);
    m.trim.color.set(trim);
    m.flag.color.set(trim);
  }, [m, color, trim]);
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  return m;
}
export type StuffSet = ReturnType<typeof useStuff>;
/** Draws a finished set of pieces. */
export function Build({ of, m }: { of: Made<Stuff>; m: StuffSet }) {
  return (
    <>
      {of.map(({ m: k, g }) => (
        <mesh key={k} geometry={g} material={m[k]} castShadow={k !== 'glow' && k !== 'lamp'} receiveShadow={k === 'paint' || k === 'coat' || k === 'leather'} dispose={null} />
      ))}
    </>
  );
}
/** Pops with a small overshoot, like something that has just arrived. */
export const arrive = (t: number) => {
  const k = Math.min(1, t / 0.42) - 1;
  return 1 + 2.4 * k * k * k + 1.4 * k * k;
};

const puffs = 26;
const _o = new T.Object3D(),
  _c = new T.Color();
/** Dust and blades of grass thrown up by wheels and hooves. */
function Dust({ rt }: { rt: RefObject<WorldRuntimeState> }) {
  const ref = useRef<T.InstancedMesh>(null),
    list = useRef(Array.from({ length: puffs }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, age: 9, size: 1 }))),
    next = useRef(0),
    wait = useRef(0);
  const mat = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d')!,
      soft = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    soft.addColorStop(0, '#ffffffd0');
    soft.addColorStop(0.45, '#ffffff70');
    soft.addColorStop(1, '#ffffff00');
    x.fillStyle = soft;
    x.fillRect(0, 0, 64, 64);
    return new T.MeshLambertMaterial({ map: new T.CanvasTexture(c), transparent: true, opacity: 0.75, depthWrite: false });
  }, []);
  const geo = useMemo(() => new T.PlaneGeometry(2, 2), []);
  useEffect(() => () => (mat.map?.dispose(), mat.dispose(), geo.dispose()), [mat, geo]);
  useFrame(({ camera }, raw) => {
    const r = rt.current,
      dt = Math.min(raw, 0.05),
      v = Math.hypot(r.playerVel.x, r.playerVel.z);
    const on = r.hoverboardActive && !r.flying && r.isGrounded && v > 7 && r.vehicle !== 'helikoptero' && r.vehicle !== 'hegazkina' && r.vehicle !== 'herensuge' && r.scene === 'exterior';
    wait.current -= dt;
    if (on && wait.current < 0) {
      wait.current = 0.075 - Math.min(0.04, v * 0.0016) + (Math.abs(r.steer) > 0.35 ? -0.02 : 0);
      const q = list.current[(next.current = (next.current + 1) % puffs)],
        s = next.current % 2 ? 1 : -1,
        wide = r.vehicle === 'kotxe' ? 0.58 : r.vehicle === 'pottoka' ? 0.15 : 0.03,
        back = r.vehicle === 'kotxe' ? 0.95 : 0.7,
        sy = Math.sin(r.playerYaw),
        cy = Math.cos(r.playerYaw);
      q.x = r.playerPos.x + cy * wide * s - sy * back;
      q.z = r.playerPos.z - sy * wide * s - cy * back;
      q.y = r.playerPos.y + 0.12;
      q.vx = r.playerVel.x * 0.16 + (Math.random() - 0.5) * 1.1;
      q.vz = r.playerVel.z * 0.16 + (Math.random() - 0.5) * 1.1;
      q.vy = 0.7 + Math.random() * 0.8;
      q.size = 0.17 + Math.random() * 0.13 + (r.vehicle === 'kotxe' ? 0.06 : 0);
      q.age = 0;
      _c.set(Math.random() < 0.25 ? '#b9cf8d' : '#e9dcbd');
      ref.current!.setColorAt(next.current, _c);
      ref.current!.instanceColor!.needsUpdate = true;
    }
    let any = false;
    list.current.forEach((q, i) => {
      q.age += dt * 1.5;
      if (q.age < 1) {
        any = true;
        q.x += q.vx * dt;
        q.z += q.vz * dt;
        q.y += q.vy * dt * (1 - q.age);
      }
      _o.position.set(q.x, q.y, q.z);
      _o.quaternion.copy(camera.quaternion);
      _o.scale.setScalar(q.age < 1 ? q.size * Math.sin(Math.min(1, q.age * 1.25 + 0.16) * Math.PI) * (1 + q.age * 1.4) : 0.0001);
      _o.updateMatrix();
      ref.current!.setMatrixAt(i, _o.matrix);
    });
    ref.current!.visible = any;
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, puffs]} frustumCulled={false} />;
}

/** Bike, pony, car and flying board. The plane and the dragon live in Flyers. */
export function VehicleModels({ rt, color, trim, board }: { rt: RefObject<WorldRuntimeState>; color: string; trim: string; board?: [deck: string, glow: string] }) {
  const root = useRef<T.Group>(null),
    bike = useRef<T.Group>(null),
    front = useRef<T.Group>(null),
    pony = useRef<T.Group>(null),
    car = useRef<T.Group>(null),
    plank = useRef<T.Group>(null);
  const spin = useRef<(T.Group | null)[]>([]),
    legs = useRef<(T.Group | null)[]>([]),
    knees = useRef<(T.Group | null)[]>([]),
    ears = useRef<T.Group>(null),
    tail = useRef<T.Group>(null),
    chassis = useRef<T.Group>(null),
    helm = useRef<T.Group>(null),
    cranks = useRef<T.Group>(null),
    pedals = useRef<(T.Group | null)[]>([]),
    turned = useRef<(T.Group | null)[]>([]),
    signs = useRef<(T.Mesh | null)[]>([]),
    flag = useRef<T.Mesh>(null);
  const m = useStuff(color, trim);
  const s = useRef({ go: 0, v: 0, dive: 0, lean: 0, since: 9, kind: '', signal: 0 });
  const g = useMemo(() => ({ bike: bikeParts(), pony: ponyParts(), car: carParts(), board: boardParts() }), []);
  useEffect(() => {
    if (!board) return;
    m.deck.color.set(board[0]);
    m.glow.color.set(board[1]);
    m.glow.emissive.set(board[1]);
  }, [m, board?.[0], board?.[1]]);
  const blink = useMemo(() => [m.amber.clone(), m.amber.clone()], [m]);
  useEffect(() => () => blink.forEach((b) => b.dispose()), [blink]);

  useFrame(({ clock }, raw) => {
    const r = rt.current;
    if (!r || !root.current) return;
    const dt = Math.min(raw, 0.05),
      t = clock.elapsedTime,
      q = s.current;
    const kind = r.scene === 'exterior' ? r.vehicle : 'patinete';
    const on = r.hoverboardActive && r.scene !== 'etxea' && kind !== 'helikoptero' && kind !== 'hegazkina' && kind !== 'herensuge';
    const now = r.hoverboardActive && r.scene !== 'etxea' ? kind : '';
    if (now !== q.kind) {
      q.kind = now;
      q.since = 0;
      if (now) r.fxQueue.push({ x: r.playerPos.x, y: r.playerPos.y + 0.3, z: r.playerPos.z, color: trim, kind: 'jump' });
    }
    q.since += dt;
    r.mounted = q.since;
    root.current.visible = on;
    bike.current!.visible = kind === 'bici';
    pony.current!.visible = kind === 'pottoka';
    car.current!.visible = kind === 'kotxe';
    plank.current!.visible = kind === 'patinete';
    if (!on) return;
    const size = arrive(q.since);
    root.current.scale.setScalar(Math.max(0.05, size));
    const speed = Math.hypot(r.playerVel.x, r.playerVel.z),
      push = (speed - q.v) / Math.max(0.001, dt);
    q.v = speed;
    q.go += speed * dt;
    r.ridden = q.go;
    q.dive = T.MathUtils.damp(q.dive, T.MathUtils.clamp(-push * 0.0035, -0.055, 0.07), 8, dt);
    q.lean = T.MathUtils.damp(q.lean, r.steer, 9, dt);
    r.leaned = q.lean;
    const roll = q.go;
    m.red.emissiveIntensity = push < -6 ? 2.6 : 0.4;
    if (kind === 'bici') {
      for (const i of [0, 1]) spin.current[i]!.rotation.x = roll / 0.34;
      cranks.current!.rotation.x = roll * 1.35;
      pedals.current.forEach((p) => p && (p.rotation.x = -roll * 1.35));
      // The fork turns about its own slanted line.
      const f = front.current!;
      f.quaternion.setFromAxisAngle(fork.up, q.lean * 0.4);
      f.position.copy(fork.at).sub(_v.copy(fork.at).applyQuaternion(f.quaternion));
      bike.current!.rotation.z = -q.lean * 0.26;
    } else if (kind === 'kotxe') {
      for (let i = 0; i < 4; i++) {
        spin.current[2 + i]!.rotation.x = roll / 0.3;
        if (i < 2) turned.current[i]!.rotation.y = q.lean * 0.5;
      }
      const body = chassis.current!;
      body.position.y = Math.sin(t * 26) * 0.0028 + Math.sin(roll * 1.4) * 0.009 * Math.min(1, speed / 9) + Math.sin(q.since * 17) * Math.exp(-q.since * 5) * 0.05;
      body.rotation.set(q.dive, 0, q.lean * 0.055);
      helm.current!.rotation.z = q.lean * 1.1;
      // Indicators blink towards the turn.
      q.signal = Math.abs(q.lean) > 0.28 ? 0.9 : Math.max(0, q.signal - dt);
      const lit = q.signal > 0 && t % 0.7 < 0.36,
        side = q.lean > 0 ? 0 : 1;
      if (Math.abs(q.lean) > 0.2) blink.forEach((b, i) => (b.userData.mine = i === side));
      blink.forEach((b) => (b.emissiveIntensity = lit && b.userData.mine ? 3 : 0.25));
      const cloth = g.car.cloth.attributes.position;
      for (let i = 0; i < cloth.count; i++) cloth.setZ(i, Math.sin(cloth.getX(i) * 16 - t * (4 + speed)) * 0.09 * cloth.getX(i) * 2);
      cloth.needsUpdate = true;
      flag.current!.rotation.y = Math.PI / 2;
    } else if (kind === 'pottoka') {
      const h = pony.current!,
        gait = Math.min(1, speed / 6),
        run = T.MathUtils.smoothstep(speed, 5, 13),
        phase = roll * 0.95;
      h.position.y = Math.abs(Math.sin(phase)) * 0.12 * gait;
      h.rotation.x = Math.sin(phase * 2 + 0.6) * 0.05 * run;
      h.rotation.z = -q.lean * 0.08;
      // Walk: four even beats. Canter: hind legs push together and the front ones reach.
      const walk = [0, Math.PI, Math.PI * 1.5, Math.PI * 0.5],
        canter = [0, 0.75, 2.7, 3.35];
      for (let i = 0; i < 4; i++) {
        const a = phase * 2 + T.MathUtils.lerp(walk[i], canter[i], run),
          back = Math.sin(a),
          lift = Math.max(0, Math.cos(a));
        legs.current[i]!.rotation.x = (back * T.MathUtils.lerp(0.42, 0.78, run) - lift * 0.18) * gait + (i < 2 ? 0 : 0.03);
        knees.current[i]!.rotation.x = (i < 2 ? 1.25 : 0.95) * lift * gait * T.MathUtils.lerp(0.7, 1.15, run);
      }
      const nod = Math.sin(phase * 2 + 1) * 0.09 * gait + (gait < 0.1 ? Math.sin(t * 0.8) * 0.03 : 0);
      turned.current[2]!.rotation.set(nod + (r.emoteTimer > 0 ? -0.22 + Math.sin(t * 14) * 0.05 : 0), q.lean * 0.22, 0);
      ears.current!.rotation.x = Math.sin(t * 0.7) > 0.93 ? Math.sin(t * 24) * 0.02 : 0;
      tail.current!.rotation.set(-0.12 - gait * 0.75 + Math.sin(phase * 2) * 0.12 * gait, 0, Math.sin(t * 2.4) * 0.16 * (1 - gait * 0.6));
    } else {
      const p = plank.current!;
      p.position.y = 0.27 + Math.sin(t * 5.2) * 0.05;
      p.rotation.x = T.MathUtils.damp(p.rotation.x, r.isMoving ? 0.12 - q.dive : 0, 10, dt);
      p.rotation.z = -q.lean * 0.42;
      m.glow.emissiveIntensity = 1.3 + Math.sin(t * 9) * 0.2 + Math.min(1.4, speed * 0.09);
    }
  });

  return (
    <>
      <group ref={root} visible={false}>
        <group ref={bike}>
          <Build of={g.bike.frame} m={m} />
          <group ref={(e) => void (spin.current[1] = e)} position={[0, 0.34, -0.56]}>
            <Build of={g.bike.wheel} m={m} />
          </group>
          <group ref={cranks} position={[0, crank.y, crank.z]}>
            <Build of={g.bike.cranks} m={m} />
            {[1, -1].map((k, i) => (
              <group key={k} ref={(e) => void (pedals.current[i] = e)} position={[k * 0.09, 0, -k * crank.r]} scale-x={k}>
                <Build of={g.bike.pedal} m={m} />
              </group>
            ))}
          </group>
          <group ref={front}>
            <Build of={g.bike.front} m={m} />
            <group ref={(e) => void (spin.current[0] = e)} position={[0, 0.34, 0.62]}>
              <Build of={g.bike.wheel} m={m} />
            </group>
          </group>
        </group>

        <group ref={pony}>
          <Build of={g.pony.body} m={m} />
          {([[-0.15, 0.4], [0.15, 0.4], [-0.15, -0.44], [0.15, -0.44]] as const).map(([x, z], i) => (
            <group key={i} ref={(e) => void (legs.current[i] = e)} position={[x, 0.74, z]}>
              <Build of={g.pony.upper} m={m} />
              <group ref={(e) => void (knees.current[i] = e)} position={[0, -0.34, 0.008]}>
                <Build of={g.pony.lower} m={m} />
                <mesh geometry={g.pony.tuft} material={m.mane} dispose={null} />
              </group>
            </group>
          ))}
          <group position={[0, 1.0, 0.42]}>
            <group ref={(e) => void (turned.current[2] = e)}>
              <group ref={ears} position={[0, -1.0, -0.42]}>
                <Build of={g.pony.head} m={m} />
                <mesh geometry={g.pony.mane} material={m.mane} castShadow dispose={null} />
              </group>
            </group>
          </group>
          <group ref={tail} position={[0, 1.04, -0.63]}>
            <mesh geometry={g.pony.tail} material={m.mane} castShadow dispose={null} />
          </group>
        </group>

        <group ref={car}>
          {([[-0.58, 0.8], [0.58, 0.8], [-0.59, -0.76], [0.59, -0.76]] as const).map(([x, z], i) => (
            <group key={i} ref={(e) => void (i < 2 && (turned.current[i] = e))} position={[x, 0.3, z]}>
              <group ref={(e) => void (spin.current[2 + i] = e)}>
                <Build of={g.car.wheel} m={m} />
              </group>
            </group>
          ))}
          <group ref={chassis}>
            <Build of={g.car.body} m={m} />
            <mesh geometry={g.car.glass} material={m.glass} renderOrder={4} dispose={null} />
            {[1, -1].map((k, i) =>
              [[0.47, 0.505, 1.13], [0.43, 0.57, -1.155]].map(([x, y, z], n) => (
                <mesh key={k + ':' + n} ref={(e) => void (signs.current[i * 2 + n] = e)} position={[k * x, y, z]} scale={[1, 0.8, 0.6]} material={blink[i]}>
                  <sphereGeometry args={[0.042, 14, 10]} />
                </mesh>
              )),
            )}
            {[1, -1].map((k) => (
              <mesh key={k} position={[k * 0.32, 0.585, -1.165]} scale={[1, 1.25, 0.5]} material={m.red}>
                <sphereGeometry args={[0.055, 16, 10]} />
              </mesh>
            ))}
            <group position={[wheelAt.car[0], wheelAt.car[1], wheelAt.car[2]]} rotation-x={wheelAt.car[3]}>
              <group ref={helm}>
                <group rotation-y={Math.PI}>
                  <Build of={g.car.helm} m={m} />
                </group>
              </group>
            </group>
            <mesh ref={flag} geometry={g.car.cloth} material={m.flag} position={[0.43, 1.6, -1.01]} castShadow dispose={null} />
          </group>
        </group>

        <group ref={plank}>
          <Build of={g.board} m={m} />
        </group>
      </group>
      <DustInWorld rt={rt} />
    </>
  );
}
const _v = new T.Vector3();
/** Dust belongs to the ground, not to the rider, so it undoes the rider's own place and heading. */
function DustInWorld({ rt }: { rt: RefObject<WorldRuntimeState> }) {
  const g = useRef<T.Group>(null);
  useFrame(() => {
    const o = g.current!,
      p = o.parent;
    if (!p) return;
    p.updateWorldMatrix(true, false);
    o.matrixAutoUpdate = false;
    o.matrix.copy(p.matrixWorld).invert();
    o.matrixWorldNeedsUpdate = true;
  });
  return (
    <group ref={g}>
      <Dust rt={rt} />
    </group>
  );
}

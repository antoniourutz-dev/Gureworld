import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { calm, Dragon, type DragonTone } from '../figure/Dragon';
import { Helicopter } from './Helicopter';
import { planeParts } from './garage';
import type { WorldRuntimeState } from './RuntimeBridge';
import { arrive, Build, useStuff } from './VehicleModels';

/** Panels of the parachute, alternating two colours. */
const canopy = (() => {
  const g = new T.SphereGeometry(1.75, 48, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
    p = g.attributes.position,
    c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)),
      seam = Math.abs(Math.sin(a * 4)),
      low = 1 - p.getY(i) / 1.75;
    p.setXYZ(i, p.getX(i) * (0.9 + seam * 0.1), p.getY(i) * 0.72 + (1 - seam) * low * -0.12, p.getZ(i) * (0.9 + seam * 0.1));
    const on = Math.sin(a * 4) > 0;
    c.set(on ? [1, 1, 1] : [0.95, 0.3, 0.22], i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
})();

/** The little plane, the grown dragon and the parachute. All follow the player. */
export function Flyers({ rt, color, trim, tone }: { rt: RefObject<WorldRuntimeState>; color: string; trim: string; tone: DragonTone }) {
  const plane = useRef<T.Group>(null),
    prop = useRef<T.Group>(null),
    blur = useRef<T.Mesh>(null),
    beast = useRef<T.Group>(null),
    chute = useRef<T.Group>(null);
  const motion = useRef(calm());
  const spin = useRef(0),
    open = useRef(0),
    lean = useRef({ x: 0, z: 0 });
  const m = useStuff(color, trim),
    c = useMemo(planeParts, []),
    parts = useRef<(T.Group | null)[]>([]);
  const own = useMemo(
    () => ({
      blur: new T.MeshBasicMaterial({ color: '#fff3d8', transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false }),
      silk: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide }),
      cord: new T.LineBasicMaterial({ color: '#fff3d8' }),
    }),
    [],
  );
  useEffect(() => () => Object.values(own).forEach((x) => x.dispose()), [own]);
  const cords = useMemo(() => {
    const p: number[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      p.push(Math.cos(a) * 1.5, 3.32, Math.sin(a) * 1.5, Math.sign(Math.cos(a) || 1) * 0.16, 1.42, 0);
    }
    return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3));
  }, []);
  useEffect(() => () => cords.dispose(), [cords]);

  useFrame(({ clock }, raw) => {
    const r = rt.current,
      dt = Math.min(raw, 0.05),
      t = clock.elapsedTime;
    if (!r || !plane.current || !beast.current || !chute.current) return;
    const on = r.hoverboardActive && r.scene === 'exterior',
      isPlane = on && r.vehicle === 'hegazkina',
      isBeast = on && r.vehicle === 'herensuge';
    plane.current.visible = isPlane;
    beast.current.visible = isBeast;
    const speed = Math.hypot(r.playerVel.x, r.playerVel.z);
    lean.current.x = T.MathUtils.damp(lean.current.x, r.flying ? T.MathUtils.clamp(-r.playerVel.y * 0.045, -0.5, 0.5) : 0, 5, dt);
    lean.current.z = T.MathUtils.damp(lean.current.z, r.flying ? -r.steer * 0.62 : 0, 5, dt);
    if (isPlane) {
      plane.current.rotation.set(lean.current.x + (r.flying ? 0 : -0.07), 0, lean.current.z);
      plane.current.position.y = 0.62 + (r.flying ? Math.sin(t * 1.7) * 0.04 : Math.sin(t * 34) * 0.006);
      spin.current += dt * (9 + speed * 2.4);
      prop.current!.rotation.z = spin.current;
      plane.current.scale.setScalar(Math.max(0.05, arrive(r.mounted ?? 9)));
      // Ailerons, elevator, rudder and wheels do what they do in a real plane.
      const [a, b, e1, e2, ru, w1, w2] = parts.current,
        climb = T.MathUtils.clamp(r.playerVel.y * 0.06, -0.45, 0.45);
      a!.rotation.x = T.MathUtils.damp(a!.rotation.x, -r.steer * 0.5, 9, dt);
      b!.rotation.x = -a!.rotation.x;
      e1!.rotation.x = e2!.rotation.x = T.MathUtils.damp(e1!.rotation.x, climb, 7, dt);
      ru!.rotation.y = T.MathUtils.damp(ru!.rotation.y, -r.steer * 0.55, 8, dt);
      if (!r.flying) w1!.rotation.x = w2!.rotation.x += (speed * dt) / 0.18;
      blur.current!.visible = speed > 3 || r.flying;
    }
    if (isBeast) {
      const k = motion.current;
      k.speed = speed;
      k.air = r.flying ? 1 : 0;
      k.vy = r.playerVel.y;
      k.turn = r.steer;
      k.joy = r.emoteTimer > 0 ? 1 : 0;
    }
    open.current = T.MathUtils.damp(open.current, r.chute ? 1 : 0, r.chute ? 4.5 : 9, dt);
    chute.current.visible = open.current > 0.03;
    chute.current.scale.set(open.current, 0.5 + open.current * 0.5, open.current);
    chute.current.rotation.set(Math.sin(t * 1.3) * 0.07, 0, Math.sin(t * 0.9) * 0.09);
  });
  return (
    <>
      <Helicopter rt={rt} />
      <group ref={plane} visible={false}>
        <Build of={c.body} m={m} />
        <mesh geometry={c.glass} material={m.glass} renderOrder={4} dispose={null} />
        {[1, -1].map((k, i) => (
          <group key={k}>
            <group ref={(e) => void (parts.current[i] = e)} position={[k * 1.28, 1.622, 0.035]}>
              <Build of={c.aileron} m={m} />
            </group>
            <group ref={(e) => void (parts.current[2 + i] = e)} position={[k * 0.02, 0.065, -1.9]}>
              {i === 0 && <Build of={c.elevator} m={m} />}
            </group>
            <group ref={(e) => void (parts.current[5 + i] = e)} position={[k * 0.45, -0.62, 0.6]}>
              <Build of={c.wheel} m={m} />
            </group>
          </group>
        ))}
        <group ref={(e) => void (parts.current[4] = e)} position={[0, 0.1, -1.86]}>
          <Build of={c.rudder} m={m} />
        </group>
        <group ref={prop} position-z={1.46}>
          <Build of={c.prop} m={m} />
        </group>
        <mesh ref={blur} position-z={1.47} material={own.blur}>
          <circleGeometry args={[0.74, 30]} />
        </mesh>
      </group>
      <group ref={beast} visible={false}>
        <Dragon age={3} tone={tone} motion={motion} scale={1.5} />
      </group>
      <group ref={chute} visible={false} position-y={0.1}>
        <mesh geometry={canopy} material={own.silk} position-y={2.75} castShadow dispose={null} />
        <lineSegments geometry={cords} material={own.cord} />
      </group>
    </>
  );
}

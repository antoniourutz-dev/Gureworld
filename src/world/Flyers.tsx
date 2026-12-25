import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { calm, Dragon, type DragonTone } from '../figure/Dragon';
import { dress } from '../figure/paint';
import type { WorldRuntimeState } from './RuntimeBridge';

const wing = new RoundedBoxGeometry(4.3, 0.1, 0.86, 4, 0.05);
const fin = new RoundedBoxGeometry(1.5, 0.07, 0.5, 3, 0.035);
const rudder = new RoundedBoxGeometry(0.07, 0.62, 0.52, 3, 0.035);
const hull = (() => {
  const pts = [[0.02, -1.95], [0.09, -1.9], [0.2, -1.2], [0.36, -0.4], [0.43, 0.3], [0.42, 0.9], [0.36, 1.2], [0.2, 1.33], [0.02, 1.36]].map(([x, y]) => new T.Vector2(x, y));
  return new T.LatheGeometry(new T.SplineCurve(pts).getPoints(40), 30).rotateX(Math.PI / 2);
})();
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
  const m = useMemo(
    () => ({
      paint: dress(new T.MeshStandardMaterial({ roughness: 0.3, metalness: 0.12 }), { rim: 0.3 }),
      trim: new T.MeshStandardMaterial({ roughness: 0.4 }),
      cream: new T.MeshStandardMaterial({ color: '#fff3d8', roughness: 0.45 }),
      dark: new T.MeshStandardMaterial({ color: '#23272e', roughness: 0.7 }),
      metal: new T.MeshStandardMaterial({ color: '#d5dbe0', roughness: 0.25, metalness: 0.65 }),
      wood: new T.MeshStandardMaterial({ color: '#8a552e', roughness: 0.55 }),
      glass: new T.MeshPhysicalMaterial({ color: '#cfefff', roughness: 0.08, transparent: true, opacity: 0.42, side: T.DoubleSide }),
      blur: new T.MeshBasicMaterial({ color: '#fff3d8', transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false }),
      silk: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: T.DoubleSide }),
      cord: new T.LineBasicMaterial({ color: '#fff3d8' }),
    }),
    [],
  );
  useEffect(() => {
    m.paint.color.set(color);
    m.trim.color.set(trim);
  }, [m, color, trim]);
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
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
      <group ref={plane} visible={false}>
        <mesh geometry={hull} material={m.paint} castShadow dispose={null} />
        <mesh rotation-x={Math.PI / 2} position-z={1.1} material={m.trim}>
          <cylinderGeometry args={[0.392, 0.428, 0.3, 30, 1, true]} />
        </mesh>
        {/* Open cockpit */}
        <mesh position={[0, 0.33, -0.02]} scale={[1, 0.5, 1.5]} material={m.dark}>
          <sphereGeometry args={[0.3, 22, 14]} />
        </mesh>
        <mesh position={[0, 0.4, -0.02]} rotation-x={Math.PI / 2} scale={[1, 1.5, 1]} material={m.wood}>
          <torusGeometry args={[0.3, 0.035, 8, 30]} />
        </mesh>
        <mesh position={[0, 0.55, 0.43]} rotation-x={-0.5} material={m.glass}>
          <cylinderGeometry args={[0.3, 0.33, 0.3, 20, 1, true, -0.95, 1.9]} />
        </mesh>
        {/* Two wings, held by struts */}
        <mesh geometry={wing} position={[0, -0.12, 0.3]} material={m.trim} castShadow dispose={null} />
        <mesh geometry={wing} position={[0, 1.62, 0.52]} material={m.paint} castShadow dispose={null} />
        {[-1, 1].map((s) => (
          <group key={s}>
            {[0.16, 0.72].map((z) => (
              <mesh key={z} position={[s * 1.55, 0.75, z - 0.04]} rotation-x={0.12} material={m.wood}>
                <cylinderGeometry args={[0.03, 0.03, 1.74, 8]} />
              </mesh>
            ))}
            <mesh position={[s * 0.42, 1.02, 0.62]} rotation-z={s * 0.24} material={m.metal}>
              <cylinderGeometry args={[0.022, 0.022, 1.25, 8]} />
            </mesh>
            {/* A star on each wing */}
            <mesh position={[s * 1.5, 1.675, 0.52]} rotation-x={-Math.PI / 2} material={m.cream}>
              <circleGeometry args={[0.27, 5]} />
            </mesh>
            <mesh position={[s * 0.4, -0.6, 0.62]} rotation-z={Math.PI / 2} material={m.dark} castShadow>
              <torusGeometry args={[0.16, 0.075, 10, 22]} />
            </mesh>
            <mesh position={[s * 0.4, -0.6, 0.62]} rotation-z={Math.PI / 2} material={m.cream}>
              <cylinderGeometry args={[0.12, 0.12, 0.11, 18]} />
            </mesh>
            <mesh position={[s * 0.3, -0.36, 0.55]} rotation-z={s * 0.4} material={m.metal}>
              <cylinderGeometry args={[0.028, 0.028, 0.5, 8]} />
            </mesh>
          </group>
        ))}
        <mesh geometry={fin} position={[0, 0.06, -1.72]} material={m.paint} castShadow dispose={null} />
        <mesh geometry={rudder} position={[0, 0.36, -1.78]} material={m.trim} castShadow dispose={null} />
        <mesh position-z={1.42} rotation-x={Math.PI / 2} material={m.metal}>
          <coneGeometry args={[0.12, 0.26, 18]} />
        </mesh>
        <group ref={prop} position-z={1.44}>
          {[0, 1].map((i) => (
            <mesh key={i} rotation-z={i * Math.PI} position={[0, i ? -0.36 : 0.36, 0]} rotation-y={0.35} scale={[1, 1, 0.3]} material={m.wood}>
              <capsuleGeometry args={[0.065, 0.56, 5, 10]} />
            </mesh>
          ))}
        </group>
        <mesh ref={blur} position-z={1.45} material={m.blur}>
          <circleGeometry args={[0.74, 30]} />
        </mesh>
      </group>
      <group ref={beast} visible={false}>
        <Dragon age={3} tone={tone} motion={motion} scale={1.5} />
      </group>
      <group ref={chute} visible={false} position-y={0.1}>
        <mesh geometry={canopy} material={m.silk} position-y={2.75} castShadow dispose={null} />
        <lineSegments geometry={cords} material={m.cord} />
      </group>
    </>
  );
}

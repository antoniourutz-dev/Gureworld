import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { dress } from './paint';

/** What a dragon is doing. Whoever moves it writes here every frame. */
export interface DragonMotion {
  /** Metres per second over the ground. */
  speed: number;
  /** 0 on the ground, 1 in the air. */
  air: number;
  vy: number;
  turn: number;
  /** Shows joy: jumps on the ground, loops its tail in the air. */
  joy: number;
}
export const calm = (): DragonMotion => ({ speed: 0, air: 0, vy: 0, turn: 0, joy: 0 });
/** 1 hatchling, 2 young, 3 grown. */
export type DragonAge = 1 | 2 | 3;
export interface DragonTone {
  scale: string;
  belly: string;
  wing: string;
  horn: string;
}
export const tones: Record<'brave' | 'curious' | 'kind' | 'plain', DragonTone> = {
  plain: { scale: '#2fae8c', belly: '#ffe3a3', wing: '#ff9d52', horn: '#fff1d2' },
  brave: { scale: '#e0503a', belly: '#ffdc8f', wing: '#ffb52e', horn: '#fff1d2' },
  curious: { scale: '#3f78e0', belly: '#d9f0ff', wing: '#9c7bff', horn: '#ffe9a8' },
  kind: { scale: '#38b36b', belly: '#fff0b8', wing: '#ff8fb4', horn: '#fff1d2' },
};
const build = { 1: { head: 1.62, neck: 0.62, body: 0.86, wing: 0.55, tail: 0.72, leg: 0.8 }, 2: { head: 1.24, neck: 0.85, body: 0.94, wing: 0.82, tail: 0.9, leg: 0.95 }, 3: { head: 1, neck: 1, body: 1, wing: 1.12, tail: 1.05, leg: 1 } } as const;

/** Rounded body along Z. Each ring: z, height, half width, half depth. */
function loft(rings: [number, number, number, number][], n = 26) {
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  rings.forEach(([z, y, w, h], i) => {
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * Math.PI * 2;
      pos.push(Math.sin(a) * w, y + Math.cos(a) * h, z);
      uv.push(k / n, i / (rings.length - 1));
    }
  });
  for (let i = 0; i < rings.length - 1; i++)
    for (let k = 0; k < n; k++) {
      const a = i * (n + 1) + k,
        b = a + n + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // The seam at the top would show as a line of light.
  const m = g.attributes.normal;
  rings.forEach((_, i) => {
    const a = i * (n + 1),
      b = a + n;
    const x = m.getX(a) + m.getX(b),
      y = m.getY(a) + m.getY(b),
      z = m.getZ(a) + m.getZ(b),
      l = Math.hypot(x, y, z) || 1;
    m.setXYZ(a, x / l, y / l, z / l);
    m.setXYZ(b, x / l, y / l, z / l);
  });
  return g;
}
const smooth = (points: [number, number, number, number][], n: number) => {
  const a = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(p[0], p[1], 0))),
    b = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(p[2], p[3], 0)));
  return Array.from({ length: n }, (_, i): [number, number, number, number] => {
    const p = a.getPoint(i / (n - 1)),
      q = b.getPoint(i / (n - 1));
    return [p.x, p.y, Math.max(0.004, q.x), Math.max(0.004, q.y)];
  });
};
/** Membrane between the leading edge and a scalloped trailing edge. */
function membrane(lead: [number, number][], trail: [number, number][], scallops: number) {
  const g = new T.PlaneGeometry(1, 1, 18, 8),
    p = g.attributes.position,
    A = new T.CatmullRomCurve3(lead.map(([x, z]) => new T.Vector3(x, 0, z))),
    B = new T.CatmullRomCurve3(trail.map(([x, z]) => new T.Vector3(x, 0, z)));
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5,
      v = 0.5 - p.getY(i),
      a = A.getPoint(u),
      b = B.getPoint(u);
    b.z += Math.abs(Math.sin(u * Math.PI * scallops)) * 0.17;
    p.setXYZ(i, a.x + (b.x - a.x) * v, -Math.sin(v * Math.PI) * 0.09 - Math.abs(Math.sin(u * Math.PI * scallops)) * 0.05 * v, a.z + (b.z - a.z) * v);
  }
  g.computeVertexNormals();
  return g;
}
const shapes = (() => {
  let made: ReturnType<typeof make> | null = null;
  const make = () => ({
    body: loft(smooth([[-0.92, 0.02, 0.17, 0.17], [-0.6, 0.02, 0.33, 0.32], [-0.15, 0, 0.45, 0.43], [0.3, 0.03, 0.44, 0.45], [0.68, 0.1, 0.32, 0.36], [0.92, 0.2, 0.2, 0.23]], 24)),
    belly: loft(smooth([[-0.86, -0.02, 0.1, 0.14], [-0.5, -0.04, 0.22, 0.31], [-0.1, -0.05, 0.31, 0.41], [0.32, -0.02, 0.31, 0.43], [0.7, 0.06, 0.22, 0.35], [0.92, 0.17, 0.13, 0.22]], 24)),
    link: loft(smooth([[-0.16, 0, 0.12, 0.12], [-0.02, 0, 0.2, 0.2], [0.18, 0, 0.185, 0.19], [0.34, 0, 0.1, 0.1]], 12), 20),
    skull: loft(smooth([[-0.3, 0.02, 0.05, 0.06], [-0.2, 0.05, 0.2, 0.2], [0, 0.07, 0.275, 0.255], [0.2, 0.02, 0.225, 0.185], [0.4, -0.03, 0.17, 0.12], [0.56, -0.03, 0.135, 0.1], [0.64, -0.04, 0.04, 0.05]], 26)),
    jaw: loft(smooth([[-0.1, 0, 0.12, 0.05], [0.1, -0.01, 0.17, 0.065], [0.34, 0, 0.135, 0.05], [0.5, 0.01, 0.06, 0.035]], 14), 18),
    inner: membrane([[0, 0.3], [0.5, 0.46], [1.05, 0.38]], [[0, -0.62], [0.5, -0.62], [1.05, -0.5]], 1),
    outer: membrane([[0, 0.38], [0.6, 0.26], [1.45, -0.28]], [[0, -0.5], [0.55, -0.62], [1.45, -0.42]], 3),
  });
  return () => (made ??= make());
})();

export function Dragon({ age, tone, motion, scale = 1 }: { age: DragonAge; tone: DragonTone; motion: RefObject<DragonMotion>; scale?: number }) {
  const k = build[age],
    g = shapes();
  const root = useRef<T.Group>(null),
    head = useRef<T.Group>(null),
    jaw = useRef<T.Mesh>(null),
    lids = useRef<T.Group>(null);
  const neck = useRef<(T.Group | null)[]>([]),
    tail = useRef<(T.Group | null)[]>([]),
    legs = useRef<(T.Group | null)[]>([]),
    wings = useRef<(T.Group | null)[]>([]),
    tips = useRef<(T.Group | null)[]>([]);
  const m = useMemo(
    () => ({
      scale: dress(new T.MeshStandardMaterial({ color: tone.scale, roughness: 0.48 }), { rim: 0.5, weave: 0.05, glow: '#eafff6' }),
      belly: dress(new T.MeshStandardMaterial({ color: tone.belly, roughness: 0.6 }), { rim: 0.2 }),
      wing: new T.MeshStandardMaterial({ color: tone.wing, emissive: tone.wing, emissiveIntensity: 0.22, roughness: 0.55, side: T.DoubleSide }),
      horn: new T.MeshStandardMaterial({ color: tone.horn, roughness: 0.4 }),
      eye: new T.MeshPhysicalMaterial({ color: '#fffdf4', roughness: 0.15, clearcoat: 1 }),
      iris: new T.MeshPhysicalMaterial({ color: '#ffb01f', emissive: '#c25a00', emissiveIntensity: 0.35, roughness: 0.15, clearcoat: 1 }),
      dark: new T.MeshPhysicalMaterial({ color: '#17131c', roughness: 0.12, clearcoat: 1 }),
      shine: new T.MeshBasicMaterial({ color: '#ffffff' }),
    }),
    [tone],
  );
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  const s = useRef({ flap: 0, step: 0, air: 0, blink: 2, turn: 0 });

  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      t = clock.elapsedTime,
      q = motion.current,
      v = s.current;
    if (!q || !root.current) return;
    const damp = T.MathUtils.damp;
    v.air = damp(v.air, q.air, 6, dt);
    v.turn = damp(v.turn, q.turn, 6, dt);
    const effort = 0.55 + Math.max(0, q.vy) * 0.09 + (q.speed < 6 ? 0.45 : 0) + q.joy * 0.4;
    v.flap += dt * T.MathUtils.lerp(1.4, 5.4 * Math.min(1.5, effort) + 1.2, v.air) * (age === 1 ? 1.8 : 1);
    v.step += dt * q.speed * 1.9;
    const beat = Math.sin(v.flap),
      walk = (1 - v.air) * Math.min(1, q.speed / 3);
    root.current.position.y = beat * -0.09 * v.air + Math.abs(Math.sin(v.step)) * 0.05 * walk + Math.max(0, Math.sin(t * 7)) * 0.22 * q.joy * (1 - v.air) + Math.sin(t * 1.7) * 0.012;
    root.current.rotation.x = -T.MathUtils.clamp(q.vy * 0.045, -0.45, 0.45) * v.air;
    root.current.rotation.z = -v.turn * 0.55 * v.air;
    neck.current.forEach((n, i) => {
      if (!n) return;
      n.rotation.x = T.MathUtils.lerp([-0.95, 0.1, 0.42][i], [-0.3, 0.12, 0.16][i], v.air) + Math.sin(t * 1.6 + i) * 0.03;
      n.rotation.y = v.turn * 0.24 + Math.sin(t * 0.6 + i * 0.4) * 0.07 * (1 - v.air);
    });
    if (head.current) {
      head.current.rotation.x = T.MathUtils.lerp(0.42, 0.02, v.air) + Math.sin(t * 1.6 + 2) * 0.04;
      head.current.rotation.z = Math.sin(t * 0.45) * 0.14 * (1 - v.air);
    }
    if (jaw.current) jaw.current.rotation.x = 0.06 + Math.max(0, Math.sin(t * 0.9)) * 0.05 + q.joy * 0.34;
    tail.current.forEach((n, i) => {
      if (!n) return;
      n.rotation.y = Math.sin(t * (1.6 + q.joy * 5) - i * 0.55) * (0.1 + q.joy * 0.1) - v.turn * 0.12;
      n.rotation.x = T.MathUtils.lerp(i < 2 ? -0.16 : 0.09, 0.02, v.air) + Math.sin(v.flap - i * 0.5) * 0.045 * v.air;
    });
    legs.current.forEach((n, i) => n && (n.rotation.x = T.MathUtils.lerp(Math.sin(v.step + [0, Math.PI, Math.PI, 0][i]) * 0.6 * walk, i < 2 ? 0.9 : 1.15, v.air)));
    for (const side of [0, 1]) {
      const w = wings.current[side],
        tip = tips.current[side],
        d = side ? 1 : -1;
      if (!w || !tip) continue;
      // Folded against the back on the ground, a full beat in the air.
      w.rotation.z = d * T.MathUtils.lerp(0.55 + Math.sin(t * 1.5) * 0.03, beat * 0.62 + 0.12, v.air);
      w.rotation.y = d * T.MathUtils.lerp(1.12, -0.05, v.air);
      tip.rotation.z = d * T.MathUtils.lerp(-0.5, Math.sin(v.flap - 0.9) * 0.55, v.air);
      tip.rotation.y = d * T.MathUtils.lerp(0.42, -0.08, v.air);
    }
    v.blink -= dt;
    if (v.blink < -0.13) v.blink = 1.6 + ((t * 7.3) % 3);
    if (lids.current) lids.current.scale.y = v.blink < 0 ? 0.08 : 1;
  });

  const link = (list: RefObject<(T.Group | null)[]>, i: number, n: number, w: number, len: number, shrink: number, dir: 1 | -1, end: React.ReactNode): React.ReactNode =>
    i === n ? (
      end
    ) : (
      <group ref={(e) => void (list.current[i] = e)} position-z={i ? dir * len : 0}>
        <mesh geometry={g.link} material={m.scale} scale={[w, w, (len / 0.2) * dir]} castShadow dispose={null} />
        <mesh geometry={g.link} material={m.belly} position-y={-w * 0.045} scale={[w * 0.74, w * 0.9, (len / 0.2) * dir * 0.98]} dispose={null} />
        <mesh position={[0, w * 0.21, dir * len * 0.45]} rotation-x={-0.35} material={m.horn}>
          <coneGeometry args={[0.04 * w + 0.012, 0.15 * w + 0.03, 7]} />
        </mesh>
        {link(list, i + 1, n, w * shrink, len, shrink, dir, end)}
      </group>
    );
  return (
    <group scale={scale}>
      <group ref={root}>
        <group position-y={0.72 * k.leg + 0.08}>
          <group scale={k.body}>
            <mesh geometry={g.body} material={m.scale} castShadow receiveShadow dispose={null} />
            <mesh geometry={g.belly} material={m.belly} position-y={-0.055} dispose={null} />
            {[-0.66, -0.38, -0.1, 0.62].map((z, i) => (
              <mesh key={z} position={[0, 0.4 + [-0.06, 0.03, 0.05, 0.08][i], z]} rotation-x={-0.35} material={m.horn}>
                <coneGeometry args={[0.055, 0.2, 7]} />
              </mesh>
            ))}
          </group>
          <group position={[0, 0.2 * k.body, 0.78 * k.body]}>
            {link(
              neck,
              0,
              3,
              1.06 * k.body,
              0.3 * k.neck,
              0.86,
              1,
              <group ref={head} position-z={0.3 * k.neck} scale={k.head}>
                <mesh geometry={g.skull} material={m.scale} castShadow dispose={null} />
                <mesh ref={jaw} geometry={g.jaw} material={m.belly} position={[0, -0.115, 0.06]} dispose={null} />
                <group ref={lids} position={[0, 0.115, 0.1]}>
                  {[-1, 1].map((d) => (
                    <group key={d} position={[d * 0.185, 0, 0]} rotation-y={d * 0.78}>
                      <mesh material={m.eye} scale={[0.98, 1.12, 0.62]}>
                        <sphereGeometry args={[0.105, 20, 16]} />
                      </mesh>
                      <mesh material={m.iris} position={[-d * 0.008, 0, 0.034]} scale={[0.92, 1.1, 0.55]}>
                        <sphereGeometry args={[0.078, 18, 14]} />
                      </mesh>
                      <mesh material={m.dark} position={[-d * 0.01, 0, 0.054]} scale={[0.62, 1.25, 0.5]}>
                        <sphereGeometry args={[0.052, 16, 12]} />
                      </mesh>
                      <mesh material={m.shine} position={[0.022, 0.034, 0.079]}>
                        <sphereGeometry args={[0.015, 10, 8]} />
                      </mesh>
                    </group>
                  ))}
                </group>
                {[-1, 1].map((d) => (
                  <group key={d}>
                    <mesh position={[d * 0.075, 0.035, 0.545]} material={m.dark}>
                      <sphereGeometry args={[0.02, 10, 8]} />
                    </mesh>
                    <mesh position={[d * 0.13, 0.31, -0.13]} rotation={[-0.75, 0, -d * 0.28]} material={m.horn} castShadow>
                      <coneGeometry args={[0.05, age === 1 ? 0.13 : 0.34, 10]} />
                    </mesh>
                    <mesh position={[d * 0.27, 0.05, -0.16]} rotation={[-0.4, 0, -d * 1.25]} scale={[0.4, 1, 1]} material={m.wing}>
                      <coneGeometry args={[0.1, 0.27, 10]} />
                    </mesh>
                    <mesh position={[d * 0.165, 0.238, 0.11]} rotation={[0.1, d * 0.6, -d * 0.3]} material={m.scale}>
                      <capsuleGeometry args={[0.026, 0.12, 5, 10]} />
                    </mesh>
                  </group>
                ))}
              </group>,
            )}
          </group>
          <group position={[0, 0.02, -0.78 * k.body]}>
            {link(
              tail,
              0,
              7,
              0.86 * k.body,
              0.31 * k.tail,
              0.79,
              -1,
              <mesh position-z={-0.36 * k.tail} rotation-x={-Math.PI / 2} scale={[1, 1, 0.25]} material={m.wing} castShadow>
                <coneGeometry args={[0.17, 0.34, 4]} />
              </mesh>,
            )}
          </group>
          {(
            [
              [-0.31, 0.45],
              [0.31, 0.45],
              [-0.33, -0.45],
              [0.33, -0.45],
            ] as const
          ).map(([x, z], i) => (
            <group key={i} ref={(e) => void (legs.current[i] = e)} position={[x * k.body, -0.1, z * k.body]} scale={k.leg}>
              <mesh position-y={-0.14} scale={[0.8, 1.25, 1]} material={m.scale} castShadow>
                <sphereGeometry args={[0.19, 18, 14]} />
              </mesh>
              <mesh position-y={-0.42} material={m.scale} castShadow>
                <capsuleGeometry args={[0.095, 0.28, 6, 14]} />
              </mesh>
              <mesh position={[0, -0.63, 0.06]} scale={[1, 0.6, 1.35]} material={m.scale} castShadow>
                <sphereGeometry args={[0.125, 16, 12]} />
              </mesh>
              {[-0.07, 0, 0.07].map((a) => (
                <mesh key={a} position={[a, -0.67, 0.22]} rotation-x={1.45} material={m.horn}>
                  <coneGeometry args={[0.026, 0.09, 7]} />
                </mesh>
              ))}
            </group>
          ))}
          {[0, 1].map((side) => {
            const d = side ? 1 : -1;
            return (
              <group key={side} ref={(e) => void (wings.current[side] = e)} position={[d * 0.27 * k.body, 0.27 * k.body, 0.22 * k.body]} scale={k.wing * 1.45}>
                <group scale-x={d}>
                  <mesh geometry={g.inner} material={m.wing} castShadow dispose={null} />
                </group>
                <mesh position={[d * 0.52, 0.02, 0.42]} rotation={[0, -d * 0.02, Math.PI / 2]} material={m.scale} castShadow>
                  <capsuleGeometry args={[0.045, 0.98, 5, 12]} />
                </mesh>
                <group ref={(e) => void (tips.current[side] = e)} position-x={d * 1.05}>
                  <group scale-x={d}>
                    <mesh geometry={g.outer} material={m.wing} castShadow dispose={null} />
                  </group>
                  <mesh position={[d * 0.7, 0.015, 0.1]} rotation={[0, d * 0.45, Math.PI / 2]} material={m.scale}>
                    <capsuleGeometry args={[0.028, 1.45, 5, 10]} />
                  </mesh>
                  <mesh position={[0, 0.06, 0.45]} rotation-x={0.7} material={m.horn}>
                    <coneGeometry args={[0.035, 0.16, 8]} />
                  </mesh>
                </group>
              </group>
            );
          })}
        </group>
      </group>
    </group>
  );
}

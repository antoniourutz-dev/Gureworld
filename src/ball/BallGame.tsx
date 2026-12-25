import { useMemo, useRef, useState, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Label } from '../grand/Kit';
import { isleLook } from '../sky/look';
import type { SkyId } from '../sky/plan';
import { AudioManager } from '../systems/AudioManager';
import { CollisionSystem } from '../systems/CollisionSystem';
import type { AppLanguage } from '../types/world';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { fieldOf, goalPost } from './field';
import { nextKick, type Kick } from './quiz';

const R = 0.6;
const colors = ['#e8534f', '#2f8fe6', '#ffb52e', '#33a96a'];
/** Six panels and two caps, like a beach ball. */
const panels = (() => {
  const g = new T.SphereGeometry(R, 30, 20),
    c: number[] = [],
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)),
      on = Math.abs(p.getY(i)) > R * 0.9 || Math.sin(a * 3) > 0;
    c.push(...(on ? [1, 1, 1] : [0.32, 0.32, 0.34]));
  }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return g;
})();
const post = new T.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.4 });
const rod = new T.CylinderGeometry(0.09, 0.09, 1, 14);
function net() {
  const p: number[] = [],
    { w, h, deep } = goalPost;
  for (let i = 0; i <= 14; i++) {
    const x = (i / 14 - 0.5) * w;
    p.push(x, h, 0, x, h * 0.86, -deep, x, h * 0.86, -deep, x, 0, -deep - 0.3);
  }
  for (let j = 0; j <= 8; j++) {
    const y = (j / 8) * h * 0.86,
      z = -deep - 0.3 * (1 - j / 8);
    p.push(-w / 2, y, z, w / 2, y, z);
    for (const s of [-1, 1]) p.push((s * w) / 2, (j / 8) * h, 0, (s * w) / 2, y, z);
  }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3));
}
/** Balls that roll, bounce and carry an answer. Run into one to kick it. */
export function BallGame({ id, rt, lang, scored, onGoal }: { id: SkyId; rt: RefObject<WorldRuntimeState>; lang: AppLanguage; scored: number; onGoal: () => void }) {
  const field = fieldOf(id),
    ballHome = field.balls;
  const [kick, setKick] = useState<Kick>(() => nextKick(Math.random, id, scored));
  const [cheer, setCheer] = useState<'' | 'yes' | 'no'>('');
  const count = useRef(scored);
  count.current = scored;
  const mesh = useRef<(T.Group | null)[]>([]),
    skin = useRef<(T.Mesh | null)[]>([]),
    tag = useRef<(T.Group | null)[]>([]);
  const balls = useRef(kick.balls.map((_, i) => ({ p: new T.Vector3(ballHome[i][0], R + 2 + i, ballHome[i][1]), v: new T.Vector3(), quiet: 0 })));
  const until = useRef(0);
  const webbing = useMemo(net, []);
  const axis = useMemo(() => new T.Vector3(), []);
  const g = { ...goalPost, ...field.goal },
    cos = Math.cos(g.yaw),
    sin = Math.sin(g.yaw);
  const home = (i: number) => {
    const b = balls.current[i];
    b.p.set(ballHome[i][0], R + 3, ballHome[i][1]);
    b.v.set(0, 0, 0);
  };
  useFrame(({ clock }, raw) => {
    const r = rt.current,
      dt = Math.min(raw, 0.04),
      t = clock.elapsedTime,
      me = r.playerPos;
    if (until.current && t > until.current) {
      until.current = 0;
      setCheer('');
      if (cheer === 'yes') {
        balls.current.forEach((_, i) => home(i));
        setKick((k) => nextKick(Math.random, id, count.current, k.ask.es));
      }
    }
    balls.current.forEach((b, i) => {
      b.quiet = Math.max(0, b.quiet - dt);
      b.v.y -= 17 * dt;
      b.p.addScaledVector(b.v, dt);
      if (b.p.y < R) {
        b.p.y = R;
        if (b.v.y < -1.4) {
          if (Math.hypot(b.p.x - me.x, b.p.z - me.z) < 16) AudioManager.playPianoNote(150, 0.12, Math.min(0.16, -b.v.y * 0.03), 'txalaparta');
          b.v.y *= -0.56;
        } else b.v.y = 0;
        const slow = Math.exp(-dt * 0.75);
        b.v.x *= slow;
        b.v.z *= slow;
      }
      // Walls, tables and posts of the world
      const free = CollisionSystem.resolveHorizontal(b.p.x, b.p.z, b.p.y - R, R, r.scene);
      const nx = free.x - b.p.x,
        nz = free.z - b.p.z,
        n = Math.hypot(nx, nz);
      if (n > 1e-4) {
        const into = (b.v.x * nx + b.v.z * nz) / n;
        if (into < 0) {
          b.v.x -= (nx / n) * into * 1.6;
          b.v.z -= (nz / n) * into * 1.6;
        }
        b.p.x = free.x;
        b.p.z = free.z;
      }
      for (let j = 0; j < i; j++) {
        const o = balls.current[j],
          d = b.p.distanceTo(o.p);
        if (d < R * 2 && d > 0.001) {
          const ux = (b.p.x - o.p.x) / d,
            uz = (b.p.z - o.p.z) / d,
            push = (R * 2 - d) / 2,
            rel = (b.v.x - o.v.x) * ux + (b.v.z - o.v.z) * uz;
          b.p.x += ux * push;
          b.p.z += uz * push;
          o.p.x -= ux * push;
          o.p.z -= uz * push;
          if (rel < 0) {
            b.v.x -= ux * rel;
            b.v.z -= uz * rel;
            o.v.x += ux * rel;
            o.v.z += uz * rel;
          }
        }
      }
      // The kick: running harder sends it further
      const dx = b.p.x - me.x,
        dz = b.p.z - me.z,
        d = Math.hypot(dx, dz);
      if (d < R + 0.52 && Math.abs(b.p.y - R - me.y) < 1.5) {
        const pace = Math.hypot(r.playerVel.x, r.playerVel.z),
          k = Math.max(2.4, pace * 1.45),
          ux = d > 0.01 ? dx / d : Math.sin(r.playerYaw),
          uz = d > 0.01 ? dz / d : Math.cos(r.playerYaw),
          // Aim follows the run more than the exact touch
          ax = pace > 1 ? ux * 0.4 + (r.playerVel.x / pace) * 0.6 : ux,
          az = pace > 1 ? uz * 0.4 + (r.playerVel.z / pace) * 0.6 : uz;
        b.p.x = me.x + ux * (R + 0.53);
        b.p.z = me.z + uz * (R + 0.53);
        if (!b.quiet) {
          b.v.set(ax * k, Math.min(5.2, 0.8 + pace * 0.42), az * k);
          b.quiet = 0.22;
          AudioManager.playPianoNote(190 + i * 24, 0.16, 0.3, 'txalaparta');
        }
      }
      // Across the line?
      const gx = b.p.x - g.x,
        gz = b.p.z - g.z,
        lx = gx * cos - gz * sin,
        lz = gx * sin + gz * cos;
      if (lz < -0.15 && lz > -g.deep - 1.2 && Math.abs(lx) < g.w / 2 && b.p.y < g.h) {
        if (!until.current) {
          if (i === kick.right) {
            AudioManager.playSuccess();
            r.kimuCelebrateTimer = 1.8;
            r.emoteTimer = 1.4;
            for (const s of [-1, 0, 1]) r.fxQueue.push({ x: g.x + cos * s * 1.4, y: 2.2, z: g.z - sin * s * 1.4, color: colors[(s + 5) % 4], kind: 'star' });
            setCheer('yes');
            onGoal();
            until.current = t + 2;
          } else {
            AudioManager.playError();
            setCheer('no');
            until.current = t + 1.3;
            home(i);
          }
        }
        b.v.multiplyScalar(0.9);
        if (lz < -g.deep) b.v.addScaledVector(axis.set(sin, 0, cos), 3);
      }
      const o = mesh.current[i];
      if (!o) return;
      o.position.copy(b.p);
      const pace = Math.hypot(b.v.x, b.v.z);
      if (pace > 0.05) skin.current[i]!.rotateOnWorldAxis(axis.set(b.v.z / pace, 0, -b.v.x / pace), (pace / R) * dt);
      const far = Math.hypot(b.p.x - me.x, b.p.z - me.z);
      tag.current[i]!.visible = far < 15;
    });
  });
  const hue = isleLook[id].hue;
  return (
    <>
      <group position={[g.x, 0, g.z]} rotation-y={g.yaw}>
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={rod} material={post} position={[(s * g.w) / 2, g.h / 2, 0]} scale={[1, g.h, 1]} castShadow dispose={null} />
        ))}
        <mesh geometry={rod} material={post} position={[0, g.h, 0]} rotation-z={Math.PI / 2} scale={[1, g.w + 0.18, 1]} castShadow dispose={null} />
        <lineSegments geometry={webbing}>
          <lineBasicMaterial color="#ffffff" transparent opacity={0.55} />
        </lineSegments>
        <mesh position={[0, 0.045, 1.3]} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[g.w / 2 - 0.09, g.w / 2, 40, 1, Math.PI, Math.PI]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.7} depthWrite={false} />
        </mesh>
        <Label key={cheer + kick.ask.es} text={cheer === 'yes' ? { es: '¡Gol!', eu: 'Gola!', en: 'Goal!' }[lang] : cheer === 'no' ? { es: '¡Esa no!', eu: 'Hori ez!', en: 'Not that one!' }[lang] : kick.ask[lang]} bg={cheer === 'no' ? '#c23b2b' : cheer ? '#2f9a4f' : hue} size={0.78} position={[0, g.h + 0.85, 0]} />
      </group>
      {kick.balls.map((b, i) => (
        <group key={i} ref={(o) => void (mesh.current[i] = o)}>
          <mesh ref={(o) => void (skin.current[i] = o)} geometry={panels} castShadow dispose={null}>
            <meshStandardMaterial color={colors[i]} vertexColors roughness={0.35} />
          </mesh>
          <group ref={(o) => void (tag.current[i] = o)} position-y={R + 0.46}>
            <Label text={b[lang]} bg="#fffaf0" fg="#17324b" size={0.46} />
          </group>
        </group>
      ))}
    </>
  );
}

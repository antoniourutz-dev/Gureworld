import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Bar, Label, Many, P } from '../saber/parts';
import { Flow, House, Smoke } from '../quarter/parts';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { groundHeightAt } from '../systems/CollisionSystem';
import { ovenAt, schoolAt } from '../world/villagePlan';
import { Neighbour } from '../world/NPCMesh';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { breaks, cableZ, itziarAt, posts, stepIndex } from './chapter1';
import { looks } from './people';
import { useStory } from './store';

type V3 = [number, number, number];
const top = 2.9;
/** Where the cable is tied on each post, and the mill at the end. */
const ties: V3[] = [[15.4, 2.4, 3.4], ...posts.map((x): V3 => [x, top + groundHeightAt(x, cableZ, 'exterior', 0), cableZ]), [85.1, 3.2, 10.4]];
const hang = (a: V3, b: V3, k: number, sag: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * sag, a[2] + (b[2] - a[2]) * k];

function Cable({ a, b, broken, live }: { a: V3; b: V3; broken: boolean; live: boolean }) {
  const parts = useMemo(() => {
    const tube = (pts: V3[]) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 18, 0.045, 6);
    if (!broken) return [tube(Array.from({ length: 9 }, (_, i) => hang(a, b, i / 8, 0.55)))];
    // Two ends on the grass, one on each side of the cut
    const half = (p: V3, q: V3) => tube([p, hang(p, q, 0.12, 0.7), [p[0] + (q[0] - p[0]) * 0.22, 0.5, p[2] - 0.1], [p[0] + (q[0] - p[0]) * 0.33, 0.1, p[2] - 0.3], [p[0] + (q[0] - p[0]) * 0.42, 0.1, p[2] - 0.55]]);
    return [half(a, b), half(b, a)];
  }, [broken]);
  useEffect(() => () => parts.forEach((g) => g.dispose()), [parts]);
  return (
    <>
      {parts.map((g, i) => (
        <mesh key={i} geometry={g} castShadow>
          <meshStandardMaterial color="#2a323c" roughness={0.6} />
        </mesh>
      ))}
      {broken && [a, b].map((p, i) => {
        const q = i ? a : b;
        return <P key={i} is="ball" c="#ffb13d" f="glow" s={0.12} position={[p[0] + (q[0] - p[0]) * 0.42, 0.12, p[2] - 0.55]} />;
      })}
      {live && <Flow path={[a, hang(a, b, 0.5, 0.55), b].reverse() as V3[]} n={3} c="#ffe25a" size={0.13} speed={0.5} />}
    </>
  );
}
/** A soft column of light and an arrow over what comes next. */
function Mark({ at }: { at: [number, number] }) {
  const g = useRef<THREE.Group>(null);
  const beam = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 64;
    const x = c.getContext('2d')!,
      l = x.createLinearGradient(0, 0, 0, 64);
    l.addColorStop(0, '#ffe07a00');
    l.addColorStop(1, '#ffe07ab0');
    x.fillStyle = l;
    x.fillRect(0, 0, 4, 64);
    return new THREE.CanvasTexture(c);
  }, []);
  useEffect(() => () => beam.dispose(), [beam]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    g.current!.position.y = 3.3 + Math.sin(t * 2.4) * 0.22;
    g.current!.rotation.y = t * 1.2;
  });
  const y = Math.max(0, groundHeightAt(at[0], at[1], 'exterior', 0));
  return (
    <group position={[at[0], y, at[1]]}>
      <mesh position-y={3}>
        <cylinderGeometry args={[0.95, 0.95, 6, 28, 1, true]} />
        <meshBasicMaterial map={beam} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.14}>
        <ringGeometry args={[0.8, 1.02, 36]} />
        <meshBasicMaterial color="#ffd84a" transparent opacity={0.85} toneMapped={false} />
      </mesh>
      <group ref={g}>
        <P is="cone" c="#ffc42e" f="glow" s={[0.62, 0.72, 0.62]} rotation-x={Math.PI} />
      </group>
    </group>
  );
}
/** Dots on the ground along the way while the explorer is being guided. */
function Way({ rt }: { rt: React.RefObject<WorldRuntimeState> }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    const auto = rt.current.auto,
      p = rt.current.playerPos;
    group.current!.visible = !!auto;
    if (!auto) return;
    let [x, z] = [p.x, p.z],
      i = 0,
      gone = 1.6;
    for (const dot of group.current!.children) {
      while (i < auto.length && Math.hypot(auto[i][0] - x, auto[i][1] - z) < gone) {
        gone -= Math.hypot(auto[i][0] - x, auto[i][1] - z);
        [x, z] = auto[i++];
      }
      dot.visible = i < auto.length;
      if (!dot.visible) continue;
      const d = Math.hypot(auto[i][0] - x, auto[i][1] - z);
      x += ((auto[i][0] - x) / d) * gone;
      z += ((auto[i][1] - z) / d) * gone;
      dot.position.set(x, groundHeightAt(x, z, 'exterior', p.y) + 0.16, z);
      gone = 1.6;
    }
  });
  return (
    <group ref={group} visible={false}>
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.2 - i * 0.012, 18]} />
          <meshBasicMaterial color="#ffe06a" transparent opacity={0.92 - i * 0.08} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
/** Fog that sleeps on the square. It lifts when the lamps come back. */
function Fog({ away, n }: { away: boolean; n: number }) {
  const g = useRef<THREE.Group>(null),
    k = useRef(away ? 0 : 1);
  const mat = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d')!,
      l = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    l.addColorStop(0, '#e9e6f6d0');
    l.addColorStop(0.5, '#dcdcf066');
    l.addColorStop(1, '#dcdcf000');
    x.fillStyle = l;
    x.fillRect(0, 0, 128, 128);
    return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0.5 });
  }, []);
  useEffect(() => () => (mat.map!.dispose(), mat.dispose()), [mat]);
  useFrame(({ clock }, raw) => {
    k.current += ((away ? 0 : 1) - k.current) * Math.min(1, raw * 0.7);
    mat.opacity = 0.5 * k.current;
    g.current!.visible = k.current > 0.03;
    g.current!.position.y = (1 - k.current) * 6;
    g.current!.rotation.y = clock.elapsedTime * 0.012;
  });
  return (
    <group ref={g}>
      {Array.from({ length: n }, (_, i) => {
        const a = i * 2.4,
          r = 12 + (i % 5) * 4.4;
        return <sprite key={i} material={mat} position={[Math.sin(a) * r, 1.1 + (i % 3) * 0.7, Math.cos(a) * r]} scale={[13 + (i % 4) * 2, 4.4, 1]} />;
      })}
    </group>
  );
}
/** Review lanterns floating round the fountain. */
function Lanterns({ n, back }: { n: number; back: number }) {
  const g = useRef<THREE.Group>(null);
  const mats = useMemo(() => Array.from({ length: 4 }, () => new THREE.MeshStandardMaterial({ color: '#ffe9b0', emissive: '#ffb02e', emissiveIntensity: 0.1, roughness: 0.5 })), []);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);
  useFrame(({ clock }, raw) => {
    const t = clock.elapsedTime;
    g.current!.children.forEach((l, i) => {
      const on = i < back;
      mats[i].emissiveIntensity += ((on ? 1.9 : 0.12 + Math.max(0, Math.sin(t * 3 + i * 2)) * 0.16) - mats[i].emissiveIntensity) * Math.min(1, raw * 4);
      l.position.y += ((on ? 3.1 : 1.85) + Math.sin(t * 1.3 + i) * 0.12 - l.position.y) * Math.min(1, raw * 3);
      l.rotation.z = Math.sin(t * 1.1 + i) * 0.08;
    });
  });
  return (
    <group ref={g}>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[(i - (n - 1) / 2) * 1.35, 1.85, 3.9]}>
          <mesh material={mats[i]} scale={[1, 1.15, 1]} castShadow>
            <sphereGeometry args={[0.36, 24, 16]} />
          </mesh>
          {[-0.4, 0.4].map((y) => <P key={y} is="rod" c="#b0422c" s={[0.36, 0.1, 0.36]} position-y={y} />)}
          <P is="rod" c="#b0422c" s={[0.05, 0.3, 0.05]} position-y={-0.58} />
        </group>
      ))}
    </group>
  );
}
/** The flume of the mill: a gate, a channel on stilts and the water that falls on the wheel. */
function Flume({ litres, high }: { litres: number; high: boolean }) {
  const y = high ? 5.1 : 3.7,
    n = Math.round(litres / 22);
  return (
    <group position={[83.45, 0, 11.5]}>
      {[1.8, 4.4].map((z) => (
        <group key={z}>
          {[-0.62, 0.62].map((x) => <Bar key={x} a={[x, -1.2, z]} b={[x * 0.8, y, z]} w={0.13} c="#6b4a2c" />)}
        </group>
      ))}
      <P c="#8a6238" s={[1.15, 0.1, 4.4]} position={[0, y, 2.9]} />
      {[-0.55, 0.55].map((x) => <P key={x} c="#7a5530" s={[0.1, 0.42, 4.4]} position={[x, y + 0.2, 2.9]} />)}
      <P is="box" c="#3f9fd8" f="satin" s={[0.98, 0.16 + litres / 4200, 4.2]} position={[0, y + 0.1, 3]} />
      {/* The gate rises when it opens */}
      <P c="#b0422c" s={[1.05, 0.7, 0.09]} position={[0, y + (litres ? 0.95 : 0.3), 1]} />
      {[-0.55, 0.55].map((x) => <P key={x} c="#6b4a2c" s={[0.1, 1.5, 0.12]} position={[x, y + 0.7, 1]} />)}
      {n > 0 && (
        <Many n={Math.min(44, 10 + n)} c="#9fdcff" f="satin" tick at={(i, o, _, t) => {
          const k = (t * 1.5 + i / Math.min(44, 10 + n)) % 1;
          o.position.set(Math.sin(i * 7.3) * 0.42, y + 0.1 - k * k * (y - 0.2), 0.95 - k * 0.85 + Math.sin(i * 3) * 0.08);
          o.scale.set(0.16, 0.26 + k * 0.2, 0.16);
        }} />
      )}
      {n > 0 && <Smoke at={[0, 0.1, 0.2]} n={7} c="#e8f6ff" rise={0.9} size={0.4} lean={0.1} speed={0.9} />}
    </group>
  );
}
export function StoryScene({ rt, lang, low, shadow }: { rt: React.MutableRefObject<WorldRuntimeState>; lang: AppLanguage; low: boolean; shadow: THREE.CanvasTexture }) {
  const s = useStory(),
    t = translator(lang);
  const itziar = useMemo(() => ({ x: itziarAt[0], z: itziarAt[1], yaw: -2.1, job: 'think' as const, seed: 5 }), []);
  // The line and the mill belong to the valley. Only the story breaks them.
  const over = !s.on || s.chapter > 0,
    fixed = (i: number) => over || s.step > stepIndex(i ? 'reel' : 'wire');
  const power = s.on && (over || s.step > stepIndex('mill'));
  const load = (id: string) => over || (s.loads as string[]).includes(id);
  return (
    <group name="story">
      {posts.map((x) => {
        const y = groundHeightAt(x, cableZ, 'exterior', 0);
        return (
          <group key={x} position={[x, y, cableZ]}>
            <P is="rod" c="#7a5636" f="matt" s={[0.2, 3.3 - Math.min(0, y), 0.2]} position-y={(3.3 + Math.min(0, y)) / 2} />
            <P c="#6a4a2e" f="matt" s={[0.12, 0.12, 0.9]} position-y={2.96} />
            <P is="rod" c="#e9eef2" s={[0.12, 0.16, 0.12]} position-y={3.06} />
          </group>
        );
      })}
      {ties.slice(1).map((b, i) => {
        const cut = breaks.indexOf((i - 1) as (typeof breaks)[number]);
        return <Cable key={i + (cut >= 0 ? String(fixed(cut)) : '')} a={ties[i]} b={b} broken={cut >= 0 && !fixed(cut)} live={power && !low} />;
      })}
      {/* The dynamo, next to the wheel */}
      <group position={[86, 0.9, 10.7]}>
        <P c="#4a5a68" s={[0.9, 1.1, 0.8]} position-y={0.2} />
        <P is="rod" c={power || s.litres ? '#ffd84a' : '#5b6a76'} f={power || s.litres ? 'glow' : 'satin'} s={[0.34, 0.1, 0.34]} position={[0, 0.3, 0.42]} rotation-x={Math.PI / 2} />
      </group>
      <Flume litres={power ? 400 : s.litres} high={s.high} />
      {!over && <Neighbour id="story_itziar" look={looks.itziar} person={itziar} runtimeRef={rt} shadow={shadow} />}
      {!over && <Fog away={s.lit} n={low ? 8 : 18} />}
      {/* The bakery and the school light up when they get their share */}
      <group position={[ovenAt[0], 0, ovenAt[1]]} rotation-y={Math.PI - 0.35}>
        <House lit={load('oven')} w={2.6} h={1.7} d={1.9} c="#f4dcae" roof="#b0422c" />
        <P c="#8a5a32" s={[2.9, 0.1, 0.9]} position={[0, 0.72, 1.3]} />
        {[-0.8, -0.3, 0.25, 0.8].map((x) => <P key={x} is="ball" c="#d9963f" f="matt" s={[0.42, 0.24, 0.3]} position={[x, 0.86, 1.3]} />)}
        <Label text={t('Horno', 'Labea', 'Bakery')} position={[0, 2.95, 1.1]} size={0.5} bg={load('oven') ? '#ffd84a' : '#3a4c5e'} fg={load('oven') ? '#45270d' : '#dfe7ee'} />
        {load('oven') && !low && <Smoke at={[0.7, 2.6, -0.2]} n={8} c="#f4efe6" rise={2.6} size={0.34} speed={0.25} />}
      </group>
      <group position={[schoolAt[0], 0, schoolAt[1]]} rotation-y={Math.PI + 0.35}>
        <House lit={load('school')} w={2.6} h={1.7} d={1.9} c="#dff0f4" roof="#2f7f8c" />
        <Label text={t('Escuela', 'Eskola', 'School')} position={[0, 2.95, 1.1]} size={0.5} bg={load('school') ? '#ffd84a' : '#3a4c5e'} fg={load('school') ? '#45270d' : '#dfe7ee'} />
        <P c="#24584a" s={[1, 0.66, 0.07]} position={[0, 0.62, 1.02]} />
        <P is="ball" c="#e0a53a" f="metal" s={0.3} position={[0, 2.62, 0.4]} />
      </group>
      <Lanterns n={s.lanterns} back={s.back} />
      {s.target && <Mark at={s.target} />}
      <Way rt={rt} />
    </group>
  );
}

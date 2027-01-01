import { output, useSoundTurn } from '../systems/sound';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { animate } from '../figure/rig';
import { modelGeometry } from '../grand/models';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage, AvatarCustomization } from '../types/world';
import { translator } from '../valley/puzzles';
import { IslandGround, SurfaceClock, skyMaterial } from '../world/Finish';
import { HeroBody, useHeroMats, useHeroRig, type Look } from '../world/HeroBody';
import { Leaves, type Crown } from '../world/Nature';
import type { Input } from './engine';
import { at, boosts, bump, coins, count, drive, grid, half, laps, rival, road, speedOf, top, type Car } from './track';

const tones = ['#e8412f', '#2f7fe6', '#ffc21f', '#33b14c', '#a45ee0', '#ff7ab0'];
const drivers: Look[] = [
  { gender: 'chico', hairStyle: 'short', hairColor: '#2c2622', jacketColor: '#2f7fe6', scarfColor: '#ffffff' },
  { gender: 'chica', hairStyle: 'ponytail', hairColor: '#7a2f18', jacketColor: '#ffc21f', scarfColor: '#e8412f' },
  { gender: 'chico', hairStyle: 'curly', hairColor: '#2c1c16', jacketColor: '#33b14c', scarfColor: '#ffe08a', skinColor: '#8d5a3a' },
  { gender: 'chica', hairStyle: 'braids', hairColor: '#b5651d', jacketColor: '#a45ee0', scarfColor: '#8fe3ff' },
  { gender: 'chica', hairStyle: 'bob', hairColor: '#191a22', jacketColor: '#ff7ab0', scarfColor: '#fff2b3' },
];
/** A ribbon that follows the road between two sideways offsets. */
function ribbon(a: number, b: number, y: number, color: (i: number) => THREE.ColorRepresentation) {
  const p: number[] = [],
    c: number[] = [],
    uv: number[] = [],
    idx: number[] = [],
    q = new THREE.Color();
  for (let i = 0; i <= count; i++) {
    const s = at(i);
    q.set(color(i));
    for (const [k, o] of [a, b].entries()) {
      p.push(s.x - s.tz * o, y, s.z + s.tx * o);
      c.push(q.r, q.g, q.b);
      uv.push(k, i / 4);
    }
    if (i < count) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const clearOf = (x: number, z: number) => road.reduce((d, q, i) => (i % 4 ? d : Math.min(d, Math.hypot(q.x - x, q.z - z))), 999);

function Circuit({ low }: { low: boolean }) {
  const parts = useMemo(() => {
    const flat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide });
    const white = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.7, side: THREE.DoubleSide });
    return {
      flat,
      white,
      tar: ribbon(half, -half, 0.04, (i) => (i % 8 < 4 ? '#4b5261' : '#474e5c')),
      soil: ribbon(half + 2.6, -half - 2.6, 0.02, () => '#c4a56c'),
      kerbL: ribbon(half + 0.75, half - 0.15, 0.07, (i) => (Math.floor(i / 3) % 2 ? '#ffffff' : '#e2403a')),
      kerbR: ribbon(-half + 0.15, -half - 0.75, 0.07, (i) => (Math.floor(i / 3) % 2 ? '#ffffff' : '#e2403a')),
    };
  }, []);
  const spots = useMemo(() => {
    const trees: Crown[] = [],
      trunks: [number, number, number][] = [],
      homes: [number, number, number][] = [];
    for (let i = 0; i < 520 && trees.length < (low ? 60 : 150); i++) {
      const x = -170 + ((i * 73.7) % 360),
        z = -55 + ((i * 131.3) % 320),
        d = clearOf(x, z);
      if (d < 15.5) continue;
      const s = 0.8 + ((i * 37) % 10) * 0.05;
      if (i % 17 === 0 && d < 40 && d > 19) homes.push([x, z, i]);
      else {
        trees.push({ x, y: 4.6 * s, z, r: 3 * s, h: 2.7 * s, leaves: low ? 40 : 90, tones: i % 5 === 0 ? ['#a63f1f', '#d6671f', '#f09a26', '#ffd34f'] : ['#3f7f35', '#5f9f3c', '#8cc24a', '#bfe065'] });
        trunks.push([x, z, s]);
      }
    }
    return { trees, trunks, homes };
  }, [low]);
  const wood = useRef<THREE.InstancedMesh>(null);
  const posts = useRef<THREE.InstancedMesh>(null);
  const hills = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const o = new THREE.Object3D(),
      c = new THREE.Color();
    spots.trunks.forEach(([x, z, s], i) => {
      o.position.set(x, 1.6 * s, z);
      o.scale.set(0.5 * s, 3.4 * s, 0.5 * s);
      o.updateMatrix();
      wood.current!.setMatrixAt(i, o.matrix);
    });
    for (let i = 0; i < 160; i++) {
      const q = at(i * 4),
        s = i % 2 ? 1 : -1,
        w = half + 5.6;
      o.position.set(q.x - q.tz * s * w, 0.55, q.z + q.tx * s * w);
      o.rotation.set(0, Math.atan2(q.tx, q.tz), 0);
      o.scale.set(0.5, 1.1, 3.4);
      o.updateMatrix();
      posts.current!.setMatrixAt(i, o.matrix);
      posts.current!.setColorAt(i, c.set(i % 4 < 2 ? '#ffffff' : '#e2403a'));
    }
    o.rotation.set(0, 0, 0);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 6.283;
      o.position.set(10 + Math.sin(a) * 285, -14, 100 + Math.cos(a) * 285);
      const h = 60 + ((i * 47) % 60);
      o.scale.set(58 + ((i * 23) % 30), h, 58 + ((i * 31) % 30));
      o.updateMatrix();
      hills.current!.setMatrixAt(i, o.matrix);
      hills.current!.setColorAt(i, c.set(i % 3 ? '#5d9a4e' : '#4a8a58'));
    }
    for (const m of [wood, posts, hills]) {
      m.current!.instanceMatrix.needsUpdate = true;
      m.current!.computeBoundingSphere();
    }
  }, [spots]);
  const start = at(0),
    yaw = Math.atan2(start.tx, start.tz);
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[10, -0.02, 100]}>
        <circleGeometry args={[320, 40]} />
        <meshStandardMaterial color="#7fbf52" roughness={1} />
      </mesh>
      <group position={[10, 0, 100]}>
        <IslandGround kind="meadow" r={210} y={0} />
      </group>
      {(['soil', 'tar', 'kerbL', 'kerbR'] as const).map((k) => (
        <mesh key={k} geometry={parts[k]} material={parts.flat} receiveShadow />
      ))}
      <instancedMesh ref={wood} args={[undefined, undefined, spots.trunks.length]}>
        <cylinderGeometry args={[0.7, 1, 1, 8]} />
        <meshStandardMaterial color="#6d4a32" />
      </instancedMesh>
      <Leaves list={spots.trees} density={1} />
      <instancedMesh ref={posts} args={[undefined, undefined, 160]} castShadow>
        <boxGeometry />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={hills} args={[undefined, undefined, 26]}>
        <sphereGeometry args={[1, 24, 14]} />
        <meshStandardMaterial roughness={1} />
      </instancedMesh>
      {spots.homes.map(([x, z, i]) => (
        <mesh key={i} geometry={modelGeometry('etxe')} position={[x, 0, z]} rotation-y={i} scale={2.3} castShadow dispose={null}>
          <meshStandardMaterial vertexColors roughness={0.8} />
        </mesh>
      ))}
      {/* Start arch and chequered line */}
      <group position={[start.x, 0, start.z]} rotation-y={yaw}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (half + 1.6), 3.4, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.5, 6.8, 16]} />
            <meshStandardMaterial color="#e2403a" roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 6.6, 0]} castShadow>
          <boxGeometry args={[half * 2 + 4.4, 1.5, 0.6]} />
          <meshStandardMaterial color="#17324b" roughness={0.5} />
        </mesh>
        {Array.from({ length: 24 }, (_, i) => (
          <mesh key={i} position={[-half + 0.6 + (i % 12) * 1.2, 0.06, i < 12 ? -0.6 : 0.6]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[1.2, 1.2]} />
            <meshStandardMaterial color={(i + (i < 12 ? 0 : 1)) % 2 ? '#ffffff' : '#1a1f28'} />
          </mesh>
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <mesh key={i} position={[-7.5 + i * 1.5, 6.6, -0.33]} rotation-y={Math.PI}>
            <planeGeometry args={[0.72, 0.72]} />
            <meshBasicMaterial color={i % 2 ? '#ffffff' : '#ffc21f'} />
          </mesh>
        ))}
      </group>
      {boosts.map(([i, s]) => {
        const q = at(i);
        return (
          <group key={i} position={[q.x - q.tz * s, 0.075, q.z + q.tx * s]} rotation-y={Math.atan2(q.tx, q.tz)}>
            {[0, 1, 2].map((k) => (
              <mesh key={k} position={[0, 0, k * 1.35 - 1.35]} rotation={[-Math.PI / 2, 0, Math.PI]}>
                <circleGeometry args={[1.7, 3, Math.PI / 6]} />
                <meshBasicMaterial color={['#ff8f3a', '#ffc21f', '#fff2a0'][k]} side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        );
      })}
    </>
  );
}
function Wheel({ x, z, spin, steer }: { x: number; z: number; spin: React.RefObject<number>; steer?: React.RefObject<number> }) {
  const g = useRef<THREE.Group>(null),
    w = useRef<THREE.Mesh>(null);
  useFrame(() => {
    w.current!.rotation.x = spin.current;
    if (steer) g.current!.rotation.y = steer.current * 0.45;
  });
  return (
    <group ref={g} position={[x, 0.36, z]}>
      <mesh ref={w} castShadow>
        <primitive object={tyre} attach="geometry" dispose={null} />
        <meshStandardMaterial vertexColors roughness={0.7} />
      </mesh>
    </group>
  );
}
const tyre = (() => {
  const g = new THREE.CylinderGeometry(0.38, 0.38, 0.34, 22);
  g.rotateZ(Math.PI / 2);
  const p = g.attributes.position,
    c: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const rim = Math.hypot(p.getY(i), p.getZ(i)) < 0.05;
    c.push(...(rim ? [0.95, 0.9, 0.75] : [0.09, 0.1, 0.12]));
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  return g;
})();
/** Low, round and shiny: body, bonnet stripe, bumper, seat, wing and lamps. */
function Kart({ car, color, look, n }: { car: React.RefObject<Car[]>; color: string; look: Look; n: number }) {
  const root = useRef<THREE.Group>(null),
    tilt = useRef<THREE.Group>(null),
    flame = useRef<THREE.Group>(null);
  const spin = useRef(0),
    steer = useRef(0),
    last = useRef(0);
  const mats = useHeroMats(look),
    rig = useHeroRig();
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      c = car.current[n],
      v = speedOf(c),
      t = clock.elapsedTime;
    root.current!.position.set(c.x, 0, c.z);
    root.current!.rotation.y = c.yaw;
    spin.current += (v * dt) / 0.38;
    steer.current = c.steer;
    const push = (v - last.current) / Math.max(0.001, dt);
    last.current = v;
    const g = tilt.current!;
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, c.steer * Math.min(1, v / 24) * 0.13, 8, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, THREE.MathUtils.clamp(-push * 0.004, -0.07, 0.09), 7, dt);
    g.position.y = Math.sin(t * 31 + n) * 0.008 * Math.min(1, v / 10);
    flame.current!.visible = c.boost > 0;
    flame.current!.scale.set(1, 1, 0.8 + Math.sin(t * 60) * 0.25);
    animate(rig, { speed: 0, grounded: true, vy: 0, turn: c.steer * 0.6, land: 0, push: 0, act: c.finish ? 'cheer' : 'none', lookY: c.steer * 0.5, lookX: 0, vx: c.vx * 0.3, vz: c.vz * 0.3, yaw: c.yaw, ride: 'kotxe', seed: n }, dt, t);
  });
  const paint = <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={1} clearcoatRoughness={0.12} />;
  return (
    <group ref={root}>
      <group ref={tilt}>
        <mesh position={[0, 0.42, 0.05]} scale={[0.86, 0.3, 1.55]} castShadow>
          <sphereGeometry args={[1, 30, 18]} />
          {paint}
        </mesh>
        <mesh position={[0, 0.5, 1.02]} scale={[0.62, 0.26, 0.72]} castShadow>
          <sphereGeometry args={[1, 26, 16]} />
          {paint}
        </mesh>
        <mesh position={[0, 0.585, 1.02]} scale={[0.17, 0.19, 0.72]}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshStandardMaterial color="#fffaf0" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.3, 1.62]} rotation-z={Math.PI / 2} castShadow>
          <capsuleGeometry args={[0.13, 1.25, 6, 12]} />
          <meshStandardMaterial color="#2a313c" roughness={0.5} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.42, 0.55, 1.56]}>
              <sphereGeometry args={[0.12, 14, 10]} />
              <meshStandardMaterial color="#fff6d0" emissive="#ffe9a0" emissiveIntensity={0.7} />
            </mesh>
            <mesh position={[s * 0.79, 0.36, 0]} rotation-x={Math.PI / 2} castShadow>
              <capsuleGeometry args={[0.15, 1.05, 6, 12]} />
              {paint}
            </mesh>
            <mesh position={[s * 0.56, 1.02, -1.28]}>
              <boxGeometry args={[0.07, 0.5, 0.2]} />
              <meshStandardMaterial color="#2a313c" />
            </mesh>
            <mesh position={[s * 0.32, 0.46, -1.52]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.1, 0.12, 0.34, 14]} />
              <meshStandardMaterial color="#b9c2cc" metalness={0.8} roughness={0.25} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 1.27, -1.3]} rotation-x={-0.16} castShadow>
          <boxGeometry args={[1.62, 0.07, 0.42]} />
          {paint}
        </mesh>
        <mesh position={[0, 0.82, -0.72]} rotation-x={-0.2} castShadow>
          <capsuleGeometry args={[0.3, 0.34, 6, 14]} />
          <meshStandardMaterial color="#232a34" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.94, 0.42]} rotation-x={-0.9}>
          <torusGeometry args={[0.2, 0.034, 8, 24]} />
          <meshStandardMaterial color="#1a1f28" />
        </mesh>
        <group position={[0, -0.02, -0.3]} scale={0.82}>
          <HeroBody avatar={look} mats={mats} rig={rig} gear={false} />
        </group>
        <group ref={flame} position={[0, 0.46, -1.7]} visible={false}>
          {[-0.32, 0.32].map((x) => (
            <mesh key={x} position={[x, 0, -0.4]} rotation-x={-Math.PI / 2}>
              <coneGeometry args={[0.16, 1, 12]} />
              <meshBasicMaterial color="#ffd23e" />
            </mesh>
          ))}
        </group>
      </group>
      <Wheel x={-0.8} z={1.02} spin={spin} steer={steer} />
      <Wheel x={0.8} z={1.02} spin={spin} steer={steer} />
      <Wheel x={-0.84} z={-1.02} spin={spin} />
      <Wheel x={0.84} z={-1.02} spin={spin} />
    </group>
  );
}
export interface RaceState {
  place: number;
  lap: number;
  speed: number;
  time: number;
  /** Three, two, one, then zero while racing. */
  count: number;
  wrong: boolean;
  coins: number;
}
const smoke = 70;
function Race({ input, onState, onEnd, look, mute, cars }: { input: React.RefObject<Input>; onState: (s: RaceState) => void; onEnd: (place: number, time: number, coins: number) => void; look: Look; mute: number; cars: React.RefObject<Car[]> }) {
  const { camera } = useThree();
  const s = useRef({ t: -3.6, said: 4, taken: new Map<number, number>(), coins: 0, over: false, send: 0, cam: 0, puff: 0 });
  const coinMeshes = useRef<(THREE.Mesh | null)[]>([]);
  const dust = useRef<THREE.InstancedMesh>(null);
  const puffs = useMemo(() => Array.from({ length: smoke }, () => ({ x: 0, y: -9, z: 0, life: 0, c: '#ffffff' })), []);
  const light = useRef<THREE.DirectionalLight>(null);
  // A small engine: two saw waves through a filter, following the speed.
  const turn = useSoundTurn();
  const engine = useMemo(() => {
    const a = mute ? output() : null;
    if (!a) return null;
    try {
      const gain = a.createGain(),
        filter = a.createBiquadFilter(),
        o1 = a.createOscillator(),
        o2 = a.createOscillator();
      o1.type = 'sawtooth';
      o2.type = 'square';
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      gain.gain.value = 0;
      o1.connect(filter);
      o2.connect(filter);
      filter.connect(gain);
      gain.connect(a.destination);
      o1.start();
      o2.start();
      return { a, gain, filter, o1, o2, end: () => (o1.stop(), o2.stop(), gain.disconnect()) };
    } catch {
      return null;
    }
  }, [mute, turn]);
  useEffect(() => () => engine?.end(), [engine]);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      q = s.current,
      all = cars.current,
      me = all[0],
      k = input.current;
    q.t += dt;
    const left = Math.ceil(-q.t);
    if (left !== q.said && left >= 0 && left <= 3) {
      q.said = left;
      AudioManager.playPianoNote(left ? 392 : 784, 0.8, left ? 0.25 : 0.7, 'crystal');
    }
    const go = q.t >= 0;
    // Steer with keys, buttons or by dragging across the picture.
    const want = k.left !== k.right ? (k.left ? 1 : -1) : k.px === null ? 0 : THREE.MathUtils.clamp((0.5 - k.px) * 3.4, -1, 1);
    let grass = false;
    const n = 2;
    for (let i = 0; i < n; i++) {
      if (go) {
        const r = drive(me, me.finish ? { gas: 0, steer: 0, brake: speedOf(me) > 3 } : { gas: k.down ? 0 : 1, steer: want, brake: k.down }, dt / n);
        grass = r.grass;
        for (let c = 1; c < all.length; c++) {
          const x = rival(all[c], c, all[c].done - me.done, clock.elapsedTime);
          drive(all[c], all[c].finish ? { gas: 0.4, steer: x.k.steer, brake: false } : x.k, dt / n, Math.max(12, x.best));
        }
        for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) if (bump(all[a], all[b]) && a === 0) AudioManager.playFootstep(true, 'wood');
      }
    }
    for (const [i, side] of boosts)
      for (const c of all) {
        const p = at(i);
        if (c.boost < 0.6 && Math.hypot(p.x - p.tz * side - c.x, p.z + p.tx * side - c.z) < 2.6) {
          c.boost = 1.25;
          if (c === me) AudioManager.playBouncePad();
        }
      }
    coins.forEach(([i, side], j) => {
      const p = at(i),
        x = p.x - p.tz * side,
        z = p.z + p.tx * side,
        gone = (q.taken.get(j) ?? -99) + 12 > q.t;
      const m = coinMeshes.current[j];
      if (m) {
        m.visible = !gone;
        m.rotation.y = clock.elapsedTime * 3;
        m.position.set(x, 1, z);
      }
      if (!gone && Math.hypot(x - me.x, z - me.z) < 2) {
        q.taken.set(j, q.t);
        q.coins++;
        AudioManager.playPianoNote(880 + (q.coins % 5) * 110, 0.6, 0.18, 'crystal');
      }
    });
    // Smoke from sliding tyres and dust from the verge
    const v = speedOf(me);
    q.puff += dt;
    if ((me.slide > 0.45 || (grass && v > 8)) && q.puff > 0.03) {
      q.puff = 0;
      const f = puffs.reduce((a, b) => (a.life < b.life ? a : b)),
        side = Math.random() < 0.5 ? -0.8 : 0.8;
      Object.assign(f, { x: me.x - Math.sin(me.yaw) * 1.3 + Math.cos(me.yaw) * side, y: 0.2, z: me.z - Math.cos(me.yaw) * 1.3 - Math.sin(me.yaw) * side, life: 0.7, c: grass ? '#c9b07a' : '#f2f5f8' });
    }
    const o = dummy;
    puffs.forEach((f, i) => {
      f.life = Math.max(0, f.life - dt);
      f.y += dt * 1.1;
      o.position.set(f.x, f.y, f.z);
      o.scale.setScalar(f.life ? (0.95 - f.life) * 1.15 : 0.0001);
      o.updateMatrix();
      dust.current!.setMatrixAt(i, o.matrix);
      dust.current!.setColorAt(i, tint.set(f.c));
    });
    dust.current!.instanceMatrix.needsUpdate = true;
    if (dust.current!.instanceColor) dust.current!.instanceColor.needsUpdate = true;

    const place = 1 + all.slice(1).filter((c) => (c.finish && (!me.finish || c.finish < me.finish)) || (!c.finish && !me.finish && c.done > me.done)).length;
    for (const c of all) if (!c.finish && c.done >= count * laps) c.finish = q.t;
    if (me.finish && !q.over && q.t > me.finish + 2.6) {
      q.over = true;
      onEnd(place, me.finish, q.coins);
    }
    const p = at(me.i);
    const wrong = go && v > 5 && Math.sin(me.yaw) * p.tx + Math.cos(me.yaw) * p.tz < -0.45;
    if ((q.send += dt) > 0.09) {
      q.send = 0;
      onState({ place, lap: Math.max(1, Math.min(laps, Math.floor(me.done / count) + 1)), speed: Math.round(v * 3.6), time: Math.max(0, me.finish || q.t), count: q.t < 0 ? left : 0, wrong, coins: q.coins });
    }
    // The camera trails the direction of travel, so a slide shows the side of the car.
    const drift = Math.atan2(me.vx, me.vz) - me.yaw;
    const slip = v > 4 ? THREE.MathUtils.clamp(Math.atan2(Math.sin(drift), Math.cos(drift)), -0.9, 0.9) : 0;
    const real = me.yaw + slip * 0.35;
    let d = (real - q.cam) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    q.cam += (q.t < -3.5 ? d : d * Math.min(1, dt * 5.5));
    const orbit = me.finish ? (q.t - me.finish) * 0.9 : 0,
      back = 7.4 + (me.boost ? 1.1 : 0) - orbit * 0.6;
    camera.position.set(me.x - Math.sin(q.cam + orbit) * back, 3.25, me.z - Math.cos(q.cam + orbit) * back);
    camera.lookAt(me.x + Math.sin(q.cam) * (me.finish ? 0 : 4), 1.25, me.z + Math.cos(q.cam) * (me.finish ? 0 : 4));
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = THREE.MathUtils.damp(camera.fov, 58 + (v / top) * 13 + (me.boost ? 9 : 0) + THREE.MathUtils.clamp((1 - camera.aspect) * 26, 0, 16), 5, dt);
      camera.updateProjectionMatrix();
    }
    light.current!.position.set(me.x + 30, 50, me.z + 18);
    light.current!.target.position.set(me.x, 0, me.z);
    light.current!.target.updateMatrixWorld();
    if (engine) {
      const f = 46 + v * 3.6 + (k.down ? 0 : 7);
      engine.o1.frequency.setTargetAtTime(f, engine.a.currentTime, 0.05);
      engine.o2.frequency.setTargetAtTime(f * 0.5, engine.a.currentTime, 0.05);
      engine.filter.frequency.setTargetAtTime(280 + v * 24, engine.a.currentTime, 0.08);
      engine.gain.gain.setTargetAtTime((0.014 + (v / top) * 0.02) * mute, engine.a.currentTime, 0.1);
    }
  });
  return (
    <>
      <directionalLight ref={light} intensity={2.2} color="#fff0d2" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-26} shadow-camera-right={26} shadow-camera-top={26} shadow-camera-bottom={-26} shadow-camera-far={120} shadow-bias={-0.0006} shadow-normalBias={0.04} />
      {tones.map((c, i) => (
        <Kart key={i} n={i} car={cars} color={c} look={i ? drivers[i - 1] : look} />
      ))}
      {coins.map((_, i) => (
        <mesh key={i} ref={(m) => void (coinMeshes.current[i] = m)}>
          <torusGeometry args={[0.42, 0.13, 10, 26]} />
          <meshStandardMaterial color="#ffc21f" emissive="#ff9d1f" emissiveIntensity={0.45} metalness={0.6} roughness={0.25} />
        </mesh>
      ))}
      <instancedMesh ref={dust} args={[undefined, undefined, smoke]} frustumCulled={false}>
        <sphereGeometry args={[0.7, 9, 7]} />
        <meshLambertMaterial transparent opacity={0.62} depthWrite={false} />
      </instancedMesh>
    </>
  );
}
const dummy = new THREE.Object3D(),
  tint = new THREE.Color();
function Air() {
  const sky = useMemo(() => skyMaterial({ top: '#2b7fd0', mid: '#7cc4f0', horizon: '#e6f6ff', sun: [0.55, 0.45, 0.6], glow: '#fff1cc', cloud: '#ffffff', shade: '#b9d4e8', cover: 0.5 }), []);
  useEffect(() => () => sky.dispose(), [sky]);
  const m = useRef<THREE.Mesh>(null);
  useFrame(({ camera }) => void m.current!.position.copy(camera.position));
  return (
    <mesh ref={m} material={sky} renderOrder={-9}>
      <sphereGeometry args={[430, 30, 18]} />
    </mesh>
  );
}
const clockText = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

/** Three laps against five neighbours. */
export function Rally({ input, avatar, lang, low, volume, paused, onEnd }: { input: React.RefObject<Input>; avatar: AvatarCustomization; lang: AppLanguage; low: boolean; volume: number; paused: boolean; onEnd: (score: number, line: string) => void }) {
  const t = translator(lang);
  const cars = useRef<Car[]>(tones.map((_, i) => grid(i ? i - 1 : 5)));
  const [s, setS] = useState<RaceState>({ place: 6, lap: 1, speed: 0, time: 0, count: 3, wrong: false, coins: 0 });
  const done = useRef(false);
  const map = useMemo(() => road.filter((_, i) => i % 5 === 0).map((q) => `${(-q.x).toFixed(0)},${(-q.z).toFixed(0)}`).join(' '), []);
  return (
    <div className="fun-rally">
      <Canvas shadows={!low} dpr={low ? [0.75, 1] : [1, 1.75]} frameloop={paused ? 'never' : 'always'} camera={{ fov: 60, near: 0.2, far: 700 }} gl={{ antialias: !low, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 0.95 }}>
        <fog attach="fog" args={['#cfe8f7', 90, 420]} />
        <hemisphereLight args={['#eaf6ff', '#7d9a5a', 1.35]} />
        <Air />
        <SurfaceClock />
        <Circuit low={low} />
        <Race
          input={input}
          cars={cars}
          look={avatar}
          mute={volume}
          onState={setS}
          onEnd={(place, time, coins) => {
            if (done.current) return;
            done.current = true;
            const score = Math.max(0, Math.round((7 - place) * 250 + coins * 20 + Math.max(0, 200 - time) * 8));
            onEnd(score, `${place}.º`.replace('.º', lang === 'es' ? '.º puesto' : lang === 'eu' ? '. postua' : ['st', 'nd', 'rd'][place - 1] ?? 'th') + ' · ' + clockText(time));
          }}
        />
      </Canvas>
      <div className="fun-race">
        <b className="place">
          {s.place}
          <small>/6</small>
        </b>
        <span>
          {t('Vuelta', 'Itzulia', 'Lap')} {s.lap}/{laps}
        </span>
        <span>{clockText(s.time)}</span>
      </div>
      <div className="fun-speed">
        <b>{s.speed}</b> km/h
      </div>
      <svg className="fun-map" viewBox="-152 -222 294 244" aria-hidden="true">
        <polygon points={map} fill="none" stroke="#17324b" strokeWidth="15" strokeLinejoin="round" />
        <polygon points={map} fill="none" stroke="#fffaf0" strokeWidth="8" strokeLinejoin="round" />
        {cars.current.map((c, i) => 5 - i).map((i) => (
          <circle key={i} cx={-cars.current[i].x} cy={-cars.current[i].z} r={i ? 7 : 11} fill={tones[i]} stroke="#fff" strokeWidth="3" />
        ))}
      </svg>
      {s.count > 0 && <div key={s.count} className="fun-count">{s.count}</div>}
      {s.count === 0 && s.time < 1 && s.time > 0 && <div className="fun-count go">{t('¡Ya!', 'Aurrera!', 'Go!')}</div>}
      {s.wrong && <div className="fun-wrong">{t('Vas al revés', 'Kontrako noranzkoan zoaz', 'Wrong way')}</div>}
    </div>
  );
}

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Label } from '../../grand/Kit';
import type { Look } from '../../world/HeroBody';
import { Leaves, type Crown } from '../../world/Nature';
import { translator } from '../../valley/puzzles';
import { beads, rampPush } from '../trials2';
import { Actor, puff } from './Folk';
import { bookPalette, Built, cyl, ease, Flame, glow, hoop, mat, once, orb, Parts, PI, ran, rbox, Sheet, slow, stool, table, turned, write, type MachineProps, type P3, type Palette } from './Kit';

/** The top of the wall, between two towers, with the mountains of Jinshanling all round. */
const pal = once(
  (): Palette => ({
    brick: mat('brick', '#a69a88'),
    pave: mat('tiles', '#b3a890'),
    stone: mat('rock', '#a39a8a'),
    edge: mat('tiles', '#c2b69c'),
    wood: mat('wood', '#96623a'),
    dark: mat('wood', '#4f3322'),
    red: mat('wood', '#a8352a'),
    green: mat('wood', '#3f6f5a'),
    roof: mat('tiles', '#6a7a72'),
    iron: mat('metal', '#3f4347', { rough: 0.6 }),
    brass: mat('metal', '#d6a648'),
    rope: mat('cloth', '#c9ab78'),
    cloth: mat('cloth', '#f0e3c6', { both: true }),
    banner: mat('cloth', '#c0392b', { both: true }),
    lime: mat('plain', '#f0ece0'),
    rice: mat('plain', '#fffaf0'),
    clay: mat('plain', '#b07a55'),
    coal: mat('rock', '#2a211c', { glow: '#ff5a1a', power: 0.6 }),
    black: mat('plain', '#17130f'),
    bead: mat('gloss', '#8a4526'),
    live: mat('gloss', '#e0982c'),
    blue: mat('cloth', '#3f6a86'),
    skin: mat('plain', '#e6b98f'),
    ...bookPalette(),
  }),
);
/** Where the far wall runs, and how high the land is. */
const crest = (x: number) => -62 + Math.sin(x * 0.045) * 15 + Math.sin(x * 0.11 + 1) * 5;
const land = (x: number, z: number) => {
  const far = z - crest(x),
    ridge = (17 + Math.sin(x * 0.06 + 0.6) * 8 + Math.sin(x * 0.15) * 2.4) * Math.exp(-((far / 17) ** 2)),
    here = 9 * Math.exp(-((z / 9) ** 2)) * Math.exp(-((x / 75) ** 2)),
    back = 42 * Math.max(0, Math.min(1, (-z - 95) / 80)) * (0.75 + 0.35 * Math.sin(x * 0.035 + 2) + 0.16 * Math.sin(x * 0.09)),
    side = 16 * Math.max(0, Math.min(1, (Math.abs(x) - 60) / 90)),
    rough = Math.sin(x * 0.31 + z * 0.17) * 0.9 + Math.sin(x * 0.13 - z * 0.29) * 1.2 + Math.sin(x * 0.7 + z * 0.6) * 0.35;
  return -16 + ridge + here + back + side + rough * (Math.hypot(x * 0.5, z) > 9 ? 1 : 0.2);
};
const mountains = once(() => {
  const g = new T.PlaneGeometry(420, 340, 150, 120).rotateX(-PI / 2).translate(0, 0, -40),
    p = g.getAttribute('position') as T.BufferAttribute,
    c = new Float32Array(p.count * 3),
    k = new T.Color(),
    q = new T.Color();
  for (let i = 0; i < p.count; i++) p.setY(i, land(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const n = g.getAttribute('normal');
  for (let i = 0; i < p.count; i++) {
    // Patches of pine and of autumn leaves, wider than the mesh
    const x = p.getX(i), z = p.getZ(i), s = 0.5 + 0.25 * Math.sin(x * 0.085 + Math.sin(z * 0.07) * 2) + 0.25 * Math.sin(z * 0.11 + x * 0.04 + 2);
    k.set('#70804a').lerp(q.set('#b07a3c'), s).lerp(q.set('#8f877a'), Math.min(1, Math.max(0, (0.86 - n.getY(i)) * 3.2)));
    c.set([k.r, k.g, k.b], i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  return g;
});
const slope = once(() => new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
/** Towers of the far wall, from left to right. */
const posts = Array.from({ length: 9 }, (_, i) => { const x = -88 + i * 22, z = crest(x); return [x, land(x, z) + 1.6, z] as const; });
function tower(p: Parts<string>, [x, y, z]: P3, w: number, h: number, roof = false) {
  p.add('brick', rbox(w, h, w, 0.06), [x, y + h / 2, z]).add('edge', rbox(w + 0.25, 0.25, w + 0.25, 0.05), [x, y + h * 0.62, z]).add('edge', rbox(w + 0.25, 0.2, w + 0.25, 0.05), [x, y + h, z]);
  const n = Math.max(3, Math.round(w / 1.3));
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const u = ((i + 0.5) / n - 0.5) * w; p.add('brick', rbox(w / n - 0.34, 0.75, 0.34, 0.04), [x + u, y + h + 0.42, z + (s * (w - 0.34)) / 2]).add('brick', rbox(0.34, 0.75, w / n - 0.34, 0.04), [x + (s * (w - 0.34)) / 2, y + h + 0.42, z + u]); }
  for (let i = 0; i < n - 1; i++) { const u = ((i + 1) / n - 0.5) * w; for (const s of [-1, 1]) p.add('black', rbox(0.5, 0.95, 0.08, 0.03), [x + u, y + h * 0.78, z + (s * (w + 0.02)) / 2]).add('black', rbox(0.08, 0.95, 0.5, 0.03), [x + (s * (w + 0.02)) / 2, y + h * 0.78, z + u]); }
  if (roof) {
    p.add('red', rbox(w * 0.52, 1.5, w * 0.52, 0.04), [x, y + h + 0.85, z]);
    const r = new T.ConeGeometry(w * 0.62, 1.15, 4, 1).rotateY(PI / 4);
    p.add('roof', r, [x, y + h + 2.15, z]).add('roof', rbox(w * 0.9, 0.12, w * 0.9, 0.05), [x, y + h + 1.62, z]).add('brass', orb(0.14), [x, y + h + 2.75, z]);
  }
}
const farWall = once(() => {
  const p = new Parts<string>();
  let last: P3 | null = null;
  for (let x = -104; x <= 104; x += 2.1) {
    const z = crest(x),
      y = land(x, z) + 0.9,
      now: P3 = [x, y, z];
    if (last) {
      const dx = x - last[0],
        dz = z - last[2],
        long = Math.hypot(dx, dz),
        a = -Math.atan2(dz, dx),
        m: P3 = [(x + last[0]) / 2, (y + last[1]) / 2 - 0.8, (z + last[2]) / 2];
      p.add('brick', new T.BoxGeometry(long + 0.35, 3.4, 2.3), m, [0, a, Math.atan2(y - last[1], long)]);
      for (const s of [-1, 1]) p.add('edge', new T.BoxGeometry(long * 0.46, 0.55, 0.3), [m[0] + Math.sin(a) * s * 1.0, m[1] + 1.95, m[2] + Math.cos(a) * s * 1.0], [0, a, Math.atan2(y - last[1], long)]);
    }
    last = now;
  }
  for (const t of posts) tower(p, [t[0], t[1] - 2, t[2]], 4.2, 5.6);
  return p.done();
});
const walk = once(() => {
  const p = new Parts<string>();
  p.add('pave', rbox(52, 0.3, 11.2, 0.04), [0, -0.15, 0]).add('brick', rbox(52, 9, 10.9, 0.1), [0, -4.75, 0]).add('edge', rbox(52.2, 0.3, 11.5, 0.05), [0, -0.62, 0]);
  // Battlements towards the north, with a loophole in each merlon
  p.add('brick', rbox(52, 0.85, 0.55, 0.04), [0, 0.42, -5.35]).add('edge', rbox(52, 0.1, 0.65, 0.03), [0, 0.88, -5.35]);
  for (let i = 0; i < 27; i++) { const x = -25.4 + i * 1.95; p.add('brick', rbox(1.25, 0.95, 0.5, 0.05), [x, 1.38, -5.35]).add('edge', rbox(1.36, 0.1, 0.6, 0.03), [x, 1.9, -5.35]).add('black', rbox(0.2, 0.3, 0.52, 0.02), [x, 1.35, -5.35]); }
  for (let i = 0; i < 14; i++) p.add('edge', rbox(0.3, 0.16, 0.9, 0.03), [-24 + i * 3.7, -0.3, -5.9]);
  return p.done();
});
const nearWall = once(() => new Parts<string>().add('brick', rbox(52, 0.95, 0.5, 0.04), [0, 0.47, 5.35]).add('edge', rbox(52, 0.12, 0.62, 0.03), [0, 1.0, 5.35]).done());
const towers = once(() => {
  const p = new Parts<string>();
  for (const s of [-1, 1]) {
    tower(p, [s * 13.6, -3, -0.2], 9.4, 7.4, true);
    // Arched door that gives on to the walkway
    const a = new T.Shape();
    a.moveTo(-0.8, 0).lineTo(0.8, 0).lineTo(0.8, 1.5).absarc(0, 1.5, 0.8, 0, PI, false).lineTo(-0.8, 0);
    p.add('black', new T.ShapeGeometry(a, 12), [s * 8.88, 0, 0], [0, -s * PI / 2, 0]);
    for (let i = 0; i < 7; i++) { const q = (PI * (i + 0.5)) / 7; p.add('edge', rbox(0.1, 0.34, 0.34, 0.03), [s * 8.86, 1.5 + Math.sin(q) * 0.96, Math.cos(q) * 0.96], [PI / 2 - q, 0, 0]); }
    p.bar('dark', [s * 9.6, 4.5, -3.4], [s * 9.6, 8.2, -3.4], 0.06, 0.045, 8);
  }
  return p.done();
});
const gear = once(() => {
  const p = new Parts<string>();
  // Scaffolding and bricks by the right-hand tower
  for (const [x, z] of [[7.6, -4.7], [7.6, -2.6]] as const) p.bar('wood', [x, 0, z], [x + 0.05, 3.4, z], 0.055, 0.05, 8);
  for (const y of [1.5, 3.0]) p.bar('wood', [7.62, y, -4.9], [7.62, y, -2.4], 0.045, 0.045, 8);
  for (let y = 0; y < 5; y++) for (let i = 0; i < 4 - (y > 3 ? 1 : 0); i++) p.add('brick', rbox(0.38, 0.13, 0.19, 0.015), [6.5 + (i % 2) * 0.4, 0.07 + y * 0.135, -4.5 + Math.floor(i / 2) * 0.22], [0, y % 2 ? 0.05 : -0.03, 0]);
  p.add('wood', turned([[0, 0], [0.24, 0], [0.3, 0.3], [0.28, 0.3], [0.22, 0.04], [0, 0.04]], 20), [-6.6, 0, 1.0]).add('lime', cyl(0.27, 0.05), [-6.6, 0.24, 1.0]).bar('wood', [-6.55, 0.25, 1.05], [-6.25, 0.95, 1.3], 0.022).add('wood', rbox(0.2, 0.04, 0.3, 0.01), [-6.62, 0.27, 0.95], [0.3, 0.5, 0]);
  // Bowl of sticky rice, next to the lime
  p.add('blue', turned([[0, 0], [0.07, 0], [0.16, 0.1], [0.15, 0.1], [0.06, 0.02], [0, 0.02]], 22), [-6.0, 0, 0.7]).add('rice', orb(0.13), [-6.0, 0.08, 0.7], [0, 0, 0], [1, 0.45, 1]);
  stool(p, 'wood', 6.3, 2.5, 0.42);
  // Tent pole stones and a drum
  p.add('red', cyl(0.42, 0.5, 0.42, 26), [-7.0, 0.72, -1.0], [0, 0, PI / 2]).add('cloth', cyl(0.4, 0.52, 0.4, 26), [-7.0, 0.72, -1.0], [0, 0, PI / 2]);
  for (const z of [-1.35, -0.65]) p.bar('dark', [-7.25, 0, z], [-6.85, 0.72, -1.0 + (z + 1) * 0.6], 0.035).bar('dark', [-6.75, 0, z], [-7.15, 0.72, -1.0 + (z + 1) * 0.6], 0.035);
  return p.done();
});
const barrow = once(() => {
  const p = new Parts<string>();
  // One big wheel in the middle carries the load
  p.add('wood', hoop(0.34, 0.035), [0, 0.36, 0]).add('dark', cyl(0.06, 0.16), [0, 0.36, 0], [PI / 2, 0, 0]);
  for (let i = 0; i < 6; i++) p.bar('wood', [0, 0.36, 0], [Math.cos(i * 1.047) * 0.33, 0.36 + Math.sin(i * 1.047) * 0.33, 0], 0.016);
  for (const s of [-1, 1]) p.bar('wood', [-0.6, 0.46, s * 0.16], [1.0, 0.56, s * 0.3], 0.03).add('wood', rbox(0.95, 0.04, 0.24, 0.01), [-0.05, 0.53, s * 0.24]);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.add('brick', rbox(0.28, 0.1, 0.18, 0.012), [-0.36 + i * 0.3, 0.61, s * 0.24]).add('brick', rbox(0.28, 0.1, 0.18, 0.012), [-0.22 + i * 0.3, 0.72, s * 0.24]);
  return p.bar('wood', [0.6, 0.5, 0.25], [0.62, 0, 0.3], 0.022).bar('wood', [0.6, 0.5, -0.25], [0.62, 0, -0.3], 0.022).done();
});
const kite = once(() => {
  const p = new Parts<string>(),
    g = new T.BufferGeometry();
  // A swallow
  g.setAttribute('position', new T.Float32BufferAttribute([0, 0.35, 0, -0.95, 0.5, 0, -0.35, 0.02, 0, 0, 0.35, 0, -0.35, 0.02, 0, 0, -0.2, 0, 0, 0.35, 0, 0.35, 0.02, 0, 0.95, 0.5, 0, 0, 0.35, 0, 0, -0.2, 0, 0.35, 0.02, 0, 0, -0.1, 0, -0.34, -0.8, 0, -0.06, -0.3, 0, 0, -0.1, 0, 0.06, -0.3, 0, 0.34, -0.8, 0], 3));
  g.computeVertexNormals();
  p.add('banner', g).add('live', orb(0.09), [0, 0.3, 0.02], [0, 0, 0], [1, 1.2, 0.3]);
  for (const s of [-1, 1]) p.add('black', orb(0.018), [s * 0.035, 0.33, 0.04]).bar('wood', [0, 0.34, -0.01], [s * 0.94, 0.49, -0.01], 0.008, 0.005, 5);
  return p.bar('wood', [0, 0.45, -0.01], [0, -0.25, -0.01], 0.008, 0.006, 5).done();
});
const mason: Look = { gender: 'chico', hairStyle: 'short', hairColor: '#17130f', jacketColor: '#8a7a5a', scarfColor: '#c9a257', cut: 'coat', skinColor: '#dba77c', legs: '#39404a', sole: '#22252b', trim: '#23262d', headScale: 1.16 },
  guard: Look = { gender: 'chico', hairStyle: 'short', hairColor: '#17130f', jacketColor: '#8f2f28', scarfColor: '#d6a648', cut: 'coat', skinColor: '#e0b088', legs: '#39404a', sole: '#22252b', trim: '#23262d', headScale: 1.14 };
const spear = once(() => new Parts<string>().bar('dark', [0, -1.0, 0], [0, 1.2, 0], 0.02).add('iron', new T.ConeGeometry(0.045, 0.26, 6), [0, 1.33, 0], [0, 0, 0], [1, 1, 0.4]).add('banner', orb(0.05), [0, 1.17, 0]).done()),
  trowel = once(() => new Parts<string>().bar('wood', [0, 0, 0], [0, 0.12, 0], 0.014).add('iron', rbox(0.1, 0.16, 0.012, 0.005), [0, 0.2, 0]).done()),
  oneBrick = once(() => new Parts<string>().add('brick', rbox(0.3, 0.11, 0.16, 0.012)).done());
export function Room({ low }: { low: boolean }) {
  const near = useRef<T.Group>(null),
    flags = useRef<(T.Group | null)[]>([]),
    fly = useRef<T.Group>(null),
    birds = useRef<T.Group>(null),
    mist = useRef<T.Group>(null);
  const trees = useMemo<Crown[]>(
    () =>
      Array.from({ length: low ? 46 : 130 }, (_, i) => {
        const x = -62 + ((i * 0.618034) % 1) * 124,
          z = (i % 4 ? -11 - ((i * 0.377) % 1) * 34 : 11 + ((i * 0.377) % 1) * 20),
          r = 1.5 + (i % 5) * 0.34;
        return { x, y: land(x, z) + r * 0.9, z, r, h: r * 0.9, leaves: low ? 26 : 44, tones: [['#a63f1f', '#d6671f', '#f09a26', '#ffd34f'], ['#8a2f22', '#c0452a', '#e0703a', '#f2a04a'], ['#3f6f35', '#5f8f3c', '#8fae4a', '#c0bf5a'], ['#b5862a', '#d9a82e', '#f0c84a', '#ffe08a']][i % 4] };
      }),
    [low],
  );
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    near.current!.visible = camera.position.z < 5.2;
    flags.current.forEach((g, i) => g && ((g.rotation.y = -0.25 + Math.sin(t * 2.2 + i) * 0.22), (g.rotation.z = Math.sin(t * 3.4 + i) * 0.03)));
    const a = t * 0.35;
    fly.current!.position.set(9 + Math.sin(a) * 5, 13 + Math.sin(t * 0.6) * 1.4, -24 + Math.cos(a * 0.8) * 3);
    fly.current!.rotation.set(-0.35, 0.2 + Math.sin(a) * 0.3, Math.sin(t * 0.9) * 0.28);
    mist.current!.children.forEach((c, i) => (c.position.x = -70 + ((t * 0.5 + i * 31) % 150)));
    birds.current!.children.forEach((b, i) => { const q = t * 0.12 + i * 0.13; b.position.set(Math.cos(q) * 40 - 8 + i, 17 + i * 0.5, -48 + Math.sin(q) * 14 + (i % 2) * 2); b.rotation.y = -q - PI / 2; b.children.forEach((w, k) => (w.rotation.z = (k ? -1 : 1) * (0.1 + Math.sin(t * 3 + i * 0.6) * 0.45))); });
  });
  return (
    <>
      <mesh geometry={mountains()} material={slope()} receiveShadow={!low} dispose={null} />
      <Built of={farWall()} p={pal()} still />
      <Built of={walk()} p={pal()} />
      <group ref={near}><Built of={nearWall()} p={pal()} /></group>
      <Built of={towers()} p={pal()} />
      <Built of={gear()} p={pal()} />
      <Leaves list={trees} density={1} />
      {[-9.6, 9.6].map((x, i) => (
        <group key={x} ref={(g) => void (flags.current[i] = g)} position={[x, 7.2, -3.4]}>
          {[0, PI].map((r) => <Sheet key={r} position={[0.85, 0, 0]} rotation-y={r} w={1.6} h={1.5} px={300} paint={(g, w, h) => { g.fillStyle = '#b5322a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8b84a'; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28); write(g, '明', w / 2, h / 2 + 6, 150, '#f4d27a', '"Noto Serif CJK SC", "Songti SC", SimSun, serif'); }} />)}
        </group>
      ))}
      <group ref={fly} scale={1.9}><Built of={kite()} p={pal()} /></group>
      <group ref={mist}>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0, -7 - (i % 2) * 2, -26 - i * 9]} scale={[26, 2.6, 6]}><sphereGeometry args={[1, 18, 10]} /><meshBasicMaterial color="#f6efe2" transparent opacity={0.13} depthWrite={false} fog={false} /></mesh>)}</group>
      <group ref={birds}>{[0, 1, 2, 3, 4, 5].map((i) => <group key={i}>{[-1, 1].map((s) => <group key={s}><mesh position={[s * 0.45, 0, 0]} rotation-x={-PI / 2} material={pal().black} scale={[1, 0.28, 1]}><circleGeometry args={[0.5, 10]} /></mesh></group>)}</group>)}</group>
      <Actor look={mason} at={[6.95, -4.35]} yaw={PI} tall={1.06} seed={2} play={(t) => { const k = (Math.sin(t * 1.6) + 1) / 2; return { R: [-0.14 + k * 0.1, 0.92 + k * 0.1, 0.44, 1.1, 0, k * 0.6], L: [0.2, 0.86, 0.42, 0, 0, 0], more: { bend: 0.24 } }; }} right={<Built of={trowel()} p={pal()} />} left={<Built of={oneBrick()} p={pal()} />} />
      <Actor look={guard} at={[-8.3, 1.9]} yaw={1.2} tall={1.1} seed={8} play={(t) => ({ R: [-0.34, 1.12, 0.2, 0, 0, Math.sin(t * 0.7) * 0.02] })} right={<Built of={spear()} p={pal()} />} />
    </>
  );
}
const stamped = once(() => { const p = new Parts<string>(); for (let i = 0; i < 3; i++) p.add('brick', rbox(0.52, 0.14, 0.27, 0.014), [0, -0.43 + i * 0.15, 0], [0, (i - 1) * 0.12, 0]); return p.done(); });
export const things: Record<string, () => React.ReactNode> = {
  morteroa: () => null,
  adreilu: () => (
    <>
      <Built of={stamped()} p={pal()} />
      <Sheet position={[0, -0.05, 0]} rotation={[-PI / 2, 0, 0.12]} w={0.44} h={0.2} px={256} clear paint={(g, w, h) => { g.strokeStyle = '#3a2f26'; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16); write(g, '隆庆五年', w / 2, h / 2 + 4, 46, '#3a2f26', '"Noto Serif CJK SC", "Songti SC", SimSun, serif'); }} />
    </>
  ),
  eskorga: () => <group position-y={-0.5} rotation-y={0.5}><Built of={barrow()} p={pal()} /></group>,
  kometa: () => <group rotation={[-0.9, 0.3, 0.1]} position-y={-0.1}><Built of={kite()} p={pal()} /></group>,
};

// ---------------------------------------------------------------- the beacons
const hearths = once(() => {
  const p = new Parts<string>();
  p.add('brick', rbox(2.95, 0.85, 0.8, 0.04), [0, 0.42, 0]).add('edge', rbox(3.1, 0.12, 0.95, 0.04), [0, 0.9, 0]);
  for (let i = 0; i < 5; i++) {
    const x = -1.16 + i * 0.58;
    p.add('iron', turned([[0.08, 0], [0.1, 0.02], [0.05, 0.06], [0.07, 0.1], [0.21, 0.2], [0.23, 0.3], [0.2, 0.3], [0.17, 0.2], [0, 0.14]], 20), [x, 0.96, 0]);
    for (let k = 0; k < 7; k++) p.add('coal', new T.IcosahedronGeometry(0.055, 0), [x + Math.cos(k * 2.4) * 0.045 * Math.sqrt(k + 1), 1.2, Math.sin(k * 2.4) * 0.045 * Math.sqrt(k + 1)], [k, k, 0]);
  }
  return p.done();
});
function Smoke({ on }: { on: () => boolean }) {
  const g = useRef<T.Group>(null),
    seed = useMemo(() => Math.random() * 9, []),
    power = useRef(0);
  useFrame(({ clock }, raw) => {
    power.current = slow(power.current, on() ? 1 : 0, 2.2, Math.min(raw, 0.05));
    const t = clock.elapsedTime + seed;
    g.current!.visible = power.current > 0.02;
    g.current!.children.forEach((c, i) => {
      const k = (t * 0.2 + i / 10) % 1;
      c.position.set(Math.sin(t * 0.7 + i) * 0.1 * k + k * 0.5, k * 4.2, -k * 0.35);
      c.scale.setScalar(0.35 + k * 1.5);
      ((c as T.Sprite).material as T.SpriteMaterial).opacity = Math.sin(Math.min(1, k * 1.05) * PI) * 0.95 * power.current;
    });
  });
  return <group ref={g}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <sprite key={i}><spriteMaterial map={puff()} color="#57524c" transparent opacity={0} depthWrite={false} /></sprite>)}</group>;
}
function Beacons({ open, task, v, lang }: MachineProps) {
  const t = translator(lang),
    mode = task?.data.mode ?? -1,
    fires = useRef<(T.Group | null)[]>([]),
    far = useRef<(T.Mesh | null)[]>([]);
  const lit = (i: number, time: number) => {
    if (mode === 0) return i < v[0];
    if (mode === 1) return i === 2;
    if (mode === 2) return i < task!.data.n && !!(Math.floor(time * (ran(open) >= 0 ? 5 : 1.1)) & (1 << i));
    return i === 1 || i === 3;
  };
  const clock = useRef(0);
  useFrame(({ clock: c }) => {
    clock.current = c.elapsedTime;
    fires.current.forEach((g, i) => g && (g.visible = lit(i, c.elapsedTime)));
    // The signal jumps from tower to tower across the mountains
    const s = ran(open);
    far.current.forEach((m, i) => { if (!m) return; const on = mode === 1 ? s >= 0 && s > 0.15 + i * 0.3 : mode === 0 ? s > 0.9 + i * 0.22 : false; m.visible = on; m.scale.setScalar(1.25 + Math.sin(c.elapsedTime * 9 + i) * 0.18); });
  });
  return (
    <>
      <Built of={hearths()} p={pal()} />
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} position={[-1.16 + i * 0.58, 1.22, 0]}>
          {(mode !== 2 || i < (task?.data.n ?? 5)) && <group ref={(g) => void (fires.current[i] = g)}><Flame size={2.6} light={i === 2 ? 3 : 0} reach={5} /></group>}
          <Smoke on={() => mode !== 2 && lit(i, clock.current)} />
        </group>
      ))}
      {posts.map(([x, y, z], i) => <mesh key={i} ref={(m) => void (far.current[i] = m)} position={[x + 4.8, y + 5.2, z + 2.7]} material={glow('#ffb347')} visible={false}><sphereGeometry args={[1, 14, 10]} /></mesh>)}
      {open && mode === 0 && <Label text={`${v[0]} ${t('fuegos', 'su', 'fires')}`} size={0.26} position={[0, 2.55, 0.3]} bg="#a8352a" />}
      {open && mode === 2 && <Label text={t('encendido o apagado', 'piztuta ala itzalita', 'lit or unlit')} size={0.2} position={[0, 2.3, 0.3]} bg="#17324b" />}
    </>
  );
}

// ---------------------------------------------------------------- the ramp, as a builder's model
const bench = once(() => { const p = new Parts<string>(); table(p, 'dark', [0, 0], 3.05, 1.15, 0.52); return p.add('wood', rbox(3.0, 0.03, 1.08, 0.01), [0, 0.53, 0]).done(); }),
  doll = once(() => new Parts<string>().add('blue', turned([[0, 0], [0.06, 0], [0.055, 0.09], [0.033, 0.2], [0, 0.22]], 14)).add('skin', orb(0.046), [0, 0.25, 0]).add('black', orb(0.047), [0, 0.262, -0.008], [0, 0, 0], [1, 0.8, 1]).bar('blue', [0.03, 0.17, 0], [0.05, 0.16, 0.1], 0.014).bar('blue', [-0.03, 0.17, 0], [-0.05, 0.16, 0.1], 0.014).done()),
  block = once(() => new Parts<string>().add('stone', rbox(0.34, 0.28, 0.34, 0.03), [0, 0.14, 0]).add('rope', rbox(0.35, 0.02, 0.36, 0.005), [0, 0.1, 0]).done());
function Ramp({ open, task, v, lang }: MachineProps) {
  const t = translator(lang),
    d = task?.data,
    long = d ? (d.long ?? v[0]) : 9,
    high = d?.high ?? 2,
    w = d?.w ?? 200,
    team = d?.team ? v[0] : 1,
    need = rampPush(w, high, long),
    force = d ? (d.push ?? (d.team ? v[0] * 40 : v[0])) : 999,
    enough = force >= need - 0.01;
  const H = high * 0.34,
    L = 0.5 + long * 0.155,
    left = -1.42,
    flat = 0.42,
    stone = useRef<T.Group>(null),
    shape = useMemo(() => {
      const s = new T.Shape();
      s.moveTo(left, 0).lineTo(left, H).lineTo(left + flat, H).lineTo(left + flat + L, 0).closePath();
      return new T.ExtrudeGeometry(s, { depth: 0.62, bevelEnabled: false }).translate(0, 0, -0.31);
    }, [H, L]);
  useFrame(({ clock }) => {
    const s = ran(open),
      k = !d ? (Math.sin(clock.elapsedTime * 0.4) + 1) / 2 : s < 0 ? 0 : enough ? ease(s / 2.7) : Math.max(0, Math.sin(s * 7)) * 0.03 * Math.max(0, 1 - s / 2.4),
      a = Math.atan2(H, L);
    // Up the slope, then on to the flat part
    const u = k * (L + 0.24) - 0.05,
      on = u < L;
    stone.current!.position.set(left + flat + L - u, 0.545 + (on ? Math.max(0, u / L) * H : H), 0);
    stone.current!.rotation.z = on && u > 0 ? -a : 0;
  });
  const n = Math.max(1, Math.min(8, team));
  return (
    <>
      <Built of={bench()} p={pal()} />
      <mesh geometry={shape} material={pal().brick} position-y={0.545} castShadow receiveShadow />
      <mesh material={pal().wood} position={[left + flat + L / 2, 0.545 + H / 2 + 0.012, 0]} rotation-z={-Math.atan2(H, L)} receiveShadow><boxGeometry args={[Math.hypot(L, H), 0.025, 0.56]} /></mesh>
      <group ref={stone} position={[1, 0.55, 0]}>
        <Built of={block()} p={pal()} />
        {Array.from({ length: n }, (_, i) => <group key={i} position={[0.29 + Math.floor(i / 3) * 0.16, 0, n === 1 ? 0 : ((i % 3) - (Math.min(3, n) - 1) / 2) * 0.17]} rotation={[0, -PI / 2, 0]}><Built of={doll()} p={pal()} /></group>)}
      </group>
      {open && d && (
        <>
          <Label text={`${w} kg`} size={0.2} position={[left + 0.15, 0.545 + H + 0.45, 0.2]} bg="#5a4a38" />
          <Label text={`${high} m`} size={0.17} position={[left - 0.18, 0.545 + H / 2, 0.35]} bg="#17324b" />
          <Label text={`${long} m`} size={0.19} position={[left + flat + L * 0.55, 0.545 + H * 0.5 + 0.5, 0.35]} bg="#17324b" />
          <Label text={`${t('fuerza', 'indarra', 'force')}: ${d.push ? 40 : force} kg`} size={0.2} position={[0.55, 1.95, 0.2]} bg={enough ? '#1f8a4c' : '#a8352a'} />
        </>
      )}
      {!open && <Label text={t('maqueta', 'maketa', 'scale model')} size={0.16} position={[0, 0.3, 0.65]} bg="#5a3a22" />}
    </>
  );
}

// ---------------------------------------------------------------- the abacus
const desk = once(() => {
  const p = new Parts<string>();
  table(p, 'dark', [0, 0], 1.95, 0.85, 0.72);
  p.add('red', rbox(1.72, 0.09, 0.12, 0.02), [0, 0.8, 0.02]).add('red', rbox(1.72, 0.09, 0.12, 0.02), [0, 1.72, 0.02]).add('red', rbox(1.6, 0.05, 0.12, 0.015), [0, 1.42, 0.02]);
  for (const s of [-1, 1]) p.add('red', rbox(0.09, 1.0, 0.12, 0.02), [s * 0.83, 1.26, 0.02]).add('brass', rbox(0.11, 0.1, 0.14, 0.02), [s * 0.83, 1.72, 0.02]).add('brass', rbox(0.11, 0.1, 0.14, 0.02), [s * 0.83, 0.8, 0.02]).bar('dark', [s * 0.7, 0.74, -0.3], [s * 0.78, 1.5, -0.04], 0.025);
  for (let i = 0; i < 7; i++) p.bar('wood', [-0.69 + i * 0.23, 0.82, 0.02], [-0.69 + i * 0.23, 1.7, 0.02], 0.011, 0.011, 7);
  return p.done();
});
const beadShape = once(() => turned([[0.015, -0.036], [0.06, -0.03], [0.092, 0], [0.06, 0.03], [0.015, 0.036]], 20));
function Rod({ i, up, down, on }: { i: number; up: number; down: number; on: boolean }) {
  const g = useRef<T.Group>(null),
    now = useRef({ up, down });
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05),
      n = now.current;
    n.up = slow(n.up, up, 12, dt);
    n.down = slow(n.down, down, 12, dt);
    g.current!.children.forEach((c, k) => {
      // Two beads above the bar, five below; those that count touch it
      if (k < 2) c.position.y = k ? 1.566 - Math.min(1, n.up) * 0.084 : 1.64;
      else {
        const j = k - 2;
        c.position.y = T.MathUtils.lerp(0.885 + (4 - j) * 0.074, 1.355 - j * 0.074, Math.max(0, Math.min(1, n.down - j)));
      }
    });
  });
  return (
    <group ref={g} position={[-0.69 + i * 0.23, 0, 0.02]}>
      {Array.from({ length: 7 }, (_, k) => <mesh key={k} geometry={beadShape()} material={on && (k < 2 ? k === 1 && up > 0 : k - 2 < down) ? pal().live : pal().bead} castShadow dispose={null} />)}
    </group>
  );
}
function Abacus({ open, task, v, lang }: MachineProps) {
  const t = translator(lang),
    n = task ? v : [1, 2, 0, 3];
  return (
    <>
      <Built of={desk()} p={pal()} />
      {Array.from({ length: 7 }, (_, i) => <Rod key={i} i={i} up={i === 5 ? n[0] : i === 6 ? n[2] : 0} down={i === 5 ? n[1] : i === 6 ? n[3] : 0} on={i > 4} />)}
      {open && (
        <>
          <Label text={String(beads(n))} size={0.3} position={[0.575, 2.02, 0.05]} bg="#c98a12" />
          <Label text={t('5 cada una', '5 bakoitza', '5 each')} size={0.13} position={[1.12, 1.58, 0.12]} bg="#17324b" />
          <Label text={t('1 cada una', '1 bakoitza', '1 each')} size={0.13} position={[1.12, 1.05, 0.12]} bg="#17324b" />
        </>
      )}
    </>
  );
}
export const machines = [Beacons, Ramp, Abacus];

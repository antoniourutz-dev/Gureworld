import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { halfLife, num, samples } from '../trials';
import { Label } from '../../grand/Kit';
import { bookPalette, books, Built, chair, clear, crate, cyl, ease, Flame, flask, glow, hoop, jar, mat, once, orb, pane, Parts, PI, ran, rbox, rope, script, Sheet, Shell, shelves, slow, stool, table, turned, write, type MachineProps, type P3, type Palette } from './Kit';

/** The shed of the rue Lhomond: a storeroom with a leaking glass roof where radium was found. */
const pal = once(
  (): Palette => ({
    wood: mat('wood', '#a9794a'),
    dark: mat('wood', '#6b4630'),
    pine: mat('planks', '#b08a5c'),
    iron: mat('metal', '#3b4046', { rough: 0.55 }),
    brass: mat('metal', '#d9a94a'),
    copper: mat('metal', '#c9713f'),
    zinc: mat('metal', '#a9b4ba', { rough: 0.5 }),
    brick: mat('brick', '#a5553c'),
    sack: mat('cloth', '#b89a6a'),
    ore: mat('rock', '#2c2b2e'),
    glass: clear,
    sky: glow('#d7e6ee'),
    ember: glow('#ff7a2a'),
    white: mat('gloss', '#f3efe4'),
    black: mat('plain', '#22282a'),
    coat: mat('cloth', '#2d3238'),
    amber: mat('gloss', '#8a4d1c'),
    green: mat('gloss', '#3f7a58'),
    blue: mat('gloss', '#3a5f8a'),
    rubber: mat('plain', '#1b1c1e'),
    ...bookPalette(),
  }),
);
const room = once(() => {
  const p = new Parts<string>();
  // Glass roof on iron ribs, half open to the winter light
  for (let i = 0; i < 7; i++) p.bar('iron', [-7 + i * 2.33, 3.65, -5.4], [-7 + i * 2.33, 4.5, 0.6], 0.045, 0.045, 6);
  // Tall windows on the back wall
  for (const x of [-6.1, -1.9, 2.75]) pane(p, 'dark', 'sky', [x, 2.45, -5.38], 1.3, 1.5, 0, [3, 3]);
  pane(p, 'dark', 'sky', [-7.38, 2.3, -0.6], 1.9, 1.5, PI / 2, [4, 3]);
  // Stove with its long pipe
  const s: P3 = [6.55, 0, -1.0];
  p.add('iron', turned([[0, 0.12], [0.3, 0.12], [0.33, 0.2], [0.3, 0.3], [0.31, 0.9], [0.35, 0.95], [0.33, 1.02], [0.1, 1.1], [0, 1.1]]), s).add('ember', rbox(0.02, 0.14, 0.2, 0.01), [s[0] - 0.32, 0.46, s[2]]);
  for (const a of [0.6, 2.2, 3.8, 5.4]) p.bar('iron', [s[0] + Math.cos(a) * 0.25, 0, s[2] + Math.sin(a) * 0.25], [s[0] + Math.cos(a) * 0.22, 0.16, s[2] + Math.sin(a) * 0.22], 0.025);
  p.tube('iron', [[s[0], 1.05, s[2]], [s[0], 2.9, s[2]], [s[0], 3.4, s[2] - 0.35], [s[0], 3.55, s[2] - 1.6], [s[0], 3.6, s[2] - 4.3]], 0.085, 14, 8);
  for (const y of [1.5, 2.3, 3.0]) p.add('iron', cyl(0.1, 0.05), [s[0], y, s[2]]);
  // Work benches along the side
  table(p, 'pine', [-6.5, 1.0], 1.2, 1.9, 0.9, { leg: 0.09 });
  table(p, 'pine', [-2.7, 4.2], 1.7, 0.9, 0.9, { leg: 0.09 });
  table(p, 'pine', [3.8, 4.3], 1.5, 0.8, 0.72, { leg: 0.08 });
  for (const [x, z, h, c] of [[-6.3, 0.45, 0.2, 'amber'], [-6.62, 0.35, 0.26, 'green'], [-6.35, 1.62, 0.18, 'white'], [-6.7, 1.7, 0.24, 'amber'], [-3.3, 4.2, 0.22, 'blue'], [-3.12, 4.0, 0.16, 'amber']] as const) p.add(c, jar(0.055, h), [x, 0.9, z]);
  p.add('glass', flask(1.2), [-6.62, 0.9, 0.75]).add('glass', flask(0.9), [-2.1, 0.9, 4.25]);
  chair(p, 'dark', -5.55, 1.1, -1.4);
  stool(p, 'wood', -1.6, 3.3);
  stool(p, 'wood', 2.0, -4.6, 0.6);
  // Sacks of ore that came from the mines with pine needles still in them
  for (const [x, z, r, k] of [[2.35, -4.75, 0.3, 1], [2.75, -4.35, 0.27, 0.9], [2.62, -4.7, 0.26, 0.85]] as const) p.add('sack', turned([[0, 0], [0.3, 0.02], [0.36, 0.18], [0.33, 0.4], [0.24, 0.56], [0.27, 0.62], [0.22, 0.6], [0, 0.52]].map(([a, b]) => [a * k, b * k] as const), 20), [x, k < 0.9 ? 0.46 : 0, z], [k < 0.9 ? 0.2 : 0, r * 9, 0]).add('ore', new T.IcosahedronGeometry(0.17 * k, 1), [x, (k < 0.9 ? 0.46 : 0) + 0.52 * k, z], [r, r * 4, 0], [1.2, 0.5, 1.2]);
  shelves(p, 'dark', [-7.36, 1.75, 2.9], 1.5, 2, 0.42, 0.26, PI / 2);
  books(p, [-7.22, 1.77, 2.75], 1.0, 3, PI / 2);
  for (let i = 0; i < 6; i++) p.add(['amber', 'white', 'blue', 'green'][i % 4], jar(0.05, 0.17 + (i % 3) * 0.04), [-7.2, 2.19, 2.35 + i * 0.2]);
  // Pierre's coat and hat on their hooks
  p.add('dark', rbox(0.9, 0.1, 0.05, 0.01), [6.95, 1.95, -5.33]);
  p.add('coat', turned([[0.05, 0], [0.2, -0.12], [0.25, -0.5], [0.3, -1.15], [0.27, -1.15], [0.2, -0.4], [0, -0.05]], 18), [6.75, 1.93, -5.2], [0, 0, 0], [1, 1, 0.5]).add('coat', turned([[0, 0.1], [0.12, 0.09], [0.13, 0], [0.22, -0.005], [0.22, -0.02], [0, -0.02]], 22), [7.12, 1.96, -5.2], [0.5, 0, 0]);
  // Bucket under the leak
  p.add('zinc', turned([[0, 0.01], [0.15, 0.01], [0.2, 0.3], [0.21, 0.3], [0.17, 0.02]], 26), [-1.75, 0, 0.55]).add('zinc', hoop(0.2, 0.008, PI), [-1.75, 0.29, 0.55], [0.5, 0.4, 0]);
  crate(p, 'pine', [6.9, 0, 3.6], 0.8, 0.6, 0.7, 0.2);
  crate(p, 'pine', [6.85, 0.6, 3.6], 0.6, 0.45, 0.5, -0.1);
  return p.done();
});
const bike = once(() => {
  const p = new Parts<string>();
  const w = (x: number) => {
    p.add('rubber', hoop(0.32, 0.018), [x, 0.33, 0]).add('zinc', hoop(0.3, 0.009), [x, 0.33, 0]).add('zinc', cyl(0.03, 0.09), [x, 0.33, 0], [PI / 2, 0, 0]);
    for (let i = 0; i < 14; i++) p.bar('zinc', [x, 0.33, 0], [x + Math.cos((i / 14) * 2 * PI) * 0.3, 0.33 + Math.sin((i / 14) * 2 * PI) * 0.3, 0], 0.0025, 0.0025, 4);
  };
  w(-0.5);
  w(0.52);
  p.tube('black', [[-0.5, 0.33, 0], [-0.05, 0.3, 0], [0.36, 0.72, 0]], 0.016).bar('black', [-0.05, 0.3, 0], [-0.19, 0.84, 0], 0.016).bar('black', [-0.17, 0.74, 0], [0.36, 0.76, 0], 0.016).bar('black', [-0.5, 0.33, 0], [-0.17, 0.74, 0], 0.012);
  p.tube('black', [[0.32, 0.98, 0], [0.37, 0.72, 0], [0.45, 0.5, 0], [0.52, 0.33, 0]], 0.016).tube('zinc', [[0.2, 0.93, 0.24], [0.3, 1.0, 0.16], [0.32, 0.99, 0], [0.3, 1.0, -0.16], [0.2, 0.93, -0.24]], 0.011).add('dark', orb(0.09), [-0.22, 0.87, 0], [0, 0, 0], [1.4, 0.45, 0.8]);
  p.add('zinc', hoop(0.09, 0.008), [-0.05, 0.3, 0.03]).bar('zinc', [-0.05, 0.3, 0.05], [0.04, 0.16, 0.05], 0.009).bar('zinc', [-0.05, 0.3, -0.05], [-0.14, 0.44, -0.05], 0.009);
  return p.done();
});
export function Room() {
  const drop = useRef<T.Mesh>(null),
    ring = useRef<T.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime % 1.7;
    drop.current!.position.y = 4 - 4.9 * t * t;
    drop.current!.visible = t < 0.88;
    const k = Math.max(0, t - 0.88);
    ring.current!.scale.setScalar(0.2 + k * 2);
    ring.current!.visible = k > 0 && k < 0.4;
  });
  return (
    <>
      <Shell w={7.4} d={5.4} h={3.7} floor={mat('tiles', '#8a7a68')} wall={mat('planks', '#b7a78c')} beams={mat('wood', '#6b4a32')} />
      <Built of={room()} p={pal()} />
      <Sheet position={[4.85, 2.72, -5.33]} w={2.3} h={0.95} px={1024} paint={(g, w, h) => {
        g.fillStyle = '#23322c'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff10';
        for (let i = 0; i < 26; i++) g.fillRect(Math.abs(Math.sin(i * 9.1)) * w, Math.abs(Math.sin(i * 5.7)) * h, 190, 26);
        write(g, 'U  = 24', w * 0.2, h * 0.24, 62, '#eef4ea', script); write(g, 'pechblende = 83 !', w * 0.62, h * 0.24, 62, '#ffe7a0', script); write(g, '83 > 24   →   ?', w * 0.34, h * 0.56, 70, '#eef4ea', script); write(g, 'Po · Ra', w * 0.78, h * 0.62, 84, '#a9f0d2', script); write(g, 'M. S. Curie', w * 0.8, h * 0.88, 40, '#c9d6cc', script);
      }} />
      <mesh ref={drop} position={[-1.75, 3, 0.55]} material={glow('#cfeeff', 0.9)}><sphereGeometry args={[0.022, 10, 8]} /></mesh>
      <mesh position={[-1.75, 0.2, 0.55]} rotation-x={-PI / 2} material={mat('gloss', '#7fa9b8')}><circleGeometry args={[0.175, 24]} /></mesh>
      <mesh ref={ring} position={[-1.75, 0.205, 0.55]} rotation-x={-PI / 2} material={glow('#e6f7ff', 0.7)}><ringGeometry args={[0.13, 0.15, 28]} /></mesh>
    </>
  );
}
export const things: Record<string, () => React.ReactNode> = {
  koaderno: () => <Sheet rotation={[-PI / 2, 0, 0.5]} w={0.4} h={0.28} position-y={0.012} paint={(g, w, h) => { g.fillStyle = '#efe3c4'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9b48a'; g.fillRect(w / 2 - 3, 0, 6, h); for (let i = 0; i < 9; i++) { g.fillStyle = '#3a4a66'; g.fillRect(24, 34 + i * 34, 150 + ((i * 53) % 60), 5); g.fillRect(w / 2 + 24, 34 + i * 34, 130 + ((i * 71) % 80), 5); } }} />,
  bizikleta: () => <group position-y={-0.6} rotation={[0, 1.25, 0]}><Built of={bike()} p={pal()} /></group>,
  plaka: () => <Sheet rotation={[-PI / 2, 0, -0.3]} w={0.34} h={0.26} position-y={0.02} paint={(g, w, h) => { g.fillStyle = '#2a2622'; g.fillRect(0, 0, w, h); for (const [x, y] of [[0.33, 0.4], [0.66, 0.6]]) { const q = g.createRadialGradient(w * x, h * y, 5, w * x, h * y, 95); q.addColorStop(0, '#e9dcc0'); q.addColorStop(0.6, '#b7a583aa'); q.addColorStop(1, '#00000000'); g.fillStyle = q; g.fillRect(0, 0, w, h); } write(g, '26 fév. 96', w * 0.5, h * 0.12, 40, '#cbb98f', script); }} />,
  taula: () => <Sheet rotation={[-0.32, 0, 0]} position={[0, 0.24, 0]} w={0.62} h={0.44} paint={(g, w, h) => { g.fillStyle = '#f3ead2'; g.fillRect(0, 0, w, h); const l = ['H', 'Li', 'Be', 'B', 'C', 'N', 'O', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'K', 'Ca', '?', 'Ti', 'V', 'Cr', 'Rb', 'Sr', 'Y', 'Zr', 'Nb', '?', 'Cs', 'Ba', 'La', 'Ce', '?', 'W', '?', 'Ra', '?', 'Th']; l.forEach((s, i) => { const x = 22 + (i % 7) * 68, y = 24 + Math.floor(i / 7) * 64; g.fillStyle = s === 'Ra' ? '#7fe0b8' : s === '?' ? '#e8d9b0' : ['#ffd9a8', '#cfe6ff', '#d9f0c8', '#f6d0d6'][(i % 7) % 4]; g.fillRect(x, y, 60, 56); write(g, s, x + 30, y + 30, 30, '#2a2a33'); }); }} />,
};

const bench = once(() => {
  const p = new Parts<string>();
  table(p, 'pine', [0, 0], 2.5, 0.95, 0.88, { leg: 0.09 });
  // Ionisation chamber: two plates inside a brass drum with an open front
  p.add('brass', cyl(0.24, 0.05), [-0.85, 0.905, 0]).add('brass', cyl(0.035, 0.22), [-0.85, 1.0, 0]).add('brass', cyl(0.2, 0.022), [-0.85, 1.1, 0]).add('brass', cyl(0.2, 0.022), [-0.85, 1.32, 0]).add('brass', cyl(0.018, 0.24), [-0.85, 1.44, 0]).add('white', cyl(0.045, 0.06), [-0.85, 1.36, 0]).add('glass', new T.CylinderGeometry(0.26, 0.26, 0.52, 30, 1, true), [-0.85, 1.19, 0]).add('brass', hoop(0.26, 0.014), [-0.85, 1.45, 0], [PI / 2, 0, 0]);
  // Quadrant electrometer under its glass dome
  p.add('dark', cyl(0.27, 0.05), [0.02, 0.905, -0.05]).add('brass', cyl(0.14, 0.02), [0.02, 1.08, -0.05]).add('glass', turned([[0.23, 0], [0.23, 0.36], [0.17, 0.5], [0.05, 0.57], [0.045, 0.75]]), [0.02, 0.93, -0.05]).add('brass', cyl(0.05, 0.05), [0.02, 1.68, -0.05]);
  for (let i = 0; i < 4; i++) p.add('brass', new T.CylinderGeometry(0.15, 0.15, 0.05, 12, 1, false, i * 1.571 + 0.08, 1.41), [0.02, 1.12, -0.05]).bar('brass', [0.02 + Math.cos(i * 1.57) * 0.13, 0.93, -0.05 + Math.sin(i * 1.57) * 0.13], [0.02 + Math.cos(i * 1.57) * 0.13, 1.09, -0.05 + Math.sin(i * 1.57) * 0.13], 0.01);
  // Quartz on its stand
  p.bar('brass', [0.86, 0.88, -0.12], [0.86, 1.92, -0.12], 0.022).add('brass', cyl(0.13, 0.03), [0.86, 0.9, -0.12]).bar('brass', [0.86, 1.88, -0.12], [0.86, 1.88, 0.14], 0.018).add('brass', rbox(0.09, 0.05, 0.05, 0.01), [0.86, 1.83, 0.12]).add('brass', rbox(0.09, 0.05, 0.05, 0.01), [0.86, 1.43, 0.12]);
  // Copper wires between the three
  p.add('copper', rope([[-0.85, 1.55, 0], [-0.5, 1.72, -0.02], [-0.12, 1.4, -0.05], [-0.1, 1.12, -0.05]], 0.007)).add('copper', rope([[0.14, 1.12, -0.05], [0.4, 1.0, 0.02], [0.66, 1.3, 0.1], [0.82, 1.62, 0.12]], 0.007));
  // Lamp that throws the spot of light
  p.add('black', cyl(0.07, 0.2), [0.42, 0.98, -0.3]).add('brass', cyl(0.03, 0.08), [0.42, 1.03, -0.2], [PI / 2, 0, 0]);
  p.add('dark', rbox(2.3, 0.3, 0.04, 0.02), [0, 2.05, -0.5]).bar('dark', [-1.05, 0.88, -0.44], [-1.05, 2.05, -0.5], 0.022).bar('dark', [1.05, 0.88, -0.44], [1.05, 2.05, -0.5], 0.022);
  return p.done();
});
/** Balance of rays: the spot of light tells which side is winning. */
function Balance({ open, task, v, low }: MachineProps) {
  const spot = useRef<T.Group>(null),
    pan = useRef<T.Group>(null),
    vane = useRef<T.Group>(null),
    rays = useRef<T.Group>(null),
    x = useRef(0),
    d = task?.data ?? {};
  const kind = task ? (d.s ?? (d.from ?? 0) + v[0]) : 1,
    load = task ? (d.s !== undefined ? v[0] : v[1]) : 24,
    s = samples[kind] ?? samples[1];
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      t = clock.elapsedTime;
    x.current = slow(x.current, T.MathUtils.clamp((s.read - load) * 0.026, -0.98, 0.98), 3, dt);
    spot.current!.position.x = x.current + Math.sin(t * 2.3) * 0.006;
    vane.current!.rotation.y = x.current * 0.9;
    pan.current!.position.y = -load * 0.0011 + Math.sin(t * 1.7) * 0.003;
    rays.current!.children.forEach((c, i) => {
      const k = (t * 0.8 + i * 0.137) % 1;
      c.position.y = 1.12 + k * 0.17;
      c.visible = i < s.read / 6;
    });
  });
  return (
    <>
      <Built of={bench()} p={pal()} />
      <Sheet position={[0, 2.05, -0.475]} w={2.2} h={0.22} px={1024} paint={(g, w, h) => { g.fillStyle = '#f6efd9'; g.fillRect(0, 0, w, h); for (let i = 0; i <= 40; i++) { g.fillStyle = '#4a3a2a'; g.fillRect(12 + (i * (w - 24)) / 40 - 1, h * (i % 5 ? 0.62 : 0.42), 3, h); } g.fillStyle = '#c8371f'; g.fillRect(w / 2 - 4, 0, 8, h); }} />
      <group ref={spot} position={[0, 2.05, -0.46]}>
        <mesh material={glow('#fff6b8')}><planeGeometry args={[0.05, 0.2]} /></mesh>
        <mesh position-z={0.002} material={glow('#ffe06a', 0.35)}><circleGeometry args={[0.15, 28]} /></mesh>
      </group>
      <mesh position={[-0.85, 1.122, 0]} material={mat('rock', s.color)}><cylinderGeometry args={[0.13, 0.13, 0.024, 26]} /></mesh>
      <group ref={rays}>{Array.from({ length: low ? 6 : 14 }, (_, i) => <mesh key={i} position={[-0.85 + Math.cos(i * 2.4) * 0.11 * Math.sqrt((i + 1) / 14), 1.2, Math.sin(i * 2.4) * 0.11 * Math.sqrt((i + 1) / 14)]} material={glow('#9affd8', 0.8)}><sphereGeometry args={[0.009, 6, 5]} /></mesh>)}</group>
      <group ref={vane} position={[0.02, 1.16, -0.05]}><mesh material={pal().zinc}><boxGeometry args={[0.24, 0.008, 0.045]} /></mesh></group>
      <mesh position={[0.86, 1.63, 0.12]}><boxGeometry args={[0.055, 0.36, 0.012]} /><meshPhysicalMaterial color="#e9f6ff" roughness={0.05} transparent opacity={0.55} clearcoat={1} /></mesh>
      <group ref={pan}>
        <mesh position={[0.86, 1.3, 0.12]} material={pal().brass}><cylinderGeometry args={[0.004, 0.004, 0.24, 6]} /></mesh>
        <mesh position={[0.86, 1.17, 0.12]} material={pal().brass}><cylinderGeometry args={[0.1, 0.085, 0.018, 24]} /></mesh>
        {Array.from({ length: Math.ceil(load / 10) }, (_, i) => <mesh key={i} position={[0.86, 1.19 + i * 0.022, 0.12]} material={pal().brass} castShadow><cylinderGeometry args={[0.07 - i * 0.003, 0.07 - i * 0.003, 0.018, 20]} /></mesh>)}
      </group>
      {open && <Label text={`${load} g`} position={[1.13, 1.28, 0.2]} size={0.17} />}
    </>
  );
}
const fire = once(() => {
  const p = new Parts<string>();
  p.add('brick', new T.CylinderGeometry(0.74, 0.8, 0.5, 34, 1, true, 0.42, PI * 2 - 0.84), [0, 0.25, 0]).add('brick', new T.RingGeometry(0.5, 0.75, 34), [0, 0.5, 0], [-PI / 2, 0, 0]).add('black', new T.CylinderGeometry(0.6, 0.6, 0.48, 24, 1, true), [0, 0.25, 0], [0, 0, 0], [-1, 1, 1]);
  for (let i = 0; i < 5; i++) p.bar('dark', [-0.3 + i * 0.15, 0.07, 0.62], [0.1 - i * 0.06, 0.15, -0.1], 0.045, 0.04, 8);
  p.add('iron', turned([[0, 0.42], [0.3, 0.44], [0.5, 0.56], [0.58, 0.76], [0.57, 0.98], [0.63, 1.03], [0.62, 1.06], [0.55, 1.04], [0.52, 0.78], [0.3, 0.56], [0, 0.54]], 40));
  for (const s of [-1, 1]) p.add('iron', hoop(0.08, 0.016), [s * 0.64, 0.9, 0], [0, PI / 2, 0]);
  table(p, 'pine', [1.42, 0.05], 1.1, 0.7, 0.82, { leg: 0.07 });
  return p.done();
});
/** Boiling and crystallising: what glows ends up in the crystals. */
function Cauldron({ open, task, v, lang, low }: MachineProps) {
  const rod = useRef<T.Group>(null),
    soup = useRef<T.Mesh>(null),
    steam = useRef<T.Group>(null),
    bowls = useRef<(T.Group | null)[]>([]),
    d = task?.data ?? {},
    mode = task ? d.mode : -1;
  const n = mode === 1 ? v[0] : 0,
    tonnes = mode === 2 ? v[0] : 0;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime,
      r = ran(open),
      hot = r >= 0 && r < 2 ? 2.4 : 1;
    rod.current!.rotation.set(Math.cos(t * 1.7 * hot) * 0.17, 0, Math.sin(t * 1.7 * hot) * 0.17);
    soup.current!.rotation.z = t * 0.9 * hot;
    steam.current!.children.forEach((c, i) => {
      const k = (t * 0.22 * hot + i / 7) % 1;
      c.position.set(Math.sin(i * 2.4 + t * 0.5) * (0.18 + k * 0.3), 1.05 + k * 1.5, Math.cos(i * 2.4) * 0.2);
      c.scale.setScalar(0.12 + k * 0.42);
      ((c as T.Mesh).material as T.MeshBasicMaterial).opacity = Math.sin(k * PI) * 0.16;
    });
    bowls.current.forEach((g, i) => {
      if (!g) return;
      const at = mode === 1 ? (r < 0 ? -1 : r - (i * 2.6) / Math.max(1, n)) : r < 0 ? -1 : r - 1.6;
      g.scale.setScalar(Math.max(0.001, ease(at * 2.4)));
    });
  });
  const shine = (k: number) => `#${new T.Color('#3a5a52').lerp(new T.Color('#8dffd6'), Math.min(1, k)).getHexString()}`;
  return (
    <>
      <Built of={fire()} p={pal()} />
      <Flame position={[-0.12, 0.13, 0.32]} size={1.7} light={low ? 0 : 1.6} reach={3} />
      <Flame position={[0.12, 0.13, 0.4]} size={1.4} />
      <Flame position={[0.0, 0.13, 0.16]} size={2} />
      <Sheet ref={soup} position-y={0.96} rotation-x={-PI / 2} w={1.08} h={1.08} px={256} clear paint={(g, w) => { g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.fillStyle = '#4d5a3e'; g.fill(); g.strokeStyle = '#8c9a66'; g.lineWidth = 7; for (let i = 0; i < 4; i++) { g.beginPath(); for (let a = 0; a < 6; a += 0.1) g.lineTo(w / 2 + Math.cos(a + i * 1.57) * a * 20, w / 2 + Math.sin(a + i * 1.57) * a * 20); g.stroke(); } g.fillStyle = '#c9d39a'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(w / 2 + Math.cos(i * 2.4) * i * 3.8, w / 2 + Math.sin(i * 2.4) * i * 3.8, 3 + (i % 4), 0, 7); g.fill(); } }} />
      <group ref={rod} position-y={0.8}><mesh position-y={0.55} material={pal().iron} castShadow><cylinderGeometry args={[0.018, 0.022, 1.7, 10]} /></mesh></group>
      <group ref={steam}>{Array.from({ length: low ? 4 : 7 }, (_, i) => <mesh key={i}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color="#eef4f2" transparent opacity={0.1} depthWrite={false} /></mesh>)}</group>
      {mode === 0 && [['#4d6a52', 0.06, 1.14], ['#8dffd6', 1, 1.68]].map(([, k, x], i) => (
        <group key={i} ref={(e) => void (bowls.current[i] = e)} position={[x as number, 0.82, 0.05]}>
          <mesh material={pal().white} castShadow><sphereGeometry args={[0.17, 26, 12, 0, PI * 2, PI / 2, PI / 2]} /></mesh>
          <group position-y={0.02}>
            <mesh position-y={-0.02} rotation-x={-PI / 2} material={i ? pal().white : mat('gloss', '#9fb08a')}><circleGeometry args={[0.16, 26]} /></mesh>
            {i === 1 && Array.from({ length: 12 }, (_, q) => <mesh key={q} position={[Math.cos(q * 2.4) * 0.03 * Math.sqrt(q) * 1.2, 0.01, Math.sin(q * 2.4) * 0.03 * Math.sqrt(q) * 1.2]} rotation={[q, q * 2, 0]} material={glow('#8dffd6')}><octahedronGeometry args={[0.032]} /></mesh>)}
          </group>
          <mesh position-y={0.3} material={glow(i ? '#8dffd6' : '#5f7a6c', i ? 0.18 : 0.05)}><sphereGeometry args={[0.24, 18, 12]} /></mesh>
          <Label text={i ? '9' : '1'} position={[0, 0.52, 0]} size={0.22} />
        </group>
      ))}
      {mode === 1 && Array.from({ length: n + 1 }, (_, i) => (
        <group key={i} ref={(e) => void (bowls.current[i] = e)} position={[0.98 + (i % 5) * 0.22, 0.82, i > 4 ? 0.24 : -0.08]}>
          <mesh material={pal().white}><cylinderGeometry args={[0.09, 0.07, 0.04, 22]} /></mesh>
          <mesh position-y={0.045} rotation={[0.4, i, 0]} material={glow(shine((i + 0.4) / 7))}><octahedronGeometry args={[0.055]} /></mesh>
          <mesh position-y={0.05} material={glow('#8dffd6', 0.03 + i * 0.045)}><sphereGeometry args={[0.07 + i * 0.012, 14, 10]} /></mesh>
          <Label text={String(2 ** i)} position={[0, 0.2, 0.03]} size={0.13} />
        </group>
      ))}
      {mode === 2 && (
        <>
          {Array.from({ length: tonnes / 7 }, (_, i) => <mesh key={i} position={[1.0 + (i % 4) * 0.24 + (i > 6 ? 0.24 : i > 3 ? 0.12 : 0), 0.9 + (i > 6 ? 0.28 : i > 3 ? 0.14 : 0), 0]} material={pal().sack} castShadow scale={[1, 0.7, 1.1]}><sphereGeometry args={[0.12, 18, 12]} /></mesh>)}
          <mesh position={[1.42, 1.62, 0.05]} material={glow('#8dffd6')} scale={0.4 + tonnes / 60}><octahedronGeometry args={[0.06]} /></mesh>
          <Label text={`${num(tonnes / 70)[lang]} g`} position={[1.42, 1.86, 0.05]} size={0.2} />
        </>
      )}
      {mode < 0 && <mesh position={[1.42, 0.88, 0.05]} material={pal().white} castShadow><sphereGeometry args={[0.17, 26, 12, 0, PI * 2, PI / 2, PI / 2]} /></mesh>}
    </>
  );
}
const rack = once(() => {
  const p = new Parts<string>();
  shelves(p, 'dark', [0, 0.62, -0.42], 2.2, 4, 0.5, 0.34);
  table(p, 'pine', [0, 0.02], 2.3, 0.62, 0.6, { leg: 0.08 });
  return p.done();
});
const tubes = Array.from({ length: 21 }, (_, i) => ({ x: -0.93 + (i % 7) * 0.31, y: 0.64 + Math.floor(i / 7) * 0.5, z: -0.26, h: 0.16 + ((i * 37) % 11) * 0.011, flat: (i * 5) % 3 === 0 }));
/** At night the tubes shine by themselves, a little less each century. */
function Glow({ open, task, v }: MachineProps) {
  const left = 0.5 ** ((task ? v[0] : 0) / halfLife);
  const light = useRef<T.PointLight>(null),
    now = useRef(1);
  const m = useMemo(() => ({ core: new T.MeshBasicMaterial({ color: '#8dffe0', toneMapped: false }), halo: new T.MeshBasicMaterial({ color: '#4fe6c4', transparent: true, opacity: 0.2, depthWrite: false, blending: T.AdditiveBlending }) }), []);
  const base = useMemo(() => new T.Color('#9affea'), []),
    off = useMemo(() => new T.Color('#3c5450'), []);
  useFrame(({ clock }, raw) => {
    now.current = slow(now.current, left, 4, Math.min(raw, 0.05));
    const b = now.current * (1 + Math.sin(clock.elapsedTime * 2.2) * 0.03);
    m.core.color.copy(off).lerp(base, Math.min(1, b * 0.95 + 0.03));
    m.halo.opacity = (open ? 0.34 : 0.08) * b;
    if (light.current) light.current.intensity = (open ? 7 : 0.6) * b;
  });
  const parts = useMemo(() => {
    const g = new Parts<string>(),
      c = new Parts<string>(),
      h = new Parts<string>();
    for (const t of tubes) {
      if (t.flat) g.add('glass', cyl(0.085, 0.05), [t.x, t.y + 0.04, t.z]) && c.add('c', cyl(0.07, 0.02), [t.x, t.y + 0.035, t.z]);
      else g.add('glass', turned([[0, 0], [0.028, 0.006], [0.03, 0.03], [0.03, t.h + 0.1], [0.036, t.h + 0.11]], 16), [t.x, t.y, t.z]) && c.add('c', cyl(0.021, t.h * 0.62), [t.x, t.y + t.h * 0.33, t.z]);
      h.add('h', orb(t.flat ? 0.14 : 0.13), [t.x, t.y + 0.08, t.z], [0, 0, 0], [1, t.flat ? 0.6 : 1.1, 0.6]);
    }
    return { g: g.done(), c: c.done(), h: h.done() };
  }, []);
  return (
    <>
      <Built of={rack()} p={pal()} />
      <Built of={parts.g} p={pal()} still />
      <Built of={parts.c} p={{ c: m.core }} still />
      <Built of={parts.h} p={{ h: m.halo }} still />
      <pointLight ref={light} position={[0, 1.4, 0.5]} color="#7dffe0" intensity={0.6} distance={5.5} decay={1.4} />
      {open && task && <Label text={`${v[0]}`} position={[0, 2.5, -0.2]} size={0.3} bg="#0d2f2a" fg="#a9ffe6" />}
    </>
  );
}
export const machines = [Balance, Cauldron, Glow];

export const outside = () => pal().sky as T.MeshBasicMaterial;

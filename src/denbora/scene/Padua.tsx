import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Label } from '../../grand/Kit';
import { AudioManager } from '../../systems/AudioManager';
import { bigLens, moons, moonX, smallLens } from '../trials';
import { bookPalette, books, Built, cyl, Flame, glow, hoop, mat, once, orb, Parts, PI, ran, rbox, script, Sheet, slow, stool, table, turned, write, type MachineProps, type P3, type Palette } from './Kit';

/** A terrace over the roofs of Padua, on a clear January night. */
const pal = once(
  (): Palette => ({
    stone: mat('plaster', '#c2ab93'),
    brick: mat('brick', '#b0674a'),
    floor: mat('tiles', '#a9765a'),
    wood: mat('wood', '#95653c'),
    dark: mat('wood', '#5a3a26'),
    brass: mat('metal', '#e0b050'),
    iron: mat('metal', '#3d434a', { rough: 0.5 }),
    leather: mat('cloth', '#8a2f2a'),
    gold: mat('metal', '#f0c25a'),
    glass: mat('gloss', '#dff2f8'),
    lens: mat('gloss', '#9fd0e6'),
    water: mat('gloss', '#5f9ab8'),
    clay: mat('plain', '#b86a48'),
    leaf: mat('plain', '#4d7a4a'),
    roof: mat('tiles', '#8a4636'),
    town: mat('plaster', '#5e5570'),
    lead: mat('metal', '#6f7f98', { rough: 0.6 }),
    lit: glow('#ffcf7a'),
    ...bookPalette(),
  }),
);
const room = once(() => {
  const p = new Parts<string>();
  // Parapet with balusters: open enough to see the city
  const rail = (a: [number, number], b: [number, number]) => {
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.36),
      long = a[1] === b[1];
    const c: P3 = [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    p.add('stone', long ? rbox(l + 0.3, 0.16, 0.34, 0.03) : rbox(0.34, 0.16, l + 0.3, 0.03), [c[0], 0.08, c[2]]).add('stone', long ? rbox(l + 0.4, 0.14, 0.42, 0.04) : rbox(0.42, 0.14, l + 0.4, 0.04), [c[0], 0.98, c[2]]);
    for (let i = 0; i <= n; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / n,
        z = a[1] + ((b[1] - a[1]) * i) / n;
      if (i % 7) p.add('stone', turned([[0.09, 0], [0.05, 0.05], [0.095, 0.2], [0.055, 0.42], [0.05, 0.6], [0.085, 0.72], [0.085, 0.76]], 12), [x, 0.16, z]);
      else p.add('stone', rbox(0.3, 0.98, 0.3, 0.03), [x, 0.5, z]);
    }
  };
  rail([-7.4, -5.2], [7.4, -5.2]);
  rail([-7.4, -5.2], [-7.4, 5.2]);
  rail([7.4, -5.2], [7.4, 5.2]);
  for (const [x, z] of [[-7.4, -5.2], [7.4, -5.2]] as const) p.add('stone', turned([[0.1, 0], [0.2, 0.05], [0.24, 0.2], [0.18, 0.36], [0.06, 0.42], [0, 0.44]], 20), [x, 1.04, z]);
  // Tables with the finds
  table(p, 'wood', [-6.45, 0.9], 1.1, 1.7, 0.9, { round: true, leg: 0.1 });
  table(p, 'wood', [3.6, 3.9], 1.7, 0.85, 0.9, { round: true, leg: 0.1 });
  table(p, 'dark', [6.45, 2.0], 0.9, 0.9, 0.45, { leg: 0.08 });
  stool(p, 'wood', -5.4, 0.6);
  stool(p, 'wood', 3.3, 3.0);
  books(p, [-6.6, 0.9, 1.5], 0.45, 5, PI / 2);
  p.add('brass', turned([[0.1, 0], [0.11, 0.02], [0.03, 0.05], [0.025, 0.17], [0.06, 0.2], [0.05, 0.22], [0.035, 0.2]], 20), [-6.6, 0.9, 0.35]).add('page', cyl(0.024, 0.13), [-6.6, 1.17, 0.35]);
  p.add('brass', turned([[0.1, 0], [0.11, 0.02], [0.03, 0.05], [0.025, 0.17], [0.06, 0.2], [0.05, 0.22], [0.035, 0.2]], 20), [4.2, 0.9, 4.05]).add('page', cyl(0.024, 0.13), [4.2, 1.17, 4.05]);
  // Armillary sphere
  const a: P3 = [-3.6, 0, 4.2];
  p.add('dark', turned([[0.3, 0], [0.32, 0.05], [0.09, 0.12], [0.06, 0.5], [0.1, 0.62], [0.05, 0.74]], 24), a);
  for (const [x, y, z] of [[0, 0, 0], [PI / 2, 0, 0], [PI / 2 + 0.41, 0, 0], [0, PI / 2, 0], [0, 0.8, 0.4]] as const) p.add('brass', hoop(0.42, 0.015), [a[0], 1.2, a[2]], [x, y, z]);
  p.add('gold', orb(0.075), [a[0], 1.2, a[2]]).bar('brass', [a[0] - 0.18, 0.78, a[2]], [a[0] + 0.18, 1.62, a[2]], 0.009);
  // Pots with laurel
  for (const [x, z, k] of [[-6.9, -4.6, 1], [6.8, -4.7, 1.1], [-6.9, 4.5, 0.9]] as const) {
    p.add('clay', turned([[0, 0], [0.2, 0], [0.29, 0.38], [0.33, 0.4], [0.33, 0.46], [0.27, 0.46], [0, 0.4]].map(([r, y]) => [r * k, y * k] as const), 24), [x, 0, z]);
    for (let i = 0; i < 26; i++) { const t = i * 2.4, h = 0.6 + (i / 26) * 0.85; p.add('leaf', new T.IcosahedronGeometry(0.15, 1), [x + Math.cos(t) * 0.27 * Math.sin(((h - 0.45) / 1.1) * PI), h * k, z + Math.sin(t) * 0.27 * Math.sin(((h - 0.45) / 1.1) * PI)], [i, t, 0], [1, 0.75, 1]); }
  }
  // Two iron lanterns
  for (const x of [-2.2, 3.0]) p.add('iron', cyl(0.13, 0.03), [x, 1.07, -5.2]).add('iron', new T.ConeGeometry(0.16, 0.14, 6), [x, 1.48, -5.2]).add('glass', cyl(0.1, 0.32, 0.1, 6), [x, 1.24, -5.2]);
  return p.done();
});
/** The city below: roofs, towers and the domes of the basilica. */
const town = once(() => {
  const p = new Parts<string>();
  const rnd = (i: number) => Math.abs(Math.sin(i * 78.233) * 43758.5) % 1;
  for (let i = 0; i < 120; i++) {
    const a = -PI * 0.98 + (i / 120) * PI * 0.96,
      d = 17 + rnd(i) * 46,
      x = Math.cos(a) * d * 1.3,
      z = Math.sin(a) * d - 3,
      w = 3 + rnd(i + 200) * 3.4,
      dd = 3 + rnd(i + 300) * 3,
      h = 6 + rnd(i + 400) * 3.6,
      y = -10.5;
    p.add('town', new T.BoxGeometry(w, h, dd), [x, y + h / 2, z]);
    // Pitched roof
    const s = new T.Shape();
    s.moveTo(-w / 2 - 0.25, 0);
    s.lineTo(w / 2 + 0.25, 0);
    s.lineTo(0, w * 0.27);
    p.add('roof', new T.ExtrudeGeometry(s, { depth: dd + 0.4, bevelEnabled: false }), [x, y + h, z - dd / 2 - 0.2]);
    for (let q = 0; q < 3; q++) if (rnd(i * 3 + q) > 0.55) p.add('lit', new T.PlaneGeometry(0.42, 0.66), [x - w / 2 + 0.7 + q * 1.1, y + h - 1.4 - (q % 2) * 1.5, z + dd / 2 + 0.02]);
  }
  const at: P3 = [-19, -10.5, -48];
  p.add('town', new T.BoxGeometry(24, 12, 9), [at[0], at[1] + 6, at[2]]);
  for (const [x, z, r, h] of [[-9, 0, 2.6, 12], [-3, 0, 3.4, 13], [4, 0, 3.6, 13.6], [9.5, 0, 2.6, 12], [0.6, -4, 2.3, 12], [0.6, 4, 2.3, 12]] as const) p.add('town', cyl(r, 2.6), [at[0] + x, at[1] + h, at[2] + z]).add('lead', new T.SphereGeometry(r * 1.04, 28, 14, 0, PI * 2, 0, PI / 2), [at[0] + x, at[1] + h + 1.3, at[2] + z], [0, 0, 0], [1, 1.12, 1]).add('gold', orb(0.3), [at[0] + x, at[1] + h + 1.7 + r * 1.16, at[2] + z]).bar('gold', [at[0] + x, at[1] + h + 1.6 + r * 1.16, at[2] + z], [at[0] + x, at[1] + h + 3.2 + r * 1.16, at[2] + z], 0.09);
  for (const x of [-5.4, 7.2]) p.add('town', cyl(0.95, 18, 0.8, 10), [at[0] + x, at[1] + 9, at[2] + 3]).add('lead', new T.ConeGeometry(1.0, 3.2, 10), [at[0] + x, at[1] + 19.4, at[2] + 3]);
  p.add('town', new T.BoxGeometry(3, 24, 3), [31, 1.4, -44]).add('roof', new T.ConeGeometry(2.5, 3.2, 4), [31, 15, -44], [0, PI / 4, 0]).add('lit', new T.PlaneGeometry(0.8, 1.5), [31, 11, -42.45]);
  return p.done();
});
export function Room({ low }: { low: boolean }) {
  return (
    <>
      <mesh rotation-x={-PI / 2} position-z={4} material={pal().floor} receiveShadow><planeGeometry args={[15.2, 18.8]} /></mesh>
      <mesh position={[0, -4.05, 4]} material={pal().brick}><boxGeometry args={[15.1, 8, 18.7]} /></mesh>
      <Built of={room()} p={pal()} />
      <Built of={town()} p={pal()} still />
      {/* The Moon itself, over the roofs */}
      <group position={[-52, 40, -110]}>
        <mesh material={glow('#fff6dc')}><sphereGeometry args={[5.4, 32, 20]} /></mesh>
        <mesh material={glow('#cfd9ff', 0.12)}><sphereGeometry args={[9, 24, 16]} /></mesh>
      </group>
      <Flame position={[-6.6, 1.235, 0.35]} size={0.8} light={4.5} reach={5} />
      <Flame position={[4.2, 1.235, 4.05]} size={0.8} light={low ? 0 : 4} reach={5} />
      <Flame position={[-2.2, 1.12, -5.2]} size={1.1} light={7} reach={7.5} />
      <Flame position={[3.0, 1.12, -5.2]} size={1.1} light={7} reach={7.5} />
    </>
  );
}
const sector = once(() => {
  const p = new Parts<string>();
  for (const s of [-1, 1]) p.add('brass', rbox(0.5, 0.016, 0.055, 0.004), [s * 0.17, 0.02, 0.07], [0, s * 0.85, 0]);
  return p.add('brass', cyl(0.045, 0.026), [0, 0.022, -0.115]).add('brass', new T.RingGeometry(0.24, 0.28, 24, 1, PI * 1.24, PI * 0.52), [0, 0.032, -0.115], [-PI / 2, 0, 0]).done();
});
const drip = once(() => {
  const p = new Parts<string>();
  p.add('clay', turned([[0, 0.55], [0.14, 0.55], [0.23, 0.72], [0.24, 0.92], [0.2, 0.94], [0.19, 0.74], [0, 0.6]], 26), [0, 0, -0.12]).bar('wood', [-0.28, -0.05, -0.12], [-0.28, 0.75, -0.12], 0.025).bar('wood', [0.28, -0.05, -0.12], [0.28, 0.75, -0.12], 0.025).bar('wood', [-0.3, 0.68, -0.12], [0.3, 0.68, -0.12], 0.022);
  return p.add('water', cyl(0.19, 0.01), [0, 0.88, -0.12]).add('glass', turned([[0, 0], [0.12, 0], [0.13, 0.2], [0.12, 0.2], [0.11, 0.02], [0, 0.02]], 24), [0, -0.05, -0.02]).add('water', cyl(0.108, 0.07), [0, 0.01, -0.02]).done();
});
function Water() {
  const d = useRef<T.Mesh>(null);
  useFrame(({ clock }) => { const t = (clock.elapsedTime * 1.3) % 1; d.current!.position.y = 0.53 - t * t * 0.5; });
  return (
    <group position-y={-0.02}>
      <Built of={drip()} p={pal()} />
      <mesh ref={d} position={[0, 0.5, -0.05]} material={glow('#bfe8ff')}><sphereGeometry args={[0.014, 8, 6]} /></mesh>
    </group>
  );
}
/** Shading of craters, for paper and for the telescope. */
function craters(g: CanvasRenderingContext2D, x: number, y: number, r: number, lit: number) {
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fillStyle = '#4a3a30';
  g.fill();
  g.clip();
  g.fillStyle = '#efe2c4';
  g.beginPath();
  g.ellipse(x + r * lit, y, r * 1.05, r * 1.15, 0, 0, 7);
  g.fill();
  for (let i = 0; i < 16; i++) { const a = i * 2.4, d = r * 0.2 * Math.sqrt(i), k = r * (0.05 + ((i * 7) % 5) * 0.022); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, k, 0, 7); g.fillStyle = '#8a745a88'; g.fill(); g.beginPath(); g.arc(x + Math.cos(a) * d - k * 0.25, y + Math.sin(a) * d, k * 0.75, 0, 7); g.fillStyle = '#f7ecd2cc'; g.fill(); }
  g.restore();
}
export const things: Record<string, () => React.ReactNode> = {
  konpas: () => <group position-y={-0.045} rotation-y={0.4}><Built of={sector()} p={pal()} /></group>,
  ilargi: () => (
    <group position-y={-1}>
      <Easel />
      <Sheet position={[0, 1.32, 0.03]} rotation-x={-0.12} w={0.95} h={0.72} px={640} lit paint={(g, w, h) => { g.fillStyle = '#b8a988'; g.fillRect(0, 0, w, h); for (const [x, y, l] of [[0.24, 0.3, 0.7], [0.72, 0.3, 0.3], [0.24, 0.74, -0.2], [0.72, 0.74, -0.7]] as const) craters(g, w * x, h * y, h * 0.2, l); }} />
    </group>
  ),
  urerloju: Water,
  liburu: () => (
    <group rotation-y={-0.2} position-y={-0.04}>
      <mesh position-y={0.018} material={pal().leather} castShadow><boxGeometry args={[0.56, 0.035, 0.4]} /></mesh>
      <Sheet position-y={0.045} rotation-x={-PI / 2} w={0.53} h={0.37} px={520} paint={(g, w, h) => { g.fillStyle = '#f0e6cb'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9b48a'; g.fillRect(w / 2 - 2, 0, 4, h); write(g, 'SIDEREVS', w * 0.25, 60, 34, '#3a2a1a', 'Georgia, serif'); write(g, 'NVNCIVS', w * 0.25, 100, 34, '#3a2a1a', 'Georgia, serif'); write(g, 'MDCX', w * 0.25, 300, 24, '#8a2a1a', 'Georgia, serif'); for (let i = 0; i < 6; i++) { const y = 50 + i * 50; g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(w * 0.75, y, 11, 0, 7); g.fill(); for (let q = 0; q < 4; q++) write(g, '✶', w * 0.75 + moonX(q, i) * 8, y, 17, '#3a2a1a'); } }} />
    </group>
  ),
};
const easel = once(() => new Parts<string>().bar('wood', [-0.4, 0, 0.12], [-0.12, 1.85, -0.06], 0.025).bar('wood', [0.4, 0, 0.12], [0.12, 1.85, -0.06], 0.025).bar('wood', [0, 0, -0.42], [0, 1.8, -0.06], 0.025).add('wood', rbox(1.0, 0.05, 0.1, 0.01), [0, 0.93, 0.08]).done());
const Easel = () => <Built of={easel()} p={pal()} />;

// ---------------------------------------------------------------- the telescope
const tripod = once(() => {
  const p = new Parts<string>();
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; p.bar('wood', [Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62], [Math.cos(a) * 0.06, 1.12, Math.sin(a) * 0.06], 0.04, 0.03); }
  return p.add('brass', cyl(0.09, 0.09), [0, 1.13, 0]).add('brass', turned([[0.05, 0], [0.035, 0.1], [0.06, 0.16]], 16), [0, 1.16, 0]).done();
});
const barrel = once(() => {
  const p = new Parts<string>().add('leather', cyl(0.075, 1, 0.09, 28), [0.5, 0, 0], [0, 0, -PI / 2]);
  for (const x of [0.02, 0.35, 0.68, 0.98]) p.add('gold', cyl(0.078 + x * 0.016, 0.03, undefined, 28), [x, 0, 0], [0, 0, -PI / 2]);
  return p.add('lens', cyl(0.082, 0.012), [1.0, 0, 0], [0, 0, -PI / 2]).done();
});
const drawer = once(() => new Parts<string>().add('dark', cyl(0.055, 0.5, 0.055, 26), [-0.25, 0, 0], [0, 0, -PI / 2]).add('gold', cyl(0.064, 0.04), [-0.5, 0, 0], [0, 0, -PI / 2]).add('dark', cyl(0.045, 0.06, 0.066), [-0.55, 0, 0], [0, 0, PI / 2]).done());
/** The Moon as it is seen through the tube: blurred, sharp, small or large. */
const moonView = () =>
  new T.ShaderMaterial({
    transparent: true,
    uniforms: { blur: { value: 1 }, zoom: { value: 0.6 }, t: { value: 0 } },
    vertexShader: 'varying vec2 p; void main(){ p = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float blur, zoom, t; varying vec2 p;
      float h(vec2 q){ q = fract(q * vec2(123.34, 345.45)); q += dot(q, q + 34.345); return fract(q.x * q.y); }
      float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float hi(vec2 q){ float s = 0.0; for (int k = 0; k < 2; k++) { float f = 3.0 + float(k) * 4.0; vec2 c = q * f + float(k) * 7.3; vec2 i = floor(c); for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) { vec2 g = i + vec2(float(a), float(b)); vec2 o = vec2(h(g), h(g + 5.7)); float r = 0.18 + h(g + 9.1) * 0.34; float d = length(c - g - o * 0.8 - 0.1) / r; s += (smoothstep(1.25, 1.0, d) * smoothstep(0.7, 1.0, d) * 0.55 - (1.0 - smoothstep(0.0, 0.92, d)) * 0.5) * r / f * 1.7; } } return s; }
      vec3 sky(vec2 q){ q += vec2(sin(t * 0.3), cos(t * 0.24)) * 0.012; float r = length(q); if (r > 1.0) return vec3(0.015, 0.02, 0.05) + vec3(0.9) * step(0.996, h(floor(q * 40.0)));
        float z = sqrt(1.0 - r * r); vec2 s = q / (0.55 + z * 0.45); float e = 0.02 + blur * 0.09; vec3 N = normalize(vec3(q, z) + vec3(hi(s) - hi(s + vec2(e, 0.0)), hi(s) - hi(s + vec2(0.0, e)), 0.0) / e * 0.42 * (1.0 - blur * 0.55));
        float l = max(0.0, dot(N, normalize(vec3(0.86, 0.22, 0.34)))); float sea = smoothstep(0.45, 0.62, n(q * 1.9 + 2.0)); return vec3(1.0, 0.96, 0.86) * (0.015 + l * (1.12 - sea * 0.42)); }
      void main(){ float r = length(p); if (r > 1.0) discard; vec2 q = p / zoom; vec3 c = vec3(0.0); float w = 0.0;
        for (int i = 0; i < 14; i++) { float a = float(i) * 2.399, d = sqrt(float(i) / 14.0) * blur * 0.5; c += sky(q + vec2(cos(a), sin(a)) * d); w += 1.0; }
        c /= w; c *= 1.0 - smoothstep(0.82, 1.0, r) * 0.7; gl_FragColor = vec4(c, 1.0 - smoothstep(0.985, 1.0, r));
        #include <colorspace_fragment>
      }`,
  });
function Telescope({ open, task, v }: MachineProps) {
  const d = task?.data ?? {},
    free = task ? d.x !== undefined : false,
    F = free ? bigLens[v[0]] : (d.F ?? 100),
    f = free ? smallLens[v[1]] : (d.f ?? 5),
    tube = task ? (free ? v[2] : v[0]) : F - f,
    m = useMemo(moonView, []),
    body = useRef<T.Group>(null),
    tail = useRef<T.Group>(null),
    now = useRef({ l: 1, b: 1 });
  useEffect(() => () => m.dispose(), [m]);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      n = now.current,
      miss = Math.abs(tube - (F - f)) / F;
    n.l = slow(n.l, tube / 100, 7, dt);
    n.b = slow(n.b, Math.min(1, miss * 3.4), 6, dt);
    body.current!.scale.x = 0.5 + n.l * 0.5;
    body.current!.position.x = -0.45 - n.l * 0.1;
    tail.current!.position.x = -0.45 - n.l * 0.1 + 0.1 - Math.min(0.3, n.l * 0.2);
    m.uniforms.blur.value = n.b;
    m.uniforms.zoom.value = slow(m.uniforms.zoom.value, 0.4 + (F / f / 30) * 0.5, 5, dt);
    m.uniforms.t.value = clock.elapsedTime;
  });
  return (
    <>
      <Built of={tripod()} p={pal()} />
      <group position={[0, 1.4, 0]} rotation={[0, 0.35, 0.5]}>
        <group ref={tail}><Built of={drawer()} p={pal()} /></group>
        <group ref={body}><Built of={barrel()} p={pal()} /></group>
      </group>
      {open && (
        <group position={[0.35, 2.35, 0.3]}>
          <mesh position-z={-0.01} material={pal().gold}><torusGeometry args={[0.72, 0.045, 10, 56]} /></mesh>
          <mesh material={m}><circleGeometry args={[0.71, 56]} /></mesh>
          {free && <Label text={`× ${F / f}`} size={0.22} position={[0, -0.88, 0.05]} />}
        </group>
      )}
    </>
  );
}

// ---------------------------------------------------------------- the notebook of Jupiter
const frame = once(() => {
  const p = new Parts<string>();
  for (const x of [-0.95, 0.95]) p.bar('wood', [x, 0, 0.02], [x * 0.92, 2.75, -0.24], 0.045, 0.035).bar('wood', [x, 0, -0.55], [x * 0.92, 2.0, -0.12], 0.035);
  p.add('wood', rbox(2.6, 0.08, 0.14, 0.02), [0, 1.0, 0.1]).add('dark', rbox(2.72, 1.62, 0.05, 0.02), [0, 1.86, -0.04], [-0.06, 0, 0]);
  return p.done();
});
function Notebook({ open, task, v, lang }: MachineProps) {
  const night = task ? v[0] : 0,
    named = task ? task.data.label === 1 : false,
    now = useRef(night),
    dots = useRef<(T.Group | null)[]>([]),
    k = 0.083;
  useFrame((_, raw) => {
    now.current = slow(now.current, night, 3.2, Math.min(raw, 0.05));
    dots.current.forEach((g, i) => {
      if (!g) return;
      const a = moons[i].at + (now.current / moons[i].days) * PI * 2;
      g.position.set(Math.sin(a) * moons[i].far * k, 0, 0.012 + Math.cos(a) * 0.01);
      // Behind the planet it cannot be seen.
      g.visible = !(Math.cos(a) < 0 && Math.abs(Math.sin(a) * moons[i].far) < 0.75);
    });
  });
  return (
    <>
      <Built of={frame()} p={pal()} />
      <group position={[0, 1.86, -0.005]} rotation-x={-0.06}>
        <Sheet w={2.56} h={1.48} px={1024} lit deps={[Math.min(night, 14)]} paint={(g, w, h) => {
          g.fillStyle = '#eadfbf'; g.fillRect(0, 0, w, h);
          g.fillStyle = '#101a44'; g.fillRect(24, 46, w - 48, 232);
          for (let i = 0; i < 46; i++) { g.fillStyle = '#ffffff55'; g.fillRect(24 + ((i * 197) % (w - 60)), 52 + ((i * 89) % 215), 2, 2); }
          write(g, `${night + 7} · I · 1610`, 40, 24, 32, '#5a3a1e', script, 'left');
          // Earlier nights, copied by hand
          for (let i = 0; i < 6; i++) { const n = night - 6 + i, y = 318 + i * 44; g.strokeStyle = '#c9b88f'; g.lineWidth = 2; g.beginPath(); g.moveTo(40, y + 22); g.lineTo(w - 40, y + 22); g.stroke(); if (n < 0) continue; write(g, String(n + 7), 62, y, 32, '#5a3a1e', script); g.strokeStyle = '#5a3a1e'; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, y, 13, 0, 7); g.stroke(); moons.forEach((_, q) => { const x = moonX(q, n); if (Math.abs(x) > 0.7) write(g, '✶', w / 2 + x * k * 400, y, 27, '#5a3a1e'); }); }
        }} />
        <group position={[0, 0.335, 0.01]}>
          <mesh material={mat('gloss', '#e8b47a', { glow: '#a86a34', power: 0.8 })} scale={[1, 0.95, 0.2]}><sphereGeometry args={[0.055, 26, 18]} /></mesh>
          {[-0.016, 0.014].map((y) => <mesh key={y} position={[0, y, 0.0125]} material={glow('#a8643a')}><planeGeometry args={[0.095, 0.009]} /></mesh>)}
          {moons.map((o, i) => (
            <group key={i} ref={(e) => void (dots.current[i] = e)}>
              <mesh material={glow(named || !task ? o.color : '#fff8e0')}><circleGeometry args={[0.02, 18]} /></mesh>
              <mesh material={glow(named || !task ? o.color : '#fff8e0', 0.25)}><circleGeometry args={[0.038, 18]} /></mesh>
              {open && named && <Label text={lang === 'es' ? o.es : o.name} size={0.12} position={[0, i % 2 ? 0.15 : -0.15, 0.02]} />}
            </group>
          ))}
        </group>
      </group>
    </>
  );
}

// ---------------------------------------------------------------- the ramp of bells
const span = 3.3,
  tilt = 0.17,
  one = span / 20.6;
const ramp = once(() => {
  const p = new Parts<string>();
  // Built lying flat along x: 0 is the top end. The whole group is tilted.
  p.add('wood', rbox(span + 0.3, 0.09, 0.26, 0.02), [span / 2, -0.06, 0]).add('dark', rbox(span + 0.3, 0.05, 0.05, 0.012), [span / 2, 0.0, 0.09]).add('dark', rbox(span + 0.3, 0.05, 0.05, 0.012), [span / 2, 0.0, -0.09]).add('dark', rbox(0.05, 0.14, 0.26, 0.012), [span + 0.13, 0.04, 0]);
  for (let i = 0; i <= 20; i++) p.add(i % 5 ? 'gold' : 'leather', rbox(i % 5 ? 0.012 : 0.022, 0.012, 0.09, 0.002), [i * one + 0.03, -0.012, 0.165]);
  return p.done();
});
const legs = once(() => {
  const p = new Parts<string>();
  for (const [x, h] of [[-1.5, 1.24], [1.45, 0.72]] as const) { for (const z of [-0.24, 0.24]) p.bar('wood', [x, 0, z * 1.4], [x, h, z * 0.6], 0.04, 0.034); p.bar('wood', [x, 0.2, -0.32], [x, 0.2, 0.32], 0.028); }
  return p.done();
});
const gallows = once(() => new Parts<string>().bar('dark', [0, 0, -0.15], [0, 0.42, -0.15], 0.016).bar('dark', [0, 0.42, -0.17], [0, 0.42, 0.05], 0.014).done());
const bell = once(() => new Parts<string>().add('gold', turned([[0.0, 0], [0.025, -0.005], [0.04, -0.06], [0.05, -0.1], [0.07, -0.125], [0.062, -0.125], [0.04, -0.09], [0, -0.02]], 22)).add('iron', orb(0.016), [0, -0.12, 0]).done());
const tune = [523.25, 659.25, 783.99, 1046.5];
function Ramp({ open, task, v }: MachineProps) {
  const d = task?.data ?? { u: 1, n: 4, from: 4 },
    from = task ? d.from : 4,
    at = Array.from({ length: d.n }, (_, i) => (i < from ? d.u * (i + 1) ** 2 : v[i - from])),
    ball = useRef<T.Group>(null),
    bells = useRef<(T.Group | null)[]>([]),
    ring = useRef<number[]>([9, 9, 9, 9]),
    rung = useRef(0),
    beat = useRef(-1),
    pend = useRef<T.Group>(null),
    lean = d.u > 1 ? tilt * 1.35 : tilt;
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      r = ran(open);
    // Distance grows with the square of the time: one, four, nine palms…
    const x = r < 0 ? 0 : Math.min(20.2, d.u * r * r);
    ball.current!.position.x = 0.03 + x * one;
    ball.current!.rotation.z = -(x * one) / 0.055;
    if (r < 0 || r < 0.1) ((rung.current = 0), (beat.current = -1));
    if (r >= 0 && r < 5) {
      const b = Math.floor(r);
      if (b !== beat.current) {
        beat.current = b;
        if (b <= d.n) AudioManager.playPianoNote(196, 0.12, 0.12, 'piano');
      }
      at.forEach((g, i) => {
        if (!(rung.current & (1 << i)) && x >= g) {
          rung.current |= 1 << i;
          ring.current[i] = 0;
          AudioManager.playPianoNote(tune[i], 1.2, 0.36, 'crystal');
        }
      });
    }
    ring.current.forEach((t, i) => {
      ring.current[i] = t + dt;
      if (bells.current[i]) bells.current[i]!.rotation.x = Math.sin(t * 22) * Math.exp(-t * 2.6) * 0.7;
    });
    pend.current!.rotation.z = Math.cos((r >= 0 && r < 5 ? r : clock.elapsedTime) * PI) * 0.4;
  });
  return (
    <>
      <Built of={legs()} p={pal()} />
      <group position={[-1.62, 1.3, 0]} rotation-z={-lean}>
        <Built of={ramp()} p={pal()} />
        <group ref={ball} position-y={0.045}>
          <mesh material={pal().brass} castShadow><sphereGeometry args={[0.055, 26, 18]} /></mesh>
        </group>
        {at.map((g, i) => (
          <group key={i} position-x={0.03 + g * one}>
            <Built of={gallows()} p={pal()} />
            <group ref={(e) => void (bells.current[i] = e)} position={[0, 0.4, 0.03]}><Built of={bell()} p={pal()} /></group>
            {open && <Label text={String(g)} size={0.19} position={[0, 0.6, 0]} bg={i < from ? '#17324b' : '#c98a12'} />}
          </group>
        ))}
      </group>
      {/* The beat that the bells should follow */}
      <group position={[-1.5, 2.35, -0.55]}>
        <mesh material={pal().dark} position-y={-0.55}><boxGeometry args={[0.05, 3.3, 0.05]} /></mesh>
        <group ref={pend} position-z={0.06}>
          <mesh position-y={-0.32} material={pal().iron}><cylinderGeometry args={[0.007, 0.007, 0.64, 6]} /></mesh>
          <mesh position-y={-0.66} material={pal().brass} castShadow><sphereGeometry args={[0.062, 18, 12]} /></mesh>
        </group>
      </group>
    </>
  );
}
export const machines = [Telescope, Notebook, Ramp];

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as T from 'three';
import { Label } from '../../grand/Kit';
import { past, setSlot } from '../store';
import { drawings, mineralColor, num, shadowSize } from '../trials';
import { Built, cyl, ease, Flame, glow, hoop, mat, once, orb, Parts, PI, ran, rope, Sheet, slow, turned, write, type MachineProps, type P3, type Palette } from './Kit';

/** Ekain, by the light of marrow lamps. */
const pal = once(
  (): Palette => ({
    rock: mat('rock', '#a5825f'),
    pale: mat('rock', '#c9ab82'),
    dark: mat('rock', '#5a4334'),
    wood: mat('wood', '#7a4f2e'),
    char: mat('rock', '#1c1715'),
    bone: mat('gloss', '#e9dcc0', { rough: 0.5 }),
    hide: mat('cloth', '#8a5c3a'),
    fur: mat('cloth', '#5b3d29'),
    shell: mat('gloss', '#efd9c0'),
    ember: glow('#ff6a1f'),
    fat: mat('gloss', '#d9b98a'),
    red: mat('rock', mineralColor[1]),
    yellow: mat('rock', mineralColor[2]),
    white: mat('rock', mineralColor[3]),
    black: mat('rock', '#231f1e'),
    water: mat('gloss', '#5f97a8'),
  }),
);
const n3 = (x: number, y: number, z: number) => Math.sin(x * 1.7 + z * 0.8) * 0.5 + Math.sin(y * 2.3 - x * 1.1 + 2) * 0.3 + Math.sin(z * 3.1 + y * 1.9 + 4) * 0.2;
/** Walls and vault in one piece, seen only from inside. */
const vault = once(() => {
  const U = 150,
    V = 44,
    p: number[] = [],
    idx: number[] = [];
  for (let j = 0; j <= V; j++)
    for (let i = 0; i <= U; i++) {
      const a = (i / U) * PI * 2,
        v = j / V,
        e = 2 / 5.5,
        c = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** e,
        s = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** e,
        up = Math.min(1, v * 1.5),
        close = v < 0.55 ? 1 : Math.cos(((v - 0.55) / 0.45) * PI * 0.5) ** 0.7,
        y = v < 0.55 ? up * 3.9 : 3.2 + Math.sin(((v - 0.55) / 0.45) * PI * 0.5) * 1.9;
      const x = c * 7.5 * close,
        z = s * 5.7 * close,
        out = 0.12 + (n3(x * 0.9, y * 0.9, z * 0.9) * 0.5 + 0.5) * 0.5 + Math.abs(n3(x * 3, y * 2.4, z * 3)) * 0.12,
        l = Math.hypot(c, s) || 1;
      p.push(x + (c / l) * out * close, y + (v > 0.55 ? n3(x * 2, 1, z * 2) * 0.3 : 0), z + (s / l) * out * close);
    }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + U + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
});
const ground = once(() => {
  const g = new T.PlaneGeometry(17, 22, 90, 110).rotateX(-PI / 2).translate(0, 0, 4.4),
    a = g.getAttribute('position');
  for (let i = 0; i < a.count; i++) a.setY(i, -0.05 + n3(a.getX(i) * 1.4, 0, a.getZ(i) * 1.4) * 0.05);
  g.computeVertexNormals();
  return g;
});
/** A boulder: rounded, uneven, sitting on the floor. */
const boulder = (r: number, seed: number) => {
  const g = new T.IcosahedronGeometry(r, 4),
    a = g.getAttribute('position'),
    v = new T.Vector3();
  for (let i = 0; i < a.count; i++) {
    v.fromBufferAttribute(a, i);
    v.multiplyScalar(1 + n3((v.x / r) * 1.6 + seed, (v.y / r) * 1.6, (v.z / r) * 1.6) * 0.16);
    a.setXYZ(i, v.x, v.y, v.z);
  }
  g.deleteAttribute('normal');
  g.computeVertexNormals();
  return g;
};
const spike = (h: number, r: number, s: number) => turned([[0, h], [r * 0.12, h * 0.94], [r * 0.24, h * 0.7], [r * (0.42 + s * 0.05), h * 0.42], [r * 0.6, h * 0.2], [r, 0]], 16);
const room = once(() => {
  const p = new Parts<string>();
  for (const [x, z, h, r, s] of [[-6.9, -4.6, 1.5, 0.35, 1], [-6.4, -5.0, 0.8, 0.26, 2], [6.9, -4.7, 2.0, 0.4, 0], [6.3, -5.1, 1.0, 0.28, 1], [7.0, -0.6, 0.9, 0.26, 2], [-7.0, 3.4, 1.2, 0.3, 0], [-6.6, 3.9, 0.6, 0.22, 1], [6.9, 3.8, 1.4, 0.34, 2]] as const) p.add('pale', spike(h, r, s), [x, -0.05, z]);
  for (const [x, z, h, r, s, y] of [[-6.2, -3.8, 1.3, 0.24, 1, 4.2], [-2.6, -4.9, 0.9, 0.2, 0, 3.9], [2.9, -4.6, 1.5, 0.26, 2, 4.1], [6.6, -3.6, 1.2, 0.24, 0, 4.0], [-6.9, 0.6, 1.1, 0.22, 1, 4.1], [6.9, 1.2, 1.4, 0.25, 2, 4.1], [-3.4, -4.6, 0.6, 0.14, 1, 4.1], [3.5, -4.9, 0.8, 0.16, 1, 4.0]] as const) p.add('pale', spike(h, r, s), [x, y, z], [PI, 0, 0]);
  // Stones that hold the finds
  for (const [x, y, z, r, s] of [[-6.4, 0.4, 1.0, 0.52, 1], [6.3, 0.28, 1.5, 0.55, 2], [-2.9, 0.28, 3.9, 0.48, 3], [3.6, 0.28, 4.0, 0.5, 4]] as const) p.add('dark', boulder(r, s), [x, y - r * 0.5, z], [0, s, 0], [1.15, 0.52, 1]);
  for (const [x, z, r, s] of [[-7.0, -2.0, 0.6, 5], [6.95, -1.9, 0.5, 6], [-5.9, 4.6, 0.6, 7], [5.5, 4.8, 0.55, 8], [1.9, -5.2, 0.4, 9]] as const) p.add('rock', boulder(r, s), [x, 0.05, z], [0, s, 0], [1.1, 0.8, 1]);
  // Hearth with its ring of stones
  const [hx, hz] = [-1.5, 0.75];
  for (let i = 0; i < 11; i++) { const a = (i / 11) * PI * 2; p.add(i % 3 ? 'dark' : 'rock', boulder(0.16, i), [hx + Math.cos(a) * 0.62, 0.05, hz + Math.sin(a) * 0.62], [0, i, 0], [1, 0.8, 1]); }
  p.add('char', cyl(0.52, 0.04), [hx, 0.01, hz]);
  for (let i = 0; i < 6; i++) { const a = i * 1.05; p.bar(i % 2 ? 'wood' : 'char', [hx + Math.cos(a) * 0.46, 0.05, hz + Math.sin(a) * 0.46], [hx - Math.cos(a) * 0.08, 0.3, hz - Math.sin(a) * 0.08], 0.05, 0.035, 8); }
  for (let i = 0; i < 9; i++) p.add('ember', boulder(0.05, i), [hx + Math.cos(i * 2.4) * 0.06 * Math.sqrt(i + 1) * 1.6, 0.06, hz + Math.sin(i * 2.4) * 0.06 * Math.sqrt(i + 1) * 1.6]);
  // Skins to sit on, a frame with a hide drying, spears
  p.add('fur', boulder(0.6, 11), [-3.0, 0.02, 1.1], [0, 0.4, 0], [1.2, 0.09, 0.8]).add('hide', boulder(0.55, 12), [-0.9, 0.02, 2.2], [0, 1, 0], [1.2, 0.08, 0.8]);
  p.bar('wood', [-7.05, 0, 2.05], [-6.95, 2.0, 2.2], 0.03).bar('wood', [-7.05, 0, 3.05], [-6.95, 2.0, 2.95], 0.03).bar('wood', [-7.02, 1.85, 1.95], [-7.02, 1.85, 3.15], 0.028).bar('wood', [-7.04, 0.5, 1.95], [-7.04, 0.5, 3.15], 0.026);
  p.add('hide', boulder(0.55, 13), [-6.98, 1.18, 2.55], [0, 0, 0], [0.05, 1.05, 0.72]);
  for (let i = 0; i < 6; i++) p.bar('fat', [-6.98, 1.6 - i * 0.18, 2.05 + (i % 2) * 0.02], [-6.98, 1.6 - i * 0.18, 2.2], 0.006, 0.006, 4).bar('fat', [-6.98, 1.6 - i * 0.18, 2.92], [-6.98, 1.6 - i * 0.18, 3.05], 0.006, 0.006, 4);
  for (const [z, t] of [[-0.1, 0], [0.15, 0.1]] as const) p.bar('wood', [6.75, 0, z], [7.15, 2.3, z + 0.1 + t], 0.018, 0.014, 7).add('bone', new T.ConeGeometry(0.03, 0.2, 7), [7.17, 2.4, z + 0.1 + t], [0, 0, -0.17]);
  return p.done();
});
const horses: { b: number; at: P3; yaw: number; s: number; flip?: boolean; c: string }[] = [
  { b: 0, at: [-7.05, 2.4, -0.7], yaw: PI / 2 - 0.05, s: 1.5, c: '#2a1a14' },
  { b: 1, at: [7.1, 2.5, -2.9], yaw: -PI / 2 + 0.05, s: 1.4, flip: true, c: '#7a2a16' },
  { b: 0, at: [2.55, 2.75, -5.62], yaw: 0, s: 1.2, flip: true, c: '#3a1f16' },
  { b: 3, at: [-2.2, 2.65, -5.6], yaw: 0.05, s: 1.15, c: '#8a3319' },
];
/** Outline of a beast, softened, in canvas units. */
function beast(g: CanvasRenderingContext2D, w: number, h: number, b: number, upTo: number, k: number, oy = 0) {
  const pts = drawings[b].slice(0, upTo).map(([x, y]) => [w / 2 + x * k, h / 2 - (y - oy) * k] as const);
  if (!pts.length) return pts;
  g.beginPath();
  g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  g.lineTo(...pts[pts.length - 1]);
  return pts;
}
/** Paint blown and rubbed on rock: uneven, never flat. */
function finish(g: CanvasRenderingContext2D, w: number, h: number, b: number, k: number, oy: number, line: string, fill: string) {
  g.save();
  beast(g, w, h, b, 99, k, oy);
  g.clip();
  const y0 = h / 2 - (1.0 - oy) * k,
    y1 = h / 2 + (0.8 + oy) * k,
    q = g.createLinearGradient(0, y0, 0, y1);
  q.addColorStop(0, line);
  q.addColorStop(0.34, fill);
  q.addColorStop(0.7, fill + '55');
  q.addColorStop(1, fill + '00');
  g.fillStyle = q;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 260; i++) {
    g.globalAlpha = 0.16;
    g.beginPath();
    g.arc(Math.abs(Math.sin(i * 91.7)) * w, Math.abs(Math.sin(i * 47.3)) * h, 3 + (i % 9) * 1.6, 0, 7);
    g.fill();
  }
  g.restore();
  g.globalAlpha = 1;
  g.strokeStyle = line;
  for (const [t, a] of [[k * 0.075, 0.35], [k * 0.05, 0.9]] as const) {
    g.lineWidth = t;
    g.globalAlpha = a;
    beast(g, w, h, b, 99, k, oy);
    g.stroke();
  }
  g.globalAlpha = 1;
  // Eye
  const e = [[1.1, 0.56], [0.98, 0.18], [1.08, 0.08], [1.08, 0.54]][b];
  g.fillStyle = line;
  g.beginPath();
  g.arc(w / 2 + e[0] * k, h / 2 - (e[1] - oy) * k, k * 0.03, 0, 7);
  g.fill();
}
export function Room({ low }: { low: boolean }) {
  return (
    <>
      <mesh geometry={vault()} material={pal().rock} receiveShadow dispose={null} />
      <mesh geometry={ground()} material={pal().dark} receiveShadow dispose={null} />
      <Built of={room()} p={pal()} />
      <Flame position={[-1.5, 0.16, 0.75]} size={3.4} light={26} reach={12} color="#ff9a4a" />
      <Flame position={[-1.33, 0.12, 0.85]} size={2.3} />
      <Flame position={[-1.68, 0.12, 0.66]} size={2.1} />
      {!low && <pointLight position={[4.6, 2.6, 1.6]} color="#ffb070" intensity={9} distance={9} decay={1.5} />}
      {horses.map((h, i) => (
        <Sheet key={i} position={h.at} rotation-y={h.yaw} scale={[h.flip ? -1 : 1, 1, 1]} w={2.0 * h.s} h={1.5 * h.s} px={512} clear paint={(g, w, H) => finish(g, w, H, h.b, w / 2.9, h.b === 3 ? 0.25 : 0, h.c, h.c)} />
      ))}
      {/* Hands blown on the wall */}
      <Sheet position={[7.12, 1.6, 0.9]} rotation-y={-PI / 2} w={1.5} h={0.8} px={512} clear paint={(g, w, h) => { for (const [x, y, s, c] of [[0.2, 0.5, 1, '#a8361d'], [0.52, 0.4, 0.85, '#2a1a14'], [0.82, 0.6, 0.7, '#a8361d']] as const) { const q = g.createRadialGradient(w * x, h * y, 10, w * x, h * y, 85 * s); q.addColorStop(0, c); q.addColorStop(0.6, c + 'aa'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; palm(g, w * x, h * y + 12, 34 * s); g.globalCompositeOperation = 'source-over'; } }} />
    </>
  );
}
/** An open hand, `k` pixels for half a palm. */
function palm(g: CanvasRenderingContext2D, x: number, y: number, k: number) {
  g.save();
  g.translate(x, y);
  g.lineCap = 'round';
  g.strokeStyle = g.fillStyle;
  g.beginPath();
  g.ellipse(0, k * 0.35, k * 0.62, k * 0.7, 0, 0, 7);
  g.fill();
  for (const [a, l, o] of [[-0.3, 1.45, -0.42], [-0.09, 1.72, -0.15], [0.1, 1.66, 0.14], [0.32, 1.36, 0.42], [-1.0, 1.05, -0.4]] as const) {
    g.lineWidth = k * 0.3;
    g.beginPath();
    g.moveTo(o * k, k * 0.1);
    g.lineTo(o * k * 0.7 + Math.sin(a) * l * k, k * 0.1 - Math.cos(a) * l * k);
    g.stroke();
  }
  g.restore();
}
const needle = once(() => new Parts<string>().bar('bone', [-0.2, 0.05, 0], [0.17, 0.08, 0.02], 0.004, 0.013, 8).add('bone', hoop(0.013, 0.005), [0.185, 0.081, 0.02], [PI / 2, 0, 0]).add('fat', rope([[0.185, 0.08, 0.02], [0.24, 0.05, 0.1], [0.12, 0.03, 0.17], [-0.05, 0.03, 0.13], [-0.16, 0.03, 0.2]], 0.005)).done());
const skull = once(() => {
  const p = new Parts<string>();
  p.add('bone', orb(0.17), [0, 0.17, -0.05], [0, 0, 0], [0.95, 0.85, 1.15]).add('bone', orb(0.1), [0, 0.11, 0.15], [0, 0, 0], [0.8, 0.75, 1.5]).add('bone', orb(0.1), [0, 0.035, 0.11], [0, 0, 0], [0.75, 0.3, 1.7]);
  for (const s of [-1, 1]) p.add('char', orb(0.036), [s * 0.085, 0.185, 0.115], [0, 0, 0], [1, 1.1, 0.7]).add('bone', orb(0.05), [s * 0.135, 0.13, 0.03], [0, 0, 0], [0.8, 0.6, 1.8]).add('bone', new T.ConeGeometry(0.014, 0.075, 8), [s * 0.045, 0.045, 0.26], [PI, 0, 0]);
  p.add('char', orb(0.026), [0, 0.135, 0.29]);
  return p.done();
});
const necklace = once(() => {
  const p = new Parts<string>();
  const pts: P3[] = Array.from({ length: 13 }, (_, i) => [Math.cos((i / 12) * PI * 2) * 0.17, 0.05, Math.sin((i / 12) * PI * 2) * 0.13]);
  p.add('fat', rope(pts, 0.005));
  for (let i = 0; i < 12; i++) p.add(i % 3 ? 'shell' : 'red', orb(0.026), pts[i], [0, -(i / 12) * PI * 2, 0.4], [1.2, 0.7, 0.8]);
  return p.done();
});
const flute = once(() => {
  const p = new Parts<string>().tube('bone', [[-0.2, 0.05, 0.02], [0, 0.062, 0], [0.2, 0.05, 0.015]], 0.022, 12);
  for (let i = 0; i < 4; i++) p.add('char', orb(0.009), [-0.1 + i * 0.075, 0.081, 0.004], [0, 0, 0], [1, 0.5, 1]);
  return p.done();
});
const show = (f: () => ReturnType<typeof needle>) => () => <group rotation-y={0.4}><Built of={f()} p={pal()} /></group>;
export const things: Record<string, () => React.ReactNode> = { orratz: show(needle), hartz: show(skull), maskor: show(necklace), txirula: show(flute) };

// ---------------------------------------------------------------- the wall of hidden animals
/** Rock lit by one lamp that can be moved. Bumps only show when the light comes from the side. */
const wall = () =>
  new T.ShaderMaterial({
    transparent: true,
    uniforms: { bump: { value: null }, hand: { value: null }, lamp: { value: new T.Vector3(0, 0, 0.7) }, size: { value: 0 }, on: { value: 0.5 }, k: { value: new T.Vector2(1.45, 1.05) } },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D bump, hand; uniform vec3 lamp; uniform float size, on; uniform vec2 k; varying vec2 q;
      float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fb(vec2 p){ return n(p) * 0.55 + n(p * 2.3 + 4.0) * 0.28 + n(p * 5.1 + 9.0) * 0.17; }
      float hi(vec2 p){ vec2 m = (p - 0.5) * 2.0 * k; return texture2D(bump, p).r * 0.075 + fb(m * 2.2) * 0.03 + n(m * 17.0) * 0.0012; }
      void main(){ vec2 p = (q - 0.5) * 2.0 * k; float e = 0.009; float a = hi(q), dx = hi(q + vec2(e, 0.0)) - a, dy = hi(q + vec2(0.0, e)) - a;
        vec3 N = normalize(vec3(-dx / (e * 2.0 * k.x), -dy / (e * 2.0 * k.y), 1.0)); vec3 L = lamp - vec3(p, a); float d = length(L); L /= d;
        float lit = max(0.0, dot(N, L)) * 2.3 / (0.8 + d * d * 0.42);
        vec3 c = mix(vec3(0.42, 0.27, 0.17), vec3(0.76, 0.54, 0.35), fb(p * 1.6 + 3.0)) * (0.8 + n(p * 26.0) * 0.3);
        if (size > 0.0) { vec2 u = p / (size * 0.62) * 0.5 + vec2(0.5, 0.42); float s = (u.x > 0.0 && u.x < 1.0 && u.y > 0.0 && u.y < 1.0) ? texture2D(hand, u).a : 0.0; lit *= 1.0 - s * 0.93; }
        vec3 o = c * (vec3(0.05, 0.035, 0.03) + vec3(1.0, 0.72, 0.42) * lit) * on;
        vec2 b = abs(q - 0.5) * 2.0; float edge = pow(pow(b.x, 5.0) + pow(b.y, 5.0), 0.2) + (fb(p * 3.0) - 0.5) * 0.14;
        gl_FragColor = vec4(o, 1.0 - smoothstep(0.88, 1.0, edge));
        #include <colorspace_fragment>
      }`,
  });
function canvas(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d')!);
  return new T.CanvasTexture(c);
}
/** Height of a hidden beast: wide soft strokes under narrow ones make a rounded body. */
const bumpOf = (b: number) =>
  canvas(384, 278, (g) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, 384, 278);
    g.lineJoin = g.lineCap = 'round';
    const k = 384 / 2.9;
    for (let i = 0; i < 16; i++) {
      const v = Math.round(14 + (i / 15) ** 0.8 * 226);
      g.save();
      beast(g, 384, 278, b, 99, k, b === 3 ? 0.25 : 0.06);
      g.closePath();
      g.clip();
      g.fillStyle = g.strokeStyle = `rgb(${v},${v},${v})`;
      if (!i) g.fill();
      g.restore();
      // Shrinks inwards at each step.
      if (i) {
        const t = canvasOf(b, k, i);
        g.globalCompositeOperation = 'lighten';
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.drawImage(tint(t, v), 0, 0);
        g.globalCompositeOperation = 'source-over';
      }
    }
  });
function canvasOf(b: number, k: number, i: number) {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 278;
  const g = c.getContext('2d')!;
  g.lineJoin = g.lineCap = 'round';
  beast(g, 384, 278, b, 99, k, b === 3 ? 0.25 : 0.06);
  g.closePath();
  g.fillStyle = '#fff';
  g.fill();
  g.globalCompositeOperation = 'destination-out';
  g.lineWidth = i * 4.6;
  g.stroke();
  return c;
}
function tint(c: HTMLCanvasElement, v: number) {
  const g = c.getContext('2d')!;
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = `rgb(${v},${v},${v})`;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}
const lampShape = once(() => new Parts<string>().add('dark', turned([[0, 0], [0.09, 0.005], [0.115, 0.045], [0.1, 0.05], [0.08, 0.025], [0, 0.02]], 24)).add('fat', cyl(0.085, 0.015), [0, 0.032, 0]).add('dark', rboxish(), [0.15, 0.03, 0]).done());
function rboxish() { return new T.CapsuleGeometry(0.022, 0.1, 4, 10).rotateZ(PI / 2); }
const handProp = once(() => {
  const s = new T.Shape();
  // The same open hand as the shadow
  s.absellipse(0, 0.035, 0.062, 0.07, 0, PI * 2);
  const p = new Parts<string>().add('hide', new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }), [0, 0, -0.006]);
  for (const [a, l, o] of [[-0.3, 0.145, -0.042], [-0.09, 0.172, -0.015], [0.1, 0.166, 0.014], [0.32, 0.136, 0.042], [-1.0, 0.105, -0.04]] as const) p.bar('hide', [o, 0.05, 0], [o * 0.7 + Math.sin(a) * l, 0.05 + Math.cos(a) * l, 0], 0.015, 0.014, 8);
  return p.bar('wood', [0, -0.02, 0], [0, -1.2, 0], 0.012, 0.014, 8).done();
});
function Lamp({ open, task, v, lang }: MachineProps) {
  const m = useMemo(wall, []),
    lamp = useRef<T.Group>(null),
    hand = useRef<T.Group>(null),
    now = useRef({ x: 0.3, z: 0.6, s: 0 }),
    mode = task ? task.data.mode : 0,
    b = task && !mode ? task.data.beast : 0;
  const bump = useMemo(() => bumpOf(b), [b]),
    shade = useMemo(() => canvas(256, 256, (g) => { g.fillStyle = '#fff'; g.filter = 'blur(2px)'; palm(g, 128, 150, 62); }), []),
    flat = useMemo(() => canvas(4, 4, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 4, 4); }), []);
  useEffect(() => () => bump.dispose(), [bump]);
  useEffect(() => () => (m.dispose(), shade.dispose(), flat.dispose()), [m, shade, flat]);
  m.uniforms.bump.value = mode ? flat : bump;
  m.uniforms.hand.value = shade;
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05),
      n = now.current,
      palmM = 0.1;
    if (mode) {
      // Side by side in depth: wall, hand six palms away, lamp further out
      n.x = slow(n.x, 0, 5, dt);
      n.z = slow(n.z, (6 + v[0]) * palmM, 6, dt);
      n.s = slow(n.s, shadowSize(v[0]), 6, dt);
      m.uniforms.lamp.value.set(0, -0.1, n.z);
    } else {
      const a = (task ? v[0] : 3) / 10;
      n.x = slow(n.x, a * 1.42, 6, dt);
      n.z = slow(n.z, 1.15 - Math.abs(a) * 0.95, 6, dt);
      m.uniforms.lamp.value.set(n.x, 0.12, n.z);
    }
    m.uniforms.size.value = mode ? n.s * 0.28 : 0;
    m.uniforms.on.value = slow(m.uniforms.on.value, open ? 1 : 0.55, 4, dt);
    lamp.current!.position.set(mode ? -0.02 : n.x, mode ? 1.28 : 1.42 - 0.62, -0.95 + n.z);
    hand.current!.visible = !!mode;
  });
  return (
    <>
      <mesh position={[0, 1.55, -0.98]} material={m}>
        <planeGeometry args={[2.9, 2.1]} />
      </mesh>
      <group ref={lamp}>
        <Built of={lampShape()} p={pal()} />
        <Flame position={[-0.05, 0.03, 0]} size={0.75} light={1.1} reach={2.6} />
        {!!mode && <mesh position-y={-0.66} material={pal().wood}><cylinderGeometry args={[0.012, 0.016, 1.3, 8]} /></mesh>}
        {open && !!mode && <Label text={num(v[0])[lang]} size={0.2} position={[0.28, -0.14, 0]} />}
      </group>
      <group ref={hand} position={[0, 1.42, -0.98 + 0.6]}>
        <group scale={[1.4, 1.4, 1]}><Built of={handProp()} p={pal()} /></group>
        {open && <Label text="6" size={0.2} position={[-0.26, -0.3, 0]} />}
      </group>
      {open && !!mode && <Sheet position={[0, 1.55, -0.955]} w={2.8} h={2.1} px={700} clear deps={[task!.data.size]} paint={(g, w, h) => { g.setLineDash([12, 12]); g.strokeStyle = '#ffd98a'; g.lineWidth = 4; const k = (task!.data.size * 0.28 * w) / 2.8; g.strokeRect(w / 2 - k * 0.62 * 0.62, h / 2 - k * 0.62 * 1.02, k * 0.62 * 1.24, k * 0.62 * 1.72); write(g, '× ' + num(task!.data.size)[lang], w / 2 + k * 0.4 + 46, h / 2 + k * 0.32, 40, '#ffd98a'); }} />}
    </>
  );
}

// ---------------------------------------------------------------- the mortar
const quern = once(() => {
  const p = new Parts<string>();
  p.add('dark', boulder(0.95, 21), [0, 0.0, 0], [0, 0.5, 0], [1.08, 0.5, 0.86]);
  p.add('pale', turned([[0, 0.02], [0.2, 0.02], [0.3, 0.12], [0.31, 0.22], [0.27, 0.225], [0.22, 0.13], [0.12, 0.08], [0, 0.07]], 34), [0, 0.42, 0.12]);
  // The four stones, on their own patch
  for (let i = 0; i < 4; i++) for (let q = 0; q < 5; q++) p.add(['black', 'red', 'yellow', 'white'][i], boulder(0.075 + (q % 3) * 0.014, i * 5 + q), [-0.78 + i * 0.52 + Math.cos(q * 2.4) * 0.08, 0.5 + (q > 3 ? 0.1 : 0) - Math.abs(i - 1.5) * 0.075, -0.46 + Math.sin(q * 2.4) * 0.07 + (i === 0 || i === 3 ? 0.12 : 0)], [q, i, 0]);
  p.add('rock', boulder(0.5, 31), [0.0, 0.62, -0.95], [0.25, 0, 0], [1.9, 0.95, 0.32]);
  return p.done();
});
const pit = once(() => {
  const p = new Parts<string>();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; p.add('dark', boulder(0.1, i + 40), [Math.cos(a) * 0.3, 0.03, Math.sin(a) * 0.3]); }
  return p.done();
});
const tmp = new T.Color(),
  tmp2 = new T.Color();
function Mortar({ open, task, v }: MachineProps) {
  const pestle = useRef<T.Group>(null),
    paint = useRef<T.MeshStandardMaterial>(null),
    smear = useRef<T.MeshStandardMaterial>(null),
    coals = useMemo(() => new T.MeshBasicMaterial({ color: '#401008', toneMapped: false }), []),
    lump = useRef<T.MeshStandardMaterial>(null),
    fire = useRef<T.PointLight>(null),
    mode = task ? task.data.mode : -1,
    shells = mode === 1 ? v[0] : 0,
    mixed = useRef(0),
    baked = useRef(0);
  useEffect(() => () => coals.dispose(), [coals]);
  useEffect(() => { mixed.current = baked.current = 0; }, [task]);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      r = ran(open),
      wait = task?.go?.wait ?? 2,
      work = r >= 0 && r < wait,
      t = clock.elapsedTime;
    pestle.current!.position.set(work ? Math.cos(t * 9) * 0.07 : 0.05, 0.64 + (work ? Math.abs(Math.sin(t * 9)) * 0.05 : 0), 0.12 + (work ? Math.sin(t * 9) * 0.07 : 0));
    if (r >= 0 && past().busy) mixed.current = Math.min(1, mixed.current + dt / wait);
    const kind = mode === 0 ? v[0] : mode === 2 ? 2 : 1,
      wet = mode === 1 ? T.MathUtils.clamp(v[0] / Math.max(1, task!.data.goal), 0, 2) : 1;
    tmp.set(mineralColor[kind]).lerp(tmp2.set('#9c7350'), Math.max(0, wet - 1) * 0.55).multiplyScalar(wet < 1 ? 1.2 - wet * 0.2 : 1);
    paint.current!.color.copy(tmp2.set('#a08a6c')).lerp(tmp, mode === 1 ? 0.85 : mixed.current);
    paint.current!.roughness = 1 - Math.min(1, wet) * 0.75;
    smear.current!.color.copy(tmp);
    smear.current!.opacity = mode === 2 ? 0 : mixed.current * (wet > 1.05 ? 0.55 : 0.92);
    if (mode === 2) {
      const heat = v[0] / 700;
      coals.color.setRGB(0.25 + heat * 1.3, 0.05 + heat * heat * 0.75, 0.02 + heat ** 4 * 0.4);
      if (work) baked.current = slow(baked.current, v[0] >= 300 ? 1 : v[0] >= 200 ? 0.25 : 0, 1.6, dt);
      lump.current!.color.set(mineralColor[2]).lerp(tmp2.set(mineralColor[1]), baked.current);
      fire.current!.intensity = heat * 4;
    }
  });
  return (
    <>
      <Built of={quern()} p={pal()} />
      <mesh position={[0, 0.545, 0.12]} rotation-x={-PI / 2}><circleGeometry args={[0.225, 30]} /><meshStandardMaterial ref={paint} /></mesh>
      <group ref={pestle} rotation-z={-0.24}><mesh material={pal().rock} castShadow position-y={0.16}><capsuleGeometry args={[0.055, 0.3, 6, 14]} /></mesh></group>
      <mesh position={[0, 0.78, -0.76]} rotation-x={-0.18} scale={[1.5, 0.52, 1]}><circleGeometry args={[0.4, 36]} /><meshStandardMaterial ref={smear} transparent opacity={0} roughness={0.95} /></mesh>
      {Array.from({ length: shells }, (_, i) => (
        <group key={i} position={[0.52 + (i % 4) * 0.14 - Math.floor(i / 4) * 0.02, 0.47 - (i % 4) * 0.035 - Math.floor(i / 4) * 0.012, 0.02 + Math.floor(i / 4) * 0.125]}>
          <mesh material={pal().shell} scale={[1, 0.5, 0.85]}><sphereGeometry args={[0.066, 14, 8, 0, PI * 2, PI / 2, PI / 2]} /></mesh>
          <mesh material={pal().water} rotation-x={-PI / 2} scale={[1, 0.85, 1]}><circleGeometry args={[0.058, 14]} /></mesh>
        </group>
      ))}
      {open && <pointLight position={[-0.3, 1.9, 1.3]} color="#ffd0a0" intensity={7} distance={5} decay={1.4} />}
      {mode === 2 && (
        <group position={[0.62, 0.36, 0.3]}>
          <Built of={pit()} p={pal()} />
          {Array.from({ length: 14 }, (_, i) => <mesh key={i} material={coals} position={[Math.cos(i * 2.4) * 0.058 * Math.sqrt(i), 0.05, Math.sin(i * 2.4) * 0.058 * Math.sqrt(i)]} rotation={[i, i, 0]}><dodecahedronGeometry args={[0.055]} /></mesh>)}
          <mesh position-y={0.15} castShadow><icosahedronGeometry args={[0.1, 1]} /><meshStandardMaterial ref={lump} roughness={0.9} flatShading /></mesh>
          <pointLight ref={fire} position-y={0.3} color="#ff7a2a" distance={2.4} decay={1.6} intensity={0} />
          <Label text={`${v[0]} °C`} position={[0, 0.5, 0]} size={0.17} />
        </group>
      )}
    </>
  );
}

// ---------------------------------------------------------------- painting on the rock
const W = 3.1,
  H = 2.4,
  lift = 0.12;
const spotV = new T.Vector3();
function Paint({ open, task, v }: MachineProps) {
  const b = task ? task.data.beast : 0,
    n = drawings[b].length,
    done = task ? v[0] : 99,
    dot = useRef<T.Mesh>(null),
    wallRef = useRef<T.Group>(null),
    camera = useThree((s) => s.camera),
    oy = b === 3 ? 0.25 : 0;
  useFrame(({ clock }) => {
    const next = done < n ? drawings[b][done] : null;
    dot.current!.visible = open && !!next;
    if (!next) return;
    dot.current!.position.set(next[0], next[1] - oy, 0.03);
    dot.current!.scale.setScalar(1 + Math.sin(clock.elapsedTime * 6) * 0.22);
    if (!open || !past().hand.down) return;
    // The finger joins every point it passes over, in order.
    let i = past().v[0];
    const { x, y } = past().hand;
    while (i < n) {
      spotV.set(drawings[b][i][0], drawings[b][i][1] - oy, 0).applyMatrix4(wallRef.current!.matrixWorld).project(camera);
      const asp = (camera as T.PerspectiveCamera).aspect;
      if (Math.hypot((spotV.x - x) * asp, spotV.y - y) > 0.1) break;
      i++;
    }
    if (i !== past().v[0]) setSlot(0, i);
  });
  return (
    <group ref={wallRef} position={[0, 1.6 + lift, -0.72]}>
      <Sheet w={W} h={H} px={900} clear deps={[b, done]} paint={(g, w, h) => {
        const k = w / W;
        if (done >= n) return finish(g, w, h, b, k, oy, '#1f1512', b === 1 ? '#8a3319' : b === 2 ? '#7a4a30' : '#a8512a');
        g.strokeStyle = '#1f1512';
        for (const [t, a] of [[k * 0.085, 0.3], [k * 0.05, 0.95]] as const) { g.lineWidth = t; g.globalAlpha = a; g.beginPath(); drawings[b].slice(0, done).forEach(([x, y], i) => (i ? g.lineTo : g.moveTo).call(g, w / 2 + x * k, h / 2 - (y - oy) * k)); g.stroke(); }
        g.globalAlpha = 1;
        drawings[b].forEach(([x, y], i) => { if (i < done) return; g.beginPath(); g.arc(w / 2 + x * k, h / 2 - (y - oy) * k, 18, 0, 7); g.fillStyle = '#ffe2a8'; g.fill(); write(g, String(i + 1), w / 2 + x * k, h / 2 - (y - oy) * k + 1, 23, '#3a2010'); });
      }} />
      <mesh ref={dot} material={glow('#ffd24a', 0.55)}><circleGeometry args={[0.11, 26]} /></mesh>
      {open && <pointLight position={[0.2, -0.2, 1.6]} color="#ffc488" intensity={5} distance={5} decay={1.4} />}
    </group>
  );
}
const canvasRock = once(() => new Parts<string>().add('pale', boulder(1.0, 51), [0, 0, 0], [0, 0, 0], [1.95, 1.5, 0.3]).done());
function PaintWall(props: MachineProps) {
  return (
    <>
      <group position={[0, 1.6, -1.08]}><Built of={canvasRock()} p={pal()} /></group>
      <Paint {...props} />
    </>
  );
}
export const machines = [Lamp, Mortar, PaintWall];

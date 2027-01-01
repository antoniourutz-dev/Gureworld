import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Label } from '../../grand/Kit';
import type { Look } from '../../world/HeroBody';
import { Leaves, type Crown } from '../../world/Nature';
import { translator } from '../../valley/puzzles';
import { foods } from '../trials2';
import { Actor, puff } from './Folk';
import { line, plate } from './Hull';
import { onGlobe, R, Sphere } from './Ship';
import { bookPalette, Built, cask, clear, crate, cyl, glow, hoop, mat, once, orb, Parts, PI, rbox, Sheet, slow, turned, write, type MachineProps, type P3, type Palette } from './Kit';

/** The beach of Guanahani on the morning of 12 October 1492, seen from the village. */
const pal = once(
  (): Palette => ({
    sand: mat('plain', '#f1deb2'),
    wet: mat('plain', '#cdb283'),
    grass: mat('plain', '#7fae4a'),
    trunk: mat('wood', '#9a7a55'),
    bark: mat('wood', '#7d5a3a'),
    leaf: mat('plain', '#4f9a3f', { both: true }),
    lime: mat('plain', '#8cc24a', { both: true }),
    straw: mat('cloth', '#c9a55c', { both: true }),
    reed: mat('wood', '#c2a063'),
    wood: mat('wood', '#8a5a36'),
    dark: mat('wood', '#4f3423'),
    hull: mat('planks', '#7a4f30', { both: true }),
    skin: mat('planks', '#96653f', { both: true }),
    sail: mat('cloth', '#f3ead2', { both: true, glow: '#6a5f48', power: 0.3 }),
    red: mat('cloth', '#b5322a', { both: true }),
    net: mat('cloth', '#efe2c4', { both: true }),
    woven: mat('cloth', '#d8572f', { both: true }),
    rope: mat('cloth', '#c9ab78'),
    iron: mat('metal', '#474d52', { rough: 0.55 }),
    brass: mat('metal', '#dba84a'),
    clay: mat('plain', '#b5683f'),
    soil: mat('plain', '#6f4a2c'),
    stone: mat('rock', '#a8a297'),
    water: mat('gloss', '#3fb6c9'),
    white: mat('plain', '#fbf6e8'),
    ink: mat('plain', '#1f2a2c'),
    green: mat('plain', '#2f9a4a'),
    ...bookPalette(),
  }),
);
const ground = once(() => {
  // A beach that goes down into the sea, flat where people walk
  const g = new T.PlaneGeometry(150, 74, 90, 50).rotateX(-PI / 2).translate(0, 0, 26),
    p = g.getAttribute('position') as T.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      shore = -7.4 + Math.sin(x * 0.11) * 1.3 + Math.cos(x * 0.05 + 1) * 1.1,
      far = Math.max(0, Math.hypot(x / 8.6, z / 6.6) - 1);
    let y = z < shore ? (z - shore) * 0.17 : Math.min(1, far) * (Math.sin(x * 0.31 + z * 0.23) * 0.16 + Math.sin(x * 0.13 - z * 0.3) * 0.2 + 0.1);
    if (z > 9) y += Math.min(2.6, (z - 9) * 0.1);
    p.setY(i, z < 7 && Math.abs(x) < 8.5 && z > -5.9 ? 0 : y);
  }
  g.computeVertexNormals();
  return g;
});
/** A palm that leans, with fronds that hang. */
function palm(p: Parts<string>, x: number, z: number, h: number, lean: number, seed = 1) {
  const q = (k: number): P3 => [x + lean * k * k * h * 0.32, h * k, z + Math.sin(seed) * k * k * 0.5];
  p.tube('trunk', [q(0), q(0.3), q(0.62), q(1)], 0.15, 9, 6);
  for (let i = 1; i < 11; i++) { const a = q(i / 11); p.add('bark', hoop(0.145, 0.016), a, [PI / 2, 0, 0]); }
  const t = q(1);
  for (let i = 0; i < 13; i++) {
    const a = i * 0.4834 * 1.0 + seed,
      up = [0.62, 0.3, 0.02][i % 3],
      long = 1.9 + Math.sin(i * 3.1 + seed) * 0.25,
      v: number[] = [];
    const at = (k: number): P3 => [t[0] + Math.cos(a) * long * k, t[1] + up * k * 1.5 - k * k * (1.35 - up * 0.3), t[2] + Math.sin(a) * long * k];
    for (let k = 0; k < 6; k++) {
      const c = at(k / 6),
        d = at((k + 1) / 6),
        w = (m: number) => 0.29 * Math.sin(Math.min(1, m * 1.15 + 0.12) * PI) + 0.02,
        sx = -Math.sin(a),
        sz = Math.cos(a);
      for (const s of [-1, 1]) {
        const A = c, B = d,
          C: P3 = [c[0] + sx * s * w(k / 6), c[1] - w(k / 6) * 0.55, c[2] + sz * s * w(k / 6)],
          D: P3 = [d[0] + sx * s * w((k + 1) / 6), d[1] - w((k + 1) / 6) * 0.55, d[2] + sz * s * w((k + 1) / 6)];
        v.push(...(s > 0 ? [...A, ...C, ...B, ...B, ...C, ...D] : [...A, ...B, ...C, ...B, ...D, ...C]));
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    p.add(i % 4 ? 'leaf' : 'lime', g);
  }
  for (let i = 0; i < 4; i++) p.add('bark', orb(0.12), [t[0] + Math.cos(i * 1.6) * 0.16, t[1] - 0.14, t[2] + Math.sin(i * 1.6) * 0.16]);
  return t;
}
/** A round house of reeds with a roof of palm leaves. */
function bohio(p: Parts<string>, x: number, z: number, s: number, turn: number) {
  const r = 1.9 * s;
  for (let i = 0; i < 34; i++) { const a = (i / 34) * PI * 2; if (Math.abs(Math.sin((a - turn) / 2)) < 0.16) continue; p.bar('reed', [x + Math.cos(a) * r, 0, z + Math.sin(a) * r], [x + Math.cos(a) * r * 0.98, 1.65 * s, z + Math.sin(a) * r * 0.98], 0.085 * s, 0.075 * s, 6); }
  for (const y of [0.5, 1.2]) p.add('rope', hoop(r + 0.05, 0.03), [x, y * s, z], [PI / 2, 0, 0]);
  p.add('ink', cyl(r * 0.9, 1.6 * s), [x, 0.8 * s, z]);
  p.add('straw', turned([[r + 0.55, 1.42 * s], [r + 0.3, 1.62 * s], [r * 0.72, 2.3 * s], [r * 0.34, 3.1 * s], [0.08, 3.75 * s], [0, 3.85 * s]], 30), [x, 0, z]);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * PI * 2 + 0.05; p.bar('straw', [x + Math.cos(a) * (r + 0.62), 1.3 * s, z + Math.sin(a) * (r + 0.62)], [x + Math.cos(a) * r * 0.5, 2.85 * s, z + Math.sin(a) * r * 0.5], 0.035, 0.02, 4); }
}
const village = once(() => {
  const p = new Parts<string>();
  const a = palm(p, -7.6, 2.4, 5.2, -0.5, 1),
    b = palm(p, -5.3, -0.1 - 6.1, 5.8, 0.6, 2.2);
  void a;
  void b;
  palm(p, 8.3, -5.6, 6.2, 0.55, 3.1);
  palm(p, 9.4, 3.2, 5.0, 0.4, 4.4);
  palm(p, -10.5, -4.4, 6.6, -0.5, 5.3);
  palm(p, 12.5, -6.8, 5.4, 0.7, 0.4);
  palm(p, -14, 1, 6.0, -0.3, 2.9);
  palm(p, 13.5, 1.5, 6.4, 0.2, 1.8);
  bohio(p, -11.6, 7.4, 1.1, -0.9);
  bohio(p, 11.8, 7.8, 1.0, -2.2);
  bohio(p, -17.5, -1.5, 0.95, 0);
  bohio(p, 0.5, 15.5, 1.3, -PI / 2);
  // Hammock posts, a rack of fish, a fire place
  for (const z of [0.2, 2.35]) p.bar('bark', [-6.9, 0, z], [-6.85, 1.75, z], 0.06, 0.05, 8);
  for (const [x, z] of [[-4.5, 5.0], [-3.1, 5.0]] as const) p.bar('reed', [x, 0, z], [x, 1.0, z], 0.035, 0.03, 7);
  // Shells and stones on the sand
  for (let i = 0; i < 26; i++) { const x = -8 + ((i * 0.618) % 1) * 16, z = -6.3 + ((i * 0.37) % 1) * 1.6; p.add(i % 3 ? 'white' : 'stone', orb(0.05 + (i % 4) * 0.012), [x, 0.02, z], [0, i, 0], [1.5, 0.6, 1]); }
  return p.done();
});
/** One of the three ships, seen from the beach. */
const caravel = once(() => {
  const p = new Parts<string>();
  for (const s of [-1, 1]) {
    p.add('hull', plate(s, -14.2, 13.6, -3.4, 0)).add('skin', plate(s, -7.75, 7.75, 0, 1.05)).add('skin', plate(s, -14.2, -7.75, 0, 3.3)).add('skin', plate(s, 7.75, 13.6, 0, 3.3));
    for (const y of [-0.3, -1.3]) p.tube('dark', line(s, -14.2, 13.4, () => y, 0.05, 12), 0.1, 5, 2);
    for (const [x, y] of [[0, 9], [9.4, 7.4], [-10.4, 7]] as const) for (let i = 0; i < 3; i++) p.bar('rope', [x - 1.4 + i * 0.9, 1.05 + (x ? 2.2 : 0), s * 4.3], [x, y, 0], 0.03, 0.03, 4);
  }
  p.add('skin', rbox(0.3, 6.4, 7.2, 0.05), [-14.2, 0.2, 0]).add('skin', rbox(0.5, 3.3, 4.2, 0.1), [13.4, 1.6, 0]).add('skin', rbox(27, 0.1, 8.4, 0.02), [-0.5, 0.0, 0]);
  p.add('wood', cyl(0.25, 12.5, 0.13, 12), [0, 6, 0]).add('wood', cyl(0.18, 9.4, 0.1, 10), [9.4, 5, 0]).add('wood', cyl(0.16, 9, 0.09, 10), [-10.4, 5, 0]).add('wood', turned([[0.3, 0], [0.9, 0.3], [1.0, 1.0], [0.9, 1.0], [0, 0.3]], 14), [0, 9.2, 0]).bar('wood', [12, 2.8, 0], [19, 5.8, 0], 0.17, 0.08, 8);
  // Sails furled: they are at anchor
  for (const [x, y, w] of [[0.2, 8.2, 8.4], [9.6, 6.9, 5.6]] as const) p.bar('wood', [x, y, -w / 2], [x, y, w / 2], 0.09, 0.09, 8).add('sail', new T.CapsuleGeometry(0.26, w - 1.2, 5, 10), [x, y - 0.26, 0], [PI / 2, 0, 0]);
  p.bar('wood', [-7.6, 4.2, 0], [-13.4, 9.0, 0], 0.07, 0.05, 6).bar('sail', [-8.0, 4.3, 0], [-13, 8.5, 0], 0.18, 0.14, 8);
  p.add('red', new T.ConeGeometry(0.35, 2.6, 3), [-1.3, 12.4, 0], [0, 0, PI / 2], [1, 1, 0.1]);
  return p.bar('rope', [13, -0.2, 0.6], [24, -5, 2], 0.04, 0.04, 4).done();
});
const canoe = (long: number) => {
  const g = new T.SphereGeometry(1, 30, 14, 0, PI * 2, PI / 2, PI / 2),
    p = new Parts<string>();
  p.add('bark', g, [0, 0.42, 0], [0, 0, 0], [0.42, 0.42, long]).add('wood', g.clone().scale(-1, 1, 1), [0, 0.43, 0], [0, 0, 0], [0.35, 0.34, long * 0.94]).add('bark', new T.TorusGeometry(1, 0.05, 6, 44).rotateX(PI / 2), [0, 0.43, 0], [0, 0, 0], [0.4, 1, long * 0.98]);
  for (const z of [-0.5, 0.35]) p.add('wood', rbox(0.72, 0.05, 0.16, 0.01), [0, 0.38, z * long]);
  return p.bar('reed', [0.1, 0.45, -long * 0.6], [-0.3, 0.52, long * 0.5], 0.025).add('reed', turned([[0, 0], [0.09, 0.08], [0.1, 0.25], [0.03, 0.42]], 12), [-0.33, 0.52, long * 0.52], [1.45, 0, 0.35], [1, 1, 0.2]).done();
};
const big = once(() => canoe(2.5));
const boat = once(() => {
  const p = new Parts<string>(),
    g = new T.SphereGeometry(1, 26, 12, 0, PI * 2, PI / 2, PI / 2);
  p.add('skin', g, [0, 0.62, 0], [0, 0, 0], [0.95, 0.66, 2.3]).add('dark', new T.TorusGeometry(1, 0.05, 6, 44).rotateX(PI / 2), [0, 0.63, 0], [0, 0, 0], [0.95, 1, 2.3]);
  for (const z of [-1.1, 0, 1.1]) p.add('wood', rbox(1.6 - Math.abs(z) * 0.25, 0.06, 0.28, 0.01), [0, 0.5, z]);
  for (const s of [-1, 1]) p.bar('wood', [s * 0.3, 0.65, -0.8], [s * 1.9, 0.25, -1.9], 0.03).add('wood', rbox(0.18, 0.03, 0.6, 0.01), [s * 2.05, 0.2, -2.0], [0, s * 0.95, 0]);
  return p.done();
});
const flagPole = once(() => new Parts<string>().bar('wood', [0, 0, 0], [0, 3.0, 0], 0.035, 0.028).add('brass', orb(0.06), [0, 3.04, 0]).done());
const seaMat = () =>
  new T.ShaderMaterial({
    transparent: true,
    uniforms: { t: { value: 0 } },
    vertexShader: 'uniform float t; varying vec3 w; varying float d; void main(){ vec4 m = modelMatrix * vec4(position, 1.0); w = m.xyz; m.y += sin(w.x * 0.3 + t * 0.8) * 0.05 + sin(w.z * 0.5 - t * 0.9) * 0.06; vec4 v = viewMatrix * m; d = length(v.xyz); gl_Position = projectionMatrix * v; }',
    fragmentShader: `uniform float t; varying vec3 w; varying float d;
      float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ float shore = -7.4 + sin(w.x * 0.11) * 1.3 + cos(w.x * 0.05 + 1.0) * 1.1; float depth = max(0.0, shore - w.z) * 0.17 - 0.34;
        float f = n(w.xz * 1.1 + vec2(t * 0.3, t * 0.2)) * 0.6 + n(w.xz * 3.1 - vec2(t * 0.4, t * 0.3)) * 0.4;
        vec3 c = mix(vec3(0.62, 0.93, 0.86), vec3(0.06, 0.62, 0.72), smoothstep(0.0, 1.5, depth)); c = mix(c, vec3(0.0, 0.26, 0.5), smoothstep(1.5, 6.5, depth + (n(w.xz * 0.05) - 0.5) * 3.0));
        c += vec3(0.5, 0.65, 0.6) * smoothstep(0.66, 0.86, f) * 0.45 * exp(-d * 0.02);
        // Waves that reach the sand and go back
        float e = depth + 0.1 * sin(t * 0.8 + w.x * 0.2); float foam = smoothstep(0.16, 0.0, abs(e - 0.06)) + smoothstep(0.1, 0.0, abs(fract(depth * 0.9 + t * 0.13) - 0.5)) * smoothstep(1.7, 0.3, depth) * 0.7;
        c = mix(c, vec3(1.0), clamp(foam * smoothstep(0.3, 0.6, n(w.xz * 2.6 + t * 0.2)), 0.0, 0.9));
        float far = 1.0 - exp(-d * 0.008); gl_FragColor = vec4(mix(c, vec3(0.72, 0.9, 0.94), far), clamp(smoothstep(-0.02, 0.5, depth) * 0.55 + 0.38, 0.0, 1.0));
        #include <colorspace_fragment>
      }`,
  });
const admiral: Look = { gender: 'chico', hairStyle: 'short', hairColor: '#c9b9a0', jacketColor: '#7a2436', scarfColor: '#e0b865', cut: 'gown', skinColor: '#e0b08c', hat: 'txapela', legs: '#6a5a44', sole: '#3f2c20', trim: '#d8c9a4', headScale: 1.14 },
  sailor: Look = { gender: 'chico', hairStyle: 'short', hairColor: '#4a3020', jacketColor: '#5a6f86', scarfColor: '#b5322a', cut: 'coat', beard: true, skinColor: '#d9a37c', legs: '#6a5a44', sole: '#3f2c20', trim: '#d8c9a4', headScale: 1.16 },
  elder: Look = { gender: 'chico', hairStyle: 'short', hairColor: '#1a1412', jacketColor: '#efe2c4', scarfColor: '#d8572f', cut: 'dress', skinColor: '#9a6039', legs: 'skin', sole: 'skin', trim: 'skin', cord: '#c9a36a', headScale: 1.16 },
  mother: Look = { gender: 'chica', hairStyle: 'long', hairColor: '#15100e', jacketColor: '#e2b35a', scarfColor: '#d8572f', cut: 'dress', skinColor: '#a86b43', legs: 'skin', sole: 'skin', trim: 'skin', cord: '#c9a36a', headScale: 1.16 };
const parrot = once(() => {
  const p = new Parts<string>();
  p.add('green', orb(0.1), [0, 0.02, 0], [0.35, 0, 0], [0.85, 1.35, 0.9]).add('green', orb(0.075), [0, 0.19, 0.03]).add('white', orb(0.05), [0, 0.215, 0.07], [0, 0, 0], [1, 0.7, 0.7]).add('red', orb(0.05), [0, 0.13, 0.07]).add('reed', new T.ConeGeometry(0.03, 0.07, 10), [0, 0.18, 0.11], [2.2, 0, 0]);
  for (const s of [-1, 1]) p.add('green', orb(0.085), [s * 0.075, 0.0, -0.03], [0.35, 0, 0], [0.35, 1.45, 0.85]).add('ink', orb(0.011), [s * 0.042, 0.205, 0.085]);
  return p.add('green', rbox(0.07, 0.26, 0.02, 0.01), [0, -0.2, -0.1], [0.5, 0, 0]).done();
});
export function Room({ low }: { low: boolean }) {
  const m = useMemo(seaMat, []),
    ships = useRef<(T.Group | null)[]>([]),
    flag = useRef<T.Group>(null),
    bed = useRef<T.Group>(null),
    smoke = useRef<T.Group>(null);
  const bushes = useMemo<Crown[]>(() => Array.from({ length: low ? 16 : 34 }, (_, i) => { const a = (i / 34) * PI * 1.5 - 0.25, r = 17 + (i % 5) * 2.6; return { x: Math.cos(a) * r * 1.2, y: 0.9 + (i % 3) * 0.5, z: 5 + Math.sin(a) * r * 0.8, r: 1.9 + (i % 4) * 0.5, h: 1.4, leaves: low ? 36 : 64, tones: i % 5 ? ['#2f7f3a', '#4f9a3f', '#7fbf4a', '#a8d65a'] : ['#c0392b', '#e0574a', '#f08a6a', '#f6b84a'] }; }), [low]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    m.uniforms.t.value = t;
    ships.current.forEach((g, i) => g && ((g.position.y = 0.55 + Math.sin(t * 0.6 + i * 2) * 0.12), (g.rotation.z = Math.sin(t * 0.5 + i) * 0.02), (g.rotation.x = Math.sin(t * 0.42 + i * 1.4) * 0.025)));
    flag.current!.rotation.y = -0.4 + Math.sin(t * 1.9) * 0.2;
    bed.current!.rotation.z = Math.sin(t * 1.1) * 0.12;
    smoke.current!.children.forEach((c, i) => { const k = (t * 0.12 + i * 0.2) % 1; c.position.set(Math.sin(t * 0.5 + i) * 0.25 * k + k * 0.8, 3.9 + k * 4.5, 0); c.scale.setScalar(0.6 + k * 2); ((c as T.Sprite).material as T.SpriteMaterial).opacity = Math.sin(k * PI) * 0.6; });
  });
  return (
    <>
      <mesh geometry={ground()} material={pal().sand} receiveShadow dispose={null} />
      <mesh rotation-x={-PI / 2} position={[0, -0.34, -130]} material={m}>
        <planeGeometry args={[520, 262, 120, 120]} />
      </mesh>
      <Built of={village()} p={pal()} />
      <Leaves list={bushes} density={1} />
      {[[-17, -44, 0.62, 0.5], [5, -52, 0.8, -0.35], [27, -46, 0.58, 0.9]].map(([x, z, s, a], i) => <group key={i} ref={(g) => void (ships.current[i] = g)} position={[x, 0.55, z]} rotation-y={a} scale={s}><Built of={caravel()} p={pal()} still /></group>)}
      <group position={[-1.6, -0.12, -7.9]} rotation={[0.05, 0.45, 0.05]}><Built of={boat()} p={pal()} /></group>
      <group position={[6.9, -0.05, 1.2]} rotation-y={0.28}><Built of={big()} p={pal()} /></group>
      <group position={[10.6, -0.2, -7.6]} rotation={[0, -0.6, 0.06]} scale={0.85}><Built of={big()} p={pal()} /></group>
      <group position={[2.0, 0, -6.9]}>
        <Built of={flagPole()} p={pal()} />
        <group ref={flag} position-y={2.45}>{[0, PI].map((r) => <Sheet key={r} position={[0.62, 0, 0]} rotation-y={r} w={1.2} h={0.85} px={300} paint={(g, w, h) => { g.fillStyle = '#f6efdc'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f8a4a'; g.fillRect(w * 0.44, h * 0.14, w * 0.12, h * 0.72); g.fillRect(w * 0.28, h * 0.4, w * 0.44, h * 0.18); write(g, r ? 'Y' : 'F', w * 0.16, h / 2, 62, '#c9962e', 'Georgia, serif'); write(g, r ? 'F' : 'Y', w * 0.84, h / 2, 62, '#c9962e', 'Georgia, serif'); }} />)}</group>
      </group>
      {/* Hammock between its posts */}
      <group ref={bed} position={[-6.88, 1.62, 1.28]}><Built of={hammock()} p={pal()} /></group>
      <group ref={smoke} position={[-11.6, 0, 7.4]}>{[0, 1, 2, 3, 4].map((i) => <sprite key={i}><spriteMaterial map={puff()} color="#ffffff" transparent depthWrite={false} opacity={0} /></sprite>)}</group>
      {/* The first meeting, by the boat */}
      <Actor look={admiral} at={[1.2, -7.0]} yaw={-1.35} tall={1.12} seed={4} play={(t) => ({ act: Math.sin(t * 0.3) > 0.2 ? 'tell' : 'look' })} />
      <Actor look={sailor} at={[2.9, -7.4]} yaw={-0.9} tall={1.1} seed={7} play={() => ({ act: 'hips' })} />
      <Actor look={elder} at={[-0.7, -6.6]} yaw={1.7} tall={1.08} seed={3} play={(t) => ({ R: [-0.25, 1.12 + Math.sin(t * 0.8) * 0.05, 0.42, 0, 0, 0], L: [0.2, 1.05, 0.3] })} right={<group position-y={0.16}><Built of={parrot()} p={pal()} /></group>} />
      <Actor look={mother} at={[-9.3, 4.2]} yaw={1.2} tall={1.05} seed={6} play={(t) => ({ act: Math.sin(t * 0.25) > 0 ? 'wave' : 'look' })} />
    </>
  );
}
const hammock = once(() => {
  const g = new T.PlaneGeometry(1.0, 1.75, 10, 18).rotateX(-PI / 2),
    a = g.getAttribute('position') as T.BufferAttribute;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i) / 0.875; a.setY(i, -0.72 * (1 - z * z) + x * x * 1.1 * (1 - z * z * 0.6)); a.setX(i, x * (1 - 0.62 * z * z)); }
  g.computeVertexNormals();
  const p = new Parts<string>().add('net', g);
  for (const s of [-1, 1]) { for (let i = -2; i <= 2; i++) p.bar('rope', [i * 0.09, 0.0, s * 0.87], [0, 0.06, s * 1.08], 0.008, 0.008, 4); }
  const band = new T.PlaneGeometry(1.0, 0.16, 10, 2).rotateX(-PI / 2),
    b = band.getAttribute('position') as T.BufferAttribute;
  for (const q of [-0.45, 0, 0.45]) { const h = band.clone(), c = h.getAttribute('position') as T.BufferAttribute; for (let i = 0; i < c.count; i++) { const x = b.getX(i), z = b.getZ(i) + q, k = z / 0.875; c.setXYZ(i, x * (1 - 0.62 * k * k), -0.72 * (1 - k * k) + x * x * 1.1 * (1 - k * k * 0.6) + 0.006, z); } h.computeVertexNormals(); p.add('woven', h); }
  return p.done();
});
const bell = once(() => new Parts<string>().add('brass', turned([[0.02, 0.3], [0.05, 0.28], [0.1, 0.2], [0.14, 0.08], [0.17, 0.02], [0.155, 0.02], [0.12, 0.09], [0, 0.24]], 24)).add('brass', hoop(0.04, 0.01), [0, 0.33, 0]).add('iron', orb(0.035), [0, 0.03, 0]).done()),
  beads = once(() => { const p = new Parts<string>(); for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; p.add((['water', 'red', 'green', 'white'] as const)[i % 4], orb(0.028), [0.28 + Math.cos(a) * 0.14, 0.03, 0.06 + Math.sin(a) * 0.14]); } return p.done(); }),
  perch = once(() => new Parts<string>().bar('bark', [0, -0.95, 0], [0, -0.12, 0], 0.04, 0.035).bar('bark', [-0.28, -0.13, 0], [0.28, -0.1, 0], 0.028).done());
export const things: Record<string, () => React.ReactNode> = {
  hamaka: () => null,
  kanoa: () => null,
  txilin: () => <group position-y={-0.27}><Built of={bell()} p={pal()} /><Built of={beads()} p={pal()} /></group>,
  papagai: () => <><Built of={perch()} p={pal()} /><group position-y={0.14} rotation-y={-0.4} scale={1.3}><Built of={parrot()} p={pal()} /></group></>,
};

// ---------------------------------------------------------------- dead reckoning
const chest = once(() => {
  const p = new Parts<string>();
  crate(p, 'wood', [0, 0, 0], 1.75, 0.72, 0.95, 0);
  p.add('dark', rbox(1.85, 0.06, 1.05, 0.02), [0, 0.75, 0]);
  cask(p, 'wood', 'iron', [-1.02, 0, -0.55], 0.25, 0.62);
  return p.done();
});
const sandGlass = once(() => {
  const p = new Parts<string>();
  for (const y of [-0.34, 0.34]) p.add('wood', cyl(0.21, 0.05), [0, y, 0]);
  for (let i = 0; i < 4; i++) p.bar('wood', [Math.cos(i * 1.57 + 0.8) * 0.17, -0.33, Math.sin(i * 1.57 + 0.8) * 0.17], [Math.cos(i * 1.57 + 0.8) * 0.17, 0.33, Math.sin(i * 1.57 + 0.8) * 0.17], 0.018);
  return p.done();
});
const glassShape = once(() => turned([[0, -0.3], [0.12, -0.29], [0.14, -0.2], [0.08, -0.07], [0.018, 0], [0.08, 0.07], [0.14, 0.2], [0.12, 0.29], [0, 0.3]], 26));
const shipMark = once(() => new Parts<string>().add('dark', orb(0.05), [0, 0.03, 0], [0, 0, 0], [1.7, 0.6, 0.8]).bar('dark', [0, 0.03, 0], [0, 0.2, 0], 0.006).add('sail', rbox(0.01, 0.1, 0.11, 0.004), [0.01, 0.13, 0]).done());
function Reckoning({ open, task, v, lang }: MachineProps) {
  const t = translator(lang),
    turns = task?.data.turns ?? 4,
    hours = task?.data.goal === undefined,
    k = !task ? 0.4 : hours ? v[0] / 8 : v[0] / 80,
    mark = useRef<T.Group>(null),
    glass = useRef<T.Group>(null),
    up = useRef<T.Mesh>(null),
    down = useRef<T.Mesh>(null),
    now = useRef(0.4);
  useFrame(({ clock }, raw) => {
    now.current = slow(now.current, k, 5, Math.min(raw, 0.05));
    mark.current!.position.x = 0.62 - now.current * 1.2;
    mark.current!.rotation.z = Math.sin(clock.elapsedTime * 2) * 0.08;
    // It empties in a few seconds and is turned over, like the boy does
    const s = clock.elapsedTime / 6,
      f = s % 1,
      flip = f > 0.9 ? (f - 0.9) / 0.1 : 0;
    glass.current!.rotation.z = flip * PI;
    const left = Math.max(0.02, 1 - f / 0.88);
    up.current!.scale.setScalar(Math.cbrt(left));
    down.current!.scale.setScalar(Math.cbrt(Math.max(0.02, 1 - left)));
  });
  return (
    <>
      <Built of={chest()} p={pal()} />
      <Sheet position={[0, 0.785, 0.05]} rotation-x={-PI / 2} w={1.55} h={0.8} px={768} deps={[turns, !!task, hours]} paint={(g, w, h) => {
        g.fillStyle = '#eddcb4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b3905c'; g.lineWidth = 1.5;
        for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; g.beginPath(); g.moveTo(w * 0.5, h * 0.45); g.lineTo(w * 0.5 + Math.cos(a) * w, h * 0.45 + Math.sin(a) * w); g.stroke(); }
        g.strokeStyle = '#a8322a'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.1, h * 0.62); g.lineTo(w * 0.9, h * 0.62); g.stroke();
        for (let i = 0; i <= 8; i++) { const x = w * (0.9 - i * 0.0968); g.beginPath(); g.moveTo(x, h * 0.59); g.lineTo(x, h * 0.66); g.stroke(); write(g, String(hours ? i : i * 10), x, h * 0.73, 30, '#4a2f18', 'Georgia, serif'); }
        write(g, hours ? 'h' : lang === 'es' ? 'millas' : lang === 'eu' ? 'miliak' : 'miles', w * 0.5, h * 0.86, 30, '#8a2a1a', 'Georgia, serif');
      }} />
      <group ref={mark} position={[0.1, 0.79, 0.13]} rotation-y={PI} scale={1.25}><Built of={shipMark()} p={pal()} /></group>
      <group ref={glass} position={[0.95, 1.18, -0.28]}>
        <Built of={sandGlass()} p={pal()} />
        <mesh geometry={glassShape()} material={clear} dispose={null} />
        <mesh ref={up} position-y={0.11} rotation-x={PI} material={pal().soil}><coneGeometry args={[0.115, 0.19, 18]} /></mesh>
        <mesh ref={down} position-y={-0.21} material={pal().soil}><coneGeometry args={[0.125, 0.16, 18]} /></mesh>
      </group>
      {open && task && (
        <>
          {Array.from({ length: turns }, (_, i) => <mesh key={i} position={[-0.72 + i * 0.13, 1.5 - Math.floor(i / 12) * 0.16, -0.3]} material={glow('#ffd45a')}><octahedronGeometry args={[0.045]} /></mesh>)}
          <Label text={`${t('ampolletas', 'harea-erlojuak', 'sandglasses')}: ${turns}`} size={0.17} position={[-0.3, 1.72, -0.3]} bg="#17324b" />
        </>
      )}
    </>
  );
}

// ---------------------------------------------------------------- the size of the Earth
const easel = once(() => {
  const p = new Parts<string>();
  p.add('dark', turned([[0.3, 0], [0.32, 0.05], [0.1, 0.12], [0.06, 0.28], [0.09, 0.4], [0.05, 0.55], [0.07, 0.6], [0.04, 0.9]], 24));
  return p.done();
});
function Earths({ open, task, v, lang }: MachineProps) {
  const t = translator(lang),
    mode = task?.data.mode ?? 1,
    guess = mode === 0 && task ? v[0] / 40000 : mode === 1 && task ? [0.5, 2 / 3, 0.75][v[0]] : 0.75,
    a = useRef<T.Group>(null),
    b = useRef<T.Group>(null),
    now = useRef(guess);
  const days = mode === 2 && task ? v[0] : 0,
    path = useMemo(() => Array.from({ length: 41 }, (_, i) => onGlobe(-16 - (i / 40) * 204, 28 + Math.sin((i / 40) * PI) * 4, R + 0.012)), []);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05);
    now.current = slow(now.current, guess, 4, dt);
    b.current!.scale.setScalar(now.current);
    const lon = mode === 2 ? -16 - Math.min(1, days / 100) * 204 : -40 + Math.sin(clock.elapsedTime * 0.25) * 30;
    a.current!.rotation.y = slow(a.current!.rotation.y, (-lon * PI) / 180, 4, dt);
    b.current!.rotation.y = a.current!.rotation.y;
  });
  const two = mode !== 2;
  return (
    <>
      {(two ? [-0.75, 0.75] : [0]).map((x) => <group key={x} position-x={x}><Built of={easel()} p={pal()} /></group>)}
      <group position={[two ? -0.75 : 0, 1.3, 0]} rotation-x={0.3} scale={two ? 1 : 1.3}>
        <group ref={a}>
          <Sphere />
          {mode === 2 && path.map((p, i) => i / 40 <= days / 100 + 0.001 && <mesh key={i} position={p} material={glow(i / 40 > 0.6 ? '#ff4a3a' : '#ffe27a')}><sphereGeometry args={[0.014, 8, 6]} /></mesh>)}
          {mode === 2 && <mesh position={path[24]} material={glow('#4ad0ff')}><sphereGeometry args={[0.03, 12, 8]} /></mesh>}
          {mode === 0 && [0, 1].map((i) => <mesh key={i} position={onGlobe(31, 24 + i * 7.2, R + 0.015)} material={glow(i ? '#ffe27a' : '#ff6a4a')}><sphereGeometry args={[0.022, 10, 8]} /></mesh>)}
        </group>
      </group>
      <group position={[0.75, 1.3, 0]} rotation-x={0.3} visible={two}>
        <group ref={b}><Sphere /></group>
      </group>
      {open && (
        <>
          <Label text={mode === 2 ? `${t('agua para 60 días', '60 egunerako ura', 'water for 60 days')}` : t('La de verdad', 'Benetakoa', 'The real one')} size={0.2} position={[two ? -0.75 : 0, two ? 2.18 : 2.4, 0.2]} bg={mode === 2 ? '#1c7fa8' : '#17324b'} />
          {two && <Label text={mode === 1 ? t('La de Colón', 'Kolonena', 'Columbus’s') : t('Tu cálculo', 'Zure kalkulua', 'Your figure')} size={0.2} position={[0.75, 2.18 + Math.max(0, guess - 1) * 0.6, 0.2]} bg="#a8322a" />}
          {mode === 2 && days > 0 && <Label text={`${days} ${t('días', 'egun', 'days')}`} size={0.24} position={[0, 0.42, 0.75]} bg="#a8322a" />}
        </>
      )}
    </>
  );
}

// ---------------------------------------------------------------- what crossed the sea
const mats = once(() => {
  const p = new Parts<string>();
  for (let i = 0; i < 9; i++) p.add('reed', rbox(2.7, 0.03, 0.17, 0.012), [0, 0.03 + (i % 2) * 0.006, -0.75 + i * 0.19]);
  for (const x of [-1.2, 0, 1.2]) p.add('straw', rbox(0.06, 0.05, 1.72, 0.01), [x, 0.045, 0]);
  return p.done();
});
const dish = once(() => new Parts<string>().add('clay', turned([[0, 0], [0.12, 0], [0.24, 0.1], [0.26, 0.14], [0.235, 0.13], [0.12, 0.035], [0, 0.03]], 24)).done());
function Food({ id }: { id: number }) {
  const f = foods[id],
    m = mat('plain', f.color);
  const g = { sphere: <sphereGeometry args={[0.075, 14, 10]} />, pod: <capsuleGeometry args={[0.038, 0.17, 5, 10]} />, seed: <sphereGeometry args={[0.03, 8, 6]} /> };
  return (
    <group position-y={0.13}>
      {f.shape === 'ball' && [[-0.07, 0, 0.05], [0.08, 0, 0.04], [0, 0, -0.08], [0, 0.1, 0]].map((p, i) => <mesh key={i} material={m} position={p as [number, number, number]} scale={[1, id === 4 ? 0.72 : 0.92, 1]} castShadow>{g.sphere}</mesh>)}
      {f.shape === 'long' && [[-0.07, 0, 0.3], [0.02, 0.03, -0.1], [0.1, 0, 0.35], [0.0, 0.08, 0.9]].map(([x, y, a], i) => <mesh key={i} material={m} position={[x, y, 0]} rotation={[PI / 2, 0, a]} castShadow>{g.pod}</mesh>)}
      {f.shape === 'heap' && Array.from({ length: 30 }, (_, i) => <mesh key={i} material={m} position={[Math.cos(i * 2.4) * 0.028 * Math.sqrt(i), 0.07 - i * 0.0026, Math.sin(i * 2.4) * 0.028 * Math.sqrt(i)]}>{g.seed}</mesh>)}
      {f.shape === 'leaf' && (
        <>
          <mesh material={m} position-y={0.05} scale={[1, id === 8 ? 0.35 : 1.5, 1]} castShadow>{g.sphere}</mesh>
          {Array.from({ length: 7 }, (_, i) => <mesh key={i} material={id === 8 ? m : pal().leaf} position={[Math.cos(i * 0.9) * (id === 8 ? 0.11 : 0.045), id === 8 ? 0.05 : 0.2, Math.sin(i * 0.9) * (id === 8 ? 0.11 : 0.045)]} rotation={id === 8 ? [0, -i * 0.9, PI / 2] : [Math.sin(i * 0.9) * 0.5, 0, -Math.cos(i * 0.9) * 0.5]} scale={[0.5, 1.3, 0.5]}><coneGeometry args={[0.045, 0.16, 6]} /></mesh>)}
        </>
      )}
    </group>
  );
}
function Basket({ open, task, v, lang }: MachineProps) {
  const ids = task ? Array.from({ length: 8 }, (_, i) => task.data['i' + i]) : [0, 11, 2, 15, 3, 18, 5, 10],
    words = !!task?.data.words,
    grid = task?.ctrl[0],
    names = grid?.k === 'grid' ? grid.names : undefined;
  return (
    <>
      <Built of={mats()} p={pal()} />
      {ids.map((id, i) => {
        const x = -0.98 + (i % 4) * 0.655,
          z = -0.4 + Math.floor(i / 4) * 0.76,
          on = !!v[i];
        return (
          <group key={i} position={[x, 0.05, z]}>
            {words ? <mesh material={on ? pal().brass : pal().reed} position-y={0.1} castShadow><cylinderGeometry args={[0.2, 0.24, 0.16, 20]} /></mesh> : <><Built of={dish()} p={pal()} /><Food id={id} /></>}
            {on && <mesh rotation-x={-PI / 2} position-y={0.015} material={glow('#3ddc84', 0.9)}><ringGeometry args={[0.27, 0.315, 32]} /></mesh>}
            {open && names && <Label text={names[i][lang]} size={0.15} position={[0, words ? 0.34 : 0.42, 0.02]} bg={on ? '#1f8a4c' : '#17324b'} />}
          </group>
        );
      })}
    </>
  );
}
export const machines = [Reckoning, Earths, Basket];

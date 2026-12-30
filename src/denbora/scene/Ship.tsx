import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Label } from '../../grand/Kit';
import { translator } from '../../valley/puzzles';
import { knots, num } from '../trials';
import { bookPalette, Built, cask, crate, cyl, glow, hoop, mat, once, orb, Parts, PI, rbox, script, Sheet, slow, turned, write, type MachineProps, type P3, type Palette } from './Kit';

/** The deck of the Victoria. The bow points to +x, so the whole side of the sea can be seen. */
const pal = once(
  (): Palette => ({
    deck: mat('planks', '#b98a58'),
    hull: mat('planks', '#7a4f30'),
    wood: mat('wood', '#8a5a36'),
    dark: mat('wood', '#4f3423'),
    rope: mat('cloth', '#c9ab78'),
    tar: mat('cloth', '#4a3a2c'),
    iron: mat('metal', '#474d52', { rough: 0.55 }),
    brass: mat('metal', '#dba84a'),
    sack: mat('cloth', '#b9996a'),
    clove: mat('plain', '#4a2417'),
    bread: mat('plain', '#c08a4c'),
    red: mat('plain', '#a8322a'),
    glass: mat('gloss', '#dff0f2'),
    sand: mat('plain', '#d9b878'),
    cloth: mat('cloth', '#e8dcc0', { both: true }),
    ...bookPalette(),
  }),
);
const L = 7.75,
  B = 4.72;
/** One side: bulwark with its rail and knees, planking outside, shrouds with ratlines. */
const side = (s: number) => {
  const p = new Parts<string>();
  {
    p.add('hull', rbox(L * 2, 1.05, 0.14, 0.02), [0, 0.5, s * B]).add('dark', rbox(L * 2 + 0.2, 0.1, 0.3, 0.03), [0, 1.06, s * B]).add('dark', rbox(L * 2, 0.12, 0.06, 0.01), [0, 0.1, s * (B - 0.08)]);
    for (let i = 0; i < 11; i++) p.add('wood', rbox(0.13, 1.0, 0.13, 0.02), [-7.1 + i * 1.42, 0.5, s * (B - 0.1)]);
    // The outside of the hull, seen over the rail
    p.add('hull', rbox(L * 2 + 4, 2.6, 0.2, 0.05), [0.5, -1.35, s * (B + 0.02)]);
    // Shrouds with ratlines
    const top: P3 = [0.05, 7.6, s * 0.3];
    for (let i = 0; i < 4; i++) p.bar('tar', [-1.1 + i * 0.62, 1.05, s * (B + 0.1)], top, 0.018, 0.014, 5);
    for (let k = 1; k < 14; k++) {
      const t = k * 0.062,
        at = (i: number): P3 => [-1.1 + i * 0.62 + (top[0] + 1.1 - i * 0.62) * t, 1.05 + (top[1] - 1.05) * t, s * (B + 0.1) + (top[2] - s * (B + 0.1)) * t];
      p.bar('rope', at(0), at(3), 0.009, 0.009, 4);
    }
    for (let i = 0; i < 4; i++) p.add('dark', orb(0.07), [-1.1 + i * 0.62, 1.2, s * (B + 0.08)], [0, 0, 0], [1, 1, 0.5]);
  }
  return p.done();
};
const farSide = once(() => side(-1)),
  nearSide = once(() => side(1));
const hull = once(() => {
  const p = new Parts<string>();
  // Forecastle and quarterdeck: low decks one step up
  for (const s of [-1, 1]) {
    p.add('hull', rbox(0.14, 1.5, B * 2, 0.03), [s * L, 0.72, 0]).add('dark', rbox(0.3, 0.1, B * 2 + 0.2, 0.03), [s * L, 1.5, 0]).add('deck', rbox(4.6, 0.1, B * 2, 0.02), [s * (L + 2.3), 1.42, 0]);
    p.add('dark', rbox(0.1, 1.15, 0.78, 0.02), [s * (L - 0.06), 0.6, 2.4]).add('iron', orb(0.03), [s * (L - 0.13), 0.6, 2.12]);
    for (let i = 0; i < 9; i++) p.add('wood', turned([[0.05, 0], [0.035, 0.1], [0.055, 0.28], [0.03, 0.46], [0.05, 0.55]], 10), [s * (L + 0.02), 1.52, -4.2 + i * 1.05]);
    p.add('dark', rbox(0.12, 0.09, B * 2, 0.03), [s * (L + 0.02), 2.1, 0]);
  }
  // Mast with its bands, and the bowsprit
  p.add('wood', cyl(0.21, 9.4, 0.12, 20), [0, 4.7, 0]).add('dark', turned([[0.34, 0], [0.36, 0.1], [0.26, 0.2], [0.24, 0.3]], 22), [0, 0, 0]);
  for (const y of [1.6, 2.9, 4.4, 6.6]) p.add('iron', cyl(0.215 - y * 0.007, 0.07), [0, y, 0]);
  p.add('wood', turned([[0.3, 0], [0.62, 0.12], [0.7, 0.55], [0.74, 0.6], [0.66, 0.6], [0.6, 0.16], [0, 0.1]], 26), [0, 7.5, 0]);
  p.bar('wood', [L + 3.4, 1.7, 0], [L + 8, 4.2, 0], 0.16, 0.08, 12).bar('tar', [L + 7.8, 4.1, 0], [0, 7.7, 0], 0.02, 0.02, 5).bar('tar', [-L - 3, 2, 0], [0, 7.7, 0], 0.02, 0.02, 5);
  // Hatch and capstan
  p.add('dark', rbox(1.7, 0.16, 1.4, 0.03), [2.4, 0.08, -2.9]);
  for (let i = 0; i < 6; i++) p.add('wood', rbox(1.5, 0.05, 0.06, 0.01), [2.4, 0.18, -3.42 + i * 0.21]).add('wood', rbox(0.06, 0.05, 1.2, 0.01), [1.8 + i * 0.24, 0.19, -2.9]);
  // Cargo and gear
  cask(p, 'wood', 'iron', [-6.7, 0, 2.5], 0.36, 0.95);
  cask(p, 'wood', 'iron', [-7.0, 0, 3.3], 0.36, 0.95);
  cask(p, 'wood', 'iron', [-6.7, 0, 1.6], 0.34, 0.5);
  cask(p, 'wood', 'iron', [6.9, 0, -4.0], 0.34, 0.9);
  crate(p, 'wood', [6.6, 0, 1.9], 0.85, 0.75, 0.75, 0.1);
  crate(p, 'wood', [2.6, 0, -3.95], 0.8, 0.9, 0.55, 0);
  crate(p, 'wood', [6.9, 0, 3.4], 0.7, 0.6, 0.7, -0.2);
  for (const [x, z, k] of [[-2.3, -3.7, 1], [-2.95, -3.75, 0.95], [-1.65, -3.85, 0.85]] as const) p.add('sack', turned([[0, 0], [0.28, 0.02], [0.35, 0.18], [0.32, 0.4], [0.27, 0.52], [0.3, 0.55], [0.25, 0.54], [0.2, 0.47], [0, 0.46]].map(([a, b]) => [a * k, b * k] as const), 22), [x, 0, z], [0, x, 0]);
  for (let i = 0; i < 70; i++) p.add('clove', i % 3 ? new T.ConeGeometry(0.014, 0.07, 5) : orb(0.02), [-2.3 + Math.cos(i * 2.4) * 0.025 * Math.sqrt(i), 0.49 + (i % 5) * 0.008, -3.7 + Math.sin(i * 2.4) * 0.025 * Math.sqrt(i)], [i, i * 2, 0]);
  // Coils of rope
  for (const [x, z] of [[-3.9, 3.8], [4.4, 3.9], [1.2, -3.9]] as const) for (let i = 0; i < 5; i++) p.add('rope', hoop(0.3 - (i % 2) * 0.035, 0.035), [x, 0.04 + i * 0.055, z], [PI / 2, 0, 0]);
  return p.done();
});
const seaMat = () =>
  new T.ShaderMaterial({
    uniforms: { t: { value: 0 }, run: { value: 0 } },
    vertexShader: `uniform float t, run; varying vec3 w; varying float d;
      float s(vec2 p){ return sin(p.x * 0.33 + t * 0.9) * 0.2 + sin(p.y * 0.41 - t * 0.7 + p.x * 0.12) * 0.17 + sin((p.x + p.y) * 0.9 + t * 1.6) * 0.05; }
      void main(){ vec4 m = modelMatrix * vec4(position, 1.0); w = m.xyz; w.x += run; m.y += s(w.xz); vec4 v = viewMatrix * m; d = length(v.xyz); gl_Position = projectionMatrix * v; }`,
    fragmentShader: `uniform float t; varying vec3 w; varying float d;
      float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ vec2 p = w.xz; float a = sin(p.x * 0.33 + t * 0.9) * 0.2 + sin(p.y * 0.41 - t * 0.7 + p.x * 0.12) * 0.17;
        float f = n(p * 1.4 + vec2(t * 0.35, t * 0.2)) * 0.6 + n(p * 3.6 - vec2(t * 0.5, t * 0.3)) * 0.4; float far = 1.0 - exp(-d * 0.012);
        vec3 c = mix(vec3(0.0, 0.07, 0.16), vec3(0.01, 0.24, 0.33), smoothstep(-0.35, 0.4, a) * 0.7 + f * 0.35);
        c += vec3(0.75, 0.9, 0.95) * smoothstep(0.73, 0.86, f + a * 0.34) * 0.75 * (1.0 - far); c += vec3(1.0, 0.95, 0.8) * smoothstep(0.86, 0.95, n(p * 7.0 + t)) * 0.3 * (1.0 - far);
        gl_FragColor = vec4(mix(c, vec3(0.6, 0.8, 0.9), clamp(far * 1.02, 0.0, 1.0)), 1.0);
        #include <colorspace_fragment>
      }`,
  });
/** Speed of the ship, from the sail to the sea. */
const live = { speed: 3 };
export function Room() {
  const m = useMemo(seaMat, []),
    birds = useRef<T.Group>(null),
    near = useRef<T.Group>(null),
    lamp = useRef<T.Group>(null);
  useFrame(({ clock, camera }, raw) => {
    const t = clock.elapsedTime;
    // Looking in from outside, this side would hide the deck.
    near.current!.visible = camera.position.z < B;
    m.uniforms.t.value = t;
    m.uniforms.run.value += Math.min(raw, 0.05) * live.speed * 1.1;
    lamp.current!.rotation.x = Math.sin(t * 0.9) * 0.16;
    birds.current!.children.forEach((b, i) => {
      const a = t * 0.16 + i * 2.2;
      b.position.set(Math.cos(a) * (13 + i * 3), 7 + i * 1.3 + Math.sin(t * 0.6 + i), -12 + Math.sin(a) * 6);
      b.rotation.y = -a;
      b.children.forEach((w, k) => (w.rotation.z = (k ? -1 : 1) * (0.25 + Math.sin(t * 6 + i * 2) * 0.4)));
    });
  });
  return (
    <>
      <mesh rotation-x={-PI / 2} position-y={-2.3} material={m} frustumCulled={false}>
        <planeGeometry args={[560, 560, 200, 200]} />
      </mesh>
      <mesh rotation-x={-PI / 2} material={pal().deck} receiveShadow>
        <planeGeometry args={[L * 2, B * 2]} />
      </mesh>
      <Built of={hull()} p={pal()} />
      <Built of={farSide()} p={pal()} />
      <group ref={near}><Built of={nearSide()} p={pal()} /></group>
      <group ref={lamp} position={[-7.4, 2.9, -3.2]}>
        <mesh material={pal().iron} position-y={-0.2}><cylinderGeometry args={[0.012, 0.012, 0.4, 6]} /></mesh>
        <mesh material={pal().brass} position-y={-0.52} castShadow><cylinderGeometry args={[0.1, 0.12, 0.24, 8]} /></mesh>
        <mesh material={glow('#ffdc8a')} position-y={-0.52}><cylinderGeometry args={[0.103, 0.123, 0.14, 8]} /></mesh>
      </group>
      <group ref={birds}>
        {[0, 1, 2].map((i) => (
          <group key={i}>
            {[-1, 1].map((s) => <group key={s}><mesh position={[s * 0.42, 0, 0]} rotation-x={-PI / 2} material={mat('plain', '#ffffff', { both: true })} scale={[1, 0.3, 1]}><circleGeometry args={[0.45, 16]} /></mesh></group>)}
            <mesh material={mat('plain', '#f2f5f7')} scale={[0.5, 0.5, 2]}><sphereGeometry args={[0.18, 12, 8]} /></mesh>
          </group>
        ))}
      </group>
      {/* An island far away, and the other shore of the sky */}
      {[[-90, -170, 34, 9], [-55, -185, 22, 6], [120, -160, 44, 13]].map(([x, z, r, h], i) => <mesh key={i} position={[x, -3, z]} scale={[r, h, r * 0.5]} material={mat('plain', '#7fa7b4')}><sphereGeometry args={[1, 24, 12, 0, PI * 2, 0, PI / 2]} /></mesh>)}
    </>
  );
}
const glassy = once(() => {
  const p = new Parts<string>();
  for (const y of [0.02, 0.36]) p.add('wood', cyl(0.12, 0.035), [0, y, 0]);
  for (let i = 0; i < 4; i++) p.bar('wood', [Math.cos(i * 1.57 + 0.8) * 0.1, 0.03, Math.sin(i * 1.57 + 0.8) * 0.1], [Math.cos(i * 1.57 + 0.8) * 0.1, 0.35, Math.sin(i * 1.57 + 0.8) * 0.1], 0.011);
  p.add('glass', turned([[0, 0.04], [0.07, 0.05], [0.08, 0.1], [0.045, 0.16], [0.012, 0.19], [0.045, 0.22], [0.08, 0.28], [0.07, 0.33], [0, 0.34]], 22), [0, 0, 0]).add('sand', new T.ConeGeometry(0.06, 0.05, 18), [0, 0.075, 0]);
  return p.done();
});
const biscuits = once(() => {
  const p = new Parts<string>().add('dark', turned([[0, 0], [0.16, 0], [0.23, 0.05], [0.21, 0.05], [0.15, 0.015], [0, 0.015]], 26));
  for (let i = 0; i < 6; i++) p.add('bread', cyl(0.085, 0.032, 0.08, 18), [Math.cos(i * 2.2) * 0.08, 0.035 + i * 0.022, Math.sin(i * 2.2) * 0.07], [0.12 * Math.sin(i), 0, 0.14 * Math.cos(i * 1.7)]);
  return p.done();
});
const quill = once(() => new Parts<string>().add('bookA', rbox(0.52, 0.03, 0.38, 0.01), [0, 0.015, 0]).add('page', rbox(0.49, 0.045, 0.35, 0.01), [0, 0.035, 0]).add('dark', turned([[0, 0], [0.045, 0], [0.05, 0.05], [0.025, 0.07], [0.02, 0.07], [0.018, 0.02], [0, 0.02]], 16), [0.34, 0, -0.08]).bar('page', [0.34, 0.03, -0.08], [0.45, 0.32, -0.14], 0.005, 0.014, 6).done());
export const things: Record<string, () => React.ReactNode> = {
  iltze: () => null,
  ordulari: () => <group position-y={-0.1}><Built of={glassy()} p={pal()} /></group>,
  gaileta: () => <Built of={biscuits()} p={pal()} />,
  egunkari: () => (
    <group rotation-y={0.2}>
      <Built of={quill()} p={pal()} />
      <Sheet position-y={0.06} rotation-x={-PI / 2} w={0.47} h={0.33} px={420} paint={(g, w, h) => { g.fillStyle = '#efe3c4'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9b48a'; g.fillRect(w / 2 - 2, 0, 4, h); write(g, 'Mercore?', w * 0.25, 40, 38, '#4a3020', script); write(g, 'Giove!', w * 0.75, 40, 38, '#8a2a1a', script); g.fillStyle = '#6a5238'; for (let i = 0; i < 8; i++) { g.fillRect(22, 78 + i * 24, 120 + ((i * 47) % 50), 4); g.fillRect(w / 2 + 22, 78 + i * 24, 110 + ((i * 61) % 60), 4); } }} />
    </group>
  ),
};

// ---------------------------------------------------------------- astrolabe
const tripod = once(() => {
  const p = new Parts<string>();
  for (const [x, z] of [[-0.85, 0.1], [0.85, 0.1], [0, -0.75]] as const) p.bar('wood', [x, 0, z], [x * 0.06, 2.55, z * 0.06 - 0.1], 0.04, 0.032);
  p.add('rope', hoop(0.07, 0.03), [0, 2.5, -0.1], [PI / 2, 0, 0]).bar('rope', [0, 2.5, -0.06], [0, 2.24, 0], 0.01).add('brass', hoop(0.06, 0.014), [0, 2.2, 0]);
  // The ring is heavy and open, so the wind of the deck does not move it.
  p.add('brass', new T.TorusGeometry(0.52, 0.055, 10, 64), [0, 1.6, 0], [0, 0, 0], [1, 1, 0.7]).add('brass', rbox(0.98, 0.075, 0.045, 0.01), [0, 1.6, 0]).add('brass', rbox(0.075, 0.98, 0.045, 0.01), [0, 1.6, 0]).add('brass', turned([[0, -0.06], [0.24, -0.06], [0.24, 0.0], [0, 0.0]], 28), [0, 1.17, 0], [PI / 2, 0, 0], [0.9, 1, 0.6]).add('brass', cyl(0.05, 0.12), [0, 1.6, 0.02], [PI / 2, 0, 0]);
  return p.done();
});
const rule = once(() => {
  const p = new Parts<string>().add('dark', rbox(1.06, 0.05, 0.02, 0.008), [0, 0, 0]);
  for (const s of [-1, 1]) p.add('brass', new T.RingGeometry(0.016, 0.062, 18), [s * 0.36, 0, 0.075], [0, PI / 2, 0]).add('brass', new T.RingGeometry(0.016, 0.062, 18), [s * 0.36, 0, 0.075], [0, -PI / 2, 0]).add('brass', rbox(0.014, 0.05, 0.06, 0.004), [s * 0.36, 0, 0.03]).add('dark', new T.ConeGeometry(0.03, 0.09, 10), [s * 0.57, 0, 0], [0, 0, -s * PI / 2]);
  return p.done();
});
function Astrolabe({ open, task, v }: MachineProps) {
  const h = task ? task.data.h : 52,
    aim = task ? v[0] : 52,
    arm = useRef<T.Group>(null),
    now = useRef(aim),
    through = useRef<T.Mesh>(null),
    ray = (h * PI) / 180,
    hit = Math.abs(aim - h) <= 1;
  useFrame(({ clock }, raw) => {
    now.current = slow(now.current, aim, 9, Math.min(raw, 0.05));
    arm.current!.rotation.z = (-now.current * PI) / 180;
    through.current!.visible = Math.abs(now.current - h) <= 1.2;
    ((through.current!.material as T.MeshBasicMaterial).opacity = 0.55 + Math.sin(clock.elapsedTime * 5) * 0.12);
  });
  const far = 1.02;
  return (
    <>
      <Built of={tripod()} p={pal()} />
      <Sheet position={[0, 1.6, 0.048]} w={1.16} h={1.16} px={768} clear paint={(g, w) => {
        const c = w / 2, R = c * 0.985;
        g.strokeStyle = '#4a2f10';
        for (let a = 0; a <= 90; a++) { const t = (a * PI) / 180, k = a % 10 ? (a % 5 ? 0.95 : 0.925) : 0.89; g.lineWidth = a % 10 ? 2 : 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(c + s * Math.cos(t) * R, c - Math.sin(t) * R); g.lineTo(c + s * Math.cos(t) * R * k, c - Math.sin(t) * R * k); g.stroke(); } }
      }} />
      {open && [0, 30, 60, 90].map((a) => <Label key={a} text={a + '°'} size={0.13} position={[-Math.cos((a * PI) / 180) * 0.73, 1.6 + Math.sin((a * PI) / 180) * 0.73, 0.05]} bg="#5a3a14" />)}
      <group ref={arm} position={[0, 1.6, 0.075]}><Built of={rule()} p={pal()} /></group>
      <group position={[0, 1.6, 0.15]} rotation-z={-ray}>
        {/* From the Sun to the first hole, and on to the deck only when both holes line up */}
        <mesh position-x={-(far + 0.36) / 2 - 0.1} material={glow('#ffe98a', 0.8)}><planeGeometry args={[far - 0.16, 0.022]} /></mesh>
        <mesh ref={through} position-x={0.55}><planeGeometry args={[1.85, 0.022]} /><meshBasicMaterial color="#fff2a8" transparent opacity={0.6} toneMapped={false} depthWrite={false} /></mesh>
        <group position-x={-far - 0.36}>
          <mesh material={glow('#ffd84a')}><circleGeometry args={[0.13, 30]} /></mesh>
          <mesh position-z={-0.002} material={glow('#ffe88a', 0.35)}><circleGeometry args={[0.2, 30]} /></mesh>
        </group>
      </group>
      {open && hit && <Label text={`${aim}°`} size={0.26} position={[0.62, 2.28, 0.1]} bg="#c98a12" />}
    </>
  );
}

// ---------------------------------------------------------------- the globe and the lost day
/** Coasts as rough outlines: longitude and latitude. */
const lands: [number, number][][] = [
  [[-10, 36], [-9, 43], [-1, 44], [-4, 48], [2, 51], [8, 54], [9, 57], [5, 60], [14, 67], [25, 71], [40, 67], [60, 69], [80, 73], [105, 77], [140, 73], [170, 69], [180, 66], [162, 58], [156, 52], [142, 58], [136, 54], [140, 47], [129, 42], [127, 36], [122, 39], [122, 31], [112, 22], [106, 19], [109, 12], [103, 10], [101, 3], [98, 9], [95, 17], [88, 22], [80, 13], [77, 8], [73, 19], [66, 25], [57, 26], [52, 30], [48, 30], [57, 23], [54, 17], [44, 12], [38, 22], [34, 28], [35, 36], [27, 37], [23, 38], [18, 42], [16, 39], [10, 44], [3, 42], [-1, 38], [-6, 36]],
  [[-6, 35], [10, 37], [20, 32], [32, 31], [38, 18], [44, 11], [51, 12], [41, -3], [40, -15], [33, -26], [26, -34], [18, -34], [12, -17], [9, 1], [4, 6], [-8, 5], [-15, 11], [-17, 20], [-10, 30]],
  [[-168, 66], [-150, 71], [-125, 70], [-95, 72], [-80, 63], [-94, 58], [-80, 52], [-77, 60], [-62, 58], [-56, 52], [-66, 45], [-74, 40], [-76, 35], [-81, 30], [-81, 25], [-84, 30], [-97, 28], [-97, 20], [-88, 21], [-84, 11], [-79, 9], [-92, 14], [-105, 20], [-112, 29], [-124, 40], [-125, 49], [-140, 60], [-160, 58]],
  [[-79, 8], [-62, 10], [-50, 1], [-35, -6], [-39, -17], [-48, -27], [-57, -37], [-65, -43], [-68, -53], [-74, -52], [-72, -33], [-70, -18], [-81, -5]],
  [[114, -22], [122, -17], [131, -12], [137, -15], [142, -11], [146, -19], [153, -27], [149, -38], [140, -37], [130, -32], [115, -34]],
  [[-45, 60], [-22, 70], [-20, 80], [-50, 82], [-68, 77], [-54, 68]],
  [[95, 5], [105, -6], [116, -9], [119, -3], [117, 5], [109, 1], [102, 1]],
  [[131, -1], [141, -3], [150, -10], [139, -8]],
  [[131, 32], [141, 37], [143, 44], [138, 36]],
  [[44, -13], [50, -16], [46, -25]],
  [[120, 18], [126, 7], [121, 12]],
  [[-180, -75], [-60, -73], [0, -71], [90, -67], [180, -75], [180, -90], [-180, -90]],
];
/** The route of the trip, west from Seville: longitude and latitude. */
const route: [number, number][] = [[-6, 36], [-17, 27], [-24, 12], [-32, 2], [-37, -8], [-43, -23], [-57, -37], [-66, -49], [-72, -53], [-78, -48], [-95, -28], [-130, -16], [-170, 4], [-215, 13], [-236, 10], [-233, 0], [-236, -10], [-262, -26], [-300, -37], [-335, -36], [-344, -30], [-360, -12], [-377, 6], [-384, 15], [-376, 34], [-366, 36]];
const latAt = (west: number) => { const lon = -6 - west; for (let i = 0; i < route.length - 1; i++) { const [a, p] = route[i], [b, q] = route[i + 1]; if (Math.min(a, b) <= lon && Math.max(a, b) >= lon && a !== b) return p + ((q - p) * (lon - a)) / (b - a); } return 36; };
const onGlobe = (lon: number, lat: number, r: number) => { const a = (lon * PI) / 180, b = (lat * PI) / 180; return new T.Vector3(Math.sin(a) * Math.cos(b) * r, Math.sin(b) * r, Math.cos(a) * Math.cos(b) * r); };
const R = 0.62;
const stand = once(() => {
  const p = new Parts<string>();
  p.add('dark', turned([[0.38, 0], [0.4, 0.05], [0.12, 0.13], [0.07, 0.3], [0.11, 0.42], [0.06, 0.56], [0.09, 0.66]], 28));
  p.add('brass', hoop(R + 0.07, 0.024, PI * 1.12), [0, 1.42, 0], [0, 0, -PI * 0.56]).add('brass', orb(0.04), [0, 1.42 + R + 0.06, 0]).add('brass', orb(0.04), [0, 1.42 - R - 0.06, 0]);
  return p.done();
});
const minis = once(() => {
  const p = new Parts<string>();
  p.add('dark', orb(0.05), [0, 0.02, 0], [0, 0, 0], [1.7, 0.7, 0.8]).bar('dark', [0, 0.03, 0], [0, 0.2, 0], 0.006).add('cloth', rbox(0.006, 0.09, 0.12, 0.003), [0.01, 0.13, 0]).add('red', rbox(0.008, 0.06, 0.014, 0.002), [0.013, 0.13, 0]).add('red', rbox(0.008, 0.014, 0.06, 0.002), [0.013, 0.13, 0]);
  return p.done();
});
function Globe({ open, task, v, lang }: MachineProps) {
  const east = !!task?.data.east,
    turn = task ? v[0] : 40,
    ball = useRef<T.Group>(null),
    ship = useRef<T.Group>(null),
    sun = useRef<T.Group>(null),
    now = useRef(turn),
    t = translator(lang);
  const track = useMemo(() => {
    const g = new T.BufferGeometry();
    const pts: number[] = [];
    for (let i = 0; i <= 360; i += 3) { const west = i, a = onGlobe(-6 - west, latAt(west), R + 0.008); pts.push(a.x, a.y, a.z); }
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    return new T.Line(g, new T.LineBasicMaterial({ color: '#ffe27a', toneMapped: false }));
  }, []);
  const dots = useMemo(() => Array.from({ length: 73 }, (_, i) => onGlobe(-6 - i * 5, latAt(i * 5), R + 0.008)), []);
  useFrame(({ clock }, raw) => {
    now.current = slow(now.current, turn, 5, Math.min(raw, 0.05));
    const west = east ? 360 - now.current : now.current,
      lon = -6 - west;
    // The ship always faces us; the world turns under it.
    ball.current!.rotation.y = (-lon * PI) / 180 - 0.25;
    ship.current!.position.copy(onGlobe(lon, latAt(west), R + 0.01));
    ship.current!.lookAt(ship.current!.parent!.localToWorld(onGlobe(lon, latAt(west), 3)));
    ship.current!.position.addScaledVector(ship.current!.position, 0.01 * Math.sin(clock.elapsedTime * 2));
    sun.current!.rotation.z = clock.elapsedTime * 0.2;
  });
  const clock = (h: number) => { const m = ((h % 24) + 24) % 24; return `${String(Math.floor(m)).padStart(2, '0')}:00`; };
  const board = 12 + ((east ? 1 : -1) * turn) / 15;
  return (
    <>
      <Built of={stand()} p={pal()} />
      <group position-y={1.42} rotation-x={-0.24}>
        <group ref={ball}>
          <Sphere />
          <primitive object={track} />
          {dots.map((p, i) => ((east ? i * 5 >= 360 - turn : i * 5 <= turn) ? <mesh key={i} position={p} material={glow('#ff5a3a')}><sphereGeometry args={[0.012, 8, 6]} /></mesh> : null))}
          <group ref={ship}><group rotation-x={PI / 2} scale={2.3}><Built of={minis()} p={pal()} /></group></group>
          <mesh position={onGlobe(-6, 37, R + 0.012)} material={glow('#ffffff')}><sphereGeometry args={[0.026, 12, 8]} /></mesh>
        </group>
      </group>
      <group ref={sun} position={[-1.15, 2.2, -0.2]}>
        <mesh material={glow('#ffd24a')}><circleGeometry args={[0.13, 28]} /></mesh>
        {Array.from({ length: 8 }, (_, i) => <mesh key={i} rotation-z={(i * PI) / 4} position={[Math.cos((i * PI) / 4) * 0.19, Math.sin((i * PI) / 4) * 0.19, 0]} material={glow('#ffd24a')}><planeGeometry args={[0.07, 0.028]} /></mesh>)}
      </group>
      {open && (
        <>
          <Label text={`${t('Sevilla', 'Sevilla', 'Seville')} 12:00`} size={0.19} position={[-0.42, 2.42, 0]} />
          <Label text={`${t('Nao', 'Ontzia', 'Ship')} ${clock(board)}`} size={0.23} position={[0.42, 0.58, 0.6]} bg="#b5422c" />
        </>
      )}
    </>
  );
}
function Sphere() {
  const map = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const g = c.getContext('2d')!,
      X = (lon: number) => ((lon + 180) / 360) * 1024,
      Y = (lat: number) => ((90 - lat) / 180) * 512;
    const q = g.createLinearGradient(0, 0, 0, 512);
    q.addColorStop(0, '#cfe3dc');
    q.addColorStop(0.5, '#7fb6bd');
    q.addColorStop(1, '#cfe3dc');
    g.fillStyle = q;
    g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = '#4a7f8a66';
    g.lineWidth = 1.5;
    for (let l = -180; l <= 180; l += 15) { g.beginPath(); g.moveTo(X(l), 0); g.lineTo(X(l), 512); g.stroke(); }
    for (let l = -60; l <= 60; l += 30) { g.beginPath(); g.moveTo(0, Y(l)); g.lineTo(1024, Y(l)); g.stroke(); }
    g.lineJoin = 'round';
    for (const land of lands) {
      g.beginPath();
      land.forEach(([a, b], i) => (i ? g.lineTo(X(a), Y(b)) : g.moveTo(X(a), Y(b))));
      g.closePath();
      g.fillStyle = '#d9b26a';
      g.fill();
      g.strokeStyle = '#7a5428';
      g.lineWidth = 4;
      g.stroke();
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  // Longitude 0 must look towards +z.
  return (
    <mesh rotation-y={-PI / 2} castShadow>
      <sphereGeometry args={[R, 56, 36]} />
      <meshPhysicalMaterial map={map} roughness={0.55} clearcoat={0.5} clearcoatRoughness={0.3} />
    </mesh>
  );
}

// ---------------------------------------------------------------- the sail
/** A square sail between its yards, filled by the wind. */
const sailShape = () => new T.PlaneGeometry(6.2, 3.7, 26, 16);
const yard = once(() => {
  const p = new Parts<string>().bar('wood', [0, 0, 0], [0, 0, 3.45], 0.1, 0.055).bar('wood', [0, 0, 0], [0, 0, -3.45], 0.1, 0.055).add('rope', hoop(0.24, 0.03), [0.1, 0, 0], [PI / 2, 0, 0]);
  for (let i = 0; i < 13; i++) p.add('rope', hoop(0.085, 0.016), [0, -0.02, -3.0 + i * 0.5]);
  return p.done();
});
function Sail({ open, task, v, lang }: MachineProps) {
  const w = task ? task.data.w : 20,
    b = task ? v[0] : 10,
    turn = useRef<T.Group>(null),
    flag = useRef<T.Mesh>(null),
    gust = useRef<T.Group>(null),
    now = useRef({ b, push: 0.6 }),
    t = translator(lang);
  const cloth = useMemo(() => { const g = sailShape(); g.rotateY(PI / 2); return g; }, []),
    base = useMemo(() => (cloth.getAttribute('position') as T.BufferAttribute).clone(), [cloth]),
    map = useMemo(() => {
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 612;
      const g = c.getContext('2d')!;
      g.fillStyle = '#efe4c9';
      g.fillRect(0, 0, 1024, 612);
      for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#00000009' : '#ffffff1c'; g.fillRect(i * 73, 0, 73, 612); g.fillStyle = '#b9a47c66'; g.fillRect(i * 73, 0, 2.5, 612); }
      g.fillStyle = '#b5322a';
      // A red cross that widens towards its ends
      for (let i = 0; i < 4; i++) { g.save(); g.translate(512, 316); g.rotate((i * PI) / 2); g.beginPath(); g.moveTo(-24, 0); g.lineTo(-62, -205); g.quadraticCurveTo(0, -178, 62, -205); g.lineTo(24, 0); g.fill(); g.restore(); }
      const x = new T.CanvasTexture(c);
      x.colorSpace = T.SRGBColorSpace;
      x.anisotropy = 8;
      return x;
    }, []);
  const speed = knots(w, b);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      s = clock.elapsedTime,
      n = now.current;
    n.b = slow(n.b, b, 4, dt);
    const push = knots(w, n.b) / 8;
    n.push = slow(n.push, push, 3, dt);
    live.speed = slow(live.speed, task ? speed : 3, 2, dt);
    turn.current!.rotation.y = (n.b * PI) / 180;
    const p = cloth.getAttribute('position') as T.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const y = base.getY(i) / 1.85,
        z = base.getZ(i) / 3.1,
        belly = (1 - z * z) * (1 - ((y - 1) / 2) ** 6) * (0.35 + 0.65 * (1 - y * y)),
        flap = (1 - n.push) * 0.12 * Math.sin(s * 7 + z * 7 + y * 3) * (1 - (y + 1) * 0.35);
      p.setX(i, belly * (0.12 + n.push * 1.15) + flap);
      p.setY(i, base.getY(i) + (y < 0 ? (1 - z * z) * 0.22 * -y : 0));
    }
    p.needsUpdate = true;
    cloth.computeVertexNormals();
    const a = (w * PI) / 180;
    flag.current!.rotation.y = a + Math.sin(s * 5) * 0.1;
    gust.current!.rotation.y = a;
    gust.current!.children.forEach((c, i) => {
      const k = (s * 0.42 + i * 0.173) % 1;
      c.position.set(-7 + k * 14, 2.6 + ((i * 1.7) % 4.2), -3.4 + ((i * 2.3) % 6.8));
      c.scale.set(0.5 + Math.sin(k * PI) * 1.6, 1, 1);
      ((c as T.Mesh).material as T.MeshBasicMaterial).opacity = Math.sin(k * PI) * (open ? 0.75 : 0.25);
    });
  });
  return (
    <group position={[0, 0, 1.1]}>
      <group ref={turn} position-y={6.9}>
        <group position-x={0.3}><Built of={yard()} p={pal()} /></group>
        <mesh geometry={cloth} position={[0.34, -2.0, 0]} castShadow dispose={null}>
          <meshStandardMaterial map={map} side={T.DoubleSide} roughness={0.95} emissive="#5a5038" emissiveIntensity={0.35} />
        </mesh>
        {[-1, 1].map((q) => <mesh key={q} position={[-0.65, -3.0, q * 3.05]} rotation={[0, 0, -0.32]} material={pal().rope}><cylinderGeometry args={[0.014, 0.014, 5.6, 5]} /></mesh>)}
      </group>
      <mesh ref={flag} position-y={9.35} material={mat('cloth', '#c8372a', { both: true })}>
        <shapeGeometry args={[pennant()]} />
      </mesh>
      <group ref={gust}>{Array.from({ length: 12 }, (_, i) => <mesh key={i}><planeGeometry args={[1, 0.035]} /><meshBasicMaterial color="#ffffff" transparent opacity={0} side={T.DoubleSide} depthWrite={false} /></mesh>)}</group>
      {open && (
        <>
          <Label text={`${num(speed)[lang]} ${t('nudos', 'korapilo', 'knots')}`} size={0.62} position={[-0.4, 7.35, -1.7]} bg="#c98a12" />
          <group rotation-y={(w * PI) / 180} position-y={0.06}>
            <mesh rotation-x={-PI / 2} material={glow('#ffffff', 0.85)}><shapeGeometry args={[arrow()]} /></mesh>
          </group>
          <Label text={t('viento', 'haizea', 'wind')} size={0.3} position={[-Math.cos((w * PI) / 180) * 1.7, 0.45, Math.sin((w * PI) / 180) * 1.7]} />
        </>
      )}
    </group>
  );
}
const pennant = once(() => { const s = new T.Shape(); s.moveTo(0, 0.16); s.lineTo(1.5, 0.02); s.lineTo(1.2, -0.02); s.lineTo(1.5, -0.08); s.lineTo(0, -0.18); return s; });
const arrow = once(() => { const s = new T.Shape(); s.moveTo(-2.2, 0.09); s.lineTo(1.3, 0.09); s.lineTo(1.3, 0.3); s.lineTo(1.95, 0); s.lineTo(1.3, -0.3); s.lineTo(1.3, -0.09); s.lineTo(-2.2, -0.09); return s; });
export const machines = [Astrolabe, Globe, Sail];

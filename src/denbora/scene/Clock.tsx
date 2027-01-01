import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Neighbour } from '../../world/NPCMesh';
import { createProceduralTextureSet } from '../../world/ProceduralTextures';
import type { WorldRuntimeState } from '../../world/RuntimeBridge';
import { byClock, clockSpot } from '../../world/villagePlan';
import { eneritz } from '../faces';
import { eraIds, eras } from '../plan';
import { restoreDenbora } from '../progress';
import { useClock } from '../store';
import { brassy, gear, swirl } from './Gate';
import { Built, cyl, glow, hoop, once, orb, Parts, PI, rbox, Sheet, turned, write } from './Kit';

const none = restoreDenbora();
const body = once(() => {
  const p = new Parts<string>();
  p.add('stone', cyl(3.35, 0.2, 3.2, 56), [0, 0.1, 0]).add('stone', cyl(2.6, 0.16, 2.5, 56), [0, 0.28, 0]).add('brass', hoop(2.95, 0.035), [0, 0.205, 0], [PI / 2, 0, 0]);
  // Hours set into the floor
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2;
    p.add(i % 3 ? 'copper' : 'brass', rbox(0.12, 0.03, i % 3 ? 0.24 : 0.4, 0.01), [Math.sin(a) * 2.93, 0.21, Math.cos(a) * 2.93], [0, a, 0]);
  }
  // The great ring
  p.add('brass', hoop(1.62, 0.15), [0, 2.14, 0]).add('copper', hoop(1.79, 0.055), [0, 2.14, 0.08]).add('copper', hoop(1.79, 0.055), [0, 2.14, -0.08]).add('steel', hoop(1.45, 0.03), [0, 2.14, 0.12]);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * PI * 2;
    p.add('steel', orb(0.035), [Math.sin(a) * 1.62, 2.14 + Math.cos(a) * 1.62, 0.15]);
  }
  // Cabinets of machinery on both sides, with pipes and columns
  for (const s of [-1, 1]) {
    p.add('wood', rbox(0.62, 2.0, 0.72, 0.05), [s * 2.2, 1.36, -0.1]).add('brass', rbox(0.7, 0.1, 0.8, 0.03), [s * 2.2, 2.4, -0.1]).add('brass', rbox(0.7, 0.12, 0.8, 0.03), [s * 2.2, 0.42, -0.1]);
    p.add('dark', cyl(0.24, 0.03), [s * 2.2, 1.75, 0.27], [PI / 2, 0, 0]).add('brass', hoop(0.24, 0.028), [s * 2.2, 1.75, 0.29]);
    p.add('brass', turned([[0.05, 0], [0.09, 0.03], [0.05, 0.1], [0.045, 0.5], [0.09, 0.56], [0.02, 0.62], [0, 0.75]], 18), [s * 2.2, 2.45, -0.1]);
    p.tube('copper', [[s * 2.42, 2.4, -0.3], [s * 2.44, 3.1, -0.3], [s * 1.9, 3.75, -0.25], [s * 1.2, 3.85, -0.15]], 0.06, 12, 7).tube('steel', [[s * 2.5, 0.5, 0.1], [s * 2.75, 0.9, 0.1], [s * 2.72, 1.6, 0.05], [s * 2.5, 1.9, 0]], 0.045, 10, 7);
  }
  // Lever that sends it off
  p.add('steel', rbox(0.16, 0.5, 0.3, 0.03), [1.55, 0.6, 1.35]).bar('steel', [1.55, 0.8, 1.35], [1.72, 1.45, 1.35], 0.03).add('copper', orb(0.085), [1.74, 1.5, 1.35]);
  // Tower for the clock
  p.add('wood', rbox(1.1, 0.7, 0.4, 0.04), [0, 4.0, -0.18]);
  p.add('wood', rbox(1.9, 1.7, 0.6, 0.06), [0, 5.10, -0.12]).add('brass', rbox(2.05, 0.12, 0.72, 0.03), [0, 4.29, -0.12]).add('brass', rbox(2.05, 0.12, 0.72, 0.03), [0, 5.97, -0.12]);
  p.add('copper', new T.ConeGeometry(1.42, 0.95, 4).rotateY(PI / 4), [0, 6.50, -0.12], [0, 0, 0], [1, 1, 0.5]).add('brass', turned([[0.06, 0], [0.1, 0.05], [0.03, 0.12], [0.03, 0.4], [0, 0.55]], 16), [0, 6.93, -0.12]);
  p.add('brass', hoop(0.72, 0.06), [0, 5.13, 0.2]);
  return p.done();
});
const wheel = once(() => gear(new Parts<string>(), 'brass', 0.3, 14, 0.05).done());
const mineWheel = once(() => gear(new Parts<string>(), 'copper', 0.34, 16, 0.06, [0, 0, 0], 6).done());
const deco = once(() => gear(new Parts<string>(), 'steel', 0.42, 20, 0.05, [0, 0, 0], 6).done());
const hands = once(() => new Parts<string>().add('dark', rbox(0.055, 0.42, 0.02, 0.01), [0, 0.17, 0]).done());
const beam = once(
  () =>
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      vertexShader: 'varying vec2 q; varying vec3 n, v; void main(){ q = uv; n = normalize(normalMatrix * normal); vec4 m = modelViewMatrix * vec4(position, 1.0); v = normalize(-m.xyz); gl_Position = projectionMatrix * m; }',
      fragmentShader: 'varying vec2 q; varying vec3 n, v; void main(){ float a = pow(abs(dot(normalize(n), v)), 1.5) * (1.0 - q.y) * smoothstep(0.0, 0.08, q.y); gl_FragColor = vec4(1.0, 0.78, 0.34, a * 0.42); }',
    }),
);
const slot = (i: number): [number, number] => { const a = PI * (0.9375 - i * 0.125); return [Math.cos(a) * 2.05, 2.14 + Math.sin(a) * 2.05]; };
/** Eneritz's machine. It wakes up a little more with each gear that comes back. */
export function Clock({ rt }: { rt: RefObject<WorldRuntimeState> }) {
  const denbora = useClock() ?? none;
  const n = denbora.gears.length,
    on = denbora.mine !== null;
  const root = useRef<T.Group>(null),
    wheels = useRef<(T.Group | null)[]>([]),
    side = useRef<(T.Group | null)[]>([]),
    long = useRef<T.Group>(null),
    short = useRef<T.Group>(null),
    m = useMemo(() => swirl('#17406a', '#ffc65a'), []),
    shadow = useMemo(() => createProceduralTextureSet(1), []);
  useEffect(() => () => (m.dispose(), shadow.dispose()), [m, shadow]);
  const person = useMemo(() => ({ x: byClock(-3.3, 2.6)[0], z: byClock(-3.3, 2.6)[1], yaw: clockSpot.yaw - 0.1, job: 'hips' as const, seed: 6 }), []);
  useFrame(({ clock }, raw) => {
    const p = rt.current!.playerPos;
    root.current!.visible = Math.hypot(p.x - clockSpot.x, p.z - clockSpot.z) < 120;
    const t = clock.elapsedTime,
      dt = Math.min(raw, 0.05),
      speed = 0.12 + n * 0.08;
    m.uniforms.t.value = t;
    m.uniforms.on.value = Math.min(1, 0.5 + n * 0.0625);
    wheels.current.forEach((g, i) => g && (g.rotation.z += dt * speed * (i % 2 ? -1 : 1) * 2));
    side.current.forEach((g, i) => g && (g.rotation.z += dt * speed * (i % 2 ? -1.4 : 1.4)));
    // Without its gears the clock only trembles. With all of them it tells the real time.
    if (on) {
      const d = new Date();
      long.current!.rotation.z = -((d.getMinutes() + d.getSeconds() / 60) / 60) * PI * 2;
      short.current!.rotation.z = -(((d.getHours() % 12) + d.getMinutes() / 60) / 12) * PI * 2;
    } else {
      long.current!.rotation.z = -1.1 + Math.sin(t * 7) * 0.012 * (1 + n);
      short.current!.rotation.z = 1.7 + Math.sin(t * 7 + 1) * 0.008;
    }
  });
  return (
    <>
      <group ref={root} position={[clockSpot.x, 0, clockSpot.z]} rotation-y={clockSpot.yaw} name="denbora">
        <Built of={body()} p={brassy()} />
        <mesh position={[0, 2.14, 0]} material={m}>
          <circleGeometry args={[1.5, 56]} />
        </mesh>
        <Sheet position={[0, 5.13, 0.2]} w={1.4} h={1.4} px={512} clear paint={(g, w) => {
          const c = w / 2;
          g.beginPath(); g.arc(c, c, c, 0, 7); g.fillStyle = '#fbf3df'; g.fill();
          ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = (i / 12) * PI * 2; write(g, s, c + Math.sin(a) * c * 0.76, c - Math.cos(a) * c * 0.76, 50, '#2a2f3a', 'Georgia, serif'); });
          for (let i = 0; i < 60; i++) { const a = (i / 60) * PI * 2; g.beginPath(); g.moveTo(c + Math.sin(a) * c * 0.95, c - Math.cos(a) * c * 0.95); g.lineTo(c + Math.sin(a) * c * 0.9, c - Math.cos(a) * c * 0.9); g.lineWidth = i % 5 ? 3 : 7; g.strokeStyle = '#2a2f3a'; g.stroke(); }
        }} />
        <group ref={long} position={[0, 5.13, 0.225]}><Built of={hands()} p={brassy()} /></group>
        <group ref={short} position={[0, 5.13, 0.24]} scale={[1.3, 0.66, 1]}><Built of={hands()} p={brassy()} /></group>
        {eraIds.map((id, i) => {
          const [x, y] = slot(i),
            got = denbora.gears.includes(id);
          return (
            <group key={id} position={[x, y, Math.abs(x) > 1.5 ? 0.38 : 0.2]}>
              <mesh material={brassy().brass} castShadow><torusGeometry args={[0.33, 0.035, 10, 36]} /></mesh>
              <mesh position-z={-0.02} rotation-x={PI / 2} material={brassy().wood}><cylinderGeometry args={[0.33, 0.33, 0.05, 36]} /></mesh>
              <mesh position-z={0.012} material={glow(eras[id].hue)} visible={!got}><ringGeometry args={[0.2, 0.235, 36]} /></mesh>
              <mesh position-z={0.03} rotation-x={PI / 2} material={brassy().steel}><cylinderGeometry args={[0.05, 0.06, 0.08, 18]} /></mesh>
              {got ? <group ref={(e) => void (wheels.current[i] = e)} position-z={0.05}><Built of={wheel()} p={brassy()} /><mesh position-z={0.07}><circleGeometry args={[0.075, 20]} /><meshStandardMaterial color={eras[id].hue} emissive={eras[id].hue} emissiveIntensity={0.7} /></mesh></group> : null}
            </group>
          );
        })}
        {on && <group ref={(e) => void (wheels.current[eraIds.length] = e)} position={[0, 3.42, 0.34]}><Built of={mineWheel()} p={brassy()} /></group>}
        {[[-2.2, 1.0], [2.2, 1.0], [-2.2, 1.75], [2.2, 1.75]].map(([x, y], i) => (
          <group key={i} ref={(e) => void (side.current[i] = e)} position={[x, y, 0.31]} scale={i > 1 ? 0.45 : 0.62}><Built of={deco()} p={brassy()} /></group>
        ))}
        {/* A light over the roofs until somebody comes to help */}
        {!denbora.trips && (
          <mesh position-y={21} material={beam()} renderOrder={6}>
            <cylinderGeometry args={[0.95, 0.5, 30, 28, 1, true]} />
          </mesh>
        )}
      </group>
      <Neighbour id="npc_eneritz" look={eneritz} person={person} runtimeRef={rt as RefObject<WorldRuntimeState>} shadow={shadow.contactShadow} height={1.02} />
    </>
  );
}

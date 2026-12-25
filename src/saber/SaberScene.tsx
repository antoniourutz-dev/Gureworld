import { Suspense, useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Goal, Label } from '../grand/Kit';
import { seeded } from '../grand/logic/util';
import { openStage, closeStage, stageY } from '../grand/stage';
import { isleLook } from '../sky/look';
import { isle, isleBack, type SkyId } from '../sky/plan';
import { bits, type Sky } from '../sky/progress';
import { islandGeometry, land } from '../sky/SkyIsles';
import { chapters } from '../sky/story';
import type { AppLanguage } from '../types/world';
import { IslandGround, skyMaterial, SurfaceClock, surfaceTime } from '../world/Finish';
import { Leaves, type Crown } from '../world/Nature';
import { Neighbour } from '../world/NPCMesh';
import { createProceduralTextureSet } from '../world/ProceduralTextures';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { halls3d } from './cast';
import { exitAt, guardianAt, hallRim, halls, stands } from './halls';
import { P, paint, Quiet, type SceneProps } from './parts';
import { enterSaber, leaveSaber, saber, tellSaber, useSaber } from './store';
import arte from './scenes/arte';
import bira from './scenes/bira';
import doinu from './scenes/doinu';
import english from './scenes/english';
import historia from './scenes/historia';
import ku from './scenes/ku';
import natura from './scenes/natura';
import zientzia from './scenes/zientzia';

type Rt = RefObject<WorldRuntimeState>;
const machines: Record<SkyId, ((p: SceneProps) => React.ReactNode)[]> = { ku, doinu, bira, zientzia, natura, historia, arte, english };
/** Great machines that are walked on instead of around. */
export const walkable = (id: SkyId, i: number) => i === 3 && (id === 'doinu' || id === 'arte');

/** A sea of clouds far below, lit by the sun of each island. */
function CloudSea({ tones, horizon }: { tones: [string, string]; horizon: string }) {
  const m = useMemo(
    () =>
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { t: surfaceTime, a: { value: new T.Color(tones[0]) }, b: { value: new T.Color(tones[1]) }, h: { value: new T.Color(horizon) } },
        vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform float t; uniform vec3 a, b, h; varying vec2 p;
          float n1(vec2 q){ q = fract(q * vec2(123.34, 345.45)); q += dot(q, q + 34.345); return fract(q.x * q.y); }
          float vn(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(n1(i), n1(i+vec2(1,0)), f.x), mix(n1(i+vec2(0,1)), n1(i+vec2(1,1)), f.x), f.y); }
          float fb(vec2 q){ float s = 0., w = .5; for(int i=0;i<5;i++){ s += w*vn(q); q = mat2(1.6,1.2,-1.2,1.6)*q + 3.1; w *= .5; } return s; }
          void main(){ vec2 q = p * 0.02 + vec2(t * 0.012, t * 0.005); float n = fb(q + fb(q * 1.7) * 0.7), l = fb(q + vec2(0.09, -0.16) + fb(q * 1.7) * 0.7);
            vec3 c = mix(b, a, clamp(0.5 + (n - l) * 3.4 + (n - 0.5) * 1.1, 0.0, 1.0)); float d = length(p); c = mix(c, h, smoothstep(110.0, 330.0, d));
            gl_FragColor = vec4(c, mix(0.7 + n * 0.4, 1.0, smoothstep(60.0, 180.0, d)));
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    [tones, horizon],
  );
  useEffect(() => () => m.dispose(), [m]);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-34} material={m} renderOrder={-5}>
      <circleGeometry args={[400, 64]} />
    </mesh>
  );
}
/** The stand of a machine: stone, a lit rim and a lamp for each challenge. */
function Stand({ r, color, solved, flat }: { r: number; color: string; solved: number; flat: boolean }) {
  const lamps = useRef<T.Group>(null);
  return (
    <>
      {!flat && (
        <>
          <mesh position-y={0.13} material={paint('#efe6d2', 'matt')} receiveShadow castShadow>
            <cylinderGeometry args={[r + 0.42, r + 0.62, 0.26, 64]} />
          </mesh>
          <mesh position-y={0.24} material={paint('#fffaf0')} receiveShadow>
            <cylinderGeometry args={[r + 0.2, r + 0.3, 0.12, 64]} />
          </mesh>
        </>
      )}
      <mesh position-y={flat ? 0.05 : 0.28} rotation-x={Math.PI / 2} material={paint(color, 'glow')}>
        <torusGeometry args={[r + (flat ? 0.5 : 0.36), 0.055, 10, 96]} />
      </mesh>
      <group ref={lamps}>
        {[-1, 0, 1].map((k) => {
          const on = solved & (1 << (k + 1)),
            a = Math.PI / 2 - k * (1.5 / (r + 1));
          return (
            <group key={k} position={[Math.cos(a) * (r + 0.95), 0, Math.sin(a) * (r + 0.95)]}>
              <P is="rod" c="#d9cdb4" s={[0.34, 0.5, 0.34]} position-y={0.25} />
              <P is="ball" c={on ? '#ffd23e' : '#aeb7bd'} f={on ? 'glow' : 'satin'} s={0.4} position-y={0.62} />
            </group>
          );
        })}
      </group>
    </>
  );
}
function Machine({ id, i, rt, lang, sky }: { id: SkyId; i: number; rt: Rt; lang: AppLanguage; sky: Sky }) {
  const view = useSaber(),
    s = stands[i],
    e = halls[id][i],
    Scene = machines[id][i],
    solved = sky.exhibits[`${id}.${e.id}`] ?? 0,
    open = view.open === i;
  return (
    <group position={[s.x, 0, s.z]}>
      <Stand r={s.r} color={isleLook[id].hue} solved={solved} flat={walkable(id, i)} />
      <Quiet.Provider value={!open}>
        <Scene v={view.dials[i] ?? e.dials.map((d) => d.start)} run={view.runs[i]} lang={lang} rt={rt as React.RefObject<WorldRuntimeState>} open={open} />
      </Quiet.Provider>
      {view.open === null && <Label text={e.name[lang]} bg={bits(solved) === 3 ? '#c98a12' : isleLook[id].hue} size={i === 3 ? 1.25 : 0.86} position={[0, i === 3 ? (walkable(id, i) ? 4.6 : 12.2) : 6.8, 0]} />}
      {view.open === null && view.near === i && !walkable(id, i) && <Goal x={0} z={s.r + 2} r={0.95} strong />}
    </group>
  );
}
function Life({ id, low }: { id: SkyId; low: boolean }) {
  const look = isleLook[id],
    cast = halls3d[id];
  const ground = useMemo(() => islandGeometry(look, 7, 0.86), [look]),
    far = useMemo(() => [1, 2, 3].map((n) => islandGeometry(look, n * 13, 1.1)), [look]);
  useEffect(() => () => [ground, ...far].forEach((g) => g.dispose()), [ground, far]);
  const drift = useRef<T.Group>(null);
  const { crowns, trunks, bushes } = useMemo(() => {
    const r = seeded(id.length * 31 + 5),
      crowns: Crown[] = [],
      trunks: [number, number, number][] = [],
      bushes: { x: number; z: number; s: number }[] = [];
    for (let k = 0; k < 22; k++) {
      const a = (k / 22) * Math.PI * 2 + r() * 0.12;
      const d = 26.6 + r() * 1.6,
        s = 0.95 + r() * 0.75,
        x = Math.sin(a) * d,
        z = Math.cos(a) * d;
      trunks.push([x, z, s]);
      crowns.push({ x, y: 3.7 * s, z, r: 2.05 * s, h: 1.9 * s, leaves: 74, tones: look.leaf });
      bushes.push({ x: Math.sin(a + 0.14) * 26.4, z: Math.cos(a + 0.14) * 26.4, s: 0.7 + r() * 0.6 });
    }
    return { crowns, trunks, bushes };
  }, [id, look]);
  useFrame(({ clock }) => {
    drift.current!.children.forEach((g, i) => (g.position.y = -6 + (i % 4) * 5 + Math.sin(clock.elapsedTime * 0.35 + i * 1.7) * 1.2));
  });
  return (
    <>
      <mesh geometry={ground} material={land} scale={29.5} position-y={-0.09} receiveShadow dispose={null} />
      <IslandGround kind={cast.floor} r={25.4} y={0.012} />
      <mesh position-y={0.06} rotation-x={Math.PI / 2} material={paint('#f3ead6', 'matt')} receiveShadow>
        <torusGeometry args={[25.4, 0.2, 10, 120]} />
      </mesh>
      {trunks.map(([x, z, s], i) => (
        <mesh key={i} position={[x, 1.5 * s, z]} scale={s} rotation-y={i} material={paint('#6f4a2c', 'matt')} castShadow>
          <cylinderGeometry args={[0.17, 0.34, 3.1, 10]} />
        </mesh>
      ))}
      <Leaves list={crowns} density={low ? 0.45 : 1} />
      <Leaves list={bushes.map((b) => ({ x: b.x, y: 0.5 * b.s, z: b.z, r: 0.95 * b.s, h: 0.7 * b.s, leaves: 20, tones: look.leaf }))} density={low ? 0.5 : 1} />
      {/* Lamps round the floor */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + 0.26;
        return (
          <group key={i} position={[Math.sin(a) * 23.6, 0, Math.cos(a) * 23.6]}>
            <P is="rod" c="#4b4038" s={[0.13, 2.7, 0.13]} position-y={1.35} />
            <P is="ball" c={cast.trim} f="glow" s={0.5} position-y={2.85} />
          </group>
        );
      })}
      <group ref={drift}>
        {Array.from({ length: 11 }, (_, i) => {
          const a = i * 0.58 + 0.2,
            d = 68 + ((i * 37) % 60),
            s = 5 + ((i * 7) % 9);
          return <mesh key={i} position={[Math.sin(a) * d, 0, Math.cos(a) * d]} geometry={far[i % 3]} material={land} scale={s} rotation-y={i} dispose={null} />;
        })}
      </group>
    </>
  );
}
/** The way back to the sky of the valley. */
function Exit({ id }: { id: SkyId }) {
  const m = useRef<T.MeshBasicMaterial>(null);
  useFrame(({ clock }) => void (m.current!.opacity = 0.55 + Math.sin(clock.elapsedTime * 2) * 0.12));
  return (
    <group position={[exitAt[0], 0, exitAt[1]]} rotation-y={2.45}>
      {[-1, 1].map((s) => (
        <P key={s} c="#efe6d2" f="matt" s={[0.7, 4, 0.8]} position={[s * 1.7, 2, 0]} />
      ))}
      <P c="#efe6d2" f="matt" s={[4.7, 0.7, 1]} position-y={4.2} />
      <mesh position-y={2}>
        <planeGeometry args={[2.7, 3.8]} />
        <meshBasicMaterial ref={m} color={isleLook[id].hue} transparent side={T.DoubleSide} />
      </mesh>
    </group>
  );
}
export function SaberScene({ id, rt, lang, sky, low }: { id: SkyId; rt: Rt; lang: AppLanguage; sky: Sky; low: boolean }) {
  const cast = halls3d[id];
  // The floor must exist before the controller's next frame.
  const at = useMemo(() => {
    const p = rt.current!.playerPos.clone();
    enterSaber(id);
    openStage({ rim: hallRim - 2.4, spawn: [0, 15], follow: 1, lift: 0.9, posts: [...stands.map((s, i) => ({ x: s.x, z: s.z, r: walkable(id, i) ? 0 : s.r + 0.7 })).filter((p) => p.r), { x: guardianAt[0], z: guardianAt[1], r: 0.5 }] });
    return p;
  }, []);
  const dome = useMemo(() => skyMaterial(cast.sky), [cast]),
    shadow = useMemo(() => createProceduralTextureSet(1), []);
  useEffect(() => {
    const r = rt.current!,
      before = { d: r.cameraDistance, p: r.cameraPitch, yaw: r.playerYaw, at };
    // Coming from the island's arch, the way back is in front of it.
    const home = isle(id),
      back = Math.hypot(before.at.x - home.x, before.at.z - home.z) < home.r && before.at.y > 20 ? isleBack(home) : ([before.at.x, before.at.y, before.at.z] as const);
    r.hoverboardActive = false;
    r.cameraDistance = 9;
    r.cameraPitch = 0.24;
    r.teleportQueue = { x: 0, y: stageY, z: 15, yaw: Math.PI };
    return () => {
      closeStage();
      leaveSaber();
      r.cameraDistance = before.d;
      r.cameraPitch = before.p;
      r.teleportQueue = { x: back[0], y: back[1], z: back[2], yaw: before.yaw };
    };
  }, []);
  useEffect(() => () => (dome.dispose(), shadow.dispose()), [dome, shadow]);
  const sun = useRef<T.DirectionalLight>(null);
  useFrame(() => {
    const p = rt.current!.playerPos,
      v = saber();
    // Shadows follow the player, or the machine at work.
    const at = v.open !== null ? stands[v.open] : p;
    sun.current!.position.set(at.x + cast.sky.sun[0] * 22, 26, at.z + 14);
    sun.current!.target.position.set(at.x, 0, at.z);
    sun.current!.target.updateMatrixWorld();
    if (v.open !== null) return;
    let near: typeof v.near = null,
      best = 99;
    stands.forEach((s, i) => {
      const d = Math.hypot(p.x - s.x, p.z - s.z) - s.r;
      if (d < 2.9 && d < best) ((near = i), (best = d));
    });
    if (Math.hypot(p.x - guardianAt[0], p.z - guardianAt[1]) < 3) near = 'guardian';
    if (Math.hypot(p.x - exitAt[0], p.z - exitAt[1]) < 2.8) near = 'exit';
    if (near !== v.near) tellSaber({ near });
  });
  const chosen = sky.dragon.choices[id] !== undefined,
    great = bits(sky.exhibits[`${id}.${halls[id][3].id}`]);
  const person = useMemo(() => ({ x: guardianAt[0], z: guardianAt[1], yaw: 0.5, job: 'think' as const, seed: 3 }), []);
  return (
    <group position-y={stageY}>
      <SurfaceClock />
      <fog attach="fog" args={[cast.sky.horizon, 70, 330]} />
      <mesh material={dome} renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[350, 40, 24]} />
      </mesh>
      <CloudSea tones={cast.sea} horizon={cast.sky.horizon} />
      <hemisphereLight args={['#f4faff', cast.ground, id === 'zientzia' ? 1.5 : 1.25]} />
      <directionalLight ref={sun} intensity={2.25} color={cast.light} castShadow={!low} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.035} shadow-camera-left={-17} shadow-camera-right={17} shadow-camera-top={17} shadow-camera-bottom={-17} shadow-camera-far={90} />
      <Life id={id} low={low} />
      <Suspense fallback={null}>
        {[0, 1, 2, 3].map((i) => (
          <Machine key={i} id={id} i={i} rt={rt} lang={lang} sky={sky} />
        ))}
      </Suspense>
      <Neighbour id={'guardian_' + id} look={cast.who} person={person} runtimeRef={rt as React.RefObject<WorldRuntimeState>} shadow={shadow.contactShadow} height={cast.tall ?? 1.12} base={stageY} scarf>
        <Label text={chosen ? '✓' : great >= 2 ? '!' : chapters[id].who[lang].split(',')[0]} bg={chosen ? '#2f9a4f' : great >= 2 ? '#e08a00' : '#17324b'} size={great >= 2 && !chosen ? 0.9 : 0.5} position-y={2.75 * (cast.tall ?? 1.12)} />
      </Neighbour>
      <Exit id={id} />
    </group>
  );
}

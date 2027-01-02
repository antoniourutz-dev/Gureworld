import '@fontsource/caveat/latin-600.css';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Goal, Label } from '../../grand/Kit';
import { tx, type Text } from '../../grand/logic/util';
import { closeStage, openStage, stageY } from '../../grand/stage';
import type { AppLanguage } from '../../types/world';
import { skyMaterial, SurfaceClock, type SkyLook } from '../../world/Finish';
import { Neighbour } from '../../world/NPCMesh';
import { createProceduralTextureSet } from '../../world/ProceduralTextures';
import type { WorldRuntimeState } from '../../world/RuntimeBridge';
import { faces } from '../faces';
import { byClock, clockSpot, eras, type EraId } from '../plan';
import { restoreDenbora } from '../progress';
import { leavePast, past, tellPast, useClock, usePast } from '../store';
import { findTexts, speeches } from '../talk';
import { trials } from '../trials';
import { Gate } from './Gate';
import { Find, slow, type MachineProps } from './Kit';
import * as Paris from './Paris';
import * as Cave from './Cave';
import * as Ship from './Ship';
import * as Padua from './Padua';
import * as London from './London';
import * as Rome from './Rome';
import * as Beach from './Beach';
import * as Wall from './Wall';
import { ship, shipFloor, shipWalls } from '../ship';

interface Place {
  Room: (p: { low: boolean; rt: RefObject<WorldRuntimeState> }) => React.ReactNode;
  machines: ((p: MachineProps) => React.ReactNode)[];
  things: Record<string, () => React.ReactNode>;
  /** What shines behind the windows, so it can go dark. */
  outside?: () => T.MeshBasicMaterial;
}
interface Light {
  /** Colours of the air above and below, and how strong. */
  up: string;
  down: string;
  air: number;
  sun: string;
  power: number;
  from: [number, number, number];
  fog: [string, number, number];
  /** Behind the walls, or the whole sky when there are none. */
  back: string;
  sky?: SkyLook;
  /** How much light is left while each machine is used. */
  dim?: [number, number, number];
}
const places: Record<EraId, Place> = { ekain: Cave, erroma: Rome, guanahani: Beach, harresia: Wall, victoria: Ship, galileo: Padua, ada: London, curie: Paris };
const lights: Record<EraId, Light> = {
  ekain: { up: '#e6c4a4', down: '#4a382e', air: 1.35, sun: '#ffcf9a', power: 0.8, from: [3, 9, 9], fog: ['#120c0a', 12, 34], back: '#0b0807', dim: [0.5, 1, 0.9] },
  victoria: { up: '#eaf6ff', down: '#a8875a', air: 1.25, sun: '#fff0cf', power: 2.7, from: [-9, 13, 8], fog: ['#cfe8f5', 60, 330], back: '#9fd0ea', sky: { top: '#1f6fbd', mid: '#6fb9e8', horizon: '#e2f3fa', sun: [-0.5, 0.75, -0.4], glow: '#fff3c9', cloud: '#ffffff', shade: '#b9d2e2', cover: 0.42 } },
  erroma: { up: '#fff6e4', down: '#b8895a', air: 1.35, sun: '#ffedc8', power: 2.9, from: [-7, 13, 7], fog: ['#e9dcc4', 40, 150], back: '#9fcdea', sky: { top: '#2f7fc8', mid: '#7fbde6', horizon: '#f2e6cf', sun: [-0.5, 0.8, 0.3], glow: '#fff3c9', cloud: '#ffffff', shade: '#d6dce0', cover: 0.22 } },
  guanahani: { up: '#f2fbff', down: '#c9a870', air: 1.4, sun: '#fff3d6', power: 2.9, from: [7, 13, 6], fog: ['#cdeef2', 55, 330], back: '#8fd6ec', sky: { top: '#1c78c9', mid: '#63bfe9', horizon: '#dff6f4', sun: [0.55, 0.75, 0.3], glow: '#fff6d2', cloud: '#ffffff', shade: '#c9dfe8', cover: 0.3 } },
  harresia: { up: '#eef2f6', down: '#9a7a58', air: 1.35, sun: '#ffe3b4', power: 2.7, from: [-8, 9, 6], fog: ['#d9d3c8', 34, 250], back: '#b9cfdc', sky: { top: '#4f86b8', mid: '#a3c3d6', horizon: '#f0dfc2', sun: [-0.7, 0.42, -0.3], glow: '#ffe2a8', cloud: '#fff8ec', shade: '#cfc6bb', cover: 0.38 } },
  galileo: { up: '#9fb0ee', down: '#5a4a58', air: 1.8, sun: '#c9d8ff', power: 1.7, from: [-6, 11, 7], fog: ['#141a3c', 26, 190], back: '#0c1130', sky: { top: '#060a24', mid: '#121b4c', horizon: '#39457f', sun: [-0.62, 0.52, -0.62], glow: '#7f92d8', cloud: '#2a3568', shade: '#141c44', cover: 0.16, stars: 1.5 } },
  ada: { up: '#fff0dc', down: '#a87a60', air: 2.1, sun: '#ffe2b0', power: 2.7, from: [-7, 9, 6], fog: ['#2a1c26', 16, 60], back: '#4a3645' },
  curie: { up: '#eef4f4', down: '#a08a70', air: 2.3, sun: '#eef5ff', power: 2.6, from: [-5, 12, 5], fog: ['#9fb0b6', 18, 80], back: '#b3c4ca', dim: [1, 0.8, 0.09] },
};
/** Signs for the ways around the ship, and from where each one is useful. */
const signs: [Text, number, number, number, string][] = [
  [tx('Bodega ↓', 'Sotoa ↓', 'Hold ↓'), ship.down.from + 0.2, 1.35, 2.45, 'deck'],
  [tx('Cámara del capitán', 'Kapitainaren ganbera', 'Captain’s cabin'), -ship.castle + 0.15, 2.0, 0, 'deck'],
  [tx('Cocina y marineros', 'Sukaldea eta marinelak', 'Galley and sailors'), ship.castle - 0.15, 2.0, 0, 'deck'],
  [tx('Cofa ↑', 'Gabia ↑', 'Crow’s nest ↑'), ship.shrouds[0], 1.9, -4.3, 'deck'],
  [tx('Cubierta ↑', 'Bizkarra ↑', 'Deck ↑'), ship.down.to - 0.3, ship.hold + 1.9, 2.45, 'hold'],
];
const none = restoreDenbora();
const ways: Record<EraId, { tall: number; job: 'think' | 'look' | 'hips' }> = { ekain: { tall: 0.98, job: 'look' }, erroma: { tall: 1.06, job: 'hips' }, guanahani: { tall: 0.98, job: 'look' }, harresia: { tall: 1.0, job: 'look' }, victoria: { tall: 1.1, job: 'hips' }, galileo: { tall: 1.08, job: 'think' }, ada: { tall: 1.05, job: 'think' }, curie: { tall: 1.04, job: 'think' } };
/** What the player sees and touches in one place of the past. */
export function PastScene({ id, rt, lang, low }: { id: EraId; rt: RefObject<WorldRuntimeState>; lang: AppLanguage; low: boolean }) {
  const era = eras[id],
    { Room, machines, things } = places[id],
    k = lights[id],
    view = usePast(),
    denbora = useClock() ?? none;
  // The floor must exist before the controller's next frame.
  useMemo(() => {
    tellPast({ era: id, found: denbora.finds });
    const many = id === 'victoria';
    openStage({ rim: 0, floor: many ? shipFloor : null, wall: many ? shipWalls : null, box: many ? null : [era.room[0] - 0.45, era.room[1] - 0.45], spawn: [era.door[0], era.door[1] - 1.5], follow: 1, lift: -0.1, posts: [...era.stands.map((s) => ({ x: s.at[0], z: s.at[1], r: s.r })), { x: era.person.at[0], z: era.person.at[1], r: 0.42 }] });
  }, []);
  useEffect(() => {
    const r = rt.current!,
      before = { d: r.cameraDistance, p: r.cameraPitch };
    r.hoverboardActive = false;
    r.perch = null;
    const tall = innerHeight > innerWidth;
    r.cameraDistance = tall ? 5.1 : 6.6;
    r.cameraPitch = tall ? 0.36 : 0.27;
    r.cameraYaw = 0;
    r.teleportQueue = { x: era.door[0], y: stageY, z: era.door[1] - 1.5, yaw: Math.PI };
    return () => {
      closeStage();
      leavePast();
      r.perch = null;
      r.talking = null;
      r.cameraDistance = before.d;
      r.cameraPitch = before.p;
      r.cameraYaw = clockSpot.yaw;
      r.teleportQueue = { x: byClock(-1.2, 4.9)[0], y: 0, z: byClock(-1.2, 4.9)[1], yaw: clockSpot.yaw + Math.PI };
    };
  }, []);
  useEffect(() => tellPast({ found: denbora.finds }), [denbora.finds]);
  const dome = useMemo(() => (k.sky ? skyMaterial(k.sky) : null), [k]),
    shadow = useMemo(() => createProceduralTextureSet(1), []);
  useEffect(() => () => (dome?.dispose(), shadow.dispose()), [dome, shadow]);
  const sun = useRef<T.DirectionalLight>(null),
    air = useRef<T.HemisphereLight>(null),
    back = useRef<T.MeshBasicMaterial>(null),
    day = useMemo(() => new T.Color(k.back), [k]),
    lit = useRef(1),
    frames = useRef(0);
  useFrame((_, raw) => {
    const p = rt.current!.playerPos,
      v = past();
    if (frames.current < 5 && ++frames.current === 5) tellPast({ seen: true });
    lit.current = slow(lit.current, v.open !== null ? (k.dim?.[v.open] ?? 1) : id === 'victoria' ? ({ hold: 0.5, cabin: 0.66, fore: 0.66 }[v.place] ?? 1) : 1, 3, Math.min(raw, 0.05));
    sun.current!.intensity = k.power * lit.current;
    if (id === 'victoria' && v.open === null) {
      // The ship is longer than the shadow map: it follows the player.
      sun.current!.position.set(k.from[0] + p.x, k.from[1], k.from[2]);
      sun.current!.target.position.set(p.x, 0, 0);
      sun.current!.target.updateMatrixWorld();
    }
    air.current!.intensity = k.air * (0.12 + 0.88 * lit.current);
    back.current?.color.copy(day).multiplyScalar(0.05 + 0.95 * lit.current);
    const w = places[id].outside?.();
    if (w) w.color.copy((w.userData.day ??= w.color.clone()) as T.Color).multiplyScalar(0.06 + 0.94 * lit.current);
    if (v.open !== null) {
      // At the bench, both hands on the work
      const s = era.stands[v.open],
        wave = v.busy ? Math.sin(performance.now() / 170) * 0.07 : v.hand.down ? 0.05 : 0;
      rt.current!.perch = { x: s.you[0], y: stageY, z: s.you[1], yaw: s.yaw, pose: { act: 'none', lookX: 0.12, lookY: 0, bend: 0.08, across: 0.2, hands: { L: [-0.16, 1.02 - wave, 0.4], R: [0.14, 1.12 + wave, 0.44] } } };
    }
    if (v.open !== null || v.talking) return;
    let near: string | null = null,
      best = 9;
    const tall = p.y - stageY;
    const try1 = (name: string, x: number, z: number, reach: number, h = 0) => {
      const d = Math.hypot(p.x - x, p.z - z);
      // On a ship of several floors, only what is on this one
      if (h - tall > 2 || tall - h > 1.2) return;
      if (d < reach && d < best) ((near = name), (best = d));
    };
    era.stands.forEach((s, i) => {
      try1('t' + i, s.you[0], s.you[1], 1.35);
      const d = Math.hypot(p.x - s.at[0], p.z - s.at[1]) - s.r;
      if (d < 1.25 && d < best && Math.abs(tall) < 1.3) ((near = 't' + i), (best = d));
    });
    try1('who', era.person.at[0], era.person.at[1], 2);
    era.finds.forEach((f) => try1('f:' + f.id, f.at[0], f.at[2], 1.75, f.at[1]));
    try1('door', era.door[0], era.door[1], 1.25);
    if (id === 'victoria') {
      try1('up', ship.shrouds[0], ship.shrouds[1], 1.1);
      // Once the view has been discovered, the way down takes its place.
      if (tall > 5 && (!near || v.found.includes((near as string).slice(2)))) near = 'down';
    }
    if (near !== v.near) tellPast({ near });
  });
  const who = { ...ways[id], look: faces[id] },
    person = useMemo(() => ({ x: era.person.at[0], z: era.person.at[1], yaw: era.person.yaw, job: who.job, seed: 3 }), [era]),
    busy = view.open !== null || view.talking,
    name = speeches[id].who[lang];
  const f = k.from;
  return (
    <group position-y={stageY}>
      <SurfaceClock />
      <fog attach="fog" args={k.fog} />
      <mesh renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[300, 32, 20]} />
        {dome ? <primitive object={dome} attach="material" /> : <meshBasicMaterial ref={back} color={k.back} side={T.BackSide} fog={false} />}
      </mesh>
      <hemisphereLight ref={air} args={[k.up, k.down, k.air]} />
      <directionalLight ref={sun} color={k.sun} intensity={k.power} position={f} castShadow={!low} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005} shadow-normalBias={0.03} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-9} shadow-camera-far={45} />
      <Room low={low} rt={rt} />
      <group visible={view.place !== 'hold'}>
      {era.stands.map((s, i) => {
        const M = machines[i],
          open = view.open === i,
          done = denbora.done[id][i];
        return (
          <group key={i} position={[s.at[0], 0, s.at[1]]}>
            <M open={open} task={open ? view.task : null} v={open ? view.v : []} lang={lang} low={low} />
            {!busy && <Label text={(done === 7 ? '★ ' : done ? '✓ ' : '') + trials[id][i].name[lang]} bg={done === 7 ? '#c98a12' : era.hue} size={0.3} position={[0, s.shot.y > 3 ? 3.3 : 2.55, 0.5]} />}
            {!busy && view.near === 't' + i && <Goal x={s.you[0] - s.at[0]} z={s.you[1] - s.at[1]} r={0.5} strong />}
          </group>
        );
      })}
      {era.finds.map((x) => {
        const Thing = things[x.id];
        return (
          <Find key={x.id} on={!view.found.includes(x.id) && !busy} position={x.at}>
            {Thing && <Thing />}
            {!busy && view.near === 'f:' + x.id && <Label text={findTexts[x.id].name[lang]} size={0.24} position={[0, 0.72, 0]} />}
          </Find>
        );
      })}
      <group visible={view.open === null}>
      <Neighbour id={'past_' + id} look={who.look} person={person} runtimeRef={rt as RefObject<WorldRuntimeState>} shadow={shadow.contactShadow} height={who.tall} base={stageY} scarf={id !== 'curie' && id !== 'ada' && id !== 'galileo'}>
        {!busy && <Label text={name} bg="#17324b" size={0.27} position={[0, 2.42 * who.tall, 0]} />}
      </Neighbour>
      </group>
      <group position={[era.door[0], 0, era.door[1]]}>
        <Gate hue={era.hue} />
      </group>
      </group>
      {id === 'victoria' && !busy && signs.map(([t, x, y, z, from]) => from.includes(view.place) && <Label key={t.es + y} text={t[lang]} bg="#17324b" size={0.27} position={[x, y, z]} />)}
    </group>
  );
}

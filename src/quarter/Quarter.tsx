import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Goal, Label } from '../grand/Kit';
import { seeded } from '../grand/logic/util';
import { P, paint, Many, Plate, Quiet, type SceneProps } from '../saber/parts';
import { Stand } from '../saber/Stand';
import { isleLook } from '../sky/look';
import { bits } from '../sky/progress';
import { islandGeometry, land } from '../sky/SkyIsles';
import type { AppLanguage, SavedGameState } from '../types/world';
import { IslandGround, type Paving } from '../world/Finish';
import { Leaves, type Crown } from '../world/Nature';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { machinesOf } from './content';
import { bridge, quarterNames, square, standsOf, type QuarterId } from './plan';
import { enterQuarter, facing, quarter, useQuarter } from './store';

export interface QuarterProps {
  rt: RefObject<WorldRuntimeState>;
  lang: AppLanguage;
  low: boolean;
  p: SavedGameState['pedagogical'];
  shadow: T.Texture;
}
const inner: Record<QuarterId, ComponentType<QuarterProps>> = {
  zientzia: lazy(() => import('./scenes/zientzia')),
  historia: lazy(() => import('./scenes/historia')),
  ku: lazy(() => import('./scenes/ku')),
  natura: lazy(() => import('./scenes/natura')),
  doinu: lazy(() => import('./scenes/doinu')),
  french: lazy(() => import('./scenes/french')),
};
const style: Record<QuarterId, { floor: Paving; plank: string; rail: string; post: string; lamp: string; ground: string }> = {
  zientzia: { floor: 'tech', plank: '#3c5878', rail: '#22b8e0', post: '#dfe8f0', lamp: '#7fe6ff', ground: '#0f2036' },
  historia: { floor: 'flags', plank: '#a9743f', rail: '#7a4a24', post: '#e9cf9f', lamp: '#ffcf6b', ground: '#c9a878' },
  ku: { floor: 'marble', plank: '#d9e6f5', rail: '#2f6fb5', post: '#ffffff', lamp: '#ffd23e', ground: '#cfe0f0' },
  natura: { floor: 'meadow', plank: '#a9743f', rail: '#6f4a2c', post: '#8a5f36', lamp: '#ffe08a', ground: '#7fae58' },
  french: { floor: 'terrazzo', plank: '#c9b48f', rail: '#3f6fe0', post: '#f4efe4', lamp: '#ffd98a', ground: '#d8d0c0' },
  doinu: { floor: 'parquet', plank: '#a8623a', rail: '#e8b93c', post: '#5a2b4a', lamp: '#ffd08a', ground: '#7a4a3a' },
};

/** Things appear one after another, so that arriving does not stall the game. */
export function useStagger(total: number) {
  const [n, setN] = useState(1);
  useEffect(() => {
    if (n >= total) return;
    const id = window.setTimeout(() => setN(n + 1), 45);
    return () => clearTimeout(id);
  }, [n, total]);
  return n;
}
/** The machines of a quarter, each looking to the middle of the square. */
export function Machines({ id, scenes, rt, lang, p, tags, flat }: QuarterProps & { id: QuarterId; scenes: ((p: SceneProps) => React.ReactNode)[]; tags?: string[]; flat?: number[] }) {
  const view = useQuarter(),
    { key, list } = machinesOf[id]!,
    shown = useStagger(scenes.length),
    hue = isleLook[id].hue;
  return (
    <>
      {scenes.map((Scene, i) => {
        if(i >= shown && view.open !== i) return null;
        const s = standsOf[id][i],
          e = list[i],
          open = view.open === i,
          solved = p.sky.exhibits[`${key}.${e.id}`] ?? 0,
          big = s.r > 4;
        return (
          <group key={e.id} position={[s.x, 0, s.z]} rotation-y={facing(id, i)}>
            <Stand r={s.r} color={hue} solved={solved} flat={!!flat?.includes(i)} />
            <Quiet.Provider value={!open}>
              <Scene v={view.dials[i] ?? e.dials.map((d) => d.start)} run={view.runs[i] ?? 0} lang={lang} rt={rt as React.RefObject<WorldRuntimeState>} open={open} />
            </Quiet.Provider>
            {view.open === null && (
              <>
                <Label text={e.name[lang]} bg={bits(solved) === 3 ? '#c98a12' : hue} size={big ? 1.15 : 0.8} position={[0, big ? 10.4 : 6.5, 0]} />
                {tags && <Label text={tags[i]} bg="#17324b" size={big ? 0.75 : 0.56} position={[0, big ? 9.4 : 5.8, 0]} />}
              </>
            )}
          </group>
        );
      })}
    </>
  );
}
/** Marks the stand within reach. */
function Reach({ id, near }: { id: QuarterId; near: string | null }) {
  const open = useQuarter().open;
  const i = near?.startsWith('quarter_' + id) ? +near.split('_')[2] : -1;
  if (i < 0 || open !== null || id === 'natura') return null;
  const s = standsOf[id][i];
  return (
    <group position={[s.x, 0, s.z]} rotation-y={facing(id, i)}>
      <Goal x={0} z={s.r + 1.9} r={0.95} strong />
    </group>
  );
}
function Bridge({ id, lang }: { id: QuarterId; lang: AppLanguage }) {
  const c = style[id],
    from = -20.6,
    to = square.z + square.r - 1,
    long = from - to,
    n = Math.round(long / 0.62);
  return (
    <group>
      <Many is="brick" n={n} c={c.plank} f="matt" at={(i, o, tint) => {
        const z = from - (i + 0.5) * (long / n);
        o.position.set(0, -0.09, z);
        o.scale.set(bridge.half * 2 + 0.5, 0.2, (long / n) * 0.93);
        tint.setScalar(0.86 + ((i * 37) % 9) * 0.03);
      }} />
      {[-1, 1].map((s) => (
        <group key={s} position-x={s * (bridge.half + 0.12)}>
          <P c={c.rail} s={[0.16, 0.14, long]} position={[0, 1.12, (from + to) / 2]} />
          <P c={c.rail} s={[0.1, 0.08, long]} position={[0, 0.62, (from + to) / 2]} />
          <P c={c.post} s={[0.42, 0.5, long]} position={[0, -0.36, (from + to) / 2]} f="matt" />
        </group>
      ))}
      <Many is="rod" n={18} c={c.post} at={(i, o) => {
        o.position.set((i % 2 ? 1 : -1) * (bridge.half + 0.12), 0.55, from - 0.6 - Math.floor(i / 2) * ((long - 1.2) / 8));
        o.scale.set(0.24, 1.35, 0.24);
      }} />
      <Many n={18} c={c.lamp} f="glow" at={(i, o) => {
        o.position.set((i % 2 ? 1 : -1) * (bridge.half + 0.12), 1.36, from - 0.6 - Math.floor(i / 2) * ((long - 1.2) / 8));
        o.scale.setScalar(0.3);
      }} />
      {/* The gate, with the name on both sides */}
      <group position={[0, 0, from + 0.1]}>
        {[-1, 1].map((s) => (
          <group key={s} position-x={s * 3.75}>
            <P is="rod" c={c.post} f="matt" s={[0.95, 6.2, 0.95]} position-y={3.1} />
            <P is="rod" c={c.rail} s={[1.25, 0.35, 1.25]} position-y={0.2} />
            <P is="rod" c={c.rail} s={[1.25, 0.35, 1.25]} position-y={6.1} />
            <P is="ball" c={c.lamp} f="glow" s={0.85} position-y={6.75} />
          </group>
        ))}
        <P c={c.rail} s={[8.2, 1.55, 0.5]} position-y={5.15} />
        <Plate text={quarterNames[id][lang]} w={7.4} h={1.2} bg="#17324b" position={[0, 5.15, 0.27]} />
        <Plate text={quarterNames[id][lang]} w={7.4} h={1.2} bg="#17324b" position={[0, 5.15, -0.27]} rotation-y={Math.PI} />
      </group>
    </group>
  );
}
/** The second square: its rock, its trees and whatever is made there. */
function Ground({ id, low }: { id: QuarterId; low: boolean }) {
  const look = isleLook[id],
    c = style[id];
  const rock = useMemo(() => islandGeometry(look, id.length * 5 + 2, 0.7), [look, id]);
  useEffect(() => () => rock.dispose(), [rock]);
  const { crowns, trunks } = useMemo(() => {
    const r = seeded(id.length * 53 + 11),
      crowns: Crown[] = [],
      trunks: [number, number, number][] = [];
    for (let k = 0; k < 26; k++) {
      const a = (k / 26) * Math.PI * 2 + r() * 0.1,
        d = 27.4 + r() * 1.5,
        s = 0.95 + r() * 0.7,
        x = Math.sin(a) * d,
        z = Math.cos(a) * d;
      // Nothing grows on the way in.
      if (z > 0 && Math.abs(x) < 6.5) continue;
      trunks.push([x, z, s]);
      crowns.push({ x, y: 3.7 * s, z, r: 2.05 * s, h: 1.9 * s, leaves: 60, tones: look.leaf });
      crowns.push({ x: Math.sin(a + 0.12) * 27, y: 0.45, z: Math.cos(a + 0.12) * 27, r: 0.85, h: 0.65, leaves: 16, tones: look.leaf });
    }
    return { crowns, trunks };
  }, [id, look]);
  return (
    <group position={[square.x, 0, square.z]}>
      <mesh geometry={rock} material={land} scale={30} position-y={-0.12} receiveShadow dispose={null} />
      <IslandGround kind={c.floor} r={26} y={0.012} />
      <mesh position-y={0.05} rotation-x={Math.PI / 2} material={paint(c.post, 'matt')} receiveShadow>
        <torusGeometry args={[26, 0.2, 8, 110]} />
      </mesh>
      <Many is="rod" n={trunks.length} c="#6f4a2c" f="matt" at={(i, o) => {
        const [x, z, s] = trunks[i];
        o.position.set(x, 1.5 * s, z);
        o.scale.set(0.5 * s, 3.1 * s, 0.5 * s);
      }} />
      <Leaves list={crowns} density={low ? 0.45 : 0.9} />
    </group>
  );
}
export function Quarter({ id, near, ...rest }: QuarterProps & { id: QuarterId; near: string | null }) {
  // Before the first frame, so that the stands find their dials.
  useMemo(() => enterQuarter(id), [id]);
  const [awake, setAwake] = useState(false);
  const on = useRef(false);
  useFrame(() => {
    const z = rest.rt.current!.playerPos.z,
      want = quarter().browsing || quarter().open !== null || (on.current ? z < 2 : z < -6);
    if (want !== on.current) setAwake((on.current = want));
  });
  const Inner = inner[id];
  return (
    <group name={'quarter-' + id}>
      <Bridge id={id} lang={rest.lang} />
      <Ground id={id} low={rest.low} />
      {awake && (
        <Suspense fallback={null}>
          <Inner {...rest} />
        </Suspense>
      )}
      <Reach id={id} near={near} />
    </group>
  );
}

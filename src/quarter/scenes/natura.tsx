import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Label } from '../../grand/Kit';
import { Bar, Many, Move, P, paint, Quiet, type SceneProps } from '../../saber/parts';
import { Stand } from '../../saber/Stand';
import { canCook, crops, dishes, grow, heap, milpa, stageOf, type CropId, type Plot } from '../logic/natura';
import { useNow } from '../Garden';
import { heapAt, shedAt } from '../content';
import { Smoke } from '../parts';
import { standsOf } from '../plan';
import { facing, useQuarter } from '../store';
import { useStagger, type QuarterProps } from '../Quarter';

const bed = { w: 5, d: 3.6 };
const soils = ['#8a5f3a', '#6b4527', '#4f321c'];
const spots = Array.from({ length: 8 }, (_, i) => [-1.75 + (i % 4) * 1.17, -0.8 + Math.floor(i / 4) * 1.6] as const);
type Tuft = (i: number, o: T.Object3D, tint: T.Color, t: number) => void;
/** A row of plants of one kind at one moment of its life. */
function Plants({ crop, g }: { crop: CropId; g: number }) {
  const s = Math.min(1, 0.12 + g * 0.95),
    stage = stageOf(g),
    fruit = Math.max(0, (g - 0.7) / 0.3);
  const c = crops[crop];
  const tall = { letxuga: 0.45, marrubia: 0.4, azenarioa: 0.75, babarruna: 1.7, piperra: 0.95, tomatea: 1.55, artoa: 2.3, kalabaza: 0.45 }[crop] * s;
  const green = { letxuga: '#8fd04f', marrubia: '#4f9a3a', azenarioa: '#5fae3f', babarruna: '#5aa040', piperra: '#3f8a35', tomatea: '#4f8f3a', artoa: '#6fae3f', kalabaza: '#3f8f3a' }[crop];
  const leaf: Tuft = (i, o, tint, t) => {
    const [x, z] = spots[Math.floor(i / 9)],
      k = i % 9,
      a = k * 2.4 + i,
      sway = Math.sin(t * 1.4 + x + z * 2) * 0.04 * tall;
    tint.setScalar(0.82 + (k % 3) * 0.12);
    if (crop === 'letxuga') {
      o.position.set(x + Math.cos(a) * 0.22 * s, 0.2 + 0.16 * s + (k % 3) * 0.05 * s, z + Math.sin(a) * 0.22 * s);
      o.scale.set(0.42 * s, 0.34 * s, 0.42 * s);
    } else if (crop === 'kalabaza' || crop === 'marrubia') {
      const r = crop === 'kalabaza' ? 0.55 : 0.28;
      o.position.set(x + Math.cos(a) * r * s, 0.18 + (0.2 + (k % 3) * 0.08) * s, z + Math.sin(a) * r * s);
      o.scale.set(r * 0.95 * s, 0.07 * s + 0.02, r * 0.95 * s);
      o.rotation.set(0.25 * Math.sin(a), a, 0.2);
    } else {
      const y = (k / 8) * tall;
      const r = (crop === 'artoa' ? 0.34 : crop === 'azenarioa' ? 0.2 + (k / 8) * 0.15 : 0.27) * s;
      o.position.set(x + Math.cos(a) * r + sway * (k / 8) * 2, 0.16 + y * 0.95 + 0.05, z + Math.sin(a) * r);
      if (crop === 'artoa') (o.scale.set(0.66 * s, 0.05, 0.13), (o.rotation.y = -a), (o.rotation.z = 0.5));
      else if (crop === 'azenarioa') (o.scale.set(0.09, 0.44 * s, 0.09), (o.rotation.z = -Math.cos(a) * 0.5), (o.rotation.x = Math.sin(a) * 0.5));
      else (o.scale.set(0.36 * s, 0.16 * s, 0.3 * s), (o.rotation.y = -a), (o.rotation.z = 0.35));
    }
  };
  const stem = crop !== 'letxuga' && crop !== 'marrubia' && crop !== 'kalabaza' && crop !== 'azenarioa';
  const count = { letxuga: 0, marrubia: 3, azenarioa: 1, babarruna: 3, piperra: 3, tomatea: 3, artoa: 1, kalabaza: 1 }[crop];
  const only = crop === 'kalabaza' ? 4 : 8;
  return (
    <>
      <Many n={72} c={green} f="matt" tick={stem} at={leaf} />
      {stem && (
        <Many is="rod" n={8} c={crop === 'artoa' ? '#7fae4a' : '#5f8a3a'} f="matt" at={(i, o) => {
          const [x, z] = spots[i];
          o.position.set(x, 0.16 + tall / 2, z);
          o.scale.set(0.07, tall, 0.07);
        }} />
      )}
      {(crop === 'tomatea' || crop === 'babarruna') && g > 0.1 && (
        <Many is="rod" n={8} c="#c9a56a" f="matt" at={(i, o) => {
          const [x, z] = spots[i];
          o.position.set(x + 0.1, 1.05, z - 0.05);
          o.scale.set(0.055, 1.9, 0.055);
        }} />
      )}
      {stage === 3 && fruit < 0.6 && crop !== 'letxuga' && crop !== 'azenarioa' && (
        <Many n={16} c={crop === 'kalabaza' || crop === 'tomatea' ? '#ffd23e' : crop === 'babarruna' ? '#c79ae0' : '#ffffff'} at={(i, o) => {
          const [x, z] = spots[i >> 1],
            a = i * 2.1;
          o.position.set(x + Math.cos(a) * 0.3, 0.3 + tall * (0.55 + (i % 2) * 0.3), z + Math.sin(a) * 0.3);
          o.scale.set(0.16, 0.1, 0.16);
        }} />
      )}
      {count > 0 && fruit > 0.35 && (
        <Many is={crop === 'azenarioa' ? 'cone' : 'ball'} n={only * count} c={c.color} at={(i, o, tint) => {
          const n = Math.floor(i / count),
            [x, z] = spots[crop === 'kalabaza' ? n * 2 : n],
            a = i * 2.3,
            f = Math.min(1, fruit);
          tint.setScalar(0.92 + (i % 3) * 0.05);
          if (crop === 'kalabaza') (o.position.set(x + 0.25, 0.16 + 0.3 * f, z + 0.35), o.scale.set(0.85 * f, 0.62 * f, 0.85 * f));
          else if (crop === 'azenarioa') (o.position.set(x, 0.12, z), (o.rotation.x = Math.PI), o.scale.set(0.26 * f, 0.4, 0.26 * f));
          else if (crop === 'artoa') (o.position.set(x + 0.17, tall * 0.6, z + 0.12), (o.rotation.z = -0.35), o.scale.set(0.2 * f, 0.56 * f, 0.2 * f));
          else {
            o.position.set(x + Math.cos(a) * 0.3, 0.2 + tall * (0.35 + (i % count) * 0.2), z + Math.sin(a) * 0.3);
            const d = { tomatea: [0.3, 0.27, 0.3], piperra: [0.13, 0.32, 0.13], babarruna: [0.09, 0.36, 0.09], marrubia: [0.17, 0.2, 0.17] }[crop as 'tomatea']!;
            o.scale.set(d[0] * f, d[1] * f, d[2] * f);
          }
        }} />
      )}
    </>
  );
}
function Bed({ i, plot, lang, friends, near, work }: { i: number; plot: Plot; lang: QuarterProps['lang']; friends: boolean; near: boolean; work: boolean }) {
  const s = standsOf.natura[i],
    wet = plot.water > 66 ? 2 : plot.water > 15 ? 1 : 0,
    weeds = Math.round(plot.weeds / 7);
  const alert = !plot.crop ? null : plot.grown >= 1 ? ['✓', '#c98a12'] : plot.water <= 5 ? ['💧', '#2f8fe6'] : plot.bug === 1 ? ['🐛', '#b3261e'] : plot.weeds > 50 ? ['🌿', '#5f7f35'] : null;
  return (
    <group position={[s.x, 0, s.z]}>
      {[[0, bed.d / 2, bed.w + 0.2, 0.18], [0, -bed.d / 2, bed.w + 0.2, 0.18], [bed.w / 2, 0, 0.18, bed.d], [-bed.w / 2, 0, 0.18, bed.d]].map(([x, z, w, d], k) => (
        <P key={k} c={near ? '#ffd23e' : '#a9743f'} f={near ? 'glow' : 'matt'} s={[w, 0.3, d]} position={[x, 0.13, z]} />
      ))}
      <P c={soils[wet]} f="matt" s={[bed.w - 0.1, 0.24, bed.d - 0.1]} position-y={0.06} />
      <Many is="rod" n={2} c={soils[wet]} f="matt" at={(k, o) => (o.position.set(0, 0.13, -0.8 + k * 1.6), (o.rotation.z = Math.PI / 2), o.scale.set(0.3, bed.w - 0.4, 0.9))} />
      {plot.crop && <Plants crop={plot.crop} g={plot.grown} />}
      {weeds > 0 && (
        <Many is="cone" n={weeds * 3} c="#7d9a35" f="matt" at={(k, o) => {
          const a = Math.floor(k / 3);
          o.position.set(((a * 47) % 100) / 100 * 4.4 - 2.2, 0.32, ((a * 71) % 100) / 100 * 3 - 1.5);
          o.rotation.set(((k % 3) - 1) * 0.35, k, ((k * 7) % 3 - 1) * 0.3);
          o.scale.set(0.09, 0.5, 0.05);
        }} />
      )}
      {plot.bug === 1 && (
        <Many n={14} c="#a3d24a" tick at={(k, o, _, t) => {
          const [x, z] = spots[k % 8];
          o.position.set(x + Math.sin(k * 3 + t * 0.4) * 0.22, 0.5 + (k % 4) * 0.13, z + Math.cos(k * 2 + t * 0.4) * 0.22);
          o.scale.setScalar(0.08);
        }} />
      )}
      {plot.bug === 2 && plot.grown < 1 && <Ladybird />}
      {!work && alert && <Label text={alert[0]} bg={alert[1]} size={0.8} position={[0, 3, 0]} />}
      {!work && near && <Label text={plot.crop ? `${crops[plot.crop].name[lang]} · ${Math.floor(plot.grown * 100)} %` : { es: 'Huerta libre', eu: 'Baratze librea', en: 'Empty bed' }[lang]} bg="#2f7a35" size={0.6} position={[0, 3.9, 0]} />}
      {friends && !work && <Label text="♥" bg="#e4488f" size={0.42} position={[1.9, 2.3, 0]} />}
    </group>
  );
}
function Ladybird() {
  const g = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.5;
    g.current!.position.set(Math.sin(t) * 1.7, 0.75 + Math.sin(t * 3) * 0.2, Math.cos(t * 1.3) * 1);
    g.current!.rotation.y = t + Math.PI / 2;
  });
  return (
    <group ref={g} scale={0.32}>
      <P is="ball" c="#e8322f" s={[1, 0.7, 1.1]} />
      <P is="ball" c="#17202c" s={0.5} position={[0, 0, 0.55]} />
      {[[-0.25, 0.1], [0.25, 0.1], [-0.2, -0.3], [0.2, -0.3]].map(([x, z]) => (
        <P key={x + '' + z} is="ball" c="#17202c" s={0.2} position={[x, 0.29, z]} />
      ))}
    </group>
  );
}
function Heap({ v: [green, brown, water, turns] }: SceneProps) {
  const h = heap(green, brown, water, turns);
  return (
    <group position-y={0.3}>
      {[-1, 1].map((s) => [0, 1, 2, 3].map((k) => <P key={s + '' + k} c="#8a5f36" f="matt" s={[0.12, 0.34, 2.6]} position={[s * 1.45, 0.25 + k * 0.42, 0]} />))}
      {[0, 1, 2, 3].map((k) => (
        <P key={k} c="#7a5230" f="matt" s={[3, 0.34, 0.12]} position={[0, 0.25 + k * 0.42, -1.3]} />
      ))}
      <Many n={green * 7 + brown * 7} c="#ffffff" f="matt" at={(i, o, tint) => {
        const isGreen = turns ? i % (green + brown) < green : i < green * 7,
          y = i / (7 * 16);
        tint.set(isGreen ? ['#7fae3a', '#e0862f', '#b8c94a'][i % 3] : ['#8a5a2c', '#a9743f', '#6b4527'][i % 3]);
        o.position.set(Math.sin(i * 2.4) * 1.1 * (1 - y * 0.6), 0.15 + y * 2.3, Math.cos(i * 1.9) * 0.95 * (1 - y * 0.5));
        o.scale.set(0.42, 0.22, 0.42);
        o.rotation.set(i, i * 2, 0);
      }} />
      {h.heat > 30 && <Smoke at={[0, 1.6, 0]} n={Math.round((h.heat - 25) / 3)} c="#ffffff" rise={2} size={0.32} />}
      {water > 7 && <P is="rod" c="#4f7f9f" f="glass" s={[3.4, 0.06, 3]} position={[0, 0.03, 0.2]} />}
      <group position={[1.9, 0, 0.9]}>
        <P is="rod" c="#f4f7fa" f="glass" s={[0.22, 2.4, 0.22]} position-y={1.35} />
        <Move s={[1, Math.max(0.05, h.heat / 65), 1]}><P is="rod" c="#e8322f" f="glow" s={[0.12, 2.2, 0.12]} position-y={1.2} /></Move>
        <P is="ball" c="#e8322f" f="glow" s={0.34} position-y={0.16} />
      </group>
      <Label text={h.heat + '°'} bg={h.heat >= 60 ? '#c2410c' : h.heat > 40 ? '#c98a12' : '#59606a'} size={0.7} position={[0, 4, 0]} />
      {h.smell && <Label text="🤢" bg="#7f8a35" size={0.6} position={[-1.4, 3.4, 0]} />}
    </group>
  );
}
function Shed({ ready }: { ready: boolean }) {
  return (
    <group>
      <P c="#fffaf0" f="matt" s={[4, 2.5, 3]} position={[0, 1.25, -0.6]} />
      <mesh position={[0, 3.3, -0.6]} rotation-y={Math.PI / 4} scale={[3.3, 1.7, 2.7]} material={paint('#a83f2f', 'matt')} castShadow>
        <coneGeometry args={[1, 1, 4]} />
      </mesh>
      {[-1.6, -0.55, 0.55, 1.6].map((x) => (
        <P key={x} c="#5b3a22" f="matt" s={[0.16, 2.5, 0.08]} position={[x, 1.25, 0.92]} />
      ))}
      <P c="#6b4426" f="matt" s={[0.95, 1.8, 0.1]} position={[-1.05, 0.9, 0.93]} />
      <P c="#ffe2a0" f="glow" s={[0.8, 0.75, 0.08]} position={[1.05, 1.5, 0.93]} />
      <P is="rod" c="#7a6a5c" f="matt" s={[0.55, 1.6, 0.55]} position={[1.1, 3.6, -0.9]} />
      <Smoke at={[1.1, 4.4, -0.9]} n={9} c="#e6e8ea" rise={2} size={0.35} speed={0.25} />
      <P c="#96683c" f="matt" s={[2.6, 0.8, 0.8]} position={[0.2, 0.4, 2]} />
      {[['#e23b2a', -0.7], ['#ef8a1d', -0.1], ['#7fc24a', 0.5], ['#f2c230', 1]].map(([c, x]) => (
        <P key={c} is="ball" c={c as string} s={0.42} position={[x as number, 1, 2]} />
      ))}
      {ready && <Label text="🍲" bg="#c98a12" size={1} position={[0, 5.2, 0]} />}
    </group>
  );
}
export default function Gardens({ rt, lang, p }: QuarterProps) {
  const view = useQuarter(),
    now = useNow(1500),
    shown = useStagger(14),
    g = p.quarters.garden,
    plots = useMemo(() => g.plots.map((o, i) => grow(o, now, milpa(g.plots, i))), [g.plots, now]);
  const [heapSpot, shedSpot] = [standsOf.natura[heapAt], standsOf.natura[shedAt]];
  const at = rt.current!.playerPos;
  const nearest = view.open === null ? plots.findIndex((_, i) => Math.abs(standsOf.natura[i].x - at.x) < 2.9 && Math.abs(standsOf.natura[i].z - at.z) < 2.7) : -1;
  const done = p.sky.exhibits['baratza.konposta'] ?? 0;
  return (
    <>
      {plots.slice(0, shown).map((plot, i) => (
        <Bed key={i} i={i} plot={plot} lang={lang} friends={milpa(g.plots, i)} near={nearest === i} work={view.open !== null} />
      ))}
      <group position={[heapSpot.x, 0, heapSpot.z]} rotation-y={facing('natura', heapAt)}>
        <Stand r={heapSpot.r} color="#3aa845" solved={done} flat />
        <Quiet.Provider value={view.open !== heapAt}>
          <Heap v={view.dials[heapAt] ?? [1, 1, 2, 0]} run={0} lang={lang} rt={rt as SceneProps['rt']} open={view.open === heapAt} />
        </Quiet.Provider>
        {view.open === null && <Label text={{ es: 'El compost', eu: 'Konposta', en: 'The compost' }[lang]} bg="#3aa845" size={0.8} position={[0, 4.4, 0]} />}
      </group>
      <group position={[shedSpot.x, 0, shedSpot.z]} rotation-y={facing('natura', shedAt)}>
        <Shed ready={dishes.some((d) => canCook(d, g.basket))} />
        {view.open === null && <Label text={{ es: 'La cocina de la huerta', eu: 'Baratzeko sukaldea', en: 'The garden kitchen' }[lang]} bg="#3aa845" size={0.8} position={[0, 6.2, 0]} />}
      </group>
      {/* Scarecrow, well and washing-line of flags */}
      <group position={[0, 0, standsOf.natura[0].z - 6]}>
        <P is="rod" c="#7a5230" s={[0.14, 3, 0.14]} position-y={1.5} />
        <P is="rod" c="#7a5230" s={[0.12, 2.6, 0.12]} rotation-z={Math.PI / 2} position-y={2.1} />
        <P c="#c9392b" f="matt" s={[1.1, 1.1, 0.4]} position-y={1.8} />
        <P is="ball" c="#e8c98a" f="matt" s={0.72} position-y={2.75} />
        <P is="rod" c="#17202c" f="matt" s={[0.95, 0.08, 0.95]} position-y={3.05} />
        <P is="rod" c="#17202c" f="matt" s={[0.6, 0.24, 0.6]} position-y={3.18} />
      </group>
      <Bar a={[-13, 3.2, standsOf.natura[0].z - 7]} b={[13, 3.2, standsOf.natura[0].z - 7]} w={0.04} c="#5b3a22" />
      <Many is="cone" n={18} c="#ffffff" f="matt" at={(i, o, tint) => {
        tint.set(['#e8412f', '#ffc93d', '#3aa845', '#2f8fe6'][i % 4]);
        o.position.set(-12.2 + i * 1.44, 2.9, standsOf.natura[0].z - 7);
        o.rotation.x = Math.PI;
        o.scale.set(0.55, 0.6, 0.05);
      }} />
    </>
  );
}

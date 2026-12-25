import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { say } from '../../grand/store';
import { Bar, Label, Many, Move, P, paint, Plate, Spin, useGlide, type SceneProps, type V3 } from '../../saber/parts';
import { cities, colours, here, number, sentence, sum, thing, time } from '../logic/french';
import { Machines, type QuarterProps } from '../Quarter';

const y0 = 0.3;
const blue = '#2f5fd0',
  red = '#e8414f',
  cream = '#fff8e8',
  iron = '#3a4256';
/** Says it aloud once the dials have been still for a moment. */
function useVoice(line: string, open: boolean) {
  const first = useRef(true);
  useEffect(() => {
    if (!open) return void (first.current = true);
    // Not on arrival, only after moving something.
    if (first.current) return void (first.current = false);
    const id = setTimeout(() => say(line, 'fr-FR'), 650);
    return () => clearTimeout(id);
  }, [line, open]);
}
function Horloge({ v: [h, m], open }: SceneProps) {
  const line = time(h, m);
  useVoice(line, open);
  const big = useGlide(((h % 12) + m / 60) * (Math.PI / 6), 7),
    small = useGlide(m * (Math.PI / 30), 7),
    a = useRef<T.Group>(null),
    b = useRef<T.Group>(null);
  useFrame(() => {
    a.current!.rotation.z = -big.current;
    b.current!.rotation.z = -small.current;
  });
  return (
    <group position-y={y0}>
      {/* An iron street clock, like the ones at the stations */}
      <P is="rod" c={iron} f="metal" s={[1.5, 0.3, 1.5]} position-y={0.15} />
      <P is="rod" c={iron} f="metal" s={[0.42, 1.7, 0.42]} position-y={1} />
      <group position={[0, 3, 0]}>
        <mesh rotation-x={Math.PI / 2} material={paint(iron, 'metal')} castShadow>
          <cylinderGeometry args={[1.62, 1.62, 0.6, 48]} />
        </mesh>
        <mesh position-z={0.31} material={paint(cream, 'flat')}>
          <circleGeometry args={[1.42, 48]} />
        </mesh>
        <mesh position-z={0.31} material={paint(h < 7 || h > 20 ? '#20386b' : '#ffd36b')}>
          <torusGeometry args={[1.5, 0.08, 10, 60]} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const t = (i * Math.PI) / 6;
          return <P key={i} c={iron} s={[i % 3 ? 0.06 : 0.12, i % 3 ? 0.18 : 0.3, 0.03]} position={[Math.sin(t) * 1.22, Math.cos(t) * 1.22, 0.33]} rotation-z={-t} />;
        })}
        <group ref={a} position-z={0.38}>
          <P c={iron} s={[0.15, 0.82, 0.05]} position-y={0.36} />
        </group>
        <group ref={b} position-z={0.43}>
          <P c={red} s={[0.09, 1.2, 0.05]} position-y={0.54} />
        </group>
        <P is="ball" c={iron} s={0.22} position-z={0.45} />
      </group>
      <P is="cone" c={iron} f="metal" s={[0.7, 0.8, 0.7]} position-y={5} />
      <Label text={line} bg={blue} size={0.62} position={[0, 6.1, 0]} />
    </group>
  );
}
function Thing({ kind, c }: { kind: number; c: string }) {
  if (kind === 0)
    return (
      <>
        <P is="ball" c={c} s={[0.86, 1, 0.86]} position-y={2.1} />
        <Bar a={[0, 0.2, 0]} b={[0, 1.6, 0]} w={0.025} c="#8b95a0" />
      </>
    );
  if (kind === 1)
    return (
      <>
        <Bar a={[0, 0, 0]} b={[0, 1.2, 0]} w={0.07} c="#3f8f3f" />
        {[0, 1, 2, 3, 4].map((i) => (
          <P key={i} is="ball" c={c} s={[0.38, 0.38, 0.14]} position={[Math.sin(i * 1.257) * 0.28, 1.35 + Math.cos(i * 1.257) * 0.28, 0]} />
        ))}
        <P is="ball" c="#ffcf3f" s={0.28} position={[0, 1.35, 0.06]} />
      </>
    );
  if (kind === 2)
    return (
      <>
        <P is="ball" c={c} f="matt" s={[0.5, 0.52, 0.86]} position={[0, 0.38, -0.1]} />
        <P is="ball" c={c} f="matt" s={0.48} position={[0, 0.78, 0.26]} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <P is="cone" c={c} f="matt" s={[0.17, 0.24, 0.12]} position={[s * 0.14, 1.03, 0.24]} />
            <P is="ball" c="#17324b" s={0.07} position={[s * 0.1, 0.82, 0.48]} />
            <P is="rod" c={c} f="matt" s={[0.12, 0.3, 0.12]} position={[s * 0.13, 0.14, 0.18]} />
          </group>
        ))}
        <Bar a={[0, 0.4, -0.5]} b={[0.14, 0.95, -0.62]} w={0.09} c={c} f="matt" />
      </>
    );
  if (kind === 3)
    return (
      <>
        <P is="brick" c={c} s={[0.72, 0.36, 1.2]} position-y={0.36} />
        <P is="brick" c={c} s={[0.62, 0.34, 0.66]} position={[0, 0.66, -0.05]} />
        <P c="#bfe3f5" s={[0.64, 0.22, 0.5]} position={[0, 0.68, -0.05]} />
        {[-1, 1].flatMap((x) => [-1, 1].map((z) => <P key={x + ',' + z} is="rod" c="#20262f" s={[0.3, 0.12, 0.3]} rotation-z={Math.PI / 2} position={[x * 0.36, 0.18, z * 0.38]} />))}
      </>
    );
  return (
    <>
      <P is="rod" c={c} f="matt" s={[1, 0.08, 1]} position-y={0.5} />
      <P is="rod" c={c} f="matt" s={[0.6, 0.62, 0.6]} position-y={0.82} />
      <P is="rod" c="#20262f" s={[0.63, 0.12, 0.63]} position-y={0.62} />
      <Bar a={[0, 0, 0]} b={[0, 0.5, 0]} w={0.08} c="#9b7448" />
    </>
  );
}
function Couleurs({ v: [t, c, n], open }: SceneProps) {
  const line = thing(t, c, n);
  useVoice(line, open);
  return (
    <group position-y={y0}>
      {/* A painter's cart */}
      <P c="#b98048" f="matt" s={[4.4, 0.24, 1.5]} position={[0, 0.86, 0]} />
      <P c={blue} s={[4.5, 0.4, 0.1]} position={[0, 0.62, 0.72]} />
      {[-1.6, 1.6].map((x) => (
        <group key={x} position={[x, 0.44, 0.82]}>
          <mesh material={paint(iron, 'metal')} castShadow>
            <torusGeometry args={[0.4, 0.07, 10, 28]} />
          </mesh>
          {[0, 1, 2].map((k) => (
            <P key={k} c={iron} s={[0.78, 0.05, 0.05]} rotation-z={(k * Math.PI) / 3} />
          ))}
        </group>
      ))}
      {[-2.1, 2.1].map((x) => (
        <P key={x} is="rod" c={cream} s={[0.09, 2.6, 0.09]} position={[x, 2.2, -0.62]} />
      ))}
      <Many is="box" n={9} c="#ffffff" f="matt" at={(i, o, tint) => {
        o.position.set((i - 4) * 0.5, 3.5, -0.35);
        o.scale.set(0.5, 0.08, 1);
        o.rotation.x = 0.35;
        tint.set(['#2f5fd0', '#fffdf6', '#e8414f'][i % 3]);
      }} />
      {Array.from({ length: n }, (_, i) => (
        <Move key={t + '-' + i} p={[(i - (n - 1) / 2) * 0.86, 0.98, 0.1]} from={[(i - (n - 1) / 2) * 0.86, 3, 0.1]} s={0.8}>
          <Thing kind={t} c={colours[c].hex} />
        </Move>
      ))}
      <Label text={line} bg={['#227a3c', '#c4242a', '#1f55b8', '#5a6b7c'][c]} size={0.62} position={[0, 4.6, 0]} />
    </group>
  );
}
function Nombres({ v: [tens, ones], open }: SceneProps) {
  const n = tens * 10 + ones,
    line = number(n);
  useVoice(line, open);
  // From 70 on, French counts in sixties and twenties: the blocks show how.
  const base = n >= 80 ? 80 : n >= 70 ? 60 : tens * 10,
    twenties = n >= 80 ? 4 : 0,
    rest = n - base;
  return (
    <group position-y={y0}>
      <P c="#8a5f36" f="matt" s={[4.8, 0.3, 2]} position={[0, 0.15, 0]} />
      <P c="#8a5f36" f="matt" s={[4.8, 3.2, 0.18]} position={[0, 1.7, -0.8]} />
      {/* Bars of twenty or of ten */}
      <Many is="brick" n={80} c="#ffffff" at={(i, o, tint) => {
        const on = i < base;
        const stack = twenties ? Math.floor(i / 20) : Math.floor(i / 10),
          k = twenties ? i % 20 : i % 10;
        o.position.set(twenties ? -2 + stack * 0.68 + (k % 2) * 0.27 : -2.1 + stack * 0.32, 0.42 + (twenties ? Math.floor(k / 2) : k) * 0.27, -0.2);
        o.scale.setScalar(on ? 0.25 : 0.0001);
        tint.set(twenties ? ['#2f5fd0', '#5f8fe8', '#2f5fd0', '#5f8fe8'][stack] : stack % 2 ? '#5f8fe8' : '#2f5fd0');
      }} />
      <Many n={20} c={red} at={(i, o) => {
        o.position.set(0.95 + (i % 5) * 0.29, 0.45 + Math.floor(i / 5) * 0.29, 0.1);
        o.scale.setScalar(i < rest ? 0.27 : 0.0001);
      }} />
      <Plate text={String(n)} w={1.7} h={1.05} bg="#17324b" fg="#ffe58a" position={[1.5, 2.55, -0.68]} />
      <Label text={sum(n)} bg="#7a4a12" size={0.55} position={[-0.9, 4, 0]} />
      <Label text={line} bg={blue} size={0.62} position={[0, 5, 0]} />
    </group>
  );
}
function Phrases({ v: [who, verb, when, no], open }: SceneProps) {
  const line = sentence(who, verb, when, no);
  useVoice(line, open);
  const many = who > 2 ? 2 : 1;
  return (
    <group position-y={y0}>
      {/* A little theatre that acts out the sentence */}
      <P c="#7a4a2c" f="matt" s={[5, 0.6, 2.4]} position={[0, 0.3, 0]} />
      <P c={when ? '#ffb07a' : '#a9d8f5'} f="matt" s={[4.8, 3.2, 0.1]} position={[0, 2.1, -1.05]} />
      <P is="ball" c={when ? '#ff8a4a' : '#ffd23e'} f="glow" s={[0.7, 0.7, 0.1]} position={[when ? -1.8 : 1.7, when ? 1.5 : 3.2, -0.98]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <P c="#b8283a" f="matt" s={[0.7, 3.4, 0.35]} position={[s * 2.4, 2.2, -0.5]} />
          <P c="#e8b93c" s={[0.8, 0.16, 0.45]} position={[s * 2.4, 1.7, -0.5]} />
        </group>
      ))}
      <P c="#b8283a" f="matt" s={[5.5, 0.6, 0.5]} position={[0, 3.95, -0.5]} />
      {Array.from({ length: many }, (_, i) => (
        <Move key={i} p={[-1.2 - i * 0.6, 0.6, 0.2 - i * 0.3]}>
          <P is="cone" c={[blue, '#2f9a4f', red, blue, '#2f9a4f', '#e8a21f'][who]} f="matt" s={[0.62, 1.15, 0.62]} position-y={0.58} />
          <P is="ball" c="#e3b48c" s={0.46} position-y={1.3} />
          <P is="ball" c={who === 2 ? '#8a4a1f' : '#3a2416'} f="matt" s={[0.5, 0.3, 0.5]} position={[0, 1.44, -0.05]} />
        </Move>
      ))}
      <group position={[1, 0.6, 0]}>
        {verb === 0 && (
          <group scale={0.62}>
            {[-1, 1].flatMap((x) => [-1, 1].map((z) => <Bar key={x + ',' + z} a={[x * 0.75, 0, z * 0.5]} b={[x * 0.16, 2.2, z * 0.12]} w={0.16} c="#8a6a4c" />))}
            <P c="#8a6a4c" s={[1.35, 0.14, 0.95]} position-y={0.8} />
            <P c="#8a6a4c" s={[0.7, 0.12, 0.55]} position-y={1.6} />
            <P is="cone" c="#8a6a4c" s={[0.42, 1.9, 0.42]} position-y={3.1} />
          </group>
        )}
        {verb === 1 && (
          <group position-y={0.45}>
            {[-0.6, 0.6].map((x) => (
              <mesh key={x} position-x={x} material={paint('#20262f', 'satin')}>
                <torusGeometry args={[0.4, 0.05, 8, 26]} />
              </mesh>
            ))}
            <Bar a={[-0.6, 0, 0]} b={[-0.2, 0.62, 0]} w={0.07} c={red} />
            <Bar a={[-0.2, 0.62, 0]} b={[0.45, 0.62, 0]} w={0.07} c={red} />
            <Bar a={[0.6, 0, 0]} b={[0.42, 0.85, 0]} w={0.07} c={red} />
            <Bar a={[-0.2, 0.6, 0]} b={[0, 0, 0]} w={0.07} c={red} />
            <Bar a={[0, 0, 0]} b={[0.45, 0.62, 0]} w={0.07} c={red} />
            <P c="#3a2416" s={[0.34, 0.08, 0.18]} position={[-0.22, 0.78, 0]} />
          </group>
        )}
        {verb === 2 && (
          <>
            <P c="#b98048" f="matt" s={[1.7, 0.7, 0.7]} position-y={0.35} />
            <P c="#3aa845" s={[1.9, 0.1, 1]} position={[0, 1.75, 0.1]} rotation-x={0.25} />
            {[-0.8, 0.8].map((x) => <P key={x} is="rod" c={cream} s={[0.07, 1.8, 0.07]} position={[x, 0.9, -0.2]} />)}
            {[-0.5, -0.15, 0.2, 0.55].map((x, i) => <P key={x} is="ball" c={['#e8412f', '#ffb52e', '#6ab23f', '#e8412f'][i]} s={0.3} position={[x, 0.82, 0.12]} />)}
          </>
        )}
        {verb === 3 && (
          <group position-y={0.65}>
            <P is="ball" c="#e0322c" s={[1.15, 1.05, 1.15]} />
            <Bar a={[0, 0.45, 0]} b={[0.08, 0.8, 0]} w={0.07} c="#6b4426" />
            <P is="ball" c="#4f9a3f" s={[0.4, 0.09, 0.2]} position={[0.26, 0.72, 0]} rotation-z={0.4} />
          </group>
        )}
        <Move s={no ? 1 : 0}>
          <group position={[0, 0.9, 0.75]}>
            <P c="#d3202c" s={[2.1, 0.17, 0.08]} rotation-z={0.7} />
            <P c="#d3202c" s={[2.1, 0.17, 0.08]} rotation-z={-0.7} />
          </group>
        </Move>
      </group>
      <Label text={line} bg={no ? '#b3261e' : when ? '#b0521a' : blue} size={0.62} position={[0, 5.3, 0]} />
    </group>
  );
}
/** Mainland France, drawn with few points. x is east, y is south. */
const coast: [number, number][] = [[0.25, -2.35], [1, -1.85], [1.75, -1.5], [2.3, -1.15], [2, -0.35], [1.75, 0.2], [1.85, 0.95], [2.05, 1.6], [1.35, 1.95], [0.65, 1.85], [0.45, 2.3], [-0.5, 2.15], [-1.4, 1.95], [-1.2, 0.9], [-1.15, 0.1], [-1.6, -0.35], [-2.5, -0.8], [-2.3, -1.15], [-1.35, -1.05], [-1.4, -1.6], [-0.9, -1.4], [-0.35, -1.75]];
function Voyage({ v: [x, y], open }: SceneProps) {
  const i = here(x, y),
    k = 1.55;
  const line = i < 0 ? 'Où vas-tu ?' : `Je suis à ${cities[i].name.replace('Le Mont', 'le Mont')}.`.replace('à le', 'au');
  useVoice(line, open);
  const land = useMemo(() => {
    const s = new T.Shape(coast.map(([a, b]) => new T.Vector2(a * k, -b * k)));
    return new T.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 });
  }, []);
  useEffect(() => () => land.dispose(), [land]);
  return (
    <group position-y={y0 + 0.02}>
      <P is="rod" c="#3aa0dc" s={[9.7, 0.1, 9.7]} position-y={0.03} />
      <mesh geometry={land} rotation-x={-Math.PI / 2} position-y={0.12} material={paint('#8fc46a', 'matt')} receiveShadow castShadow />
      {cities.map((c, n) => {
        const p: V3 = [c.at[0] * k, 0.48, c.at[1] * k],
          on = n === i;
        return (
          <group key={c.name} position={p}>
            <P is="rod" c={on ? '#ffd23e' : cream} f={on ? 'glow' : 'satin'} s={[0.8, 0.06, 0.8]} />
            {c.icon === 'tower' && (
              <>
                <P is="cone" c="#8a6a4c" s={[0.42, 1.3, 0.42]} position-y={0.65} />
                <P c="#8a6a4c" s={[0.36, 0.07, 0.36]} position-y={0.35} />
              </>
            )}
            {c.icon === 'port' && (
              <>
                <P is="ball" c={blue} s={[0.75, 0.26, 0.32]} position-y={0.16} />
                <P is="cone" c={cream} s={[0.4, 0.75, 0.08]} position={[0.06, 0.65, 0]} />
              </>
            )}
            {c.icon === 'peppers' && (
              <>
                <P c={cream} f="matt" s={[0.62, 0.45, 0.5]} position-y={0.24} />
                <P is="cone" c="#c2402f" f="matt" s={[0.95, 0.35, 0.8]} position-y={0.62} />
                {[-0.2, 0, 0.2].map((q) => <P key={q} is="cone" c="#d3202c" s={[0.09, 0.24, 0.09]} rotation-z={Math.PI} position={[q, 0.32, 0.29]} />)}
              </>
            )}
            {c.icon === 'mount' && (
              <>
                <P is="cone" c="#a9a08e" f="matt" s={[0.8, 0.5, 0.8]} position-y={0.25} />
                <P c="#d8cdb4" f="matt" s={[0.26, 0.4, 0.26]} position-y={0.55} />
                <P is="cone" c="#5b6b7c" s={[0.18, 0.6, 0.18]} position-y={0.98} />
              </>
            )}
            {c.icon === 'stork' && (
              <>
                {[-0.05, 0.05].map((q) => <P key={q} is="rod" c="#e8541f" s={[0.03, 0.5, 0.03]} position={[q, 0.25, 0]} />)}
                <P is="ball" c="#ffffff" s={[0.5, 0.28, 0.24]} position-y={0.6} />
                <P is="ball" c="#20262f" s={[0.24, 0.16, 0.25]} position={[-0.2, 0.6, 0]} />
                <Bar a={[0.2, 0.62, 0]} b={[0.3, 0.95, 0]} w={0.07} c="#ffffff" />
                <P is="cone" c="#e8541f" s={[0.06, 0.32, 0.06]} rotation-z={-1.7} position={[0.47, 0.95, 0]} />
              </>
            )}
            <Label text={c.name} bg={on ? '#b87a00' : '#17324b'} size={0.62} position={[0, 1.9, 0]} />
          </group>
        );
      })}
      {/* The balloon and its shadow */}
      <Move p={[x * k, 0, y * k]} k={3.5}>
        <P is="rod" c="#1d2b3a" f="glass" s={[0.6, 0.02, 0.6]} position-y={0.5} />
        <group position-y={i < 0 ? 2.3 : 1.75}>
          <Spin speed={0.3}>
            <P is="ball" c={red} s={[1.15, 1.3, 1.15]} position-y={1.25} />
            {[0, 1, 2, 3].map((q) => (
              <P key={q} is="ball" c={q % 2 ? cream : blue} s={[0.4, 1.31, 1.19]} position-y={1.25} rotation-y={(q * Math.PI) / 4} />
            ))}
          </Spin>
          <P c="#9b6a38" f="matt" s={[0.4, 0.3, 0.4]} position-y={0.15} />
          {[-0.16, 0.16].flatMap((a) => [-0.16, 0.16].map((b) => <Bar key={a + ',' + b} a={[a, 0.3, b]} b={[a * 1.9, 0.8, b * 1.9]} w={0.02} c="#6b4426" />))}
        </group>
      </Move>
      {/* Compass */}
      <group position={[3.9, 0.12, 2]}>
        {(['N', 'E', 'S', 'O'] as const).map((t, q) => (
          <group key={t} rotation-y={(-q * Math.PI) / 2}>
            <P is="cone" c={q ? cream : red} s={[0.22, 0.6, 0.05]} rotation-x={-Math.PI / 2} position={[0, 0.03, -0.35]} />
          </group>
        ))}
      </group>
      <Label text={line} bg={i < 0 ? '#17324b' : blue} size={0.95} position={[0, 6.6, 0]} />
      {i >= 0 && <Label text={cities[i].fr} bg="#7a4a12" size={0.75} position={[0, 5.4, 0]} />}
    </group>
  );
}
export default function Mots(props: QuarterProps) {
  return <Machines id="french" scenes={[Horloge, Couleurs, Nombres, Phrases, Voyage]} {...props} />;
}

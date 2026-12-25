import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Model } from '../../grand/Kit';
import { Bar, Label, Many, Move, P, paint, Plate, useGlide, type SceneProps, type V3 } from '../../saber/parts';
import { Neighbour } from '../../world/NPCMesh';
import { binary, century, events, flows, forge, harvest, lever, press, sixty, slope, trip, witnesses } from '../logic/historia';
import { Flow, Smoke, Turn } from '../parts';
import { standsOf } from '../plan';
import { facing, fromStand } from '../store';
import { Machines, useStagger, type QuarterProps } from '../Quarter';

const y0 = 0.3;
const roofOf = (c: string, s: V3, p: V3, r = 4) => (
  <mesh position={p} rotation-y={Math.PI / r} scale={s} material={paint(c, 'matt')} castShadow>
    <coneGeometry args={[0.71, 1, r]} />
  </mesh>
);
function Granero({ v: [people, sown] }: SceneProps) {
  const h = harvest(people, sown),
    eat = 10 - sown;
  return (
    <group position-y={y0}>
      {/* The field */}
      <P c="#7a5230" f="matt" s={[2.7, 0.16, 2.2]} position={[0.9, 0.08, 0.2]} />
      {Array.from({ length: h.next }, (_, i) => (
        <Move key={i} p={[-0.3 + (i % 10) * 0.265, 0.5, -0.65 + Math.floor(i / 10) * 0.42]} from={[-0.3 + (i % 10) * 0.265, -0.4, -0.65 + Math.floor(i / 10) * 0.42]}>
          <P is="rod" c="#d9a92f" s={[0.035, 0.8, 0.035]} />
          <P is="ball" c="#f0c23f" s={[0.11, 0.3, 0.11]} position-y={0.45} />
        </Move>
      ))}
      {/* What is left to eat, and who eats it */}
      {Array.from({ length: eat }, (_, i) => (
        <Move key={i} p={[-1.9 + (i % 3) * 0.48, 0.25 + Math.floor(i / 6) * 0.45, -1 + (Math.floor(i / 3) % 2) * 0.5]} from={[0, 1.5, 0]}>
          <P is="ball" c="#d8b680" f="matt" s={[0.46, 0.5, 0.42]} />
          <P is="rod" c="#a5793f" s={[0.16, 0.14, 0.16]} position-y={0.28} />
        </Move>
      ))}
      {Array.from({ length: people }, (_, i) => (
        <group key={i} position={[-2 + (i % 5) * 0.42, 0, 0.75 + Math.floor(i / 5) * 0.5]}>
          <P is="cone" c={i < eat ? ['#b5713f', '#7f9a4a', '#c79a4a'][i % 3] : '#8b8f96'} f="matt" s={[0.36, 0.7, 0.36]} position-y={0.35} />
          <P is="ball" c="#b98058" s={0.24} position-y={0.78} />
        </group>
      ))}
      <Label text={`🌾 ${h.next}`} bg="#b87a00" size={0.62} position={[1, 2.6, 0]} />
      <Label text={`${Math.min(eat, people)} / ${people}`} bg={h.fed ? '#2f8a4f' : '#b3261e'} size={0.62} position={[-1.4, 2.6, 0]} />
    </group>
  );
}
function Wedge({ flat, ...rest }: { flat?: boolean; position: V3 }) {
  return (
    <group {...rest}>
      <mesh rotation-z={flat ? Math.PI / 4 : Math.PI} material={paint('#6b4426', 'matt')}>
        <coneGeometry args={[flat ? 0.15 : 0.1, flat ? 0.24 : 0.42, 3]} />
      </mesh>
    </group>
  );
}
function Tablilla({ v: [s, tens, ones] }: SceneProps) {
  return (
    <group position-y={y0}>
      <P c="#7a5230" f="matt" s={[3.2, 0.7, 1.4]} position={[0, 0.35, 0]} />
      <group position={[0, 2.25, 0]} rotation-x={-0.16}>
        <P is="brick" c="#c99a63" f="matt" s={[4, 2.9, 0.5]} />
        <P c="#a97c4a" f="matt" s={[0.05, 2.5, 0.03]} position={[-0.55, 0, 0.26]} />
        {Array.from({ length: s }, (_, i) => (
          <Wedge key={i} position={[-1.55 + (i % 3) * 0.34, 0.55 - Math.floor(i / 3) * 0.6, 0.27]} />
        ))}
        {Array.from({ length: tens }, (_, i) => (
          <Wedge key={'t' + i} flat position={[-0.2 + (i % 3) * 0.32, 0.55 - Math.floor(i / 3) * 0.55, 0.27]} />
        ))}
        {Array.from({ length: ones }, (_, i) => (
          <Wedge key={'o' + i} position={[0.95 + (i % 3) * 0.32, 0.75 - Math.floor(i / 3) * 0.6, 0.27]} />
        ))}
      </group>
      <Label text={`${s}×60 + ${tens}×10 + ${ones} = ${sixty(s, tens, ones)}`} bg="#8a4d12" size={0.56} position={[0, 4.6, 0]} />
    </group>
  );
}
function Palanca({ v: [stone, mine, its] }: SceneProps) {
  const up = lever(stone, mine, its),
    k = 0.34,
    tilt = useGlide(up ? -1 : 1, 3),
    g = useRef<T.Group>(null);
  const L = mine * k,
    R = its * k,
    h = 0.8,
    size = 0.7 + stone / 420;
  useFrame(() => void (g.current!.rotation.z = -tilt.current * Math.min(0.34, Math.asin(Math.min(1, h / Math.max(L, R)))) * -1));
  return (
    <group position={[Math.min(0.9, (L - R) / 2), y0, 0.1]}>
      <mesh position-y={h / 2} material={paint('#8f959c', 'matt')} castShadow>
        <coneGeometry args={[0.42, h, 5]} />
      </mesh>
      <group position-y={h} ref={g}>
        <P is="rod" c="#96683c" f="matt" s={[0.16, L + R + 0.3, 0.16]} rotation-z={Math.PI / 2} position={[(R - L) / 2, 0.08, 0]} />
        <P is="ball" c="#a9a39a" f="matt" s={[size, size * 0.85, size]} position={[R, 0.1 + size * 0.4, 0]} />
        <group position={[-L, 0.16, 0]}>
          <P is="cone" c="#f4f1e8" f="matt" s={[0.5, 0.85, 0.5]} position-y={0.42} />
          <P is="ball" c="#d9a57c" s={0.32} position-y={0.95} />
        </group>
        {Array.from({ length: mine + its + 1 }, (_, i) => (
          <P key={i} c={i <= mine ? '#ffd23e' : '#e8412f'} s={[0.05, 0.2, 0.2]} position={[-L + i * k, 0.08, 0]} />
        ))}
      </group>
      <Label text={`50 × ${mine} = ${50 * mine}`} bg="#1c6fb8" size={0.52} position={[-1.3, 3.4, 0]} />
      <Label text={`${stone} × ${its} = ${stone * its}`} bg={up ? '#2f8a4f' : '#b3261e'} size={0.52} position={[1.3, 3.4, 0]} />
    </group>
  );
}
function Acueducto({ v: [drop, km] }: SceneProps) {
  const s = slope(drop, km),
    ok = flows(s),
    tall = 1.2 + Math.min(1.6, s / 70),
    low = 1;
  const top = (x: number) => tall + ((x + 2) / 4) * (low - tall);
  return (
    <group position-y={y0}>
      {[-2, -1, 0, 1, 2].map((x) => (
        <Move key={x} s={[1, top(x), 1]} p={[x, 0, 0]}>
          <P c="#d9bf92" f="matt" s={[0.36, 1, 0.7]} position-y={0.5} />
        </Move>
      ))}
      {[-1.5, -0.5, 0.5, 1.5].map((x) => (
        <Move key={x} p={[x, top(x) - 0.12, 0]}>
          <mesh material={paint('#e6d0a6', 'matt')} castShadow>
            <torusGeometry args={[0.42, 0.12, 8, 20, Math.PI]} />
          </mesh>
        </Move>
      ))}
      <Move p={[0, (tall + low) / 2 + 0.42, 0]} r={[0, 0, -Math.atan2(tall - low, 4)]}>
        <P c="#d9bf92" f="matt" s={[4.7, 0.2, 0.8]} />
        <P c={ok ? '#38a8ff' : s < 20 ? '#5f7f8f' : '#ffffff'} s={[4.7, 0.08, 0.4]} position-y={0.13} />
      </Move>
      {ok && <Flow path={[[-2.3, tall + 0.62, 0], [2.3, low + 0.62, 0], [2.6, 0.9, 0.2], [2.4, 0.35, 0.4]]} n={18} c="#a6e4ff" size={0.13} speed={0.12 + s / 700} f="satin" />}
      {s > 150 && <Smoke at={[1, low + 0.6, 0]} n={10} c="#e6d0a6" rise={1.2} size={0.35} speed={0.9} />}
      <group position={[2.2, 0, 1]}>
        <P is="rod" c="#cbb084" f="matt" s={[1, 0.35, 1]} position-y={0.18} />
        <Move s={[1, ok ? 1 : 0.05, 1]}>
          <P is="rod" c="#38a8ff" s={[0.8, 0.32, 0.8]} position-y={0.24} />
        </Move>
      </group>
      <Label text={`${s.toFixed(0)} cm / km`} bg={ok ? '#1c7fb8' : '#b3261e'} size={0.62} position={[0, 4.5, 0]} />
    </group>
  );
}
function Ferreria({ v: [coal, ore, air] }: SceneProps) {
  const f = forge(coal, ore, air);
  const hot = f.heat >= 1200;
  return (
    <group position-y={y0}>
      <P c="#8a7f72" f="matt" s={[2, 1.5, 1.7]} position={[-0.7, 0.75, -0.3]} />
      <P c="#6d6358" f="matt" s={[1.2, 2.4, 1.2]} position={[-0.7, 2.4, -0.5]} />
      <P c={hot ? '#ffd35a' : coal ? '#ff6a1f' : '#2a2320'} f={coal ? 'glow' : 'matt'} s={[1, 0.7, 0.1]} position={[-0.7, 0.75, 0.56]} />
      {coal > 0 && <Smoke at={[-0.7, 3.5, -0.5]} n={8 + coal} c="#6b6258" rise={1.4} size={0.38} />}
      {/* Bellows */}
      <group position={[-2.2, 0.8, 0.2]}>
        <Breath k={air} />
      </group>
      {Array.from({ length: ore }, (_, i) => (
        <P key={i} is="ball" c="#a8452f" f="matt" s={0.28} position={[-0.2 + (i % 4) * 0.27, 0.12 + Math.floor(i / 4) * 0.2, 1.5]} />
      ))}
      {Array.from({ length: coal }, (_, i) => (
        <P key={'c' + i} is="ball" c="#1d1c1f" f="matt" s={0.26} position={[-1.7 + (i % 4) * 0.27, 0.12 + Math.floor(i / 4) * 0.2, 1.5]} />
      ))}
      {/* Hammer and anvil */}
      <P c="#5b3a22" f="matt" s={[0.8, 0.6, 0.8]} position={[1.6, 0.3, 0.6]} />
      <P c="#4a4f57" f="metal" s={[0.75, 0.25, 0.5]} position={[1.6, 0.72, 0.6]} />
      <Hammer on={f.iron > 0} />
      <Move s={[1, 1, Math.max(0.02, f.iron / 30)]} p={[1.6, 0.92, 0.6]}>
        <P c="#ff7a2f" f="glow" s={[0.3, 0.16, 1.6]} />
      </Move>
      <Label text={`${f.heat}°`} bg={hot ? '#c2410c' : '#59606a'} size={0.6} position={[-0.7, 5.1, 0]} />
      <Label text={`Fe ${f.iron} kg`} bg={f.iron ? '#2f8a4f' : '#59606a'} size={0.6} position={[1.6, 3.6, 0]} />
    </group>
  );
}
function Breath({ k }: { k: number }) {
  const g = useRef<T.Group>(null);
  useFrame(({ clock }) => void g.current!.scale.set(1, k ? 0.75 + Math.sin(clock.elapsedTime * (1 + k * 0.6)) * 0.3 : 0.6, 1));
  return (
    <group ref={g}>
      <P is="ball" c="#8a5030" f="matt" s={[1, 0.8, 0.7]} />
      <P is="cone" c="#4a4f57" f="metal" s={[0.25, 0.6, 0.25]} rotation-z={-Math.PI / 2} position={[0.65, 0, 0]} />
    </group>
  );
}
function Hammer({ on }: { on: boolean }) {
  const g = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    const t = (clock.elapsedTime * 1.1) % 1;
    g.current!.rotation.z = on ? (t < 0.75 ? -(t / 0.75) * 0.5 : -0.5 + ((t - 0.75) / 0.25) ** 2 * 0.5) : -0.35;
  });
  return (
    <group ref={g} position={[2.75, 1.2, 0.6]}>
      <P is="rod" c="#7a5230" f="matt" s={[0.18, 1.4, 0.18]} rotation-z={Math.PI / 2} position={[-0.6, 0.15, 0]} />
      <P c="#3a3f47" f="metal" s={[0.42, 0.6, 0.42]} position={[-1.15, 0.12, 0]} />
    </group>
  );
}
function Imprenta({ v: [presses, sheets] }: SceneProps) {
  const books = press(presses, sheets);
  return (
    <group position-y={y0}>
      {Array.from({ length: presses }, (_, i) => (
        <group key={i} position={[-1.65 + (i % 3) * 1.25, 0, -1.1 + Math.floor(i / 3) * 1.25]} scale={0.8}>
          {[-0.45, 0.45].map((x) => (
            <P key={x} c="#6b4426" f="matt" s={[0.16, 2.1, 0.3]} position={[x, 1.05, 0]} />
          ))}
          <P c="#7a5230" f="matt" s={[1.15, 0.22, 0.4]} position-y={2.05} />
          <P c="#8a5f36" f="matt" s={[1, 0.14, 0.8]} position-y={0.62} />
          <P c="#fffaf0" s={[0.7, 0.03, 0.55]} position-y={0.71} />
          <Stamp speed={sheets / 60} at={i} />
        </group>
      ))}
      <group position={[2, 0, 0.9]}>
        {Array.from({ length: Math.min(36, Math.floor(books)) }, (_, i) => (
          <P key={i} c={['#a83246', '#2f6fb5', '#3f7f4a', '#c98a12'][i % 4]} s={[0.52, 0.12, 0.7]} position={[(Math.floor(i / 12) - 1) * 0.6, 0.07 + (i % 12) * 0.13, 0]} rotation-y={((i * 7) % 5) * 0.04} />
        ))}
      </group>
      <Label text={`📖 ${String(books).replace('.', ',')}`} bg="#8a3f5c" size={0.68} position={[1.2, 3.8, 0]} />
    </group>
  );
}
function Stamp({ speed, at }: { speed: number; at: number }) {
  const g = useRef<T.Group>(null);
  useFrame(({ clock }) => void (g.current!.position.y = 1.15 + Math.max(-0.38, Math.sin(clock.elapsedTime * speed * 2.2 + at) * 0.4)));
  return (
    <group ref={g}>
      <P is="rod" c="#d9b06a" f="metal" s={[0.16, 0.9, 0.16]} position-y={0.45} />
      <P c="#4d3320" s={[0.75, 0.13, 0.55]} />
    </group>
  );
}
function Tren({ v: [kmh, km] }: SceneProps) {
  const h = trip(kmh, km),
    g = useRef<T.Group>(null),
    a = useRef(0);
  useFrame((_, dt) => {
    a.current += Math.min(dt, 0.05) * kmh * 0.011;
    g.current!.rotation.y = -a.current;
  });
  return (
    <group position-y={y0}>
      {[1.85, 2.15].map((r) => (
        <mesh key={r} rotation-x={Math.PI / 2} position-y={0.1} material={paint('#8d99a6', 'metal')}>
          <torusGeometry args={[r, 0.035, 6, 80]} />
        </mesh>
      ))}
      <Many is="box" n={30} c="#6b4426" f="matt" at={(i, o) => {
        const b = (i / 30) * Math.PI * 2;
        o.position.set(Math.sin(b) * 2, 0.04, Math.cos(b) * 2);
        o.rotation.y = b;
        o.scale.set(0.12, 0.06, 0.55);
      }} />
      <P is="ball" c="#7fae58" f="matt" s={[2.7, 1.7, 2.7]} position-y={0.05} />
      <group ref={g}>
        <group position={[0, 0.14, 2]} rotation-y={Math.PI / 2}>
          <P is="rod" c="#1f5f43" f="metal" s={[0.42, 0.9, 0.42]} rotation-x={Math.PI / 2} position={[0, 0.42, -0.35]} />
          <P c="#1f5f43" s={[0.52, 0.72, 0.45]} position={[0, 0.5, 0.3]} />
          <P is="rod" c="#22262c" s={[0.16, 0.42, 0.16]} position={[0, 0.8, -0.62]} />
          <P is="rod" c="#e8b93c" f="metal" s={[0.2, 0.16, 0.2]} position={[0, 0.7, -0.2]} />
          {[-0.55, -0.2, 0.3].map((z) => [-0.25, 0.25].map((x) => <P key={z + '' + x} is="rod" c="#c9392b" s={[0.28, 0.06, 0.28]} rotation-z={Math.PI / 2} position={[x, 0.14, z]} />))}
          <Smoke at={[0, 1, -0.62]} n={9} c="#f2f4f6" rise={1.1} size={0.32} lean={0} speed={0.8} />
        </group>
        {[1, 2].map((i) => (
          <group key={i} rotation-y={-i * 0.52}>
            <group position={[0, 0.14, 2]} rotation-y={Math.PI / 2}>
              <P c={i === 1 ? '#a83246' : '#c98a12'} s={[0.5, 0.5, 0.85]} position-y={0.42} />
              <P c="#4d3320" s={[0.56, 0.08, 0.92]} position-y={0.7} />
              {[-0.25, 0, 0.25].map((z) => (
                <P key={z} c="#ffe9a8" f="glow" s={[0.52, 0.18, 0.14]} position={[0, 0.47, z]} />
              ))}
            </group>
          </group>
        ))}
      </group>
      <Label text={`${Math.floor(h)} h ${Math.round((h % 1) * 60) ? Math.round((h % 1) * 60) + ' min' : ''}`} bg="#4a3f63" size={0.68} position={[0, 3.7, 0]} />
    </group>
  );
}
function Ordenador({ v }: SceneProps) {
  return (
    <group position-y={y0}>
      <P c="#3f5663" f="metal" s={[4.3, 3, 0.9]} position={[0, 1.6, -0.4]} />
      <P c="#2c3d47" s={[4.1, 0.75, 1.1]} position={[0, 0.4, 0.1]} />
      {v.map((b, i) => (
        <group key={i} position={[-1.56 + i * 0.78, 2.2, 0.12]}>
          <P is="ball" c={b ? '#ffd23e' : '#5b6d78'} f={b ? 'glow' : 'satin'} s={0.56} />
          <Label text={String(16 >> i)} bg={b ? '#c98a12' : '#59606a'} size={0.36} position={[0, -0.62, 0.25]} />
          <Move r={[b ? -0.6 : 0.6, 0, 0]} p={[0, -1.35, 0.45]}>
            <P is="rod" c="#e8412f" s={[0.1, 0.5, 0.1]} position-y={0.2} />
          </Move>
        </group>
      ))}
      <Many is="ball" n={40} c="#7fe6ff" f="glow" tick at={(i, o, _, t) => {
        o.position.set(-1.95 + (i % 20) * 0.205, 2.86 + Math.floor(i / 20) * 0.13, 0.07);
        o.scale.setScalar(Math.sin(t * 3 + i * i) > 0 ? 0.07 : 0.025);
      }} />
      {[-1.6, -0.9, 0.1, 1, 1.7].map((x, i) => (
        <Bar key={x} a={[x, 0.75, 0.5]} b={[x + (i % 2 ? 0.5 : -0.4), 0.1, 0.8]} w={0.05} c={['#e8412f', '#2f8fe6', '#ffd23e', '#4fd06a', '#e07b2c'][i]} />
      ))}
      <Label text={`${v.join('')} = ${binary(v)}`} bg="#2f7f8f" size={0.68} position={[0, 4.4, 0]} />
    </group>
  );
}
function Rio({ v: [e, c], lang }: SceneProps) {
  const spots = useMemo(() => Array.from({ length: 21 }, (_, i): V3 => {
    const a = Math.PI * 1.15 - (i / 20) * Math.PI * 1.3;
    return [Math.cos(a) * 3.7, 0.05 + i * 0.05, -Math.sin(a) * 2.6 + 1.3];
  }), []);
  const at = spots[c - 1];
  return (
    <group position-y={y0}>
      {spots.map((s, i) => (
        <group key={i} position={s}>
          <P is="rod" c={i === c - 1 ? '#ffd23e' : i % 5 === 4 ? '#4f8fd6' : '#8fc4ee'} f={i === c - 1 ? 'glow' : 'satin'} s={[0.62, 0.22 + i * 0.1, 0.62]} position-y={i * 0.05} />
        </group>
      ))}
      <Move p={[at[0], at[1] + 0.5 + c * 0.05, at[2]]} k={5}>
        <Model id={events[e].model} scale={1.45} />
      </Move>
      <Label text={century(c)[lang]} bg="#c98a12" size={0.8} position={[0, 6.6, 0]} />
      <Label text={events[e].name[lang]} bg="#17324b" size={0.66} position={[0, 5.7, 0]} />
    </group>
  );
}
const machines = [Granero, Tablilla, Palanca, Acueducto, Ferreria, Imprenta, Tren, Ordenador, Rio];

/** What each age built, behind its stand. */
const backs = [
  // Huts of wattle and thatch
  () => (
    <>
      {[[-1.9, 0], [1.7, 0.5]].map(([x, z]) => (
        <group key={x} position={[x, 0, z]}>
          <P is="rod" c="#b98f5c" f="matt" s={[2.7, 1.7, 2.7]} position-y={0.85} />
          <P is="cone" c="#c9a24a" f="matt" s={[3.7, 2.3, 3.7]} position-y={2.75} />
          <P c="#4d3320" f="matt" s={[0.75, 1.3, 0.2]} position={[0, 0.65, 1.32]} />
        </group>
      ))}
    </>
  ),
  // Ziggurat
  () => (
    <>
      {[0, 1, 2, 3].map((i) => (
        <P key={i} c={i % 2 ? '#c98f58' : '#d9a56a'} f="matt" s={[6.2 - i * 1.4, 1.15, 3.6 - i * 0.75]} position={[0, 0.57 + i * 1.12, 0]} />
      ))}
      <P c="#2f6fb5" s={[1.2, 0.9, 0.8]} position-y={4.9} />
      {Array.from({ length: 9 }, (_, i) => (
        <P key={i} c="#e8c08a" f="matt" s={[1.1, 0.28, 0.4]} position={[0, 0.2 + i * 0.36, 2.35 - i * 0.24]} />
      ))}
    </>
  ),
  // Greek temple
  () => (
    <>
      <P c="#efe8d8" f="matt" s={[6.6, 0.5, 2.8]} position-y={0.25} />
      {[-2.7, -1.62, -0.54, 0.54, 1.62, 2.7].map((x) => (
        <P key={x} is="rod" c="#fffaf0" f="matt" s={[0.5, 3.3, 0.5]} position={[x, 2.1, 1]} />
      ))}
      <P c="#d9cdb4" f="matt" s={[5.4, 3.3, 1]} position={[0, 2.1, -0.5]} />
      <P c="#efe8d8" f="matt" s={[6.6, 0.5, 2.8]} position-y={3.95} />
      <mesh position={[0, 4.8, 1]} material={paint('#2f6fb5', 'matt')} scale={[3.3, 1.2, 1]} castShadow>
        <cylinderGeometry args={[0.01, 1, 1, 3, 1]} />
      </mesh>
    </>
  ),
  // Arches of an aqueduct
  () => (
    <>
      {[0, 1].map((f) => (
        <group key={f} position-y={f * 2.6}>
          {[-3, -1, 1, 3].map((x) => (
            <P key={x} c="#cfb184" f="matt" s={[0.65, 2.1, 1.1]} position={[x, 1.05, 0]} />
          ))}
          {[-2, 0, 2].map((x) => (
            <mesh key={x} position={[x, 1.75, 0]} material={paint('#e0c79a', 'matt')} castShadow>
              <torusGeometry args={[0.85, 0.24, 8, 24, Math.PI]} />
            </mesh>
          ))}
          <P c="#d9bf92" f="matt" s={[7, 0.35, 1.2]} position-y={2.6} />
        </group>
      ))}
    </>
  ),
  // The forge by the river, with its wheel
  () => (
    <>
      <P c="#cdbfa6" f="matt" s={[4.4, 2.6, 2.4]} position={[-0.4, 1.3, 0]} />
      {roofOf('#a5452b', [6.6, 1.7, 3.9], [-0.4, 3.45, 0])}
      {[-2.1, -1, 0.2, 1.3].map((x) => (
        <P key={x} c="#5b3a22" f="matt" s={[0.18, 2.6, 0.08]} position={[x, 1.3, 1.23]} />
      ))}
      <Turn speed={-0.8} position={[2.5, 1.5, 0.4]}>
        <mesh material={paint('#6b4426', 'matt')} castShadow>
          <torusGeometry args={[1.35, 0.14, 8, 36]} />
        </mesh>
        {Array.from({ length: 10 }, (_, i) => (
          <P key={i} c="#8a5f36" f="matt" s={[2.75, 0.12, 0.6]} rotation-z={(i * Math.PI) / 10} />
        ))}
      </Turn>
    </>
  ),
  // A town of the Renaissance
  () => (
    <>
      {[-2.3, 0, 2.3].map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          <P c={['#f0d9a8', '#e8b9a0', '#d9e0c8'][i]} f="matt" s={[2.1, 3 + i * 0.5, 2]} position-y={1.5 + i * 0.25} />
          {roofOf(['#a83f2f', '#7a4a6b', '#3f6f5f'][i], [3, 1.9, 2.9], [0, 3.9 + i * 0.5, 0])}
          {[-0.5, 0.5].map((k) => [1, 2.2].map((y) => <P key={k + '' + y} c="#ffe2a0" f="glow" s={[0.42, 0.6, 0.06]} position={[k, y, 1.02]} />))}
        </group>
      ))}
    </>
  ),
  // A station of iron and glass
  () => (
    <>
      <P c="#a8543c" f="matt" s={[6.4, 2.2, 1.6]} position-y={1.1} />
      <mesh position={[0, 2.2, 0]} material={paint('#9fc4d6', 'glass')}>
        <cylinderGeometry args={[2.4, 2.4, 1.7, 28, 1, false, 0, Math.PI]} />
      </mesh>
      {[-0.85, 0.85].map((z) => (
        <mesh key={z} position={[0, 2.2, z]} material={paint('#2f4a3f', 'metal')} castShadow>
          <torusGeometry args={[2.4, 0.12, 8, 36, Math.PI]} />
        </mesh>
      ))}
      <P is="rod" c="#fffaf0" s={[1.2, 0.15, 1.2]} rotation-x={Math.PI / 2} position={[0, 3.4, 0.92]} />
      <P c="#17324b" s={[0.08, 0.5, 0.05]} position={[0, 3.55, 1.03]} />
      <P c="#17324b" s={[0.38, 0.08, 0.05]} position={[0.15, 3.4, 1.03]} />
      <Plate text="BILBAO" w={2.4} h={0.5} bg="#17324b" position={[0, 1.7, 0.83]} />
    </>
  ),
  // Towers and an antenna
  () => (
    <>
      {[[-2.3, 4.2], [-0.4, 5.6], [1.9, 3.6]].map(([x, h], i) => (
        <group key={x}>
          <P c={['#7fa3b5', '#5f8597', '#93b3a5'][i]} s={[1.6, h, 1.5]} position={[x, h / 2, 0]} />
          {Array.from({ length: Math.floor(h) }, (_, k) => (
            <P key={k} c="#ffe9a8" f="glow" s={[1.25, 0.24, 0.05]} position={[x, 0.7 + k * 0.95, 0.77]} />
          ))}
        </group>
      ))}
      <P is="cone" c="#e8412f" f="metal" s={[0.35, 2.4, 0.35]} position={[-0.4, 6.7, 0]} />
    </>
  ),
];
function People({ rt, shadow }: QuarterProps) {
  const shown = useStagger(witnesses.length);
  const all = useMemo(() => witnesses.map((w, i) => {
    const s = standsOf.historia[i],
      at = fromStand('historia', i, -s.r - 1.05, -0.35);
    return { w, person: { x: at.x, z: at.z, yaw: facing('historia', i) + 0.35, job: 'think' as const, seed: i + 2 } };
  }), []);
  return (
    <>
      {all.slice(0, shown).map(({ w, person }, i) => (
        <Neighbour key={i} id={'witness_' + i} look={w.look} person={person} runtimeRef={rt as React.RefObject<import('../../world/RuntimeBridge').WorldRuntimeState>} shadow={shadow as T.CanvasTexture} height={i === 4 ? 1.14 : 1.04} />
      ))}
    </>
  );
}
export default function Ages(props: QuarterProps) {
  const tags = [...witnesses.map((w) => w.era[props.lang]), { es: 'De Roma a la Luna', eu: 'Erromatik Ilargira', en: 'From Rome to the Moon' }[props.lang]];
  return (
    <>
      {backs.map((Back, i) => {
        const p = fromStand('historia', i, 0, -4.6);
        return (
          <group key={i} position={[p.x, 0, p.z]} rotation-y={facing('historia', i)}>
            <Back />
          </group>
        );
      })}
      <Machines id="historia" scenes={machines} tags={tags} {...props} />
      <People {...props} />
    </>
  );
}

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Model } from '../../grand/Kit';
import { basqueNumber, eaten, formMeaning, forms, myths, words } from '../logic/bira';
import { Label, Bar, Many, Move, P, Plate, useGlide, type SceneProps } from '../parts';

/** A small walker that shows where, whence and whither. */
function Atzizkiak({ v: [w, e], lang }: SceneProps) {
  const walker = useRef<T.Group>(null),
    k = useRef(0);
  useFrame(({ clock }, raw) => {
    const t = clock.elapsedTime;
    k.current = (k.current + Math.min(raw, 0.05) * 0.42) % 1;
    const s = k.current,
      g = walker.current!;
    // in, to, from: the route tells the meaning
    const x = e === 2 ? -2.5 + s * 3.2 : e === 3 ? 0.7 - s * 3.2 : e === 1 ? 0.75 : -2;
    g.position.set(x, 0.55 + Math.abs(Math.sin(t * 7)) * (e === 2 || e === 3 ? 0.14 : 0.03), 1.55);
    g.rotation.y = e === 2 ? Math.PI / 2 : e === 3 ? -Math.PI / 2 : 0;
    g.scale.setScalar((e === 2 || e === 3 ? Math.min(1, Math.min(s, 1 - s) * 9) : 1) * 0.62);
  });
  const suffix = forms[w][e].slice(words[w].length);
  return (
    <group position-y={0.35}>
      <P is="rod" c="#7fbf5f" s={[5.6, 0.2, 5.6]} position-y={0.02} />
      <group position={[0.8, 0.12, -0.35]}>
        {words.map((id, i) => (
          <Move key={id} s={i === w ? 1 : 0} k={8}>
            {i === 0 && <Model id="etxe" scale={0.85} />}
            {i === 1 && (
              <>
                <P is="cone" c="#7f9a6a" s={[3.6, 3.3, 3.2]} position-y={1.6} />
                <P is="cone" c="#fbfdff" s={[1.3, 1.2, 1.17]} position-y={2.68} />
                <P is="cone" c="#6b8a58" s={[2, 1.9, 2]} position={[-1.2, 0.95, 0.5]} />
              </>
            )}
            {i === 2 && [[-0.9, -0.2, 0.62], [0.1, -0.7, 0.8], [1.1, -0.1, 0.66], [0.35, 0.35, 0.5]].map(([x, z, s], j) => <Model key={j} id="zuhaitz" position={[x, 0, z]} scale={s} />)}
            {i === 3 && (
              <>
                <P is="rod" c="#2f9fd6" s={[3.6, 0.16, 3]} position-y={0.1} />
                <Many n={16} c="#dff5ff" tick at={(j, o, _c, t) => (o.position.set(-1.4 + (j % 4) * 0.9, 0.2 + Math.sin(t * 2 + j) * 0.05, -0.9 + Math.floor(j / 4) * 0.6), o.scale.set(0.5, 0.08, 0.12))} />
                <Model id="boat" position={[0, 0.12, -0.2]} scale={0.7} />
              </>
            )}
          </Move>
        ))}
      </group>
      <group ref={walker}>
        <P is="ball" c="#e8534f" s={[0.8, 1.1, 0.7]} position-y={0.4} />
        <P is="ball" c="#ffd9b8" s={0.75} position-y={1.2} />
        <P is="ball" c="#20262e" s={0.1} position={[-0.14, 1.24, 0.34]} />
        <P is="ball" c="#20262e" s={0.1} position={[0.14, 1.24, 0.34]} />
        <P is="rod" c="#2a2f38" s={[0.8, 0.12, 0.8]} position-y={1.58} />
      </group>
      {/* Two wagons that hook together */}
      <group position={[0, 4.35, 0]}>
        <Move p={[-0.62, 0, 0]}>
          <Plate text={words[w]} w={2.7} h={0.95} bg="#17a673" />
        </Move>
        <Plate key={e + '-' + w} text={'-' + suffix} w={1.35} h={0.95} bg="#e08a00" position={[1.5, 0, 0]} />
      </group>
      <Label text={forms[w][e]} bg="#17324b" size={0.86} position={[0, 5.6, 0]} />
      <Label text={formMeaning(w, e)[lang]} bg="#fffaf0" fg="#17324b" size={0.5} position={[0, 3.45, 1.2]} />
    </group>
  );
}
function Apples({ n, at }: { n: number; at: (i: number) => [number, number, number] }) {
  return (
    <Many
      n={20}
      c="#ffffff"
      at={(i, o, c) => {
        const [x, y, z] = at(i);
        o.position.set(x, y, z);
        o.scale.setScalar(i < n ? 0.36 : 0);
        c.set(i % 4 === 1 ? '#ffb52e' : '#e2403a');
      }}
    />
  );
}
function Hogeiak({ v: [t, r] }: SceneProps) {
  return (
    <group position-y={0.35}>
      {[0, 1, 2, 3].map((i) => (
        <Move key={i} p={[-1.95 + i * 1.3, i < t ? 0.2 : 3.4, -0.7]} s={i < t ? 1 : 0}>
          <P is="rod" c="#b98a4a" s={[1.2, 0.8, 1.2]} position-y={0.4} />
          <P is="rod" c="#8a5f2c" s={[1.28, 0.14, 1.28]} position-y={0.8} />
          <Apples n={20} at={(k) => [Math.cos(k * 2.4) * 0.1 * Math.sqrt(k), 1.02 + (k < 7 ? 0.24 : k < 13 ? 0.08 : 0), Math.sin(k * 2.4) * 0.1 * Math.sqrt(k)]} />
          <Label text="20" bg="#8a5f2c" size={0.44} position={[0, 0.42, 0.75]} />
        </Move>
      ))}
      <P c="#a56c3a" s={[5, 0.16, 1.5]} position={[0, 0.5, 1.25]} />
      {[-2.2, 2.2].map((x) => (
        <P key={x} c="#7a4a26" s={[0.18, 0.5, 1.2]} position={[x, 0.22, 1.25]} />
      ))}
      <Apples n={r} at={(k) => [-2.2 + (k % 10) * 0.49, 0.76, k < 10 ? 0.98 : 1.5]} />
      <Plate text={String(t * 20 + r)} w={1.7} h={1.1} bg="#17a673" position={[0, 3.75, -0.7]} />
      <Label text={basqueNumber(t, r)} bg="#17324b" size={0.8} position={[0, 5.2, 0]} />
      <Label text={`${t} × 20 + ${r}`} bg="#fffaf0" fg="#17324b" size={0.46} position={[0, 2.75, 0.4]} />
    </group>
  );
}
const crowd = [['#e8534f'], ['#2f7fe6'], ['#33b14c'], ['#e8534f', '#ff9a1f', '#e4488f'], ['#2f7fe6', '#22b8e0', '#7a6cff'], ['#33b14c', '#8cc24a', '#17a673']];
function Folk({ c, x, eating }: { c: string; x: number; eating: boolean }) {
  const g = useRef<T.Group>(null);
  useFrame(({ clock }) => void (g.current!.rotation.z = Math.sin(clock.elapsedTime * (eating ? 9 : 2) + x) * (eating ? 0.05 : 0.02)));
  return (
    <group ref={g} position-x={x}>
      <P is="ball" c={c} s={[0.95, 1.4, 0.8]} position-y={0.72} />
      <P is="ball" c="#ffd9b8" s={0.9} position-y={1.75} />
      <P is="rod" c="#2a2f38" s={[0.95, 0.12, 0.95]} position-y={2.18} />
      <P is="ball" c="#20262e" s={0.12} position={[-0.17, 1.8, 0.41]} />
      <P is="ball" c="#20262e" s={0.12} position={[0.17, 1.8, 0.41]} />
    </group>
  );
}
function Sagarrak({ v: [w, n] }: SceneProps) {
  return (
    <group position-y={0.35}>
      {crowd.map((cs, i) => (
        <Move key={i} s={i === w ? 1 : 0} p={[0, 0, i === w ? -0.5 : -1.5]} k={8}>
          {cs.map((c, j) => (
            <Folk key={j} c={c} x={(j - (cs.length - 1) / 2) * 1.35} eating={i === w} />
          ))}
        </Move>
      ))}
      <P c="#a56c3a" s={[4.2, 0.16, 1.2]} position={[0, 0.75, 1]} />
      {[-1.8, 1.8].map((x) => (
        <P key={x} c="#7a4a26" s={[0.18, 0.75, 1]} position={[x, 0.36, 1]} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Move key={i} p={[(i - (n ? 1.5 : 0)) * 0.85, 0.84, 1]} s={n || i === 0 ? 0.72 : 0}>
          <Model id="sagar" color={i % 2 ? '#7ec850' : '#e2403a'} />
        </Move>
      ))}
      <Label text={eaten(w, n)} bg="#17324b" size={0.7} position={[0, 4.75, 0]} />
      <Label text={eaten(w, n).split(' ').at(-1)!.replace('.', '')} bg="#e08a00" size={0.66} position={[0, 3.85, 0]} />
    </group>
  );
}
function Being({ i }: { i: number }) {
  // Five beings built from simple volumes, each with its own signs.
  if (i === 0)
    return (
      <>
        <P is="cone" c="#c93a55" s={[1.9, 2.6, 1.9]} position-y={1.3} />
        <P is="ball" c="#f4c9a4" s={0.9} position-y={2.95} />
        <P is="ball" c="#ffcf4a" s={[1.2, 1.7, 0.7]} position={[0, 2.75, -0.3]} />
        {Array.from({ length: 9 }, (_, k) => (
          <P key={k} is="cone" c="#ffd23e" f="glow" s={[0.16, 0.6, 0.16]} position={[Math.cos((k / 8) * Math.PI) * 0.85, 3.25 + Math.sin((k / 8) * Math.PI) * 0.65, -0.2]} rotation-z={(k / 8) * Math.PI - Math.PI / 2} />
        ))}
      </>
    );
  if (i === 1)
    return (
      <>
        <P is="ball" c="#6b4a2a" s={[2, 3.2, 1.6]} position-y={1.6} />
        <P is="ball" c="#5a3a1e" s={[1.5, 1.5, 1.3]} position-y={3.3} />
        <P is="ball" c="#d9a57c" s={[0.75, 0.8, 0.3]} position={[0, 3.3, 0.6]} />
        <P is="ball" c="#7a5230" s={[1.1, 1.3, 0.5]} position={[0, 2.65, 0.6]} />
        <Bar a={[1.15, 0, 0.5]} b={[1.35, 3.6, 0.5]} w={0.16} c="#8a5f2c" />
        <P is="ball" c="#4f9a35" s={0.6} position={[1.36, 3.7, 0.5]} />
      </>
    );
  if (i === 2)
    return (
      <>
        <P is="cone" c="#35b8a0" s={[1.6, 2.1, 1.5]} position-y={1.35} />
        <P is="ball" c="#f7d2b0" s={0.85} position-y={2.75} />
        <P is="ball" c="#e8b93c" s={[1, 2.2, 0.6]} position={[0, 2.25, -0.32]} />
        {[-0.35, 0.35].map((x) => (
          <P key={x} is="ball" c="#ff9a1f" s={[0.5, 0.12, 0.85]} position={[x, 0.1, 0.5]} />
        ))}
        <P c="#ffd23e" f="metal" s={[0.6, 0.2, 0.06]} position={[0.85, 2.5, 0.4]} />
        {[0, 1, 2, 3, 4].map((k) => (
          <P key={k} c="#ffd23e" f="metal" s={[0.05, 0.26, 0.05]} position={[0.63 + k * 0.11, 2.32, 0.4]} />
        ))}
      </>
    );
  if (i === 3)
    return (
      <>
        <P is="ball" c="#a8765a" s={[2.6, 3, 1.9]} position-y={1.6} />
        <P is="ball" c="#c08a6a" s={[1.6, 1.6, 1.5]} position-y={3.5} />
        <P is="ball" c="#ffffff" s={[0.85, 0.85, 0.4]} position={[0, 3.6, 0.62]} />
        <P is="ball" c="#2a6fb5" s={[0.42, 0.42, 0.25]} position={[0, 3.6, 0.76]} />
        <P is="ball" c="#101418" s={0.2} position={[0, 3.6, 0.86]} />
        <P c="#4a3020" s={[1, 0.16, 0.2]} position={[0, 4.12, 0.6]} />
      </>
    );
  return (
    <>
      <P is="ball" c="#2f4a75" s={[2.2, 2.6, 1.8]} position-y={1.4} />
      <P is="ball" c="#e8b48c" s={1.2} position-y={3.05} />
      <P is="ball" c="#4a3a30" s={[1.1, 0.8, 0.6]} position={[0, 2.72, 0.42]} />
      <P is="rod" c="#1f2530" s={[1.5, 0.16, 1.5]} position-y={3.62} />
      <P c="#8a5a34" s={[0.9, 1.1, 0.7]} position={[-1.2, 1.7, -0.4]} />
      <P is="rod" c="#c9a05a" s={[0.16, 0.9, 0.16]} rotation-z={1.2} position={[0.5, 2.7, 0.8]} />
    </>
  );
}
function Home({ i }: { i: number }) {
  if (i === 0 || i === 3)
    return (
      <>
        <P is="ball" c={i ? '#8a7a66' : '#a7b0b8'} s={[4.2, 4.6, 3]} position-y={1.2} />
        <P is="ball" c="#1c1a22" s={[2, 2.7, 1]} position={[0, 1, 1.15]} />
        {i === 0 ? <P is="cone" c="#fbfdff" s={[1.8, 1.4, 1.6]} position-y={3.5} /> : [-1.6, 1.5].map((x) => <P key={x} is="ball" c="#fffaf0" s={[1.1, 0.8, 0.8]} position={[x, 0.5, 1.6]} />)}
      </>
    );
  if (i === 1) return <>{[[-1.2, -0.3, 0.9], [0.2, -0.8, 1.15], [1.4, 0, 0.85]].map(([x, z, s], j) => <Model key={j} id="zuhaitz" position={[x, 0, z]} scale={s} />)}</>;
  if (i === 2)
    return (
      <>
        <P is="rod" c="#2fa4d6" s={[4.2, 0.2, 2.6]} position-y={0.12} />
        <P is="ball" c="#97a0a8" s={[1, 0.7, 0.8]} position={[-1.3, 0.35, 0.5]} />
        {[1.2, 1.45, 1.7].map((x, k) => (
          <P key={x} is="cone" c="#4f9a35" s={[0.12, 1.8 + k * 0.2, 0.12]} position={[x, 0.9, 0.2]} />
        ))}
      </>
    );
  return (
    <>
      <P is="cone" c="#3b322c" s={[3.4, 2.4, 3.2]} position-y={1.2} />
      <Model id="fire" position={[0, 0.1, 1.5]} />
      {[0, 1, 2].map((k) => (
        <P key={k} is="ball" c="#7d7a7a" s={0.5 + k * 0.25} position={[k * 0.15, 2.7 + k * 0.5, 0]} />
      ))}
    </>
  );
}
/** Beings on the outer ring, homes on the inner one. */
function Mitologia({ v: [who, where], lang, open }: SceneProps) {
  const a = useGlide(-(who / 5) * Math.PI * 2, 3.4),
    b = useGlide(-(where / 5) * Math.PI * 2, 3.4),
    outer = useRef<T.Group>(null),
    inner = useRef<T.Group>(null);
  useFrame(() => {
    outer.current!.rotation.y = a.current;
    inner.current!.rotation.y = b.current;
  });
  const match = who === where;
  return (
    <group position-y={0.3}>
      <P is="rod" c="#a83246" s={[12.4, 0.3, 12.4]} position-y={0.1} />
      <P is="rod" c="#f1e3c0" s={[11.9, 0.32, 11.9]} position-y={0.12} />
      <P is="rod" c="#17a673" s={[7.2, 0.5, 7.2]} position-y={0.25} />
      <P is="rod" c="#e8b93c" f="metal" s={[0.7, 9, 0.7]} position-y={4.6} />
      {/* Striped roof */}
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} position-y={9.6} rotation-y={(i / 16) * Math.PI * 2} castShadow>
          <coneGeometry args={[6.7, 2.6, 1, 1, true, 0, Math.PI / 8]} />
          <meshStandardMaterial color={i % 2 ? '#fff6e2' : '#c93a55'} side={T.DoubleSide} roughness={0.7} />
        </mesh>
      ))}
      <P is="ball" c="#ffd23e" f="glow" s={0.9} position-y={11.1} />
      <group ref={inner}>
        {myths.map((_, i) => {
          const g = (i / 5) * Math.PI * 2;
          return (
            <group key={i} position={[Math.sin(g) * 1.9, 0.5, Math.cos(g) * 1.9]} rotation-y={g} scale={0.78}>
              <Move p={[0, 0, 0]} s={open && i !== where ? 0.62 : 1}>
                <Home i={i} />
              </Move>
            </group>
          );
        })}
      </group>
      <group ref={outer}>
        {myths.map((m, i) => {
          const g = (i / 5) * Math.PI * 2;
          return (
            <group key={m.name} position={[Math.sin(g) * 4.7, 0.3, Math.cos(g) * 4.7]} rotation-y={g}>
              <Bar a={[0, 0, -0.9]} b={[0, 8.4, -0.9]} w={0.12} c="#e8b93c" f="metal" />
              <Move s={open && i !== who ? 0.55 : 0.8}>
                <Being i={i} />
              </Move>
            </group>
          );
        })}
      </group>
      {open && (
        <>
          <Label text={`${myths[who].name} — ${myths[where].home[lang]}`} bg={match ? '#17a673' : '#17324b'} size={0.95} position={[0, 7.4, 5]} />
          <Label text={myths[who].about[lang].split('. ')[0] + '.'} bg="#fffaf0" fg="#17324b" size={0.56} position={[0, 6.4, 5]} />
        </>
      )}
    </group>
  );
}
export default [Atzizkiak, Hogeiak, Sagarrak, Mitologia];

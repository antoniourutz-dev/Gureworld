import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioManager } from '../../systems/AudioManager';
import { historiaRounds, type Relic } from '../logic/historia';
import { tx } from '../logic/util';
import { burst, cheer, Deck, Float, Goal, Label, Model, oops, useLater, type GameProps } from '../Kit';
import type { ModelId } from '../models';
import { openStage, stageY } from '../stage';
import { show } from '../store';

const R = 9.2,
  slab = { deep: 3, step: 4.1, half: 1.75 };
const slabZ = (i: number) => -R - 2.4 - i * slab.step;

function Slab({ i, relic, lang }: { i: number; relic: Relic; lang: GameProps['lang'] }) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => void (g.current!.position.y = THREE.MathUtils.damp(g.current!.position.y, 0, 5, dt)));
  return (
    <group ref={g} position={[0, -7, slabZ(i)]}>
      <mesh position-y={-0.25} receiveShadow castShadow>
        <boxGeometry args={[slab.half * 2, 0.5, slab.deep]} />
        <meshStandardMaterial color={i % 2 ? '#f0d9a8' : '#e6c78a'} roughness={0.7} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (slab.half + 0.1), 0.05, 0]}>
          <boxGeometry args={[0.22, 0.7, slab.deep]} />
          <meshStandardMaterial color="#b9854b" />
        </mesh>
      ))}
      <group position={[-slab.half - 1.5, 0, 0]}>
        <mesh position-y={-0.4}>
          <cylinderGeometry args={[0.95, 0.7, 0.8, 16]} />
          <meshStandardMaterial color="#b9854b" />
        </mesh>
        <Model id={relic.id as ModelId} scale={1.05} rotation-y={0.5} />
        <Label text={relic.when[lang]} position-y={2.3} size={0.62} bg="#8a4a1c" />
      </group>
    </group>
  );
}
/** Order the pieces and a bridge through time builds itself, one slab per answer. */
export function Historia({ rt, level, misses, round, lang }: GameProps) {
  const rounds = useMemo(() => historiaRounds(level, misses, Math.random), []);
  const [n, setN] = useState(0);
  const [done, setDone] = useState(0);
  const set = rounds[n];
  const order = useMemo(() => [...set].sort((a, b) => a.year - b.year), [set]);
  const later = useLater();
  const built = useRef(0);
  const touched = useRef(-1);
  const over = useRef(false);
  const gate = slabZ(set.length) - 1.7;
  const spots = set.map((_, i) => {
    const a = ((i + 0.5) / set.length) * Math.PI * 1.5 + Math.PI * 1.25;
    return [Math.sin(a) * 6.1, Math.cos(a) * 6.1] as const;
  });
  const row = () => show({ row: order.map((x, i) => ({ label: i < built.current ? round.t(x.name) : '?', color: '#b0632a', on: i < built.current })) });
  useEffect(() => {
    built.current = 0;
    touched.current = -1;
    over.current = false;
    setDone(0);
    openStage({
      rim: 0,
      spawn: [0, 1.5],
      follow: 1,
      solid: (x, z) => Math.hypot(x, z) < R + 0.4 || Math.hypot(x, z - gate) < 3 || (Math.abs(x) < slab.half && Array.from({ length: built.current }, (_, i) => slabZ(i)).some((c) => Math.abs(z - c) < slab.deep / 2)),
    });
    show({ step: n, total: rounds.length, prompt: round.t(tx('Toca lo más antiguo primero', 'Ukitu zaharrena lehenengo', 'Touch the oldest first')) });
    row();
  }, [n]);
  useFrame(() => {
    const p = rt.current.playerPos;
    if (built.current === set.length) {
      if (!over.current && p.y > stageY - 1 && Math.hypot(p.x, p.z - gate) < 2.1) {
        over.current = true;
        burst(rt, 0, gate, '#ffe066', 'ring', 1.4);
        cheer(rt, true);
        later(1.6, () => {
          if (n + 1 === rounds.length) return round.end();
          rt.current.teleportQueue = { x: 0, y: stageY, z: 1.5, yaw: Math.PI };
          setN(n + 1);
        });
      }
      return;
    }
    const i = spots.findIndex(([x, z], k) => order.indexOf(set[k]) >= built.current && Math.hypot(p.x - x, p.z - z) < 1.5);
    if (i === touched.current) return;
    touched.current = i;
    if (i < 0 || p.y < stageY - 1) return;
    const it = set[i],
      want = order[built.current];
    if (it === want) {
      if (!round.missed.has(it.id)) round.good(it.id);
      round.note(true, `${round.t(it.when)}: ${round.t(it.fact)}`);
      AudioManager.playPianoNote(294 * 1.19 ** built.current, 0.85, 0.5, 'crystal');
      burst(rt, ...spots[i], '#ffcf5a');
      built.current++;
      setDone(built.current);
      row();
      show({
        prompt:
          built.current === set.length
            ? round.t(tx('¡Puente listo! Salta de losa en losa hasta la puerta', 'Zubia prest! Egin salto harlauzaz harlauza ateraino', 'Bridge ready! Jump from slab to slab to the gate'))
            : round.t(tx('¿Qué vino después?', 'Zer etorri zen gero?', 'What came next?')),
      });
      if (built.current === set.length) cheer(rt);
    } else {
      oops();
      round.bad(want.id, round.t(tx(`${it.name.es} es de ${it.when.es}. Todavía queda algo más antiguo.`, `${it.name.eu}: ${it.when.eu}. Oraindik badago zerbait zaharragoa.`, `${it.name.en}: ${it.when.en}. Something here is older.`)));
    }
  });
  return (
    <group key={n}>
      <Deck id="historia" r={R} />
      {set.map((x, i) => {
        if (order.indexOf(x) < done) return null;
        const [a, b] = spots[i];
        return (
          <Float key={x.id} position={[a, 0, b]} y={0.62}>
            <Model id={x.id as ModelId} scale={1.2} rotation-y={0.35} />
            <Label text={round.t(x.name)} position-y={2.35} size={0.52} bg="#6b3f1f" />
          </Float>
        );
      })}
      {set.map((x, i) => order.indexOf(x) >= done && <Goal key={x.id} x={spots[i][0]} z={spots[i][1]} r={1.4} color="#fff2c4" />)}
      {order.slice(0, done).map((x, i) => (
        <Slab key={x.id} i={i} relic={x} lang={lang} />
      ))}
      <group position={[0, 0, gate]}>
        <mesh position-y={-0.3} receiveShadow>
          <cylinderGeometry args={[3, 2.5, 0.6, 32]} />
          <meshStandardMaterial color="#e3c48e" />
        </mesh>
        <mesh position-y={2}>
          <torusGeometry args={[1.9, 0.24, 12, 44]} />
          <meshStandardMaterial color="#ffc93f" emissive="#ff9d1f" emissiveIntensity={done === set.length ? 0.9 : 0.1} roughness={0.3} metalness={0.4} />
        </mesh>
        <mesh position-y={2}>
          <circleGeometry args={[1.75, 40]} />
          <meshBasicMaterial color={done === set.length ? '#fff0ae' : '#7c6a86'} transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}
export const historiaHow = tx(
  'Toca las piezas de la más antigua a la más reciente. Cada acierto pone una losa en el puente del tiempo.',
  'Ukitu piezak zaharrenetik berrienera. Asmatze bakoitzak harlauza bat jartzen du denboraren zubian.',
  'Touch the pieces from oldest to newest. Each right answer adds a slab to the bridge of time.',
);

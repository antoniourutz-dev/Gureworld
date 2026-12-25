import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeElements } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioManager } from '../../systems/AudioManager';
import { IslandGround, SurfaceClock, wet, type Paving } from '../../world/Finish';
import { Leaves, type Crown } from '../../world/Nature';
import { journeyOrders, journeyQuestions, journeys, type Journey, type JourneyId } from '../logic/journeys';
import { tx } from '../logic/util';
import { burst, cheer, Goal, Label, Model, oops, Piece, useLater, type GameProps } from '../Kit';
import { pieceGeometry, type ModelId } from '../models';
import { openStage } from '../stage';
import { hand, show } from '../store';

export const field = 33;
const ring = 15.5;
/** What stands around each city, beyond the places to visit. */
const scenery: Record<JourneyId, { ground: Paving; props: [ModelId, number, number, number, number?][] }> = {
  egipto: {
    ground: 'sand',
    props: [['pyramid', -58, -92, 24], ['pyramid', 6, -128, 32], ['pyramid', 62, -104, 18], ['obelisk', -8.2, -24, 1.5], ['obelisk', 8.2, -24, 1.5], ...Array.from({ length: 15 }, (_, i): [ModelId, number, number, number, number] => [i % 5 === 4 ? 'obelisk' : 'palm', i % 2 ? 21 + (i % 3) * 0.6 : -24 - (i % 4) * 5, -44 + i * 5.2, 1.3 + (i % 3) * 0.24, i % 5 === 4 ? 0 : i])],
  },
  makinak: {
    ground: 'tech',
    props: Array.from({ length: 26 }, (_, i): [ModelId, number, number, number, number] => ['tower', Math.sin(i * 0.2417) * (28 + (i % 3) * 9), Math.cos(i * 0.2417) * (28 + (i % 3) * 9), 1.4 + ((i * 7) % 5) * 0.42, i * 0.2417]),
  },
  bizia: {
    ground: 'meadow',
    props: Array.from({ length: 20 }, (_, i): [ModelId, number, number, number, number] => [(['grass', 'harri', 'grass', 'grass', 'harri'] as const)[i % 5], Math.sin(i * 0.314 + 0.1) * (24 + (i % 4) * 1.8), Math.cos(i * 0.314 + 0.1) * (24 + (i % 4) * 1.8), 0.9 + (i % 4) * 0.28, i]),
  },
};
/** Parts of a model that move, so a machine shows what it does. Numbers point into its list of parts. */
type Turn = { from: number; to: number; at: [number, number, number]; move: (g: THREE.Object3D, t: number) => void };
const flap = (side: number) => (g: THREE.Object3D, t: number) => void (g.rotation.y = side * (0.25 + Math.sin(t * 5) * 0.55));
const turns: Partial<Record<ModelId, Turn[]>> = {
  // 14, 7 and 6 teeth: the small wheels turn 14/7 and 14/6 times as fast, the other way round.
  gears: [
    { from: 1, to: 16, at: [-0.42, 0.98, 0], move: (g, t) => void (g.rotation.z = t * 0.5) },
    { from: 17, to: 25, at: [0.62, 1.32, 0], move: (g, t) => void (g.rotation.z = -t * 0.5 * (14 / 7)) },
    { from: 26, to: 33, at: [0.7, 0.52, 0], move: (g, t) => void (g.rotation.z = -t * 0.5 * (14 / 6)) },
  ],
  lever: [{ from: 2, to: 4, at: [-0.32, 0.86, 0], move: (g, t) => void (g.rotation.z = -0.2 + Math.sin(t * 1.4) * 0.2) }],
  motor: [{ from: 3, to: 99, at: [0, 0.72, 0], move: (g, t) => void (g.rotation.z = -t * 4) }],
  net: [{ from: 5, to: 99, at: [0, 1.05, 0], move: (g, t) => void (g.rotation.y = t * 0.8) }],
  robot: [{ from: 5, to: 10, at: [0, 1.4, 0], move: (g, t) => void (g.rotation.y = Math.sin(t * 0.9) * 0.5) }],
  butterfly: [
    { from: 6, to: 10, at: [0, 1.7, 0.1], move: flap(1) },
    { from: 11, to: 15, at: [0, 1.7, 0.1], move: flap(-1) },
  ],
  bigflower: [{ from: 12, to: 17, at: [0, 1.7, 0], move: (g, t) => void (g.position.set(Math.sin(t * 1.3) * 0.14, 1.7 + Math.sin(t * 3.1) * 0.07, Math.cos(t * 1.3) * 0.1)) }],
  nileboat: [{ from: 1, to: 6, at: [0, 0.2, 0], move: (g, t) => void (g.rotation.z = Math.sin(t * 1.2) * 0.05) }],
};
function Exhibit({ id, ...rest }: { id: ModelId } & Omit<ThreeElements['group'], 'id'>) {
  const moving = turns[id];
  const parts = useRef<(THREE.Object3D | null)[]>([]);
  useFrame(({ clock }) => moving?.forEach((m, i) => parts.current[i] && m.move(parts.current[i], clock.elapsedTime)));
  if (!moving) return <group {...rest}><Model id={id} /></group>;
  return (
    <group {...rest}>
      <Piece geometry={pieceGeometry(id, (i) => !moving.some((m) => i >= m.from && i <= m.to))} />
      {moving.map((m, i) => (
        <group key={i} position={m.at} ref={(g) => void (parts.current[i] = g)}>
          <Piece geometry={pieceGeometry(id, (k) => k >= m.from && k <= m.to, m.at)} />
        </group>
      ))}
    </group>
  );
}
function City({ id }: { id: JourneyId }) {
  const water = useMemo(() => wet(new THREE.MeshStandardMaterial({ color: '#2f9fc4', transparent: true, opacity: 0.94 })), []);
  useEffect(() => () => water.dispose(), [water]);
  const woods = useMemo<Crown[]>(
    () => (id === 'bizia' ? Array.from({ length: 22 }, (_, i) => ({ x: Math.sin(i * 0.2856) * (32 + (i % 3) * 3), y: 5.2 + (i % 3), z: Math.cos(i * 0.2856) * (32 + (i % 3) * 3), r: 3.6 + (i % 4) * 0.5, h: 3.1, leaves: 120, tones: i % 4 ? ['#3f7f35', '#5f9f3c', '#8cc24a', '#bfe065'] : ['#c05a80', '#e07fa4', '#f6a9c4', '#ffd3e2'] })) : []),
    [id],
  );
  const cars = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    cars.current?.children.forEach((c, i) => {
      const a = clock.elapsedTime * (0.12 + (i % 3) * 0.05) * (i % 2 ? 1 : -1) + i;
      c.position.set(Math.sin(a) * (30 + (i % 3) * 5), 9 + (i % 4) * 3, Math.cos(a) * (30 + (i % 3) * 5));
      c.rotation.y = a + (i % 2 ? Math.PI / 2 : -Math.PI / 2);
    });
  });
  return (
    <>
      <SurfaceClock />
      <IslandGround kind={scenery[id].ground} r={170} y={0} />
      {id !== 'makinak' && (
        // The Nile on one trip, a pond stream on the other
        <mesh position={[id === 'egipto' ? 27.5 : 26, 0.05, 0]} rotation-x={-Math.PI / 2} material={water} receiveShadow>
          <planeGeometry args={[id === 'egipto' ? 8 : 4, 200, 6, 90]} />
        </mesh>
      )}
      {scenery[id].props.map(([m, x, z, s, yaw = 0], i) => (
        <Model key={i} id={m} position={[x, 0, z]} scale={s} rotation-y={yaw} />
      ))}
      {woods.length > 0 && (
        <>
          <Leaves list={woods} density={0.8} />
          {woods.map((t, i) => (
            <mesh key={i} position={[t.x, 2, t.z]} castShadow>
              <cylinderGeometry args={[0.34, 0.6, 5, 9]} />
              <meshStandardMaterial color="#6d4a32" roughness={0.9} />
            </mesh>
          ))}
        </>
      )}
      {id === 'makinak' && (
        <group ref={cars}>
          {Array.from({ length: 9 }, (_, i) => (
            <group key={i}>
              <mesh>
                <capsuleGeometry args={[0.42, 1.5, 6, 12]} />
                <meshStandardMaterial color={['#ffc21f', '#4fe0b0', '#ff6f5a'][i % 3]} emissive={['#ffc21f', '#4fe0b0', '#ff6f5a'][i % 3]} emissiveIntensity={0.7} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </>
  );
}
/** A city to walk around: discover its places, answer by going to them, then rebuild how things happen. */
function Bidaia({ id, rt, level, misses, round }: GameProps & { id: JourneyId }) {
  const j: Journey = journeys[id];
  const questions = useMemo(() => journeyQuestions(id, level, misses, Math.random), []);
  const orders = useMemo(() => journeyOrders(id, misses, Math.random), []);
  const [n, setN] = useState(0);
  const [touring, setTouring] = useState(level === 0);
  const [seen, setSeen] = useState<string[]>([]);
  const [placed, setPlaced] = useState(0);
  const [near, setNear] = useState(-1);
  const later = useLater();
  const live = useRef({ at: -1, busy: false, slip: false, placed: 0, seen: [] as string[], touring: level === 0 });
  const sorting = level === 2;
  const total = sorting ? orders.length : questions.length;
  const order = orders[Math.min(n, orders.length - 1)];
  const count = sorting ? order.steps.length : j.places.length;
  const spots = useMemo(
    () => Array.from({ length: count }, (_, i) => {
      const a = sorting ? ((i - (count - 1) / 2) * 0.62) : (i - (count - 1) / 2) * 0.6,
        r = sorting ? 11.5 : ring;
      return [Math.sin(a) * r, -Math.cos(a) * r, a] as const;
    }),
    [count, sorting],
  );
  useEffect(() => {
    openStage({ rim: field - 9, spawn: [0, sorting ? 4 : 5], follow: 1, lift: 1.5, posts: sorting ? [] : spots.map(([x, z]) => ({ x: x * 1.16, z: z * 1.16, r: 1.9 })) });
    return () => void (hand.act = null);
  }, []);
  function ask(k: number) {
    if (sorting) {
      const x = orders[k];
      show({ prompt: round.t(x.text), step: k, total, row: x.steps.map((s, i) => ({ label: i < live.current.placed ? round.t(s) : String(i + 1), color: '#2f8f63', on: i < live.current.placed })) });
    } else show({ prompt: round.t(questions[k].text), step: k, total, row: [] });
  }
  const tour = (list: string[]) => show({ prompt: round.t(tx('Visita los siete lugares. Acércate a cada uno para descubrirlo.', 'Bisitatu zazpi lekuak. Hurbildu bakoitzera ezagutzeko.', 'Visit all seven places. Walk up to each one to discover it.')), step: 0, total: total + 1, row: j.places.map((x) => ({ label: list.includes(x.id) ? round.t(x.name) : '?', color: '#b0632a', on: list.includes(x.id) })) });
  useEffect(() => {
    if (live.current.touring) tour([]);
    else ask(0);
  }, []);
  function next() {
    const v = live.current;
    v.busy = v.slip = false;
    v.placed = 0;
    setPlaced(0);
    if (n + 1 === total) return round.end();
    setN(n + 1);
    ask(n + 1);
  }
  function answer(i: number) {
    const v = live.current;
    if (v.busy || v.touring) return;
    const [x, z] = spots[i];
    if (sorting) {
      const step = order.mixed[i];
      if (step < v.placed) return;
      if (step === v.placed) {
        v.placed++;
        setPlaced(v.placed);
        AudioManager.playPianoNote(330 * 1.17 ** v.placed, 0.85, 0.45, 'crystal');
        burst(rt, x, z, '#ffd23e');
        ask(n);
        if (v.placed < order.steps.length) return;
        v.busy = true;
        if (!v.slip) round.good(order.key);
        cheer(rt, true);
        round.note(true, round.t(order.why));
        later(4.2, next);
      } else {
        v.slip = true;
        oops();
        round.bad(order.key, round.t(tx(`«${order.steps[step].es}» llega más tarde. ¿Qué tiene que pasar antes?`, `«${order.steps[step].eu}» geroago dator. Zer gertatu behar da aurretik?`, `“${order.steps[step].en}” comes later. What has to happen before it?`)), order.steps.map((x, k) => k + 1 + '. ' + round.t(x)).join(' → '));
      }
      return;
    }
    const q = questions[n],
      here = j.places[i];
    if (here.id === q.to) {
      v.busy = true;
      if (!v.slip) round.good(q.to);
      cheer(rt, true);
      burst(rt, x, z, '#ffd23e');
      round.note(true, round.t(q.why));
      later(4, next);
    } else {
      v.slip = true;
      oops();
      round.bad(q.to, `${round.t(here.name)}: ${round.t(here.fact)}`);
    }
  }
  useFrame(() => {
    const p = rt.current.playerPos,
      v = live.current;
    const i = spots.findIndex(([x, z]) => Math.hypot(p.x - x, p.z - z) < (sorting ? 1.8 : 2.7));
    if (i === v.at) return;
    v.at = i;
    setNear(i);
    if (v.touring) {
      if (i < 0) return tour(v.seen);
      const here = j.places[i];
      if (!v.seen.includes(here.id)) {
        v.seen = [...v.seen, here.id];
        setSeen(v.seen);
        AudioManager.playDiscovery();
        burst(rt, spots[i][0], spots[i][1], '#ffd23e');
      }
      tour(v.seen);
      show({ prompt: round.t(here.fact) });
      if (v.seen.length === j.places.length) {
        // Time to read the last one, then the questions begin.
        later(5.5, () => {
          if (!v.touring) return;
          v.touring = false;
          v.at = -2;
          setTouring(false);
          cheer(rt);
          ask(0);
        });
      }
      return;
    }
    const can = i >= 0 && !v.busy && (!sorting || order.mixed[i] >= v.placed);
    hand.act = can ? () => answer(i) : null;
    show({ act: can ? (sorting ? round.t(tx('Este es el siguiente paso', 'Hau da hurrengo urratsa', 'This is the next step')) : round.t(tx('Responder aquí', 'Hemen erantzun', 'Answer here'))) : null });
  });
  // The button always acts on what the player sees now.
  useEffect(() => {
    const i = live.current.at;
    if (i >= 0 && !touring && hand.act) hand.act = () => answer(i);
  });
  return (
    <>
      <City id={id} />
      {sorting
        ? spots.map(([x, z, a], i) => {
            const step = order.mixed[i],
              ok = step < placed;
            return (
              <group key={n + '-' + i} position={[x, 0, z]} rotation-y={-a}>
                <Goal x={0} z={0} r={1.8} color={ok ? '#7ff0a4' : '#fff1a0'} strong={i === near} />
                <Model id="tablet" scale={1.35} position-z={-0.9} />
                <Label text={(ok ? step + 1 + '. ' : '') + round.t(order.steps[step])} position-y={2.35} size={0.56} bg={ok ? '#1f7a4c' : '#17324b'} />
              </group>
            );
          })
        : j.places.map((x, i) => {
            const [a, b, yaw] = spots[i];
            const known = !touring || seen.includes(x.id);
            return (
              <group key={x.id}>
                <Goal x={a} z={b} r={2.6} color={touring && seen.includes(x.id) ? '#7ff0a4' : '#fff1a0'} strong={!touring || !seen.includes(x.id)} />
                {x.id === 'pond' && (
                  <mesh position={[a * 1.16, 0.03, b * 1.16]} rotation-x={-Math.PI / 2} receiveShadow>
                    <circleGeometry args={[2.7, 40]} />
                    <meshStandardMaterial color="#2f9fc4" roughness={0.12} metalness={0.1} />
                  </mesh>
                )}
                <Exhibit id={x.model} position={[a * 1.16, 0, b * 1.16]} rotation-y={-yaw} scale={x.scale} />
                <Label text={known ? round.t(x.name) : '?'} position={[a * 1.16, 4.6, b * 1.16]} size={0.95} bg={known ? '#17324b' : '#a8701c'} />
              </group>
            );
          })}
    </>
  );
}
export const Egipto = (p: GameProps) => <Bidaia {...p} id="egipto" />;
export const Makinak = (p: GameProps) => <Bidaia {...p} id="makinak" />;
export const Bizia = (p: GameProps) => <Bidaia {...p} id="bizia" />;
export const bidaiaHow = tx(
  'Recorre la ciudad y descubre sus siete lugares. Después responde a las preguntas yendo al sitio correcto.',
  'Ibili hirian eta ezagutu haren zazpi lekuak. Gero, erantzun galderei leku zuzenera joanez.',
  'Walk around the city and discover its seven places. Then answer the questions by going to the right one.',
);

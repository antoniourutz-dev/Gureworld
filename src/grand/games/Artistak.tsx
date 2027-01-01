import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { artistRounds, type Artist } from '../logic/artistak';
import { tx } from '../logic/util';
import { burst, cheer, Deck, Goal, Label, oops, useLater, type GameProps } from '../Kit';
import { painting } from '../paintings';
import { openStage } from '../stage';
import { show } from '../store';

function Frame({ id, seed, w }: { id: string; seed: number; w: number }) {
  const map = useMemo(() => painting(id, seed), [id, seed]);
  useEffect(() => () => map.dispose(), [map]);
  const h = w * (500 / 720);
  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[w + 0.62, h + 0.62, 0.2]} />
        <meshStandardMaterial color="#6e4a1f" metalness={0.2} roughness={0.5} />
      </mesh>
      <mesh position-z={0.06}>
        <boxGeometry args={[w + 0.4, h + 0.4, 0.2]} />
        <meshStandardMaterial color="#e3b34a" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position-z={0.172}>
        <planeGeometry args={[w, h]} />
        {/* Lit by its own lamp, so the colours are the painter's */}
        <meshBasicMaterial map={map} />
      </mesh>
    </group>
  );
}
/** A museum where you answer by walking. Easy: name the painter. Hard: find the picture. */
export function Artistak({ rt, level, misses, round }: GameProps) {
  const rounds = useMemo(() => artistRounds(level, misses, Math.random), []);
  const [n, setN] = useState(0);
  const [out, setOut] = useState<string[]>([]);
  const later = useLater();
  const busy = useRef(false);
  /** The circle under the player, and for how long. Nine means it has already been counted. */
  const on = useRef({ i: -1, for: 0 });
  const under = () => spots.findIndex(([x, z]) => Math.hypot(rt.current.playerPos.x - x, rt.current.playerPos.z - z) < 1.35);
  const slip = useRef(false);
  const q = rounds[n],
    find = level === 2;
  const spots = q.options.map((_, i) => {
    const a = (i - (q.options.length - 1) / 2) * (find ? 0.56 : 0.5);
    return find ? ([Math.sin(a) * 7.4, 1.4 - Math.cos(a) * 7.4, a] as const) : ([Math.sin(a) * 7.2, 4 - Math.cos(a) * 7.2, a] as const);
  });
  useEffect(() => openStage({ rim: 11.2, spawn: [0, 4.6], lift: find ? 2.2 : 3.4 }), []);
  useEffect(() => {
    busy.current = slip.current = false;
    // Whoever is still on the circle of the last answer has not chosen yet.
    on.current = { i: under(), for: 9 };
    setOut([]);
    show({
      step: n,
      total: rounds.length,
      row: [],
      prompt: find
        ? round.t(tx(`Busca el cuadro hecho como ${q.answer.name}`, `Bilatu ${q.answer.name} bezala egindako koadroa`, `Find the picture made like ${q.answer.name}`))
        : level === 0
          ? round.t(tx(`¿Quién trabajaba así? Mira: ${q.answer.clue.es}`, `Nork egiten zuen horrela? Begiratu: ${q.answer.clue.eu}`, `Who worked like this? Look: ${q.answer.clue.en}`))
          : round.t(tx('Observa la técnica. ¿De quién es este estilo?', 'Aztertu teknika. Norena da estilo hau?', 'Study the technique. Whose style is this?')),
    });
  }, [n]);
  function choose(i: number) {
    const a: Artist = q.options[i];
    if (busy.current || out.includes(a.id)) return;
    const [x, z] = spots[i];
    if (a === q.answer) {
      busy.current = true;
      if (!slip.current) round.good(a.id);
      cheer(rt, true);
      burst(rt, x, z, '#ffd23e');
      round.note(true, `${a.name}: ${round.t(a.fact)}`);
      later(4.2, () => (n + 1 === rounds.length ? round.end() : setN(n + 1)));
    } else {
      slip.current = true;
      oops();
      setOut((o) => [...o, a.id]);
      round.bad(q.answer.id, round.t(tx(`${a.name} se reconoce por otra cosa: ${a.clue.es}.`, `${a.name} beste gauza batengatik ezagutzen da: ${a.clue.eu}.`, `You can tell ${a.name} by something else: ${a.clue.en}.`)));
    }
  }
  useFrame((_, dt) => {
    if (rt.current.controlsLocked) return;
    const i = under();
    if (i !== on.current.i) on.current = { i, for: 0 };
    // Stopping on a circle is the answer. Walking across one is not.
    if (i >= 0 && rt.current.isGrounded && !rt.current.isMoving && (on.current.for += dt) > 0.28 && on.current.for < 9) {
      on.current.for = 9;
      choose(i);
    }
  });
  return (
    <>
      <Deck id="artistak" />
      {/* Curved museum wall */}
      {(
        [
          [4.6, 12.3, 9.2, '#a8445f'],
          [0.75, 12.18, 1.5, '#5a3320'],
          [1.56, 12.12, 0.14, '#e3b34a'],
          [9.05, 12.12, 0.4, '#e3b34a'],
        ] as const
      ).map(([y, r, h, c]) => (
        <mesh key={y} position-y={y} rotation-y={Math.PI * 0.4} receiveShadow>
          <cylinderGeometry args={[r, r, h, 72, 1, true, 0, Math.PI * 1.2]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.22} roughness={0.8} side={2} />
        </mesh>
      ))}
      {[-1.72, -1.12, -0.62, 0.62, 1.12, 1.72].map((a) => (
        <group key={a} position={[Math.sin(a) * 11.9, 0, -Math.cos(a) * 11.9]}>
          <mesh position-y={4.5} castShadow>
            <cylinderGeometry args={[0.36, 0.42, 9, 20]} />
            <meshStandardMaterial color="#fff3df" roughness={0.45} />
          </mesh>
          {[0.25, 8.75].map((y) => (
            <mesh key={y} position-y={y}>
              <cylinderGeometry args={[0.58, 0.58, 0.5, 20]} />
              <meshStandardMaterial color="#e3b34a" metalness={0.5} roughness={0.35} />
            </mesh>
          ))}
        </group>
      ))}
      {!find && (
        <group key={n} position={[0, 4.75, -10.9]}>
          <Frame id={q.answer.id} seed={q.seed} w={8.8} />
        </group>
      )}
      {spots.map(([x, z, a], i) => {
        const o = q.options[i],
          gone = out.includes(o.id);
        return (
          <group key={n + o.id}>
            <Goal x={x} z={z} r={1.35} color={gone ? '#8a8f98' : '#ffe08a'} strong={!gone} />
            {find ? (
              <group position={[Math.sin(a) * 10.6, 3.5, 1.4 - Math.cos(a) * 10.6]} rotation-y={-a} visible={!gone}>
                <Frame id={o.id} seed={q.seed + i * 13} w={4.6} />
              </group>
            ) : (
              <Label text={o.name} position={[x, 1.1, z - 1.1]} size={0.74} bg={gone ? '#5a6068' : '#17324b'} />
            )}
          </group>
        );
      })}
    </>
  );
}
export const artistakHow = tx(
  'Mira los cuadros, fíjate en la técnica y párate en el círculo correcto. Son cuadros inventados para el juego que usan la forma de trabajar de cada artista.',
  'Begiratu koadroei, erreparatu teknikari eta gelditu zirkulu zuzenean. Jokorako asmatutako koadroak dira, artista bakoitzaren lan egiteko modua erabiltzen dutenak.',
  'Look at the pictures, notice the technique and stop on the right circle. They are pictures invented for this game that use each artist’s way of working.',
);

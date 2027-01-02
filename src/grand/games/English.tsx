import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Pip } from '../../labs/Models';
import { Colette } from '../../french/Colette';
import { commands, flags, ordres, pipTurns, props, type Act } from '../logic/english';
import { tx } from '../logic/util';
import { burst, cheer, Deck, Goal, Label, Model, near, oops, useLater, type GameProps } from '../Kit';
import type { ModelId } from '../models';
import { openStage } from '../stage';
import { say, show } from '../store';

function FlagPole({ x, z, hex }: { x: number; z: number; hex: string }) {
  const cloth = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => void (cloth.current!.rotation.y = Math.sin(clock.elapsedTime * 2.4 + x) * 0.22));
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={1.6} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 3.2, 10]} />
        <meshStandardMaterial color="#fff7e8" />
      </mesh>
      <mesh ref={cloth} position={[0, 2.65, 0]} castShadow>
        <boxGeometry args={[2.1, 1, 0.07]} />
        <meshStandardMaterial color={hex} roughness={0.7} />
      </mesh>
      <mesh position-y={3.25}>
        <sphereGeometry args={[0.14, 12, 10]} />
        <meshStandardMaterial color="#ffc93f" metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  );
}
/** Pip says: listen in English, move your body, and ignore what Pip did not say. */
export const English = (p: GameProps) => <Says {...p} fr={false} />;
export const French = (p: GameProps) => <Says {...p} fr />;
function Says({ rt, level, misses, round, lang, fr }: GameProps & { fr: boolean }) {
  const list = useMemo(() => pipTurns(level, misses, Math.random, 7, fr ? ordres : commands), []);
  const who = fr ? 'Colette a dit' : 'Pip says',
    voice = fr ? 'fr-FR' : 'en-GB';
  const [n, setN] = useState(0);
  const [mood, setMood] = useState<'talk' | 'happy' | ''>('talk');
  const later = useLater();
  const turn = list[n];
  const s = useRef({ open: false, at: 0, left: 0, calm: 0, up: false, was: [] as boolean[] });
  useEffect(() => openStage({ rim: 11.6, spawn: [0, 1.8], lift: 1.6, posts: [...Object.values(props).map(({ x, z, r }) => ({ x, z, r })), ...Object.values(flags).map(({ x, z }) => ({ x, z, r: 0.2 }))] }), []);
  useEffect(() => {
    const line = turn.says ? `${who}${fr ? ' : ' : ': '}${turn.text}` : turn.text[0].toUpperCase() + turn.text.slice(1);
    setMood('talk');
    rt.current.emoteTimer = 0;
    s.current = { open: false, at: 0, left: turn.seconds, calm: 0, up: true, was: turn.acts.map((a) => a.kind === 'go' && near(rt, a.x, a.z, a.r)) };
    show({ prompt: line, help: fr ? (turn.says ? round.t(tx('Colette dice: ', 'Colettek dio: ', 'Colette says: ')) : round.t(tx('(Colette no lo ha dicho) ', '(Colettek ez du esan) ', '(Colette did not say it) '))) + (turn[lang] ?? '') : lang === 'en' ? '' : (turn.says ? round.t(tx('Pip dice: ', 'Pipek dio: ', '')) : round.t(tx('(Pip no lo ha dicho) ', '(Pipek ez du esan) ', ''))) + turn[lang], voice, step: n, total: list.length, clock: null });
    say(line, voice);
    later(1.1, () => {
      s.current.open = true;
      show({ clock: { n, seconds: turn.seconds } });
    });
  }, [n]);
  function close(ok: boolean, why = '') {
    s.current.open = false;
    show({ clock: null });
    if (ok) {
      if (!round.missed.has(turn.key)) round.good(turn.key);
      setMood('happy');
      cheer(rt);
      burst(rt, rt.current.playerPos.x, rt.current.playerPos.z, '#ffd23e', 'star', 1);
      round.note(true, turn.says ? (fr ? 'Bravo !' : 'Well done!') : round.t(tx(`¡Bien visto! Faltaba «${who}».`, `Oso ondo! «${who}» falta zen.`, `Well spotted! No “${who}”.`)));
    } else {
      setMood('');
      oops();
      round.bad(turn.key, why);
    }
    later(ok ? 1.9 : 3.4, () => (n + 1 === list.length ? round.end() : setN(n + 1)));
  }
  useFrame((_, dt) => {
    const q = s.current,
      r = rt.current;
    const inAir = !r.isGrounded && r.playerVel.y > 1.5;
    const jumped = inAir && !q.up;
    q.up = !r.isGrounded;
    // Nothing counts while the game is paused or Kimu is talking.
    if (!q.open || r.controlsLocked) return;
    q.left -= dt;
    const meaning = lang === 'en' && !fr ? turn.text : `“${turn.text}” = ${turn[lang]}`;
    /** An act counts when it starts, so standing in the right place beforehand is no trap. */
    const doing = (a: Act, i: number) => {
      if (a.kind === 'jump') return jumped;
      if (a.kind === 'wave') return r.emoteTimer > 0.4;
      if (a.kind === 'go') {
        const here = near(rt, a.x, a.z, a.r),
          fresh = here && !q.was[i];
        q.was[i] = here;
        return turn.says ? here && r.isGrounded : fresh;
      }
      return false;
    };
    if (!turn.says) {
      if (doing(turn.acts[0], 0)) return close(false, round.t(tx(`No ha dicho «${who}». Había que quedarse sin hacerlo.`, `Ez du «${who}» esan. Ez zenuen egin behar.`, `There was no “${who}”, so you should not do it.`)));
      if (q.left <= 0) close(true);
      return;
    }
    const act = turn.acts[q.at];
    if (act.kind === 'still') {
      if (turn.seconds - q.left < 1.3) return;
      if (r.isMoving || !r.isGrounded) return close(false, meaning);
      q.calm += dt;
      if (q.calm > 2.4) close(true);
      return;
    }
    if (doing(act, q.at)) {
      q.at++;
      if (q.at === turn.acts.length) return close(true);
      burst(rt, r.playerPos.x, r.playerPos.z, '#8fe3ff', 'bounce');
      if (act.kind === 'wave') r.emoteTimer = 0;
      return;
    }
    const ahead = turn.acts[q.at + 1];
    if (ahead && doing(ahead, q.at + 1)) return close(false, `${round.t(tx('El orden importa', 'Ordena garrantzitsua da', 'The order matters'))}: ${meaning}`);
    if (q.left <= 0) close(false, meaning);
  });
  return (
    <>
      <Deck id={fr ? 'french' : 'english'} />
      {Object.entries(flags).map(([id, f]) => (
        <group key={id}>
          <Goal x={f.x} z={f.z} r={1.5} color={f.hex} />
          <FlagPole {...f} />
        </group>
      ))}
      {Object.entries(props).map(([id, p]) => (
        <group key={id} position={[p.x, 0, p.z]}>
          <Model id={id as ModelId} />
          {level > 0 && <Label text={fr ? { barrel: 'le tonneau', anchor: 'l’ancre', boat: 'le bateau', crate: 'la caisse' }[id as 'boat'] : id} position-y={id === 'boat' ? 3.9 : 2.9} size={0.55} bg="#1d5a83" />}
        </group>
      ))}
      <group position={[0, 0, -11.2]}>
        <mesh position-y={0.7} castShadow>
          <cylinderGeometry args={[1.3, 1.5, 1.4, 24]} />
          <meshStandardMaterial color="#d9523a" />
        </mesh>
        <group position-y={1.4} scale={1.36}>
          {fr ? <Colette talk={mood === 'talk'} happy={mood === 'happy'} /> : <Pip talk={mood === 'talk'} happy={mood === 'happy'} />}
        </group>
      </group>
    </>
  );
}
export const englishHow = tx(
  'El pingüino Pip da órdenes en inglés. Haz lo que diga solo si empieza por «Pip says». Si no lo dice, ¡no lo hagas!',
  'Pip pinguinoak ingelesez aginduak ematen ditu. Bete «Pip says» esaten duenean bakarrik. Bestela, ez egin!',
  'Pip the penguin gives orders. Obey only when they start with “Pip says”. Otherwise, do not do it!',
);
export const frenchHow = tx(
  'La gallina Colette da órdenes en francés. Haz lo que diga solo si empieza por «Colette a dit». Si no lo dice, ¡no lo hagas!',
  'Colette oiloak frantsesez aginduak ematen ditu. Bete «Colette a dit» esaten duenean bakarrik. Bestela, ez egin!',
  'Colette the hen gives orders in French. Obey only when they start with “Colette a dit”. Otherwise, do not do it!',
);

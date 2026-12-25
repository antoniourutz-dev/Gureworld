import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioManager } from '../../systems/AudioManager';
import { doinuTunes, notes, pitch } from '../logic/doinu';
import { tx } from '../logic/util';
import { burst, cheer, Deck, FloorText, oops, useLater, type GameProps } from '../Kit';
import { openStage } from '../stage';
import { hand, show } from '../store';

const colours = ['#e8412f', '#f58a1f', '#ffd021', '#36b052', '#1fb6b0', '#2f74e0', '#8b4bc9', '#ff5a7a'];
/** Keys fan out in front of the player, low to the left. */
const pads = notes.map((_, i) => {
  const a = -1.75 + i * 0.5;
  return [Math.sin(a) * 7.4, -Math.cos(a) * 7.4 + 2, a] as const;
});

/** Treble clef, curled around the Sol line. */
const clef = new THREE.TubeGeometry(
  new THREE.CatmullRomCurve3(
    [[0, -0.4], [0.2, -0.28], [0.26, -0.5], [0.05, -0.7], [-0.27, -0.58], [-0.34, -0.2], [-0.05, 0.32], [0.24, 0.8], [0.2, 1.36], [0.02, 1.5], [-0.12, 1.1], [0.02, 0.2], [0.18, -1.1], [0.06, -1.5], [-0.18, -1.42]].map(([x, y]) => new THREE.Vector3(x, y, 0)),
  ),
  70,
  0.055,
  7,
);
function Staff({ heard, hide }: { heard: number[]; hide: boolean }) {
  return (
    <group position={[0, 3.3, -9.4]}>
      <mesh>
        <boxGeometry args={[11, 4, 0.2]} />
        <meshStandardMaterial color="#fff8e6" roughness={0.9} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[0, -0.9 + i * 0.5, 0.12]}>
          <boxGeometry args={[10, 0.045, 0.02]} />
          <meshBasicMaterial color="#2a2340" />
        </mesh>
      ))}
      <mesh geometry={clef} position={[-4.4, 0, 0.16]} dispose={null}>
        <meshBasicMaterial color="#2a2340" />
      </mesh>
      {!hide &&
        heard.map((n, i) => {
          // Do sits on a ledger line under the staff. Each note climbs half a gap.
          const y = -1.4 + n * 0.25,
            x = (i - (heard.length - 1) / 2) * 1.55 + 0.5;
          return (
            <group key={i} position={[x, y, 0.16]}>
              <mesh scale={[1.3, 1, 0.4]} rotation-z={0.35}>
                <sphereGeometry args={[0.235, 16, 12]} />
                <meshBasicMaterial color="#2a2340" />
              </mesh>
              <mesh position={[n < 6 ? 0.27 : -0.27, n < 6 ? 0.72 : -0.72, 0]}>
                <boxGeometry args={[0.06, 1.45, 0.04]} />
                <meshBasicMaterial color="#2a2340" />
              </mesh>
              {n === 0 && (
                <mesh>
                  <boxGeometry args={[0.95, 0.045, 0.03]} />
                  <meshBasicMaterial color="#2a2340" />
                </mesh>
              )}
            </group>
          );
        })}
      <mesh position={[0, 2.12, 0]}>
        <boxGeometry args={[11.4, 0.3, 0.4]} />
        <meshStandardMaterial color="#5d3aa6" />
      </mesh>
      {[-5.2, 5.2].map((x) => (
        <mesh key={x} position={[x, -2.6, 0]}>
          <cylinderGeometry args={[0.16, 0.2, 1.4, 10]} />
          <meshStandardMaterial color="#5d3aa6" />
        </mesh>
      ))}
    </group>
  );
}
/** A piano you play with your feet. */
export function Doinu({ rt, level, round }: GameProps) {
  const tunes = useMemo(() => doinuTunes(level, Math.random), []);
  const [n, setN] = useState(0);
  const later = useLater();
  const tune = tunes[n];
  /** Tunes played by ear appear on the staff once solved, to join sound and symbol. */
  const [seen, setSeen] = useState(false);
  const lit = useRef<number[]>(notes.map(() => 0));
  const keys = useRef<(THREE.Mesh | null)[]>([]);
  const s = useRef({ at: 0, on: -1, wait: true, slips: 0 });
  const row = (done: number) => show({ row: tune.answer.map((k, i) => ({ label: i < done ? notes[k] : '?', color: i < done ? colours[k] : '#5a4a86', on: i < done })) });
  function ring(k: number) {
    lit.current[k] = 1;
    AudioManager.playPianoNote(pitch[k], 0.9, 0.55, 'piano');
  }
  function listen(first = false) {
    if (s.current.wait && !first) return;
    s.current.wait = true;
    s.current.at = 0;
    row(0);
    if (tune.turn === 'read') {
      // Time to step off the key that ended the last tune.
      later(0.6, () => (s.current.wait = false));
      return;
    }
    tune.heard.forEach((k, i) => later(0.7 + i * 0.62, () => ring(k)));
    later(0.8 + tune.heard.length * 0.62, () => (s.current.wait = false));
  }
  useEffect(() => {
    setSeen(false);
    if (!n) openStage({ rim: 10.4, spawn: [0, 2], lift: 3 });
    s.current = { at: 0, on: s.current.on, wait: true, slips: 0 };
    show({ prompt: round.t(tune.prompt), step: n, total: tunes.length, act: tune.turn === 'read' ? null : round.t(tx('Oír otra vez', 'Entzun berriro', 'Hear it again')) });
    hand.act = tune.turn === 'read' ? null : () => listen();
    listen(true);
  }, [n]);
  useFrame((_, dt) => {
    const p = rt.current.playerPos,
      q = s.current;
    const on = pads.findIndex(([x, z]) => Math.hypot(p.x - x, p.z - z) < 1.42);
    if (on !== q.on) {
      q.on = on;
      if (on >= 0 && !q.wait && rt.current.isGrounded) {
        ring(on);
        const [x, z] = pads[on];
        if (on === tune.answer[q.at]) {
          q.at++;
          row(q.at);
          burst(rt, x, z, colours[on]);
          if (q.at === tune.answer.length) {
            q.wait = true;
            if (!q.slips) round.good(tune.turn);
            setSeen(true);
            cheer(rt, true);
            round.note(true, tune.heard.map((k) => notes[k]).join(' · '));
            later(2.2, () => (n + 1 === tunes.length ? round.end() : setN(n + 1)));
          }
        } else {
          const want = tune.answer[q.at];
          q.slips++;
          q.at = 0;
          oops();
          round.bad(
            tune.turn,
            on < want
              ? round.t(tx(`${notes[on]} es más grave que la nota que toca. Sube hacia la derecha.`, `${notes[on]} behar dena baino baxuagoa da. Joan eskuinera.`, `${notes[on]} is lower than the note you need. Move to the right.`))
              : round.t(tx(`${notes[on]} es más aguda que la nota que toca. Baja hacia la izquierda.`, `${notes[on]} behar dena baino altuagoa da. Joan ezkerrera.`, `${notes[on]} is higher than the note you need. Move to the left.`)),
          );
          q.wait = true;
          later(1.5, () => {
            q.wait = false;
            listen();
          });
        }
      } else if (on >= 0 && !rt.current.isGrounded) q.on = -1;
    }
    keys.current.forEach((m, i) => {
      if (!m) return;
      lit.current[i] = Math.max(0, lit.current[i] - dt * 1.8);
      (m.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.06 + lit.current[i] * 1.1;
      m.position.y = 0.09 - (i === on ? 0.05 : 0);
    });
  });
  return (
    <>
      <Deck id="doinu" />
      <Staff heard={tune.heard} hide={tune.turn !== 'read' && !seen} />
      {pads.map(([x, z, a], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh ref={(m) => void (keys.current[i] = m)} position-y={0.09} receiveShadow>
            <cylinderGeometry args={[1.42, 1.52, 0.2, 36]} />
            <meshStandardMaterial color={colours[i]} emissive={colours[i]} roughness={0.35} />
          </mesh>
          <group position-y={0.2} rotation-y={-a * 0.25}>
            <FloorText text={i === 7 ? 'Do ↑' : notes[i]} size={1.3} fg={i === 2 ? '#4a3400' : '#ffffff'} />
          </group>
        </group>
      ))}
    </>
  );
}
export const doinuHow = tx(
  'Escucha la melodía y tócala pisando las teclas. Las graves están a la izquierda y las agudas, a la derecha.',
  'Entzun doinua eta jo teklak zapalduz. Baxuak ezkerrean daude eta altuak eskuinean.',
  'Listen to the melody and play it by stepping on the keys. Low notes are on the left, high notes on the right.',
);

import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioManager } from '../../systems/AudioManager';
import { centre, kuWaves, needed, side } from '../logic/ku';
import { tx } from '../logic/util';
import { burst, cheer, FloorText, oops, useLater, type GameProps } from '../Kit';
import { openStage, stageY } from '../stage';
import { show } from '../store';

const gap = 3.1,
  half = 1.36;
const spot = (i: number) => [((i % side) - 2) * gap, (Math.floor(i / side) - 2) * gap] as const;
const colours = ['#2f8fdd', '#3aa0e8'];

/** Islands of numbers: land only on the ones that obey the rule. The rest break. */
export function Ku({ rt, level, misses, round }: GameProps) {
  const waves = useMemo(() => kuWaves(level, misses, Math.random), []);
  const [n, setN] = useState(0);
  const later = useLater();
  const state = useRef<string[]>([]);
  const tiles = useRef<(THREE.Group | null)[]>([]);
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const on = useRef({ i: -1, for: 0, hop: false });
  const high = useRef(0);
  /** Nothing counts until the player has stood on the star. */
  const ready = useRef(false);
  const begun = useRef(-1);
  const wave = waves[n];
  if (begun.current !== n) {
    begun.current = n;
    ready.current = false;
    state.current = wave.tiles.map(() => 'up');
    on.current = { i: centre, for: 0, hop: false };
    openStage({
      rim: 0,
      spawn: [0, 0],
      follow: 0.12,
      lift: -1.15,
      falls: 0,
      solid: (x, z) => {
        const cx = Math.round(x / gap) + 2,
          cz = Math.round(z / gap) + 2;
        const i = cz * side + cx;
        return cx >= 0 && cx < side && cz >= 0 && cz < side && state.current[i] !== 'gone' && Math.abs(x - (cx - 2) * gap) < half && Math.abs(z - (cz - 2) * gap) < half;
      },
    });
    queueMicrotask(() => show({ prompt: round.t(wave.prompt), step: n, total: waves.length, row: Array.from({ length: needed }, () => ({ label: '', color: '#ffd23e', on: false })) }));
  }
  useFrame(({ clock }, dt) => {
    const r = rt.current,
      s = state.current;
    let at = -1;
    if (r.isGrounded && Math.abs(r.playerPos.y - stageY) < 0.1) {
      const cx = Math.round(r.playerPos.x / gap) + 2,
        cz = Math.round(r.playerPos.z / gap) + 2;
      if (cx >= 0 && cx < side && cz >= 0 && cz < side) at = cz * side + cx;
    }
    if (at !== on.current.i) on.current = { i: at, for: 0, hop: high.current > 0.4 };
    high.current = r.isGrounded ? 0 : Math.max(high.current, r.playerPos.y - stageY);
    on.current.for += dt;
    if (at === centre) ready.current = true;
    // Walking across is safe. Jumping onto a tile, or stopping on it, is an answer.
    if (ready.current && at >= 0 && at !== centre && s[at] === 'up' && on.current.for > (on.current.hop ? 0.12 : 0.3) && (on.current.hop || !r.isMoving)) {
      const t = wave.tiles[at],
        [x, z] = spot(at);
      if (t.ok) {
        s[at] = 'won';
        const got = s.filter((v) => v === 'won').length;
        AudioManager.playPianoNote(392 * 2 ** ([0, 2, 4, 5, 7, 12][got - 1] / 12), 0.8, 0.4, 'piano');
        burst(rt, x, z, '#ffe066');
        show({ row: Array.from({ length: needed }, (_, i) => ({ label: '', color: '#ffd23e', on: i < got })) });
        if (got === needed) {
          round.good(wave.key);
          cheer(rt, true);
          s.forEach((v, i) => v === 'up' && i !== centre && (s[i] = 'falling'));
          burst(rt, x, z, '#ffffff', 'ring', 1);
          later(1.9, () => {
            if (n + 1 === waves.length) return round.end();
            rt.current.teleportQueue = { x: 0, y: stageY, z: 0, yaw: Math.PI };
            setN(n + 1);
          });
        }
      } else {
        s[at] = 'crack';
        oops();
        round.bad(wave.key, round.t(wave.why(t.label)));
        burst(rt, x, z, '#ff7a5c', 'bounce', 0.2);
        later(0.65, () => {
          // The next wave may already be up.
          if (begun.current === n && state.current === s && s[at] === 'crack') s[at] = 'gone';
        });
      }
    }
    tiles.current.forEach((g, i) => {
      if (!g || !s[i]) return;
      const down = s[i] === 'gone' || s[i] === 'falling';
      g.position.y = down ? g.position.y - dt * (6 - g.position.y * 1.4) : THREE.MathUtils.damp(g.position.y, i === at ? -0.07 : 0, 9, dt);
      g.visible = g.position.y > -40;
      g.rotation.z = s[i] === 'crack' ? Math.sin(clock.elapsedTime * 60) * 0.03 : down ? g.rotation.z + dt * 0.5 : 0;
      const m = mats.current[i];
      if (m) m.color.set(s[i] === 'won' ? '#35b56a' : s[i] === 'crack' || down ? '#e2543f' : i === centre ? '#f0a020' : colours[i % 2]);
    });
  });
  return (
    <group key={n}>
      {wave.tiles.map((t, i) => {
        const [x, z] = spot(i);
        return (
          <group key={i} position={[x, -9 - (i % 7), z]} ref={(g) => void (tiles.current[i] = g)}>
            <mesh position-y={-0.22} receiveShadow castShadow>
              <boxGeometry args={[half * 2, 0.44, half * 2]} />
              <meshStandardMaterial ref={(m) => void (mats.current[i] = m)} roughness={0.42} />
            </mesh>
            <mesh position-y={-0.62}>
              <boxGeometry args={[half * 1.7, 0.42, half * 1.7]} />
              <meshStandardMaterial color="#1c4f86" />
            </mesh>
            <FloorText text={t.label} size={1.7} />
          </group>
        );
      })}
    </group>
  );
}
export const kuHow = tx(
  'Salta de isla en isla y pisa solo los números que cumplen la regla. Los demás se rompen bajo tus pies.',
  'Egin salto uhartez uharte eta zapaldu araua betetzen duten zenbakiak bakarrik. Besteak oinpean hautsiko dira.',
  'Jump from island to island and land only on numbers that fit the rule. The others break under your feet.',
);

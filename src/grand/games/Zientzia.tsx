import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioManager } from '../../systems/AudioManager';
import { aligned, board, circuit, live, materials, type Circuit } from '../logic/zientzia';
import { tx } from '../logic/util';
import { burst, cheer, Deck, Label, Model, oops, useLanding, useLater, type GameProps } from '../Kit';
import { openStage } from '../stage';
import { show } from '../store';
import { useCarry } from '../useCarry';

const gap = 2.7;
const at = (i: number) => [((i % board) - 2) * gap, (Math.floor(i / board) - 2) * gap] as const;
const turnsIn = 3;

function Wire({ shape, on }: { shape: 'straight' | 'corner'; on: boolean }) {
  const mat = <meshStandardMaterial color={on ? '#ffe45c' : '#c9773b'} emissive={on ? '#ffb300' : '#000000'} emissiveIntensity={on ? 1.1 : 0} roughness={0.35} metalness={0.4} />;
  return (
    <group position-y={0.24}>
      {(shape === 'straight' ? [0, 2] : [0, 1]).map((d) => (
        <mesh key={d} position={[[0, 0.62, 0, -0.62][d], 0, [-0.62, 0, 0.62, 0][d]]}>
          <boxGeometry args={d % 2 ? [1.36, 0.18, 0.34] : [0.34, 0.18, 1.36]} />
          {mat}
        </mesh>
      ))}
      <mesh>
        <cylinderGeometry args={[0.32, 0.32, 0.2, 20]} />
        {mat}
      </mesh>
    </group>
  );
}
function Bulb({ on }: { on: boolean }) {
  return (
    <group>
      <mesh position-y={0.5} castShadow>
        <cylinderGeometry args={[0.34, 0.44, 0.7, 20]} />
        <meshStandardMaterial color="#7d8794" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position-y={1.42}>
        <sphereGeometry args={[0.7, 24, 18]} />
        <meshStandardMaterial color={on ? '#fff0a0' : '#c7d6de'} emissive={on ? '#ffd23e' : '#000000'} emissiveIntensity={on ? 1.5 : 0} transparent opacity={on ? 0.98 : 0.6} roughness={0.12} />
      </mesh>
      {on && <pointLight position-y={1.6} color="#ffd970" intensity={26} distance={11} />}
    </group>
  );
}
/** Close the loop: turn wires by jumping on them and bridge the gaps with something that conducts. */
export function Zientzia({ rt, level, misses, round, lang }: GameProps) {
  const [n, setN] = useState(0);
  const [c, setC] = useState<Circuit>(() => circuit(level, misses, Math.random));
  const [blocks, setBlocks] = useState(() => place(c));
  const [, redraw] = useState(0);
  const [on, setOn] = useState(false);
  const spins = useRef<(THREE.Group | null)[]>([]);
  const landed = useLanding(rt);
  const later = useLater();
  const done = useRef(false);
  const slip = useRef(new Set<string>());
  function place(k: Circuit) {
    return k.blocks.map((id, i) => {
      const a = (i / k.blocks.length) * Math.PI * 2 + 0.55;
      return { id, x: Math.sin(a) * 9.9, z: Math.cos(a) * 9.9, fixed: false };
    });
  }
  useEffect(() => openStage({ rim: 11.4, spawn: [0, 8.6] }), []);
  useEffect(() => {
    show({ prompt: round.t(level===2 ?
      tx('Enciende las dos bombillas en serie', 'Piztu serieko bi bonbillak', 'Light both bulbs in series') :
      tx('Cierra el circuito para encender la bombilla', 'Itxi zirkuitua bonbilla pizteko', 'Close the circuit to light the bulb')), step: n, total: turnsIn });
  }, [n]);
  function check() {
    if (done.current || !live(c.tiles)) return;
    done.current = true;
    setOn(true);
    cheer(rt, true);
    burst(rt, 0, 0, '#ffe45c', 'ring', 1.2);
    round.note(true, level === 2 ? round.t(tx('Están en serie: si una bombilla se funde, se apagan las dos.', 'Seriean daude: bonbilla bat hondatzen bada, biak itzaltzen dira.', 'They are in series: if one bulb fails, both go out.')) : round.t(tx('La corriente sale de la pila, da toda la vuelta y regresa.', 'Korrontea pilatik ateratzen da, bira osoa egiten du eta itzuli egiten da.', 'Current leaves the battery, goes all the way round and returns.')));
    later(3, () => {
      if (n + 1 === turnsIn) return round.end();
      const next = circuit(level, [...misses, ...round.missed], Math.random);
      done.current = false;
      slip.current.clear();
      setOn(false);
      setC(next);
      setBlocks(place(next));
      setN(n + 1);
    });
  }
  const { slot } = useCarry(rt, blocks, round.t(tx('Colocar', 'Jarri', 'Place it')), (i) => {
    if (done.current) return;
    const p = rt.current.playerPos,
      b = blocks[i];
    const hole = c.tiles.findIndex((t, k) => t?.part === 'gap' && !t.material && Math.hypot(at(k)[0] - p.x, at(k)[1] - p.z) < 1.9);
    if (hole < 0) return;
    const m = materials[b.id];
    if (!m.ok) {
      oops();
      slip.current.add(b.id);
      round.bad(b.id, round.t(m.why));
      const home = place(c)[i];
      b.x = home.x;
      b.z = home.z;
      return;
    }
    [b.x, b.z] = at(hole);
    b.fixed = true;
    c.tiles[hole]!.material = b.id;
    burst(rt, b.x, b.z, m.colour);
    AudioManager.playPianoNote(523, 0.7, 0.4, 'crystal');
    round.good(b.id, round.t(m.why));
    redraw((v) => v + 1);
    check();
  });
  useFrame((_, dt) => {
    if (landed() && !done.current) {
      const p = rt.current.playerPos;
      const k = c.tiles.findIndex((t, j) => t?.part === 'wire' && Math.max(Math.abs(at(j)[0] - p.x), Math.abs(at(j)[1] - p.z)) < gap / 2);
      if (k >= 0) {
        const t = c.tiles[k]!;
        t.turn++;
        AudioManager.playPianoNote(aligned(t) ? 659 : 330, 0.5, 0.2, 'txalaparta');
        if (aligned(t)) burst(rt, ...at(k), '#8fe3ff', 'bounce', 0.3);
        redraw((v) => v + 1);
        check();
      }
    }
    spins.current.forEach((g, i) => {
      const t = c.tiles[i];
      if (g && t) g.rotation.y = THREE.MathUtils.damp(g.rotation.y, (-t.turn * Math.PI) / 2, 15, dt);
    });
  });
  return (
    <>
      <Deck id="zientzia" />
      {c.tiles.map((t, i) => {
        const [x, z] = at(i);
        return (
          <group key={n + '-' + i} position={[x, 0, z]}>
            <mesh position-y={0.05} receiveShadow>
              <boxGeometry args={[gap - 0.14, 0.12, gap - 0.14]} />
              <meshStandardMaterial color={t ? (t.part === 'gap' ? '#f4c95d' : '#3c5f8f') : '#b9c8d8'} roughness={0.6} />
            </mesh>
            {t && (
              <group ref={(g) => void (spins.current[i] = g)} rotation-y={(-t.turn * Math.PI) / 2}>
                {t.part === 'gap' ? (
                  [-1, 1].map((s) => (
                    <mesh key={s} position={[0, 0.24, s * 1.02]}>
                      <boxGeometry args={[0.34, 0.18, 0.56]} />
                      <meshStandardMaterial color={on ? '#ffe45c' : '#c9773b'} emissive={on ? '#ffb300' : '#000000'} />
                    </mesh>
                  ))
                ) : (
                  <Wire shape={t.shape} on={on} />
                )}
                {t.part === 'battery' && <Model id="battery" position-y={0.14} rotation-y={Math.PI / 2} />}
              </group>
            )}
            {t?.part === 'lamp' && <Bulb on={on} />}
          </group>
        );
      })}
      {blocks.map((b, i) => (
        <group key={n + b.id} ref={slot(i)} position={[b.x, 0, b.z]}>
          <Model id="block" color={materials[b.id].colour} />
          <Label text={materials[b.id].name[lang]} position-y={1.35} size={0.52} />
        </group>
      ))}
    </>
  );
}
export const zientziaHow = tx(
  'Salta sobre un cable para girarlo. Rellena los huecos amarillos con un material que conduzca la electricidad.',
  'Egin salto kable baten gainean biratzeko. Bete hutsune horiak elektrizitatea eroaten duen material batekin.',
  'Jump on a wire to turn it. Fill the yellow gaps with a material that conducts electricity.',
);

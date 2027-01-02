import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { AudioManager } from '../../systems/AudioManager';
import { hops, jauziHops, type JauziWorld } from '../logic/jauzi';
import { tx } from '../logic/util';
import { burst, cheer, floorTexture, Label, looks, Model, oops, useLater, type GameProps } from '../Kit';
import { openStage, stage } from '../stage';
import { hand, say, show } from '../store';

/** Rows of three platforms, one above the clouds after another. */
const gap = 6.4,
  lane = 4.5,
  half = 1.72,
  start = 4;
const rowZ = (i: number) => start - gap * (i + 1);
const pitch = (semi: number) => 261.63 * 2 ** (semi / 12);

const RoundedBox = ({ args: [w, h, d], radius, y, children }: { args: [number, number, number]; radius: number; y: number; children: ReactNode }) => {
  const geometry = useMemo(() => new RoundedBoxGeometry(w, h, d, 3, radius), [w, h, d, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position-y={y} castShadow receiveShadow>
      {children}
    </mesh>
  );
};
function Slab({ w, d, color, edge, rock, glow = 0, mosaic }: { mosaic?: THREE.Texture; w: number; d: number; color: string; edge: string; rock: string; glow?: number }) {
  // Wide pieces hang several stones underneath instead of one stretched one.
  const stones = Math.max(1, Math.round(w / d));
  return (
    <>
      <RoundedBox args={[w, 0.46, d]} radius={0.16} y={-0.23}>
        <meshStandardMaterial color={color} roughness={0.55} emissive={color} emissiveIntensity={glow} />
      </RoundedBox>
      <mesh position-y={0.006} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[w - 0.62, d - 0.62]} />
        <meshStandardMaterial map={mosaic} color="#ffffff" transparent opacity={mosaic ? 0.9 : 0.2} roughness={0.7} depthWrite={false} />
      </mesh>
      <RoundedBox args={[w + 0.24, 0.5, d + 0.24]} radius={0.18} y={-0.68}>
        <meshStandardMaterial color={edge} roughness={0.7} />
      </RoundedBox>
      {Array.from({ length: stones }, (_, i) => (
        <mesh key={i} position={[((i + 0.5) / stones - 0.5) * w, -1.6 - (i % 2) * 0.25, 0]} rotation={[Math.PI, i, 0]}>
          <coneGeometry args={[Math.min(w / stones, d) * 0.5, 1.7, 7]} />
          <meshStandardMaterial color={rock} roughness={0.95} flatShading />
        </mesh>
      ))}
    </>
  );
}
/** Jump to the right answer. A wrong platform breaks under your feet. */
function Jauzi({ world, rt, level, misses, round }: GameProps & { world: JauziWorld }) {
  const list = useMemo(() => jauziHops(world, level, misses, Math.random), []);
  const look = looks[world];
  const mosaic = useMemo(() => floorTexture(world), [world]);
  useEffect(() => () => mosaic.dispose(), [mosaic]);
  const [n, setN] = useState(0);
  const [broken, setBroken] = useState<string[]>([]);
  const later = useLater();
  const v = useRef({ n: 0, broken: new Set<string>(), falls: stage.falls, slip: false, done: false });
  const drops = useRef<Record<string, THREE.Group | null>>({});
  const cup = useRef<THREE.Group>(null);
  const label = (i: number, k: number) => round.t(list[i].pads[k]);

  /** Solid: the start, every row already crossed (joined into a bridge), and the row in play. */
  function solid(x: number, z: number) {
    const s = v.current;
    if (Math.abs(z - start) < 2.6 && Math.abs(x) < 3.6) return true;
    for (let i = 0; i <= Math.min(s.n, hops - 1); i++) {
      if (Math.abs(z - rowZ(i)) > half) continue;
      if (i < s.n) return Math.abs(x) < lane + half;
      return [-1, 0, 1].some((k) => Math.abs(x - k * lane) < half && !s.broken.has(i + ':' + (k + 1)));
    }
    return s.n === hops && Math.hypot(x, z - rowZ(hops) + 1) < 4.4;
  }
  function listen(i: number) {
    (list[i].sound ?? []).forEach((s, k) => later(0.25 + k * 0.52, () => v.current.n === i && AudioManager.playPianoNote(pitch(s), 0.95, 0.5, 'piano')));
  }
  function ask(i: number) {
    const h = list[i],
      again = h.sound ? () => listen(i) : null;
    const read = h.voice ? () => {
      if (!say(h.pads.map(pad => round.t(pad)).join('. '), h.voice!)) {
        round.note(false,round.t(tx('Lee las opciones en voz alta de izquierda a derecha.', 'Irakurri aukerak ozen ezkerretik eskuinera.', 'Read the choices aloud from left to right.')));
      }
    } : null;
    hand.act = again ?? read;
    show({
      prompt: round.t(h.ask), step: i, total: hops, voice: null,
      row: h.pads.map((pad,k) => ({ label: round.t(pad), color: ['#ffc93d', '#4fb6f0', '#ff8fb0'][k], on: false })),
      act: again ? round.t(tx('Escuchar otra vez', 'Entzun berriro', 'Listen again')) :
        read ? round.t(tx('Oír las opciones', 'Entzun aukerak', 'Hear the choices')) : null,
    });
    if (h.sound) later(0.5, () => listen(i));
  }
  useEffect(() => {
    openStage({ rim: 0, spawn: [0, start], follow: 1, lift: 1.7, solid });
    ask(0);
    return () => void (hand.act = null);
  }, []);
  useFrame(({ clock }, dt) => {
    const s = v.current,
      r = rt.current,
      p = r.playerPos;
    if (cup.current) {
      cup.current.rotation.y = clock.elapsedTime * 0.9;
      cup.current.position.y = 0.5 + Math.sin(clock.elapsedTime * 2) * 0.12;
    }
    for (const key of s.broken) {
      const g = drops.current[key];
      if (g && g.position.y > -26) {
        g.position.y -= dt * (3 + -g.position.y * 2.4);
        g.rotation.z += dt * 0.7;
        g.rotation.x += dt * 0.4;
      }
    }
    if (stage.falls !== s.falls) s.falls = stage.falls;
    if (s.done || !r.isGrounded) return;
    if (s.n === hops) {
      if (Math.hypot(p.x, p.z - rowZ(hops) + 1) < 4.2) {
        s.done = true;
        cheer(rt, true);
        burst(rt, 0, rowZ(hops) - 1, '#ffd23e');
        later(1.8, () => round.end());
      }
      return;
    }
    if (Math.abs(p.z - rowZ(s.n)) > half + 0.1) return;
    const k = [0, 1, 2].find((i) => Math.abs(p.x - (i - 1) * lane) < half + 0.1);
    if (k === undefined || s.broken.has(s.n + ':' + k)) return;
    const h = list[s.n];
    if (k === h.right) {
      const at = s.n;
      s.n++;
      if (!s.slip) round.good(h.key);
      s.slip = false;
      stage.spawn = [0, rowZ(at)];
      AudioManager.playPianoNote(pitch([0, 2, 4, 5, 7, 9, 12][at]), 0.9, 0.5, 'crystal');
      burst(rt, p.x, rowZ(at), '#ffd23e');
      round.note(true, round.t(h.why));
      setN(s.n);
      if (s.n < hops) later(0.5, () => ask(s.n));
      else {
        hand.act = null;
        show({ prompt: round.t(tx('¡Ya casi! Salta a por el trofeo.', 'Ia-ia! Egin salto garaikurra hartzera.', 'Nearly there! Jump to the trophy.')), step: hops - 1, act: null, row: [] });
      }
    } else {
      s.slip = true;
      s.broken.add(s.n + ':' + k);
      setBroken([...s.broken]);
      oops();
      round.bad(h.key, round.t(h.why), `${round.t(h.ask)} ${round.t(h.pads[h.right])}. ${round.t(h.why)}`);
    }
  });
  return (
    <>
      <group position={[0, 0, start]}>
        <Slab mosaic={mosaic} w={7.2} d={5.2} color={look.floor} edge={look.edge} rock={look.rock} />
      </group>
      {list.map((h, i) => {
        // The next two rows are in sight, so the way ahead is clear without giving answers early.
        if (i > n + 1) return null;
        const crossed = i < n;
        return (
          <group key={i} position={[0, 0, rowZ(i)]}>
            {crossed ? (
              <Slab w={(lane + half) * 2} d={half * 2} color="#5fce8b" edge="#2f8f63" rock={look.rock} glow={0.1} />
            ) : (
              [0, 1, 2].map((k) => {
                const key = i + ':' + k;
                return (
                  <group key={k} position-x={(k - 1) * lane}>
                    <group ref={(g) => void (drops.current[key] = g)}>
                      <Slab mosaic={i === n ? undefined : mosaic} w={half * 2} d={half * 2} color={broken.includes(key) ? '#8a8f98' : i === n ? ['#ffc93d', '#4fb6f0', '#ff8fb0'][k] : look.floor} edge={look.edge} rock={look.rock} glow={i === n ? 0.16 : 0} />
                    </group>
                    {i === n && !broken.includes(key) && <Label text={label(i, k)} position={[0, 0.95, -0.3]} size={Math.min(0.98, 7.1 / (label(i,k).length + 1.5))} />}
                  </group>
                );
              })
            )}
          </group>
        );
      })}
      {n >= hops - 1 && (
        <group position={[0, 0, rowZ(hops) - 1]}>
          <mesh position-y={-0.3} receiveShadow>
            <cylinderGeometry args={[4.5, 4.1, 0.6, 40]} />
            <meshStandardMaterial color="#fff1c4" roughness={0.6} />
          </mesh>
          <mesh position-y={-2.3} rotation-x={Math.PI}>
            <coneGeometry args={[4.1, 3.4, 10]} />
            <meshStandardMaterial color={look.rock} flatShading />
          </mesh>
          <group ref={cup} position-z={-1.6}>
            <Model id="trophy" scale={1.7} />
          </group>
        </group>
      )}
    </>
  );
}
const of = (world: JauziWorld) => (p: GameProps) => <Jauzi {...p} world={world} />;
export const jauziGames = { jauzi_ku: of('ku'), jauzi_doinu: of('doinu'), jauzi_bira: of('bira'), jauzi_zientzia: of('zientzia'), jauzi_natura: of('natura'), jauzi_historia: of('historia'), jauzi_arte: of('arte'), jauzi_english: of('english'), jauzi_french: of('french') };
export const jauziHow = tx(
  'Lee la pregunta y salta a la plataforma con la respuesta correcta. Las otras se rompen. Si caes, vuelves a la última fila que cruzaste.',
  'Irakurri galdera eta egin salto erantzun zuzena duen plataformara. Besteak apurtu egiten dira. Erortzen bazara, zeharkatutako azken ilarara itzuliko zara.',
  'Read the question and jump to the platform with the right answer. The others break. If you fall, you return to the last row you crossed.',
);

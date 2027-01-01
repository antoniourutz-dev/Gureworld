import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioManager } from '../../systems/AudioManager';
import { living, naturaWebs, still, type Being } from '../logic/natura';
import { shuffle, tx } from '../logic/util';
import { burst, cheer, Deck, Goal, Label, Model, oops, useLater, type GameProps } from '../Kit';
import { openStage } from '../stage';
import { show } from '../store';

const rowZ = -8.3;
/** Catch the living things in the order that energy moves through them. */
export function Natura({ rt, level, misses, round }: GameProps) {
  const webs = useMemo(() => naturaWebs(level, misses, Math.random), []);
  const [n, setN] = useState(0);
  const web = webs[n];
  const cast = useMemo(() => shuffle(Math.random, [...web.chain, ...web.others]), [web]);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const later = useLater();
  const got = useRef(1);
  const busy = useRef(false);
  /** One warning per touch: it must move away before it can be touched again. */
  const touched = useRef(-1);
  const bodies = useMemo(
    () => cast.map((id, i) => {
      const a = (i / cast.length) * Math.PI * 1.7 - 2.6;
      return { id, x: Math.sin(a) * 7, z: Math.cos(a) * 6.4 + 1.2, a: Math.random() * 6, scared: 0, speed: still.includes(id) ? 0 : 1.5 + level * 0.35 };
    }),
    [cast],
  );
  const name = (b: Being) => round.t(living[b]);
  const row = () => show({ row: web.chain.map((b, i) => ({ label: i < got.current ? name(b) : '?', color: '#2f9143', on: i < got.current })) });
  const ask = () => {
    const last = name(web.chain[got.current - 1]);
    show({
      prompt: web.back
        ? round.t(web.chain[got.current] === 'sun' ? tx(`${last}: ¿de dónde saca su energía?`, `${last}: nondik hartzen du energia?`, `${last}: where does its energy come from?`) : tx(`${last}: ¿de qué se alimenta?`, `${last}: zer jaten du?`, `${last}: what does it feed on?`))
        : round.t(web.chain[got.current - 1] === 'sun' ? tx('Sol: ¿quién aprovecha su luz para crecer?', 'Eguzkia: nork erabiltzen du haren argia hazteko?', 'Sun: who uses its light to grow?') : tx(`¿Quién come ${last.toLowerCase()}?`, `${last}: nork jaten du?`, `Who eats ${last.toLowerCase()}?`)),
    });
  };
  useEffect(() => {
    if (!n) openStage({ rim: 11.4, spawn: [0, 5] });
    got.current = 1;
    busy.current = false;
    touched.current = -1;
    show({ step: n, total: webs.length });
    row();
    ask();
  }, [n]);
  useFrame(({ clock }, dt) => {
    if (rt.current.controlsLocked) return;
    const p = rt.current.playerPos,
      t = clock.elapsedTime;
    bodies.forEach((b, i) => {
      const g = groups.current[i];
      if (!g) return;
      const place = web.chain.indexOf(b.id),
        won = place >= 0 && place < got.current;
      if (won) {
        const x = (place - (web.chain.length - 1) / 2) * 2.7;
        g.position.x = THREE.MathUtils.damp(g.position.x, x, 5, dt);
        g.position.z = THREE.MathUtils.damp(g.position.z, rowZ, 5, dt);
        g.position.y = 0.35 + Math.abs(Math.sin(t * 3 + place)) * 0.16;
        g.rotation.y = THREE.MathUtils.damp(g.rotation.y, 0, 6, dt);
        return;
      }
      const dx = b.x - p.x,
        dz = b.z - p.z,
        d = Math.hypot(dx, dz);
      if (b.speed) {
        b.scared = Math.max(0, b.scared - dt);
        // They wander, and shy away when somebody comes close.
        if (d < 3 || b.scared) b.a += THREE.MathUtils.clamp(Math.atan2(Math.sin(Math.atan2(dx, dz) - b.a), Math.cos(Math.atan2(dx, dz) - b.a)), -1, 1) * dt * 5;
        else b.a += Math.sin(t * 0.7 + i * 2) * dt * 1.1;
        const v = b.speed * (b.scared ? 3 : d < 3 ? 1.75 : 1) * dt;
        b.x += Math.sin(b.a) * v;
        b.z += Math.cos(b.a) * v;
        const r = Math.hypot(b.x, b.z);
        if (r > 9.6 || b.z < -5.4) {
          if (r > 9.6) {
            b.x *= 9.6 / r;
            b.z *= 9.6 / r;
          }
          b.z = Math.max(-5.4, b.z);
          b.a = Math.atan2(-b.x, 1.5 - b.z) + Math.sin(i + t) * 0.7;
        }
        g.position.y = Math.abs(Math.sin(t * (b.scared ? 13 : 6.5) + i)) * 0.18;
        g.rotation.y = b.a;
      } else g.position.y = 0.06 + Math.sin(t * 2 + i) * 0.05;
      g.position.x = b.x;
      g.position.z = b.z;
      if (touched.current === i && d > 2) touched.current = -1;
      if (d > 1.15 || busy.current || touched.current === i || p.y - rt.current.playerPos.y > 1) return;
      touched.current = i;
      if (place === got.current) {
        got.current++;
        row();
        AudioManager.playPianoNote(330 * 1.18 ** got.current, 0.8, 0.4, 'crystal');
        burst(rt, b.x, b.z, '#a6f07a');
        if (got.current < web.chain.length) return ask();
        busy.current = true;
        if (!round.missed.has(web.chain[web.chain.length - 1])) round.good(web.chain[web.chain.length - 1]);
        cheer(rt, true);
        round.note(true, level ? round.t(tx('En cada paso solo pasa cerca del 10 % de la energía. Por eso hay pocos cazadores.', 'Urrats bakoitzean energiaren % 10 inguru baino ez da pasatzen. Horregatik daude ehiztari gutxi.', 'Only about 10% of the energy moves on at each step. That is why hunters are few.')) : web.chain.map(name).join(' → '));
        later(3, () => (n + 1 === webs.length ? round.end() : setN(n + 1)));
      } else {
        oops();
        b.scared = 1.2;
        const last = name(web.chain[got.current - 1]),
          it = name(b.id);
        round.bad(
          web.chain[web.chain.length - 1],
          place > 0
            ? round.t(tx(`${it} está en esta cadena, pero antes falta otro ser vivo.`, `${it} kate honetan dago, baina aurretik beste izaki bat falta da.`, `${it} is in this chain, but another living thing comes first.`))
            : round.t(tx(`${last} y ${it} no se alimentan uno del otro.`, `${last} eta ${it}: ez du batak bestea jaten.`, `${last} and ${it} do not feed on each other.`)),
        );
      }
    });
  });
  return (
    <>
      <Deck id="natura" />
      {web.chain.map((_, i) => (
        <Goal key={i} x={(i - (web.chain.length - 1) / 2) * 2.7} z={rowZ} r={1.05} color="#ffffff" />
      ))}
      <group key={n}>
        {bodies.map((b, i) => (
          <group key={b.id} ref={(g) => void (groups.current[i] = g)} position={[b.x, 0, b.z]}>
            <Model id={b.id} scale={1.35} />
            <Label text={name(b.id)} position-y={b.id === 'heron' ? 3 : 2.4} size={0.5} bg="#245c33" />
          </group>
        ))}
      </group>
    </>
  );
}
export const naturaHow = tx(
  'Construye la cadena alimentaria. Persigue y toca a cada ser vivo en el orden correcto.',
  'Osatu elikadura-katea. Jarraitu eta ukitu izaki bakoitza ordena zuzenean.',
  'Build the food chain. Chase and touch each living thing in the right order.',
);

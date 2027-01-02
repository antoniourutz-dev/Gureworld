import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { AudioManager } from '../../systems/AudioManager';
import { burst, cheer, Goal, Label, oops, useLater } from '../../grand/Kit';
import { chair, cyl, hoop, orb, rbox, table, turned } from '../../denbora/scene/Kit';
import { stageY } from '../../grand/stage';
import { say } from '../../grand/store';
import { hall } from '../plan';
import { judge } from '../logic';
import { act as weigh, alone, moves, type Move, type Sides } from '../logic/numbers';
import type { Belt, Carry, Dials, Scales, Task } from '../logic/types';
import type { AppLanguage } from '../../types/world';
import { Draw, stuff, useParts } from './build';
import { act, probe, usePads, usePosts, type EngineProps, type Pad } from './hands';
import { Board, Figure, Machine, Tube } from './Machines';
import { Thing3D } from './things';

const w = (lang: AppLanguage, es: string, eu: string, en: string) => (lang === 'eu' ? eu : lang === 'en' ? en : es);
interface Place {
  x: number;
  z: number;
  /** Where things rest. */
  y: number;
  /** Where to stand to use it. */
  sx: number;
  sz: number;
  r: number;
}
function spread(t: Carry): Place[] {
  const n = t.spots.length,
    at = (x: number, z: number, y: number, sx = x, sz = z + 1, r = 1.25): Place => ({ x, z, y, sx, sz, r });
  if (t.mode === 'sum') return [at(-0.6, -2.5, t.scene === 'pot' ? 1.2 : 0.62, -0.6, -1.9, 2.1)];
  if (t.mode === 'fetch') return [at(-0.6, -2.6, 0.98, -0.6, -1.9, 1.6)];
  if (t.mode === 'sort') return [at(-3.1, -3, 0, -3.1, -1.5, 1.9), at(2.1, -3, 0, 2.1, -1.5, 1.9)];
  if (t.mode === 'place') {
    const by: Record<string, Place> = { on: at(-4.5, -2.5, 0.88, -4.5, -1.5), under: at(-3, -2.5, 0.04, -3, -1.5), in: at(-0.4, -2.8, 0.42, -0.4, -1.6), behind: at(2.5, -3.6, 0, 2.5, -3.7, 0.95), front: at(2.5, -1.3, 0, 2.5, -1.1, 0.95), beside: at(3.9, -2.4, 0, 4, -2.3, 0.95) };
    return t.spots.map((s) => by[s.id]);
  }
  const step = Math.min(2.7, 9.6 / n);
  return t.spots.map((_, i) => at(-0.6 + (i - (n - 1) / 2) * step, -2.3, 0.86, undefined, undefined, Math.min(1.35, step * 0.62)));
}
const homes = (n: number): [number, number][] => {
  const a = Math.ceil(n / 2),
    b = n - a;
  const row = (k: number, z: number) => Array.from({ length: k }, (_, i) => [(i - (k - 1) / 2) * Math.min(3, 10 / k), z] as [number, number]);
  return n <= 3 ? row(n, 1.5) : [...row(a, 0.7), ...row(b, 2.9)];
};

/** Takes things in the hands and puts them where they go. */
export function CarryGame({ t, c, rt, lang, round, done }: EngineProps<Carry>) {
  const spots = useMemo(() => spread(t), [t]),
    items = useRef(homes(t.things.length).map(([x, z]) => ({ x, z, hx: x, hz: z, spot: -1 }))),
    groups = useRef<(T.Group | null)[]>([]),
    ghost = useRef<T.Group>(null),
    held = useRef(-1),
    skip = useRef(-1),
    over = useRef(-1),
    finished = useRef(false),
    [, redraw] = useState(0),
    later = useLater();
  const posts = useMemo(() => {
    if (t.mode === 'sum') return [{ x: -0.6, z: -2.6, r: 1.1 }];
    if (t.mode === 'fetch') return [-1.4, -0.6, 0.2].map((x) => ({ x, z: -2.7, r: 0.45 }));
    if (t.mode === 'sort') return [-4.6, -3.6, -2.6, -1.6, -0.6, 0.4, 1.4, 2.4, 3.2].map((x) => ({ x, z: -3.1, r: 0.72 }));
    if (t.mode === 'place') return [{ x: -4.6, z: -2.6, r: 0.5 }, { x: -3.8, z: -2.6, r: 0.5 }, { x: -3, z: -2.6, r: 0.5 }, { x: -0.4, z: -2.9, r: 0.65 }, { x: 2.5, z: -2.4, r: 0.32 }];
    return spots.map((s) => ({ x: s.x, z: s.z, r: 0.42 }));
  }, []);
  usePosts(posts);
  const on = (s: number) => items.current.map((k, i) => (k.spot === s ? i : -1)).filter((i) => i >= 0);
  const sum = () => (t.from ?? 0) + on(0).reduce((n, i) => n + t.things[i].n!, 0);
  const good = () => items.current.filter((k, i) => k.spot >= 0 && t.spots[k.spot].take.includes(t.things[i].id)).length;
  function back(i: number) {
    const k = items.current[i];
    Object.assign(k, { x: k.hx, z: k.hz, spot: -1 });
  }
  function grab(i: number) {
    held.current = i;
    over.current = -2;
    rt.current!.carrying = i >= 0;
    if (i < 0) act(null);
    redraw((n) => n + 1);
  }
  function win() {
    finished.current = true;
    act(null);
    cheer(rt as never);
    for (const s of spots) burst(rt as never, c.x + s.x, c.z + s.z, '#ffe27a', 'star', s.y + 0.6);
    round.good(t.key, t.fact ? round.t(t.fact) : w(lang, '¡Eso es!', 'Hori da!', 'That’s it!'));
    // The finished sentence is worth hearing.
    if (t.speak) say(t.fact!.es, t.speak);
    later(t.speak ? 3.4 : t.fact ? 2.6 : 1.5, done);
  }
  function put(s: number) {
    const i = held.current;
    if (i < 0 || finished.current) return;
    const k = items.current[i],
      r = rt.current!;
    r.interactAnimTimer = 0.4;
    skip.current = i;
    if (s < 0) {
      const lim = (v: number, a: number) => Math.max(-a, Math.min(a, v));
      k.x = lim(r.playerPos.x - c.x + Math.sin(r.playerYaw) * 0.9, hall.w - 1.5);
      k.z = Math.max(-0.6, Math.min(4.6, r.playerPos.z - c.z + Math.cos(r.playerYaw) * 0.9));
      AudioManager.playUiClick();
      return grab(-1);
    }
    const ok = t.mode === 'sum' ? true : t.spots[s].take.includes(t.things[i].id);
    if (!ok) {
      oops();
      back(i);
      grab(-1);
      round.bad(t.key, round.t(t.why));
      return;
    }
    k.spot = s;
    AudioManager.playUiClick();
    burst(rt as never, c.x + spots[s].x, c.z + spots[s].z, '#9fe8ff', 'ring', spots[s].y + 0.2);
    grab(-1);
    if (t.mode === 'sum') {
      const n = sum();
      if (n === t.goal) win();
      else if (n > t.goal!) {
        oops();
        round.bad(t.key, round.t(t.why));
        later(0.7, () => {
          on(0).forEach(back);
          redraw((q) => q + 1);
        });
      }
    } else if (good() >= t.need) win();
  }
  probe({ t, c, spots, items: items.current, held: () => held.current, put });
  useEffect(() => () => {
    act(null);
    rt.current!.carrying = false;
  }, []);
  useFrame(({ clock }, raw) => {
    const r = rt.current!,
      x = r.playerPos.x - c.x,
      z = r.playerPos.z - c.z,
      dt = Math.min(raw, 0.05),
      list = items.current;
    if (!finished.current) {
      if (skip.current >= 0 && Math.hypot(list[skip.current].x - x, list[skip.current].z - z) > 1.6) skip.current = -1;
      if (held.current < 0 && !r.controlsLocked) {
        const i = list.findIndex((k, j) => k.spot < 0 && j !== skip.current && Math.hypot(k.x - x, k.z - z) < 0.95);
        if (i >= 0) {
          grab(i);
          AudioManager.playUiClick();
        }
      }
      let near = -1,
        best = 9;
      spots.forEach((s, i) => {
        const d = Math.hypot(s.sx - x, s.sz - z);
        if (d < s.r && d < best && on(i).length < t.spots[i].cap) ((best = d), (near = i));
      });
      if (held.current >= 0) {
        if (near !== over.current) {
          over.current = near;
          act(near < 0 ? w(lang, 'Dejar', 'Utzi', 'Put down') : w(lang, 'Poner aquí', 'Jarri hemen', 'Put it here'), () => put(near));
        }
      } else {
        const empty = t.mode === 'sum' && near === 0 && on(0).length > 0;
        if (empty !== (over.current === -5)) {
          over.current = empty ? -5 : -2;
          act(empty ? w(lang, 'Vaciar', 'Hustu', 'Empty it') : null, empty ? () => (on(0).forEach(back), (over.current = -2), act(null), redraw((q) => q + 1)) : null);
        }
      }
      const g = ghost.current!;
      g.visible = held.current >= 0 && near >= 0;
      if (near >= 0) {
        g.position.set(spots[near].x, spots[near].y + 0.06, spots[near].z);
        g.scale.setScalar(1 + Math.sin(clock.elapsedTime * 6) * 0.06);
      }
    } else ghost.current!.visible = false;
    list.forEach((k, i) => {
      const g = groups.current[i];
      if (!g) return;
      let tx = k.x,
        tz = k.z,
        ty = 0.1 + Math.sin(clock.elapsedTime * 2.2 + i) * 0.05,
        size = 1;
      if (i === held.current) ((tx = x), (tz = z), (ty = r.playerPos.y - stageY + 2));
      else if (k.spot >= 0) {
        const s = spots[k.spot],
          same = on(k.spot),
          n = same.indexOf(i);
        ((tx = s.x), (tz = s.z), (ty = s.y));
        if (t.mode === 'sum') ((tx += (n - (same.length - 1) / 2) * 0.62), (size = t.scene === 'pot' ? 0.001 : 0.72));
        if (t.mode === 'sort') {
          tx += (n - 1) * 0.95;
          ty = t.scene === 'water' ? (k.spot === 0 ? 0.92 + Math.sin(clock.elapsedTime * 1.7 + i) * 0.05 : 0.14) : k.spot === 0 ? 1.0 : 0.35;
          size = 0.9;
        }
      }
      g.position.set(T.MathUtils.damp(g.position.x, tx, 14, dt), T.MathUtils.damp(g.position.y, ty, 12, dt), T.MathUtils.damp(g.position.z, tz, 14, dt));
      g.scale.setScalar(T.MathUtils.damp(g.scale.x, size, 9, dt));
    });
  });
  const load = on(0).map((i) => t.things[i].text).join(' + ');
  return (
    <group>
      <Stand t={t} spots={spots} total={t.mode === 'sum' ? sum() : 0} placed={t.spots.map((_, i) => on(i).map((j) => t.things[j]))} lang={lang} />
      {t.mode === 'sum' && <Label text={(t.from ? `${t.from}${load ? ' + ' : ''}` : '') + load || '…'} size={0.6} position={[-0.6, 2.55, -2.5]} />}
      {t.things.map((k, i) => (
        <group key={k.id} ref={(g) => void (groups.current[i] = g)} position={[items.current[i].x, 0.1, items.current[i].z]}>
          <Thing3D shape={k.shape} color={k.color} n={k.n} size={k.size} />
          {k.text && t.mode !== 'sum' && <Label text={k.text} size={k.shape ? 0.42 : 0.52} bg={k.shape ? '#17324b' : '#fff6e0'} fg={k.shape ? '#ffffff' : '#22364c'} position-y={k.shape ? 1.08 : 0.55} />}
          {t.mode === 'sum' && items.current[i].spot < 0 && <Label text={k.text!} size={0.44} position-y={1.15} />}
          {held.current !== i && items.current[i].spot < 0 && <Goal x={0} z={0} r={0.55} color="#ffffff" />}
        </group>
      ))}
      <group ref={ghost} visible={false}>
        <mesh rotation-x={-Math.PI / 2} material={stuff('glow:#7dff9a')}>
          <ringGeometry args={[0.34, 0.46, 32]} />
        </mesh>
      </group>
    </group>
  );
}
/** What the things are put on, in each kind of game. */
function Stand({ t, spots, total, placed, lang }: { t: Carry; spots: Place[]; total: number; placed: Carry['things'][]; lang: AppLanguage }) {
  const made = useParts((p) => {
    if (t.mode === 'sum' && t.scene === 'pot') {
      p.add('rock:#8f867a', cyl(1, 0.3, 0.9, 30), [-0.6, 0.15, -2.6]).add('metal:#4a4f56', turned([[0, 0.3], [0.75, 0.34], [0.98, 0.7], [0.92, 1.2], [1.0, 1.28], [0.86, 1.28], [0.84, 0.72], [0, 0.5]], 36), [-0.6, 0, -2.6]);
      for (let i = 0; i < 7; i++) p.add('glow:#ff9a3a', new T.ConeGeometry(0.1, 0.34, 8), [-0.6 + Math.cos(i * 0.9) * 0.82, 0.3, -2.6 + Math.sin(i * 0.9) * 0.82]);
      // The gauge: as many marks as equal parts.
      const n = Math.ceil((t.goal! * 1.3) / t.unit!) * t.unit!;
      p.add('clear', cyl(0.2, 2.5), [1.5, 1.45, -2.8]).add('metal:#c9a04a', cyl(0.27, 0.16), [1.5, 0.14, -2.8]).add('metal:#c9a04a', cyl(0.27, 0.1), [1.5, 2.72, -2.8]);
      for (let i = 0; i <= n; i++) p.add(i % t.unit! ? 'plain:#2c3440' : 'gloss:#b8322c', rbox(i % t.unit! ? 0.14 : 0.3, 0.02, 0.02, 0.002), [1.79, 0.22 + (2.44 * i) / n, -2.72]);
      p.add('glow:#7dff9a', hoop(0.24, 0.03), [1.5, 0.22 + (2.44 * t.goal!) / n, -2.8], [Math.PI / 2, 0, 0]);
    } else if (t.mode === 'sum') {
      p.add('metal:#8f979e', turned([[0, 0], [0.9, 0], [0.8, 0.16], [0.2, 0.3], [0.2, 0.46], [1.1, 0.5], [1.15, 0.58], [0, 0.56]], 40), [-0.6, 0, -2.6]).add('gloss:#2f6fd0', rbox(1.4, 0.34, 0.1, 0.04), [-0.6, 0.26, -1.78]);
    } else if (t.mode === 'fetch') {
      table(p, 'wood:#8a5f38', [-0.6, -2.7], 2.6, 0.9, 0.92, { round: true });
      p.add('metal:#d9b25a', turned([[0, 0], [0.55, 0], [0.62, 0.05], [0.56, 0.03], [0, 0.03]], 36), [-0.6, 0.93, -2.6]);
    } else if (t.mode === 'place') {
      table(p, 'wood:#8a5f38', [-3.75, -2.6], 2.9, 1.1, 0.86);
      for (const s of [-1, 1]) p.add('wood:#b3834f', rbox(1.2, 0.62, 0.07, 0.02), [-0.4, 0.33, -2.85 + s * 0.45]).add('wood:#a5743f', rbox(0.07, 0.62, 0.9, 0.02), [-0.4 + s * 0.57, 0.33, -2.85]);
      p.add('wood:#8a5f38', rbox(1.2, 0.06, 0.9, 0.01), [-0.4, 0.06, -2.85]).add('wood:#b3834f', rbox(1.24, 0.07, 0.95, 0.02), [-0.4, 0.95, -3.55], [1.15, 0, 0]);
      chair(p, 'wood:#7a4f2c', 2.5, -2.4, 0, 'cloth:#a8442c');
    } else if (t.mode === 'sort' && t.scene === 'water') {
      p.add('metal:#5a7f8a', rbox(9, 0.12, 1.5, 0.03), [-0.5, 0.06, -3.1]).add('veil:#4fb8e0', rbox(8.8, 0.98, 1.3, 0.02), [-0.5, 0.6, -3.1]).add('clear', rbox(8.9, 1.3, 1.4, 0.02), [-0.5, 0.76, -3.1]).add('metal:#5a7f8a', rbox(0.08, 1.3, 1.5, 0.02), [-0.5, 0.75, -3.1]);
      for (const s of [-1, 1]) p.add('metal:#5a7f8a', rbox(0.1, 1.4, 1.5, 0.02), [-0.5 + s * 4.45, 0.75, -3.1]).add('metal:#5a7f8a', rbox(9, 0.08, 0.08, 0.02), [-0.5, 1.42, -3.1 + s * 0.7]);
      for (let i = 0; i < 26; i++) p.add(i % 2 ? 'rock:#c9b48a' : 'rock:#9fa8a0', orb(0.09 + (i % 3) * 0.03), [-4.7 + i * 0.34, 0.14, -3.1 + Math.sin(i * 4) * 0.45]);
    } else if (t.mode === 'sort') {
      // A magnet as big as a person on the left, a wooden box on the right.
      p.add('gloss:#d8332c', hoop(0.95, 0.26, Math.PI), [-3.1, 1.75, -3.6]).add('gloss:#d8332c', cyl(0.26, 0.7), [-4.05, 1.45, -3.6]).add('gloss:#d8332c', cyl(0.26, 0.7), [-2.15, 1.45, -3.6]).add('metal:#dfe6ea', cyl(0.265, 0.36), [-4.05, 0.95, -3.6]).add('metal:#dfe6ea', cyl(0.265, 0.36), [-2.15, 0.95, -3.6]).add('wood:#7a5030', rbox(3.4, 0.16, 1.5, 0.03), [-3.1, 0.08, -3.1]);
      for (const s of [-1, 1]) p.add('wood:#b3834f', rbox(3.2, 0.5, 0.07, 0.02), [2.1, 0.27, -3.1 + s * 0.65]).add('wood:#a5743f', rbox(0.07, 0.5, 1.3, 0.02), [2.1 + s * 1.58, 0.27, -3.1]);
      p.add('wood:#8a5f38', rbox(3.2, 0.06, 1.3, 0.01), [2.1, 0.05, -3.1]);
    } else for (const s of spots) p.add('wood:#8a5f38', turned([[0, 0], [0.44, 0], [0.4, 0.1], [0.2, 0.2], [0.18, 0.6], [0.44, 0.76], [0.46, 0.84], [0, 0.84]], 30), [s.x, 0, s.z]);
  }, []);
  const n = t.unit ? Math.ceil((t.goal! * 1.3) / t.unit) * t.unit : 1,
    level = useRef<T.Mesh>(null);
  useFrame((_, dt) => {
    if (!level.current) return;
    const h = Math.max(0.001, Math.min(1.05, total / n));
    level.current.scale.y = T.MathUtils.damp(level.current.scale.y, h, 5, dt);
    level.current.position.y = 0.22 + level.current.scale.y * 1.22;
  });
  const organs = t.scene === 'body',
    sentence = t.line?.map((x, i) => {
      if (x !== null) return x;
      const k = t.line!.slice(0, i).filter((y) => y === null).length;
      return placed[k][0]?.text ?? `[${k + 1}]`;
    });
  return (
    <group>
      <Draw of={made} />
      {t.mode === 'sum' && t.scene === 'pot' && (
        <mesh ref={level} position={[1.5, 0.22, -2.8]} scale={[1, 0.001, 1]} material={stuff('glow:#ff8a3a')}>
          <cylinderGeometry args={[0.16, 0.16, 2.44, 20]} />
        </mesh>
      )}
      {t.mode === 'sum' && t.scene === 'apples' && <Board position={[-0.6, 3.55, -5.2]} w={2} h={0.95} text={String(t.goal)} size={150} lean={0} bg="#22364c" fg="#ffe08a" />}
      {t.mode === 'sort' && spots.map((s, i) => <Board key={i} position={[s.x, t.scene === 'water' ? 1.95 : 2.95 - i * 1.1, -3.3]} w={2.7} h={0.66} text={t.spots[i].text![lang]} lean={-0.15} />)}
      {t.mode === 'slots' && organs && <Figure t={t} done={t.spots.filter((_, i) => placed[i].length).map((s) => s.id)} />}
      {t.mode === 'slots' && spots.map((s, i) => <Board key={i} position={[s.x, 0.42, s.z + 0.58]} w={Math.min(2.2, 8.8 / spots.length)} h={0.62} text={t.spots[i].text![lang]} size={t.spots[i].text!.es.length < 3 ? 130 : 78} lean={-0.5} />)}
      {t.scene === 'rocky' || t.scene === 'giant' ? (
        <group position={[-6.1, 2.1, -4.2]}>
          <mesh material={stuff('glow:#ffc53a')}>
            <sphereGeometry args={[t.scene === 'rocky' ? 0.85 : 0.4, 28, 20]} />
          </mesh>
          <Label text={w(lang, 'Sol', 'Eguzkia', 'Sun')} size={0.38} position-y={1.2} />
          {spots.map((s, i) => (
            <Tube key={i} r={0.012} color="glow:#6f8fe0" points={Array.from({ length: 9 }, (_, k) => [Math.cos(k * 0.12 - 0.5) * (s.x + 6.1), -0.2 + Math.sin(k * 0.12 - 0.5) * 0.8, 1.4 * Math.cos(k * 0.3)])} />
          ))}
        </group>
      ) : null}
      {sentence && <Board position={[-1.5, 3.35, -5.5]} w={9} h={1.7} text={sentence.join('').replace(/\s+/g, ' ')} size={46} lean={0.05} />}
    </group>
  );
}

function Plate({ x, z, r, text, color = '#ffe066', size = 0.6 }: Pad & { text?: string; color?: string; size?: number }) {
  return (
    <group>
      <mesh position={[x, 0.03, z]} material={stuff('metal:#8a7038')} receiveShadow>
        <cylinderGeometry args={[r + 0.06, r + 0.1, 0.05, 36]} />
      </mesh>
      <mesh position={[x, 0.06, z]} rotation-x={-Math.PI / 2} material={stuff('plain:' + color)}>
        <circleGeometry args={[r - 0.04, 36]} />
      </mesh>
      {text && <Label text={text} bg="#22364c" size={size} position={[x, 0.16 + size * 0.5, z]} />}
    </group>
  );
}
const signed = (n: number) => String(n).replace('-', '−').replace('.', ',');
/** Wheels to set by stepping on their plates, and one more plate to try the machine. */
export function DialsGame({ t, c, rt, lang, round, done }: EngineProps<Dials>) {
  const [v, setV] = useState(t.dials.map((d) => d.start)),
    [run, setRun] = useState(false),
    now = useRef(v),
    busy = useRef(false),
    later = useLater(),
    step = { 2: 4, 3: 3.3, 1: 3.4 }[t.dials.length] ?? 2.85,
    at = (i: number) => (i - (t.dials.length - 1) / 2) * step,
    Z = 1.5;
  const pads = useMemo<Pad[]>(() => [...t.dials.flatMap((_, i) => [-1, 1].map((s) => ({ x: at(i) + s * 0.72, z: Z, r: 0.56, hold: true }))), { x: 5.2, z: 3.9, r: 0.72 }], []);
  usePosts(t.game === 'mirror' ? [] : t.dials.map((_, i) => ({ x: at(i), z: Z - 0.95, r: 0.22 })));
  function tryIt() {
    if (busy.current) return;
    busy.current = true;
    setRun(true);
    rt.current!.interactAnimTimer = 0.4;
    later(t.game === 'arc' ? 1.4 : 0.5, () => {
      const out = judge(t, now.current);
      setRun(false);
      if (!out.ok) {
        busy.current = false;
        oops();
        return round.bad(t.key, round.t(out.why ?? t.why));
      }
      cheer(rt as never);
      burst(rt as never, c.x - 1.5, c.z - 3.6, '#ffe27a', 'star', 2.2);
      round.good(t.key, t.fact ? round.t(t.fact) : w(lang, '¡Funciona!', 'Badabil!', 'It works!'));
      later(t.fact ? 2.4 : 1.6, done);
    });
  }
  usePads(rt, c, pads, (k) => {
    if (busy.current) return;
    if (k === pads.length - 1) return tryIt();
    const i = k >> 1,
      d = t.dials[i],
      up = k % 2 ? 1 : -1;
    let n = Math.round((now.current[i] + up * d.step) / d.step) * d.step;
    if (d.round) n = n > d.max ? d.min : n < d.min ? d.max : n;
    n = Math.max(d.min, Math.min(d.max, n));
    now.current = now.current.map((x, j) => (j === i ? n : x));
    setV(now.current);
    AudioManager.playUiClick();
  });
  probe({ t, c, pads, v: () => now.current });
  const made = useParts((p) => {
    t.dials.forEach((_, i) => {
      if (t.game !== 'mirror') p.add('metal:#8a7038', turned([[0, 0], [0.24, 0], [0.2, 0.08], [0.06, 0.14], [0.06, 0.95], [0.16, 1.02], [0, 1.04]], 24), [at(i), 0, Z - 0.95]);
    });
    p.add('metal:#4a4f56', rbox(0.5, 0.9, 0.4, 0.06), [5.95, 0.45, 3.2]).bar('metal:#c9a04a', [5.95, 0.85, 3.2], [5.95, 1.45, 3.45], 0.045).add('gloss:#d8332c', orb(0.12), [5.95, 1.48, 3.47]);
  }, []);
  const say = (i: number) => {
    const d = t.dials[i],
      n = v[i];
    return d.show === 'angle' ? n + '°' : d.show === 'minute' ? String(n).padStart(2, '0') : signed(n);
  };
  return (
    <group>
      <Machine t={t} v={v} run={run} lang={lang} />
      <Draw of={made} />
      {t.dials.map((d, i) => (
        <group key={i}>
          <Plate {...pads[i * 2]} text="−" color="#8fc8f0" size={0.5} />
          <Plate {...pads[i * 2 + 1]} text="+" color="#ffc86a" size={0.5} />
          <Board position={[at(i), t.game === 'mirror' ? 0.35 : 1.42, Z - (t.game === 'mirror' ? 0.72 : 0.93)]} w={1.5} h={0.72} lean={-0.4} size={100} text={t.game === 'react' ? `${say(i)} ${d.name[lang]}` : `${d.name[lang]} ${say(i)}`} />
        </group>
      ))}
      <Plate {...pads[pads.length - 1]} color="#7fe09a" />
      <Label text={w(lang, 'Probar', 'Probatu', 'Try it')} bg="#1f7a45" size={0.44} position={[5.2, 1, 3.9]} />
    </group>
  );
}

/** Things come one by one along the belt and go to the box the player chooses. */
export function BeltGame({ t, c, rt, lang, round, done }: EngineProps<Belt>) {
  const queue = useRef(t.items.map((_, i) => i)),
    [now, setNow] = useState(0),
    [left, setLeft] = useState(t.items.length),
    ready = useRef(false),
    fly = useRef<{ bin: number; k: number } | null>(null),
    box = useRef<T.Group>(null),
    wrong = useRef(new Set<number>()),
    roll = useRef<T.InstancedMesh>(null),
    near = useRef(-1),
    later = useLater();
  const X = [-3.8, -0.4, 3],
    pads = useMemo<Pad[]>(() => X.slice(0, t.bins.length).map((x) => ({ x, z: -0.55, r: 0.85 })), []);
  usePosts(X.flatMap((x) => [-0.4, 0.4].map((s) => ({ x: x + s, z: -2.2, r: 0.55 }))));
  function send(b: number) {
    if (!ready.current || fly.current) return;
    const i = queue.current[0],
      it = t.items[i],
      key = it.text.slice(0, 38);
    rt.current!.interactAnimTimer = 0.4;
    ready.current = false;
    if (it.bin !== b) {
      oops();
      round.missed.add(t.key);
      round.bad(key, `${it.text.includes('__') ? it.text.replace(/_+/, t.bins[it.bin][lang].replace('-', '')) + '. ' : ''}${round.t(it.why)}`);
      wrong.current.add(i);
      // It comes round again at the end.
      queue.current = [...queue.current.slice(1), i];
      box.current!.position.x = -6;
      return setNow(queue.current[0]);
    }
    fly.current = { bin: b, k: 0 };
    AudioManager.playUiClick();
    if (!wrong.current.has(i)) round.solved.add(key);
    round.note(true, it.text.includes('__') ? it.text.replace(/_+/, t.bins[it.bin][lang].replace('-', '')) : round.t(it.why));
  }
  probe({ t, c, pads, now: () => (ready.current ? queue.current[0] : -1) });
  useEffect(() => () => act(null), []);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05),
      g = box.current!,
      r = rt.current!;
    const f = fly.current;
    if (f) {
      f.k += dt * 2;
      const k = Math.min(1, f.k);
      g.position.set(T.MathUtils.lerp(-0.4, X[f.bin], k), 1.1 + Math.sin(k * Math.PI) * 1.4 - k * 0.6, T.MathUtils.lerp(-4, -2.2, k));
      g.scale.setScalar(1 - k * 0.35);
      if (k >= 1) {
        burst(rt as never, c.x + X[f.bin], c.z - 2.2, '#9fe8ff', 'ring', 0.9);
        fly.current = null;
        queue.current = queue.current.slice(1);
        setLeft(queue.current.length);
        g.position.set(-6, 1.1, -4);
        g.scale.setScalar(1);
        if (queue.current.length) setNow(queue.current[0]);
        else {
          g.visible = false;
          act(null);
          cheer(rt as never);
          round.solved.add(t.key);
          later(1.5, done);
        }
      }
    } else if (queue.current.length) {
      const moving = g.position.x < -0.4;
      if (moving) {
        g.position.x = Math.min(-0.4, g.position.x + dt * 3.6);
        const m = new T.Matrix4(),
          q = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, performance.now() / 120, 0));
        for (let i = 0; i < 16; i++) roll.current!.setMatrixAt(i, m.compose(new T.Vector3(-6.2 + i * 0.44, 0.74, -4), q, new T.Vector3(1, 1, 1)));
        roll.current!.instanceMatrix.needsUpdate = true;
      }
      ready.current = !moving;
    }
    const i = pads.findIndex((k) => Math.hypot(r.playerPos.x - c.x - k.x, r.playerPos.z - c.z - k.z) < k.r + 0.25),
      want = ready.current ? i : -1;
    if (want !== near.current) {
      near.current = want;
      act(want < 0 ? null : w(lang, 'Enviar aquí', 'Bidali hona', 'Send it here'), want < 0 ? null : () => send(want));
    }
  });
  const made = useParts((p) => {
    for (const z of [-4.5, -3.5]) p.add('metal:#4a5058', rbox(7.2, 0.2, 0.1, 0.03), [-2.9, 0.76, z]);
    for (const x of [-6, -3.2, 0.4]) for (const z of [-4.5, -3.5]) p.add('metal:#4a5058', rbox(0.12, 0.7, 0.1, 0.02), [x, 0.35, z]);
    p.add('metal:#c9a04a', rbox(0.2, 0.5, 1.2, 0.04), [0.72, 0.95, -4]);
    X.slice(0, t.bins.length).forEach((x, i) => {
      const k = 'gloss:' + ['#d8432f', '#2f6fd0', '#2f8a5a'][i];
      for (const s of [-1, 1]) p.add(k, rbox(1.7, 0.72, 0.08, 0.03), [x, 0.4, -2.2 + s * 0.52]).add(k, rbox(0.08, 0.72, 1.1, 0.03), [x + s * 0.82, 0.4, -2.2]);
      p.add('plain:#241c18', rbox(1.6, 0.05, 1), [x, 0.1, -2.2]);
    });
  }, []);
  return (
    <group>
      <Draw of={made} />
      <instancedMesh ref={roll} args={[undefined, undefined, 16]} material={stuff('metal:#aab4bd')} frustumCulled={false}>
        <cylinderGeometry args={[0.12, 0.12, 0.92, 10]} />
      </instancedMesh>
      {t.bins.map((b, i) => (
        <group key={i}>
          <Board position={[X[i], 0.46, -1.58]} w={1.5} h={0.6} text={b[lang]} size={110} lean={-0.3} />
          <Plate {...pads[i]} color={['#ff9a86', '#8fb8f5', '#8fe0ae'][i]} />
        </group>
      ))}
      <group ref={box} position={[-6, 1.1, -4]}>
        <mesh material={stuff('wood:#b98752')} castShadow>
          <boxGeometry args={[0.8, 0.52, 0.7]} />
        </mesh>
        <mesh material={stuff('cloth:#d9b25a')}>
          <boxGeometry args={[0.16, 0.535, 0.715]} />
        </mesh>
        <Label text={t.items[now].text.replace(/_+/, '…')} size={0.82} position-y={1.15} bg="#fff6e0" fg="#22364c" />
      </group>
      <Label text={String(left)} size={0.4} position={[1.35, 1.5, -4]} bg="#17324b" />
    </group>
  );
}

const moveText: Record<Move, string> = { one: '−1', five: '−5', bag: '−x', half: ': 2', third: ': 3' };
/** A pair of scales. Whatever is done, is done on both sides. */
export function ScalesGame({ t, c, rt, lang, round, done }: EngineProps<Scales>) {
  const [s, setS] = useState<Sides>({ a: t.a, b: t.b, c: t.c, d: t.d }),
    now = useRef(s),
    over = useRef(false),
    beam = useRef<T.Group>(null),
    shake = useRef(0),
    later = useLater();
  const pads = useMemo<Pad[]>(() => moves.map((_, i) => ({ x: (i - 2) * 2.35, z: 1.7, r: 0.72 })), []);
  usePosts([{ x: -0.6, z: -2.8, r: 0.5 }, { x: -3.4, z: -2.8, r: 0.9 }, { x: 2.2, z: -2.8, r: 0.9 }]);
  usePads(rt, c, pads, (i) => {
    if (over.current) return;
    const next = weigh(now.current, moves[i]);
    shake.current = 1;
    if (!next) {
      oops();
      const why = moves[i] === 'half' || moves[i] === 'third' ? w(lang, 'Así no se puede repartir: no todo sale en partes iguales.', 'Ezin da horrela banatu: dena ez da zati berdinetan ateratzen.', 'It cannot be shared like that: not everything makes equal parts.') : w(lang, 'Eso no está en los dos platillos, así que no se puede quitar de ambos.', 'Hori ez dago bi plateretan, beraz ezin da bietatik kendu.', 'That is not on both sides, so it cannot be taken from both.');
      return round.bad(t.key, why);
    }
    AudioManager.playUiClick();
    now.current = next;
    setS(next);
    for (const x of [-3.4, 2.2]) burst(rt as never, c.x + x, c.z - 2.8, '#9fe8ff', 'ring', 1.4);
    if (alone(next)) {
      over.current = true;
      cheer(rt as never);
      round.good(t.key, round.t(t.fact!));
      later(2.4, done);
    }
  });
  probe({ t, c, pads, s: () => now.current });
  useFrame(({ clock }, dt) => {
    shake.current = Math.max(0, shake.current - dt * 1.2);
    beam.current!.rotation.z = Math.sin(clock.elapsedTime * 9) * 0.05 * shake.current;
  });
  const made = useParts((p) => void p.add('metal:#b98f42', turned([[0, 0], [0.7, 0], [0.62, 0.12], [0.16, 0.24], [0.1, 0.5], [0.1, 2.9], [0.16, 3], [0, 3.05]], 30), [-0.6, 0, -2.8]).add('metal:#d9b25a', orb(0.18), [-0.6, 3.1, -2.8]), []);
  const arm = useParts((p) => {
    p.bar('metal:#b98f42', [-2.8, 0, 0], [2.8, 0, 0], 0.07);
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) p.bar('metal:#d9b25a', [s * 2.8, 0, 0], [s * 2.8 + k * 1, -1.75, 0], 0.014);
      p.add('metal:#d9b25a', turned([[0, 0], [0.9, 0.04], [1.15, 0.16], [1.1, 0.16], [0.88, 0.09], [0, 0.06]], 36), [s * 2.8, -1.95, 0]);
    }
  }, []);
  const text = (n: number, m: number) => [n ? (n === 1 ? 'x' : n + 'x') : '', m ? String(m) : ''].filter(Boolean).join(' + ') || '0';
  return (
    <group>
      <Draw of={made} />
      <group ref={beam} position={[-0.6, 2.85, -2.8]}>
        <Draw of={arm} />
        {[[s.a, s.b], [s.c, s.d]].map(([bags, ones], k) => (
          <group key={k} position={[k ? 2.8 : -2.8, -1.86, 0]}>
            <Load bags={bags} ones={ones} />
          </group>
        ))}
      </group>
      <Label text={`${text(s.a, s.b)}  =  ${text(s.c, s.d)}`} size={0.66} position={[-0.6, 3.85, -2.8]} bg="#22364c" fg="#ffe08a" />
      {pads.map((p, i) => (
        <group key={i}>
          <Plate {...p} color={i < 2 ? '#8fc8f0' : i === 2 ? '#f0c07a' : '#a8e0a0'} text={moveText[moves[i]]} size={0.66} />
        </group>
      ))}
    </group>
  );
}
function Load({ bags, ones }: { bags: number; ones: number }) {
  const made = useParts(
    (p) => {
      for (let i = 0; i < bags; i++) p.add('cloth:#a8643a', turned([[0, 0], [0.26, 0.02], [0.32, 0.2], [0.24, 0.42], [0.09, 0.52], [0.16, 0.62], [0, 0.6]], 20), [-0.62 + (i % 2) * 0.05 + Math.floor(i / 2) * 0.44, 0.06 + (i % 2) * 0.48, -0.1 + (i % 2) * 0.06]).add('gloss:#f0c93a', hoop(0.1, 0.024), [-0.62 + (i % 2) * 0.05 + Math.floor(i / 2) * 0.44, 0.58 + (i % 2) * 0.48, -0.1 + (i % 2) * 0.06], [Math.PI / 2, 0, 0]);
      const fives = Math.floor(ones / 5),
        rest = ones % 5;
      for (let i = 0; i < fives; i++) p.add('metal:#c9a04a', cyl(0.15, 0.34), [0.3 + (i % 3) * 0.32, 0.24, -0.32 - Math.floor(i / 3) * 0.3]).add('metal:#c9a04a', orb(0.07), [0.3 + (i % 3) * 0.32, 0.46, -0.32 - Math.floor(i / 3) * 0.3]);
      for (let i = 0; i < rest; i++) p.add('metal:#9fabb5', cyl(0.085, 0.16), [0.22 + i * 0.2, 0.15, 0.25]).add('metal:#9fabb5', orb(0.04), [0.22 + i * 0.2, 0.25, 0.25]);
    },
    [bags, ones],
  );
  return <Draw of={made} />;
}
export function Game(p: EngineProps<Task>) {
  if (p.t.kind === 'carry') return <CarryGame {...p} t={p.t} />;
  if (p.t.kind === 'belt') return <BeltGame {...p} t={p.t} />;
  if (p.t.kind === 'dials') return <DialsGame {...p} t={p.t} />;
  return <ScalesGame {...p} t={p.t} />;
}

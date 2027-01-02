import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame, type ThreeElements } from '@react-three/fiber';
import * as T from 'three';
import { Label } from '../../grand/Kit';
import { cyl, hoop, orb, rbox, Sheet, turned, write } from '../../denbora/scene/Kit';
import { trace, type Bench, reactions, atomsOf, elements } from '../logic/science';
import type { Carry, Dials } from '../logic/types';
import type { AppLanguage } from '../../types/world';
import { Draw, stuff, useParts } from './build';

const font = 'Fredoka, Nunito, sans-serif';
/** Breaks a text into lines that fit, making it smaller if it has to. */
export function wrap(g: CanvasRenderingContext2D, text: string, w: number, h: number, size: number, color: string, max = 4) {
  for (; ; size -= 4) {
    g.font = `600 ${size}px ${font}`;
    const lines: string[] = [];
    let line = '';
    for (const word of text.split(' ')) {
      if (line && g.measureText(line + ' ' + word).width > w * 0.9) (lines.push(line), (line = word));
      else line = line ? line + ' ' + word : word;
    }
    lines.push(line);
    if (size > 20 && (lines.length > max || lines.length * size * 1.15 > h * 0.92 || lines.some((l) => g.measureText(l).width > w * 0.94))) continue;
    lines.forEach((l, i) => write(g, l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.15, size, color));
    return;
  }
}
/** A board with a few words, leaning a little so that it is read from above. */
export function Board({ text, w = 2, h = 0.8, bg = '#fff6e0', fg = '#22364c', size = 84, lean = -0.35, ...rest }: { text: string; w?: number; h?: number; bg?: string; fg?: string; size?: number; lean?: number } & ThreeElements['group']) {
  return (
    <group {...rest}>
      <group rotation-x={lean}>
        <mesh material={stuff('wood:#7a5030')} position-z={-0.045} castShadow>
          <boxGeometry args={[w + 0.14, h + 0.14, 0.08]} />
        </mesh>
        <Sheet w={w} h={h} px={512} lit deps={[text, bg]} paint={(g, W, H) => ((g.fillStyle = bg), g.fillRect(0, 0, W, H), wrap(g, text, W, H, size, fg))} />
      </group>
    </group>
  );
}
const useTube = (points: [number, number, number][], r: number) => {
  const key = JSON.stringify(points);
  const g = useMemo(() => {
    if (points.length < 2) return new T.BufferGeometry();
    const path = new T.CurvePath<T.Vector3>();
    for (let i = 1; i < points.length; i++) path.add(new T.LineCurve3(new T.Vector3(...points[i - 1]), new T.Vector3(...points[i])));
    return new T.TubeGeometry(path, Math.max(2, (points.length - 1) * 2), r, 8);
  }, [key, r]);
  useEffect(() => () => g.dispose(), [g]);
  return g;
};
export const Tube = ({ points, r = 0.05, color }: { points: [number, number, number][]; r?: number; color: string }) => <mesh geometry={useTube(points, r)} material={stuff(color)} />;

/** Graph paper big enough to fly on. */
function Graph({ x0, x1, y0, y1, unit, children }: { x0: number; x1: number; y0: number; y1: number; unit: number; children: ReactNode }) {
  const made = useParts(
    (p) => {
      const w = (x1 - x0) * unit,
        h = (y1 - y0) * unit;
      p.add('plain:#132a4a', rbox(w + 0.5, h + 0.5, 0.08, 0.04), [((x0 + x1) / 2) * unit, ((y0 + y1) / 2) * unit, -0.06]).add('metal:#c9a04a', rbox(w + 0.66, h + 0.66, 0.06, 0.06), [((x0 + x1) / 2) * unit, ((y0 + y1) / 2) * unit, -0.1]);
      for (let x = x0; x <= x1; x++) p.add(x === 0 ? 'glow:#ffffff' : 'glow:#3a5f8c', rbox(x === 0 ? 0.035 : 0.014, h, 0.01), [x * unit, ((y0 + y1) / 2) * unit, 0]);
      for (let y = y0; y <= y1; y++) p.add(y === 0 ? 'glow:#ffffff' : 'glow:#3a5f8c', rbox(w, y === 0 ? 0.035 : 0.014, 0.01), [((x0 + x1) / 2) * unit, y * unit, 0]);
      // Feet, so that the board stands on the floor.
      for (const s of [x0 + 0.6, x1 - 0.6]) p.bar('metal:#c9a04a', [s * unit, y0 * unit - 0.2, -0.1], [s * unit, y0 * unit - 0.7, -0.1], 0.07);
    },
    [x0, x1, y0, y1, unit],
  );
  const marks = [];
  for (let x = x0; x <= x1; x++) if (x && x % (x1 - x0 > 9 ? 2 : 1) === 0) marks.push([x, 0, String(x).replace('-', '−')]);
  for (let y = y0; y <= y1; y++) if (y && y % 2 === 0) marks.push([0, y, String(y).replace('-', '−')]);
  return (
    <group>
      <Draw of={made} still />
      {marks.map(([x, y, t]) => (
        <Label key={`${x}.${y}`} text={String(t)} bg="" fg="#cfe4ff" size={0.3} position={[+x * unit - (x ? 0 : 0.2), +y * unit - (x ? 0.2 : 0), 0.06]} />
      ))}
      {children}
    </group>
  );
}
function LineBoard({ t, v }: { t: Dials; v: number[] }) {
  const U = 0.36,
    [m, n] = v;
  const clip = (m: number, n: number): [number, number, number][] => {
    const inside: [number, number, number][] = [];
    for (let x = -5; x <= 5.001; x += 0.05) if (Math.abs(m * x + n) <= 5.001) inside.push([x * U, (m * x + n) * U, 0.1]);
    return inside.length > 1 ? [inside[0], inside[inside.length - 1]] : [];
  };
  const pts = t.data.points as [number, number][],
    guide = t.data.guide as [number, number] | undefined;
  return (
    <Graph x0={-5} x1={5} y0={-5} y1={5} unit={U}>
      {guide && <Tube points={clip(...guide)} r={0.025} color="glow:#7fd6a0" />}
      <Tube points={clip(m, n)} r={0.045} color="glow:#ffd84a" />
      {pts.map(([x, y]) => {
        const on = Math.abs(m * x + n - y) < 1e-6;
        return (
          <group key={x + '.' + y} position={[x * U, y * U, 0.12]}>
            <mesh material={stuff(on ? 'glow:#7dff9a' : 'glow:#ff6a4a')}>
              <sphereGeometry args={[0.13, 18, 14]} />
            </mesh>
          </group>
        );
      })}
    </Graph>
  );
}
function ArcBoard({ t, v, run }: { t: Dials; v: number[]; run: boolean }) {
  const U = 0.42,
    [a, h, k] = v,
    comet = useRef<T.Group>(null),
    since = useRef(0);
  const s = Math.sqrt(Math.max(0, -k / a)),
    from = Math.max(-6, h - s),
    to = Math.min(6, h + s),
    f = (x: number) => a * (x - h) ** 2 + k;
  const curve = useMemo(() => Array.from({ length: 33 }, (_, i) => from + ((to - from) * i) / 32).map((x) => [x * U, Math.max(0, f(x)) * U, 0.1] as [number, number, number]), [a, h, k]);
  useFrame((_, dt) => {
    since.current = run ? since.current + dt : 0;
    const q = Math.min(1, since.current / 1.3),
      x = from + (to - from) * q;
    comet.current!.position.set(x * U, Math.max(0, f(x)) * U, 0.16);
    comet.current!.rotation.z += dt * 5;
  });
  return (
    <Graph x0={-6} x1={6} y0={0} y1={8} unit={U}>
      <Tube points={curve} r={0.03} color="glow:#7fb8ff" />
      {(t.data.rings as [number, number][]).map(([x, y]) => (
        <mesh key={x + '.' + y} position={[x * U, y * U, 0.12]} material={stuff(Math.abs(f(x) - y) < 1e-6 ? 'glow:#7dff9a' : 'glow:#ff9a3a')}>
          <torusGeometry args={[0.17, 0.04, 10, 28]} />
        </mesh>
      ))}
      <group ref={comet}>
        <mesh material={stuff('glow:#fff3b0')}>
          <octahedronGeometry args={[0.16]} />
        </mesh>
        <mesh material={stuff('glow:#ffb63a')} rotation-z={0.78} scale={0.8}>
          <octahedronGeometry args={[0.16]} />
        </mesh>
      </group>
    </Graph>
  );
}
function MirrorBench({ t, v }: { t: Dials; v: number[] }) {
  const b = t.data.bench as Bench,
    { path, hit } = trace(b, v),
    y = 1.05;
  const made = useParts((p) => {
    p.add('metal:#3c4148', rbox(0.7, 0.5, 0.5, 0.06), [b.from[0] - 0.3, y, b.from[1]]).add('glow:#fff3b0', orb(0.13), [b.from[0] + 0.06, y, b.from[1]]).add('metal:#3c4148', cyl(0.07, y - 0.2), [b.from[0] - 0.3, (y - 0.2) / 2, b.from[1]]);
    for (const [x, z] of b.mirrors) p.add('metal:#8a7038', turned([[0, 0], [0.3, 0], [0.26, 0.06], [0.05, 0.1], [0.05, y - 0.35], [0, y - 0.35]]), [x, 0, z]);
    p.add('metal:#8a7038', turned([[0, 0], [0.3, 0], [0.26, 0.06], [0.05, 0.1], [0.05, y - 0.4], [0.2, y - 0.3], [0, y - 0.34]]), [b.target[0], 0, b.target[1]]);
  }, []);
  const gem = useRef<T.Mesh>(null);
  useFrame((_, dt) => void (gem.current!.rotation.y += dt * (hit ? 3 : 0.5)));
  return (
    <group>
      <Draw of={made} />
      <Tube points={path.map(([x, z]) => [x, y, z])} r={0.035} color="glow:#fff07a" />
      {b.mirrors.map(([x, z], i) => (
        <group key={i} position={[x, y, z]} rotation-y={(-v[i] * Math.PI) / 180}>
          <mesh material={stuff('metal:#dff2f8')} castShadow>
            <boxGeometry args={[1, 0.72, 0.05]} />
          </mesh>
          <mesh material={stuff('metal:#c9a04a')} position-y={-0.38}>
            <boxGeometry args={[1.1, 0.07, 0.1]} />
          </mesh>
          <Label text={String(i + 1)} size={0.34} position-y={0.66} bg="#8a2f5a" />
        </group>
      ))}
      <mesh ref={gem} position={[b.target[0], y, b.target[1]]} material={stuff(hit ? 'glow:#7dffe0' : 'veil:#6fd6ff')} scale={[1, 1.5, 1]}>
        <octahedronGeometry args={[0.24]} />
      </mesh>
    </group>
  );
}
const ball = new T.SphereGeometry(1, 20, 14);
function Atom({ v }: { v: number[] }) {
  const [p, n, e] = v,
    shells = useRef<T.Group>(null),
    core = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    core.current!.rotation.set(clock.elapsedTime * 0.3, clock.elapsedTime * 0.5, 0);
    shells.current!.children.forEach((c, i) => (c.rotation.z = clock.elapsedTime * (0.9 - i * 0.25)));
  });
  const rings = [Math.min(2, e), Math.max(0, Math.min(8, e - 2)), Math.max(0, e - 10)].filter((x) => x);
  const list = Array.from({ length: p + n }, (_, i) => i);
  return (
    <group position={[-2.4, 2.5, -4]} scale={1.2}>
      <group ref={core}>
        {list.map((i) => {
          // Protons and neutrons mixed in a tight ball.
          const k = i + 0.5,
            q = Math.acos(1 - (2 * k) / (p + n)),
            a = k * 2.39996,
            r = p + n > 1 ? 0.16 * Math.cbrt(p + n) * (0.72 + 0.28 * ((i * 7) % 3 === 0 ? 0 : 1)) : 0;
          const proton = Math.floor(((i + 1) * p) / (p + n)) > Math.floor((i * p) / (p + n));
          return <mesh key={i} geometry={ball} material={stuff(proton ? 'gloss:#e0452f' : 'gloss:#8f9bb0')} scale={0.17} position={[Math.sin(q) * Math.cos(a) * r, Math.cos(q) * r, Math.sin(q) * Math.sin(a) * r]} castShadow dispose={null} />;
        })}
      </group>
      <group ref={shells} rotation-x={-0.5}>
        {rings.map((count, i) => (
          <group key={i}>
            <mesh material={stuff('veil:#6fa8ff')}>
              <torusGeometry args={[1 + i * 0.42, 0.014, 8, 60]} />
            </mesh>
            {Array.from({ length: count }, (_, k) => (
              <mesh key={k} geometry={ball} material={stuff('glow:#4fc3ff')} scale={0.085} position={[Math.cos((k / count) * Math.PI * 2) * (1 + i * 0.42), Math.sin((k / count) * Math.PI * 2) * (1 + i * 0.42), 0]} dispose={null} />
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}
function Card({ v, lang }: { v: number[]; lang: AppLanguage }) {
  const [p, n, e] = v,
    el = elements[p],
    q = p - e;
  return (
    <group position={[1.4, 2.5, -4.9]}>
      <mesh material={stuff('metal:#4f8fb8')} position-z={-0.06} castShadow>
        <boxGeometry args={[2.3, 2.5, 0.08]} />
      </mesh>
      <Sheet
        w={2.1}
        h={2.3}
        lit
        deps={[p, n, e, lang]}
        paint={(g, W, H) => {
          g.fillStyle = '#f6fbff';
          g.fillRect(0, 0, W, H);
          write(g, el ? el[0] : '?', W * 0.53, H * 0.42, H * 0.42, '#22364c');
          write(g, String(p + n), W * 0.17, H * 0.22, H * 0.15, '#b8452f');
          write(g, String(p), W * 0.17, H * 0.6, H * 0.15, '#2f6fd0');
          write(g, q === 0 ? '' : (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−'), W * 0.86, H * 0.2, H * 0.15, '#2f8a4a');
          write(g, el ? el[1][lang] : '', W / 2, H * 0.84, H * 0.12, '#22364c');
        }}
      />
    </group>
  );
}
const hueOf: Record<string, [string, number]> = { H: ['gloss:#f4f7fa', 0.11], O: ['gloss:#e0392c', 0.17], N: ['gloss:#3f63d8', 0.17], C: ['gloss:#3a3f47', 0.18] };
/** Where the atoms of each molecule sit. */
const shapes: Record<string, [string, number, number, number][]> = {
  'H₂': [['H', -0.1, 0, 0], ['H', 0.1, 0, 0]],
  'O₂': [['O', -0.14, 0, 0], ['O', 0.14, 0, 0]],
  'N₂': [['N', -0.13, 0, 0], ['N', 0.13, 0, 0]],
  'H₂O': [['O', 0, 0, 0], ['H', -0.17, -0.13, 0], ['H', 0.17, -0.13, 0]],
  'NH₃': [['N', 0, 0, 0], ['H', -0.18, -0.1, 0.06], ['H', 0.18, -0.1, 0.06], ['H', 0, -0.1, -0.18]],
  'CO₂': [['C', 0, 0, 0], ['O', -0.28, 0, 0], ['O', 0.28, 0, 0]],
  'CH₄': [['C', 0, 0, 0], ['H', -0.2, -0.1, 0.08], ['H', 0.2, -0.1, 0.08], ['H', 0, 0.22, 0], ['H', 0, -0.1, -0.2]],
  'C₃H₈': [['C', -0.25, 0, 0], ['C', 0, 0.1, 0], ['C', 0.25, 0, 0], ['H', -0.42, 0.08, 0], ['H', -0.28, -0.14, 0.12], ['H', -0.28, -0.14, -0.12], ['H', 0.42, 0.08, 0], ['H', 0.28, -0.14, 0.12], ['H', 0.28, -0.14, -0.12], ['H', 0, 0.24, 0.12], ['H', 0, 0.24, -0.12]],
};
function Reactor({ t, v }: { t: Dials; v: number[] }) {
  const q = reactions[t.data.n as number],
    n = atomsOf(q, v),
    all = [...q.left, ...q.right],
    step = Math.min(2.5, 9.2 / all.length),
    x = (i: number) => -1.4 + (i - (all.length - 1) / 2) * step + (i < q.left.length ? -0.25 : 0.25);
  const cut = (x(q.left.length - 1) + x(q.left.length)) / 2,
    elementsIn = Object.keys(n.left);
  return (
    <group position={[0, 0, -4.2]}>
      {all.map(([name], i) =>
        Array.from({ length: v[i] }, (_, k) => (
          <group key={i + '.' + k} position={[x(i) + ((k % 2) - (v[i] > 1 ? 0.5 : 0)) * 1.05, 1.35 + Math.floor(k / 2) * 0.82, 0]} rotation-y={0.3} scale={1.75}>
            {shapes[name].map(([e, a, b, c], j) => (
              <mesh key={j} geometry={ball} material={stuff(hueOf[e][0])} scale={hueOf[e][1]} position={[a, b, c]} castShadow dispose={null} />
            ))}
          </group>
        )),
      )}
      <Label text="→" bg="" fg="#ffe08a" size={0.8} position={[cut, 2, 0.1]} />
      {elementsIn.map((e, i) => {
        const same = n.left[e] === (n.right[e] ?? 0);
        return <Label key={e} text={`${e}: ${n.left[e]} ${same ? '=' : '≠'} ${n.right[e] ?? 0}`} bg={same ? '#2f8a4a' : '#b8452f'} size={0.56} position={[-1.4 + (i - (elementsIn.length - 1) / 2) * 2.2, 4, 0.1]} />;
      })}
    </group>
  );
}
function Clock({ v }: { v: number[] }) {
  const [h, m] = v,
    hour = useRef<T.Group>(null),
    minute = useRef<T.Group>(null),
    face = useParts((p) => {
      p.add('gloss:#fbf5e4', cyl(1.75, 0.1, 1.75, 56), [0, 0, 0], [Math.PI / 2, 0, 0]).add('metal:#c9a04a', hoop(1.78, 0.13), [0, 0, 0.03]);
      for (let i = 0; i < 60; i++) p.add('plain:#2c3440', rbox(i % 5 ? 0.02 : 0.06, i % 5 ? 0.08 : 0.17, 0.02, 0.004), [Math.sin((i * Math.PI) / 30) * 1.57, Math.cos((i * Math.PI) / 30) * 1.57, 0.06], [0, 0, (-i * Math.PI) / 30]);
    }, []);
  useFrame((_, dt) => {
    // The shortest way round.
    const go = (g: T.Group | null, a: number) => {
      const d = Math.atan2(Math.sin(a - g!.rotation.z), Math.cos(a - g!.rotation.z));
      g!.rotation.z += d * Math.min(1, dt * 9);
    };
    go(hour.current, -((h % 12) + m / 60) * (Math.PI / 6));
    go(minute.current, -m * (Math.PI / 30));
  });
  return (
    <group position={[-1.5, 2.55, -5.75]}>
      <Draw of={face} still />
      {Array.from({ length: 12 }, (_, i) => (
        <Label key={i} text={String(i + 1)} bg="" fg="#22364c" size={0.42} position={[Math.sin(((i + 1) * Math.PI) / 6) * 1.28, Math.cos(((i + 1) * Math.PI) / 6) * 1.28, 0.16]} />
      ))}
      <group ref={hour} position-z={0.2}>
        <mesh material={stuff('gloss:#b8322c')} position-y={0.36}>
          <boxGeometry args={[0.13, 0.95, 0.04]} />
        </mesh>
      </group>
      <group ref={minute} position-z={0.26}>
        <mesh material={stuff('gloss:#22364c')} position-y={0.58}>
          <boxGeometry args={[0.08, 1.4, 0.04]} />
        </mesh>
        <mesh material={stuff('metal:#c9a04a')}>
          <sphereGeometry args={[0.12, 18, 12]} />
        </mesh>
      </group>
    </group>
  );
}
export function Machine({ t, v, run, lang }: { t: Dials; v: number[]; run: boolean; lang: AppLanguage }) {
  if (t.game === 'line')
    return (
      <group position={[-1.5, 2.55, -4.9]}>
        <LineBoard t={t} v={v} />
      </group>
    );
  if (t.game === 'arc')
    return (
      <group position={[-1.5, 0.85, -4.9]}>
        <ArcBoard t={t} v={v} run={run} />
      </group>
    );
  if (t.game === 'mirror') return <MirrorBench t={t} v={v} />;
  if (t.game === 'atom')
    return (
      <>
        <Atom v={v} />
        <Card v={v} lang={lang} />
      </>
    );
  if (t.game === 'react') return <Reactor t={t} v={v} />;
  return <Clock v={v} />;
}
/** Where each organ is on the figure, in parts of its height. */
export const organAt: Record<string, [number, number]> = { brain: [0, 0.9], lungs: [-0.11, 0.69], heart: [0.07, 0.64], liver: [-0.1, 0.53], stomach: [0.1, 0.53], kidneys: [-0.15, 0.44], gut: [0, 0.38] };
const organInk: Record<string, string> = { brain: '#e59aa4', lungs: '#e07f8c', heart: '#c4262e', liver: '#8a3a2c', stomach: '#e08f7c', kidneys: '#a8443c', gut: '#eeb0a4' };
/** The figure of the body room, with a number for each place to fill. */
export function Figure({ t, done }: { t: Carry; done: string[] }) {
  return (
    <group position={[-0.7, 2.3, -5.8]}>
      <mesh material={stuff('metal:#3f7f8a')} position-z={-0.05}>
        <boxGeometry args={[3.2, 4.3, 0.06]} />
      </mesh>
      <Sheet
        w={3}
        h={4.1}
        px={720}
        lit
        deps={[done.join(), t.key]}
        paint={(g, W, H) => {
          g.fillStyle = '#eef8fa';
          g.fillRect(0, 0, W, H);
          const at = (x: number, y: number) => [W / 2 + x * H * 0.75, H * (1.0 - y * 0.96)] as const;
          g.fillStyle = '#f3c9a8';
          g.strokeStyle = '#d39a74';
          g.lineWidth = 6;
          const limb = (a: [number, number], b: [number, number], w: number) => {
            g.strokeStyle = '#f3c9a8';
            g.lineWidth = w * H;
            g.beginPath();
            g.moveTo(...at(...a));
            g.lineTo(...at(...b));
            g.stroke();
          };
          limb([-0.2, 0.76], [-0.3, 0.42], 0.065);
          limb([0.2, 0.76], [0.3, 0.42], 0.065);
          limb([-0.1, 0.34], [-0.11, 0.04], 0.1);
          limb([0.1, 0.34], [0.11, 0.04], 0.1);
          limb([0, 0.9], [0, 0.78], 0.08);
          g.beginPath();
          const [cx, cy] = at(0, 0.9);
          g.ellipse(cx, cy, H * 0.08, H * 0.095, 0, 0, 7);
          g.fill();
          g.beginPath();
          const [l, top] = at(-0.24, 0.8),
            [r0, low] = at(0.24, 0.3);
          g.roundRect(l, top, r0 - l, low - top, H * 0.08);
          g.fill();
          t.spots.forEach((s, i) => {
            const [x, y] = at(...organAt[s.id]),
              on = done.includes(s.id);
            g.fillStyle = on ? organInk[s.id] : '#ffffff';
            g.strokeStyle = on ? '#ffffff' : '#3f7f8a';
            g.lineWidth = 6;
            g.beginPath();
            g.ellipse(x, y, H * (on ? 0.062 : 0.045), H * 0.045, 0, 0, 7);
            g.fill();
            g.stroke();
            write(g, String(i + 1), x, y + 2, H * 0.06, on ? '#ffffff' : '#22364c');
          });
        }}
      />
    </group>
  );
}

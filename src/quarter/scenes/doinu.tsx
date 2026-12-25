import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Label } from '../../grand/Kit';
import { Bar, Many, P, paint } from '../../saber/parts';
import { Stand } from '../../saber/Stand';
import { cards, instrumentIds, pieceById, type VoiceId } from '../music/pieces';
import { pulse } from '../music/band';
import { standsOf } from '../plan';
import { facing, useQuarter } from '../store';
import { useStagger, type QuarterProps } from '../Quarter';

const tube = (pts: [number, number, number][], r: number) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 60, r, 10);
const flat = (pts: [number, number][], d: number) => {
  const s = new T.Shape();
  s.moveTo(...pts[0]);
  s.splineThru(pts.slice(1).map((p) => new T.Vector2(...p)));
  s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 40 });
  g.translate(0, 0, -d / 2);
  return g;
};
/** The waist of a violin, a cello or a guitar. */
const body = (waist: number) => flat([[0, 0], [0.42, 0.04], [0.62, 0.34], [waist, 0.78], [0.47, 1.12], [0.3, 1.38], [0, 1.44], [-0.3, 1.38], [-0.47, 1.12], [-waist, 0.78], [-0.62, 0.34], [-0.42, 0.04], [0, 0]], 0.24);
const shapes = {
  fiddle: body(0.33),
  guitar: body(0.42),
  lid: flat([[-0.95, 0], [0.95, 0], [0.98, 0.9], [0.55, 1.35], [0.1, 1.85], [-0.35, 2.15], [-0.85, 2.1], [-0.95, 1.4], [-0.95, 0]], 0.08),
  harp: tube([[-0.62, 0.15, 0], [-0.75, 1, 0], [-0.8, 2.4, 0], [-0.45, 2.75, 0], [0, 2.45, 0], [0.45, 2.35, 0], [0.8, 2.6, 0], [0.9, 2.35, 0], [0.62, 1.6, 0], [0.1, 0.55, 0], [-0.35, 0.12, 0]], 0.085),
  sax: tube([[0.5, 2.5, 0], [0.2, 2.62, 0], [0.02, 2.45, 0], [0, 1.6, 0], [0, 0.7, 0], [0.12, 0.25, 0], [0.42, 0.15, 0], [0.68, 0.4, 0], [0.78, 0.95, 0]], 0.13),
  trumpet: tube([[-1.35, 0, 0], [0.7, 0, 0], [0.95, -0.18, 0], [0.7, -0.38, 0], [-0.6, -0.38, 0], [-0.82, -0.2, 0], [-0.6, 0.02, 0.1], [1.2, 0.02, 0.06]], 0.055),
};
const bell = new T.LatheGeometry([[0.07, 0], [0.09, 0.3], [0.16, 0.55], [0.42, 0.75], [0.44, 0.75], [0.17, 0.52], [0.07, 0.2]].map(([x, y]) => new T.Vector2(x, y)), 32);
const G = ({ g, c, f = 'satin', ...rest }: { g: T.BufferGeometry; c: string; f?: 'satin' | 'metal' | 'matt' } & Omit<React.ComponentProps<'mesh'>, 'ref'>) => <mesh {...(rest as object)} geometry={g} material={paint(c, f)} castShadow receiveShadow dispose={null} />;

/** Every instrument is about two and a half units tall. */
export function Tool({ id }: { id: VoiceId }) {
  switch (id) {
    case 'piano':
      return (
        <group>
          {[[-0.8, 0.5], [0.8, 0.5], [-0.5, -1.3]].map(([x, z]) => <P key={x + '' + z} is="rod" c="#17181d" s={[0.14, 0.95, 0.14]} position={[x, 0.47, z]} />)}
          <group position={[0, 1.08, 0.55]} rotation-x={-Math.PI / 2}><G g={shapes.lid} c="#22242b" scale={[1, 1, 3.4]} /></group>
          <group position={[-0.95, 1.28, 0.4]} rotation={[-Math.PI / 2, -0.62, 0]}><G g={shapes.lid} c="#2c2f38" position={[0.95, 0.1, 0]} /></group>
          <P c="#22242b" s={[2, 0.14, 0.55]} position={[0, 1.02, 0.78]} />
          <Many is="box" n={15} c="#fffdf6" at={(i, o) => (o.position.set(-0.86 + i * 0.123, 1.12, 0.82), o.scale.set(0.112, 0.06, 0.4))} />
          <Many is="box" n={10} c="#111217" at={(i, o) => (o.position.set(-0.8 + [0, 1, 3, 4, 5, 7, 8, 10, 11, 12][i] * 0.123, 1.17, 0.74), o.scale.set(0.066, 0.07, 0.25))} />
          <P c="#5a2b2b" s={[0.8, 0.12, 0.4]} position={[0, 0.55, 1.6]} />
          {[-0.3, 0.3].map((x) => <P key={x} is="rod" c="#17181d" s={[0.08, 0.5, 0.08]} position={[x, 0.27, 1.6]} />)}
        </group>
      );
    case 'violin':
    case 'cello': {
      const big = id === 'cello',
        c = cards[id].color;
      return (
        <group scale={big ? 1.12 : 0.95} position-y={big ? 0.15 : 0.55} rotation-z={big ? 0.06 : -0.16}>
          <G g={shapes.fiddle} c={c} />
          <P c="#1d1a1c" s={[0.13, 1.5, 0.1]} position={[0, 1.75, 0.16]} />
          <P is="ball" c={c} s={0.24} position={[0, 2.56, 0.14]} />
          {[-1, 1].map((s) => <P key={s} is="rod" c="#1d1a1c" s={[0.07, 0.34, 0.07]} rotation-z={Math.PI / 2} position={[s * 0.16, 2.38, 0.14]} />)}
          {[-0.042, -0.014, 0.014, 0.042].map((x) => <P key={x} c="#f1ead8" f="metal" s={[0.012, 2.05, 0.012]} position={[x, 1.4, 0.24]} />)}
          <P c="#e6c890" s={[0.26, 0.16, 0.05]} position={[0, 0.62, 0.2]} />
          {[-0.22, 0.22].map((x) => <P key={x} c="#241410" s={[0.045, 0.36, 0.03]} position={[x, 0.68, 0.17]} rotation-z={x} />)}
          {big && <P is="rod" c="#8d99a6" f="metal" s={[0.05, 0.4, 0.05]} position-y={-0.15} />}
          <group position={[0.75, 1, 0.38]} rotation-z={0.5}>
            <P is="rod" c="#6b2f16" s={[0.045, 2.1, 0.045]} />
            <P c="#fff8e6" s={[0.05, 1.9, 0.012]} position={[-0.08, 0, 0]} />
          </group>
        </group>
      );
    }
    case 'guitar':
    case 'bass': {
      const electric = id === 'bass';
      return (
        <group position-y={0.45} rotation-z={-0.2} scale={1.04}>
          <G g={shapes.guitar} c={electric ? '#c9392b' : '#d99a52'} />
          <P is="rod" c={electric ? '#fffaf0' : '#2a1810'} s={[0.42, 0.03, 0.42]} rotation-x={Math.PI / 2} position={[0, 0.84, 0.18]} />
          <P c="#5b3018" s={[0.17, 1.7, 0.1]} position={[0, 1.95, 0.12]} />
          <P c="#3a2010" s={[0.27, 0.42, 0.09]} position={[0, 2.92, 0.1]} />
          {Array.from({ length: 9 }, (_, i) => <P key={i} c="#e8d9a8" f="metal" s={[0.17, 0.015, 0.02]} position={[0, 1.35 + i * 0.15, 0.18]} />)}
          {[-0.05, -0.03, -0.01, 0.01, 0.03, 0.05].slice(0, electric ? 4 : 6).map((x) => <P key={x} c="#fffaf0" f="metal" s={[0.01, 2.3, 0.01]} position={[x, 1.6, 0.2]} />)}
          <P c="#3a2010" s={[0.42, 0.08, 0.08]} position={[0, 0.42, 0.2]} />
        </group>
      );
    }
    case 'harp':
      return (
        <group>
          <G g={shapes.harp} c="#e8b93c" f="metal" />
          <P c="#c99a2a" f="metal" s={[0.9, 0.18, 0.7]} position={[-0.35, 0.09, 0]} />
          {Array.from({ length: 15 }, (_, i) => {
            const x = -0.62 + i * 0.09,
              low = 0.25 + Math.max(0, x + 0.4) * 1.62,
              top = 2.55 - Math.max(0, 0.3 - Math.abs(x + 0.35)) * -0.5 - (x > 0 ? 0.12 : 0);
            return <Bar key={i} a={[x, low, 0]} b={[x, top, 0]} w={0.014} c={i % 7 === 0 ? '#e8412f' : i % 7 === 3 ? '#22242b' : '#fffaf0'} />;
          })}
        </group>
      );
    case 'flute':
      return (
        <group position-y={1.55} rotation-z={0.5}>
          <P is="rod" c="#d6e0ea" f="metal" s={[0.15, 2.8, 0.15]} rotation-z={Math.PI / 2} />
          <P c="#eef3f8" f="metal" s={[0.34, 0.12, 0.24]} position={[-1, 0.06, 0]} />
          {Array.from({ length: 10 }, (_, i) => <P key={i} is="rod" c="#f7fafd" f="metal" s={[0.15, 0.06, 0.15]} position={[-0.45 + i * 0.175, 0.1, 0]} />)}
          <P is="rod" c="#b8c6d4" f="metal" s={[0.04, 1.7, 0.04]} rotation-z={Math.PI / 2} position={[0.3, 0.04, 0.09]} />
        </group>
      );
    case 'clarinet':
      return (
        <group rotation-z={-0.24} position={[0.25, 0.25, 0]}>
          <P is="rod" c="#1b1d24" s={[0.18, 2.1, 0.18]} position-y={1.35} />
          <G g={bell} c="#1b1d24" position-y={0.75} rotation-x={Math.PI} scale={[0.8, 0.95, 0.8]} />
          <P is="cone" c="#0e0f13" s={[0.17, 0.42, 0.17]} position-y={2.6} />
          {[0.45, 0.95, 1.5, 2.1].map((y) => <P key={y} is="rod" c="#d6e0ea" f="metal" s={[0.205, 0.06, 0.205]} position-y={y + 0.2} />)}
          {Array.from({ length: 8 }, (_, i) => <P key={i} is="rod" c="#d6e0ea" f="metal" s={[0.1, 0.06, 0.1]} rotation-x={Math.PI / 2} position={[i % 3 ? 0 : 0.07, 0.8 + i * 0.19, 0.11]} />)}
        </group>
      );
    case 'saxophone':
      return (
        <group position={[-0.2, 0.1, 0]}>
          <G g={shapes.sax} c="#e8b02f" f="metal" />
          <G g={bell} c="#f2c34a" f="metal" position={[0.76, 0.75, 0]} scale={1.05} />
          <P is="rod" c="#17181d" s={[0.1, 0.34, 0.1]} rotation-z={-1.25} position={[0.62, 2.45, 0]} />
          {Array.from({ length: 9 }, (_, i) => <P key={i} is="rod" c="#fff0c0" f="metal" s={[0.19, 0.05, 0.19]} rotation-x={Math.PI / 2} position={[(i % 2) * 0.07 - 0.03, 0.55 + i * 0.2, 0.15]} />)}
        </group>
      );
    case 'trumpet':
      return (
        <group position={[-0.1, 1.7, 0]} rotation-z={0.24}>
          <G g={shapes.trumpet} c="#f2c230" f="metal" />
          <G g={bell} c="#f7d254" f="metal" position={[1, 0.02, 0.06]} rotation-z={-Math.PI / 2} scale={1.15} />
          <P is="cone" c="#e8edf2" f="metal" s={[0.17, 0.24, 0.17]} rotation-z={-Math.PI / 2} position={[-1.42, 0, 0]} />
          {[-0.2, 0.02, 0.24].map((x) => (
            <group key={x} position-x={x}>
              <P is="rod" c="#e0ad22" f="metal" s={[0.16, 0.56, 0.16]} position-y={-0.17} />
              <P is="rod" c="#fffaf0" s={[0.12, 0.06, 0.12]} position-y={0.24} />
            </group>
          ))}
        </group>
      );
    case 'xylophone':
      return (
        <group position-y={1.1}>
          {Array.from({ length: 10 }, (_, i) => <P key={i} is="brick" c={['#e8412f', '#f0872c', '#f2c230', '#6fb43a', '#1fa58a', '#2f8fe6', '#8a55d0'][i % 7]} s={[0.22, 0.09, 1.35 - i * 0.075]} position={[-1.12 + i * 0.25, 0, 0]} />)}
          {[-1, 1].map((s) => <Bar key={s} a={[-1.25, -0.1, s * 0.48]} b={[1.25, -0.1, s * 0.28]} w={0.08} c="#6b4426" />)}
          {[[-1.1, 0.42], [-1.1, -0.42], [1.1, 0.25], [1.1, -0.25]].map(([x, z]) => <P key={x + '' + z} is="rod" c="#6b4426" s={[0.09, 1.05, 0.09]} position={[x, -0.58, z]} />)}
          {[-0.3, 0.45].map((x, i) => (
            <group key={x} position={[x, 0.28, 0.35]} rotation={[0.75, i ? -0.3 : 0.3, 0]}>
              <P is="rod" c="#d9b06a" s={[0.045, 1.1, 0.045]} position-y={0.4} />
              <P is="ball" c="#c9392b" s={0.17} position-y={-0.15} />
            </group>
          ))}
        </group>
      );
    case 'drums':
      return (
        <group>
          <P is="rod" c="#c9392b" s={[1.25, 0.8, 1.25]} rotation-x={Math.PI / 2} position={[0, 0.65, 0]} />
          <P is="rod" c="#fffaf0" s={[1.14, 0.82, 1.14]} rotation-x={Math.PI / 2} position={[0, 0.65, 0.01]} />
          {[[-0.42, 1.45, 0.55], [0.42, 1.45, 0.55]].map(([x, y, s]) => (
            <group key={x} position={[x, y, 0.05]} rotation-x={0.3}>
              <P is="rod" c="#c9392b" s={[s, 0.42, s]} />
              <P is="rod" c="#fffaf0" s={[s * 0.95, 0.44, s * 0.95]} />
            </group>
          ))}
          <P is="rod" c="#c9392b" s={[0.8, 0.55, 0.8]} position={[1.05, 0.55, 0.3]} />
          <P is="rod" c="#fffaf0" s={[0.76, 0.57, 0.76]} position={[1.05, 0.55, 0.3]} />
          <P is="rod" c="#dfe6ec" s={[0.72, 0.26, 0.72]} position={[-1, 0.85, 0.3]} />
          {[[-1.25, 2.1], [1.2, 2.2]].map(([x, y]) => (
            <group key={x} position={[x, 0, -0.2]}>
              <P is="rod" c="#8d99a6" f="metal" s={[0.05, y, 0.05]} position-y={y / 2} />
              <P is="cone" c="#f2c230" f="metal" s={[1, 0.1, 1]} position-y={y} rotation-z={x * 0.12} />
            </group>
          ))}
        </group>
      );
    default:
      // Synths
      return (
        <group position-y={1.15}>
          <group rotation-x={0.28}>
            <P is="brick" c={id === 'pad' ? '#5b3f8f' : '#d9308f'} s={[2.3, 0.22, 0.8]} />
            <Many is="box" n={14} c="#fffdf6" at={(i, o) => (o.position.set(-0.98 + i * 0.15, 0.13, 0.16), o.scale.set(0.135, 0.06, 0.42))} />
            {[-0.8, -0.5, -0.2, 0.1].map((x, i) => <P key={x} is="rod" c={['#ffd23e', '#4fd06a', '#38b6ff', '#ff8a3d'][i]} f="glow" s={[0.13, 0.1, 0.13]} position={[x, 0.15, -0.25]} />)}
          </group>
          {[-0.85, 0.85].map((x) => <Bar key={x} a={[x, -0.1, 0]} b={[-x, -1.1, 0]} w={0.07} c="#3a3f47" />)}
        </group>
      );
  }
}
/** An instrument that jumps each time it is played. */
function Alive({ id, children }: { id: VoiceId; children: React.ReactNode }) {
  const g = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    const k = Math.max(0, 1 - (performance.now() - (pulse[id] ?? -1e6)) / 260),
      t = clock.elapsedTime;
    g.current!.position.y = k * k * 0.22;
    g.current!.scale.setScalar(1 + k * k * 0.07);
    g.current!.rotation.y = Math.sin(t * 0.6 + id.length) * 0.12;
  });
  return <group ref={g}>{children}</group>;
}
/** Notes that fly off whoever is playing. */
function Notes({ id, color }: { id: VoiceId; color: string }) {
  const slots = useMemo(() => Array.from({ length: 7 }, () => ({ at: -1e6, x: 0 })), []),
    last = useRef(0),
    turn = useRef(0);
  return (
    <Many n={14} c={color} f="glow" tick at={(i, o) => {
      const now = performance.now();
      if (i === 0 && pulse[id] && pulse[id]! !== last.current) {
        last.current = pulse[id]!;
        slots[turn.current++ % 7] = { at: last.current, x: Math.sin(last.current) };
      }
      const s = slots[i >> 1],
        k = (now - s.at) / 1700;
      if (k < 0 || k > 1) return void o.scale.setScalar(0);
      const x = s.x * 0.9 + Math.sin(k * 7 + s.x * 9) * 0.25,
        y = 2.4 + k * 2.6,
        z = Math.min(1, (1 - k) * 3);
      if (i % 2) (o.position.set(x + 0.13, y + 0.26, 0.4), o.scale.set(0.05 * z, 0.55 * z, 0.05));
      else (o.position.set(x, y, 0.4), o.scale.set(0.32 * z, 0.23 * z, 0.18 * z), (o.rotation.z = 0.35));
    }} />
  );
}
function Concert({ playing }: { playing: string | null }) {
  const piece = pieceById(playing ?? ''),
    band: VoiceId[] = piece ? piece.tracks.map((t) => t.by) : ['piano', 'violin', 'drums', 'trumpet'],
    color = piece?.color ?? '#f0872c',
    beams = useRef<T.Group>(null),
    n = band.length;
  const light = useMemo(() => new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.13, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }), [color]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    beams.current?.children.forEach((b, i) => {
      b.rotation.z = Math.sin(t * (piece ? 1.1 : 0.3) + i * 1.3) * 0.3;
      b.rotation.x = 0.35 + Math.cos(t * (piece ? 0.8 : 0.2) + i) * 0.15;
    });
  });
  const bars = 24;
  return (
    <group position-y={0.3}>
      {/* Shell of the stage */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 0.1, -2.9 - i * 0.5]} material={paint(['#e8b93c', '#a8326b', '#6b2f7a', '#3a2050'][i], 'satin')} castShadow>
          <torusGeometry args={[5.5 - i * 0.55, 0.3, 12, 64, Math.PI]} />
        </mesh>
      ))}
      <mesh position={[0, 0, -4.9]} material={paint('#2a1640', 'matt')}>
        <circleGeometry args={[4.6, 48, 0, Math.PI]} />
      </mesh>
      {/* The sound, drawn as it plays */}
      <Many is="box" n={bars} c={color} f="glow" tick at={(i, o, _, t) => {
        const now = performance.now(),
          who = band[i % n],
          k = Math.max(0, 1 - (now - (pulse[who] ?? -1e6)) / 420);
        const h = 0.18 + k * (1.5 + Math.sin(i * 1.7) * 0.8) + (piece ? 0.12 : 0.05) * Math.sin(t * 3 + i);
        o.position.set(-3.45 + (i * 6.9) / (bars - 1), 0.35 + h / 2, -4.7);
        o.scale.set(0.2, Math.max(0.08, h), 0.1);
      }} />
      {Array.from({ length: 22 }, (_, i) => {
        const a = (i / 21) * Math.PI;
        return <P key={i} is="ball" c={i % 2 ? '#ffe9a8' : color} f="glow" s={0.24} position={[Math.cos(a) * 5.5, 0.1 + Math.sin(a) * 5.5, -2.55]} />;
      })}
      <group ref={beams}>
        {[-3.4, -1.2, 1.2, 3.4].map((x) => (
          <group key={x} position={[x, 5.4, -1.6]}>
            <mesh material={light} position-y={-2.8}>
              <coneGeometry args={[1.35, 5.6, 28, 1, true]} />
            </mesh>
          </group>
        ))}
      </group>
      {band.map((id, i) => {
        const a = n > 1 ? (i / (n - 1) - 0.5) * 2 : 0,
          big = id === 'piano' || id === 'drums';
        return (
          <group key={(piece?.id ?? '') + id} position={[a * Math.min(3.6, 0.95 * n), 0, -1 + Math.abs(a) * 1.4 - (id === 'drums' ? 1.4 : 0)]} rotation-y={-a * 0.45} scale={big ? 0.9 : 0.82}>
            <Alive id={id}>
              <Tool id={id} />
            </Alive>
            <Notes id={id} color={id in cards ? cards[id as 'piano'].color === '#22262c' || cards[id as 'piano'].color === '#1d1f26' ? '#fffaf0' : cards[id as 'piano'].color : '#ffd23e'} />
          </group>
        );
      })}
      {[-4.6, 4.6].map((x) => (
        <group key={x} position={[x, 0, 0.4]}>
          <P c="#1d1f26" s={[1, 2.6, 0.9]} position-y={1.3} />
          {[0.7, 1.7].map((y) => <P key={y} is="rod" c="#3a3f47" s={[0.72, 0.08, 0.72]} rotation-x={Math.PI / 2} position={[0, y, 0.46]} />)}
          {[0.7, 1.7].map((y) => <P key={y} is="ball" c="#e8b93c" s={0.24} position={[0, y, 0.48]} />)}
        </group>
      ))}
    </group>
  );
}
export default function Auditorium({ lang, p }: QuarterProps) {
  const view = useQuarter(),
    shown = useStagger(11),
    tunes = p.quarters.music.tunes;
  const piece = pieceById(view.playing ?? '');
  return (
    <>
      {instrumentIds.slice(0, shown).map((id, i) => {
        const s = standsOf.doinu[i],
          done = ['estrella', 'alegria', 'cascabeles'].reduce((n, x, k) => n | (tunes[`${id}_${x}`] ? 1 << k : 0), 0);
        return (
          <group key={id} position={[s.x, 0, s.z]} rotation-y={facing('doinu', i)}>
            <Stand r={s.r} color="#f0872c" solved={done} flat={false} />
            <group position-y={0.3} scale={1.15}>
              <Alive id={id}>
                <Tool id={id} />
              </Alive>
              <Notes id={id} color="#ffd23e" />
            </group>
            {view.open === null && <Label text={cards[id].name[lang]} bg={done === 7 ? '#c98a12' : '#a8326b'} size={0.8} position={[0, 4.5, 0]} />}
          </group>
        );
      })}
      {shown > 10 && (
        <group position={[standsOf.doinu[10].x, 0, standsOf.doinu[10].z]}>
          <Stand r={standsOf.doinu[10].r} color="#e8b93c" solved={Math.min(3, tunes.oido ?? 0) >= 3 ? 7 : (tunes.oido ?? 0) >= 2 ? 3 : tunes.oido ? 1 : 0} flat={false} />
          <Concert playing={view.playing} />
          {view.open === null && <Label text={piece ? '♪ ' + piece.title[lang] : { es: 'El escenario: música y retos', eu: 'Oholtza: musika eta erronkak', en: 'The stage: music and challenges' }[lang]} bg="#a8326b" size={1} position={[0, 7.4, 0]} />}
        </group>
      )}
    </>
  );
}

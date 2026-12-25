import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { arms, hypotenuse } from '../logic/ku';
import { Label, Many, Move, P, paint, Plate, useGlide, type SceneProps } from '../parts';

const dec = (n: number, lang: string) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', lang === 'en' ? '.' : ','));

function slice(parts: number) {
  const s = new T.Shape(),
    a = (Math.PI * 2) / parts,
    n = Math.max(3, Math.ceil(48 / parts));
  s.moveTo(0, 0);
  for (let i = 0; i <= n; i++) s.lineTo(Math.cos((i / n) * a) * 1.3, Math.sin((i / n) * a) * 1.3);
  s.closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 2, curveSegments: 1 });
}
/** Whole cakes cut in equal parts. The slices taken lift out. */
function Zatiak({ v: [n, d], lang }: SceneProps) {
  const geo = useMemo(() => slice(d), [d]);
  const cakes = Math.max(1, Math.ceil(n / d)),
    shown = Math.min(3, cakes);
  const step = (Math.PI * 2) / d;
  return (
    <group position-y={0.4}>
      {Array.from({ length: shown }, (_, c) => (
        <Move key={c} p={[(c - (shown - 1) / 2) * 3.05, 0, 0]} s={shown === 3 ? 0.66 : shown === 2 ? 0.88 : 1.2}>
          <P is="rod" c="#fff6e2" s={[3.2, 0.14, 3.2]} position-y={0.07} />
          <P is="rod" c="#d9a441" f="metal" s={[0.5, 0.9, 0.5]} position-y={-0.3} />
          <group rotation-x={-0.95} position-y={1.05}>
            {Array.from({ length: d }, (_, i) => {
              const on = c * d + i < n,
                a = Math.PI / 2 - (i + 1) * step;
              return (
                <group key={i} rotation-z={a}>
                  <Move p={on ? [Math.cos(step / 2) * 0.16, Math.sin(step / 2) * 0.16, 0.3] : [0, 0, 0]}>
                    <mesh geometry={geo} material={paint(on ? '#ff6f7d' : '#f4e3c0')} castShadow receiveShadow />
                    {on && <P is="ball" c="#d1263b" s={0.26} position={[Math.cos(step / 2) * 0.92, Math.sin(step / 2) * 0.92, 0.62]} />}
                  </Move>
                </group>
              );
            })}
          </group>
        </Move>
      ))}
      <Label text={`${n}/${d} = ${dec(n / d, lang)}`} bg="#2f7fe6" size={0.9} position={[0, 4.1, 0]} />
    </group>
  );
}
function Azalera({ v: [a, b], lang, rt }: SceneProps) {
  const u = 0.36,
    ant = useRef<T.Group>(null);
  void rt;
  useFrame(({ clock }) => {
    const w = a * u + 0.2,
      h = b * u + 0.2,
      per = 2 * (w + h);
    let s = (clock.elapsedTime * 1.5) % per,
      x = -w / 2,
      y = -h / 2,
      r = 0;
    if (s < w) x += s;
    else if ((s -= w) < h) ((x = w / 2), (y += s), (r = Math.PI / 2));
    else if ((s -= h) < w) ((x = w / 2 - s), (y = h / 2), (r = Math.PI));
    else ((s -= w), (y = h / 2 - s), (r = -Math.PI / 2));
    ant.current!.position.set(x, y, 0.16);
    ant.current!.rotation.z = r;
  });
  return (
    <group position-y={0.3}>
      <group position={[0, 2.35, 0]} rotation-x={-0.5}>
        <P c="#7b5a3a" s={[4.75, 4.75, 0.2]} position-z={-0.18} />
        <P c="#fff3d8" s={[4.5, 4.5, 0.1]} position-z={-0.08} />
        {Array.from({ length: 144 }, (_, i) => {
          const x = i % 12,
            y = Math.floor(i / 12),
            on = x < a && y < b;
          return (
            <Move key={i} p={[(x - (a - 1) / 2) * u, (y - (b - 1) / 2) * u, 0.04]} s={on ? 1 : 0} k={9}>
              <P is="brick" c={(x + y) % 2 ? '#2f9fd6' : '#7fd0ee'} s={[u * 0.93, u * 0.93, 0.12]} />
            </Move>
          );
        })}
        <group ref={ant}>
          {[-0.13, 0, 0.14].map((x, i) => (
            <P key={i} is="ball" c="#2b1c14" s={[0.15 + (i === 0 ? 0.06 : 0), 0.13, 0.13]} position-x={x} />
          ))}
          <P is="ball" c="#ffd23e" f="glow" s={0.08} position={[0.2, 0, 0.08]} />
        </group>
      </group>
      <Label text={`${a} × ${b} = ${a * b}`} bg="#2f9fd6" size={0.72} position={[-1.15, 5.05, 0]} />
      <Label text={`${{ es: 'borde', eu: 'ertza', en: 'edge' }[lang]} ${2 * (a + b)}`} bg="#7a4a2a" size={0.72} position={[1.6, 5.05, 0]} />
    </group>
  );
}
function Tiles({ side, c, u }: { side: number; c: [string, string]; u: number }) {
  const n = side * side;
  return (
    <Many
      is="brick"
      n={n}
      c="#ffffff"
      at={(i, o, t) => {
        const x = i % side,
          y = Math.floor(i / side);
        o.position.set((x + 0.5) * u, (y + 0.5) * u, 0);
        o.scale.set(u * 0.92, u * 0.92, 0.14);
        t.set((x + y) % 2 ? c[0] : c[1]);
      }}
    />
  );
}
function Pitagoras({ v: [a, b], lang }: SceneProps) {
  const c = hypotenuse(a, b),
    u = 4.2 / (a + b + Math.max(a, b) * 0.9 + 1.5),
    whole = Number.isInteger(c),
    tri = useMemo(() => {
      const s = new T.Shape();
      s.moveTo(0, 0);
      s.lineTo(a * u, 0);
      s.lineTo(0, b * u);
      s.closePath();
      return new T.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false });
    }, [a, b, u]);
  return (
    <group position-y={0.35}>
      <P c="#5c4028" s={[5.3, 4.9, 0.2]} position={[0, 2.5, -0.32]} />
      <P c="#23405c" f="matt" s={[5.05, 4.65, 0.1]} position={[0, 2.5, -0.2]} />
      <group position={[((b - a) * u * 0.72) / 2 - a * u * 0.1, 1.95 - ((b - a) * u) / 4, 0]}>
        <mesh geometry={tri} material={paint('#ffd23e')} position-z={-0.12} />
        <group position={[0, -a * u, 0]}>
          <Tiles side={a} c={['#e8534f', '#ff8f86']} u={u} />
        </group>
        <group position={[-b * u, 0, 0]}>
          <Tiles side={b} c={['#2f7fe6', '#7fb6ff']} u={u} />
        </group>
        {/* The big square leans on the long side */}
        <group position={[a * u, 0, 0]} rotation-z={Math.atan2(b, -a) - Math.PI / 2}>
          <group rotation-z={0}>
            {whole ? (
              <Tiles side={c} c={['#33b14c', '#8adf8f']} u={u} />
            ) : (
              <P c="#33b14c" s={[c * u, c * u, 0.14]} position={[(c * u) / 2, (c * u) / 2, 0]} />
            )}
          </group>
        </group>
      </group>
      <Label text={`${a * a} + ${b * b} = ${a * a + b * b}`} bg="#33b14c" size={0.72} position={[0, 5.55, 0]} />
      <Label text={`c = ${dec(c, lang)}`} bg={whole ? '#e08a00' : '#51677a'} size={0.6} position={[1.75, 0.55, 0.3]} />
    </group>
  );
}
/** Four hundred seeds that rearrange themselves as the turn changes. */
function Eguzkilorea({ v: [angle, seeds] }: SceneProps) {
  const now = useGlide(angle, 3.2),
    count = useGlide(seeds, 4),
    m = useRef<T.InstancedMesh>(null),
    head = useRef<T.Group>(null);
  const o = useMemo(() => new T.Object3D(), []),
    c = useMemo(() => new T.Color(), []);
  useFrame(({ clock }) => {
    const mesh = m.current!,
      k = 4.15 / Math.sqrt(400);
    for (let i = 0; i < 400; i++) {
      const a = (i * now.current * Math.PI) / 180,
        r = k * Math.sqrt(i + 0.5),
        on = Math.min(1, Math.max(0, count.current - i));
      o.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.42 - r * r * 0.02 + Math.sin(clock.elapsedTime * 2 - r * 1.6) * 0.045);
      o.scale.setScalar(on * (0.15 + r * 0.042));
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      c.setHSL(0.13 - (r / 4.2) * 0.075, 0.95, 0.62 - (r / 4.2) * 0.2);
      mesh.setColorAt(i, c);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
    head.current!.rotation.y = Math.sin(clock.elapsedTime * 0.4) * 0.1;
  });
  const n = arms(angle);
  return (
    <group>
      {/* Stem and two leaves */}
      <mesh position={[0, 1.6, -0.9]} rotation-x={0.12} material={paint('#4f9a3a')} castShadow>
        <cylinderGeometry args={[0.34, 0.52, 4.4, 20]} />
      </mesh>
      {[-1, 1].map((s) => (
        <P key={s} is="ball" c="#66b54a" s={[3, 0.25, 1.2]} position={[s * 1.9, 1.35, -0.5]} rotation={[0.3, 0, s * 0.45]} />
      ))}
      <group ref={head} position={[0, 5.7, 0]} rotation-x={-0.12}>
        <P is="ball" c="#5c3a1e" s={[8.9, 8.9, 1.1]} position-z={-0.18} />
        {Array.from({ length: 34 }, (_, i) => {
          const a = (i / 34) * Math.PI * 2;
          return <P key={i} is="ball" c={i % 2 ? '#ffc21f' : '#ff9d1f'} s={[2.5, 0.92, 0.16]} position={[Math.cos(a) * 5.15, Math.sin(a) * 5.15, i % 2 ? -0.3 : -0.45]} rotation-z={a} />;
        })}
        <instancedMesh ref={m} args={[undefined, undefined, 400]} frustumCulled={false} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial roughness={0.38} />
        </instancedMesh>
      </group>
      <Plate text={`${String(angle).replace('.', ',')}°`} w={3} h={0.95} bg="#17324b" position={[0, 0.85, 3.3]} rotation-x={-0.35} />
      {n > 0 && n < 9 && <Label text={String(n)} bg="#d9402f" size={1.3} position={[5.8, 9.6, 0]} />}
    </group>
  );
}
export default [Zatiak, Azalera, Pitagoras, Eguzkilorea];

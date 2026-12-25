import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Label } from '../grand/Kit';
import { seeded } from '../grand/logic/util';
import { Bar, Many, P, paint, Plate } from '../saber/parts';
import type { AppLanguage } from '../types/world';
import { IslandGround, skyMaterial, SurfaceClock } from '../world/Finish';
import type { Look } from '../world/HeroBody';
import { Leaves, type Crown } from '../world/Nature';
import { Neighbour } from '../world/NPCMesh';
import { PortalArch3D } from '../world/PortalArch3D';
import { createSignTexture } from '../world/ProceduralTextures';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { Colette } from './Colette';
import { spotAt, wheelAt } from './plan';
import type { French } from './progress';
import { useTalk } from './store';
import { spotNames, spots, type SpotId } from './talks';

const blue = '#2f5fd0',
  red = '#e8414f',
  cream = '#fff8e8',
  iron = '#33405c',
  stone = '#f1e6d0',
  green = '#1f6b52';
const TAU = Math.PI * 2;

/** Rows of town houses across the water, all in a few draws. */
function Town({ low }: { low: boolean }) {
  const homes = useMemo(() => {
    const r = seeded(77),
      list: { x: number; z: number; a: number; w: number; h: number; wall: string; shop: string }[] = [];
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * TAU;
      // The bridge and the iron tower need air.
      const x = Math.sin(a) * 33.5,
        z = Math.cos(a) * 33.5;
      if (z < -21 && Math.abs(x) < 13) continue;
      list.push({ x, z, a, w: 5.6 + r() * 1.2, h: 8 + Math.floor(r() * 3) * 2, wall: ['#f3e7cd', '#efdcc0', '#f7efdf', '#ead5b7'][Math.floor(r() * 4)], shop: ['#2f5fd0', '#b8283a', '#1f6b52', '#c98a12', '#6a3f8f'][Math.floor(r() * 5)] });
    }
    return list;
  }, []);
  const panes = useMemo(() => homes.flatMap((h) => Array.from({ length: (h.h / 2 - 1) * 3 }, (_, k) => ({ h, u: ((k % 3) - 1) * h.w * 0.29, y: 3.4 + Math.floor(k / 3) * 2 }))), [homes]);
  const put = (o: T.Object3D, h: (typeof homes)[number], u: number, y: number, out: number) => {
    // Towards the square is minus the radius.
    o.position.set(h.x + Math.cos(h.a) * u - Math.sin(h.a) * out, y, h.z - Math.sin(h.a) * u - Math.cos(h.a) * out);
    o.rotation.y = h.a;
  };
  return (
    <group>
      <Many is="brick" n={homes.length} c="#ffffff" f="matt" at={(i, o, t) => (put(o, homes[i], 0, homes[i].h / 2, 0), o.scale.set(homes[i].w, homes[i].h, 5), t.set(homes[i].wall))} />
      {/* Mansard roofs, zinc grey, with their windows */}
      <Many is="brick" n={homes.length} c="#6d7f96" f="matt" at={(i, o) => (put(o, homes[i], 0, homes[i].h + 0.9, 0), o.scale.set(homes[i].w * 0.95, 2.2, 4.6))} />
      <Many is="box" n={homes.length} c="#56667d" f="matt" at={(i, o) => (put(o, homes[i], 0, homes[i].h + 2.1, 0), o.scale.set(homes[i].w * 0.8, 0.5, 3.6))} />
      <Many is="box" n={homes.length} c="#fffaf0" f="matt" at={(i, o) => (put(o, homes[i], 0, homes[i].h - 0.05, 0.2), o.scale.set(homes[i].w * 1.04, 0.28, 5.1))} />
      <Many is="box" n={homes.length} c="#ffffff" f="matt" at={(i, o, t) => (put(o, homes[i], 0, 1.3, 2.52), o.scale.set(homes[i].w * 0.86, 2.3, 0.16), t.set(homes[i].shop))} />
      <Many is="box" n={homes.length} c="#ffe7a8" f="glow" at={(i, o) => (put(o, homes[i], homes[i].w * 0.12, 1.2, 2.6), o.scale.set(homes[i].w * 0.5, 1.3, 0.1))} />
      <Many is="box" n={homes.length} c="#ffffff" f="matt" at={(i, o, t) => (put(o, homes[i], 0, 2.62, 3), o.rotation.set(0, homes[i].a, 0), o.scale.set(homes[i].w * 0.9, 0.12, 1.1), t.set(i % 2 ? homes[i].shop : '#fffaf0'))} />
      <Many is="box" n={panes.length} c="#5f7ea6" at={(i, o) => (put(o, panes[i].h, panes[i].u, panes[i].y, 2.5), o.scale.set(0.8, 1.35, 0.1))} />
      {!low && <Many is="box" n={panes.length} c={iron} f="matt" at={(i, o) => (put(o, panes[i].h, panes[i].u, panes[i].y - 0.62, 2.66), o.scale.set(1.12, 0.36, 0.2))} />}
      <Many is="rod" n={homes.length * 2} c="#b5613c" f="matt" at={(i, o) => (put(o, homes[i >> 1], (i % 2 ? 1 : -1) * homes[i >> 1].w * 0.28, homes[i >> 1].h + 2.7, -0.6), o.scale.set(0.5, 1.2, 0.5))} />
    </group>
  );
}
/** The great iron tower, on its own bank. */
function Tower() {
  const c = '#8d6b4b';
  const legs = [-1, 1].flatMap((x) => [-1, 1].map((z) => [x, z] as const));
  return (
    <group position={[-33, -0.4, -45]} rotation-y={0.5} scale={1.25}>
      <P is="rod" c="#a8bf7f" f="matt" s={[24, 1.2, 24]} position-y={0} />
      {legs.map(([x, z]) => (
        <group key={x + ',' + z}>
          <P c={stone} f="matt" s={[2.6, 0.9, 2.6]} position={[x * 5, 0.9, z * 5]} />
          <Bar a={[x * 5, 1, z * 5]} b={[x * 2.6, 8, z * 2.6]} w={1.15} c={c} f="matt" />
          <Bar a={[x * 2.4, 8, z * 2.4]} b={[x * 1.1, 15.5, z * 1.1]} w={0.75} c={c} f="matt" />
          <Bar a={[x * 1, 15.5, z * 1]} b={[x * 0.25, 28, z * 0.25]} w={0.42} c={c} f="matt" />
        </group>
      ))}
      <P c={c} f="matt" s={[7, 0.7, 7]} position-y={8} />
      <P c={c} f="matt" s={[3.6, 0.55, 3.6]} position-y={15.5} />
      <P c={c} f="matt" s={[1.4, 0.5, 1.4]} position-y={28} />
      {[0, 1, 2, 3].map((q) => (
        <group key={q} rotation-y={(q * Math.PI) / 2}>
          <mesh position={[0, 2.5, 4.4]} material={paint(c, 'matt')}>
            <torusGeometry args={[3.7, 0.22, 8, 26, Math.PI]} />
          </mesh>
          {[10, 12, 14, 18, 21, 24].map((y) => {
            const w = y < 15 ? 2.4 - ((y - 8) / 7.5) * 1.3 : 1 - ((y - 15.5) / 12.5) * 0.75;
            return <P key={y} c={c} f="matt" s={[w * 2, 0.16, 0.16]} position={[0, y, w]} />;
          })}
        </group>
      ))}
      <Many is="ball" n={36} c="#ffe58a" f="glow" tick at={(i, o, _, t) => {
        const y = 2 + (i % 12) * 2.2,
          w = y < 8 ? 5 - (y / 8) * 2.4 : y < 15.5 ? 2.5 - ((y - 8) / 7.5) * 1.4 : 1 - ((y - 15.5) / 12.5) * 0.75;
        o.position.set((i % 2 ? 1 : -1) * w, y, (i % 3 ? 1 : -1) * w);
        o.scale.setScalar(Math.max(0.0001, 0.34 * Math.sin(t * 2.2 + i * 2.4)));
      }} />
      <P is="rod" c={iron} s={[0.1, 3, 0.1]} position-y={29.7} />
      <Flag at={[0, 30.2, 0]} />
    </group>
  );
}
function Flag({ at }: { at: [number, number, number] }) {
  const g = useRef<T.Group>(null);
  useFrame(({ clock }) => g.current!.children.forEach((c, i) => (c.position.z = Math.sin(clock.elapsedTime * 4 - i * 0.9) * 0.1 * i)));
  return (
    <group position={at} ref={g}>
      {[blue, '#fffdf6', red].map((c, i) => (
        <group key={c}>
          <P c={c} f="matt" s={[0.7, 1.2, 0.06]} position={[0.4 + i * 0.68, 0.3, 0]} />
        </group>
      ))}
    </group>
  );
}
function Table({ x, z, c }: { x: number; z: number; c: string }) {
  return (
    <group position={[x, 0, z]}>
      <P is="rod" c="#fffdf6" s={[1.1, 0.08, 1.1]} position-y={0.86} />
      <P is="rod" c={iron} f="metal" s={[0.1, 0.85, 0.1]} position-y={0.43} />
      <P is="rod" c={iron} f="metal" s={[0.6, 0.06, 0.6]} position-y={0.03} />
      <P is="rod" c="#fffdf6" s={[0.2, 0.18, 0.2]} position={[0.2, 0.98, 0.12]} />
      <P is="ball" c="#d99a4a" f="matt" s={[0.34, 0.14, 0.18]} position={[-0.2, 0.96, 0]} rotation-y={0.6} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.95, 0, 0]}>
          <P is="rod" c={c} s={[0.52, 0.08, 0.52]} position-y={0.5} />
          <P c={c} s={[0.07, 0.62, 0.46]} position={[s * 0.24, 0.85, 0]} />
          {[-0.16, 0.16].map((q) => <P key={q} c={iron} s={[0.05, 0.5, 0.05]} position={[q, 0.25, q]} />)}
        </group>
      ))}
    </group>
  );
}
function Awning({ w, y, z, c }: { w: number; y: number; z: number; c: string }) {
  const n = 9;
  return (
    <>
      <Many is="box" n={n} c="#ffffff" f="matt" at={(i, o, t) => {
        o.position.set((i - (n - 1) / 2) * (w / n), y, z);
        o.rotation.x = 0.42;
        o.scale.set(w / n, 0.1, 1.7);
        t.set(i % 2 ? '#fffdf6' : c);
      }} />
      <Many is="ball" n={n} c="#ffffff" f="matt" at={(i, o, t) => {
        o.position.set((i - (n - 1) / 2) * (w / n), y - 0.42, z + 0.77);
        o.scale.set(w / n, 0.42, 0.12);
        t.set(i % 2 ? '#fffdf6' : c);
      }} />
    </>
  );
}
function Cafe() {
  return (
    <>
      <P is="brick" c="#f3e7cd" f="matt" s={[6.4, 5.4, 3.4]} position={[0, 2.7, -1.2]} />
      <P is="brick" c="#6d7f96" f="matt" s={[6.1, 1.5, 3.1]} position={[0, 6, -1.2]} />
      <P c={red} s={[6.1, 2.9, 0.2]} position={[0, 1.5, 0.52]} />
      {[-1.9, 1.9].map((x) => <P key={x} c="#ffe7a8" f="glow" s={[1.7, 1.7, 0.1]} position={[x, 1.75, 0.62]} />)}
      <P c="#7a2430" s={[1.3, 2.5, 0.1]} position={[0, 1.3, 0.62]} />
      <P c="#ffe7a8" f="glow" s={[0.9, 1.2, 0.1]} position={[0, 1.8, 0.66]} />
      <Awning w={6.4} y={3.35} z={1.2} c={red} />
      <Plate text="LE CAFÉ" w={4.2} h={0.95} bg="#7a2430" fg="#ffe58a" position={[0, 4.4, 0.56]} />
      <Table x={-2.6} z={3.1} c={red} />
    </>
  );
}
function Metro() {
  return (
    <>
      {/* The stairs go down behind an iron and glass gate */}
      <P c="#cfc4ae" f="matt" s={[5.4, 0.5, 4.6]} position={[0, 0.25, -1]} />
      <P c="#20283a" f="matt" s={[3.2, 0.52, 3.6]} position={[0, 0.27, -1]} />
      {[0, 1, 2, 3].map((k) => <P key={k} c="#8f8674" f="matt" s={[3.1, 0.12, 0.5]} position={[0, 0.5 - k * 0.1, 0.5 - k * 0.6]} />)}
      {[-1, 1].map((s) => (
        <group key={s} position-x={s * 1.9}>
          <P c={green} s={[0.14, 1.2, 4]} position={[0, 1.1, -1]} />
          <P c={green} s={[0.24, 0.16, 4.2]} position={[0, 1.75, -1]} />
          <Bar a={[0, 0.4, 1]} b={[s * 0.12, 3.6, 1]} w={0.22} c={green} f="metal" />
          <Bar a={[s * 0.12, 3.6, 1]} b={[-s * 0.4, 4.7, 1.35]} w={0.17} c={green} f="metal" />
          <P is="ball" c="#ffb14a" f="glow" s={[0.5, 0.7, 0.5]} position={[-s * 0.42, 4.6, 1.5]} />
        </group>
      ))}
      <P c={green} s={[4, 0.95, 0.18]} position={[0, 3.55, 1]} />
      <Plate text="MÉTROPOLITAIN" w={3.7} h={0.74} bg="#f4e29a" fg="#1f4a3a" position={[0, 3.55, 1.11]} />
      {/* The map of the lines */}
      <group position={[3.7, 0, 0.6]}>
        <P c={iron} s={[0.16, 2.6, 0.16]} position-y={1.3} />
        <P c="#fffdf6" s={[1.7, 1.5, 0.12]} position={[0, 2.2, 0.1]} />
        <Bar a={[-0.7, 2.5, 0.2]} b={[0.7, 2, 0.2]} w={0.09} c="#ffcd00" />
        <Bar a={[-0.6, 1.75, 0.2]} b={[0.5, 2.7, 0.2]} w={0.09} c="#e8414f" />
        <Bar a={[0.2, 1.65, 0.2]} b={[0.2, 2.8, 0.2]} w={0.09} c={blue} />
        <P is="ball" c="#ffffff" s={0.22} position={[0.02, 2.24, 0.2]} />
      </group>
      <group position={[-3.6, 0, 0.6]}>
        <P c={iron} s={[0.14, 3.6, 0.14]} position-y={1.8} />
        <P is="rod" c={blue} s={[1.3, 0.12, 1.3]} rotation-x={Math.PI / 2} position={[0, 3.5, 0]} />
        <Plate text="M" w={0.8} h={0.8} bg="none" position={[0, 3.5, 0.08]} />
      </group>
    </>
  );
}
function Market() {
  const fruit = [['#e0322c', 0], ['#f2a51f', 1], ['#7ab83a', 2], ['#7a3f9a', 3], ['#ffd84a', 4]] as const;
  return (
    <>
      <P c="#a9743f" f="matt" s={[5.4, 0.9, 1.6]} position={[0, 0.45, 0.4]} />
      <P c={green} s={[5.5, 0.5, 0.1]} position={[0, 0.72, 1.24]} />
      {fruit.map(([c, i]) => (
        <group key={c} position={[(i - 2) * 1.05, 0.9, 0.42]}>
          <P c="#c99556" f="matt" s={[0.96, 0.24, 1.3]} position-y={0.1} />
          <Many n={14} c={c} at={(k, o) => (o.position.set(((k % 4) - 1.5) * 0.21, 0.3 + (k > 7 ? 0.14 : 0), ((Math.floor(k / 4) % 3) - 1) * 0.33), o.scale.setScalar(0.27))} />
        </group>
      ))}
      {[-2.6, 2.6].flatMap((x) => [-0.7, 1.2].map((z) => <P key={x + ',' + z} is="rod" c={cream} s={[0.12, 3.5, 0.12]} position={[x, 1.75, z]} />))}
      <Awning w={5.8} y={3.5} z={0.5} c={green} />
      <Plate text="LE MARCHÉ" w={4} h={0.85} bg="#1f4a3a" fg="#ffe58a" position={[0, 4.35, 0.2]} />
      {/* Baguettes, flowers and cheeses */}
      <P is="rod" c="#b98048" f="matt" s={[0.8, 0.9, 0.8]} position={[3.4, 0.45, 0.9]} />
      <Many is="ball" n={7} c="#dba55c" f="matt" at={(i, o) => (o.position.set(3.4 + Math.sin(i * 2.4) * 0.2, 1.25, 0.9 + Math.cos(i * 2.4) * 0.2), o.rotation.set(0.2 * Math.cos(i * 2), 0, 0.2 * Math.sin(i * 2)), o.scale.set(0.17, 1.35, 0.17))} />
      <P is="rod" c="#b98048" f="matt" s={[0.8, 0.7, 0.8]} position={[-3.4, 0.35, 0.9]} />
      <Many n={16} c="#ffffff" at={(i, o, t) => (o.position.set(-3.4 + Math.sin(i * 2.4) * 0.09 * Math.sqrt(i), 1.05 + Math.cos(i) * 0.08, 0.9 + Math.cos(i * 2.4) * 0.09 * Math.sqrt(i)), o.scale.setScalar(0.25), t.set(['#f07fae', '#ffd23e', '#ffffff', '#b06ad0'][i % 4]))} />
    </>
  );
}
/** A merry-go-round. */
function Wheel() {
  const g = useRef<T.Group>(null),
    horses = useRef<(T.Group | null)[]>([]);
  useFrame(({ clock }, dt) => {
    g.current!.rotation.y += Math.min(dt, 0.05) * 0.4;
    horses.current.forEach((h, i) => h && (h.position.y = 1.45 + Math.sin(clock.elapsedTime * 1.7 + i * 1.6) * 0.28));
  });
  const n = 6;
  return (
    <group position={[wheelAt[0], 0, wheelAt[1]]}>
      <P is="rod" c={cream} f="matt" s={[6.6, 0.4, 6.6]} position-y={0.2} />
      <P is="rod" c={red} s={[6.7, 0.14, 6.7]} position-y={0.1} />
      <group ref={g}>
        <P is="rod" c="#e8b93c" s={[1.5, 3.6, 1.5]} position-y={2.2} />
        <Many is="box" n={12} c="#ffffff" at={(i, o, t) => {
          const a = (i / 12) * TAU;
          o.position.set(Math.sin(a) * 1.65, 4.45, Math.cos(a) * 1.65);
          o.rotation.set(0.32, a, 0, 'YXZ');
          o.scale.set(1.28, 0.1, 3.4);
          t.set(i % 2 ? '#fffdf6' : blue);
        }} />
        <P is="cone" c={red} s={[1.4, 1.2, 1.4]} position-y={5.4} />
        <P is="ball" c="#ffd23e" f="glow" s={0.4} position-y={6.1} />
        <Many n={18} c="#ffe58a" f="glow" at={(i, o) => (o.position.set(Math.sin((i / 18) * TAU) * 3.2, 3.86, Math.cos((i / 18) * TAU) * 3.2), o.scale.setScalar(0.2))} />
        {Array.from({ length: n }, (_, i) => {
          const a = (i / n) * TAU,
            c = ['#ffffff', '#d99a5a', '#8fb4ff', '#f7b3c6', '#ffffff', '#b98a5a'][i];
          return (
            <group key={i} position={[Math.sin(a) * 2.45, 0, Math.cos(a) * 2.45]} rotation-y={a + Math.PI / 2}>
              <P is="rod" c="#e8b93c" s={[0.07, 3.6, 0.07]} position-y={2.2} />
              <group ref={(h) => void (horses.current[i] = h)}>
                <P is="ball" c={c} s={[0.42, 0.5, 1.15]} />
                <P is="ball" c={c} s={[0.28, 0.75, 0.34]} position={[0, 0.4, 0.5]} rotation-x={0.5} />
                <P is="ball" c={c} s={[0.24, 0.26, 0.5]} position={[0, 0.68, 0.76]} rotation-x={0.35} />
                <P is="ball" c={[red, blue, '#ffd23e'][i % 3]} s={[0.46, 0.2, 0.42]} position-y={0.2} />
                {[-0.13, 0.13].flatMap((x) => [-0.34, 0.36].map((z) => <P key={x + ',' + z} is="rod" c={c} s={[0.1, 0.55, 0.1]} position={[x, -0.4, z]} rotation-x={z * 1.4} />))}
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}
const folk: Record<'metro' | 'marche', Look> = {
  metro: { gender: 'chico', hairStyle: 'short', hairColor: '#2c1c12', jacketColor: '#1f6b52', scarfColor: '#ffd23e', cut: 'coat', skinColor: '#8a5a3a', beard: true, headScale: 0.9 },
  marche: { gender: 'chica', hairStyle: 'bun', hairColor: '#b5542a', jacketColor: '#e8a21f', scarfColor: '#3f8f3f', cut: 'dress', headScale: 0.9 },
};
const built: Record<SpotId, () => React.ReactNode> = { cafe: Cafe, metro: Metro, marche: Market };
const water = () =>
  new T.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform float t;varying vec3 p;void main(){
      float r=length(p.xz);
      float w=sin(p.x*.55+t*1.1+sin(p.z*.3)*1.6)*cos(p.z*.62-t*.9);
      vec3 c=mix(vec3(.24,.5,.68),vec3(.42,.68,.8),w*.5+.5);
      c+=vec3(1.,.95,.82)*pow(max(0.,sin(p.x*1.7+t)*cos(p.z*1.5-t*1.3)),9.)*.5;
      c=mix(c,vec3(.95,.92,.88),smoothstep(55.,125.,r)*.8);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });

/** The French world: a round square on an island in the river, with a café, a métro and a market. */
export function Place({ french, lang, low, rt, shadow }: { french: French; lang: AppLanguage; low: boolean; rt: React.RefObject<WorldRuntimeState>; shadow: T.CanvasTexture }) {
  const talk = useTalk(),
    t = { es: 'Volver al valle', eu: 'Itzuli haranera', en: 'Back to the valley' }[lang];
  const sign = useMemo(() => createSignTexture('IkasiGune', t, '#66edc4'), [t]);
  useEffect(() => () => sign.dispose(), [sign]);
  const sky = useMemo(() => skyMaterial({ top: '#5f8fe0', mid: '#a9c8f5', horizon: '#ffe9d6', sun: [-0.6, 0.35, -0.6], glow: '#ffdcae', cloud: '#fffaf4', shade: '#d9c9dc', cover: 0.5 }), []);
  const river = useMemo(water, []);
  useEffect(() => () => (sky.dispose(), river.dispose()), [sky, river]);
  const boat = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    const s = clock.elapsedTime;
    river.uniforms.t.value = s;
    const a = s * 0.05;
    boat.current!.position.set(Math.sin(a) * 26.2, -1 + Math.sin(s * 1.3) * 0.05, Math.cos(a) * 26.2);
    boat.current!.rotation.y = a + Math.PI / 2;
    // It ducks away where the walkway crosses the river.
    boat.current!.visible = !(boat.current!.position.z < -20 && Math.abs(boat.current!.position.x) < 9);
  });
  const { crowns, trunks } = useMemo(() => {
    const crowns: Crown[] = [],
      trunks: [number, number][] = [];
    for (const a of [0.42, 0.98, 1.95, 2.55, -0.42, -0.98, -1.95, -2.55, 2.85, -2.85]) {
      const x = Math.sin(a) * 19.6,
        z = Math.cos(a) * 19.6;
      if (Math.abs(x) < 5) continue;
      trunks.push([x, z]);
      crowns.push({ x, y: 4.7, z, r: 1.9, h: 2, leaves: 90, tones: ['#4f8a3f', '#79ad4c', '#a7cb5f', '#dbe58a'] });
    }
    return { crowns, trunks };
  }, []);
  const people = useMemo(
    () =>
      (['metro', 'marche'] as const).map((id, i) => {
        const s = spotAt[id];
        return { id, person: { x: s.host[0], z: s.host[1], yaw: Math.atan2(s.you[0] - s.host[0], s.you[1] - s.host[1]), job: 'think' as const, seed: 5 + i } };
      }),
    [],
  );
  const c = spotAt.cafe;
  return (
    <>
      <color attach="background" args={['#cfdcf0']} />
      <fog attach="fog" args={['#e6e2ea', 46, 150]} />
      <hemisphereLight args={['#fff6e6', '#d5c4b4', 1.35]} />
      <directionalLight position={[-14, 20, 10]} intensity={2.1} color="#ffeccf" castShadow={!low} shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-camera-left={-23} shadow-camera-top={23} shadow-camera-bottom={-23} shadow-camera-right={23} />
      <SurfaceClock />
      <mesh material={sky}>
        <sphereGeometry args={[190, 28, 18]} />
      </mesh>
      <mesh position-y={-1.3} rotation-x={-Math.PI / 2} material={river}>
        <circleGeometry args={[150, 48]} />
      </mesh>
      {/* The island and its quay */}
      <P is="rod" c={stone} f="matt" s={[45, 1.6, 45]} position-y={-0.82} />
      <IslandGround kind="flags" r={22.2} y={0.004} />
      <mesh position-y={0.06} rotation-x={Math.PI / 2} material={paint('#fffaf0', 'matt')} receiveShadow>
        <torusGeometry args={[22.2, 0.22, 8, 100]} />
      </mesh>
      {/* A star of coloured stones where the ways meet */}
      <P is="rod" c="#d8c9a9" f="matt" s={[7, 0.03, 7]} position-y={0.02} />
      <Many is="box" n={12} c="#ffffff" f="matt" at={(i, o, tint) => {
        const a = (i / 12) * TAU;
        o.position.set(Math.sin(a) * 1.7, 0.045, Math.cos(a) * 1.7);
        o.rotation.y = a;
        o.scale.set(0.7, 0.03, 2.9);
        tint.set([blue, '#fffdf6', red][i % 3]);
      }} />
      <mesh position-y={-0.6} rotation-x={-Math.PI / 2} material={paint('#dccfb6', 'matt')} receiveShadow>
        <ringGeometry args={[29.6, 40, 60]} />
      </mesh>
      <Town low={low} />
      <Tower />
      <Wheel />
      <Many is="rod" n={trunks.length} c="#8a7a62" f="matt" at={(i, o) => (o.position.set(trunks[i][0], 1.9, trunks[i][1]), o.scale.set(0.42, 3.8, 0.42))} />
      <Leaves list={crowns} density={low ? 0.45 : 0.9} />
      {/* Street lamps along the way in */}
      <Many is="rod" n={8} c={iron} f="metal" at={(i, o) => (o.position.set(i % 2 ? 4.1 : -4.1, 1.6, [12.6, 8.4, -9.6, -14.2][i >> 1]), o.scale.set(0.13, 3.2, 0.13))} />
      <Many n={8} c="#ffe7a8" f="glow" at={(i, o) => (o.position.set(i % 2 ? 4.1 : -4.1, 3.45, [12.6, 8.4, -9.6, -14.2][i >> 1]), o.scale.set(0.42, 0.55, 0.42))} />
      <Many is="cone" n={8} c={iron} f="metal" at={(i, o) => (o.position.set(i % 2 ? 4.1 : -4.1, 3.85, [12.6, 8.4, -9.6, -14.2][i >> 1]), o.scale.set(0.56, 0.32, 0.56))} />
      {/* A river boat */}
      <group ref={boat}>
        <P is="brick" c={cream} s={[2, 0.7, 6.4]} position-y={0.4} />
        <P c={blue} s={[2.06, 0.16, 6.46]} position-y={0.62} />
        <P f="glass" c="#a9d8f5" s={[1.7, 0.8, 4.6]} position-y={1.15} />
        <P c={cream} s={[1.8, 0.1, 4.8]} position-y={1.6} />
      </group>
      {spots.map((id) => {
        const s = spotAt[id],
          Build = built[id],
          done = [0, 1, 2].filter((l) => french.talks[`${id}.${l}`]).length;
        return (
          <group key={id} position={[s.at[0], 0, s.at[1]]} rotation-y={s.yaw}>
            <Build />
            {talk.open === null && <Label text={spotNames[id][lang]} bg={done === 3 ? '#c98a12' : blue} size={0.85} position={[0, 7.6, 0]} />}
            {/* A lamp for each conversation */}
            {[0, 1, 2].map((k) => <P key={k} is="ball" c={k < done ? '#ffd23e' : '#aeb7bd'} f={k < done ? 'glow' : 'satin'} s={0.34} position={[(k - 1) * 0.5, 5.35, id === 'cafe' ? 0.6 : 1.1]} />)}
          </group>
        );
      })}
      <group position={[c.host[0], 0, c.host[1]]} rotation-y={Math.atan2(c.you[0] - c.host[0], c.you[1] - c.host[1])} scale={1.05}>
        <Colette talk={talk.open === 'cafe' && talk.mood === 'talk'} happy={talk.open === 'cafe' && talk.mood === 'happy'} />
      </group>
      {people.map(({ id, person }) => (
        <Neighbour key={id} id={'french_' + id} look={folk[id]} person={person} runtimeRef={rt as React.RefObject<WorldRuntimeState>} shadow={shadow} height={1.12} />
      ))}
      <PortalArch3D theme="return" position={[0, 0, 15.8]} rotationY={Math.PI} signTexture={sign} />
    </>
  );
}

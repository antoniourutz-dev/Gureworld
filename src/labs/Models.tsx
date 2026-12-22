import { useFrame } from '@react-three/fiber';
import { useRef, useEffect, useMemo } from 'react';
import { Group, MathUtils, CanvasTexture, SRGBColorSpace } from 'three';

import { beam, garden, period, rgb } from './experiments';
import type { LabId, Port } from './progress';
import { isPort } from './progress';

type V = [number, number, number];
const ink = '#193353',
  gold = '#ffb632',
  red = '#f05144',
  cream = '#ffefcb',
  teal = '#16aa9d',
  mint = '#68efba';
export function Block({ p, size, c, rz = 0 }: { p: V; size: V; c: string; rz?: number }) {
  return (
    <mesh position={p} rotation-z={rz} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
export function Orb({
  p,
  size,
  c,
  rz = 0,
  light = false,
}: {
  p: V;
  size: V;
  c: string;
  rz?: number;
  light?: boolean;
}) {
  return (
    <mesh position={p} scale={size} rotation-z={rz} castShadow>
      <sphereGeometry args={[1, 18, 12]} />
      {light ? <meshBasicMaterial color={c} /> : <meshStandardMaterial color={c} />}
    </mesh>
  );
}
export function Disc({ p, r, h, c, top = r }: { p: V; r: number; h: number; c: string; top?: number }) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <cylinderGeometry args={[top, r, h, 32]} />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
export function Band({ p, r, c, w = 0.04 }: { p: V; r: number; c: string; w?: number }) {
  return (
    <mesh position={p}>
      <torusGeometry args={[r, w, 9, 38]} />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}
export function Shadow({
  x = 0,
  z = 0,
  w = 1,
  d = 0.45,
  y = 0.022,
}: {
  x?: number;
  z?: number;
  w?: number;
  d?: number;
  y?: number;
}) {
  return (
    <mesh position={[x, y, z]} scale={[w, d, 1]} rotation-x={-Math.PI / 2}>
      <circleGeometry args={[1, 30]} />
      <meshBasicMaterial color="#10243a" transparent opacity={0.19} depthWrite={false} />
    </mesh>
  );
}

export function Pip({
  talk = false,
  happy = false,
  host = 'cafe',
}: {
  talk?: boolean;
  happy?: boolean;
  host?: Port;
}) {
  const head = useRef<Group>(null),
    eyes = useRef<Group>(null),
    wings = useRef<Group>(null),
    jaw = useRef<Group>(null),
    body = useRef<Group>(null);
  const color = host === 'radio' ? '#d9446a' : host === 'route' ? '#108f78' : '#ee592d';
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    head.current!.rotation.z = MathUtils.damp(
      head.current!.rotation.z,
      happy ? -0.16 : talk ? 0.08 * Math.sin(7 * t) : 0.075 * Math.sin(1.7 * t),
      10,
      dt,
    );
    head.current!.rotation.y = Math.sin(t * 1.12) * 0.14;
    eyes.current!.scale.y = 0.08 + 0.92 * MathUtils.smoothstep(Math.abs(Math.cos(t * 1.05)), 0.012, 0.11);
    jaw.current!.rotation.x = MathUtils.damp(
      jaw.current!.rotation.x,
      talk ? 0.24 + 0.18 * Math.sin(t * 17) : happy ? 0.26 : 0.02,
      19,
      dt,
    );
    body.current!.position.y = happy ? 0.2 * Math.abs(Math.sin(t * 6)) : 0.02 * Math.sin(t * 2.7);
    wings.current!.children.forEach((g, i) => {
      g.rotation.z =
        (i ? 1 : -1) *
        (0.37 +
          (happy
            ? 1.44 + 0.4 * Math.cos(10 * t)
            : i && talk
              ? 1.8 + 0.28 * Math.sin(t * 7)
              : 0.12 * Math.sin(t * 2.5)));
    });
  });
  return (
    <>
      <Shadow w={0.94} d={0.61} />
      <group ref={body}>
        {[-1, 1].map((s) => (
          <Orb key={s} p={[s * 0.36, 0.115, 0.17]} size={[0.298, 0.122, 0.43]} c="#ff8c17" />
        ))}
        <Orb p={[0, 0.92, 0]} size={[0.755, 0.92, 0.62]} c={ink} />
        <Orb p={[0, 0.87, 0.193]} size={[0.635, 0.81, 0.493]} c={cream} />
        <group ref={wings}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.59, 1.24, 0]}>
              <Orb p={[0, -0.39, 0]} size={[0.21, 0.56, 0.27]} c="#173257" />
            </group>
          ))}
        </group>
        <Disc p={[0, 1.4, 0]} r={0.76} h={0.235} c={color} top={0.725} />
        <Block p={[0.38, 1.19, 0.603]} c={color} size={[0.24, 0.54, 0.11]} rz={0.28} />
        <Block p={[0.43, 1.06, 0.674]} c={gold} size={[0.232, 0.057, 0.024]} rz={0.28} />
        <group ref={head} position={[0, 2.068, 0]}>
          <Orb p={[0, 0, 0]} size={[0.912, 0.849, 0.761]} c={ink} />
          {[-1, 1].map((s) => (
            <group key={s}>
              <Orb p={[s * 0.34, -0.065, 0.375]} size={[0.517, 0.599, 0.39]} c="#fff4d8" rz={-0.16 * s} />
              <Orb p={[s * 0.557, -0.165, 0.726]} size={[0.135, 0.069, 0.037]} c="#ff976f" />
            </group>
          ))}
          <group ref={eyes}>
            {[-1, 1].map((s) => (
              <group key={s} position={[s * 0.354, 0.04, 0.764]}>
                <Orb p={[0, 0, 0]} size={[0.152, 0.184, 0.071]} c="#10243c" />
                <Orb p={[-0.047, 0.062, 0.063]} size={[0.056, 0.059, 0.022]} c="white" light />
                <Orb p={[0.06, -0.063, 0.06]} size={[0.025, 0.025, 0.02]} c="#b5ecff" light />
              </group>
            ))}
          </group>
          <group ref={jaw} position={[0, -0.156, 0.681]}>
            <Orb p={[0, -0.032, 0.176]} size={[0.227, 0.115, 0.233]} c="#f05a20" />
          </group>
          <Orb p={[0, -0.091, 0.854]} size={[0.251, 0.139, 0.251]} c="#ffab18" />
          <group rotation-z={-0.113} position={[0, 0.604, -0.037]}>
            <Disc p={[0, 0, 0]} r={0.73} top={0.705} h={0.205} c={color} />
            <Orb p={[0, 0.166, 0]} size={[0.801, 0.237, 0.729]} c={cream} />
            <Orb p={[0, -0.084, 0.53]} size={[0.651, 0.055, 0.417]} c="#17305a" />
            <Band p={[0, 0.067, 0.726]} r={0.13} w={0.034} c={gold} />
            <Orb p={[0, 0.067, 0.73]} size={[0.084, 0.084, 0.034]} c={teal} />
          </group>
          {host === 'radio' &&
            [-1, 1].map((s) => <Orb key={s} p={[s * 0.88, 0, 0]} size={[0.13, 0.345, 0.317]} c={color} />)}
        </group>
      </group>
    </>
  );
}

function Crane({ v, hit }: { v: number[]; hit: (i: number) => void }) {
  const ref = useRef<Group>(null),
    [a, b] = beam(v);
  useFrame((_, dt) => {
    ref.current!.rotation.z = MathUtils.damp(
      ref.current!.rotation.z,
      Math.atan((a - b) * 0.14) * 0.242,
      7,
      dt,
    );
  });
  return (
    <>
      <Shadow w={2.89} />
      <Disc p={[0, 0.153, 0]} h={0.305} r={0.829} top={0.62} c={ink} />
      <Disc p={[0, 1.04, 0]} r={0.41} top={0.173} h={1.71} c={gold} />
      <group ref={ref} position={[0, 1.94, 0]}>
        <Block p={[0, 0, 0]} size={[6.54, 0.199, 0.39]} c={ink} />
        {[-1, 1].map((s, i) => (
          <group key={s}>
            {[1, 2, 3, 4].map((j) => (
              <Block key={j} p={[s * j * 0.731, 0, 0.203]} size={[0.055, 0.16, 0.031]} c={cream} />
            ))}
            <group
              position-x={s * (v[1 + i * 2] + 1) * 0.731}
              onClick={(e) => {
                e.stopPropagation();
                hit(i * 2 + 1);
              }}
            >
              <Block p={[0, 0.06, 0]} size={[0.58, 0.22, 0.59]} c={s < 0 ? teal : red} />
              <group
                onClick={(e) => {
                  e.stopPropagation();
                  hit(i * 2);
                }}
              >
                {Array.from({ length: v[i * 2] + 1 }, (_, j) => (
                  <Disc
                    key={j}
                    p={[0, 0.32 + j * 0.25, 0]}
                    r={0.32}
                    h={0.235}
                    c={s < 0 ? '#29cab3' : '#ff7850'}
                  />
                ))}
              </group>
            </group>
          </group>
        ))}
        <Orb p={[0, 0, 0.205]} size={[0.25, 0.25, 0.101]} c={gold} />
      </group>
    </>
  );
}
function Swing({ v, hit }: { v: number[]; hit: (i: number) => void }) {
  const g = useRef<Group>(null),
    ang = useRef(0);
  useFrame((_, dt) => {
    ang.current += (dt * 2 * Math.PI) / period(v[0]);
    g.current!.rotation.z = 0.22 * Math.cos(ang.current);
  });
  const len = [0.5, 1.15, 1.85, 2.65][v[0]],
    r = 0.223 + 0.061 * v[1];
  return (
    <>
      <Shadow w={2.42} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Disc p={[2 * s, 1.668, 0]} h={3.35} r={0.125} c={ink} />
          <Disc p={[2 * s, 0.13, 0]} h={0.27} r={0.44} c={gold} top={0.3} />
        </group>
      ))}
      <Block p={[0, 3.39, 0]} size={[4.72, 0.21, 0.39]} c={teal} />
      <group position={[0, 3.34, 0.19]} ref={g}>
        <group
          onClick={(e) => {
            e.stopPropagation();
            hit(0);
          }}
        >
          <Disc p={[0, -len / 2, 0]} r={0.035} h={len} c={cream} />
          <Orb p={[0, 0, 0]} size={[0.185, 0.185, 0.17]} c={gold} />
        </group>
        <group
          onClick={(e) => {
            e.stopPropagation();
            hit(1);
          }}
        >
          <Orb p={[0, -len, 0]} size={[r, r, r]} c={gold} />
          <Band p={[0, -len, 0]} r={r} w={0.036} c={red} />
        </group>
      </group>
    </>
  );
}
function Garden({ v, hit }: { v: number[]; hit: (i: number) => void }) {
  const { beds, hives, water, fruit } = garden(v),
    bees = useRef<Group>(null);
  useFrame(({ clock }) => {
    bees.current!.children.forEach((bee, i) => {
      const a = clock.elapsedTime * 1.8 + i * 2;
      bee.position.set(Math.sin(a) * 1.99, 2.49 + 0.32 * Math.sin(a * 2.5), Math.cos(a));
    });
  });
  return (
    <>
      <Disc p={[0, 0.05, 0]} h={0.105} r={3.19} c="#87c04c" />
      <group
        onClick={(e) => {
          e.stopPropagation();
          hit(0);
        }}
      >
        {Array.from({ length: beds }, (_, i) => (
          <group key={i} position={[-2 + i * 0.792, 0, 0]}>
            <Disc p={[0, 0.476, 0]} h={0.866} r={0.314} top={0.412} c="#bf5b39" />
            <Disc p={[0, 1.141, 0]} r={0.054} h={0.72} c="#167644" />
            <Orb p={[0.167, 1.25, 0]} c={teal} size={[0.198, 0.099, 0.108]} rz={0.65} />
            {[0, 1, 2, 3, 4, 5].map((j) => (
              <Orb
                key={j}
                p={[0.257 * Math.cos((j * Math.PI) / 3), 1.69 + 0.257 * Math.sin((j * Math.PI) / 3), 0]}
                size={[0.165, 0.165, 0.105]}
                c={i % 2 ? '#ff8b89' : cream}
              />
            ))}
            <Orb p={[0, 1.69, 0.062]} size={[0.204, 0.204, 0.163]} c={gold} />
          </group>
        ))}
      </group>
      <group
        onClick={(e) => {
          e.stopPropagation();
          hit(1);
        }}
      >
        {Array.from({ length: hives }, (_, i) => (
          <Block
            key={i}
            p={[2.27, 0.316 + i * 0.345, 0]}
            size={[0.9, 0.318, 0.8]}
            c={i % 2 ? '#dc802d' : gold}
          />
        ))}
        <group ref={bees}>
          {Array.from({ length: hives }, (_, i) => (
            <group key={i}>
              <Orb p={[0, 0, 0]} c={gold} size={[0.193, 0.142, 0.146]} />
              <Disc p={[0, 0, 0]} r={0.154} h={0.053} c={ink} />
              <Orb p={[0, 0.135, 0]} c="white" size={[0.192, 0.065, 0.09]} />
            </group>
          ))}
        </group>
      </group>
      <group
        onClick={(e) => {
          e.stopPropagation();
          hit(2);
        }}
      >
        {Array.from({ length: water }, (_, i) => (
          <Orb key={i} p={[-1.42 + i * 0.395, 0.34, 1.53]} c="#208bf8" size={[0.148, 0.225, 0.153]} />
        ))}
      </group>
      {Array.from({ length: fruit }, (_, i) => (
        <Orb key={i} p={[-1.54 + i * 0.47, 0.88, 0.69]} size={[0.211, 0.205, 0.211]} c={red} />
      ))}
    </>
  );
}
export function House({ c = red }: { c?: string }) {
  return (
    <>
      <Block p={[0, 0.707, 0]} size={[1.97, 1.416, 1.5]} c={cream} />
      <mesh rotation-y={Math.PI / 4} position-y={1.856} scale={[1, 0.57, 0.84]}>
        <coneGeometry args={[1.774, 1.66, 4]} />
        <meshStandardMaterial color={c} />
      </mesh>
      <Block p={[0, 0.456, 0.766]} size={[0.497, 0.92, 0.082]} c={ink} />
      {[-1, 1].map((s) => (
        <Block key={s} p={[s * 0.603, 0.882, 0.77]} size={[0.395, 0.432, 0.054]} c={teal} />
      ))}
    </>
  );
}
function EnglishModel({ id, active, won }: { id: Port; active: number; won: boolean }) {
  return (
    <>
      <group position-x={-0.6}>
        <Pip host={id} happy={won} talk={active === 1} />
      </group>
      <group position={[1.73, 0, 0.13]} scale={0.82}>
        <Shadow w={1.032} />
        {id === 'cafe' ? (
          <>
            <Disc p={[0, 0.595, 0]} r={0.112} h={1.16} c={ink} />
            <Disc p={[0, 1.22, 0]} r={1.2} h={0.16} c="#b56036" />
            <Disc p={[0, 1.623, 0]} r={0.339} top={0.468} h={0.68} c={cream} />
            <Disc p={[0, 1.97, 0]} r={0.404} h={0.01} c="#834120" />
            <Band p={[0.463, 1.657, 0]} r={0.175} c={cream} w={0.074} />
            <GroupSteam />
          </>
        ) : id === 'route' ? (
          <>
            <Disc p={[0, 1.394, 0]} h={2.79} r={0.08} c="#aa5a24" />
            {[-1, 1].map((s) => (
              <group key={s} position-y={2 + s * 0.358}>
                <Block p={[0, 0, 0.053]} c={s === 1 ? red : teal} size={[1.516, 0.55, 0.13]} />
                <mesh position={[s * 0.804, 0, 0.056]} rotation-z={(-s * Math.PI) / 2}>
                  <coneGeometry args={[0.503, 0.523, 3]} />
                  <meshStandardMaterial color={s === 1 ? red : teal} />
                </mesh>
              </group>
            ))}
          </>
        ) : (
          <>
            <Disc p={[0, 0.669, 0]} h={1.338} r={0.615} c="#d79554" />
            <Block p={[0, 1.967, 0]} size={[2.151, 1.37, 0.755]} c={red} />
            <Orb p={[-0.326, 1.98, 0.379]} size={[0.532, 0.532, 0.109]} c={ink} />
            <Band p={[-0.326, 1.98, 0.381]} r={0.5} c={cream} />
            <Block p={[0.626, 2.143, 0.39]} size={[0.625, 0.241, 0.077]} c={mint} />
            <Block p={[0.65, 3.331, 0]} size={[0.053, 1.786, 0.05]} c={ink} rz={-0.297} />
            <Orb p={[0.9, 4.145, 0]} size={[0.14, 0.14, 0.14]} c={gold} />
          </>
        )}
      </group>
    </>
  );
}
function GroupSteam() {
  const g = useRef<Group>(null);
  useFrame(({ clock }) =>
    g.current!.children.forEach((p, i) => {
      const a = (clock.elapsedTime * 0.625 + i * 0.33) % 1;
      p.position.y = 2.14 + a;
      p.position.x = 0.15 * Math.sin(6 * a);
      p.scale.setScalar(0.136 * Math.sin(Math.PI * a));
    }),
  );
  return (
    <group ref={g}>
      {[0, 1, 2].map((n) => (
        <Orb key={n} p={[0, 2, 0]} c="white" size={[0.12, 0.13, 0.12]} />
      ))}
    </group>
  );
}
function DatePlate({ date }: { date: string }) {
  const map = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 112;
    const brush = c.getContext('2d')!;
    brush.fillStyle = ink;
    brush.fillRect(0, 0, c.width, c.height);
    brush.fillStyle = cream;
    brush.font = 'bold 80px sans-serif';
    brush.textAlign = 'center';
    brush.textBaseline = 'middle';
    brush.fillText(date, 256, 61, 482);
    const texture = new CanvasTexture(c);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, [date]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position={[0.445, 0, 0.878]}>
      <planeGeometry args={[2.493, 0.541]} />
      <meshBasicMaterial map={map} />
    </mesh>
  );
}
export type ModelProps = {
  captions?: string[];
  id: LabId;
  v: number[];
  meta: number[];
  hit: (i: number) => void;
  active: number;
  won: boolean;
};
export function Model({ id, v, meta, hit, active, won, captions }: ModelProps) {
  const touch = (i: number) => ({
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      hit(i);
    },
  });
  if (isPort(id)) return <EnglishModel id={id} active={active} won={won} />;
  if (id === 'ku') return <Crane v={v} hit={hit} />;
  if (id === 'zientzia') return <Swing v={v} hit={hit} />;
  if (id === 'natura') return <Garden v={v} hit={hit} />;
  if (id === 'bira')
    return (
      <>
        <group scale={0.92} position={[0, 0.01, -1.98]}>
          <House />
        </group>
        {Array.from({ length: 9 }, (_, i) => (
          <group
            key={i}
            position={[((i % 3) - 1) * 1.53, 0, (Math.floor(i / 3) - 1) * 1.133 + 0.87]}
            {...touch(i + 2)}
          >
            <Block p={[0, 0.079, 0]} size={[1.477, 0.136, 1.073]} c={i % 2 ? '#e7d4a9' : '#ffeac9'} />
            {v[0] + v[1] * 3 === i && (
              <>
                <Block p={[0, 0.576, 0]} size={[0.86, 0.86, 0.84]} c="#ee7951" />
                <Block p={[0, 0.583, 0]} size={[0.185, 0.88, 0.859]} c={gold} />
              </>
            )}
          </group>
        ))}
      </>
    );
  if (id === 'doinu')
    return (
      <>
        {v.map((n, i) => (
          <group key={i} position={[(i - 1.5) * 1.49, active === i ? 0.19 : 0, 0]} {...touch(i)}>
            <Shadow w={0.71} />
            <Disc p={[0, 0.75, 0]} r={0.461} top={0.693} h={1.4} c={[ink, teal, red, '#8e51c8'][n]} />
            <Disc p={[0, 1.467, 0]} r={0.707} h={0.19} c={active === i ? gold : cream} />
            <Disc p={[0, 0.186, 0]} r={0.511} h={0.095} c={gold} />
            {(n & 1) > 0 && <Orb p={[-0.16, 2, 0]} size={[0.199, 0.199, 0.199]} c={teal} />}
            {(n & 2) > 0 && (
              <mesh position={[0.179, 2.057, 0]}>
                <coneGeometry args={[0.255, 0.456, 8]} />
                <meshStandardMaterial color={red} />
              </mesh>
            )}
          </group>
        ))}
      </>
    );
  if (id === 'historia')
    return (
      <>
        {v.map((n, i) => {
          const find = (n + Math.floor(Math.abs(meta[0]) / 12)) % 4;
          return (
            <group key={i} position={[0, 0.428 + i * 0.755, 0]} {...touch(i)}>
              <Block
                p={[0, 0, 0]}
                size={[4.66, 0.711, 1.67]}
                c={['#733e31', '#a76344', '#b97c51', '#e8aa5d'][i]}
              />
              <DatePlate date={captions?.[n] ?? String(meta[n])} />
              <group position={[-1.435, 0, 0.887]}>
                {find === 0 ? (
                  <Band p={[0, 0, 0]} r={0.232} c={gold} w={0.087} />
                ) : find === 1 ? (
                  <Orb p={[0, 0, 0]} size={[0.301, 0.293, 0.123]} c={teal} />
                ) : find === 2 ? (
                  <Block p={[0, 0, 0]} size={[0.338, 0.469, 0.109]} c={cream} rz={0.436} />
                ) : (
                  <Band p={[0, 0, 0]} r={0.224} c="#c8e8fd" w={0.045} />
                )}
              </group>
            </group>
          );
        })}
      </>
    );
  return (
    <>
      <group position={[0, 1.99, -0.35]}>
        {[-1, 1].map((s) => (
          <group key={s} position-x={s * 1.263}>
            <Band p={[0, 0, 0]} r={1.197} w={0.082} c={gold} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <group key={i} rotation-z={(i * Math.PI) / 4}>
                <Orb p={[0, 0.647, 0]} size={[0.192, 0.47, 0.093]} c={rgb(s < 0 ? v : meta)} light />
              </group>
            ))}
            <Orb p={[0, 0, 0]} size={[0.38, 0.38, 0.16]} c={rgb(s < 0 ? v : meta)} light />
          </group>
        ))}
      </group>
      {v.map((n, i) => (
        <group key={i} position={[(i - 1) * 1.46, 0, 0.674]} {...touch(i)}>
          <Disc p={[0, 0.224, 0]} r={0.596} h={0.43} c={ink} />
          <Orb
            p={[0, 0.513, 0]}
            c={['#ff3030', '#12ea83', '#3396ff'][i]}
            size={[0.399, 0.143 + n * 0.1, 0.382]}
            light
          />
        </group>
      ))}
    </>
  );
}

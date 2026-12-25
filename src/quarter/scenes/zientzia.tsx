import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Bar, Label, Many, Move, P, paint, useGlide, type SceneProps, type V3 } from '../../saber/parts';
import { asPower, chimney, demand, dynamo, eras, fire, fuels, grid, mill, panel, reactor, steam, sunAt, tooHot, turbine, wave, damMW } from '../logic/zientzia';
import { Bulb, Flow, House, Smoke, Turn } from '../parts';
import { Machines, type QuarterProps } from '../Quarter';

const y0 = 0.3;
const round = (n: number, d = 0) => n.toFixed(d).replace('.', ',');

function Flames({ n }: { n: number }) {
  const g = useRef<T.Group>(null),
    size = useGlide(n);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    g.current!.children.forEach((c, i) => {
      const k = size.current / 10,
        s = 0.25 + k * 1.1;
      c.visible = size.current > 0.2;
      c.scale.set(s * (0.8 - i * 0.09), s * (1.5 - i * 0.16) * (1 + Math.sin(t * (9 + i) + i * 2) * 0.13), s * (0.8 - i * 0.09));
      c.position.set(Math.sin(i * 2.3) * 0.35 * k, c.scale.y * 0.75, Math.cos(i * 2.3) * 0.35 * k);
    });
  });
  return (
    <group ref={g}>
      {['#ff5a1f', '#ff8a1f', '#ff7a1f', '#ffc23d', '#fff0a0'].map((c, i) => (
        <mesh key={i} material={paint(c, 'glow')}>
          <coneGeometry args={[0.55, 1.6, 12]} />
        </mesh>
      ))}
    </group>
  );
}
function Sua({ v: [wood, air] }: SceneProps) {
  const f = fire(wood, air);
  return (
    <group position-y={y0}>
      <P is="rod" c="#4a4038" f="matt" s={[3.1, 0.12, 3.1]} position-y={0.06} />
      {Array.from({ length: 12 }, (_, i) => (
        <P key={i} is="ball" c={i % 2 ? '#8a8f96' : '#6f757d'} f="matt" s={[0.62, 0.46, 0.55]} position={[Math.sin(i * 0.5236) * 1.5, 0.2, Math.cos(i * 0.5236) * 1.5]} />
      ))}
      {Array.from({ length: wood }, (_, i) => {
        const a = i * 1.27;
        return <Bar key={i} a={[Math.sin(a) * 1.1, 0.16, Math.cos(a) * 1.1]} b={[Math.sin(a + 2.7) * 0.18, 0.62 + i * 0.05, Math.cos(a + 2.7) * 0.18]} w={0.24} c={i % 2 ? '#7a4a26' : '#5f3a1f'} f="matt" />;
      })}
      <group position-y={0.35}>
        <Flames n={f.burnt} />
      </group>
      {f.smoke > 0 && <Smoke at={[0, 1.6, 0]} n={6 + f.smoke * 3} c="#3b3f45" size={0.4 + f.smoke * 0.07} rise={3.2} />}
      <Label text={f.heat + ' kWh'} bg="#c2410c" size={0.66} position={[0, 4.7, 0]} />
      {f.smoke > 0 && <Label text="CO + C" bg="#3b3f45" size={0.42} position={[1.5, 3.6, 0]} />}
      {/* Whoever sits by the fire */}
      <Bar a={[-2.1, 0.32, -0.6]} b={[-1.4, 0.32, -1.7]} w={0.5} c="#6b4426" f="matt" />
      <Bar a={[2.1, 0.32, -0.6]} b={[1.4, 0.32, -1.7]} w={0.5} c="#6b4426" f="matt" />
    </group>
  );
}
function Errota({ v: [litres, fall] }: SceneProps) {
  const kw = mill(litres, fall),
    top = 1.6 + fall * 0.36,
    w = 0.25 + litres / 420;
  return (
    <group position-y={y0}>
      <group position={[1.35, 0, -0.5]}>
        <P c="#d8c7a6" f="matt" s={[1.7, 2.3, 2]} position-y={1.15} />
        <mesh position-y={2.75} rotation-y={Math.PI / 4} material={paint('#a5452b', 'matt')} castShadow>
          <coneGeometry args={[1.65, 0.95, 4]} />
        </mesh>
        <P c="#6f4a2c" f="matt" s={[0.55, 1.1, 0.08]} position={[0.2, 0.55, 1.03]} />
        {/* The stone that grinds */}
        <Turn speed={kw * 0.5} axis="y" position={[0.1, 0.35, 1.65]}>
          <P is="rod" c="#b8b2a6" f="matt" s={[0.95, 0.24, 0.95]} />
          <P c="#6f4a2c" s={[0.7, 0.07, 0.1]} position-y={0.15} />
        </Turn>
      </group>
      <Turn speed={-kw * 0.22} position={[-0.75, 1.45, 0.4]}>
        <mesh material={paint('#7a5230', 'matt')} castShadow>
          <torusGeometry args={[1.18, 0.09, 8, 40]} />
        </mesh>
        <mesh material={paint('#7a5230', 'matt')} position-z={0.5} castShadow>
          <torusGeometry args={[1.18, 0.09, 8, 40]} />
        </mesh>
        {Array.from({ length: 12 }, (_, i) => (
          <group key={i} rotation-z={(i * Math.PI) / 6}>
            <P c="#96683c" f="matt" s={[0.42, 0.06, 0.62]} position={[1.22, 0, 0.25]} />
            {i % 2 === 0 && <P c="#6f4a2c" f="matt" s={[1.2, 0.09, 0.09]} position={[0.6, 0, 0.25]} />}
          </group>
        ))}
        <P is="rod" c="#4d3320" s={[0.3, 1.2, 0.3]} rotation-x={Math.PI / 2} position-z={0.25} />
      </Turn>
      {/* The channel comes from as high as the fall */}
      <Move p={[-1.95, top, 0.6]}>
        <P c="#7a5230" f="matt" s={[1.7, 0.1, 0.9]} />
        <P c="#4fb6e8" s={[1.7, 0.1, w * 0.62]} position-y={0.1} />
      </Move>
      <P c="#7a5230" f="matt" s={[0.16, top, 0.16]} position={[-2.2, top / 2, 0.25]} />
      <Flow path={[[-1.2, top + 0.1, 0.6], [-1.45, top * 0.75, 0.62], [-1.6, 1.4, 0.62], [-1.3, 0.35, 0.62], [0.6, 0.12, 0.9], [2, 0.1, 1.9]]} n={Math.round(20 + litres / 12)} c="#7fd3f7" size={0.13 + w * 0.12} speed={0.35 + fall * 0.04} f="satin" />
      <Label text={asPower(kw)} bg="#1c7fb8" size={0.66} position={[-0.7, 5.05, 0]} />
    </group>
  );
}
function Lurruna({ v: [coal, water, valve] }: SceneProps) {
  const s = steam(coal, water, valve),
    rod = useRef<T.Group>(null),
    wheel = useRef<T.Group>(null),
    a = useRef(0);
  useFrame((_, dt) => {
    a.current += Math.min(dt, 0.05) * (s.dry ? 0 : s.speed) * 1.1;
    wheel.current!.rotation.z = -a.current;
    rod.current!.position.x = Math.cos(a.current) * 0.42;
  });
  return (
    <group position-y={y0}>
      {/* Boiler and fire */}
      <P is="rod" c={s.dry ? '#d23c2a' : '#b8632f'} f="metal" s={[1.5, 2.2, 1.5]} rotation-z={Math.PI / 2} position={[-1.1, 1.75, -0.4]} />
      {[-1.9, -1.1, -0.3].map((x) => (
        <P key={x} is="rod" c="#e8b93c" f="metal" s={[1.58, 0.1, 1.58]} rotation-z={Math.PI / 2} position={[x, 1.75, -0.4]} />
      ))}
      <P c="#3a3f47" s={[1.9, 0.95, 1.4]} position={[-1.1, 0.48, -0.4]} />
      <P c={coal ? '#ff7a1f' : '#22262c'} f={coal ? 'glow' : 'satin'} s={[1, 0.5, 0.06]} position={[-1.1, 0.48, 0.32]} />
      {Array.from({ length: coal }, (_, i) => (
        <P key={i} is="ball" c="#1b1c20" f="matt" s={0.3} position={[-2.2 + (i % 4) * 0.27, 0.12 + Math.floor(i / 4) * 0.2, 1.1]} />
      ))}
      <P is="rod" c="#3a3f47" s={[0.42, 2, 0.42]} position={[-1.8, 3.4, -0.4]} />
      {coal > 0 && <Smoke at={[-1.8, 4.4, -0.4]} n={coal * 2} c="#6b7078" rise={1.6} size={0.3} />}
      {/* How much water is left */}
      <group position={[-1.1, 1.3, 0.55]}>
        <P is="rod" c="#dff3ff" f="glass" s={[0.22, 1.1, 0.22]} position-y={0.5} />
        <Move s={[1, Math.max(0.02, water / 10), 1]}>
          <P is="rod" c="#2f9fe6" f="glow" s={[0.15, 1.05, 0.15]} position-y={0.5} />
        </Move>
      </group>
      {/* Cylinder, piston and flywheel */}
      <P is="rod" c="#8d99a6" f="metal" s={[0.62, 1.1, 0.62]} rotation-z={Math.PI / 2} position={[0.45, 1.2, 0.5]} />
      <group ref={rod}>
        <P c="#dfe6ec" f="metal" s={[1, 0.12, 0.12]} position={[1.35, 1.2, 0.5]} />
      </group>
      <group ref={wheel} position={[1.75, 1.55, 0.35]}>
        <mesh material={paint('#2f6b4a', 'satin')} castShadow>
          <torusGeometry args={[1.05, 0.13, 10, 44]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <P key={i} c="#2f6b4a" s={[2.1, 0.12, 0.12]} rotation-z={(i * Math.PI) / 3} />
        ))}
        <P is="ball" c="#e8b93c" f="metal" s={0.3} position={[0.42, 0, 0.18]} />
      </group>
      {!s.dry && s.speed > 0 && <Smoke at={[0.2, 1.7, 0.5]} n={8} c="#ffffff" rise={1.3} size={0.24} lean={-0.3} speed={0.9} />}
      <Label text={s.dry ? '⚠ 💧' : `${s.pressure} bar · ${round(s.speed, 1)}/s`} bg={s.dry ? '#d23c2a' : s.pressure > 7 ? '#e08a00' : '#2f6b4a'} size={0.62} position={[0.5, 4.6, 0]} />
    </group>
  );
}
function Dinamoa({ v: [turns, coils, magnet] }: SceneProps) {
  const volts = dynamo(turns, coils, magnet);
  return (
    <group position-y={y0}>
      <P c="#5b3a22" f="matt" s={[3.4, 0.28, 2]} position-y={0.14} />
      {Array.from({ length: coils }, (_, i) => (
        <mesh key={i} position={[(i - (coils - 1) / 2) * 0.17 - 0.3, 1.55, 0]} rotation-y={Math.PI / 2} material={paint('#e07b2c', 'metal')} castShadow>
          <torusGeometry args={[1.12, 0.07, 10, 48]} />
        </mesh>
      ))}
      <Turn speed={turns * 1.3} axis="x" position={[-0.3, 1.55, 0]}>
        <P c="#e8412f" s={[0.55, 0.62 + magnet * 0.05, 0.34 + magnet * 0.05]} position-y={0.36} />
        <P c="#2f7fe6" s={[0.55, 0.62 + magnet * 0.05, 0.34 + magnet * 0.05]} position-y={-0.36} />
      </Turn>
      <P is="rod" c="#9aa7b4" f="metal" s={[0.12, 3.6, 0.12]} rotation-z={Math.PI / 2} position={[-0.5, 1.55, 0]} />
      <Turn speed={turns * 1.3} axis="x" position={[-2.2, 1.55, 0]}>
        <P c="#4d3320" s={[0.12, 0.9, 0.16]} position-y={0.35} />
        <P is="ball" c="#ffd23e" s={0.3} position={[-0.15, 0.78, 0]} />
      </Turn>
      <Bar a={[0.8, 0.5, 0.6]} b={[1.75, 0.35, 0.6]} w={0.06} c="#e07b2c" />
      <Bar a={[1.75, 0.35, 0.6]} b={[1.85, 2.2, 0]} w={0.06} c="#e07b2c" />
      {volts > 0 && <Flow path={[[0.8, 0.5, 0.6], [1.75, 0.35, 0.6], [1.85, 2.2, 0]]} n={7} c="#fff0a0" size={0.12} speed={0.3 + turns * 0.12} />}
      <Bulb on={Math.min(1.2, volts / 60 + (volts ? 0.12 : 0))} position={[1.85, 2.85, 0]} />
      <Label text={volts + ' V'} bg="#b45309" size={0.7} position={[0, 4.3, 0]} />
    </group>
  );
}
const tower = new T.LatheGeometry([[1.05, 0], [0.86, 0.7], [0.72, 1.5], [0.72, 2], [0.82, 2.5]].map(([x, y]) => new T.Vector2(x, y)), 36);
function Termikoa({ v: [fuel, mw, reuse] }: SceneProps) {
  const co2 = chimney(fuel, mw, reuse);
  return (
    <group position-y={y0}>
      <mesh geometry={tower} material={paint('#d9dde2', 'matt')} position={[-1.35, 0, -0.9]} castShadow>
      </mesh>
      {!reuse && <Smoke at={[-1.35, 2.5, -0.9]} n={14} c="#ffffff" size={0.75} rise={1.7} speed={0.25} />}
      <P c="#8c98a6" s={[1.6, 1.3, 1.4]} position={[0.3, 0.65, -0.5]} />
      <P is="rod" c="#c9574a" f="matt" s={[0.5, 3.4, 0.5]} position={[1.55, 1.7, -0.9]} />
      <P is="rod" c="#ffffff" f="matt" s={[0.53, 0.4, 0.53]} position={[1.55, 2.9, -0.9]} />
      <Smoke at={[1.55, 3.4, -0.9]} n={Math.round(4 + co2 / 28)} c={fuel === 0 ? '#2f3136' : fuel === 1 ? '#5b5348' : '#9aa3ad'} size={0.35 + co2 / 1500} rise={2} />
      {/* What burns */}
      {fuel === 2 ? (
        <P is="ball" c={fuels[2].color} s={1.05} position={[1.5, 0.55, 0.9]} />
      ) : fuel === 1 ? (
        <P is="rod" c={fuels[1].color} s={[1.05, 1.1, 1.05]} position={[1.5, 0.55, 0.9]} />
      ) : (
        Array.from({ length: 14 }, (_, i) => <P key={i} is="ball" c="#1f2024" f="matt" s={0.42 - (i % 3) * 0.05} position={[1.5 + Math.sin(i * 2.4) * (0.55 - i * 0.03), 0.15 + i * 0.045, 0.9 + Math.cos(i * 2.4) * (0.55 - i * 0.03)]} />)
      )}
      <Turn speed={mw / 160} axis="x" position={[-0.95, 0.8, 0.55]}>
        {Array.from({ length: 8 }, (_, i) => (
          <P key={i} c="#dfe6ec" f="metal" s={[0.12, 0.7, 0.2]} rotation-x={(i * Math.PI) / 4} />
        ))}
      </Turn>
      {[-1.9, -1.1, -0.3].map((x, i) => (
        <House key={x} lit={mw >= 100 + i * 300} w={0.62} d={0.55} h={0.5} position={[x, 0, 1.75]} />
      ))}
      {!!reuse && <Flow path={[[-1.35, 0.4, 0.2], [-1.9, 0.2, 1.2], [-0.2, 0.2, 1.3]]} n={12} c="#ff8a3d" size={0.13} speed={0.4} />}
      <Label text={`${round(co2)} t CO₂/h`} bg={co2 > 400 ? '#b3261e' : co2 > 200 ? '#c77700' : '#2f8a4f'} size={0.64} position={[0, 5, 0]} />
    </group>
  );
}
function Urjauzia({ v: [h, q, up] }: SceneProps) {
  const top = 0.7 + h / 62,
    mw = damMW(h, q);
  return (
    <group position-y={y0}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 2.15, 1.4, -0.9]} material={paint('#7b8a6a', 'matt')} castShadow>
          <coneGeometry args={[1.05, 4, 7]} />
        </mesh>
      ))}
      <Move s={[1, top, 1]}>
        <P c="#cfd6dc" f="matt" s={[3.4, 1, 0.5]} position-y={0.5} />
        <P c="#2f8fd6" s={[3.3, 0.88, 1.5]} position={[0, 0.44, -1]} />
      </Move>
      <Move p={[0, top + 0.06, 0]}>
        <P c="#aab4bd" s={[3.6, 0.12, 0.75]} />
        {[-1.2, 0, 1.2].map((x) => (
          <P key={x} c="#f2f5f7" s={[0.3, 0.35, 0.3]} position={[x, 0.2, 0]} />
        ))}
      </Move>
      <P c="#e8edf1" s={[1.5, 0.75, 0.85]} position={[0, 0.38, 1.1]} />
      <Turn speed={(up ? -1 : 1) * q * 0.14} axis="y" position={[0, 0.98, 1.1]}>
        {[0, 1, 2, 3].map((i) => (
          <P key={i} c="#e8b93c" f="metal" s={[0.95, 0.12, 0.12]} rotation-y={(i * Math.PI) / 4} />
        ))}
      </Turn>
      {q > 0 && <Flow path={[[0.95, top * 0.8, 0.35], [0.95, 0.5, 0.75], [0.5, 0.3, 1.2], [0.2, 0.12, 1.75], [-1.2, 0.1, 2.1]]} n={Math.round(12 + q)} c="#7fd3f7" size={0.13 + q / 330} speed={(up ? -1 : 1) * (0.2 + h / 500)} f="satin" />}
      <Label text={up ? (q ? '🔋 ↑' : '0') : asPower(mw * 1000)} bg={up ? '#6b3fae' : '#1c6fb8'} size={0.68} position={[0, 4.75, 0]} />
    </group>
  );
}
function Nuklearra({ v: [rods, pumps] }: SceneProps) {
  const r = reactor(rods, pumps),
    hot = r.heat > tooHot;
  const glow = useMemo(() => new T.MeshStandardMaterial({ color: '#1d4e89', emissive: '#38b6ff', roughness: 0.4 }), []);
  useFrame((_, dt) => {
    glow.emissiveIntensity += (0.1 + r.mw / 420 - glow.emissiveIntensity) * Math.min(1, dt * 3);
    glow.emissive.lerp(new T.Color(hot ? '#ff4a1f' : '#38b6ff'), Math.min(1, dt * 3));
  });
  return (
    <group position-y={y0}>
      <P is="rod" c="#c7d0d8" f="metal" s={[2.7, 0.3, 2.7]} position={[-0.5, 0.15, -0.1]} />
      <P is="rod" c="#9fd8ff" f="glass" s={[2.5, 2.7, 2.5]} position={[-0.5, 1.6, -0.1]} />
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} position={[-1.06 + (i % 4) * 0.37, 1.15, -0.65 + Math.floor(i / 4) * 0.37]} material={glow}>
          <cylinderGeometry args={[0.1, 0.1, 1.5, 12]} />
        </mesh>
      ))}
      <Move p={[-0.5, 1.95 + (1 - rods / 100) * 1.35, -0.1]}>
        {Array.from({ length: 9 }, (_, i) => (
          <P key={i} is="rod" c="#3a3f47" s={[0.1, 1.6, 0.1]} position={[-0.37 + (i % 3) * 0.37, 0, -0.37 + Math.floor(i / 3) * 0.37]} />
        ))}
        <P is="rod" c="#e8b93c" f="metal" s={[1.3, 0.12, 1.3]} position-y={0.82} />
      </Move>
      {/* The water that carries the heat away */}
      <P c="#2f8fd6" s={[0.9, 1, 1]} position={[1.7, 0.5, 0.2]} />
      <Turn speed={pumps * 0.9} position={[1.7, 0.55, 0.75]}>
        {[0, 1, 2].map((i) => (
          <P key={i} c="#ffffff" s={[0.75, 0.13, 0.06]} rotation-z={(i * Math.PI) / 3} />
        ))}
      </Turn>
      {pumps > 0 && <Flow path={[[1.6, 1, 0.2], [1.5, 2.6, 0.2], [0.4, 2.7, 0], [0.45, 0.6, 0.3], [1.4, 0.35, 0.2]]} n={8 + pumps * 3} c={hot ? '#ff8a5c' : '#8fe0ff'} size={0.13} speed={0.12 + pumps * 0.07} />}
      <Label text={`${r.mw} MW`} bg="#1c4f8f" size={0.62} position={[-0.6, 4.9, 0]} />
      <Label text={`${r.heat}°`} bg={hot ? '#d23c2a' : '#2f8a4f'} size={0.62} position={[1.6, 4.1, 0]} />
      {hot && <P is="ball" c="#ff3b2a" f="glow" s={0.45} position={[1.7, 1.3, 0.2]} />}
    </group>
  );
}
function Mill({ blade, speed, h = 3.4 }: { blade: number; speed: number; h?: number }) {
  return (
    <group>
      <mesh position-y={h / 2} material={paint('#f4f7fa', 'satin')} castShadow>
        <cylinderGeometry args={[0.06 * (h / 3.4) + 0.02, 0.15, h, 16]} />
      </mesh>
      <P c="#ffffff" s={[0.26, 0.26, 0.6]} position={[0, h, 0]} />
      <Turn speed={speed} position={[0, h, 0.36]}>
        <P is="ball" c="#e8edf1" s={0.28} />
        {[0, 1, 2].map((i) => (
          <group key={i} rotation-z={(i * Math.PI * 2) / 3}>
            <Move s={[1, blade, 1]}>
              <mesh position-y={0.5} material={paint('#ffffff', 'satin')} castShadow scale={[1, 1, 0.3]}>
                <coneGeometry args={[0.13, 1, 10]} />
              </mesh>
            </Move>
          </group>
        ))}
      </Turn>
    </group>
  );
}
function Haizea({ v: [wind, blade] }: SceneProps) {
  const mw = turbine(wind, blade),
    stop = wind > 25;
  return (
    <group position-y={y0}>
      <P is="ball" c="#7fae58" f="matt" s={[4.2, 0.9, 4.2]} />
      <group position-y={0.3}>
        <Mill h={4.1} blade={0.4 + blade / 34} speed={mw ? -(1.2 + (wind / blade) * 5) : 0} />
      </group>
      {wind > 0 && (
        <Many is="box" n={8 + wind} c="#e6f7ff" f="flat" tick at={(i, o, _, t) => {
          const k = (t * (0.12 + wind * 0.035) + i * 0.37) % 1;
          o.position.set(-2.8 + k * 5.6, 1.2 + ((i * 7) % 11) * 0.3, 1.1 - ((i * 5) % 9) * 0.3);
          o.scale.set(0.25 + wind * 0.035, 0.025, 0.025);
        }} />
      )}
      <Label text={stop ? '⛔ 0' : asPower(mw * 1000)} bg={stop ? '#d23c2a' : '#2f8a4f'} size={0.68} position={[2, 5.4, 0]} />
    </group>
  );
}
function Eguzkia({ v: [hour, tilt, clouds] }: SceneProps) {
  const a = ((hour - 12) / 6) * (Math.PI / 2),
    w = panel(hour, tilt, clouds);
  return (
    <group position-y={y0}>
      <Move p={[Math.sin(a) * 2.6, 1.2 + Math.cos(a) * 3, 0.6]} k={4}>
        <P is="ball" c="#ffd23e" f="glow" s={0.85} />
      </Move>
      {Array.from({ length: clouds }, (_, i) => (
        <P key={i} is="ball" c="#eef3f8" f="matt" s={[1, 0.5, 0.6]} position={[-1.8 + (i % 5) * 0.9, 3.35 + Math.floor(i / 5) * 0.4 + (i % 2) * 0.12, 0.7]} />
      ))}
      <P is="rod" c="#7d8894" f="metal" s={[0.2, 1.5, 0.2]} position={[0, 0.75, 0]} />
      <group position-y={1.55}>
        <Move r={[(tilt * Math.PI) / 180, 0, 0]}>
          <P c="#dfe6ec" f="metal" s={[3, 0.1, 1.9]} />
          {Array.from({ length: 15 }, (_, i) => (
            <P key={i} c="#173a78" s={[0.54, 0.03, 0.55]} position={[-1.16 + (i % 5) * 0.58, 0.07, -0.6 + Math.floor(i / 5) * 0.6]} />
          ))}
        </Move>
      </group>
      <group position={[1.9, 0, 1.3]}>
        <P is="rod" c="#e8edf1" f="glass" s={[0.62, 1.3, 0.62]} position-y={0.7} />
        <Move s={[1, Math.max(0.02, w / 200), 1]}>
          <P is="rod" c="#4fd06a" f="glow" s={[0.5, 1.2, 0.5]} position-y={0.62} />
        </Move>
        <P is="rod" c="#7d8894" f="metal" s={[0.26, 0.16, 0.26]} position-y={1.42} />
      </group>
      <Label text={Math.round(w) + ' W/m²'} bg="#b87a00" size={0.62} position={[0, 5.2, 0]} />
    </group>
  );
}
function Olatuak({ v: [height, period] }: SceneProps) {
  const kw = wave(height, period),
    air = useRef<T.Group>(null);
  const level = (x: number, t: number) => 0.95 + height * 0.13 * Math.sin((t * Math.PI * 2) / (period * 0.32) - x * 1.1);
  useFrame(({ clock }) => void (air.current!.position.y = level(1.2, clock.elapsedTime) - 0.95));
  return (
    <group position-y={y0}>
      <Many is="box" n={20} c="#2f9fd6" tick at={(i, o, tint, t) => {
        const x = -2.35 + i * 0.16,
          y = level(x, t);
        o.position.set(x, y / 2, 0);
        o.scale.set(0.165, y, 2.6);
        tint.setScalar(0.8 + (y - 0.5) * 0.3);
      }} />
      {/* The chamber, cut open */}
      <P c="#c9c2b4" f="matt" s={[0.35, 2.4, 2.6]} position={[0.75, 2.4, 0]} />
      <P c="#c9c2b4" f="matt" s={[0.45, 3.6, 2.6]} position={[2.1, 1.8, 0]} />
      <P c="#c9c2b4" f="matt" s={[1.7, 0.3, 2.6]} position={[1.4, 3.5, 0]} />
      <P c="#c9c2b4" f="matt" s={[1.2, 3.3, 0.2]} position={[1.4, 1.8, -1.2]} />
      <group ref={air}>
        <P c="#2f9fd6" s={[1, 0.95, 2.2]} position={[1.4, 0.48, 0]} />
        <Flow path={[[1.1, 1.2, 0.4], [1.3, 2, 0.4], [1.4, 3, 0.2]]} n={height ? 9 : 1} c="#ffffff" size={0.1} speed={0.5} />
      </group>
      <P is="rod" c="#7d8894" f="metal" s={[0.7, 0.8, 0.7]} position={[1.4, 3.95, 0]} />
      <Turn speed={Math.min(16, kw * 0.35)} axis="y" position={[1.4, 4.45, 0]}>
        {[0, 1, 2].map((i) => (
          <P key={i} c="#ffd23e" s={[1.1, 0.08, 0.2]} rotation-y={(i * Math.PI) / 3} />
        ))}
      </Turn>
      <Label text={`${round(kw)} kW/m`} bg="#1c7fb8" size={0.66} position={[-1, 4.4, 0]} />
    </group>
  );
}
function Hiria({ v, lang }: SceneProps) {
  const [hour, sun, wind, dam, gas] = v,
    g = grid(v),
    a = ((hour - 12) / 12) * Math.PI,
    day = sunAt(hour);
  const homes = useMemo(() => Array.from({ length: 16 }, (_, i): { p: V3; r: number; c: string } => ({ p: [Math.sin(i * 2.39996) * (0.7 + i * 0.13), 0, 0.6 + Math.cos(i * 2.39996) * (0.7 + i * 0.13)], r: i, c: ['#fff4dd', '#ffe3c2', '#e8f0f8'][i % 3] })), []);
  const lit = Math.min(1, g.made / g.need),
    over = g.made > g.need + 1;
  const bar = (n: number, x: number, c: string, k: string) => (
    <group key={k}>
    <Label text={k} bg="none" size={0.4} position={[x, -0.18, 0.1]} />
    <Move p={[x, 0, 0]} s={[1, Math.max(0.01, n), 1]}>
      <P c={c} f="glow" s={[0.8, 0.26, 0.3]} position-y={0.13} />
    </Move>
    </group>
  );
  return (
    <group position-y={y0} scale={1.22}>
      <Move p={[Math.sin(a) * 4.6, 3.4 + Math.cos(a) * 4, -2.4]} k={4}>
        <P is="ball" c="#ffd23e" f="glow" s={1.4} />
      </Move>
      <Move p={[-Math.sin(a) * 4.6, 3.4 - Math.cos(a) * 4, -2.4]} k={4}>
        <P is="ball" c="#e6ecf5" f="glow" s={0.9} />
      </Move>
      <P is="rod" c="#86b86a" f="matt" s={[6.4, 0.16, 6.4]} position={[0, 0.02, 0.4]} />
      {homes.map((h, i) => (
        <group key={i} position-y={0.1}>
          <House lit={i / 16 < lit && !(over && i % 2)} position={h.p} rotation-y={0} w={0.62} d={0.55} h={0.45 + (i % 4) * 0.22} c={h.c} roof={['#c2502f', '#8a3f5c', '#3f6f8f'][i % 3]} />
        </group>
      ))}
      {Array.from({ length: sun }, (_, i) => (
        <group key={i} position={[-4.4 + (i % 5) * 0.62, 0.4, 2.6 + Math.floor(i / 5) * 0.75]} rotation-x={0.7}>
          <P c={day > 0.05 ? '#2f6fd6' : '#1b2f55'} s={[0.55, 0.05, 0.6]} />
        </group>
      ))}
      {Array.from({ length: wind }, (_, i) => (
        <group key={i} position={[-4.2 + i * 0.7, 0, -1.6 - (i % 2) * 0.9]}>
          <Mill blade={0.75} speed={-2.4} h={2.2} />
        </group>
      ))}
      <group position={[3.9, 0, -1.9]}>
        <Move s={[1, 0.3 + dam * 0.35, 1]}>
          <P c="#cfd6dc" f="matt" s={[2, 1, 0.35]} position-y={0.5} />
          <P c="#2f8fd6" s={[1.9, 0.85, 0.9]} position={[0, 0.42, -0.6]} />
        </Move>
        {dam > 0 && <Flow path={[[0, 0.3 + dam * 0.25, 0.2], [0, 0.2, 0.6], [-0.4, 0.05, 1.5]]} n={8 + dam * 5} c="#8fdcff" size={0.14} speed={0.6} f="satin" />}
      </group>
      <group position={[3.8, 0, 2.6]}>
        <P c="#8c98a6" s={[1.2, 0.8, 0.9]} position-y={0.4} />
        <P is="rod" c="#c9574a" s={[0.3, 1.9, 0.3]} position={[0.35, 0.95, -0.2]} />
        {gas > 0 && <Smoke at={[0.35, 1.9, -0.2]} n={gas * 3} c="#6b7078" rise={2} size={0.3 + gas * 0.03} />}
      </group>
      {/* Made against needed */}
      <group position={[0, 5.4, -3.4]}>
        <P c="#17324b" s={[6.2, 4.2, 0.2]} position={[0, 1.7, -0.25]} />
        {[-2.6, 2.6].map((x) => (
          <P key={x} is="rod" c="#7d8894" f="metal" s={[0.2, 5.4, 0.2]} position={[x, -2.7, -0.3]} />
        ))}
        {bar(g.solar, -2.3, '#ffd23e', lang === 'eu' ? 'Eguzkia' : lang === 'en' ? 'Sun' : 'Sol')}
        {bar(wind, -1.25, '#e8f4ff', lang === 'eu' ? 'Haizea' : lang === 'en' ? 'Wind' : 'Viento')}
        {bar(dam, -0.2, '#38a8ff', lang === 'en' ? 'Dam' : 'Presa')}
        {bar(gas, 0.75, '#ff6a4a', lang === 'eu' ? 'Gasa' : 'Gas')}
        {bar(g.need, 2.15, '#4fd06a', lang === 'eu' ? 'Behar da' : lang === 'en' ? 'Needed' : 'Hace falta')}
      </group>
      <Label text={`${hour}:00`} bg={day > 0.05 ? '#c98a12' : '#27356b'} size={0.75} position={[-3.6, 5.6, 0]} />
      <Label text={`${g.made} / ${demand(hour)} MW`} bg={g.ok ? '#2f8a4f' : over ? '#c77700' : '#b3261e'} size={0.85} position={[0, 4.6, 1]} />
      {over && <Label text={{ es: '¡Sobra!', eu: 'Sobera!', en: 'Too much!' }[lang]} bg="#c77700" size={0.5} position={[2.7, 4.6, 1]} />}
    </group>
  );
}
const scenes = [Sua, Errota, Lurruna, Dinamoa, Termikoa, Urjauzia, Nuklearra, Haizea, Eguzkia, Olatuak, Hiria];
export default function Energy(props: QuarterProps) {
  return <Machines id="zientzia" scenes={scenes} tags={eras.map((e) => e[props.lang])} {...props} />;
}

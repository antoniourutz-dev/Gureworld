import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Model } from '../../grand/Kit';
import { Leaves, type Crown } from '../../world/Nature';
import { daylight, fed, months, oakStage, sugar, sunTilt } from '../logic/natura';
import { Label, Bar, Many, Move, P, paint, useGlide, type SceneProps } from '../parts';

function Katea({ v: [g, r, f], lang }: SceneProps) {
  const ok = fed(g, r, f);
  const herd = (n: number, i: number, wide: number) => [((i + 0.5) / Math.max(1, n) - 0.5) * wide, 0, (i % 2) * 0.5 - 0.25] as [number, number, number];
  const rabbits = Math.round(r / 10),
    hungry = { es: 'pasan hambre', eu: 'gose dira', en: 'going hungry' }[lang],
    fine = { es: 'bien', eu: 'ondo', en: 'fine' }[lang];
  return (
    <group position-y={0.35}>
      {/* Three terraces: each is narrower than the one below */}
      <P c="#7a5230" s={[5.2, 0.5, 2.7]} position={[0, 0.2, 0.55]} />
      <P c="#8f9a5a" s={[3.9, 1.5, 1.9]} position={[0, 0.75, -0.35]} />
      <P c="#b5763d" s={[2.6, 2.9, 1.2]} position={[0, 1.4, -1.1]} />
      <Many
        is="cone"
        n={170}
        c="#ffffff"
        tick
        at={(i, o, c, t) => {
          const on = i < (g / 1000) * 170;
          o.position.set(-2.45 + ((i * 0.618) % 1) * 4.9, 0.62, 0.75 + ((i * 0.377) % 1) * 1);
          o.rotation.z = Math.sin(t * 1.6 + i) * 0.12;
          o.scale.set(0.09, on ? 0.45 + (i % 5) * 0.08 : 0, 0.09);
          c.set(i % 3 ? '#5fb93f' : '#93d64f');
        }}
      />
      <group position={[0, 1.5, -0.1]}>
        {Array.from({ length: 10 }, (_, i) => (
          <Move key={i} p={herd(rabbits, Math.min(i, rabbits - 1), 3.5)} s={i < rabbits ? 0.46 : 0}>
            <Model id="rabbit" />
          </Move>
        ))}
      </group>
      <group position={[0, 2.85, -1.05]}>
        {Array.from({ length: 10 }, (_, i) => (
          <Move key={i} p={herd(f, Math.min(i, f - 1), 2.3)} s={i < f ? 0.6 - f * 0.018 : 0}>
            <Model id="fox" />
          </Move>
        ))}
      </group>
      {r > 0 && <Label text={ok.rabbits ? fine : hungry} bg={ok.rabbits ? '#2f9a4f' : '#d9402f'} size={0.46} position={[2.35, 2.15, 0.6]} />}
      {f > 0 && <Label text={ok.foxes ? fine : hungry} bg={ok.foxes ? '#2f9a4f' : '#d9402f'} size={0.46} position={[1.75, 3.6, -0.3]} />}
      <Label text={`${g} kg → ${r} → ${f}`} bg="#3aa845" size={0.74} position={[0, 5, 0]} />
    </group>
  );
}
function Urtaroak({ v: [m, lat], lang }: SceneProps) {
  const tilt = useGlide(sunTilt(m), 4),
    latNow = useGlide(lat, 5),
    pin = useRef<T.Group>(null),
    globe = useRef<T.Group>(null),
    spin = useRef(0);
  const mat = useMemo(
    () =>
      new T.ShaderMaterial({
        uniforms: { s: { value: new T.Vector3(1, 0, 0) }, a: { value: 0 } },
        vertexShader: 'varying vec3 n; varying vec3 w; void main(){ n = normalize(position); w = normalize(mat3(modelMatrix) * position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform vec3 s; varying vec3 n; varying vec3 w;
          float h(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.7))) * 43758.5); }
          float v(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
          void main(){ float a = v(n * 2.6 + 3.0) * 0.65 + v(n * 7.0) * 0.35; vec3 c = mix(vec3(0.1, 0.4, 0.75), mix(vec3(0.25, 0.56, 0.22), vec3(0.8, 0.7, 0.4), smoothstep(0.55, 0.15, abs(n.y)) * v(n * 4.0)), smoothstep(0.5, 0.54, a));
            c = mix(c, vec3(0.97), smoothstep(0.88, 0.93, abs(n.y))); float l = smoothstep(-0.03, 0.06, dot(w, s)); if (abs(n.y) < 0.008) c = vec3(1.0, 0.82, 0.25);
            gl_FragColor = vec4(c * mix(0.16, 1.05, l), 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  useFrame((_, dt) => {
    spin.current += Math.min(dt, 0.05) * 0.9;
    // The sun stays at the right; the axis leans towards it in June.
    globe.current!.rotation.z = (-tilt.current * Math.PI) / 180;
    const a = (latNow.current * Math.PI) / 180;
    pin.current!.position.set(Math.cos(a) * 1.62 * Math.sin(spin.current), Math.sin(a) * 1.62, Math.cos(a) * 1.62 * Math.cos(spin.current));
  });
  const h = daylight(m, lat);
  return (
    <group position-y={0.35}>
      <P is="rod" c="#7a4a26" s={[2.4, 0.4, 2.4]} position={[-0.3, 0.2, 0]} />
      <P is="rod" c="#e8b93c" f="metal" s={[0.24, 1.3, 0.24]} position={[-0.3, 0.8, 0]} />
      <group position={[-0.3, 2.85, 0]}>
        <group ref={globe}>
          <mesh material={mat}>
            <sphereGeometry args={[1.6, 56, 40]} />
          </mesh>
          <Bar a={[0, -2.1, 0]} b={[0, 2.1, 0]} w={0.07} c="#e8b93c" f="metal" />
          <group ref={pin}>
            <P is="ball" c="#ff3f3f" f="glow" s={0.26} />
          </group>
        </group>
      </group>
      <P is="ball" c="#ffd23e" f="glow" s={0.95} position={[2.6, 2.85, 0]} />
      {[-0.55, 0, 0.55].map((y) => (
        <Bar key={y} a={[2, 2.85 + y, 0]} b={[1.55, 2.85 + y, 0]} w={0.07} c="#ffe28a" f="glow" />
      ))}
      {/* Day and night of that place, as a bar */}
      <group position={[-0.3, 5.05, 0]}>
        <P c="#1d2a55" s={[3.6, 0.36, 0.12]} />
        <Move p={[0, 0, 0.05]} s={[Math.max(0.01, h / 24), 1, 1]}>
          <P c="#ffd23e" f="glow" s={[3.6, 0.36, 0.12]} />
        </Move>
      </group>
      <Label text={`${months[m - 1][lang]} · ${h.toFixed(1).replace('.', lang === 'en' ? '.' : ',')} h ☀`} bg="#3aa845" size={0.7} position={[-0.2, 5.75, 0]} />
    </group>
  );
}
function Hostoa({ v: [l, w, a] }: SceneProps) {
  const s = sugar(l, w, a),
    leaf = useMemo(() => {
      const sh = new T.Shape();
      sh.moveTo(0, -1.9);
      sh.bezierCurveTo(1.9, -1.2, 1.7, 1, 0, 2.1);
      sh.bezierCurveTo(-1.7, 1, -1.9, -1.2, 0, -1.9);
      return new T.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 26 });
    }, []);
  const m = useMemo(() => new T.MeshStandardMaterial({ roughness: 0.4 }), []),
    glow = useGlide(s, 4);
  const lo = useMemo(() => new T.Color('#b9b04a'), []),
    hi = useMemo(() => new T.Color('#2f9f3a'), []);
  useFrame(() => void m.color.copy(lo).lerp(hi, glow.current / 10));
  const flow = (n: number, from: [number, number, number], to: [number, number, number], c: string, k: number, size = 0.17) => (
    <Many
      n={20}
      c={c}
      f="glow"
      tick
      at={(i, o, _c, t) => {
        const u = (t * 0.42 + i / 20 + k) % 1,
          wob = Math.sin(i * 9.1 + u * 4) * 0.22;
        o.position.set(from[0] + (to[0] - from[0]) * u + wob, from[1] + (to[1] - from[1]) * u + wob * 0.4, from[2] + (to[2] - from[2]) * u);
        o.scale.setScalar(i < n * 2 ? size * Math.sin(u * Math.PI) : 0);
      }}
    />
  );
  return (
    <group position-y={0.35}>
      <P is="rod" c="#b5653a" s={[2.1, 1, 2.1]} position-y={0.5} />
      <P is="rod" c="#5a3a22" s={[1.9, 0.1, 1.9]} position-y={1.02} />
      <Bar a={[0, 1, 0]} b={[0, 1.7, 0]} w={0.16} c="#4f9a35" />
      <group position={[0, 3.35, 0]} rotation-x={-0.18}>
        <mesh geometry={leaf} material={m} castShadow receiveShadow />
        <Bar a={[0, -1.9, 0.2]} b={[0, 1.9, 0.2]} w={0.07} c="#d8f0a8" />
        {[-1.1, -0.5, 0.1, 0.7].flatMap((y) => [-1, 1].map((k) => <Bar key={y + '' + k} a={[0, y, 0.2]} b={[k * (1.02 - Math.abs(y + 0.2) * 0.35), y + 0.62, 0.17]} w={0.04} c="#d8f0a8" />))}
      </group>
      {/* The sun grows with its light */}
      <Move p={[-1.9, 5, -0.3]} s={0.3 + l * 0.1}>
        <P is="ball" c="#ffd23e" f="glow" />
      </Move>
      {flow(l, [-1.8, 4.9, 0.1], [-0.2, 3.7, 0.4], '#ffe45e', 0)}
      {flow(w, [0.3, 0.9, 0.8], [0.1, 2.9, 0.5], '#4fb7ff', 0.3)}
      {flow(a, [2.7, 2.6, 0.6], [0.4, 3.2, 0.5], '#c9d2da', 0.6)}
      {/* What comes out */}
      {flow(s, [0.4, 4, 0.5], [2.1, 5.6, 0.2], '#8ff0ff', 0.2, 0.2)}
      {Array.from({ length: 10 }, (_, i) => (
        <Move key={i} p={[1.55 + (i % 4) * 0.42, 0.24 + Math.floor(i / 4) * 0.4, 1.2]} s={i < s ? 1 : 0}>
          <P is="brick" c="#ffffff" s={0.38} />
        </Move>
      ))}
      <Label text={`C₆H₁₂O₆ × ${s}`} bg="#3aa845" size={0.72} position={[0.5, 6.25, 0]} />
      <Label text="O₂" bg="#22b8e0" size={0.5} position={[2.4, 5.2, 0.2]} />
      <Label text="CO₂" bg="#6b7884" size={0.44} position={[2.6, 3.15, 0.5]} />
      <Label text="H₂O" bg="#2f7fe6" size={0.44} position={[-1.35, 1.5, 0.9]} />
    </group>
  );
}
const seasons = { spring: ['#6fae3f', '#9bd455', '#c8ec7c', '#eef7b0'], summer: ['#2f6f2d', '#4a9a38', '#76bd45', '#a8d95c'], autumn: ['#a63f1f', '#d6671f', '#f09a26', '#ffd34f'] };
function Haritza({ v, lang, open }: SceneProps) {
  // Seen from afar it is always the great oak.
  const [age, month] = open ? v : [420, 6];
  const now = useGlide(age, 2.4),
    trunk = useRef<T.Group>(null),
    canopy = useRef<T.Group>(null),
    sprout = useRef<T.Group>(null);
  // Leaves are laid out once per season; growth is only a scale.
  const bare = month === 12 || month <= 2,
    tones = month >= 10 && month <= 11 ? seasons.autumn : month <= 5 ? seasons.spring : seasons.summer;
  const list = useMemo<Crown[]>(
    () => [
      { x: 0, y: 7.6, z: 0, r: 2.9, h: 2.2, leaves: 250, tones },
      { x: -2.5, y: 6.2, z: 0.5, r: 2.1, h: 1.6, leaves: 150, tones },
      { x: 2.6, y: 6.4, z: 0.2, r: 2.2, h: 1.6, leaves: 150, tones },
      { x: 0.4, y: 6.3, z: 2.1, r: 1.8, h: 1.4, leaves: 120, tones },
    ],
    [tones],
  );
  useFrame(() => {
    const y = now.current,
      k = Math.min(1, 1 - Math.exp(-y / 95)),
      fat = 0.2 + Math.min(1, y / 420) * 0.95;
    trunk.current!.scale.set(Math.max(0.02, fat * Math.min(1, y / 40 + 0.05)), Math.max(0.02, k), Math.max(0.02, fat * Math.min(1, y / 40 + 0.05)));
    canopy.current!.scale.setScalar(Math.max(0.02, k));
    trunk.current!.visible = canopy.current!.visible = y >= 8;
    sprout.current!.visible = y < 22;
    sprout.current!.scale.setScalar(0.5 + Math.min(1, y / 20) * 1.2);
  });
  const acorns = age >= 40 && month >= 9 && month <= 11,
    old = age >= 300;
  return (
    <group position-y={0.3}>
      <P is="ball" c="#6fae48" s={[12, 1.6, 12]} position-y={-0.35} />
      <group ref={sprout} position-y={0.45}>
        <Model id="acorn" scale={0.7} rotation-z={0.9} />
        <Bar a={[0, 0.2, 0]} b={[0.05, 1.3, 0]} w={0.07} c="#7ec850" />
        {[-1, 1].map((s) => (
          <P key={s} is="ball" c="#93d64f" s={[0.7, 0.08, 0.32]} position={[s * 0.32, 1.35, 0]} rotation-z={s * 0.4} />
        ))}
      </group>
      <group ref={trunk} position-y={0.2}>
        <mesh position-y={2.9} material={paint('#6b4a2c', 'matt')} castShadow receiveShadow>
          <cylinderGeometry args={[0.95, 1.65, 5.8, 18, 6]} />
        </mesh>
        {Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2;
          return <Bar key={i} a={[Math.cos(a) * 1.2, 0.7, Math.sin(a) * 1.2]} b={[Math.cos(a) * 2.6, 0.05, Math.sin(a) * 2.6]} w={0.6} c="#5f4128" f="matt" />;
        })}
        {[[-2.4, 6.6, 0.4], [2.5, 6.7, 0.1], [0.3, 6.5, 2], [0, 8, -0.4], [-1.3, 7.6, -1], [1.4, 7.8, -0.8]].map((b, i) => (
          <Bar key={i} a={[0, 4.4, 0]} b={b as [number, number, number]} w={0.5} c="#6b4a2c" f="matt" />
        ))}
      </group>
      <group ref={canopy}>
        {!bare && <Leaves list={list} density={1} />}
      </group>
      {old && (
        <group position={[0, 3.3, 1.35]}>
          <P is="ball" c="#1e130b" s={[0.95, 1.25, 0.5]} />
          <Model id="owl" scale={0.62} position={[0, -0.5, 0.25]} />
        </group>
      )}
      {acorns && [0, 1, 2, 3, 4, 5].map((i) => <Model key={i} id="acorn" scale={0.34} position={[Math.cos(i * 1.05) * 3.4, 0.35, Math.sin(i * 1.05) * 3]} rotation-z={1.2} />)}
      {(month === 10 || month === 11) && age >= 20 && (
        <Many
          n={40}
          c="#ffffff"
          tick
          at={(i, o, c, t) => {
            const u = (t * 0.16 + i * 0.137) % 1;
            o.position.set(Math.sin(i * 2.4) * 3.4 + Math.sin(t + i) * 0.5, 0.4 + (1 - u) * 6.6 * Math.min(1, age / 120), Math.cos(i * 2.4) * 3.2);
            o.rotation.set(t * 2 + i, t + i, 0);
            o.scale.set(0.26, 0.05, 0.18);
            c.set(seasons.autumn[i % 4]);
          }}
        />
      )}
      {/* A slice of the trunk, with one ring per decade */}
      <group position={[4.6, 1.5, 3.4]} rotation={[-0.25, -0.35, 0]}>
        <Move s={0.25 + Math.min(1, age / 420) * 0.75}>
          <P is="rod" c="#6b4a2c" f="matt" s={[2.6, 0.35, 2.6]} rotation-x={Math.PI / 2} />
          <P is="rod" c="#e6bd82" s={[2.36, 0.38, 2.36]} rotation-x={Math.PI / 2} />
          {Array.from({ length: Math.min(28, Math.floor(age / 10)) }, (_, i, all = 0) => (
            <mesh key={i} position-z={0.2} material={paint('#a56c3a', 'matt')}>
              <torusGeometry args={[1.14 * Math.sqrt((i + 1 + all * 0) / Math.max(1, Math.min(28, Math.floor(age / 10)))), 0.012 + (i % 4) * 0.006, 5, 48]} />
            </mesh>
          ))}
        </Move>
      </group>
      <Label text={`${age} · ${oakStage(age)[lang]}`} bg="#3aa845" size={0.95} position={[0, 10.9, 0]} />
    </group>
  );
}
export default [Katea, Urtaroak, Hostoa, Haritza];

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Model } from '../../grand/Kit';
import { AudioManager } from '../../systems/AudioManager';
import { animals, cities, clockLine, localHour, spotLine, tense, times, train } from '../logic/english';
import { Label, Bar, Many, Move, P, paint, Plate, useChange, useGlide, type SceneProps, type V3 } from '../parts';

const boxAt: V3 = [0.2, 0, 0.1];
const places: V3[] = [
  [0.2, 0.42, 0.1],
  [0.2, 1.42, 0.1],
  [-1.85, 0.12, 0.1],
  [0.2, 0.9, -1.35],
  [0.2, 0.12, 1.6],
  [-0.72, 0.12, 0.75],
  [1.32, 0.12, 0.35],
];
function Where({ v: [a, s] }: SceneProps) {
  return (
    <group position-y={0.35}>
      <P is="rod" c="#cfe3b0" s={[5.6, 0.14, 5.6]} position-y={0.03} />
      {/* An open box: five sides */}
      <group position={boxAt}>
        <P c="#c48b4e" s={[1.5, 0.12, 1.4]} position-y={0.16} />
        <P c="#d79c5c" s={[0.1, 1.2, 1.4]} position={[-0.7, 0.7, 0]} />
        <P c="#d79c5c" s={[0.1, 1.2, 1.4]} position={[0.7, 0.7, 0]} />
        <P c="#c48b4e" s={[1.5, 1.2, 0.1]} position={[0, 0.7, -0.65]} />
        <P c="#dba566" s={[1.5, s === 0 ? 0.5 : 1.2, 0.1]} position={[0, s === 0 ? 0.35 : 0.7, 0.65]} />
        <Move s={s === 1 ? 1 : 0}>
          <P c="#e2b273" s={[1.62, 0.12, 1.52]} position-y={1.34} />
        </Move>
      </group>
      <group position={[-1.85, 0, 0.1]}>
        <P c="#a56c3a" s={[1.6, 0.14, 1.4]} position-y={1.42} />
        {[[-0.65, -0.55], [0.65, -0.55], [-0.65, 0.55], [0.65, 0.55]].map(([x, z], i) => (
          <P key={i} c="#7a4a26" s={[0.13, 1.35, 0.13]} position={[x, 0.7, z]} />
        ))}
      </group>
      <Model id="zuhaitz" position={[2.1, 0.08, 0.1]} scale={0.72} />
      <Move p={places[s]} k={7}>
        {animals.map((id, i) => (
          <Move key={id} s={i === a ? 0.86 : 0} k={10}>
            <Model id={id} />
          </Move>
        ))}
      </Move>
      <Label text={spotLine(a, s)} bg="#d9402f" size={0.62} position={[0, 4.6, 0]} />
    </group>
  );
}
const wagons = ['#d9402f', '#2f7fe6', '#33a34c', '#e08a00'];
function Train({ v: [s, k] }: SceneProps) {
  const w = train(s, k),
    root = useRef<T.Group>(null),
    kick = useRef(0),
    wheels = useRef<T.Group>(null);
  useChange([s, k], () => {
    kick.current = 1;
    AudioManager.playPianoNote(740, 0.35, 0.2, 'crystal');
    AudioManager.playPianoNote(988, 0.5, 0.2, 'crystal', 0.12);
  });
  useFrame(({ clock }, dt) => {
    kick.current *= Math.exp(-Math.min(dt, 0.05) * 3.4);
    root.current!.position.x = 0.1 - kick.current * 2.6;
    root.current!.position.y = Math.abs(Math.sin(clock.elapsedTime * 9)) * 0.03;
  });
  const wide = w.map((x) => 0.55 + x.length * 0.125),
    sum = wide.reduce((a, b) => a + b, 0) + (w.length - 1) * 0.12,
    scale = Math.min(1, 4.3 / (sum + 1.1));
  let at = -sum / 2 - 0.45;
  return (
    <group position-y={0.35}>
      {[-0.42, 0.42].map((z) => (
        <P key={z} c="#8b98a3" f="metal" s={[5.7, 0.08, 0.1]} position={[0, 0.16, 0.6 + z]} />
      ))}
      {Array.from({ length: 11 }, (_, i) => (
        <P key={i} c="#7a4a26" s={[0.2, 0.08, 1.3]} position={[-2.6 + i * 0.52, 0.1, 0.6]} />
      ))}
      {/* Station behind */}
      <P c="#fbf2e0" s={[4.4, 2.5, 1]} position={[0, 1.3, -1.5]} />
      <P c="#d9402f" s={[4.9, 0.25, 1.9]} position={[0, 2.75, -1.2]} rotation-x={0.16} />
      {[-1.4, 0, 1.4].map((x) => (
        <P key={x} c="#5db3d9" s={[0.8, 1, 0.1]} position={[x, 1.45, -0.98]} />
      ))}
      <Label text="Station" bg="#17324b" size={0.5} position={[0, 3.35, -0.7]} />
      <group ref={root} position-z={0.6}>
        <group scale={scale}>
          {w.map((x, i) => {
            const mid = at + wide[i] / 2;
            at += wide[i] + 0.12;
            return (
              <group key={i + x} position={[mid, 0, 0]}>
                <P c={wagons[i]} s={[wide[i], 0.95, 0.9]} position-y={0.92} />
                <Plate text={x} w={wide[i] * 0.94} h={0.62} bg="#fffaf0" fg="#17324b" position={[0, 0.95, 0.47]} />
                <group ref={i ? undefined : wheels}>
                  {[-0.3, 0.3].map((q) => (
                    <P key={q} is="rod" c="#2b3440" s={[0.36, 1, 0.36]} rotation-x={Math.PI / 2} position={[q * wide[i], 0.36, 0]} />
                  ))}
                </group>
              </group>
            );
          })}
          <group position={[at + 0.5, 0, 0]}>
            <P is="rod" c="#2b3440" s={[0.8, 1.05, 0.8]} rotation-z={Math.PI / 2} position-y={0.95} />
            <P is="rod" c="#2b3440" s={[0.24, 0.7, 0.24]} position={[0.22, 1.55, 0]} />
            <P is="ball" c="#ffd23e" f="glow" s={0.3} position={[0.56, 0.95, 0]} />
            {[-0.28, 0.28].map((q) => (
              <P key={q} is="rod" c="#d9402f" s={[0.44, 1, 0.44]} rotation-x={Math.PI / 2} position={[q, 0.38, 0]} />
            ))}
          </group>
        </group>
      </group>
      <Label text={w.join(' ')} bg="#d9402f" size={0.72} position={[0, 4.6, 0]} />
    </group>
  );
}
function Tenses({ v: [t, v] }: SceneProps) {
  const hand = useRef<T.Group>(null),
    a = useGlide([0.95, 0, 0, -0.95][t], 6),
    spin = useRef(0),
    actor = useRef<T.Group>(null);
  useFrame(({ clock }, dt) => {
    spin.current += Math.min(dt, 0.05);
    // Every day keeps turning round and round.
    hand.current!.rotation.z = t === 2 ? -spin.current * 1.7 : a.current;
    const s = clock.elapsedTime,
      g = actor.current!;
    g.position.y = v === 3 ? 0.5 + Math.sin(s * 2) * 0.2 : Math.abs(Math.sin(s * (v === 2 ? 6 : 4))) * (v === 1 ? 0.04 : 0.2);
    g.rotation.z = v === 3 ? Math.sin(s * 1.4) * 0.15 : 0;
  });
  const zone = ['#7f8fc9', '#33a34c', '#e08a00', '#c76bd6'];
  return (
    <group position-y={0.35}>
      <group position={[0, 2.95, -0.5]}>
        <P is="rod" c="#7a4a26" s={[4.6, 0.3, 4.6]} rotation-x={Math.PI / 2} position-z={-0.16} />
        <P is="rod" c="#fffaf0" s={[4.25, 0.32, 4.25]} rotation-x={Math.PI / 2} position-z={-0.14} />
        <mesh position-z={0.04}>
          <ringGeometry args={[1.35, 2.02, 60, 1, Math.PI / 2 + 0.35, 1.2]} />
          <meshStandardMaterial color={zone[0]} />
        </mesh>
        <mesh position-z={0.04}>
          <ringGeometry args={[1.35, 2.02, 30, 1, Math.PI / 2 - 0.3, 0.6]} />
          <meshStandardMaterial color={zone[1]} />
        </mesh>
        <mesh position-z={0.04}>
          <ringGeometry args={[1.35, 2.02, 60, 1, Math.PI / 2 - 1.55, 1.2]} />
          <meshStandardMaterial color={zone[3]} />
        </mesh>
        <Plate text="past" w={0.85} h={0.34} bg="none" position={[-1.38, 0.98, 0.06]} rotation-z={0.95} />
        <Plate text="now" w={0.7} h={0.32} bg="none" position={[0, 1.68, 0.06]} />
        <Plate text="future" w={0.9} h={0.34} bg="none" position={[1.38, 0.98, 0.06]} rotation-z={-0.95} />
        <group ref={hand} position-z={0.14}>
          <P c={zone[t]} s={[0.16, 1.75, 0.08]} position-y={0.8} />
          <P is="cone" c={zone[t]} s={[0.4, 0.42, 0.12]} position-y={1.78} />
        </group>
        <P is="ball" c="#17324b" s={0.4} position-z={0.15} />
      </group>
      <group position={[0, 0.3, 1.3]} scale={0.7}>
        <group ref={actor}>
          <P is="ball" c="#2f7fe6" s={[0.85, 1.1, 0.7]} position-y={0.6} />
          <P is="ball" c="#ffd2ac" s={0.78} position-y={1.45} />
          <P is="ball" c="#8a5a2c" s={[0.82, 0.5, 0.8]} position={[0, 1.65, -0.06]} />
          {[[0, 'pilota'], [1, 'sagar'], [2, 'boat'], [3, 'plane']].map(([i, id]) => (
            <Move key={id} p={i === 3 ? [0, 0, -0.3] : [i === 2 ? 1.5 : 0.75, i === 2 ? 0 : 0.7, 0.35]} s={i === v ? (i === 2 ? 0.55 : i === 3 ? 1.7 : 0.55) : 0} k={9}>
              <Model id={id as 'pilota'} color={i === 1 ? '#e2403a' : undefined} />
            </Move>
          ))}
        </group>
      </group>
      <Label text={tense(t, v)} bg={zone[t]} size={0.62} position={[0, 5.85, 0]} />
      <Label text={times[t]} bg="#17324b" size={0.44} position={[0, 0.45, 2.55]} />
    </group>
  );
}
function Globe({ v: [utc, city], open }: SceneProps) {
  const c = cities[city],
    turn = useGlide((-c.lon * Math.PI) / 180, 2.6),
    sun = useGlide((utc - 12) * -15, 4),
    globe = useRef<T.Group>(null),
    mat = useMemo(
      () =>
        new T.ShaderMaterial({
          uniforms: { s: { value: new T.Vector3(1, 0, 0) }, t: { value: 0 } },
          vertexShader: 'varying vec3 n; void main(){ n = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          // Real coastlines are drawn from a handful of soft ellipses: enough to recognise each continent.
          fragmentShader: `uniform vec3 s; uniform float t; varying vec3 n;
            float h(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.7))) * 43758.5); }
            float v(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
            float e(vec2 g, vec2 c, vec2 r, float a){ vec2 d = g - c; d.x = mod(d.x + 180.0, 360.0) - 180.0; d = mat2(cos(a), -sin(a), sin(a), cos(a)) * d; return 1.0 - length(d / r); }
            void main(){ float lat = degrees(asin(n.y)), lon = degrees(atan(n.x, n.z)); vec2 g = vec2(lon, lat); float w = (v(n * 9.0) - 0.5) * 0.45 + (v(n * 22.0) - 0.5) * 0.2; float l = -1.0;
              l = max(l, e(g, vec2(-100, 47), vec2(33, 20), 0.12)); l = max(l, e(g, vec2(-112, 62), vec2(42, 10), 0.0)); l = max(l, e(g, vec2(-101, 25), vec2(9, 13), -0.6)); l = max(l, e(g, vec2(-42, 73), vec2(20, 10), 0.0));
              l = max(l, e(g, vec2(-60, -8), vec2(20, 18), 0.0)); l = max(l, e(g, vec2(-66, -34), vec2(8, 21), 0.12));
              l = max(l, e(g, vec2(8, 18), vec2(25, 16), 0.0)); l = max(l, e(g, vec2(24, -10), vec2(16, 25), 0.0)); l = max(l, e(g, vec2(42, 8), vec2(9, 8), 0.0)); l = max(l, e(g, vec2(47, -19), vec2(3, 7), 0.2));
              l = max(l, e(g, vec2(14, 50), vec2(18, 9), 0.1)); l = max(l, e(g, vec2(-4, 40.5), vec2(6, 5), 0.0)); l = max(l, e(g, vec2(-2, 54), vec2(3.5, 6), 0.3)); l = max(l, e(g, vec2(16, 63), vec2(10, 9), -0.7));
              l = max(l, e(g, vec2(88, 56), vec2(62, 19), 0.0)); l = max(l, e(g, vec2(100, 35), vec2(26, 15), 0.0)); l = max(l, e(g, vec2(46, 25), vec2(12, 10), 0.5)); l = max(l, e(g, vec2(78, 20), vec2(8, 13), 0.0)); l = max(l, e(g, vec2(103, 15), vec2(6, 12), 0.0)); l = max(l, e(g, vec2(138, 37), vec2(3.5, 8), -0.6)); l = max(l, e(g, vec2(113, 0), vec2(14, 5), 0.0)); l = max(l, e(g, vec2(142, -5), vec2(9, 4), 0.2));
              l = max(l, e(g, vec2(134, -25), vec2(20, 13), 0.0)); l = max(l, e(g, vec2(172, -42), vec2(3, 6), -0.6));
              float land = smoothstep(0.0, 0.05, l + w * 0.6); float ice = smoothstep(68.0, 74.0, -lat + w * 14.0) + smoothstep(78.0, 83.0, lat + w * 10.0);
              vec3 c = mix(vec3(0.05, 0.3, 0.62), vec3(0.09, 0.42, 0.72), v(n * 5.0)); vec3 soil = mix(vec3(0.22, 0.52, 0.2), vec3(0.82, 0.68, 0.38), smoothstep(26.0, 14.0, abs(abs(lat) - 24.0)) * 0.9 * smoothstep(0.25, 0.6, v(n * 3.0 + 2.0)));
              c = mix(c, soil, land); c = mix(c, vec3(0.96), clamp(ice, 0.0, 1.0)); float cl = smoothstep(0.56, 0.78, v(n * 3.4 + vec3(t * 0.03, 0.0, t * 0.02)) * 0.6 + v(n * 8.0 - t * 0.02) * 0.4); c = mix(c, vec3(1.0), cl * 0.55);
              float d = dot(n, normalize(s)), day = smoothstep(-0.07, 0.1, d); vec3 night = c * 0.07 + vec3(0.01, 0.02, 0.05) + land * step(0.8, h(floor(n * 46.0))) * vec3(1.0, 0.72, 0.3) * 0.9;
              gl_FragColor = vec4(mix(night, c, day) + vec3(1.0, 0.5, 0.2) * smoothstep(0.12, 0.0, abs(d)) * 0.12, 1.0);
              #include <colorspace_fragment>
            }`,
        }),
      [],
    );
  const on = (lat: number, lon: number, r: number): V3 => {
    const a = (lat * Math.PI) / 180,
      b = (lon * Math.PI) / 180;
    return [Math.cos(a) * Math.sin(b) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(b) * r];
  };
  useFrame(({ clock }) => {
    globe.current!.rotation.y = turn.current;
    mat.uniforms.t.value = clock.elapsedTime;
    const b = (sun.current * Math.PI) / 180;
    mat.uniforms.s.value.set(Math.sin(b), 0.12, Math.cos(b));
  });
  const h = localHour(utc, city);
  return (
    <group position-y={0.3}>
      <P is="rod" c="#7a4a26" s={[7, 0.6, 7]} position-y={0.25} />
      <P is="rod" c="#e8b93c" f="metal" s={[5.4, 0.7, 5.4]} position-y={0.3} />
      <Bar a={[0, 0.5, 0]} b={[0, 1.6, 0]} w={0.8} c="#7a4a26" />
      <mesh position-y={6} material={paint('#e8b93c', 'metal')} rotation-y={Math.PI / 2 - 0.5}>
        <torusGeometry args={[5, 0.16, 12, 100, Math.PI]} />
      </mesh>
      <group position-y={5.9}>
        <group rotation-x={(c.lat * Math.PI) / 260}>
          <group ref={globe}>
            <mesh material={mat}>
              <sphereGeometry args={[4.3, 72, 48]} />
            </mesh>
            {cities.map((x, i) => (
              <group key={x.name} position={on(x.lat, x.lon, 4.34)}>
                <P is="ball" c={i === city ? '#ff3f3f' : '#ffd23e'} f="glow" s={i === city ? 0.46 : 0.22} />
              </group>
            ))}
          </group>
        </group>
        <mesh>
          <sphereGeometry args={[4.62, 48, 32]} />
          <meshBasicMaterial color="#8fdcff" transparent opacity={0.1} side={T.BackSide} depthWrite={false} />
        </mesh>
      </group>
      <Many
        n={14}
        c="#ffffff"
        tick
        at={(i, o, _c, t) => {
          const a = i * 0.45 + t * 0.1;
          o.position.set(Math.cos(a) * 5.6, 5.4 + Math.sin(i * 1.9) * 2.2, Math.sin(a) * 5.6);
          o.scale.set(0.9, 0.3, 0.45);
        }}
      />
      {open && <Label text={clockLine(utc, city)} bg={h >= 7 && h < 20 ? '#e08a00' : '#2a3676'} size={0.9} position={[0, 11.3, 0]} />}
    </group>
  );
}
export default [Where, Train, Tenses, Globe];

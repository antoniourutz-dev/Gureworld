import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { AudioManager } from '../../systems/AudioManager';
import { charge, elementNames, elements, moonName, rocketHeight, year } from '../logic/zientzia';
import { Label, Bar, Many, Move, P, paint, useChange, useGlide, type SceneProps } from '../parts';

/** A moon that is half lit, whatever the lamps of the scene do. */
function moonMaterial() {
  return new T.ShaderMaterial({
    uniforms: { sun: { value: new T.Vector3(1, 0, 0) }, earth: { value: 0 } },
    vertexShader: 'varying vec3 n; varying vec3 q; void main(){ n = normalize(position); q = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 sun; uniform float earth; varying vec3 n; varying vec3 q;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.7))) * 43758.5); }
      float v(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ float a = v(n * 3.2) * 0.6 + v(n * 9.0) * 0.3 + v(n * 21.0) * 0.1; vec3 c;
        if (earth > 0.5) { float sea = smoothstep(0.47, 0.51, a); c = mix(vec3(0.08, 0.32, 0.66), mix(vec3(0.2, 0.5, 0.2), vec3(0.72, 0.62, 0.36), v(n * 5.0)), sea); c = mix(c, vec3(1.0), smoothstep(0.58, 0.75, v(n * 4.0 + 9.0)) * 0.75); }
        else c = mix(vec3(0.5, 0.52, 0.56), vec3(0.97, 0.96, 0.91), smoothstep(0.32, 0.62, a));
        float l = smoothstep(-0.07, 0.12, dot(n, normalize(sun))); gl_FragColor = vec4(c * (0.05 + l * 1.02), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
function Ilargia({ v: [day], lang }: SceneProps) {
  const ang = useGlide((day / 29.5) * Math.PI * 2, 5),
    moon = useMemo(moonMaterial, []),
    big = useMemo(moonMaterial, []),
    earth = useMemo(() => {
      const m = moonMaterial();
      m.uniforms.earth.value = 1;
      return m;
    }, []);
  useEffect(() => () => [moon, big, earth].forEach((m) => m.dispose()), [moon, big, earth]);
  const small = useRef<T.Mesh>(null),
    globe = useRef<T.Mesh>(null);
  useFrame((_, dt) => {
    const a = ang.current;
    // The sun is far to the right. New moon: between the sun and us.
    small.current!.position.set(Math.cos(a) * 1.55, 0, -Math.sin(a) * 1.55);
    moon.uniforms.sun.value.set(1, 0, 0);
    globe.current!.rotation.y += Math.min(dt, 0.05) * 0.4;
    earth.uniforms.sun.value.set(Math.cos(globe.current!.rotation.y), 0, Math.sin(globe.current!.rotation.y));
    // Seen from the ground: the light comes from behind at new moon and from our back at full moon.
    big.uniforms.sun.value.set(Math.sin(a), 0, -Math.cos(a));
  });
  return (
    <group position-y={0.35}>
      <group position={[0, 0.75, 0.75]} rotation-x={0.42}>
        <mesh rotation-x={Math.PI / 2} material={paint('#22b8e0', 'glow')}>
          <torusGeometry args={[1.55, 0.02, 8, 90]} />
        </mesh>
        <mesh ref={globe} material={earth}>
          <sphereGeometry args={[0.48, 40, 28]} />
        </mesh>
        <mesh ref={small} material={moon}>
          <sphereGeometry args={[0.24, 32, 22]} />
        </mesh>
        <P is="ball" c="#ffd23e" f="glow" s={0.9} position={[2.75, 0, 0]} />
        {[-0.3, 0, 0.3].map((z) => (
          <Bar key={z} a={[2.2, 0, z]} b={[1.85, 0, z]} w={0.045} c="#ffe28a" f="glow" />
        ))}
      </group>
      {/* What we see from here */}
      <group position={[-0.2, 3.7, -0.6]}>
        <P is="rod" c="#e8b93c" f="metal" s={[3.5, 0.24, 3.5]} rotation-x={Math.PI / 2} position-z={-0.35} />
        <P is="rod" c="#0b1330" f="matt" s={[3.25, 0.26, 3.25]} rotation-x={Math.PI / 2} position-z={-0.32} />
        <mesh material={big}>
          <sphereGeometry args={[1.32, 56, 40]} />
        </mesh>
      </group>
      <Label text={moonName(day)[lang]} bg="#22b8e0" size={0.72} position={[0, 5.85, 0]} />
    </group>
  );
}
function Atomoa({ v: [p, n, e], lang }: SceneProps) {
  const cloud = useRef<T.Group>(null);
  const inner = Math.min(2, e),
    outer = e - inner;
  const at = (i: number, total: number) => {
    const y = 1 - (2 * (i + 0.5)) / total,
      r = Math.sqrt(1 - y * y),
      a = i * 2.39996,
      s = 0.27 * Math.cbrt(total) * (total < 3 ? 0.7 : 1);
    return [Math.cos(a) * r * s, y * s, Math.sin(a) * r * s] as [number, number, number];
  };
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    cloud.current!.children.forEach((g, i) => {
      const first = i < inner,
        k = first ? i / inner : (i - inner) / Math.max(1, outer),
        r = first ? 1.35 : 2.05,
        a = t * (first ? 1.7 : 1.1) + k * Math.PI * 2;
      g.position.set(Math.cos(a) * r, Math.sin(a) * r * (first ? 0.42 : -0.34), Math.sin(a) * r);
    });
  });
  const c = charge(p, e),
    total = p + n;
  return (
    <group position-y={0.35}>
      <P is="cone" c="#33486c" f="metal" s={[2.6, 0.7, 2.6]} position-y={0.35} />
      <P is="ball" c="#22b8e0" f="glow" s={0.35} position-y={0.78} />
      <group position-y={2.95}>
        {[...Array(p + n)].map((_, i) => {
          // Alternate the two kinds while both last.
          const proton = i < 2 * Math.min(p, n) ? i % 2 === 0 : p > n;
          return (
            <Move key={i} p={at(i, total)} from={[0, 2, 0]}>
              <P is="ball" c={proton ? '#e8412f' : '#8b98a8'} s={0.52} />
            </Move>
          );
        })}
        {[1.35, 2.05].map(
          (r, i) =>
            (i === 0 ? inner : outer) > 0 && (
              <mesh key={r} rotation-x={Math.PI / 2 + (i ? 0.33 : -0.4)} material={paint('#7fd8f5', 'glow')}>
                <torusGeometry args={[r, 0.012, 6, 90]} />
              </mesh>
            ),
        )}
        <group ref={cloud}>
          {[...Array(e)].map((_, i) => (
            <group key={i}>
              <P is="ball" c="#38d6ff" f="glow" s={0.27} />
            </group>
          ))}
        </group>
      </group>
      <group position={[-1.7, 5.4, -0.4]}>
        <P c="#fffaf0" s={[1.3, 1.3, 0.12]} />
        <Label text={elements[p] + c} bg="#fffaf0" fg="#17324b" size={0.95} position-z={0.2} />
      </group>
      <Label text={elementNames[p][lang] + (n !== p && p > 1 ? '-' + total : '')} bg="#22b8e0" size={0.7} position={[0.75, 5.4, 0]} />
      {c && <Label text="ion" bg="#e8412f" size={0.5} position={[2.2, 4.7, 0]} />}
    </group>
  );
}
function Orbitak({ v: [a, m], lang }: SceneProps) {
  const r = useGlide(0.62 + a * 0.36, 4),
    size = useGlide(0.62 + m * 0.075, 4),
    y = year(a, m),
    phase = useRef(0),
    planet = useRef<T.Group>(null),
    star = useRef<T.Group>(null),
    ring = useRef<T.Mesh>(null),
    trail = useRef<[number, number][]>([]);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    phase.current += (dt * Math.PI * 2) / Math.max(0.5, y * 2.4);
    const x = Math.cos(phase.current) * r.current,
      z = Math.sin(phase.current) * r.current;
    planet.current!.position.set(x, 0, z);
    planet.current!.rotation.y += dt * 2;
    star.current!.scale.setScalar(size.current);
    ring.current!.scale.setScalar(r.current);
    trail.current.unshift([x, z]);
    trail.current.length = Math.min(trail.current.length, 46);
  });
  const heat = m < 2 ? '#ffc53d' : m < 4 ? '#ffe9a0' : m < 6 ? '#e6f0ff' : '#9cc4ff';
  return (
    <group position-y={0.35}>
      <P is="rod" c="#1d2a4c" s={[5.4, 0.3, 5.4]} position-y={0.12} />
      <group position={[0, 1.75, 0]} rotation-x={0.62}>
        <group ref={star}>
          <P is="ball" c={heat} f="glow" />
          <mesh>
            <sphereGeometry args={[0.66, 28, 20]} />
            <meshBasicMaterial color={heat} transparent opacity={0.22} depthWrite={false} />
          </mesh>
        </group>
        <mesh ref={ring} rotation-x={Math.PI / 2}>
          <ringGeometry args={[0.992, 1.008, 120]} />
          <meshBasicMaterial color="#6fd8ff" side={T.DoubleSide} />
        </mesh>
        <Many
          n={46}
          c="#6fd8ff"
          f="flat"
          tick
          at={(i, o) => {
            const q = trail.current[i];
            if (q) o.position.set(q[0], 0, q[1]);
            o.scale.setScalar(q ? 0.13 * (1 - i / 46) : 0);
          }}
        />
        <group ref={planet}>
          <P is="ball" c="#2f8fd6" s={0.4} />
          <P is="ball" c="#4fae5a" s={[0.3, 0.2, 0.3]} position={[0.08, 0.1, 0.06]} />
        </group>
      </group>
      <Label text={`${{ es: 'Su año', eu: 'Haren urtea', en: 'Its year' }[lang]}: ${y.toFixed(y < 10 ? 2 : 1).replace(/[.,]?0+$/, '').replace('.', lang === 'en' ? '.' : ',')}`} bg="#22b8e0" size={0.72} position={[0, 4.9, 0]} />
    </group>
  );
}
/** Counts, burns, climbs past the marks of the sky and comes back. */
function Suziria({ v: [fuel, load], run, lang, open }: SceneProps) {
  const h = rocketHeight(fuel, load),
    ship = useRef<T.Group>(null),
    flame = useRef<T.Group>(null),
    since = useRef(99),
    needle = useRef<T.Group>(null),
    text = useRef(0);
  useChange([run], () => {
    since.current = 0;
    AudioManager.playPianoNote(65, 2.6, 0.5, 'txalaparta');
    [0, 1, 2, 3, 4].forEach((i) => AudioManager.playPianoNote(70 + i * 22, 0.9, 0.3, 'txalaparta', i * 0.18));
  });
  // The tower is a ruler: its height stands for 1000 km, stretched near the ground.
  const mark = (km: number) => 1.3 + 7.6 * Math.sqrt(Math.min(1, km / 1000));
  useFrame(({ clock }, raw) => {
    since.current += Math.min(raw, 0.05);
    const s = since.current,
      up = Math.min(1, Math.max(0, (s - 0.5) / 3)),
      down = Math.min(1, Math.max(0, (s - 5.8) / 1.2)),
      k = 1 - (1 - up) ** 2.2,
      top = mark(h) - 1.3;
    const y = top * k * (1 - down);
    ship.current!.position.set(Math.sin(clock.elapsedTime * 60) * (s < 0.5 ? 0.05 : 0), y, 0);
    const burn = s < 0.5 ? s * 2 : up < 0.75 ? 1 : 0;
    flame.current!.visible = burn > 0.02;
    flame.current!.scale.set(1, burn * (0.85 + Math.sin(clock.elapsedTime * 47) * 0.15) * (0.6 + fuel * 0.08), 1);
    needle.current!.position.y = 1.3 + y;
    text.current = y;
  });
  return (
    <group position-y={0.3}>
      <P is="rod" c="#51607a" s={[8, 0.5, 8]} position-y={0.2} />
      <P is="rod" c="#e8b93c" s={[5, 0.54, 5]} position-y={0.2} />
      <P is="rod" c="#33405a" s={[4.6, 0.58, 4.6]} position-y={0.2} />
      {/* The ruler */}
      <group position={[-3.1, 0, -0.6]}>
        {[-0.5, 0.5].map((x) => (
          <P key={x} c="#d9402f" s={[0.18, 9.6, 0.18]} position={[x, 5, 0]} />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <Bar key={i} a={[-0.5, 0.6 + i * 0.86, 0]} b={[0.5, 1.4 + i * 0.86, 0]} w={0.09} c="#ff7a5c" />
        ))}
        {[
          [100, { es: 'Aquí empieza el espacio · 100 km', eu: 'Hemen hasten da espazioa · 100 km', en: 'Space starts here · 100 km' }[lang]],
          [420, { es: 'Estación Espacial · 420 km', eu: 'Espazio Estazioa · 420 km', en: 'Space Station · 420 km' }[lang]],
          [1000, '1000 km'],
        ].map(([km, name]) => (
          <group key={km} position-y={mark(km as number)}>
            <P c="#ffd23e" f="glow" s={[1.6, 0.07, 0.24]} />
            {open && <Label text={name as string} bg="#17324b" size={0.46} position={[-0.2, 0.38, 0.3]} />}
          </group>
        ))}
        <group ref={needle}>
          <P is="cone" c="#6fd8ff" f="glow" s={[0.4, 0.6, 0.4]} rotation-z={Math.PI / 2} position={[0.95, 0, 0]} />
        </group>
      </group>
      <group ref={ship}>
        <group position-y={1.3}>
          <P is="rod" c="#f4f7fa" s={[1.5, 3.2, 1.5]} position-y={1.6} />
          {/* Tank gauge */}
          <P c="#22304c" s={[0.42, 2.5, 0.12]} position={[0, 1.5, 0.74]} />
          <Move p={[0, 0.3 + (fuel / 10) * 1.2, 0.8]} s={[1, Math.max(0.01, fuel / 10), 1]}>
            <P c="#ff9a1f" f="glow" s={[0.3, 2.4, 0.08]} />
          </Move>
          <P is="rod" c="#22b8e0" s={[1.54, 0.18, 1.54]} position-y={3.1} />
          {/* The load: one box for each tonne */}
          <P is="rod" c="#dfe6ee" s={[1.5, 1.2, 1.5]} position-y={3.8} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Move key={i} p={[-0.32 + (i % 3) * 0.32, 3.62 + Math.floor(i / 3) * 0.36, 0.74]} s={i < load ? 1 : 0}>
              <P c="#d9a566" s={0.28} />
            </Move>
          ))}
          <P is="cone" c="#e8412f" s={[1.5, 1.6, 1.5]} position-y={5.2} />
          {[0, 1, 2, 3].map((i) => (
            <group key={i} rotation-y={(i * Math.PI) / 2 + 0.78}>
              <P c="#e8412f" s={[0.12, 1.3, 0.9]} position={[0, 0.4, 1]} rotation-x={-0.35} />
            </group>
          ))}
          <P is="cone" c="#51607a" f="metal" s={[1.1, 0.7, 1.1]} position-y={-0.2} />
          <group ref={flame} position-y={-0.5}>
            <P is="cone" c="#ff7a1c" f="glow" s={[1, 3, 1]} rotation-x={Math.PI} position-y={-1.4} />
            <P is="cone" c="#ffe66b" f="glow" s={[0.55, 2, 0.55]} rotation-x={Math.PI} position-y={-0.95} />
          </group>
        </group>
      </group>
      {/* Smoke rolls over the pad */}
      <Many
        n={36}
        c="#f0f3f7"
        tick
        at={(i, o) => {
          const s = since.current - (i % 9) * 0.12,
            a = i * 2.4,
            k = Math.max(0, Math.min(1, s / 2.6));
          o.position.set(Math.cos(a) * (0.8 + k * 3.4), 0.7 + k * 1.2 + (i % 3) * 0.3, Math.sin(a) * (0.8 + k * 3.4));
          o.scale.setScalar(s <= 0 || k >= 1 ? 0 : Math.sin(k * Math.PI) * (1.1 + (i % 4) * 0.35));
        }}
      />
      {run > 0 && open && <Label key={run} text={`${Math.round(h)} km`} bg="#22b8e0" size={1} position={[3.2, 8.6, 0]} />}
    </group>
  );
}
export default [Ilargia, Atomoa, Orbitak, Suziria];

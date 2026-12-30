import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Built, cyl, hoop, mat, once, Parts, PI, rbox, turned, type P3, type Palette } from './Kit';

export const brassy = once((): Palette => ({ brass: mat('metal', '#e0ab46'), steel: mat('metal', '#8fa0ac'), copper: mat('metal', '#c86b3c'), stone: mat('plaster', '#c9bda6'), wood: mat('wood', '#7c4c2c'), white: mat('gloss', '#fbf3df'), dark: mat('plain', '#1c2734') }));
/** A toothed wheel with spokes. */
export function gear(p: Parts<string>, m: string, r: number, teeth: number, thick: number, at: P3 = [0, 0, 0], spokes = 5) {
  const s = new T.Shape(),
    n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * PI * 2,
      q = i % 4 === 1 || i % 4 === 2 ? r : r * (1 - 1.7 / teeth);
    if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    else s.moveTo(Math.cos(a) * q, Math.sin(a) * q);
  }
  for (let k = 0; k < spokes; k++) {
    const a0 = (k / spokes) * PI * 2 + 0.16,
      a1 = ((k + 1) / spokes) * PI * 2 - 0.16,
      h = new T.Path();
    h.absarc(0, 0, r * 0.76, a0, a1, false);
    h.absarc(0, 0, r * 0.3, a1 - 0.1, a0 + 0.1, true);
    h.closePath();
    s.holes.push(h);
  }
  p.add(m, new T.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelSize: r * 0.012, bevelThickness: r * 0.012, bevelSegments: 2, curveSegments: 10 }), [at[0], at[1], at[2] - thick / 2]);
  return p.add(m, cyl(r * 0.14, thick * 2.2, r * 0.14, 20), at, [PI / 2, 0, 0]);
}
/** The time tunnel seen from outside: light running inwards along a spiral of hours. */
export const swirl = (a: string, b: string) =>
  new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    uniforms: { t: { value: 0 }, on: { value: 1 }, a: { value: new T.Color(a) }, b: { value: new T.Color(b) } },
    vertexShader: 'varying vec2 p; void main(){ p = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float t, on; uniform vec3 a, b; varying vec2 p;
      float h(vec2 q){ q = fract(q * vec2(123.3, 345.4)); q += dot(q, q + 34.3); return fract(q.x * q.y); }
      void main(){ float r = length(p); if (r > 1.0) discard; float an = atan(p.y, p.x), d = log(r + 0.03);
        float s = sin(an * 3.0 + d * 7.0 + t * 1.9) * 0.5 + 0.5, u = sin(an * 12.0 - d * 9.0 - t * 1.2) * 0.5 + 0.5;
        float ring = smoothstep(0.86, 1.0, sin(d * 13.0 + t * 3.2) * 0.5 + 0.5) * step(0.35, fract(an / 6.28318 * 12.0 + 0.5));
        vec2 c = vec2(floor(an * 9.0), floor(d * 9.0 + t * 2.0)); float spark = step(0.95, h(c)) * 0.8;
        vec3 k = mix(a, b, s * 0.7 + u * 0.15) * (0.45 + s * 0.6) + vec3(1.0, 0.93, 0.7) * (ring * 0.5 + spark * 0.5) + vec3(1.0, 0.97, 0.85) * (1.0 - smoothstep(0.0, 0.34, r)) * 1.2;
        gl_FragColor = vec4(mix(a * 0.18, k, on), (1.0 - smoothstep(0.94, 1.0, r)) * mix(0.9, 0.96, on));
        #include <colorspace_fragment>
      }`,
  });
const frame = once(() => {
  const p = new Parts<string>();
  p.add('brass', hoop(1.12, 0.09), [0, 1.32, 0]).add('copper', hoop(1.22, 0.035), [0, 1.32, 0.05]).add('copper', hoop(1.22, 0.035), [0, 1.32, -0.05]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * PI * 2;
    p.add('steel', rbox(0.06, i % 3 ? 0.13 : 0.24, 0.16, 0.012), [Math.sin(a) * 1.13, 1.32 + Math.cos(a) * 1.13, 0], [0, 0, -a]);
  }
  return p.done();
});
const base = once(() => new Parts<string>().add('stone', turned([[0, 0], [0.95, 0], [0.92, 0.09], [0.78, 0.13], [0, 0.13]], 40), [0, 0, 0], [0, 0, 0], [1, 1, 0.62]).done());
const spot = new T.Vector3();
/** The way home. It stays open while someone is in the past. */
export function Gate({ hue }: { hue: string }) {
  const m = useMemo(() => swirl('#123a5a', hue), [hue]),
    g = useRef<T.Group>(null),
    ring = useRef<T.Group>(null);
  useFrame(({ clock, camera }) => {
    m.uniforms.t.value = clock.elapsedTime;
    g.current!.position.y = Math.sin(clock.elapsedTime * 1.1) * 0.025;
    // Seen from behind it would hide the whole room: only its base stays.
    ring.current!.visible = camera.position.z < ring.current!.getWorldPosition(spot).z + 0.3;
  });
  return (
    <group ref={g} rotation-y={PI} scale={0.88}>
      <Built of={base()} p={brassy()} />
      <mesh position-y={0.15} rotation-x={-PI / 2} scale={[1, 0.6, 1]} material={m}>
        <circleGeometry args={[0.72, 40]} />
      </mesh>
      <group ref={ring}>
        <Built of={frame()} p={brassy()} />
        <mesh position-y={1.32} material={m}>
          <circleGeometry args={[1.07, 48]} />
        </mesh>
      </group>
    </group>
  );
}

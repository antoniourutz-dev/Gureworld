import { Hegaz, LandingPad } from './Helicopter';
import type { WorldRuntimeState } from './RuntimeBridge';
import { useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { groundHeightAt } from '../systems/CollisionSystem';
import { heroes } from '../systems/heroes';
import type { AvatarCustomization } from '../types/world';
import type { Play } from '../viaje/store';
import { Biplane } from '../viaje/scene/Models';
import { airfield as f, helipad } from './villagePlan';

/** The mown strip north of the square, with the plane that flies to Haizealde. */
export default function ValleyAirfield({rt}: {rt: RefObject<WorldRuntimeState>}) {
  const y = groundHeightAt(f.x, f.z, 'exterior', 0);
  // The plane only needs to know where it stands.
  const g = useRef({ mode: 'walk', cheer: 0, field: 'harana', plane: { x: f.x, y, z: f.z + 8, yaw: Math.PI, pitch: 0, roll: 0, v: 0, prop: 0.5, phase: 'stop' } } as unknown as Play);
  const sock = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    sock.current!.rotation.y = 0.9 + Math.sin(t * 0.4) * 0.3;
    sock.current!.children.forEach((c, i) => (c.position.y = -i * 0.05 + Math.sin(t * 3 - i * 0.8) * 0.035 * i));
  });
  const strip = useMemo(
    () =>
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
        fog: true,
        lights: false,
        uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog) },
        vertexShader: 'varying vec2 v; \n#include <fog_pars_vertex>\nvoid main(){ v = position.xy; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
        fragmentShader: `varying vec2 v;
          #include <fog_pars_fragment>
          void main(){ if(length(v - vec2(0., ${(f.z - helipad.z).toFixed(2)})) < 3.53) discard; float x = abs(v.x), y = abs(v.y); float a = (1.0 - smoothstep(4.0, 4.6, x)) * (1.0 - smoothstep(16.4, 17.0, y)); float band = step(0.5, fract(v.y / 5.0)); vec3 c = mix(vec3(0.33, 0.52, 0.16), vec3(0.42, 0.62, 0.21), band);
            float white = (1.0 - smoothstep(0.13, 0.17, x)) * step(0.45, fract(v.y / 3.4)) * step(y, 12.0) + smoothstep(3.72, 3.76, x) * (1.0 - smoothstep(3.94, 3.98, x)) + step(13.4, y) * step(y, 15.4) * step(0.45, fract(x / 0.9)) * step(x, 3.2);
            gl_FragColor = vec4(pow(mix(c, vec3(0.9), clamp(white, 0.0, 1.0) * 0.86), vec3(2.0)), a * 0.94);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            #include <fog_fragment>
          }`,
      }),
    [],
  );
  return (
    <group name="valley-airfield">
      <mesh position={[f.x, y + 0.035, f.z]} rotation-x={-Math.PI / 2} material={strip} renderOrder={1}>
        <planeGeometry args={[9.4, 34.4]} />
      </mesh>
      <LandingPad y={y} />
      <Hegaz rt={rt} />
      <Biplane g={g} avatar={heroes[0].avatar as AvatarCustomization} empty />
      <group position={[f.x - 5.4, y, f.z - 4]}>
        <mesh position-y={2} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 4, 9]} />
          <meshStandardMaterial color="#fbf6ea" roughness={0.5} />
        </mesh>
        <group ref={sock} position-y={3.85}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position-z={0.28 + i * 0.4} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.21 - i * 0.03, 0.24 - i * 0.03, 0.4, 12, 1, true]} />
              <meshStandardMaterial color={i % 2 ? '#fffaf0' : '#e8412f'} side={T.DoubleSide} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

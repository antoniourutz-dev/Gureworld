import { IslandGround, SurfaceClock, skyMaterial } from './Finish';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Group } from 'three';
import { voiceWins, type Voyage } from '../voyage/progress';
import { ports, stars, labs, medals, levels, isPort, type LabBook } from '../labs/progress';
import { Disc, Block, Orb, Pip, Band, Model } from '../labs/Models';
import type { InteractableTarget } from '../types/world';

import { InteractionSystem, portStops } from '../systems/InteractionSystem';
import { PortalArch3D } from './PortalArch3D';
import { createSignTexture } from './ProceduralTextures';

const navy = '#114066',
  gold = '#ffc538',
  white = '#ffefc9',
  coral = '#f25535',
  aqua = '#13acac';
type Click = (target: InteractableTarget) => void;
function plaque(label: string, sub: string, tint: string) {
  const tex = createSignTexture(label, sub, tint);
  return tex;
}
function Boat({ size = 1 }: { size?: number }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    ref.current!.rotation.z = 0.055 * Math.sin(t * 1.63);
    ref.current!.position.y = 0.116 * Math.sin(t * 2.35);
  });
  return (
    <group ref={ref} scale={size}>
      <group scale={[2.454, 1, 1]}>
        <Disc p={[0, 0.52, 0]} r={0.711} top={1.16} h={1.04} c={coral} />
        <Disc p={[0, 1.01, 0]} r={1.18} h={0.239} c={white} />
      </group>
      <Disc p={[0, 3.349, 0]} r={0.084} h={5.458} c={navy} />
      <mesh position={[0.64, 3.76, 0]} rotation-z={0.26}>
        <coneGeometry args={[1.172, 4.11, 3]} />
        <meshStandardMaterial color={white} />
      </mesh>
      <mesh position={[-0.774, 2.966, 0]} rotation-z={-0.41}>
        <coneGeometry args={[1.19, 3.063, 3]} />
        <meshStandardMaterial color={gold} />
      </mesh>
    </group>
  );
}
function Stall({ i, n, act }: { i: number; n: number; act: Click }) {
  const color = [coral, aqua, '#6d52bd'][i],
    x = [0, -9, 9][i],
    z = i ? -1.625 : -8;
  const sign = useMemo(
    () => plaque(portStops[i].name, ['Order a snack', 'Find the way', 'Send a message'][i], color),
    [i],
  );
  useEffect(() => () => sign.dispose(), [sign]);
  const open = () => {
    const target = InteractionSystem.getInteractablesForScene('english').find((s) => s.payload === ports[i]);
    if (target) act(target);
  };
  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        open();
      }}
    >
      <group position={[x, 0, z]} rotation-y={i === 1 ? 0.438 : i === 2 ? -0.438 : 0}>
        <Block p={[0, 2, 0]} size={[5.18, 4, 3.25]} c={white} />
        <Block p={[0, 4.161, 0]} size={[5.57, 0.519, 3.762]} c={navy} />
        <Block p={[0, 2.222, 1.69]} size={[4.481, 2.644, 0.16]} c={navy} />
        <Block p={[0, 2.259, 1.798]} size={[4.17, 2.29, 0.072]} c="#2a7291" />
        <Block p={[0, 0.711, 1.964]} size={[5.056, 1.427, 0.812]} c={color} />
        <Block p={[0, 1.468, 1.979]} size={[5.346, 0.162, 1.063]} c="#d79559" />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Block p={[s * 1.835, 2.4, 1.91]} size={[0.106, 1.941, 0.16]} c={white} />
            <Block p={[s * 0.972, 2.586, 1.875]} size={[1.751, 0.088, 0.11]} c={white} />
            <Orb p={[s * 2.188, 2.85, 2.683]} size={[0.153, 0.191, 0.144]} c="#fff096" light />
            <Block p={[s * 2.188, 3.124, 2.68]} size={[0.052, 0.45, 0.048]} c={navy} />
          </group>
        ))}
        {i === 0 && (
          <>
            <Disc p={[0.988, 1.758, 2.04]} r={0.234} top={0.31} h={0.505} c={white} />
            <Band p={[1.303, 1.807, 2.054]} r={0.143} c={white} w={0.048} />
            <Disc p={[0.988, 2.016, 2.04]} r={0.264} h={0.012} c="#743521" />
            {[-1, 0, 1].map((j) => (
              <Orb
                key={j}
                p={[-1 + j * 0.35, 1.736, 2.079]}
                size={[0.187, 0.207, 0.19]}
                c={j === 0 ? '#55b765' : '#ef5840'}
              />
            ))}
          </>
        )}
        <mesh position={[0, 5.044, 1.021]}>
          <boxGeometry args={[4.714, 1.382, 0.195]} />
          <meshBasicMaterial map={sign} />
        </mesh>
        {[-1, 1].map((s) => (
          <Block key={s} p={[s * 1.95, 4.38, 0.785]} size={[0.175, 1.965, 0.184]} c={navy} />
        ))}
        {Array.from({ length: 9 }, (_, j) => (
          <group key={j} position={[(j - 4) * 0.611, 3.616, 2.105]}>
            <group rotation-x={0.355}>
              <Block p={[0, 0, 0]} size={[0.619, 0.113, 2.121]} c={j % 2 ? white : color} />
            </group>
            <Orb p={[0, -0.418, 1.001]} size={[0.312, 0.258, 0.172]} c={j % 2 ? white : color} />
          </group>
        ))}
        {[-1, 0, 1].map((s, j) => (
          <group key={j}>
            <Band p={[s * 1.24, 0.767, 2.39]} r={0.291} c={white} w={0.048} />
            <Orb p={[s * 1.24, 0.766, 2.39]} size={[0.229, 0.229, 0.114]} c={j < n ? gold : navy} light />
          </group>
        ))}
      </group>
      <group position={[...portStops[i].p]} rotation-y={-x * 0.059} scale={0.82}>
        {i === 0 ? (
          <Pip host="cafe" happy={n === 3} />
        ) : (
          <Model id={ports[i]} v={[]} meta={[]} active={0} hit={open} won={n === 3} />
        )}
      </group>
    </group>
  );
}
export function Harbour({
  book,
  act,
  lit,
  v,
  low = false,
}: {
  book: LabBook;
  act: Click;
  lit: boolean;
  v: Voyage;
  low?: boolean;
}) {
  const count = (id: (typeof labs)[number]) =>
    isPort(id)
      ? Math.max(stars(book, id), levels.filter((l) => voiceWins(v, id, l) === 3).length)
      : stars(book, id);
  const earned = medals(book).length;
  const light = useRef<Group>(null),
    gulls = useRef<Group>(null),
    fleet = useRef<Group>(null),
    buoyRef = useRef<Group>(null);
  const sign = useMemo(() => plaque('IkasiGune', 'Valley', '#66edc4'), []);
  useEffect(() => () => sign.dispose(), [sign]);

  // Stylized animated coastal sea shader with rolling waves & shoreline surf around the harbour island
  const seaMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
        },
        vertexShader: `
          varying vec3 vWorldPos;
          uniform float uTime;
          void main() {
            vec3 pos = position;
            float r = length(pos.xy);
            pos.z += sin(r * 0.45 - uTime * 2.1) * 0.08 + cos(pos.x * 0.16 + pos.y * 0.14 + uTime * 1.4) * 0.06;
            vec4 wp = modelMatrix * vec4(pos, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          varying vec3 vWorldPos;
          void main() {
            float r = length(vWorldPos.xz);
            float wave1 = sin(r * 0.62 - uTime * 2.15 + sin(vWorldPos.x * 0.12) * 1.8);
            float wave2 = cos(vWorldPos.x * 0.24 - vWorldPos.z * 0.21 + uTime * 1.45);
            vec3 deep = vec3(0.05, 0.46, 0.62);
            vec3 turquoise = vec3(0.11, 0.72, 0.78);
            vec3 col = mix(turquoise, deep, smoothstep(22.0, 74.0, r));
            col += vec3(0.12, 0.22, 0.25) * smoothstep(0.35, 0.95, (wave1 + wave2) * 0.5 + 0.5);

            // Lapping white surf rings right around the sandy harbour coastline (r ≈ 22.4)
            float shoreDist = abs(r - 22.9);
            float foamWave = sin(r * 2.1 - uTime * 3.0) * 0.5 + 0.5;
            float shoreFoam = smoothstep(2.4, 0.15, shoreDist) * (0.45 + 0.55 * foamWave);
            float glint = pow(max(0.0, sin(vWorldPos.x * 0.7 + uTime * 1.6) * cos(vWorldPos.z * 0.65 - uTime * 1.3)), 8.0);
            col = mix(col, vec3(0.95, 0.99, 1.0), clamp(shoreFoam * 0.85, 0.0, 0.9));
            col += vec3(1.0, 0.97, 0.84) * glint * 0.45;

            // Match harbour horizon fog gently into the distance
            float fogMix = smoothstep(42.0, 108.0, r);
            col = mix(col, vec3(0.74, 0.92, 1.0), fogMix * 0.75);

            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    []
  );
  useEffect(() => () => seaMat.dispose(), [seaMat]);
  const sky = useMemo(() => skyMaterial({ top: '#2b86d6', mid: '#74c3f2', horizon: '#dcf4ff', sun: [0.55, 0.5, -0.6], glow: '#fff3d0', cloud: '#ffffff', shade: '#b7d6ea', cover: 0.52 }), []);
  useEffect(() => () => sky.dispose(), [sky]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    seaMat.uniforms.uTime.value = t;
    light.current!.rotation.y = t * 0.66;
    if (fleet.current) fleet.current.rotation.y = t * 0.084;
    if (buoyRef.current) {
      buoyRef.current.position.y = -0.68 + Math.sin(t * 2.4) * 0.12;
      buoyRef.current.rotation.z = Math.sin(t * 1.8) * 0.14;
    }
    if (gulls.current) {
      gulls.current.rotation.y = t * 0.092;
      gulls.current.position.y = 0.7 * Math.sin(t * 1.4);
      gulls.current.children.forEach((gull, idx) => {
        const flap = Math.sin(t * 7.2 + idx * 1.7) * 0.42;
        if (gull.children[0]) gull.children[0].rotation.z = 0.26 + flap;
        if (gull.children[1]) gull.children[1].rotation.z = -0.26 - flap;
      });
    }
  });
  return (
    <>
      <color attach="background" args={['#9cdcfa']} />
      <fog attach="fog" args={['#bdeaff', 31, 104]} />
      <hemisphereLight args={['#fffdec', '#f9d1c5', 1.479]} />
      <directionalLight
        position={[12, 18, 14]}
        intensity={2.12}
        color="#fff4e4"
        castShadow={!low}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-left={-22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-right={22}
      />
      {/* Animated coastal ocean surface */}
      <mesh position={[0, -0.88, 0]} rotation={[-Math.PI / 2, 0, 0]} material={seaMat}>
        <circleGeometry args={[118, 64]} />
      </mesh>
      <Disc p={[0, -0.609, 0]} h={1.16} r={22.61} c="#e1ae65" top={22.12} />
      <Disc p={[0, -0.059, 0]} h={0.115} r={22.11} c="#fad495" />
      <SurfaceClock />
      <IslandGround kind="sand" r={22.05} y={0.001} />
      <mesh material={sky}>
        <sphereGeometry args={[150, 28, 18]} />
      </mesh>
      {/* Bobbing coastal marker buoy off the starboard bow */}
      <group ref={buoyRef} position={[-18.5, -0.68, -22.5]}>
        <Disc p={[0, 0.35, 0]} r={0.62} top={0.34} h={0.95} c={coral} />
        <Disc p={[0, 0.65, 0]} r={0.44} h={0.22} c={white} />
        <Disc p={[0, 1.05, 0]} r={0.06} h={0.68} c={navy} />
        <Orb p={[0, 1.45, 0]} size={[0.2, 0.2, 0.2]} c={gold} light />
      </group>
      <Block p={[0, 0.019, 3.412]} size={[6.35, 0.032, 17.704]} c="#b97843" />
      {Array.from({ length: 22 }, (_, j) => (
        <Block
          key={j}
          p={[0, 0.044, -5 + j * 0.8]}
          size={[6.374, 0.042, 0.753]}
          c={j % 2 ? '#e7ae6f' : '#eebb7c'}
        />
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Block p={[s * 3.007, 0.071, 3.42]} size={[0.146, 0.028, 17.603]} c={white} />
          {[-4, 1, 7, 12].map((z) => (
            <group key={z} position={[s * 3.177, 0, z]}>
              <Disc p={[0, 0.442, 0]} r={0.143} h={0.876} c={navy} />
              <Disc p={[0, 0.814, 0]} r={0.169} h={0.112} c={gold} />
            </group>
          ))}
          <group position={[s * 24, -0.771, -7]} rotation-y={s * 0.286}>
            <Boat size={1.5} />
          </group>
        </group>
      ))}
      {earned === labs.length && (
        <group ref={fleet}>
          {Array.from({ length: 5 }, (_, i) => (
            <group key={i} rotation-y={i * Math.PI * 0.4}>
              <group position={[0, -0.806, -30]}>
                <Boat size={1.29 + i * 0.083} />
              </group>
            </group>
          ))}
        </group>
      )}
      <group ref={gulls}>
        {[0, 1, 2, 3].map((i) => (
          <group key={i} position={[-12 + i * 3, 11 + Math.sin(i) * 1.5, -17 - i]}>
            {[-1, 1].map((s) => (
              <Orb key={s} p={[s * 0.5, 0, 0]} size={[0.559, 0.085, 0.261]} c="#ffffff" rz={s * 0.302} />
            ))}
          </group>
        ))}
      </group>
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i * 2 * Math.PI) / 16;
        return (
          <group key={i} position={[56 * Math.sin(a), 0, 56 * Math.cos(a)]}>
            <mesh position-y={1}>
              <coneGeometry args={[12, 10 + ((i * 7) % 13), 8]} />
              <meshStandardMaterial color={i % 2 ? '#489a88' : '#287c88'} />
            </mesh>
            <Orb p={[0, 13 + ((i * 3) % 7), 0]} size={[6, 1.452, 3]} c="white" />
          </group>
        );
      })}
      <group position={[0, 0, -3.775]}>
        {[-1, 1].map((s) => (
          <group key={s} position-x={s * 4.45}>
            <Disc p={[0, 3.55, 0]} r={0.086} h={7.1} c={navy} />
            <Orb p={[0, 7.165, 0]} size={[0.164, 0.164, 0.164]} c={gold} />
            <Disc p={[0, 0.464, 0]} r={0.53} top={0.679} h={0.938} c={coral} />
            <Disc p={[0, 0.864, 0]} r={0.713} h={0.161} c={white} />
            {[-1, 0, 1].map((j) => (
              <Orb
                key={j}
                p={[j * 0.247, 1.269, 0.224]}
                size={[0.201, 0.652, 0.213]}
                c={j === 0 ? '#6ac44c' : '#139b79'}
                rz={-0.61 * j}
              />
            ))}
          </group>
        ))}
        {Array.from({ length: 13 }, (_, j) => {
          const x = (j - 6) * 0.692,
            y = 6.3 + x * x * 0.035;
          return (
            <group key={j} position={[x, y, 0]} rotation-z={x * 0.069}>
              <Block p={[0, 0, 0]} size={[0.724, 0.037, 0.035]} c={navy} />
              <mesh position={[0, -0.29, 0]} rotation-z={Math.PI}>
                <coneGeometry args={[0.325, 0.61, 3]} />
                <meshStandardMaterial color={[aqua, gold, coral, white][j % 4]} />
              </mesh>
            </group>
          );
        })}
      </group>
      <group position={[9, 0, -15]}>
        <Disc p={[0, 4, 0]} r={1.992} h={8} top={1.234} c={white} />
        {[1, 3, 5, 7].map((y) => (
          <Disc key={y} p={[0, y, 0]} r={2.067 - y * 0.092} h={0.922} c={coral} top={1.986 - y * 0.092} />
        ))}
        <Disc p={[0, 8.179, 0]} r={1.948} h={0.384} c={navy} />
        <Disc p={[0, 9.174, 0]} r={1.128} h={1.656} c={lit || earned ? '#ffcd4e' : '#64dcf3'} />
        <Disc p={[0, 10.64, 0]} r={1.577} h={1.367} top={0.092} c={coral} />
        <group ref={light} position-y={9.274}>
          <Orb p={[1.078, 0, 0]} size={[0.49, 0.587, 0.58]} c="#fff7a1" light />
          {/* Sweeping translucent golden lighthouse volumetric beam */}
          <mesh position={[9.2, -0.6, 0]} rotation={[0, 0, Math.PI / 2 - 0.06]}>
            <coneGeometry args={[3.4, 16.5, 16, 1, true]} />
            <meshBasicMaterial
              color="#fff3a8"
              transparent
              opacity={lit || earned ? 0.16 : 0.09}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </group>
      {labs.map((id, i) => (
        <group key={i} position={[(i % 2 ? 1 : -1) * 3.85, 0.012, 10.4 - Math.floor(i / 2) * 3.1]}>
          <Disc p={[0, 0.58, 0]} r={0.075} h={1.16} c={navy} />
          <Orb
            p={[0, 1.26, 0]}
            size={[0.25, 0.28, 0.25]}
            c={count(id) > 0 ? gold : '#257483'}
            light={count(id) > 0}
          />
          {count(id) === 3 && (
            <group>
              <Disc p={[0, 1.0, 0]} r={0.082} h={2.0} c={coral} />
              <Block p={[0.34, 1.86, 0]} size={[0.72, 0.46, 0.049]} c={i % 2 ? aqua : coral} />
            </group>
          )}
        </group>
      ))}
      {ports.map((id, i) => (
        <Stall key={id} i={i} n={count(id)} act={act} />
      ))}
      <PortalArch3D theme="return" position={[0, 0, 15.8]} rotationY={Math.PI} signTexture={sign} />
    </>
  );
}

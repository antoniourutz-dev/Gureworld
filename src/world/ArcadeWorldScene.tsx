import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AcademyId, FunId, AppLanguage, GraphicsQuality } from '../types/world';
import { NPCSystem } from '../systems/NPCSystem';
import { ProceduralTextureSet, createSignTexture } from './ProceduralTextures';
import { PortalArch3D } from './PortalArch3D';
import { NPCMesh } from './NPCMesh';
import { WorldRuntimeState } from './RuntimeBridge';

interface ArcadeWorldSceneProps {
  textures: ProceduralTextureSet;
  language: AppLanguage;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  graphicsQuality: GraphicsQuality;
  isSoftwareGl: boolean;
}

interface CabinetConfig {
  id: AcademyId | FunId;
  pos: [number, number, number];
  rotY: number;
  accent: string;
  bodyColor: string;
  title: Record<AppLanguage, string>;
  subtitle: Record<AppLanguage, string>;
}

const ARCADE_CABINETS: CabinetConfig[] = [
  {
    id: 'ku',
    pos: [-11.4, 0, -2.0],
    rotY: Math.PI * 0.42,
    accent: '#38bdf8',
    bodyColor: '#0f2744',
    title: { es: 'METEORO KU', eu: 'KU METEORO', en: 'MATH METEOR' },
    subtitle: { es: 'Matemáticas Arcade', eu: 'Matematika Arcade', en: 'Math Arcade' },
  },
  {
    id: 'doinu',
    pos: [-7.8, 0, -7.6],
    rotY: Math.PI * 0.28,
    accent: '#f59e0b',
    bodyColor: '#3b1d0b',
    title: { es: 'RITMO DOINU', eu: 'DOINU ERRITMO', en: 'RHYTHM STAR' },
    subtitle: { es: 'Música Arcade', eu: 'Musika Arcade', en: 'Music Arcade' },
  },
  {
    id: 'bira',
    pos: [-2.8, 0, -10.8],
    rotY: Math.PI * 0.1,
    accent: '#34d399',
    bodyColor: '#0a2e23',
    title: { es: 'SPRINT BIRA', eu: 'BIRA SPRINT', en: 'WORD DASH' },
    subtitle: { es: 'Euskera Arcade', eu: 'Euskara Arcade', en: 'Basque Arcade' },
  },
  {
    id: 'zientzia',
    pos: [2.8, 0, -10.8],
    rotY: -Math.PI * 0.1,
    accent: '#22d3ee',
    bodyColor: '#0a2538',
    title: { es: 'CAZA-ÁTOMOS', eu: 'ATOMO EHIZA', en: 'ATOM CATCHER' },
    subtitle: { es: 'Ciencia Arcade', eu: 'Zientzia Arcade', en: 'Science Arcade' },
  },
  {
    id: 'natura',
    pos: [7.8, 0, -7.6],
    rotY: -Math.PI * 0.28,
    accent: '#4ade80',
    bodyColor: '#11331c',
    title: { es: 'VUELO NATURA', eu: 'NATURA HEGAZ', en: 'BEE FLIGHT' },
    subtitle: { es: 'Naturaleza Arcade', eu: 'Natura Arcade', en: 'Nature Arcade' },
  },
  {
    id: 'historia',
    pos: [11.4, 0, -2.0],
    rotY: -Math.PI * 0.42,
    accent: '#fbbf24',
    bodyColor: '#3b240b',
    title: { es: 'TIEMPO HISTORIA', eu: 'DENBORA HISTORIA', en: 'TIME RUNNER' },
    subtitle: { es: 'Historia Arcade', eu: 'Historia Arcade', en: 'History Arcade' },
  },
];

/** Machines that are only for fun. They open by passing trainings. */
ARCADE_CABINETS.push(
  { id: 'blokeak', pos: [-10.4, 0, 3.6], rotY: 0.84, accent: '#b98cff', bodyColor: '#2a1a4a', title: { es: 'BLOQUES', eu: 'BLOKEAK', en: 'BLOCKS' }, subtitle: { es: 'Solo por diversión', eu: 'Dibertitzeko', en: 'Just for fun' } },
  { id: 'zerura', pos: [-6.4, 0, 1.4], rotY: 0.50, accent: '#5db4ff', bodyColor: '#12305a', title: { es: 'KIMU AL CIELO', eu: 'KIMU ZERURA', en: 'KIMU TO THE SKY' }, subtitle: { es: 'Solo por diversión', eu: 'Dibertitzeko', en: 'Just for fun' } },
  { id: 'pilota', pos: [6.4, 0, 1.4], rotY: -0.50, accent: '#5fd9a2', bodyColor: '#0f3d30', title: { es: 'FRONTÓN', eu: 'PILOTALEKUA', en: 'FRONTON' }, subtitle: { es: 'Solo por diversión', eu: 'Dibertitzeko', en: 'Just for fun' } },
  { id: 'rallya', pos: [10.4, 0, 3.6], rotY: -0.84, accent: '#ff8f5a', bodyColor: '#4a1c10', title: { es: 'RALLY', eu: 'RALLYA', en: 'RALLY' }, subtitle: { es: 'Solo por diversión', eu: 'Dibertitzeko', en: 'Just for fun' } },
);

export const ArcadeWorldScene: React.FC<ArcadeWorldSceneProps> = ({
  textures,
  language,
  runtimeRef,
  graphicsQuality,
  isSoftwareGl,
}) => {
  const { scene } = useThree();
  const centerMonolithRef = useRef<THREE.Group>(null);
  const orbitCubesRef = useRef<THREE.Group>(null);
  const korrikaEmblemRef = useRef<THREE.Group>(null);
  const korrikaRingsRef = useRef<THREE.Group>(null);
  const holoRefs = useRef<(THREE.Mesh | null)[]>([]);

  const npcs = useMemo(() => NPCSystem.getNPCsForScene('arcade'), []);

  // Configure deep synthwave twilight sky & fog
  useEffect(() => {
    scene.background = new THREE.Color('#130826');
    scene.fog = new THREE.FogExp2('#1b0b33', 0.011);
    return () => {
      scene.fog = null;
    };
  }, [scene]);

  // Custom GLSL twilight gradient sky dome
  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color('#0c051c') },
        uMid: { value: new THREE.Color('#27104a') },
        uHorizon: { value: new THREE.Color('#6b215d') },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y * 1.15 + 0.15, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.42, h));
          col = mix(col, uTop, smoothstep(0.38, 1.0, h));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
  }, []);

  // Procedural starfield points
  const starGeo = useMemo(() => {
    const count = 240;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = ((i * 2.39996) % (Math.PI * 2));
      const phi = Math.acos(0.12 + ((i * 0.6180339) % 0.85));
      const r = 115 + (i % 7) * 5;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  // Marquee textures for all 6 cabinets + Korrika flagship pod + return portal sign
  const signTextures = useMemo(() => {
    const map: Record<string, THREE.CanvasTexture> = {};
    ARCADE_CABINETS.forEach((cab) => {
      map[cab.id] = createSignTexture(cab.title[language], cab.subtitle[language], cab.accent);
    });
    map.korrika = createSignTexture(
      'KORRIKA WORLD 3D',
      language === 'eu'
        ? '3D Lasterketa · Ku · Doinu · Bira · Kimu'
        : language === 'en'
          ? '3D Runner · Ku · Doinu · Bira · Kimu'
          : 'Runner 3D · Ku · Doinu · Bira · Kimu',
      '#fbbf24'
    );
    map.return = createSignTexture(
      'KIMU PLAZA',
      language === 'eu' ? 'Itzuli Haranera' : language === 'en' ? 'Return to Valley' : 'Regresar al Valle',
      '#34d399'
    );
    return map;
  }, [language]);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
      starGeo.dispose();
    };
  }, [skyMaterial, starGeo]);

  useEffect(() => {
    return () => {
      Object.values(signTextures).forEach((t) => t.dispose());
    };
  }, [signTextures]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    if (centerMonolithRef.current) {
      centerMonolithRef.current.rotation.y += dt * 0.65;
      centerMonolithRef.current.position.y = 7.6 + Math.sin(t * 1.9) * 0.32;
    }
    if (orbitCubesRef.current) {
      orbitCubesRef.current.rotation.y -= dt * 0.55;
      orbitCubesRef.current.rotation.z = Math.sin(t * 0.7) * 0.12;
    }
    if (korrikaEmblemRef.current) {
      korrikaEmblemRef.current.rotation.y = t * 1.35;
      korrikaEmblemRef.current.position.y = 2.05 + Math.sin(t * 2.8) * 0.14;
    }
    if (korrikaRingsRef.current) {
      korrikaRingsRef.current.children.forEach((child, idx) => {
        const phase = (t * 0.9 + idx * 0.33) % 1;
        child.position.z = -1.05 + phase * 2.1;
        const s = 0.78 + Math.sin(phase * Math.PI) * 0.24;
        child.scale.set(s, s, 1);
      });
    }
    for (let i = 0; i < holoRefs.current.length; i++) {
      const m = holoRefs.current[i];
      if (m) {
        m.rotation.y = t * 1.8 + i;
        m.position.y = 4.25 + Math.sin(t * 2.6 + i * 1.1) * 0.16;
      }
    }
  });

  const shadowsEnabled = !isSoftwareGl && graphicsQuality !== 'low';
  const shadowSize = graphicsQuality === 'high' ? 2048 : 1024;

  return (
    <group name="arcade-world-scene">
      {/* Twilight Synthwave Sky Dome & Stars */}
      <mesh material={skyMaterial}>
        <sphereGeometry args={[175, 24, 16]} />
      </mesh>
      <points geometry={starGeo}>
        <pointsMaterial color="#f5d0fe" size={0.85} sizeAttenuation transparent opacity={0.85} />
      </points>

      {/* Atmospheric Neon Lighting */}
      <hemisphereLight args={['#c084fc', '#1e1b4b', 0.85]} />
      <directionalLight
        position={[14, 24, 14]}
        intensity={1.25}
        color="#f5e6ff"
        castShadow={shadowsEnabled}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-bias={-0.0004}
      />
      <pointLight position={[0, 8, -4]} color="#e879f9" intensity={24} distance={34} decay={2} />
      <pointLight position={[-10, 5, -2]} color="#38bdf8" intensity={14} distance={22} decay={2} />
      <pointLight position={[10, 5, -2]} color="#4ade80" intensity={14} distance={22} decay={2} />

      {/* FLOATING NEO-RETRO SKY ISLAND DECK */}
      <group name="arcade-sky-island">
        {/* Main dark obsidian platform */}
        <mesh position={[0, -0.5, 0]} receiveShadow>
          <cylinderGeometry args={[22.4, 20.6, 1.0, 48]} />
          <meshStandardMaterial color="#16112b" roughness={0.55} metalness={0.32} />
        </mesh>
        {/* Underside crystalline purple foundation cone */}
        <mesh position={[0, -4.4, 0]}>
          <coneGeometry args={[19.8, 7.2, 16]} />
          <meshStandardMaterial color="#251346" roughness={0.72} metalness={0.25} flatShading />
        </mesh>
        {/* Glowing neon perimeter rim */}
        <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[22.1, 0.16, 8, 64]} />
          <meshStandardMaterial
            color="#f0abfc"
            emissive="#d946ef"
            emissiveIntensity={1.6}
            roughness={0.2}
          />
        </mesh>
        {/* Concentric neon floor circuit rings */}
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.4, 5.7, 48]} />
          <meshBasicMaterial color="#e879f9" transparent opacity={0.58} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[12.8, 13.1, 48]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.45} side={THREE.DoubleSide} />
        </mesh>
        {/* Central luminous checkerboard plaza inlay */}
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <cylinderGeometry args={[5.35, 5.35, 0.04, 32]} />
          <meshStandardMaterial
            color="#1f153e"
            emissive="#4c1d95"
            emissiveIntensity={0.32}
            roughness={0.42}
            metalness={0.4}
          />
        </mesh>
      </group>

      {/* FLOATING GIANT PIXEL STAR & JOYSTICK SKY MONUMENT */}
      <group ref={centerMonolithRef} position={[0, 7.6, -2.2]}>
        <mesh>
          <octahedronGeometry args={[1.45, 0]} />
          <meshStandardMaterial
            color="#f0abfc"
            emissive="#d946ef"
            emissiveIntensity={1.25}
            roughness={0.18}
            metalness={0.45}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.35, 0.12, 10, 36]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0ea5e9"
            emissiveIntensity={1.35}
            roughness={0.2}
          />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <torusGeometry args={[2.75, 0.08, 8, 36]} />
          <meshStandardMaterial
            color="#fde047"
            emissive="#f59e0b"
            emissiveIntensity={1.2}
            roughness={0.2}
          />
        </mesh>
        {/* Orbiting pixel blocks */}
        <group ref={orbitCubesRef}>
          {[
            [3.6, 0.4, 0, '#38bdf8'],
            [-3.6, -0.3, 0, '#f59e0b'],
            [0, 0.5, 3.6, '#34d399'],
            [0, -0.4, -3.6, '#e879f9'],
          ].map(([ox, oy, oz, col], idx) => (
            <mesh key={idx} position={[ox as number, oy as number, oz as number]}>
              <boxGeometry args={[0.55, 0.55, 0.55]} />
              <meshStandardMaterial
                color={col as string}
                emissive={col as string}
                emissiveIntensity={1.1}
                roughness={0.25}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* FLAGSHIP CENTRAL 3D ATTRACTION — KORRIKA WORLD RUNNER POD */}
      <group name="arcade-cabinet-korrika" position={[0, 0, -2.2]}>
        {/* Luminous golden-cyan floor pad */}
        <mesh position={[0, 0.035, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[3.35, 40]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.16} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.04, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.15, 3.35, 40]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.82} side={THREE.DoubleSide} />
        </mesh>

        {/* Sculpted 3-lane running stage deck */}
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.36, 3.0]} />
          <meshStandardMaterial color="#0d1e42" roughness={0.38} metalness={0.42} />
        </mesh>
        {/* 3 Glowing guardian lanes: Ku (cyan), Doinu/Kimu (gold), Bira (emerald) */}
        {[
          [-0.95, '#38bdf8'],
          [0, '#fbbf24'],
          [0.95, '#34d399'],
        ].map(([lx, col], lIdx) => (
          <mesh key={lIdx} position={[lx as number, 0.37, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.72, 2.65]} />
            <meshStandardMaterial
              color={col as string}
              emissive={col as string}
              emissiveIntensity={0.75}
              roughness={0.25}
            />
          </mesh>
        ))}

        {/* Twin monumental arched gate pillars */}
        {[-1.58, 1.58].map((px, pIdx) => (
          <group key={pIdx} position={[px, 0, -0.2]}>
            <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.42, 3.9, 1.35]} />
              <meshStandardMaterial color="#132652" roughness={0.36} metalness={0.45} />
            </mesh>
            <mesh position={[px < 0 ? 0.22 : -0.22, 2.0, 0.56]}>
              <boxGeometry args={[0.08, 3.6, 0.14]} />
              <meshStandardMaterial
                color={px < 0 ? '#38bdf8' : '#fbbf24'}
                emissive={px < 0 ? '#38bdf8' : '#fbbf24'}
                emissiveIntensity={1.65}
              />
            </mesh>
          </group>
        ))}

        {/* Overhead illuminated marquee beam */}
        <mesh position={[0, 3.82, -0.15]} castShadow>
          <boxGeometry args={[3.78, 0.96, 1.42]} />
          <meshStandardMaterial color="#0d1f47" roughness={0.34} metalness={0.4} />
        </mesh>
        <mesh position={[0, 3.82, 0.58]}>
          <planeGeometry args={[3.35, 0.78]} />
          <meshStandardMaterial
            map={signTextures.korrika}
            emissive="#ffffff"
            emissiveMap={signTextures.korrika}
            emissiveIntensity={0.55}
            roughness={0.25}
          />
        </mesh>
        {/* Back marquee face so it reads cleanly from all angles */}
        <mesh position={[0, 3.82, -0.88]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[3.35, 0.78]} />
          <meshStandardMaterial
            map={signTextures.korrika}
            emissive="#ffffff"
            emissiveMap={signTextures.korrika}
            emissiveIntensity={0.45}
            roughness={0.25}
          />
        </mesh>

        {/* Animated speed portal hoops rushing along the miniature 3D runway */}
        <group ref={korrikaRingsRef} position={[0, 1.95, 0]}>
          {['#38bdf8', '#fbbf24', '#34d399'].map((col, rIdx) => (
            <mesh key={rIdx} position={[0, 0, -0.8 + rIdx * 0.8]}>
              <torusGeometry args={[1.05, 0.055, 8, 28]} />
              <meshStandardMaterial
                color={col}
                emissive={col}
                emissiveIntensity={1.55}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>

        {/* Floating holographic Korrika emblem inside the arch */}
        <group ref={korrikaEmblemRef} position={[0, 2.05, 0.15]}>
          <mesh>
            <octahedronGeometry args={[0.46, 0]} />
            <meshStandardMaterial
              color="#fde047"
              emissive="#f59e0b"
              emissiveIntensity={1.45}
              roughness={0.18}
              metalness={0.55}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.68, 0.045, 8, 24]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={1.5}
            />
          </mesh>
        </group>

        {/* Front launch console pedestal facing player spawn */}
        <group position={[0, 0.68, 1.38]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.55, 1.0, 0.58]} />
            <meshStandardMaterial color="#162954" roughness={0.4} metalness={0.38} />
          </mesh>
          <mesh position={[0, 0.56, 0.06]} rotation={[0.25, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.25, 0.12, 16]} />
            <meshStandardMaterial
              color="#facc15"
              emissive="#f59e0b"
              emissiveIntensity={1.45}
              roughness={0.22}
            />
          </mesh>
          <mesh position={[-0.48, 0.54, 0.06]} rotation={[0.25, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.11, 0.09, 12]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.2} />
          </mesh>
          <mesh position={[0.48, 0.54, 0.06]} rotation={[0.25, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.11, 0.09, 12]} />
            <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={1.2} />
          </mesh>
        </group>
      </group>

      {/* DECORATIVE PERIMETER NEON PYLONS */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const px = Math.cos(a) * 19.6;
        const pz = Math.sin(a) * 19.6;
        if (pz > 13 && Math.abs(px) < 6) return null; // keep return portal clear
        const neonCol = i % 2 === 0 ? '#e879f9' : '#38bdf8';
        return (
          <group key={i} position={[px, 0, pz]} rotation={[0, -a, 0]}>
            <mesh position={[0, 2.2, 0]} castShadow>
              <boxGeometry args={[0.45, 4.4, 0.45]} />
              <meshStandardMaterial color="#1e1b4b" roughness={0.5} metalness={0.4} />
            </mesh>
            <mesh position={[0, 2.2, 0.24]}>
              <boxGeometry args={[0.14, 3.9, 0.06]} />
              <meshStandardMaterial
                color={neonCol}
                emissive={neonCol}
                emissiveIntensity={1.7}
              />
            </mesh>
            <mesh position={[0, 4.65, 0]}>
              <octahedronGeometry args={[0.32, 0]} />
              <meshStandardMaterial
                color={neonCol}
                emissive={neonCol}
                emissiveIntensity={1.5}
              />
            </mesh>
          </group>
        );
      })}

      {/* 6 SCULPTED 3D EDUCATIONAL ARCADE CABINETS */}
      {ARCADE_CABINETS.map((cab, idx) => (
        <group
          key={cab.id}
          name={`arcade-cabinet-${cab.id}`}
          position={cab.pos}
          rotation={[0, cab.rotY, 0]}
        >
          {/* Glowing floor neon carpet pad */}
          <mesh position={[0, 0.03, 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.9, 3.1]} />
            <meshBasicMaterial
              color={cab.accent}
              transparent
              opacity={0.2}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Main upright cabinet body */}
          <mesh position={[0, 1.65, -0.15]} castShadow receiveShadow>
            <boxGeometry args={[2.15, 3.3, 1.45]} />
            <meshStandardMaterial color={cab.bodyColor} roughness={0.42} metalness={0.28} />
          </mesh>
          {/* Neon side edge trim rails */}
          <mesh position={[-1.09, 1.68, 0.46]}>
            <boxGeometry args={[0.08, 3.24, 0.14]} />
            <meshStandardMaterial
              color={cab.accent}
              emissive={cab.accent}
              emissiveIntensity={1.55}
            />
          </mesh>
          <mesh position={[1.09, 1.68, 0.46]}>
            <boxGeometry args={[0.08, 3.24, 0.14]} />
            <meshStandardMaterial
              color={cab.accent}
              emissive={cab.accent}
              emissiveIntensity={1.55}
            />
          </mesh>
          {/* Angled glowing CRT screen */}
          <mesh position={[0, 2.02, 0.56]} rotation={[-0.18, 0, 0]}>
            <boxGeometry args={[1.68, 1.15, 0.08]} />
            <meshStandardMaterial
              color="#090d1a"
              emissive={cab.accent}
              emissiveIntensity={0.78}
              roughness={0.14}
              metalness={0.2}
            />
          </mesh>
          {/* Decorative pixel screen bars */}
          <mesh position={[-0.36, 2.15, 0.62]} rotation={[-0.18, 0, 0]}>
            <boxGeometry args={[0.58, 0.14, 0.03]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.22, 1.88, 0.62]} rotation={[-0.18, 0, 0]}>
            <boxGeometry args={[0.88, 0.12, 0.03]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
          {/* Control deck shelf protruding forward */}
          <mesh position={[0, 1.12, 0.85]} rotation={[0.16, 0, 0]} castShadow>
            <boxGeometry args={[2.08, 0.24, 0.82]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.35} />
          </mesh>
          {/* Miniature 3D Joystick */}
          <mesh position={[-0.48, 1.34, 0.92]}>
            <cylinderGeometry args={[0.04, 0.04, 0.24, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[-0.48, 1.48, 0.92]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial
              color={cab.accent}
              emissive={cab.accent}
              emissiveIntensity={1.2}
            />
          </mesh>
          {/* 3 Colorful Arcade Push Buttons */}
          {[
            [0.18, '#ef4444'],
            [0.44, '#fbbf24'],
            [0.7, '#34d399'],
          ].map(([bx, bcol], bIdx) => (
            <mesh key={bIdx} position={[bx as number, 1.25, 0.94]}>
              <cylinderGeometry args={[0.085, 0.095, 0.08, 10]} />
              <meshStandardMaterial
                color={bcol as string}
                emissive={bcol as string}
                emissiveIntensity={0.85}
              />
            </mesh>
          ))}
          {/* Coin slot detail */}
          <mesh position={[0, 0.56, 0.59]}>
            <boxGeometry args={[0.42, 0.34, 0.06]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.58, 0.63]}>
            <boxGeometry args={[0.16, 0.09, 0.02]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.4} />
          </mesh>
          {/* Top illuminated marquee box */}
          <mesh position={[0, 3.1, 0.48]} castShadow>
            <boxGeometry args={[2.18, 0.72, 0.58]} />
            <meshStandardMaterial color={cab.bodyColor} roughness={0.38} />
          </mesh>
          <mesh position={[0, 3.1, 0.78]}>
            <planeGeometry args={[2.0, 0.62]} />
            <meshStandardMaterial
              map={signTextures[cab.id]}
              emissive="#ffffff"
              emissiveMap={signTextures[cab.id]}
              emissiveIntensity={0.42}
              roughness={0.3}
            />
          </mesh>
          {/* Floating neon holo-crystal above each machine */}
          <mesh
            ref={(el) => {
              holoRefs.current[idx] = el;
            }}
            position={[0, 4.25, 0]}
          >
            <octahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial
              color={cab.accent}
              emissive={cab.accent}
              emissiveIntensity={1.6}
              roughness={0.18}
            />
          </mesh>
        </group>
      ))}

      {/* RETURN PORTAL BACK TO KIMU PLAZA */}
      <PortalArch3D
        theme="return"
        position={[0, 0, 15.8]}
        rotationY={Math.PI}
        signTexture={signTextures.return}
      />

      {/* ROAMING ARCADE HOST — HEDY LAMARR */}
      {npcs.map((npc) => (
        <NPCMesh
          key={npc.id}
          npc={npc}
          runtimeRef={runtimeRef}
          contactShadowTex={textures.contactShadow}
        />
      ))}
    </group>
  );
};

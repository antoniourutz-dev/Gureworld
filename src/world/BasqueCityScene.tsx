import { Village, FountainSong, PlazaPaving } from './Village';
import { footprints } from './villagePlan';
import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppLanguage, GraphicsQuality, SkyPreset } from '../types/world';
import {
  TREASURE_CHESTS,
  TreasureChestDef,
  groundHeightAt,
  isOnBridge,
  riverCenterX,
} from '../systems/CollisionSystem';
import { NPCSystem } from '../systems/NPCSystem';
import { getPortalSignCopy } from '../systems/i18n';
import { ProceduralTextureSet, createSignTexture } from './ProceduralTextures';
import { NPCMesh } from './NPCMesh';
import { FunZones3D } from './FunZones3D';
import { PortalArch3D } from './PortalArch3D';
import { ValleyLivingDetails } from './ValleyLivingDetails';
import { WorldRuntimeState } from './RuntimeBridge';

interface BasqueCitySceneProps {
  textures: ProceduralTextureSet;
  graphicsQuality: GraphicsQuality;
  skyPreset: SkyPreset;
  language: AppLanguage;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  waterStage: number;
  questTargetPos: [number, number, number] | null;
  collectedStars: string[];
  collectedChests: string[];
  foundGaltzagorris: string[];
  masteryScore: number;
  arenaRaceActive: boolean;
  arenaRaceRingIndex: number;
  zientziaCompleted: boolean;
}

interface TreasureChest3DProps {
  chest: TreasureChestDef;
  opened: boolean;
  darkTimberMat: THREE.Material;
  brassMat: THREE.Material;
}

const TreasureChest3D: React.FC<TreasureChest3DProps> = ({
  chest,
  opened,
  darkTimberMat,
  brassMat,
}) => {
  const lidRef = useRef<THREE.Group>(null);
  const gemRef = useRef<THREE.Mesh>(null);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    if (lidRef.current) {
      const targetAngle = opened ? -1.42 : 0;
      lidRef.current.rotation.x = THREE.MathUtils.damp(
        lidRef.current.rotation.x,
        targetAngle,
        7.5,
        dt
      );
    }
    if (gemRef.current && !opened) {
      gemRef.current.position.y = 1.25 + Math.sin(t * 3.0 + chest.position[0]) * 0.14;
      gemRef.current.rotation.y = t * 2.1;
    }
  });

  const groundY =
    chest.position[1] > 0.2
      ? chest.position[1]
      : groundHeightAt(chest.position[0], chest.position[2], 'exterior');

  return (
    <group
      position={[chest.position[0], groundY, chest.position[2]]}
      rotation={[0, chest.rotationY, 0]}
    >
      {/* Stone plinth */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[1.28, 0.12, 0.88]} />
        <meshStandardMaterial color="#8c887d" roughness={0.85} />
      </mesh>
      {/* Chest lower timber box */}
      <mesh position={[0, 0.36, 0]} material={darkTimberMat} castShadow receiveShadow>
        <boxGeometry args={[1.08, 0.5, 0.72]} />
      </mesh>
      {/* Brass side bands & front lock */}
      <mesh position={[-0.36, 0.36, 0]} material={brassMat}>
        <boxGeometry args={[0.1, 0.52, 0.76]} />
      </mesh>
      <mesh position={[0.36, 0.36, 0]} material={brassMat}>
        <boxGeometry args={[0.1, 0.52, 0.76]} />
      </mesh>
      <mesh position={[0, 0.44, 0.38]} material={brassMat}>
        <boxGeometry args={[0.18, 0.22, 0.08]} />
      </mesh>
      {/* Inner gold coins mound visible when lid opens */}
      <mesh position={[0, 0.56, 0]}>
        <boxGeometry args={[0.88, 0.14, 0.52]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={opened ? 0.55 : 0.15}
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>
      {/* Hinged chest lid (pivots cleanly around back edge z = -0.36) */}
      <group ref={lidRef} position={[0, 0.61, -0.36]}>
        <mesh position={[0, 0.15, 0.36]} material={darkTimberMat} castShadow>
          <boxGeometry args={[1.1, 0.28, 0.74]} />
        </mesh>
        <mesh position={[-0.36, 0.16, 0.36]} material={brassMat}>
          <boxGeometry args={[0.11, 0.3, 0.78]} />
        </mesh>
        <mesh position={[0.36, 0.16, 0.36]} material={brassMat}>
          <boxGeometry args={[0.11, 0.3, 0.78]} />
        </mesh>
      </group>
      {/* Shimmering unopened treasure beacon gem */}
      {!opened && (
        <mesh ref={gemRef} position={[0, 1.25, 0]}>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f59e0b"
            emissiveIntensity={1.6}
            roughness={0.18}
          />
        </mesh>
      )}
    </group>
  );
};

/**
 * Deterministic pseudo-random helper so forests and rocks always generate cleanly
 * without blocking buildings or walkways.
 */
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function isClearOfStructures(x: number, z: number): boolean {
  // Keep Kimu Plaza and central hub open
  if (Math.hypot(x, z) < 20) return false;
  if (footprints.some(b => x>b.minX-1 && x<b.maxX+1 && z>b.minZ-1 && z<b.maxZ+1)) return false;
  // Keep main avenues clear
  if (Math.abs(z) < 6.5 && x > -5 && x < 62) return false; // Bridge avenue
  if (Math.abs(x) < 6.5 && z < 10 && z > -68) return false; // Arena avenue
  // Keep diagonal paths clear
  if (Math.abs(x - z) < 6 && Math.hypot(x, z) < 42) return false;
  if (Math.abs(x + z) < 6 && Math.hypot(x, z) < 42) return false;
  // Keep river channel clear
  if (Math.abs(x - riverCenterX(z)) < 7.8) return false;
  // Keep buildings clear
  if (Math.hypot(x + 30, z + 24) < 16) return false; // Ku
  if (Math.hypot(x - 28, z + 24) < 16) return false; // Doinu
  if (Math.hypot(x + 28, z - 26) < 16) return false; // Bira
  if (Math.hypot(x - 24, z - 26) < 12) return false; // Nire Etxea
  if (Math.hypot(x - 65, z) < 17) return false; // Zientzia Gunea
  if (Math.hypot(x, z - 32) < 12) return false; // Natura Portal (South)
  if (Math.hypot(x, z - 56) < 12) return false; // Historia Portal (Far South)
  if (Math.abs(x) < 5.5 && z > 10 && z < 60) return false; // South Natura & Historia avenue
  if (Math.hypot(x, z + 52) < 21) return false; // IkasiGune Arena
  if (Math.hypot(x - 24, z + 3) < 12) return false; // Jolas Parkea
  if (Math.hypot(x + 19, z) < 8.5) return false; // Plaza Sonora
  if (Math.hypot(x + 36, z) < 12) return false; // Arcade Portal (West)
  if (Math.abs(z) < 5.2 && x < -14 && x > -40) return false; // West Arcade avenue
  if (Math.hypot(x - 13.8, z - 12.8) < 6.5) return false; // Shop Kiosk
  if (Math.hypot(x + 11.8, z - 14.2) < 5.5) return false; // Story Lantern Totem
  return true;
}

export const BasqueCityScene: React.FC<BasqueCitySceneProps> = ({
  textures,
  graphicsQuality,
  skyPreset,
  language,
  runtimeRef,
  waterStage,
  questTargetPos,
  collectedStars,
  collectedChests,
  foundGaltzagorris,
  masteryScore,
  arenaRaceActive,
  arenaRaceRingIndex,
  zientziaCompleted,
}) => {
  const windBladesRef = useRef<THREE.Group>(null);
  const kuSculptureRef = useRef<THREE.Group>(null);
  const fountainJetRef = useRef<THREE.Mesh>(null);
  const fountainDropletsRef = useRef<THREE.Group>(null);
  const wheelSplashRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Group>(null);
  const waterwheelRef = useRef<THREE.Group>(null);
  const txalupaRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Group>(null);
  const storyBookRef = useRef<THREE.Group>(null);
  const shopCrownRef = useRef<THREE.Mesh>(null);
  const butterfliesRef = useRef<THREE.Group>(null);

  const isEvening = skyPreset === 'sunset' || skyPreset === 'night';
  const isNight = skyPreset === 'night';

  const trunkInstRef = useRef<THREE.InstancedMesh>(null);
  const canopyLowInstRef = useRef<THREE.InstancedMesh>(null);
  const canopyTopInstRef = useRef<THREE.InstancedMesh>(null);
  const rockInstRef = useRef<THREE.InstancedMesh>(null);
  const flowerInstRef = useRef<THREE.InstancedMesh>(null);

  const treeCount = graphicsQuality === 'low' ? 70 : graphicsQuality === 'medium' ? 120 : 175;
  const rockCount = graphicsQuality === 'low' ? 28 : 48;
  const flowerCount = graphicsQuality === 'low' ? 60 : graphicsQuality === 'medium' ? 120 : 180;

  // Shared materials library (reused across all buildings to minimize shader switches)
  const mats = useMemo(() => {
    return {
      limestone: new THREE.MeshStandardMaterial({
        map: textures.limestone,
        bumpMap: textures.limestoneBump,
        bumpScale: 0.085,
        color: '#ebe6dc',
        roughness: 0.84,
        metalness: 0.04,
      }),
      warmPlaster: new THREE.MeshStandardMaterial({
        color: '#f2ece1',
        roughness: 0.88,
        metalness: 0.02,
      }),
      timber: new THREE.MeshStandardMaterial({
        map: textures.timber,
        bumpMap: textures.timberBump,
        bumpScale: 0.055,
        color: '#c9976c',
        roughness: 0.7,
        metalness: 0.05,
      }),
      darkTimber: new THREE.MeshStandardMaterial({
        map: textures.timber,
        bumpMap: textures.timberBump,
        bumpScale: 0.06,
        color: '#6d4a32',
        roughness: 0.74,
        metalness: 0.06,
      }),
      slateRoof: new THREE.MeshStandardMaterial({
        map: textures.slateRoof,
        bumpMap: textures.slateRoofBump,
        bumpScale: 0.09,
        color: '#4f606e',
        roughness: 0.65,
        metalness: 0.16,
      }),
      plazaStone: new THREE.MeshStandardMaterial({
        map: textures.plazaStone,
        bumpMap: textures.plazaStoneBump,
        bumpScale: 0.045,
        color: '#d6d2c8',
        roughness: 0.8,
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: 0,
        polygonOffsetUnits: 0,
      }),
      pathStone: new THREE.MeshStandardMaterial({
        map: textures.plazaStone,
        bumpMap: textures.plazaStoneBump,
        bumpScale: 0.045,
        color: '#ccc6b9',
        roughness: 0.83,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: 0,
        polygonOffsetUnits: 0,
      }),
      blueGlass: new THREE.MeshPhysicalMaterial({
        color: '#3c96e6',
        emissive: '#38bdf8',
        emissiveIntensity: 0.06,
        roughness: 0.12,
        metalness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: 0.76,
      }),
      amberGlass: new THREE.MeshPhysicalMaterial({
        color: '#e59a47',
        emissive: '#fbbf24',
        emissiveIntensity: 0.08,
        roughness: 0.14,
        metalness: 0.12,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.72,
      }),
      clearGlass: new THREE.MeshPhysicalMaterial({
        color: '#cce5ee',
        emissive: '#fde68a',
        emissiveIntensity: 0.04,
        roughness: 0.1,
        metalness: 0.1,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.6,
      }),
      brushedBrass: new THREE.MeshStandardMaterial({
        color: '#d9b35b',
        roughness: 0.24,
        metalness: 0.88,
      }),
      darkSteel: new THREE.MeshStandardMaterial({
        color: '#2c3945',
        roughness: 0.36,
        metalness: 0.74,
      }),
      whiteTech: new THREE.MeshStandardMaterial({
        color: '#edf2f5',
        roughness: 0.4,
        metalness: 0.16,
      }),
      solarBlue: new THREE.MeshStandardMaterial({
        color: '#1b3e6e',
        roughness: 0.18,
        metalness: 0.65,
      }),
      water: new THREE.MeshPhysicalMaterial({
        map: textures.waterRipple,
        bumpMap: textures.waterRippleBump,
        bumpScale: 0.11,
        color: '#3da8bd',
        roughness: 0.12,
        metalness: 0.1,
        clearcoat: 0.92,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: 0.88,
      }),
      waterFoam: new THREE.MeshStandardMaterial({
        color: '#e0f7ff',
        emissive: '#7dd3fc',
        emissiveIntensity: 0.25,
        roughness: 0.2,
        transparent: true,
        opacity: 0.78,
      }),
      portalKu: new THREE.MeshStandardMaterial({
        color: '#3c96e6',
        emissive: '#2274c7',
        emissiveIntensity: 0.8,
        roughness: 0.3,
      }),
      portalDoinu: new THREE.MeshStandardMaterial({
        color: '#e58c38',
        emissive: '#c46a1c',
        emissiveIntensity: 0.8,
        roughness: 0.3,
      }),
      portalBira: new THREE.MeshStandardMaterial({
        color: '#3eb476',
        emissive: '#248050',
        emissiveIntensity: 0.8,
        roughness: 0.3,
      }),
      portalEtxea: new THREE.MeshStandardMaterial({
        color: '#e0b35e',
        emissive: '#a87828',
        emissiveIntensity: 0.65,
        roughness: 0.35,
      }),
      trunk: new THREE.MeshStandardMaterial({
        color: '#634733',
        roughness: 0.9,
        metalness: 0.02,
      }),
      foliage: (() => {
        const m = new THREE.MeshStandardMaterial({
          color: '#ffffff',
          roughness: 0.82,
          metalness: 0.02,
        });
        m.userData.windTime = { value: 0 };
        m.onBeforeCompile = (shader) => {
          shader.uniforms.uWindTime = m.userData.windTime;
          shader.vertexShader = shader.vertexShader
            .replace(
              '#include <common>',
              `#include <common>
               uniform float uWindTime;`
            )
            .replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
               #ifdef USE_INSTANCING
                 vec3 instPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
                 float phase = instPos.x * 0.23 + instPos.z * 0.19;
               #else
                 float phase = 0.0;
               #endif
               float heightMask = smoothstep(-0.4, 1.4, position.y);
               float gust = sin(uWindTime * 1.45 + phase) * 0.11 + cos(uWindTime * 2.3 + phase * 1.7) * 0.04;
               transformed.x += gust * heightMask;
               transformed.z += cos(uWindTime * 1.18 + phase * 1.3) * 0.075 * heightMask;`
            );
        };
        m.customProgramCacheKey = () => 'basque-foliage-wind-v1';
        return m;
      })(),
      rock: new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.88,
        metalness: 0.04,
      }),
      terracotta: new THREE.MeshStandardMaterial({
        color: '#b85a3d',
        roughness: 0.78,
        metalness: 0.04,
      }),
    };
  }, [textures]);

  // Stylized animated Basque river shader (flowing ripples, frothy banks, sunlit sparkles, tone-mapped)
  const riverMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uDeepColor: { value: new THREE.Color('#196c87') },
        uShallowColor: { value: new THREE.Color('#42b6c9') },
        uSkyColor: { value: new THREE.Color('#b9e4f7') },
        uFoamColor: { value: new THREE.Color('#eefcff') },
        uSparkle: { value: 0.55 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        uniform float uTime;
        void main() {
          vUv = uv;
          vec3 pos = position;
          pos.y += sin(uv.y * 5.0 - uTime * 2.2 + uv.x * 4.0) * 0.032;
          vec4 wp = modelMatrix * vec4(pos, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uDeepColor;
        uniform vec3 uShallowColor;
        uniform vec3 uSkyColor;
        uniform vec3 uFoamColor;
        uniform float uSparkle;
        varying vec2 vUv;
        varying vec3 vWorldPos;

        void main() {
          float flow = vUv.y * 2.4 - uTime * 0.95;
          float waveA = sin(flow * 4.2 + sin(vUv.x * 7.5 + uTime * 0.9) * 1.4);
          float waveB = cos(flow * 6.8 - vUv.x * 11.0 + uTime * 1.3);
          float caustic = smoothstep(0.38, 0.92, (waveA + waveB) * 0.5 + 0.5);

          float bankDist = abs(vUv.x - 0.5) * 2.0;
          vec3 col = mix(uDeepColor, uShallowColor, smoothstep(0.15, 0.92, bankDist) * 0.72 + caustic * 0.22);

          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(1.0 - max(viewDir.y, 0.0), 3.0);
          col = mix(col, uSkyColor, clamp(fresnel * 0.55, 0.0, 0.55));

          float foamEdge = smoothstep(0.76, 0.96, bankDist + sin(flow * 5.0 + vUv.x * 6.0) * 0.055);
          float glint = pow(max(0.0, sin(flow * 9.0 + vUv.x * 14.0) * cos(flow * 5.5 - vUv.x * 9.0)), 6.0) * uSparkle;
          col = mix(col, uFoamColor, foamEdge * 0.78);
          col += uFoamColor * (caustic * 0.1 + glint * 0.7);

          float alpha = mix(0.86, 0.52, smoothstep(0.86, 1.0, bankDist));
          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
  }, []);

  useEffect(() => {
    const palette: Record<SkyPreset, { deep: string; shallow: string; sky: string; foam: string; sparkle: number }> = {
      morning: { deep: '#1b6d8a', shallow: '#46b8c9', sky: '#cbe9f7', foam: '#f0fdff', sparkle: 0.58 },
      noon: { deep: '#166f94', shallow: '#3fc2d4', sky: '#b8e3fa', foam: '#ffffff', sparkle: 0.72 },
      sunset: { deep: '#244b6d', shallow: '#4c8b9c', sky: '#f6bc87', foam: '#ffe7cc', sparkle: 0.64 },
      night: { deep: '#0b223a', shallow: '#164566', sky: '#3d6394', foam: '#9ec8eb', sparkle: 0.34 },
    };
    const p = palette[skyPreset];
    riverMat.uniforms.uDeepColor.value.set(p.deep);
    riverMat.uniforms.uShallowColor.value.set(p.shallow);
    riverMat.uniforms.uSkyColor.value.set(p.sky);
    riverMat.uniforms.uFoamColor.value.set(p.foam);
    riverMat.uniforms.uSparkle.value = p.sparkle;
  }, [riverMat, skyPreset]);

  useEffect(() => () => riverMat.dispose(), [riverMat]);

  // Architectural sign textures for the 6 Dimensional Portals & Valley Landmarks (localized!)
  const signs = useMemo(() => {
    const kuCopy = getPortalSignCopy('ku', language);
    const doinuCopy = getPortalSignCopy('doinu', language);
    const biraCopy = getPortalSignCopy('bira', language);
    const zientziaCopy = getPortalSignCopy('zientzia', language);
    const naturaCopy = getPortalSignCopy('natura', language);
    const historiaCopy = getPortalSignCopy('historia', language);
    const artCopy = getPortalSignCopy('arte', language);
    const arte = createSignTexture(artCopy.title, artCopy.subtitle, '#ff579e');
    const arcadeCopy = getPortalSignCopy('arcade', language);
    const etxeaCopy = getPortalSignCopy('etxea', language);
    const arenaCopy = getPortalSignCopy('arena', language);
    const misionesCopy = getPortalSignCopy('misiones', language);
    const shopCopy = getPortalSignCopy('shop', language);
    const storiesCopy = getPortalSignCopy('stories', language);

    const ku = createSignTexture(kuCopy.title, kuCopy.subtitle, '#38bdf8');
    const doinu = createSignTexture(doinuCopy.title, doinuCopy.subtitle, '#f59e0b');
    const bira = createSignTexture(biraCopy.title, biraCopy.subtitle, '#34d399');
    const zientzia = createSignTexture(zientziaCopy.title, zientziaCopy.subtitle, '#22d3ee');
    const natura = createSignTexture(naturaCopy.title, naturaCopy.subtitle, '#10b981');
    const historia = createSignTexture(historiaCopy.title, historiaCopy.subtitle, '#f59e0b');
    const arcade = createSignTexture(arcadeCopy.title, arcadeCopy.subtitle, '#e879f9');
    const etxea = createSignTexture(etxeaCopy.title, etxeaCopy.subtitle, '#c28b48');
    const arena = createSignTexture(arenaCopy.title, arenaCopy.subtitle, '#c9564a');
    const misiones = createSignTexture(misionesCopy.title, misionesCopy.subtitle, '#2ea873');
    const shop = createSignTexture(shopCopy.title, shopCopy.subtitle, '#f59e0b');
    const stories = createSignTexture(storiesCopy.title, storiesCopy.subtitle, '#fb7185');
    const dirNorth = createSignTexture(
      language === 'eu' ? '↑ ENGLISH · KU' : language === 'en' ? '↑ ENGLISH · KU' : '↑ INGLÉS · KU',
      language === 'eu' ? 'Iparraldea' : language === 'en' ? 'North Portals' : 'Portales Norte',
      '#38bdf8'
    );
    const dirEast = createSignTexture(
      language === 'eu' ? '→ ARTE · ZIENTZIA' : language === 'en' ? '→ ART · SCIENCE' : '→ ARTE · CIENCIA',
      language === 'eu' ? 'Zubia eta Behatokia' : language === 'en' ? 'Bridge & Lab' : 'Puente y Ciencia',
      '#f59e0b'
    );
    const dirSouth = createSignTexture(
      language === 'eu' ? '↓ NATURA · HISTORIA' : language === 'en' ? '↓ NATURE · HISTORY' : '↓ NATURA · HISTORIA',
      language === 'eu' ? 'Hegoaldeko bidea' : language === 'en' ? 'South Trail' : 'Ruta Sur',
      '#34d399'
    );
    return {
      ku,
      doinu,
      bira,
      zientzia,
      natura,
      historia,
      english: createSignTexture(
        'ENGLISH HARBOUR',
        language === 'eu' ? 'Hitz egin Pip-ekin' : language === 'en' ? 'Speak with Pip' : 'Habla con Pip',
        '#ffc64c'
      ),
      arte,
      arcade,
      etxea,
      arena,
      misiones,
      shop,
      stories,
      dirNorth,
      dirEast,
      dirSouth,
    };
  }, [language]);

  useEffect(() => {
    return () => {
      Object.values(signs).forEach((t) => t.dispose());
    };
  }, [signs]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  // Adjust architectural glass window glow dynamically for sunset & night skies
  useEffect(() => {
    const nightBoost = skyPreset === 'night' ? 0.55 : skyPreset === 'sunset' ? 0.26 : 0.05;
    mats.blueGlass.emissiveIntensity = nightBoost * 0.9;
    mats.amberGlass.emissiveIntensity = nightBoost * 1.15;
    mats.clearGlass.emissiveIntensity = nightBoost * 0.85;
  }, [mats, skyPreset]);

  // Sculpted Basque valley & surrounding rolling green mountains geometry
  const terrainGeo = useMemo(() => {
    const size = 320;
    const segments = 128;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cMeadow = new THREE.Color('#5c964c');
    const cHill = new THREE.Color('#3f7a44');
    const cPeak = new THREE.Color('#5a755e');
    const cBank = new THREE.Color('#a89e82');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      // Use groundHeightAt without bridge elevation so terrain flows cleanly under the bridge
      const y = isOnBridge(x, z)
        ? -1.25 * Math.max(0, 1 - Math.abs(x - riverCenterX(z)) / 6.8) ** 2
        : groundHeightAt(x, z, 'exterior');
      pos.setY(i, y);

      if (y < -0.18) {
        tmp.copy(cBank);
      } else if (y < 5) {
        tmp.copy(cMeadow).lerp(cHill, y / 5);
      } else {
        tmp.copy(cHill).lerp(cPeak, Math.min(1, (y - 5) / 24));
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Winding Basque river ribbon geometry
  const riverGeo = useMemo(() => {
    const lengthSegs = 90;
    const zMin = -140;
    const zMax = 140;
    const halfW = 5.4;
    const vertices: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= lengthSegs; i++) {
      const t = i / lengthSegs;
      const z = zMin + (zMax - zMin) * t;
      const cx = riverCenterX(z);
      vertices.push(cx - halfW, -0.34, z);
      vertices.push(cx + halfW, -0.34, z);
      uvs.push(0, t * 18, 1, t * 18);

      if (i < lengthSegs) {
        const base = i * 2;
        indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      riverGeo.dispose();
    };
  }, [terrainGeo, riverGeo]);

  // Arched bridge deck segments matching CollisionSystem groundHeightAt
  const bridgePlanks = useMemo(() => {
    const count = 16;
    const arr: { x: number; y: number; rotZ: number }[] = [];
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const x = 37.5 + t * 15.0;
      const y = Math.sin(t * Math.PI) * 1.15;
      const slope = (Math.cos(t * Math.PI) * Math.PI * 1.15) / 15.0;
      arr.push({ x, y, rotZ: Math.atan(slope) });
    }
    return arr;
  }, []);

  // Populate instanced Basque trees & limestone rocks
  useEffect(() => {
    const rand = seededRandom(202604);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (trunkInstRef.current && canopyLowInstRef.current && canopyTopInstRef.current) {
      const palette = ['#3d7a46', '#4a8a4b', '#336b42', '#5b964c', '#45804f'];
      let placed = 0;
      let guard = 0;
      while (placed < treeCount && guard < 2400) {
        guard++;
        const angle = rand() * Math.PI * 2;
        const r = 21 + Math.pow(rand(), 0.72) * 105;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        if (!isClearOfStructures(x, z)) continue;

        const y = groundHeightAt(x, z, 'exterior');
        if (y < -0.1) continue;

        const scale = 0.85 + rand() * 0.45;
        const yaw = rand() * Math.PI * 2;

        // Trunk (bottom-grounded)
        dummy.position.set(x, y + 1.45 * scale, z);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        trunkInstRef.current.setMatrixAt(placed, dummy.matrix);

        // Lower wide Basque oak canopy
        dummy.position.set(x, y + 3.4 * scale, z);
        dummy.scale.set(scale * 1.15, scale * 0.9, scale * 1.15);
        dummy.updateMatrix();
        canopyLowInstRef.current.setMatrixAt(placed, dummy.matrix);

        // Upper crown
        dummy.position.set(x + 0.25 * scale, y + 4.7 * scale, z - 0.15 * scale);
        dummy.scale.set(scale * 0.82, scale * 0.82, scale * 0.82);
        dummy.updateMatrix();
        canopyTopInstRef.current.setMatrixAt(placed, dummy.matrix);

        color.set(palette[placed % palette.length]);
        canopyLowInstRef.current.setColorAt(placed, color);
        color.offsetHSL(0.01, 0.04, 0.05);
        canopyTopInstRef.current.setColorAt(placed, color);

        placed++;
      }
      trunkInstRef.current.count = placed;
      canopyLowInstRef.current.count = placed;
      canopyTopInstRef.current.count = placed;
      trunkInstRef.current.instanceMatrix.needsUpdate = true;
      canopyLowInstRef.current.instanceMatrix.needsUpdate = true;
      canopyTopInstRef.current.instanceMatrix.needsUpdate = true;
      if (canopyLowInstRef.current.instanceColor) canopyLowInstRef.current.instanceColor.needsUpdate = true;
      if (canopyTopInstRef.current.instanceColor) canopyTopInstRef.current.instanceColor.needsUpdate = true;
      trunkInstRef.current.computeBoundingSphere();
      canopyLowInstRef.current.computeBoundingSphere();
      canopyTopInstRef.current.computeBoundingSphere();
    }

    if (rockInstRef.current) {
      let placed = 0;
      let guard = 0;
      while (placed < rockCount && guard < 800) {
        guard++;
        const angle = rand() * Math.PI * 2;
        const r = 24 + rand() * 72;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        if (!isClearOfStructures(x, z)) continue;
        const y = groundHeightAt(x, z, 'exterior');
        const s = 0.55 + rand() * 1.1;
        dummy.position.set(x, y + s * 0.35, z);
        dummy.rotation.set(rand() * 0.5, rand() * Math.PI * 2, rand() * 0.5);
        dummy.scale.set(s * 1.3, s * 0.72, s);
        dummy.updateMatrix();
        rockInstRef.current.setMatrixAt(placed, dummy.matrix);
        const shade = 0.62 + rand() * 0.16;
        color.setRGB(shade, shade - 0.01, shade - 0.03);
        rockInstRef.current.setColorAt(placed, color);
        placed++;
      }
      rockInstRef.current.count = placed;
      rockInstRef.current.instanceMatrix.needsUpdate = true;
      if (rockInstRef.current.instanceColor) rockInstRef.current.instanceColor.needsUpdate = true;
      rockInstRef.current.computeBoundingSphere();
    }

    if (flowerInstRef.current) {
      const flowerPalette = ['#fef08a', '#ffffff', '#fb7185', '#fde047', '#93c5fd'];
      let placed = 0;
      let guard = 0;
      while (placed < flowerCount && guard < 1200) {
        guard++;
        const angle = rand() * Math.PI * 2;
        const r = 17 + rand() * 52;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        if (!isClearOfStructures(x, z)) continue;
        const y = groundHeightAt(x, z, 'exterior');
        if (y < -0.05 || y > 4) continue;
        const s = 0.22 + rand() * 0.2;
        dummy.position.set(x, y + s * 0.55, z);
        dummy.rotation.set(0, rand() * Math.PI * 2, 0);
        dummy.scale.set(s, s * 0.85, s);
        dummy.updateMatrix();
        flowerInstRef.current.setMatrixAt(placed, dummy.matrix);
        color.set(flowerPalette[placed % flowerPalette.length]);
        flowerInstRef.current.setColorAt(placed, color);
        placed++;
      }
      flowerInstRef.current.count = placed;
      flowerInstRef.current.instanceMatrix.needsUpdate = true;
      if (flowerInstRef.current.instanceColor) flowerInstRef.current.instanceColor.needsUpdate = true;
      flowerInstRef.current.computeBoundingSphere();
    }
  }, [treeCount, rockCount, flowerCount]);

  // Animate flowing river water, wind turbine, waterwheel + splashes, fountain droplets, forest breeze & beacon
  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    // Flowing Basque river shader, fountain ripple drift & per-tree vertex wind
    riverMat.uniforms.uTime.value = t;
    if (mats.foliage.userData.windTime) {
      mats.foliage.userData.windTime.value = t;
    }
    textures.waterRipple.offset.y = (textures.waterRipple.offset.y - dt * 0.26) % 1;
    textures.waterRipple.offset.x = Math.sin(t * 0.35) * 0.06;
    textures.waterRippleBump.offset.y = textures.waterRipple.offset.y;
    textures.waterRippleBump.offset.x = textures.waterRipple.offset.x;

    if (windBladesRef.current) {
      windBladesRef.current.rotation.z -= dt * (zientziaCompleted ? 2.65 : 1.35);
    }
    if (waterwheelRef.current && waterStage >= 3) {
      waterwheelRef.current.rotation.x += dt * (zientziaCompleted ? 1.85 : 0.95);
    }
    if (wheelSplashRef.current) {
      const children = wheelSplashRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const phase = (t * (zientziaCompleted ? 2.3 : 1.5) + i / children.length) % 1;
        const droplet = children[i];
        droplet.position.set(
          -0.35 + ((i % 3) - 1) * 0.34,
          0.15 + Math.sin(phase * Math.PI) * 1.15,
          -1.45 - phase * 1.3
        );
        const s = Math.sin(phase * Math.PI) * 1.05;
        droplet.scale.setScalar(Math.max(0.01, s));
      }
    }
    if (txalupaRef.current) {
      txalupaRef.current.position.y = -0.22 + Math.sin(t * 2.1) * 0.08;
      txalupaRef.current.rotation.z = Math.sin(t * 1.6) * 0.05;
      txalupaRef.current.rotation.x = Math.cos(t * 1.3) * 0.03;
    }
    if (kuSculptureRef.current) {
      kuSculptureRef.current.rotation.y += dt * 0.55;
      kuSculptureRef.current.rotation.x = Math.sin(t * 0.8) * 0.15;
    }
    if (fountainJetRef.current) {
      fountainJetRef.current.scale.y = 0.88 + Math.sin(t * 5.2) * 0.14;
    }
    if (fountainDropletsRef.current) {
      const children = fountainDropletsRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const angle = (i / children.length) * Math.PI * 2 + t * 0.35;
        const phase = (t * 1.35 + i * 0.19) % 1;
        const radius = 0.25 + phase * 1.85;
        const arcY = 2.85 + Math.sin(phase * Math.PI) * 0.85 - phase * phase * 2.05;
        const drop = children[i];
        drop.position.set(Math.cos(angle) * radius, Math.max(0.84, arcY), Math.sin(angle) * radius);
        const s = 0.65 + Math.sin(phase * Math.PI) * 0.55;
        drop.scale.setScalar(s);
      }
    }
    if (beaconRef.current) {
      beaconRef.current.rotation.y += dt * 1.4;
      beaconRef.current.position.y = 3.2 + Math.sin(t * 2.8) * 0.35;
    }
    if (cloudsRef.current) {
      const children = cloudsRef.current.children;
      for (let i = 0; i < children.length; i++) {
        children[i].position.x += dt * (0.42 + (i % 3) * 0.14);
        if (children[i].position.x > 135) children[i].position.x = -135;
      }
    }
    if (storyBookRef.current) {
      storyBookRef.current.rotation.y += dt * 0.85;
      storyBookRef.current.position.y = 2.65 + Math.sin(t * 2.3) * 0.12;
    }
    if (shopCrownRef.current) {
      shopCrownRef.current.rotation.y += dt * 1.5;
      shopCrownRef.current.position.y = 1.68 + Math.sin(t * 2.8) * 0.08;
    }
    if (butterfliesRef.current) {
      const children = butterfliesRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const b = children[i];
        const baseA = (i / children.length) * Math.PI * 2 + t * (0.35 + (i % 3) * 0.08);
        const rad = 8.2 + (i % 3) * 2.2 + Math.sin(t * 1.4 + i) * 0.9;
        b.position.set(
          Math.cos(baseA) * rad,
          1.45 + Math.sin(t * 3.1 + i * 1.3) * 0.42,
          Math.sin(baseA) * rad
        );
        b.rotation.y = -baseA;
        const wingFlap = 0.45 + Math.abs(Math.sin(t * 11.5 + i)) * 0.75;
        b.scale.set(wingFlap, 1, 1);
      }
    }
  });

  const exteriorNPCs = useMemo(() => NPCSystem.getNPCsForScene('exterior'), []);

  // Arena perimeter column positions
  const arenaColumns = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * Math.PI * 2;
      const x = Math.cos(angle) * 16.5;
      const z = -52 + Math.sin(angle) * 14.5;
      const isSouthOpening = z > -40 && Math.abs(x) < 6.5;
      return { x, z, isSouthOpening, angle };
    });
  }, []);

  return (
    <group name="basque-city-exterior">
      <Village quality={graphicsQuality} sky={skyPreset} stage={waterStage} shadow={textures.contactShadow} />
      <PlazaPaving />
      <FountainSong runtimeRef={runtimeRef} stage={waterStage} />
      {/* TERRAIN & BASQUE GREEN MOUNTAINS */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial vertexColors map={textures.grass} roughness={0.92} metalness={0.02} />
      </mesh>

      {/* MEANDERING RIVER */}
      <mesh geometry={riverGeo} material={riverMat} />

      {/* ================================================================
          KIMU PLAZA (Center 0, 0, 0)
         ================================================================ */}
      <group name="kimu-plaza">
        {/* Main stone plaza floor */}
        <mesh position={[0, -0.02, 0]} receiveShadow material={mats.plazaStone}>
          <cylinderGeometry args={[15.5, 16.0, 0.08, 40]} />
        </mesh>
        {/* Outer limestone rim */}
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.limestone}>
          <ringGeometry args={[14.9, 15.6, 40]} />
        </mesh>

        {/* Stone pathways connecting Kimu Plaza to all districts */}
        {/* Path NW to Ku */}
        <mesh
          position={[-16, 0.025, -12]}
          rotation={[0, Math.atan2(30, 24), 0]}
          receiveShadow
          material={mats.pathStone}
        >
          <boxGeometry args={[3.4, 0.04, 34]} />
        </mesh>
        {/* Path NE to Doinu */}
        <mesh
          position={[15, 0.025, -12]}
          rotation={[0, -Math.atan2(28, 24), 0]}
          receiveShadow
          material={mats.pathStone}
        >
          <boxGeometry args={[3.4, 0.04, 33]} />
        </mesh>
        {/* Path SW to Bira */}
        <mesh
          position={[-15, 0.025, 13]}
          rotation={[0, -Math.atan2(28, 26), 0]}
          receiveShadow
          material={mats.pathStone}
        >
          <boxGeometry args={[3.4, 0.04, 34]} />
        </mesh>
        {/* Path SE to Nire Etxea */}
        <mesh
          position={[13, 0.025, 13]}
          rotation={[0, Math.atan2(24, 26), 0]}
          receiveShadow
          material={mats.pathStone}
        >
          <boxGeometry args={[3.0, 0.04, 30]} />
        </mesh>
        {/* Path North to IkasiGune Arena */}
        <mesh position={[0, 0.025, -24]} receiveShadow material={mats.pathStone}>
          <boxGeometry args={[3.8, 0.04, 28]} />
        </mesh>
        {/* Path South to Portal Natura & Portal Historia */}
        <mesh position={[0, 0.025, 22]} receiveShadow material={mats.pathStone}>
          <boxGeometry args={[3.6, 0.04, 19]} />
        </mesh>
        <mesh position={[0, 0.025, 44]} receiveShadow material={mats.pathStone}>
          <boxGeometry args={[3.6, 0.04, 21]} />
        </mesh>
        {/* Path East to River Bridge & Zientzia Gunea */}
        <mesh position={[26.5, 0.025, 0]} receiveShadow material={mats.pathStone}>
          <boxGeometry args={[24, 0.04, 3.8]} />
        </mesh>
        <mesh position={[57, 0.025, 0]} receiveShadow material={mats.pathStone}>
          <boxGeometry args={[12, 0.04, 3.8]} />
        </mesh>
        {/* Path West to Plaza Sonora & Portal Arcade */}
        <mesh position={[-25, 0.025, 0]} receiveShadow material={mats.pathStone}>
          <boxGeometry args={[20, 0.04, 3.2]} />
        </mesh>

        {/* Central Sculpted Stone Fountain */}
        <group position={[0, 0, 0]}>
          <mesh position={[0, 0.42, 0]} material={mats.limestone} castShadow receiveShadow>
            <cylinderGeometry args={[2.95, 3.15, 0.84, 24]} />
          </mesh>
          <mesh position={[0, 0.72, 0]} material={mats.water}>
            <cylinderGeometry args={[2.55, 2.55, 0.22, 24]} />
          </mesh>
          <mesh position={[0, 1.25, 0]} material={mats.limestone} castShadow>
            <cylinderGeometry args={[0.55, 0.82, 1.5, 16]} />
          </mesh>
          <mesh position={[0, 1.98, 0]} material={mats.limestone} castShadow>
            <cylinderGeometry args={[1.25, 0.65, 0.34, 20]} />
          </mesh>
          <mesh position={[0, 2.28, 0]} material={mats.brushedBrass}>
            <sphereGeometry args={[0.24, 14, 14]} />
          </mesh>
          {/* Animated water jet */}
          <mesh visible={waterStage >= 3} ref={fountainJetRef} position={[0, 2.72, 0]} material={mats.water}>
            <coneGeometry args={[0.38, 0.95, 14]} />
          </mesh>
          {/* Shimmering fountain parabolic spray droplets */}
          <group visible={waterStage >= 3} ref={fountainDropletsRef}>
            {Array.from({ length: 8 }, (_, idx) => (
              <mesh key={idx} material={mats.waterFoam}>
                <sphereGeometry args={[0.1, 8, 8]} />
              </mesh>
            ))}
          </group>
        </group>

        {/* 4 Terraced Flower Gardens & Timber Benches around Kimu Plaza */}
        {[
          [-10.5, -10.5, Math.PI * 0.25],
          [10.5, -10.5, -Math.PI * 0.25],
          [-10.5, 10.5, Math.PI * 0.75],
          [10.5, 10.5, -Math.PI * 0.75],
        ].map(([bx, bz, rot], idx) => (
          <group key={idx} position={[bx, 0, bz]} rotation={[0, rot, 0]}>
            {/* Bench seat & backrest */}
            <mesh position={[0, 0.5, 0]} material={mats.timber} castShadow>
              <boxGeometry args={[2.2, 0.12, 0.65]} />
            </mesh>
            <mesh position={[0, 0.88, -0.26]} rotation={[-0.14, 0, 0]} material={mats.timber} castShadow>
              <boxGeometry args={[2.2, 0.45, 0.1]} />
            </mesh>
            <mesh position={[-0.85, 0.26, 0]} material={mats.limestone} castShadow>
              <boxGeometry args={[0.22, 0.52, 0.55]} />
            </mesh>
            <mesh position={[0.85, 0.26, 0]} material={mats.limestone} castShadow>
              <boxGeometry args={[0.22, 0.52, 0.55]} />
            </mesh>
            {/* Flanking limestone planter with greenery */}
            <mesh position={[0, 0.34, -1.2]} material={mats.limestone} castShadow>
              <boxGeometry args={[2.4, 0.68, 0.95]} />
            </mesh>
            <mesh position={[-0.55, 0.88, -1.2]}>
              <dodecahedronGeometry args={[0.45, 0]} />
              <meshStandardMaterial color="#3d8a52" roughness={0.82} />
            </mesh>
            <mesh position={[0.55, 0.84, -1.2]}>
              <dodecahedronGeometry args={[0.4, 0]} />
              <meshStandardMaterial color="#4e9e56" roughness={0.82} />
            </mesh>
          </group>
        ))}

        {/* Mission Board */}
        <group position={[-5.5, 0, 7.5]} rotation={[0, 0.38, 0]}>
          <mesh position={[-0.95, 1.35, 0]} material={mats.darkTimber} castShadow>
            <boxGeometry args={[0.18, 2.7, 0.18]} />
          </mesh>
          <mesh position={[0.95, 1.35, 0]} material={mats.darkTimber} castShadow>
            <boxGeometry args={[0.18, 2.7, 0.18]} />
          </mesh>
          <mesh position={[0, 1.65, 0]} material={mats.darkTimber} castShadow>
            <boxGeometry args={[2.0, 1.25, 0.12]} />
          </mesh>
          <mesh position={[0, 1.65, 0.08]}>
            <planeGeometry args={[1.82, 0.62]} />
            <meshStandardMaterial map={signs.misiones} roughness={0.45} />
          </mesh>
          {/* Small slate pitched rain cap */}
          <mesh position={[0, 2.58, 0]} material={mats.slateRoof} castShadow>
            <boxGeometry args={[2.4, 0.18, 0.72]} />
          </mesh>
        </group>

        {/* Directional Signpost */}
        <group position={[5.5, 0, 7.5]}>
          <mesh position={[0, 1.45, 0]} material={mats.darkTimber} castShadow>
            <cylinderGeometry args={[0.13, 0.16, 2.9, 10]} />
          </mesh>
          <group position={[-0.55, 2.38, -0.25]} rotation={[0, 0.55, 0]}>
            <mesh material={mats.timber} castShadow>
              <boxGeometry args={[1.38, 0.34, 0.08]} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <planeGeometry args={[1.28, 0.28]} />
              <meshStandardMaterial map={signs.dirNorth} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0, -0.045]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.28, 0.28]} />
              <meshStandardMaterial map={signs.dirNorth} roughness={0.45} />
            </mesh>
          </group>
          <group position={[0.55, 1.98, -0.25]} rotation={[0, -0.55, 0]}>
            <mesh material={mats.timber} castShadow>
              <boxGeometry args={[1.38, 0.34, 0.08]} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <planeGeometry args={[1.28, 0.28]} />
              <meshStandardMaterial map={signs.dirEast} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0, -0.045]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.28, 0.28]} />
              <meshStandardMaterial map={signs.dirEast} roughness={0.45} />
            </mesh>
          </group>
          <group position={[-0.48, 1.58, 0.32]} rotation={[0, -0.5, 0]}>
            <mesh material={mats.timber} castShadow>
              <boxGeometry args={[1.32, 0.34, 0.08]} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <planeGeometry args={[1.22, 0.28]} />
              <meshStandardMaterial map={signs.dirSouth} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0, -0.045]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.22, 0.28]} />
              <meshStandardMaterial map={signs.dirSouth} roughness={0.45} />
            </mesh>
          </group>
          <mesh position={[0, 2.96, 0]} material={mats.brushedBrass}>
            <sphereGeometry args={[0.16, 12, 12]} />
          </mesh>
        </group>
      </group>

      {/* ================================================================
          ARCHED STONE & TIMBER RIVER BRIDGE (x: 37.5..52.5, z: -3..3)
         ================================================================ */}
      <group name="river-bridge">
        {bridgePlanks.map((p, idx) => (
          <mesh
            key={idx}
            position={[p.x, p.y - 0.12, 0]}
            rotation={[0, 0, p.rotZ]}
            material={mats.timber}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1.05, 0.24, 5.8]} />
          </mesh>
        ))}
        {/* Stone parapets & posts */}
        {[-3.05, 3.05].map((rz, side) => (
          <group key={side}>
            {bridgePlanks
              .filter((_, idx) => idx % 2 === 0)
              .map((p, idx) => (
                <mesh key={idx} position={[p.x, p.y + 0.48, rz]} material={mats.limestone} castShadow>
                  <boxGeometry args={[0.42, 1.05, 0.36]} />
                </mesh>
              ))}
            <mesh position={[45, 1.25, rz]} material={mats.darkTimber} castShadow>
              <boxGeometry args={[14.6, 0.16, 0.22]} />
            </mesh>
          </group>
        ))}
        {/* Stone bridge abutments */}
        <mesh position={[37.8, 0.1, 0]} material={mats.limestone} castShadow>
          <boxGeometry args={[1.4, 1.2, 6.6]} />
        </mesh>
        <mesh position={[52.2, 0.1, 0]} material={mats.limestone} castShadow>
          <boxGeometry args={[1.4, 1.2, 6.6]} />
        </mesh>
      </group>

      {/* ================================================================
          LIVING RIVER DETAILS: HYDRO WATERWHEEL (ERROTA) & BASQUE TXALUPA BOAT
         ================================================================ */}
      <group name="river-hydro-waterwheel" position={[50.8, 0.2, 11.5]}>
        <mesh position={[0.9, 1.1, 0]} material={mats.limestone} castShadow>
          <boxGeometry args={[1.2, 2.4, 2.4]} />
        </mesh>
        <group ref={waterwheelRef} position={[-0.35, 1.25, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={mats.darkTimber} castShadow>
            <cylinderGeometry args={[0.24, 0.24, 1.7, 10]} />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]} material={mats.timber}>
            <torusGeometry args={[1.85, 0.12, 8, 22]} />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} rotation={[(i * Math.PI) / 4, 0, 0]} material={mats.darkTimber} castShadow>
              <boxGeometry args={[0.21, 3.7, 0.15]} />
            </mesh>
          ))}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[0, Math.cos(a) * 1.85, Math.sin(a) * 1.85]}
                rotation={[a, 0, 0]}
                material={mats.timber}
                castShadow
              >
                <boxGeometry args={[1.1, 0.14, 0.56]} />
              </mesh>
            );
          })}
        </group>
        {/* Dynamic waterwheel splash droplets */}
        <group ref={wheelSplashRef} visible={waterStage >= 3}>
          {Array.from({ length: 6 }, (_, idx) => (
            <mesh key={idx} material={mats.waterFoam}>
              <sphereGeometry args={[0.14, 7, 7]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Traditional Basque wooden river boat (Txalupa) moored south of bridge */}
      <group
        ref={txalupaRef}
        name="basque-river-txalupa"
        position={[46.8, -0.22, -13.5]}
        rotation={[0, 0.18, 0]}
      >
        <mesh position={[0, 0.18, 0]} material={mats.darkTimber} castShadow>
          <boxGeometry args={[1.55, 0.45, 4.4]} />
        </mesh>
        <mesh position={[0, 0.36, 0]} material={mats.terracotta}>
          <boxGeometry args={[1.64, 0.12, 4.48]} />
        </mesh>
        <mesh position={[0, 0.35, -0.7]} material={mats.timber}>
          <boxGeometry args={[1.38, 0.1, 0.42]} />
        </mesh>
        <mesh position={[0, 0.35, 0.8]} material={mats.timber}>
          <boxGeometry args={[1.38, 0.1, 0.42]} />
        </mesh>
        <mesh position={[0, 0.62, 2.05]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={1.2} />
        </mesh>
      </group>

      {/* ================================================================
          4 MONUMENTAL DIMENSIONAL PORTALS AROUND KIMU PLAZA
         ================================================================ */}
      {/* 1. PORTAL DE KU — ARCHIPIÉLAGO GEOMÉTRICO (MATEMÁTICAS) */}
      <PortalArch3D theme="ku" position={[-28, 0, -22]} rotationY={Math.PI * 0.25} signTexture={signs.ku} />

      {/* 2. PORTAL DE DOINU — ISLAS SINFÓNICAS (MÚSICA) */}
      <PortalArch3D
        theme="doinu"
        position={[26, 0, -22]}
        rotationY={-Math.PI * 0.25}
        signTexture={signs.doinu}
      />

      {/* 3. PORTAL DE BIRA — BOSQUE DE LAS LEYENDAS (EUSKERA) */}
      <PortalArch3D
        theme="bira"
        position={[-26, 0, 24]}
        rotationY={Math.PI * 0.75}
        signTexture={signs.bira}
      />

      {/* 5. PORTAL DE NATURA — VALLE DE LA BIOSFERA (NATURALEZA, Sur de Kimu Plaza) */}
      <PortalArch3D
        theme="natura"
        position={[0, 0, 32]}
        rotationY={Math.PI}
        scale={1.04}
        signTexture={signs.natura}
      />

      {/* 6. PORTAL DE HISTORIA — CIUDADELA DEL TIEMPO (Sur Extendido) */}
      <PortalArch3D
        theme="historia"
        position={[0, 0, 56]}
        rotationY={Math.PI}
        scale={1.06}
        signTexture={signs.historia}
      />

      {/* 7. PORTAL ARCADE — SALÓN NEO-RETRO (Oeste de Plaza Sonora) */}
      <PortalArch3D theme="english" position={[0,0,-22]} rotationY={0} signTexture={signs.english}/>
      <PortalArch3D theme="arte" position={[20, 0, 0]} rotationY={-Math.PI / 2} signTexture={signs.arte} />
      <PortalArch3D
        theme="arcade"
        position={[-36, 0, 0]}
        rotationY={Math.PI / 2}
        scale={1.06}
        signTexture={signs.arcade}
      />

      {/* Animated Glowing Plaza Butterflies / Fireflies & Southern Lantern Posts */}
      <group ref={butterfliesRef} name="plaza-butterflies">
        {['#fde047', '#f472b6', '#38bdf8', '#a3e635', '#fb923c', '#c084fc'].map((col, idx) => (
          <mesh key={idx}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={1.15} roughness={0.25} />
          </mesh>
        ))}
      </group>
      {[
        [-2.8, 39],
        [2.8, 39],
        [-2.8, 49],
        [2.8, 49],
      ].map(([lx, lz], idx) => (
        <group key={`south-lantern-${idx}`} position={[lx, 0, lz]}>
          <mesh position={[0, 1.35, 0]} material={mats.limestone} castShadow>
            <cylinderGeometry args={[0.14, 0.22, 2.7, 8]} />
          </mesh>
          <mesh position={[0, 2.82, 0]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={1.35} />
          </mesh>
        </group>
      ))}

      {/* ================================================================
          3D SHOP KIOSK — IKASIGUNE DENDA (13.8, 0, 12.8)
         ================================================================ */}
      <group name="shop-kiosk-denda" position={[13.8, 0, 12.8]} rotation={[0, -Math.PI * 0.75, 0]}>
        {/* Limestone plinth */}
        <mesh position={[0, 0.1, 0]} material={mats.limestone} receiveShadow castShadow>
          <boxGeometry args={[4.1, 0.2, 3.1]} />
        </mesh>
        {/* Timber counter & side walls */}
        <mesh position={[0, 0.62, 0.62]} material={mats.timber} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.92, 0.78]} />
        </mesh>
        <mesh position={[0, 1.55, -1.05]} material={mats.warmPlaster} castShadow receiveShadow>
          <boxGeometry args={[3.5, 2.7, 0.24]} />
        </mesh>
        {/* 4 dark timber corner posts */}
        {[
          [-1.62, 1.55, 0.92],
          [1.62, 1.55, 0.92],
          [-1.62, 1.55, -0.95],
          [1.62, 1.55, -0.95],
        ].map(([px, py, pz], idx) => (
          <mesh key={idx} position={[px, py, pz]} material={mats.darkTimber} castShadow>
            <boxGeometry args={[0.18, 2.9, 0.18]} />
          </mesh>
        ))}
        {/* Festive striped awning (terracotta & emerald) */}
        {[-1.35, -0.81, -0.27, 0.27, 0.81, 1.35].map((sx, idx) => (
          <mesh key={idx} position={[sx, 3.04, 0.1]} rotation={[0.24, 0, 0]} castShadow>
            <boxGeometry args={[0.56, 0.16, 2.65]} />
            <meshStandardMaterial color={idx % 2 === 0 ? '#c9564a' : '#2ea873'} roughness={0.68} />
          </mesh>
        ))}
        {/* Floating golden crown showcase on counter */}
        <mesh ref={shopCrownRef} position={[0, 1.68, 0.62]} material={mats.brushedBrass}>
          <octahedronGeometry args={[0.24, 0]} />
        </mesh>
        {/* Display pedestals for mini gear */}
        <mesh position={[-0.95, 1.24, 0.62]}>
          <cylinderGeometry args={[0.22, 0.24, 0.28, 12]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.35} />
        </mesh>
        <mesh position={[0.95, 1.24, 0.62]}>
          <boxGeometry args={[0.38, 0.34, 0.24]} />
          <meshStandardMaterial color="#e879f9" roughness={0.35} />
        </mesh>
        {/* Shop sign */}
        <mesh position={[0, 3.68, 0.72]}>
          <planeGeometry args={[3.4, 0.98]} />
          <meshStandardMaterial map={signs.shop} roughness={0.35} />
        </mesh>
      </group>

      {/* ================================================================
          3D STORY LANTERN TOTEM — CRÓNICAS DEL VALLE (-11.8, 0, 14.2)
         ================================================================ */}
      <group name="story-lantern-totem" position={[-11.8, 0, 14.2]} rotation={[0, Math.PI * 0.75, 0]}>
        <mesh position={[0, 0.14, 0]} material={mats.limestone} castShadow receiveShadow>
          <cylinderGeometry args={[1.25, 1.42, 0.28, 12]} />
        </mesh>
        <mesh position={[0, 1.15, 0]} material={mats.darkTimber} castShadow>
          <cylinderGeometry args={[0.32, 0.48, 1.85, 8]} />
        </mesh>
        {/* Floating illuminated open storybook */}
        <group ref={storyBookRef} position={[0, 2.65, 0]}>
          <mesh position={[-0.28, 0, 0]} rotation={[0, 0, 0.25]}>
            <boxGeometry args={[0.56, 0.08, 0.72]} />
            <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0.28, 0, 0]} rotation={[0, 0, -0.25]}>
            <boxGeometry args={[0.56, 0.08, 0.72]} />
            <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <boxGeometry args={[1.18, 0.06, 0.78]} />
            <meshStandardMaterial color="#be123c" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color="#fda4af" emissive="#fb7185" emissiveIntensity={1.6} />
          </mesh>
        </group>
        {/* Story sign */}
        <mesh position={[0, 3.65, 0.35]}>
          <planeGeometry args={[2.8, 0.85]} />
          <meshStandardMaterial map={signs.stories} roughness={0.35} />
        </mesh>
      </group>

      {/* ================================================================
          6 INTERACTIVE 3D TREASURE CHESTS SCATTERED ACROSS THE VALLEY
         ================================================================ */}
      <group name="valley-treasure-chests">
        {TREASURE_CHESTS.map((chest) => (
          <TreasureChest3D
            key={chest.id}
            chest={chest}
            opened={collectedChests.includes(chest.id)}
            darkTimberMat={mats.darkTimber}
            brassMat={mats.brushedBrass}
          />
        ))}
      </group>

      {/* ================================================================
          NIRE ETXEA (24, 0, 26) (Personal Basque Home — Faces North toward Plaza)
         ================================================================ */}
      <group position={[24, 0, 26]} rotation={[0, Math.PI, 0]} name="nire-etxea">
        <mesh position={[0, 0.24, 0]} material={mats.limestone} receiveShadow castShadow>
          <boxGeometry args={[10.8, 0.48, 9.6]} />
        </mesh>
        <mesh position={[0, 2.4, 0]} material={mats.warmPlaster} castShadow receiveShadow>
          <boxGeometry args={[9.6, 4.0, 8.4]} />
        </mesh>
        {/* Corner limestone quoins */}
        {[
          [-4.75, 2.4, 4.15],
          [4.75, 2.4, 4.15],
          [-4.75, 2.4, -4.15],
          [4.75, 2.4, -4.15],
        ].map(([cx, cy, cz], idx) => (
          <mesh key={idx} position={[cx, cy, cz]} material={mats.limestone} castShadow>
            <boxGeometry args={[0.55, 4.05, 0.55]} />
          </mesh>
        ))}
        {/* Pitched roof */}
        <mesh position={[-2.7, 5.45, 0]} rotation={[0, 0, 0.42]} material={mats.terracotta} castShadow>
          <boxGeometry args={[6.2, 0.35, 9.6]} />
        </mesh>
        <mesh position={[2.7, 5.45, 0]} rotation={[0, 0, -0.42]} material={mats.terracotta} castShadow>
          <boxGeometry args={[6.2, 0.35, 9.6]} />
        </mesh>
        {/* Stone chimney */}
        <mesh position={[3.0, 6.2, -1.8]} material={mats.limestone} castShadow>
          <boxGeometry args={[1.1, 2.4, 1.1]} />
        </mesh>
        {/* Warm wooden door portal & glowing window */}
        <mesh position={[0, 1.65, 4.4]} material={mats.darkTimber} castShadow>
          <boxGeometry args={[2.6, 3.1, 0.7]} />
        </mesh>
        <mesh position={[0, 1.55, 4.78]} material={mats.portalEtxea}>
          <planeGeometry args={[1.8, 2.6]} />
        </mesh>
        <mesh position={[-2.8, 2.3, 4.25]} material={mats.amberGlass}>
          <boxGeometry args={[1.7, 1.4, 0.14]} />
        </mesh>
        <mesh position={[2.8, 2.3, 4.25]} material={mats.amberGlass}>
          <boxGeometry args={[1.7, 1.4, 0.14]} />
        </mesh>
        {/* Sign */}
        <mesh position={[0, 3.85, 4.5]}>
          <planeGeometry args={[3.8, 1.15]} />
          <meshStandardMaterial map={signs.etxea} roughness={0.4} />
        </mesh>
      </group>

      {/* ================================================================
          4. PORTAL DE ZIENTZIA — OBSERVATORIO CÓSMICO (East across the river)
         ================================================================ */}
      <group name="zientzia-gunea">
        {/* Stone terrace pad */}
        <mesh position={[64, 0.04, 0]} receiveShadow material={mats.plazaStone}>
          <boxGeometry args={[18, 0.08, 28]} />
        </mesh>

        {/* Monumental Science Orbital Stargate Portal */}
        <PortalArch3D
          theme="zientzia"
          position={[63, 0, 0]}
          rotationY={-Math.PI / 2}
          scale={1.08}
          signTexture={signs.zientzia}
        />

        {/* Clean Energy Solar Array Pavilion */}
        <group position={[64.5, 0, 10.5]}>
          <mesh position={[-2.6, 1.2, 0]} material={mats.darkSteel} castShadow>
            <cylinderGeometry args={[0.14, 0.18, 2.4, 8]} />
          </mesh>
          <mesh position={[2.6, 1.2, 0]} material={mats.darkSteel} castShadow>
            <cylinderGeometry args={[0.14, 0.18, 2.4, 8]} />
          </mesh>
          <mesh position={[0, 2.45, 0]} rotation={[0.38, 0, 0]} material={mats.solarBlue} castShadow>
            <boxGeometry args={[7.2, 0.18, 3.8]} />
          </mesh>
        </group>

        {/* Animated Wind Turbine */}
        <group position={[69.5, 0, 12.5]}>
          <mesh position={[0, 7.5, 0]} material={mats.whiteTech} castShadow>
            <cylinderGeometry args={[0.32, 0.68, 15, 14]} />
          </mesh>
          <mesh position={[0, 15.1, 0.25]} material={mats.whiteTech} castShadow>
            <boxGeometry args={[0.9, 0.9, 1.8]} />
          </mesh>
          <group ref={windBladesRef} position={[0, 15.1, 1.22]}>
            <mesh material={mats.brushedBrass}>
              <sphereGeometry args={[0.35, 12, 12]} />
            </mesh>
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((rot, i) => (
              <group key={i} rotation={[0, 0, rot]}>
                <mesh position={[0, 2.5, 0]} material={mats.whiteTech} castShadow>
                  <boxGeometry args={[0.32, 4.8, 0.1]} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>

      {/* ================================================================
          IKASIGUNE ARENA (Far North, 0, 0, -52)
         ================================================================ */}
      <group name="ikasigune-arena">
        {/* Central competition court floor */}
        <mesh position={[0, 0.04, -52]} receiveShadow material={mats.plazaStone}>
          <cylinderGeometry args={[15.6, 16.0, 0.08, 36]} />
        </mesh>
        {/* Decorative geometric court ring */}
        <mesh position={[0, 0.09, -52]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.8, 6.4, 36]} />
          <meshStandardMaterial color="#c9564a" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.09, -52]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[11.4, 11.9, 36]} />
          <meshStandardMaterial color="#2b82d9" roughness={0.6} />
        </mesh>

        {/* Curved stone & timber colonnade */}
        {arenaColumns.map((col, idx) =>
          col.isSouthOpening ? null : (
            <group key={idx} position={[col.x, 0, col.z]}>
              <mesh position={[0, 3.3, 0]} material={mats.limestone} castShadow receiveShadow>
                <cylinderGeometry args={[0.82, 0.96, 6.6, 12]} />
              </mesh>
              <mesh position={[0, 6.75, 0]} material={mats.timber} castShadow>
                <boxGeometry args={[2.3, 0.45, 2.3]} />
              </mesh>
            </group>
          )
        )}

        {/* Top ring canopy over Arena */}
        <mesh
          position={[0, 7.1, -52]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[1.12, 0.98, 1]}
          material={mats.timber}
          castShadow
        >
          <torusGeometry args={[14.8, 0.62, 10, 42]} />
        </mesh>

        {/* Entrance Archway Sign on South Side */}
        <mesh position={[0, 5.9, -37.2]}>
          <planeGeometry args={[6.4, 1.85]} />
          <meshStandardMaterial map={signs.arena} roughness={0.35} />
        </mesh>
      </group>

      {/* ================================================================
          INSTANCED BASQUE FOREST & LIMESTONE ROCKS (Low Draw Calls)
         ================================================================ */}
      <instancedMesh
        ref={trunkInstRef}
        args={[undefined, undefined, treeCount]}
        material={mats.trunk}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.26, 0.44, 3.0, 7]} />
      </instancedMesh>
      <instancedMesh
        ref={canopyLowInstRef}
        args={[undefined, undefined, treeCount]}
        material={mats.foliage}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[1.95, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={canopyTopInstRef}
        args={[undefined, undefined, treeCount]}
        material={mats.foliage}
        castShadow
      >
        <dodecahedronGeometry args={[1.45, 1]} />
      </instancedMesh>
      <instancedMesh
        ref={rockInstRef}
        args={[undefined, undefined, rockCount]}
        material={mats.rock}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[1.0, 0]} />
      </instancedMesh>
      <instancedMesh ref={flowerInstRef} args={[undefined, undefined, flowerCount]} material={mats.foliage}>
        <dodecahedronGeometry args={[0.9, 0]} />
      </instancedMesh>

      {/* WARM BASQUE STONE & TIMBER PATH LANTERNS */}
      <group name="valley-lanterns">
        {[
          [-14.2, 0, -5.2],
          [14.2, 0, -5.2],
          [-14.2, 0, 5.2],
          [14.2, 0, 5.2],
          [35.2, 0, -3.4],
          [35.2, 0, 3.4],
          [54.6, 0, -3.4],
          [54.6, 0, 3.4],
          [-4.2, 0, -33.5],
          [4.2, 0, -33.5],
        ].map(([lx, ly, lz], idx) => (
          <group key={idx} position={[lx, ly, lz]}>
            <mesh position={[0, 1.35, 0]} material={mats.darkTimber} castShadow>
              <cylinderGeometry args={[0.09, 0.13, 2.7, 8]} />
            </mesh>
            <mesh position={[0, 2.8, 0]}>
              <octahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#f59e0b"
                emissiveIntensity={isNight ? 2.4 : isEvening ? 1.75 : 1.05}
                roughness={0.22}
              />
            </mesh>
            {isEvening && (
              <mesh position={[0, 2.8, 0]}>
                <sphereGeometry args={[0.56, 10, 10]} />
                <meshBasicMaterial
                  color="#fde68a"
                  transparent
                  opacity={isNight ? 0.24 : 0.14}
                  depthWrite={false}
                />
              </mesh>
            )}
            <mesh position={[0, 3.06, 0]} material={mats.slateRoof}>
              <coneGeometry args={[0.32, 0.22, 6]} />
            </mesh>
          </group>
        ))}
        {/* Warm local accent lighting at dusk & night in Kimu Plaza and the River Bridge */}
        {isEvening && (
          <>
            <pointLight
              position={[0, 4.2, 0]}
              color="#ffd28a"
              intensity={isNight ? 18 : 9}
              distance={26}
              decay={2}
            />
            <pointLight
              position={[45, 4.2, 0]}
              color="#ffcf80"
              intensity={isNight ? 16 : 8}
              distance={24}
              decay={2}
            />
          </>
        )}
      </group>

      {/* INTERACTIVE FUN ZONES (JOLAS PARKEA, MUSICAL STONES, STARS & ARENA RINGS) */}
      <FunZones3D
        textures={textures}
        runtimeRef={runtimeRef}
        collectedStars={collectedStars}
        arenaRaceActive={arenaRaceActive}
        arenaRaceRingIndex={arenaRaceRingIndex}
      />

      {/* ================================================================
          DISTANT LAYERED BASQUE MOUNTAIN SILHOUETTES (HORIZON FRAMING)
         ================================================================ */}
      <group name="distant-basque-peaks">
        {[
          { x: -135, z: -115, r: 44, h: 42, col: '#2f5d4e' },
          { x: -72, z: -145, r: 52, h: 52, col: '#285249' },
          { x: 12, z: -152, r: 58, h: 58, col: '#234945' },
          { x: 96, z: -135, r: 48, h: 46, col: '#2c584c' },
          { x: 148, z: -55, r: 50, h: 48, col: '#2d5a4b' },
          { x: 142, z: 58, r: 52, h: 45, col: '#315f4e' },
          { x: 78, z: 142, r: 54, h: 49, col: '#295146' },
          { x: -15, z: 150, r: 56, h: 52, col: '#264d44' },
          { x: -102, z: 132, r: 48, h: 46, col: '#2e594a' },
          { x: -148, z: 32, r: 52, h: 50, col: '#2b5548' },
          { x: -145, z: -45, r: 46, h: 44, col: '#315e4d' },
        ].map((peak, idx) => (
          <mesh key={idx} position={[peak.x, peak.h * 0.42 - 2, peak.z]} rotation={[0, idx * 0.6, 0]}>
            <coneGeometry args={[peak.r, peak.h, 7]} />
            <meshStandardMaterial color={peak.col} roughness={0.96} flatShading />
          </mesh>
        ))}
      </group>

      {/* SOFT DRIFTING BASQUE SKY CLOUDS */}
      {!isNight && (
        <group ref={cloudsRef} name="valley-sky-clouds">
          {[
            [-95, 42, -75, 1.3],
            [-30, 48, -90, 1.1],
            [45, 44, -65, 1.4],
            [95, 50, 20, 1.2],
            [-65, 45, 70, 1.25],
            [20, 46, 85, 1.05],
          ].map(([cx, cy, cz, sc], idx) => (
            <group key={idx} position={[cx, cy, cz]} scale={sc}>
              <mesh position={[0, 0, 0]}>
                <dodecahedronGeometry args={[4.4, 1]} />
                <meshStandardMaterial
                  color={isEvening ? '#fde68a' : '#ffffff'}
                  roughness={0.95}
                  transparent
                  opacity={0.78}
                />
              </mesh>
              <mesh position={[3.6, -0.5, 0.8]}>
                <dodecahedronGeometry args={[3.2, 1]} />
                <meshStandardMaterial
                  color={isEvening ? '#fdba74' : '#f8fafc'}
                  roughness={0.95}
                  transparent
                  opacity={0.76}
                />
              </mesh>
              <mesh position={[-3.5, -0.7, -0.6]}>
                <dodecahedronGeometry args={[3.0, 1]} />
                <meshStandardMaterial
                  color={isEvening ? '#fed7aa' : '#f1f5f9'}
                  roughness={0.95}
                  transparent
                  opacity={0.74}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* ================================================================
          FESTIVE BASQUE VALLEY BUNTING ARCHES (PLAZA & ARENA GATEWAY)
         ================================================================ */}
      <group name="festive-valley-banners">
        {[
          { pos: [0, 0, -15.8] as [number, number, number], rotY: 0, width: 6.4 },
          { pos: [15.8, 0, 0] as [number, number, number], rotY: Math.PI / 2, width: 6.4 },
          { pos: [0, 0, -37.2] as [number, number, number], rotY: 0, width: 7.4 },
        ].map((arch, aIdx) => (
          <group key={aIdx} position={arch.pos} rotation={[0, arch.rotY, 0]}>
            <mesh position={[-arch.width / 2, 2.2, 0]} material={mats.darkTimber} castShadow>
              <cylinderGeometry args={[0.11, 0.15, 4.4, 8]} />
            </mesh>
            <mesh position={[arch.width / 2, 2.2, 0]} material={mats.darkTimber} castShadow>
              <cylinderGeometry args={[0.11, 0.15, 4.4, 8]} />
            </mesh>
            {/* Hanging colorful fabric pennants */}
            {[-2.2, -1.32, -0.44, 0.44, 1.32, 2.2].map((px, pIdx) => {
              const sag = (1 - Math.pow(px / 2.6, 2)) * 0.42;
              const pennantColors = ['#2ea873', '#f59e0b', '#38bdf8', '#ef4444', '#a855f7', '#fbbf24'];
              return (
                <mesh key={pIdx} position={[px, 4.05 - sag, 0]} rotation={[0, 0, Math.PI]}>
                  <coneGeometry args={[0.26, 0.56, 3]} />
                  <meshStandardMaterial
                    color={pennantColors[(pIdx + aIdx) % pennantColors.length]}
                    roughness={0.62}
                  />
                </mesh>
              );
            })}
            {/* Suspension cord */}
            <mesh position={[0, 4.22, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.brushedBrass}>
              <cylinderGeometry args={[0.025, 0.025, arch.width, 6]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* PHASE 3: HIDDEN BASQUE GALTZAGORRIS & MASTERY-REACTIVE VALLEY BLOOM */}
      <ValleyLivingDetails
        foundGaltzagorris={foundGaltzagorris}
        masteryScore={masteryScore}
        skyPreset={skyPreset}
      />

      {/* ================================================================
          EXTERIOR NPCs
         ================================================================ */}
      {exteriorNPCs.map((npc) => (
        <NPCMesh key={npc.id} npc={npc} runtimeRef={runtimeRef} contactShadowTex={textures.contactShadow} />
      ))}

      {/* ================================================================
          DIEGETIC SKY BEACON & GROUND TARGET FOR ACTIVE QUEST OBJECTIVE
         ================================================================ */}
      {questTargetPos && (
        <group position={[questTargetPos[0], 0, questTargetPos[2]]}>
          {/* Tall translucent emerald-gold light column visible across the valley */}
          <mesh position={[0, 3.8, 0]}>
            <cylinderGeometry args={[0.1, 0.45, 7.6, 14, 1, true]} />
            <meshBasicMaterial
              color="#34d399"
              transparent
              opacity={0.07}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          {/* Ground glowing beacon ring */}
          <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.1, 1.48, 28]} />
            <meshBasicMaterial
              color="#4ae095"
              transparent
              opacity={0.78}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <group ref={beaconRef} position={[0, 3.3, 0]}>
            <mesh>
              <octahedronGeometry args={[0.42, 0]} />
              <meshStandardMaterial
                color="#6ee7b7"
                emissive="#10b981"
                emissiveIntensity={1.55}
                roughness={0.15}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.68, 0.055, 8, 24]} />
              <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={1.2} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
};

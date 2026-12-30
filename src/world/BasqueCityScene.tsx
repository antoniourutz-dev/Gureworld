import { Park } from '../parkea/Park';
import { stepIndex } from '../aventura/chapter1';
import { story as storyNow, useStory } from '../aventura/store';
import { Villagers } from './Villagers';
import { Village, FountainSong, PlazaPaving } from './Village';
import { softLump } from './LivingWorld';
import { Blossoms, Grass, Leaves, Peaks, WallShade, crowns, useGroundMaterial } from './Nature';
import { Flock, Sparks } from './Life';
import { Quarters } from './Quarters';
import { arena, clearance, home, lamps, placeIds, places, square, trails, valley } from './villagePlan';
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
  /** 0 plain shapes, 1 leaves, 2 leaves and grass */
  lush: 0 | 1 | 2;
  trailsDone: string[];
  onTrail: (id: string) => void;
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

/** The forest keeps its distance from everything on the plan and thickens towards the hills. */
function isClearOfStructures(x: number, z: number, margin = 3): boolean {
  return Math.abs(x - riverCenterX(z)) > 7.8 && clearance(x, z) > margin;
}

const crownLow = softLump.clone().scale(1.95, 1.75, 1.95),
  crownTop = softLump.clone().rotateY(1.2).scale(1.5, 1.3, 1.5);

export const BasqueCityScene: React.FC<BasqueCitySceneProps> = ({
  lush,
  trailsDone,
  onTrail,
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
  const wheelSpeed = useRef(0);
  const story = useStory();
  const txalupaRef = useRef<THREE.Group>(null);
  const storyBookRef = useRef<THREE.Group>(null);
  const shopCrownRef = useRef<THREE.Mesh>(null);

  const isEvening = skyPreset === 'sunset' || skyPreset === 'night';
  const isNight = skyPreset === 'night';

  const trunkInstRef = useRef<THREE.InstancedMesh>(null);
  const canopyLowInstRef = useRef<THREE.InstancedMesh>(null);
  const canopyTopInstRef = useRef<THREE.InstancedMesh>(null);
  const rockInstRef = useRef<THREE.InstancedMesh>(null);

  const treeCount = graphicsQuality === 'low' ? 110 : graphicsQuality === 'medium' ? 230 : 330;
  const rockCount = graphicsQuality === 'low' ? 14 : 24;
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
          vertexColors: true,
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
        float vhash(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
        float vnoise(vec2 q) {
          vec2 i = floor(q), f = fract(q);
          f = f * f * (3.0 - 2.0 * f);
          return mix(mix(vhash(i), vhash(i + vec2(1, 0)), f.x), mix(vhash(i + vec2(0, 1)), vhash(i + 1.0), f.x), f.y);
        }

        void main() {
          vec2 p = vec2(vWorldPos.x * 0.55, vWorldPos.z * 0.24);
          vec2 drift = vec2(sin(vWorldPos.z * 0.12) * 0.4, -uTime * 0.42);
          float a = vnoise(p * 1.6 + drift);
          float b = vnoise(p * 3.7 + drift * 1.7 + a * 0.9);
          float ripple = a * 0.62 + b * 0.38;
          float bankDist = abs(vUv.x - 0.5) * 2.0;
          vec3 col = mix(uDeepColor, uShallowColor, smoothstep(0.1, 0.95, bankDist) * 0.75 + (ripple - 0.5) * 0.5);

          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(1.0 - max(viewDir.y, 0.0), 3.0);
          col = mix(col, uSkyColor, clamp(fresnel * (0.45 + ripple * 0.35), 0.0, 0.7));

          // Drawn highlights: thin bands where the noise crosses a level
          float band = 1.0 - smoothstep(0.0, 0.035, abs(ripple - 0.58));
          float foamEdge = smoothstep(0.8, 0.97, bankDist + (b - 0.5) * 0.24);
          col = mix(col, uFoamColor, max(foamEdge * 0.85, band * 0.42));
          col += uFoamColor * smoothstep(0.8, 0.95, b) * uSparkle * 0.5;

          float alpha = mix(0.92, 0.6, smoothstep(0.86, 1.0, bankDist));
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
    const arte = createSignTexture(artCopy.title, artCopy.subtitle, places.arte.color);
    const arcadeCopy = getPortalSignCopy('arcade', language);
    const etxeaCopy = getPortalSignCopy('etxea', language);
    const arenaCopy = getPortalSignCopy('arena', language);
    const misionesCopy = getPortalSignCopy('misiones', language);
    const shopCopy = getPortalSignCopy('shop', language);
    const storiesCopy = getPortalSignCopy('stories', language);

    const ku = createSignTexture(kuCopy.title, kuCopy.subtitle, places.ku.color);
    const doinu = createSignTexture(doinuCopy.title, doinuCopy.subtitle, places.doinu.color);
    const bira = createSignTexture(biraCopy.title, biraCopy.subtitle, places.bira.color);
    const zientzia = createSignTexture(zientziaCopy.title, zientziaCopy.subtitle, places.zientzia.color);
    const natura = createSignTexture(naturaCopy.title, naturaCopy.subtitle, places.natura.color);
    const historia = createSignTexture(historiaCopy.title, historiaCopy.subtitle, places.historia.color);
    const arcade = createSignTexture(arcadeCopy.title, arcadeCopy.subtitle, places.arcade.color);
    const etxea = createSignTexture(etxeaCopy.title, etxeaCopy.subtitle, '#c28b48');
    const arena = createSignTexture(arenaCopy.title, arenaCopy.subtitle, '#c9564a');
    const misiones = createSignTexture(misionesCopy.title, misionesCopy.subtitle, '#2ea873');
    const shop = createSignTexture(shopCopy.title, shopCopy.subtitle, '#f59e0b');
    const stories = createSignTexture(storiesCopy.title, storiesCopy.subtitle, '#fb7185');
    const dirNorth = createSignTexture(
      language === 'eu' ? 'MUINOA' : language === 'en' ? 'HILL' : 'COLINA',
      language === 'eu' ? 'Matematika · Musika · Arena' : language === 'en' ? 'Maths · Music · Arena' : 'Mates · Música · Arena',
      '#38bdf8'
    );
    const dirEast = createSignTexture(
      language === 'eu' ? 'IBAIERTZA' : language === 'en' ? 'RIVERSIDE' : 'RIBERA',
      language === 'eu' ? 'Hizkuntzak · Artea · Zientziak' : language === 'en' ? 'Languages · Art · Science' : 'Idiomas · Arte · Ciencias',
      '#f59e0b'
    );
    const dirSouth = createSignTexture(
      language === 'eu' ? 'BASOA' : language === 'en' ? 'FOREST' : 'BOSQUE',
      language === 'eu' ? 'Euskara · Natura · Historia' : language === 'en' ? 'Basque · Nature · History' : 'Euskera · Naturaleza · Historia',
      '#34d399'
    );
    return {
      ku,
      doinu,
      bira,
      zientzia,
      natura,
      historia,
      french: createSignTexture(
        language === 'eu' ? 'FRANTSESA' : language === 'en' ? 'FRENCH' : 'FRANCÉS',
        language === 'eu' ? 'Hitz egin Colette-kin' : language === 'en' ? 'Speak with Colette' : 'Habla con Colette',
        places.french.color
      ),
      english: createSignTexture(
        language === 'eu' ? 'INGELESA' : language === 'en' ? 'ENGLISH' : 'INGLÉS',
        language === 'eu' ? 'Hitz egin Pip-ekin' : language === 'en' ? 'Speak with Pip' : 'Habla con Pip',
        places.english.color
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
    const size = 500;
    const segments = 180;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cMeadow = new THREE.Color('#84b956');
    const cHill = new THREE.Color('#4f9150');
    const grounds = placeIds.map((id) => ({ ...places[id], tint: new THREE.Color(places[id].ground) }));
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
        for (const g of grounds) {
          const near = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - g.x, z - g.z), 8, 19);
          if (near > 0) tmp.lerp(g.tint, near * 0.85);
        }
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
    const lengthSegs = 150;
    const zMin = -230;
    const zMax = 230;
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
      const x = valley.bridge[0] + t * 15.0;
      const y = Math.sin(t * Math.PI) * 1.15;
      const slope = (Math.cos(t * Math.PI) * Math.PI * 1.15) / 15.0;
      arr.push({ x, y, rotZ: Math.atan(slope) });
    }
    return arr;
  }, []);

  const wild = useMemo(() => {
    const rand = seededRandom(202604);
    const list: { x: number; y: number; z: number; s: number; yaw: number }[] = [];
    for (let guard = 0; list.length < treeCount && guard < 6000; guard++) {
      const angle = rand() * Math.PI * 2;
      const r = 36 + Math.pow(rand(), 0.62) * 128;
      const x = Math.cos(angle) * r,
        z = Math.sin(angle) * r;
      const s = 0.85 + rand() * 0.45,
        yaw = rand() * Math.PI * 2;
      const y = groundHeightAt(x, z, 'exterior');
      if (y < -0.1 || !isClearOfStructures(x, z) || list.some((t) => Math.hypot(t.x - x, t.z - z) < 3.4)) continue;
      list.push({ x, y, z, s, yaw });
    }
    return list;
  }, [treeCount]);
  const canopy = useMemo(() => crowns(wild), [wild]);
  const ground = useGroundMaterial();

  // Populate instanced Basque trees & limestone rocks
  useEffect(() => {
    const rand = seededRandom(771);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const palette = ['#3d7a46', '#4a8a4b', '#336b42', '#5b964c', '#45804f'];
    wild.forEach(({ x, y, z, s, yaw }, i) => {
      dummy.position.set(x, y + 1.45 * s, z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkInstRef.current?.setMatrixAt(i, dummy.matrix);
      dummy.position.set(x, y + 3.4 * s, z);
      dummy.scale.set(s * 1.15, s * 0.9, s * 1.15);
      dummy.updateMatrix();
      canopyLowInstRef.current?.setMatrixAt(i, dummy.matrix);
      canopyLowInstRef.current?.setColorAt(i, color.set(palette[i % palette.length]));
      dummy.position.set(x + 0.25 * s, y + 4.7 * s, z - 0.15 * s);
      dummy.scale.set(s * 0.82, s * 0.82, s * 0.82);
      dummy.updateMatrix();
      canopyTopInstRef.current?.setMatrixAt(i, dummy.matrix);
      canopyTopInstRef.current?.setColorAt(i, color.offsetHSL(0.01, 0.04, 0.05));
    });
    for (const mesh of [trunkInstRef.current, canopyLowInstRef.current, canopyTopInstRef.current]) {
      if (!mesh) continue;
      mesh.count = wild.length;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }

    if (rockInstRef.current) {
      let placed = 0;
      let guard = 0;
      while (placed < rockCount && guard < 800) {
        guard++;
        const angle = rand() * Math.PI * 2;
        const r = 30 + rand() * 110;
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

  }, [wild, rockCount, lush]);

  const millStep = stepIndex('mill');
  // Animate flowing river water, wind turbine, waterwheel + splashes, fountain droplets, forest breeze & beacon
  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    // Flowing Basque river shader, fountain ripple drift & per-tree vertex wind
    riverMat.uniforms.uTime.value = t;
    const tale = storyNow;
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
    const pushed = !tale.on ? waterStage >= 3 : tale.chapter > 0 || tale.step > millStep || tale.litres > 0;
    wheelSpeed.current += ((pushed ? (tale.on && tale.chapter === 0 && tale.step <= millStep ? Math.min(2.6, (tale.litres / 100) * (tale.high ? 0.8 : 0.4)) : zientziaCompleted ? 1.85 : 0.95) : 0) - wheelSpeed.current) * Math.min(1, dt * 1.6);
    if (waterwheelRef.current) waterwheelRef.current.rotation.x += dt * wheelSpeed.current;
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
    if (storyBookRef.current) {
      storyBookRef.current.rotation.y += dt * 0.85;
      storyBookRef.current.position.y = 2.65 + Math.sin(t * 2.3) * 0.12;
    }
    if (shopCrownRef.current) {
      shopCrownRef.current.rotation.y += dt * 1.5;
      shopCrownRef.current.position.y = 1.68 + Math.sin(t * 2.8) * 0.08;
    }
  });

  const exteriorNPCs = useMemo(() => NPCSystem.getNPCsForScene('exterior'), []);

  // Arena perimeter column positions
  const arenaColumns = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * Math.PI * 2;
      const x = Math.cos(angle) * 16.5;
      const z = arena.z + Math.sin(angle) * 14.5;
      const isSouthOpening = z > arena.z + 12 && Math.abs(x) < 6.5;
      return { x, z, isSouthOpening, angle };
    });
  }, []);

  return (
    <group name="basque-city-exterior">
      <Village leafy={lush > 0} quality={graphicsQuality} sky={skyPreset} stage={waterStage} shadow={textures.contactShadow} out={!story.lit} />
      <PlazaPaving />
      {(story.lit || story.loads.includes('fountain')) && <FountainSong runtimeRef={runtimeRef} stage={waterStage} />}
      {/* TERRAIN & BASQUE GREEN MOUNTAINS */}
      <mesh geometry={terrainGeo} material={ground} receiveShadow />
      <Peaks />
      <WallShade map={textures.contactShadow} />
      {lush > 0 && <Leaves list={canopy} density={graphicsQuality === 'high' ? 1 : 0.7} />}
      {lush > 1 && <Grass rt={runtimeRef} count={graphicsQuality === 'high' ? 15000 : 6500} />}
      <Flock rt={runtimeRef} />
      <Park rt={runtimeRef} leafy={lush > 0} />
      <Sparks rt={runtimeRef} done={trailsDone} onTrail={onTrail} />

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

        {/* Trails to the four quarters. Tiny height steps avoid flicker where they fork. */}
        {trails.map((t, i) => {
          const dx = t.to[0] - t.from[0],
            dz = t.to[1] - t.from[1];
          return (
            <mesh
              key={t.id}
              position={[(t.from[0] + t.to[0]) / 2, 0.02 + i * 0.0015, (t.from[1] + t.to[1]) / 2]}
              rotation={[0, Math.atan2(dx, dz), 0]}
              receiveShadow
              material={mats.pathStone}
            >
              <boxGeometry
                args={[t.w, 0.04, Math.hypot(dx, dz)]}
                onUpdate={(g) => {
                  if (g.userData.tiled) return;
                  g.userData.tiled = true;
                  // One slab pattern per trail width instead of one stretched over the whole length
                  const uv = g.attributes.uv as THREE.BufferAttribute;
                  for (let k = 0; k < uv.count; k++) uv.setY(k, (uv.getY(k) * Math.hypot(dx, dz)) / t.w);
                }}
              />
            </mesh>
          );
        })}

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
        {square.benches.map(([bx, bz, rot], idx) => (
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
              <sphereGeometry args={[0.45, 16, 12]} />
              <meshStandardMaterial color="#3d8a52" roughness={0.82} />
            </mesh>
            <mesh position={[0.55, 0.84, -1.2]}>
              <sphereGeometry args={[0.4, 16, 12]} />
              <meshStandardMaterial color="#4e9e56" roughness={0.82} />
            </mesh>
          </group>
        ))}

        {/* Mission Board */}
        <group position={square.board} rotation={[0, Math.PI / 2, 0]}>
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
        <group position={square.sign} rotation={[0, -0.75, 0]}>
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
            <mesh position={[valley.river, 1.25, rz]} material={mats.darkTimber} castShadow>
              <boxGeometry args={[14.6, 0.16, 0.22]} />
            </mesh>
          </group>
        ))}
        {/* Stone bridge abutments */}
        <mesh position={[70.8, 0.1, 0]} material={mats.limestone} castShadow>
          <boxGeometry args={[1.4, 1.2, 6.6]} />
        </mesh>
        <mesh position={[85.2, 0.1, 0]} material={mats.limestone} castShadow>
          <boxGeometry args={[1.4, 1.2, 6.6]} />
        </mesh>
      </group>

      {/* ================================================================
          LIVING RIVER DETAILS: HYDRO WATERWHEEL (ERROTA) & BASQUE TXALUPA BOAT
         ================================================================ */}
      <group name="river-hydro-waterwheel" position={[83.8, 0.2, 11.5]}>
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
        position={[78, -0.22, -13.5]}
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
      {placeIds.map((id) => (
        <PortalArch3D
          key={id}
          theme={id}
          position={[places[id].x, 0, places[id].z]}
          rotationY={places[id].yaw}
          signTexture={signs[id]}
        />
      ))}
      <Quarters sky={skyPreset} leafy={lush > 0} />

      {/* ================================================================
          3D SHOP KIOSK — IKASIGUNE DENDA (13.8, 0, 12.8)
         ================================================================ */}
      <group name="shop-kiosk-denda" position={square.shop} rotation={[0, -Math.PI / 2, 0]}>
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
      <group name="story-lantern-totem" position={square.stories} rotation={[0, Math.PI / 2, 0]}>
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
      <group position={[home.x, 0, home.z]} rotation={[0, Math.PI, 0]} name="nire-etxea">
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
        <mesh position={[places.zientzia.x, 0.03, 0]} receiveShadow material={mats.plazaStone}>
          <cylinderGeometry args={[7.4, 7.6, 0.06, 40]} />
        </mesh>

        {/* Clean Energy Solar Array Pavilion */}
        <group position={[117.5, 0, 12.5]}>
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
        <group position={[122.5, 0, 14.5]}>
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
        <mesh position={[0, 0.04, arena.z]} receiveShadow material={mats.plazaStone}>
          <cylinderGeometry args={[15.6, 16.0, 0.08, 36]} />
        </mesh>
        {/* Decorative geometric court ring */}
        <mesh position={[0, 0.09, arena.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.8, 6.4, 36]} />
          <meshStandardMaterial color="#c9564a" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.09, arena.z]} rotation={[-Math.PI / 2, 0, 0]}>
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
          position={[0, 7.1, arena.z]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[1.12, 0.98, 1]}
          material={mats.timber}
          castShadow
        >
          <torusGeometry args={[14.8, 0.62, 10, 42]} />
        </mesh>

        {/* Entrance Archway Sign on South Side */}
        <mesh position={[0, 5.9, -83.2]}>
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
      {lush === 0 && (
        <>
      <instancedMesh
        ref={canopyLowInstRef}
        args={[undefined, undefined, treeCount]}
        material={mats.foliage}
        castShadow
        receiveShadow
      >
        <primitive object={crownLow} attach="geometry" dispose={null} />
      </instancedMesh>
      <instancedMesh
        ref={canopyTopInstRef}
        args={[undefined, undefined, treeCount]}
        material={mats.foliage}
        castShadow
      >
        <primitive object={crownTop} attach="geometry" dispose={null} />
      </instancedMesh>
        </>
      )}
      <instancedMesh
        ref={rockInstRef}
        args={[undefined, undefined, rockCount]}
        material={mats.rock}
        castShadow
        receiveShadow
      >
        <primitive object={softLump} attach="geometry" dispose={null} />
      </instancedMesh>
<Blossoms count={flowerCount * 5} />

      {/* WARM BASQUE STONE & TIMBER PATH LANTERNS */}
      <group name="valley-lanterns">
        {lamps.map(([lx, lz], idx) => (
          <group key={idx} position={[lx, 0, lz]}>
            <mesh position={[0, 1.35, 0]} material={mats.darkTimber} castShadow>
              <cylinderGeometry args={[0.09, 0.13, 2.7, 8]} />
            </mesh>
            <mesh position={[0, 2.8, 0]}>
              <octahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial
                color={story.lit ? '#fef08a' : '#5b6673'}
                emissive="#f59e0b"
                emissiveIntensity={!story.lit ? 0 : isNight ? 2.4 : isEvening ? 1.75 : 1.05}
                roughness={0.22}
              />
            </mesh>
            {isEvening && story.lit && (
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
              position={[valley.river, 4.2, 0]}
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
          FESTIVE BASQUE VALLEY BUNTING ARCHES (PLAZA & ARENA GATEWAY)
         ================================================================ */}
      <group name="festive-valley-banners">
        {[
          { pos: [0, 0, -15.8] as [number, number, number], rotY: 0, width: 6.4 },
          { pos: [15.8, 0, 0] as [number, number, number], rotY: Math.PI / 2, width: 6.4 },
          { pos: [0, 0, 15.8] as [number, number, number], rotY: 0, width: 6.4 },
          { pos: [-15.8, 0, 0] as [number, number, number], rotY: Math.PI / 2, width: 6.4 },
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
      <Villagers rt={runtimeRef} shadow={textures.contactShadow} count={lush === 0 ? 3 : 6} />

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

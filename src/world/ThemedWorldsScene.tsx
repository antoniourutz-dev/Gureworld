import { IslandGround, SurfaceClock, Turf, skyMaterial, wet, type Paving, type SkyLook } from './Finish';
import { onField } from '../ball/field';
import { inQuarter, isQuarter, square } from '../quarter/plan';
import { Leaves, type Crown } from './Nature';
import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AcademyId, AppLanguage, BiomeToyId, GraphicsQuality } from '../types/world';
import { NPCSystem } from '../systems/NPCSystem';
import { WORLD_RELICS } from '../systems/InteractionSystem';
import { ProceduralTextureSet, createSignTexture } from './ProceduralTextures';
import { PortalArch3D } from './PortalArch3D';
import { NPCMesh } from './NPCMesh';
import { WorldRuntimeState } from './RuntimeBridge';

interface ThemedWorldsSceneProps {
  worldId: AcademyId;
  language: AppLanguage;
  textures: ProceduralTextureSet;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  graphicsQuality: GraphicsQuality;
  isSoftwareGl: boolean;
  collectedRelics: string[];
  onBiomeToySolved?: (toyId: BiomeToyId) => void;
  onBiomeToyToast?: (title: string, message: string) => void;
}

interface WorldThemePalette {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  fogColor: string;
  fogDensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  sunColor: string;
  sunIntensity: number;
  sunPos: [number, number, number];
  accentHex: string;
  particleColor: string;
}

const WORLD_PALETTES: Record<AcademyId, WorldThemePalette> = {
  ku: {
    skyTop: '#163b8a',
    skyMid: '#3b82f6',
    skyHorizon: '#d8f0ff',
    fogColor: '#bfe3ff',
    fogDensity: 0.0055,
    hemiSky: '#e0f2fe',
    hemiGround: '#334155',
    hemiIntensity: 1.05,
    sunColor: '#fffbeb',
    sunIntensity: 1.55,
    sunPos: [26, 42, 20],
    accentHex: '#38bdf8',
    particleColor: '#bae6fd',
  },
  doinu: {
    skyTop: '#331559',
    skyMid: '#be587b',
    skyHorizon: '#fde68a',
    fogColor: '#f3b794',
    fogDensity: 0.0058,
    hemiSky: '#fef3c7',
    hemiGround: '#5c3829',
    hemiIntensity: 1.02,
    sunColor: '#ffd28a',
    sunIntensity: 1.5,
    sunPos: [-28, 30, -24],
    accentHex: '#f59e0b',
    particleColor: '#fde047',
  },
  bira: {
    skyTop: '#041f22',
    skyMid: '#0d4f49',
    skyHorizon: '#5eead4',
    fogColor: '#0e3d3a',
    fogDensity: 0.015,
    hemiSky: '#a7f3d0',
    hemiGround: '#1a2e22',
    hemiIntensity: 0.92,
    sunColor: '#d9f99d',
    sunIntensity: 1.2,
    sunPos: [20, 34, -22],
    accentHex: '#34d399',
    particleColor: '#fde047',
  },
  zientzia: {
    skyTop: '#020617',
    skyMid: '#0c1c3d',
    skyHorizon: '#164e63',
    fogColor: '#071529',
    fogDensity: 0.0042,
    hemiSky: '#67e8f9',
    hemiGround: '#0f172a',
    hemiIntensity: 0.85,
    sunColor: '#cffafe',
    sunIntensity: 1.35,
    sunPos: [-24, 36, 26],
    accentHex: '#22d3ee',
    particleColor: '#67e8f9',
  },
  natura: {
    skyTop: '#0369a1',
    skyMid: '#38bdf8',
    skyHorizon: '#d8f6df',
    fogColor: '#bfead2',
    fogDensity: 0.013,
    hemiSky: '#ecfdf5',
    hemiGround: '#1e4d36',
    hemiIntensity: 1.08,
    sunColor: '#fffbeb',
    sunIntensity: 1.58,
    sunPos: [24, 38, 18],
    accentHex: '#10b981',
    particleColor: '#fde047',
  },
  historia: {
    skyTop: '#1e3a5f',
    skyMid: '#d97706',
    skyHorizon: '#fef3c7',
    fogColor: '#f5dcb4',
    fogDensity: 0.009,
    hemiSky: '#fef3c7',
    hemiGround: '#6b4226',
    hemiIntensity: 1.06,
    sunColor: '#fde68a',
    sunIntensity: 1.6,
    sunPos: [26, 34, 22],
    accentHex: '#d97706',
    particleColor: '#fef08a',
  },
};

type StationSignTuple = [string, string, string];

function getLocalizedStationSigns(
  worldId: AcademyId,
  lang: AppLanguage,
): {
  north: StationSignTuple;
  east: StationSignTuple;
  west: StationSignTuple;
  astro: StationSignTuple;
  grid: StationSignTuple;
  returnPortal: StationSignTuple;
} {
  const ret: Record<AppLanguage, StationSignTuple> = {
    es: ['KIMU PLAZA', 'Regresar al Valle', '#34d399'],
    eu: ['KIMU PLAZA', 'Haranera Itzuli', '#34d399'],
    en: ['KIMU PLAZA', 'Return to Valley', '#34d399'],
  };
  const astro: Record<AppLanguage, StationSignTuple> = {
    es: ['PLANETARIO SOLAR', 'Astronomía y Fases Lunares', '#818cf8'],
    eu: ['EGUZKI PLANETARIOA', 'Astronomia eta Ilargia', '#818cf8'],
    en: ['SOLAR PLANETARIUM', 'Astronomy & Moon Phases', '#818cf8'],
  };
  const grid: Record<AppLanguage, StationSignTuple> = {
    es: ['RED INTELIGENTE', 'Juego de Energía 24h', '#34d399'],
    eu: ['SARE ADIMENTSUA', '24h Energia Jokoa', '#34d399'],
    en: ['SMART GRID', '24h Clean Energy Game', '#34d399'],
  };

  const table: Record<
    AcademyId,
    Record<AppLanguage, { north: StationSignTuple; east: StationSignTuple; west: StationSignTuple }>
  > = {
    ku: {
      es: {
        north: ['PUENTE MATEMÁTICO', 'Reto Principal de Ku', '#38bdf8'],
        east: ['MATES REALES', 'Máquina Explicativa 3D', '#facc15'],
        west: ['CÁLCULO A SALTOS', 'Salta a la respuesta', '#f472b6'],
      },
      eu: {
        north: ['ZUBI MATEMATIKOA', 'Ku Erronka Nagusia', '#38bdf8'],
        east: ['MATEMATIKA BIZIA', '3D Azalpen Makina', '#facc15'],
        west: ['KALKULUA JAUZIKA', 'Egin salto erantzunera', '#f472b6'],
      },
      en: {
        north: ['MATH BRIDGE', 'Ku Main Challenge', '#38bdf8'],
        east: ['REAL-WORLD MATH', '3D Interactive Machine', '#facc15'],
        west: ['LEAP AND COUNT', 'Leap to the answer', '#f472b6'],
      },
    },
    doinu: {
      es: {
        north: ['PIANO GIGANTE', 'Reto Musical Principal', '#f59e0b'],
        east: ['PARTITURAS VIVAS', 'Máquina de Instrumentos', '#38bdf8'],
        west: ['OÍDO SALTARÍN', 'Salta a la respuesta', '#f472b6'],
      },
      eu: {
        north: ['PIANO ERRALDOIA', 'Musika Erronka Nagusia', '#f59e0b'],
        east: ['PARTITURA BIZIAK', 'Instrumentuen Makina', '#38bdf8'],
        west: ['BELARRI JAUZILARIA', 'Egin salto erantzunera', '#f472b6'],
      },
      en: {
        north: ['GIANT PIANO', 'Main Music Challenge', '#f59e0b'],
        east: ['LIVING SCORES', 'Instrument Machine', '#38bdf8'],
        west: ['LEAPING EARS', 'Leap to the answer', '#f472b6'],
      },
    },
    bira: {
      es: {
        north: ['MONOLITO EUSKERA', 'Taller de Frases', '#34d399'],
        east: ['MITOLOGÍA VASCA', 'Teatro de Mari y Basajaun', '#facc15'],
        west: ['PALABRAS SOBRE NUBES', 'Salta a la respuesta', '#f472b6'],
      },
      eu: {
        north: ['EUSKARA MONOLITOA', 'Esaldien Tailerra', '#34d399'],
        east: ['EUSKAL MITOLOGIA', 'Mari eta Basajaun', '#facc15'],
        west: ['HITZAK HODEI GAINEAN', 'Egin salto erantzunera', '#f472b6'],
      },
      en: {
        north: ['BASQUE MONOLITH', 'Sentence Workshop', '#34d399'],
        east: ['BASQUE MYTHOLOGY', 'Mari & Basajaun Theater', '#facc15'],
        west: ['WORDS ON CLOUDS', 'Leap to the answer', '#f472b6'],
      },
    },
    zientzia: {
      es: {
        north: ['ENERGÍA LIMPIA', 'Simulador Principal', '#22d3ee'],
        east: ['MÁQUINA CIENCIA', 'Energía y Estaciones', '#facc15'],
        west: ['SALTO ESPACIAL', 'Salta a la respuesta', '#f472b6'],
      },
      eu: {
        north: ['ENERGIA GARBIA', 'Simulatzaile Nagusia', '#22d3ee'],
        east: ['ZIENTZIA MAKINA', 'Energia eta Urtaroak', '#facc15'],
        west: ['ESPAZIOKO JAUZIA', 'Egin salto erantzunera', '#f472b6'],
      },
      en: {
        north: ['CLEAN ENERGY', 'Main Simulator', '#22d3ee'],
        east: ['SCIENCE MACHINE', 'Energy & Seasons', '#facc15'],
        west: ['SPACE LEAP', 'Leap to the answer', '#f472b6'],
      },
    },
    natura: {
      es: {
        north: ['BIOSFERA VIVA', 'Guardián de la Biosfera', '#10b981'],
        east: ['MÁQUINA NATURA', 'Fotosíntesis y Agua', '#38bdf8'],
        west: ['SALTOS EN EL BOSQUE', 'Salta a la respuesta', '#f472b6'],
      },
      eu: {
        north: ['BIOSFERA BIZIA', 'Biosferaren Zaindaria', '#10b981'],
        east: ['NATURA MAKINA', 'Fotosintesia eta Ura', '#38bdf8'],
        west: ['BASOKO JAUZIAK', 'Egin salto erantzunera', '#f472b6'],
      },
      en: {
        north: ['LIVING BIOSPHERE', 'Biosphere Guardian', '#10b981'],
        east: ['NATURE MACHINE', 'Photosynthesis & Water', '#38bdf8'],
        west: ['FOREST LEAPS', 'Leap to the answer', '#f472b6'],
      },
    },
    historia: {
      es: {
        north: ['TELAR DEL TIEMPO', 'Ordena las Grandes Eras', '#f59e0b'],
        east: ['MÁQUINA HISTORIA', 'Viaje por las 5 Edades', '#38bdf8'],
        west: ['SALTOS EN EL TIEMPO', 'Salta a la respuesta', '#fb7185'],
      },
      eu: {
        north: ['DENBORAREN EHUNGAILUA', 'Ordenatu Aro Handiak', '#f59e0b'],
        east: ['HISTORIA MAKINA', '5 Aroetako Bidaia', '#38bdf8'],
        west: ['DENBORAN JAUZIKA', 'Egin salto erantzunera', '#fb7185'],
      },
      en: {
        north: ['TIMELINE LOOM', 'Order the Great Eras', '#f59e0b'],
        east: ['HISTORY MACHINE', 'Journey Through 5 Ages', '#38bdf8'],
        west: ['TIME LEAPS', 'Leap to the answer', '#fb7185'],
      },
    },
  };

  return {
    ...table[worldId][lang],
    astro: astro[lang],
    grid: grid[lang],
    returnPortal: ret[lang],
  };
}

/** Weather of each world. The three sky colours come from its palette. */
const skies: Record<AcademyId, Pick<SkyLook, 'sun' | 'glow' | 'cloud' | 'shade' | 'cover' | 'stars'>> = {
  ku: { sun: [-0.5, 0.42, -0.8], glow: '#fff2cf', cloud: '#ffffff', shade: '#a9c9ee', cover: 0.5 },
  doinu: { sun: [0.55, 0.22, -0.85], glow: '#ffd08a', cloud: '#ffe3cf', shade: '#c77a92', cover: 0.55 },
  bira: { sun: [-0.42, 0.5, -0.76], glow: '#d9fff0', cloud: '#4fae9b', shade: '#0d3b3a', cover: 0.4, stars: 0.75 },
  zientzia: { sun: [0.4, 0.55, -0.6], glow: '#8fd4ff', cloud: '#2a4f8f', shade: '#0b1a3a', cover: 0.3, stars: 1.3 },
  natura: { sun: [0.6, 0.5, -0.65], glow: '#fff4d0', cloud: '#ffffff', shade: '#b5d3dd', cover: 0.5 },
  historia: { sun: [-0.62, 0.2, -0.78], glow: '#ffdf9a', cloud: '#ffe9c4', shade: '#c98254', cover: 0.56 },
};
const paving: Record<AcademyId, Paving> = { ku: 'marble', doinu: 'parquet', bira: 'forest', zientzia: 'tech', natura: 'meadow', historia: 'flags' };
/** Toys, lantern, chest and stations stay clear of tall grass. */
const mown = [[-3.4, 10.4, 1.6], [4.4, 10.2, 1.9], [0, -12.2, 3.1], [12.2, -2.5, 2.9], [-12.2, -2.5, 2.9], [0, 15.8, 3], [15.2, 11.2, 3.4], [10, 7, 3], [-15, 11.4, 2.6]] as const;
const scenes = {
  ku: React.lazy(() => import('./islands/ku')),
  doinu: React.lazy(() => import('./islands/doinu')),
  bira: React.lazy(() => import('./islands/bira')),
  zientzia: React.lazy(() => import('./islands/zientzia')),
  natura: React.lazy(() => import('./islands/natura')),
  historia: React.lazy(() => import('./islands/historia')),
};

function useLandscape({
  worldId,
  language,
  textures,
  runtimeRef,
  graphicsQuality,
  isSoftwareGl,
  collectedRelics,
  onBiomeToySolved,
  onBiomeToyToast,
}: ThemedWorldsSceneProps) {
  const { scene } = useThree();
  const palette = WORLD_PALETTES[worldId];

  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const domeRef = useRef<THREE.Mesh>(null);
  const heroLandmarkRef = useRef<THREE.Group>(null);
  const planetOrbit1Ref = useRef<THREE.Group>(null);
  const planetOrbit2Ref = useRef<THREE.Group>(null);
  const planetOrbit3Ref = useRef<THREE.Group>(null);
  const turbineLRef = useRef<THREE.Group>(null);
  const turbineRRef = useRef<THREE.Group>(null);
  const stationSpinNorthRef = useRef<THREE.Group>(null);
  const stationSpinEastRef = useRef<THREE.Group>(null);
  const stationSpinWestRef = useRef<THREE.Group>(null);
  const stationSpinAstroRef = useRef<THREE.Group>(null);
  const stationSpinGridRef = useRef<THREE.Group>(null);
  const floatingIslandsRef = useRef<THREE.Group>(null);
  const worldRelicSpinRef = useRef<THREE.Group>(null);

  // Sync scene background & atmospheric fog cleanly per world
  useEffect(() => {
    scene.background = new THREE.Color(palette.fogColor);
    scene.fog = new THREE.FogExp2(palette.fogColor, palette.fogDensity);
    return () => {
      scene.fog = null;
    };
  }, [scene, palette.fogColor, palette.fogDensity]);

  // Custom gradient sky dome shader for vivid atmosphere in each world
  const skyDomeMat = useMemo(() => skyMaterial({ top: palette.skyTop, mid: palette.skyMid, horizon: palette.skyHorizon, ...skies[worldId] }), [palette, worldId]);

  // Undulating Northern Aurora Borealis ribbon shader for Zientzia Cosmic Observatory
  const auroraMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 pos = position;
          pos.y += sin(uv.x * 9.0 + uTime * 0.9) * 2.2;
          pos.z += cos(uv.x * 6.0 - uTime * 0.7) * 1.8;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float vertFade = sin(vUv.y * 3.14159);
          float horizFade = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
          float bands = sin(vUv.x * 22.0 + uTime * 1.4) * 0.5 + 0.5;
          vec3 emerald = vec3(0.14, 0.92, 0.72);
          vec3 violet = vec3(0.45, 0.35, 0.95);
          vec3 col = mix(emerald, violet, vUv.y * 0.75 + bands * 0.25);
          float alpha = vertFade * horizFade * (0.28 + 0.34 * bands);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, []);

  // Crisp localized sign textures for the stations + return portal
  const signs = useMemo(() => {
    const cfg = getLocalizedStationSigns(worldId, language);
    return {
      north: createSignTexture(cfg.north[0], cfg.north[1], cfg.north[2], 4),
      east: createSignTexture(cfg.east[0], cfg.east[1], cfg.east[2], 4),
      west: createSignTexture(cfg.west[0], cfg.west[1], cfg.west[2], 4),
      astro: createSignTexture(cfg.astro[0], cfg.astro[1], cfg.astro[2], 4),
      grid: createSignTexture(cfg.grid[0], cfg.grid[1], cfg.grid[2], 4),
      returnPortal: createSignTexture(cfg.returnPortal[0], cfg.returnPortal[1], cfg.returnPortal[2], 4),
    };
  }, [worldId, language]);

  // Ambient floating world motes (sparkles, music notes, fireflies, or cosmic dust)
  const particleGeo = useMemo(() => {
    const count = graphicsQuality === 'low' ? 60 : 120;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (i % 7) * 0.4;
      const r = 4 + ((i * 19) % 24);
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = 0.8 + ((i * 13) % 12) * 0.85;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [graphicsQuality]);

  // Deep-space starfield dome for Zientzia
  const cosmicStarsGeo = useMemo(() => {
    const count = graphicsQuality === 'low' ? 220 : 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = ((i * 73.13) % 360) * (Math.PI / 180);
      const phi = Math.acos(0.05 + ((i * 17.7) % 95) / 100);
      const rad = 115 + (i % 15);
      positions[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = Math.abs(rad * Math.cos(phi)) + 4;
      positions[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [graphicsQuality]);

  // Shared PBR materials
  const mats = useMemo(
    () => ({
      marble: new THREE.MeshStandardMaterial({
        map: textures.plazaStone,
        bumpMap: textures.plazaStoneBump,
        bumpScale: 0.035,
        color: '#eef6ff',
        roughness: 0.45,
        metalness: 0.08,
      }),
      cobalt: new THREE.MeshStandardMaterial({
        color: '#1e40af',
        roughness: 0.34,
        metalness: 0.55,
      }),
      cyanGlow: new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0ea5e9',
        emissiveIntensity: 1.15,
        roughness: 0.2,
      }),
      gold: new THREE.MeshStandardMaterial({
        color: '#f5c542',
        emissive: '#b45309',
        emissiveIntensity: 0.32,
        roughness: 0.24,
        metalness: 0.82,
      }),
      pinkGlow: new THREE.MeshStandardMaterial({
        color: '#f472b6',
        emissive: '#db2777',
        emissiveIntensity: 1.05,
        roughness: 0.22,
      }),
      warmOak: new THREE.MeshStandardMaterial({
        map: textures.timber,
        bumpMap: textures.timberBump,
        bumpScale: 0.045,
        color: '#c98a52',
        roughness: 0.6,
      }),
      darkOak: new THREE.MeshStandardMaterial({
        map: textures.timber,
        bumpMap: textures.timberBump,
        bumpScale: 0.05,
        color: '#5b3720',
        roughness: 0.74,
      }),
      sandstone: new THREE.MeshStandardMaterial({
        map: textures.limestone,
        bumpMap: textures.limestoneBump,
        bumpScale: 0.05,
        color: '#f3dec0',
        roughness: 0.72,
      }),
      cloud: new THREE.MeshStandardMaterial({
        color: '#fff1db',
        emissive: '#f59e0b',
        emissiveIntensity: 0.16,
        roughness: 0.95,
      }),
      pianoWhite: new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        roughness: 0.22,
        metalness: 0.05,
      }),
      pianoBlack: new THREE.MeshStandardMaterial({
        color: '#161b26',
        roughness: 0.18,
        metalness: 0.25,
      }),
      mossGrass: new THREE.MeshStandardMaterial({
        map: textures.grass,
        color: '#2d7a4f',
        roughness: 0.9,
      }),
      ancientStone: new THREE.MeshStandardMaterial({
        map: textures.limestone,
        bumpMap: textures.limestoneBump,
        bumpScale: 0.08,
        color: '#8e968f',
        roughness: 0.88,
      }),
      oakLeaf: new THREE.MeshStandardMaterial({
        color: '#1f6e49',
        roughness: 0.82,
      }),
      oakLeafLight: new THREE.MeshStandardMaterial({
        color: '#389960',
        roughness: 0.78,
      }),
      emeraldGlow: new THREE.MeshStandardMaterial({
        color: '#34d399',
        emissive: '#10b981',
        emissiveIntensity: 1.25,
        roughness: 0.2,
      }),
      lanternGlow: new THREE.MeshStandardMaterial({
        color: '#fef08a',
        emissive: '#f59e0b',
        emissiveIntensity: 1.65,
        roughness: 0.18,
      }),
      titanium: new THREE.MeshStandardMaterial({
        color: '#243447',
        roughness: 0.32,
        metalness: 0.78,
      }),
      deckLight: new THREE.MeshStandardMaterial({
        color: '#cbd5e1',
        roughness: 0.42,
        metalness: 0.55,
      }),
      solarGlass: new THREE.MeshStandardMaterial({
        color: '#0c4a6e',
        emissive: '#0284c7',
        emissiveIntensity: 0.35,
        roughness: 0.16,
        metalness: 0.7,
      }),
      sunCore: new THREE.MeshStandardMaterial({
        color: '#fde047',
        emissive: '#f97316',
        emissiveIntensity: 1.9,
        roughness: 0.2,
      }),
      violetGlow: new THREE.MeshStandardMaterial({
        color: '#a78bfa',
        emissive: '#7c3aed',
        emissiveIntensity: 1.1,
        roughness: 0.22,
      }),
      sunMeadow: new THREE.MeshStandardMaterial({
        map: textures.grass,
        color: '#4ea854',
        roughness: 0.88,
      }),
      waterTurquoise: wet(new THREE.MeshStandardMaterial({
        color: '#22d3ee',
        emissive: '#0891b2',
        emissiveIntensity: 0.45,
        roughness: 0.14,
        metalness: 0.18,
      })),
      glassGreenhouse: new THREE.MeshStandardMaterial({
        color: '#bbf7d0',
        emissive: '#10b981',
        emissiveIntensity: 0.28,
        roughness: 0.12,
        metalness: 0.2,
        transparent: true,
        opacity: 0.56,
      }),
      blossomPink: new THREE.MeshStandardMaterial({
        color: '#f472b6',
        emissive: '#be185d',
        emissiveIntensity: 0.3,
        roughness: 0.55,
      }),
      blossomGold: new THREE.MeshStandardMaterial({
        color: '#fde047',
        emissive: '#ca8a04',
        emissiveIntensity: 0.35,
        roughness: 0.5,
      }),
      basqueRock: new THREE.MeshStandardMaterial({
        map: textures.limestone,
        bumpMap: textures.limestoneBump,
        bumpScale: 0.08,
        color: '#7f8c82',
        roughness: 0.86,
      }),
      travertine: new THREE.MeshStandardMaterial({
        map: textures.limestone,
        bumpMap: textures.limestoneBump,
        bumpScale: 0.055,
        color: '#eadbc0',
        roughness: 0.68,
      }),
      terracottaTile: new THREE.MeshStandardMaterial({
        color: '#b85335',
        roughness: 0.72,
      }),
    }),
    [textures],
  );

  useEffect(() => () => skyDomeMat.dispose(), [skyDomeMat]);
  useEffect(() => () => auroraMat.dispose(), [auroraMat]);
  useEffect(() => {
    return () => {
      Object.values(signs).forEach((tex) => tex.dispose());
    };
  }, [signs]);
  useEffect(() => () => particleGeo.dispose(), [particleGeo]);
  useEffect(() => () => cosmicStarsGeo.dispose(), [cosmicStarsGeo]);
  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    auroraMat.uniforms.uTime.value = t;

    // Sky and sun go along to the second square.
    const p = runtimeRef.current.playerPos;
    if (domeRef.current) domeRef.current.position.set(p.x * 0.8, 0, p.z * 0.8);
    if (sunLightRef.current && isQuarter(worldId)) {
      const there = p.z < -36 ? square.z : 0;
      if (sunLightRef.current.target.position.z !== there) {
        sunLightRef.current.target.position.z = there;
        sunLightRef.current.target.updateMatrixWorld();
        sunLightRef.current.position.z = palette.sunPos[2] + there;
      }
    }

    if (particlesRef.current) {
      particlesRef.current.rotation.y += dt * 0.06;
      particlesRef.current.position.y = Math.sin(t * 0.9) * 0.35;
    }

    if (heroLandmarkRef.current) {
      heroLandmarkRef.current.rotation.y += dt * (worldId === 'ku' ? 0.32 : 0.18);
      heroLandmarkRef.current.position.y = (worldId === 'zientzia' ? 12.5 : 11.2) + Math.sin(t * 0.8) * 0.45;
    }

    if (floatingIslandsRef.current) {
      floatingIslandsRef.current.children.forEach((child, idx) => {
        if (child.userData.baseY === undefined) {
          child.userData.baseY = child.position.y;
        }
        child.position.y = (child.userData.baseY as number) + Math.sin(t * 0.75 + idx * 1.1) * 0.65;
      });
    }

    if (planetOrbit1Ref.current) planetOrbit1Ref.current.rotation.y = t * 0.48;
    if (planetOrbit2Ref.current) planetOrbit2Ref.current.rotation.y = -t * 0.3;
    if (planetOrbit3Ref.current) planetOrbit3Ref.current.rotation.y = t * 0.19;

    if (turbineLRef.current) turbineLRef.current.rotation.z -= dt * 1.65;
    if (turbineRRef.current) turbineRRef.current.rotation.z -= dt * 1.45;

    if (stationSpinNorthRef.current) {
      stationSpinNorthRef.current.rotation.y += dt * 0.9;
      stationSpinNorthRef.current.position.y = 2.85 + Math.sin(t * 2.2) * 0.14;
    }
    if (stationSpinEastRef.current) {
      stationSpinEastRef.current.rotation.y -= dt * 1.05;
      stationSpinEastRef.current.position.y = 2.75 + Math.sin(t * 2.5 + 1.2) * 0.14;
    }
    if (stationSpinWestRef.current) {
      stationSpinWestRef.current.rotation.y += dt * 1.15;
      stationSpinWestRef.current.position.y = 2.75 + Math.sin(t * 2.4 + 2.4) * 0.14;
    }
    if (stationSpinAstroRef.current) {
      stationSpinAstroRef.current.rotation.y += dt * 0.85;
      stationSpinAstroRef.current.position.y = 3.05 + Math.sin(t * 2.1 + 0.8) * 0.14;
    }
    if (stationSpinGridRef.current) {
      stationSpinGridRef.current.rotation.y -= dt * 1.25;
      stationSpinGridRef.current.position.y = 3.15 + Math.sin(t * 2.6 + 1.8) * 0.14;
    }
    if (worldRelicSpinRef.current) {
      worldRelicSpinRef.current.rotation.y += dt * 1.85;
      worldRelicSpinRef.current.position.y = 1.48 + Math.sin(t * 2.8) * 0.18;
    }
  });

  const npcs = useMemo(() => NPCSystem.getNPCsForScene(worldId), [worldId]);
  const worldRelic = useMemo(() => WORLD_RELICS.find((r) => r.worldId === worldId) ?? null, [worldId]);
  const isRelicCollected = worldRelic ? collectedRelics.includes(worldRelic.id) : true;
  const shadowsEnabled = !isSoftwareGl && graphicsQuality !== 'low';
  const shadowSize = graphicsQuality === 'high' ? 2048 : 1024;

  // Deterministic oak tree positions around Bira forest clearing
  const biraOaks = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2 + 0.18;
        // Leave opening at South portal
        const dist = 20.6 + (i % 3) * 1.6;
        return {
          x: Math.sin(a) * dist,
          z: Math.cos(a) * dist,
          scale: 0.92 + (i % 4) * 0.18,
          hasLantern: i % 2 === 0,
        };
      }).filter((tree) => !(tree.z > 13 && Math.abs(tree.x) < 7) && !onField('bira', tree.x, tree.z, 1.6) && !inQuarter(worldId, tree.x, tree.z, 3)),
    [worldId],
  );

  // Deterministic surrounding islets/clouds/satellites
  const outerRingNodes = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.35;
        const r = 34 + (i % 3) * 5;
        return {
          x: Math.sin(a) * r,
          z: Math.cos(a) * r,
          yOffset: (i % 2 === 0 ? 1 : -1) * (1.8 + (i % 3) * 1.2),
          scale: 0.85 + (i % 3) * 0.28,
        };
      }).filter((n) => !inQuarter(worldId, n.x, n.z, 5)),
    [worldId],
  );

  return {
    language,
    runtimeRef,
    sunLightRef,
    domeRef,
    onBiomeToySolved,
    onBiomeToyToast,
    npcs,
    shadowsEnabled,
    shadowSize,
    worldRelic,
    worldRelicSpinRef,
    isRelicCollected,
    skyDomeMat,
    palette,
    particlesRef,
    particleGeo,
    signs,
    heroLandmarkRef,
    stationSpinNorthRef,
    stationSpinEastRef,
    stationSpinWestRef,
    floatingIslandsRef,
    mats,
    outerRingNodes,
    biraOaks,
    planetOrbit1Ref,
    planetOrbit2Ref,
    planetOrbit3Ref,
    turbineLRef,
    turbineRRef,
    stationSpinAstroRef,
    stationSpinGridRef,
    auroraMat,
    cosmicStarsGeo,
  };
}
const cache = new Map<string, Crown[]>();
const keep = (k: string, f: () => Crown[]) => cache.get(k) ?? (cache.set(k, f()), cache.get(k)!);
const naturaCrowns = (oaks: { x: number; z: number; scale: number }[]) =>
  keep('natura', () => [
    ...oaks.map((t, i) => ({ x: t.x, y: 5.3 * t.scale, z: t.z, r: 3 * t.scale, h: 2.5 * t.scale, leaves: 120, tones: i % 3 ? ['#3f7f35', '#5f9f3c', '#8cc24a', '#bfe065'] : ['#4a8f3a', '#79b544', '#a9d450', '#dcee7c'] })),
    { x: -13, y: 11.8, z: -28, r: 8.6, h: 5.2, leaves: 760, tones: ['#2f6d2c', '#4f9438', '#83bd45', '#c2e468'] },
  ]);
const biraCrowns = (oaks: { x: number; z: number; scale: number }[]) =>
  keep('bira', () => oaks.map((t, i) => ({ x: t.x, y: 6.3 * t.scale, z: t.z, r: 3.7 * t.scale, h: 2.9 * t.scale, leaves: 150, tones: i % 2 ? ['#0f4a38', '#1f6e4a', '#3b9a5c', '#7fd08a'] : ['#12503f', '#25785a', '#4aa877', '#9fe3b0'] })));
export type Landscape = ReturnType<typeof useLandscape>;
export function ThemedWorldsScene(props: ThemedWorldsSceneProps) {
  const assets = useLandscape(props);
  const {
    sunLightRef,
    domeRef,
    npcs,
    shadowsEnabled,
    shadowSize,
    worldRelic,
    worldRelicSpinRef,
    isRelicCollected,
    skyDomeMat,
    palette,
    particlesRef,
    particleGeo,
    signs,
    mats,
  } = assets;
  const { worldId, runtimeRef, textures } = props;
  const Realm = scenes[worldId];
  return (
    <group name={`themed-world-${worldId}`}>
      {/* BESPOKE WORLD SKY DOME */}
      <mesh ref={domeRef} material={skyDomeMat}>
        <sphereGeometry args={[175, 24, 16]} />
      </mesh>

      <SurfaceClock />
      <IslandGround kind={paving[worldId]} r={worldId === 'bira' ? 24 : 22} />
      {(worldId === 'natura' || worldId === 'bira') && props.graphicsQuality !== 'low' && (
        <Turf rt={runtimeRef} count={props.isSoftwareGl ? 2500 : props.graphicsQuality === 'high' ? 15000 : 7000} low={worldId === 'natura' ? '#2f7a22' : '#12512f'} high={worldId === 'natura' ? '#a4d64a' : '#5fae52'} clear={mown} />
      )}
      {(worldId === 'natura' || worldId === 'bira') && <Leaves list={worldId === 'natura' ? naturaCrowns(assets.biraOaks) : biraCrowns(assets.biraOaks)} density={props.graphicsQuality === 'low' ? 0.5 : 1} />}

      {/* BESPOKE WORLD LIGHTING */}
      <hemisphereLight args={[palette.hemiSky, palette.hemiGround, palette.hemiIntensity]} />
      <directionalLight
        ref={sunLightRef}
        position={palette.sunPos}
        intensity={palette.sunIntensity}
        color={palette.sunColor}
        castShadow={shadowsEnabled}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />

      {/* AMBIENT FLOATING WORLD PARTICLES */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          color={palette.particleColor}
          size={worldId === 'bira' ? 0.106 : 0.079}
          transparent
          opacity={0.85}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* RETURN DIMENSIONAL PORTAL (South edge — consistent across all 4 worlds) */}
      <PortalArch3D
        theme="return"
        position={[0, 0, 15.8]}
        rotationY={Math.PI}
        scale={0.94}
        signTexture={signs.returnPortal}
      />

      <React.Suspense fallback={null}>
        <Realm {...assets} />
      </React.Suspense>

      {/* COLLECTIBLE 3D PIONEER FIELD RELIC (Walk up to pick up in 3D!) */}
      {worldRelic && !isRelicCollected && (
        <group position={[worldRelic.position[0], 0, worldRelic.position[2]]}>
          {/* Sculpted plinth */}
          <mesh position={[0, 0.34, 0]} material={mats.ancientStone} castShadow receiveShadow>
            <cylinderGeometry args={[0.72, 0.92, 0.68, 8]} />
          </mesh>
          <mesh position={[0, 0.72, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.gold}>
            <ringGeometry args={[0.56, 0.74, 16]} />
          </mesh>
          {/* Floating spinning 3D artifact */}
          <group ref={worldRelicSpinRef} position={[0, 1.48, 0]}>
            {worldRelic.shape === 'compass' && (
              <>
                <mesh material={mats.gold} castShadow>
                  <torusGeometry args={[0.42, 0.07, 10, 24]} />
                </mesh>
                <mesh material={mats.cyanGlow}>
                  <octahedronGeometry args={[0.24, 0]} />
                </mesh>
              </>
            )}
            {worldRelic.shape === 'tuning_fork' && (
              <>
                <mesh position={[0, -0.25, 0]} material={mats.gold} castShadow>
                  <cylinderGeometry args={[0.055, 0.07, 0.42, 8]} />
                </mesh>
                <mesh position={[-0.14, 0.16, 0]} material={mats.gold} castShadow>
                  <cylinderGeometry args={[0.045, 0.045, 0.52, 8]} />
                </mesh>
                <mesh position={[0.14, 0.16, 0]} material={mats.gold} castShadow>
                  <cylinderGeometry args={[0.045, 0.045, 0.52, 8]} />
                </mesh>
                <mesh position={[0, -0.06, 0]} material={mats.lanternGlow}>
                  <boxGeometry args={[0.34, 0.08, 0.08]} />
                </mesh>
              </>
            )}
            {worldRelic.shape === 'quill' && (
              <>
                <mesh rotation={[0, 0, -0.35]} material={mats.emeraldGlow} castShadow>
                  <coneGeometry args={[0.16, 0.82, 6]} />
                </mesh>
                <mesh position={[0.16, -0.32, 0]} rotation={[0, 0, -0.35]} material={mats.gold}>
                  <cylinderGeometry args={[0.025, 0.05, 0.28, 6]} />
                </mesh>
              </>
            )}
            {worldRelic.shape === 'crystal' && (
              <>
                <mesh material={mats.cyanGlow} castShadow>
                  <octahedronGeometry args={[0.36, 0]} />
                </mesh>
                <mesh rotation={[Math.PI / 3, 0, 0]} material={mats.violetGlow}>
                  <torusGeometry args={[0.52, 0.045, 8, 22]} />
                </mesh>
              </>
            )}
            {worldRelic.shape === 'seed_pod' && (
              <>
                <mesh material={mats.emeraldGlow} castShadow>
                  <dodecahedronGeometry args={[0.32, 0]} />
                </mesh>
                <mesh position={[0, 0.32, 0]} material={mats.blossomGold}>
                  <coneGeometry args={[0.16, 0.34, 6]} />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.blossomGold}>
                  <torusGeometry args={[0.48, 0.04, 8, 22]} />
                </mesh>
              </>
            )}
            {worldRelic.shape === 'astrolabe' && (
              <>
                <mesh material={mats.gold} castShadow>
                  <torusGeometry args={[0.42, 0.065, 10, 24]} />
                </mesh>
                <mesh rotation={[Math.PI / 3, 0, 0]} material={mats.gold}>
                  <torusGeometry args={[0.3, 0.04, 8, 20]} />
                </mesh>
                <mesh material={mats.cyanGlow}>
                  <octahedronGeometry args={[0.16, 0]} />
                </mesh>
              </>
            )}
          </group>
        </group>
      )}

      {/* WORLD MENTOR & ROAMING PIONEER NPCS */}
      {npcs.map((npc) => (
        <NPCMesh key={npc.id} npc={npc} runtimeRef={runtimeRef} contactShadowTex={textures.contactShadow} />
      ))}
    </group>
  );
}

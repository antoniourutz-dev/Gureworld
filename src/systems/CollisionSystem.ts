import { footprints } from '../world/villagePlan';
import * as THREE from 'three';
import { SceneId } from '../types/world';

export interface BoxCollider {
  id: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  blocksCamera?: boolean;
}

export interface CylinderCollider {
  id: string;
  x: number;
  z: number;
  radius: number;
  minY: number;
  maxY: number;
  blocksCamera?: boolean;
}

export interface ElevatedPlatform {
  id: string;
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  topY: number;
  thickness: number;
}

export interface BouncePadDef {
  id: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  boostVelocity: number;
  color: string;
}

export interface MusicalStoneDef {
  id: string;
  x: number;
  z: number;
  radius: number;
  noteLabel: string;
  freq: number;
  color: string;
}

export interface CollectibleStarDef {
  id: string;
  x: number;
  y: number;
  z: number;
  label: string;
}

/**
 * Fun parkour sky-platforms in Jolas Parkea (between Kimu Plaza and the River Bridge).
 */
export const PARKOUR_PLATFORMS: ElevatedPlatform[] = [
  { id: 'plat_1', x: 20.5, z: -6.5, halfW: 1.85, halfD: 1.85, topY: 1.85, thickness: 0.45 },
  { id: 'plat_2', x: 25.5, z: -7.5, halfW: 1.9, halfD: 1.9, topY: 3.35, thickness: 0.45 },
  { id: 'plat_3', x: 29.8, z: -3.2, halfW: 2.1, halfD: 2.1, topY: 4.85, thickness: 0.45 },
  { id: 'plat_4', x: 25.8, z: 2.2, halfW: 2.25, halfD: 2.25, topY: 6.2, thickness: 0.5 },
  // Fun overlook deck near Zientzia Gunea
  { id: 'plat_zientzia', x: 56.5, z: 9.5, halfW: 2.2, halfD: 2.2, topY: 2.6, thickness: 0.45 },
];

/**
 * Kinetic bounce pads that launch the player upward with springy audio feedback.
 */
export const BOUNCE_PADS: BouncePadDef[] = [
  { id: 'bounce_park_start', x: 17.5, y: 0.08, z: -4.2, radius: 1.35, boostVelocity: 12.2, color: '#eab308' },
  { id: 'bounce_park_mid', x: 25.5, y: 3.38, z: -7.5, radius: 1.15, boostVelocity: 11.4, color: '#38bdf8' },
  { id: 'bounce_arena_south', x: -11.5, y: 0.08, z: -43.0, radius: 1.35, boostVelocity: 13.0, color: '#f97316' },
  { id: 'bounce_zientzia', x: 56.5, y: 0.08, z: 5.2, radius: 1.3, boostVelocity: 11.8, color: '#22d3ee' },
];

/**
 * Interactive Musical Stepping Stones on the western lawn of Kimu Plaza (pentatonic C-D-E-G-A).
 * Walking or jumping across them plays harmonic txalaparta/marimba notes live!
 */
export const MUSICAL_STONES: MusicalStoneDef[] = [
  { id: 'stone_do', x: -17.5, z: -4.8, radius: 1.15, noteLabel: 'Do', freq: 261.63, color: '#ef4444' },
  { id: 'stone_re', x: -19.0, z: -2.4, radius: 1.15, noteLabel: 'Re', freq: 293.66, color: '#f59e0b' },
  { id: 'stone_mi', x: -19.6, z: 0.2, radius: 1.15, noteLabel: 'Mi', freq: 329.63, color: '#10b981' },
  { id: 'stone_sol', x: -19.0, z: 2.8, radius: 1.15, noteLabel: 'Sol', freq: 392.0, color: '#3b82f6' },
  { id: 'stone_la', x: -17.5, z: 5.2, radius: 1.15, noteLabel: 'La', freq: 440.0, color: '#a855f7' },
];

/**
 * 12 Collectible Knowledge Stars scattered across exciting exploration points in the valley.
 */
export const COLLECTIBLE_STARS: CollectibleStarDef[] = [
  { id: 'star_plaza_north', x: 0, y: 1.5, z: -13.5, label: 'Estrella de Kimu Plaza' },
  { id: 'star_musical_stones', x: -19.6, y: 1.6, z: 0.2, label: 'Estrella de la Plaza Sonora' },
  { id: 'star_park_mid', x: 20.5, y: 3.1, z: -6.5, label: 'Estrella del Trampolín' },
  { id: 'star_park_summit', x: 25.8, y: 7.6, z: 2.2, label: 'Estrella de la Cumbre Jolas' },
  { id: 'star_ku_garden', x: -21.5, y: 1.5, z: -29.0, label: 'Estrella Geométrica de Ku' },
  { id: 'star_doinu_steps', x: 37.5, y: 1.5, z: -20.5, label: 'Estrella Armónica de Doinu' },
  { id: 'star_bira_orchard', x: -37.5, y: 1.5, z: 22.0, label: 'Estrella Literaria de Bira' },
  { id: 'star_etxea_garden', x: 31.0, y: 1.5, z: 29.0, label: 'Estrella del Jardín de Etxea' },
  { id: 'star_bridge_apex', x: 45.0, y: 2.8, z: 0, label: 'Estrella del Puente del Río' },
  { id: 'star_zientzia_wind', x: 69.5, y: 1.6, z: 16.5, label: 'Estrella Eólica de Zientzia' },
  { id: 'star_zientzia_deck', x: 56.5, y: 4.0, z: 9.5, label: 'Estrella del Mirador Solar' },
  { id: 'star_arena_center', x: 0, y: 1.7, z: -52.0, label: 'Estrella del IkasiGune Arena' },
  { id: 'star_natura_pond', x: -9.5, y: 1.5, z: 36.0, label: 'Estrella del Sendero Sur' },
  { id: 'star_historia_arch', x: 8.5, y: 1.5, z: 48.0, label: 'Estrella de la Ciudadela' },
];

export interface GaltzagorriDef {
  id: string;
  x: number;
  z: number;
  name: Record<'es' | 'eu' | 'en', string>;
  hint: Record<'es' | 'eu' | 'en', string>;
}

/**
 * 6 mischievous red-capped Basque Galtzagorri spirits hiding around Kimu Plaza and the valley.
 * Finding all 6 unlocks the "Amigo de los Galtzagorris" badge and extra coins/XP.
 */
export const GALTZAGORRI_HIDEOUTS: GaltzagorriDef[] = [
  {
    id: 'galtza_plaza_bench',
    x: -13.2,
    z: -12.6,
    name: { es: 'Galtzagorri Txiki', eu: 'Galtzagorri Txiki', en: 'Little Galtzagorri' },
    hint: { es: 'Junto al banco noroeste de Kimu Plaza', eu: 'Kimu Plazako ipar-mendebaldeko bankuaren ondoan', en: 'By the northwest bench of Kimu Plaza' },
  },
  {
    id: 'galtza_bira_garden',
    x: -22.5,
    z: 18.0,
    name: { es: 'Galtzagorri Bertsolari', eu: 'Galtzagorri Bertsolaria', en: 'Rhyming Galtzagorri' },
    hint: { es: 'Entre las flores hacia el Bosque Bira', eu: 'Bira Basorako loreen artean', en: 'Among the flowers toward Bira Forest' },
  },
  {
    id: 'galtza_story_totem',
    x: -14.8,
    z: 16.5,
    name: { es: 'Galtzagorri Kontalari', eu: 'Galtzagorri Kontalaria', en: 'Storyteller Galtzagorri' },
    hint: { es: 'Asomándose tras el Tótem de Crónicas', eu: 'Kroniken Totemaren atzetik begira', en: 'Peeking behind the Chronicles Totem' },
  },
  {
    id: 'galtza_river_bank',
    x: 34.5,
    z: 8.2,
    name: { es: 'Galtzagorri Ibaikoa', eu: 'Ibaiko Galtzagorria', en: 'Riverbank Galtzagorri' },
    hint: { es: 'Saltando junto a la orilla del río', eu: 'Ibaiaren ertzean saltoka', en: 'Hopping along the sunny riverbank' },
  },
  {
    id: 'galtza_arena_gate',
    x: 13.5,
    z: -36.5,
    name: { es: 'Galtzagorri Lasterkari', eu: 'Galtzagorri Lasterkaria', en: 'Sprinter Galtzagorri' },
    hint: { es: 'En la entrada del IkasiGune Arena', eu: 'IkasiGune Arenako sarreran', en: 'By the IkasiGune Arena entrance' },
  },
  {
    id: 'galtza_natura_oak',
    x: 11.2,
    z: 33.5,
    name: { es: 'Galtzagorri Haritzekoa', eu: 'Haritzeko Galtzagorria', en: 'Oakwood Galtzagorri' },
    hint: { es: 'En el sendero del robledal hacia Natura', eu: 'Naturarako hariztiaren bidezidorrean', en: 'Along the oak path toward Natura' },
  },
];

export interface TreasureChestDef {
  id: string;
  position: [number, number, number];
  rotationY: number;
  coins: number;
  xp: number;
  label: { es: string; eu: string; en: string };
}

export const TREASURE_CHESTS: TreasureChestDef[] = [
  {
    id: 'chest_plaza_east',
    position: [13.5, 0, 4.5],
    rotationY: -1.1,
    coins: 60,
    xp: 40,
    label: { es: 'Cofre de Kimu Plaza', eu: 'Kimu Plazako Kutxa', en: 'Kimu Plaza Chest' },
  },
  {
    id: 'chest_sonora_oak',
    position: [-23.5, 0, -8.5],
    rotationY: 0.75,
    coins: 60,
    xp: 40,
    label: { es: 'Cofre del Roble Sonoro', eu: 'Haritz Sonoroko Kutxa', en: 'Sound Oak Chest' },
  },
  {
    id: 'chest_jolas_deck',
    position: [25.8, 6.2, 2.2],
    rotationY: -2.1,
    coins: 80,
    xp: 55,
    label: { es: 'Cofre de la Cumbre Parkea', eu: 'Parkeko Gailurreko Kutxa', en: 'Parkea Summit Chest' },
  },
  {
    id: 'chest_river_bank',
    position: [34.5, 0, 14.5],
    rotationY: -0.6,
    coins: 65,
    xp: 45,
    label: { es: 'Cofre de la Ribera', eu: 'Ibaiertzeko Kutxa', en: 'Riverbank Chest' },
  },
  {
    id: 'chest_arena_edge',
    position: [-14.2, 0, -52.0],
    rotationY: 1.57,
    coins: 70,
    xp: 45,
    label: { es: 'Cofre del Estadio', eu: 'Estadioko Kutxa', en: 'Stadium Treasure Chest' },
  },
  {
    id: 'chest_arcade_plaza',
    position: [-38.2, 0, 9.8],
    rotationY: 0.45,
    coins: 75,
    xp: 50,
    label: { es: 'Cofre Neo-Arcade', eu: 'Neo-Arcade Kutxa', en: 'Neo-Arcade Chest' },
  },
  {
    id: 'chest_historia_arch',
    position: [-12.5, 0, 49.5],
    rotationY: 0.72,
    coins: 85,
    xp: 55,
    label: { es: 'Cofre del Tiempo Antiguo', eu: 'Denboraren Altxor Kutxa', en: 'Ancient Time Chest' },
  },
];

/**
 * 8 glowing rings for the IkasiGune Arena timed run!
 */
export const ARENA_RACE_RINGS: [number, number, number][] = [
  [0, 1.8, -42],
  [8.5, 1.8, -47],
  [11.0, 1.8, -54],
  [5.0, 1.8, -61],
  [-5.0, 1.8, -61],
  [-11.0, 1.8, -54],
  [-8.5, 1.8, -47],
  [0, 2.2, -52],
];

/**
 * River centerline x as a function of z.
 */
export function riverCenterX(z: number): number {
  return 45 + Math.sin(z * 0.042) * 4.5;
}

/**
 * Returns true if (x, z) is on the arched stone-and-timber bridge deck at z in [-3.1, 3.1].
 */
export function isOnBridge(x: number, z: number): boolean {
  return x >= 37.5 && x <= 52.5 && Math.abs(z) <= 3.1;
}

/**
 * Continuous analytical ground elevation function used both to build terrain geometry
 * and to ground every prop, building, tree, and character with zero floating.
 * Optionally takes currentY to support landing cleanly on elevated parkour platforms.
 */
export function groundHeightAt(
  x: number,
  z: number,
  scene: SceneId = 'exterior',
  currentY?: number
): number {
  if (scene !== 'exterior') {
    return 0;
  }

  let baseHeight = 0;

  // Bridge elevation arc over the river
  if (isOnBridge(x, z)) {
    const t = (x - 37.5) / 15.0; // 0..1
    baseHeight = Math.sin(t * Math.PI) * 1.15;
  } else {
    // Riverbed carve
    const rcx = riverCenterX(z);
    const distToRiver = Math.abs(x - rcx);
    let riverDip = 0;
    if (distToRiver < 6.8) {
      const u = Math.max(0, 1 - distToRiver / 6.8);
      riverDip = -1.35 * u * u;
    }

    // Playable valley floor stays flat across town, surrounding Basque green mountains rise outside
    const distFromCenter = Math.hypot(x * 0.88, z * 0.96);
    let hill = 0;
    if (distFromCenter > 74) {
      const t = Math.min(1, (distFromCenter - 74) / 72);
      const wave =
        Math.sin(x * 0.045) * 4.5 +
        Math.cos(z * 0.048) * 4.2 +
        Math.sin((x + z) * 0.03) * 3.0;
      hill = t * t * (28 + wave);
    }

    baseHeight = hill + riverDip;
  }

  // Check elevated parkour sky-platforms when player is at or above platform top
  if (typeof currentY === 'number') {
    for (let i = 0; i < PARKOUR_PLATFORMS.length; i++) {
      const p = PARKOUR_PLATFORMS[i];
      if (
        Math.abs(x - p.x) <= p.halfW + 0.25 &&
        Math.abs(z - p.z) <= p.halfD + 0.25 &&
        currentY >= p.topY - 0.55
      ) {
        if (p.topY > baseHeight) {
          baseHeight = p.topY;
        }
      }
    }
  }

  return baseHeight;
}

export function isDeepWater(x: number, z: number): boolean {
  if (isOnBridge(x, z)) return false;
  const distToRiver = Math.abs(x - riverCenterX(z));
  return distToRiver < 4.1;
}

const EXTERIOR_BOXES: BoxCollider[] = [
  ...footprints,
  // NIRE ETXEA (Personal Basque Home)
  { id: 'etxea_building', minX: 18.8, maxX: 29.2, minY: 0, maxY: 8.5, minZ: 21.2, maxZ: 30.8, blocksCamera: true },
  // ZIENTZIA Solar pavilion base
  { id: 'zientzia_solar', minX: 60.5, maxX: 68.5, minY: 0, maxY: 4, minZ: 8.0, maxZ: 13.5, blocksCamera: false },
  // Bridge stone parapets
  { id: 'bridge_north_rail', minX: 37.8, maxX: 52.2, minY: 0, maxY: 2.6, minZ: -3.5, maxZ: -2.85, blocksCamera: false },
  { id: 'bridge_south_rail', minX: 37.8, maxX: 52.2, minY: 0, maxY: 2.6, minZ: 2.85, maxZ: 3.5, blocksCamera: false },
  // Mission board in Kimu Plaza
  { id: 'mission_board', minX: -6.5, maxX: -4.5, minY: 0, maxY: 2.8, minZ: 6.9, maxZ: 8.1, blocksCamera: false },
  // Plaza benches
  { id: 'bench_nw', minX: -11.6, maxX: -9.4, minY: 0, maxY: 1.2, minZ: -11.4, maxZ: -9.6, blocksCamera: false },
  { id: 'bench_ne', minX: 9.4, maxX: 11.6, minY: 0, maxY: 1.2, minZ: -11.4, maxZ: -9.6, blocksCamera: false },
  { id: 'bench_sw', minX: -11.6, maxX: -9.4, minY: 0, maxY: 1.2, minZ: 9.6, maxZ: 11.4, blocksCamera: false },
  { id: 'bench_se', minX: 9.4, maxX: 11.6, minY: 0, maxY: 1.2, minZ: 9.6, maxZ: 11.4, blocksCamera: false },
  // IkasiGune Denda (3D Shop Kiosk at [13.8, 0, 12.8])
  { id: 'shop_kiosk', minX: 11.9, maxX: 15.7, minY: 0, maxY: 3.4, minZ: 11.3, maxZ: 14.3, blocksCamera: false },
  // Story Lantern Totem at [-11.8, 0, 14.2]
  { id: 'story_totem', minX: -12.7, maxX: -10.9, minY: 0, maxY: 3.2, minZ: 13.3, maxZ: 15.1, blocksCamera: false },
];

const EXTERIOR_CYLINDERS: CylinderCollider[] = [
  { id: 'plaza_fountain', x: 0, z: 0, radius: 3.05, minY: 0, maxY: 2.8, blocksCamera: true },
  { id: 'plaza_signpost', x: 5.5, z: 7.5, radius: 0.45, minY: 0, maxY: 3.0, blocksCamera: false },
  { id: 'wind_turbine', x: 69.5, z: 12.5, radius: 1.1, minY: 0, maxY: 20, blocksCamera: true },
  ...Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2;
    const x = Math.cos(angle) * 16.5;
    const z = -52 + Math.sin(angle) * 14.5;
    if (z > -40 && Math.abs(x) < 6.5) return null;
    return {
      id: `arena_pillar_${i}`,
      x,
      z,
      radius: 1.55,
      minY: 0,
      maxY: 7.5,
      blocksCamera: true,
    };
  }).filter(Boolean) as CylinderCollider[],
];

function createInteriorRoomColliders(halfW: number, halfD: number, extra: BoxCollider[] = []): BoxCollider[] {
  const wallT = 1.0;
  return [
    { id: 'wall_n', minX: -halfW - wallT, maxX: halfW + wallT, minY: 0, maxY: 8, minZ: -halfD - wallT, maxZ: -halfD, blocksCamera: true },
    { id: 'wall_s', minX: -halfW - wallT, maxX: halfW + wallT, minY: 0, maxY: 8, minZ: halfD, maxZ: halfD + wallT, blocksCamera: true },
    { id: 'wall_w', minX: -halfW - wallT, maxX: -halfW, minY: 0, maxY: 8, minZ: -halfD - wallT, maxZ: halfD + wallT, blocksCamera: true },
    { id: 'wall_e', minX: halfW, maxX: halfW + wallT, minY: 0, maxY: 8, minZ: -halfD - wallT, maxZ: halfD + wallT, blocksCamera: true },
    ...extra,
  ];
}

const benchCollider={id:'workbench',minX:.55,maxX:3.65,minZ:.7,maxZ:3.8,minY:0,maxY:2.4};
const THEMED_WORLD_BOXES: BoxCollider[] = [
  benchCollider,
  // Three central game/learning station pedestals in each spacious themed world
  { id: 'station_north', minX: -1.7, maxX: 1.7, minY: 0, maxY: 2.2, minZ: -12.6, maxZ: -10.8 },
  { id: 'station_east', minX: 10.6, maxX: 12.6, minY: 0, maxY: 2.0, minZ: -3.8, maxZ: -1.6 },
  { id: 'station_west', minX: -12.6, maxX: -10.6, minY: 0, maxY: 2.0, minZ: -3.8, maxZ: -1.6 },
];

const INTERIOR_COLLIDERS: Record<Exclude<SceneId, 'exterior'>, BoxCollider[]> = {
  ku: THEMED_WORLD_BOXES,
  doinu: THEMED_WORLD_BOXES,
  bira: THEMED_WORLD_BOXES,
  zientzia: [
    ...THEMED_WORLD_BOXES,
    { id: 'station_zientzia_astro', minX: -12.8, maxX: -9.2, minY: 0, maxY: 2.4, minZ: 5.4, maxZ: 9.0 },
    { id: 'station_zientzia_grid', minX: 9.2, maxX: 12.8, minY: 0, maxY: 2.4, minZ: 5.4, maxZ: 9.0 },
  ],
  natura: THEMED_WORLD_BOXES,
  historia: THEMED_WORLD_BOXES,
  english:[{id:'harbour_cafe',minX:-3.35,maxX:3.35,minZ:-10.3,maxZ:-5.5,minY:0,maxY:6,blocksCamera:true},
    ...[-1,1].map(s=>({id:'harbour_'+s,minX:s*9-2.65,maxX:s*9+2.65,minZ:-4.6,maxZ:1.3,minY:0,maxY:6,blocksCamera:true}))],
  arte: [
    benchCollider,
    { id: 'art_postal_easel', minX: -8.6, maxX: -5.8, minY: 0, maxY: 3.6, minZ: 1.9, maxZ: 4.5 },
    { id: 'art_centre', minX: -4.3, maxX: 4.3, minZ: -8.5, maxZ: -7.7, minY: 0, maxY: 9, blocksCamera: true },
    ...[-10, 10].map((x) => ({
      id: 'art_frame_' + x,
      minX: x - 3.1,
      maxX: x + 3.1,
      minZ: -4.2,
      maxZ: -3.4,
      minY: 0,
      maxY: 7,
      blocksCamera: true,
    })),
  ],
  arcade: [
    // Flagship central Korrika World 3D Runner Pod
    { id: 'cab_korrika', minX: -1.75, maxX: 1.75, minY: 0, maxY: 4.0, minZ: -3.7, maxZ: -0.7 },
    // 6 giant playable 3D Arcade Cabinets arranged symmetrically in a bright semicircle
    { id: 'cab_ku', minX: -12.7, maxX: -10.1, minY: 0, maxY: 3.6, minZ: -3.3, maxZ: -0.7 },
    { id: 'cab_doinu', minX: -9.1, maxX: -6.5, minY: 0, maxY: 3.6, minZ: -8.9, maxZ: -6.3 },
    { id: 'cab_bira', minX: -4.1, maxX: -1.5, minY: 0, maxY: 3.6, minZ: -12.1, maxZ: -9.5 },
    { id: 'cab_zientzia', minX: 1.5, maxX: 4.1, minY: 0, maxY: 3.6, minZ: -12.1, maxZ: -9.5 },
    { id: 'cab_natura', minX: 6.5, maxX: 9.1, minY: 0, maxY: 3.6, minZ: -8.9, maxZ: -6.3 },
    { id: 'cab_historia', minX: 10.1, maxX: 12.7, minY: 0, maxY: 3.6, minZ: -3.3, maxZ: -0.7 },
  ],
  etxea: createInteriorRoomColliders(6.6, 5.6, [
    { id: 'etxea_pedestal', minX: -2.2, maxX: 2.2, minY: 0, maxY: 1.5, minZ: -4.6, maxZ: -3.0 },
    { id: 'etxea_desk', minX: -5.8, maxX: -3.6, minY: 0, maxY: 1.4, minZ: -1.5, maxZ: 1.6 },
    { id: 'etxea_sofa', minX: 3.6, maxX: 5.8, minY: 0, maxY: 1.2, minZ: -1.5, maxZ: 1.8 },
  ]),
};

export class CollisionSystem {
  private static readonly WORLD_BOUNDARY_RADIUS = 75;

  static getBoxes(scene: SceneId): BoxCollider[] {
    return scene === 'exterior' ? EXTERIOR_BOXES : INTERIOR_COLLIDERS[scene];
  }

  static getCylinders(scene: SceneId): CylinderCollider[] {
    return scene === 'exterior' ? EXTERIOR_CYLINDERS : [];
  }

  static resolveHorizontal(
    x: number,
    z: number,
    y: number,
    radius: number,
    scene: SceneId
  ): { x: number; z: number } {
    let rx = x;
    let rz = z;

    const boxes = this.getBoxes(scene);
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (y > b.maxY || y + 1.6 < b.minY) continue;

      const closestX = Math.max(b.minX, Math.min(rx, b.maxX));
      const closestZ = Math.max(b.minZ, Math.min(rz, b.maxZ));
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          rx += (dx / dist) * push;
          rz += (dz / dist) * push;
        } else {
          const dl = Math.abs(rx - b.minX);
          const dr = Math.abs(b.maxX - rx);
          const dt = Math.abs(rz - b.minZ);
          const db = Math.abs(b.maxZ - rz);
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) rx = b.minX - radius;
          else if (m === dr) rx = b.maxX + radius;
          else if (m === dt) rz = b.minZ - radius;
          else rz = b.maxZ + radius;
        }
      }
    }

    const cylinders = this.getCylinders(scene);
    for (let i = 0; i < cylinders.length; i++) {
      const c = cylinders[i];
      if (y > c.maxY || y + 1.6 < c.minY) continue;
      const dx = rx - c.x;
      const dz = rz - c.z;
      const minDist = radius + c.radius;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq) || 0.001;
        const push = minDist - dist;
        rx += (dx / dist) * push;
        rz += (dz / dist) * push;
      }
    }

    if (scene === 'exterior') {
      if (!isOnBridge(rx, rz)) {
        const rcx = riverCenterX(rz);
        const dx = rx - rcx;
        const riverHalfW = 4.1 + radius;
        if (Math.abs(dx) < riverHalfW) {
          rx = rcx + (dx >= 0 ? riverHalfW : -riverHalfW);
        }
      }

      const radial = Math.hypot(rx * 0.9, rz * 0.96);
      if (radial > this.WORLD_BOUNDARY_RADIUS) {
        const scale = this.WORLD_BOUNDARY_RADIUS / radial;
        rx *= scale;
        rz *= scale;
      }
    } else if (scene !== 'etxea') {
      // Spacious open-air circular sanctuary boundary for the 4 themed dimensional worlds
      const islandRadius = 21.5;
      const radial = Math.hypot(rx, rz);
      if (radial > islandRadius) {
        const scale = islandRadius / radial;
        rx *= scale;
        rz *= scale;
      }
    }

    return { x: rx, z: rz };
  }

  static resolveCameraPosition(
    target: THREE.Vector3,
    desired: THREE.Vector3,
    scene: SceneId,
    out: THREE.Vector3
  ): THREE.Vector3 {
    out.copy(desired);

    const boxes = this.getBoxes(scene);
    const cylinders = this.getCylinders(scene);
    const steps = 24;
    const pad = 0.42;

    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const px = THREE.MathUtils.lerp(target.x, desired.x, t);
      const py = THREE.MathUtils.lerp(target.y, desired.y, t);
      const pz = THREE.MathUtils.lerp(target.z, desired.z, t);

      let blocked = false;
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (!b.blocksCamera) continue;
        if (
          px >= b.minX - pad &&
          px <= b.maxX + pad &&
          py >= b.minY - pad &&
          py <= b.maxY + pad &&
          pz >= b.minZ - pad &&
          pz <= b.maxZ + pad
        ) {
          blocked = true;
          break;
        }
      }

      if (!blocked && cylinders.length > 0) {
        for (let i = 0; i < cylinders.length; i++) {
          const c = cylinders[i];
          if (!c.blocksCamera) continue;
          if (py < c.minY - pad || py > c.maxY + pad) continue;
          const dx = px - c.x;
          const dz = pz - c.z;
          const r = c.radius + pad;
          if (dx * dx + dz * dz <= r * r) {
            blocked = true;
            break;
          }
        }
      }

      if (blocked) {
        const safeT = Math.max(0.18, (s - 1) / steps);
        out.lerpVectors(target, desired, safeT);
        break;
      }
    }

    const groundY = groundHeightAt(out.x, out.z, scene) + 0.55;
    if (out.y < groundY) {
      out.y = groundY;
    }

    return out;
  }
}

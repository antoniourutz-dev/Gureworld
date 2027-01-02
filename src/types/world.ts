export type AppLanguage = 'es' | 'eu' | 'en';

export type SceneId =
  | 'exterior'
  | 'ku'
  | 'doinu'
  | 'bira'
  | 'zientzia'
  | 'natura'
  | 'historia'
  | 'english'
  | 'french'
  | 'arte'
  | 'arcade'
  | 'etxea';

export type DistrictId =
  | 'kimu_plaza'
  | 'ku'
  | 'doinu'
  | 'bira'
  | 'zientzia_gunea'
  | 'natura'
  | 'historia'
  | 'english'
  | 'french'
  | 'arte'
  | 'arcade'
  | 'ikasigune_arena'
  | 'nire_etxea'
  | 'jolas_parkea';

export type AcademyId = 'ku' | 'doinu' | 'bira' | 'zientzia' | 'natura' | 'historia';

// Arcade cabinets include the 6 classic academy games plus the flagship Korrika World 3D runner.
export type FunId = 'blokeak' | 'zerura' | 'pilota' | 'rallya';
export type ArcadeCabinetId = AcademyId | 'korrika' | FunId;

// The six original academies also have arcade cabinets and Atlas expeditions.
export type WorldId = AcademyId | 'arte';

export type MiniGameId = 'zientzia_astronomy' | 'zientzia_energy_grid';

export type DifficultyLevel = 'basico' | 'avanzado';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export type SkyPreset = 'morning' | 'noon' | 'sunset' | 'night';

export type AvatarGender = 'chico' | 'chica';

export type AvatarHairStyle = 'short' | 'bob' | 'ponytail' | 'curly' | 'braids' | 'long' | 'long_fringe' | 'bun' | 'pigtails' | 'spiky' | 'afro' | 'crest' | 'buzz' | 'fade' | 'quiff' | 'curtain' | 'sidepart' | 'topcurls' | 'mullet' | 'surfer' | 'samurai' | 'dreads' | 'pixie' | 'wavy' | 'sidebraid' | 'spacebuns' | 'halfup';
export type ExtraId = 'none' | 'glasses' | 'notes' | 'eguzkilore' | 'goggles' | 'flowers' | 'cape' | 'brushes' | 'medal' | 'sailor' | 'nemes' | 'antenna' | 'wings';

export type HeroId = 'rubia' | 'peque' | 'morena' | 'rubio' | 'irati' | 'oihan';

export type AvatarBackpackId =
  | 'classic'
  | 'jet_wings'
  | 'nature_pack'
  | 'astro_pack'
  | 'music_lute'
  | 'scroll_pack'
  | 'turtle'
  | 'guitar'
  | 'fairy'
  | 'basket'
  | 'rocket'
  | 'kite';

export type HoverboardSkinId = 'cyan' | 'gold' | 'emerald' | 'neon';

export type AvatarHatId =
  | 'none'
  | 'txapela'
  | 'explorer_cap'
  | 'zientzia_visor'
  | 'star_crown'
  | 'arcade_headphones'
  | 'beret_artist'
  | 'laurel_crown'
  | 'beanie'
  | 'pilot'
  | 'straw'
  | 'helmet'
  | 'miner'
  | 'cat'
  | 'bunny'
  | 'pirate'
  | 'wizard'
  | 'chef'
  | 'space'
  | 'dragon'
  | 'party'
  | 'captain'
  | 'rescue'
  | 'sprout'
  | 'cap_back'
  | 'bucket'
  | 'headband';
export type FaceId = 'none' | 'sun' | 'heart' | 'star' | 'patch' | 'moustache' | 'clown' | 'mask';
export type HandId = 'none' | 'lantern' | 'balloon' | 'wand' | 'flag' | 'bouquet' | 'lens' | 'watch' | 'spyglass';
export type ShoesId = 'none' | 'red' | 'wellies' | 'light' | 'winged' | 'gold' | 'sneakers' | 'runners' | 'skate' | 'espartinak' | 'bare';
export type BottomId = 'trousers' | 'jeans' | 'shorts' | 'cargo' | 'joggers' | 'skirt';
export type NeckId = 'scarf' | 'none' | 'kerchief';
export type PrintId = 'none' | 'stripes' | 'dots' | 'stars' | 'checks' | 'waves' | 'rainbow';
export type TrailId = 'none' | 'stars' | 'leaves' | 'bubbles' | 'notes' | 'hearts' | 'sparks';

export type HomeThemeId = 'bosque' | 'costa' | 'atardecer';

export interface AvatarCustomization {
  gender: AvatarGender;
  hairStyle: AvatarHairStyle;
  jacketColor: string;
  scarfColor: string;
  hairColor: string;
  /** Saves made before the character picker have neither of these. */
  eyeColor?: string;
  height?: number;
  /** Older characters have a smaller head for their height. */
  headScale?: number;
  skinColor?: string;
  /** Shape of the clothes. Without it, the usual one for each. */
  cut?: 'tunic' | 'jacket' | 'dress' | 'coat' | 'gown' | 'hoodie' | 'tee' | 'shirt' | 'bomber' | 'puffer' | 'overalls' | 'sash' | 'gi';
  /** What goes from the waist down, and its colour. */
  bottom?: BottomId;
  legs?: string;
  /** Round the neck. Without it, a scarf with winter clothes and nothing with the rest. */
  neck?: NeckId;
  hat: AvatarHatId;
  /** Souvenir of a big game. See systems/wardrobe. */
  extra?: ExtraId;
  backpack: AvatarBackpackId;
  hoverboardSkin: HoverboardSkinId;
  /** Bought in the dressing room. See systems/closet. */
  face?: FaceId;
  hand?: HandId;
  shoes?: ShoesId;
  print?: PrintId;
  trail?: TrailId;
}

export type QuestId =
  | 'ikasigune_ongietorri'
  | 'valle_vivo'
  | 'maestro_ikasigune'
  | 'pioneras_saber'
  | 'expedicion_interdisciplinar'
  | 'cronicas_historia';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface SchoolDefinition {
  id: DistrictId;
  name: string;
  subtitle: string;
  category: 'plaza' | 'academy' | 'district' | 'arena' | 'home' | 'fun';
  accentColor: string;
  position: [number, number, number];
  doorPosition?: [number, number, number];
  exteriorReturnPosition: [number, number, number];
  interiorSceneId?: Exclude<SceneId, 'exterior'>;
  discoveryRadius: number;
  description: string;
  kimuIntro: string;
  activityId?: AcademyId;
  hasInterior: boolean;
}

export interface InteractableTarget {
  id: string;
  scene: SceneId;
  type:
    | 'door_enter'
    | 'door_exit'
    | 'npc'
    | 'kimu'
    | 'activity'
    | 'sign'
    | 'board'
    | 'trophy'
    | 'arena_race'
    | 'wardrobe'
    | 'daily_blitz'
    | 'explainer'
    | 'minigame'
    | 'shop'
    | 'chest'
    | 'workbench'
    | 'beacon'
    | 'lantern'
    | 'story'
    | 'arcade_game'
    | 'postal_studio'
    | 'saber'
    | 'quarter'
    | 'talk'
    | 'lamps'
    | 'nest'
    | 'toy'
    | 'time'
    | 'seat'
    | 'flight';
  label: string;
  sublabel?: string;
  position: [number, number, number];
  radius: number;
  payload?: string;
}

export interface ActivityResult {
  activityId: AcademyId;
  completed: boolean;
  bestScore: number;
  maxScore: number;
  starsEarned: number; // 0..3
  completedAdvanced: boolean;
  attempts: number;
  lastCompletedAt: string | null;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  subtitle: string;
  schoolId?: AcademyId;
  description: string;
  color: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'tool' | 'collectible' | 'trophy';
  description: string;
  accentColor: string;
}

export interface CelebrationEvent {
  id: string;
  kind: 'level_up' | 'quest_complete' | 'badge_unlocked';
  title: string;
  subtitle: string;
  rewardText: string;
  accentColor: string;
}

export type BiomeToyId =
  | 'ku_fractions'
  | 'natura_updrafts'
  | 'zientzia_constellations'
  | 'historia_sundial';

export type DailyGoalEventKind =
  | 'study'
  | 'korrika'
  | 'postal'
  | 'toy'
  | 'explore'
  | 'story'
  | 'blitz';

export interface DailyAdventureState {
  dateKey: string;
  completedGoalIds: string[];
  chestClaimed: boolean;
}

export interface NarrativeProgress {
  /** Chosen in the character picker. Missing until the player has picked. */
  heroId?: HeroId;
  playerName?: string;
  vehicle?: import('../systems/vehicles').VehicleId;
  /** Where the helicopter was left. Missing while it has never moved. */
  heli?: import('../world/spot').Spot;
  /** Trails already completed on this day. */
  trailDay?: { dateKey: string; ids: string[] };
  scene: SceneId;
  playerPosition: Vec3Tuple;
  playerYaw: number;
  discoveredPlaces: DistrictId[];
  collectedStars: string[];
  exploredExplainers: AcademyId[];
  visitedWorlds: (WorldId|'english'|'french')[];
  completedMiniGames: AcademyId[];
  metPioneers: string[];
  completedLabs: AcademyId[];
  collectedRelics: string[];
  collectedChests: string[];
  foundGaltzagorris: string[];
  readStories: string[];
  arcadeHighScores: Record<AcademyId, number>;
  korrikaBestScore?: number;
  korrikaRuns?: number;
  korrikaBestDistance?: number;
  postalsCreated?: number;
  postalsExported?: number;
  onboardingCompleted?: boolean;
  solvedBiomeToys?: BiomeToyId[];
  dailyAdventure?: DailyAdventureState;
  dailyAdventuresCompleted?: number;
  bestArenaTimeSec: number | null;
  melodyPuzzleSolved: boolean;
  customizedStyleOnce: boolean;
  activeQuestId: QuestId;
  questTrackingPaused: boolean;
  talkedToKimuIntro: boolean;
  completedQuests: string[];
  claimedWelcomeBadge: boolean;
  avatar: AvatarCustomization;
  homeTheme: HomeThemeId;
}

export interface PedagogicalProgress {
  airMail?: import('../airmail/logbook').Logbook;
  /** Houses of rooms, from the first years of school to the last. */
  gelak: import('../gelak/progress').GelakProgress;
  grand: import('../grand/progress').Grand;
  sky: import('../sky/progress').Sky;
  french: import('../french/progress').French;
  aventura: import('../aventura/progress').Aventura;
  viaje: import('../viaje/progress').Viaje;
  /** Trips to the past. */
  denbora: import('../denbora/progress').Denbora;
  quarters: import('../quarter/progress').Quarters;
  voyage: import('../voyage/progress').Voyage;
  labs: import('../labs/progress').LabBook;
  beacon: import('../beacon/progress').Beacon;
  studio: import('../play/model').StudioProgress;
  gallery: import('../valley/mosaic').Gallery;
  lanterns: import('../valley/stories').Lanterns;
  atlas: import('../systems/Atlas').Atlas;
  waterSong: import('../systems/WaterSong').SongProgress;
  journey: import('../valley/learning').Journey;
  activities: Record<AcademyId, ActivityResult>;
  earnedBadges: string[];
  inventoryIds: string[];
  totalPoints: number;
  coins: number;
  ownedShopIds: string[];
  dailyBlitzCompletedCount: number;
  bestBlitzScore: number;
  studyStreakDays: number;
  lastStudyDate: string | null;
}

export interface UserPreferences {
  language: AppLanguage;
  graphicsQuality: GraphicsQuality;
  skyPreset: SkyPreset;
  soundEnabled: boolean;
  musicEnabled?: boolean;
  masterVolume: number;
  showTouchControls: boolean;
  cameraSensitivity: number;
}

export interface SavedGameState {
  version: number;
  updatedAt: string;
  narrative: NarrativeProgress;
  pedagogical: PedagogicalProgress;
  preferences: UserPreferences;
}

/**
 * Future integration contract for connecting IkasiGune World to Supabase
 * and the existing IkasiGune educational platform while keeping narrative
 * and pedagogical progress cleanly separated.
 */
export interface IkasiGuneSyncAdapter {
  readonly providerName: 'local' | 'supabase' | 'ikasigune_platform';
  loadState(studentId?: string): Promise<SavedGameState | null>;
  saveNarrative(narrative: NarrativeProgress, studentId?: string): Promise<void>;
  savePedagogical(pedagogical: PedagogicalProgress, studentId?: string): Promise<void>;
  savePreferences(preferences: UserPreferences): Promise<void>;
}

export interface DialogueSession {
  speaker: string;
  role: string;
  accentColor: string;
  lines: string[];
  actionLabel?: string;
  onAction?: () => void;
}

export interface PlayerInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  jumpPressed: boolean;
  /** Held keys that make a flying vehicle climb or dive. */
  up: boolean;
  down: boolean;
  joystickX: number;
  joystickY: number;
  cameraDeltaYaw: number;
  cameraDeltaPitch: number;
  cameraZoomDelta: number;
}

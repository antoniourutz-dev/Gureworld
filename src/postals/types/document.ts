export type Language = 'es' | 'eu' | 'en';
export type StudioTheme = 'magic' | 'elegant';

export type AnimationType =
  | 'none'
  | 'fadeIn'
  | 'fadeOut'
  | 'popIn'
  | 'float'
  | 'spin'
  | 'bounce'
  | 'swing'
  | 'pulse'
  | 'heartbeat'
  | 'blink'
  | 'glow'
  | 'sparkleTwinkle'
  | 'slide'
  | 'shake'
  | 'scale'
  | 'snowfallDrift'
  | 'sleighFly'
  | 'typewriter'
  | 'followPath';

export type SceneChoreographyId = 'cascade' | 'party' | 'gala' | 'storybook' | 'clear';

export type EasingType = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | 'bounce';
export type AnimationDirection = 'normal' | 'reverse' | 'alternate';

export interface AnimationConfig {
  type: AnimationType;
  startTime: number; // seconds
  duration: number; // seconds
  intensity: number; // 0.1 to 2.0
  repeat: boolean;
  direction: AnimationDirection;
  easing: EasingType;
  pathPoints?: number[]; // [x0, y0, x1, y1, ...] relative to canvas
}

export interface ShadowConfig {
  enabled: boolean;
  color: string;
  blur: number;
  offsetX: number;
  offsetY: number;
}

export interface BaseCanvasItem {
  id: string;
  name: string;
  type: 'svg' | 'text' | 'photo' | 'shape' | 'stroke' | 'magic';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  groupId?: string;
  shadow?: ShadowConfig;
  animation: AnimationConfig;
}

export interface SvgAssetItem extends BaseCanvasItem {
  type: 'svg';
  assetId: string;
  colorOverrides: Record<string, string>;
  flipX?: boolean;
  flipY?: boolean;
  facePhotoKey?: string; // For face-cutout characters
}

export type TextEffectType = 'none' | 'gold' | 'gradient' | 'emboss' | 'neon';

export interface TextItem extends BaseCanvasItem {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: '400' | '500' | '600' | '700';
  fontStyle: 'normal' | 'italic';
  fill: string;
  align: 'left' | 'center' | 'right';
  letterSpacing: number;
  lineHeight: number;
  strokeColor: string;
  strokeWidth: number;
  curveRadius: number; // 0 = flat, positive = arch up, negative = arch down
  textEffect: TextEffectType;
  gradientTo?: string;
}

export type PhotoMaskType = 'none' | 'circle' | 'star' | 'bauble' | 'rounded' | 'heart';

export interface PhotoFilters {
  brightness: number; // -100 to 100
  contrast: number; // -100 to 100
  saturation: number; // -100 to 100
  grayscale: boolean;
  sepia: boolean;
}

export interface PhotoItem extends BaseCanvasItem {
  type: 'photo';
  assetKey: string; // IndexedDB binary key or dataURL
  dataUrl?: string; // Hydrated runtime URL for fast rendering
  mask: PhotoMaskType;
  baubleCapColor: string;
  frameStyle: 'none' | 'gold' | 'polaroid' | 'stamp' | 'holly';
  frameColor: string;
  borderWidth: number;
  cropX: number; // -0.5 to 0.5
  cropY: number; // -0.5 to 0.5
  cropZoom: number; // 1 to 3
  filters: PhotoFilters;
}

export type ShapeKind = 'rect' | 'circle' | 'star' | 'polygon' | 'line' | 'curve' | 'heart' | 'banner';
export type CraftMaterial = 'none' | 'paper' | 'cardstock' | 'felt' | 'wood' | 'cotton' | 'washi';

export interface ShapeItem extends BaseCanvasItem {
  type: 'shape';
  shapeKind: ShapeKind;
  photoSlot?: 'circle' | 'none';
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius: number;
  sides?: number;
  craftMaterial: CraftMaterial;
}

export type DrawToolType =
  | 'pencil'
  | 'marker'
  | 'crayon'
  | 'watercolor'
  | 'airbrush'
  | 'chalk'
  | 'calligraphy'
  | 'eraser';

export interface DrawStrokeItem extends BaseCanvasItem {
  type: 'stroke';
  tool: DrawToolType;
  points: number[]; // local to item [x0, y0, x1, y1...]
  pressures?: number[];
  color: string;
  size: number;
  texture: number; // 0 to 1
  smoothing: number; // 0 to 1
  symmetric: boolean;
}

export type MagicBrushType =
  | 'snow'
  | 'glitter'
  | 'stars'
  | 'snowflakes'
  | 'garland'
  | 'tinsel'
  | 'ice'
  | 'gold'
  | 'neon'
  | 'footprints'
  | 'pineForest'
  | 'gifts'
  | 'candies'
  | 'constellations'
  | 'magicDust';

export interface MagicStrokeItem extends BaseCanvasItem {
  type: 'magic';
  brush: MagicBrushType;
  points: number[];
  color: string;
  secondaryColor: string;
  size: number;
  density: number; // 0.3 to 2.0
  seed: number;
  lightsOn: boolean;
  blinkSpeed: number; // 0.5 to 3.0
}

export type CanvasItem =
  | SvgAssetItem
  | TextItem
  | PhotoItem
  | ShapeItem
  | DrawStrokeItem
  | MagicStrokeItem;

export type BackgroundKind = 'solid' | 'gradient' | 'radial' | 'paper' | 'craft';

export interface DocumentBackground {
  scene?: import('../templates/illustrations').Scene;
  kind: BackgroundKind;
  color: string;
  color2: string;
  angle: number;
  texture: 'none' | 'paper' | 'linen' | 'felt' | 'wood' | 'stars' | 'nordic';
  textureOpacity: number;
}

export interface EnvironmentEffects {
  snow: number; // 0 to 1
  confetti: number;
  shootingStars: number;
  aurora: number;
  bokehLights: number;
  smoke: number;
  goldParticles: number;
  magicDust: number;
  frost: number;
  nightMode: boolean;
  lightsOn: boolean;
}

export interface AudioTrackConfig {
  presetId: string | null; // Built-in synth melody id
  customAudioKey: string | null; // IndexedDB blob key
  customAudioName?: string;
  voiceKey: string | null; // Recorded voice IndexedDB blob key
  voiceDuration?: number;
  volume: number; // 0 to 1
  voiceVolume: number; // 0 to 1
  trimStart: number; // seconds
  trimEnd: number; // seconds
  fadeIn: number; // seconds
  fadeOut: number; // seconds
  syncWithAnimation: boolean;
  sfxEnabled: boolean;
}

export interface SnowglobeConfig {
  enabled: boolean;
  baseColor: string;
  baseText: string;
  plaqueColor: string;
  shakeBoost: number; // runtime or initial snow agitation
}

export interface SurpriseGiftConfig {
  enabled: boolean;
  boxColor: string;
  ribbonColor: string;
  openAtSec: number; // when the lid lifts during animation
  revealMessage: string;
}

export type WorkshopMode = 'standard' | 'tree' | 'snowman' | 'snowglobe' | 'surprise' | 'crafts';

export interface ProjectDocument extends CardPage {
  otherPages?: CardPage[];
  pageIndex?: number;
  version: '1.0.0';
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  width: number;
  height: number;
  audio: AudioTrackConfig;
}

// The active page lives at the root for compatibility with single-page projects.
// The size and soundtrack belong to the whole card.
export interface CardPage {
  duration: 3 | 5 | 10 | 15 | 30;
  background: DocumentBackground;
  items: CanvasItem[];
  effects: EnvironmentEffects;
  workshopMode: WorkshopMode;
  snowglobe: SnowglobeConfig;
  surpriseGift: SurpriseGiftConfig;
}

export interface StoredProjectMeta {
  pageCount: number;
  id: string;
  name: string;
  updatedAt: number;
  createdAt: number;
  thumbnailDataUrl: string;
  width: number;
  height: number;
  workshopMode: WorkshopMode;
}

export type EditorToolTab =
  | 'templates'
  | 'backgrounds'
  | 'draw'
  | 'magic'
  | 'elements'
  | 'characters'
  | 'photos'
  | 'text'
  | 'frames'
  | 'animate'
  | 'effects'
  | 'music';

export type ActiveCanvasMode =
  | 'select'
  | 'pan'
  | 'draw'
  | 'magic'
  | 'eyedropper'
  | 'fill'
  | 'shape'
  | 'animPath';

export function createDefaultAnimation(): AnimationConfig {
  return {
    type: 'none',
    startTime: 0,
    duration: 2.5,
    intensity: 1,
    repeat: true,
    direction: 'normal',
    easing: 'easeInOut',
  };
}

export function createEmptyDocument(overrides?: Partial<ProjectDocument>): ProjectDocument {
  const now = Date.now();
  return {
    version: '1.0.0',
    id: `proj_${now}_${Math.random().toString(36).slice(2, 7)}`,
    name: 'Postal de Navidad',
    createdAt: now,
    updatedAt: now,
    width: 1200,
    height: 900,
    duration: 5,
    background: {
      kind: 'gradient',
      color: '#0E2F24',
      color2: '#1B4B39',
      angle: 145,
      texture: 'paper',
      textureOpacity: 0.25,
    },
    items: [],
    effects: {
      snow: 0.35,
      confetti: 0,
      shootingStars: 0,
      aurora: 0,
      bokehLights: 0.2,
      smoke: 0,
      goldParticles: 0.2,
      magicDust: 0,
      frost: 0,
      nightMode: false,
      lightsOn: true,
    },
    audio: {
      presetId: 'silent_bells',
      customAudioKey: null,
      voiceKey: null,
      volume: 0.65,
      voiceVolume: 0.9,
      trimStart: 0,
      trimEnd: 15,
      fadeIn: 0.5,
      fadeOut: 1.0,
      syncWithAnimation: true,
      sfxEnabled: true,
    },
    workshopMode: 'standard',
    snowglobe: {
      enabled: false,
      baseColor: '#4A2511',
      baseText: 'ZORIONAK 2026',
      plaqueColor: '#DFC075',
      shakeBoost: 0,
    },
    surpriseGift: {
      enabled: false,
      boxColor: '#B91C2E',
      ribbonColor: '#DFC075',
      openAtSec: 1.0,
      revealMessage: 'Zorionak eta Urte Berri On!',
    },
    ...overrides,
  };
}

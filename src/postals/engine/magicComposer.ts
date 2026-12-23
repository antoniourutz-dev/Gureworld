import { applyDesign } from './pages';
import {
  createDefaultAnimation,
  createEmptyDocument,
  type CanvasItem,
  type MagicStrokeItem,
  type ProjectDocument,
  type ShapeItem,
  type SvgAssetItem,
  type TextItem,
} from '../types/document';
import { CHRISTMAS_PALETTES, PRESET_GREETINGS } from '../i18n/translations';
import type { Language } from '../types/document';

let magicIdCounter = 1;
const mid = (p: string) => `${p}_${Date.now().toString(36)}_${magicIdCounter++}`;

function makeSvg(
  assetId: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  extra?: Partial<SvgAssetItem>
): SvgAssetItem {
  return {
    id: mid('svg'),
    type: 'svg',
    assetId,
    name,
    x,
    y,
    width,
    height,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    opacity: 1,
    visible: true,
    locked: false,
    colorOverrides: {},
    animation: createDefaultAnimation(),
    ...extra,
  };
}

function makeText(
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
  extra?: Partial<TextItem>
): TextItem {
  return {
    id: mid('txt'),
    type: 'text',
    name: text.slice(0, 24),
    text,
    x,
    y,
    width,
    height,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    opacity: 1,
    visible: true,
    locked: false,
    fontFamily: 'Fraunces',
    fontSize: 60,
    fontWeight: '700',
    fontStyle: 'normal',
    fill: '#FAF7F0',
    align: 'center',
    letterSpacing: 1,
    lineHeight: 1.2,
    strokeColor: '#000000',
    strokeWidth: 0,
    curveRadius: 0,
    textEffect: 'none',
    animation: createDefaultAnimation(),
    ...extra,
  };
}

function makeShape(
  shapeKind: ShapeItem['shapeKind'],
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  extra?: Partial<ShapeItem>
): ShapeItem {
  return {
    id: mid('shp'),
    type: 'shape',
    name,
    shapeKind,
    x,
    y,
    width,
    height,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    opacity: 1,
    visible: true,
    locked: false,
    fill: '#FFFFFF',
    stroke: 'transparent',
    strokeWidth: 0,
    cornerRadius: 12,
    craftMaterial: 'none',
    animation: createDefaultAnimation(),
    ...extra,
  };
}

// ==================================================
// SPECIAL WORKSHOPS (A, B, C, D, E)
// ==================================================

export function createTreeWorkshopDoc(): ProjectDocument {
  const garland: MagicStrokeItem = {
    id: mid('gar'),
    type: 'magic',
    name: 'Luces del árbol',
    brush: 'garland',
    x: 0,
    y: 0,
    width: 1200,
    height: 900,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    opacity: 1,
    visible: true,
    locked: false,
    points: [515, 290, 600, 325, 685, 295, 470, 425, 600, 470, 730, 430, 425, 570, 600, 615, 775, 575],
    color: '#F7D070',
    secondaryColor: '#D62839',
    size: 16,
    density: 1.15,
    seed: 12,
    lightsOn: true,
    blinkSpeed: 1.4,
    animation: createDefaultAnimation(),
  };

  return createEmptyDocument({
    name: 'Taller: Mi Árbol de Navidad',
    workshopMode: 'tree',
    background: {
      kind: 'radial',
      color: '#173A2E',
      color2: '#091A15',
      angle: 160,
      texture: 'stars',
      textureOpacity: 0.35,
    },
    items: [
      makeShape('rect', 'Suelo cálido', 0, 735, 1200, 180, { fill: '#2B1B14', cornerRadius: 0 }),
      makeSvg('tree_bare_decorator', 'Árbol principal', 310, 120, 580, 690),
      garland,
      makeSvg('star_bethlehem', 'Estrella de la copa', 536, 62, 128, 128, {
        animation: { ...createDefaultAnimation(), type: 'pulse', duration: 2.2, intensity: 0.7 },
      }),
      makeSvg('bauble_red_gold', 'Bola cereza 1', 500, 320, 72, 84, {
        animation: { ...createDefaultAnimation(), type: 'swing', duration: 3, intensity: 0.35 },
      }),
      makeSvg('bauble_gold_filigree', 'Bola dorada 2', 635, 365, 72, 84),
      makeSvg('bauble_midnight_star', 'Bola noche 3', 465, 495, 76, 88),
      makeSvg('bauble_red_gold', 'Bola cereza 4', 655, 515, 76, 88),
      makeSvg('gift_red_gold', 'Regalo bajo el árbol', 315, 675, 140, 140),
      makeSvg('gift_fir_stripes', 'Regalo verde', 745, 680, 135, 135),
      makeText('¡Feliz Navidad!', 40, 55, 360, 74, {
        fontFamily: 'Great Vibes',
        fontSize: 64,
        fill: '#DFC075',
        textEffect: 'gold',
        align: 'left',
      }),
    ],
    effects: {
      snow: 0.3,
      confetti: 0,
      shootingStars: 0,
      aurora: 0,
      bokehLights: 0.55,
      smoke: 0,
      goldParticles: 0.35,
      magicDust: 0.2,
      frost: 0,
      nightMode: false,
      lightsOn: true,
    },
  });
}

export interface SnowmanParts {
  bodyColor: string;
  hatStyle: 'tophat' | 'txapela' | 'santa';
  scarfColor: string;
  expression: 'happy' | 'wink' | 'surprised';
}

export function createSnowmanWorkshopDoc(parts?: Partial<SnowmanParts>): ProjectDocument {
  const cfg: SnowmanParts = {
    bodyColor: '#F7FAFC',
    hatStyle: 'tophat',
    scarfColor: '#B91C2E',
    expression: 'happy',
    ...parts,
  };

  const hatItems: CanvasItem[] =
    cfg.hatStyle === 'txapela'
      ? [
          makeShape('circle', 'Txapela vasca', 505, 162, 190, 64, { fill: '#1B222C' }),
          makeShape('rect', 'Rabillo txapela', 594, 145, 12, 22, { fill: '#1B222C', cornerRadius: 4 }),
        ]
      : cfg.hatStyle === 'santa'
      ? [
          makeShape('polygon', 'Gorro rojo', 520, 110, 160, 115, { fill: '#C41E3A', sides: 3 }),
          makeShape('rect', 'Borde blanco gorro', 512, 200, 176, 30, { fill: '#FAF7F2', cornerRadius: 14 }),
          makeShape('circle', 'Pompón gorro', 584, 96, 32, 32, { fill: '#FAF7F2' }),
        ]
      : [
          makeShape('rect', 'Ala sombrero', 500, 204, 200, 22, { fill: '#1C252E', cornerRadius: 10 }),
          makeShape('rect', 'Copa sombrero', 530, 115, 140, 96, { fill: '#1C252E', cornerRadius: 8 }),
          makeShape('rect', 'Cinta sombrero', 530, 184, 140, 20, { fill: cfg.scarfColor, cornerRadius: 2 }),
        ];

  return createEmptyDocument({
    name: 'Taller: Mi Muñeco de Nieve',
    workshopMode: 'snowman',
    background: {
      kind: 'gradient',
      color: '#193B5C',
      color2: '#467FA8',
      angle: 180,
      texture: 'stars',
      textureOpacity: 0.3,
    },
    items: [
      makeShape('rect', 'Colina de nieve', -30, 670, 1260, 260, { fill: '#F1F7FC', cornerRadius: 120 }),
      makeSvg('tree_classic_fir', 'Abeto izquierdo', 100, 415, 220, 270),
      makeSvg('tree_classic_fir', 'Abeto derecho', 880, 415, 220, 270),
      // Modular Snowman pieces (every part is independently editable!)
      makeShape('line', 'Brazo izquierdo', 380, 390, 150, 90, { stroke: '#6B4226', strokeWidth: 12, rotation: 22 }),
      makeShape('line', 'Brazo derecho', 670, 390, 150, 90, { stroke: '#6B4226', strokeWidth: 12, rotation: -22 }),
      makeShape('circle', 'Cuerpo inferior', 470, 500, 260, 260, {
        fill: cfg.bodyColor,
        stroke: '#D8E6F0',
        strokeWidth: 4,
      }),
      makeShape('circle', 'Torso muñeco', 500, 345, 200, 200, {
        fill: cfg.bodyColor,
        stroke: '#D8E6F0',
        strokeWidth: 4,
      }),
      makeShape('circle', 'Cabeza muñeco', 525, 215, 150, 150, {
        fill: cfg.bodyColor,
        stroke: '#D8E6F0',
        strokeWidth: 4,
      }),
      makeShape('rect', 'Bufanda cuello', 515, 340, 170, 34, { fill: cfg.scarfColor, cornerRadius: 16 }),
      makeShape('rect', 'Caída bufanda', 626, 355, 34, 110, { fill: cfg.scarfColor, cornerRadius: 10, rotation: -6 }),
      makeShape('circle', 'Botón 1', 590, 415, 20, 20, { fill: '#232B32' }),
      makeShape('circle', 'Botón 2', 590, 465, 20, 20, { fill: '#232B32' }),
      makeShape('circle', 'Ojo izquierdo', 562, 264, 16, 16, { fill: '#1C252E' }),
      makeShape('circle', 'Ojo derecho', 622, 264, 16, cfg.expression === 'wink' ? 5 : 16, { fill: '#1C252E' }),
      makeShape('polygon', 'Nariz zanahoria', 595, 286, 56, 22, { fill: '#E67E22', sides: 3, rotation: 90 }),
      ...hatItems,
      makeText('¡Hola Invierno!', 280, 38, 640, 74, {
        fontFamily: 'Fredoka',
        fontSize: 58,
        fill: '#FFFFFF',
      }),
    ],
    effects: {
      snow: 0.75,
      confetti: 0,
      shootingStars: 0,
      aurora: 0.2,
      bokehLights: 0.2,
      smoke: 0,
      goldParticles: 0,
      magicDust: 0,
      frost: 0.25,
      nightMode: false,
      lightsOn: true,
    },
  });
}

export function createSnowglobeWorkshopDoc(): ProjectDocument {
  return createEmptyDocument({
    name: 'Taller: Bola de Nieve Mágica',
    workshopMode: 'snowglobe',
    background: {
      kind: 'radial',
      color: '#192E44',
      color2: '#09121E',
      angle: 180,
      texture: 'stars',
      textureOpacity: 0.45,
    },
    snowglobe: {
      enabled: true,
      baseColor: '#5C2C18',
      baseText: 'GABON ZORIONTSUAK',
      plaqueColor: '#DFC075',
      shakeBoost: 0.4,
    },
    items: [
      makeSvg('tree_classic_fir', 'Abeto interior izq', 405, 325, 160, 200),
      makeSvg('house_snowy_cabin', 'Cabaña interior', 485, 345, 250, 205),
      makeSvg('char_snowman', 'Muñeco interior', 665, 375, 130, 160, {
        animation: { ...createDefaultAnimation(), type: 'float', duration: 2.8, intensity: 0.3 },
      }),
      makeText('Sortu Magia', 260, 22, 680, 78, {
        fontFamily: 'Great Vibes',
        fontSize: 72,
        fill: '#DFC075',
        textEffect: 'gold',
      }),
    ],
    effects: {
      snow: 0.85,
      confetti: 0,
      shootingStars: 0.2,
      aurora: 0,
      bokehLights: 0.35,
      smoke: 0,
      goldParticles: 0.45,
      magicDust: 0.2,
      frost: 0.2,
      nightMode: false,
      lightsOn: true,
    },
  });
}

export function createSurpriseGiftWorkshopDoc(): ProjectDocument {
  return createEmptyDocument({
    name: 'Taller: Postal Sorpresa',
    workshopMode: 'surprise',
    duration: 5,
    background: {
      kind: 'radial',
      color: '#1C4435',
      color2: '#0C2119',
      angle: 150,
      texture: 'paper',
      textureOpacity: 0.25,
    },
    surpriseGift: {
      enabled: true,
      boxColor: '#B91C2E',
      ribbonColor: '#DFC075',
      openAtSec: 1.0,
      revealMessage: '¡Zorionak eta Urte Berri On!',
    },
    items: [
      makeSvg('star_bethlehem', 'Estrella sorpresa', 536, 70, 128, 128, {
        animation: { ...createDefaultAnimation(), type: 'scale', startTime: 1.0, duration: 1.2, repeat: false },
      }),
      makeText('¡Una sorpresa muy especial para ti!', 180, 210, 840, 88, {
        fontFamily: 'Fraunces',
        fontSize: 52,
        fill: '#DFC075',
        textEffect: 'gold',
        animation: { ...createDefaultAnimation(), type: 'fadeIn', startTime: 1.1, duration: 1.0, repeat: false },
      }),
      makeSvg('char_reindeer', 'Reno sorpresa', 220, 490, 175, 195, {
        animation: { ...createDefaultAnimation(), type: 'bounce', startTime: 1.2, duration: 2.0, intensity: 0.6 },
      }),
      makeSvg('char_elf', 'Duende sorpresa', 805, 480, 175, 210, {
        animation: { ...createDefaultAnimation(), type: 'swing', startTime: 1.2, duration: 2.2, intensity: 0.6 },
      }),
    ],
    effects: {
      snow: 0.25,
      confetti: 0.65,
      shootingStars: 0,
      aurora: 0,
      bokehLights: 0.3,
      smoke: 0,
      goldParticles: 0.55,
      magicDust: 0.4,
      frost: 0,
      nightMode: false,
      lightsOn: true,
    },
  });
}

export function createCraftsWorkshopDoc(): ProjectDocument {
  return createEmptyDocument({
    name: 'Taller de Manualidades',
    workshopMode: 'crafts',
    background: {
      kind: 'craft',
      color: '#D9C09A',
      color2: '#C5A678',
      angle: 135,
      texture: 'wood',
      textureOpacity: 0.5,
    },
    items: [
      makeShape('rect', 'Cartulina base', 110, 85, 980, 730, {
        fill: '#FAF4E8',
        cornerRadius: 16,
        craftMaterial: 'cardstock',
        shadow: { enabled: true, color: 'rgba(40,25,10,0.28)', blur: 24, offsetX: 6, offsetY: 10 },
      }),
      makeShape('rect', 'Recorte fieltro abeto', 165, 145, 360, 460, {
        fill: '#1E5B42',
        cornerRadius: 12,
        craftMaterial: 'felt',
        rotation: -3,
      }),
      makeSvg('craft_washi_tape', 'Cinta washi izq', 110, 120, 210, 52, { rotation: -26 }),
      makeSvg('craft_washi_tape', 'Cinta washi der', 895, 120, 210, 52, {
        rotation: 24,
        colorOverrides: { primary: '#1E5B42', pattern: '#FAF3E0' },
      }),
      makeSvg('craft_felt_heart', 'Corazón fieltro', 245, 265, 200, 190),
      makeShape('circle', 'Algodón nieve 1', 180, 620, 130, 85, { fill: '#FFFFFF', craftMaterial: 'cotton' }),
      makeShape('circle', 'Algodón nieve 2', 270, 635, 150, 90, { fill: '#FFFFFF', craftMaterial: 'cotton' }),
      makeShape('star', 'Estrella de madera', 760, 195, 140, 140, {
        fill: '#C49A6C',
        craftMaterial: 'wood',
        stroke: '#8A633C',
        strokeWidth: 3,
      }),
      makeText('Taller de\nNavidad', 575, 365, 450, 150, {
        fontFamily: 'Caveat',
        fontSize: 78,
        fill: '#9E232A',
        align: 'left',
      }),
      makeText('Recorta, pega y crea con papel, fieltro y madera', 575, 550, 440, 80, {
        fontFamily: 'Lora',
        fontSize: 24,
        fill: '#3F4F47',
        align: 'left',
      }),
    ],
    effects: {
      snow: 0.1,
      confetti: 0,
      shootingStars: 0,
      aurora: 0,
      bokehLights: 0,
      smoke: 0,
      goldParticles: 0.15,
      magicDust: 0,
      frost: 0,
      nightMode: false,
      lightsOn: false,
    },
  });
}

// ==================================================
// MAGIA NAVIDEÑA GENERATOR & QUICK MAGIC ACTIONS
// ==================================================

export function generateMagicChristmasCard(lang: Language = 'es', seed = Date.now()): ProjectDocument {
  const pick = <T,>(arr: T[], offset: number): T => arr[Math.abs(seed + offset) % arr.length];
  const palette = pick(CHRISTMAS_PALETTES, 1);
  const greetingsForLang = PRESET_GREETINGS.filter((g) => g.lang === lang);
  const greeting = pick(greetingsForLang.length ? greetingsForLang : PRESET_GREETINGS, 3);
  const heroCharacters = ['char_olentzero', 'char_santa', 'char_snowman', 'char_reindeer', 'char_mari_domingi', 'char_elf'];
  const mainChar = pick(heroCharacters, 5);
  const treeAsset = pick(['tree_classic_fir', 'tree_nordic_gold'], 7);
  const darkBg = palette.colors[0];
  const accent = palette.colors[2];
  const lightInk = '#FAF7F0';

  const items: CanvasItem[] = [
    makeSvg('frame_gold_deco', 'Marco mágico', 36, 36, 1128, 828, { colorOverrides: { primary: accent } }),
    makeSvg(treeAsset, 'Árbol navideño', 130, 310, 260, 320),
    makeSvg(mainChar, 'Personaje protagonista', 790, 330, 250, 300, {
      animation: { ...createDefaultAnimation(), type: 'float', duration: 2.8, intensity: 0.55 },
    }),
    makeSvg('star_bethlehem', 'Estrella brillante', 540, 75, 120, 120, {
      animation: { ...createDefaultAnimation(), type: 'pulse', duration: 2.4, intensity: 0.7 },
    }),
    makeSvg('gift_red_gold', 'Regalo mágico', 385, 575, 130, 130),
    makeSvg('gift_fir_stripes', 'Regalo secundario', 680, 585, 120, 120),
    makeText(greeting.title, 200, 235, 800, 120, {
      fontFamily: pick(['Great Vibes', 'Fraunces', 'Playfair Display'], 11),
      fontSize: 74,
      fill: accent,
      textEffect: 'gold',
      animation: { ...createDefaultAnimation(), type: 'fadeIn', duration: 1.3, repeat: false },
    }),
    makeText(greeting.subtitle, 240, 385, 720, 90, {
      fontFamily: 'Lora',
      fontSize: 28,
      fontStyle: 'italic',
      fill: lightInk,
    }),
  ];

  return createEmptyDocument({
    name: `Magia · ${greeting.title.slice(0, 20)}`,
    background: {
      kind: 'gradient',
      color: darkBg,
      color2: palette.colors[4] || '#16263A',
      angle: 150,
      texture: 'stars',
      textureOpacity: 0.38,
    },
    items,
    effects: {
      snow: 0.5,
      confetti: 0,
      shootingStars: 0.3,
      aurora: seed % 2 === 0 ? 0.35 : 0,
      bokehLights: 0.35,
      smoke: 0,
      goldParticles: 0.45,
      magicDust: 0.25,
      frost: 0,
      nightMode: false,
      lightsOn: true,
    },
  });
}

export type QuickMagicAction =
  | 'surprise'
  | 'changeStyle'
  | 'changeColors'
  | 'addSnow'
  | 'turnOnLights'
  | 'improveComp'
  | 'nightView'
  | 'autoDecorate';

export function applyQuickMagicAction(
  doc: ProjectDocument,
  action: QuickMagicAction,
  lang: Language = 'es'
): ProjectDocument {
  const next: ProjectDocument = JSON.parse(JSON.stringify(doc));
  next.updatedAt = Date.now();

  switch (action) {
    case 'surprise':
      return applyDesign(doc, generateMagicChristmasCard(lang, Date.now()));

    case 'changeStyle': {
      const styles: Array<{ font: string; texture: ProjectDocument['background']['texture']; effect: TextItem['textEffect'] }> = [
        { font: 'Great Vibes', texture: 'linen', effect: 'gold' },
        { font: 'Fraunces', texture: 'paper', effect: 'none' },
        { font: 'Fredoka', texture: 'nordic', effect: 'emboss' },
        { font: 'Cinzel Decorative', texture: 'stars', effect: 'gold' },
      ];
      const chosen = styles[Math.floor(Math.random() * styles.length)];
      next.background.texture = chosen.texture;
      next.items = next.items.map((it) =>
        it.type === 'text' ? { ...it, fontFamily: chosen.font, textEffect: chosen.effect } : it
      );
      return next;
    }

    case 'changeColors': {
      const currentIdx = CHRISTMAS_PALETTES.findIndex((p) => p.colors[0].toLowerCase() === doc.background.color.toLowerCase());
      const palette = CHRISTMAS_PALETTES[(currentIdx + 1) % CHRISTMAS_PALETTES.length];
      next.background.color = palette.colors[0];
      next.background.color2 = palette.colors[4] || palette.colors[1];
      next.items = next.items.map((it) => {
        if (it.type === 'text') {
          return { ...it, fill: palette.colors[2] };
        }
        return it;
      });
      return next;
    }

    case 'addSnow': {
      next.effects.snow = next.effects.snow >= 0.85 ? 0.35 : Math.min(1, next.effects.snow + 0.4);
      next.effects.frost = Math.min(0.6, next.effects.frost + 0.2);
      return next;
    }

    case 'turnOnLights': {
      next.effects.lightsOn = true;
      next.effects.bokehLights = Math.max(0.55, next.effects.bokehLights);
      next.effects.goldParticles = Math.max(0.45, next.effects.goldParticles);
      const hasGarland = next.items.some((i) => i.type === 'magic' && i.brush === 'garland');
      if (!hasGarland) {
        const garland: MagicStrokeItem = {
          id: mid('gar'),
          type: 'magic',
          name: 'Guirnalda mágica',
          brush: 'garland',
          x: 0,
          y: 0,
          width: next.width,
          height: next.height,
          rotation: 0,
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
          visible: true,
          locked: false,
          points: [40, 58, next.width * 0.28, 128, next.width * 0.5, 72, next.width * 0.72, 128, next.width - 40, 58],
          color: '#F7D070',
          secondaryColor: '#D62839',
          size: 16,
          density: 1.1,
          seed: 7,
          lightsOn: true,
          blinkSpeed: 1.5,
          animation: createDefaultAnimation(),
        };
        next.items.push(garland);
      } else {
        next.items = next.items.map((i) => (i.type === 'magic' ? { ...i, lightsOn: true } : i));
      }
      return next;
    }

    case 'improveComp': {
      // Center text items horizontally and clamp out-of-bounds items cleanly inside canvas margins
      const pad = 40;
      next.items = next.items.map((it) => {
        if (it.locked || it.type === 'stroke' || it.type === 'magic') return it;
        if (it.type === 'text') {
          return { ...it, x: Math.round((next.width - it.width) / 2), align: 'center' };
        }
        const clampedX = Math.max(pad, Math.min(next.width - it.width - pad, it.x));
        const clampedY = Math.max(pad, Math.min(next.height - it.height - pad, it.y));
        return { ...it, x: Math.round(clampedX), y: Math.round(clampedY) };
      });
      return next;
    }

    case 'nightView': {
      next.effects.nightMode = !next.effects.nightMode;
      if (next.effects.nightMode) {
        next.background.color = '#0A1628';
        next.background.color2 = '#162C47';
        next.background.texture = 'stars';
        next.background.textureOpacity = 0.55;
        next.effects.shootingStars = Math.max(0.4, next.effects.shootingStars);
        next.effects.bokehLights = Math.max(0.4, next.effects.bokehLights);
      }
      return next;
    }

    case 'autoDecorate': {
      const decorations: CanvasItem[] = [
        makeSvg('star_bethlehem', 'Estrella esquina izq', 68, 68, 86, 86, {
          animation: { ...createDefaultAnimation(), type: 'pulse', duration: 2.2, intensity: 0.7 },
        }),
        makeSvg('star_bethlehem', 'Estrella esquina der', next.width - 154, 68, 86, 86, {
          animation: { ...createDefaultAnimation(), type: 'pulse', duration: 2.6, intensity: 0.7 },
        }),
        makeSvg('snowflake_crystal', 'Copo izq', 78, next.height - 160, 88, 88, { opacity: 0.75 }),
        makeSvg('snowflake_crystal', 'Copo der', next.width - 166, next.height - 160, 88, 88, { opacity: 0.75 }),
      ];
      next.items.push(...decorations);
      next.effects.goldParticles = Math.max(0.35, next.effects.goldParticles);
      return next;
    }
  }
}

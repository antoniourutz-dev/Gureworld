import { pageContent } from '../engine/pages';
import {
  createDefaultAnimation,
  createEmptyDocument,
  type CanvasItem,
  type DocumentBackground,
  type EnvironmentEffects,
  type Language,
  type ProjectDocument,
  type ShapeItem,
  type SvgAssetItem,
  type TextItem,
} from '../types/document';
import type { TemplateDefinition } from './templatesCatalog';

let gwUid = 1;
const gid = (prefix: string) => `gw_${prefix}_${gwUid++}_${Math.random().toString(36).slice(2, 5)}`;

function svg(
  assetId: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  extra?: Partial<SvgAssetItem>
): SvgAssetItem {
  return {
    id: gid('svg'),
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

function txt(
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
  extra?: Partial<TextItem>
): TextItem {
  return {
    id: gid('txt'),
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
    fontSize: 54,
    fontWeight: '700',
    fontStyle: 'normal',
    fill: '#FFF8DF',
    align: 'center',
    letterSpacing: 0,
    lineHeight: 1.15,
    strokeColor: '#000000',
    strokeWidth: 0,
    curveRadius: 0,
    textEffect: 'none',
    animation: createDefaultAnimation(),
    ...extra,
  };
}

function shp(
  shapeKind: ShapeItem['shapeKind'],
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  extra?: Partial<ShapeItem>
): ShapeItem {
  return {
    id: gid('shp'),
    type: 'shape',
    shapeKind,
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
    fill: '#FFF8DF',
    stroke: '#D4A64A',
    strokeWidth: 4,
    cornerRadius: 24,
    craftMaterial: 'none',
    animation: createDefaultAnimation(),
    ...extra,
  };
}

function buildValleyDoc(
  name: string,
  background: Partial<DocumentBackground>,
  items: CanvasItem[],
  effects: Partial<EnvironmentEffects> = {},
  audioPreset: string | null = 'music_box',
  width = 1200,
  height = 900
): ProjectDocument {
  const base = createEmptyDocument({ name, width, height });
  return {
    ...base,
    background: { ...base.background, ...background },
    items,
    effects: { ...base.effects, ...effects },
    audio: { ...base.audio, presetId: audioPreset },
  };
}

export const GUREWORLD_VALLEY_TEMPLATES: TemplateDefinition[] = [
  // 1. SALUDOS DESDE KIMU PLAZA
  {
    id: 'gw_kimu_plaza_greetings',
    name: 'Saludos desde Kimu Plaza',
    nameEu: 'Agurrak Kimu Plazatik',
    nameEn: 'Greetings from Kimu Plaza',
    category: 'valle',
    categoryLabel: 'Valle de Gureworld',
    accentColor: '#2EA873',
    previewBg: 'linear-gradient(155deg, #0D3B32 0%, #1C6B54 55%, #D99B38 100%)',
    featured: true,
    build: (lang: Language = 'es') => {
      const headline =
        lang === 'eu'
          ? 'Agurrak Kimu Plazatik!'
          : lang === 'en'
            ? 'Greetings from Kimu Plaza!'
            : '¡Saludos desde Kimu Plaza!';
      const sub =
        lang === 'eu'
          ? 'Gure Haraneko magia, musika eta abentura zuri bidaltzen'
          : lang === 'en'
            ? 'Sending sunshine, stories, and adventure from the Basque Valley'
            : 'Un abrazo lleno de magia, luz y aventuras desde el Valle Vasco';
      return buildValleyDoc(
        headline,
        {
          kind: 'gradient',
          color: '#0D3B32',
          color2: '#1C6B54',
          angle: 145,
          texture: 'paper',
          textureOpacity: 0.16,
        },
        [
          shp('rect', 'Marco dorado', 38, 38, 1124, 824, {
            fill: 'transparent',
            stroke: '#E6C67A',
            strokeWidth: 4,
            cornerRadius: 28,
          }),
          svg('gw_gernika_oak', 'Roble de Gernika', 72, 410, 310, 310, {
            animation: { ...createDefaultAnimation(), type: 'swing', intensity: 0.45 },
          }),
          svg('gw_kimu_guide', 'Kimu', 815, 425, 275, 290, {
            animation: { ...createDefaultAnimation(), type: 'float', intensity: 0.85 },
          }),
          svg('gw_valley_stamp', 'Sello Gureworld', 945, 72, 185, 146, { rotation: 7 }),
          svg('gw_lauburu_gold', 'Lauburu', 78, 72, 116, 116),
          txt(headline, 180, 185, 840, 125, {
            fontFamily: 'Fraunces',
            fontSize: 66,
            fill: '#FFF8DF',
            textEffect: 'gold',
            animation: { ...createDefaultAnimation(), type: 'fadeIn', duration: 1.1 },
          }),
          txt(sub, 240, 325, 720, 82, {
            fontFamily: 'Nunito',
            fontSize: 28,
            fontWeight: '600',
            fill: '#E5F7EE',
          }),
          txt('GUREWORLD · IKASIGUNE', 340, 770, 520, 44, {
            fontFamily: 'Cinzel Decorative',
            fontSize: 22,
            fill: '#F3D27A',
            letterSpacing: 3,
          }),
        ],
        { goldParticles: 0.55, magicDust: 0.45 }
      );
    },
  },

  // 2. MI POSTAL FOTOGRÁFICA 3D DEL VALLE (Hero target for Modo Foto 3D!)
  {
    id: 'gw_photo_3d_valley',
    name: 'Mi Postal 3D del Valle',
    nameEu: 'Nire Haraneko 3D Postala',
    nameEn: 'My 3D Valley Photo Card',
    category: 'valle',
    categoryLabel: 'Valle de Gureworld',
    accentColor: '#38BDF8',
    previewBg: 'linear-gradient(155deg, #FFF8DF 0%, #F5E6C4 100%)',
    featured: true,
    build: (lang: Language = 'es') => {
      const headline =
        lang === 'eu'
          ? 'Nire Abentura Gureworld-en'
          : lang === 'en'
            ? 'My Gureworld 3D Adventure'
            : 'Mi Aventura en Gureworld';
      const caption =
        lang === 'eu'
          ? 'Haraneko oroigarri bizia · IkasiGune'
          : lang === 'en'
            ? 'Souvenir postcard from the Basque Valley'
            : 'Recuerdo vivo del Valle Vasco · IkasiGune';
      return buildValleyDoc(
        headline,
        {
          kind: 'gradient',
          color: '#FFF8DF',
          color2: '#F3E3BE',
          angle: 160,
          texture: 'paper',
          textureOpacity: 0.25,
        },
        [
          shp('rect', 'Borde postal', 28, 28, 1144, 844, {
            fill: 'transparent',
            stroke: '#C9973E',
            strokeWidth: 4,
            cornerRadius: 20,
          }),
          shp('rect', 'Ventana Foto 3D', 72, 68, 1056, 610, {
            fill: '#143147',
            stroke: '#1B3A52',
            strokeWidth: 5,
            cornerRadius: 22,
            photoSlot: 'none',
          }),
          svg('gw_valley_stamp', 'Sello Postal', 954, 706, 174, 138, { rotation: -6 }),
          svg('gw_kimu_guide', 'Kimu', 64, 684, 146, 154, {
            animation: { ...createDefaultAnimation(), type: 'float', intensity: 0.65 },
          }),
          txt(headline, 224, 710, 710, 64, {
            fontFamily: 'Fredoka',
            fontSize: 44,
            fill: '#142B3C',
            align: 'left',
          }),
          txt(caption, 224, 780, 710, 44, {
            fontFamily: 'Caveat',
            fontSize: 32,
            fontWeight: '700',
            fill: '#0D7A5B',
            align: 'left',
          }),
        ],
        { goldParticles: 0.35, bokehLights: 0.25 }
      );
    },
  },

  // 3. CONCIERTO EN DOINU
  {
    id: 'gw_doinu_concert',
    name: 'Concierto en Doinu',
    nameEu: 'Kontzertua Doinun',
    nameEn: 'Doinu Symphony Night',
    category: 'valle',
    categoryLabel: 'Valle de Gureworld',
    accentColor: '#F59E0B',
    previewBg: 'linear-gradient(155deg, #1E1538 0%, #4A245C 55%, #C97A2B 100%)',
    featured: true,
    build: (lang: Language = 'es') => {
      const headline =
        lang === 'eu'
          ? 'Doinuko Gau Sinfonikoa'
          : lang === 'en'
            ? 'Doinu Symphony Night'
            : 'Noche Sinfónica en Doinu';
      const sub =
        lang === 'eu'
          ? 'Melodia bakoitzak harana argitzen du'
          : lang === 'en'
            ? 'Every note lights up the sky over the valley'
            : 'Cuando suena la música, todo el valle brilla';
      return buildValleyDoc(
        headline,
        {
          kind: 'gradient',
          color: '#191336',
          color2: '#5B2A63',
          angle: 140,
          texture: 'stars',
          textureOpacity: 0.35,
        },
        [
          shp('rect', 'Marco concierto', 44, 44, 1112, 812, {
            fill: 'transparent',
            stroke: '#FBBF24',
            strokeWidth: 3.5,
            cornerRadius: 24,
          }),
          svg('gw_doinu_harp', 'Notas Doinu izq', 88, 495, 250, 220, {
            rotation: -8,
            animation: { ...createDefaultAnimation(), type: 'float', intensity: 0.9 },
          }),
          svg('gw_doinu_harp', 'Notas Doinu der', 862, 495, 250, 220, {
            flipX: true,
            rotation: 8,
            animation: { ...createDefaultAnimation(), type: 'float', intensity: 0.9 },
          }),
          svg('gw_ku_compass', 'Estrella Armónica', 515, 78, 170, 170, {
            animation: { ...createDefaultAnimation(), type: 'pulse', intensity: 0.7 },
          }),
          txt(headline, 120, 290, 960, 110, {
            fontFamily: 'Playfair Display',
            fontSize: 66,
            fill: '#FDE68A',
            textEffect: 'gold',
          }),
          txt(sub, 200, 420, 800, 74, {
            fontFamily: 'Dancing Script',
            fontSize: 42,
            fill: '#FFF7ED',
          }),
          txt('ISLAS SINFÓNICAS · DOINU', 320, 755, 560, 40, {
            fontFamily: 'Nunito',
            fontSize: 21,
            fill: '#FBBF24',
            letterSpacing: 4,
          }),
        ],
        { bokehLights: 0.65, shootingStars: 0.45, goldParticles: 0.55 }
      );
    },
  },

  // 4. LEYENDAS DEL BOSQUE DE BIRA
  {
    id: 'gw_bira_legends',
    name: 'Leyendas del Bosque de Bira',
    nameEu: 'Birako Basoko Kondairak',
    nameEn: 'Legends of Bira Forest',
    category: 'valle',
    categoryLabel: 'Valle de Gureworld',
    accentColor: '#10B981',
    previewBg: 'linear-gradient(155deg, #092B21 0%, #165B43 100%)',
    build: (lang: Language = 'es') => {
      const headline =
        lang === 'eu'
          ? 'Ongi Etorri Birako Basora!'
          : lang === 'en'
            ? 'Tales of Bira Forest'
            : 'Leyendas del Bosque de Bira';
      const sub =
        lang === 'eu'
          ? 'Galtzagorriek eta haritz zaharrak magiaz betetzen dute bidea'
          : lang === 'en'
            ? 'Where Galtzagorris and ancient oaks whisper Basque legends'
            : 'Donde los galtzagorris y el roble milenario guardan cada historia';
      return buildValleyDoc(
        headline,
        {
          kind: 'gradient',
          color: '#0A2C22',
          color2: '#1C5E44',
          angle: 155,
          texture: 'paper',
          textureOpacity: 0.22,
        },
        [
          svg('gw_gernika_oak', 'Haritza', 430, 440, 340, 340),
          svg('gw_galtzagorri', 'Galtzagorri', 145, 515, 225, 250, {
            animation: { ...createDefaultAnimation(), type: 'bounce', intensity: 0.7 },
          }),
          svg('gw_lauburu_gold', 'Lauburu', 855, 540, 200, 200, {
            animation: { ...createDefaultAnimation(), type: 'pulse', intensity: 0.55 },
          }),
          txt(headline, 110, 120, 980, 106, {
            fontFamily: 'Fraunces',
            fontSize: 64,
            fill: '#FEF3C7',
          }),
          txt(sub, 180, 245, 840, 88, {
            fontFamily: 'Caveat',
            fontSize: 38,
            fill: '#A7F3D0',
          }),
        ],
        { magicDust: 0.75, goldParticles: 0.4 }
      );
    },
  },

  // 5. DIPLOMA DE EXPLORADOR DE IKASIGUNE
  {
    id: 'gw_explorer_diploma',
    name: 'Diploma de Explorador',
    nameEu: 'Esploratzaile Diploma',
    nameEn: 'Valley Explorer Diploma',
    category: 'valle',
    categoryLabel: 'Valle de Gureworld',
    accentColor: '#D4A64A',
    previewBg: 'linear-gradient(155deg, #FAF3E0 0%, #EFE0BC 100%)',
    build: (lang: Language = 'es') => {
      const title =
        lang === 'eu'
          ? 'ESPLORATZAILE DIPLOMA'
          : lang === 'en'
            ? 'EXPLORER DIPLOMA'
            : 'DIPLOMA DE EXPLORADOR';
      const student =
        lang === 'eu'
          ? 'Zure Izena Hemen'
          : lang === 'en'
            ? 'Your Explorer Name'
            : 'Tu Nombre Aquí';
      const body =
        lang === 'eu'
          ? 'IkasiGune Haraneko munduak, erronkak eta sekretuak ausardiaz esploratzeagatik'
          : lang === 'en'
            ? 'Awarded for curiosity, courage, and mastery across the worlds of Gureworld'
            : 'Por explorar con curiosidad, creatividad y valentía los mundos de Gureworld';
      return buildValleyDoc(
        title,
        {
          kind: 'gradient',
          color: '#FDF7E7',
          color2: '#EFE1BE',
          angle: 150,
          texture: 'paper',
          textureOpacity: 0.35,
        },
        [
          shp('rect', 'Marco exterior', 34, 34, 1132, 832, {
            fill: 'transparent',
            stroke: '#103C32',
            strokeWidth: 8,
            cornerRadius: 14,
          }),
          shp('rect', 'Marco interior dorado', 56, 56, 1088, 788, {
            fill: 'transparent',
            stroke: '#C9973E',
            strokeWidth: 3.5,
            cornerRadius: 10,
          }),
          svg('gw_explorer_medal', 'Medalla', 518, 84, 164, 195, {
            animation: { ...createDefaultAnimation(), type: 'pulse', intensity: 0.5 },
          }),
          svg('gw_ku_compass', 'Compás', 108, 632, 144, 144),
          svg('gw_valley_stamp', 'Sello oficial', 935, 646, 165, 130),
          txt(title, 120, 294, 960, 74, {
            fontFamily: 'Cinzel Decorative',
            fontSize: 46,
            fill: '#103C32',
          }),
          txt(student, 180, 405, 840, 104, {
            fontFamily: 'Great Vibes',
            fontSize: 82,
            fill: '#B45309',
          }),
          txt(body, 210, 535, 780, 96, {
            fontFamily: 'Playfair Display',
            fontSize: 27,
            fontWeight: '400',
            fill: '#233D35',
          }),
        ],
        { goldParticles: 0.45 }
      );
    },
  },

  // 6. ¡ZORIONAK! CELEBRACIÓN EN EL VALLE (Multi-page with Inside message!)
  {
    id: 'gw_zorionak_celebration',
    name: '¡Zorionak! Fiesta en el Valle',
    nameEu: 'Zorionak Haranean!',
    nameEn: 'Valley Celebration Card',
    category: 'valle',
    categoryLabel: 'Valle de Gureworld',
    accentColor: '#EC4899',
    previewBg: 'linear-gradient(155deg, #2563EB 0%, #7C3AED 55%, #EC4899 100%)',
    featured: true,
    hasInside: true,
    build: (lang: Language = 'es') => {
      const frontTitle =
        lang === 'eu' ? 'Zorionak!' : lang === 'en' ? 'Happy Celebration!' : '¡Zorionak y Felicidades!';
      const frontSub =
        lang === 'eu'
          ? 'Egun zoragarria opa dizugu haranetik'
          : lang === 'en'
            ? 'Wishing you a joyful day full of music & stars'
            : 'Que este día brille con música, juegos y alegría';
      const insideMsg =
        lang === 'eu'
          ? 'Bihotzez zorionak!\nZure lagun guztiek egun ahaztezina opa dizugu.\n\n— Zure izena'
          : lang === 'en'
            ? 'Warmest wishes on your special day!\nMay every adventure ahead be bright.\n\n— Your name'
            : '¡Muchísimas felicidades!\nQue nunca te falten risas, música y grandes aventuras.\n\n— Tu nombre';
      const front = buildValleyDoc(
        frontTitle,
        {
          kind: 'gradient',
          color: '#1D4ED8',
          color2: '#9333EA',
          angle: 140,
          texture: 'stars',
          textureOpacity: 0.3,
        },
        [
          svg('gw_kimu_guide', 'Kimu fiesta', 110, 455, 250, 265, {
            animation: { ...createDefaultAnimation(), type: 'bounce', intensity: 0.85 },
          }),
          svg('gw_doinu_harp', 'Música fiesta', 840, 470, 240, 215, {
            animation: { ...createDefaultAnimation(), type: 'float', intensity: 0.85 },
          }),
          svg('gw_explorer_medal', 'Estrella', 525, 68, 150, 178),
          txt(frontTitle, 110, 274, 980, 118, {
            fontFamily: 'Baloo 2',
            fontSize: 78,
            fill: '#FDE047',
            strokeColor: '#1E1B4B',
            strokeWidth: 4,
          }),
          txt(frontSub, 180, 405, 840, 74, {
            fontFamily: 'Fredoka',
            fontSize: 32,
            fill: '#FFFFFF',
          }),
        ],
        { confetti: 0.75, goldParticles: 0.45 }
      );
      const inside = buildValleyDoc(
        frontTitle,
        { kind: 'solid', color: '#FFFBEB', texture: 'paper', textureOpacity: 0.3 },
        [
          shp('rect', 'Marco interior', 54, 54, 1092, 792, {
            fill: 'transparent',
            stroke: '#D4A64A',
            strokeWidth: 3.5,
            cornerRadius: 22,
          }),
          svg('gw_valley_stamp', 'Sello', 925, 86, 170, 134),
          txt(insideMsg, 150, 255, 900, 420, {
            fontFamily: 'Caveat',
            fontSize: 52,
            fill: '#1E293B',
            lineHeight: 1.32,
          }),
        ],
        { goldParticles: 0.25 }
      );
      return {
        ...front,
        pageIndex: 0,
        otherPages: [pageContent(inside)],
      };
    },
  },
];

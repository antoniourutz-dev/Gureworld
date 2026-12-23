import { pageContent } from '../engine/pages';
import { scenes, type Scene } from './illustrations';
import { GUREWORLD_VALLEY_TEMPLATES } from './gureworldTemplates';
import type { Language } from '../types/document';
import {
  createDefaultAnimation,
  createEmptyDocument,
  type CanvasItem,
  type DocumentBackground,
  type EnvironmentEffects,
  type ProjectDocument,
  type SvgAssetItem,
  type TextItem,
  type ShapeItem,
  type MagicStrokeItem,
} from '../types/document';

// In January keep the season that began in December.
const today = new Date();
const christmas = today.getFullYear() - Number(today.getMonth() === 0);
const newYear = christmas + 1;

export type TemplateCategory =
  | 'valle'
  | 'belen'
  | 'divertida'
  | 'elegante'
  | 'vasca'
  | 'nordica'
  | 'vintage'
  | 'familiar'
  | 'acuarela'
  | 'manualidades'
  | 'pixel'
  | 'fantasia'
  | 'minimalista'
  | 'fotografica';

export interface TemplateDefinition {
  id: string;
  name: string;
  nameEu: string;
  nameEn: string;
  category: TemplateCategory;
  categoryLabel: string;
  accentColor: string;
  previewBg: string;
  featured?: boolean;
  hasInside?: boolean;
  build: (lang?: Language) => ProjectDocument;
}

export const TEMPLATE_CATEGORIES: { id: TemplateCategory; es: string; eu: string; en: string }[] = [
  { id: 'valle', es: 'Valle de Gureworld', eu: 'Gure Harana', en: 'Gureworld Valley' },
  { id: 'vasca', es: 'Euskal Gabonak', eu: 'Euskal Gabonak', en: 'Basque Christmas' },
  { id: 'fotografica', es: 'Fotográfica', eu: 'Argazkiduna', en: 'Photo Card' },
  { id: 'belen', es: 'Belén y Reyes', eu: 'Jaiotza eta Erregeak', en: 'Nativity & Kings' },
  { id: 'elegante', es: 'Elegante', eu: 'Dotorea', en: 'Elegant' },
  { id: 'divertida', es: 'Divertida', eu: 'Dibertigarria', en: 'Playful' },
  { id: 'acuarela', es: 'Acuarela', eu: 'Akuarela', en: 'Watercolor' },
  { id: 'nordica', es: 'Nórdica', eu: 'Iparraldekoa', en: 'Nordic' },
  { id: 'vintage', es: 'Vintage', eu: 'Vintage', en: 'Vintage' },
  { id: 'familiar', es: 'Familiar', eu: 'Familiarra', en: 'Family' },
  { id: 'manualidades', es: 'Manualidades', eu: 'Eskulanak', en: 'Crafts' },
  { id: 'pixel', es: 'Pixel art', eu: 'Pixel art', en: 'Pixel Art' },
  { id: 'fantasia', es: 'Fantasía', eu: 'Fantasia', en: 'Fantasy' },
  { id: 'minimalista', es: 'Minimalista', eu: 'Minimalista', en: 'Minimalist' },
];

let uidCounter = 1;
const tid = (prefix: string) => `${prefix}_${uidCounter++}_${Math.random().toString(36).slice(2, 5)}`;

function svgItem(
  assetId: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  extra?: Partial<SvgAssetItem>
): SvgAssetItem {
  return {
    id: tid('svg'),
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

function textItem(
  text: string,
  x: number,
  y: number,
  width: number,
  height: number,
  extra?: Partial<TextItem>
): TextItem {
  return {
    id: tid('txt'),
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
    fontFamily: 'Playfair Display',
    fontSize: 58,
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

function shapeItem(
  shapeKind: ShapeItem['shapeKind'],
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  extra?: Partial<ShapeItem>
): ShapeItem {
  return {
    id: tid('shp'),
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

function garlandStroke(points: number[], extra?: Partial<MagicStrokeItem>): MagicStrokeItem {
  return {
    id: tid('mag'),
    type: 'magic',
    name: 'Guirnalda luminosa',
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
    points,
    color: '#F7D070',
    secondaryColor: '#D62839',
    size: 16,
    density: 1,
    seed: 42,
    lightsOn: true,
    blinkSpeed: 1.4,
    animation: createDefaultAnimation(),
    ...extra,
  };
}

function makeDoc(
  name: string,
  background: DocumentBackground,
  items: CanvasItem[],
  effects?: Partial<EnvironmentEffects>
): ProjectDocument {
  const base = createEmptyDocument({ name, background, items });
  if (effects) {
    base.effects = { ...base.effects, ...effects };
  }
  return base;
}

function buildPixelTreeItems(): CanvasItem[] {
  const cells: CanvasItem[] = [];
  const rows = [
    { y: 180, cols: [0], color: '#F4C44E' },
    { y: 224, cols: [-1, 0, 1], color: '#1E6B4B' },
    { y: 268, cols: [-2, -1, 0, 1, 2], color: '#18593E' },
    { y: 312, cols: [-2, -1, 0, 1, 2], color: '#1E6B4B' },
    { y: 356, cols: [-3, -2, -1, 0, 1, 2, 3], color: '#164F37' },
    { y: 400, cols: [-3, -2, -1, 0, 1, 2, 3], color: '#1E6B4B' },
    { y: 444, cols: [-4, -3, -2, -1, 0, 1, 2, 3, 4], color: '#13422E' },
    { y: 488, cols: [-1, 0, 1], color: '#704225' },
    { y: 532, cols: [-1, 0, 1], color: '#5A3219' },
  ];
  const ornaments = new Set(['268:1', '356:-2', '400:2', '444:-1', '444:3']);
  for (const row of rows) {
    for (const col of row.cols) {
      const isOrn = ornaments.has(`${row.y}:${col}`);
      cells.push(
        shapeItem('rect', 'Pixel', 578 + col * 44, row.y, 40, 40, {
          fill: isOrn ? (col % 2 === 0 ? '#E63946' : '#F4C44E') : row.color,
          cornerRadius: 2,
          animation: isOrn
            ? { ...createDefaultAnimation(), type: 'blink', duration: 1.6, intensity: 1 }
            : createDefaultAnimation(),
        })
      );
    }
  }
  return cells;
}

// Each line remains an independent layer. Coordinates are centers on a 1200 × 900 page.
function lettering(text: string, cx: number, cy: number, width: number, size: number,
  fontFamily: string, fill: string, letterSpacing = 0, fontWeight: TextItem['fontWeight'] = '400') {
  const height = Math.round(size * 1.15);
  return textItem(text, cx - width / 2, cy - height / 2, width, height,
    { fontFamily, fontSize: size, fill, letterSpacing, fontWeight });
}

function illustrated(scene: Scene, category: TemplateCategory, color: string,
  compose: (lang: Language) => CanvasItem[], snow = 0): TemplateDefinition {
  const names = scenes[scene];
  return {
    id: 'illustration_' + scene, name: names.es, nameEu: names.eu, nameEn: names.en,
    category, categoryLabel: TEMPLATE_CATEGORIES.find(c => c.id === category)!.es,
    previewBg: color, accentColor: color, featured: true,
    build: (lang = 'es') => makeDoc(names[lang], {
      kind: 'solid', color, color2: color, texture: 'none', textureOpacity: 0, angle: 0, scene,
    }, compose(lang), { snow, goldParticles: 0, bokehLights: 0 }),
  };
}

const holiday = { es: ['Feliz', 'Navidad'], eu: ['Gabon', 'Zoriontsuak'], en: ['Merry', 'Christmas'] };
const love = { es: 'CON TODO MI CARIÑO', eu: 'MAITASUN OSOZ', en: 'WITH ALL MY LOVE' };
const year = { es: 'Y PRÓSPERO AÑO NUEVO', eu: 'ETA URTE BERRI ON', en: 'AND A HAPPY NEW YEAR' };
const cream = '#fff6db';
const gilded = '#ffdb91';
const sparkle = (x: number, y: number, fill: string) => shapeItem('star', 'Estrella', x - 24, y - 24, 48, 48, {
  fill, animation: { ...createDefaultAnimation(), type: 'sparkleTwinkle', intensity: 0.6 },
});

const paintedCollection = [
  illustrated('holly', 'elegante', '#971624', lang => [
    lettering(holiday[lang][0], 590, 322, 660, 186, 'Great Vibes', cream),
    lettering(holiday[lang][1], 590, 508, 840, lang === 'es' ? 209 : 170, 'Great Vibes', cream),
    lettering(year[lang], 600, 674, 830, 34, 'Montserrat', gilded, 7, '700'),
  ]),
  illustrated('snowman', 'divertida', '#c4e5f5', lang => [
    lettering({ es: '¡Felices', eu: 'Jai', en: 'Happy' }[lang], 322, 282, 572, 135, 'Fredoka', '#114866', 0, '700'),
    lettering({ es: 'Fiestas!', eu: 'zoriontsuak!', en: 'Holidays!' }[lang], 326, 411, 595,
      lang === 'es' ? 150 : lang === 'eu' ? 96 : 128, 'Fredoka', '#c32c39', 0, '700'),
    lettering({ es: 'Un abrazo gigante', eu: 'Besarkada handi bat', en: 'A big hug for you' }[lang],
      322, 550, 525, 62, 'Caveat', '#164365', 0, '700'),
  ], 0.27),
  illustrated('bethlehem', 'belen', '#0b1939', lang => [
    lettering({ es: 'NOCHE DE', eu: 'ERREGE', en: 'THREE KINGS' }[lang], 600, 294, 830, 49, 'Montserrat', gilded, 14),
    lettering({ es: 'Reyes', eu: 'Gaua', en: 'Night' }[lang], 590, 434, 875, 196, 'Great Vibes', cream),
    sparkle(955, 272, gilded),
  ]),
  illustrated('spruce', 'acuarela', '#fff2de', lang => [
    lettering(holiday[lang][0], 328, 300, 540, 147, 'Cormorant Garamond', '#18503b', 0, '700'),
    lettering(holiday[lang][1], 325, 443, 580, lang === 'es' ? 132 : 100, 'Cormorant Garamond', '#18503b', 0, '700'),
    lettering(love[lang], 320, 586, 530, 29, 'Montserrat', '#a32831', 5, '700'),
  ]),
  illustrated('gabon', 'vasca', '#ffe6c1', () => [
    lettering('Gabon', 343, 132, 565, 115, 'Fraunces', '#1d4739', 0, '700'),
    lettering('Zoriontsuak', 347, 247, 582, 108, 'Caveat', '#a42e24', 0, '700'),
    sparkle(203, 361, '#c69238'),
  ], 0.12),
  illustrated('sled', 'divertida', '#008b96', lang => [
    lettering({ es: '¡Feliz Navidad!', eu: 'Eguberri on!', en: 'Happy holidays!' }[lang],
      600, 183, 846, 131, 'Chewy', cream),
    sparkle(148, 295, gilded), sparkle(1020, 266, cream),
  ], 0.31),
  illustrated('deer', 'elegante', '#053622', lang => [
    lettering(holiday[lang][0].toUpperCase(), 600, 241, 770, 57, 'Montserrat', gilded, 17),
    lettering(holiday[lang][1], 600, 395, 965, 145, 'Cinzel Decorative', cream, 0, '700'),
    lettering(year[lang], 600, 553, 840, 35, 'Montserrat', gilded, 8),
  ]),
  illustrated('cookies', 'fotografica', '#ffedb2', lang => [
    shapeItem('circle', 'Foto', 212, 277, 350, 350, {
      fill: '#fff9e7', stroke: '#c5342b', strokeWidth: 9, photoSlot: 'circle',
    }),
    lettering(holiday[lang][0], 780, 335, 399, 112, 'Lobster', '#ad272a'),
    lettering(holiday[lang][1], 780, 450, 413, 109, 'Lobster', '#ad272a'),
    lettering(love[lang], 780, 563, 410, 31, 'Fredoka', '#155641', 3, '700'),
  ]),
  illustrated('road', 'vintage', '#fce8c6', lang => [
    lettering({ es: 'Volvemos', eu: 'Etxera', en: 'Driving' }[lang], 600, 168, 798, 129, 'Pacifico', '#b52a25'),
    lettering({ es: 'A CASA POR NAVIDAD', eu: 'GABONETAN', en: 'HOME FOR CHRISTMAS' }[lang],
      602, 336, 790, 47, 'Montserrat', '#174338', 8, '700'),
    sparkle(600, 436, '#a97d31'),
  ], 0.08),
  illustrated('newyear', 'elegante', '#0b0c14', lang => [
    lettering({ es: 'FELIZ AÑO NUEVO', eu: 'URTE BERRI ON', en: 'HAPPY NEW YEAR' }[lang],
      600, 312, 756, 45, 'Montserrat', gilded, 10),
    lettering(String(newYear), 600, 488, 930, 232, 'Bodoni Moda', cream),
    sparkle(600, 668, gilded),
  ]),
  illustrated('santa', 'vintage', '#ff9fa4', () => [0, 1, 2].map(n => ({
    ...lettering(n === 2 ? 'Ho!' : 'Ho', 227 + n * 39, 193 + n * 163, 415, 180, 'Fraunces', '#af1526', 0, '700'),
    rotation: -12, animation: { ...createDefaultAnimation(), type: 'bounce' as const, intensity: 0.38, startTime: 0.25 * n },
  }))),
  illustrated('aurora', 'nordica', '#0c3852', lang => [
    lettering(lang === 'en' ? 'Season’s Greetings' : 'Zorionak', 600, 297, 1030,
      lang === 'en' ? 126 : 200, 'Great Vibes', cream),
    lettering(lang === 'en' ? year.en : year.eu, 600, 440, 880, 43, 'Montserrat', cream, 9),
    sparkle(610, 106, gilded),
  ], 0.23),
];

const notes = {
  es: ['Para ti', 'Que esta Navidad nos regale más tiempo\npara estar juntos, sin mirar el reloj.', 'Con todo mi cariño'],
  eu: ['Zuretzat', 'Gabon hauetan, izan dezagula elkarrekin\negoteko denbora, erlojuari begiratu gabe.', 'Maitasun osoz'],
  en: ['For you', 'May Christmas bring us more time together,\nwith no need to watch the clock.', 'With all my love'],
};

export function messagePage(lang: Language, scene?: Scene, lines = notes[lang]) {
  const dark = scene === 'newyear' || scene === 'bethlehem' || scene === 'aurora';
  const ink = dark ? cream : '#183e34';
  const foil = dark ? gilded : '#a4293d';
  const paper = dark ? '#0a2439' : '#fff8e9';
  return makeDoc(lines[0], { kind: 'solid', color: paper, color2: paper, texture: dark ? 'stars' : 'paper',
    textureOpacity: 0.26, angle: 0 }, [
    shapeItem('rect', 'Marco', 43, 43, 1114, 814, { fill: 'transparent', stroke: '#c19b58', strokeWidth: 3, cornerRadius: 0 }),
    svgItem('star_bethlehem', 'Estrella', 550, 93, 100, 100),
    lettering(lines[0], 600, 284, 980, 118, 'Great Vibes', foil),
    textItem(lines[1], 97, 383, 1006, 190, { fontFamily: 'Lora', fontWeight: '400', fontSize: 46, lineHeight: 1.4, fill: ink }),
    svgItem('elegant_divider', 'Filigrana', 425, 587, 350, 50),
    lettering(lines[2], 600, 718, 930, 63, 'Caveat', foil, 0, '700'),
  ], { snow: 0, goldParticles: 0.06, bokehLights: 0 });
}

type Edition = {
  scene: Scene;
  category: TemplateCategory;
  // Title, cover lines, then inside heading, message and signature.
  copy: Record<Language, string[]>;
  cover: (lines: string[]) => CanvasItem[];
};

const editions: Edition[] = [
  {
    scene: 'spruce', category: 'familiar',
    copy: {
      es: ['Cena de Nochebuena', 'Te esperamos', 'en casa', '24 DIC   ·   21:00', 'Una mesa más larga', 'Nosotros ponemos la cena.\nTú trae una historia para el brindis.', 'Confírmanos si vienes'],
      eu: ['Gabon-gaueko afaria', 'Zure zain', 'etxean', 'ABEN 24   ·   21:00', 'Denok mahai berean', 'Guk afaria prestatuko dugu.\nZuk ekarri istorio bat topa egiteko.', 'Esan etorriko zaren'],
      en: ['Christmas Eve dinner', 'Come over', 'for dinner', 'DEC 24   ·   9 PM', 'A seat for you', 'Dinner is on us. Bring a story\nto share when we raise a glass.', 'Let us know if you can come'],
    },
    cover: s => [lettering(s[1], 315, 295, 540, 75, 'Lora', '#204a32'),
      lettering(s[2], 317, 432, 550, 150, 'Great Vibes', '#a52831'),
      lettering(s[3], 319, 590, 490, 38, 'Montserrat', '#204a32', 5, '700')],
  },
  {
    scene: 'newyear', category: 'elegante',
    copy: {
      es: ['Invitación de fin de año', 'CUENTA ATRÁS', 'Brindemos', '31 DICIEMBRE', 'A medianoche', 'Doce uvas, un brindis y un deseo.\nTe esperamos a las once en casa.', 'Por todo lo que viene'],
      eu: ['Urtezahar gaueko gonbita', 'ATZERA KONTAKETA', 'Topa!', 'ABENDUAK 31', 'Gauerdian', 'Hamabi mahats, topa bat eta desio bat.\nHamaiketan etxean elkartuko gara.', 'Etorriko den guztiagatik'],
      en: ['New Year’s Eve invitation', 'COUNTDOWN', 'Cheers!', 'DECEMBER 31', 'At midnight', 'Twelve grapes, a toast and a wish.\nJoin us at home at eleven.', 'Here’s to what comes next'],
    },
    cover: s => [lettering(s[1], 600, 291, 810, 45, 'Montserrat', gilded, 10),
      lettering(s[2], 600, 457, 850, 177, 'Great Vibes', cream),
      lettering(s[3], 600, 615, 790, 41, 'Montserrat', gilded, 6, '700')],
  },
  {
    scene: 'deer', category: 'elegante',
    copy: {
      es: ['Gracias, equipo', 'ESTE AÑO', 'Gracias', 'POR HACERLO POSIBLE', 'A todo el equipo', 'Cada pequeño gesto ha contado.\nGracias por cuidar de este proyecto.', 'Felices fiestas'],
      eu: ['Eskerrik asko, taldekideok', 'AURTEN ERE', 'Mila esker', 'POSIBLE EGITEAGATIK', 'Talde osoari', 'Keinu txiki bakoitzak izan du garrantzia.\nEskerrik asko proiektu hau zaintzeagatik.', 'Jai zoriontsuak'],
      en: ['Team appreciation', 'THIS YEAR', 'Thank you', 'FOR MAKING IT HAPPEN', 'To the whole team', 'Every small gesture mattered.\nThank you for taking care of this project.', 'Happy holidays'],
    },
    cover: s => [lettering(s[1], 600, 218, 790, 40, 'Montserrat', gilded, 12),
      lettering(s[2], 600, 379, 864, 168, 'Bodoni Moda', cream),
      lettering(s[3], 600, 551, 828, 39, 'Montserrat', gilded, 7)],
  },
  {
    scene: 'aurora', category: 'fotografica',
    copy: {
      es: ['Bajo la misma estrella', 'A tu lado', 'OTRA NAVIDAD', '', 'Mi deseo', 'De todos los lugares donde podría estar,\nmi favorito sigue siendo a tu lado.', 'Feliz Navidad'],
      eu: ['Izar beraren azpian', 'Zure ondoan', 'BESTE GABON BATZUK', '', 'Nire desioa', 'Egon nintekeen leku guztien artean,\nzure ondoan egotea dut gogokoen.', 'Eguberri on'],
      en: ['Under the same star', 'By your side', 'ANOTHER CHRISTMAS', '', 'My wish', 'Of all the places I could be,\nmy favorite is still by your side.', 'Merry Christmas'],
    },
    cover: s => [shapeItem('circle', 'Foto', 155, 210, 405, 405,
      { fill: cream, stroke: gilded, strokeWidth: 7, photoSlot: 'circle' }),
      lettering(s[1], 831, 366, 455, 106, 'Great Vibes', cream),
      lettering(s[2], 833, 495, 435, 29, 'Montserrat', cream, 5, '700')],
  },
  {
    scene: 'gabon', category: 'vasca',
    copy: {
      es: ['Carta a Olentzero', 'Kaixo,', 'Olentzero!', '', 'Este año me gustaría…', 'Una tarde de juegos en familia\ny un cuento antes de dormir.', 'Eskerrik asko!'],
      eu: ['Olentzerori gutuna', 'Kaixo,', 'Olentzero!', '', 'Aurten nahi dudana…', 'Arratsalde bat familian jolasteko\neta ipuin bat oheratu aurretik.', 'Eskerrik asko!'],
      en: ['Letter to Olentzero', 'Kaixo,', 'Olentzero!', '', 'This year I’d love…', 'An afternoon of family games\nand a story before bedtime.', 'Eskerrik asko!'],
    },
    cover: s => [lettering(s[1], 324, 127, 535, 105, 'Fredoka', '#214838', 0, '700'),
      lettering(s[2], 328, 256, 549, 120, 'Caveat', '#a42e24', 0, '700'), sparkle(212, 362, '#c69238')],
  },
  {
    scene: 'sled', category: 'divertida',
    copy: {
      es: ['Vale por una aventura', '¡Vale por un día de nieve!', '', '', 'Prepara los guantes', 'El plan incluye trineo, guerra de bolas\ny dos tazas de chocolate caliente.', 'Canjeable en la próxima nevada'],
      eu: ['Abentura baterako txartela', 'Egun bat elurretan!', '', '', 'Prestatu eskularruak', 'Leran ibiliko gara, elur-bolak botako ditugu\neta txokolate beroa hartuko dugu.', 'Hurrengo elurtean erabiltzeko'],
      en: ['Snow day voucher', 'One snow day for you!', '', '', 'Pack your mittens', 'Includes sledding, a snowball fight\nand two mugs of hot chocolate.', 'Redeem on the next snowy day'],
    },
    cover: s => [lettering(s[1], 600, 178, 990, 98, 'Chewy', cream), sparkle(164, 292, gilded), sparkle(1020, 266, cream)],
  },
];

const keepsakes: TemplateDefinition[] = editions.map(({ scene, category, copy, cover }) => ({
  id: 'album_' + scene, name: copy.es[0], nameEu: copy.eu[0], nameEn: copy.en[0],
  category, categoryLabel: TEMPLATE_CATEGORIES.find(c => c.id === category)!.es,
  previewBg: '#153d32', accentColor: gilded, hasInside: true,
  build: (lang = 'es') => {
    const front = paintedCollection.find(template => template.id === 'illustration_' + scene)!.build(lang);
    const lines = copy[lang];
    return { ...front, name: lines[0], items: cover(lines), pageIndex: 0,
      otherPages: [pageContent(messagePage(lang, scene, lines.slice(4)))] };
  },
}));

export const TEMPLATES_CATALOG: TemplateDefinition[] = [
  ...GUREWORLD_VALLEY_TEMPLATES,
  ...paintedCollection.slice(0, 4), ...keepsakes.slice(0, 3), paintedCollection[4],
  ...paintedCollection.slice(5, 9), ...keepsakes.slice(3), ...paintedCollection.slice(9),
  // 1-2. NAVIDAD VASCA
  {
    id: 'tpl_vasca_olentzero',
    name: 'Noche de Olentzero en el Baserri',
    nameEu: 'Olentzeroren Gaua Baserrian',
    nameEn: 'Olentzero Night at the Baserri',
    category: 'vasca',
    categoryLabel: 'Navidad vasca',
    accentColor: '#B91C2E',
    previewBg: 'linear-gradient(155deg, #0D1B2A 0%, #1B3A4B 60%, #14362B 100%)',
    featured: true,
    build: () =>
      makeDoc(
        'Olentzero en el Baserri',
        { kind: 'gradient', color: '#0D1B2A', color2: '#1C3B47', angle: 165, texture: 'stars', textureOpacity: 0.4 },
        [
          svgItem('landscape_mountains', 'Montañas nevadas', 40, 430, 560, 270, { opacity: 0.7 }),
          svgItem('landscape_mountains', 'Montañas fondo', 580, 440, 580, 260, { opacity: 0.55 }),
          shapeItem('rect', 'Suelo nevado', -20, 660, 1240, 260, { fill: '#EDF4F8', cornerRadius: 80 }),
          svgItem('char_baserri', 'Baserri vasco', 420, 410, 380, 295),
          svgItem('char_olentzero', 'Olentzero', 180, 450, 240, 285, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 3, intensity: 0.5 },
          }),
          svgItem('char_mari_domingi', 'Mari Domingi', 790, 455, 230, 280, {
            animation: { ...createDefaultAnimation(), type: 'swing', duration: 3.2, intensity: 0.4 },
          }),
          svgItem('star_bethlehem', 'Estrella guía', 550, 45, 110, 110, {
            animation: { ...createDefaultAnimation(), type: 'pulse', duration: 2.2, intensity: 0.8 },
          }),
          textItem('Zorionak eta Urte Berri On!', 140, 155, 920, 96, {
            fontFamily: 'Fraunces',
            fontSize: 64,
            fill: '#DFC075',
            textEffect: 'gold',
            animation: { ...createDefaultAnimation(), type: 'fadeIn', duration: 1.4, repeat: false },
          }),
          textItem('Olentzero eta Mari Domingiren magiarekin', 240, 250, 720, 50, {
            fontFamily: 'Lora',
            fontSize: 28,
            fontStyle: 'italic',
            fill: '#F7F3EA',
          }),
        ],
        { snow: 0.65, goldParticles: 0.35, shootingStars: 0.4, nightMode: true }
      ),
  },
  {
    id: 'tpl_vasca_gabonak_posta',
    name: 'Postal Tradicional Gabonak',
    nameEu: 'Gabonetako Postala',
    nameEn: 'Traditional Basque Postcard',
    category: 'vasca',
    categoryLabel: 'Navidad vasca',
    accentColor: '#0E2F24',
    previewBg: 'linear-gradient(135deg, #FAF5EB 0%, #EFE6D5 100%)',
    featured: true,
    build: () =>
      makeDoc(
        'Postal Gabonak',
        { kind: 'paper', color: '#FAF5EB', color2: '#EFE6D5', angle: 135, texture: 'paper', textureOpacity: 0.45 },
        [
          svgItem('frame_gold_deco', 'Marco dorado', 30, 30, 1140, 840, { colorOverrides: { primary: '#9E232A' } }),
          svgItem('char_baserri', 'Baserri', 110, 260, 430, 340),
          svgItem('tree_classic_fir', 'Abeto', 490, 360, 160, 200),
          svgItem('stamp_gabon_post', 'Sello Gabonak', 940, 85, 165, 165, { rotation: 10 }),
          textItem('Eguberri On', 610, 270, 480, 90, {
            fontFamily: 'Great Vibes',
            fontSize: 82,
            fill: '#9E232A',
            align: 'left',
          }),
          textItem('Bakea, osasuna eta alaitasuna\ngure etxetik zuenera.', 615, 385, 470, 110, {
            fontFamily: 'Lora',
            fontSize: 28,
            fill: '#23352D',
            align: 'left',
            lineHeight: 1.5,
          }),
          svgItem('elegant_divider', 'Filigrana', 615, 515, 340, 45, { colorOverrides: { primary: '#C9A24D' } }),
          textItem(`${christmas} · EUSKAL HERRIA`, 615, 580, 380, 40, {
            fontFamily: 'Montserrat',
            fontSize: 18,
            letterSpacing: 4,
            fill: '#4D5E57',
            align: 'left',
          }),
        ],
        { snow: 0.2, bokehLights: 0, goldParticles: 0.15 }
      ),
  },

  // 3-4. NAVIDAD ELEGANTE
  {
    id: 'tpl_elegante_gala',
    name: 'Gala Verde Abeto y Champán',
    nameEu: 'Izei Berde eta Xanpain Gala',
    nameEn: 'Deep Fir & Champagne Gala',
    category: 'elegante',
    categoryLabel: 'Navidad elegante',
    accentColor: '#DFC075',
    previewBg: 'linear-gradient(145deg, #0B261D 0%, #143D2E 100%)',
    featured: true,
    build: () =>
      makeDoc(
        'Gala Abeto y Champán',
        { kind: 'radial', color: '#184736', color2: '#0A2119', angle: 135, texture: 'linen', textureOpacity: 0.25 },
        [
          svgItem('frame_gold_deco', 'Marco Art Déco', 42, 42, 1116, 816),
          svgItem('bauble_gold_filigree', 'Bola dorada izquierda', 145, 42, 150, 175, {
            animation: { ...createDefaultAnimation(), type: 'swing', duration: 3.4, intensity: 0.45 },
          }),
          svgItem('bauble_red_gold', 'Bola cereza derecha', 905, 42, 150, 175, {
            animation: { ...createDefaultAnimation(), type: 'swing', duration: 3.8, intensity: 0.45 },
          }),
          svgItem('star_bethlehem', 'Estrella superior', 548, 108, 104, 104, {
            animation: { ...createDefaultAnimation(), type: 'pulse', duration: 2.5, intensity: 0.7 },
          }),
          textItem('Feliz Navidad', 180, 280, 840, 130, {
            fontFamily: 'Great Vibes',
            fontSize: 112,
            fill: '#DFC075',
            textEffect: 'gold',
            animation: { ...createDefaultAnimation(), type: 'fadeIn', duration: 1.5, repeat: false },
          }),
          svgItem('elegant_divider', 'Divisor dorado', 410, 425, 380, 52),
          textItem('Y UN PRÓSPERO AÑO NUEVO', 240, 505, 720, 56, {
            fontFamily: 'Cinzel Decorative',
            fontSize: 28,
            letterSpacing: 5,
            fill: '#FAF7F0',
          }),
          textItem('Que la luz, la elegancia y el cariño acompañen cada día', 220, 590, 760, 60, {
            fontFamily: 'Lora',
            fontSize: 24,
            fontStyle: 'italic',
            fill: '#D8D2C5',
          }),
        ],
        { snow: 0.15, goldParticles: 0.65, bokehLights: 0.35 }
      ),
  },
  {
    id: 'tpl_elegante_midnight',
    name: 'Velada Azul Noche',
    nameEu: 'Gau-Urdineko Gaualdia',
    nameEn: 'Midnight Velvet Soirée',
    category: 'elegante',
    categoryLabel: 'Navidad elegante',
    accentColor: '#DFC075',
    previewBg: 'linear-gradient(155deg, #091322 0%, #152B49 100%)',
    build: () =>
      makeDoc(
        'Velada Azul Noche',
        { kind: 'gradient', color: '#091322', color2: '#183052', angle: 160, texture: 'stars', textureOpacity: 0.5 },
        [
          svgItem('frame_gold_deco', 'Marco', 50, 50, 1100, 800),
          svgItem('tree_nordic_gold', 'Abeto dorado', 475, 165, 250, 300),
          textItem('SEASON’S GREETINGS', 200, 515, 800, 72, {
            fontFamily: 'Cinzel Decorative',
            fontSize: 48,
            fill: '#E8C56B',
            textEffect: 'gold',
          }),
          textItem('Warmest wishes for a luminous winter season', 240, 610, 720, 50, {
            fontFamily: 'Playfair Display',
            fontSize: 26,
            fontStyle: 'italic',
            fill: '#E2E8F0',
          }),
        ],
        { snow: 0.25, goldParticles: 0.55, shootingStars: 0.35 }
      ),
  },

  // 5-6. NAVIDAD DIVERTIDA
  {
    id: 'tpl_divertida_duendes',
    name: 'Fiesta en el Taller de Duendes',
    nameEu: 'Iratxoen Tailerreko Festa',
    nameEn: 'Elf Workshop Party',
    category: 'divertida',
    categoryLabel: 'Navidad divertida',
    accentColor: '#C82333',
    previewBg: 'linear-gradient(135deg, #B91C2E 0%, #8A1422 100%)',
    featured: true,
    build: () =>
      makeDoc(
        'Fiesta de Duendes',
        { kind: 'gradient', color: '#B91C2E', color2: '#7D121F', angle: 140, texture: 'paper', textureOpacity: 0.2 },
        [
          garlandStroke([60, 70, 300, 130, 600, 75, 900, 130, 1140, 70]),
          shapeItem('rect', 'Tarjeta crema', 85, 150, 1030, 660, { fill: '#FAF7F0', cornerRadius: 28 }),
          svgItem('char_elf', 'Duende artesano', 145, 420, 215, 260, {
            animation: { ...createDefaultAnimation(), type: 'bounce', duration: 2, intensity: 0.8 },
          }),
          svgItem('char_reindeer', 'Reno nariz roja', 835, 430, 220, 245, {
            animation: { ...createDefaultAnimation(), type: 'swing', duration: 2.2, intensity: 0.6 },
          }),
          svgItem('char_santa', 'Papá Noel', 485, 395, 230, 275, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 2.6, intensity: 0.5 },
          }),
          svgItem('sweet_candy_cane', 'Bastón izquierdo', 135, 200, 85, 128, { rotation: -18 }),
          svgItem('sweet_gingerbread', 'Galleta derecha', 965, 215, 105, 125, { rotation: 14 }),
          textItem('¡FELIZ NAVIDAD!', 210, 195, 780, 96, {
            fontFamily: 'Fredoka',
            fontSize: 74,
            fill: '#B91C2E',
            curveRadius: 420,
          }),
          textItem('¡Que no falten las risas, los regalos y la magia!', 220, 710, 760, 56, {
            fontFamily: 'Caveat',
            fontSize: 42,
            fill: '#0E2F24',
          }),
        ],
        { snow: 0.3, confetti: 0.4, bokehLights: 0.25 }
      ),
  },
  {
    id: 'tpl_divertida_snowman',
    name: '¡A Jugar en la Nieve!',
    nameEu: 'Elurretan Jolastera!',
    nameEn: 'Snow Day Fun!',
    category: 'divertida',
    categoryLabel: 'Navidad divertida',
    accentColor: '#2A6F97',
    previewBg: 'linear-gradient(180deg, #1E4D7A 0%, #4A8AB8 100%)',
    build: () =>
      makeDoc(
        'A Jugar en la Nieve',
        { kind: 'gradient', color: '#1B4965', color2: '#5FA8D3', angle: 180, texture: 'none', textureOpacity: 0 },
        [
          shapeItem('rect', 'Colina nieve', -40, 620, 1280, 310, { fill: '#F4F9FD', cornerRadius: 120 }),
          svgItem('tree_classic_fir', 'Abeto izquierdo', 100, 390, 210, 260),
          svgItem('tree_classic_fir', 'Abeto derecho', 880, 410, 200, 240),
          svgItem('char_snowman', 'Muñeco alegre', 420, 385, 255, 305, {
            animation: { ...createDefaultAnimation(), type: 'bounce', duration: 2.4, intensity: 0.6 },
          }),
          svgItem('char_penguin_kawaii', 'Pingüino kawaii', 685, 470, 175, 200, {
            animation: { ...createDefaultAnimation(), type: 'swing', duration: 2.2, intensity: 0.5 },
          }),
          svgItem('gift_red_gold', 'Regalo', 270, 595, 130, 130),
          textItem('¡Felices Fiestas!', 200, 110, 800, 100, {
            fontFamily: 'Fredoka',
            fontSize: 80,
            fill: '#FFFFFF',
            strokeColor: '#13314A',
            strokeWidth: 4,
          }),
          textItem('Un abrazo helado lleno de calor', 260, 230, 680, 54, {
            fontFamily: 'Caveat',
            fontSize: 44,
            fill: '#FFF3C4',
          }),
        ],
        { snow: 0.85, bokehLights: 0.2 }
      ),
  },

  // 7-8. NAVIDAD NÓRDICA
  {
    id: 'tpl_nordica_bosque',
    name: 'Bosque Nórdico de Invierno',
    nameEu: 'Iparraldeko Neguko Basoa',
    nameEn: 'Nordic Winter Woods',
    category: 'nordica',
    categoryLabel: 'Navidad nórdica',
    accentColor: '#C44536',
    previewBg: 'linear-gradient(180deg, #F4EFE6 0%, #E6DDD0 100%)',
    featured: true,
    build: () =>
      makeDoc(
        'Bosque Nórdico',
        { kind: 'paper', color: '#F4EFE6', color2: '#E6DDD0', angle: 180, texture: 'nordic', textureOpacity: 0.35 },
        [
          svgItem('landscape_mountains', 'Picos nórdicos', 120, 380, 960, 320, {
            colorOverrides: { mountain: '#4B635E', shade: '#364A46', snow: '#FAF7F0' },
          }),
          svgItem('tree_nordic_gold', 'Abeto 1', 120, 445, 195, 235),
          svgItem('tree_nordic_gold', 'Abeto 2', 885, 445, 195, 235),
          svgItem('char_fox_nordic', 'Zorro nórdico', 475, 405, 230, 275, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 3.2, intensity: 0.35 },
          }),
          svgItem('animal_robin', 'Petirrojo', 715, 555, 135, 115, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 2.8, intensity: 0.3 },
          }),
          svgItem('snowflake_crystal', 'Copo 1', 120, 110, 95, 95, { colorOverrides: { primary: '#C44536' } }),
          svgItem('snowflake_crystal', 'Copo 2', 985, 110, 95, 95, { colorOverrides: { primary: '#C44536' } }),
          textItem('GOD JUL · FELIZ NAVIDAD', 180, 160, 840, 80, {
            fontFamily: 'Montserrat',
            fontSize: 44,
            letterSpacing: 6,
            fill: '#283D3B',
          }),
          textItem('Calidez y paz en los días de invierno', 260, 260, 680, 50, {
            fontFamily: 'Lora',
            fontSize: 28,
            fontStyle: 'italic',
            fill: '#C44536',
          }),
        ],
        { snow: 0.4 }
      ),
  },
  {
    id: 'tpl_nordica_corona',
    name: 'Corona Escandinava',
    nameEu: 'Eskandinaviar Koroa',
    nameEn: 'Scandinavian Wreath',
    category: 'nordica',
    categoryLabel: 'Navidad nórdica',
    accentColor: '#1E4D3B',
    previewBg: '#EFEAE0',
    build: () =>
      makeDoc(
        'Corona Escandinava',
        { kind: 'solid', color: '#EFEAE0', color2: '#EFEAE0', angle: 0, texture: 'linen', textureOpacity: 0.4 },
        [
          svgItem('wreath_holly', 'Corona central', 380, 140, 440, 440, {
            animation: { ...createDefaultAnimation(), type: 'pulse', duration: 4, intensity: 0.2 },
          }),
          textItem('Paz\ny Luz', 460, 285, 280, 140, {
            fontFamily: 'Fraunces',
            fontSize: 54,
            fill: '#183C2E',
          }),
          textItem(`FELICES FIESTAS · ${christmas}`, 250, 650, 700, 56, {
            fontFamily: 'Montserrat',
            fontSize: 28,
            letterSpacing: 6,
            fill: '#7A232B',
          }),
        ],
        { snow: 0.25 }
      ),
  },

  // 9-10. NAVIDAD VINTAGE
  {
    id: 'tpl_vintage_postal',
    name: 'Postal Correo Antiguo 1926',
    nameEu: 'Antzinako Posta Txartela',
    nameEn: 'Vintage Air Mail 1926',
    category: 'vintage',
    categoryLabel: 'Navidad vintage',
    accentColor: '#8C2F39',
    previewBg: '#EFE3CC',
    build: () =>
      makeDoc(
        'Postal Vintage',
        { kind: 'paper', color: '#EFE3CC', color2: '#DFCEAE', angle: 135, texture: 'paper', textureOpacity: 0.65 },
        [
          svgItem('frame_gold_deco', 'Marco sepia', 34, 34, 1132, 832, { colorOverrides: { primary: '#6E4A2E' } }),
          svgItem('stamp_gabon_post', 'Sello postal', 920, 82, 175, 175, { rotation: 8 }),
          svgItem('sleigh_gold', 'Trineo clásico', 120, 450, 420, 265),
          svgItem('bells_gold', 'Campanas', 690, 260, 220, 195, {
            animation: { ...createDefaultAnimation(), type: 'swing', duration: 2.5, intensity: 0.5 },
          }),
          textItem('Feliz Navidad', 120, 150, 740, 120, {
            fontFamily: 'Playfair Display',
            fontSize: 82,
            fontStyle: 'italic',
            fill: '#7A2029',
            align: 'left',
          }),
          textItem('Recuerdos que perduran toda la vida', 560, 560, 520, 70, {
            fontFamily: 'Lora',
            fontSize: 28,
            fontStyle: 'italic',
            fill: '#4A3525',
            align: 'left',
          }),
        ],
        { snow: 0.15, goldParticles: 0.2 }
      ),
  },
  {
    id: 'tpl_vintage_velas',
    name: 'Nochebuena a la Luz de Velas',
    nameEu: 'Gabon Gaua Kandelen Argitan',
    nameEn: 'Candlelight Christmas Eve',
    category: 'vintage',
    categoryLabel: 'Navidad vintage',
    accentColor: '#C9A24D',
    previewBg: '#2C1819',
    build: () =>
      makeDoc(
        'Luz de Velas',
        { kind: 'radial', color: '#4A2125', color2: '#1F0E10', angle: 180, texture: 'paper', textureOpacity: 0.3 },
        [
          svgItem('candle_warm', 'Vela izquierda', 220, 380, 190, 245, {
            animation: { ...createDefaultAnimation(), type: 'glow', duration: 2, intensity: 0.8 },
          }),
          svgItem('candle_warm', 'Vela derecha', 790, 380, 190, 245, {
            animation: { ...createDefaultAnimation(), type: 'glow', duration: 2.2, intensity: 0.8 },
          }),
          svgItem('bow_velvet', 'Lazo terciopelo', 495, 110, 210, 155),
          textItem('Noche de Paz', 250, 320, 700, 110, {
            fontFamily: 'Great Vibes',
            fontSize: 102,
            fill: '#F4D58D',
            textEffect: 'gold',
          }),
          textItem('Con nuestros mejores deseos en esta Navidad', 240, 680, 720, 56, {
            fontFamily: 'Lora',
            fontSize: 26,
            fill: '#F2E5D5',
          }),
        ],
        { bokehLights: 0.55, goldParticles: 0.35 }
      ),
  },

  // 11-12. NAVIDAD FAMILIAR
  {
    id: 'tpl_familiar_cabana',
    name: 'Hogar Dulce Hogar en Navidad',
    nameEu: 'Etxe Gozoa Gabonetan',
    nameEn: 'Home Sweet Christmas',
    category: 'familiar',
    categoryLabel: 'Navidad familiar',
    accentColor: '#1E5B42',
    previewBg: 'linear-gradient(160deg, #163042 0%, #244C5E 100%)',
    build: () =>
      makeDoc(
        'Hogar en Navidad',
        { kind: 'gradient', color: '#142B3B', color2: '#2B5368', angle: 170, texture: 'stars', textureOpacity: 0.35 },
        [
          shapeItem('rect', 'Nieve suelo', -20, 650, 1240, 270, { fill: '#F3F8FB', cornerRadius: 90 }),
          svgItem('house_snowy_cabin', 'Cabaña familiar', 390, 370, 420, 340),
          svgItem('tree_classic_fir', 'Árbol izquierdo', 150, 430, 210, 260),
          svgItem('char_snowman', 'Muñeco familiar', 840, 460, 190, 230),
          textItem('De nuestra familia a la vuestra', 160, 110, 880, 86, {
            fontFamily: 'Fraunces',
            fontSize: 56,
            fill: '#FAF7F0',
          }),
          textItem(`¡Feliz Navidad y próspero ${newYear}!`, 240, 215, 720, 54, {
            fontFamily: 'Caveat',
            fontSize: 48,
            fill: '#F5D07E',
          }),
        ],
        { snow: 0.55, smoke: 0.4 }
      ),
  },
  {
    id: 'tpl_familiar_regalos',
    name: 'Mañana de Regalos',
    nameEu: 'Oparien Goiza',
    nameEn: 'Gift Morning Together',
    category: 'familiar',
    categoryLabel: 'Navidad familiar',
    accentColor: '#B91C2E',
    previewBg: '#FAF5EE',
    build: () =>
      makeDoc(
        'Mañana de Regalos',
        { kind: 'solid', color: '#FAF5EE', color2: '#FAF5EE', angle: 0, texture: 'paper', textureOpacity: 0.3 },
        [
          garlandStroke([40, 80, 320, 140, 600, 85, 880, 140, 1160, 80]),
          svgItem('tree_classic_fir', 'Árbol familiar', 150, 220, 340, 410),
          svgItem('gift_red_gold', 'Regalo 1', 120, 580, 165, 165),
          svgItem('gift_fir_stripes', 'Regalo 2', 310, 595, 155, 155),
          textItem('El mejor regalo\nes estar juntos', 540, 270, 560, 160, {
            fontFamily: 'Fraunces',
            fontSize: 62,
            fill: '#0E2F24',
            align: 'left',
          }),
          textItem('Con todo el cariño de la familia', 540, 470, 540, 60, {
            fontFamily: 'Caveat',
            fontSize: 42,
            fill: '#B91C2E',
            align: 'left',
          }),
        ],
        { snow: 0.2, bokehLights: 0.2 }
      ),
  },

  // 13-14. ACUARELA
  {
    id: 'tpl_acuarela_abeto',
    name: 'Acuarela Bosque Suave',
    nameEu: 'Baso Leuneko Akuarela',
    nameEn: 'Soft Watercolor Pines',
    category: 'acuarela',
    categoryLabel: 'Acuarela',
    accentColor: '#3B6E5C',
    previewBg: 'linear-gradient(150deg, #F9F7F2 0%, #E8F0ED 100%)',
    build: () =>
      makeDoc(
        'Acuarela Bosque',
        { kind: 'gradient', color: '#FBF9F4', color2: '#E4EFEA', angle: 160, texture: 'paper', textureOpacity: 0.55 },
        [
          shapeItem('circle', 'Aguada azul', 410, 170, 380, 380, { fill: '#CFE2DC', opacity: 0.45 }),
          shapeItem('circle', 'Aguada oro', 520, 210, 260, 260, { fill: '#F3DFB1', opacity: 0.4 }),
          svgItem('tree_classic_fir', 'Pino acuarela', 370, 200, 240, 290, {
            opacity: 0.88,
            colorOverrides: { primary: '#3A725E', secondary: '#2A5948', snow: '#FFFFFF' },
          }),
          svgItem('char_angel_watercolor', 'Ángel en acuarela', 590, 210, 240, 295, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 3.4, intensity: 0.45 },
          }),
          textItem('Felices Fiestas', 220, 575, 760, 110, {
            fontFamily: 'Great Vibes',
            fontSize: 98,
            fill: '#244A3D',
          }),
          textItem('Paz, serenidad y luz', 340, 700, 520, 48, {
            fontFamily: 'Lora',
            fontSize: 24,
            fontStyle: 'italic',
            fill: '#5B736A',
          }),
        ],
        { snow: 0.3, goldParticles: 0.25 }
      ),
  },
  {
    id: 'tpl_acuarela_estrella',
    name: 'Acuarela Noche Invernal',
    nameEu: 'Neguko Gau Akuarela',
    nameEn: 'Winter Night Watercolor',
    category: 'acuarela',
    categoryLabel: 'Acuarela',
    accentColor: '#3A5A78',
    previewBg: 'linear-gradient(150deg, #E8EEF5 0%, #CBD8E6 100%)',
    build: () =>
      makeDoc(
        'Acuarela Nocturna',
        { kind: 'gradient', color: '#EDF2F7', color2: '#C7D6E6', angle: 155, texture: 'paper', textureOpacity: 0.6 },
        [
          shapeItem('circle', 'Luna acuarela', 440, 110, 320, 320, { fill: '#264663', opacity: 0.85 }),
          svgItem('star_bethlehem', 'Estrella', 550, 165, 100, 100),
          svgItem('landscape_mountains', 'Montañas', 340, 295, 520, 220, {
            colorOverrides: { mountain: '#335C7D', shade: '#1E3A52', snow: '#F8FAFC' },
          }),
          svgItem('char_olentzero_watercolor', 'Olentzero acuarela', 495, 245, 210, 265, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 3.2, intensity: 0.35 },
          }),
          textItem('Warm Winter Wishes', 200, 575, 800, 96, {
            fontFamily: 'Playfair Display',
            fontSize: 64,
            fontStyle: 'italic',
            fill: '#1E3A52',
          }),
        ],
        { snow: 0.45 }
      ),
  },

  // 15-16. MANUALIDADES
  {
    id: 'tpl_manualidades_fieltro',
    name: 'Recortes de Fieltro y Cartulina',
    nameEu: 'Feltro eta Kartoi Eskulana',
    nameEn: 'Felt & Paper Cutouts',
    category: 'manualidades',
    categoryLabel: 'Manualidades',
    accentColor: '#B91C2E',
    previewBg: '#DEC8A4',
    build: () =>
      makeDoc(
        'Taller Fieltro',
        { kind: 'craft', color: '#DEC8A4', color2: '#D0B488', angle: 135, texture: 'wood', textureOpacity: 0.45 },
        [
          shapeItem('rect', 'Cartulina crema', 110, 95, 980, 710, {
            fill: '#FAF5E8',
            cornerRadius: 16,
            craftMaterial: 'cardstock',
            shadow: { enabled: true, color: 'rgba(60,40,20,0.28)', blur: 20, offsetX: 6, offsetY: 10 },
          }),
          svgItem('craft_washi_tape', 'Cinta superior izq', 80, 70, 210, 52, { rotation: -24 }),
          svgItem('craft_washi_tape', 'Cinta superior der', 910, 74, 210, 52, {
            rotation: 22,
            colorOverrides: { primary: '#1E5B42', pattern: '#FAF3E0' },
          }),
          svgItem('char_nutcracker_craft', 'Cascanueces artesanal', 225, 195, 225, 280, {
            animation: { ...createDefaultAnimation(), type: 'swing', duration: 3, intensity: 0.35 },
          }),
          svgItem('craft_felt_heart', 'Corazón fieltro', 540, 220, 220, 205, {
            shadow: { enabled: true, color: 'rgba(0,0,0,0.2)', blur: 10, offsetX: 3, offsetY: 6 },
          }),
          svgItem('char_gingerbread_kawaii', 'Galleta kawaii', 790, 250, 190, 220, {
            animation: { ...createDefaultAnimation(), type: 'bounce', duration: 2.5, intensity: 0.45 },
          }),
          textItem('Hecho a mano con cariño', 220, 495, 760, 86, {
            fontFamily: 'Caveat',
            fontSize: 68,
            fill: '#1C3F30',
          }),
          textItem('FELIZ NAVIDAD · GABON ZORIONTSUAK', 240, 610, 720, 48, {
            fontFamily: 'Montserrat',
            fontSize: 22,
            letterSpacing: 3,
            fill: '#8C2F39',
          }),
        ],
        { snow: 0.1 }
      ),
  },
  {
    id: 'tpl_manualidades_collage',
    name: 'Scrapbook Navideño',
    nameEu: 'Gabonetako Scrapbooka',
    nameEn: 'Holiday Craft Scrapbook',
    category: 'manualidades',
    categoryLabel: 'Manualidades',
    accentColor: '#1E5B42',
    previewBg: '#274C3E',
    build: () =>
      makeDoc(
        'Scrapbook Navideño',
        { kind: 'craft', color: '#274C3E', color2: '#1B382C', angle: 135, texture: 'felt', textureOpacity: 0.55 },
        [
          shapeItem('rect', 'Etiqueta kraft', 220, 160, 760, 580, {
            fill: '#E5CFA8',
            cornerRadius: 20,
            craftMaterial: 'paper',
            rotation: -2,
          }),
          svgItem('craft_washi_tape', 'Washi central', 490, 128, 220, 54),
          svgItem('tree_classic_fir', 'Árbol recorte', 290, 260, 210, 255),
          svgItem('gift_red_gold', 'Regalo recorte', 710, 440, 165, 165),
          textItem('¡Feliz\nNavidad!', 540, 250, 380, 160, {
            fontFamily: 'Fredoka',
            fontSize: 64,
            fill: '#9E232A',
            align: 'left',
          }),
        ],
        { snow: 0.15 }
      ),
  },

  // 17-18. PIXEL ART
  {
    id: 'tpl_pixel_tree',
    name: 'Árbol Retro 8-Bit',
    nameEu: '8-Bit Izei Retroa',
    nameEn: '8-Bit Retro Pixel Tree',
    category: 'pixel',
    categoryLabel: 'Pixel art',
    accentColor: '#F4C44E',
    previewBg: '#0D1326',
    build: () =>
      makeDoc(
        'Árbol 8-Bit',
        { kind: 'solid', color: '#0D1326', color2: '#0D1326', angle: 0, texture: 'stars', textureOpacity: 0.45 },
        [
          ...buildPixelTreeItems(),
          textItem('MERRY PIXEL CHRISTMAS!', 140, 645, 920, 80, {
            fontFamily: 'Montserrat',
            fontSize: 48,
            fontWeight: '700',
            letterSpacing: 5,
            fill: '#F4C44E',
            textEffect: 'neon',
          }),
          textItem(`LEVEL ${christmas} UNLOCKED`, 300, 740, 600, 44, {
            fontFamily: 'Montserrat',
            fontSize: 22,
            letterSpacing: 6,
            fill: '#73C29F',
          }),
        ],
        { snow: 0.5, shootingStars: 0.35 }
      ),
  },
  {
    id: 'tpl_pixel_gift',
    name: 'Regalo Arcade Invernal',
    nameEu: 'Neguko Arcade Oparia',
    nameEn: 'Winter Arcade Gift',
    category: 'pixel',
    categoryLabel: 'Pixel art',
    accentColor: '#E63946',
    previewBg: '#19223B',
    build: () =>
      makeDoc(
        'Arcade Invernal',
        { kind: 'gradient', color: '#19223B', color2: '#0E1528', angle: 180, texture: 'none', textureOpacity: 0 },
        [
          shapeItem('rect', 'Caja base', 460, 280, 280, 260, { fill: '#D62839', cornerRadius: 0 }),
          shapeItem('rect', 'Cinta vertical', 570, 280, 60, 260, { fill: '#F4C44E', cornerRadius: 0 }),
          shapeItem('rect', 'Cinta horizontal', 460, 380, 280, 60, { fill: '#F4C44E', cornerRadius: 0 }),
          shapeItem('rect', 'Lazo izq', 500, 220, 70, 60, { fill: '#F4C44E', cornerRadius: 0 }),
          shapeItem('rect', 'Lazo der', 630, 220, 70, 60, { fill: '#F4C44E', cornerRadius: 0 }),
          textItem('ZORIONAK 8-BIT', 220, 610, 760, 76, {
            fontFamily: 'Montserrat',
            fontSize: 54,
            letterSpacing: 6,
            fill: '#FFFFFF',
          }),
        ],
        { snow: 0.45, confetti: 0.35 }
      ),
  },

  // 19-20. FANTASÍA
  {
    id: 'tpl_fantasia_aurora',
    name: 'Aurora Boreal Mágica',
    nameEu: 'Aurora Boreal Magikoa',
    nameEn: 'Magical Northern Lights',
    category: 'fantasia',
    categoryLabel: 'Fantasía',
    accentColor: '#5EEAD4',
    previewBg: 'linear-gradient(170deg, #071324 0%, #0F3D3E 55%, #16263A 100%)',
    featured: true,
    build: () =>
      makeDoc(
        'Aurora Boreal',
        { kind: 'gradient', color: '#071324', color2: '#122B3E', angle: 175, texture: 'stars', textureOpacity: 0.6 },
        [
          svgItem('landscape_mountains', 'Picos polares', 40, 440, 1120, 340, {
            colorOverrides: { mountain: '#132A3E', shade: '#0B1B2B', snow: '#D7F3F0' },
          }),
          svgItem('sleigh_gold', 'Trineo volador', 710, 175, 290, 180, {
            rotation: -12,
            animation: { ...createDefaultAnimation(), type: 'float', duration: 3.2, intensity: 0.9 },
          }),
          svgItem('star_bethlehem', 'Estrella polar', 220, 120, 110, 110, {
            animation: { ...createDefaultAnimation(), type: 'spin', duration: 8, intensity: 0.5 },
          }),
          textItem('Sortu Magia', 180, 320, 840, 125, {
            fontFamily: 'Great Vibes',
            fontSize: 112,
            fill: '#E6F9F5',
            textEffect: 'neon',
          }),
          textItem('Que tus sueños brillen bajo las estrellas', 240, 690, 720, 56, {
            fontFamily: 'Lora',
            fontSize: 28,
            fontStyle: 'italic',
            fill: '#CBEAE4',
          }),
        ],
        { aurora: 0.9, snow: 0.5, shootingStars: 0.65, magicDust: 0.6, nightMode: true }
      ),
  },
  {
    id: 'tpl_fantasia_constelacion',
    name: 'Constelación de Deseos',
    nameEu: 'Desioen Konstelazioa',
    nameEn: 'Constellation of Wishes',
    category: 'fantasia',
    categoryLabel: 'Fantasía',
    accentColor: '#DFC075',
    previewBg: '#0B1224',
    build: () =>
      makeDoc(
        'Constelación de Deseos',
        { kind: 'radial', color: '#1A2747', color2: '#080E1E', angle: 135, texture: 'stars', textureOpacity: 0.7 },
        [
          {
            id: tid('mag'),
            type: 'magic',
            name: 'Constelación mágica',
            brush: 'constellations',
            x: 0,
            y: 0,
            width: 1200,
            height: 900,
            rotation: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: 0.9,
            visible: true,
            locked: false,
            points: [140, 260, 340, 170, 560, 220, 780, 140, 1020, 240],
            color: '#DFC075',
            secondaryColor: '#FFFFFF',
            size: 16,
            density: 1,
            seed: 99,
            lightsOn: true,
            blinkSpeed: 1.2,
            animation: createDefaultAnimation(),
          },
          svgItem('star_classic_five', 'Estrella central', 525, 290, 150, 150, {
            animation: { ...createDefaultAnimation(), type: 'pulse', duration: 2.5, intensity: 0.8 },
          }),
          textItem('Pide un deseo esta Navidad', 180, 500, 840, 90, {
            fontFamily: 'Fraunces',
            fontSize: 58,
            fill: '#F7E7B8',
            textEffect: 'gold',
          }),
        ],
        { magicDust: 0.75, shootingStars: 0.55, goldParticles: 0.45 }
      ),
  },

  // 21-22. MINIMALISTA
  {
    id: 'tpl_minimal_linea',
    name: 'Editorial Blanco y Oro',
    nameEu: 'Zuri eta Urre Minimalista',
    nameEn: 'Editorial White & Gold',
    category: 'minimalista',
    categoryLabel: 'Minimalista',
    accentColor: '#C9A24D',
    previewBg: '#FAF8F4',
    build: () =>
      makeDoc(
        'Minimal Blanco y Oro',
        { kind: 'solid', color: '#FAF8F4', color2: '#FAF8F4', angle: 0, texture: 'paper', textureOpacity: 0.25 },
        [
          svgItem('tree_nordic_gold', 'Abeto minimal', 490, 145, 220, 265, {
            colorOverrides: { primary: '#142921', accent: '#C9A24D', trunk: '#8C6239' },
          }),
          textItem('Feliz Navidad', 240, 470, 720, 88, {
            fontFamily: 'Playfair Display',
            fontSize: 66,
            fill: '#142921',
          }),
          svgItem('elegant_divider', 'Línea dorada', 430, 580, 340, 45),
          textItem(String(christmas), 480, 650, 240, 44, {
            fontFamily: 'Montserrat',
            fontSize: 22,
            letterSpacing: 10,
            fill: '#8C7A52',
          }),
        ],
        { snow: 0.1, goldParticles: 0.15 }
      ),
  },
  {
    id: 'tpl_minimal_obsidian',
    name: 'Obsidiana & Estella',
    nameEu: 'Obsidiana eta Izarra',
    nameEn: 'Obsidian Star',
    category: 'minimalista',
    categoryLabel: 'Minimalista',
    accentColor: '#DFC075',
    previewBg: '#12151B',
    build: () =>
      makeDoc(
        'Obsidiana Minimal',
        { kind: 'solid', color: '#12151B', color2: '#12151B', angle: 0, texture: 'none', textureOpacity: 0 },
        [
          svgItem('star_bethlehem', 'Estrella solitaria', 535, 190, 130, 130, {
            animation: { ...createDefaultAnimation(), type: 'glow', duration: 2.8, intensity: 0.8 },
          }),
          textItem('Zorionak', 220, 385, 760, 110, {
            fontFamily: 'Fraunces',
            fontSize: 84,
            fill: '#F2EFE9',
            letterSpacing: 4,
          }),
          textItem('URTE BERRI ON · HAPPY NEW YEAR', 240, 535, 720, 42, {
            fontFamily: 'Montserrat',
            fontSize: 18,
            letterSpacing: 7,
            fill: '#C9A24D',
          }),
        ],
        { goldParticles: 0.35 }
      ),
  },

  // 23-24. FOTOGRÁFICA
  {
    id: 'tpl_foto_bola',
    name: 'Bola de Navidad con tu Foto',
    nameEu: 'Zure Argazkidun Bola',
    nameEn: 'Photo Inside Bauble',
    category: 'fotografica',
    categoryLabel: 'Fotográfica',
    accentColor: '#B91C2E',
    previewBg: 'linear-gradient(150deg, #0E2F24 0%, #1B4B39 100%)',
    featured: true,
    build: () =>
      makeDoc(
        'Postal Fotográfica Bola',
        { kind: 'gradient', color: '#0E2F24', color2: '#1D4F3C', angle: 150, texture: 'linen', textureOpacity: 0.25 },
        [
          svgItem('frame_gold_deco', 'Marco dorado', 38, 38, 1124, 824),
          shapeItem('circle', 'Espacio para tu foto (añade en Fotos)', 165, 225, 390, 390, {
            photoSlot: 'circle',
            fill: '#FAF5E8',
            stroke: '#DFC075',
            strokeWidth: 10,
          }),
          svgItem('bow_velvet', 'Lazo de la bola', 285, 140, 150, 110),
          textItem('¡Feliz\nNavidad!', 625, 250, 460, 180, {
            fontFamily: 'Great Vibes',
            fontSize: 96,
            fill: '#DFC075',
            textEffect: 'gold',
            align: 'left',
          }),
          textItem('Nuestros mejores momentos del año, compartidos contigo.', 630, 465, 440, 120, {
            fontFamily: 'Lora',
            fontSize: 26,
            fill: '#F2EFE9',
            align: 'left',
            lineHeight: 1.5,
          }),
        ],
        { snow: 0.35, bokehLights: 0.4, goldParticles: 0.25 }
      ),
  },
  {
    id: 'tpl_foto_duende',
    name: 'Conviértete en Duende',
    nameEu: 'Bihurtu Iratxo!',
    nameEn: 'Be an Elf Photo Card',
    category: 'fotografica',
    categoryLabel: 'Fotográfica',
    accentColor: '#19543E',
    previewBg: '#FAF5EB',
    build: () =>
      makeDoc(
        'Foto Duende Divertido',
        { kind: 'paper', color: '#FAF5EB', color2: '#EFE6D5', angle: 145, texture: 'paper', textureOpacity: 0.4 },
        [
          garlandStroke([50, 75, 350, 130, 600, 80, 850, 130, 1150, 75]),
          svgItem('char_face_elf_frame', 'Duende porta-foto', 430, 210, 340, 410),
          svgItem('gift_red_gold', 'Regalo izq', 175, 470, 170, 170),
          svgItem('gift_fir_stripes', 'Regalo der', 855, 470, 170, 170),
          textItem('¡Hola desde el taller de Navidad!', 180, 665, 840, 84, {
            fontFamily: 'Fredoka',
            fontSize: 54,
            fill: '#B91C2E',
          }),
        ],
        { snow: 0.25, confetti: 0.3 }
      ),
  },

  // 25-26. BELÉN Y REYES MAGOS
  {
    id: 'tpl_belen_portal',
    name: 'Portal de Belén bajo la Estrella',
    nameEu: 'Belengo Jaiotza Izarraren Azpian',
    nameEn: 'Nativity Scene Under the Star',
    category: 'belen',
    categoryLabel: 'Belén y Reyes',
    accentColor: '#DFC075',
    previewBg: 'linear-gradient(170deg, #091326 0%, #1B2A4A 60%, #4A321F 100%)',
    featured: true,
    build: () =>
      makeDoc(
        'Portal de Belén',
        { kind: 'gradient', color: '#091326', color2: '#1D2F52', angle: 170, texture: 'stars', textureOpacity: 0.65 },
        [
          svgItem('frame_starlight_arch', 'Arco estrellado dorado', 24, 24, 1152, 852),
          svgItem('elem_comet_star', 'Estrella fugaz de Oriente', 430, 96, 340, 140, {
            animation: { ...createDefaultAnimation(), type: 'glow', duration: 2.8, intensity: 0.85 },
          }),
          svgItem('elem_belen_stable', 'Portal de Belén', 265, 210, 670, 460),
          svgItem('char_belen_ox_donkey', 'La Mula y el Buey', 115, 455, 285, 220, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 4.2, intensity: 0.2 },
          }),
          svgItem('char_nativity_holy_family', 'Sagrada Familia', 440, 338, 320, 345, {
            animation: { ...createDefaultAnimation(), type: 'glow', duration: 3.4, intensity: 0.45 },
          }),
          svgItem('char_belen_shepherd', 'Pastorcillo con ovejita', 825, 412, 235, 265, {
            animation: { ...createDefaultAnimation(), type: 'swing', duration: 3.6, intensity: 0.25 },
          }),
          textItem('Paz y Amor en Belén', 200, 686, 800, 82, {
            fontFamily: 'Great Vibes',
            fontSize: 74,
            fill: '#F7E3A8',
            textEffect: 'gold',
          }),
          textItem('FELIZ NAVIDAD · GABON ZORIONTSUAK', 250, 768, 700, 36, {
            fontFamily: 'Montserrat',
            fontSize: 18,
            letterSpacing: 5,
            fill: '#E8D5A7',
          }),
        ],
        { goldParticles: 0.55, shootingStars: 0.45, bokehLights: 0.35 }
      ),
  },
  {
    id: 'tpl_reyes_magos',
    name: 'Noche de los Reyes Magos',
    nameEu: 'Errege Magoen Gaua',
    nameEn: 'Night of the Three Wise Men',
    category: 'belen',
    categoryLabel: 'Belén y Reyes',
    accentColor: '#DFC075',
    previewBg: 'linear-gradient(160deg, #0D1838 0%, #2B244D 55%, #5E3C24 100%)',
    featured: true,
    build: () =>
      makeDoc(
        'Noche de Reyes Magos',
        { kind: 'gradient', color: '#0D1838', color2: '#3B2848', angle: 165, texture: 'stars', textureOpacity: 0.7 },
        [
          svgItem('frame_gold_deco', 'Marco dorado gala', 30, 30, 1140, 840),
          svgItem('elem_comet_star', 'Estrella guía de Oriente', 420, 62, 410, 165, {
            animation: { ...createDefaultAnimation(), type: 'glow', duration: 2.6, intensity: 0.9 },
          }),
          svgItem('char_belen_camel', 'Camello real engalanado', 85, 430, 240, 240, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 3.6, intensity: 0.3 },
          }),
          svgItem('char_king_melchor', 'Rey Melchor', 275, 315, 250, 345, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 3.8, intensity: 0.25 },
          }),
          svgItem('char_king_gaspar', 'Rey Gaspar', 515, 305, 250, 355, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 3.4, intensity: 0.25 },
          }),
          svgItem('char_king_baltasar', 'Rey Baltasar', 755, 315, 250, 345, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 4.0, intensity: 0.25 },
          }),
          textItem('¡Ya vienen los Reyes Magos!', 160, 680, 880, 86, {
            fontFamily: 'Fraunces',
            fontSize: 58,
            fill: '#F7E7B8',
            textEffect: 'gold',
          }),
          textItem('Que traigan ilusión, magia y alegría a tu hogar', 220, 775, 760, 44, {
            fontFamily: 'Lora',
            fontSize: 25,
            fontStyle: 'italic',
            fill: '#EADCC0',
          }),
        ],
        { goldParticles: 0.65, shootingStars: 0.55, magicDust: 0.45 }
      ),
  },

  // 27. CABAÑA MÁGICA DELUXE
  {
    id: 'tpl_cabana_nevada_deluxe',
    name: 'Cabaña Mágica en el Bosque',
    nameEu: 'Basoko Txabola Magikoa',
    nameEn: 'Magical Forest Cabin',
    category: 'familiar',
    categoryLabel: 'Navidad familiar',
    accentColor: '#DFC075',
    previewBg: 'linear-gradient(160deg, #0B1D30 0%, #1C4058 55%, #16362A 100%)',
    featured: true,
    build: () =>
      makeDoc(
        'Cabaña Mágica en el Bosque',
        { kind: 'gradient', color: '#0B1D30', color2: '#1C4058', angle: 165, texture: 'stars', textureOpacity: 0.55 },
        [
          svgItem('frame_winter_frost', 'Marco escarcha invernal', 24, 24, 1152, 852),
          shapeItem('rect', 'Colina nevada', 0, 620, 1200, 280, { fill: '#E8F2F8', cornerRadius: 0 }),
          svgItem('elem_cozy_cabin_deluxe', 'Cabaña nevada ilustrada', 390, 290, 430, 430),
          svgItem('elem_christmas_tree_deluxe', 'Abeto de gala', 100, 340, 285, 390, {
            animation: { ...createDefaultAnimation(), type: 'sparkleTwinkle', duration: 3.2, intensity: 0.65 },
          }),
          svgItem('char_santa', 'Papá Noel', 855, 425, 215, 290, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 3.4, intensity: 0.3 },
          }),
          svgItem('elem_comet_star', 'Estrella fugaz', 430, 56, 340, 130, {
            animation: { ...createDefaultAnimation(), type: 'glow', duration: 2.8, intensity: 0.85 },
          }),
          textItem('¡Feliz Navidad!', 160, 145, 880, 96, {
            fontFamily: 'Great Vibes',
            fontSize: 92,
            fill: '#F9E3A6',
            textEffect: 'gold',
          }),
          textItem('Calor, luz y hogar en cada abrazo de invierno', 200, 765, 800, 46, {
            fontFamily: 'Lora',
            fontSize: 26,
            fontStyle: 'italic',
            fill: '#132A38',
          }),
        ],
        { snow: 0.68, bokehLights: 0.35, smoke: 0.45 }
      ),
  },

  // 28. GRAN ABETO DE GALA
  {
    id: 'tpl_abeto_gala_real',
    name: 'Gran Abeto de Gala',
    nameEu: 'Gala Izei Handia',
    nameEn: 'Grand Gala Spruce',
    category: 'elegante',
    categoryLabel: 'Navidad elegante',
    accentColor: '#DFC075',
    previewBg: 'radial-gradient(circle at 50% 35%, #164434 0%, #091E17 100%)',
    featured: true,
    build: () =>
      makeDoc(
        'Gran Abeto de Gala',
        { kind: 'radial', color: '#184A39', color2: '#081C15', angle: 135, texture: 'linen', textureOpacity: 0.32 },
        [
          svgItem('frame_gold_deco', 'Marco dorado gala', 32, 32, 1136, 836),
          svgItem('elem_christmas_tree_deluxe', 'Abeto de gala ilustrado', 120, 170, 430, 580, {
            animation: { ...createDefaultAnimation(), type: 'sparkleTwinkle', duration: 3.4, intensity: 0.55 },
          }),
          svgItem('acc_wax_seal_gold', 'Sello de lacre dorado', 840, 155, 115, 115),
          textItem('Felices Fiestas', 540, 295, 560, 110, {
            fontFamily: 'Cormorant Garamond',
            fontSize: 82,
            fill: '#F6E2AE',
            textEffect: 'gold',
            align: 'left',
          }),
          svgItem('elegant_divider', 'Filigrana dorada', 545, 420, 340, 36),
          textItem('Que la elegancia, la calma y la alegría\nacompañen cada día del nuevo año.', 545, 478, 540, 120, {
            fontFamily: 'Lora',
            fontSize: 24,
            fontStyle: 'italic',
            fill: '#E7EFEA',
            align: 'left',
            lineHeight: 1.45,
          }),
          textItem(`CON TODO NUESTRO CARIÑO · ${christmas}`, 545, 650, 500, 34, {
            fontFamily: 'Montserrat',
            fontSize: 15,
            letterSpacing: 4,
            fill: '#DFC075',
            align: 'left',
          }),
        ],
        { goldParticles: 0.55, bokehLights: 0.45 }
      ),
  },

  // 29. FIESTA DE TXAPELA Y GABONAK
  {
    id: 'tpl_fiesta_txapela',
    name: 'Gabon Festa Euskal Herrian',
    nameEu: 'Gabon Festa Euskal Herrian',
    nameEn: 'Basque Festive Celebration',
    category: 'vasca',
    categoryLabel: 'Navidad vasca',
    accentColor: '#B91C2E',
    previewBg: 'linear-gradient(145deg, #FAF3E3 0%, #EFE0C4 100%)',
    build: () =>
      makeDoc(
        'Gabon Festa Euskal Herrian',
        { kind: 'paper', color: '#FAF3E3', color2: '#EFE0C4', angle: 145, texture: 'paper', textureOpacity: 0.42 },
        [
          svgItem('frame_holly_garland', 'Marco de acebo', 24, 24, 1152, 852),
          svgItem('acc_txapela_vasca', 'Txapela vasca festiva', 505, 86, 190, 145, {
            rotation: -7,
            animation: { ...createDefaultAnimation(), type: 'swing', duration: 3.0, intensity: 0.55 },
          }),
          textItem('Gabon Zoriontsuak!', 160, 238, 880, 96, {
            fontFamily: 'Fraunces',
            fontSize: 72,
            fill: '#0E2F24',
          }),
          textItem('Olentzero, Mari Domingi eta familia osoaren partez', 200, 338, 800, 44, {
            fontFamily: 'Lora',
            fontSize: 24,
            fontStyle: 'italic',
            fill: '#8E1A26',
          }),
          svgItem('char_olentzero_watercolor', 'Olentzero acuarela', 150, 420, 270, 345),
          svgItem('char_baserri', 'Baserri nevado', 440, 465, 320, 275),
          svgItem('char_mari_domingi', 'Mari Domingi', 790, 430, 250, 330),
        ],
        { goldParticles: 0.3 }
      ),
  },

  // 30. DULCE PORTAL DE BELÉN
  {
    id: 'tpl_portal_estrellado',
    name: 'Dulce Portal de Belén',
    nameEu: 'Belengo Jaiotza Gozoa',
    nameEn: 'Starlit Nativity Scene',
    category: 'belen',
    categoryLabel: 'Belén y Reyes',
    accentColor: '#E5B869',
    previewBg: 'linear-gradient(170deg, #0D1B3E 0%, #243360 65%, #3D2B24 100%)',
    build: () =>
      makeDoc(
        'Dulce Portal de Belén',
        { kind: 'gradient', color: '#0D1B3E', color2: '#2B3A67', angle: 175, texture: 'stars', textureOpacity: 0.72 },
        [
          svgItem('frame_starlight_arch', 'Arco estrellado', 28, 28, 1144, 844),
          svgItem('elem_comet_star', 'Estrella de Belén', 420, 56, 360, 145, {
            animation: { ...createDefaultAnimation(), type: 'glow', duration: 2.5, intensity: 0.9 },
          }),
          svgItem('elem_belen_stable', 'Portal de Belén', 320, 240, 560, 400),
          svgItem('char_nativity_holy_family', 'Sagrada Familia', 440, 335, 320, 305),
          svgItem('char_belen_ox_donkey', 'Buey y mula', 155, 455, 220, 195),
          svgItem('char_belen_shepherd', 'Pastorcito', 820, 410, 200, 245),
          svgItem('char_angel_watercolor', 'Ángel anunciador', 840, 145, 195, 215, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 3.4, intensity: 0.5 },
          }),
          textItem('Noche de Paz y Amor', 180, 680, 840, 86, {
            fontFamily: 'Alex Brush',
            fontSize: 82,
            fill: '#F7E1A3',
            textEffect: 'gold',
          }),
          textItem('Que la estrella de Belén ilumine vuestro hogar', 220, 775, 760, 40, {
            fontFamily: 'Lora',
            fontSize: 23,
            fontStyle: 'italic',
            fill: '#EFE4CC',
          }),
        ],
        { goldParticles: 0.5, shootingStars: 0.4 }
      ),
  },

  // 31. CORONA REAL DE REYES MAGOS
  {
    id: 'tpl_cabalgata_estrella',
    name: 'Carta Mágica a los Reyes',
    nameEu: 'Errege Magoei Gutuna',
    nameEn: 'Royal Three Kings Letter',
    category: 'belen',
    categoryLabel: 'Belén y Reyes',
    accentColor: '#C9A24D',
    previewBg: 'linear-gradient(155deg, #6E1325 0%, #3E0B18 100%)',
    build: () =>
      makeDoc(
        'Carta Mágica a los Reyes',
        { kind: 'radial', color: '#83192D', color2: '#3B0915', angle: 135, texture: 'linen', textureOpacity: 0.35 },
        [
          svgItem('frame_gold_deco', 'Marco real', 28, 28, 1144, 844),
          svgItem('acc_golden_crown', 'Corona real de Reyes', 495, 68, 210, 175, {
            animation: { ...createDefaultAnimation(), type: 'sparkleTwinkle', duration: 2.8, intensity: 0.7 },
          }),
          textItem('Queridos Reyes Magos', 150, 250, 900, 96, {
            fontFamily: 'Dancing Script',
            fontSize: 82,
            fill: '#F9E4AC',
            textEffect: 'gold',
          }),
          svgItem('char_king_melchor', 'Rey Melchor', 175, 370, 240, 325),
          svgItem('char_king_gaspar', 'Rey Gaspar', 480, 360, 240, 335),
          svgItem('char_king_baltasar', 'Rey Baltasar', 785, 370, 240, 325),
          textItem('¡Este año hemos soñado con mucha magia y alegría!', 170, 735, 860, 48, {
            fontFamily: 'Patrick Hand',
            fontSize: 30,
            fill: '#FAF2E1',
          }),
        ],
        { goldParticles: 0.65, magicDust: 0.45 }
      ),
  },

  // 32. NAVIDAD KAWAII DULCE
  {
    id: 'tpl_navidad_kawaii_dulce',
    name: 'Dulce Navidad Kawaii',
    nameEu: 'Gabon Kawaii Gozoa',
    nameEn: 'Sweet Kawaii Christmas',
    category: 'divertida',
    categoryLabel: 'Navidad divertida',
    accentColor: '#E14A58',
    previewBg: 'linear-gradient(135deg, #DDF6EA 0%, #FDE8EC 100%)',
    featured: true,
    build: () =>
      makeDoc(
        'Dulce Navidad Kawaii',
        { kind: 'gradient', color: '#DDF6EA', color2: '#FDE8EC', angle: 135, texture: 'paper', textureOpacity: 0.25 },
        [
          svgItem('frame_candy_striped', 'Marco caramelo', 24, 24, 1152, 852),
          textItem('¡Dulce Navidad!', 160, 96, 880, 110, {
            fontFamily: 'Pacifico',
            fontSize: 84,
            fill: '#C92A3E',
          }),
          svgItem('char_penguin_kawaii', 'Pingüino kawaii', 160, 300, 265, 290, {
            animation: { ...createDefaultAnimation(), type: 'bounce', duration: 2.2, intensity: 0.55 },
          }),
          svgItem('char_gingerbread_kawaii', 'Galleta de jengibre kawaii', 470, 285, 260, 305, {
            animation: { ...createDefaultAnimation(), type: 'swing', duration: 2.4, intensity: 0.65 },
          }),
          svgItem('elem_hot_cocoa', 'Chocolate caliente', 790, 345, 235, 235, {
            animation: { ...createDefaultAnimation(), type: 'heartbeat', duration: 2.4, intensity: 0.5 },
          }),
          svgItem('sweet_candy_cane', 'Bastón de caramelo', 110, 620, 120, 145, { rotation: -18 }),
          svgItem('sweet_candy_cane', 'Bastón de caramelo 2', 975, 620, 120, 145, { rotation: 18 }),
          textItem('Abrazos de chocolate caliente y galletas recién horneadas', 220, 680, 760, 64, {
            fontFamily: 'Baloo 2',
            fontSize: 28,
            fill: '#1E4A3B',
          }),
        ],
        { confetti: 0.45, snow: 0.35 }
      ),
  },

  // 33. AVENTURA CÓMIC EN LA NIEVE
  {
    id: 'tpl_aventura_cartoon',
    name: '¡Aventura de Reno y Papá Noel!',
    nameEu: 'Elur-oreinaren Abentura!',
    nameEn: 'Santa & Reindeer Comic Fun',
    category: 'divertida',
    categoryLabel: 'Navidad divertida',
    accentColor: '#D62839',
    previewBg: 'linear-gradient(180deg, #8AD2F9 0%, #E4F5FF 100%)',
    build: () =>
      makeDoc(
        '¡Aventura de Reno y Papá Noel!',
        { kind: 'gradient', color: '#8AD2F9', color2: '#E4F5FF', angle: 180, texture: 'paper', textureOpacity: 0.2 },
        [
          shapeItem('rect', 'Suelo nevado', 0, 645, 1200, 255, { fill: '#FFFFFF', cornerRadius: 0 }),
          svgItem('acc_ribbon_banner', 'Cinta festiva', 220, 56, 760, 145),
          textItem('¡HO, HO, HO! ¡FELIZ NAVIDAD!', 240, 88, 720, 76, {
            fontFamily: 'Chewy',
            fontSize: 54,
            fill: '#FFF7E0',
          }),
          svgItem('char_santa_cartoon', 'Papá Noel cartoon', 135, 305, 290, 360, {
            animation: { ...createDefaultAnimation(), type: 'bounce', duration: 2.0, intensity: 0.6 },
          }),
          svgItem('char_reindeer_comic', 'Reno divertido', 465, 325, 270, 340, {
            animation: { ...createDefaultAnimation(), type: 'swing', duration: 2.2, intensity: 0.7 },
          }),
          svgItem('char_polar_bear_cartoon', 'Oso polar cartoon', 785, 325, 275, 340, {
            animation: { ...createDefaultAnimation(), type: 'bounce', duration: 2.4, intensity: 0.5 },
          }),
          svgItem('elem_christmas_train', 'Tren de Navidad', 360, 695, 480, 165, {
            animation: { ...createDefaultAnimation(), type: 'slide', duration: 3.5, intensity: 0.45 },
          }),
        ],
        { snow: 0.55, confetti: 0.35 }
      ),
  },

  // 34. INVITACIÓN CENA DE NOCHEBUENA
  {
    id: 'tpl_invitacion_cena_nochebuena',
    name: 'Invitación Cena de Nochebuena',
    nameEu: 'Gabon-gaueko Afarirako Gonbidapena',
    nameEn: 'Christmas Eve Dinner Invite',
    category: 'elegante',
    categoryLabel: 'Navidad elegante',
    accentColor: '#C9A24D',
    previewBg: 'linear-gradient(155deg, #FAF6EE 0%, #EFE5D1 100%)',
    build: () =>
      makeDoc(
        'Invitación Cena de Nochebuena',
        { kind: 'paper', color: '#FAF6EE', color2: '#EFE5D1', angle: 145, texture: 'linen', textureOpacity: 0.45 },
        [
          svgItem('frame_gold_deco', 'Marco editorial', 34, 34, 1132, 832),
          svgItem('wreath_holly', 'Corona de acebo', 500, 74, 200, 200),
          textItem('ESTÁIS INVITADOS A NUESTRA', 220, 290, 760, 34, {
            fontFamily: 'Montserrat',
            fontSize: 17,
            letterSpacing: 5,
            fill: '#8E1C28',
          }),
          textItem('Cena de Nochebuena', 140, 336, 920, 116, {
            fontFamily: 'Sacramento',
            fontSize: 98,
            fill: '#0E2F24',
          }),
          svgItem('elegant_divider', 'Separador dorado', 420, 466, 360, 34),
          textItem('24 DE DICIEMBRE · 21:00 H', 240, 522, 720, 46, {
            fontFamily: 'Cormorant Garamond',
            fontSize: 34,
            letterSpacing: 3,
            fill: '#0E2F24',
          }),
          textItem('En casa de la familia · Música, turrón y brindis junto al árbol', 200, 588, 800, 46, {
            fontFamily: 'Lora',
            fontSize: 23,
            fontStyle: 'italic',
            fill: '#4C5953',
          }),
          svgItem('candle_warm', 'Vela izquierda', 135, 620, 125, 165),
          svgItem('candle_warm', 'Vela derecha', 940, 620, 125, 165),
          svgItem('acc_wax_seal_gold', 'Sello dorado', 548, 675, 104, 104),
        ],
        { goldParticles: 0.25 }
      ),
  },

  // 35. BRINDIS AÑO NUEVO CHAMPÁN
  {
    id: 'tpl_feliz_ano_champan',
    name: `Brindis de Año Nuevo ${newYear}`,
    nameEu: `Urte Berri On ${newYear}`,
    nameEn: `Champagne New Year ${newYear}`,
    category: 'minimalista',
    categoryLabel: 'Minimalista',
    accentColor: '#DFC075',
    previewBg: 'radial-gradient(circle at 50% 40%, #232A36 0%, #0E1218 100%)',
    featured: true,
    build: () =>
      makeDoc(
        `Brindis de Año Nuevo ${newYear}`,
        { kind: 'radial', color: '#242C38', color2: '#0D1016', angle: 135, texture: 'stars', textureOpacity: 0.45 },
        [
          svgItem('frame_gold_deco', 'Marco champán', 36, 36, 1128, 828),
          textItem('FELIZ AÑO NUEVO', 180, 175, 840, 46, {
            fontFamily: 'Montserrat',
            fontSize: 24,
            letterSpacing: 10,
            fill: '#DFC075',
          }),
          textItem(String(newYear), 180, 240, 840, 210, {
            fontFamily: 'Bodoni Moda',
            fontSize: 185,
            fill: '#F9E7B4',
            textEffect: 'gold',
            animation: { ...createDefaultAnimation(), type: 'popIn', duration: 1.4, intensity: 0.8 },
          }),
          svgItem('elegant_divider', 'Línea dorada', 390, 490, 420, 38),
          textItem('Por nuevos comienzos, salud y momentos inolvidables', 180, 560, 840, 58, {
            fontFamily: 'Cormorant Garamond',
            fontSize: 36,
            fontStyle: 'italic',
            fill: '#EFECE6',
          }),
          svgItem('star_bethlehem', 'Destello superior', 555, 86, 90, 90, {
            animation: { ...createDefaultAnimation(), type: 'sparkleTwinkle', duration: 2.2, intensity: 0.9 },
          }),
          svgItem('acc_wax_seal_gold', `Sello ${newYear}`, 545, 675, 110, 110),
        ],
        { goldParticles: 0.72, bokehLights: 0.55 }
      ),
  },

  // 36. RECUERDO FAMILIAR POLAROID
  {
    id: 'tpl_postal_polaroid_familia',
    name: 'Recuerdo Familiar Polaroid',
    nameEu: 'Familiako Oroitzapen Polaroid',
    nameEn: 'Family Polaroid Keepsake',
    category: 'fotografica',
    categoryLabel: 'Fotográfica',
    accentColor: '#B91C2E',
    previewBg: 'linear-gradient(135deg, #D9C09A 0%, #B89668 100%)',
    build: () =>
      makeDoc(
        'Recuerdo Familiar Polaroid',
        { kind: 'craft', color: '#D8BE96', color2: '#B9986A', angle: 135, texture: 'wood', textureOpacity: 0.45 },
        [
          svgItem('frame_fairylights_border', 'Borde luces cálidas', 20, 20, 1160, 860),
          shapeItem('rect', 'Marco foto Polaroid 1', 120, 165, 380, 445, {
            fill: '#FFFFFF',
            stroke: '#E5DCCB',
            strokeWidth: 3,
            cornerRadius: 8,
            rotation: -4,
          }),
          shapeItem('rect', 'Espacio foto 1', 148, 195, 324, 315, {
            photoSlot: 'none',
            fill: '#E6ECE9',
            cornerRadius: 4,
            rotation: -4,
          }),
          shapeItem('rect', 'Marco foto Polaroid 2', 520, 175, 380, 445, {
            fill: '#FFFFFF',
            stroke: '#E5DCCB',
            strokeWidth: 3,
            cornerRadius: 8,
            rotation: 3,
          }),
          shapeItem('rect', 'Espacio foto 2', 548, 205, 324, 315, {
            photoSlot: 'none',
            fill: '#E8E2DA',
            cornerRadius: 4,
            rotation: 3,
          }),
          svgItem('acc_reindeer_antlers', 'Diadema de reno', 210, 88, 185, 130, { rotation: -6 }),
          svgItem('acc_santa_hat_deluxe', 'Gorro Papá Noel', 625, 92, 175, 145, { rotation: 8 }),
          svgItem('elem_christmas_tree_deluxe', 'Abeto lateral', 895, 290, 245, 340),
          textItem('Nuestros mejores momentos de Navidad', 120, 690, 960, 82, {
            fontFamily: 'Caveat',
            fontSize: 64,
            fill: '#1E2D24',
          }),
        ],
        { bokehLights: 0.35 }
      ),
  },

  // 37. ACUARELA DE PAZ INVERNAL
  {
    id: 'tpl_acuarela_bosque_paz',
    name: 'Acuarela de Paz Invernal',
    nameEu: 'Neguko Bakearen Akuarela',
    nameEn: 'Winter Peace Watercolor',
    category: 'acuarela',
    categoryLabel: 'Acuarela',
    accentColor: '#2B5B6C',
    previewBg: 'linear-gradient(160deg, #EAF4F8 0%, #D1E5EE 100%)',
    build: () =>
      makeDoc(
        'Acuarela de Paz Invernal',
        { kind: 'gradient', color: '#EFF6F9', color2: '#CFE2EB', angle: 165, texture: 'paper', textureOpacity: 0.5 },
        [
          svgItem('frame_winter_frost', 'Marco invernal', 24, 24, 1152, 852),
          svgItem('landscape_mountains', 'Montañas nevadas', 60, 420, 1080, 320, { opacity: 0.45 }),
          svgItem('elem_cozy_cabin_deluxe', 'Cabaña en la nieve', 640, 355, 370, 370),
          svgItem('char_angel_watercolor', 'Ángel de acuarela', 175, 315, 275, 320, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 3.6, intensity: 0.45 },
          }),
          svgItem('animal_robin', 'Petirrojo invernal', 475, 535, 130, 120),
          textItem('Paz y Luz en Navidad', 150, 112, 900, 105, {
            fontFamily: 'Parisienne',
            fontSize: 88,
            fill: '#183C4C',
          }),
          textItem('Deséandote serenidad y belleza en cada instante', 200, 748, 800, 46, {
            fontFamily: 'Lora',
            fontSize: 24,
            fontStyle: 'italic',
            fill: '#234A59',
          }),
        ],
        { snow: 0.5, frost: 0.35 }
      ),
  },

  // 38. CORREO AÉREO POLO NORTE (VINTAGE)
  {
    id: 'tpl_postal_sello_vintage',
    name: 'Correo Aéreo del Polo Norte',
    nameEu: 'Ipar Poloko Posta',
    nameEn: 'North Pole Vintage Air Mail',
    category: 'vintage',
    categoryLabel: 'Navidad vintage',
    accentColor: '#9E2A2B',
    previewBg: 'linear-gradient(145deg, #F0E1C2 0%, #D9C196 100%)',
    build: () =>
      makeDoc(
        'Correo Aéreo del Polo Norte',
        { kind: 'paper', color: '#F1E2C4', color2: '#D8BF92', angle: 140, texture: 'linen', textureOpacity: 0.48 },
        [
          svgItem('frame_vintage_stamp', 'Marco postal vintage', 24, 24, 1152, 852),
          svgItem('stamp_gabon_post', 'Sello postal', 920, 82, 165, 165, { rotation: 6 }),
          svgItem('acc_santa_hat_deluxe', 'Gorro de Papá Noel', 110, 95, 175, 150, { rotation: -12 }),
          textItem('POSTAL DEL POLO NORTE', 265, 115, 650, 56, {
            fontFamily: 'Abril Fatface',
            fontSize: 44,
            fill: '#8E1C28',
            letterSpacing: 3,
          }),
          svgItem('sleigh_gold', 'Trineo dorado', 165, 290, 440, 260, {
            animation: { ...createDefaultAnimation(), type: 'sleighFly', duration: 3.4, intensity: 0.45 },
          }),
          svgItem('elem_lantern_vintage', 'Farol vintage', 725, 320, 170, 225),
          svgItem('elem_gift_stack', 'Pila de regalos', 890, 395, 195, 185),
          textItem('¡Enviado con todo cariño desde el taller de Navidad!', 130, 650, 940, 74, {
            fontFamily: 'Dancing Script',
            fontSize: 54,
            fill: '#1D3229',
          }),
          textItem('ENTREGA URGENTE · 25 DE DICIEMBRE', 260, 750, 680, 34, {
            fontFamily: 'Montserrat',
            fontSize: 16,
            letterSpacing: 5,
            fill: '#7A5432',
          }),
        ],
        { goldParticles: 0.25 }
      ),
  },

  // 39. CUENTO BAJO LA AURORA POLAR
  {
    id: 'tpl_cuento_fantasia_aurora',
    name: 'Cuento bajo la Aurora Polar',
    nameEu: 'Aurora Polarraren Ipuina',
    nameEn: 'Aurora Borealis Tale',
    category: 'fantasia',
    categoryLabel: 'Fantasía',
    accentColor: '#36C9A5',
    previewBg: 'linear-gradient(155deg, #091E33 0%, #105A5A 55%, #1A2F4B 100%)',
    build: () =>
      makeDoc(
        'Cuento bajo la Aurora Polar',
        { kind: 'gradient', color: '#091E33', color2: '#13605D', angle: 155, texture: 'stars', textureOpacity: 0.65 },
        [
          svgItem('frame_starlight_arch', 'Arco de estrellas', 26, 26, 1148, 848),
          svgItem('elem_snowglobe_mini', 'Bola de nieve mágica', 445, 295, 310, 345, {
            animation: { ...createDefaultAnimation(), type: 'float', duration: 3.5, intensity: 0.4 },
          }),
          svgItem('char_fox_nordic', 'Zorro polar', 155, 455, 235, 250),
          svgItem('char_reindeer', 'Reno de cuento', 815, 395, 240, 305),
          textItem('Donde Vive la Magia', 160, 108, 880, 98, {
            fontFamily: 'Yeseva One',
            fontSize: 72,
            fill: '#EAFBF6',
            textEffect: 'neon',
          }),
          textItem('Que las luces del invierno cumplan todos tus deseos', 180, 720, 840, 48, {
            fontFamily: 'Quicksand',
            fontSize: 26,
            fill: '#D5F5EC',
          }),
        ],
        { aurora: 0.85, snow: 0.55, magicDust: 0.5 }
      ),
  },

  // 40. HOGAR NÓRDICO JUNTO A LA CHIMENEA
  {
    id: 'tpl_hogar_chimenea_nordica',
    name: 'Chimenea Nórdica y Chocolate',
    nameEu: 'Tximinia eta Txokolatea',
    nameEn: 'Cozy Nordic Fireplace',
    category: 'nordica',
    categoryLabel: 'Navidad nórdica',
    accentColor: '#C44536',
    previewBg: 'linear-gradient(150deg, #1E3D34 0%, #2F5D4E 100%)',
    build: () =>
      makeDoc(
        'Chimenea Nórdica y Chocolate',
        { kind: 'gradient', color: '#1E3D34', color2: '#2F5D4E', angle: 150, texture: 'nordic', textureOpacity: 0.35 },
        [
          svgItem('frame_nordic_knit', 'Marco punto nórdico', 24, 24, 1152, 852),
          garlandStroke([120, 125, 360, 165, 600, 130, 840, 165, 1080, 125], { size: 15 }),
          svgItem('elem_fireplace_cozy', 'Chimenea encendida', 350, 330, 500, 385),
          svgItem('elem_stocking_fireplace', 'Calcetín navideño', 210, 455, 130, 175, { rotation: -8 }),
          svgItem('elem_hot_cocoa', 'Taza de chocolate', 865, 485, 170, 170),
          svgItem('elem_mittens_nordic', 'Manoplas nórdicas', 865, 295, 150, 150, { rotation: 10 }),
          textItem('¡Feliz y Cálida Navidad!', 160, 195, 880, 88, {
            fontFamily: 'Lobster',
            fontSize: 68,
            fill: '#FAF2E0',
          }),
          textItem('Hogar, fuego encendido y momentos para recordar', 200, 748, 800, 46, {
            fontFamily: 'Quicksand',
            fontSize: 25,
            fill: '#E6D6B3',
          }),
        ],
        { bokehLights: 0.5, goldParticles: 0.35 }
      ),
  },
];

export function getTemplateById(id: string): TemplateDefinition | undefined {
  return TEMPLATES_CATALOG.find((t) => t.id === id);
}

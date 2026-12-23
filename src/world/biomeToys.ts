import type { AppLanguage } from '../types/world';

export interface FractionStoneDef {
  id: string;
  label: string;
  value: number;
  x: number;
  z: number;
  freq: number;
}

export const KU_FRACTION_STONES: FractionStoneDef[] = [
  { id: 'f_1_4', label: '1/4', value: 0.25, x: -6.8, z: 6.4, freq: 329.63 },
  { id: 'f_1_2', label: '1/2', value: 0.5, x: -4.6, z: 1.8, freq: 392.0 },
  { id: 'f_3_4', label: '3/4', value: 0.75, x: -6.6, z: -7.2, freq: 440.0 },
  { id: 'f_1', label: '1', value: 1.0, x: 0.0, z: -5.8, freq: 523.25 },
  { id: 'f_3_2', label: '3/2', value: 1.5, x: 6.4, z: -7.4, freq: 659.25 },
];

export interface WindUpdraftDef {
  id: string;
  x: number;
  z: number;
  orbY: number;
}

export const NATURA_WIND_UPDRAFTS: WindUpdraftDef[] = [
  { id: 'updraft_sw', x: -6.8, z: 6.2, orbY: 3.35 },
  { id: 'updraft_se', x: 7.2, z: 6.4, orbY: 3.35 },
  { id: 'updraft_nw', x: -7.0, z: -7.8, orbY: 3.35 },
];

export interface ConstellationDef {
  id: string;
  padX: number;
  padZ: number;
  color: string;
  freq: number;
  /** 3D star coordinates high in the Zientzia observatory sky dome */
  stars: [number, number, number][];
  /** Pairs of indices connecting stars into a luminous constellation wireframe */
  edges: [number, number][];
  name: Record<AppLanguage, string>;
  fact: Record<AppLanguage, string>;
}

export const ZIENTZIA_CONSTELLATIONS: ConstellationDef[] = [
  {
    id: 'ursa',
    padX: -4.8,
    padZ: 2.0,
    color: '#38bdf8',
    freq: 392.0,
    stars: [
      [-26, 28, -22],
      [-22, 29.5, -20],
      [-18, 28.5, -18],
      [-15, 26.5, -16],
      [-12, 25.2, -19],
      [-11, 28.0, -22],
      [-15.5, 29.2, -21],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
    name: { es: 'Osa Mayor', eu: 'Hartz Handia', en: 'Ursa Major' },
    fact: {
      es: 'Sus dos estrellas del borde apuntan directamente a la Estrella Polar (Norte).',
      eu: 'Bere ertzeko bi izarrek Iparrizarra (Iparraldea) zuzenean seinalatzen dute.',
      en: 'Its two outer bowl stars point straight to Polaris, the North Star.',
    },
  },
  {
    id: 'orion',
    padX: -4.4,
    padZ: -5.2,
    color: '#a78bfa',
    freq: 440.0,
    stars: [
      [-8, 33, -34],
      [-2, 32, -35],
      [-6.2, 27.5, -34],
      [-5.0, 27.2, -34.2],
      [-3.8, 26.9, -34.4],
      [-8.5, 22.2, -33.5],
      [-1.5, 22.8, -34.5],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 4],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 6],
      [5, 6],
    ],
    name: { es: 'Orión', eu: 'Orion (Ehiztaria)', en: 'Orion' },
    fact: {
      es: 'Su famoso cinturón de tres estrellas brilla en el cielo de invierno vasco.',
      eu: 'Bere hiru izarreko gerrikoa distiratsu ikusten da neguko euskal zeruan.',
      en: 'Its famous three-star belt shines brightly across winter skies.',
    },
  },
  {
    id: 'cassiopeia',
    padX: 4.4,
    padZ: -5.2,
    color: '#fbbf24',
    freq: 523.25,
    stars: [
      [14, 28, -28],
      [17.5, 24.5, -26],
      [21, 27.5, -24],
      [24.5, 24.8, -22],
      [28, 28.8, -20],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
    name: { es: 'Casiopea', eu: 'Kasiopea', en: 'Cassiopeia' },
    fact: {
      es: 'Forma una «W» brillante visible todo el año en el hemisferio norte.',
      eu: '«W» itxura distiratsua du, urte osoan ikusgai ipar hemisferioan.',
      en: 'Forms a bright “W” visible all year round in the northern sky.',
    },
  },
  {
    id: 'cygnus',
    padX: 0.0,
    padZ: 6.6,
    color: '#34d399',
    freq: 587.33,
    stars: [
      [0, 34, 24],
      [0, 30.5, 20],
      [0, 26, 15],
      [-5.5, 29.5, 21],
      [5.5, 29.5, 21],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
    ],
    name: { es: 'El Cisne', eu: 'Beltxarga', en: 'Cygnus' },
    fact: {
      es: 'Su estrella Deneb vuela justo sobre la Vía Láctea en las noches de verano.',
      eu: 'Bere Deneb izarrak Esne Bidearen gainean egiten du hegan udako gauetan.',
      en: 'Its bright star Deneb soars straight along the summer Milky Way.',
    },
  },
];

export interface HistoriaEraDef {
  id: string;
  x: number;
  z: number;
  angle: number;
  color: string;
  freq: number;
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  sunColor: string;
  name: Record<AppLanguage, string>;
  hint: Record<AppLanguage, string>;
}

export const HISTORIA_ERAS: HistoriaEraDef[] = [
  {
    id: 'prehistoria',
    x: -5.2,
    z: 4.4,
    angle: Math.atan2(-5.2, 4.4),
    color: '#f97316',
    freq: 293.66,
    skyTop: '#2a161d',
    skyMid: '#9a3412',
    skyHorizon: '#fdba74',
    sunColor: '#ff9d5c',
    name: { es: 'Prehistoria', eu: 'Historiaurrea', en: 'Prehistory' },
    hint: {
      es: 'Dólmenes megalíticos, fuego y pinturas rupestres de Santimamiñe y Ekain.',
      eu: 'Trikuharriak, sua eta Santimamiñe zein Ekaingo labar-pinturak.',
      en: 'Megalithic dolmens, fire, and Basque cave art like Ekain & Santimamiñe.',
    },
  },
  {
    id: 'antiguedad',
    x: -5.4,
    z: -3.4,
    angle: Math.atan2(-5.4, -3.4),
    color: '#eab308',
    freq: 349.23,
    skyTop: '#1e3a5f',
    skyMid: '#d97706',
    skyHorizon: '#fef08a',
    sunColor: '#fde047',
    name: { es: 'Edad Antigua', eu: 'Antzinaroa', en: 'Antiquity' },
    hint: {
      es: 'Pirámides, escritura, bibliotecas de Alejandría y astronomía de Hipatia.',
      eu: 'Piramideak, idazkera, Alexandriako liburutegia eta Hipatiaren astronomia.',
      en: 'Pyramids, writing, the Library of Alexandria, and Hypatia’s astronomy.',
    },
  },
  {
    id: 'clasica',
    x: 0.0,
    z: -6.2,
    angle: Math.atan2(0.0, -6.2),
    color: '#38bdf8',
    freq: 392.0,
    skyTop: '#0f4c81',
    skyMid: '#38bdf8',
    skyHorizon: '#e0f2fe',
    sunColor: '#fffbeb',
    name: { es: 'Mundo Clásico', eu: 'Mundu Klasikoa', en: 'Classical Age' },
    hint: {
      es: 'Acueductos romanos, puentes de arco y filosofía en el Mediterráneo.',
      eu: 'Erromatar akueduktuak, harrizko zubiak eta filosofia klasikoa.',
      en: 'Roman aqueducts, stone arches, and Mediterranean science & engineering.',
    },
  },
  {
    id: 'media',
    x: 5.6,
    z: -3.4,
    angle: Math.atan2(5.6, -3.4),
    color: '#a855f7',
    freq: 440.0,
    skyTop: '#1e1b4b',
    skyMid: '#581c87',
    skyHorizon: '#f59e0b',
    sunColor: '#fcd34d',
    name: { es: 'Edad Media', eu: 'Erdi Aroa', en: 'Middle Ages' },
    hint: {
      es: 'Torres medievales, villas marineras vascas y los primeros relojes mecánicos.',
      eu: 'Erdi Aroko dorreak, euskal hiribilduak eta lehen erloju mekanikoak.',
      en: 'Medieval keeps, Basque coastal towns, and the first mechanical clocks.',
    },
  },
  {
    id: 'futuro',
    x: 5.8,
    z: 6.2,
    angle: Math.atan2(5.8, 6.2),
    color: '#22d3ee',
    freq: 523.25,
    skyTop: '#061a2e',
    skyMid: '#0e7490',
    skyHorizon: '#a7f3d0',
    sunColor: '#67e8f9',
    name: { es: 'Renacimiento y Futuro', eu: 'Pizkundea eta Etorkizuna', en: 'Renaissance & Future' },
    hint: {
      es: 'Esferas armilares, imprenta, energía limpia y exploración del mañana.',
      eu: 'Esfera armilarrak, inprenta, energia garbia eta biharko esplorazioa.',
      en: 'Armillary spheres, printing presses, clean energy, and tomorrow’s discoveries.',
    },
  },
];

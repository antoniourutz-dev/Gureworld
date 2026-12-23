import { AcademyId, DifficultyLevel } from '../types/world';

export interface KuBridgeStage {
  id: number;
  difficulty: DifficultyLevel;
  title: string;
  prompt: string;
  conceptTag: string;
  targetSpanMeters: number;
  operationHint: string;
  requiredPieces: number;
  availablePieces: { id: string; length: number; label: string; material: string }[];
  explanationSuccess: string;
  studyTakeaway: string;
}

export interface DoinuNoteDef {
  id: string;
  label: string;
  euskeraLabel: string;
  freq: number;
  isSharp?: boolean;
  keyHint?: string;
}

export interface DoinuSequenceStage {
  id: number;
  difficulty: DifficultyLevel;
  title: string;
  conceptTag: string;
  hint: string;
  sequence: string[];
  studyTakeaway: string;
}

export interface BiraSentenceStage {
  id: number;
  difficulty: DifficultyLevel;
  spanishMeaning: string;
  conceptTag: string;
  grammarTip: string;
  correctOrder: string[];
  scrambled: string[];
  glossary: Record<string, string>;
}

export interface ZientziaEnergyStage {
  id: number;
  difficulty: DifficultyLevel;
  title: string;
  weatherLabel: string;
  weatherDescription: string;
  targetKw: number;
  maxBudgetUnits: number;
  windOutputPerUnit: number;
  solarOutputPerUnit: number;
  hydroOutputPerUnit: number;
  hint: string;
  scientificExplanation: string;
  gridBalanceLesson: string;
  realWorldFact: string;
  explanationSuccess: string;
  studyTakeaway: string;
}

export const KU_BRIDGE_STAGES: KuBridgeStage[] = [
  // BÁSICO (8–10 años)
  {
    id: 1,
    difficulty: 'basico',
    title: 'Tramo 1 · Suma de vigas',
    conceptTag: 'Suma mental exacta',
    prompt: 'Cubre un vano de exactamente 14 metros combinando 2 vigas de madera laminada.',
    targetSpanMeters: 14,
    operationHint: 'Prueba: 6 + 8 = 14. Descompón 14 en dos longitudes disponibles.',
    requiredPieces: 2,
    availablePieces: [
      { id: 'p5', length: 5, label: '5 m', material: 'Roble' },
      { id: 'p6', length: 6, label: '6 m', material: 'Haya' },
      { id: 'p8', length: 8, label: '8 m', material: 'Roble' },
      { id: 'p10', length: 10, label: '10 m', material: 'Acero' },
    ],
    explanationSuccess: '¡Exacto! 6 m + 8 m = 14 m. El primer tramo queda firmemente apoyado.',
    studyTakeaway: 'Descomponer un número en parejas que sumen el objetivo acelera el cálculo mental.',
  },
  {
    id: 2,
    difficulty: 'basico',
    title: 'Tramo 2 · Multiplicación estructural',
    conceptTag: 'Multiplicación y simetría',
    prompt: 'El arco central mide 24 metros. Coloca 3 paneles estructurales cuya suma alcance 24 m.',
    targetSpanMeters: 24,
    operationHint: '¿Qué número multiplicado por 3 da 24? (24 ÷ 3 = 8).',
    requiredPieces: 3,
    availablePieces: [
      { id: 'q4', length: 4, label: '4 m', material: 'Cristal' },
      { id: 'q8a', length: 8, label: '8 m', material: 'Viga Azul' },
      { id: 'q8b', length: 8, label: '8 m', material: 'Viga Azul' },
      { id: 'q8c', length: 8, label: '8 m', material: 'Viga Azul' },
      { id: 'q10', length: 10, label: '10 m', material: 'Acero' },
    ],
    explanationSuccess: '¡Magnífico! 3 × 8 m = 24 m. Los tramos iguales reparten el peso por igual.',
    studyTakeaway: 'Multiplicar es sumar el mismo valor varias veces: 8 + 8 + 8 = 3 × 8 = 24.',
  },
  {
    id: 3,
    difficulty: 'basico',
    title: 'Tramo 3 · Precisión final',
    conceptTag: 'Suma y resta combinada',
    prompt: 'Faltan 18 metros exactos para cerrar el puente. Selecciona 3 piezas que sumen 18 m.',
    targetSpanMeters: 18,
    operationHint: 'Si colocas 8 m, te quedan 18 − 8 = 10 m por repartir en 2 piezas (por ejemplo 3 + 7).',
    requiredPieces: 3,
    availablePieces: [
      { id: 'r3', length: 3, label: '3 m', material: 'Tirante' },
      { id: 'r5', length: 5, label: '5 m', material: 'Roble' },
      { id: 'r7', length: 7, label: '7 m', material: 'Viga Azul' },
      { id: 'r8', length: 8, label: '8 m', material: 'Acero' },
      { id: 'r9', length: 9, label: '9 m', material: 'Roble' },
    ],
    explanationSuccess: '¡Puente completado! Has logrado 18 metros exactos con cálculo limpio.',
    studyTakeaway: 'Restar una pieza elegida al total te dice al instante cuánto te falta.',
  },
  // AVANZADO (11–13 años)
  {
    id: 4,
    difficulty: 'avanzado',
    title: 'Reto 1 · Medias longitudes (Decimales)',
    conceptTag: 'Números decimales',
    prompt: 'Este viaducto exige 12.5 metros exactos usando 3 vigas de precisión decimal.',
    targetSpanMeters: 12.5,
    operationHint: 'Recuerda que 0.5 + 0.5 = 1 entero. Si necesitas acabar en .5, usa una cantidad impar de piezas con .5.',
    requiredPieces: 3,
    availablePieces: [
      { id: 'd25', length: 2.5, label: '2.5 m', material: 'Titanio' },
      { id: 'd35', length: 3.5, label: '3.5 m', material: 'Viga Azul' },
      { id: 'd40', length: 4.0, label: '4.0 m', material: 'Roble' },
      { id: 'd50', length: 5.0, label: '5.0 m', material: 'Acero' },
      { id: 'd65', length: 6.5, label: '6.5 m', material: 'Cristal' },
    ],
    explanationSuccess: '¡Precisión milimétrica! Has sumado decimales exactos para llegar a 12.5 m.',
    studyTakeaway: 'Al sumar decimales, alinea la parte entera y los décimos: 2.5 + 3.5 + 6.5 = 12.5.',
  },
  {
    id: 5,
    difficulty: 'avanzado',
    title: 'Reto 2 · Perímetro de la plataforma',
    conceptTag: 'Cálculo de perímetro',
    prompt: 'Debes formar el borde de un tramo de 36 metros usando exactamente 4 vigas.',
    targetSpanMeters: 36,
    operationHint: 'Piensa en parejas de vigas iguales (como un rectángulo: 2 lados largos + 2 cortos, o 4 × 9).',
    requiredPieces: 4,
    availablePieces: [
      { id: 'a6', length: 6, label: '6 m', material: 'Roble' },
      { id: 'a7', length: 7, label: '7 m', material: 'Haya' },
      { id: 'a9a', length: 9, label: '9 m', material: 'Viga Azul' },
      { id: 'a9b', length: 9, label: '9 m', material: 'Viga Azul' },
      { id: 'a11', length: 11, label: '11 m', material: 'Acero' },
      { id: 'a12', length: 12, label: '12 m', material: 'Titanio' },
    ],
    explanationSuccess: '¡Excelente! Has completado exactamente los 36 metros del perímetro estructural.',
    studyTakeaway: 'El perímetro es la suma de todos los lados que rodean una figura o estructura.',
  },
  {
    id: 6,
    difficulty: 'avanzado',
    title: 'Reto 3 · Ecuación del arco maestro',
    conceptTag: 'Incógnita y suma avanzada',
    prompt: 'El arco soporta 27.5 metros con 3 módulos. Encuentra la combinación exacta.',
    targetSpanMeters: 27.5,
    operationHint: 'Si eliges 12.5 m, solo te faltan 15 m repartidos en 2 vigas enteras.',
    requiredPieces: 3,
    availablePieces: [
      { id: 'm6', length: 6, label: '6 m', material: 'Roble' },
      { id: 'm75', length: 7.5, label: '7.5 m', material: 'Cristal' },
      { id: 'm9', length: 9, label: '9 m', material: 'Viga Azul' },
      { id: 'm11', length: 11, label: '11 m', material: 'Acero' },
      { id: 'm125', length: 12.5, label: '12.5 m', material: 'Titanio' },
    ],
    explanationSuccess: '¡Ingeniería de maestro! 12.5 + 9 + 6 = 27.5 m exactos.',
    studyTakeaway: 'Resolver una incógnita (27.5 − 12.5 = 15) convierte un problema complejo en dos pasos sencillos.',
  },
];

export const DOINU_PIANO_NOTES: DoinuNoteDef[] = [
  { id: 'C4', label: 'Do', euskeraLabel: 'Do', freq: 261.63, keyHint: 'A' },
  { id: 'C#4', label: 'Do#', euskeraLabel: 'Do#', freq: 277.18, isSharp: true, keyHint: 'W' },
  { id: 'D4', label: 'Re', euskeraLabel: 'Re', freq: 293.66, keyHint: 'S' },
  { id: 'D#4', label: 'Re#', euskeraLabel: 'Re#', freq: 311.13, isSharp: true, keyHint: 'E' },
  { id: 'E4', label: 'Mi', euskeraLabel: 'Mi', freq: 329.63, keyHint: 'D' },
  { id: 'F4', label: 'Fa', euskeraLabel: 'Fa', freq: 349.23, keyHint: 'F' },
  { id: 'F#4', label: 'Fa#', euskeraLabel: 'Fa#', freq: 369.99, isSharp: true, keyHint: 'T' },
  { id: 'G4', label: 'Sol', euskeraLabel: 'Sol', freq: 392.0, keyHint: 'G' },
  { id: 'G#4', label: 'Sol#', euskeraLabel: 'Sol#', freq: 415.3, isSharp: true, keyHint: 'Y' },
  { id: 'A4', label: 'La', euskeraLabel: 'La', freq: 440.0, keyHint: 'H' },
  { id: 'A#4', label: 'La#', euskeraLabel: 'La#', freq: 466.16, isSharp: true, keyHint: 'U' },
  { id: 'B4', label: 'Si', euskeraLabel: 'Si', freq: 493.88, keyHint: 'J' },
  { id: 'C5', label: 'Do5', euskeraLabel: 'Do5', freq: 523.25, keyHint: 'K' },
];

export const DOINU_SEQUENCE_STAGES: DoinuSequenceStage[] = [
  {
    id: 1,
    difficulty: 'basico',
    title: 'Motivo 1 · Tríada de Do Mayor',
    conceptTag: 'Acorde mayor',
    hint: 'Salta una tecla blanca cada vez: Do · Mi · Sol.',
    sequence: ['C4', 'E4', 'G4'],
    studyTakeaway: 'Un acorde mayor suena alegre porque combina la 1.ª, 3.ª y 5.ª nota de la escala.',
  },
  {
    id: 2,
    difficulty: 'basico',
    title: 'Motivo 2 · Brisa del Valle',
    conceptTag: 'Movimiento ascendente y regreso',
    hint: 'Empieza en Re, sube con Fa y La, y descansa en Sol.',
    sequence: ['D4', 'F4', 'A4', 'G4'],
    studyTakeaway: 'Las melodías suelen subir para crear tensión y bajar un grado para dar sensación de calma.',
  },
  {
    id: 3,
    difficulty: 'basico',
    title: 'Motivo 3 · Eco de Doinu',
    conceptTag: 'Escala pentatónica',
    hint: 'Cinco notas luminosas que culminan en el Do agudo (Do5).',
    sequence: ['C4', 'E4', 'G4', 'A4', 'C5'],
    studyTakeaway: 'La escala pentatónica (5 notas) se usa en músicas tradicionales de todo el mundo porque siempre suena armónica.',
  },
  {
    id: 4,
    difficulty: 'avanzado',
    title: 'Reto 1 · Danza de Zortziko',
    conceptTag: 'Intervalos con salto',
    hint: 'Observa el salto entre Sol y Do5, y la bajada escalonada.',
    sequence: ['G4', 'A4', 'C5', 'B4', 'G4'],
    studyTakeaway: 'Combinar saltos amplios con pasos vecinos (Do5 → Si) da carácter expresivo a las melodías vascas.',
  },
  {
    id: 5,
    difficulty: 'avanzado',
    title: 'Reto 2 · Armonía con Sostenido',
    conceptTag: 'Alteraciones (Fa#)',
    hint: 'Incluye la tecla negra Fa# para darle brillo de Sol Mayor.',
    sequence: ['D4', 'F#4', 'A4', 'G4', 'B4', 'C5'],
    studyTakeaway: 'El sostenido (#) sube una nota medio tono, permitiendo construir escalas como Sol Mayor o Re Mayor.',
  },
];

export const BIRA_SENTENCE_STAGES: BiraSentenceStage[] = [
  // BÁSICO
  {
    id: 1,
    difficulty: 'basico',
    spanishMeaning: 'Hola, yo estoy en IkasiGune.',
    conceptTag: 'Orden del verbo al final',
    grammarTip: 'En euskera el verbo ("nago") suele colocarse al final de la oración.',
    correctOrder: ['Kaixo,', 'ni', 'IkasiGunen', 'nago.'],
    scrambled: ['nago.', 'IkasiGunen', 'Kaixo,', 'ni'],
    glossary: {
      'Kaixo,': 'Hola',
      ni: 'yo',
      IkasiGunen: 'en IkasiGune (-n = en)',
      'nago.': 'estoy (verbo egon)',
    },
  },
  {
    id: 2,
    difficulty: 'basico',
    spanishMeaning: 'Kimu es mi amigo verde.',
    conceptTag: 'Adjetivo detrás del nombre',
    grammarTip: 'El adjetivo ("berdea") va detrás de "lagun" (amigo), y "da" cierra la frase.',
    correctOrder: ['Kimu', 'nire', 'lagun', 'berdea', 'da.'],
    scrambled: ['berdea', 'Kimu', 'da.', 'lagun', 'nire'],
    glossary: {
      Kimu: 'Kimu',
      nire: 'mi / mío',
      lagun: 'amigo / amiga',
      berdea: 'el/la verde',
      'da.': 'es (verbo izan)',
    },
  },
  {
    id: 3,
    difficulty: 'basico',
    spanishMeaning: 'Nosotros aprendemos música en Doinu.',
    conceptTag: 'Estructura SOV (Sujeto + Lugar + Objeto + Verbo)',
    grammarTip: 'Empieza por "Guk" (nosotros), sigue el lugar ("Doinun"), el objeto ("musika") y al final el verbo.',
    correctOrder: ['Guk', 'Doinun', 'musika', 'ikasten dugu.'],
    scrambled: ['musika', 'ikasten dugu.', 'Guk', 'Doinun'],
    glossary: {
      Guk: 'nosotros/as (con verbo transitivo)',
      Doinun: 'en Doinu',
      musika: 'música',
      'ikasten dugu.': 'aprendemos',
    },
  },
  {
    id: 4,
    difficulty: 'basico',
    spanishMeaning: '¡Me gustan las montañas verdes!',
    conceptTag: 'Expresar gustos (gustatu)',
    grammarTip: '"Mendi berdeak" (las montañas verdes) precede a "gustatzen zaizkit".',
    correctOrder: ['Mendi', 'berdeak', 'gustatzen', 'zaizkit!'],
    scrambled: ['gustatzen', 'zaizkit!', 'berdeak', 'Mendi'],
    glossary: {
      Mendi: 'montaña / monte',
      berdeak: 'verdes (plural -ak)',
      gustatzen: 'gustando',
      'zaizkit!': 'me (en plural)',
    },
  },
  // AVANZADO
  {
    id: 5,
    difficulty: 'avanzado',
    spanishMeaning: 'Hoy construyo un puente en la academia Ku.',
    conceptTag: 'Tiempo + Lugar + Objeto + Verbo',
    grammarTip: '"Gaur" (hoy) abre la frase; "eraikitzen dut" (construyo) la cierra.',
    correctOrder: ['Gaur', 'Ku akademian', 'zubi bat', 'eraikitzen dut.'],
    scrambled: ['zubi bat', 'eraikitzen dut.', 'Gaur', 'Ku akademian'],
    glossary: {
      Gaur: 'hoy',
      'Ku akademian': 'en la academia Ku',
      'zubi bat': 'un puente',
      'eraikitzen dut.': 'construyo',
    },
  },
  {
    id: 6,
    difficulty: 'avanzado',
    spanishMeaning: 'El viento y el sol producen energía limpia.',
    conceptTag: 'Sujeto compuesto + Ergativo (-k)',
    grammarTip: '"Haizeak eta eguzkiak" (el viento y el sol) realizan la acción de producir ("sortzen dute").',
    correctOrder: ['Haizeak', 'eta eguzkiak', 'energia garbia', 'sortzen dute.'],
    scrambled: ['energia garbia', 'Haizeak', 'sortzen dute.', 'eta eguzkiak'],
    glossary: {
      Haizeak: 'el viento (sujeto agente)',
      'eta eguzkiak': 'y el sol',
      'energia garbia': 'energía limpia',
      'sortzen dute.': 'producen',
    },
  },
  {
    id: 7,
    difficulty: 'avanzado',
    spanishMeaning: 'Mañana iremos juntos al estadio Arena.',
    conceptTag: 'Futuro (-ko) y destino (-ra)',
    grammarTip: 'La terminación "-ra" indica dirección ("Arenara" = al Arena), y "joango gara" es futuro.',
    correctOrder: ['Bihar', 'elkarrekin', 'Arenara', 'joango gara.'],
    scrambled: ['joango gara.', 'Bihar', 'Arenara', 'elkarrekin'],
    glossary: {
      Bihar: 'mañana',
      elkarrekin: 'juntos / juntas',
      Arenara: 'al Arena (-ra = hacia)',
      'joango gara.': 'iremos',
    },
  },
];

export const ZIENTZIA_ENERGY_STAGES: ZientziaEnergyStage[] = [
  {
    id: 1,
    difficulty: 'basico',
    title: 'Misión 1 · Mañana Soleada',
    weatherLabel: 'Sol radiante · Brisa suave',
    weatherDescription: 'Los paneles solares rinden al máximo (20 kW cada uno) y los molinos dan 10 kW.',
    targetKw: 100,
    maxBudgetUnits: 6,
    windOutputPerUnit: 10,
    solarOutputPerUnit: 20,
    hydroOutputPerUnit: 15,
    hint: 'Con 4 paneles solares ya obtienes 80 kW; añade 2 molinos o busca otra combinación exacta de 100 kW.',
    scientificExplanation:
      'Al no haber nubes, los rayos del sol llegan directos a las placas fotovoltaicas y cada panel rinde 20 kW. Como la brisa es suave, los aerogeneradores giran despacio (10 kW), mientras el río mantiene su corriente constante (15 kW).',
    gridBalanceLesson:
      'En una red eléctrica real la energía producida debe igualar a la que consumen las escuelas y casas: si falta potencia hay apagón y si sobra demasiada la red se sobrecarga.',
    realWorldFact:
      'Un kilovatio (1 kW) equivale a 1.000 vatios: con los 100 kW de esta misión podrías mantener encendidas unas 10.000 bombillas LED de bajo consumo a la vez.',
    explanationSuccess: '¡Red equilibrada! Has generado 100 kW limpios aprovechando el sol de la mañana.',
    studyTakeaway: 'La energía solar fotovoltaica transforma la luz del sol en electricidad sin emitir humo ni CO₂.',
  },
  {
    id: 2,
    difficulty: 'basico',
    title: 'Misión 2 · Viento del Cantábrico',
    weatherLabel: 'Cielo nublado · Viento fuerte',
    weatherDescription: 'El viento mueve los aerogeneradores a 25 kW cada uno, mientras el sol solo aporta 5 kW.',
    targetKw: 115,
    maxBudgetUnits: 6,
    windOutputPerUnit: 25,
    solarOutputPerUnit: 5,
    hydroOutputPerUnit: 20,
    hint: 'Usa principalmente molinos eólicos (25 kW) y turbina del río (20 kW): por ejemplo 3×25 + 2×20 = 115.',
    scientificExplanation:
      'Las nubes grises bloquean gran parte de la radiación solar, por eso cada panel baja a 5 kW. En cambio, las rachas de viento del mar Cantábrico aceleran las palas eólicas hasta 25 kW por módulo y las lluvias recientes refuerzan el río (20 kW).',
    gridBalanceLesson:
      'La combinación de fuentes de electricidad se llama mezcla de generación. Su aportación cambia a medida que varían el viento, el sol y el caudal del río.',
    realWorldFact:
      'En los parques eólicos modernos, las palas cambian su ángulo automáticamente para aprovechar el viento fuerte sin dañarse.',
    explanationSuccess: '¡Perfecto! 3 aerogeneradores y 2 turbinas hidráulicas suministran los 115 kW necesarios.',
    studyTakeaway: 'Con poco sol, el viento y el agua pueden compensar parte de la caída en la producción solar.',
  },
  {
    id: 3,
    difficulty: 'avanzado',
    title: 'Misión 3 · Noche de Lluvia en el Valle',
    weatherLabel: 'Lluvia intensa · Sin sol',
    weatherDescription: 'El río baja con mucha fuerza (30 kW por turbina) y el viento aporta 15 kW, pero los paneles solares producen 0 kW.',
    targetKw: 135,
    maxBudgetUnits: 6,
    windOutputPerUnit: 15,
    solarOutputPerUnit: 0,
    hydroOutputPerUnit: 30,
    hint: 'No gastes recursos en solar de noche (0 kW). Prueba 3 turbinas hidráulicas (90 kW) + 3 molinos (45 kW).',
    scientificExplanation:
      'De noche no hay luz solar que active las células fotovoltaicas, así que cada panel produce 0 kW. Sin embargo, la lluvia aumenta el caudal y la velocidad del río del valle, haciendo que cada turbina hidráulica genere 30 kW continuos.',
    gridBalanceLesson:
      'Como solo dispones de 6 módulos en total, debes invertir cada unidad en las fuentes que realmente producen energía en ese momento y no desperdiciar módulos en 0 kW.',
    realWorldFact:
      'El agua que mueve la turbina vuelve al cauce. Una presa puede cambiar el caudal y dificultar el paso de los peces.',
    explanationSuccess: '¡Brillante ingeniería sostenible! 90 kW hidráulicos + 45 kW eólicos = 135 kW limpios.',
    studyTakeaway: 'Una central hidráulica puede generar electricidad de noche si cuenta con suficiente caudal.',
  },
];

export const EDUCATION_REWARDS: Record<
  AcademyId,
  { badgeId: string; trophyId: string; title: string; points: number }
> = {
  ku: {
    badgeId: 'ku_architect',
    trophyId: 'trofeo_ku',
    title: 'Puente Matemático de Ku',
    points: 150,
  },
  doinu: {
    badgeId: 'doinu_musician',
    trophyId: 'trofeo_doinu',
    title: 'Estudio Musical de Doinu',
    points: 150,
  },
  bira: {
    badgeId: 'bira_speaker',
    trophyId: 'trofeo_bira',
    title: 'Taller de Euskera de Bira',
    points: 150,
  },
  zientzia: {
    badgeId: 'zientzia_innovator',
    trophyId: 'trofeo_zientzia',
    title: 'Laboratorio de Energía Limpia',
    points: 160,
  },
  natura: {
    badgeId: 'natura_guardian',
    trophyId: 'trofeo_natura',
    title: 'Guardián de la Biosfera',
    points: 160,
  },
  historia: {
    badgeId: 'historia_chronicler',
    trophyId: 'trofeo_historia',
    title: 'Ciudadela del Tiempo',
    points: 165,
  },
};

export interface HistoriaTimelineEvent {
  id: string;
  yearLabel: string;
  title: { es: string; eu: string; en: string };
  era: { es: string; eu: string; en: string };
}

export interface HistoriaTimelineStage {
  id: number;
  difficulty: DifficultyLevel;
  title: { es: string; eu: string; en: string };
  prompt: { es: string; eu: string; en: string };
  conceptTag: string;
  correctIds: string[];
  events: HistoriaTimelineEvent[];
  studyTakeaway: { es: string; eu: string; en: string };
}

export const HISTORIA_TIMELINE_STAGES: HistoriaTimelineStage[] = [
  {
    id: 1,
    difficulty: 'basico',
    title: {
      es: 'Reto 1 · Las Grandes Edades de la Humanidad',
      eu: '1. Erronka · Gizateriaren Aro Handiak',
      en: 'Stage 1 · Great Ages of Humanity',
    },
    prompt: {
      es: 'Ordena estos 4 grandes momentos desde el más antiguo hasta el más reciente.',
      eu: 'Ordenatu 4 une handi hauek zaharrenetik berrienera.',
      en: 'Order these 4 major milestones from earliest to most recent.',
    },
    conceptTag: 'Cronología Básica',
    correctIds: ['prehist_art', 'rome_arch', 'castle_guild', 'printing_press'],
    events: [
      {
        id: 'castle_guild',
        yearLabel: 's. XII (Edad Media)',
        title: { es: 'Castillos y Ferrerías Vascas', eu: 'Gazteluak eta Euskal Burdinolak', en: 'Castles & Medieval Ironworks' },
        era: { es: 'Edad Media', eu: 'Erdi Aroa', en: 'Middle Ages' },
      },
      {
        id: 'prehist_art',
        yearLabel: '~14.000 a.C.',
        title: { es: 'Pinturas rupestres (Santimamiñe)', eu: 'Haitzuloetako margoak (Santimamiñe)', en: 'Prehistoric Cave Art (Santimamiñe)' },
        era: { es: 'Prehistoria', eu: 'Historiaurrea', en: 'Prehistory' },
      },
      {
        id: 'printing_press',
        yearLabel: '1440 (Renacimiento)',
        title: { es: 'Imprenta de tipos móviles', eu: 'Inprenta modernoa', en: 'Movable-Type Printing Press' },
        era: { es: 'Edad Moderna', eu: 'Aro Modernoa', en: 'Early Modern' },
      },
      {
        id: 'rome_arch',
        yearLabel: 's. I (Antigüedad)',
        title: { es: 'Acueductos y calzadas romanas', eu: 'Erromatar akueduktu eta galtzadak', en: 'Roman Aqueducts & Roads' },
        era: { es: 'Antigüedad', eu: 'Antzinaroa', en: 'Antiquity' },
      },
    ],
    studyTakeaway: {
      es: 'La Historia se divide en Prehistoria (sin escritura), Edad Antigua, Edad Media, Edad Moderna y Edad Contemporánea.',
      eu: 'Historia bost arotan banatzen da: Historiaurrea, Antzinaroa, Erdi Aroa, Aro Modernoa eta Aro Garaikidea.',
      en: 'History flows from Prehistory (before writing) through Antiquity, Middle Ages, Early Modern, and Modern times.',
    },
  },
  {
    id: 2,
    difficulty: 'basico',
    title: {
      es: 'Reto 2 · Inventos que Cambiaron la Vida',
      eu: '2. Erronka · Bizitza Aldatu Zuten Asmakizunak',
      en: 'Stage 2 · Inventions That Shaped Civilization',
    },
    prompt: {
      es: 'Coloca en orden cronológico estos 4 inventos históricos clave.',
      eu: 'Jarri ordena kronologikoan 4 asmakizun historiko hauek.',
      en: 'Place these 4 key historical inventions in chronological order.',
    },
    conceptTag: 'Inventos y Progreso',
    correctIds: ['mesop_writing', 'compass_sea', 'steam_engine', 'moon_landing'],
    events: [
      {
        id: 'steam_engine',
        yearLabel: '1769',
        title: { es: 'Máquina de vapor y ferrocarril', eu: 'Lurrun-makina eta trena', en: 'Steam Engine & Railways' },
        era: { es: 'Rev. Industrial', eu: 'Industria Iraultza', en: 'Industrial Rev.' },
      },
      {
        id: 'mesop_writing',
        yearLabel: '~3.300 a.C.',
        title: { es: 'Invención de la escritura (Sumeria)', eu: 'Idazkeraren sorrera (Sumeria)', en: 'Invention of Writing (Sumer)' },
        era: { es: 'Antigüedad', eu: 'Antzinaroa', en: 'Antiquity' },
      },
      {
        id: 'moon_landing',
        yearLabel: '1969',
        title: { es: 'Llegada del ser humano a la Luna', eu: 'Gizakia Ilargira iristea', en: 'First Human Moon Landing' },
        era: { es: 'Edad Contemporánea', eu: 'Aro Garaikidea', en: 'Contemporary' },
      },
      {
        id: 'compass_sea',
        yearLabel: 's. XI–XV',
        title: { es: 'Brújula magnética y carabelas', eu: 'Iparrorratza eta karabelak', en: 'Magnetic Compass & Caravels' },
        era: { es: 'Navegación', eu: 'Nabigazioa', en: 'Age of Sail' },
      },
    ],
    studyTakeaway: {
      es: 'La invención de la escritura hacia el 3.300 a.C. marca el paso de la Prehistoria a la Historia escrita.',
      eu: 'Idazkeraren asmakuntzak (K.a. 3.300 inguruan) Historiaurretik Historiarako jauzia markatzen du.',
      en: 'The invention of writing around 3300 BCE marks the transition from Prehistory to recorded History.',
    },
  },
  {
    id: 3,
    difficulty: 'avanzado',
    title: {
      es: 'Reto Avanzado 1 · Hitos de Euskal Herria y del Mundo',
      eu: 'Erronka Aurreratua 1 · Euskal Herriko eta Munduko Mugarriak',
      en: 'Advanced Stage 1 · Basque & Global Milestones',
    },
    prompt: {
      es: 'Ordena estos 4 acontecimientos históricos con precisión de siglo.',
      eu: 'Ordenatu zehaztasunez 4 gertaera historiko hauek.',
      en: 'Order these 4 historical turning points with exact chronology.',
    },
    conceptTag: 'Historia Global y Vasca',
    correctIds: ['hypatia_alexandria', 'elkano_voyage', 'basque_books_mogel', 'freq_hop_hedy'],
    events: [
      {
        id: 'basque_books_mogel',
        yearLabel: '1804',
        title: { es: 'Bizenta Mogel publica «Ipui Onak» en euskera', eu: 'Bizenta Mogelek «Ipui Onak» argitaratzen du', en: 'Bizenta Mogel publishes "Ipui Onak"' },
        era: { es: 'Ilustración Vasca', eu: 'Euskal Argien Mendea', en: '19th Century' },
      },
      {
        id: 'hypatia_alexandria',
        yearLabel: '~400 d.C.',
        title: { es: 'Hipatia enseña astronomía en Alejandría', eu: 'Hipatiak astronomia irakasten du Alexandrian', en: 'Hypatia teaches astronomy in Alexandria' },
        era: { es: 'Antigüedad Tardía', eu: 'Antzinaro Berantiarra', en: 'Late Antiquity' },
      },
      {
        id: 'freq_hop_hedy',
        yearLabel: '1941',
        title: { es: 'Hedy Lamarr patenta el salto de frecuencia', eu: 'Hedy Lamarrek maiztasun-jauzia patentatzen du', en: 'Hedy Lamarr patents frequency hopping' },
        era: { es: 'Siglo XX', eu: 'XX. Mendea', en: '20th Century' },
      },
      {
        id: 'elkano_voyage',
        yearLabel: '1522',
        title: { es: 'Juan Sebastián Elkano completa la 1.ª vuelta al mundo', eu: 'Juan Sebastian Elkanok munduari lehen bira osatzen du', en: 'Elkano completes the first circumnavigation' },
        era: { es: 'Edad Moderna', eu: 'Aro Modernoa', en: 'Age of Discovery' },
      },
    ],
    studyTakeaway: {
      es: 'En 1522 el navegante de Getaria Juan Sebastián Elkano culminó la primera vuelta al mundo en la Nao Victoria.',
      eu: '1522an Getariako Juan Sebastian Elkanok munduari lehen bira osatu zuen Victoria itsasontzian.',
      en: 'In 1522 Basque navigator Juan Sebastián Elkano completed humanity’s first circumnavigation of Earth.',
    },
  },
];

export class EducationEngine {
  static validateKuStage(stage: KuBridgeStage, selectedIds: string[]): {
    valid: boolean;
    sum: number;
    feedback: string;
  } {
    const pieces = selectedIds
      .map((id) => stage.availablePieces.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));

    const sum = Number(pieces.reduce((acc, p) => acc + p.length, 0).toFixed(2));

    if (new Set(selectedIds).size !== selectedIds.length || pieces.length !== selectedIds.length) {
      return { valid: false, sum, feedback: 'Cada pieza disponible solo puede usarse una vez.' };
    }
    if (pieces.length !== stage.requiredPieces) {
      return {
        valid: false,
        sum,
        feedback: `Necesitas colocar exactamente ${stage.requiredPieces} piezas (llevas ${pieces.length}).`,
      };
    }

    if (sum < stage.targetSpanMeters) {
      const diff = Number((stage.targetSpanMeters - sum).toFixed(2));
      return {
        valid: false,
        sum,
        feedback: `Tu puente mide ${sum} m y faltan ${diff} m para llegar a ${stage.targetSpanMeters} m.`,
      };
    }

    if (sum > stage.targetSpanMeters) {
      const diff = Number((sum - stage.targetSpanMeters).toFixed(2));
      return {
        valid: false,
        sum,
        feedback: `Tu puente mide ${sum} m: sobran ${diff} m. Cambia una pieza por otra más corta.`,
      };
    }

    return {
      valid: true,
      sum,
      feedback:
        '¡Exacto! ' + pieces.map((p) => p.length).join(' + ') + ' = ' + sum + ' m. ' + stage.studyTakeaway,
    };
  }

  static validateBiraStage(stage: BiraSentenceStage, builtWords: string[]): {
    valid: boolean;
    feedback: string;
  } {
    if (builtWords.length !== stage.correctOrder.length) {
      return {
        valid: false,
        feedback: 'Coloca todas las palabras antes de comprobar la frase.',
      };
    }
    const matches = stage.correctOrder.every((word, idx) => builtWords[idx] === word);
    if (matches) {
      return {
        valid: true,
        feedback: `¡Oso ondo! "${stage.correctOrder.join(' ')}" está perfectamente construida.`,
      };
    }
    return {
      valid: false,
      feedback: `Casi lo tienes. Pista: ${stage.grammarTip}`,
    };
  }

  static validateZientziaStage(
    stage: ZientziaEnergyStage,
    windUnits: number,
    solarUnits: number,
    hydroUnits: number
  ): {
    valid: boolean;
    totalKw: number;
    usedUnits: number;
    feedback: string;
  } {
    const usedUnits = windUnits + solarUnits + hydroUnits;
    const totalKw =
      windUnits * stage.windOutputPerUnit +
      solarUnits * stage.solarOutputPerUnit +
      hydroUnits * stage.hydroOutputPerUnit;

    if (![windUnits, solarUnits, hydroUnits].every((v) => Number.isSafeInteger(v) && v >= 0)) {
      return { valid: false, totalKw, usedUnits, feedback: 'Usa cantidades enteras de módulos, desde cero.' };
    }
    if (usedUnits > stage.maxBudgetUnits) {
      return {
        valid: false,
        totalKw,
        usedUnits,
        feedback: `Has usado ${usedUnits} módulos y el máximo disponible es ${stage.maxBudgetUnits}.`,
      };
    }

    if (totalKw < stage.targetKw) {
      return {
        valid: false,
        totalKw,
        usedUnits,
        feedback: `Faltan ${stage.targetKw - totalKw} kW para alimentar las academias. ${stage.hint}`,
      };
    }

    if (totalKw > stage.targetKw) {
      return {
        valid: false,
        totalKw,
        usedUnits,
        feedback: `Sobran ${totalKw - stage.targetKw} kW en la red (riesgo de sobrecarga). Ajusta algún módulo.`,
      };
    }

    return {
      valid: true,
      totalKw,
      usedUnits,
      feedback:
        '¡Red equilibrada! ' +
        [windUnits * stage.windOutputPerUnit, solarUnits * stage.solarOutputPerUnit, hydroUnits * stage.hydroOutputPerUnit].join(' + ') +
        ' = ' + totalKw + ' kW. ' + stage.studyTakeaway,
    };
  }
}

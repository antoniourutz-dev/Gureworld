import { Apply } from '../workshop/Apply';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Atom,
  Building2,
  CheckCircle2,
  Flame,
  Gamepad2,
  Landmark,
  Leaf,
  Mountain,
  Music,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
  Trees,
  Users,
  Volume2,
  Waves,
  X,
} from 'lucide-react';
import { AcademyId, AppLanguage } from '../types/world';
import { AudioManager, InstrumentVoice } from '../systems/AudioManager';
import { translator } from '../valley/puzzles';
import { getUiCopy } from '../systems/i18n';

interface WorldMiniGameModalProps {
  academyId: AcademyId;
  language: AppLanguage;
  onClose: () => void;
  onComplete: (academyId: AcademyId, score: number, xpEarned: number) => void;
}

/* ============================================================================
   1. KU — TORRE DE CÁLCULO RELÁMPAGO (MATEMÁTICAS)
   ============================================================================ */
interface MathRound {
  prompt: string;
  hint: string;
  options: string[];
  answer: string;
}

const KU_ROUNDS: MathRound[] = [
  {
    prompt: '¿Cuánto es 7 × 8?',
    hint: 'Piensa en 7 × 4 = 28 y el doble.',
    options: ['54', '56', '64', '48'],
    answer: '56',
  },
  {
    prompt: 'Un cuadrado tiene lados de 9 m. ¿Cuál es su perímetro?',
    hint: 'Suma los 4 lados iguales: 9 × 4.',
    options: ['18 m', '27 m', '36 m', '81 m'],
    answer: '36 m',
  },
  {
    prompt: '¿Qué número falta? 45 + ___ = 100',
    hint: 'De 45 a 50 van 5, y de 50 a 100 van 50.',
    options: ['45', '55', '65', '50'],
    answer: '55',
  },
  {
    prompt: 'Si repartes 72 estrellas en 9 grupos iguales, ¿cuántas hay en cada grupo?',
    hint: '¿Qué número multiplicado por 9 da 72?',
    options: ['7', '8', '9', '6'],
    answer: '8',
  },
  {
    prompt: '¿Cuánto es la mitad de 150?',
    hint: 'La mitad de 100 es 50, y la mitad de 50 es 25.',
    options: ['65', '70', '75', '85'],
    answer: '75',
  },
  {
    prompt: 'Un triángulo equilátero tiene lados de 12 cm. ¿Cuál es su perímetro?',
    hint: 'Un triángulo tiene 3 lados iguales.',
    options: ['24 cm', '32 cm', '36 cm', '48 cm'],
    answer: '36 cm',
  },
];

/* ============================================================================
   2. DOINU — OÍDO SINFÓNICO (MÚSICA)
   ============================================================================ */
interface EarRound {
  prompt: string;
  notes: number[];
  voice: InstrumentVoice;
  spacingMs: number;
  options: string[];
  answer: string;
  tip: string;
}

const DOINU_ROUNDS: EarRound[] = [
  {
    prompt: 'Escucha esta melodía de 3 notas: ¿sube o baja?',
    notes: [261.63, 329.63, 392.0],
    voice: 'piano',
    spacingMs: 320,
    options: ['Sube (ascendente)', 'Baja (descendente)', 'Se repite igual'],
    answer: 'Sube (ascendente)',
    tip: 'Has escuchado Do → Mi → Sol, un acorde mayor subiendo.',
  },
  {
    prompt: '¿Qué instrumento tradicional vasco acaba de sonar?',
    notes: [329.63, 392.0, 329.63, 440.0],
    voice: 'txalaparta',
    spacingMs: 220,
    options: ['Piano de cola', 'Txalaparta de madera', 'Sintetizador de cristal'],
    answer: 'Txalaparta de madera',
    tip: 'La txalaparta se toca golpeando tablones de madera con makilas.',
  },
  {
    prompt: 'Escucha la dirección de estas 3 notas:',
    notes: [523.25, 440.0, 349.23],
    voice: 'crystal',
    spacingMs: 320,
    options: ['Sube (ascendente)', 'Baja (descendente)', 'Se repite igual'],
    answer: 'Baja (descendente)',
    tip: 'Las frecuencias van disminuyendo: sonido más grave cada paso.',
  },
  {
    prompt: '¿Qué timbre instrumental suena ahora?',
    notes: [523.25, 659.25, 783.99],
    voice: 'crystal',
    spacingMs: 280,
    options: ['Txalaparta de madera', 'Sintetizador de cristal', 'Tambor grave'],
    answer: 'Sintetizador de cristal',
    tip: 'Sus armónicos agudos producen un brillo cristalino y largo.',
  },
  {
    prompt: '¿Cómo es la segunda nota respecto a la primera?',
    notes: [261.63, 523.25],
    voice: 'piano',
    spacingMs: 420,
    options: ['Mucho más aguda (una octava arriba)', 'Más grave', 'Exactamente igual'],
    answer: 'Mucho más aguda (una octava arriba)',
    tip: 'Cuando la frecuencia se duplica (262 Hz → 523 Hz), subimos una octava.',
  },
  {
    prompt: 'Último reto: ¿qué hace este patrón rítmico?',
    notes: [392.0, 392.0, 392.0],
    voice: 'txalaparta',
    spacingMs: 260,
    options: ['Sube paso a paso', 'Baja rápido', 'Mantiene la misma nota'],
    answer: 'Mantiene la misma nota',
    tip: '¡Oído afinado! Repetir la misma altura crea un pulso rítmico estable.',
  },
];

/* ============================================================================
   3. BIRA — MEMORIA MÁGICA EN EUSKERA (EUSKERA)
   ============================================================================ */
interface MemoryCard {
  uid: string;
  pairId: string;
  text: string;
  lang: 'eu' | 'es' | 'en';
  iconKey: 'sun' | 'mountain' | 'river' | 'forest' | 'star' | 'friend';
}

const BIRA_PAIRS: {
  id: string;
  eu: string;
  es: string;
  iconKey: MemoryCard['iconKey'];
}[] = [
  { id: 'sun', eu: 'Eguzkia', es: 'Sol', iconKey: 'sun' },
  { id: 'mountain', eu: 'Mendia', es: 'Montaña', iconKey: 'mountain' },
  { id: 'river', eu: 'Ibaia', es: 'Río', iconKey: 'river' },
  { id: 'forest', eu: 'Basoa', es: 'Bosque', iconKey: 'forest' },
  { id: 'star', eu: 'Izarra', es: 'Estrella', iconKey: 'star' },
  { id: 'friend', eu: 'Laguna', es: 'Amigo / Amiga', iconKey: 'friend' },
];

function buildShuffledDeck(language: AppLanguage): MemoryCard[] {
  const translations: Record<MemoryCard['iconKey'], string> = {
    sun: 'Sun',
    mountain: 'Mountain',
    river: 'River',
    forest: 'Forest',
    star: 'Star',
    friend: 'Friend',
  };
  const cards: MemoryCard[] = [];
  BIRA_PAIRS.forEach((p) => {
    cards.push({ uid: `${p.id}_eu`, pairId: p.id, text: p.eu, lang: 'eu', iconKey: p.iconKey });
    cards.push({
      uid: `${p.id}_es`,
      pairId: p.id,
      text: language === 'en' ? translations[p.iconKey] : p.es,
      lang: language === 'en' ? 'en' : 'es',
      iconKey: p.iconKey,
    });
  });
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

function renderPairIcon(key: MemoryCard['iconKey']) {
  switch (key) {
    case 'sun':
      return <Sun className="w-4 h-4 text-amber-300" />;
    case 'mountain':
      return <Mountain className="w-4 h-4 text-emerald-300" />;
    case 'river':
      return <Waves className="w-4 h-4 text-sky-300" />;
    case 'forest':
      return <Trees className="w-4 h-4 text-green-400" />;
    case 'star':
      return <Star className="w-4 h-4 text-yellow-300" />;
    case 'friend':
      return <Users className="w-4 h-4 text-pink-300" />;
  }
}

/* ============================================================================
   4. ZIENTZIA — EXPLORADOR DEL COSMOS Y LA MATERIA (CIENCIA)
   ============================================================================ */
interface ScienceRound {
  category: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

const ZIENTZIA_ROUNDS: ScienceRound[] = [
  {
    category: 'Sistema Solar',
    prompt: '¿Qué planeta es famoso por sus espectaculares anillos de hielo y roca?',
    options: ['Marte', 'Saturno', 'Mercurio', 'Venus'],
    answer: 'Saturno',
    explanation: 'Saturno tiene miles de anillos formados por hielo y polvo espacial.',
  },
  {
    category: 'Estados de la Materia',
    prompt: 'Cuando el agua hierve y se convierte en vapor invisible, está en estado...',
    options: ['Sólido', 'Líquido', 'Gaseoso', 'Cristalino'],
    answer: 'Gaseoso',
    explanation:
      'A presión atmosférica normal, el agua pura hierve a unos 100 °C. También puede evaporarse a temperaturas menores.',
  },
  {
    category: 'Energía Renovable',
    prompt: '¿Qué fuente se renueva de forma natural y produce electricidad sin quemar combustible?',
    options: ['Carbón', 'Energía eólica (viento)', 'Gasolina', 'Petróleo'],
    answer: 'Energía eólica (viento)',
    explanation: 'El viento gira los aerogeneradores y genera electricidad limpia.',
  },
  {
    category: 'Fuerzas de la Naturaleza',
    prompt: '¿Qué fuerza mantiene a la Tierra orbitando alrededor del Sol y nuestros pies en el suelo?',
    options: ['Magnetismo', 'Gravedad', 'Electricidad', 'Fricción'],
    answer: 'Gravedad',
    explanation: 'La gravedad atrae entre sí a todos los cuerpos con masa.',
  },
  {
    category: 'Ecosistemas',
    prompt: '¿Qué gas producen las plantas y bosques gracias a la fotosíntesis?',
    options: ['Oxígeno', 'Helio', 'Neón', 'Metano'],
    answer: 'Oxígeno',
    explanation: 'Las plantas usan luz solar y CO₂ para liberar el oxígeno que respiramos.',
  },
  {
    category: 'Astronomía',
    prompt: '¿Por qué vemos las auroras boreales cerca de los polos?',
    options: [
      'Por el viento solar al chocar con el campo magnético terrestre',
      'Por el reflejo de los océanos',
      'Por luces de ciudades lejanas',
      'Por lluvia de nieve verde',
    ],
    answer: 'Por el viento solar al chocar con el campo magnético terrestre',
    explanation: 'Las partículas solares excitan los gases de la atmósfera y brillan en verde y violeta.',
  },
];

interface NatureTrilingualRound {
  category: Record<AppLanguage, string>;
  prompt: Record<AppLanguage, string>;
  options: Record<AppLanguage, string[]>;
  answerIdx: number;
  explanation: Record<AppLanguage, string>;
}

const NATURA_ROUNDS: NatureTrilingualRound[] = [
  {
    category: { es: 'Flora Vasca', eu: 'Euskal Flora', en: 'Basque Flora' },
    prompt: {
      es: '¿Qué árbol de hojas lobuladas produce bellotas y es símbolo histórico del País Vasco?',
      eu: 'Zein zuhaitzek ematen ditu ezkurrak eta da Euskal Herriko ikur historikoa?',
      en: 'Which tree produces acorns and is a beloved symbol of the Basque Country?',
    },
    options: {
      es: ['Roble (Haritza)', 'Cactus', 'Palmera', 'Baobab'],
      eu: ['Haritza', 'Kaktusa', 'Palmondoa', 'Baobaba'],
      en: ['Oak (Haritza)', 'Cactus', 'Palm tree', 'Baobab'],
    },
    answerIdx: 0,
    explanation: {
      es: 'El roble (haritza) ofrece sombra, oxígeno y bellotas para ardillas y jabalíes.',
      eu: 'Haritzak itzala, oxigenoa eta ezkurrak ematen dizkie katagorri eta basurdeei.',
      en: 'Oak trees provide shade, oxygen, and acorns for squirrels and forest wildlife.',
    },
  },
  {
    category: { es: 'Polinización', eu: 'Polinizazioa', en: 'Pollination' },
    prompt: {
      es: '¿Qué insecto visita cientos de flores al día ayudando a que nazcan manzanas y cerezas?',
      eu: 'Zein intsektuk bisitatzen ditu ehunka lore egunean sagarrak eta gereziak sortzeko?',
      en: 'Which insect visits hundreds of flowers each day so apples and cherries can grow?',
    },
    options: {
      es: ['La abeja (Erlea)', 'El cangrejo', 'La estrella de mar', 'El erizo de mar'],
      eu: ['Erlea', 'Karramarroa', 'Itsas izarra', 'Itsas trikua'],
      en: ['Honeybee (Erlea)', 'Crab', 'Starfish', 'Sea urchin'],
    },
    answerIdx: 0,
    explanation: {
      es: 'Al beber néctar, las abejas transportan polen de flor en flor.',
      eu: 'Nektarra edatean, erleek polena lore batetik bestera eramaten dute.',
      en: 'While sipping nectar, bees transfer pollen from blossom to blossom.',
    },
  },
  {
    category: { es: 'Ciclo del Agua', eu: 'Uraren Zikloa', en: 'Water Cycle' },
    prompt: {
      es: '¿Qué estrella calienta los océanos poniendo en marcha todo el ciclo del agua?',
      eu: 'Zein izarrek berotzen ditu ozeanoak uraren ziklo osoa martxan jartzeko?',
      en: 'Which star warms the oceans and drives Earth’s entire water cycle?',
    },
    options: {
      es: ['El Sol', 'La Luna', 'Marte', 'Saturno'],
      eu: ['Eguzkia', 'Ilargia', 'Marte', 'Saturno'],
      en: ['The Sun', 'The Moon', 'Mars', 'Saturn'],
    },
    answerIdx: 0,
    explanation: {
      es: 'La energía solar evapora el agua del mar y los ríos hacia la atmósfera.',
      eu: 'Eguzkiaren energiak itsasoko eta ibaietako ura lurruntzen du atmosferara.',
      en: 'Solar heat evaporates water from oceans and rivers into the atmosphere.',
    },
  },
  {
    category: { es: 'Cadena Trófica', eu: 'Elikadura-katea', en: 'Food Web' },
    prompt: {
      es: '¿Qué animal es un herbívoro que se alimenta exclusivamente de plantas y hierba?',
      eu: 'Zein animalia da belarjalea eta landareak eta belarra bakarrik jaten ditu?',
      en: 'Which animal is a herbivore that eats only plants and grass?',
    },
    options: {
      es: ['Oveja latxa', 'Águila real', 'Tiburón', 'Zorro'],
      eu: ['Ardi latxa', 'Arrano beltza', 'Marrazoa', 'Azeria'],
      en: ['Latxa sheep', 'Golden eagle', 'Shark', 'Red fox'],
    },
    answerIdx: 0,
    explanation: {
      es: 'Las ovejas pastan en los montes verdes y transforman la hierba en energía.',
      eu: 'Ardiak mendi berdeetan bazkatzen dira, belarra energia bihurtuz.',
      en: 'Sheep graze on green mountain meadows, transforming grass into energy.',
    },
  },
  {
    category: { es: 'Suelo Vivo', eu: 'Lur Bizia', en: 'Living Soil' },
    prompt: {
      es: '¿Por qué son tan beneficiosas las lombrices de tierra en un bosque o huerta?',
      eu: 'Zergatik dira hain onuragarriak zizareak baso edo baratze batean?',
      en: 'Why are earthworms so helpful in forests and gardens?',
    },
    options: {
      es: ['Airean la tierra y reciclan hojas en suelo fértil', 'Congelan los ríos', 'Se comen las rocas', 'Asustan a las nubes'],
      eu: ['Lurra aireztatzen dute eta hostoak lur aberats bihurtzen dituzte', 'Ibaiak izozten dituzte', 'Harriak jaten dituzte', 'Hodeiak izutzen dituzte'],
      en: ['They aerate soil and recycle leaves into rich compost', 'They freeze rivers', 'They chew rocks', 'They chase clouds'],
    },
    answerIdx: 0,
    explanation: {
      es: 'Las lombrices y los hongos actúan como recicladores naturales del ecosistema.',
      eu: 'Zizareak eta onddoak ekosistemaren birziklatzaile naturalak dira.',
      en: 'Earthworms and fungi act as nature’s built-in recycling team.',
    },
  },
  {
    category: { es: 'Aves del Valle', eu: 'Haraneko Hegaztiak', en: 'Valley Birds' },
    prompt: {
      es: '¿Cómo aprovechan las águilas y buitres el aire caliente para volar sin gastar energía?',
      eu: 'Nola baliatzen dute arranoek eta saiek aire beroa energiarik gastatu gabe hegan egiteko?',
      en: 'How do eagles and vultures soar high over peaks without flapping constantly?',
    },
    options: {
      es: ['Planeando sobre corrientes térmicas ascendentes', 'Nadando bajo el mar', 'Usando motores', 'Rebotando en rocas'],
      eu: ['Goranzko korronte termikoen gainean planeatuz', 'Itsaso azpian igerian', 'Motorrak erabiliz', 'Harrietan bote eginez'],
      en: ['Gliding on rising warm air currents (thermals)', 'Swimming underwater', 'Using jet engines', 'Bouncing on cliffs'],
    },
    answerIdx: 0,
    explanation: {
      es: 'El aire calentado por el sol sube y eleva sus amplias alas en espiral.',
      eu: 'Eguzkiak berotutako airea gorantz doa eta beren hego zabalak altxatzen ditu.',
      en: 'Sun-warmed air rises in columns, lifting their broad wings effortlessly.',
    },
  },
];

/* ============================================================================
   6. HISTORIA — DETECTIVE DE RELIQUIAS E INVENTOS
   ============================================================================ */
interface HistoriaRound {
  category: Record<AppLanguage, string>;
  prompt: Record<AppLanguage, string>;
  options: Record<AppLanguage, string[]>;
  answerIdx: number;
  explanation: Record<AppLanguage, string>;
}

const HISTORIA_ROUNDS: HistoriaRound[] = [
  {
    category: { es: 'Prehistoria', eu: 'Historiaurrea', en: 'Prehistory' },
    prompt: {
      es: '¿Qué gran hallazgo prehistórico guarda la cueva vasca de Santimamiñe y Ekain?',
      eu: 'Zer aurkikuntza handi gordetzen dute Santimamiñe eta Ekain euskal haitzuloek?',
      en: 'What extraordinary prehistoric treasure is preserved in Basque caves like Ekain and Santimamiñe?',
    },
    options: {
      es: ['Pinturas rupestres de bisontes y caballos', 'Un reloj mecánico medieval', 'Un telescopio de cristal', 'Una máquina de vapor'],
      eu: ['Bisonte eta zaldien labar-pinturak', 'Erdi Aroko erloju mekanikoa', 'Kristalezko teleskopioa', 'Lurrun-makina'],
      en: ['Cave paintings of bison and horses', 'A medieval gear clock', 'A glass telescope', 'A steam locomotive'],
    },
    answerIdx: 0,
    explanation: {
      es: 'Hace ~14.000 años, los primeros artistas pintaron animales con ocre natural y carbón.',
      eu: 'Duela 14.000 urte inguru, lehen artistek okre eta ikatz naturalez margotu zituzten animaliak.',
      en: 'Around 14,000 years ago, Paleolithic artists painted animals using natural ochre and charcoal.',
    },
  },
  {
    category: { es: 'Edad Antigua', eu: 'Antzinaroa', en: 'Antiquity' },
    prompt: {
      es: '¿Qué invento nacido en Sumeria hacia el 3.300 a.C. dio comienzo a la Historia escrita?',
      eu: 'K.a. 3.300 inguruan Sumerian sortutako zein asmakizunek eman zion hasiera Historiari?',
      en: 'Which invention in Sumer around 3300 BCE marked the start of recorded History?',
    },
    options: {
      es: ['La escritura en tablillas de arcilla', 'La brújula oceánica', 'El avión a motor', 'La radio portátil'],
      eu: ['Buztinezko taulatxoetako idazkera', 'Itsas iparrorratza', 'Hegazkin motorduna', 'Irrati eramangarria'],
      en: ['Writing on clay tablets', 'The ocean compass', 'The powered airplane', 'Portable radio'],
    },
    answerIdx: 0,
    explanation: {
      es: 'Con la escritura cuneiforme se pudieron registrar leyes, cosechas, cuentos y astronomía.',
      eu: 'Idazkera kuneiformearekin legeak, uztak, ipuinak eta astronomia idatzi ziren lehen aldiz.',
      en: 'Cuneiform writing made it possible to record laws, harvests, stories, and star charts.',
    },
  },
  {
    category: { es: 'Ingeniería Romana', eu: 'Erromatar Ingeniaritza', en: 'Roman Engineering' },
    prompt: {
      es: '¿Para qué construían los romanos enormes acueductos con arcos de piedra?',
      eu: 'Zertarako eraikitzen zituzten erromatarrek harrizko arkudun akueduktu handiak?',
      en: 'Why did the Romans build monumental stone-arched aqueducts?',
    },
    options: {
      es: ['Para transportar agua limpia desde los manantiales a las ciudades', 'Para aparcar barcos voladores', 'Para guardar nieve espacial', 'Para producir electricidad'],
      eu: ['Iturburuetatik hirietara ur garbia eramateko', 'Ontzi hegalariak aparkatzeko', 'Espazioko elurra gordetzeko', 'Elektrizitatea sortzeko'],
      en: ['To carry fresh water from mountain springs to cities', 'To park flying ships', 'To store cosmic snow', 'To generate electricity'],
    },
    answerIdx: 0,
    explanation: {
      es: 'Usaban la gravedad y una suave pendiente constante para llevar agua a fuentes y termas.',
      eu: 'Grabitatea eta malda leuna erabiliz ura hirietako iturri eta termetara eramaten zuten.',
      en: 'Using gravity and a gentle slope, aqueducts delivered fresh water to fountains and public baths.',
    },
  },
  {
    category: { es: 'Edad Antigua · Ciencia', eu: 'Antzinaroa · Zientzia', en: 'Antiquity · Science' },
    prompt: {
      es: '¿Qué gran sabia dirigió la escuela de astronomía y matemáticas de Alejandría?',
      eu: 'Zein emakume jakintsuk gidatu zuen Alexandriako astronomia eta matematika eskola?',
      en: 'Which trailblazing scholar led the school of astronomy and mathematics in Alexandria?',
    },
    options: {
      es: ['Hipatia de Alejandría', 'Neil Armstrong', 'Julio Verne', 'Gutenberg'],
      eu: ['Alexandriako Hipatia', 'Neil Armstrong', 'Julio Verne', 'Gutenberg'],
      en: ['Hypatia of Alexandria', 'Neil Armstrong', 'Jules Verne', 'Gutenberg'],
    },
    answerIdx: 0,
    explanation: {
      es: 'Hipatia enseñó geometría, perfeccionó el astrolabio y defendió el pensamiento científico.',
      eu: 'Hipatiak geometria irakatsi zuen, astrolabioa hobetu zuen eta jakintza zientifikoa babestu zuen.',
      en: 'Hypatia taught geometry, refined the astrolabe, and championed scientific inquiry.',
    },
  },
  {
    category: { es: 'Edad Moderna', eu: 'Aro Modernoa', en: 'Early Modern Age' },
    prompt: {
      es: '¿Qué logró el navegante vasco Juan Sebastián Elkano en 1522 al mando de la Nao Victoria?',
      eu: 'Zer lortu zuen 1522an Juan Sebastian Elkano getariar nabigatzaileak Victoria itsasontziarekin?',
      en: 'What historic feat did Basque navigator Juan Sebastián Elkano achieve in 1522 aboard Nao Victoria?',
    },
    options: {
      es: ['Completar la primera vuelta al mundo por mar', 'Llegar al polo sur por mar', 'Cruzar el Atlántico en solitario', 'Dar la vuelta al mundo sin escalas'],
      eu: ['Munduari itsasoz lehen bira osatzea', 'Hego polora itsasoz iristea', 'Atlantikoa bakarrik zeharkatzea', 'Munduari bira geldialdirik gabe ematea'],
      en: ['Complete humanity’s first sea circumnavigation of Earth', 'Reach the South Pole by sea', 'Cross the Atlantic alone', 'Sail around the world without a stop'],
    },
    answerIdx: 0,
    explanation: {
      es: 'De las cinco naves que salieron en 1519, solo la Victoria completó la vuelta al mundo. Regresó en 1522 al mando de Elkano.',
      eu: '1519an irten ziren bost ontzietatik Victoriak bakarrik osatu zuen mundu bira. 1522an itzuli zen Elkanoren agindupean.',
      en: 'Of the five ships that set out in 1519, only the Victoria completed the voyage around the world. It returned in 1522 under Elkano’s command.',
    },
  },
  {
    category: { es: 'Edad Contemporánea', eu: 'Aro Garaikidea', en: 'Contemporary Age' },
    prompt: {
      es: '¿Qué invento impulsó la Revolución Industrial transformando barcos y ferrocarriles?',
      eu: 'Zein asmakizunek bultzatu zuen Industria Iraultza itsasontziak eta trenak eraldatuz?',
      en: 'Which invention powered the Industrial Revolution, transforming railways and ships?',
    },
    options: {
      es: ['La máquina de vapor', 'El arco y la flecha', 'El pergamino de cuero', 'El reloj de arena'],
      eu: ['Lurrun-makina', 'Arkua eta gezia', 'Larruzko pergaminoa', 'Hareazko erlojua'],
      en: ['The steam engine', 'The bow and arrow', 'Animal parchment', 'The sand hourglass'],
    },
    answerIdx: 0,
    explanation: {
      es: 'La máquina de vapor aprovechó el agua hervida para mover trenes, telares y fábricas.',
      eu: 'Lurrun-makinak irakindako uraren indarra erabili zuen trenak eta tailerrak mugitzeko.',
      en: 'The steam engine converted boiling water pressure into motion for locomotives and workshops.',
    },
  },
];

const HEADER_META: Record<
  AcademyId,
  {
    title: Record<AppLanguage, string>;
    subtitle: Record<AppLanguage, string>;
    accent: string;
    Icon: React.FC<{ className?: string }>;
  }
> = {
  ku: {
    title: { es: 'Torre de Cálculo Relámpago', eu: 'Kalkulu Dorre Azkarra', en: 'Lightning Math Tower' },
    subtitle: {
      es: 'Archipiélago Geométrico · Apila 6 pisos con precisión',
      eu: 'Artxipelago Geometrikoa · Eraiki 6 solairu zehatz',
      en: 'Geometric Archipelago · Stack 6 floors accurately',
    },
    accent: '#38bdf8',
    Icon: Building2,
  },
  doinu: {
    title: { es: 'Oído Sinfónico', eu: 'Belarri Sinfonikoa', en: 'Symphonic Ear' },
    subtitle: {
      es: 'Islas Sinfónicas · Escucha y descubre timbres y melodías',
      eu: 'Uharte Sinfonikoak · Entzun eta asmatu tinbreak eta notak',
      en: 'Symphonic Isles · Listen and identify timbres & melodies',
    },
    accent: '#f59e0b',
    Icon: Music,
  },
  bira: {
    title: { es: 'Memoria Mágica en Euskera', eu: 'Euskarazko Memoria Magikoa', en: 'Magic Basque Memory' },
    subtitle: {
      es: 'Bosque de las Leyendas · Empareja las 6 palabras mágicas',
      eu: 'Kondairaren Basoa · Lotu 6 hitz magikoen bikoteak',
      en: 'Forest of Legends · Match all 6 enchanted word pairs',
    },
    accent: '#34d399',
    Icon: Sparkles,
  },
  zientzia: {
    title: { es: 'Explorador del Cosmos y la Materia', eu: 'Kosmos eta Materia Esploratzailea', en: 'Cosmos & Matter Explorer' },
    subtitle: {
      es: 'Observatorio Cósmico · Retos rápidos de ciencia y espacio',
      eu: 'Behatoki Kosmikoa · Zientzia eta espazioko erronka azkarrak',
      en: 'Cosmic Observatory · Fast science & space challenges',
    },
    accent: '#22d3ee',
    Icon: Atom,
  },
  natura: {
    title: { es: 'Explorador de Flora y Fauna', eu: 'Flora eta Fauna Esploratzailea', en: 'Flora & Fauna Explorer' },
    subtitle: {
      es: 'Valle de la Biosfera · Descubre bosques, agua y animales',
      eu: 'Biosferaren Harana · Ezagutu basoak, ura eta animaliak',
      en: 'Biosphere Valley · Discover forests, water & wildlife',
    },
    accent: '#10b981',
    Icon: Leaf,
  },
  historia: {
    title: { es: 'Detective de Reliquias e Inventos', eu: 'Erlikia eta Asmakizunen Detektibea', en: 'Relics & Inventions Detective' },
    subtitle: {
      es: 'Ciudadela del Tiempo · Descubre civilizaciones y pioneras',
      eu: 'Denboraren Gotorlekua · Ezagutu zibilizazioak eta aitzindariak',
      en: 'Citadel of Time · Uncover civilizations & pioneers',
    },
    accent: '#d97706',
    Icon: Landmark,
  },
};

export const WorldMiniGameModal: React.FC<WorldMiniGameModalProps> = ({
  academyId,
  language,
  onClose,
  onComplete,
}) => {
  const meta = HEADER_META[academyId];
  const HeaderIcon = meta.Icon;
  const ui = getUiCopy(language);

  // Shared quiz/arcade state for Ku, Doinu, Zientzia
  const t = translator(language);
  const [roundIdx, setRoundIdx] = useState(0);
  const [misses, setMisses] = useState<number[]>([]);
  const [review, setReview] = useState(false);
  const audioTimers = useRef<number[]>([]);
  const flipTimer = useRef<number>(0);
  useEffect(
    () => () => {
      audioTimers.current.forEach(clearTimeout);
      clearTimeout(flipTimer.current);
    },
    []
  );
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [finished, setFinished] = useState(false);

  // Memory card state for Bira
  const [deck, setDeck] = useState<MemoryCard[]>(() => buildShuffledDeck(language));
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [lockBoard, setLockBoard] = useState(false);

  const totalRounds = 6;
  // Keep the order fixed while the pupil reads, change it on replay and on retrieval.
  const [offset, setOffset] = useState(() => Math.floor(Math.random() * 12));
  function options(items: string[]) {
    const first = (offset + roundIdx + (review ? 1 : 0)) % items.length;
    return items.slice(first).concat(items.slice(0, first));
  }

  const playCurrentEarRound = useCallback((idx: number) => {
    const r = DOINU_ROUNDS[idx];
    if (!r) return;
    audioTimers.current.forEach(clearTimeout);
    audioTimers.current = r.notes.map((freq, nIdx) => {
      return window.setTimeout(() => {
        AudioManager.playPianoNote(freq, 0.72, 0.36, r.voice);
      }, nIdx * r.spacingMs);
    });
  }, []);

  // Auto-play audio cue on each Doinu round
  useEffect(() => {
    if (academyId === 'doinu' && !finished) {
      const timer = window.setTimeout(() => playCurrentEarRound(roundIdx), 260);
      return () => window.clearTimeout(timer);
    }
  }, [academyId, roundIdx, finished, playCurrentEarRound]);

  const handleRestart = () => {
    AudioManager.playUiClick();
    setOffset((n) => n + 1);
    setRoundIdx(0);
    setMisses([]);
    setReview(false);
    setCorrectCount(0);
    setStreak(0);
    setBestStreak(0);
    setSelectedOption(null);
    setFeedback(null);
    setFinished(false);
    setDeck(buildShuffledDeck(language));
    setFlippedUids([]);
    setMatchedPairs([]);
    setMoves(0);
    setLockBoard(false);
  };

  const finishGame = (scorePct: number) => {
    setFinished(true);
    AudioManager.playSuccess();
    if (!scorePct) return;
    const xp = Math.round(scorePct * 1.15);
    onComplete(academyId, scorePct, xp);
  };

  const handleAnswerQuiz = (choice: string) => {
    if (selectedOption || finished) return;
    setSelectedOption(choice);

    const natRound = NATURA_ROUNDS[roundIdx];
    const histRound = HISTORIA_ROUNDS[roundIdx];
    const correctAnswer =
      academyId === 'ku'
        ? KU_ROUNDS[roundIdx].answer
        : academyId === 'doinu'
          ? DOINU_ROUNDS[roundIdx].answer
          : academyId === 'natura'
            ? natRound.options[language][natRound.answerIdx]
            : academyId === 'historia'
              ? histRound.options[language][histRound.answerIdx]
              : ZIENTZIA_ROUNDS[roundIdx].answer;

    const tipText =
      academyId === 'ku'
        ? KU_ROUNDS[roundIdx].hint
        : academyId === 'doinu'
          ? DOINU_ROUNDS[roundIdx].tip
          : academyId === 'natura'
            ? natRound.explanation[language]
            : academyId === 'historia'
              ? histRound.explanation[language]
              : ZIENTZIA_ROUNDS[roundIdx].explanation;

    const isOk = choice === correctAnswer;

    if (isOk) {
      AudioManager.playStarCollect();
      if (!review) setCorrectCount((c) => c + 1);
      const nextStreak = review ? 0 : streak + 1;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setFeedback({ ok: true, text: `${ui.blitzExact} ${tipText}` });
    } else {
      AudioManager.playError();
      setStreak(0);
      if (!review) setMisses((old) => [...old, roundIdx]);
      const wrongPrefix =
        language === 'eu'
          ? `Erantzun zuzena: "${correctAnswer}".`
          : language === 'en'
            ? `Correct answer: "${correctAnswer}".`
            : `La respuesta era "${correctAnswer}".`;
      setFeedback({ ok: false, text: `${wrongPrefix} ${tipText}` });
    }
  };

  // Let the player read the correction, then retrieve missed answers in a second pass.
  const advance = () => {
    if (!feedback || finished) return;
    if (!review && roundIdx + 1 < totalRounds) setRoundIdx(roundIdx + 1);
    else {
      const remaining = !review ? misses : feedback.ok ? misses.slice(1) : [...misses.slice(1), roundIdx];
      if (!remaining.length) {
        finishGame(Math.round((correctCount * 100) / totalRounds));
        return;
      }
      setReview(true);
      setMisses(remaining);
      setRoundIdx(remaining[0]);
    }
    setSelectedOption(null);
    setFeedback(null);
  };

  const handleFlipCard = (card: MemoryCard) => {
    if (lockBoard || finished) return;
    if (matchedPairs.includes(card.pairId) || flippedUids.includes(card.uid)) return;

    AudioManager.playUiClick();
    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      setLockBoard(true);
      const [firstUid, secondUid] = nextFlipped;
      const c1 = deck.find((c) => c.uid === firstUid);
      const c2 = deck.find((c) => c.uid === secondUid);

      if (c1 && c2 && c1.pairId === c2.pairId) {
        AudioManager.playStarCollect();
        const nextMatched = [...matchedPairs, c1.pairId];
        setMatchedPairs(nextMatched);
        setFlippedUids([]);
        setLockBoard(false);

        if (nextMatched.length === BIRA_PAIRS.length) {
          const totalMoves = moves + 1;
          const scorePct = Math.max(70, Math.min(100, 100 - Math.max(0, totalMoves - 6) * 4));
          finishGame(scorePct);
        }
      } else {
        flipTimer.current = window.setTimeout(() => {
          setFlippedUids([]);
          setLockBoard(false);
        }, 820);
      }
    }
  };

  const progressPct = useMemo(() => {
    if (academyId === 'bira') {
      return Math.round((matchedPairs.length / BIRA_PAIRS.length) * 100);
    }
    return Math.round(((finished || review ? totalRounds : roundIdx) / totalRounds) * 100);
  }, [academyId, matchedPairs.length, finished, roundIdx, review]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(8, 14, 21, 0.8)' }}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border border-white/15 shadow-2xl overflow-hidden text-slate-100"
        style={{ backgroundColor: '#121e29' }}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 bg-[#0d1720] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-slate-950"
              style={{ backgroundColor: meta.accent }}
            >
              <HeaderIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Gamepad2 className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-pink-300">
                  {ui.minigameTag}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white truncate">{meta.title[language]}</h2>
              <p className="text-xs text-slate-400 truncate">{meta.subtitle[language]}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            aria-label={ui.closeLabel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Progress & Streak Strip */}
        <div className="px-5 py-2.5 bg-[#0f1a24] border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex-1 flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${Math.max(5, progressPct)}%`, backgroundColor: meta.accent }}
              />
            </div>
            <span className="text-xs font-mono-num text-slate-300 shrink-0">
              {academyId === 'bira'
                ? `${matchedPairs.length}/${BIRA_PAIRS.length} ${ui.minigamePairs}`
                : review
                  ? t('Repaso', 'Berrikuspena', 'Review') + ' · ' + misses.length
                  : `${ui.roundLabel} ${Math.min(totalRounds, roundIdx + 1)}/${totalRounds}`}
            </span>
          </div>

          {academyId !== 'bira' ? (
            <div className="inline-flex items-center gap-1.5 text-xs font-bold font-mono-num text-amber-300 shrink-0">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              {ui.streakLabel} ×{streak}
            </div>
          ) : (
            <div className="text-xs font-mono-num text-emerald-300 shrink-0">
              {ui.minigameAttempts}: {moves}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto ikasi-scroll space-y-5">
          {finished ? (
            <div className="py-6 text-center space-y-4">
              <div
                className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-slate-950"
                style={{ backgroundColor: meta.accent }}
              >
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white">{ui.minigameCompletedTitle}</h3>
                {academyId !== 'bira' && (
                  <p>
                    {t('A la primera', 'Lehen saiakeran', 'First try')} · {correctCount}/{totalRounds}
                  </p>
                )}
                {academyId !== 'bira' && correctCount === 0 && (
                  <p>
                    {t(
                      'Repaso completado. Vuelve a jugar para ganar XP sin ayuda.',
                      'Berrikuspena amaituta. Jokatu berriro laguntzarik gabe XP lortzeko.',
                      'Review complete. Play again to earn XP without help.'
                    )}
                  </p>
                )}
                <p className="text-sm text-slate-300 mt-1">
                  {academyId === 'bira'
                    ? language === 'eu'
                      ? `6 bikoteak ${moves} saiakeratan lotu dituzu.`
                      : language === 'en'
                        ? `You matched all 6 Basque word pairs in ${moves} moves.`
                        : `Has emparejado las 6 palabras mágicas en euskera en ${moves} intentos.`
                    : language === 'eu'
                      ? `Lehen saiakeran, ${totalRounds} erronkatik ${correctCount} · Boladarik onena ×${bestStreak}.`
                      : language === 'en'
                        ? `First try, ${correctCount} of ${totalRounds} · Best streak ×${bestStreak}.`
                        : `A la primera, ${correctCount} de ${totalRounds} · Mejor racha de ×${bestStreak}.`}
                </p>
              </div>
              <Apply id={academyId} lang={language} />
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-semibold text-white transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  {ui.playAgain}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-950 transition-colors"
                  style={{ backgroundColor: meta.accent }}
                >
                  {ui.backToWorld}
                </button>
              </div>
            </div>
          ) : academyId === 'ku' ? (
            /* ==================== KU: TORRE DE CÁLCULO ==================== */
            <div className="grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-5 items-center">
              {/* Animated SVG Skyscraper Tower */}
              <div className="p-3 rounded-xl bg-[#0d1720] border border-white/10 flex flex-col items-center">
                <svg viewBox="0 0 110 175" className="w-28 h-44">
                  <rect x="10" y="156" width="90" height="12" rx="4" fill="#1e3a8a" />
                  {[0, 1, 2, 3, 4, 5].map((floor) => {
                    const built = floor < correctCount;
                    const y = 134 - floor * 21;
                    const w = 74 - floor * 5;
                    const x = (110 - w) / 2;
                    return (
                      <g key={floor}>
                        <rect
                          x={x}
                          y={y}
                          width={w}
                          height="17"
                          rx="3"
                          fill={built ? (floor % 2 === 0 ? '#38bdf8' : '#facc15') : '#1e293b'}
                          stroke={built ? '#e0f2fe' : '#334155'}
                          strokeWidth="1.2"
                        />
                        {built && (
                          <text
                            x="55"
                            y={y + 12}
                            textAnchor="middle"
                            fontSize="9"
                            fontWeight="700"
                            fill="#0f172a"
                          >
                            Piso {floor + 1}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
                <span className="text-xs font-mono-num text-sky-300 font-semibold mt-1">
                  {correctCount}/6 pisos
                </span>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#0d1720] border border-sky-400/25">
                  <div className="text-xs font-semibold text-sky-300">Reto de Ingeniería #{roundIdx + 1}</div>
                  <h3 className="text-xl font-bold text-white mt-1">{KU_ROUNDS[roundIdx].prompt}</h3>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {options(KU_ROUNDS[roundIdx].options).map((opt) => {
                    const isPicked = selectedOption === opt;
                    const isAnswer = opt === KU_ROUNDS[roundIdx].answer;
                    let cls = 'bg-[#0e1821] border-white/12 hover:border-sky-400/70 text-white';
                    if (selectedOption) {
                      if (isAnswer) cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-200';
                      else if (isPicked) cls = 'bg-rose-500/25 border-rose-400 text-rose-200';
                      else cls = 'bg-[#0e1821] border-white/5 text-slate-500';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(selectedOption)}
                        onClick={() => handleAnswerQuiz(opt)}
                        className={`p-3.5 rounded-xl border text-base font-bold font-mono-num transition-colors ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {feedback && (
                  <div
                    className={`p-3 rounded-xl text-xs font-medium border ${
                      feedback.ok
                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                        : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                    }`}
                  >
                    {feedback.text}
                  </div>
                )}
              </div>
            </div>
          ) : academyId === 'doinu' ? (
            /* ==================== DOINU: OÍDO SINFÓNICO ==================== */
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-[#0d1720] border border-amber-400/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-amber-300">
                    Desafío Auditivo #{roundIdx + 1}
                    <details className="mt-1 text-slate-200">
                      <summary>
                        {t(
                          'Ver frecuencias y timbre',
                          'Ikusi maiztasunak eta tinbrea',
                          'Show frequencies and tone'
                        )}
                      </summary>
                      {DOINU_ROUNDS[roundIdx].notes.map((n) => Math.round(n)).join(' → ')} Hz ·{' '}
                      {DOINU_ROUNDS[roundIdx].voice === 'txalaparta'
                        ? t('Golpe seco y breve', 'Kolpe lehor eta laburra', 'Short, dry attack')
                        : DOINU_ROUNDS[roundIdx].voice === 'crystal'
                          ? t('Brillante y sostenido', 'Distiratsua eta luzea', 'Bright and sustained')
                          : t('Ataque claro y suave caída', 'Hasiera argia eta amaiera leuna', 'Clear onset, soft decay')}
                    </details>
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">{DOINU_ROUNDS[roundIdx].prompt}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => playCurrentEarRound(roundIdx)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm shrink-0 transition-colors"
                >
                  <Volume2 className="w-4 h-4" />
                  Escuchar de nuevo
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {options(DOINU_ROUNDS[roundIdx].options).map((opt) => {
                  const isPicked = selectedOption === opt;
                  const isAnswer = opt === DOINU_ROUNDS[roundIdx].answer;
                  let cls = 'bg-[#0e1821] border-white/12 hover:border-amber-400/70 text-white';
                  if (selectedOption) {
                    if (isAnswer) cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-200';
                    else if (isPicked) cls = 'bg-rose-500/25 border-rose-400 text-rose-200';
                    else cls = 'bg-[#0e1821] border-white/5 text-slate-500';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(selectedOption)}
                      onClick={() => handleAnswerQuiz(opt)}
                      className={`p-3.5 rounded-xl border text-left text-sm font-semibold transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {feedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium border ${
                    feedback.ok
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                      : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                  }`}
                >
                  {feedback.text}
                </div>
              )}
            </div>
          ) : academyId === 'bira' ? (
            /* ==================== BIRA: MEMORIA MÁGICA EN EUSKERA ==================== */
            <div className="space-y-4">
              <p className="text-xs text-slate-300">
                {t(
                  'Empareja cada palabra en euskera con su significado en castellano.',
                  'Lotu euskarazko hitz bakoitza gaztelaniazko esanahiarekin.',
                  'Match each Basque word to its English meaning.'
                )}
              </p>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {deck.map((card) => {
                  const isMatched = matchedPairs.includes(card.pairId);
                  const isOpen = isMatched || flippedUids.includes(card.uid);
                  return (
                    <button
                      key={card.uid}
                      type="button"
                      onClick={() => handleFlipCard(card)}
                      className={`h-24 rounded-xl border p-2.5 flex flex-col items-center justify-center gap-1.5 text-center transition-all ${
                        isMatched
                          ? 'bg-emerald-500/20 border-emerald-400 text-white'
                          : isOpen
                            ? 'bg-[#1a2c3a] border-amber-300 text-white'
                            : 'bg-[#0d1720] border-white/12 hover:border-emerald-400/60 text-slate-400'
                      }`}
                    >
                      {isOpen ? (
                        <>
                          {isMatched && renderPairIcon(card.iconKey)}
                          <span className="text-sm font-bold leading-tight">{card.text}</span>
                          <span
                            className={`text-[10px] font-semibold uppercase tracking-wider ${
                              card.lang === 'eu' ? 'text-emerald-300' : 'text-amber-300'
                            }`}
                          >
                            {card.lang === 'eu' ? 'Euskara' : card.lang === 'en' ? 'English' : 'Español'}
                          </span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5 text-emerald-400/75" />
                          <span className="text-[11px] font-medium text-slate-400">Runa</span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : academyId === 'natura' ? (
            /* ==================== NATURA: EXPLORADOR DE FLORA Y FAUNA ==================== */
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0d1720] border border-emerald-400/25">
                <div className="text-xs font-semibold text-emerald-300">
                  {NATURA_ROUNDS[roundIdx].category[language]} · #{roundIdx + 1}
                </div>
                <h3 className="text-lg font-bold text-white mt-1">
                  {NATURA_ROUNDS[roundIdx].prompt[language]}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {options(NATURA_ROUNDS[roundIdx].options[language]).map((opt) => {
                  const isPicked = selectedOption === opt;
                  const isAnswer =
                    opt === NATURA_ROUNDS[roundIdx].options[language][NATURA_ROUNDS[roundIdx].answerIdx];
                  let cls = 'bg-[#0e1821] border-white/12 hover:border-emerald-400/70 text-white';
                  if (selectedOption) {
                    if (isAnswer) cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-200';
                    else if (isPicked) cls = 'bg-rose-500/25 border-rose-400 text-rose-200';
                    else cls = 'bg-[#0e1821] border-white/5 text-slate-500';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(selectedOption)}
                      onClick={() => handleAnswerQuiz(opt)}
                      className={`p-3.5 rounded-xl border text-left text-sm font-semibold transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {feedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium border ${
                    feedback.ok
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                      : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                  }`}
                >
                  {feedback.text}
                </div>
              )}
            </div>
          ) : academyId === 'historia' ? (
            /* ==================== HISTORIA: DETECTIVE DE RELIQUIAS ==================== */
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0d1720] border border-amber-400/25">
                <div className="text-xs font-semibold text-amber-300">
                  {HISTORIA_ROUNDS[roundIdx].category[language]} · #{roundIdx + 1}
                </div>
                <h3 className="text-lg font-bold text-white mt-1">
                  {HISTORIA_ROUNDS[roundIdx].prompt[language]}
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {options(HISTORIA_ROUNDS[roundIdx].options[language]).map((opt) => {
                  const isPicked = selectedOption === opt;
                  const isAnswer =
                    opt === HISTORIA_ROUNDS[roundIdx].options[language][HISTORIA_ROUNDS[roundIdx].answerIdx];
                  let cls = 'bg-[#0e1821] border-white/12 hover:border-amber-400/70 text-white';
                  if (selectedOption) {
                    if (isAnswer) cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-200';
                    else if (isPicked) cls = 'bg-rose-500/25 border-rose-400 text-rose-200';
                    else cls = 'bg-[#0e1821] border-white/5 text-slate-500';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(selectedOption)}
                      onClick={() => handleAnswerQuiz(opt)}
                      className={`p-3.5 rounded-xl border text-left text-sm font-semibold transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {feedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium border ${
                    feedback.ok
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                      : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                  }`}
                >
                  {feedback.text}
                </div>
              )}
            </div>
          ) : (
            /* ==================== ZIENTZIA: EXPLORADOR DEL COSMOS ==================== */
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0d1720] border border-cyan-400/25">
                <div className="text-xs font-semibold text-cyan-300">
                  {ZIENTZIA_ROUNDS[roundIdx].category} · #{roundIdx + 1}
                </div>
                <h3 className="text-lg font-bold text-white mt-1">{ZIENTZIA_ROUNDS[roundIdx].prompt}</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {options(ZIENTZIA_ROUNDS[roundIdx].options).map((opt) => {
                  const isPicked = selectedOption === opt;
                  const isAnswer = opt === ZIENTZIA_ROUNDS[roundIdx].answer;
                  let cls = 'bg-[#0e1821] border-white/12 hover:border-cyan-400/70 text-white';
                  if (selectedOption) {
                    if (isAnswer) cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-200';
                    else if (isPicked) cls = 'bg-rose-500/25 border-rose-400 text-rose-200';
                    else cls = 'bg-[#0e1821] border-white/5 text-slate-500';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(selectedOption)}
                      onClick={() => handleAnswerQuiz(opt)}
                      className={`p-3.5 rounded-xl border text-left text-sm font-semibold transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {feedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium border ${
                    feedback.ok
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                      : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                  }`}
                >
                  {feedback.text}
                </div>
              )}
            </div>
          )}
          {feedback && !finished && (
            <button
              type="button"
              className="w-full rounded-xl bg-emerald-300 px-4 py-3 font-bold text-slate-950"
              onClick={advance}
            >
              {review && !feedback.ok
                ? t('Intentar de nuevo', 'Saiatu berriro', 'Try again')
                : t('Continuar', 'Jarraitu', 'Continue')}{' '}
              →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

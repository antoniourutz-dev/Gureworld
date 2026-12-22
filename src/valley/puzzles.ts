import type { WorldId, AppLanguage } from '../types/world';
import type { Stop } from './learning';

export const translator = (lang: AppLanguage) => (es: string, eu: string, en: string) =>
  lang === 'eu' ? eu : lang === 'en' ? en : es;

export function names(lang: AppLanguage): Record<WorldId, string> {
  const t = translator(lang);
  return {
    arte: t('Arte', 'Artea', 'Art'),
    historia: t('Historia', 'Historia', 'History'),
    zientzia: t('Ciencias', 'Zientziak', 'Science'),
    natura: t('Naturaleza', 'Natura', 'Nature'),
    ku: t('Matemáticas', 'Matematika', 'Maths'),
    bira: t('Euskera', 'Euskara', 'Basque'),
    doinu: t('Música', 'Musika', 'Music'),
  };
}

export interface Puzzle {
  kind: 'order' | 'sum' | 'melody' | 'word';
  prompt: string;
  hint: string;
  why: string;
  tiles: string[];
  answer: number[];
  target?: number;
  unit?: string;
  clue?: string;
}

export const pitches = [261.63, 293.66, 329.63, 392, 440];

export function matches(puzzle: Puzzle, picks: number[]) {
  if (picks.length !== puzzle.answer.length || picks.some((i) => !puzzle.tiles[i])) return false;
  if (puzzle.kind !== 'melody' && new Set(picks).size !== picks.length) return false;
  return puzzle.kind === 'sum'
    ? picks.reduce((v, i) => v + Number(puzzle.tiles[i]), 0) === puzzle.target
    : picks.every((v, i) => v === puzzle.answer[i]);
}

// Stable layout on reload. Never give the solution by presenting the tiles in order.
export function tileOrder(puzzle: Puzzle, seed: number) {
  const indices = puzzle.tiles.map((_, i) => i);
  if (puzzle.kind === 'melody') return indices;
  let state = (seed + 11) * 1237;
  for (let i = indices.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  if (puzzle.kind === 'order' && matches(puzzle, indices)) indices.reverse();
  return indices;
}

export function puzzleFor({ subject, level, seed }: Stop, lang: AppLanguage): Puzzle {
  const t = translator(lang);
  const variant = seed % 2;
  const order = (prompt: string, tiles: string[], hint: string, why: string): Puzzle => ({
    kind: 'order',
    tiles,
    prompt,
    hint,
    why,
    answer: tiles.map((_, i) => i),
  });

  if (subject === 'arte') {
    const light = t('Gris claro', 'Gris argia', 'Light grey'),
      dark = t('Gris oscuro', 'Gris iluna', 'Dark grey');
    if (level === 0) {
      const pairs = [
        [t('roja y verde', 'gorria eta berdea', 'red and green'), t('Amarillo', 'Horia', 'Yellow')],
        [t('azul y verde', 'urdina eta berdea', 'blue and green'), t('Cian', 'Ziana', 'Cyan')],
        [t('roja y azul', 'gorria eta urdina', 'red and blue'), t('Magenta', 'Magenta', 'Magenta')],
      ];
      const pair = seed % 3;
      return {
        kind: 'word',
        prompt: t(
          '¿Qué color dan dos luces de igual intensidad?',
          'Zer kolore sortzen dute intentsitate bereko bi argik?',
          'What colour do two equally strong lights make?',
        ),
        clue: pairs[pair][0],
        tiles: pairs.map((p) => p[1]),
        answer: [pair],
        hint: t(
          'Imagina los píxeles de una pantalla RGB.',
          'Pentsatu RGB pantaila bateko pixeletan.',
          'Imagine the pixels of an RGB screen.',
        ),
        why: t(
          'La luz se suma. Los tres canales al máximo producen blanco.',
          'Argiak batu egiten dira. Hiru kanalak topera jarrita zuria lortzen da.',
          'Light adds up. All three channels at full power give white.',
        ),
      };
    }
    if (level === 1)
      return order(
        t(
          'Ordena los pigmentos de menor a mayor luminosidad.',
          'Ordenatu pigmentuak ilunenetik argienera.',
          'Order the pigments from darkest to lightest.',
        ),
        [t('Negro', 'Beltza', 'Black'), dark, light, t('Blanco', 'Zuria', 'White')],
        t('Empieza sin luz.', 'Hasi argirik gabe.', 'Start without light.'),
        t(
          'El valor indica lo claro u oscuro que es un tono.',
          'Balioak tonuaren argitasuna adierazten du.',
          'Value tells us how light or dark a tone is.',
        ),
      );
    return order(
      t(
        'Pinta un paisaje por capas, desde el fondo hasta el primer plano.',
        'Margotu paisaia geruzaka, hondotik lehen planora.',
        'Paint the layers from background to foreground.',
      ),
      [
        t('Cielo', 'Zerua', 'Sky'),
        t('Montes lejanos', 'Urruneko mendiak', 'Distant mountains'),
        t('Bosque al pie del monte', 'Baso bat mendi oinean', 'Forest at the foot of the mountains'),
        t('Flores a tus pies', 'Loreak zure oinetan', 'Flowers at your feet'),
      ],
      t(
        'Lo más cercano tapa parte del fondo.',
        'Hurbilen dagoenak hondoa estaltzen du.',
        'Nearer objects cover the background.',
      ),
      t(
        'La superposición da sensación de profundidad.',
        'Gainjartzeak sakontasuna adierazten du.',
        'Overlap creates depth.',
      ),
    );
  }
  if (subject === 'ku') {
    const a = 3 + (seed % 5),
      b = a + 3,
      c = b + 2;
    const count = level === 0 ? 2 : 3;
    const target = level === 0 ? a + b : level === 1 ? a + b + c : 4 * (a + 2);
    const tiles = level === 0 ? [a, b, a + 1, b + 2] : [a, b, target - a - b, a + 1, b + 1, target - 1];
    const answer = Array.from({ length: count }, (_, i) => i);
    return {
      kind: 'sum',
      tiles: tiles.map(String),
      answer,
      target,
      unit: level === 2 ? 'm' : 'kg',
      prompt:
        level === 2
          ? t(
              `Un huerto cuadrado tiene lados de ${a + 2} m. Elige 3 tramos para cercarlo sin que sobre nada.`,
              `Baratze karratuaren alde bakoitzak ${a + 2} m ditu. Aukeratu 3 zati perimetro osoa osatzeko.`,
              `Each side of a square garden is ${a + 2} m. Pick 3 lengths of fence to go all the way around it, with none left over.`,
            )
          : t(
              `El molino necesita ${target} kg de trigo. Carga exactamente ${count} sacos.`,
              `Errotak ${target} kg gari behar ditu. Kargatu ${count} zaku zehazki.`,
              `The mill needs ${target} kg of wheat. Load exactly ${count} sacks.`,
            ),
      hint:
        level === 2
          ? t(
              'Suma los cuatro lados iguales antes de elegir.',
              'Batu lau alde berdinak aukeratu aurretik.',
              'Add the four equal sides before choosing.',
            )
          : t(
              `Prueba con ${a} kg. ¿Cuánto falta para llegar a ${target}?`,
              `Hasi ${a} kg-rekin. Zenbat falta da ${target} lortzeko?`,
              `Start with ${a} kg. How much more do you need to reach ${target}?`,
            ),
      why:
        level === 2
          ? t(
              'El perímetro mide el contorno.',
              'Perimetroak ingurua neurtzen du.',
              'Perimeter measures the distance around a shape.',
            ) + ` 4 × ${a + 2} = ${target} m.`
          : t(
              'Restar lo que ya tienes del total te dice cuánto falta.',
              'Kendu daukazuna guztizkotik, zenbat falta den jakiteko.',
              'Subtract what you already have from the total to find what is missing.',
            ),
    };
  }

  if (subject === 'doinu') {
    const root = seed % 3;
    const answer = [
      [root, root + 1, root + 2],
      [root, root + 2, root + 1, root],
      [root, root, root + 2, root + 1, root],
    ][level];
    return {
      kind: 'melody',
      tiles: lang === 'en' ? ['C', 'D', 'E', 'G', 'A'] : ['Do', 'Re', 'Mi', 'Sol', 'La'],
      answer,
      prompt: t(
        'Escucha o mira las teclas. Repite la melodía del quiosco.',
        'Entzun edo begiratu teklei. Errepikatu kioskoaren doinua.',
        'Listen or watch the keys. Echo the bandstand melody.',
      ),
      hint: [
        t(
          'Sube dos pasos desde la primera nota.',
          'Igo bi urrats lehen notatik.',
          'Climb two steps from the first note.',
        ),
        t(
          'Salta una tecla y baja paso a paso.',
          'Saltatu tekla bat eta jaitsi pausoz pauso.',
          'Skip a key, then walk back down.',
        ),
        t(
          'La primera nota suena dos veces.',
          'Lehen nota bi aldiz entzuten da.',
          'The first note sounds twice.',
        ),
      ][level],
      why:
        level === 0
          ? t(
              'Cada sonido es más agudo que el anterior. Es una melodía ascendente.',
              'Soinu bakoitza aurrekoa baino altuagoa da. Goranzko doinua da.',
              'Each pitch is higher than the last. This is an ascending melody.',
            )
          : t(
              'La melodía vuelve a la nota de partida después de subir y bajar.',
              'Doinua hasierako notara itzultzen da gora eta behera egin ondoren.',
              'The melody rises and falls, ending on the starting note.',
            ),
    };
  }

  if (subject === 'bira') {
    const place = ['herri', 'etxe', 'mendi', 'baso', 'eskola', 'hiri'][seed % 6];
    const forms = [
      place.endsWith('a') ? place + 'n' : place + 'an',
      place + 'ra',
      place + 'tik',
      place + 'ko',
    ];
    const meaning = ['pueblo', 'casa', 'monte', 'bosque', 'escuela', 'ciudad'][seed % 6];
    const english = ['village', 'house', 'mountain', 'forest', 'school', 'city'][seed % 6];
    return {
      kind: 'word',
      tiles: forms,
      answer: [level],
      prompt: t(
        'Completa el mensaje de Kimu en euskera.',
        'Osatu Kimuren mezua.',
        'Complete Kimu’s message in Basque.',
      ),
      clue: ['Non? Kimu ___ dago.', 'Nora? Kimu ___ doa.', 'Nondik? Kimu ___ dator.'][level],
      hint: [
        t(
          '¿Dónde está? Busca una ubicación.',
          'Non dago? Bilatu lekua.',
          'Where is Kimu? Look for a location.',
        ),
        t(
          '¿Adónde va? Busca un destino.',
          'Nora doa? Bilatu helmuga.',
          'Where is Kimu going? Look for a destination.',
        ),
        t(
          '¿De dónde viene? Busca el origen.',
          'Nondik dator? Bilatu abiapuntua.',
          'Where is Kimu coming from? Look for the starting point.',
        ),
      ][level],
      why:
        [
          t(
            'Non? La forma en -an indica dónde está Kimu.',
            'Non? -an amaierak lekua adierazten du.',
            'Non? The form ending in -an tells us where Kimu is.',
          ),
          t(
            'Nora? -ra indica el destino del movimiento.',
            'Nora? -ra atzizkiak helmuga adierazten du.',
            'Nora? The ending -ra marks the destination.',
          ),
          t(
            'Nondik? -tik indica el lugar de procedencia.',
            'Nondik? -tik atzizkiak jatorria adierazten du.',
            'Nondik? The ending -tik marks the point of origin.',
          ),
        ][level] +
        ' ' +
        t(`«${place}» significa «${meaning}».`, `Oinarria «${place}» da.`, `“${place}” means “${english}”.`),
    };
  }

  if (subject === 'natura') {
    if (level === 0)
      return order(
        t(
          'Haz crecer un árbol desde el principio.',
          'Hazi zuhaitz bat hasieratik.',
          'Grow a tree from the very beginning.',
        ),
        [
          variant ? t('Bellota', 'Ezkurra', 'Acorn') : t('Semilla', 'Hazia', 'Seed'),
          t('Brote', 'Kimua', 'Sprout'),
          t('Árbol joven', 'Zuhaitz gaztea', 'Sapling'),
          t('Árbol adulto', 'Zuhaitz heldua', 'Mature tree'),
        ],
        t(
          'El brote asoma antes de que haya tronco.',
          'Kimua enborra baino lehen agertzen da.',
          'A sprout emerges before a trunk forms.',
        ),
        t(
          'La semilla germina. El brote crece hasta que el árbol adulto puede producir nuevas semillas.',
          'Hazia ernetzen da. Kimua hazi eta zuhaitz helduak hazi berriak sor ditzake.',
          'The seed germinates. The sprout grows until the mature tree can produce new seeds.',
        ),
      );
    if (level === 1)
      return order(
        t(
          'Ordena el ciclo de vida desde el huevo.',
          'Ordenatu bizi-zikloa arrautzatik hasita.',
          'Order the life cycle from the egg.',
        ),
        [
          t('Huevo', 'Arrautza', 'Egg'),
          ...(variant
            ? [
                t('Renacuajo', 'Zapaburua', 'Tadpole'),
                t('Rana joven', 'Igel gaztea', 'Froglet'),
                t('Rana adulta', 'Igel heldua', 'Adult frog'),
              ]
            : [
                t('Oruga', 'Beldarra', 'Caterpillar'),
                t('Crisálida', 'Krisalida', 'Chrysalis'),
                t('Mariposa', 'Tximeleta', 'Butterfly'),
              ]),
        ],
        variant
          ? t(
              'La cola aparece antes que las patas.',
              'Isatsa hankak baino lehen agertzen da.',
              'The tail appears before the legs.',
            )
          : t(
              'La oruga come hojas antes de transformarse.',
              'Beldarrak hostoak jaten ditu eraldatu aurretik.',
              'The caterpillar eats leaves before transforming.',
            ),
        t(
          'En la metamorfosis, el cuerpo de la larva se transforma hasta adquirir la forma adulta.',
          'Metamorfosian larbaren gorputza aldatu egiten da heldu bihurtu arte.',
          'During metamorphosis, the larva changes into its adult form.',
        ),
      );
    return order(
      t(
        'Sigue la energía desde la planta hasta el último depredador.',
        'Jarraitu energiari landaretik azken harrapariraino.',
        'Follow energy from the plant to the final predator.',
      ),
      variant
        ? [
            t('Hierba', 'Belarra', 'Grass'),
            t('Saltamontes', 'Matxinsaltoa', 'Grasshopper'),
            t('Rana', 'Igela', 'Frog'),
            t('Garza', 'Lertxuna', 'Heron'),
          ]
        : [
            t('Hoja', 'Hostoa', 'Leaf'),
            t('Oruga', 'Beldarra', 'Caterpillar'),
            t('Herrerillo', 'Amilotxa', 'Blue tit'),
            t('Gavilán', 'Gabiraia', 'Sparrowhawk'),
          ],
      t(
        'El insecto se alimenta de la planta.',
        'Intsektuak landarea jaten du.',
        'The insect feeds on the plant.',
      ),
      t(
        'Cada flecha va del alimento al animal que lo come. Así se transfiere energía.',
        'Geziak elikagaitik hura jaten duen animaliara doaz. Horrela igarotzen da energia.',
        'Each arrow points from food to the animal eating it. This is how energy travels.',
      ),
    );
  }

  if (subject === 'zientzia') {
    if (level === 0)
      return order(
        t(
          'Ordena estos planetas desde el más cercano al Sol.',
          'Ordenatu planeta hauek Eguzkitik hurbilen dagoenetik hasita.',
          'Order these planets, starting closest to the Sun.',
        ),
        variant
          ? [
              t('Júpiter', 'Jupiter', 'Jupiter'),
              t('Saturno', 'Saturno', 'Saturn'),
              t('Urano', 'Urano', 'Uranus'),
              t('Neptuno', 'Neptuno', 'Neptune'),
            ]
          : [
              t('Mercurio', 'Merkurio', 'Mercury'),
              t('Venus', 'Artizarra', 'Venus'),
              t('Tierra', 'Lurra', 'Earth'),
              t('Marte', 'Marte', 'Mars'),
            ],
        variant
          ? t(
              'Júpiter es el quinto planeta. Neptuno, el octavo.',
              'Jupiter bosgarrena da eta Neptuno zortzigarrena.',
              'Jupiter is fifth. Neptune is eighth.',
            )
          : t(
              'La Tierra es el tercer planeta, justo antes de Marte.',
              'Lurra hirugarrena da, Marteren aurretik.',
              'Earth comes third, just before Mars.',
            ),
        t(
          'Cuanto más lejos del Sol está un planeta, más tarda en completar una órbita.',
          'Planeta bat Eguzkitik zenbat eta urrunago egon, orduan eta denbora gehiago behar du orbita osatzeko.',
          'The farther a planet is from the Sun, the longer it takes to orbit once.',
        ),
      );
    if (level === 1)
      return order(
        t(
          'Ordena de menor a mayor tamaño.',
          'Ordenatu txikienetik handienera.',
          'Arrange from smallest to largest.',
        ),
        [
          t('Luna', 'Ilargia', 'Moon'),
          variant ? t('Marte', 'Marte', 'Mars') : t('Tierra', 'Lurra', 'Earth'),
          t('Júpiter', 'Jupiter', 'Jupiter'),
          t('Sol', 'Eguzkia', 'Sun'),
        ],
        t(
          'Júpiter es el planeta más grande. El Sol es una estrella.',
          'Jupiter planetarik handiena da. Eguzkia izar bat da.',
          'Jupiter is the largest planet. The Sun is a star.',
        ),
        t(
          'El diámetro del Sol es unas diez veces el de Júpiter.',
          'Eguzkiaren diametroa Jupiterrena halako hamar da gutxi gorabehera.',
          'The Sun is about ten times as wide as Jupiter.',
        ),
      );
    return order(
      t(
        'Reconstruye el viaje de una gota desde el mar hasta que regresa.',
        'Osatu ur tantaren bidaia itsasotik abiatu eta itzuli arte.',
        'Trace a drop of water from the sea and back.',
      ),
      [
        t('Evaporación', 'Lurruntzea', 'Evaporation'),
        t('Condensación', 'Kondentsazioa', 'Condensation'),
        variant ? t('Nieve', 'Elurra', 'Snow') : t('Lluvia', 'Euria', 'Rain'),
        t('Río al mar', 'Ibaia itsasora', 'River to sea'),
      ],
      t(
        'El Sol calienta el agua. El vapor se enfría y forma gotas.',
        'Eguzkiak ura berotzen du. Lurruna hoztu eta tantak sortzen dira.',
        'The Sun warms water. Water vapour cools and forms droplets.',
      ),
      t(
        'El agua cambia de estado y vuelve al mar. El ciclo puede volver a empezar.',
        'Ura egoeraz aldatu eta itsasora itzultzen da. Zikloa berriz has daiteke.',
        'Water changes state and returns to the sea. The cycle can begin again.',
      ),
    );
  }

  const prompt = t(
    'Restaura la línea del tiempo del castillo. Empieza por lo más antiguo.',
    'Osatu gazteluko denbora-lerroa. Hasi zaharrenetik.',
    'Restore the castle timeline. Start with the earliest event.',
  );
  if (level === 0)
    return order(
      prompt,
      [
        t('Prehistoria', 'Historiaurrea', 'Prehistory'),
        t('Edad Antigua', 'Antzinaroa', 'Ancient history'),
        t('Edad Media', 'Erdi Aroa', 'Middle Ages'),
        variant
          ? t('Edad Contemporánea', 'Aro Garaikidea', 'Contemporary era')
          : t('Edad Moderna', 'Aro Modernoa', 'Early modern era'),
      ],
      t(
        'Piensa en pinturas rupestres, Roma y castillos medievales.',
        'Pentsatu labar-pinturetan, Erroman eta Erdi Aroko gazteluetan.',
        'Think of cave paintings, Rome and medieval castles.',
      ),
      t(
        'Esta división en edades ayuda a ordenar la historia europea. Otras regiones usan periodos diferentes.',
        'Aro hauek Europako historia antolatzeko balio dute. Beste lurralde batzuetan bestelako aldiak erabiltzen dira.',
        'These periods help organise European history. Other regions use different periods.',
      ),
    );
  if (level === 1)
    return order(
      prompt,
      [
        t('Imprenta de Gutenberg', 'Gutenbergen inprenta', 'Gutenberg’s press'),
        t('Vuelta al mundo de Elcano', 'Elkanoren mundu bira', 'Elcano’s circumnavigation'),
        variant
          ? t('Primer vuelo de los Wright', 'Wright anaien lehen hegaldia', 'Wrights’ first flight')
          : t('Primer tren de vapor', 'Lehen lurrun-trena', 'First steam train'),
        t('Llegada a la Luna', 'Ilargiratzea', 'Moon landing'),
      ],
      t(
        'La imprenta de Gutenberg ya existía cuando Elcano volvió en 1522.',
        'Elkano 1522an itzuli zenean Gutenbergen inprenta asmatuta zegoen.',
        'Gutenberg’s press existed when Elcano returned in 1522.',
      ),
      t(
        'La imprenta europea de tipos móviles precedió al viaje de Elcano. La humanidad llegó a la Luna en 1969.',
        'Europako letra mugikorreko inprenta Elkanoren bidaia baino lehenagokoa da. Gizakia 1969an iritsi zen Ilargira.',
        'European movable-type printing predates Elcano’s voyage. People reached the Moon in 1969.',
      ),
    );
  const bc = t('a. C.', 'K.a.', 'BCE'),
    ad = t('d. C.', 'K.o.', 'CE');
  return order(
    prompt,
    [
      bc === 'K.a.' ? 'K.a. 500' : '500 ' + bc,
      bc === 'K.a.' ? 'K.a. 20' : '20 ' + bc,
      ad === 'K.o.' ? 'K.o. 50' : '50 ' + ad,
      variant ? '1522' : '1181',
    ],
    t(
      'Antes de Cristo, un número mayor indica una fecha más antigua.',
      'Kristo aurreko urteetan, zenbaki handiagoak urte zaharragoa adierazten du.',
      'For BCE dates, a larger number means an earlier year.',
    ),
    t(
      'Del año 500 a. C. al 20 a. C. pasan 480 años. Después del cambio de era, los números aumentan.',
      'K.a. 500etik K.a. 20ra 480 urte igaro ziren. Aroa aldatu ondoren zenbakiak handituz doaz.',
      '480 years pass from 500 BCE to 20 BCE. After the change of era, the numbers increase.',
    ),
  );
}

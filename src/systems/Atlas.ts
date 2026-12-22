import type { AcademyId, AppLanguage, PedagogicalProgress } from '../types/world';
import { currentStreak, dateKey, studyDay } from '../valley/learning';
import { translator } from '../valley/puzzles';

export const worlds: AcademyId[] = ['natura', 'bira', 'ku', 'doinu', 'historia', 'zientzia'];
export const alphabet = 'EGUZKI';
export const friends = [
  { name: 'Iratxo', color: '#33be91', trim: '#c4f567', mark: 'leaf' },
  { name: 'Luma', color: '#f47b44', trim: '#ffcf56', mark: 'fox' },
  { name: 'Lau', color: '#389cf0', trim: '#a2f5fc', mark: 'rabbit' },
  { name: 'Txio', color: '#a071e9', trim: '#fd9bc6', mark: 'owl' },
  { name: 'Ortz', color: '#ecac3f', trim: '#ff7049', mark: 'lynx' },
  { name: 'Izar', color: '#5969d8', trim: '#68ede8', mark: 'star' },
] as const;
export type Run = { n: number; day: number | null };
export type Atlas = {
  results: boolean[];
  assisted: boolean;
  equipped: number | null;
  lastDay: number | null;
  hintDay: number | null;
  discoveries: number;
};
export const pads = [
  [-2.78, 5.1],
  [0, 5.1],
  [2.78, 5.1],
];
export const nests = [
  [-6, -4],
  [7, 1],
  [-6, 1],
  [6, -4],
  [-6, 2],
  [6, -1],
];
export const indexOfRun = (run: Run) => Math.floor(run.n / 2);
export const dailyRun = (day = studyDay()): Run => ({ day, n: 2 * (day % 6) });
export function restoreAtlas(raw?: Atlas): Atlas {
  const results =
    Array.isArray(raw?.results) &&
    raw.results.length <= 12 &&
    raw.results.every((x) => typeof x === 'boolean')
      ? [...raw.results]
      : [];
  const valid = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
  return {
    results,
    assisted: raw?.assisted === true,
    equipped: valid(raw?.equipped) && raw.equipped < Math.floor(results.length / 2) ? raw.equipped : null,
    lastDay: valid(raw?.lastDay) ? raw.lastDay : null,
    hintDay: valid(raw?.hintDay) ? raw.hintDay : null,
    discoveries: valid(raw?.discoveries) ? raw.discoveries : 0,
  };
}

export function titleFor(i: number, lang: AppLanguage) {
  const t = translator(lang);
  return [
    t('El bosque que escribe', 'Idazten duen basoa', 'The writing forest'),
    t('El puente que canta', 'Kantatzen duen zubia', 'The singing bridge'),
    t('La última sombra', 'Azken itzala', 'The last shadow'),
  ][Math.floor(i / 2)];
}
export function ending(i: number, lang: AppLanguage) {
  const t = translator(lang);
  return [
    t(
      '¡E! Esta semilla tiene una letra. Luma vio caer otra sobre el bosque de las palabras.',
      'E! Haziak letra bat dauka. Lumak beste bat ikusi du hitzen basoan.',
      'E! This seed carries a letter. Luma saw another fall in the forest of words.',
    ),
    t(
      'EG… El mensaje dice que crucemos un puente. ¿Cómo, si solo quedan las piezas?',
      'EG… Zubia zeharkatu behar dugu. Baina piezak baino ez dira geratzen!',
      'EG… The message says to cross a bridge. How, with only loose pieces?',
    ),
    t(
      'EGU… ¡Las tablas suenan al pisarlas! Txio reconoce la canción, pero le falta el final.',
      'EGU… Oholek soinua egiten dute! Txiok abestia ezagutzen du, baina amaiera falta zaio.',
      'EGU… The planks sing! Txio knows the tune, but the ending is missing.',
    ),
    t(
      'EGUZ… El eco ha abierto una puerta antigua. Al otro lado hay un reloj sin agujas.',
      'EGUZ… Oihartzunak ate zaharra ireki du. Beste aldean orratzik gabeko erlojua dago.',
      'EGUZ… The echo opened an ancient door. Beyond it lies a clock without hands.',
    ),
    t(
      'EGUZK… ¡Era un reloj de sol! Se ha quedado sin sombra. Izar sabe dónde buscar la luz.',
      'EGUZK… Eguzki-erlojua zen! Itzala falta zaio. Izarrek badaki argia non bilatu.',
      'EGUZK… A sundial! Its shadow is missing. Izar knows where to look for light.',
    ),
    t(
      'EGUZKI significa sol en euskera. Las seis letras eran una llamada. Mirad al este… ¡hemos devuelto el amanecer al valle!',
      'EGUZKI! Sei letrak dei bat ziren. Begiratu ekialdera… Egunsentia itzuli da haranera!',
      'EGUZKI means sun in Basque. Six letters calling it home. Look east… dawn has returned to the valley!',
    ),
  ][i];
}
export type Riddle = {
  line: string;
  prompt: string;
  tiles: string[];
  answer: number[];
  hint: string;
  why: string;
  music?: boolean;
  tones?: number[];
};
export function riddle(run: Run, lang: AppLanguage): Riddle {
  const t = translator(lang);
  if (run.day !== null) return dailyRiddle(run.day, lang);
  const note = lang === 'en' ? ['C', 'D', 'E', 'G', 'A'] : ['Do', 'Re', 'Mi', 'Sol', 'La'];
  return [
    {
      line: t(
        'Ha desaparecido el amanecer. En el barro, Iratxo encuentra una semilla con alas.',
        'Egunsentia desagertu da. Iratxok hazi hegodun bat aurkitu du lokatzetan.',
        'Dawn has vanished. Iratxo finds a winged seed in the mud.',
      ),
      prompt: t(
        '¿Qué puede llevarla volando?',
        'Zerk eraman dezake hegan?',
        'What can carry it through the air?',
      ),
      tiles: [
        t('La raíz', 'Sustraiak', 'Root'),
        t('El viento', 'Haizeak', 'Wind'),
        t('La roca', 'Harriak', 'Rock'),
      ],
      answer: [1],
      hint: t(
        'Las alas frenan su caída, como un paracaídas.',
        'Hegoek erorketa moteltzen dute, jausgailuak bezala.',
        'Wings slow its fall like a parachute.',
      ),
      why: t(
        'El viento puede llevar la semilla lejos del árbol.',
        'Haizeak hazia zuhaitzetik urrun eraman dezake.',
        'The wind can carry a seed far from its tree.',
      ),
    },
    {
      line: t(
        'Iratxo guarda una semilla de judía. El primer brote esconde una letra.',
        'Iratxok babarrun bat gorde du. Lehen kimuan letra bat dago.',
        'Iratxo kept a bean. Its first shoot hides a letter.',
      ),
      prompt: t(
        'Ordena el crecimiento desde la semilla.',
        'Ordenatu hazkundea hazitik hasita.',
        'Order the stages starting with the seed.',
      ),
      tiles: [
        t('Flor', 'Lorea', 'Flower'),
        t('Raíz', 'Sustraia', 'Root'),
        t('Semilla', 'Hazia', 'Seed'),
        t('Hojas', 'Hostoak', 'Leaves'),
      ],
      answer: [2, 1, 3, 0],
      hint: t(
        'Primero se ancla al suelo. Después asoman las hojas.',
        'Lehenik lurrean sustraitzen da. Gero hostoak ateratzen dira.',
        'It anchors in the ground before leaves appear.',
      ),
      why: t(
        'La raíz absorbe agua y las hojas captan luz.',
        'Sustraiak ura xurgatzen du eta hostoek argia hartzen dute.',
        'Roots absorb water and leaves capture light.',
      ),
    },
    {
      line: t(
        'Luma lee la corteza. «Basoan nago».',
        'Lumak azala irakurri du. «Basoan nago».',
        'Luma reads the bark. “Basoan nago.”',
      ),
      prompt: t(
        '¿Qué pregunta contesta «Estoy en el bosque»?',
        'Zein galderari erantzuten dio «Basoan nago» esaldiak?',
        'Which question does “I am in the forest” answer?',
      ),
      tiles: ['Nora?', 'Nondik?', 'Non?'],
      answer: [2],
      hint: t(
        'Es un lugar fijo. Nora indica destino y Nondik indica origen.',
        'Leku batean dago, ez da mugitzen.',
        'A fixed place. Nora asks where to, Nondik where from.',
      ),
      why: t(
        'Non pregunta dónde está alguien. Basoan significa en el bosque.',
        'Non galderak kokapena eskatzen du. Basoan da erantzuna.',
        'Non asks where someone is. Basoan means in the forest.',
      ),
    },
    {
      line: t(
        'Tres señales marcan la ruta hasta el puente.',
        'Hiru seinalek zubirako bidea erakusten dute.',
        'Three signs point the way to the bridge.',
      ),
      prompt: t(
        'Marca en orden «en el bosque», «desde el bosque», «al puente».',
        'Aukeratu lehenik kokapena, gero basoko abiapuntua eta azkenik zubiko helmuga.',
        'Pick “in the forest”, “from the forest”, “to the bridge” in order.',
      ),
      tiles: ['Zubira', 'Basoan', 'Basotik', 'Zubian'],
      answer: [1, 2, 0],
      hint: t(
        'Busca las terminaciones -an, -tik y -ra.',
        'Bilatu -an, -tik eta -ra amaierak.',
        'Find the endings -an, -tik and -ra.',
      ),
      why: t(
        'Zubian significa en el puente. Zubira marca el destino.',
        'Zubian kokapena da. Zubira, berriz, helmuga.',
        'Zubian is on the bridge. Zubira marks the destination.',
      ),
    },
    {
      line: t(
        'Lau ha encontrado tres huecos iguales en el puente.',
        'Lauk hiru hutsune berdin aurkitu ditu zubian.',
        'Lau found three equal gaps in the bridge.',
      ),
      prompt: t(
        'Entre los tres miden 18 m. ¿Cuánto mide cada hueco?',
        'Guztira 18 m dira. Zenbat neurtzen du hutsune bakoitzak?',
        'Together they span 18 m. How wide is each gap?',
      ),
      tiles: ['6 m', '9 m', '3 m'],
      answer: [0],
      hint: t(
        'Reparte 18 entre tres partes iguales.',
        'Banatu 18 hiru zati berdinetan.',
        'Share 18 in three equal parts.',
      ),
      why: '18 ÷ 3 = 6.  6 + 6 + 6 = 18 m.',
    },
    {
      line: t(
        'Ahora los tablones llevan números. Faltan los de en medio.',
        'Oholek zenbakiak dituzte. Erdikoak falta dira.',
        'The planks are numbered. The middle ones are missing.',
      ),
      prompt: t(
        'Completa los saltos iguales. 6 → … → … → … → 30',
        'Osatu jauzi berdinak. 6 → … → … → … → 30',
        'Fill the equal steps. 6 → … → … → … → 30',
      ),
      tiles: ['24', '18', '21', '12'],
      answer: [3, 1, 0],
      hint: t(
        'Cada salto mide lo mismo que un hueco.',
        'Jauzi bakoitza hutsune bat bezain luzea da.',
        'Each step is as wide as one gap.',
      ),
      why: '6 + 6 = 12 → 18 → 24 → 30.',
    },
    {
      line: t(
        'Txio oye dos golpes cortos y otro que dura el doble.',
        'Txiok bi kolpe labur eta bi aldiz luzeagoa den beste bat entzun ditu.',
        'Txio hears two short beats and one twice as long.',
      ),
      prompt: t(
        'Cada corto dura un pulso. ¿Cuántos pulsos suman?',
        'Labur bakoitzak pultsu bat irauten du. Zenbat dira guztira?',
        'Each short beat lasts one count. How many counts in all?',
      ),
      tiles: ['3', '6', '4'],
      answer: [2],
      hint: t(
        'Cuenta también el segundo pulso del sonido largo.',
        'Zenbatu soinu luzearen bigarren pultsua ere.',
        'Count the second pulse of the long sound too.',
      ),
      why: '1 + 1 + 2 = 4.',
    },
    {
      line: t(
        'Una puerta solo se abre con la melodía al revés.',
        'Atea irekitzeko doinua alderantziz jo behar da.',
        'A door opens only if the tune is played backwards.',
      ),
      prompt:
        t('Invierte esta llamada. ', 'Alderantzikatu dei hau. ', 'Reverse this call. ') +
        [0, 2, 3, 1].map((k) => note[k]).join(' · '),
      tiles: note,
      answer: [1, 3, 2, 0],
      music: true,
      hint: t(
        'Empieza por la última nota y lee hacia la izquierda.',
        'Hasi azken notatik eta irakurri ezkerrerantz.',
        'Start with the last note and read towards the left.',
      ),
      why: t(
        'Has invertido el orden sin cambiar las notas.',
        'Ordena alderantzikatu duzu notak aldatu gabe.',
        'You reversed the order and kept the notes.',
      ),
    },
    {
      line: t(
        'Ortz descubre tres objetos junto al reloj.',
        'Ortzek hiru objektu aurkitu ditu erlojuaren ondoan.',
        'Ortz finds three objects by the clock.',
      ),
      prompt: t(
        '¿Qué objeto da una fecha escrita de su propia época?',
        'Zein objektuk du bere garaiko data idatzita?',
        'Which object carries a written date from its time?',
      ),
      tiles: [
        t('Vasija lisa', 'Ontzi leuna', 'Plain pot'),
        t('Moneda de 1620', '1620ko txanpona', '1620 coin'),
        t('Piedra lisa', 'Harri leuna', 'Smooth stone'),
      ],
      answer: [1],
      hint: t('Busca el año grabado.', 'Bilatu grabatutako urtea.', 'Look for an engraved year.'),
      why: t(
        'La fecha indica cuándo se acuñó, pero pudo perderse mucho después.',
        'Datak noiz egin zuten dio. Askoz geroago galdu ahal izan zen.',
        'The date tells us when it was minted. It could have been lost much later.',
      ),
    },
    {
      line: t(
        'Al mover la moneda aparecen cuatro páginas del diario del relojero.',
        'Txanpona mugitzean erlojugilearen egunkariko lau orri agertu dira.',
        'Moving the coin reveals four pages of the clockmaker’s diary.',
      ),
      prompt: t(
        'Ordena las fechas de la más antigua a la más reciente.',
        'Ordenatu datak zaharrenetik berrienera.',
        'Sort the dates from earliest to latest.',
      ),
      tiles: ['1630', '1602', '1620', '1612'],
      answer: [1, 3, 2, 0],
      hint: t(
        'Los dos primeros dígitos coinciden. Compara los dos últimos.',
        'Lehen bi zifrak berdinak dira. Konparatu azken biak.',
        'The first two digits match. Compare the last two.',
      ),
      why: t(
        'De 1602 a 1630 pasaron 28 años.',
        '1602tik 1630era 28 urte igaro ziren.',
        '28 years passed between 1602 and 1630.',
      ),
    },
    {
      line: t(
        'Izar ha llevado el reloj a una colina despejada.',
        'Izarrek erlojua muino garbi batera eraman du.',
        'Izar has taken the clock to an open hill.',
      ),
      prompt: t(
        '¿Cuándo es más corta la sombra de un palo vertical?',
        'Noiz da laburrena makila bertikal baten itzala?',
        'When does an upright stick cast the shortest shadow?',
      ),
      tiles: [
        t('Sol alto', 'Eguzkia goian', 'High sun'),
        t('Al alba', 'Egunsentian', 'Dawn'),
        t('Al ocaso', 'Ilunabarrean', 'Dusk'),
      ],
      answer: [0],
      hint: t(
        'Imagina una linterna justo encima del palo.',
        'Imajinatu linterna makilaren gainean.',
        'Picture a torch just above the stick.',
      ),
      why: t(
        'Cuanto más alto está el sol, menos se alarga la sombra.',
        'Eguzkia zenbat eta gorago, orduan eta laburragoa da itzala.',
        'The higher the sun, the shorter the shadow.',
      ),
    },
    {
      line: t(
        'La última letra brilla en el borde del horizonte.',
        'Azken letra zeruertzean distiratzen ari da.',
        'The last letter glows at the horizon.',
      ),
      prompt: t(
        'Ordena un día desde la primera luz hasta la noche.',
        'Ordenatu eguna lehen argitik gauera.',
        'Order a day from first light to night.',
      ),
      tiles: [
        t('Ocaso', 'Ilunabarra', 'Sunset'),
        t('Alba', 'Egunsentia', 'Dawn'),
        t('Noche', 'Gaua', 'Night'),
        t('Mediodía', 'Eguerdia', 'Noon'),
      ],
      answer: [1, 3, 0, 2],
      hint: t(
        'Primero amanece y al final oscurece.',
        'Lehenik argitu eta azkenean ilundu egiten du.',
        'Light comes first and darkness last.',
      ),
      why: t(
        'La Tierra gira y el sol parece recorrer el cielo.',
        'Lurrak bira egiten du eta badirudi eguzkia zeruan mugitzen dela.',
        'Earth rotates, so the sun appears to cross our sky.',
      ),
    },
  ][run.n];
}

function dailyRiddle(day: number, lang: AppLanguage): Riddle {
  const t = translator(lang),
    i = day % 6,
    seed = Math.floor(day / 6),
    k = seed % 4;
  const line = friends[i].name + ' · ' + t('La huella de hoy', 'Gaurko aztarna', 'Today’s trail');
  const num = 3 + (seed % 9);
  const word = ['Etxe', 'Mendi', 'Herri', 'Baso'][k];
  const destination = seed % 3 === 0;
  const notes = lang === 'en' ? ['C', 'D', 'E', 'G', 'A'] : ['Do', 'Re', 'Mi', 'Sol', 'La'];
  const pairs = [
    [
      t(
        '¿Qué parte absorbe agua del suelo?',
        'Zerk xurgatzen du lurreko ura?',
        'What absorbs water from soil?',
      ),
      t('Raíz', 'Sustraia', 'Root'),
      t('Hoja', 'Hostoa', 'Leaf'),
      t('Flor', 'Lorea', 'Flower'),
      t('Mira bajo tierra.', 'Begiratu lur azpian.', 'Look underground.'),
    ],
    [
      t(
        '¿Qué visita una abeja en busca de néctar?',
        'Non bilatzen du erleak nektarra?',
        'Where does a bee seek nectar?',
      ),
      t('Flor', 'Lorean', 'Flower'),
      t('Raíz', 'Sustraian', 'Root'),
      t('Tronco', 'Enborrean', 'Trunk'),
      t(
        'Los pétalos atraen a los polinizadores.',
        'Petaloek polinizatzaileak erakartzen dituzte.',
        'Petals attract pollinators.',
      ),
    ],
    [
      t(
        '¿Qué puede volar después de ser oruga?',
        'Zerk egiten du hegan beldar izan ondoren?',
        'What can fly after being a caterpillar?',
      ),
      t('Mariposa', 'Tximeletak', 'Butterfly'),
      t('Abeja', 'Erleak', 'Bee'),
      t('Pájaro', 'Txoriak', 'Bird'),
      t(
        'Busca dos pares de alas con escamas.',
        'Bilatu ezkatadun bi hegal pare.',
        'Look for two pairs of scaly wings.',
      ),
    ],
    [
      t(
        '¿Qué necesita una planta para hacer la fotosíntesis?',
        'Zer behar du landareak fotosintesia egiteko?',
        'What does photosynthesis need?',
      ),
      t('Luz', 'Argia', 'Light'),
      t('Sonido', 'Soinua', 'Sound'),
      t('Nieve', 'Elurra', 'Snow'),
      t(
        'Las hojas captan energía del sol.',
        'Hostoek eguzkiaren energia hartzen dute.',
        'Leaves capture solar energy.',
      ),
    ],
  ][k];
  const unit = 10 + (seed % 39),
    start = 1510 + (seed % 320);
  const sun = t('Sol', 'Eguzkia', 'Sun'),
    earth = t('Tierra', 'Lurra', 'Earth'),
    moon = t('Luna', 'Ilargia', 'Moon');
  const sky = [
    [
      t(
        '¿Qué astro emite luz propia visible?',
        'Zein astrok igortzen du berezko argi ikusgaia?',
        'Which emits its own visible light?',
      ),
      sun,
      earth,
      moon,
      t('Es una estrella.', 'Izarra da.', 'It is a star.'),
    ],
    [
      t('¿Qué orbita la Luna?', 'Zeren inguruan dabil Ilargia?', 'What does the Moon orbit directly?'),
      earth,
      sun,
      t('Marte', 'Marte', 'Mars'),
      t('Es nuestro planeta.', 'Gure planeta da.', 'It is our planet.'),
    ],
    [
      t('¿Qué gira alrededor de la Tierra?', 'Zer dabil Lurraren inguruan?', 'What orbits Earth?'),
      moon,
      sun,
      t('Marte', 'Marte', 'Mars'),
      t('Es nuestro satélite natural.', 'Gure satelite naturala da.', 'It is our natural satellite.'),
    ],
    [
      t('¿Qué causa el día y la noche?', 'Zerk sortzen ditu eguna eta gaua?', 'What causes day and night?'),
      t('Rotación', 'Errotazioak', 'Rotation'),
      t('Lluvia', 'Euriak', 'Rain'),
      t('Nubes', 'Hodeiek', 'Clouds'),
      t(
        'La Tierra gira sobre su eje.',
        'Lurrak bere ardatzaren inguruan bira egiten du.',
        'Earth spins on its axis.',
      ),
    ],
  ][k];
  const [prompt, correct, a, b, hint] = [
    pairs,
    [
      destination ? 'Nora doa?' : 'Nondik dator?',
      word + (destination ? 'ra' : 'tik'),
      word + 'an',
      word + (destination ? 'tik' : 'ra'),
      destination
        ? t('Busca el destino.', 'Bilatu helmuga.', 'Find the destination.')
        : t('Busca el origen.', 'Bilatu abiapuntua.', 'Find the origin.'),
    ],
    [
      t(
        'Hay ' + num + ' conejos. ¿Cuántas patas suman?',
        num + ' untxi daude. Zenbat hanka dituzte guztira?',
        'There are ' + num + ' rabbits. How many legs in all?',
      ),
      '' + num * 4,
      '' + num * 2,
      '' + num * 3,
      num + ' × 4',
    ],
    [
      t('¿Qué nota suena más aguda?', 'Zein nota da altuena?', 'Which note is highest?'),
      notes[(k % 3) + 2],
      notes[k % 3],
      notes[(k % 3) + 1],
      notes.join(' → '),
    ],
    [
      t('¿Cuántos años pasaron?', 'Zenbat urte igaro ziren?', 'How many years passed?') +
        ' ' +
        start +
        ' → ' +
        (start + unit),
      '' + unit,
      '' + (unit + 1),
      '' + (unit - 2),
      start + unit + ' − ' + start,
    ],
    sky,
  ][i];
  const tiles = [a, b];
  const pos = (seed * 7 + i) % 3;
  tiles.splice(pos, 0, correct);
  return {
    line,
    prompt,
    tiles,
    answer: [pos],
    tones: i === 3 ? tiles.map((key) => notes.indexOf(key)) : undefined,
    hint,
    why: correct + ' · ' + hint,
  };
}
export function matchesRiddle(run: Run, picks: number[]) {
  const expected = riddle(run, 'es').answer;
  return expected.length === picks.length && expected.every((x, j) => picks[j] === x);
}
export function answerAtlas(
  p: PedagogicalProgress,
  run: Run,
  picks: number[] | null,
  today = studyDay(),
): PedagogicalProgress {
  if (!Number.isInteger(run.n) || run.n < 0 || run.n >= 12) return p;
  const a = p.atlas,
    isDaily = run.day !== null;
  if (
    isDaily
      ? run.day !== today || dailyRun(today).n !== run.n || a.lastDay === today
      : run.n !== a.results.length
  )
    return p;
  if (!picks || !matchesRiddle(run, picks)) {
    return { ...p, atlas: { ...a, ...(isDaily ? { hintDay: today } : { assisted: true }) } };
  }
  const companion = run.n % 2 === 1,
    done = !isDaily && run.n === 11;
  const atlas: Atlas = isDaily
    ? { ...a, lastDay: today, discoveries: a.discoveries + 1 }
    : {
        ...a,
        results: [...a.results, !a.assisted],
        assisted: false,
        equipped: companion ? indexOfRun(run) : a.equipped,
      };
  return {
    ...p,
    atlas,
    totalPoints: p.totalPoints + (isDaily ? 20 : companion ? 40 : 15),
    coins: p.coins + (isDaily ? 4 : companion ? 10 : 2),
    studyStreakDays: p.lastStudyDate === dateKey(today) ? p.studyStreakDays : currentStreak(p, today) + 1,
    lastStudyDate: dateKey(today),
    earnedBadges: done && !p.earnedBadges.includes('eguzki') ? [...p.earnedBadges, 'eguzki'] : p.earnedBadges,
  };
}

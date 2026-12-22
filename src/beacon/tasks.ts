import type { WorldId, AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { circuit, crops } from '../play/model';

type T = ReturnType<typeof translator>;
export type Task = {
  id: WorldId;
  level: number;
  goal: string;
  prompt: string;
  hint: string;
  why: string;
  // Selection indices for sets, one index per channel for controls.
  answer: number[];
  labels: string[];
  data: number[];
  error: (v: number[]) => string;
};
export function matches(q: Task, v: number[]) {
  if (!Array.isArray(v) || v.length !== q.answer.length || !v.every(Number.isInteger)) return false;
  if (q.id === 'ku') return new Set(v).size === v.length && v.every((n) => n >= 0 && n < q.data[0]);
  if (['arte', 'historia', 'natura'].includes(q.id)) return q.answer.every((n) => v.includes(n));
  return q.answer.every((n, i) => n === v[i]);
}
export function mission(id: WorldId, level: number, round: number, lang: AppLanguage): Task {
  const k = round % 3;
  const t = translator(lang);
  return {
    id,
    level,
    ...{
      ku: sail,
      zientzia: bulbs,
      natura: seeds,
      bira: message,
      doinu: echo,
      historia: archive,
      arte: mosaic,
    }[id](t, level, k),
  };
}
type Part = Omit<Task, 'id' | 'level'>;
type Build = (t: T, l: number, k: number) => Part;
const sail: Build = (t, l, k) => {
  const [size, ...ds] = [
    [
      [8, 2],
      [12, 4],
      [10, 2],
    ],
    [
      [12, 3, 6],
      [12, 2, 3],
      [12, 2, 6],
    ],
    [
      [12, 2, 4, 12],
      [12, 3, 4, 6],
      [12, 3, 4, 12],
    ],
  ][l][k];
  const counts = ds.map((n) => size / n),
    n = counts.reduce((s, x) => s + x);
  const sum = ds.map((x) => '1/' + x).join(' + ');
  return {
    data: [size],
    labels: [],
    answer: Array.from({ length: n }, (_, i) => i),
    goal: t(
      'Calcular una fracción de un conjunto',
      'Multzo baten zatikia kalkulatu',
      'Find a fraction of a set',
    ),
    prompt:
      t(
        'Repara la vela. Marca la parte que falta de sus ' + size + ' parches.',
        'Konpondu bela. Markatu falta den zatia (' + size + ' adabaki guztira).',
        'Mend the sail. Mark the missing share of its ' + size + ' patches.',
      ) +
      '  ' +
      sum,
    hint: t(
      'Todos los trozos se refieren a la vela entera. Divide el total entre cada denominador.',
      'Zati guztiek bela osoa dute oinarri. Zatitu kopuru osoa izendatzaile bakoitzarekin.',
      'Each fraction refers to the whole sail. Divide the total by each denominator.',
    ),
    why:
      ds.map((d, i) => '1/' + d + ' × ' + size + ' = ' + counts[i]).join(' · ') +
      (l ? '  →  ' + counts.join(' + ') + ' = ' + n : ''),
    error: (v) =>
      v.length < n
        ? t(
            'Faltan parches. Para el primer grupo calcula ',
            'Adabakiak falta dira. Lehen multzorako kalkulatu ',
            'Too few patches. For the first group calculate ',
          ) +
          size +
          ' ÷ ' +
          ds[0] +
          '.'
        : t(
            'Sobran parches. Un denominador mayor da grupos más pequeños.',
            'Adabaki gehiegi. Izendatzaile handiagoak zati txikiagoak ematen ditu.',
            'Too many patches. A larger denominator gives smaller groups.',
          ),
  };
};
const bulbs: Build = (t, l, k) => {
  const cells = [2, 1, 3][(k + l) % 3],
    a = l === 0 ? k !== 1 : l === 1 ? k !== 2 : k !== 0,
    b = l === 2 && k !== 1;
  const m = circuit(l, cells, a, b);
  const fmt = (n: number) => String(n).replace('.', t(',', ',', '.')) + ' A';
  const values = [0, 0.125, 0.25, 0.375, 0.5, 0.75];
  const labels = values.map(fmt);
  const answer = (l ? [m.ia, m.ib] : [m.ia]).map((x) => values.indexOf(x));
  const series = l === 1;
  return {
    data: [m.V, +a, +b],
    labels,
    answer,
    goal: [
      t('Seguir el camino de la corriente', 'Korrontearen bideari jarraitu', 'Trace the current'),
      t('Sumar resistencias en serie', 'Serieko erresistentziak batu', 'Add resistances in series'),
      t('Distinguir ramas en paralelo', 'Adar paraleloak bereizi', 'Distinguish parallel branches'),
    ][l],
    prompt: t(
      'Predice la corriente de cada lámpara de 6 Ω. Elige 0 A si está apagada.',
      'Aurreikusi 6 Ω-eko lanpara bakoitzaren korrontea. Itzalita badago, hautatu 0 A.',
      'Predict the current in each 6 Ω lamp. Choose 0 A for an unlit lamp.',
    ),
    hint: series
      ? t(
          'En serie hay un solo camino. Suma 6 Ω + 6 Ω y divide el voltaje entre el total.',
          'Seriean bide bakarra dago. Batu 6 Ω + 6 Ω eta zatitu tentsioa guztizkoarekin.',
          'In series there is one path. Add 6 Ω + 6 Ω and divide voltage by the total.',
        )
      : t(
          'Sigue cada rama. Si está cerrada, divide los voltios de la fuente entre 6 Ω.',
          'Jarraitu adar bakoitzari. Itxita badago, zatitu iturriaren tentsioa 6 Ω-ekin.',
          'Trace each branch. If closed, divide the source voltage by 6 Ω.',
        ),
    why:
      (l === 2
        ? t(
            'Cada rama tiene su propio interruptor. ',
            'Adar bakoitzak bere etengailua du. ',
            'Each branch has its own switch. ',
          )
        : series
          ? t(
              'Las dos lámparas comparten corriente. ',
              'Bi lanparek korronte bera dute. ',
              'Both lamps carry the same current. ',
            )
          : '') +
      (a || b
        ? String(m.V).replace('.', t(',', ',', '.')) +
          ' V ÷ ' +
          (series ? 12 : 6) +
          ' Ω = ' +
          fmt(m.ia || m.ib)
        : t(
            'El interruptor abierto interrumpe el circuito.',
            'Etengailu irekiak zirkuitua eteten du.',
            'An open switch breaks the circuit.',
          )),
    error: (v) =>
      v.some((x, i) => x < 0)
        ? t(
            'Elige un valor para cada lámpara.',
            'Hautatu balio bat lanpara bakoitzerako.',
            'Set a value for each lamp.',
          )
        : v.some((x, i) => (x === 0) !== (answer[i] === 0))
          ? t(
              'Comprueba qué caminos están cortados antes de calcular.',
              'Kalkulatu aurretik, ikusi zer bide dauden etenda.',
              'Check which paths are broken before calculating.',
            )
          : t(
              'Has identificado qué se enciende. Revisa la resistencia del camino completo.',
              'Pizten dena aurkitu duzu. Begiratu bide osoaren erresistentzia.',
              'You found which lamps light. Check the resistance of the whole path.',
            ),
  };
};
const seeds: Build = (t, l, k) => {
  const {
    sun,
    range: [lo, hi],
  } = crops[l];
  const plant = [
    t('Girasol', 'Ekilorea', 'Sunflower'),
    t('Helecho', 'Iratzea', 'Fern'),
    t('Cactus', 'Kaktusa', 'Cactus'),
  ][l];
  const wet = k % 2 ? hi : lo,
    other = k % 2 ? lo : hi,
    shade = sun === 3 ? 1 : 3;
  const list = [
    [sun, wet],
    [shade, wet],
    [sun, other],
    [2, Math.max(0, lo - 1)],
  ];
  const shift = (k + l) % 4;
  const order = [2, 0, 3, 1].map((n) => (n + shift) % 4);
  const water = k === 1;
  return {
    data: [sun, lo, hi, ...order.flatMap((i) => list[i])],
    labels: [plant],
    answer: [order.indexOf(0), order.indexOf(water ? 2 : 1)],
    goal: t(
      'Comparar cambiando una sola variable',
      'Aldagai bakarra aldatuz konparatu',
      'Change one variable at a time',
    ),
    prompt: water
      ? t(
          'Elige dos macetas con la luz recomendada y distinta humedad para estudiar el efecto del agua.',
          'Aukeratu gomendatutako argia eta hezetasun desberdina duten bi loreontzi uraren eragina aztertzeko.',
          'Choose two pots with the recommended light but different moisture to test water.',
        )
      : t(
          'Para estudiar la luz, elige dos macetas con la misma humedad y distinta luz.',
          'Argia ikertzeko, aukeratu hezetasun bera eta argi desberdina duten bi loreontzi.',
          'To test light, choose two pots with equal moisture but different light.',
        ),
    hint: water
      ? t(
          'Fija primero el nivel de luz. Compara los números de las gotas.',
          'Finkatu argi maila lehenik. Konparatu tanten zenbakiak.',
          'Fix the light level first. Compare the droplet numbers.',
        )
      : t(
          'Busca dos gotas con el mismo número. Compara después los soles.',
          'Bilatu zenbaki bera duten bi tanta. Konparatu gero eguzkiak.',
          'Find two droplets with the same number. Then compare the suns.',
        ),
    why: t(
      'Si cambias agua y luz a la vez, no puedes saber qué causó la diferencia. Los valores son unidades del juego.',
      'Ura eta argia aldi berean aldatuz gero, ezin da jakin zerk eragin duen aldea. Balioak jokoko unitateak dira.',
      'If you change water and light together, you cannot tell which caused a difference. Values are game units.',
    ),
    error: (v) =>
      v.length !== 2
        ? t('Selecciona dos macetas.', 'Hautatu bi loreontzi.', 'Select two pots.')
        : water
          ? t(
              'En ambas macetas la luz debe ser ',
              'Bi loreontzietan argi maila hau behar da: ',
              'Both pots need light level ',
            ) +
            sun +
            '.'
          : t(
              'También has cambiado el agua. Mantenla constante.',
              'Ura ere aldatu duzu. Mantendu berdin.',
              'The water changed too. Keep it constant.',
            ),
  };
};
// Each new message uses vocabulary from a legend in a different context.
const message: Build = (t, l, k) => {
  const words = [
    ['mendia', 'sua', 'herria'],
    ['ekaitza', 'arkumea', 'basoa'],
    ['orrazia', 'ibaia', 'zubia'],
  ][l];
  const definitions = [
    [
      t('montaña', 'gailurra duen lur goragunea', 'mountain'),
      t('fuego', 'beroa eta argia ematen ditu', 'fire'),
      t('pueblo', 'etxe multzoa', 'village'),
    ],
    [
      t('tormenta', 'trumoia eta euria', 'storm'),
      t('cordero', 'ardiaren kumea', 'lamb'),
      t('bosque', 'zuhaitz multzoa', 'forest'),
    ],
    [
      t('peine', 'ilea txukuntzeko tresna', 'comb'),
      t('río', 'itsasorantz doan ur korrontea', 'river'),
      t('puente', 'ibaia zeharkatzeko bidea', 'bridge'),
    ],
  ][l];
  const messages = [
    [
      'Gailurra elurrez estalita dago. Zer ikusten duzu?',
      'Egurra erretzen ari da. Zer ikusten duzu sutondoan?',
      'Etxeak eta plaza elkarrekin ikusten dira. Zer da?',
    ],
    [
      'Trumoia entzun dugu eta tximista ikusi. Zer dator?',
      'Ardiak bere kumea galdu du. Zer animalia falta da?',
      'Zuhaitz askoren artean gaude. Zer leku da hau?',
    ],
    [
      'Lamiak ilea txukundu nahi du. Zer behar du?',
      'Ur geza menditik itsasora doa. Zer da?',
      'Oinak busti gabe zeharkatu nahi dugu ibaia. Zer behar dugu?',
    ],
  ][l];
  const first = (k + l) % 3,
    second = (first + 1) % 3;
  const order = [(k * 2 + l * 2 + 1) % 3, (k * 2 + l * 2 + 2) % 3, (k * 2 + l * 2) % 3];
  return {
    labels: [...order.map((i) => words[i]), messages[first], messages[second]],
    data: [l],
    answer: [order.indexOf(first), order.indexOf(second)],
    goal: t(
      'Deducir palabras por el contexto',
      'Testuingurutik hitzak ondorioztatu',
      'Infer words from context',
    ),
    prompt: t(
      'Han llegado dos mensajes. Responde a cada uno en euskera.',
      'Bi mezu iritsi dira. Erantzun bakoitzari euskaraz.',
      'Two messages arrived. Answer each in Basque.',
    ),
    hint: words.map((w, i) => w + ' · ' + definitions[i]).join(' / '),
    why: [first, second].map((i) => words[i] + ' → ' + definitions[i]).join(' · '),
    error: (v) =>
      v.includes(-1)
        ? t('Contesta los dos mensajes.', 'Erantzun bi mezuei.', 'Answer both messages.')
        : t('Relee el mensaje ', 'Irakurri berriro mezua · ', 'Reread message ') +
          (v[0] !== order.indexOf(first) ? '1' : '2') +
          '. ' +
          t('Busca esta idea', 'Bilatu ideia hau', 'Look for this idea') +
          ' · ' +
          definitions[v[0] !== order.indexOf(first) ? first : second] +
          '.',
  };
};
const echo: Build = (t, l, k) => {
  // Columns are beats, rows are pitches (melody) or instruments (rhythm).
  const melody = l === 0;
  const shifts = [
    [0, 1, 2, 1],
    [2, 1, 0, 1],
    [1, 2, 1, 0],
  ][k];
  const source = melody
    ? shifts.map((x, j) => x * 4 + j)
    : l === 1
      ? [
          [0, 5, 2, 7],
          [4, 1, 6, 3],
          [0, 1, 6, 7],
        ][k]
      : [
          [0, 4, 9, 2, 6, 11],
          [0, 5, 9, 2, 7, 11],
          [4, 1, 5, 10, 3, 7],
        ][k];
  const rows = l === 1 ? 2 : 3;
  const answer = source
    .map((n) => Math.floor(n / 4) * 4 + (melody ? 3 - (n % 4) : (n + 1) % 4))
    .sort((a, b) => a - b);
  const labels = melody
    ? t('Do Mi Sol', 'Do Mi Sol', 'C E G').split(' ')
    : [t('Bombo', 'Bonboa', 'Kick'), t('Caja', 'Kaxa', 'Snare'), t('Plato', 'Platera', 'Cymbal')].slice(
        0,
        rows,
      );
  return {
    data: [rows, ...source],
    labels,
    answer,
    goal: melody
      ? t('Invertir el orden de las notas', 'Noten ordena alderantzikatu', 'Reverse a melody')
      : t(
          'Desplazar el ritmo de un compás',
          'Konpas baten erritmoa lekuz aldatu',
          'Shift a rhythm across a bar',
        ),
    prompt: melody
      ? t(
          'El faro responde al revés. Toca la llamada desde la última nota hasta la primera.',
          'Itsasargiak alderantziz erantzuten du. Jo deia azken notatik lehenera.',
          'The lighthouse answers backwards. Play the call from last note to first.',
        )
      : t(
          'Desplaza cada golpe un pulso a la derecha. Del 4 vuelve al 1.',
          'Mugitu kolpe bakoitza pultsu bat eskuinera. 4tik itzuli 1era.',
          'Shift every hit one beat right. Beat 4 wraps to 1.',
        ),
    hint: melody
      ? t(
          'Lee las columnas grises de derecha a izquierda. Una nota por pulso.',
          'Irakurri zutabe grisak eskuinetik ezkerrera. Nota bat pultsuko.',
          'Read the grey columns right to left. One note per beat.',
        )
      : t(
          'Empieza por los sonidos del pulso 4. Van juntos al 1 y conservan la fila.',
          'Hasi 4. pultsuko soinuekin. Denak 1era doaz, lerro berean.',
          'Start with beat 4. Its sounds move together to 1 on their own rows.',
        ),
    why: melody
      ? t(
          'La melodía cambia de dirección al invertir el tiempo. Las alturas se conservan.',
          'Melodiaren norabidea aldatu da. Noten altuera mantendu da.',
          'Reversing time changes the contour but preserves the pitches.',
        )
      : t(
          'Los sonidos simultáneos siguen juntos. Solo ha cambiado su lugar en el compás.',
          'Aldi bereko soinuek batera jarraitzen dute. Konpaseko lekua bakarrik aldatu da.',
          'Simultaneous hits stay together. Only the position in the bar changes.',
        ),
    error: (v) =>
      t('Compara el pulso ', 'Konparatu pultsu hau · ', 'Check beat ') +
      ([0, 1, 2, 3].find(
        (j) =>
          answer.filter((x) => x % 4 === j).join() !=
          v
            .filter((x) => x % 4 === j)
            .sort((a, b) => a - b)
            .join(),
      )! +
        1) +
      '.',
  };
};
const archive: Build = (t, l, k) => {
  const era = [
    t('Abrigo de la costa', 'Kostako harpea', 'Coastal shelter'),
    t('Torre del puerto', 'Portuko dorrea', 'Harbour tower'),
    t('Taller de vapor', 'Lurrun tailerra', 'Steam workshop'),
  ][l];
  const files = [
    [
      [
        t('Dibujo de un pez', 'Arrain baten marrazkia', 'Drawing of a fish'),
        t('Espinas con cortes', 'Ebakidun arrain hezurrak', 'Fish bones with cut marks'),
        t('Piedra lisa', 'Harri leuna', 'Smooth pebble'),
      ],
      t('conocían los peces', 'arrainak ezagutzen zituzten', 'they knew about fish'),
    ],
    [
      [
        t('Libro de peajes del puente', 'Zubiko bidesarien liburua', 'Bridge toll ledger'),
        t('Recibo por cruzar el puente', 'Zubia igarotzeko ordainagiria', 'Receipt for crossing the bridge'),
        t('Teja rota', 'Teila hautsia', 'Broken roof tile'),
      ],
      t('se cobraba por cruzar', 'igarotzea kobratzen zuten', 'crossing cost money'),
    ],
    [
      [
        t('Plano de la caldera de carbón', 'Ikatz galdararen planoa', 'Coal boiler plan'),
        t('Factura de carbón para la caldera', 'Galdararako ikatz faktura', 'Boiler coal invoice'),
        t('Foto de la fachada', 'Fatxadaren argazkia', 'Façade photograph'),
      ],
      t('la caldera usaba carbón', 'galdarak ikatza erabiltzen zuen', 'the boiler used coal'),
    ],
  ][l] as [string[], string];
  const more = [
    [
      [
        t('Aguja de hueso con ojo', 'Zulotxodun hezur orratza', 'Bone needle with eye'),
        t('Piel con puntadas', 'Puntadak dituen larrua', 'Stitched hide'),
        t('Concha sin marcas', 'Markarik gabeko maskorra', 'Unmarked shell'),
      ],
      t('cosían pieles', 'larruak josten zituzten', 'they stitched hides'),
    ],
    [
      [
        t('Pago al vigía nocturno', 'Gaueko zaindariaren ordaina', 'Night guard pay slip'),
        t('Registro de turnos de noche', 'Gaueko txanden erregistroa', 'Night shift log'),
        t('Dibujo de una nave', 'Ontzi baten marrazkia', 'Drawing of a ship'),
      ],
      t('había vigilancia nocturna', 'gaueko zaintza zegoen', 'there was a night watch'),
    ],
    [
      [
        t('Lista de jornales del taller', 'Tailerreko soldaten zerrenda', 'Workshop payroll'),
        t('Recibo de salario de una obrera', 'Langile baten soldata agiria', 'Worker’s wage receipt'),
        t('Reloj parado', 'Erloju gelditua', 'Stopped clock'),
      ],
      t('se pagaban salarios', 'soldatak ordaintzen ziren', 'workers earned wages'),
    ],
  ][l] as [string[], string];
  const third = [
    [
      [
        t('Hogar con cenizas', 'Errautsak dituen sutondoa', 'Hearth with ashes'),
        t('Carbón de leña en el hogar', 'Egur ikatza sutondoan', 'Charcoal in the hearth'),
        t('Canto de río', 'Erreka harria', 'River stone'),
      ],
      t('se encendió fuego', 'sua piztu zuten', 'a fire was lit'),
    ],
    [
      [
        t('Inventario de sacos de trigo', 'Gari zakuen inbentarioa', 'Wheat sack inventory'),
        t('Granos de trigo en el almacén', 'Gari aleak biltegian', 'Wheat grains in storage'),
        t('Dibujo del campanario', 'Kanpandorrearen marrazkia', 'Bell tower sketch'),
      ],
      t('guardaban trigo', 'garia gordetzen zuten', 'wheat was stored'),
    ],
    [
      [
        t('Horarios del tren de carga', 'Merkantzia trenaren ordutegia', 'Freight timetable'),
        t('Guía de envío por ferrocarril', 'Tren bidezko bidalketa agiria', 'Rail waybill'),
        t('Carta de cumpleaños', 'Urtebetetze gutuna', 'Birthday letter'),
      ],
      t('se enviaba carga en tren', 'salgaiak trenez bidaltzen ziren', 'freight went by rail'),
    ],
  ][l] as [string[], string];
  const [labels, claim] = [files, more, third][k];
  const order = [0, 1, 2].map((n) => (n + l + k + 1) % 3);
  return {
    data: [l],
    labels: [...order.map((n) => labels[n]), era],
    answer: [order.indexOf(0), order.indexOf(1)],
    goal: t(
      'Distinguir pruebas de suposiciones',
      'Frogak eta usteak bereizi',
      'Separate evidence from guesses',
    ),
    prompt:
      t(
        'Archivo ficticio. Elige dos indicios que apoyen esta hipótesis.',
        'Fikziozko artxiboa. Hautatu hipotesi horren aldeko bi zantzu.',
        'Fictional archive. Pick two clues supporting this claim.',
      ) +
      ' «' +
      claim +
      '».',
    hint: t(
      'Piensa en la acción concreta. ¿Qué ves en cada objeto que la apoye?',
      'Pentsatu ekintzan. Zer ikusten duzu objektu bakoitzean horren alde?',
      'Consider the action. What can each object tell you about it?',
    ),
    why:
      labels[0] +
      ' + ' +
      labels[1] +
      '. ' +
      t(
        'Son indicios compatibles. No demuestran que todos lo hicieran.',
        'Bi zantzuak bateragarriak dira. Ez dute frogatzen guztiek egiten zutenik.',
        'The clues agree. They cannot prove that everyone did it.',
      ),
    error: (v) =>
      v.length !== 2
        ? t('Busca dos pistas.', 'Bilatu bi arrasto.', 'Find two clues.')
        : labels[2] +
          t(
            ' no informa sobre esa acción. Estar en el mismo sitio no basta.',
            ' ez da ekintza horren froga. Toki berean egotea ez da nahikoa.',
            ' tells us nothing about that action. Being in the same place is not enough.',
          ),
  };
};
const mosaic: Build = (t, l, k) => {
  const source = [
      [0, 1, 7],
      [0, 5, 11],
      [1, 2, 6],
    ][k],
    answer = source.map((n) => {
      const x = n % 5,
        y = Math.floor(n / 5);
      return l === 0 ? y * 5 + 4 - x : l === 1 ? x * 5 + 4 - y : 24 - n;
    });
  return {
    labels: [],
    data: source,
    answer,
    goal: t('Transformar una figura', 'Irudi bat eraldatu', 'Transform a shape'),
    prompt: [
      t(
        'Refleja las tres piezas en el eje vertical.',
        'Islatu hiru piezak ardatz bertikalean.',
        'Reflect three tiles across the vertical axis.',
      ),
      t(
        'Gira las tres piezas 90° en sentido horario.',
        'Biratu hiru piezak 90° erlojuaren noranzkoan.',
        'Rotate three tiles 90° clockwise.',
      ),
      t(
        'Gira las tres piezas media vuelta alrededor del centro.',
        'Eman bira erdia hiru piezei erdigunearen inguruan.',
        'Rotate three tiles half a turn around the centre.',
      ),
    ][l],
    hint: [
      t(
        'Conserva la fila. Cuenta los pasos al eje y repítelos al otro lado.',
        'Mantendu lerroa. Zenbatu ardatzerako urratsak eta errepikatu beste aldean.',
        'Keep the row. Count the steps to the axis and repeat on the other side.',
      ),
      t(
        'La esquina superior izquierda pasa a la superior derecha.',
        'Goiko ezkerreko izkina goiko eskuinekora doa.',
        'Top left becomes top right.',
      ),
      t(
        'Cuenta desde el centro y cambia tanto arriba por abajo como izquierda por derecha.',
        'Zenbatu erditik. Trukatu goia eta behea, ezkerra eta eskuina.',
        'Count from the centre. Swap up with down and left with right.',
      ),
    ][l],
    why:
      l === 0
        ? t(
            'El espejo invierte izquierda y derecha. Las piezas del eje se quedan en su sitio.',
            'Ispiluak ezkerra eta eskuina trukatzen ditu. Ardatzeko piezak ez dira mugitzen.',
            'Reflection swaps left and right. Tiles on the axis stay still.',
          )
        : t(
            'Al girar, cada pieza conserva la distancia al centro.',
            'Biratzean pieza bakoitzak erdigunerako distantzia gordetzen du.',
            'Each tile keeps its distance from the centre as it turns.',
          ),
    error: (v) =>
      v.length !== 3
        ? t(
            'La figura sigue teniendo tres piezas.',
            'Irudiak hiru pieza ditu oraindik.',
            'The shape still has three tiles.',
          )
        : t('Revisa la pieza de la fila ', 'Berrikusi lerro hau · ', 'Recheck the tile in row ') +
          (1 + Math.floor(v.find((n) => !answer.includes(n))! / 5)) +
          '.',
  };
};

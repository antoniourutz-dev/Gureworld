import type { WorldId, AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
type T = ReturnType<typeof translator>;
export type Control = { name: string; values: string[] };
export type Experiment = {
  title: string;
  question: string;
  options: string[];
  correct: number;
  reason: string;
  goal: string;
  controls: Control[];
  start: number[];
  read: (v: number[]) => string;
  test: (v: number[]) => boolean;
  coach: (v: number[]) => string;
  why: string;
  meta: number[];
  example: number[];
};
type Build = (t: T, l: number, k: number) => Experiment;
const seq = (n: number, u = '') => Array.from({ length: n }, (_, i) => i + 1 + u);
const same = (a: number[], b: number[]) => a.length === b.length && a.every((n, i) => n === b[i]);
export const beam = ([a, b, c, d]: number[]) => [(a + 1) * (b + 1), (c + 1) * (d + 1)];
const balance: Build = (t, l, k) => {
  const left = [
    [1, 2, 3],
    [2, 1, 3],
    [3, 2, 3],
  ][l][k];
  const far = [
    [2, 1, 2],
    [1, 3, 2],
    [2, 3, 1],
  ][l][k];
  const target = (left + 1) * (far + 1);
  const side = t('Distancia', 'Distantzia', 'Distance'),
    weight = t('Masa', 'Masa', 'Mass');
  const parts = t('izquierda,derecha', 'ezkerra,eskuina', 'left,right').split(',');
  const correct = [0, 1, 2][l];
  return {
    title: t('La grúa del muelle', 'Kaiko garabia', 'Dock crane'),
    meta: [l],
    question: [
      t(
        'La grúa está equilibrada. Sin mover las cargas, añades peso a la izquierda. ¿Qué lado baja?',
        'Garabia orekan dago. Zamak mugitu gabe, pisua gehitu duzu ezkerrean. Zein alde jaitsiko da?',
        'The crane is balanced. Without moving the loads, add weight on the left. Which side drops?',
      ),
      t(
        'Dos masas iguales están a la misma distancia del eje. Alejas la derecha. ¿Qué lado baja?',
        'Bi masa berdin ardatzetik distantzia berera daude. Eskuinekoa urrundu duzu. Zein alde jaitsiko da?',
        'Equal masses start equally far from the pivot. Move the right one out. Which side drops?',
      ),
      t(
        '¿Qué pasa con 2 kg a 3 m frente a 3 kg a 2 m?',
        'Zer gertatzen da 2 kg 3 metrora eta 3 kg 2 metrora jarriz?',
        'What happens with 2 kg at 3 m against 3 kg at 2 m?',
      ),
    ][l],
    options: [
      ...parts.map((s) => s.charAt(0).toUpperCase() + s.slice(1)),
      t('Equilibrio', 'Oreka', 'Balance'),
    ],
    correct,
    reason: t(
      'Compara masa × distancia en ambos lados. La gravedad actúa igual en los dos.',
      'Konparatu masa × distantzia bi aldeetan. Grabitatea berdina da bietan.',
      'Compare mass × distance. Gravity acts equally on both sides.',
    ),
    goal:
      t('Equilibra la grúa', 'Orekatu garabia', 'Balance the crane') +
      (l === 2 ? t(' con masas distintas.', ' masa desberdinekin.', ' using different masses.') : '.'),
    controls: [0, 1, 2, 3].map((i) => ({
      name: (i % 2 ? side : weight) + ' · ' + parts[Math.floor(i / 2)],
      values: seq(4, i % 2 ? ' m' : ' kg'),
    })),
    start: [left, far, l === 1 ? left : 0, l === 0 ? far : 0],
    example: [left, far, l === 2 ? far : left, l === 2 ? left : far],
    read: (v) => beam(v).join('  ↔  ') + ' kg·m',
    test: (v) => beam(v)[0] === beam(v)[1] && (l !== 2 || v[0] !== v[2]),
    coach: (v) =>
      beam(v)[0] === beam(v)[1]
        ? t(
            'Intercambia masa y distancia en un lado.',
            'Trukatu masa eta distantzia alde batean.',
            'Swap mass and distance on one side.',
          )
        : t(
            'Ajusta el lado derecho hasta llegar a ',
            'Doitu eskuinekoa balio honetara ',
            'Adjust the right side to reach ',
          ) +
          target +
          ' kg·m.',
    why: t(
      'Un peso pequeño puede equilibrar uno grande si está más lejos del eje.',
      'Pisu txikiak handia oreka dezake ardatzetik urrunago badago.',
      'A small load can balance a big one farther from the pivot.',
    ),
  };
};
export const lengths = [0.25, 1, 2.25, 4];
export const period = (i: number) => 2 * Math.PI * Math.sqrt(lengths[i] / 9.81);
const clock: Build = (t, l, k) => {
  const n = 1 + ((k + l) % 3),
    mass = (k + 1) % 3;
  const units = t('Oscilación completa', 'Oszilazio osoa', 'Full swing');
  const s = (i: number) => period(i).toFixed(2) + ' s';
  return {
    title: t('El reloj de las mareas', 'Mareen erlojua', 'Tide clock'),
    meta: [n],
    question: [
      t('¿Qué frena el ritmo del péndulo?', 'Zerk moteltzen du pendulua?', 'What slows a pendulum?'),
      t(
        '¿Qué puedes cambiar sin alterar el período?',
        'Zer alda daiteke periodoa aldatu gabe?',
        'What can change without altering the period?',
      ),
      t(
        'Si cuadruplicas la longitud, el período…',
        'Luzera laukoiztuz gero, periodoa…',
        'If the length quadruples, the period…',
      ),
    ][l],
    options:
      l === 2
        ? [
            t('Se duplica', 'Bikoiztu', 'Doubles'),
            t('Se cuadruplica', 'Laukoiztu', 'Quadruples'),
            t('No cambia', 'Ez da aldatzen', 'Stays the same'),
          ]
        : [
            t('Más masa', 'Masa gehiago', 'More mass'),
            t('Cuerda más larga', 'Soka luzeagoa', 'Longer string'),
            t('Cuerda más corta', 'Soka laburragoa', 'Shorter string'),
          ],
    correct: l === 0 ? 1 : 0,
    reason: t(
      'En oscilaciones pequeñas, el período depende de la raíz de la longitud y es independiente de la masa.',
      'Oszilazio txikietan, periodoa luzeraren erro karratuaren araberakoa da, masa edozein dela ere.',
      'For small angles, period depends on the square root of length, independent of mass.',
    ),
    goal:
      (l === 2
        ? t(
            'Ajusta tres oscilaciones a ',
            'Doitu hiru oszilazio denbora honetara ',
            'Make three swings last ',
          ) +
          (3 * period(n)).toFixed(2) +
          ' s'
        : units + ' ≈ ' + s(n)) + (l === 1 ? ' · ' + (mass + 1) + ' kg' : ''),
    start: [0, (mass + 1) % 3],
    example: [n, mass],
    controls: [
      { name: t('Longitud', 'Luzera', 'Length'), values: lengths.map((x) => x + ' m') },
      { name: t('Masa', 'Masa', 'Mass'), values: seq(3, ' kg') },
    ],
    read: (v) => units + ' · ' + s(v[0]),
    test: (v) => v[0] === n && (l !== 1 || v[1] === mass),
    coach: (v) =>
      v[0] === n
        ? t(
            'El tiempo ya coincide. Revisa la masa.',
            'Denbora zuzena da. Begiratu masa.',
            'Timing is right. Check the mass.',
          )
        : v[0] < n
          ? t(
              'Va demasiado rápido. Alarga la cuerda.',
              'Azkarregi doa. Luzatu soka.',
              'Too fast. Lengthen the string.',
            )
          : t(
              'Va demasiado lento. Acorta la cuerda.',
              'Motelegi doa. Laburtu soka.',
              'Too slow. Shorten the string.',
            ),
    why: t(
      'Una vuelta completa acaba al regresar al punto de partida con el mismo sentido.',
      'Zikloa abiapuntura noranzko berean itzultzean bukatzen da.',
      'A cycle ends when you return to the start moving in the same direction.',
    ),
  };
};
export const garden = ([f, h, w]: number[]) => ({
  beds: f + 1,
  hives: h + 1,
  water: w + 1,
  fruit: Math.min((f + 1) * 2, (h + 1) * 3, w + 1),
  cost: f + h + w + 3,
});
const oasis: Build = (t, l, k) => {
  const target = 3 + ((k + l) % 3) + l;
  const ex = [Math.ceil(target / 2) - 1, Math.ceil(target / 3) - 1, target - 1],
    budget = garden(ex).cost + (l === 0 ? 2 : l === 1 ? 1 : 0);
  const fruit = t('Frutos', 'Fruituak', 'Fruits'),
    cost = t('Coste', 'Kostua', 'Cost');
  const list = t('Flores,Colmenas,Agua', 'Loreak,Erlauntzak,Ura', 'Flowers,Hives,Water').split(',');
  return {
    title: t('El huerto de Pip', 'Pipen baratzea', 'Pip’s garden'),
    meta: [target, budget],
    question: [
      t(
        'Hay flores y abejas de sobra. ¿Qué falta si la tierra está seca?',
        'Loreak eta erleak soberan daude. Zer falta da lurra lehor badago?',
        'Plenty of flowers and bees. What is missing if the soil is dry?',
      ),
      t(
        'Hay flores y agua de sobra, pero faltan abejas. ¿Qué añadirías?',
        'Loreak eta ura soberan daude, baina erleak falta dira. Zer gehituko zenuke?',
        'There are plenty of flowers and water, but too few bees. What would you add?',
      ),
      t(
        'Sobran agua y abejas. ¿Qué puedes plantar para obtener más frutos?',
        'Ura eta erleak soberan daude. Zer landatu dezakezu fruitu gehiago lortzeko?',
        'Water and bees are plentiful. What can you plant for more fruit?',
      ),
    ][l],
    options: list,
    correct: 2 - l,
    reason: t(
      'Modelo de juego. Cada flor permite 2 frutos, cada colmena poliniza hasta 3 y cada gota riega 1.',
      'Joko eredua. Lore bakoitzak 2 fruitu eman ditzake, erlauntzak 3 polinizatu eta tantak 1 ureztatu.',
      'Game model. Each flower supports 2 fruits, each hive pollinates 3 and each drop waters 1.',
    ),
    goal: fruit + ' ≥ ' + target + ' · ' + cost + ' ≤ ' + budget,
    controls: list.map((name, i) => ({ name, values: seq([5, 4, 8][i]) })),
    start: [0, 0, 0],
    example: ex,
    read: (v) => fruit + ' ' + garden(v).fruit + ' · ' + cost + ' ' + garden(v).cost + '/' + budget,
    test: (v) => garden(v).fruit >= target && garden(v).cost <= budget,
    coach: (v) => {
      const m = garden(v);
      return m.fruit >= target
        ? t(
            'Reduce los recursos sobrantes. Cada unidad cuesta 1.',
            'Kendu soberako baliabideak. Unitate bakoitzak 1 balio du.',
            'Remove surplus resources. Each unit costs 1.',
          )
        : t(
            'Fíjate en el recurso que limita la cosecha',
            'Begiratu uzta mugatzen duen baliabidea',
            'Look at the limiting resource',
          ) +
            ' · ' +
            list[[m.beds * 2, m.hives * 3, m.water].indexOf(m.fruit)];
    },
    why: t(
      'El recurso más escaso limita la cosecha. Añadir más de lo que ya sobra no aumenta los frutos.',
      'Baliabide urrienak uzta mugatzen du. Soberan dagoenak ez du uzta handitzen.',
      'The scarcest resource limits the harvest. More of something plentiful cannot fix a shortage elsewhere.',
    ),
  };
};
const parcel: Build = (t, l, k) => {
  const x = (l + k) % 3,
    z = (2 * k + l + 1) % 3;
  const h = ['ezkerrean', 'erdian', 'eskuinean'],
    d = ['atzean', 'erdian', 'aurrean'];
  const dir = t('izquierda,centro,derecha', 'ezkerrean,erdian,eskuinean', 'left,centre,right').split(',');
  const row = t('atrás,medio,delante', 'atzean,erdian,aurrean', 'back,middle,front').split(',');
  const line = (i: number, j: number) =>
    i === 1 && j === 1 ? 'erdian' : i === 1 ? d[j] : j === 1 ? h[i] : h[i] + ' eta ' + d[j];
  const clue =
    l === 0
      ? 'Paketea ' + line(x, z) + ' dago.'
      : l === 1
        ? 'Jarri paketea ' + line(x, z) + '.'
        : 'Lehenengo, begiratu etxeari. Utzi paketea ' + line(x, z) + '.';
  return {
    title: 'Pakete galdua',
    meta: [x, z],
    question: t(
      '¿Dónde está el paquete? Paketea ' + (l === 1 ? d : h)[(k+l)%3] + ' dago.',
      (l === 1
        ? ['Azken ilaran dago, urrunen.', 'Hiru ilaretatik bigarrenean dago.', 'Lehen ilaran dago, hurbilen.']
        : ['Ezkerreko zutabean dago.', 'Bi zutaberen artean dago.', 'Eskuineko zutabean dago.'])[(k+l)%3] + ' Non dago paketea?',
      'Where is the parcel? Paketea ' + (l === 1 ? d : h)[(k+l)%3] + ' dago.',
    ),
    options: l === 1 ? row : dir,
    correct: (k + l) % 3,
    reason:
      'ezkerrean · ' +
      dir[0] +
      ' / eskuinean · ' +
      dir[2] +
      ' / aurrean · ' +
      row[2] +
      ' / atzean · ' +
      row[0],
    goal: clue,
    controls: [
      { name: 'Ezkerra ↔ Eskuina', values: dir },
      { name: 'Atzea ↔ Aurrea', values: row },
    ],
    start: [(x + 1) % 3, (z + 1) % 3],
    example: [x, z],
    read: (v) => 'Paketea ' + line(v[0], v[1]) + ' dago.',
    test: (v) => same(v, [x, z]),
    coach: (v) =>
      v[0] !== x
        ? t('Revisa la columna', 'Begiratu zutabea', 'Check the column') + ' · ' + dir[x]
        : t('Revisa la fila', 'Begiratu errenkada', 'Check the row') + ' · ' + row[z],
    why: 'Non dago paketea? ' + line(x, z).replace(/^./, (s) => s.toUpperCase()) + ' dago.',
  };
};
export const beats = ['—', '●', '▲', '●▲'];
const rhythm: Build = (t, l, k) => {
  const source = [
    [1, 0, 2, 1],
    [2, 1, 2, 0],
    [1, 2, 0, 3],
  ][k];
  const a = source.map((_, j) => source[[(j + 3) % 4, 3 - j, (j + 2) % 4][l]]);
  const frame = (v: number[]) => v.map((i) => beats[i]).join('  |  ');
  const goal = [
    t('Mueve cada golpe un pulso a la derecha. El último pasa al inicio', 'Mugitu kolpeak pultsu bat eskuinera. Azkena hasierara doa', 'Shift right by one beat. The last beat wraps to the start'),
    t('Toca del final al principio', 'Jo amaieratik hasierara', 'Play in reverse'),
    t('Intercambia las dos mitades', 'Trukatu bi erdiak', 'Swap the two halves'),
  ][l];
  return {
    title: t('Tambores del puerto', 'Portuko danborrak', 'Harbour drums'),
    meta: source,
    question:
      t(
        '¿Qué sonará primero tras este cambio?',
        'Zer entzungo da lehenengo aldaketaren ostean?',
        'What comes first after this change?',
      ) +
      ' ' +
      goal +
      ' · ' +
      frame(source),
    options: beats,
    correct: a[0],
    reason:
      goal + ' · ' + t('Empieza por el pulso', 'Hasi pultsu honekin', 'Start from beat') + ' ' + [4, 4, 3][l],
    goal: goal + ' · ' + frame(source),
    controls: [1, 2, 3, 4].map((n) => ({ name: t('Pulso', 'Pultsua', 'Beat') + ' ' + n, values: beats })),
    start: [0, 0, 0, 0],
    example: a,
    read: frame,
    test: (v) => same(v, a),
    coach: (v) =>
      t('Revisa el pulso', 'Begiratu pultsua', 'Check beat') +
      ' ' +
      (a.findIndex((n, j) => n !== v[j]) + 1) +
      ' · ' +
      t('— silencio · ● grave · ▲ agudo', '— isilunea · ● baxua · ▲ altua', '— rest · ● low · ▲ high'),
    why: t(
      'Los silencios también ocupan tiempo. Dos golpes juntos comparten el mismo pulso.',
      'Isiluneek ere denbora hartzen dute. Bi kolpeek pultsu bera parteka dezakete.',
      'Rests also take time. Simultaneous hits share a beat.',
    ),
  };
};
export const years = [
  [-200, -80, 120, 560],
  [-900, -420, -300, -70],
  [1610, 1780, 1890, 1930],
];
export const year = (n: number, t: T) =>
  Math.abs(n) + (n < 0 ? t(' a. C.', ' K.a.', ' BC') : t(' d. C.', ' K.o.', ' AD'));
const dig: Build = (t, l, k) => {
  const y = years[l].map((n) => n + k * 12),
    dates = y.map((n) => year(n, t));
  const labels = t(
    'Fondo,Capa 2,Capa 3,Superficie',
    'Hondoa,2. geruza,3. geruza,Azala',
    'Bottom,Layer 2,Layer 3,Surface',
  ).split(',');
  const target = [0, 1, 2, 3],
    perm = [
      [2, 0, 3, 1],
      [3, 2, 1, 0],
      [1, 2, 3, 0],
    ][(l + k) % 3];
  const options = perm.map((i) => dates[i]);
  return {
    title: t('El acantilado del tiempo', 'Denboraren itsaslabarra', 'Time cliff'),
    meta: y,
    question: t('¿Qué fecha es la más antigua?', 'Zein da datarik zaharrena?', 'Which date is the oldest?'),
    options,
    correct: perm.indexOf(0),
    reason: t(
      'Antes de Cristo, un número mayor queda más lejos del presente. Después, sucede al revés.',
      'Kristo aurretik zenbaki handiena da zaharrena. Ondoren, alderantziz.',
      'A larger BC year is older. For AD dates it is the other way round.',
    ),
    goal: t(
      'Las capas están intactas. Ordena los restos del más antiguo en el fondo al más reciente en la superficie. Intercambia dos piezas.',
      'Geruzak ez dira nahasi. Jarri zaharrena hondoan eta berriena azalean. Trukatu bi pieza.',
      'The layers are undisturbed. Sort from oldest at the bottom to newest at the surface. Swap two pieces.',
    ),
    controls: labels.map((name) => ({ name, values: dates })),
    start: perm,
    example: target,
    read: (v) => v.map((i) => dates[i]).join(' → '),
    test: (v) => same(v, target),
    coach: (v) =>
      t('Comprueba esta capa', 'Egiaztatu geruza hau', 'Check this layer') +
      ' · ' +
      labels[v.findIndex((x, i) => x !== i)],
    why: t(
      'En este depósito ficticio sin alteraciones, las capas inferiores se formaron primero. Una excavación posterior podría mezclarlas.',
      'Aldatu gabeko aztarnategi honetan beheko geruzak eratu ziren lehenik. Geroagoko indusketa batek nahas ditzake.',
      'In this undisturbed fictional site the lower layers formed first. Later digging could mix them.',
    ),
  };
};
export const rgb = (v: number[]) => '#' + v.map((x) => ['00', '80', 'ff'][x]).join('');
const paint: Build = (t, l, k) => {
  const colors = [
    [2, 2, 0],
    [0, 2, 2],
    [2, 0, 2],
    [2, 1, 0],
    [1, 0, 2],
    [0, 2, 1],
    [2, 2, 2],
    [1, 1, 1],
    [2, 1, 2],
  ];
  const labels = t(
    'amarillo,cian,magenta,naranja,violeta,verde menta,blanco,gris,rosa claro',
    'horia,ziana,magenta,laranja,morea,menta berdea,zuria,grisa,arrosa argia',
    'yellow,cyan,magenta,orange,violet,mint,white,grey,pale pink',
  ).split(',');
  const a = colors[l * 3 + k],
    names = t('Rojo,Verde,Azul', 'Gorria,Berdea,Urdina', 'Red,Green,Blue').split(',');
  return {
    title: t('El vitral de luz', 'Argi beiratea', 'Light window'),
    meta: a,
    question:
      t(
        '¿Qué luz debes sumar para obtener blanco si partes de este color de luz?',
        'Zein argi gehitu behar da zuria lortzeko? Hasierako kolorea',
        'Which light must you add to get white? Starting colour',
      ) +
      ' ' +
      labels[k] + '.',
    options: names,
    correct: [2, 0, 1][k],
    reason: t(
      'Rojo, verde y azul a máxima intensidad producen blanco en pantalla.',
      'Gorriak, berdeak eta urdinak intentsitate handienean zuria sortzen dute pantailan.',
      'Full red, green and blue make screen white.',
    ),
    goal:
      t('Iguala la luz de la derecha', 'Berdindu eskuineko argia', 'Match the light on the right') +
      ' · ' +
      labels[l * 3 + k] +
      (l === 0 ? ' · RGB ' + a.map((i) => [0, 128, 255][i]).join(' / ') : ''),
    controls: names.map((name) => ({ name, values: ['0', '128', '255'] })),
    start: [0, 0, 0],
    example: a,
    read: (v) => 'RGB ' + v.map((i) => [0, 128, 255][i]).join(' / '),
    test: (v) => same(v, a),
    coach: (v) => {
      const i = a.findIndex((n, i) => n !== v[i]);
      return (
        names[i] +
        ' · ' +
        (v[i] < a[i] ? t('Sube', 'Igo', 'Increase') : t('Baja', 'Jaitsi', 'Decrease')) +
        ' → ' +
        [0, 128, 255][a[i]]
      );
    },
    why: t(
      'Has sumado luz. Los pigmentos mezclados se comportan de otra manera.',
      'Argia batu duzu. Pigmentuek beste era batera jokatzen dute.',
      'You added light. Mixed pigments behave differently.',
    ),
  };
};
export function experiment(id: WorldId, l: number, r: number, lang: AppLanguage): Experiment {
  const q = {
    ku: balance,
    zientzia: clock,
    natura: oasis,
    bira: parcel,
    doinu: rhythm,
    historia: dig,
    arte: paint,
  }[id](translator(lang), l, r % 3);
  if (id === 'ku' && l < 2) q.controls = q.controls.map((c, i) => (i === l + 2 ? c : { ...c, values: [] }));
  // Move the answer on delayed checks without changing the order of directional labels.
  if (id !== 'bira') {
    const shift = (l + (r % 3)) % q.options.length;
    q.options = [...q.options.slice(shift), ...q.options.slice(0, shift)];
    q.correct = (q.correct + q.options.length - shift) % q.options.length;
  }
  return q;
}
export function adjust(id: WorldId, q: Experiment, v: number[], i: number, n: number) {
  if (!q.controls[i]?.values[n]) return v;
  const u = v.slice();
  if (id === 'historia') u[v.indexOf(n)] = v[i];
  u[i] = n;
  return u;
}

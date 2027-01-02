import { facts } from './facts';
import { pick, recallFirst, shuffle, tx, type Rng, type Text } from './util';

export const jauziWorlds = ['ku', 'doinu', 'bira', 'zientzia', 'natura', 'historia', 'arte', 'english', 'french'] as const;
export type JauziWorld = (typeof jauziWorlds)[number];
export interface Hop {
  key: string;
  ask: Text;
  /** Three labels in the order they are shown. */
  pads: Text[];
  right: number;
  why: Text;
  /** Sounds to play with the question: semitones above middle Do, one after another. */
  sound?: number[];
  /** Language of the labels when it is not the player's own. */
  voice?: 'eu-ES' | 'en-GB' | 'fr-FR';
}
const same = (s: string | number) => tx(String(s), String(s), String(s));
const int = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
function hop(r: Rng, key: string, ask: Text, good: Text, bad: Text[], why: Text, more: Partial<Hop> = {}): Hop {
  const options = shuffle(r, [good, bad[0], bad[1]]);
  return { key, ask, pads: options, right: options.indexOf(good), why, ...more };
}
const num = (n: number, lang: 'es' | 'en') => (lang === 'en' ? String(n) : String(n).replace('.', ','));
const nums = (n: number) => tx(num(n, 'es'), num(n, 'es'), num(n, 'en'));
/** Two wrong numbers that are different from the answer and from each other. */
function near(r: Rng, right: number, tries: number[]) {
  const out = [...new Set(tries.filter((x) => x !== right && x >= Math.min(0, right)))];
  for (let k = 1; out.length < 2; k++) for (const x of [right + k, right - k]) if (x >= 0 && !out.includes(x) && out.length < 2) out.push(x);
  return shuffle(r, out).slice(0, 2).map(nums);
}
const maths: [string, (r: Rng) => Omit<Hop, 'key'> & { key?: string }][][] = [
  [
    ['times', (r) => { const a = int(r, 3, 9), b = int(r, 3, 9); return hop(r, '', same(`${a} × ${b} = ?`), nums(a * b), near(r, a * b, [a * (b + 1), a * (b - 1), a + b]), same(`${a} × ${b} = ${a * b}`)); }],
    ['share', (r) => { const a = int(r, 3, 9), b = int(r, 3, 9); return hop(r, '', tx(`Repartes ${a * b} estrellas entre ${a}. ¿Cuántas a cada uno?`, `${a * b} izar ${a} lagunen artean banatzen dituzu. Zenbat bakoitzari?`, `You share ${a * b} stars among ${a}. How many each?`), nums(b), near(r, b, [b + 1, b - 1, a]), same(`${a * b} ÷ ${a} = ${b}`)); }],
    ['gap', (r) => { const a = int(r, 12, 78), s = 100; return hop(r, '', same(`${a} + ? = ${s}`), nums(s - a), near(r, s - a, [s - a + 10, s - a - 10, s - a + 1]), same(`${s} − ${a} = ${s - a}`)); }],
    ['minus', (r) => { const a = int(r, 41, 95), b = int(r, 13, 39); return hop(r, '', same(`${a} − ${b} = ?`), nums(a - b), near(r, a - b, [a - b + 10, a - b - 10, a - b + 2]), same(`${b} + ${a - b} = ${a}`)); }],
    ['half', (r) => { const a = int(r, 14, 48); return hop(r, '', tx(`¿Cuál es la mitad de ${a * 2}?`, `Zein da ${a * 2}ren erdia?`, `What is half of ${a * 2}?`), nums(a), near(r, a, [a + 5, a - 5, a + 1]), same(`${a} + ${a} = ${a * 2}`)); }],
    ['square', (r) => { const a = int(r, 3, 12); return hop(r, '', tx(`Un cuadrado mide ${a} m de lado. ¿Perímetro?`, `Karratu baten aldeak ${a} m ditu. Perimetroa?`, `A square has ${a} m sides. Perimeter?`), same(`${a * 4} m`), near(r, a * 4, [a * 2, a * a, a * 3]).map((x) => same(x.en + ' m')), same(`4 × ${a} = ${a * 4} m`)); }],
  ],
  [
    ['fraction', (r) => { const d = pick(r, [3, 4, 5, 6]), n = int(r, 2, d - 1), k = int(r, 3, 9), w = d * k; return hop(r, '', tx(`¿Cuánto es ${n}/${d} de ${w}?`, `Zenbat da ${w}ren ${n}/${d}?`, `What is ${n}/${d} of ${w}?`), nums(n * k), near(r, n * k, [k, w - n * k, (n + 1) * k]), same(`${w} ÷ ${d} = ${k},  ${k} × ${n} = ${n * k}`)); }],
    ['equal', (r) => { const [a, b] = pick(r, [[1, 2], [2, 3], [3, 4], [2, 5], [3, 5]]), k = int(r, 2, 5); return hop(r, '', tx(`¿Qué fracción vale lo mismo que ${a}/${b}?`, `Zein zatikik balio du ${a}/${b} beste?`, `Which fraction equals ${a}/${b}?`), same(`${a * k}/${b * k}`), [same(`${a + k}/${b + k}`), same(`${a * k}/${b * k + 1}`)], same(`${a} × ${k} = ${a * k},  ${b} × ${k} = ${b * k}`)); }],
    ['percent', (r) => { const p = pick(r, [10, 20, 25, 50, 75]), w = 20 * int(r, 2, 12), v = (w * p) / 100; return hop(r, '', tx(`${p} % de ${w} = ?`, `${w}ren % ${p} = ?`, `${p}% of ${w} = ?`), nums(v), near(r, v, [w - v, v * 2, v + 10]), tx(`${w} × ${p} ÷ 100 = ${v}`, `${w} × ${p} ÷ 100 = ${v}`, `${w} × ${p} ÷ 100 = ${v}`)); }],
    ['area', (r) => { const a = int(r, 4, 12), b = int(r, 3, 9); return hop(r, '', tx(`Un rectángulo de ${a} × ${b} m. ¿Área?`, `${a} × ${b} m-ko laukizuzena. Azalera?`, `A ${a} × ${b} m rectangle. Area?`), same(`${a * b} m²`), near(r, a * b, [2 * (a + b), a + b, a * b + a]).map((x) => same(x.en + ' m²')), same(`${a} × ${b} = ${a * b} m²`)); }],
    ['decimal', (r) => { const a = int(r, 11, 49), b = int(r, 11, 49), v = (a + b) / 10; return hop(r, '', tx(`${num(a / 10, 'es')} + ${num(b / 10, 'es')} = ?`, `${num(a / 10, 'es')} + ${num(b / 10, 'es')} = ?`, `${a / 10} + ${b / 10} = ?`), nums(v), [nums((a + b + 10) / 10), nums((a + b) / 100)], tx('Suma décimas con décimas y unidades con unidades.', 'Batu hamarrenak hamarrenekin eta batekoak batekoekin.', 'Add tenths to tenths and ones to ones.')); }],
    ['series', (r) => { const s = int(r, 2, 9), d = int(r, 3, 9), v = s + 4 * d; return hop(r, '', tx(`Sigue la serie: ${s}, ${s + d}, ${s + 2 * d}, ${s + 3 * d}…`, `Jarraitu seriea: ${s}, ${s + d}, ${s + 2 * d}, ${s + 3 * d}…`, `Continue: ${s}, ${s + d}, ${s + 2 * d}, ${s + 3 * d}…`), nums(v), near(r, v, [v + d, v - 1, v + 2]), tx(`Cada paso suma ${d}.`, `Urrats bakoitzak ${d} batzen du.`, `Each step adds ${d}.`)); }],
  ],
  [
    ['order', (r) => { const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, 2, 9); return hop(r, '', same(`${a} + ${b} × ${c} = ?`), nums(a + b * c), near(r, a + b * c, [(a + b) * c, a * b + c, a + b + c]), tx(`Primero ${b} × ${c} = ${b * c}. Después sumas ${a}.`, `Lehenengo ${b} × ${c} = ${b * c}. Gero ${a} batu.`, `First ${b} × ${c} = ${b * c}. Then add ${a}.`)); }],
    ['negative', (r) => { const a = int(r, 2, 9), b = int(r, a + 2, a + 9); return hop(r, '', tx(`Hay ${a} °C y baja ${b} grados. ¿Temperatura?`, `${a} °C daude eta ${b} gradu jaisten da. Tenperatura?`, `It is ${a} °C and drops ${b} degrees. Temperature?`), same(`−${b - a} °C`), [same(`${b - a} °C`), same(`−${b + a} °C`)], same(`${a} − ${b} = −${b - a}`)); }],
    ['equation', (r) => { const x = int(r, 3, 12), k = int(r, 2, 6), c = int(r, 2, 15); return hop(r, '', same(`${k}x + ${c} = ${k * x + c}.  x = ?`), nums(x), near(r, x, [x + 1, x - 1, k * x]), same(`(${k * x + c} − ${c}) ÷ ${k} = ${x}`)); }],
    ['power', (r) => { const [b, e] = pick(r, [[2, 3], [2, 4], [2, 5], [3, 3], [5, 2], [4, 3], [10, 3]]), v = b ** e; return hop(r, '', same(`${b}${['', '', '²', '³', '⁴', '⁵'][e]} = ?`), nums(v), near(r, v, [b * e, v + b, b + e]), same(Array(e).fill(b).join(' × ') + ` = ${v}`)); }],
    ['triangle', (r) => { const a = 10 * int(r, 3, 8), b = 10 * int(r, 3, 8); return hop(r, '', tx(`Un triángulo tiene ángulos de ${a}° y ${b}°. ¿El tercero?`, `Triangelu batek ${a}° eta ${b}°-ko angeluak ditu. Hirugarrena?`, `A triangle has angles of ${a}° and ${b}°. The third?`), same(`${180 - a - b}°`), near(r, 180 - a - b, [a + b, Math.abs(200 - a - b), 190 - a - b]).map((x) => same(x.en + '°')), same(`180 − ${a} − ${b} = ${180 - a - b}`)); }],
    ['average', (r) => { const m = int(r, 5, 12), d = int(r, 1, 4), l = [m - d, m, m + d]; return hop(r, '', tx(`¿Cuál es la media de ${[...l, m + 4, m - 4].join(', ')}?`, `Zein da batez bestekoa? ${[...l, m + 4, m - 4].join(', ')}`, `What is the mean of ${[...l, m + 4, m - 4].join(', ')}?`), nums(m), near(r, m, [m + 1, m - 1, m * 5]), same(`${m * 5} ÷ 5 = ${m}`)); }],
  ],
];
const noteNames = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
const white = [0, 2, 4, 5, 7, 9, 11];
const up = tx('Sube', 'Igo', 'Goes up'),
  down = tx('Baja', 'Jaitsi', 'Goes down'),
  still = tx('Se repite', 'Errepikatu', 'Stays the same');
function music(level: number, r: Rng): Hop {
  if (level === 0) {
    const kind = int(r, 0, 2),
      a = int(r, 0, 2),
      line = [0, 1, 2, 3].map((i) => white[a + i]);
    const sound = kind === 0 ? line : kind === 1 ? [...line].reverse() : [line[1], line[1], line[1], line[1]];
    const good = [up, down, still][kind];
    return { key: 'way' + kind, ask: tx('Escucha. ¿Qué hace la melodía?', 'Entzun. Zer egiten du melodiak?', 'Listen. What does the tune do?'), pads: [down, still, up], right: [2, 0, 1][kind], why: tx(`${good.es}: compara la primera nota con la última.`, `${good.eu}: alderatu lehen nota eta azkena.`, `${good.en}: compare the first note with the last.`), sound };
  }
  if (level === 1) {
    if (r() < 0.5) {
      const n = int(r, 3, 6),
        sound = Array.from({ length: n }, (_, i) => white[(i * 2 + n) % 5]);
      return hop(r, 'count' + n, tx('Escucha. ¿Cuántas notas suenan?', 'Entzun. Zenbat nota entzuten dira?', 'Listen. How many notes are there?'), nums(n), near(r, n, [n + 1, n - 1]), tx('Da una palmada con cada nota mientras cuentas.', 'Txalo bat jo nota bakoitzarekin zenbatzean.', 'Clap once with each note as you count.'), { sound });
    }
    const far = r() < 0.5,
      a = int(r, 0, 2),
      b = far ? a + 4 : a + 1;
    return hop(r, far ? 'leap' : 'step', tx('Escucha las dos notas. ¿Van juntas o saltan?', 'Entzun bi notak. Elkarren ondoan daude ala jauzi egiten dute?', 'Listen to the two notes. Neighbours or a leap?'), far ? tx('Saltan', 'Jauzi', 'A leap') : tx('Vecinas', 'Auzokoak', 'Neighbours'), [far ? tx('Vecinas', 'Auzokoak', 'Neighbours') : tx('Saltan', 'Jauzi', 'A leap'), tx('Son la misma', 'Nota bera', 'The same note')], tx(`De ${noteNames[a]} a ${noteNames[b]}.`, `${noteNames[a]} → ${noteNames[b]}.`, `From ${noteNames[a]} to ${noteNames[b]}.`), { sound: [white[a], white[b]] });
  }
  // Name the second note, always from Do, as in a singing lesson.
  const n = int(r, 1, 6),
    wrong = shuffle(r, [1, 2, 3, 4, 5, 6].filter((x) => Math.abs(x - n) >= 2)).slice(0, 2);
  return hop(r, 'name' + n, tx('La primera nota es Do. ¿Cuál es la segunda?', 'Lehen nota Do da. Zein da bigarrena?', 'The first note is Do. Which is the second?'), same(noteNames[n]), wrong.map((x) => same(noteNames[x])), tx(`Canta la escala hasta llegar: ${noteNames.slice(0, n + 1).join(' ')}.`, `Abestu eskala iritsi arte: ${noteNames.slice(0, n + 1).join(' ')}.`, `Sing up the scale to reach it: ${noteNames.slice(0, n + 1).join(' ')}.`), { sound: [0, white[n]] });
}
/** picture, Spanish, Basque, English */
export const words: [string, string, string, string][] = [
  ['🐑', 'oveja', 'ardi', 'sheep'], ['🐟', 'pez', 'arrain', 'fish'], ['🐴', 'caballo', 'zaldi', 'horse'], ['🐄', 'vaca', 'behi', 'cow'], ['🐦', 'pájaro', 'txori', 'bird'], ['🌳', 'árbol', 'zuhaitz', 'tree'], ['🍞', 'pan', 'ogi', 'bread'], ['🥛', 'leche', 'esne', 'milk'], ['💧', 'agua', 'ur', 'water'], ['🔥', 'fuego', 'su', 'fire'], ['🏠', 'casa', 'etxe', 'house'], ['🚪', 'puerta', 'ate', 'door'], ['⛰️', 'monte', 'mendi', 'mountain'], ['🌊', 'mar', 'itsaso', 'sea'], ['🌙', 'luna', 'ilargi', 'moon'], ['☀️', 'sol', 'eguzki', 'sun'], ['⭐', 'estrella', 'izar', 'star'], ['🌧️', 'lluvia', 'euri', 'rain'], ['❄️', 'nieve', 'elur', 'snow'], ['📖', 'libro', 'liburu', 'book'], ['🍎', 'manzana', 'sagar', 'apple'], ['🧀', 'queso', 'gazta', 'cheese'], ['👟', 'zapato', 'zapata', 'shoe'], ['✋', 'mano', 'esku', 'hand'],
];
/** person, verb "to be somewhere", "to go", "to be" */
const verbs = [
  ['Ni', 'nago', 'noa', 'naiz', 'yo', 'I'],
  ['Zu', 'zaude', 'zoaz', 'zara', 'tú', 'you'],
  ['Ane', 'dago', 'doa', 'da', 'Ane', 'Ane'],
  ['Gu', 'gaude', 'goaz', 'gara', 'nosotros', 'we'],
  ['Zuek', 'zaudete', 'zoazte', 'zarete', 'vosotros', 'you all'],
  ['Haiek', 'daude', 'doaz', 'dira', 'ellos', 'they'],
] as const;
/** place: in, to, from */
const cases = [
  ['etxean', 'etxera', 'etxetik', 'casa', 'home'],
  ['mendian', 'mendira', 'menditik', 'el monte', 'the mountain'],
  ['eskolan', 'eskolara', 'eskolatik', 'la escuela', 'school'],
  ['hondartzan', 'hondartzara', 'hondartzatik', 'la playa', 'the beach'],
  ['basoan', 'basora', 'basotik', 'el bosque', 'the forest'],
] as const;
function euskara(level: number, r: Rng, misses: string[]): Hop {
  const voice = 'eu-ES' as const;
  if (level === 0) {
    const w = pick(r, words.filter((x) => misses.includes(x[2]))) ?? pick(r, words),
      bad = shuffle(r, words.filter((x) => x !== w)).slice(0, 2);
    return hop(r, w[2], tx(`¿Cómo se dice «${w[1]}» en euskera?`, `${w[0]} Nola deitzen da?`, `How do you say “${w[3]}” in Basque?`), same(w[2]), bad.map((x) => same(x[2])), same(`${w[0]} ${w[2]}`), { voice });
  }
  if (level === 1) {
    const c = pick(r, cases),
      k = int(r, 0, 2),
      es = ['Estoy en ' + c[3], 'Voy a ' + c[3], 'Vengo de ' + c[3]][k].replace(' a el ', ' al ').replace(' de el ', ' del '),
      en = k === 0 ? (c[4] === 'home' ? 'I am at home' : `I am ${['the mountain', 'the beach'].includes(c[4]) ? 'on' : c[4] === 'school' ? 'at' : 'in'} ${c[4]}`) : k === 1 ? (c[4] === 'home' ? 'I am going home' : `I am going to ${c[4]}`) : `I come from ${c[4]}`,
      verb = ['nago', 'noa', 'nator'][k];
    return hop(r, c[k], tx(`«${es}»: Ni … ${verb}`, `Ni … ${verb}`, `“${en}”: Ni … ${verb}`), same(c[k]), [0, 1, 2].filter((x) => x !== k).map((x) => same(c[x])), tx('-n es dónde estás, -ra adónde vas y -tik de dónde vienes.', '-n non zauden, -ra nora zoazen eta -tik nondik zatozen.', '-n is where you are, -ra where you go, -tik where you come from.'), { voice });
  }
  const v = pick(r, verbs),
    k = int(r, 1, 3) as 1 | 2 | 3,
    frame = ['', 'etxean', 'mendira', 'lagun ona'][k].replace('lagun ona', ['Gu', 'Zuek', 'Haiek'].includes(v[0]) ? 'lagun onak' : 'lagun ona');
  const bad = shuffle(r, verbs.filter((x) => x !== v)).slice(0, 2);
  return hop(r, 'verb' + k + v[0], tx(`Completa: ${v[0]} ${frame} …`, `Osatu: ${v[0]} ${frame} …`, `Complete: ${v[0]} ${frame} …`), same(v[k]), bad.map((x) => same(x[k])), tx(`${v[0]} = ${v[4]}. ${['', 'egon', 'joan', 'izan'][k]}: ${v[0]} … ${v[k]}.`, `${['', 'egon', 'joan', 'izan'][k]}: ${verbs.map((x) => x[k]).join(', ')}.`, `${v[0]} = ${v[5]}. ${['', 'egon', 'joan', 'izan'][k]}: ${v[0]} … ${v[k]}.`), { voice });
}
const opposites = [['big', 'small'], ['hot', 'cold'], ['fast', 'slow'], ['happy', 'sad'], ['day', 'night'], ['open', 'closed'], ['old', 'new'], ['up', 'down'], ['full', 'empty'], ['near', 'far']];
const past = [['go', 'went'], ['see', 'saw'], ['eat', 'ate'], ['have', 'had'], ['make', 'made'], ['find', 'found'], ['swim', 'swam'], ['write', 'wrote'], ['take', 'took'], ['drink', 'drank']];
function english(level: number, r: Rng, misses: string[]): Hop {
  const voice = 'en-GB' as const;
  if (level === 0) {
    const w = pick(r, words.filter((x) => misses.includes(x[3]))) ?? pick(r, words),
      bad = shuffle(r, words.filter((x) => x !== w)).slice(0, 2);
    return hop(r, w[3], tx(`¿Cómo se dice «${w[1]}» en inglés?`, `Nola esaten da «${w[2]}» ingelesez?`, `${w[0]} What is it?`), same(w[3]), bad.map((x) => same(x[3])), same(`${w[0]} ${w[3]}`), { voice });
  }
  if (level === 1) {
    const [a, b] = pick(r, opposites.map((x) => (r() < 0.5 ? x : [x[1], x[0]]))),
      bad = shuffle(r, opposites.flat().filter((x) => x !== a && x !== b)).slice(0, 2);
    return hop(r, a, tx(`¿Cuál es el contrario de «${a}»?`, `Zein da «${a}» hitzaren kontrakoa?`, `What is the opposite of “${a}”?`), same(b), bad.map(same), same(`${a} ↔ ${b}`), { voice });
  }
  const [now, then] = pick(r, past.filter((x) => misses.includes(x[0]))) ?? pick(r, past);
  return hop(r, now, tx(`Ayer: «Yesterday I … » (${now})`, `Atzo: «Yesterday I … » (${now})`, `“Yesterday I …” (${now})`), same(then), [same(now + (now.endsWith('e') ? 'd' : 'ed')), same(now + (now === 'go' ? 'es' : 's'))], tx(`«${now}» es irregular: ${now} → ${then}.`, `«${now}» irregularra da: ${now} → ${then}.`, `“${now}” is irregular: ${now} → ${then}.`), { voice });
}
/** Picture, article, noun, Spanish, Basque, English. Half of them change gender on the way from Spanish. */
const mots = [['🍎', 'une', 'pomme', 'una manzana', 'sagar bat', 'an apple'], ['🐱', 'un', 'chat', 'un gato', 'katu bat', 'a cat'], ['🏠', 'une', 'maison', 'una casa', 'etxe bat', 'a house'], ['📖', 'un', 'livre', 'un libro', 'liburu bat', 'a book'], ['🚗', 'une', 'voiture', 'un coche', 'auto bat', 'a car'], ['🥖', 'un', 'pain', 'un pan', 'ogi bat', 'a loaf of bread'], ['🌙', 'une', 'lune', 'una luna', 'ilargi bat', 'a moon'], ['🧀', 'un', 'fromage', 'un queso', 'gazta bat', 'a cheese'], ['🌳', 'un', 'arbre', 'un árbol', 'zuhaitz bat', 'a tree'], ['🚲', 'un', 'vélo', 'una bici', 'bizikleta bat', 'a bike'], ['🌸', 'une', 'fleur', 'una flor', 'lore bat', 'a flower'], ['🐟', 'un', 'poisson', 'un pez', 'arrain bat', 'a fish'], ['🔑', 'une', 'clé', 'una llave', 'giltza bat', 'a key'], ['🥛', 'du', 'lait', 'leche', 'esnea', 'milk'], ['👞', 'une', 'chaussure', 'un zapato', 'zapata bat', 'a shoe'], ['🦷', 'une', 'dent', 'un diente', 'hortz bat', 'a tooth']];
/** être, avoir, aller */
const verbes: [string, [string, string, string]][] = [['Je', ['suis', 'ai', 'vais']], ['Tu', ['es', 'as', 'vas']], ['Elle', ['est', 'a', 'va']], ['Nous', ['sommes', 'avons', 'allons']], ['Vous', ['êtes', 'avez', 'allez']], ['Ils', ['sont', 'ont', 'vont']]];
function french(level: number, r: Rng, misses: string[]): Hop {
  const voice = 'fr-FR' as const;
  if (level < 2) {
    const pool = level ? mots.filter((x) => x[2] !== 'lait' && x[2] !== 'pain') : mots,
      w = pick(r, pool.filter((x) => misses.includes(x[2]))) ?? pick(r, pool);
    if (level === 0) {
      const bad = shuffle(r, mots.filter((x) => x !== w)).slice(0, 2);
      return hop(r, w[2], tx(`${w[0]} ¿Cómo se dice «${w[3]}» en francés?`, `${w[0]} Nola esaten da «${w[4]}» frantsesez?`, `${w[0]} How do you say “${w[5]}” in French?`), same(`${w[1]} ${w[2]}`), bad.map((x) => same(`${x[1]} ${x[2]}`)), tx(`${w[1]} ${w[2]} = ${w[3]}`, `${w[1]} ${w[2]} = ${w[4]}`, `${w[1]} ${w[2]} = ${w[5]}`), { voice });
    }
    const vowel = /^[aeiouhéâ]/.test(w[2]);
    // Before a vowel both articles become l’, so those are asked with un and une.
    const good = vowel ? w[1] : w[1] === 'un' ? 'le' : 'la',
      bad = vowel ? [w[1] === 'un' ? 'une' : 'un', 'des'] : [w[1] === 'un' ? 'la' : 'le', 'les'];
    return hop(r, w[2], same(`${w[0]} … ${w[2]}`), same(good), bad.map(same), tx(`${good} ${w[2]}. En francés no siempre coincide con el español: apréndelo con su artículo.`, `${good} ${w[2]}. Frantsesez izenek generoa dute: ikasi artikuluarekin.`, `${good} ${w[2]}. French nouns have a gender: learn them with their article.`), { voice });
  }
  const k = int(r, 0, 2),
    v = pick(r, verbes),
    name = ['être', 'avoir', 'aller'][k],
    end = ['à l’école.', 'faim.', 'au parc.'][k],
    ask = `${v[0] === 'Je' && k === 1 ? 'J’' : v[0] + ' '}… ${end} (${name})`;
  const wrong = [...new Set([...v[1], ...verbes.map((x) => x[1][k])])].filter((x) => x !== v[1][k]);
  return hop(r, name + v[0], same(ask), same(v[1][k]), shuffle(r, wrong).slice(0, 2).map(same), tx(`${name}: ${verbes.map((x) => x[1][k]).join(', ')}.`, `${name}: ${verbes.map((x) => x[1][k]).join(', ')}.`, `${name}: ${verbes.map((x) => x[1][k]).join(', ')}.`), { voice });
}
export const hops = 7;
export function jauziHops(world: JauziWorld, level: number, misses: string[], r: Rng): Hop[] {
  if (world === 'zientzia' || world === 'natura' || world === 'historia' || world === 'arte')
    return recallFirst(r, facts[world][level], (x) => x.key, misses, hops).map((x) => hop(r, x.key, x.ask, x.options[0], [x.options[1], x.options[2]], x.why));
  if (world === 'ku') {
    const kinds = recallFirst(r, maths[level], (x) => x[0], misses, maths[level].length);
    return Array.from({ length: hops }, (_, i) => {
      const [key, make] = kinds[i % kinds.length];
      return { ...make(r), key };
    });
  }
  // A missed word is due once, not once per jump. Remove it as soon as it enters the round.
  const due = new Set(misses);
  const make = world === 'doinu' ? () => music(level, r) : world === 'bira' ? () => euskara(level, r, [...due]) : world === 'french' ? () => french(level, r, [...due]) : () => english(level, r, [...due]);
  const out: Hop[] = [];
  for (let guard = 0; out.length < hops; guard++) {
    const h = make();
    // No question twice in a row, and none twice at all while there is something new.
    if (guard < 90 ? out.some((x) => x.key === h.key && (world !== 'doinu' || x === out.at(-1))) : false) continue;
    due.delete(h.key);
    out.push(h);
  }
  return out;
}

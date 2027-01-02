import type { AppLanguage } from '../../types/world';
import { pick, shuffle, tx, type Rng, type Text } from '../../grand/logic/util';
import type { Belt, Carry, Dials, Task, Thing, Voice } from './types';

/** Rooms of Basque, French and English. They share the games; the words, the places and what is taught are their own. */
export type Tongue = 'bira' | 'french' | 'english';
type Words = Record<Tongue, string>;
const voices: Record<Tongue, Voice> = { bira: 'eu-ES', french: 'fr-FR', english: 'en-GB' };
const all = (s: string): Text => tx(s, s, s);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

interface Noun {
  shape: string;
  /** The bare word in Basque, which takes the article at the end. */
  eu: string;
  /** With its article. */
  euThe: string;
  fr: string;
  fem?: boolean;
  en: string;
  es: string;
}
export const nouns: Noun[] = [
  { shape: 'apple', eu: 'sagar', euThe: 'sagarra', fr: 'pomme', fem: true, en: 'apple', es: 'manzana' },
  { shape: 'cup', eu: 'katilu', euThe: 'katilua', fr: 'tasse', fem: true, en: 'cup', es: 'taza' },
  { shape: 'hat', eu: 'kapela', euThe: 'kapela', fr: 'chapeau', en: 'hat', es: 'sombrero' },
  { shape: 'book', eu: 'liburu', euThe: 'liburua', fr: 'livre', en: 'book', es: 'libro' },
  { shape: 'ball', eu: 'pilota', euThe: 'pilota', fr: 'balle', fem: true, en: 'ball', es: 'pelota' },
  { shape: 'fish', eu: 'arrain', euThe: 'arraina', fr: 'poisson', en: 'fish', es: 'pez' },
  { shape: 'key', eu: 'giltza', euThe: 'giltza', fr: 'clé', fem: true, en: 'key', es: 'llave' },
  { shape: 'candle', eu: 'kandela', euThe: 'kandela', fr: 'bougie', fem: true, en: 'candle', es: 'vela' },
];
const spanishFem = ['manzana', 'taza', 'pelota', 'llave', 'vela'];
interface Hue {
  hex: string;
  eu: string;
  euThe: string;
  fr: [string, string];
  en: string;
  es: [string, string];
}
export const hues: Hue[] = [
  { hex: '#e0392c', eu: 'gorri', euThe: 'gorria', fr: ['rouge', 'rouge'], en: 'red', es: ['rojo', 'roja'] },
  { hex: '#2f74e0', eu: 'urdin', euThe: 'urdina', fr: ['bleu', 'bleue'], en: 'blue', es: ['azul', 'azul'] },
  { hex: '#f5bd22', eu: 'hori', euThe: 'horia', fr: ['jaune', 'jaune'], en: 'yellow', es: ['amarillo', 'amarilla'] },
  { hex: '#37a84a', eu: 'berde', euThe: 'berdea', fr: ['vert', 'verte'], en: 'green', es: ['verde', 'verde'] },
];
type Size = 'big' | 'small' | null;
/** The same thing said in each language: "the small blue cup". */
export function called(t: Tongue, n: Noun, h: Hue | null, s: Size) {
  const f = n.fem ? 1 : 0;
  if (t === 'bira') {
    const parts = [n.eu, ...(h ? [h.eu] : []), ...(s ? [s === 'big' ? 'handi' : 'txiki'] : [])],
      last = s ? (s === 'big' ? 'handia' : 'txikia') : h ? h.euThe : n.euThe;
    return [...parts.slice(0, -1), last].join(' ');
  }
  if (t === 'french') return [f ? 'la' : 'le', ...(s ? [s === 'big' ? ['grand', 'grande'][f] : ['petit', 'petite'][f]] : []), n.fr, ...(h ? [h.fr[f]] : [])].join(' ');
  return ['the', ...(s ? [s] : []), ...(h ? [h.en] : []), n.en].join(' ');
}
function meaning(n: Noun, h: Hue | null, s: Size): Text {
  const f = spanishFem.includes(n.es) ? 1 : 0;
  return tx([f ? 'la' : 'el', n.es, ...(h ? [h.es[f]] : []), ...(s ? [s === 'big' ? 'grande' : ['pequeño', 'pequeña'][f]] : [])].join(' '), called('bira', n, h, s), called('english', n, h, s));
}
const bring: Words = { bira: 'Ekarri', french: 'Apporte-moi', english: 'Bring me' };

/** Room 1: bring what is asked for. First the thing, then its colour, then its size. */
export function fetchRoom(t: Tongue, r: Rng): Task[] {
  const order = shuffle(r, nouns);
  return [0, 1, 2, 3, 4].map((i): Carry => {
    const level = i === 0 ? 0 : i < 3 ? 1 : 2,
      n = order[i],
      others = shuffle(r, order.filter((x) => x !== n)),
      tones = shuffle(r, hues),
      size: Size = level === 2 ? pick(r, ['big', 'small'] as const) : null;
    const thing = (id: string, m: Noun, h: Hue, s: Size = null): Thing => ({ id, shape: m.shape, color: h.hex, size: s === 'big' ? 1.3 : s === 'small' ? 0.72 : 1 });
    const rest =
      level === 0
        ? others.slice(0, 5).map((m, k) => thing('x' + k, m, tones[k % 4]))
        : level === 1
          ? [thing('x0', n, tones[1]), thing('x1', n, tones[2]), thing('x2', others[0], tones[0]), thing('x3', others[0], tones[1]), thing('x4', others[1], tones[0])]
          : [thing('x0', n, tones[0], size === 'big' ? 'small' : 'big'), thing('x1', n, tones[1], size), thing('x2', others[0], tones[0], size), thing('x3', n, tones[1], size === 'big' ? 'small' : 'big'), thing('x4', others[0], tones[1], size === 'big' ? 'small' : 'big')];
    const what = called(t, n, level ? tones[0] : null, size),
      m = meaning(n, level ? tones[0] : null, size);
    return {
      kind: 'carry',
      mode: 'fetch',
      key: n.shape,
      ask: all(`${bring[t]} ${what}${t === 'english' ? ', please' : t === 'french' ? ', s’il te plaît' : ', mesedez'}.`),
      voice: voices[t],
      help: tx(`Tráeme ${m.es}, por favor.`, `Ekarri ${m.eu}, mesedez.`, `Bring me ${m.en}, please.`),
      why: tx(`«${what}» es ${m.es}.`, `«${what}»: ${m.eu}.`, `“${what}” means ${m.en}.`),
      things: shuffle(r, [thing('yes', n, tones[0], size), ...rest]),
      spots: [{ id: 'tray', take: ['yes'], cap: 1 }],
      need: 1,
    };
  });
}

export const places = ['on', 'under', 'in', 'behind', 'front', 'beside'] as const;
export type Place = (typeof places)[number];
const where: Record<Tongue, Record<Place, string>> = {
  bira: { on: 'mahai gainean', under: 'mahai azpian', in: 'kutxa barruan', behind: 'aulkiaren atzean', front: 'aulkiaren aurrean', beside: 'aulkiaren ondoan' },
  french: { on: 'sur la table', under: 'sous la table', in: 'dans la boîte', behind: 'derrière la chaise', front: 'devant la chaise', beside: 'à côté de la chaise' },
  english: { on: 'on the table', under: 'under the table', in: 'in the box', behind: 'behind the chair', front: 'in front of the chair', beside: 'next to the chair' },
};
const placed: Record<Place, Text> = {
  on: tx('encima de la mesa', 'mahai gainean', 'on the table'),
  under: tx('debajo de la mesa', 'mahai azpian', 'under the table'),
  in: tx('dentro de la caja', 'kutxa barruan', 'in the box'),
  behind: tx('detrás de la silla', 'aulkiaren atzean', 'behind the chair'),
  front: tx('delante de la silla', 'aulkiaren aurrean', 'in front of the chair'),
  beside: tx('al lado de la silla', 'aulkiaren ondoan', 'next to the chair'),
};
/** Room 2: put each thing where the sentence says. */
export function placeRoom(t: Tongue, r: Rng): Task[] {
  const spots = shuffle(r, places).slice(0, 5),
    things = shuffle(r, nouns);
  return spots.map((p, i): Carry => {
    const n = things[i],
      // From the third on there are two things to choose from.
      more = i > 1 ? [things[(i + 3) % 8], things[(i + 5) % 8]] : [],
      what = called(t, n, null, null),
      m = meaning(n, null, null);
    const ask = { bira: `Jarri ${what} ${where.bira[p]}.`, french: `Mets ${what} ${where.french[p]}.`, english: `Put ${what} ${where.english[p]}.` }[t];
    return {
      kind: 'carry',
      mode: 'place',
      key: p,
      ask: all(ask),
      voice: voices[t],
      help: tx(`Pon ${m.es} ${placed[p].es}.`, `Jarri ${m.eu} ${placed[p].eu}.`, `Put ${m.en} ${placed[p].en}.`),
      why: tx(`«${where[t][p]}» quiere decir ${placed[p].es}.`, `«${where[t][p]}»: ${placed[p].eu}.`, `“${where[t][p]}” means ${placed[p].en}.`),
      things: shuffle(r, [n, ...more]).map((x, k) => ({ id: x === n ? 'yes' : 'x' + k, shape: x.shape, color: hues[(i + k) % 4].hex })),
      spots: places.map((q) => ({ id: q, take: q === p ? ['yes'] : [], cap: 1 })),
      need: 1,
    };
  });
}

const euHours = ['', 'ordu bata', 'ordu biak', 'hirurak', 'laurak', 'bostak', 'seiak', 'zazpiak', 'zortziak', 'bederatziak', 'hamarrak', 'hamaikak', 'hamabiak'];
const enHours = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const frHours = ['', 'une heure', 'deux heures', 'trois heures', 'quatre heures', 'cinq heures', 'six heures', 'sept heures', 'huit heures', 'neuf heures', 'dix heures', 'onze heures', 'midi'];
const euMins: Record<number, string> = { 5: 'bost', 10: 'hamar', 15: 'laurden', 20: 'hogei', 25: 'hogeita bost' };
const enMins: Record<number, string> = { 5: 'five', 10: 'ten', 15: 'a quarter', 20: 'twenty', 25: 'twenty-five' };
const frMins: Record<number, string> = { 5: 'cinq', 10: 'dix', 15: 'quart', 20: 'vingt', 25: 'vingt-cinq' };
/** The time in words. */
export function clockWords(t: Tongue, h: number, m: number) {
  const late = m > 30,
    hour = late ? (h % 12) + 1 : h,
    rest = late ? 60 - m : m;
  if (t === 'bira') return euHours[hour] + (m === 0 ? '' : m === 30 ? ' eta erdi' : late ? ` ${euMins[rest]} gutxi` : ` eta ${euMins[rest]}`);
  if (t === 'english') return m === 0 ? `${enHours[hour]} o’clock` : m === 30 ? `half past ${enHours[hour]}` : `${enMins[rest]} ${late ? 'to' : 'past'} ${enHours[hour]}`;
  return frHours[hour] + (m === 0 ? '' : m === 30 ? (hour === 12 ? ' et demi' : ' et demie') : late ? (rest === 15 ? ' moins le quart' : ` moins ${frMins[rest]}`) : rest === 15 ? ' et quart' : ` ${frMins[rest]}`);
}
const digits = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`;
/** Room 3: set the tower clock. In the last one the time has to be worked out. */
export function clockRoom(t: Tongue, r: Rng): Task[] {
  const mins = [0, 30, pick(r, [15, 45]), pick(r, [10, 20, 40, 50])],
    hours = shuffle(r, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  const wheel = (h: number, m: number): Dials['dials'] => [
    { name: tx('Horas', 'Orduak', 'Hours'), min: 1, max: 12, step: 1, start: ((h + 1 + Math.floor(r() * 3)) % 12) + 1, round: true, show: 'hour' },
    { name: tx('Minutos', 'Minutuak', 'Minutes'), min: 0, max: 55, step: 5, start: (m + 15 + 5 * Math.floor(r() * 4)) % 60, round: true, show: 'minute' },
  ];
  const list = mins.map((m, i): Dials => {
    const h = hours[i],
      said = clockWords(t, h, m);
    const ask = { bira: `${cap(said)} ${said.startsWith('ordu bata') ? 'da' : 'dira'}.`, french: `Il est ${said}.`, english: `It’s ${said}.` }[t];
    return { kind: 'dials', game: 'clock', key: 'm' + m, ask: all(ask), voice: voices[t], help: tx(`Pon el reloj a las ${digits(h, m)}.`, `Jarri erlojua: ${digits(h, m)}.`, `Set the clock to ${digits(h, m)}.`), why: tx(`«${said}» son las ${digits(h, m)}.`, `«${said}»: ${digits(h, m)}.`, `“${said}” is ${digits(h, m)}.`), dials: wheel(h, m), answer: [h, m], data: {} };
  });
  const h = hours[5],
    from = pick(r, [0, 15, 30]),
    add = 30,
    total = h * 60 + from + add,
    end = [((Math.floor(total / 60) - 1) % 12) + 1, total % 60];
  const ask = { bira: `Trenaren irteera: ${clockWords('bira', h, from)}. Bidaia: ordu erdi. Zer ordutan iritsiko da?`, french: `Le train part à ${clockWords('french', h, from)}. Le voyage dure trente minutes. À quelle heure arrive-t-il ?`, english: `The train leaves at ${clockWords('english', h, from)}. The trip takes thirty minutes. What time does it arrive?` }[t];
  list.push({ kind: 'dials', game: 'clock', key: 'train', ask: all(ask), voice: voices[t], help: tx(`El tren sale a las ${digits(h, from)} y tarda media hora. ¿A qué hora llega?`, `Trena ${digits(h, from)}(e)tan abiatzen da eta ordu erdi behar du. Zer ordutan iritsiko da?`, `The train leaves at ${digits(h, from)} and takes half an hour. When does it arrive?`), why: tx(`De las ${digits(h, from)}, media hora después son las ${digits(end[0], end[1])}.`, `${digits(h, from)} + ordu erdi = ${digits(end[0], end[1])}.`, `${digits(h, from)} plus half an hour is ${digits(end[0], end[1])}.`), dials: wheel(end[0], end[1]), answer: end, data: {} });
  return list;
}

type Pile = { ask: Text; bins: string[]; rule: Text[]; items: [string, number][] };
/** What goes on the belt: each sentence lacks one of the three pieces. */
export const piles: Record<Tongue, Pile[]> = {
  bira: [
    {
      ask: tx('¿Qué terminación falta?', 'Zein atzizki falta da?', 'Which ending is missing?'),
      bins: ['-n', '-ra', '-tik'],
      rule: [tx('-n dice dónde está: etxean, plazan.', '-n: non dagoen.', '-n says where something is.'), tx('-ra dice adónde va: etxera, mendira.', '-ra: nora doan.', '-ra says where it goes to.'), tx('-tik dice de dónde viene: etxetik, dendatik.', '-tik: nondik datorren.', '-tik says where it comes from.')],
      items: [['Plaza__ nago', 0], ['Hondartza__ gaude', 0], ['Eskola__ dago Ane', 0], ['Zinema__ gaude', 0], ['Mendi__ noa', 1], ['Ikastola__ goaz', 1], ['Herri__ doa autobusa', 1], ['Etxe__ noa orain', 1], ['Etxe__ nator', 2], ['Denda__ dator Mikel', 2], ['Liburutegi__ gatoz', 2], ['Igerileku__ nator', 2]],
    },
    {
      ask: tx('¿Ni, nik o niri?', 'Ni, nik ala niri?', 'Ni, nik or niri?'),
      bins: ['Ni', 'Nik', 'Niri'],
      rule: [tx('Con «naiz» y los verbos de movimiento: ni.', '«Naiz» aditzarekin: ni.', 'With “naiz” and verbs of motion: ni.'), tx('Con «dut», quien hace algo a otra cosa lleva -k: nik.', '«Dut» aditzarekin: nik.', 'With “dut” the one who acts takes -k: nik.'), tx('Con «zait» o «didate», quien recibe lleva -ri: niri.', '«Zait» edo «didate» aditzekin: niri.', 'With “zait” or “didate” the one who receives takes -ri: niri.')],
      items: [['___ etorri naiz', 0], ['___ ikaslea naiz', 0], ['___ berandu iritsi naiz', 0], ['___ sagarra jan dut', 1], ['___ filma ikusi dut', 1], ['___ gutuna idatzi dut', 1], ['___ musika gustatzen zait', 2], ['___ oparia eman didate', 2], ['___ egia esan didate', 2]],
    },
  ],
  french: [
    {
      ask: tx('Je mange… ¿du, de la o des?', 'Je mange… du, de la ala des?', 'Je mange… du, de la or des?'),
      bins: ['du', 'de la', 'des'],
      rule: [tx('Con nombres masculinos: du pain.', 'Izen maskulinoekin: du pain.', 'With masculine nouns: du pain.'), tx('Con nombres femeninos: de la soupe.', 'Izen femeninoekin: de la soupe.', 'With feminine nouns: de la soupe.'), tx('En plural: des frites.', 'Pluralean: des frites.', 'In the plural: des frites.')],
      items: [['Je mange ___ pain', 0], ['Je bois ___ lait', 0], ['Tu veux ___ fromage ?', 0], ['Il y a ___ beurre', 0], ['Je mange ___ soupe', 1], ['Tu prends ___ confiture ?', 1], ['Il y a ___ salade', 1], ['Elle mange ___ viande', 1], ['Je mange ___ frites', 2], ['Tu veux ___ cerises ?', 2], ['Il y a ___ carottes', 2], ['On mange ___ pâtes', 2]],
    },
    {
      ask: tx('Je vais… ¿au, à la o aux?', 'Je vais… au, à la ala aux?', 'Je vais… au, à la or aux?'),
      bins: ['au', 'à la', 'aux'],
      rule: [tx('à + le = au: au cinéma.', 'à + le = au: au cinéma.', 'à + le = au: au cinéma.'), tx('En femenino, à la: à la plage.', 'Femeninoan, à la: à la plage.', 'Feminine nouns take à la: à la plage.'), tx('à + les = aux: aux enfants.', 'à + les = aux: aux enfants.', 'à + les = aux: aux enfants.')],
      items: [['Je vais ___ cinéma', 0], ['Nous allons ___ marché', 0], ['Il joue ___ football', 0], ['On va ___ plage', 1], ['Je vais ___ piscine', 1], ['Elle est ___ maison', 1], ['Il parle ___ enfants', 2], ['Je joue ___ cartes', 2], ['Elle écrit ___ voisins', 2]],
    },
  ],
  english: [
    {
      ask: tx('¿Do, does o did?', 'Do, does ala did?', 'Do, does or did?'),
      bins: ['Do', 'Does', 'Did'],
      rule: [tx('I, you, we, they en presente: do.', 'I, you, we, they orainaldian: do.', 'I, you, we, they in the present: do.'), tx('He, she, it en presente: does.', 'He, she, it orainaldian: does.', 'He, she, it in the present: does.'), tx('Si ya pasó (yesterday, last…, ago): did.', 'Iraganean (yesterday, last…, ago): did.', 'For the past (yesterday, last…, ago): did.')],
      items: [['___ you like cheese?', 0], ['Where ___ they live?', 0], ['___ we need a map?', 0], ['What ___ you want now?', 0], ['___ she play chess?', 1], ['Where ___ he work?', 1], ['___ it rain a lot here?', 1], ['___ Tom speak French?', 1], ['___ you see Ann yesterday?', 2], ['Where ___ they go last week?', 2], ['___ he call an hour ago?', 2], ['___ it snow last night?', 2]],
    },
    {
      ask: tx('¿Much, many o a?', 'Much, many ala a?', 'Much, many or a?'),
      bins: ['much', 'many', 'a'],
      rule: [tx('Much va con lo que no se cuenta: water, time.', 'Much zenbatu ezin denarekin: water, time.', 'Much goes with what you cannot count: water, time.'), tx('Many va con varias cosas que se cuentan: boats.', 'Many zenbatzen diren gauzekin: boats.', 'Many goes with things you can count: boats.'), tx('A va con una sola cosa: a ticket.', 'A gauza bakar batekin: a ticket.', 'A goes with one single thing: a ticket.')],
      items: [['How ___ water is there?', 0], ['We haven’t got ___ time', 0], ['How ___ money do you need?', 0], ['How ___ boats can you see?', 1], ['There aren’t ___ people', 1], ['How ___ brothers has she got?', 1], ['I need ___ ticket', 2], ['She has got ___ dog', 2], ['There is ___ lighthouse', 2]],
    },
  ],
};
/** Room 4: the sorting belt. */
export function beltRoom(t: Tongue, r: Rng, misses: string[]): Task[] {
  return piles[t].map((p, k): Belt => {
    const due = p.items.filter((x) => misses.includes(x[0].slice(0, 38))),
      each = [0, 1, 2].flatMap((b) => shuffle(r, p.items.filter((x) => x[1] === b)).slice(0, 2)),
      list = shuffle(r, [...new Set([...due, ...each])]).slice(0, 7);
    // Every box is needed at least once.
    for (const b of [0, 1, 2]) if (!list.some((x) => x[1] === b)) list[list.length - 1 - b] = each.find((x) => x[1] === b)!;
    return { kind: 'belt', key: 'pile' + k, ask: p.ask, why: p.rule[0], bins: p.bins.map(all), items: list.map(([text, bin]) => ({ text, bin, why: p.rule[bin] })) };
  });
}

/** [sentence with gaps as ___, what fills them in order, what does not fit, Spanish, Basque, English, the rule in the three] */
type Gap = [string, string[], string[], Text, Text];
export const gaps: Record<Tongue, [Gap[], Gap[]]> = {
  bira: [
    [
      ['Nik zuri liburua eman ___.', ['dizut'], ['dut', 'didazu', 'zait'], tx('Yo te he dado el libro.', 'Nik zuri liburua eman dizut.', 'I have given you the book.'), tx('Nik + zuri + una cosa: dizut.', 'Nik + zuri + hura: dizut.', 'Nik + zuri + one thing: dizut.')],
      ['Zuk niri egia esan ___, eta nik zuri eskerrak eman ___.', ['didazu', 'dizkizut'], ['dut', 'dizu'], tx('Tú me has dicho la verdad y yo te he dado las gracias.', 'Zuk niri egia esan didazu, eta nik zuri eskerrak eman dizkizut.', 'You told me the truth and I thanked you.'), tx('Zuk niri: didazu. «Eskerrak» es plural, por eso dizkizut.', 'Zuk niri: didazu. «Eskerrak» plurala da: dizkizut.', 'Zuk niri: didazu. “Eskerrak” is plural, so dizkizut.')],
      ['Guk sagarrak erosi ___, baina ez ___ gustatu.', ['ditugu', 'zaizkigu'], ['dugu', 'zaigu'], tx('Hemos comprado manzanas, pero no nos han gustado.', 'Guk sagarrak erosi ditugu, baina ez zaizkigu gustatu.', 'We bought apples, but we did not like them.'), tx('«Sagarrak» es plural: ditugu y zaizkigu.', '«Sagarrak» plurala da: ditugu eta zaizkigu.', '“Sagarrak” is plural: ditugu and zaizkigu.')],
      ['Atzo haiek etorri ___, eta guk afaria prestatu ___.', ['ziren', 'genuen'], ['dira', 'dugu'], tx('Ayer vinieron ellos y nosotros preparamos la cena.', 'Atzo haiek etorri ziren, eta guk afaria prestatu genuen.', 'Yesterday they came and we made dinner.'), tx('«Atzo» pide pasado: ziren, genuen.', '«Atzo» iragana da: ziren, genuen.', '“Atzo” needs the past: ziren, genuen.')],
    ],
    [
      ['Astia ___, zurekin joango ___.', ['banu', 'nintzateke'], ['badut', 'naiz'], tx('Si tuviera tiempo, iría contigo.', 'Astia banu, zurekin joango nintzateke.', 'If I had time, I would go with you.'), tx('Una condición irreal: banu… nintzateke.', 'Baldintza irreala: banu… nintzateke.', 'An unreal condition: banu… nintzateke.')],
      ['Esan didate bihar etorriko ___, baina ez dakit egia ___.', ['direla', 'den'], ['dira', 'da'], tx('Me han dicho que vendrán mañana, pero no sé si es verdad.', 'Esan didate bihar etorriko direla, baina ez dakit egia den.', 'They told me they will come tomorrow, but I do not know if it is true.'), tx('Lo que se cuenta lleva -ela; lo que se duda, -en.', 'Esaten dena: -ela; zalantza: -en.', 'What is told takes -ela; what is doubted, -en.')],
      ['Nekatuta nagoen ___, ez dut utziko amaitu ___.', ['arren', 'arte'], ['bezala', 'alde'], tx('Aunque estoy cansado, no lo dejaré hasta terminar.', 'Nekatuta nagoen arren, ez dut utziko amaitu arte.', 'Although I am tired, I will not stop until I finish.'), tx('«Arren» es aunque; «arte» es hasta.', '«Arren»: aurkakotasuna; «arte»: muga.', '“Arren” is although; “arte” is until.')],
      ['Goizean goiz jaiki naiz mendira joateko, tontorretik itsasoa lasai ___; lagunak zain ditut han kantuan ___.', ['ikusteko', 'hasteko'], ['ikusi', 'hasi'], tx('He madrugado para ir al monte, para ver el mar tranquilo desde la cima; allí me esperan los amigos para empezar a cantar.', 'Goizean goiz jaiki naiz mendira joateko, tontorretik itsasoa lasai ikusteko; lagunak zain ditut han kantuan hasteko.', 'I got up early to go to the mountain, to see the sea from the top; my friends are waiting there to start singing.'), tx('El bertso rima en -teko: joateko, ikusteko, hasteko.', 'Bertsoak -teko errima du: joateko, ikusteko, hasteko.', 'The verse rhymes in -teko: joateko, ikusteko, hasteko.')],
    ],
  ],
  french: [
    [
      ['___ ___ ___ ___.', ['Nous', 'sommes', 'allés', 'à la mer'], ['avons'], tx('Fuimos al mar.', 'Itsasora joan ginen.', 'We went to the sea.'), tx('Aller forma el pasado con être: nous sommes allés.', 'Aller aditzak être behar du: nous sommes allés.', 'Aller takes être in the past: nous sommes allés.')],
      ['___ ___ ___ ___ de gâteau.', ['Il', 'n’a', 'pas', 'mangé'], ['ne'], tx('No ha comido pastel.', 'Ez du pastelik jan.', 'He has not eaten any cake.'), tx('La negación abraza al auxiliar: n’a pas mangé.', 'Ezeztapena laguntzailearen bi aldeetan: n’a pas mangé.', 'The negative goes round the auxiliary: n’a pas mangé.')],
      ['___ ___ ___ ___ vu.', ['Je', 'ne', 'l’ai', 'jamais'], ['rien'], tx('No lo he visto nunca.', 'Ez dut inoiz ikusi.', 'I have never seen him.'), tx('El orden es ne + pronombre + auxiliar + jamais.', 'Ordena: ne + izenordaina + laguntzailea + jamais.', 'The order is ne + pronoun + auxiliary + jamais.')],
      ['Si ___ ___, je ___ ___.', ['j’avais', 'le temps', 'voyagerais', 'davantage'], ['voyagerai'], tx('Si tuviera tiempo, viajaría más.', 'Astia banu, gehiago bidaiatuko nuke.', 'If I had time, I would travel more.'), tx('Si + imparfait, conditionnel: si j’avais… je voyagerais.', 'Si + imparfait, conditionnel.', 'Si + imparfait, then the conditional.')],
    ],
    [
      ['Il faut que tu ___ avec nous, parce que tu ___ notre ami.', ['viennes', 'es'], ['viens', 'sois'], tx('Tienes que venir con nosotros, porque eres nuestro amigo.', 'Gurekin etorri behar duzu, gure laguna zarelako.', 'You must come with us, because you are our friend.'), tx('«Il faut que» pide subjuntivo; «parce que» no.', '«Il faut que» subjuntiboarekin; «parce que», ez.', '“Il faut que” takes the subjunctive; “parce que” does not.')],
      ['Bien qu’il ___, nous ___ ce soir.', ['pleuve', 'sortirons'], ['pleut', 'sortir'], tx('Aunque llueva, saldremos esta noche.', 'Euria egin arren, gaur gauean irtengo gara.', 'Although it is raining, we will go out tonight.'), tx('«Bien que» pide subjuntivo: qu’il pleuve.', '«Bien que» subjuntiboarekin: qu’il pleuve.', '“Bien que” takes the subjunctive: qu’il pleuve.')],
      ['Si j’___ su, je ___ venu plus tôt.', ['avais', 'serais'], ['ai', 'serai'], tx('Si lo hubiera sabido, habría venido antes.', 'Jakin izan banu, lehenago etorriko nintzen.', 'If I had known, I would have come earlier.'), tx('Si + plus-que-parfait, conditionnel passé.', 'Si + plus-que-parfait, conditionnel passé.', 'Si + plus-que-parfait, then the past conditional.')],
      ['Les fleurs que j’ai ___ ___ très bon.', ['achetées', 'sentent'], ['acheté', 'sent'], tx('Las flores que he comprado huelen muy bien.', 'Erosi ditudan loreek oso usain ona dute.', 'The flowers I bought smell very good.'), tx('Con avoir, el participio concuerda con el objeto que va delante: achetées.', 'Avoir aditzarekin, partizipioak aurreko osagarriarekin komunztatzen du: achetées.', 'With avoir, the participle agrees with an object placed before it: achetées.')],
    ],
  ],
  english: [
    [
      ['___ ___ ___ ___ to London?', ['Have', 'you', 'ever', 'been'], ['gone'], tx('¿Has estado alguna vez en Londres?', 'Izan al zara inoiz Londresen?', 'Have you ever been to London?'), tx('En la pregunta, have va delante: Have you ever been…?', 'Galderan, have aurretik: Have you ever been…?', 'In a question have comes first: Have you ever been…?')],
      ['___ ___ ___ ___ her homework.', ['She', 'has', 'just', 'finished'], ['have'], tx('Acaba de terminar los deberes.', 'Etxeko lanak amaitu berri ditu.', 'She has just finished her homework.'), tx('Just va entre has y el participio.', 'Just, has eta partizipioaren artean.', 'Just goes between has and the participle.')],
      ['The lighthouse ___ ___ ___ ___ ago.', ['was', 'built', 'a hundred', 'years'], ['did'], tx('El faro fue construido hace cien años.', 'Itsasargia duela ehun urte eraiki zuten.', 'The lighthouse was built a hundred years ago.'), tx('La pasiva es be + participio: was built.', 'Pasiboa: be + partizipioa: was built.', 'The passive is be + participle: was built.')],
      ['If ___ ___, we ___ ___ at home.', ['it', 'rains', 'will', 'stay'], ['would'], tx('Si llueve, nos quedaremos en casa.', 'Euria egiten badu, etxean geratuko gara.', 'If it rains, we will stay at home.'), tx('If + presente, will: if it rains, we will stay.', 'If + orainaldia, will.', 'If + present, will: if it rains, we will stay.')],
    ],
    [
      ['If I ___ known, I ___ come.', ['had', 'would have'], ['has', 'will'], tx('Si lo hubiera sabido, habría venido.', 'Jakin izan banu, etorriko nintzen.', 'If I had known, I would have come.'), tx('Lo que ya no puede cambiar: if + had, would have.', 'Jada aldatu ezin dena: if + had, would have.', 'What can no longer change: if + had, would have.')],
      ['She said that she ___ tired, ___ we went home.', ['was', 'so'], ['is', 'because'], tx('Dijo que estaba cansada, así que nos fuimos a casa.', 'Nekatuta zegoela esan zuen; beraz, etxera joan ginen.', 'She said that she was tired, so we went home.'), tx('Al contar lo que alguien dijo, is pasa a was. So es la consecuencia.', 'Esandakoa kontatzean, is → was. So: ondorioa.', 'In reported speech is becomes was. So gives the result.')],
      ['___ it was raining, the match was not ___.', ['Although', 'cancelled'], ['Despite', 'cancel'], tx('Aunque llovía, el partido no se canceló.', 'Euria ari zuen arren, partida ez zuten bertan behera utzi.', 'Although it was raining, the match was not cancelled.'), tx('Although lleva una frase detrás; despite, un nombre.', 'Although + esaldia; despite + izena.', 'Although is followed by a clause; despite, by a noun.')],
      ['By the time we ___, the film ___ started.', ['arrived', 'had already'], ['arrive', 'has already'], tx('Cuando llegamos, la película ya había empezado.', 'Iritsi ginenerako, filma hasita zegoen.', 'By the time we arrived, the film had already started.'), tx('Lo que pasó antes que otro pasado va con had.', 'Iraganeko beste ekintza baten aurrekoa: had.', 'What happened before another past action takes had.')],
    ],
  ],
};
const tell: Record<Tongue, Text> = {
  bira: tx('Dilo en euskera', 'Osatu esaldia.', 'Say it in Basque'),
  french: tx('Dilo en francés', 'Esan frantsesez', 'Say it in French'),
  english: tx('Dilo en inglés', 'Esan ingelesez', 'Complete the sentence.'),
};
/** Rooms 5 and 6: sentences that lack some pieces. The board of the room shows them; the question gives what they mean. */
export function gapRoom(t: Tongue, which: 0 | 1, r: Rng): Task[] {
  return gaps[t][which].map(([line, fill, wrong, sense, rule], k): Carry => {
    const parts = line.split('___'),
      things = shuffle(r, [...fill, ...wrong]).map((w, i) => ({ id: 'w' + i, text: w }));
    // In its own language, the meaning would be the answer.
    const ask = (l: AppLanguage) => (tell[t][l].endsWith('.') ? tell[t][l] : `${tell[t][l]}: «${sense[l]}»`);
    return {
      kind: 'carry',
      mode: 'slots',
      key: 'gap' + which + k,
      ask: tx(ask('es'), ask('eu'), ask('en')),
      speak: voices[t],
      why: rule,
      fact: all(parts.reduce((s, p, i) => s + p + (fill[i] ?? ''), '')),
      things,
      spots: fill.map((w, i) => ({ id: 's' + i, text: all(String(i + 1)), take: things.filter((x) => x.text === w).map((x) => x.id), cap: 1 })),
      need: fill.length,
      line: parts.flatMap((p, i) => (i < fill.length ? [p, null] : [p])),
    };
  });
}

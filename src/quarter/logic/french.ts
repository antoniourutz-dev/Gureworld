import { tx, type Text } from '../../grand/logic/util';
import { dial, goal, type Exhibit } from '../../saber/types';

const same = (s: string) => tx(s, s, s);
const units = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const tensOf = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
/** Numbers up to 99, with the arithmetic that hides from 70 on. */
export function number(n: number): string {
  if (n < 20) return units[n];
  if (n < 70) {
    const t = tensOf[Math.floor(n / 10)],
      u = n % 10;
    return u === 0 ? t : u === 1 ? `${t} et un` : `${t}-${units[u]}`;
  }
  if (n < 80) return n === 71 ? 'soixante et onze' : `soixante-${units[n - 60]}`;
  return n === 80 ? 'quatre-vingts' : `quatre-vingt-${units[n - 80]}`;
}
export const sum = (n: number) => (n < 70 ? String(n) : n < 80 ? `60 + ${n - 60}` : `4 × 20${n > 80 ? ` + ${n - 80}` : ''}`);
const feminine = (n: number) => (n === 1 ? 'une' : n === 21 ? 'vingt et une' : number(n));
/** The time as people say it. */
export function time(h: number, m: number): string {
  const hour = (x: number) => (x % 24 === 0 ? 'minuit' : x === 12 ? 'midi' : `${feminine(x % 12 === 0 ? 12 : x % 12)} heure${x % 12 === 1 ? '' : 's'}`);
  const noon = h % 12 === 0;
  if (m === 0) return `Il est ${hour(h)}.`;
  if (m === 15) return `Il est ${hour(h)} et quart.`;
  if (m === 30) return `Il est ${hour(h)} et ${noon ? 'demi' : 'demie'}.`;
  if (m < 30) return `Il est ${hour(h)} ${number(m)}.`;
  return `Il est ${hour((h + 1) % 24)} moins ${m === 45 ? 'le quart' : number(60 - m)}.`;
}
export const things: { word: string; many: string; fem: boolean; name: Text; icon: string }[] = [
  { word: 'ballon', many: 'ballons', fem: false, name: tx('globo', 'puxika', 'balloon'), icon: '🎈' },
  { word: 'fleur', many: 'fleurs', fem: true, name: tx('flor', 'lorea', 'flower'), icon: '🌼' },
  { word: 'chat', many: 'chats', fem: false, name: tx('gato', 'katua', 'cat'), icon: '🐱' },
  { word: 'voiture', many: 'voitures', fem: true, name: tx('coche', 'autoa', 'car'), icon: '🚗' },
  { word: 'chapeau', many: 'chapeaux', fem: false, name: tx('sombrero', 'kapela', 'hat'), icon: '🎩' },
];
export const colours: { hex: string; forms: [string, string, string, string]; name: Text }[] = [
  { hex: '#2f9a4f', forms: ['vert', 'verte', 'verts', 'vertes'], name: tx('verde', 'berdea', 'green') },
  { hex: '#e0322c', forms: ['rouge', 'rouge', 'rouges', 'rouges'], name: tx('rojo', 'gorria', 'red') },
  { hex: '#2f6fe0', forms: ['bleu', 'bleue', 'bleus', 'bleues'], name: tx('azul', 'urdina', 'blue') },
  { hex: '#f4f4f0', forms: ['blanc', 'blanche', 'blancs', 'blanches'], name: tx('blanco', 'zuria', 'white') },
];
export const thing = (t: number, c: number, n: number) => {
  const o = things[t],
    f = colours[c].forms;
  return n === 1 ? `${o.fem ? 'une' : 'un'} ${o.word} ${f[o.fem ? 1 : 0]}` : `${number(n)} ${o.many} ${f[o.fem ? 3 : 2]}`;
};
export const people = ['je', 'tu', 'elle', 'nous', 'vous', 'ils'];
export const verbs: { name: string; means: Text; now: string[]; end: string }[] = [
  { name: 'être', means: tx('ser, estar', 'izan, egon', 'to be'), now: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'], end: 'à Paris' },
  { name: 'avoir', means: tx('tener', 'eduki', 'to have'), now: ['ai', 'as', 'a', 'avons', 'avez', 'ont'], end: 'un vélo' },
  { name: 'aller', means: tx('ir', 'joan', 'to go'), now: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'], end: 'au marché' },
  { name: 'manger', means: tx('comer', 'jan', 'to eat'), now: ['mange', 'manges', 'mange', 'mangeons', 'mangez', 'mangent'], end: 'une pomme' },
];
/** Present, near future, and the same in the negative. */
export function sentence(who: number, verb: number, when: number, no: number): string {
  const v = verbs[verb],
    form = when ? verbs[2].now[who] : v.now[who],
    vowel = /^[aeéêo]/.test(form);
  const subject = people[who],
    head = no ? `${subject} ${vowel ? 'n’' : 'ne '}${form} pas` : who === 0 && vowel ? `j’${form}` : `${subject} ${form}`;
  // After a negative, « un » becomes « de ».
  const end = no ? v.end.replace(/^une? /, (verb === 1 || verb === 3 ? 'de ' : '')) : v.end;
  const s = when ? `${head} ${v.name} ${end}` : `${head} ${end}`;
  return s[0].toUpperCase() + s.slice(1) + (when ? ' demain.' : '.');
}
export const cities: { name: string; at: [number, number]; what: Text; fr: string; icon: 'tower' | 'port' | 'peppers' | 'mount' | 'stork' }[] = [
  { name: 'Paris', at: [0.1, -1.25], what: tx('La torre Eiffel', 'Eiffel dorrea', 'The Eiffel Tower'), fr: 'la tour Eiffel', icon: 'tower' },
  { name: 'Marseille', at: [1.35, 1.9], what: tx('El gran puerto del Mediterráneo', 'Mediterraneoko portu handia', 'The great Mediterranean port'), fr: 'le grand port', icon: 'port' },
  { name: 'Bayonne', at: [-1.35, 1.75], what: tx('La capital de Lapurdi, en el País Vasco francés', 'Lapurdiko hiriburua, Ipar Euskal Herrian', 'The capital of Labourd, in the French Basque Country'), fr: 'le Pays basque', icon: 'peppers' },
  { name: 'Le Mont-Saint-Michel', at: [-1.2, -1.15], what: tx('La abadía sobre una isla de mareas', 'Itsasaldien uharte baten gaineko abadia', 'The abbey on a tidal island'), fr: 'l’abbaye sur la mer', icon: 'mount' },
  { name: 'Strasbourg', at: [2, -1.05], what: tx('Las cigüeñas y la frontera con Alemania', 'Zikoinak eta Alemaniarekiko muga', 'Storks and the border with Germany'), fr: 'les cigognes', icon: 'stork' },
];
/** North is up (−y) and west is left. */
export const nearest = (x: number, y: number) => cities.reduce((a, _, i) => (Math.hypot(cities[i].at[0] - x, cities[i].at[1] - y) < Math.hypot(cities[a].at[0] - x, cities[a].at[1] - y) ? i : a), 0);
export const here = (x: number, y: number) => {
  const i = nearest(x, y);
  return Math.hypot(cities[i].at[0] - x, cities[i].at[1] - y) < 0.36 ? i : -1;
};
const step = 0.25;
export const wordsHall: Exhibit[] = [
  {
    id: 'horloge',
    name: same('L’horloge'),
    dials: [dial(tx('Horas', 'Orduak', 'Hours'), 0, 23, 8), dial(tx('Minutos', 'Minutuak', 'Minutes'), 0, 55, 0, 5)],
    cards: [
      tx('Mueve el reloj y lee cómo se dice. «Il est trois heures» son las tres.', 'Mugitu erlojua eta irakurri nola esaten den. «Il est trois heures» hirurak dira.', 'Move the clock and read how you say it. “Il est trois heures” is three o’clock.'),
      tx('«Et quart» es y cuarto, «et demie» y media, «moins le quart» menos cuarto.', '«Et quart» eta laurden da, «et demie» eta erdi, «moins le quart» laurden gutxi.', '“Et quart” is quarter past, “et demie” half past, “moins le quart” quarter to.'),
      tx('A las doce no se dice «douze heures»: es «midi» o «minuit». En los trenes sí se usan las 24 horas: 20:30 es «vingt heures trente».', 'Hamabietan ez da «douze heures» esaten: «midi» edo «minuit» da. Trenetan 24 orduak erabiltzen dira: 20:30 «vingt heures trente» da.', 'At twelve you do not say “douze heures”: it is “midi” or “minuit”. Trains use 24 hours: 20:30 is “vingt heures trente”.'),
    ],
    goals: [
      goal(same('Il est trois heures et demie.'), [15, 30], (v) => v[0] % 12 === 3 && v[1] === 30),
      goal(same('Il est sept heures moins le quart.'), [18, 45], (v) => v[0] % 12 === 6 && v[1] === 45),
      goal(same('Il est midi moins vingt.'), [11, 40], (v) => v[0] === 11 && v[1] === 40),
    ],
  },
  {
    id: 'couleurs',
    name: same('Le marchand de couleurs'),
    dials: [dial(tx('Cosa', 'Gauza', 'Thing'), 0, 4, 0, 1, (v) => things[v].name), { ...dial(tx('Color', 'Kolorea', 'Colour'), 0, 3, 0), swatch: colours.map((c) => c.hex) }, dial(tx('Cuántos', 'Zenbat', 'How many'), 1, 5, 1)],
    cards: [
      tx('El color va detrás, como en español: «un ballon rouge».', 'Kolorea atzean doa, euskaraz bezala: «un ballon rouge».', 'The colour goes after the noun: “un ballon rouge”.'),
      tx('Si la palabra es femenina, casi siempre se añade una e: «vert», «verte». Y entonces la t suena.', 'Hitza femeninoa bada, ia beti e bat gehitzen da: «vert», «verte». Eta orduan t-a entzuten da.', 'If the word is feminine you nearly always add an e: “vert”, “verte”. Then the t is heard.'),
      tx('La s del plural se escribe, pero no suena. Las palabras en «eau» lo hacen con x: «chapeaux». Y «blanc» se convierte en «blanche».', 'Pluraleko s-a idatzi bai, baina ez da entzuten. «eau» amaierakoek x hartzen dute: «chapeaux». Eta «blanc», «blanche» bihurtzen da.', 'The plural s is written but silent. Words in “eau” take x: “chapeaux”. And “blanc” becomes “blanche”.'),
    ],
    goals: [
      goal(same('Une fleur rouge, s’il vous plaît.'), [1, 1, 1], (v) => v[0] === 1 && v[1] === 1 && v[2] === 1),
      goal(same('Trois voitures vertes.'), [3, 0, 3], (v) => v[0] === 3 && v[1] === 0 && v[2] === 3),
      goal(same('Quatre chapeaux blancs.'), [4, 3, 4], (v) => v[0] === 4 && v[1] === 3 && v[2] === 4),
    ],
  },
  {
    id: 'nombres',
    name: same('La machine à nombres'),
    dials: [dial(tx('Decenas', 'Hamarrekoak', 'Tens'), 0, 9, 2), dial(tx('Unidades', 'Batekoak', 'Ones'), 0, 9, 4)],
    cards: [
      tx('Hasta el 69 es fácil: decena y unidad, «vingt-quatre».', '69ra arte erraza da: hamarrekoa eta batekoa, «vingt-quatre».', 'Up to 69 it is easy: ten and unit, “vingt-quatre”.'),
      tx('¡A partir de 70 hay que sumar! 75 es «soixante-quinze»: sesenta y quince.', '70etik aurrera batu egin behar da! 75 «soixante-quinze» da: hirurogei eta hamabost. Euskaraz bezalaxe!', 'From 70 on you have to add! 75 is “soixante-quinze”: sixty-fifteen.'),
      tx('80 es «quatre-vingts», cuatro veintes. Es una cuenta de veinte en veinte, como la del euskera: laurogei, lau hogei.', '80 «quatre-vingts» da, lau hogei. Hogeinaka zenbatzen da, euskaraz bezala: laurogei.', '80 is “quatre-vingts”, four twenties. It counts in twenties, just like Basque: laurogei, lau hogei.'),
    ],
    goals: [
      goal(same('Soixante et onze.'), [7, 1], (v) => v[0] * 10 + v[1] === 71),
      goal(same('Quatre-vingt-quatre.'), [8, 4], (v) => v[0] * 10 + v[1] === 84),
      goal(same('Quatre-vingt-dix-sept.'), [9, 7], (v) => v[0] * 10 + v[1] === 97),
    ],
  },
  {
    id: 'phrases',
    name: same('La machine à phrases'),
    dials: [dial(tx('Quién', 'Nor', 'Who'), 0, 5, 0, 1, (v) => people[v]), dial(tx('Verbo', 'Aditza', 'Verb'), 0, 3, 0, 1, (v) => verbs[v].name), dial(tx('Cuándo', 'Noiz', 'When'), 0, 1, 0, 1, (v) => (v ? tx('mañana', 'bihar', 'tomorrow') : tx('hoy', 'gaur', 'today'))), dial(tx('Sí o no', 'Bai ala ez', 'Yes or no'), 0, 1, 0, 1, (v) => (v ? tx('no', 'ez', 'no') : tx('sí', 'bai', 'yes')))],
    cards: [
      tx('El verbo cambia según quién lo hace. ¡Y en francés siempre hay que decir quién!', 'Aditza aldatu egiten da nork egiten duenaren arabera. Eta frantsesez beti esan behar da nor!', 'The verb changes with who does it. And in French you must always say who!'),
      tx('Para decir que no, dos palabras abrazan al verbo: «je ne suis pas». Delante de vocal, «n’».', 'Ezezkorako, bi hitzek aditza besarkatzen dute: «je ne suis pas». Bokalaren aurretik, «n’».', 'To say no, two words hug the verb: “je ne suis pas”. Before a vowel, “n’”.'),
      tx('Para mañana: «aller» y el verbo sin cambiar, «je vais manger». En negativo, «un» se convierte en «de»: «je n’ai pas de vélo».', 'Biharko: «aller» eta aditza aldatu gabe, «je vais manger». Ezezkoan, «un» «de» bihurtzen da: «je n’ai pas de vélo».', 'For tomorrow: “aller” and the plain verb, “je vais manger”. In the negative “un” becomes “de”: “je n’ai pas de vélo”.'),
    ],
    goals: [
      goal(same('Nous sommes à Paris.'), [3, 0, 0, 0], (v) => v.join() === '3,0,0,0'),
      goal(same('Tu n’as pas de vélo.'), [1, 1, 0, 1], (v) => v.join() === '1,1,0,1'),
      goal(same('Ils ne vont pas manger de pomme demain.'), [5, 3, 1, 1], (v) => v.join() === '5,3,1,1'),
    ],
  },
  {
    id: 'voyage',
    name: same('Le tour de France'),
    dials: [dial(tx('Oeste ↔ este', 'Mendebaldea ↔ ekialdea', 'West ↔ east'), -2.5, 2.5, 0, step, (v) => (v < -0.4 ? 'ouest' : v > 0.4 ? 'est' : 'centre')), dial(tx('Norte ↔ sur', 'Iparraldea ↔ hegoaldea', 'North ↔ south'), -2.5, 2.5, 0, step, (v) => (v < -0.4 ? 'nord' : v > 0.4 ? 'sud' : 'centre'))],
    cards: [
      tx('Nord, sud, est, ouest. Vuela en globo sobre el mapa y baja en cada ciudad.', 'Nord, sud, est, ouest. Hegan egin globoan maparen gainean eta jaitsi hiri bakoitzean.', 'Nord, sud, est, ouest. Fly the balloon over the map and land in each city.'),
      tx('En francés se vive «à» una ciudad: «à Paris», «à Bayonne». Y «en» un país: «en France».', 'Frantsesez «à» erabiltzen da hirietarako: «à Paris», «à Bayonne». Eta «en» herrialdeetarako: «en France».', 'In French you live “à” a city: “à Paris”, “à Bayonne”. And “en” a country: “en France”.'),
      tx('En Bayona conviven tres lenguas: francés, euskera y gascón. El francés lo hablan más de 300 millones de personas en los cinco continentes.', 'Baionan hiru hizkuntza bizi dira elkarrekin: frantsesa, euskara eta gaskoia. Frantsesa 300 milioi lagunek baino gehiagok hitz egiten dute bost kontinenteetan.', 'Three languages live side by side in Bayonne: French, Basque and Gascon. French is spoken by over 300 million people on five continents.'),
    ],
    goals: [
      goal(tx('Je vais à Paris, au nord.', 'Je vais à Paris, au nord.', 'Je vais à Paris, au nord.'), [0, -1.25], (v) => here(v[0], v[1]) === 0),
      goal(tx('Je vais au Pays basque, au sud-ouest.', 'Je vais au Pays basque, au sud-ouest.', 'Je vais au Pays basque, au sud-ouest.'), [-1.25, 1.75], (v) => here(v[0], v[1]) === 2),
      goal(tx('Je cherche les cigognes, à l’est.', 'Je cherche les cigognes, à l’est.', 'Je cherche les cigognes, à l’est.'), [2, -1], (v) => here(v[0], v[1]) === 4),
    ],
  },
];

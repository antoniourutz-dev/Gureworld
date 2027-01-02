import { tx, type Text } from '../../grand/logic/util';
import { dial, goal, type Hall } from '../types';

const same = (w: string): Text => tx(w, w, w);
export const spots = ['in', 'on', 'under', 'behind', 'in front of', 'next to', 'between'];
export const animals = ['frog', 'owl', 'mouse'] as const;
export const spotLine = (a: number, s: number) => (s === 6 ? `The ${animals[a]} is between the box and the tree.` : `The ${animals[a]} is ${spots[s]} the ${s === 2 ? 'table' : 'box'}.`);
export const subjects = ['I', 'You', 'She', 'They'];
export const shapes: Text[] = [tx('afirmar', 'baieztatu', 'say yes'), tx('preguntar', 'galdetu', 'ask'), tx('negar', 'ukatu', 'say no')];
export function train(s: number, shape: number): string[] {
  const third = s === 2,
    who = subjects[s];
  if (shape === 1) return [third ? 'Does' : 'Do', s === 0 ? 'I' : who.toLowerCase(), 'play', 'pelota?'];
  if (shape === 2) return [who, third ? "doesn't" : "don't", 'play', 'pelota.'];
  return [who, third ? 'plays' : 'play', 'pelota.'];
}
export const times = ['Yesterday', 'Right now', 'Every day', 'Tomorrow'];
export const verbs = ['play', 'eat', 'go', 'fly'];
const lines = [
  ['I played pelota', 'I am playing pelota', 'I play pelota', 'I will play pelota'],
  ['I ate an apple', 'I am eating an apple', 'I eat an apple', 'I will eat an apple'],
  ['I went to the beach', 'I am going to the beach', 'I go to the beach', 'I will go to the beach'],
  ['I flew over the valley', 'I am flying over the valley', 'I fly over the valley', 'I will fly over the valley'],
];
export const tense = (time: number, verb: number) => `${times[time]} ${lines[verb][time]}.`;
export const cities = [
  { name: 'London', shift: 0, lat: 51.5, lon: -0.1 },
  { name: 'New York', shift: -5, lat: 40.7, lon: -74 },
  { name: 'Rio de Janeiro', shift: -3, lat: -22.9, lon: -43.2 },
  { name: 'Bilbao', shift: 1, lat: 43.3, lon: -2.9 },
  { name: 'Nairobi', shift: 3, lat: -1.3, lon: 36.8 },
  { name: 'Tokyo', shift: 9, lat: 35.7, lon: 139.7 },
  { name: 'Sydney', shift: 10, lat: -33.9, lon: 151.2 },
];
export const localHour = (utc: number, city: number) => (utc + cities[city].shift + 24) % 24;
const hours = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
export function clockLine(utc: number, city: number) {
  const h = localHour(utc, city),
    when = h === 0 ? 'midnight' : h === 12 ? 'midday' : `${hours[h % 12]} o’clock ${h < 12 ? 'in the morning' : h < 18 ? 'in the afternoon' : h < 21 ? 'in the evening' : 'at night'}`;
  return `In ${cities[city].name} it is ${when}.`;
}
export const english: Hall = [
  {
    id: 'where',
    name: tx('Where is it?', 'Where is it?', 'Where is it?'),
    dials: [dial(tx('Animal', 'Animalia', 'Animal'), 0, 2, 0, 1, (v) => same(animals[v])), dial(tx('Dónde', 'Non', 'Where'), 0, 6, 0, 1, (v) => same(spots[v]))],
    cards: [
      tx('In: dentro. On: encima, tocando. Under: debajo. Mueve el animal y lee la frase en voz alta.', 'In: barruan. On: gainean, ukituz. Under: azpian. Mugitu animalia eta irakurri esaldia ozen.', 'In: inside. On: on top, touching. Under: below. Move the animal and read the sentence aloud.'),
      tx('Behind es detrás, in front of es delante y next to es al lado. Ojo: in front of lleva «of».', 'Behind: atzean. In front of: aurrean. Next to: ondoan. Kontuz: in front of-ek «of» darama.', 'Behind: at the back. In front of: at the front. Next to: at the side. Careful: “in front of” needs “of”.'),
      tx('Usa between con referencias separadas, como en «between the box and the tree». Usa among para situarte dentro de un grupo, como en «among the trees».', 'Erreferentzia bereizietarako, erabili between, adibidez «between the box and the tree». Talde baten barruan kokatzeko, erabili among, adibidez «among the trees».', 'Use between for distinct landmarks, as in “between the box and the tree”. Use among for a position within a group, as in “among the trees”.'),
    ],
    goals: [
      goal(tx('Pon la rana encima de la caja.', 'Jarri igela kutxaren gainean.', 'Put the frog on the box.'), [0, 1], ([a, s]) => a === 0 && s === 1),
      goal(tx('Haz caso: «Put the owl behind the box.»', 'Egin esandakoa: «Put the owl behind the box.»', 'Do what it says: “Put the owl behind the box.”'), [1, 3], ([a, s]) => a === 1 && s === 3),
      goal(tx('Haz verdadera esta frase: «The mouse has a box on one side and a tree on the other.»', 'Egin egia esaldi hau: «The mouse has a box on one side and a tree on the other.»', 'Make this true: “The mouse has a box on one side and a tree on the other.”'), [2, 6], ([a, s]) => a === 2 && s === 6),
    ],
  },
  {
    id: 'train',
    name: tx('The sentence train', 'The sentence train', 'The sentence train'),
    dials: [dial(tx('Quién', 'Nor', 'Who'), 0, 3, 0, 1, (v) => same(subjects[v])), dial(tx('Qué quieres hacer', 'Zer egin nahi duzu', 'What you want to do'), 0, 2, 0, 1, (v) => shapes[v])],
    cards: [
      tx('En una oración como «I play» el sujeto indica quién juega. «Play!» se entendería como una orden.', '«I play» esaldian subjektuak adierazten du nork jolasten duen. «Play!» agindua da.', 'In “I play”, the subject tells you who plays. “Play!” on its own sounds like a command.'),
      tx('Con he, she e it el verbo lleva una -s: she plays. Es la única persona que la lleva.', 'He, she eta it-ekin aditzak -s darama: she plays. Pertsona bakarra da.', 'With he, she and it the verb takes an -s: she plays. It is the only person that does.'),
      tx('Para preguntar sube a la locomotora do/does. Si does ya lleva la -s, el verbo la pierde: «Does she play?», nunca «Does she plays?».', 'Galdetzeko, do/does jartzen da lokomotoran. Does-ek -s badarama, aditzak galdu egiten du: «Does she play?».', 'To ask, put do/does at the front. If does already has the -s, the verb loses it: “Does she play?”, never “Does she plays?”.'),
    ],
    goals: [
      goal(tx('Di: «Ella juega a pelota».', 'Esan: «Hark pilotan jokatzen du».', 'Say that she plays pelota.'), [2, 0], ([s, k]) => s === 2 && k === 0),
      goal(tx('Pregunta si ellos juegan.', 'Galdetu haiek jokatzen duten.', 'Ask if they play.'), [3, 1], ([s, k]) => s === 3 && k === 1),
      goal(tx('Di que ella no juega.', 'Esan hark ez duela jokatzen.', 'Say that she does not play.'), [2, 2], ([s, k]) => s === 2 && k === 2),
    ],
  },
  {
    id: 'tenses',
    name: tx('The clock of verbs', 'The clock of verbs', 'The clock of verbs'),
    dials: [dial(tx('Cuándo', 'Noiz', 'When'), 0, 3, 2, 1, (v) => same(times[v])), dial(tx('Verbo', 'Aditza', 'Verb'), 0, 3, 0, 1, (v) => same(verbs[v]))],
    cards: [
      tx('El verbo cambia con el tiempo. Every day I play. Yesterday I played. Tomorrow I will play.', 'Aditza denborarekin aldatzen da. Every day I play. Yesterday I played. Tomorrow I will play.', 'The verb changes with time. Every day I play. Yesterday I played. Tomorrow I will play.'),
      tx('Muchos pasados añaden -ed, pero los verbos más usados van por libre: eat → ate, go → went, fly → flew.', 'Iragan askok -ed gehitzen dute, baina aditz erabilienak bere kasa doaz: eat → ate, go → went, fly → flew.', 'Many past forms add -ed, but the most common verbs do their own thing: eat → ate, go → went, fly → flew.'),
      tx('«I play» es costumbre y «I am playing» es ahora mismo. En español dices «juego» para las dos cosas; en inglés, no.', '«I play» ohitura da, eta «I am playing» orain bertan. Ezin dira nahastu.', '“I play” is a habit and “I am playing” is right now. Spanish can use one form for both; English cannot.'),
    ],
    goals: [
      goal(tx('Di que ayer comiste una manzana.', 'Esan atzo sagar bat jan zenuela.', 'Say that you had an apple yesterday.'), [0, 1], ([t, v]) => t === 0 && v === 1),
      goal(tx('Di que ahora mismo estás volando.', 'Esan orain bertan hegan ari zarela.', 'Say that you are in the air at this moment.'), [1, 3], ([t, v]) => t === 1 && v === 3),
      goal(tx('Busca la frase en la que aparece «went».', 'Bilatu «went» agertzen den esaldia.', 'Find the sentence with “went”.'), [0, 2], ([t, v]) => t === 0 && v === 2),
    ],
  },
  {
    id: 'globe',
    name: tx('What time is it there?', 'What time is it there?', 'What time is it there?'),
    dials: [dial(tx('Hora en Londres', 'Londresko ordua', 'Time in London'), 0, 23, 12, 1, (v) => String(v).padStart(2, '0') + ':00'), dial(tx('Viajar a', 'Hona bidaiatu', 'Travel to'), 0, 6, 0, 1, (v) => same(cities[v].name))],
    cards: [
      tx('Cuando aquí es de día, en otro lado es de noche: la Tierra gira y el Sol ilumina solo una mitad.', 'Hemen eguna denean, beste alde batean gaua da: Lurrak biratu egiten du eta Eguzkiak erdia bakarrik argitzen du.', 'When it is day here, it is night somewhere else: the Earth turns and the Sun lights only one half.'),
      tx('«It is eight o’clock in the morning.» Morning es la mañana, afternoon la tarde, evening el anochecer y night la noche.', '«It is eight o’clock in the morning.» Morning: goiza. Afternoon: arratsaldea. Evening: iluntzea. Night: gaua.', '“It is eight o’clock in the morning.” Morning, afternoon, evening and night split the day into four.'),
      tx('El reloj usa horas fijas, sin cambios de verano. Empieza en Londres y aplica la diferencia horaria de la ciudad elegida.', 'Erlojuak ordu finkoak erabiltzen ditu, udako aldaketarik gabe. Hasi Londresen eta aplikatu aukeratutako hiriaren ordu-aldea.', 'This clock uses fixed offsets without daylight saving. Start in London and apply the time difference for the selected city.'),
    ],
    goals: [
      goal(tx('Haz que en Tokio sean las nueve de la noche.', 'Egin Tokion gaueko bederatziak izan daitezen.', 'Make it nine o’clock at night in Tokyo.'), [12, 5], ([h, c]) => c === 5 && localHour(h, 5) === 21),
      goal(tx('«It is eight o’clock in the morning in New York.»', '«It is eight o’clock in the morning in New York.»', '“It is eight o’clock in the morning in New York.”'), [13, 1], ([h, c]) => c === 1 && localHour(h, 1) === 8),
      goal(tx('Busca una ciudad del hemisferio sur y haz que allí sea medianoche.', 'Bilatu hego hemisferioko hiri bat eta jarri hango ordua gauerdian.', 'Find a city in the southern hemisphere and set the time there to midnight.'), [14, 6], ([h, c]) => cities[c].lat < 0 && localHour(h, c) === 0),
    ],
  },
];

import { pick, shuffle, tx, type Rng, type Text } from '../../grand/logic/util';
import type { Carry, Dials, Spot, Task, Thing } from './types';

const T = tx;
type Stuff = { shape: string; name: Text; color?: string };
const floats: Stuff[] = [{ shape: 'log', name: T('Tronco', 'Enborra', 'Log') }, { shape: 'cork', name: T('Corcho', 'Kortxoa', 'Cork') }, { shape: 'ball', name: T('Pelota', 'Pilota', 'Ball'), color: '#e0392c' }, { shape: 'apple', name: T('Manzana', 'Sagarra', 'Apple'), color: '#37a84a' }, { shape: 'pumpkin', name: T('Calabaza', 'Kalabaza', 'Pumpkin') }, { shape: 'feather', name: T('Pluma', 'Luma', 'Feather') }];
const sinks: Stuff[] = [{ shape: 'stone', name: T('Piedra', 'Harria', 'Stone') }, { shape: 'coin', name: T('Moneda', 'Txanpona', 'Coin') }, { shape: 'key', name: T('Llave', 'Giltza', 'Key'), color: '#c9a23a' }, { shape: 'marble', name: T('Canica', 'Kanika', 'Marble') }, { shape: 'spoon', name: T('Cuchara', 'Koilara', 'Spoon') }, { shape: 'nail', name: T('Clavo', 'Iltzea', 'Nail') }];
const magnetic: Stuff[] = [{ shape: 'nail', name: T('Clavo de hierro', 'Burdinazko iltzea', 'Iron nail') }, { shape: 'scissors', name: T('Tijeras de acero', 'Altzairuzko guraizeak', 'Steel scissors') }, { shape: 'horseshoe', name: T('Herradura de hierro', 'Burdinazko ferra', 'Iron horseshoe') }, { shape: 'screw', name: T('Tornillo de acero', 'Altzairuzko torlojua', 'Steel screw') }];
const not: Stuff[] = [{ shape: 'log', name: T('Madera', 'Zura', 'Wood') }, { shape: 'cup', name: T('Taza de barro', 'Buztinezko katilua', 'Clay cup'), color: '#c9713f' }, { shape: 'ring', name: T('Anillo de oro', 'Urrezko eraztuna', 'Gold ring') }, { shape: 'bottle', name: T('Botella de vidrio', 'Beirazko botila', 'Glass bottle') }];
const say = (s: Stuff) => ({ shape: s.shape, color: s.color });
/** Room 1: what floats, and what a magnet pulls. */
export function pond(r: Rng, lang: 'es' | 'eu' | 'en'): Task[] {
  const F = shuffle(r, floats),
    S = shuffle(r, sinks),
    M = shuffle(r, magnetic),
    N = shuffle(r, not);
  const make = (key: string, a: Stuff[], b: Stuff[], names: [Text, Text], ask: Text, why: Text, scene: string): Carry => ({
    kind: 'carry',
    mode: 'sort',
    key,
    ask,
    why,
    scene,
    things: shuffle(r, [...a.map((s, i): Thing => ({ id: 'a' + i, text: s.name[lang], ...say(s) })), ...b.map((s, i): Thing => ({ id: 'b' + i, text: s.name[lang], ...say(s) }))]),
    spots: [{ id: 'a', text: names[0], take: a.map((_, i) => 'a' + i), cap: a.length }, { id: 'b', text: names[1], take: b.map((_, i) => 'b' + i), cap: b.length }],
    need: a.length + b.length,
  });
  const water: [Text, Text] = [T('Flota', 'Flotatu', 'Floats'), T('Se hunde', 'Hondoratu', 'Sinks')],
    pull: [Text, Text] = [T('El imán lo atrae', 'Imanak erakartzen du', 'The magnet pulls it'), T('No lo atrae', 'Ez du erakartzen', 'It does not')];
  const w = T('Flota lo que pesa menos que el agua que aparta. Por eso flota una calabaza grande y se hunde una moneda pequeña.', 'Baztertzen duen urak baino gutxiago pisatzen duenak flotatzen du: kalabaza handiak bai, txanpon txikiak ez.', 'Things float when they weigh less than the water they push aside. A big pumpkin floats; a small coin sinks.'),
    m = T('El imán atrae el hierro y el acero. No atrae todos los metales: el oro, por ejemplo, no.', 'Imanak burdina eta altzairua erakartzen ditu, ez metal guztiak: urrea, adibidez, ez.', 'A magnet pulls iron and steel, but not every metal: gold, for example, is not pulled.');
  return [make('float1', F.slice(0, 2), S.slice(0, 2), water, T('¿Flota o se hunde? Llévalo a su lado del estanque.', 'Flotatu ala hondoratu? Eraman bere aldera.', 'Does it float or sink? Take it to its side of the pond.'), w, 'water'), make('float2', F.slice(2, 5), S.slice(2, 4), water, T('Ahora con cosas que engañan: ¿flota o se hunde?', 'Orain gauza engainagarriak: flotatu ala hondoratu?', 'Now some tricky ones: float or sink?'), w, 'water'), make('magnet', M.slice(0, 3), N.slice(0, 3), pull, T('¿Qué atrae el imán?', 'Zer erakartzen du imanak?', 'What does the magnet pull?'), m, 'magnet')];
}

interface Organ {
  id: string;
  name: Text;
  job: Text;
}
export const organs: Organ[] = [
  { id: 'brain', name: T('Cerebro', 'Garuna', 'Brain'), job: T('Da las órdenes', 'Aginduak ematen ditu', 'Gives the orders') },
  { id: 'lungs', name: T('Pulmones', 'Birikak', 'Lungs'), job: T('Toman el oxígeno del aire', 'Aireko oxigenoa hartzen dute', 'Take oxygen from the air') },
  { id: 'heart', name: T('Corazón', 'Bihotza', 'Heart'), job: T('Mueve la sangre', 'Odola ponpatzen du', 'Pumps the blood') },
  { id: 'liver', name: T('Hígado', 'Gibela', 'Liver'), job: T('Limpia la sangre y hace la bilis', 'Odola garbitu eta behazuna egiten du', 'Cleans the blood and makes bile') },
  { id: 'stomach', name: T('Estómago', 'Urdaila', 'Stomach'), job: T('Deshace la comida', 'Janaria desegiten du', 'Breaks food down') },
  { id: 'kidneys', name: T('Riñones', 'Giltzurrunak', 'Kidneys'), job: T('Filtran la sangre y hacen la orina', 'Odola iragazi eta gernua egiten dute', 'Filter the blood and make urine') },
  { id: 'gut', name: T('Intestino', 'Hestea', 'Intestine'), job: T('Pasa los alimentos a la sangre', 'Elikagaiak odolera pasatzen ditu', 'Passes food into the blood') },
];
/** Room 2: organs to their place, and then to what they do. */
export function body(r: Rng, lang: 'es' | 'eu' | 'en'): Task[] {
  const by = (id: string) => organs.find((o) => o.id === id)!;
  const make = (key: string, ids: string[], job: boolean, extra: string[] = []): Carry => ({
    kind: 'carry',
    mode: 'slots',
    key,
    scene: 'body',
    ask: job ? T('¿Quién hace cada trabajo?', 'Nork egiten du lan bakoitza?', 'Who does each job?') : T('Pon cada órgano en su sitio del cuerpo.', 'Jarri organo bakoitza bere lekuan.', 'Put each organ in its place.'),
    why: job ? T('Lee el trabajo y piensa qué parte del cuerpo lo hace.', 'Irakurri lana eta pentsatu zein organok egiten duen.', 'Read the job and think which organ does it.') : T('Mira el número en el cuerpo: ahí va el órgano.', 'Begiratu zenbakia gorputzean: hor doa organoa.', 'Look at the number on the body: that is where it goes.'),
    things: shuffle(r, [...ids, ...extra]).map((id) => ({ id, shape: 'organ_' + id, text: by(id).name[lang] })),
    spots: ids.map((id, i): Spot => ({ id, text: job ? by(id).job : T(String(i + 1), String(i + 1), String(i + 1)), take: [id], cap: 1 })),
    need: ids.length,
  });
  const jobs = shuffle(r, organs.map((o) => o.id));
  return [make('place1', ['brain', 'lungs', 'heart'], false), make('place2', ['liver', 'stomach', 'kidneys', 'gut'], false), make('jobs1', jobs.slice(0, 3), true, jobs.slice(3, 5)), make('jobs2', jobs.slice(3, 7), true, [jobs[0]])];
}
export const planets: { id: string; name: Text }[] = [
  { id: 'mercury', name: T('Mercurio', 'Merkurio', 'Mercury') },
  { id: 'venus', name: T('Venus', 'Artizarra', 'Venus') },
  { id: 'earth', name: T('Tierra', 'Lurra', 'Earth') },
  { id: 'mars', name: T('Marte', 'Marte', 'Mars') },
  { id: 'jupiter', name: T('Júpiter', 'Jupiter', 'Jupiter') },
  { id: 'saturn', name: T('Saturno', 'Saturno', 'Saturn') },
  { id: 'uranus', name: T('Urano', 'Urano', 'Uranus') },
  { id: 'neptune', name: T('Neptuno', 'Neptuno', 'Neptune') },
];
const stars: Record<string, Text> = { sun: T('Sol', 'Eguzkia', 'Sun'), moon: T('Luna', 'Ilargia', 'Moon'), ...Object.fromEntries(planets.map((p) => [p.id, p.name])) };
/** Room 3: planets in order, and the line of an eclipse. */
export function planetarium(r: Rng, lang: 'es' | 'eu' | 'en'): Task[] {
  const make = (key: string, ids: string[], ask: Text, why: Text, fact: Text): Carry => ({ kind: 'carry', mode: 'slots', key, scene: key, ask, why, fact, things: shuffle(r, ids).map((id) => ({ id, shape: 'planet_' + id, text: stars[id][lang] })), spots: ids.map((id, i) => ({ id, text: T(String(i + 1), String(i + 1), String(i + 1)), take: [id], cap: 1 })), need: ids.length });
  return [
    make('rocky', ['mercury', 'venus', 'earth', 'mars'], T('Los cuatro planetas rocosos, del más cercano al Sol al más lejano.', 'Lau planeta harritsuak, Eguzkitik hurbilenetik urrunenera.', 'The four rocky planets, from the nearest to the Sun to the farthest.'), T('Desde el Sol: Mercurio, Venus, Tierra y Marte.', 'Eguzkitik hasita: Merkurio, Artizarra, Lurra eta Marte.', 'From the Sun: Mercury, Venus, Earth and Mars.'), T('Son pequeños y tienen suelo de roca.', 'Txikiak dira eta harrizko lurra dute.', 'They are small and have solid, rocky ground.')),
    make('giant', ['jupiter', 'saturn', 'uranus', 'neptune'], T('Ahora los cuatro gigantes, del más cercano al Sol al más lejano.', 'Orain lau erraldoiak, hurbilenetik urrunenera.', 'Now the four giants, from the nearest to the farthest.'), T('Después de Marte vienen Júpiter, Saturno, Urano y Neptuno.', 'Marteren ondoren: Jupiter, Saturno, Urano eta Neptuno.', 'After Mars come Jupiter, Saturn, Uranus and Neptune.'), T('No tienen suelo firme donde posarse.', 'Ez dute zoru sendorik.', 'They have no solid ground to land on.')),
    make('solar', ['sun', 'moon', 'earth'], T('Haz un eclipse de Sol: ¿quién va en medio?', 'Egin eguzki-eklipsea: nor dago erdian?', 'Make an eclipse of the Sun: who goes in the middle?'), T('En un eclipse de Sol, la Luna se pone delante y nos lo tapa.', 'Eguzki-eklipsean, Ilargia aurrean jartzen da eta estali egiten du.', 'In a solar eclipse the Moon comes in front and covers the Sun.'), T('La sombra de la Luna cae sobre la Tierra.', 'Ilargiaren itzala Lurraren gainean erortzen da.', 'The shadow of the Moon falls on the Earth.')),
    make('lunar', ['sun', 'earth', 'moon'], T('Y ahora un eclipse de Luna.', 'Eta orain ilargi-eklipsea.', 'And now an eclipse of the Moon.'), T('En un eclipse de Luna, la Tierra está en medio y su sombra tapa la Luna.', 'Ilargi-eklipsean, Lurra erdian dago eta haren itzalak Ilargia estaltzen du.', 'In a lunar eclipse the Earth is in the middle and its shadow covers the Moon.'), T('La Luna se ve rojiza, no desaparece del todo.', 'Ilargia gorrixka ikusten da, ez da guztiz desagertzen.', 'The Moon looks reddish; it does not vanish.')),
  ];
}
type V2 = [number, number];
const rad = Math.PI / 180;
/** A flat mirror at an angle sends a ray that travels at angle `in` off at 2·mirror − in. All in degrees. */
export const bounce = (ray: number, mirror: number) => (((2 * mirror - ray) % 360) + 360) % 360;
export interface Bench {
  from: V2;
  ray: number;
  mirrors: V2[];
  target: V2;
}
/** The way of the light: every corner, and whether it reaches the crystal. */
export function trace(b: Bench, angles: number[]): { path: V2[]; hit: boolean } {
  const path: V2[] = [b.from];
  let at = b.from,
    dir = b.ray;
  const passes = (p: V2) => {
    const x = p[0] - at[0],
      z = p[1] - at[1],
      along = x * Math.cos(dir * rad) + z * Math.sin(dir * rad),
      off = Math.abs(-x * Math.sin(dir * rad) + z * Math.cos(dir * rad));
    return along > 0.1 && off < 0.12;
  };
  for (let i = 0; i < b.mirrors.length; i++) {
    if (!passes(b.mirrors[i])) break;
    at = b.mirrors[i];
    path.push(at);
    dir = bounce(dir, angles[i]);
  }
  const hit = path.length === b.mirrors.length + 1 && passes(b.target);
  path.push(hit ? b.target : [at[0] + Math.cos(dir * rad) * 7, at[1] + Math.sin(dir * rad) * 7]);
  return { path, hit };
}
/** Room 4: mirrors that take a ray to the crystal. */
export function mirrors(r: Rng): Task[] {
  const inside = ([x, z]: V2) => x > -5.9 && x < 3.1 && z > -5 && z < -1.3;
  const go = (p: V2, a: number, l: number): V2 => [p[0] + Math.cos(a * rad) * l, p[1] + Math.sin(a * rad) * l];
  const make = (k: number, n: 1 | 2): Dials => {
    for (;;) {
      const from: V2 = [-5.8, pick(r, [-4.2, -3.3, -2.2])],
        m1: V2 = [from[0] + pick(r, [2.8, 4, 5.2]), from[1]],
        d1 = pick(r, [60, 90, 120, 240, 270, 300]),
        l1 = pick(r, [2, 2.6, 3.2]),
        next = go(m1, d1, l1);
      const turn = (x: number, y: number) => Math.round((((x + y) / 2) % 180) + 180) % 180;
      if (!inside(next)) continue;
      const a1 = turn(0, d1);
      let bench: Bench, answer: number[];
      if (n === 1) ((bench = { from, ray: 0, mirrors: [m1], target: next }), (answer = [a1]));
      else {
        const d2 = pick(r, [0, 30, 150, 180, 210, 330]),
          end = go(next, d2, pick(r, [2.2, 3]));
        if (!inside(end) || Math.hypot(end[0] - m1[0], end[1] - m1[1]) < 1.3 || Math.hypot(end[0] - from[0], end[1] - from[1]) < 1.3) continue;
        bench = { from, ray: 0, mirrors: [m1, next], target: end };
        answer = [a1, turn(d1, d2)];
      }
      if (!trace(bench, answer).hit) continue;
      const wheel = (i: number) => ({ name: T(`Espejo ${i + 1}`, `${i + 1}. ispilua`, `Mirror ${i + 1}`), min: 0, max: 165, step: 15, start: (answer[i] + pick(r, [45, 60, 90, 105])) % 180, round: true, show: 'angle' as const });
      return { kind: 'dials', game: 'mirror', key: 'mirror' + k, ask: n === 1 ? T('Gira el espejo para que la luz llegue al cristal.', 'Biratu ispilua argia kristalera iristeko.', 'Turn the mirror so that the light reaches the crystal.') : T('Con dos espejos: lleva la luz hasta el cristal.', 'Bi ispilurekin: eraman argia kristaleraino.', 'With two mirrors: take the light to the crystal.'), why: T('La luz sale del espejo con el mismo ángulo con el que llega. Apunta el espejo a mitad de camino entre la luz y el sitio adonde va.', 'Argia iristen den angelu berarekin ateratzen da ispilutik. Jarri ispilua bi norabideen erdian.', 'Light leaves a mirror at the same angle as it arrives. Face the mirror halfway between where the light comes from and where it must go.'), dials: answer.map((_, i) => wheel(i)), answer, data: { bench } };
    }
  };
  return [make(0, 1), make(1, 1), make(2, 2), make(3, 2)];
}
export const elements: Record<number, [string, Text]> = {
  1: ['H', T('Hidrógeno', 'Hidrogenoa', 'Hydrogen')],
  2: ['He', T('Helio', 'Helioa', 'Helium')],
  3: ['Li', T('Litio', 'Litioa', 'Lithium')],
  4: ['Be', T('Berilio', 'Berilioa', 'Beryllium')],
  5: ['B', T('Boro', 'Boroa', 'Boron')],
  6: ['C', T('Carbono', 'Karbonoa', 'Carbon')],
  7: ['N', T('Nitrógeno', 'Nitrogenoa', 'Nitrogen')],
  8: ['O', T('Oxígeno', 'Oxigenoa', 'Oxygen')],
  9: ['F', T('Flúor', 'Fluorra', 'Fluorine')],
  10: ['Ne', T('Neón', 'Neona', 'Neon')],
  11: ['Na', T('Sodio', 'Sodioa', 'Sodium')],
  12: ['Mg', T('Magnesio', 'Magnesioa', 'Magnesium')],
};
const up = (n: number) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);
/** Room 5: atoms built piece by piece. */
export function atoms(r: Rng): Task[] {
  const start = (n: number, min = 0) => Math.max(min, Math.min(14, n + pick(r, [-3, -2, 2, 3]))) + 0;
  const make = (k: number, z: number, mass: number, charge: number, ask: (name: Text) => Text, why: Text): Dials => {
    const [sym, name] = elements[z],
      w = (es: string, eu: string, en: string, n: number, min: number) => ({ name: T(es, eu, en), min, max: 14, step: 1, start: start(n, min) === n ? n + 2 : start(n, min) });
    const dials = [w('Protones', 'Protoiak', 'Protons', z, 1), w('Neutrones', 'Neutroiak', 'Neutrons', mass - z, 0), w('Electrones', 'Elektroiak', 'Electrons', z - charge, 0)];
    dials.forEach((d, i) => d.start === [z, mass - z, z - charge][i] && (d.start = d.start > 3 ? d.start - 2 : d.start + 2));
    const sign = charge === 0 ? '' : (Math.abs(charge) > 1 ? up(Math.abs(charge)) : '') + (charge > 0 ? '⁺' : '⁻');
    return { kind: 'dials', game: 'atom', key: 'atom' + k, ask: ask(name), why, fact: T(`${up(mass)}${sym}${sign}: ${z} protones, ${mass - z} neutrones, ${z - charge} electrones`, `${up(mass)}${sym}${sign}: ${z} protoi, ${mass - z} neutroi, ${z - charge} elektroi`, `${up(mass)}${sym}${sign}: ${z} protons, ${mass - z} neutrons, ${z - charge} electrons`), dials, answer: [z, mass - z, z - charge], data: {} };
  };
  const plain = T('Protones: el número de la casilla. Protones más neutrones: la masa. Sin carga, hay tantos electrones como protones.', 'Protoiak: laukiko zenbakia. Protoiak gehi neutroiak: masa. Kargarik gabe, elektroi adina protoi.', 'Protons: the number in the box. Protons plus neutrons: the mass. With no charge there are as many electrons as protons.');
  const a = pick(r, [[2, 4], [3, 7], [5, 11]]),
    b = pick(r, [[6, 12], [7, 14], [8, 16]]);
  const ion = pick(r, [[11, 23, 1], [3, 7, 1], [12, 24, 2], [9, 19, -1], [8, 16, -2]]);
  const neutral = (mass: number) => (n: Text) => T(`Construye un átomo de ${n.es.toLowerCase()} de masa ${mass}.`, `Eraiki ${n.eu.toLowerCase()}: masa ${mass}, kargarik gabe.`, `Build an atom of ${n.en.toLowerCase()} with mass ${mass}.`);
  return [
    make(0, a[0], a[1], 0, neutral(a[1]), plain),
    make(1, b[0], b[1], 0, neutral(b[1]), plain),
    make(2, 6, 14, 0, () => T('Construye carbono-14, el isótopo que sirve para datar huesos antiguos.', 'Eraiki karbono-14, hezur zaharrak datatzeko erabiltzen den isotopoa.', 'Build carbon-14, the isotope used to date old bones.'), T('Un isótopo cambia solo los neutrones: 6 protones y 8 neutrones suman 14.', 'Isotopoek neutroi kopuru desberdina dute: 6 protoi + 8 neutroi = 14.', 'An isotope only changes the neutrons: 6 protons and 8 neutrons make 14.')),
    make(3, ion[0], ion[1], ion[2], (n) => T(`Construye el ion de ${n.es.toLowerCase()} de masa ${ion[1]} y carga ${ion[2] > 0 ? '+' : '−'}${Math.abs(ion[2])}.`, `Eraiki ${n.eu.toLowerCase()} ioia: masa ${ion[1]}, karga ${ion[2] > 0 ? '+' : '−'}${Math.abs(ion[2])}.`, `Build the ${n.en.toLowerCase()} ion with mass ${ion[1]} and charge ${ion[2] > 0 ? '+' : '−'}${Math.abs(ion[2])}.`), T('La carga cambia solo los electrones: positiva si faltan, negativa si sobran.', 'Kargak elektroiak bakarrik aldatzen ditu: positiboa falta badira, negatiboa soberan badaude.', 'Charge only changes the electrons: positive if some are missing, negative if there are extra.')),
  ];
}
export interface Reaction {
  left: [string, Record<string, number>][];
  right: [string, Record<string, number>][];
  answer: number[];
  name: Text;
}
export const reactions: Reaction[] = [
  { left: [['H₂', { H: 2 }], ['O₂', { O: 2 }]], right: [['H₂O', { H: 2, O: 1 }]], answer: [2, 1, 2], name: T('la formación del agua', 'uraren sorrera', 'how water forms') },
  { left: [['N₂', { N: 2 }], ['H₂', { H: 2 }]], right: [['NH₃', { N: 1, H: 3 }]], answer: [1, 3, 2], name: T('la síntesis del amoniaco', 'amoniakoaren sintesia', 'the synthesis of ammonia') },
  { left: [['CH₄', { C: 1, H: 4 }], ['O₂', { O: 2 }]], right: [['CO₂', { C: 1, O: 2 }], ['H₂O', { H: 2, O: 1 }]], answer: [1, 2, 1, 2], name: T('la combustión del metano', 'metanoaren errekuntza', 'the burning of methane') },
  { left: [['C₃H₈', { C: 3, H: 8 }], ['O₂', { O: 2 }]], right: [['CO₂', { C: 1, O: 2 }], ['H₂O', { H: 2, O: 1 }]], answer: [1, 5, 3, 4], name: T('la combustión del propano', 'propanoaren errekuntza', 'the burning of propane') },
];
export function atomsOf(q: Reaction, v: number[]) {
  const count = (side: Reaction['left'], from: number) => {
    const n: Record<string, number> = {};
    side.forEach(([, a], i) => Object.entries(a).forEach(([e, k]) => (n[e] = (n[e] ?? 0) + k * v[from + i])));
    return n;
  };
  return { left: count(q.left, 0), right: count(q.right, q.left.length) };
}
export const even = (q: Reaction, v: number[]) => {
  const { left, right } = atomsOf(q, v);
  return Object.keys(left).every((e) => left[e] === right[e]) && Object.keys(right).every((e) => left[e] === right[e]);
};
/** Room 6: equations of matter to balance. */
export const reactor = (): Task[] =>
  reactions.map((q, k): Dials => ({
    kind: 'dials',
    game: 'react',
    key: 'react' + k,
    ask: T(`Ajusta ${q.name.es}: los mismos átomos a los dos lados.`, `Doitu ${q.name.eu}: atomo berberak bi aldeetan.`, `Balance ${q.name.en}: the same atoms on both sides.`),
    why: T('Los átomos no aparecen ni desaparecen: cuenta cada uno a la izquierda y a la derecha.', 'Atomoak ez dira sortzen ez desagertzen: zenbatu bakoitza ezkerrean eta eskuinean.', 'Atoms never appear or vanish: count each kind on the left and on the right.'),
    fact: T(...([0, 1, 2].map(() => [...q.left.map(([s], i) => (q.answer[i] > 1 ? q.answer[i] + ' ' : '') + s)].join(' + ') + ' → ' + q.right.map(([s], i) => (q.answer[q.left.length + i] > 1 ? q.answer[q.left.length + i] + ' ' : '') + s).join(' + ')) as [string, string, string])),
    dials: q.answer.map((a, i) => ({ name: T(...([0, 0, 0].map(() => [...q.left, ...q.right][i][0]) as [string, string, string])), min: 1, max: 6, step: 1, start: a === 1 ? 2 : 1 })),
    answer: q.answer,
    data: { n: k },
  }));

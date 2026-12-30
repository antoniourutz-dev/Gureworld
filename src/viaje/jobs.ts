import { pick, shuffle, tx, type Rng, type Text } from '../grand/logic/util';
import { euros } from '../aventura/travels';
import { km, trips } from './land';

/** Work done with the hands: packing, paying, weighing and choosing a road. */
export interface LoadJob {
  kind: 'load';
  text: Text;
  thing: 'apple' | 'fish' | 'letter';
  per: number;
  want: number;
  right: number;
  hint: Text;
  steps: Text[];
}
const same = (s: string) => tx(s, s, s);
export function loadJob(level: number, r: Rng, thing: LoadJob['thing'] = 'apple'): LoadJob {
  const per = pick(r, [[5, 6, 10], [6, 8, 12], [12, 15, 18]][level]),
    full = pick(r, [3, 4, 5]),
    rest = level === 0 ? 0 : 1 + Math.floor(r() * (per - 1)),
    want = full * per + rest,
    right = full + (rest ? 1 : 0),
    n = { apple: tx('manzanas', 'sagar', 'apples'), fish: tx('peces', 'arrain', 'fish'), letter: tx('cartas', 'gutun', 'letters') }[thing];
  return {
    kind: 'load',
    thing,
    per,
    want,
    right,
    text: tx(`Hay ${want} ${n.es} y en cada caja caben ${per}. Carga las cajas justas.`, `${want} ${n.eu} daude eta kaxa bakoitzean ${per} sartzen dira. Kargatu behar beste kaxa.`, `There are ${want} ${n.en} and each box holds ${per}. Load just enough boxes.`),
    hint: rest ? tx('Nadie se queda fuera: lo que sobra también necesita una caja.', 'Ezer ez da kanpoan geratzen: soberan dagoenak ere kaxa behar du.', 'Nothing stays behind: what is left over needs a box too.') : tx(`Cuenta de ${per} en ${per} hasta ${want}.`, `Zenbatu ${per}naka, ${want} lortu arte.`, `Count in ${per}s up to ${want}.`),
    steps: [same(`${full} × ${per} = ${full * per}`), ...(rest ? [tx(`Quedan ${rest}: una caja más.`, `${rest} geratzen dira: beste kaxa bat.`, `${rest} left: one more box.`)] : []), tx(`${right} cajas`, `${right} kaxa`, `${right} boxes`)],
  };
}
export interface SumJob {
  kind: 'sum';
  what: 'money' | 'weight';
  text: Text;
  /** Cents or grams. */
  goal: number;
  tokens: number[];
  hint: Text;
  steps: Text[];
}
export const grams = (g: number): Text => (g >= 1000 && g % 1000 === 0 ? same(g / 1000 + ' kg') : same(g + ' g'));
/** Giving change, or balancing the scales. */
export function sumJob(level: number, r: Rng, what: SumJob['what']): SumJob {
  if (what === 'money') {
    const give = level === 0 ? 2000 : pick(r, [2000, 5000]),
      cost = level === 0 ? pick(r, [12, 13, 14, 16]) * 100 : level === 1 ? pick(r, [1250, 1380, 1640, 1790]) : pick(r, [1385, 1665, 1295, 1745]),
      goal = give - cost;
    return {
      kind: 'sum',
      what,
      goal,
      tokens: level === 0 ? [500, 200, 100, 100, 200, 500] : [2000, 1000, 500, 200, 200, 100, 50, 20, 20, 10, 5],
      text: tx(`Son ${euros(cost).es} y te da ${euros(give).es}. Pon el cambio en la mano.`, `${euros(cost).eu} da eta ${euros(give).eu} ematen dizu. Jarri buelta eskuan.`, `It is ${euros(cost).en} and she gives you ${euros(give).en}. Put the change in her hand.`),
      hint: tx('Cuenta hacia arriba desde el precio hasta lo que te ha dado.', 'Zenbatu gora, preziotik eman dizuneraino.', 'Count up from the price to what she gave you.'),
      steps: [tx(`${euros(give).es} − ${euros(cost).es} = ${euros(goal).es}`, `${euros(give).eu} − ${euros(cost).eu} = ${euros(goal).eu}`, `${euros(give).en} − ${euros(cost).en} = ${euros(goal).en}`)],
    };
  }
  const goal = [pick(r, [700, 1200, 800]), pick(r, [1350, 1750, 2250]), pick(r, [2470, 1880, 3260])][level];
  return {
    kind: 'sum',
    what,
    goal,
    tokens: level === 0 ? [500, 200, 100, 500, 200, 1000] : level === 1 ? [1000, 1000, 500, 200, 200, 100, 50] : [2000, 1000, 500, 200, 200, 100, 50, 50, 20, 10, 10],
    text: tx(`La piedra pesa ${goal} g. Equilibra la balanza con las pesas.`, `Harriak ${goal} g pisatzen ditu. Orekatu balantza pisuekin.`, `The stone weighs ${goal} g. Balance the scales with the weights.`),
    hint: tx('Empieza por la pesa más grande que quepa. Recuerda: 1 kg son 1000 g.', 'Hasi sartzen den pisurik handienarekin. Gogoratu: 1 kg 1000 g dira.', 'Start with the largest weight that fits. Remember: 1 kg is 1000 g.'),
    steps: [same(solve(goal, level === 0 ? [500, 200, 100, 500, 200, 1000] : level === 1 ? [1000, 1000, 500, 200, 200, 100, 50] : [2000, 1000, 500, 200, 200, 100, 50, 50, 20, 10, 10])!.map((n) => grams(n).es).join(' + '))],
  };
}
/** One way of reaching the exact amount, or null when there is none. */
export function solve(goal: number, tokens: number[]): number[] | null {
  const t = [...tokens].sort((a, b) => b - a);
  const go = (i: number, left: number, got: number[]): number[] | null => {
    if (!left) return got;
    if (left < 0 || i >= t.length) return null;
    return go(i + 1, left - t[i], [...got, t[i]]) ?? go(i + 1, left, got);
  };
  return go(0, goal, []);
}
export interface RoadJob {
  kind: 'road';
  text: Text;
  ways: { name: Text; km: number; speed: number; min: number; via: 'field' | 'apple' }[];
  right: number;
  hint: Text;
  steps: Text[];
}
/** The shorter road is the slower one. The map lengths are the real ones, rounded. */
export function roadJob(level: number): RoadJob {
  const [a, b] = trips('port', 'snow'),
    v = [[30, 60], [40, 60], [50, 60]][level],
    ways = [a, b].map((t, i) => {
      const d = Math.round(km(t.long));
      return {
        name: i ? tx('Por Sagardi', 'Sagarditik', 'Through Sagardi') : tx('Por el aeródromo', 'Aireportutik', 'By the airfield'),
        km: d,
        speed: v[i],
        min: Math.round((d / v[i]) * 600) / 10,
        via: (i ? 'apple' : 'field') as 'field' | 'apple',
      };
    }),
    right = ways[0].min < ways[1].min ? 0 : 1,
    m = (n: number, en = false) => String(n).replace('.', en ? '.' : ',');
  return {
    kind: 'road',
    ways,
    right,
    text: tx('El hielo se derrite. ¿Por qué carretera llegas antes a la nieve?', 'Izotza urtzen ari da. Zein errepidetik iristen zara lehenago elurretara?', 'The ice is melting. Which road gets you to the snow sooner?'),
    hint: tx('A 60 km/h haces 1 km cada minuto. A 30 km/h tardas el doble.', '60 km/h-ko abiaduran 1 km egiten duzu minutuko. 30 km/h-ra, bikoitza behar duzu.', 'At 60 km/h you do 1 km every minute. At 30 km/h it takes twice as long.'),
    steps: ways.map((w) => tx(`${w.name.es}: ${w.km} km a ${w.speed} km/h → ${m(w.min)} min`, `${w.name.eu}: ${w.km} km, ${w.speed} km/h → ${m(w.min)} min`, `${w.name.en}: ${w.km} km at ${w.speed} km/h → ${m(w.min, true)} min`)),
  };
}
export interface JoinJob {
  kind: 'join';
  whole: string;
  parts: [string, string];
  /** Pieces on the table, mixed. */
  pieces: string[];
  text: Text;
  hint: Text;
  steps: Text[];
}
export const names: Record<'portuzar' | 'sagardi' | 'elurtza' | 'suharri', { parts: [string, string]; join: string; text: Text; hint: Text; why: Text; traps: string[] }> = {
  portuzar: { parts: ['portu', 'zahar'], join: 'Portuzar', traps: ['berri', 'mendi'], text: tx('Este pueblo se llama «puerto viejo». Junta las dos palabras.', 'Herri honek portu zaharra du. Elkartu bi hitzak.', 'This village is called “old harbour”. Join the two words.'), hint: tx('«Berri» es nuevo y «mendi» es monte.', '«Berri» ez da zaharra, eta «mendi» ez dago itsasoan.', '“Berri” is new and “mendi” is mountain.'), why: tx('portu (puerto) + zahar (viejo) = Portuzar', 'portu + zahar = Portuzar', 'portu (harbour) + zahar (old) = Portuzar') },
  sagardi: { parts: ['sagar', '-di'], join: 'Sagardi', traps: ['udare', '-ontzi'], text: tx('Este pueblo es «el lugar de los manzanos». Junta las dos partes.', 'Herri hau sagarrondoen lekua da. Elkartu bi zatiak.', 'This village is “the place of apple trees”. Join the two parts.'), hint: tx('«Udare» es pera. «-di» es un lugar lleno de árboles.', '«Udare» beste fruta bat da. «-di» zuhaitzez betetako lekua da.', '“Udare” is pear. “-di” is a place full of trees.'), why: tx('sagar (manzana) + -di (lugar de árboles) = Sagardi', 'sagar + -di = Sagardi', 'sagar (apple) + -di (place of trees) = Sagardi') },
  elurtza: { parts: ['elur', '-tza'], join: 'Elurtza', traps: ['euri', '-tegi'], text: tx('Aquí hay «mucha nieve». Junta las dos partes.', 'Hemen elur asko dago. Elkartu bi zatiak.', 'Here there is “lots of snow”. Join the two parts.'), hint: tx('«Euri» es lluvia. «-tza» quiere decir que hay mucho.', '«Euri» ura da. «-tza» atzizkiak asko dagoela esan nahi du.', '“Euri” is rain. “-tza” means there is a lot.'), why: tx('elur (nieve) + -tza (mucha) = Elurtza', 'elur + -tza = Elurtza', 'elur (snow) + -tza (lots) = Elurtza') },
  suharri: { parts: ['su', 'harri'], join: 'Suharri', traps: ['ur', 'zuri'], text: tx('Esta isla es de «piedra de fuego». Junta las dos palabras.', 'Uharte hau suzko harria da. Elkartu bi hitzak.', 'This island is “fire stone”. Join the two words.'), hint: tx('«Ur» es agua y «zuri» es blanco.', '«Ur» sua itzaltzen duena da, eta «zuri» kolore bat.', '“Ur” is water and “zuri” is white.'), why: tx('su (fuego) + harri (piedra) = Suharri', 'su + harri = Suharri', 'su (fire) + harri (stone) = Suharri') },
};
export function joinJob(id: keyof typeof names, r: Rng): JoinJob {
  const n = names[id];
  return { kind: 'join', whole: n.join, parts: n.parts, pieces: shuffle(r, [...n.parts, ...n.traps]), text: n.text, hint: n.hint, steps: [n.why] };
}

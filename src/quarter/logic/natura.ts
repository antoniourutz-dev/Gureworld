import { tx, type Text } from '../../grand/logic/util';
import { dial, goal, type Exhibit } from '../../saber/types';

export const cropIds = ['letxuga', 'marrubia', 'azenarioa', 'babarruna', 'piperra', 'tomatea', 'artoa', 'kalabaza'] as const;
export type CropId = (typeof cropIds)[number];
type Part = 'leaf' | 'root' | 'fruit' | 'seed';
export interface Crop {
  name: Text;
  icon: string;
  family: Text;
  part: Part;
  /** Minutes with everything right. */
  mins: number;
  /** Moisture it likes, in percent. */
  wet: [number, number];
  /** When it is planted outdoors here. */
  when: Text;
  fact: Text;
  color: string;
  /** Two questions to win one more piece at harvest time: text, answers, right one. */
  asks: [Text, Text[], number][];
}
export const parts: Record<Part, Text> = {
  leaf: tx('La hoja', 'Hostoa', 'The leaf'),
  root: tx('La raíz', 'Sustraia', 'The root'),
  fruit: tx('El fruto', 'Fruitua', 'The fruit'),
  seed: tx('La semilla', 'Hazia', 'The seed'),
};
const partList = [parts.leaf, parts.root, parts.fruit, parts.seed];
const eaten = tx('¿Qué parte de la planta te comes?', 'Landarearen zein zati jaten duzu?', 'Which part of the plant do you eat?');
const fam = {
  daisy: tx('compuestas', 'konposatuak', 'daisy family'),
  rose: tx('rosáceas', 'arrosazeoak', 'rose family'),
  carrot: tx('umbelíferas', 'unbeliferoak', 'carrot family'),
  bean: tx('leguminosas', 'lekadunak', 'legumes'),
  night: tx('solanáceas', 'solanazeoak', 'nightshades'),
  grass: tx('gramíneas', 'gramineoak', 'grasses'),
  gourd: tx('cucurbitáceas', 'kukurbitazeoak', 'gourds'),
};
export const crops: Record<CropId, Crop> = {
  letxuga: { name: tx('Lechuga', 'Letxuga', 'Lettuce'), icon: '🥬', family: fam.daisy, part: 'leaf', mins: 3, wet: [45, 100], when: tx('casi todo el año', 'ia urte osoan', 'nearly all year'), color: '#7fc24a', fact: tx('Casi toda la lechuga es agua: unos 95 gramos de cada 100. Por eso tiene tanta sed.', 'Letxuga ia guztia ura da: 100 gramotik 95 inguru. Horregatik du hainbeste egarri.', 'Lettuce is nearly all water: about 95 grams in every 100. That is why it is so thirsty.'), asks: [[eaten, partList, 0], [tx('¿Por qué hay que regarla tanto?', 'Zergatik ureztatu behar da hainbeste?', 'Why does it need so much water?'), [tx('Casi toda es agua', 'Ia guztia ura da', 'It is nearly all water'), tx('Para que sea roja', 'Gorria izan dadin', 'To make it red'), tx('Porque vive en el río', 'Ibaian bizi delako', 'Because it lives in the river')], 0]] },
  marrubia: { name: tx('Fresa', 'Marrubia', 'Strawberry'), icon: '🍓', family: fam.rose, part: 'fruit', mins: 5, wet: [35, 80], when: tx('de septiembre a marzo', 'irailetik martxora', 'September to March'), color: '#e8322f', fact: tx('Los puntitos de fuera son los verdaderos frutos, con su semilla dentro. Lo rojo es la base de la flor, que engorda.', 'Kanpoko puntutxoak dira benetako fruituak, hazia barruan dutela. Zati gorria lorearen oinarria da, loditu egiten dena.', 'The little dots outside are the real fruits, each with a seed inside. The red part is the base of the flower, swollen up.'), asks: [[tx('¿Qué son los puntitos de fuera?', 'Zer dira kanpoko puntutxoak?', 'What are the little dots outside?'), [tx('Los frutos de verdad', 'Benetako fruituak', 'The real fruits'), tx('Granos de azúcar', 'Azukre aleak', 'Grains of sugar'), tx('Huevos de insecto', 'Intsektuen arrautzak', 'Insect eggs')], 0], [tx('¿Quién ayuda a que la flor dé fruto?', 'Nork laguntzen dio loreari fruitua ematen?', 'Who helps the flower make fruit?'), [tx('Las abejas', 'Erleek', 'Bees'), tx('Los caracoles', 'Barraskiloek', 'Snails'), tx('Los topos', 'Satorrek', 'Moles')], 0]] },
  azenarioa: { name: tx('Zanahoria', 'Azenarioa', 'Carrot'), icon: '🥕', family: fam.carrot, part: 'root', mins: 6, wet: [30, 75], when: tx('de marzo a julio', 'martxotik uztailera', 'March to July'), color: '#f0802a', fact: tx('Es una raíz que guarda azúcar para el año siguiente. Necesita tierra suelta: si encuentra una piedra, sale torcida.', 'Hurrengo urterako azukrea gordetzen duen sustraia da. Lur harroa behar du: harri bat aurkitzen badu, okertuta ateratzen da.', 'It is a root that stores sugar for next year. It needs loose soil: if it meets a stone, it grows crooked.'), asks: [[eaten, partList, 1], [tx('¿Por qué sale a veces torcida?', 'Zergatik ateratzen da batzuetan okertuta?', 'Why does it sometimes grow crooked?'), [tx('Encuentra piedras en la tierra', 'Harriak topatzen ditu lurrean', 'It meets stones in the soil'), tx('Tiene frío', 'Hotz da', 'It is cold'), tx('Le falta sombra', 'Itzala falta zaio', 'It lacks shade')], 0]] },
  babarruna: { name: tx('Alubia de Tolosa', 'Tolosako babarruna', 'Tolosa bean'), icon: '🫘', family: fam.bean, part: 'seed', mins: 8, wet: [30, 75], when: tx('mayo', 'maiatza', 'May'), color: '#2a1c2e', fact: tx('En sus raíces viven bacterias que atrapan el nitrógeno del aire. Al irse, deja la tierra mejor de como la encontró.', 'Haren sustraietan aireko nitrogenoa harrapatzen duten bakterioak bizi dira. Joatean, lurra aurkitu zuena baino hobeto uzten du.', 'Bacteria in its roots catch nitrogen from the air. When it leaves, the soil is better than before.'), asks: [[eaten, partList, 3], [tx('¿Qué deja en la tierra?', 'Zer uzten du lurrean?', 'What does it leave in the soil?'), [tx('Nitrógeno, un buen abono', 'Nitrogenoa, ongarri ona', 'Nitrogen, a good fertiliser'), tx('Sal', 'Gatza', 'Salt'), tx('Nada', 'Ezer ez', 'Nothing')], 0]] },
  piperra: { name: tx('Pimiento de Gernika', 'Gernikako piperra', 'Gernika pepper'), icon: '🫑', family: fam.night, part: 'fruit', mins: 10, wet: [35, 75], when: tx('mayo', 'maiatza', 'May'), color: '#4f9a35', fact: tx('Se coge verde y pequeño. Si lo dejas en la mata, madura y se pone rojo: es el mismo pimiento.', 'Berdea eta txikia denean biltzen da. Landarean utziz gero, heldu eta gorritu egiten da: piper bera da.', 'It is picked green and small. Left on the plant, it ripens and turns red: it is the same pepper.'), asks: [[eaten, partList, 2], [tx('¿Qué pasa si no lo coges?', 'Zer gertatzen da biltzen ez baduzu?', 'What happens if you do not pick it?'), [tx('Madura y se pone rojo', 'Heldu eta gorritu egiten da', 'It ripens and turns red'), tx('Se vuelve calabaza', 'Kalabaza bihurtzen da', 'It turns into a pumpkin'), tx('Vuelve a ser flor', 'Berriro lore bihurtzen da', 'It becomes a flower again')], 0]] },
  tomatea: { name: tx('Tomate', 'Tomatea', 'Tomato'), icon: '🍅', family: fam.night, part: 'fruit', mins: 12, wet: [35, 75], when: tx('mayo', 'maiatza', 'May'), color: '#e23b2a', fact: tx('Vino de América, y al principio mucha gente en Europa creía que era venenoso. Necesita un palo para trepar.', 'Amerikatik etorri zen, eta hasieran Europan askok pozoitsua zela uste zuten. Makila bat behar du igotzeko.', 'It came from America, and at first many people in Europe thought it was poisonous. It needs a stake to climb.'), asks: [[eaten, partList, 2], [tx('¿De dónde vino el tomate?', 'Nondik etorri zen tomatea?', 'Where did the tomato come from?'), [tx('De América', 'Amerikatik', 'From America'), tx('De China', 'Txinatik', 'From China'), tx('De Italia', 'Italiatik', 'From Italy')], 0]] },
  artoa: { name: tx('Maíz', 'Artoa', 'Maize'), icon: '🌽', family: fam.grass, part: 'seed', mins: 15, wet: [30, 80], when: tx('mayo', 'maiatza', 'May'), color: '#f2c230', fact: tx('Cada pelo de la mazorca lleva a un grano. El viento trae el polen: por eso se planta en grupo.', 'Artaburuaren ile bakoitza ale batera doa. Haizeak ekartzen du polena: horregatik landatzen da taldean.', 'Each silk on the cob leads to one grain. The wind brings the pollen: that is why it is planted in a group.'), asks: [[eaten, partList, 3], [tx('¿Quién lleva su polen?', 'Nork eramaten du haren polena?', 'Who carries its pollen?'), [tx('El viento', 'Haizeak', 'The wind'), tx('Los peces', 'Arrainek', 'Fish'), tx('La lluvia', 'Euriak', 'The rain')], 0]] },
  kalabaza: { name: tx('Calabaza', 'Kalabaza', 'Pumpkin'), icon: '🎃', family: fam.gourd, part: 'fruit', mins: 20, wet: [35, 85], when: tx('mayo', 'maiatza', 'May'), color: '#ef8a1d', fact: tx('Sus hojas enormes tapan el suelo: dan sombra, guardan el agua y no dejan salir hierbas.', 'Hosto erraldoiek lurra estaltzen dute: itzala ematen dute, ura gordetzen dute eta ez diote belarrari ateratzen uzten.', 'Its huge leaves cover the ground: they give shade, keep the water in and stop weeds.'), asks: [[eaten, partList, 2], [tx('¿Para qué sirven sus hojas tan grandes?', 'Zertarako balio dute hosto hain handiek?', 'What are such big leaves good for?'), [tx('Dan sombra al suelo y guardan el agua', 'Lurrari itzala eman eta ura gordetzen dute', 'They shade the soil and keep water in'), tx('Para volar', 'Hegan egiteko', 'For flying'), tx('Para asustar a los pájaros', 'Txoriak uxatzeko', 'To scare birds')], 0]] },
};
export interface Plot {
  crop: CropId | null;
  /** When the numbers below were true. */
  at: number;
  /** From 0, a seed, to 1, ready. */
  grown: number;
  water: number;
  weeds: number;
  /** 0 none yet, 1 greenfly, 2 already dealt with. */
  bug: 0 | 1 | 2;
  /** Food in the soil. */
  soil: number;
  fed: boolean;
  /** What grew here before. */
  last: CropId | null;
}
export const emptyPlot = (): Plot => ({ crop: null, at: 0, grown: 0, water: 60, weeds: 0, bug: 0, soil: 70, fed: false, last: null });
export const plotCount = 12;
/** Four across and three down. */
export const neighbours = (i: number) => [i % 4 ? i - 1 : -1, i % 4 < 3 ? i + 1 : -1, i - 4, i + 4].filter((k) => k >= 0 && k < plotCount);
const sisters: CropId[] = ['artoa', 'babarruna', 'kalabaza'];
/** Maize holds the bean, the bean feeds the soil and the pumpkin shades it. */
export const milpa = (plots: Plot[], i: number) => {
  const c = plots[i].crop;
  return !!c && sisters.includes(c) && neighbours(i).some((k) => plots[k].crop && plots[k].crop !== c && sisters.includes(plots[k].crop!));
};
/** Growth in a minute, as a part of the best one. */
export function vigour(p: Plot, friends: boolean) {
  if (!p.crop || p.water <= 0) return 0;
  const [a, b] = crops[p.crop].wet;
  return (p.water >= a && p.water <= b ? 1 : 0.5) * (p.weeds > 50 ? 0.6 : 1) * (p.bug === 1 ? 0.6 : 1) * (p.fed ? 1.4 : 1) * (p.soil < 35 ? 0.7 : 1) * (friends ? 1.25 : 1);
}
/** What a plot is like at a given moment. Nothing dies: without water, plants wait. */
export function grow(p: Plot, now: number, friends = false): Plot {
  if (!p.crop || now <= p.at) return p;
  const o = { ...p };
  let left = Math.min((now - p.at) / 60000, 6000);
  while (left > 0 && (o.water > 0 || o.weeds < 100)) {
    const d = Math.min(left, 0.25);
    if (o.grown < 1) {
      const was = o.grown;
      o.grown = Math.min(1, o.grown + (vigour(o, friends) * d) / crops[p.crop].mins);
      // Greenfly come to some plants when they are half grown.
      if (was < 0.5 && o.grown >= 0.5 && o.bug === 0 && (p.crop.length + Math.round(p.soil)) % 2) o.bug = 1;
    }
    if (o.water > 0) o.weeds = Math.min(100, o.weeds + d * (p.crop === 'kalabaza' ? 2 : 6));
    else o.weeds = Math.min(100, o.weeds + d * 0.5);
    o.water = Math.max(0, o.water - d * 7);
    left -= d;
  }
  o.at = now;
  return o;
}
export const stageOf = (g: number) => (g >= 1 ? 4 : g >= 0.7 ? 3 : g >= 0.35 ? 2 : g > 0.08 ? 1 : 0);
export const stages: Text[] = [
  tx('Semilla', 'Hazia', 'Seed'),
  tx('Brote', 'Kimua', 'Sprout'),
  tx('Hojas', 'Hostoak', 'Leaves'),
  tx('Flor', 'Lorea', 'Flower'),
  tx('¡Listo para recoger!', 'Biltzeko prest!', 'Ready to pick!'),
];
/** Minutes left if it is kept happy. */
export const minutesLeft = (p: Plot, friends: boolean) => (p.crop ? Math.ceil(((1 - p.grown) * crops[p.crop].mins) / Math.max(0.3, vigour(p, friends) || 1)) : 0);
export function sow(p: Plot, crop: CropId, now: number): Plot {
  return { ...emptyPlot(), soil: p.soil, last: p.last, crop, at: now, water: Math.max(50, p.water) };
}
export type Care = 'water' | 'weed' | 'feed' | 'ladybird';
export function care(p: Plot, what: Care): Plot {
  if (what === 'water') return { ...p, water: Math.min(100, p.water + 35) };
  if (what === 'weed') return { ...p, weeds: 0 };
  if (what === 'feed') return { ...p, fed: true, soil: Math.min(100, p.soil + 30) };
  return { ...p, bug: 2 };
}
/** Same family twice tires the soil. Changing gives one more piece. */
export const rotated = (p: Plot) => !!p.crop && !!p.last && crops[p.last].family !== crops[p.crop].family;
export function pickCrop(p: Plot, right: boolean): { got: number; plot: Plot } {
  if (!p.crop || p.grown < 1) return { got: 0, plot: p };
  const got = 2 + +(p.weeds <= 50) + +(p.bug !== 1) + +rotated(p) + +right;
  const same = p.last && crops[p.last].family === crops[p.crop].family;
  const soil = crops[p.crop].family === fam.bean ? p.soil + 25 : p.soil - (same ? 30 : 15);
  return { got, plot: { ...emptyPlot(), soil: Math.max(10, Math.min(100, soil)), water: p.water, last: p.crop } };
}
export interface Dish {
  id: string;
  name: Text;
  icon: string;
  needs: Partial<Record<CropId, number>>;
  fact: Text;
}
export const dishes: Dish[] = [
  { id: 'entsalada', icon: '🥗', name: tx('Ensalada', 'Entsalada', 'Salad'), needs: { letxuga: 2, tomatea: 2 }, fact: tx('Cruda guarda mejor la vitamina C, que se estropea con el calor.', 'Gordinik hobeto gordetzen du C bitamina, beroarekin hondatzen baita.', 'Raw, it keeps more vitamin C, which heat destroys.') },
  { id: 'piperrada', icon: '🍳', name: tx('Piperrada', 'Piperrada', 'Piperrada'), needs: { piperra: 3, tomatea: 2 }, fact: tx('El color rojo del tomate es licopeno: cocinado con aceite se aprovecha mejor.', 'Tomatearen kolore gorria likopenoa da: oliotan kozinatuta hobeto aprobetxatzen da.', 'The red of a tomato is lycopene: cooked with oil, your body uses it better.') },
  { id: 'babarrunada', icon: '🍲', name: tx('Alubiada', 'Babarrunada', 'Bean stew'), needs: { babarruna: 3, piperra: 1 }, fact: tx('Las legumbres tienen proteínas y fibra. Con arroz o talo, las proteínas se completan.', 'Lekaleek proteinak eta zuntza dituzte. Arrozarekin edo taloarekin, proteinak osatu egiten dira.', 'Pulses have protein and fibre. With rice or talo, the proteins complete each other.') },
  { id: 'taloa', icon: '🫓', name: tx('Talo', 'Taloa', 'Talo'), needs: { artoa: 4 }, fact: tx('Con el maíz llegado de América, los caseríos hicieron talo cuando faltaba el trigo.', 'Amerikatik etorritako artoarekin, baserrietan taloa egin zuten garia falta zenean.', 'With maize from America, farmhouses made talo when wheat was short.') },
  { id: 'krema', icon: '🥣', name: tx('Crema de calabaza', 'Kalabaza krema', 'Pumpkin soup'), needs: { kalabaza: 2, azenarioa: 2 }, fact: tx('El naranja es caroteno. Tu cuerpo lo convierte en vitamina A, buena para la vista.', 'Laranja karotenoa da. Zure gorputzak A bitamina bihurtzen du, ikusmenerako ona.', 'The orange is carotene. Your body turns it into vitamin A, good for your eyesight.') },
  { id: 'marrubiak', icon: '🍰', name: tx('Tarta de fresas', 'Marrubi tarta', 'Strawberry cake'), needs: { marrubia: 5 }, fact: tx('Cien gramos de fresas tienen un poco más de vitamina C que cien gramos de naranja.', 'Ehun gramo marrubik ehun gramo laranjak baino C bitamina pixka bat gehiago dute.', 'A hundred grams of strawberries have slightly more vitamin C than a hundred grams of orange.') },
];
export type Basket = Partial<Record<CropId, number>>;
export const canCook = (d: Dish, b: Basket) => Object.entries(d.needs).every(([k, n]) => (b[k as CropId] ?? 0) >= n!);
export const cook = (d: Dish, b: Basket): Basket => Object.fromEntries(Object.entries(b).map(([k, n]) => [k, n! - (d.needs[k as CropId] ?? 0)]));

/** Heat of a compost heap: it needs food of both kinds, water like a wrung sponge, and air. */
export const heap = (green: number, brown: number, water: number, turns: number) => {
  const mix = green + brown ? 1 - Math.min(1, Math.abs(brown - green * 2) / (green + brown)) : 0,
    damp = 1 - Math.min(1, Math.abs(water - 5) / 5),
    size = Math.min(1, (green + brown) / 9);
  const heat = Math.round(15 + 50 * mix * damp * size * (0.4 + Math.min(3, turns) * 0.2));
  return { heat, smell: green > brown || water > 7, slow: heat < 40 };
};
export const compost: Exhibit = {
  id: 'konposta',
  name: tx('El compost', 'Konposta', 'The compost'),
  dials: [dial(tx('Verde: restos de fruta y verdura', 'Berdea: fruta- eta barazki-hondarrak', 'Green: fruit and vegetable scraps'), 0, 6, 1), dial(tx('Marrón: hojas secas y cartón', 'Marroia: hosto lehorrak eta kartoia', 'Brown: dry leaves and card'), 0, 10, 1), dial(tx('Agua', 'Ura', 'Water'), 0, 10, 2), dial(tx('Vueltas con la pala', 'Pala-birak', 'Turns with the spade'), 0, 3, 0)],
  cards: [
    tx('Las peladuras no son basura. Miles de millones de bichitos se las comen y las convierten en tierra negra y rica.', 'Azalak ez dira zaborra. Milaka milioi zomorrotxok jaten dituzte, eta lur beltz eta aberats bihurtzen dituzte.', 'Peelings are not rubbish. Billions of tiny creatures eat them and turn them into rich black soil.'),
    tx('Pon más o menos el doble de marrón que de verde, y agua como en una esponja escurrida. Si huele mal, sobra verde o agua, o falta aire.', 'Jarri berdea halako bi marroi gutxi gorabehera, eta ura, belaki xukatu batean bezala. Usain txarra badu, berdea edo ura sobera dago, edo airea falta da.', 'Put about twice as much brown as green, with water like a wrung sponge. If it smells bad, there is too much green or water, or too little air.'),
    tx('Las bacterias trabajan y dan calor: el montón llega a 60 grados y mata semillas de malas hierbas. Darle la vuelta mete oxígeno. El verde da nitrógeno; el marrón, carbono.', 'Bakterioek lan egiten dute eta beroa ematen dute: pila 60 gradura iristen da eta belar txarren haziak hiltzen ditu. Iraultzeak oxigenoa sartzen du. Berdeak nitrogenoa ematen du; marroiak, karbonoa.', 'The bacteria work and give off heat: the heap reaches 60 degrees and kills weed seeds. Turning it lets oxygen in. Green gives nitrogen; brown gives carbon.'),
  ],
  goals: [
    goal(tx('Despierta el compost: que pase de 40 grados.', 'Esnatu konposta: 40 gradutik gora.', 'Wake the compost up: over 40 degrees.'), [3, 6, 5, 2], (v) => heap(v[0], v[1], v[2], v[3]).heat > 40),
    goal(tx('Llega a 60 grados para que muera la semilla de las hierbas.', 'Iritsi 60 gradura, belarren haziak hil daitezen.', 'Reach 60 degrees so weed seeds die.'), [3, 6, 5, 3], (v) => heap(v[0], v[1], v[2], v[3]).heat >= 60),
    goal(tx('Con 4 de verde, busca el mayor calor posible.', '4 berderekin, bilatu ahalik eta bero handiena.', 'With 4 of green, find the greatest heat possible.'), [4, 8, 5, 3], (v) => v[0] === 4 && v[1] === 8 && v[2] === 5 && v[3] === 3),
  ],
};

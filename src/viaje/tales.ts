import { pick, shuffle, tx, type Rng, type Text } from '../grand/logic/util';
import type { Ask, LampId } from '../aventura/lamps';
import { ledges, metres, villages, type VillageId } from './land';
import { errand, steps, title, type Step } from './story';

export type TaleId = 'names' | 'whale' | 'summit';
export const taleIds: TaleId[] = ['names', 'whale', 'summit'];

/** By boat: a calf that has lost its mother. */
const whale: Step[] = [
  { id: 'w1', at: 'market', who: 'itxaso', goal: tx('Habla con Itxaso en el puerto', 'Hitz egin Itxasorekin portuan', 'Talk to Itxaso at the harbour'), say: [tx('Por la noche se oye un canto bajo el agua. Es una cría de ballena, y está sola.', 'Gauez kantu bat entzuten da ur azpian. Balea-kume bat da, eta bakarrik dago.', 'At night a song can be heard under the water. It is a whale calf, and it is alone.'), tx('Maren, la bióloga, sabrá qué hacer. Vive en la isla Balea. Llévate mi lancha, está en el muelle.', 'Maren biologoak jakingo du zer egin. Balea uhartean bizi da. Eraman nire txalupa, kaian dago.', 'Maren, the biologist, will know what to do. She lives on Balea island. Take my launch, it is at the quay.')], job: { do: 'talk' } },
  { id: 'w2', at: 'dockHome', who: 'kimu', goal: tx('Sube a la lancha', 'Igo txalupara', 'Get on the launch'), say: [tx('¡Capitán, capitana! Balea está al sur. Hay rocas: pasa siempre entre las boyas buenas.', 'Kapitain! Balea hegoaldean dago. Harkaitzak daude: pasatu beti buia onen artetik.', 'Captain! Balea is to the south. There are rocks: always go between the right buoys.')], job: { do: 'sail', to: 'balea', lamp: 'mapa' } },
  { id: 'w3', at: 'camp', who: 'maren', goal: tx('Busca a Maren en el campamento', 'Bilatu Maren kanpamentuan', 'Find Maren at the camp'), say: [tx('¡Menos mal que has venido! Tres barcos han visto a la cría y me han dado sus coordenadas.', 'Eskerrak etorri zaren! Hiru itsasontzik ikusi dute kumea eta koordenatuak eman dizkidate.', 'I am so glad you came! Three boats have seen the calf and given me their coordinates.'), tx('Márcalas en la carta. Así sabremos hacia dónde nada.', 'Markatu itsas kartan. Horrela jakingo dugu noruntz doan igeri.', 'Mark them on the chart. Then we will know which way it is swimming.')], job: { do: 'chart' } },
  { id: 'w4', at: 'camp', who: 'maren', goal: tx('Aprende con Maren', 'Ikasi Marenekin', 'Learn with Maren'), say: [tx('Para ayudar a una ballena hay que conocerla. ¿Qué sabes de ella?', 'Balea bati laguntzeko, ezagutu egin behar da. Zer dakizu hari buruz?', 'To help a whale you have to know it. What do you know about it?')], job: { do: 'ask', lamp: 'itsaso', times: 2 } },
  { id: 'w5', at: 'slick', who: 'maren', goal: tx('Navega hasta la mancha de basura', 'Nabigatu zabor-orbaneraino', 'Sail to the patch of rubbish'), say: [], job: { do: 'clean' }, after: tx('¡Mar limpio! Ahora la cría puede pasar sin tragarse nada.', 'Itsaso garbia! Orain kumea pasa daiteke ezer irentsi gabe.', 'Clean sea! Now the calf can get through without swallowing anything.') },
  { id: 'w6', at: 'song', who: 'kimu', goal: tx('Busca a la cría', 'Bilatu kumea', 'Look for the calf'), say: [tx('¡Ahí está! Apaga el motor. Tiene miedo, pero si repetimos su canto sabrá que somos amigos.', 'Hor dago! Itzali motorra. Beldur da, baina bere kantua errepikatzen badugu jakingo du lagunak garela.', 'There it is! Switch off the engine. It is scared, but if we repeat its song it will know we are friends.')], job: { do: 'song' }, after: tx('¡Nos sigue! Vamos despacio, que es muy pequeña.', 'Atzetik dator! Goazen poliki, oso txikia da.', 'It is following us! Let’s go slowly, it is very young.') },
  { id: 'w7', at: 'mother', who: 'kimu', goal: tx('Guía a la cría hasta su madre', 'Gidatu kumea amarengana', 'Lead the calf to its mother'), say: [], job: { do: 'lead', lamp: 'itsaso' }, after: tx('¡Se han encontrado! Mira cómo saltan juntas.', 'Elkar aurkitu dute! Begira nola egiten duten jauzi elkarrekin.', 'They have found each other! Look how they leap together.') },
  { id: 'w8', at: 'market', who: 'itxaso', goal: tx('Cuéntaselo a Itxaso', 'Kontatu Itxasori', 'Tell Itxaso all about it'), say: [tx('Esta noche el canto sonaba distinto: eran dos voces. Te has ganado una gorra de capitanía.', 'Gaur gauean kantua desberdina zen: bi ahots ziren. Kapitain-txanoa irabazi duzu.', 'Tonight the song was different: there were two voices. You have earned a captain’s cap.')], job: { do: 'end' } },
];
/** By helicopter: three hikers in the snow and a fire in the woods. */
const summit: Step[] = [
  { id: 's1', at: 'pad', who: 'oier', goal: tx('Ve al helipuerto de Elurtza', 'Joan Elurtzako heliportura', 'Go to the Elurtza helipad'), say: [tx('¡Alerta! Hay tres montañeros perdidos en la cumbre y yo tengo el brazo vendado.', 'Alerta! Hiru mendizale galduta daude gailurrean eta nik besoa bendatuta daukat.', 'Alert! Three hikers are lost on the summit and my arm is in a bandage.'), tx('Tú pilotas y yo te guío por radio. Antes, dime que entiendes el altímetro.', 'Zuk pilotatuko duzu eta nik irratiz gidatuko zaitut. Lehenago, esan altimetroa ulertzen duzula.', 'You fly and I will guide you by radio. First, show me you can read the altimeter.')], job: { do: 'ask', lamp: 'altuera', times: 1 }, after: tx('Perfecto. Sube al helicóptero: están esperando.', 'Bikain. Igo helikopterora: zain daude.', 'Perfect. Get in the helicopter: they are waiting.') },
  { id: 's2', at: 'ridge', who: 'oier', goal: tx('Primer rescate', 'Lehen erreskatea', 'First rescue'), say: [], job: { do: 'rescue' } },
  { id: 's3', at: 'ridge', who: 'oier', goal: tx('Segundo rescate', 'Bigarren erreskatea', 'Second rescue'), say: [], job: { do: 'rescue' } },
  { id: 's4', at: 'ridge', who: 'oier', goal: tx('Último rescate', 'Azken erreskatea', 'Last rescue'), say: [], job: { do: 'rescue' } },
  { id: 's5', at: 'pad', who: 'oier', goal: tx('Vuelve al helipuerto y aterriza', 'Itzuli heliportura eta lurreratu', 'Go back to the helipad and land'), say: [tx('¡Los tres a salvo! Tienen frío. Vamos a cuidarlos mientras llega la ambulancia.', 'Hirurak onik! Hotz dira. Zain ditzagun anbulantzia iritsi bitartean.', 'All three are safe! They are cold. Let’s look after them until the ambulance comes.')], job: { do: 'ask', lamp: 'laguntza', times: 2 }, after: tx('¡Espera! Huele a humo. ¡Hay fuego en el bosque del este!', 'Itxaron! Ke usaina dago. Sua dago ekialdeko basoan!', 'Wait! I can smell smoke. There is a fire in the eastern woods!') },
  { id: 's6', at: 'blaze', who: 'oier', goal: tx('Apaga los tres fuegos', 'Itzali hiru suak', 'Put out the three fires'), say: [], job: { do: 'douse' } },
  { id: 's7', at: 'pad', who: 'oier', goal: tx('Vuelve con Oier', 'Itzuli Oierrengana', 'Go back to Oier'), say: [tx('Personas a salvo y bosque a salvo. Este casco de rescate es tuyo.', 'Pertsonak onik eta basoa onik. Erreskate-kasko hau zurea da.', 'People safe and woods safe. This rescue helmet is yours.')], job: { do: 'end' } },
];
export interface Tale {
  id: TaleId;
  title: Text;
  steps: Step[];
  by: Text;
  /** What is learnt, for the last page. */
  lamps: LampId[];
  /** Village whose name has to be back before it can begin. */
  after: VillageId | null;
  end: Text;
  prize: Text;
}
export const tales: Record<TaleId, Tale> = {
  names: { id: 'names', title, steps, by: tx('En avión y en coche', 'Hegazkinez eta autoz', 'By plane and by car'), lamps: ['norabide', 'denbora', 'prezio', 'zama', 'sumendi', 'izen'], after: null, end: tx('¡Los nombres han vuelto a Haizealde!', 'Izenak Haizealdera itzuli dira!', 'The names are back in Haizealde!'), prize: tx('Premio: gorro y gafas de piloto en tu vestidor. Y los recados no se acaban nunca.', 'Saria: pilotu-txanoa eta betaurrekoak zure jantzitegian. Eta mandatuak ez dira inoiz amaitzen.', 'Prize: a pilot’s cap and goggles in your wardrobe. And the errands never run out.') },
  whale: { id: 'whale', title: tx('La canción de la ballena', 'Balearen kantua', 'The whale’s song'), steps: whale, by: tx('En barco', 'Itsasontziz', 'By boat'), lamps: ['mapa', 'itsaso'], after: 'portuzar', end: tx('¡La cría ya no está sola!', 'Kumea ez dago jada bakarrik!', 'The calf is not alone any more!'), prize: tx('Premio: gorra de capitanía en tu vestidor. Y la lancha es tuya para siempre.', 'Saria: kapitain-txanoa zure jantzitegian. Eta txalupa zurea da betiko.', 'Prize: a captain’s cap in your wardrobe. And the launch is yours for good.') },
  summit: { id: 'summit', title: tx('Alerta en la cumbre', 'Alerta gailurrean', 'Alert at the summit'), steps: summit, by: tx('En helicóptero', 'Helikopteroz', 'By helicopter'), lamps: ['altuera', 'laguntza', 'zatiki'], after: 'elurtza', end: tx('¡Todos a salvo!', 'Denak onik!', 'Everyone is safe!'), prize: tx('Premio: casco de rescate en tu vestidor. Y el helicóptero es tuyo para siempre.', 'Saria: erreskate-kaskoa zure jantzitegian. Eta helikopteroa zurea da betiko.', 'Prize: a rescue helmet in your wardrobe. And the helicopter is yours for good.') },
};
export { errand };

// ---- Work of these stories ----
const same = (s: string) => tx(s, s, s);
/** Three sightings to mark on the chart. */
export interface ChartJob {
  kind: 'chart';
  /** Lowest and highest number of both sides. */
  from: number;
  to: number;
  letters: boolean;
  points: { x: number; y: number; name: string }[];
  hint: Text;
}
const cols = 'ABCDEF';
export function chartJob(level: number, r: Rng): ChartJob {
  const letters = level === 0,
    from = level === 2 ? -3 : letters ? 1 : 0,
    to = level === 2 ? 3 : 6;
  const all: ChartJob['points'] = [];
  while (all.length < 3) {
    const x = from + Math.floor(r() * (to - from + 1)),
      y = from + Math.floor(r() * (to - from + 1));
    // The two numbers differ, so that swapping them is always seen.
    if (x === y || (level === 2 && !all.length && x >= 0) || (level === 2 && all.length === 1 && y >= 0) || all.some((p) => p.x === x || p.y === y)) continue;
    const m = (n: number) => String(n).replace('-', '−');
    all.push({ x, y, name: letters ? cols[x - 1] + y : `(${m(x)}, ${m(y)})` });
  }
  return { kind: 'chart', from, to, letters, points: all, hint: letters ? tx('La letra dice la columna y el número, la fila.', 'Letrak zutabea esaten du eta zenbakiak, errenkada.', 'The letter tells the column and the number tells the row.') : level === 2 ? tx('Desde el centro: primero a la derecha, o a la izquierda si lleva menos. Después arriba, o abajo si lleva menos.', 'Erditik: lehenik eskuinera, edo ezkerrera minus badu. Gero gora, edo behera minus badu.', 'From the centre: first right, or left if it has a minus. Then up, or down if it has a minus.') : tx('Primero de lado, después hacia arriba.', 'Lehenik alboetara, gero gora.', 'First across, then up.') };
}
export type Bin = 'yellow' | 'blue' | 'green' | 'brown';
export const bins: Record<Bin, { color: string; name: Text }> = {
  yellow: { color: '#f2c21f', name: tx('Envases', 'Ontziak', 'Packaging') },
  blue: { color: '#2f7fd0', name: tx('Papel', 'Papera', 'Paper') },
  green: { color: '#3f9d5a', name: tx('Vidrio', 'Beira', 'Glass') },
  brown: { color: '#8a5a36', name: tx('Orgánico', 'Organikoa', 'Food waste') },
};
export interface Trash {
  id: string;
  name: Text;
  icon: string;
  bin: Bin;
  why: Text;
}
export const trash: Trash[] = [
  { id: 'bottle', name: tx('Botella de plástico', 'Plastikozko botila', 'Plastic bottle'), icon: '🧴', bin: 'yellow', why: tx('Tarda unos 450 años en deshacerse en el mar.', '450 urte inguru behar ditu itsasoan desegiteko.', 'It takes about 450 years to break down in the sea.') },
  { id: 'can', name: tx('Lata', 'Lata', 'Can'), icon: '🥫', bin: 'yellow', why: tx('El metal se puede fundir y volver a usar siempre.', 'Metala beti urtu eta berriro erabil daiteke.', 'Metal can always be melted and used again.') },
  { id: 'bag', name: tx('Bolsa de plástico', 'Plastikozko poltsa', 'Plastic bag'), icon: '🛍️', bin: 'yellow', why: tx('Una tortuga la confunde con una medusa.', 'Dortokek marmokatzat hartzen dute.', 'A turtle mistakes it for a jellyfish.') },
  { id: 'news', name: tx('Periódico', 'Egunkaria', 'Newspaper'), icon: '📰', bin: 'blue', why: tx('Con papel viejo se hace papel nuevo sin cortar árboles.', 'Paper zaharrarekin paper berria egiten da zuhaitzik moztu gabe.', 'Old paper makes new paper without cutting down trees.') },
  { id: 'box', name: tx('Caja de cartón', 'Kartoizko kutxa', 'Cardboard box'), icon: '📦', bin: 'blue', why: tx('El cartón es papel grueso.', 'Kartoia paper lodia da.', 'Cardboard is thick paper.') },
  { id: 'jar', name: tx('Tarro de vidrio', 'Beirazko potoa', 'Glass jar'), icon: '🫙', bin: 'green', why: tx('El vidrio se recicla entero, una y otra vez.', 'Beira osorik birziklatzen da, behin eta berriz.', 'Glass is recycled whole, again and again.') },
  { id: 'glass', name: tx('Botella de vidrio', 'Beirazko botila', 'Glass bottle'), icon: '🍾', bin: 'green', why: tx('En el mar, el vidrio puede durar más de 4000 años.', 'Itsasoan, beirak 4000 urte baino gehiago iraun dezake.', 'In the sea glass can last over 4000 years.') },
  { id: 'peel', name: tx('Piel de plátano', 'Platano-azala', 'Banana skin'), icon: '🍌', bin: 'brown', why: tx('Con los restos de comida se hace abono para la huerta.', 'Janari-hondarrekin ongarria egiten da baratzerako.', 'Food scraps become compost for the garden.') },
  { id: 'apple', name: tx('Corazón de manzana', 'Sagar-bihotza', 'Apple core'), icon: '🍎', bin: 'brown', why: tx('Se deshace y alimenta la tierra.', 'Desegin eta lurra elikatzen du.', 'It breaks down and feeds the soil.') },
];
/** Six things, with every bin used at least once. */
export function sortJob(r: Rng): Trash[] {
  const out = (Object.keys(bins) as Bin[]).map((b) => pick(r, trash.filter((t) => t.bin === b)));
  return shuffle(r, [...out, ...shuffle(r, trash.filter((t) => !out.includes(t))).slice(0, 2)]);
}
/** Notes of the whale: 0 is the deepest. */
export const songJob = (level: number, r: Rng) => {
  const n = 3 + level,
    out: number[] = [];
  while (out.length < n) {
    const k = Math.floor(r() * 4);
    if (out[out.length - 1] !== k) out.push(k);
  }
  return out;
};
export interface FillJob {
  kind: 'fill';
  tank: number;
  /** How many equal marks the gauge has. */
  parts: number;
  /** Mark to fill up to. */
  right: number;
  text: Text;
  hint: Text;
  steps: Text[];
}
export function fillJob(level: number, r: Rng): FillJob {
  const [top, low, parts] = pick(r, ([[[1, 2, 4], [1, 4, 4], [3, 4, 4]], [[2, 3, 6], [3, 4, 8], [2, 5, 10]], [[5, 6, 12], [3, 8, 8], [2, 3, 12]]] as [number, number, number][][])[level]),
    tank = low === 5 || parts === 10 ? 1000 : low % 3 === 0 ? 1200 : 800,
    right = (parts / low) * top,
    litres = (tank / low) * top;
  // With experience, only the litres are told.
  const say = level === 2 && r() < 0.5;
  return {
    kind: 'fill',
    tank,
    parts,
    right,
    text: say ? tx(`El cubo hace ${tank} l. Este fuego necesita ${litres} l. ¿Hasta qué marca lo llenas?`, `Ontziak ${tank} l hartzen ditu. Su honek ${litres} l behar ditu. Zein markaraino beteko duzu?`, `The bucket holds ${tank} l. This fire needs ${litres} l. Which mark do you fill it to?`) : tx(`Este fuego necesita ${top}/${low} del cubo. ¿Hasta qué marca lo llenas?`, `Su honek ontziaren ${top}/${low} behar ditu. Zein markaraino beteko duzu?`, `This fire needs ${top}/${low} of the bucket. Which mark do you fill it to?`),
    hint: say ? tx(`Cada marca son ${tank / parts} l.`, `Marka bakoitza ${tank / parts} l da.`, `Each mark is ${tank / parts} l.`) : tx(`Hay ${parts} marcas. Repártelas en ${low} grupos iguales y coge ${top}.`, `${parts} marka daude. Banatu ${low} talde berdinetan eta hartu ${top}.`, `There are ${parts} marks. Share them into ${low} equal groups and take ${top}.`),
    steps: say ? [same(`${tank} ÷ ${parts} = ${tank / parts}`), same(`${litres} ÷ ${tank / parts} = ${right}`)] : [same(`${parts} ÷ ${low} = ${parts / low}`), same(`${parts / low} × ${top} = ${right}`)],
  };
}
/** The radio tells a height in words. Three smokes on the mountain have theirs written on them. */
export function radio(level: number, r: Rng, saved: number[]): { ask: Ask; places: number[] } {
  const left = ledges.map((_, i) => i).filter((i) => !saved.includes(i)),
    places = shuffle(r, left).slice(0, 3),
    k = Math.floor(r() * 3),
    h = (i: number) => metres(ledges[places[i]].y),
    goal = h(k),
    base = metres(villages.elurtza.y),
    up = goal - base;
  let text: Text, hint: Text, steps: Text[];
  if (level === 0) {
    text = tx(`«Elurtza está a ${base} m. Yo estoy ${up} m más arriba.» ¿Dónde lo buscas?`, `«Elurtza ${base} m-ra dago. Ni ${up} m gorago nago.» Non bilatuko duzu?`, `“Elurtza is at ${base} m. I am ${up} m higher.” Where do you look?`);
    hint = tx('Más arriba: hay que sumar.', 'Gorago: batu egin behar da.', 'Higher up: you have to add.');
    steps = [same(`${base} + ${up} = ${goal}`)];
  } else if (level === 1 || r() < 0.5) {
    const down = 300 + Math.floor(r() * 3) * 100;
    text = tx(`«Salí de Elurtza, a ${base} m. Subí ${up + down} m y luego bajé ${down}.» ¿Dónde lo buscas?`, `«Elurtzatik atera nintzen, ${base} m-tik. ${up + down} m igo eta gero ${down} jaitsi nituen.» Non bilatuko duzu?`, `“I left Elurtza, at ${base} m. I climbed ${up + down} m and then went down ${down}.” Where do you look?`);
    hint = tx('Primero suma lo que subió. Después resta lo que bajó.', 'Lehenik batu igo zuena. Gero kendu jaitsi zuena.', 'First add what they climbed. Then take away what they went down.');
    steps = [same(`${base} + ${up + down} = ${base + up + down}`), same(`${base + up + down} − ${down} = ${goal}`)];
  } else {
    const t0 = 2,
      d = (up / 500) * 3,
      t = Math.round((t0 - d) * 10) / 10,
      n = (x: number, en = false) => String(x).replace('-', '−').replace('.', en ? '.' : ',');
    text = tx(`«Aquí hay ${n(t)} °C.» En Elurtza (${base} m), ${t0} °C. Cada 500 m hace 3 °C menos. ¿Dónde está?`, `«Hemen ${n(t)} °C daude.» Elurtzan (${base} m), ${t0} °C. 500 m-ro 3 °C gutxiago. Non dago?`, `“It is ${n(t, true)} °C here.” In Elurtza (${base} m), ${t0} °C. Every 500 m it is 3 °C colder. Where are they?`);
    hint = tx(`Averigua cuántos grados ha bajado. Cada 3 son 500 m; 0,6 son 100 m.`, `Kalkulatu zenbat gradu jaitsi den. 3 bakoitzeko 500 m; 0,6 100 m dira.`, `Work out how many degrees it has dropped. Every 3 is 500 m; 0.6 is 100 m.`);
    steps = [same(`${t0} − (${n(t)}) = ${n(d)} °C`), same(`${n(d)} ÷ 3 × 500 = ${up} m`), same(`${base} + ${up} = ${goal} m`)];
  }
  return { ask: { text, options: places.map((_, i) => same(`${h(i)} m`)), right: k, hint, steps }, places };
}

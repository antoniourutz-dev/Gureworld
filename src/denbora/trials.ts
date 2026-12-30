import { pick, seeded, shuffle, tx, type Rng, type Text } from '../grand/logic/util';
import type { EraId } from './plan';
import type { Ctrl, Show, Task, Trial } from './types';

const slide = (label: Text, min: number, max: number, step = 1, show?: Show): Ctrl => ({ k: 'slide', label, min, max, step, show });
const choose = (label: Text, of: Text[]): Ctrl => ({ k: 'pick', label, of });
const same = (s: string | number): Text => tx(String(s), String(s), String(s));
export const num = (n: number): Text => {
  const s = String(Math.round(n * 100) / 100);
  return tx(s.replace('.', ','), s.replace('.', ','), s);
};
const unit = (u: string): Show => (v) => { const n = num(v), g = u === '°' ? '' : ' '; return { es: n.es + g + u, eu: n.eu + g + u, en: n.en + g + u }; };
const what = tx('¿Qué es?', 'Zer da?', 'What is it?');

// ------------------------------------------------------------------ Ekain
export const animals = [tx('Un caballo', 'Zaldi bat', 'A horse'), tx('Un bisonte', 'Bisonte bat', 'A bison'), tx('Un salmón', 'Izokin bat', 'A salmon'), tx('Un ciervo', 'Orein bat', 'A deer')];
/** How clearly the bumps of the rock show, from 0 to 1. Light from the front flattens them; light from the side draws them. */
export const relief = (lamp: number) => {
  const a = Math.abs(lamp) / 10;
  return Math.max(0, Math.min(1, (a - 0.35) / 0.4)) * (a > 0.93 ? 0.75 : 1);
};
/** Shadow of a hand six palms from the wall. */
export const shadowSize = (lamp: number) => (lamp + 6) / lamp;
const argi: Trial = {
  id: 'argi',
  name: tx('La lámpara de tuétano', 'Muin-lanpara', 'The marrow lamp'),
  what: tx('Los artistas de la cueva usaban los bultos y las grietas de la roca como parte del dibujo. Con la luz se descubren.', 'Kobazuloko artistek harkaitzaren konkorrak eta arrakalak marrazkiaren parte gisa erabiltzen zituzten. Argiarekin aurkitzen dira.', 'Cave artists used the bumps and cracks of the rock as part of the drawing. Light reveals them.'),
  levels: (level, r): Task => {
    if (level === 0) {
      const beast = Math.floor(r() * 4);
      return {
        ask: tx('Hay un animal escondido en la roca. Mueve la lámpara hasta que la sombra lo dibuje. ¿Cuál es?', 'Animalia bat dago harkaitzean ezkutatuta. Mugitu lanpara itzalak marraztu arte. Zein da?', 'An animal is hiding in the rock. Move the lamp until its shadow draws it. Which one is it?'),
        ctrl: [slide(tx('Lámpara', 'Lanpara', 'Lamp'), -10, 10, 1, (v) => (v === 0 ? tx('enfrente', 'aurrean', 'in front') : v < 0 ? tx('izquierda', 'ezkerrean', 'left') : tx('derecha', 'eskuinean', 'right'))), choose(what, animals)],
        start: [0, (beast + 1) % 4],
        key: [8, beast],
        data: { mode: 0, beast },
        ok: (v) => v[1] === beast && relief(v[0]) > 0.5,
        tell: (v) => (relief(v[0]) <= 0.5 ? tx('Con la luz de frente la roca parece lisa.', 'Argia aurretik jarrita harkaitza laua dirudi.', 'With the light in front the rock looks flat.') : v[1] === beast ? tx('La luz de lado hace sombras largas y el relieve aparece.', 'Alboko argiak itzal luzeak egiten ditu eta erliebea agertzen da.', 'Light from the side makes long shadows, and the relief appears.') : tx('Mira otra vez el lomo, las patas y la cabeza.', 'Begiratu berriro bizkarra, hankak eta burua.', 'Look again at the back, the legs and the head.')),
        hint: tx('Lleva la lámpara hacia un lado, no enfrente.', 'Eraman lanpara alde batera, ez aurrera.', 'Take the lamp to one side, not in front.'),
      };
    }
    const [size, at] = pick<readonly [number, number]>(r, level === 1 ? [[2, 6], [3, 3]] : [[4, 2], [1.5, 12], [7, 1]]);
    return {
      ask: tx(`La mano está a 6 palmos de la pared. ¿Dónde pones la lámpara para que la sombra sea ${num(size).es} veces más grande?`, `Eskua hormatik 6 arrara dago. Non jarriko duzu lanpara itzala ${num(size).eu} aldiz handiagoa izateko?`, `The hand is 6 palms from the wall. Where do you put the lamp so that the shadow is ${num(size).en} times as big?`),
      ctrl: [slide(tx('De la lámpara a la mano', 'Lanparatik eskura', 'From the lamp to the hand'), 1, 12, 1, (v) => tx(`${v} palmo${v > 1 ? 's' : ''}`, `${v} arra`, `${v} palm${v > 1 ? 's' : ''}`))],
      start: [8],
      key: [at],
      data: { mode: 1, size },
      ok: (v) => v[0] === at,
      tell: (v) => { const s = num(shadowSize(v[0])); return tx(`(${v[0]} + 6) ÷ ${v[0]} = ${s.es}. La sombra es ${s.es} veces la mano.`, `(${v[0]} + 6) ÷ ${v[0]} = ${s.eu}. Itzala eskua baino ${s.eu} aldiz handiagoa da.`, `(${v[0]} + 6) ÷ ${v[0]} = ${s.en}. The shadow is ${s.en} times the hand.`); },
      hint: tx('Cuanto más cerca está la lámpara de la mano, más grande es la sombra.', 'Lanpara eskutik zenbat eta gertuago, orduan eta itzal handiagoa.', 'The closer the lamp is to the hand, the bigger the shadow.'),
    };
  },
};
export const minerals = [tx('Carbón', 'Ikatza', 'Charcoal'), tx('Ocre rojo', 'Okre gorria', 'Red ochre'), tx('Ocre amarillo', 'Okre horia', 'Yellow ochre'), tx('Caliza', 'Kareharria', 'Limestone')];
export const mineralColor = ['#1d1a19', '#a8361d', '#d79a2e', '#e9e2d0'];
const kolore: Trial = {
  id: 'kolore',
  name: tx('El mortero de colores', 'Koloreen almaiza', 'The colour mortar'),
  what: tx('Los colores salen de la tierra y del fuego: el rojo del ocre es óxido de hierro, y el negro es carbón.', 'Koloreak lurretik eta sutik datoz: okrearen gorria burdin oxidoa da, eta beltza ikatza.', 'Colours come from earth and fire: the red of ochre is iron oxide, and black is charcoal.'),
  levels: (level, r): Task => {
    if (level === 0) {
      const want = Math.floor(r() * 3),
        names = [tx('negro', 'beltza', 'black'), tx('rojo', 'gorria', 'red'), tx('amarillo', 'horia', 'yellow')];
      return {
        ask: tx(`Ora necesita pintura de color ${names[want].es}. ¿Qué mueles?`, `Orak pintura ${names[want].eu} behar du. Zer ehoko duzu?`, `Ora needs ${names[want].en} paint. What do you grind?`),
        ctrl: [choose(tx('Al mortero', 'Almaizera', 'Into the mortar'), minerals)],
        start: [3],
        key: [want],
        data: { mode: 0 },
        go: { label: tx('Moler', 'Eho', 'Grind'), wait: 1.8 },
        ok: (v) => v[0] === want,
        tell: (v) => [tx('El carbón deja una pintura negra.', 'Ikatzak pintura beltza ematen du.', 'Charcoal gives black paint.'), tx('El ocre rojo es hierro oxidado. ¡Igual que un clavo viejo!', 'Okre gorria burdin herdoildua da. Iltze zahar bat bezala!', 'Red ochre is rusted iron, like an old nail!'), tx('El ocre amarillo es otro mineral de hierro, con agua dentro.', 'Okre horia burdinazko beste mineral bat da, ura barruan duena.', 'Yellow ochre is another iron mineral, with water inside.'), tx('La caliza es blanca: casi no se ve en la pared.', 'Kareharria zuria da: ia ez da hormaren gainean ikusten.', 'Limestone is white: you can hardly see it on the wall.')][v[0]],
        hint: tx('Mira el color de cada piedra.', 'Begiratu harri bakoitzaren kolorea.', 'Look at the colour of each stone.'),
      };
    }
    if (level === 1) {
      const [a, b] = pick(r, [[2, 3], [3, 2], [4, 3], [2, 5]] as const),
        k = 2 + Math.floor(r() * 3);
      return {
        ask: tx(`Por cada ${a} puñados de ocre van ${b} conchas de agua. Has puesto ${a * k} puñados. ¿Cuántas conchas echas?`, `${a} ahurkada okrerentzat ${b} maskor ur behar dira. ${a * k} ahurkada jarri dituzu. Zenbat maskor botako dituzu?`, `For every ${a} handfuls of ochre you need ${b} shells of water. You have put in ${a * k} handfuls. How many shells do you pour?`),
        ctrl: [slide(tx('Conchas de agua', 'Ur-maskorrak', 'Shells of water'), 0, 20)],
        start: [0],
        key: [b * k],
        data: { mode: 1, goal: b * k },
        go: { label: tx('Mezclar', 'Nahastu', 'Mix'), wait: 1.6 },
        ok: (v) => v[0] === b * k,
        tell: (v) => (v[0] === b * k ? tx(`${a * k} ÷ ${a} = ${k} veces la receta, y ${k} × ${b} = ${b * k}.`, `${a * k} ÷ ${a} = ${k} aldiz errezeta, eta ${k} × ${b} = ${b * k}.`, `${a * k} ÷ ${a} = ${k} times the recipe, and ${k} × ${b} = ${b * k}.`) : v[0] < b * k ? tx('Queda seca: no se pega a la roca.', 'Lehorra geratu da: ez da harkaitzari itsasten.', 'It is too dry: it will not stick to the rock.') : tx('Queda aguada: chorrea por la pared.', 'Urtsua geratu da: hormatik behera doa.', 'It is too watery: it runs down the wall.')),
        hint: tx('¿Cuántas veces has hecho la receta?', 'Zenbat aldiz egin duzu errezeta?', 'How many times have you made the recipe?'),
      };
    }
    const yellow = 1 + Math.floor(r() * 3);
    return {
      ask: tx('Se ha acabado el ocre rojo. Calienta el amarillo hasta que cambie de color.', 'Okre gorria amaitu da. Berotu horia kolorez aldatu arte.', 'The red ochre has run out. Heat the yellow one until it changes colour.'),
      ctrl: [slide(tx('Calor de las brasas', 'Txingarren beroa', 'Heat of the embers'), 50, 700, 50, unit('°C'))],
      start: [50],
      key: [350],
      data: { mode: 2, yellow },
      go: { label: tx('Poner al fuego', 'Sutan jarri', 'Put it on the fire'), wait: 2.2 },
      ok: (v) => v[0] >= 300,
      tell: (v) => (v[0] >= 300 ? tx('A unos 300 °C el ocre amarillo pierde el agua que lleva dentro y se vuelve rojo.', '300 °C inguruan okre horiak barruko ura galtzen du eta gorri bihurtzen da.', 'At about 300 °C yellow ochre loses the water inside it and turns red.') : v[0] >= 200 ? tx('Empieza a oscurecer. Le falta calor.', 'Iluntzen hasi da. Bero gehiago behar du.', 'It is starting to darken. It needs more heat.') : tx('Sigue amarillo. A 100 °C solo hierve el agua de fuera.', 'Horia da oraindik. 100 °C-tan kanpoko ura bakarrik irakiten du.', 'It is still yellow. At 100 °C only the water outside boils.')),
      hint: tx('Tiene que estar mucho más caliente que el agua hirviendo.', 'Ur irakina baino askoz beroago egon behar du.', 'It has to be much hotter than boiling water.'),
    };
  },
};
/** Outlines in metres, joined in order. They follow no particular painting. */
export const drawings: [number, number][][] = [
  // Horse
  [[1.32, 0.5], [1.18, 0.74], [1.02, 0.86], [0.7, 0.68], [0.35, 0.44], [-0.1, 0.38], [-0.6, 0.44], [-0.86, 0.26], [-0.94, -0.2], [-0.82, -0.72], [-0.62, -0.72], [-0.56, -0.24], [-0.1, -0.2], [0.34, -0.22], [0.44, -0.72], [0.62, -0.72], [0.66, -0.08], [0.86, 0.26], [1.12, 0.32], [1.32, 0.5]],
  // Bison
  [[1.2, 0.06], [1.12, 0.3], [1.02, 0.52], [0.8, 0.5], [0.62, 0.78], [0.3, 0.86], [-0.05, 0.62], [-0.45, 0.44], [-0.9, 0.4], [-1.06, 0.1], [-0.98, -0.62], [-0.8, -0.62], [-0.72, -0.12], [-0.2, -0.3], [0.28, -0.32], [0.36, -0.66], [0.54, -0.66], [0.6, -0.22], [0.9, -0.24], [1.2, 0.06]],
  // Salmon
  [[1.3, 0.02], [1.02, 0.22], [0.62, 0.34], [0.34, 0.36], [0.18, 0.56], [0.0, 0.34], [-0.45, 0.22], [-0.86, 0.1], [-1.24, 0.42], [-1.1, 0.02], [-1.24, -0.38], [-0.86, -0.06], [-0.4, -0.2], [-0.24, -0.44], [-0.06, -0.26], [0.42, -0.28], [0.98, -0.18], [1.3, 0.02]],
  // Deer
  [[1.2, 0.5], [1.02, 0.68], [1.2, 1.2], [0.98, 0.94], [0.86, 1.3], [0.82, 0.78], [0.62, 0.52], [0.3, 0.32], [-0.2, 0.3], [-0.72, 0.34], [-0.9, 0.1], [-0.88, -0.74], [-0.74, -0.74], [-0.66, -0.12], [-0.1, -0.14], [0.36, -0.14], [0.44, -0.74], [0.58, -0.74], [0.66, 0.06], [0.88, 0.36], [1.2, 0.5]],
];
const zaldi: Trial = {
  id: 'zaldi',
  name: tx('Pintar en la roca', 'Harkaitzean margotu', 'Painting on the rock'),
  what: tx('En Ekain hay más caballos pintados que ningún otro animal, aunque los huesos dicen que comían sobre todo ciervo y cabra.', 'Ekainen zaldiak dira gehien margotutako animaliak, baina hezurrek diote batez ere oreina eta ahuntza jaten zutela.', 'Horses are the most painted animals in Ekain, yet the bones show that people ate mostly deer and goat.'),
  levels: (level, r): Task => {
    const beast = level === 0 ? 0 : level === 1 ? 1 : pick(r, [2, 3]),
      n = drawings[beast].length;
    return {
      ask: [tx('Pasa el dedo por los puntos, en orden, y pinta un caballo.', 'Pasatu hatza puntuetatik, ordenan, eta margotu zaldi bat.', 'Run your finger over the dots, in order, and paint a horse.'), tx('Ahora un bisonte. Fíjate en la joroba.', 'Orain bisonte bat. Begiratu konkorrari.', 'Now a bison. Notice its hump.'), beast === 2 ? tx('Un salmón, como los que suben por el río.', 'Izokin bat, ibaian gora doazenak bezalakoa.', 'A salmon, like the ones that swim up the river.') : tx('Un ciervo. ¡Cuidado con los cuernos!', 'Orein bat. Kontuz adarrekin!', 'A deer. Mind the antlers!')][level],
      ctrl: [{ k: 'trace', label: tx('Trazos', 'Trazuak', 'Strokes'), n }],
      start: [0],
      key: [n],
      data: { beast },
      ok: (v) => v[0] >= n,
      tell: (v) => (v[0] >= n ? [tx('¡Precioso! Los caballos de Ekain tienen la crin corta y el vientre claro, como los caballos salvajes de entonces.', 'Zoragarria! Ekaingo zaldiek zurda motza eta sabel argia dute, orduko zaldi basatiek bezala.', 'Beautiful! The horses of Ekain have a short mane and a pale belly, like the wild horses of that time.'), tx('¡Muy bien! En Santimamiñe, en Bizkaia, hay treinta y dos bisontes.', 'Oso ondo! Santimamiñen, Bizkaian, hogeita hamabi bisonte daude.', 'Very good! In Santimamiñe, in Bizkaia, there are thirty-two bison.'), tx('¡Perfecto! En Ekain también hay un salmón pintado.', 'Primeran! Ekainen izokin bat ere badago margotuta.', 'Perfect! There is a painted salmon in Ekain too.'), tx('¡Qué cuernos! Los ciervos los pierden y les crecen de nuevo cada año.', 'A zer adarrak! Oreinek urtero galtzen dituzte eta berriro hazten zaizkie.', 'What antlers! Deer lose them and grow new ones every year.')][beast] : tx('Al dibujo le faltan trazos.', 'Marrazkiari trazuak falta zaizkio.', 'The drawing is not finished.')),
      hint: tx('Empieza en el punto que brilla y sigue el camino.', 'Hasi distira egiten duen puntuan eta jarraitu bidea.', 'Start at the glowing dot and follow the path.'),
    };
  },
};

// ------------------------------------------------------------------ Victoria
const deg = unit('°');
const astrolabio: Trial = {
  id: 'astrolabio',
  name: tx('El astrolabio', 'Astrolabioa', 'The astrolabe'),
  what: tx('En medio del mar no hay señales. A mediodía, la altura del Sol dice a qué latitud estás.', 'Itsasoaren erdian ez dago seinalerik. Eguerdian, Eguzkiaren altuerak zein latitudetan zauden esaten du.', 'There are no signs in the middle of the sea. At noon, the height of the Sun tells your latitude.'),
  levels: (level, r): Task => {
    const aim = slide(tx('Regla del astrolabio', 'Astrolabioaren erregela', 'Rule of the astrolabe'), 0, 90, 1, deg),
      find = slide(tx('Latitud', 'Latitudea', 'Latitude'), 0, 90, 1, (v) => tx(`${v}° norte`, `${v}° ipar`, `${v}° north`));
    if (level === 0) {
      const h = 30 + Math.floor(r() * 45);
      return {
        ask: tx('Es mediodía. Gira la regla hasta que el rayo de Sol pase por los dos agujeros.', 'Eguerdia da. Biratu erregela Eguzki-izpia bi zuloetatik pasatu arte.', 'It is noon. Turn the rule until the sunbeam passes through both holes.'),
        ctrl: [aim],
        start: [8],
        key: [h],
        data: { h },
        ok: (v) => Math.abs(v[0] - h) <= 1,
        tell: (v) => (Math.abs(v[0] - h) <= 1 ? tx(`El Sol está a ${h}° sobre el horizonte.`, `Eguzkia zerumugatik ${h}° gora dago.`, `The Sun is ${h}° above the horizon.`) : v[0] < h ? tx('La regla apunta por debajo del Sol.', 'Erregelak Eguzkiaren azpitik jotzen du.', 'The rule points below the Sun.') : tx('La regla apunta por encima del Sol.', 'Erregelak Eguzkiaren gainetik jotzen du.', 'The rule points above the Sun.')),
        hint: tx('Sigue el rayo: tiene que entrar por un agujero y salir por el otro.', 'Jarraitu izpiari: zulo batetik sartu eta bestetik irten behar du.', 'Follow the beam: it has to go in one hole and out of the other.'),
      };
    }
    const lat = 12 + Math.floor(r() * 32),
      north = level === 1 ? 0 : 2 + Math.floor(r() * 9),
      h = 90 - lat + north;
    return {
      ask: level === 1 ? tx('Hoy es equinoccio: latitud = 90° − altura del Sol. Mide y di dónde estamos.', 'Gaur ekinozioa da: latitudea = 90° − Eguzkiaren altuera. Neurtu eta esan non gauden.', 'Today is the equinox: latitude = 90° − height of the Sun. Measure and say where we are.') : tx(`La tabla dice que hoy el Sol está ${north}° al norte: latitud = 90° − altura + ${north}°. ¿Dónde estamos?`, `Taulak dio gaur Eguzkia ${north}° iparrera dagoela: latitudea = 90° − altuera + ${north}°. Non gaude?`, `The table says the Sun is ${north}° north today: latitude = 90° − height + ${north}°. Where are we?`),
      ctrl: [aim, find],
      start: [8, 0],
      key: [h, lat],
      data: { h },
      ok: (v) => Math.abs(v[0] - h) <= 1 && Math.abs(v[1] - (90 - v[0] + north)) <= 0.01,
      tell: (v) => (Math.abs(v[0] - h) > 1 ? tx('Primero, que el rayo pase por los dos agujeros.', 'Lehenik, izpiak bi zuloetatik pasatu behar du.', 'First, the beam must pass through both holes.') : same(`90 − ${v[0]}${north ? ` + ${north}` : ''} = ${90 - v[0] + north}`)),
      hint: tx('Mide primero la altura. Después, resta desde 90.', 'Neurtu lehenik altuera. Gero, kendu 90etik.', 'Measure the height first. Then take it away from 90.'),
    };
  },
};
export const days = [tx('lunes', 'astelehena', 'Monday'), tx('martes', 'asteartea', 'Tuesday'), tx('miércoles', 'asteazkena', 'Wednesday'), tx('jueves', 'osteguna', 'Thursday'), tx('viernes', 'ostirala', 'Friday'), tx('sábado', 'larunbata', 'Saturday'), tx('domingo', 'igandea', 'Sunday')];
const eguna: Trial = {
  id: 'eguna',
  name: tx('El día perdido', 'Galdutako eguna', 'The lost day'),
  what: tx('En Cabo Verde preguntaron qué día era: a bordo, miércoles; en tierra, jueves. ¡Y nadie se había equivocado al apuntar!', 'Cabo Verden zein egun zen galdetu zuten: ontzian, asteazkena; lehorrean, osteguna. Eta inor ez zen okertu apuntatzean!', 'In Cape Verde they asked what day it was: on board, Wednesday; on land, Thursday. And nobody had made a mistake!'),
  levels: (level, r): Task => {
    const turn = slide(tx('Viaje hacia el oeste', 'Mendebalderako bidaia', 'Journey west'), 0, 360, 15, deg);
    if (level < 1) {
      const h = pick(r, [2, 3, 4, 5, 6, 8]);
      return {
        ask: tx(`La Tierra gira 15° cada hora. Lleva la nao hasta donde el Sol salga ${h} horas más tarde que en Sevilla.`, `Lurrak 15° biratzen ditu orduro. Eraman ontzia Eguzkia Sevillan baino ${h} ordu beranduago ateratzen den lekura.`, `The Earth turns 15° every hour. Take the ship to where the Sun rises ${h} hours later than in Seville.`),
        ctrl: [turn],
        start: [0],
        key: [h * 15],
        data: { east: 0 },
        ok: (v) => v[0] === h * 15,
        tell: (v) => tx(`${v[0]} ÷ 15 = ${v[0] / 15} ${v[0] === 15 ? 'hora' : 'horas'} de diferencia.`, `${v[0]} ÷ 15 = ${v[0] / 15} orduko aldea.`, `${v[0]} ÷ 15 = ${v[0] / 15} ${v[0] === 15 ? 'hour' : 'hours'} of difference.`),
        hint: tx('Una hora son 15°. Dos horas, el doble.', 'Ordubete 15° da. Bi ordu, bikoitza.', 'One hour is 15°. Two hours, twice that.'),
      };
    }
    const land = Math.floor(r() * 7),
      east = level === 2 ? 1 : 0,
      board = (land + (east ? 1 : 6)) % 7;
    return {
      ask: east ? tx(`¿Y si hubieran dado la vuelta hacia el ESTE? En tierra es ${days[land].es}. Da la vuelta entera y di qué día apuntarían a bordo.`, `Eta EKIALDERANTZ bira eman izan balute? Lehorrean ${days[land].eu} da. Eman bira osoa eta esan zein egun apuntatuko luketen ontzian.`, `What if they had gone round EASTWARDS? On land it is ${days[land].en}. Go all the way round and say which day they would write on board.`) : tx(`Da la vuelta entera al mundo hacia el oeste. En tierra es ${days[land].es}. ¿Qué día apuntan a bordo?`, `Eman munduari bira osoa mendebalderantz. Lehorrean ${days[land].eu} da. Zein egun apuntatzen dute ontzian?`, `Go all the way round the world to the west. On land it is ${days[land].en}. Which day do they write on board?`),
      ctrl: [east ? slide(tx('Viaje hacia el este', 'Ekialderako bidaia', 'Journey east'), 0, 360, 15, deg) : turn, choose(tx('A bordo es…', 'Ontzian… da', 'On board it is…'), [0, 6, 1].map((d) => days[(land + d) % 7]))],
      start: [0, 0],
      key: [360, east ? 2 : 1],
      data: { east, board },
      ok: (v) => v[0] === 360 && v[1] === (east ? 2 : 1),
      tell: (v) => (v[0] < 360 ? tx('Todavía no has dado la vuelta entera.', 'Oraindik ez duzu bira osoa eman.', 'You have not gone all the way round yet.') : east ? tx('Yendo hacia el Sol, los días son más cortos y ves un amanecer de más.', 'Eguzkirantz joanda egunak laburragoak dira eta egunsenti bat gehiago ikusten duzu.', 'Sailing towards the Sun the days are shorter and you see one sunrise more.') : tx('Persiguiendo al Sol, cada día dura un poco más. Al final ves un amanecer de menos.', 'Eguzkiaren atzetik joanda egun bakoitzak pixka bat gehiago irauten du. Azkenean egunsenti bat gutxiago ikusten duzu.', 'Chasing the Sun, each day lasts a little longer. In the end you see one sunrise fewer.')),
      hint: east ? tx('Al revés que Elcano: ¿ves más o menos amaneceres?', 'Elkano ez bezala: egunsenti gehiago ala gutxiago ikusten dituzu?', 'The opposite of Elcano: do you see more sunrises, or fewer?') : tx('360 ÷ 15 = 24 horas: un día entero. ¿De más o de menos?', '360 ÷ 15 = 24 ordu: egun osoa. Gehiago ala gutxiago?', '360 ÷ 15 = 24 hours: a whole day. More or fewer?'),
    };
  },
};
/** Knots made with the wind at `w` degrees from the stern and the sail turned `b`. */
export const knots = (w: number, b: number) => {
  const c = (d: number) => Math.cos((d * Math.PI) / 180),
    push = Math.max(0, c(w - b)) * c(b);
  return Math.round(push * 80) / 10;
};
const bela: Trial = {
  id: 'bela',
  name: tx('La vela y el viento', 'Bela eta haizea', 'The sail and the wind'),
  what: tx('La nao se mueve con velas cuadradas. Girando la verga se aprovecha también el viento que llega de lado.', 'Ontzia bela karratuekin mugitzen da. Bela-haga biratuta alboko haizea ere aprobetxatzen da.', 'The ship moves with square sails. By turning the yard you can also use wind that comes from the side.'),
  levels: (level, r): Task => {
    const w = level === 0 ? 0 : (r() < 0.5 ? -1 : 1) * (level === 1 ? pick(r, [40, 50]) : pick(r, [20, 30, 40])),
      best = knots(w, w / 2),
      yard = slide(tx('Girar la vela', 'Bela biratu', 'Turn the sail'), -50, 50, 5, deg);
    if (level < 2)
      return {
        ask: level ? tx('El viento llega de lado. Busca la posición en la que la nao corre más.', 'Haizea albotik dator. Bilatu ontziak azkarren egiten duen posizioa.', 'The wind comes from the side. Find the position where the ship runs fastest.') : tx('El viento sopla justo desde atrás. ¿Cómo pones la vela para ir lo más rápido posible?', 'Haizeak zuzen atzetik jotzen du. Nola jarriko duzu bela ahalik eta azkarren joateko?', 'The wind blows straight from behind. How do you set the sail to go as fast as possible?'),
        ctrl: [yard],
        start: [w > 0 ? -45 : 45],
        key: [w / 2],
        data: { w },
        ok: (v) => knots(w, v[0]) >= best - 0.15,
        tell: (v) => { const k = num(knots(w, v[0])); return knots(w, v[0]) >= best - 0.15 ? tx(`¡${k.es} nudos! ${level ? 'La vela queda a medio camino entre el viento y el barco.' : 'La vela recibe el viento de lleno.'}`, `${k.eu} korapilo! ${level ? 'Bela haizearen eta ontziaren arteko erdibidean geratzen da.' : 'Belak haizea bete-betean hartzen du.'}`, `${k.en} knots! ${level ? 'The sail sits half way between the wind and the ship.' : 'The sail catches the wind full on.'}`) : tx(`Vamos a ${k.es} nudos. Se puede ir más rápido.`, `${k.eu} korapilotan goaz. Azkarrago joan daiteke.`, `We are doing ${k.en} knots. It can go faster.`); },
        hint: tx('Mueve la vela poco a poco y mira cuándo sube la velocidad.', 'Mugitu bela pixkanaka eta begiratu noiz igotzen den abiadura.', 'Move the sail little by little and watch the speed go up.'),
      };
    const v0 = pick(r, [4, 5, 6]),
      h = pick(r, [10, 12, 20, 24]);
    return {
      ask: tx(`Un nudo es una milla marina por hora. A ${v0} nudos, ¿cuántas millas hacemos en ${h} horas? Y pon la vela en su mejor posición.`, `Korapilo bat itsas milia bat da orduko. ${v0} korapilotan, zenbat milia egingo ditugu ${h} ordutan? Eta jarri bela posiziorik onenean.`, `One knot is one nautical mile an hour. At ${v0} knots, how many miles do we do in ${h} hours? And set the sail at its best.`),
      ctrl: [yard, slide(tx('Millas', 'Miliak', 'Miles'), 0, 150, 2)],
      start: [w > 0 ? -45 : 45, 0],
      key: [w / 2, v0 * h],
      data: { w },
      ok: (v) => knots(w, v[0]) >= best - 0.15 && v[1] === v0 * h,
      tell: (v) => (knots(w, v[0]) < best - 0.15 ? tx('La vela todavía puede dar más.', 'Belak oraindik gehiago eman dezake.', 'The sail can still give more.') : same(`${v0} × ${h} = ${v0 * h}`)),
      hint: tx('Millas = nudos × horas.', 'Miliak = korapiloak × orduak.', 'Miles = knots × hours.'),
    };
  },
};

// ------------------------------------------------------------------ Galileo
export const bigLens = [50, 100, 150],
  smallLens = [5, 10, 25];
const teleskopio: Trial = {
  id: 'teleskopio',
  name: tx('El telescopio', 'Teleskopioa', 'The telescope'),
  what: tx('Dos lentes en un tubo: una grande que junta la luz y una pequeña junto al ojo. Galileo no lo inventó, pero lo mejoró muchísimo.', 'Bi leiar hodi batean: handi bat argia biltzeko eta txiki bat begi ondoan. Galileok ez zuen asmatu, baina asko hobetu zuen.', 'Two lenses in a tube: a big one that gathers light and a small one by the eye. Galileo did not invent it, but he made it far better.'),
  levels: (level, r): Task => {
    const tube = slide(tx('Largo del tubo', 'Hodiaren luzera', 'Length of the tube'), 20, 150, 5, unit('cm'));
    if (level === 0) {
      const F = pick(r, [100, 150]),
        f = pick(r, [5, 10]);
      return {
        ask: tx('La Luna se ve borrosa. Alarga o acorta el tubo hasta que se vea nítida.', 'Ilargia lauso ikusten da. Luzatu edo laburtu hodia garbi ikusi arte.', 'The Moon looks blurred. Make the tube longer or shorter until it is sharp.'),
        ctrl: [tube],
        start: [30],
        key: [F - f],
        data: { F, f },
        ok: (v) => v[0] === F - f,
        tell: (v) => (v[0] === F - f ? tx('¡Montañas y cráteres! La Luna no es una bola lisa, como se creía.', 'Mendiak eta kraterrak! Ilargia ez da bola leun bat, uste zen bezala.', 'Mountains and craters! The Moon is not a smooth ball, as people believed.') : tx('Sigue borrosa.', 'Lauso dago oraindik.', 'It is still blurred.')),
        hint: tx('Ve despacio cuando empiece a verse mejor.', 'Joan astiro hobeto ikusten hasten denean.', 'Go slowly once it starts to look better.'),
      };
    }
    const [F, f] = pick<readonly [number, number]>(r, level === 1 ? [[1, 0], [1, 1], [0, 0]] : [[2, 0], [2, 1], [2, 2]]),
      x = bigLens[F] / smallLens[f];
    const good = (v: number[]) => bigLens[v[0]] / smallLens[v[1]] === x && v[2] === bigLens[v[0]] - smallLens[v[1]];
    return {
      ask: tx(`Aumentos = lente grande ÷ lente pequeña. Monta un telescopio de ${x} aumentos y enfócalo: el tubo mide la grande menos la pequeña.`, `Handipena = leiar handia ÷ leiar txikia. Muntatu ${x} handipeneko teleskopioa eta fokatu: hodiak handia ken txikia neurtzen du.`, `Magnification = big lens ÷ small lens. Build a telescope that magnifies ${x} times and focus it: the tube is the big one minus the small one.`),
      ctrl: [choose(tx('Lente grande', 'Leiar handia', 'Big lens'), bigLens.map((n) => same(`${n} cm`))), choose(tx('Lente pequeña', 'Leiar txikia', 'Small lens'), smallLens.map((n) => same(`${n} cm`))), tube],
      start: [0, 2, 40],
      key: [F, f, bigLens[F] - smallLens[f]],
      data: { x },
      ok: good,
      tell: (v) => { const a = bigLens[v[0]], b = smallLens[v[1]]; return a / b !== x ? tx(`${a} ÷ ${b} = ${a / b} aumentos.`, `${a} ÷ ${b} = ${a / b} handipen.`, `${a} ÷ ${b} = ${a / b} times.`) : v[2] !== a - b ? tx('Las lentes son buenas. Falta enfocar.', 'Leiarrak onak dira. Fokatzea falta da.', 'The lenses are right. Now focus.') : same(`${a} ÷ ${b} = ${x} · ${a} − ${b} = ${a - b} cm`); },
      hint: tx(`¿Qué dos números, al dividirlos, dan ${x}?`, `Zein bi zenbakik ematen dute ${x} zatitzean?`, `Which two numbers give ${x} when you divide them?`),
    };
  },
};
/** The four moons: days to go round once, distance in widths of Jupiter, colour and where each one starts. */
export const moons = [
  { name: 'Io', es: 'Ío', days: 1.77, far: 3, color: '#ffe27a', at: 0.6 },
  { name: 'Europa', es: 'Europa', days: 3.55, far: 4.7, color: '#bfe6ff', at: 2.4 },
  { name: 'Ganymede', es: 'Ganímedes', days: 7.15, far: 7.5, color: '#ffb27a', at: 4.4 },
  { name: 'Callisto', es: 'Calisto', days: 16.69, far: 13.2, color: '#c9b8ff', at: 5.5 },
];
export const moonX = (i: number, night: number) => Math.sin(moons[i].at + (night / moons[i].days) * Math.PI * 2) * moons[i].far;
export const nights = 14;
/** Nights with two moons on each side, all of them clear of the planet. */
export const evenNights = Array.from({ length: nights + 1 }, (_, n) => n).filter((n) => {
  const x = moons.map((_, i) => moonX(i, n));
  return x.filter((v) => v < -0.9).length === 2 && x.filter((v) => v > 0.9).length === 2;
});
const jupiter: Trial = {
  id: 'jupiter',
  name: tx('El cuaderno de Júpiter', 'Jupiterren koadernoa', 'The Jupiter notebook'),
  what: tx('El 7 de enero de 1610 Galileo vio unas lucecitas junto a Júpiter. Volvió a mirar noche tras noche y apuntó dónde estaban.', '1610eko urtarrilaren 7an Galileok argitxo batzuk ikusi zituen Jupiter ondoan. Gauero begiratu zuen berriro eta non zeuden apuntatu zuen.', 'On 7 January 1610 Galileo saw some small lights beside Jupiter. He looked again night after night and wrote down where they were.'),
  levels: (level): Task => {
    const night = slide(tx('Noche', 'Gaua', 'Night'), 0, nights, 1, (v) => tx(`${v + 7} de enero`, `Urtarrilak ${v + 7}`, `${v + 7} January`));
    if (level === 0)
      return {
        ask: tx('Pasa las noches y mira las cuatro luces. ¿Qué son?', 'Pasatu gauak eta begiratu lau argiei. Zer dira?', 'Go through the nights and watch the four lights. What are they?'),
        ctrl: [night, choose(tx('Son…', '… dira', 'They are…'), [tx('Estrellas fijas', 'Izar finkoak', 'Fixed stars'), tx('Lunas de Júpiter', 'Jupiterren ilargiak', 'Moons of Jupiter'), tx('Cometas', 'Kometak', 'Comets')])],
        start: [0, 0],
        key: [6, 1],
        data: { label: 0 },
        ok: (v) => v[1] === 1 && v[0] > 0,
        tell: (v) => (v[1] === 1 ? (v[0] ? tx('Van y vienen, pero nunca se alejan de Júpiter: giran a su alrededor.', 'Joan eta etorri egiten dute, baina ez dira inoiz Jupiterretik urruntzen: haren inguruan biratzen dute.', 'They come and go but never leave Jupiter: they circle around it.') : tx('Con una sola noche no se puede saber. Pasa alguna más.', 'Gau bakar batekin ezin da jakin. Pasatu gehiago.', 'One night is not enough to know. Go through some more.')) : v[1] === 0 ? tx('Las estrellas no cambian de sitio entre ellas de una noche a otra.', 'Izarrek ez dute lekua aldatzen elkarren artean gau batetik bestera.', 'Stars do not change places with each other from one night to the next.') : tx('Un cometa pasa de largo. Estas vuelven.', 'Kometa bat igaro egiten da. Hauek itzuli egiten dira.', 'A comet passes by. These come back.')),
        hint: tx('Mira si se van o si vuelven.', 'Begiratu joaten diren ala itzultzen diren.', 'See whether they go away or come back.'),
      };
    if (level === 1)
      return {
        ask: tx('¿Cuál de las cuatro lunas tarda más en dar la vuelta?', 'Lau ilargietatik zeinek behar du denbora gehien bira emateko?', 'Which of the four moons takes longest to go round?'),
        ctrl: [night, choose(tx('Luna', 'Ilargia', 'Moon'), moons.map((m) => tx(m.es, m.name === 'Ganymede' ? 'Ganimedes' : m.name === 'Callisto' ? 'Kalisto' : m.name, m.name)))],
        start: [0, 0],
        key: [8, 3],
        data: { label: 1 },
        ok: (v) => v[1] === 3,
        tell: (v) => (v[1] === 3 ? tx('Calisto, la más lejana, tarda casi 17 días. Ío, la más cercana, menos de 2.', 'Kalistok, urrunenak, ia 17 egun behar ditu. Iok, gertuenak, 2 baino gutxiago.', 'Callisto, the furthest, takes almost 17 days. Io, the closest, less than 2.') : tx('Esa ya ha dado la vuelta. Busca la que se mueve más despacio.', 'Horrek bira eman du jada. Bilatu motelen mugitzen dena.', 'That one has already gone round. Look for the slowest.')),
        hint: tx('Las que están más lejos van más despacio.', 'Urrunago daudenak motelago doaz.', 'The ones further away move more slowly.'),
      };
    return {
      ask: tx('Busca una noche con dos lunas a cada lado de Júpiter.', 'Bilatu Jupiterren alde bakoitzean bi ilargi dituen gau bat.', 'Find a night with two moons on each side of Jupiter.'),
      ctrl: [night],
      start: [Array.from({ length: nights }, (_, n) => n).find((n) => !evenNights.includes(n)) ?? 0],
      key: [evenNights[0]],
      data: { label: 1 },
      ok: (v) => evenNights.includes(v[0]),
      tell: (v) => { const l = moons.filter((_, i) => moonX(i, v[0]) < -0.9).length, q = moons.filter((_, i) => moonX(i, v[0]) > 0.9).length; return l + q < 4 ? tx(`Se ven ${l} a la izquierda y ${q} a la derecha. Alguna está delante o detrás de Júpiter.`, `${l} ikusten dira ezkerrean eta ${q} eskuinean. Baten bat Jupiterren aurrean edo atzean dago.`, `You can see ${l} on the left and ${q} on the right. One is in front of Jupiter or behind it.`) : tx(`${l} a la izquierda y ${q} a la derecha.`, `${l} ezkerrean eta ${q} eskuinean.`, `${l} on the left and ${q} on the right.`); },
      hint: tx('Pasa las noches de una en una.', 'Pasatu gauak banan-banan.', 'Go through the nights one by one.'),
    };
  },
};
const plano: Trial = {
  id: 'plano',
  name: tx('La rampa de las campanas', 'Kanpaien aldapa', 'The ramp of bells'),
  what: tx('Una bola que rueda va cada vez más rápido. Galileo descubrió la regla escondida en ese movimiento.', 'Biraka doan bola gero eta azkarrago doa. Galileok mugimendu horretan ezkutatutako araua aurkitu zuen.', 'A rolling ball goes faster and faster. Galileo found the rule hidden in that movement.'),
  levels: (level, r): Task => {
    const u = level === 2 ? 2 : 1,
      n = level === 2 ? 3 : 4,
      good = Array.from({ length: n }, (_, i) => u * (i + 1) ** 2),
      from = level === 0 ? 3 : level === 1 ? 1 : 1;
    const names = [tx('Campana 1', '1. kanpaia', 'Bell 1'), tx('Campana 2', '2. kanpaia', 'Bell 2'), tx('Campana 3', '3. kanpaia', 'Bell 3'), tx('Campana 4', '4. kanpaia', 'Bell 4')];
    const free = good.slice(from);
    void r;
    return {
      ask: level === 0 ? tx('Las campanas están a 1, 4 y 9 palmos. ¿Dónde pones la cuarta para que suenen a ritmo?', 'Kanpaiak 1, 4 eta 9 arratara daude. Non jarriko duzu laugarrena erritmoan jotzeko?', 'The bells are at 1, 4 and 9 palms. Where do you put the fourth so that they ring in time?') : level === 1 ? tx('La primera campana está a 1 palmo. Coloca las otras tres para que suenen a ritmo.', 'Lehen kanpaia arra batera dago. Jarri beste hirurak erritmoan jotzeko.', 'The first bell is at 1 palm. Place the other three so that they ring in time.') : tx('Rampa más empinada: la primera campana está a 2 palmos. Coloca las otras dos.', 'Aldapa pikoagoa: lehen kanpaia 2 arratara dago. Jarri beste biak.', 'A steeper ramp: the first bell is at 2 palms. Place the other two.'),
      ctrl: free.map((_, i) => slide(names[from + i], 2, 20, 1, (v) => tx(`${v} palmos`, `${v} arra`, `${v} palms`))),
      start: free.map((_, i) => (level === 0 ? 12 : 3 + (i + 1) * 3)),
      key: free,
      data: { u, n, from },
      go: { label: tx('Soltar la bola', 'Bola askatu', 'Let the ball go'), wait: 5 },
      ok: (v) => free.every((g, i) => v[i] === g),
      tell: (v) => (free.every((g, i) => v[i] === g) ? tx(`¡Tin, tin, tin! Las distancias son ${good.join(', ')}: ${u > 1 ? 'el doble de ' : ''}1×1, 2×2, 3×3…`, `Tin, tin, tin! Distantziak ${good.join(', ')} dira: ${u > 1 ? 'hauen bikoitza: ' : ''}1×1, 2×2, 3×3…`, `Ting, ting, ting! The distances are ${good.join(', ')}: ${u > 1 ? 'twice ' : ''}1×1, 2×2, 3×3…`) : tx('No suenan a ritmo. Escucha cuál llega pronto o tarde.', 'Ez dute erritmoan jotzen. Entzun zein iristen den goiz edo berandu.', 'They do not ring in time. Listen for the one that comes early or late.')),
      hint: u > 1 ? tx('Todo se dobla: 2×1, 2×4…', 'Dena bikoizten da: 2×1, 2×4…', 'Everything doubles: 2×1, 2×4…') : tx('Cada campana está más lejos que la anterior: +3, +5…', 'Kanpai bakoitza aurrekoa baino urrunago dago: +3, +5…', 'Each bell is further from the last one: +3, +5…'),
    };
  },
};

// ------------------------------------------------------------------ Ada
const half = (r: Rng) => [0, 1, 2, 3].flatMap(() => { const a = +(r() < 0.55), b = +(r() < 0.55), c = +(r() < 0.55); return [a, b, c, b, a]; });
const cards = (bits: number[]) => bits.reduce((s, b, i) => s + b * 2 ** i, 0);
export const bitsOf = (n: number, size: number) => Array.from({ length: size }, (_, i) => Math.floor(n / 2 ** i) % 2);
const ehungailu: Trial = {
  id: 'ehungailu',
  name: tx('El telar de tarjetas', 'Txartelen ehungailua', 'The card loom'),
  what: tx('El telar de Jacquard lee tarjetas con agujeros: donde hay agujero, el hilo sube y se ve. Es una máquina que obedece un programa.', 'Jacquarden ehungailuak zulodun txartelak irakurtzen ditu: zuloa dagoen lekuan haria igo eta ikusi egiten da. Programa bati men egiten dion makina da.', 'The Jacquard loom reads cards with holes: where there is a hole, the thread rises and shows. It is a machine that obeys a program.'),
  levels: (level, r): Task => {
    if (level < 2) {
      let p = half(r);
      while (p.reduce((a, b) => a + b, 0) < 7 || p.every((b) => b)) p = half(r);
      const start = level ? p.map((b, i) => (i % 5 < 3 ? b : 0)) : p.map(() => 0);
      if (level && start.every((b, i) => b === p[i])) { p[0] = p[4] = 1; start[0] = 1; start[4] = 0; }
      return {
        ask: level ? tx('La mitad izquierda ya está perforada. Completa la tarjeta para que el dibujo sea simétrico.', 'Ezkerreko erdia zulatuta dago jada. Osatu txartela marrazkia simetrikoa izateko.', 'The left half is already punched. Complete the card so that the pattern is symmetrical.') : tx('Perfora la tarjeta para tejer el dibujo de la muestra.', 'Zulatu txartela erakusgaiaren marrazkia ehuntzeko.', 'Punch the card to weave the pattern of the sample.'),
        ctrl: [{ k: 'grid', label: tx('Tarjeta', 'Txartela', 'Card'), w: 5, h: 4, locked: level ? 3 : 0 }],
        start,
        key: p,
        data: { goal: cards(p), show: level ? 0 : 1 },
        go: { label: tx('Tejer', 'Ehundu', 'Weave'), wait: 3 },
        ok: (v) => v.every((b, i) => b === p[i]),
        tell: (v) => (v.every((b, i) => b === p[i]) ? (level ? tx('¡Simétrico! La derecha es el espejo de la izquierda.', 'Simetrikoa! Eskuina ezkerraren ispilua da.', 'Symmetrical! The right is the mirror of the left.') : tx('¡Igual que la muestra! La misma tarjeta tejería mil telas iguales.', 'Erakusgaia bezalakoa! Txartel berak mila oihal berdin ehunduko lituzke.', 'Just like the sample! The same card could weave a thousand identical cloths.')) : tx(`Hay ${v.filter((b, i) => b !== p[i]).length} casillas cambiadas.`, `${v.filter((b, i) => b !== p[i]).length} lauki aldatuta daude.`, `${v.filter((b, i) => b !== p[i]).length} squares are different.`)),
        hint: level ? tx('Imagina un espejo en la columna del centro.', 'Irudikatu ispilu bat erdiko zutabean.', 'Imagine a mirror on the middle column.') : tx('Ve fila por fila, de arriba abajo.', 'Joan lerroz lerro, goitik behera.', 'Go row by row, from top to bottom.'),
      };
    }
    const n = shuffle(r, [3, 5, 6, 7, 9, 10, 11, 12, 13]).slice(0, 3),
      p = n.flatMap((q) => [8, 4, 2, 1].map((b) => +!!(q & b)));
    return {
      ask: tx(`Los ordenadores cuentan con agujeros: las columnas valen 8, 4, 2 y 1. Escribe ${n[0]}, ${n[1]} y ${n[2]}, uno por fila.`, `Ordenagailuek zuloekin zenbatzen dute: zutabeek 8, 4, 2 eta 1 balio dute. Idatzi ${n[0]}, ${n[1]} eta ${n[2]}, bat lerro bakoitzean.`, `Computers count with holes: the columns are worth 8, 4, 2 and 1. Write ${n[0]}, ${n[1]} and ${n[2]}, one on each row.`),
      ctrl: [{ k: 'grid', label: same('8 · 4 · 2 · 1'), w: 4, h: 3 }],
      start: p.map(() => 0),
      key: p,
      data: { goal: cards(p), show: 0, binary: 1 },
      go: { label: tx('Tejer', 'Ehundu', 'Weave'), wait: 3 },
      ok: (v) => v.every((b, i) => b === p[i]),
      tell: (v) => same(n.map((_, i) => { const row = v.slice(i * 4, i * 4 + 4), on = [8, 4, 2, 1].filter((_, k) => row[k]); return `${on.join(' + ') || 0} = ${on.reduce((a, b) => a + b, 0)}`; }).join('  ·  ')),
      hint: tx('Empieza por el 8: ¿cabe en el número? Luego mira lo que falta.', 'Hasi 8arekin: sartzen da zenbakian? Gero begiratu zer falta den.', 'Start with 8: does it fit in the number? Then see what is left.'),
    };
  },
};
/** One round of the engine for each kind of card. */
export const rounds: ((x: number) => number)[] = [(x) => x + 3, (x) => x * 2, (x) => x * 2 + 1, (x) => (x + 1) * 2];
export const runEngine = (kind: number, from: number, times: number) => { let x = from; for (let i = 0; i < times; i++) x = rounds[kind](x); return x; };
const makina: Trial = {
  id: 'makina',
  name: tx('La Máquina Analítica', 'Makina Analitikoa', 'The Analytical Engine'),
  what: tx('Charles Babbage la diseñó, pero nunca se construyó entera. Ada escribió, paso a paso, cómo haría un cálculo: el primer programa publicado.', 'Charles Babbagek diseinatu zuen, baina ez zen inoiz osorik eraiki. Adak urratsez urrats idatzi zuen kalkulu bat nola egingo zuen: argitaratutako lehen programa.', 'Charles Babbage designed it, but it was never fully built. Ada wrote, step by step, how it would do a calculation: the first published program.'),
  levels: (level, r): Task => {
    const times = slide(tx('Repetir', 'Errepikatu', 'Repeat'), 0, 6, 1, (v) => tx(`${v} ${v === 1 ? 'vez' : 'veces'}`, `${v} aldiz`, `${v} time${v === 1 ? '' : 's'}`)),
      go = { label: tx('Girar la manivela', 'Biradera eragin', 'Turn the crank'), wait: 3.4 };
    const trail = (kind: number, from: number, n: number) => { const l = [from]; for (let i = 0; i < n; i++) l.push(rounds[kind](l[l.length - 1])); return same(l.join(' → ')); };
    if (level < 2) {
      const kind = level,
        from = 1 + Math.floor(r() * 4),
        n = 3 + Math.floor(r() * (level ? 3 : 4)),
        goal = runEngine(kind, from, n);
      return {
        ask: tx(`Empieza en ${from}. La tarjeta dice «${kind ? '× 2' : '+ 3'}». ¿Cuántas veces la repites para llegar a ${goal}?`, `${from}(e)tik hasten da. Txartelak «${kind ? '× 2' : '+ 3'}» dio. Zenbat aldiz errepikatuko duzu ${goal}(e)ra iristeko?`, `Start at ${from}. The card says “${kind ? '× 2' : '+ 3'}”. How many times do you repeat it to reach ${goal}?`),
        ctrl: [times],
        start: [1],
        key: [n],
        data: { kind, from, goal },
        go,
        ok: (v) => v[0] === n,
        tell: (v) => trail(kind, from, v[0]),
        hint: tx('Hazlo a mano, vuelta a vuelta, y cuenta.', 'Egin eskuz, birarik bira, eta zenbatu.', 'Do it by hand, turn by turn, and count.'),
      };
    }
    const kind = 2 + Math.floor(r() * 2),
      from = 1,
      n = 3 + Math.floor(r() * 2),
      goal = runEngine(kind, from, n);
    return {
      ask: tx(`Empieza en 1 y llega a ${goal}. Elige el orden de las tarjetas y cuántas veces se repite el bucle.`, `Hasi 1etik eta iritsi ${goal}(e)ra. Aukeratu txartelen ordena eta begizta zenbat aldiz errepikatzen den.`, `Start at 1 and reach ${goal}. Choose the order of the cards and how many times the loop repeats.`),
      ctrl: [choose(tx('Orden', 'Ordena', 'Order'), [tx('× 2 y luego + 1', '× 2 eta gero + 1', '× 2, then + 1'), tx('+ 1 y luego × 2', '+ 1 eta gero × 2', '+ 1, then × 2')]), times],
      start: [kind === 2 ? 1 : 0, 1],
      key: [kind - 2, n],
      data: { from, goal },
      go,
      ok: (v) => runEngine(v[0] + 2, from, v[1]) === goal,
      tell: (v) => trail(v[0] + 2, from, v[1]),
      hint: tx('El orden cambia el resultado. Prueba uno y mira la lista de números.', 'Ordenak emaitza aldatzen du. Probatu bat eta begiratu zenbakien zerrenda.', 'The order changes the result. Try one and look at the list of numbers.'),
    };
  },
};
/** Notes of the scale of C, from 1. */
export const scale = (n: number) => { const s = [0, 2, 4, 5, 7, 9, 11], k = n - 1; return 261.63 * 2 ** (Math.floor(k / 7) + s[((k % 7) + 7) % 7] / 12); };
export const noteName = (n: number): Text => { const i = (n - 1) % 7, up = n > 7 ? '′' : ''; return tx(['do', 're', 'mi', 'fa', 'sol', 'la', 'si'][i] + up, ['do', 're', 'mi', 'fa', 'sol', 'la', 'si'][i] + up, ['C', 'D', 'E', 'F', 'G', 'A', 'B'][i] + up); };
const musika: Trial = {
  id: 'musika',
  name: tx('Música con números', 'Musika zenbakiekin', 'Music from numbers'),
  what: tx('Ada escribió que, si los sonidos se convertían en números, la máquina podría componer música. ¡Un siglo antes de que existieran los ordenadores!', 'Adak idatzi zuen soinuak zenbaki bihurtuz gero makinak musika konposa zezakeela. Ordenagailuak existitu baino mende bat lehenago!', 'Ada wrote that if sounds were turned into numbers, the engine could compose music. A century before computers existed!'),
  levels: (level, r): Task => {
    const note = slide(tx('Última nota', 'Azken nota', 'Last note'), 1, 14, 1, (v) => { const n = noteName(v); return { es: `${v} · ${n.es}`, eu: `${v} · ${n.eu}`, en: `${v} · ${n.en}` }; }),
      go = { label: tx('Tocar', 'Jo', 'Play'), wait: 3 };
    if (level === 1) {
      const tune = pick(r, [[1, 3, 5, 3], [1, 2, 3, 1], [5, 4, 3, 5]]),
        up = 2 + Math.floor(r() * 4);
      return {
        ask: tx(`La melodía es ${tune.join(' ')}. Súmale el mismo número a todas las notas para que empiece en ${tune[0] + up}.`, `Doinua ${tune.join(' ')} da. Gehitu zenbaki bera nota guztiei ${tune[0] + up}(e)n has dadin.`, `The tune is ${tune.join(' ')}. Add the same number to every note so that it starts on ${tune[0] + up}.`),
        ctrl: [slide(tx('Sumar a todas', 'Guztiei gehitu', 'Add to all'), 0, 7, 1, (v) => `+ ${v}`)],
        start: [0],
        key: [up],
        data: { n: 4, a: tune[0], b: tune[1], c: tune[2], d: tune[3], shift: 1 },
        go,
        ok: (v) => v[0] === up,
        tell: (v) => tx(`${tune.map((n) => n + v[0]).join(' ')}. Es la misma melodía, más aguda: se llama transportar.`, `${tune.map((n) => n + v[0]).join(' ')}. Doinu bera da, zorrotzagoa: garraiatzea deitzen da.`, `${tune.map((n) => n + v[0]).join(' ')}. It is the same tune, only higher: that is called transposing.`),
        hint: tx(`¿Cuánto hay de ${tune[0]} a ${tune[0] + up}?`, `Zenbat dago ${tune[0]}(e)tik ${tune[0] + up}(e)ra?`, `How far is it from ${tune[0]} to ${tune[0] + up}?`),
      };
    }
    const seq = level === 0 ? pick(r, [[1, 3, 5, 7], [2, 4, 6, 8], [1, 4, 7, 10], [8, 6, 4, 2]]) : pick(r, [[1, 2, 4, 7, 11], [1, 2, 3, 5, 8], [1, 1, 2, 3, 5], [13, 12, 10, 7, 3]]),
      last = seq[seq.length - 1],
      fib = level === 2 && seq[2] === seq[0] + seq[1] && seq[3] === seq[1] + seq[2];
    return {
      ask: tx(`La máquina sigue una regla: ${seq.slice(0, -1).join(', ')}… ¿Qué nota viene ahora?`, `Makinak arau bat jarraitzen du: ${seq.slice(0, -1).join(', ')}… Zein nota dator orain?`, `The engine follows a rule: ${seq.slice(0, -1).join(', ')}… Which note comes next?`),
      ctrl: [note],
      start: [last === 1 ? 2 : 1],
      key: [last],
      data: { n: seq.length, a: seq[0], b: seq[1], c: seq[2], d: seq.length > 4 ? seq[3] : 0, shift: 0 },
      go,
      ok: (v) => v[0] === last,
      tell: (v) => (v[0] !== last ? tx('Esa nota se sale de la regla. ¿Lo oyes?', 'Nota hori arautik kanpo dago. Entzuten duzu?', 'That note breaks the rule. Can you hear it?') : level === 0 ? tx(`Cada vez ${seq[1] > seq[0] ? 'suma' : 'resta'} ${Math.abs(seq[1] - seq[0])}.`, `Aldiro ${Math.abs(seq[1] - seq[0])} ${seq[1] > seq[0] ? 'gehitzen' : 'kentzen'} du.`, `Each time it ${seq[1] > seq[0] ? 'adds' : 'takes away'} ${Math.abs(seq[1] - seq[0])}.`) : fib ? tx('Cada nota es la suma de las dos anteriores: es la sucesión de Fibonacci.', 'Nota bakoitza aurreko bien batura da: Fibonacciren segida da.', 'Each note is the sum of the two before it: the Fibonacci sequence.') : tx('Los saltos crecen de uno en uno: 1, 2, 3, 4.', 'Jauziak banaka hazten dira: 1, 2, 3, 4.', 'The jumps grow by one: 1, 2, 3, 4.')),
      hint: tx('Mira cuánto cambia de una nota a la siguiente.', 'Begiratu zenbat aldatzen den nota batetik hurrengora.', 'See how much it changes from one note to the next.'),
    };
  },
};

// ------------------------------------------------------------------ Curie
/** What the instrument read in 1898, in units of 10⁻¹² amperes. */
export const samples = [
  { name: tx('Cobre', 'Kobrea', 'Copper'), read: 0, color: '#c77a45' },
  { name: tx('Uranio', 'Uranioa', 'Uranium'), read: 24, color: '#5b6066' },
  { name: tx('Pechblenda', 'Petxblenda', 'Pitchblende'), read: 83, color: '#1f2024' },
  { name: tx('Calcolita natural', 'Kalkolita naturala', 'Natural chalcolite'), read: 52, color: '#3fa35a' },
  { name: tx('Calcolita fabricada', 'Kalkolita fabrikatua', 'Made chalcolite'), read: 9, color: '#7cc79a' },
];
const elektrometro: Trial = {
  id: 'elektrometro',
  name: tx('La balanza de los rayos', 'Izpien balantza', 'The balance of rays'),
  what: tx('Los rayos hacen que el aire conduzca un poco de electricidad. Marie la equilibraba con pesas colgadas de un cristal de cuarzo.', 'Izpiek aireak elektrizitate pixka bat eroatea eragiten dute. Mariek kuartzozko kristal batetik zintzilikatutako pisuekin orekatzen zuen.', 'The rays make the air carry a little electricity. Marie balanced it with weights hung from a quartz crystal.'),
  levels: (level): Task => {
    const w = slide(tx('Pesas en el cuarzo', 'Pisuak kuartzoan', 'Weights on the quartz'), 0, 100);
    if (level === 0)
      return {
        ask: tx('En la cámara hay uranio. Pon pesas hasta que el punto de luz se quede en el centro de la regla.', 'Ganberan uranioa dago. Jarri pisuak argi-puntua erregelaren erdian geratu arte.', 'There is uranium in the chamber. Add weights until the spot of light rests at the centre of the scale.'),
        ctrl: [w],
        start: [0],
        key: [24],
        data: { s: 1 },
        ok: (v) => Math.abs(v[0] - 24) <= 1,
        tell: (v) => (Math.abs(v[0] - 24) <= 1 ? tx('El uranio marca 24. Con esto ya podemos comparar otras piedras.', 'Uranioak 24 markatzen du. Honekin beste harri batzuk konpara ditzakegu.', 'Uranium reads 24. Now we can compare other stones.') : v[0] < 24 ? tx('Ganan los rayos: faltan pesas.', 'Izpiek irabazten dute: pisuak falta dira.', 'The rays win: more weights are needed.') : tx('Ganan las pesas: te has pasado.', 'Pisuek irabazten dute: pasa zara.', 'The weights win: that is too much.')),
        hint: tx('Añade pesas poco a poco y mira hacia dónde va la luz.', 'Gehitu pisuak pixkanaka eta begiratu argia nora doan.', 'Add weights little by little and watch where the light goes.'),
      };
    if (level === 1)
      return {
        ask: tx('El uranio puro marcaba 24. Prueba las piedras: ¿cuál es mucho más activa que el uranio? Mídela.', 'Uranio puruak 24 markatzen zuen. Probatu harriak: zein da uranioa baino askoz aktiboagoa? Neurtu.', 'Pure uranium read 24. Try the stones: which one is much more active than uranium? Measure it.'),
        ctrl: [choose(tx('En la cámara', 'Ganberan', 'In the chamber'), samples.slice(0, 3).map((s) => s.name)), w],
        start: [0, 0],
        key: [2, 83],
        data: {},
        ok: (v) => v[0] === 2 && Math.abs(v[1] - 83) <= 1,
        tell: (v) => (v[0] === 2 && Math.abs(v[1] - 83) <= 1 ? tx('¡83! La pechblenda es más activa que el uranio que contiene. Tiene que esconder algo desconocido.', '83! Petxblenda barruan duen uranioa baino aktiboagoa da. Zerbait ezezaguna ezkutatu behar du.', '83! Pitchblende is more active than the uranium in it. It must be hiding something unknown.') : v[0] === 0 ? tx('El cobre no emite rayos: el punto no se mueve.', 'Kobreak ez du izpirik igortzen: puntua ez da mugitzen.', 'Copper gives no rays: the spot does not move.') : v[0] === 1 ? tx('Ese es el uranio: 24. Busca una piedra que gane.', 'Hori uranioa da: 24. Bilatu irabazten duen harri bat.', 'That is uranium: 24. Look for a stone that beats it.') : tx('Es esa. Ahora equilibra el punto de luz.', 'Hori da. Orain orekatu argi-puntua.', 'That is the one. Now balance the spot of light.')),
        hint: tx('Cambia de piedra y mira cuál desvía más la luz.', 'Aldatu harria eta begiratu zeinek desbideratzen duen argia gehien.', 'Change the stone and see which one moves the light most.'),
      };
    return {
      ask: tx('Marie fabricó calcolita con los mismos ingredientes que la natural. Mide las dos. ¿Cuánto viene de algo desconocido?', 'Mariek kalkolita egin zuen naturalaren osagai berekin. Neurtu biak. Zenbat dator zerbait ezezagunetik?', 'Marie made chalcolite with the same ingredients as the natural one. Measure both. How much comes from something unknown?'),
      ctrl: [choose(tx('En la cámara', 'Ganberan', 'In the chamber'), samples.slice(3).map((s) => s.name)), w, slide(tx('Parte desconocida', 'Zati ezezaguna', 'Unknown part'), 0, 60)],
      start: [0, 0, 0],
      key: [0, 52, 43],
      data: { from: 3 },
      ok: (v) => v[2] === 43,
      tell: (v) => (v[2] === 43 ? tx('52 − 9 = 43. La natural lleva dentro un elemento que nadie conocía.', '52 − 9 = 43. Naturalak inork ezagutzen ez zuen elementu bat du barruan.', '52 − 9 = 43. The natural one has an element inside that nobody knew.') : tx('Mide la natural, mide la fabricada y resta.', 'Neurtu naturala, neurtu fabrikatua eta kendu.', 'Measure the natural one, measure the made one, and subtract.')),
      hint: tx('Equilibra primero una y apunta el número. Luego la otra.', 'Orekatu lehenik bata eta apuntatu zenbakia. Gero bestea.', 'Balance one first and note the number. Then the other.'),
    };
  },
};
const kristal: Trial = {
  id: 'kristal',
  name: tx('Los calderos', 'Pertzak', 'The cauldrons'),
  what: tx('Marie disolvía y cristalizaba la misma sal una y otra vez, removiendo calderos con una barra casi tan alta como ella.', 'Mariek gatz bera behin eta berriz disolbatu eta kristaltzen zuen, bera bezain altua zen barra batekin pertzak nahasiz.', 'Marie dissolved and crystallised the same salt again and again, stirring cauldrons with a rod almost as tall as she was.'),
  levels: (level, r): Task => {
    if (level === 0)
      return {
        ask: tx('Al enfriarse, unos cristales caen al fondo y queda un líquido arriba. ¿Qué parte guardas para seguir buscando?', 'Hoztean kristal batzuk hondora erortzen dira eta likido bat geratzen da goian. Zein zati gordeko duzu bilatzen jarraitzeko?', 'As it cools, crystals fall to the bottom and a liquid stays on top. Which part do you keep to go on searching?'),
        ctrl: [choose(tx('Guardar', 'Gorde', 'Keep'), [tx('El líquido', 'Likidoa', 'The liquid'), tx('Los cristales', 'Kristalak', 'The crystals')])],
        start: [0],
        key: [1],
        data: { mode: 0 },
        go: { label: tx('Hervir y enfriar', 'Irakin eta hoztu', 'Boil and cool'), wait: 3 },
        ok: (v) => v[0] === 1,
        tell: (v) => (v[0] ? tx('Los cristales marcan más: el radio se va con ellos porque se disuelve peor.', 'Kristalek gehiago markatzen dute: radioa haiekin doa, okerrago disolbatzen delako.', 'The crystals read higher: radium goes with them because it dissolves less.') : tx('El líquido apenas marca. Lo bueno se ha quedado abajo.', 'Likidoak apenas markatzen du. Ona behean geratu da.', 'The liquid hardly reads anything. The good part stayed below.')),
        hint: tx('Compara cuánto brilla cada parte.', 'Konparatu zati bakoitzak zenbat distira egiten duen.', 'Compare how much each part glows.'),
      };
    if (level === 1) {
      const n = 3 + Math.floor(r() * 4),
        goal = 2 ** n;
      return {
        ask: tx(`En nuestro caldero, cada vez que cristalizas la sal queda el doble de activa. Empieza en 1. ¿Cuántas veces hacen falta para llegar a ${goal}?`, `Gure pertzean, kristaltzen duzun bakoitzean gatzak aktibitate bikoitza du. 1etik hasten da. Zenbat aldiz behar dira ${goal}(e)ra iristeko?`, `In our cauldron, each time you crystallise the salt it becomes twice as active. It starts at 1. How many times to reach ${goal}?`),
        ctrl: [slide(tx('Cristalizar', 'Kristaldu', 'Crystallise'), 0, 8, 1, (v) => tx(`${v} ${v === 1 ? 'vez' : 'veces'}`, `${v} aldiz`, `${v} time${v === 1 ? '' : 's'}`))],
        start: [0],
        key: [n],
        data: { mode: 1 },
        go: { label: tx('Hervir y enfriar', 'Irakin eta hoztu', 'Boil and cool'), wait: 3 },
        ok: (v) => v[0] === n,
        tell: (v) => same(Array.from({ length: v[0] + 1 }, (_, i) => 2 ** i).join(' → ')),
        hint: tx('Ve doblando: 1, 2, 4…', 'Joan bikoizten: 1, 2, 4…', 'Keep doubling: 1, 2, 4…'),
      };
    }
    const k = 2 + Math.floor(r() * 6);
    return {
      ask: tx(`Le costó casi cuatro años: de unas 7 toneladas de mineral sacó 0,1 gramos de radio. ¿Cuántas harían falta para ${num(k / 10).es} gramos?`, `Ia lau urte behar izan zituen: 7 tona mineral ingurutik 0,1 gramo radio atera zuen. Zenbat beharko lirateke ${num(k / 10).eu} gramorako?`, `It took her almost four years: about 7 tonnes of ore gave 0.1 grams of radium. How many would be needed for ${num(k / 10).en} grams?`),
      ctrl: [slide(tx('Mineral', 'Minerala', 'Ore'), 0, 70, 7, (v) => tx(`${v} toneladas`, `${v} tona`, `${v} tonnes`))],
      start: [7],
      key: [7 * k],
      data: { mode: 2 },
      go: { label: tx('Echar al caldero', 'Pertzera bota', 'Tip it in'), wait: 3 },
      ok: (v) => v[0] === 7 * k,
      tell: (v) => tx(`${v[0]} ÷ 7 = ${v[0] / 7}, y ${v[0] / 7} × 0,1 = ${num(v[0] / 70).es} g.`, `${v[0]} ÷ 7 = ${v[0] / 7}, eta ${v[0] / 7} × 0,1 = ${num(v[0] / 70).eu} g.`, `${v[0]} ÷ 7 = ${v[0] / 7}, and ${v[0] / 7} × 0.1 = ${num(v[0] / 70).en} g.`),
      hint: tx('¿Cuántas veces cabe 0,1?', 'Zenbat aldiz sartzen da 0,1?', 'How many times does 0.1 fit?'),
    };
  },
};
/** Years for radium to fall to half. */
export const halfLife = 1600;
const gau: Trial = {
  id: 'gau',
  name: tx('La estantería que brilla', 'Distira egiten duen apala', 'The shelf that glows'),
  what: tx('De noche volvían al cobertizo solo para mirar los tubos brillar. El radio se gasta despacísimo: tarda 1600 años en quedar en la mitad.', 'Gauez txabolara itzultzen ziren hodiak distiratzen ikusteko bakarrik. Radioa oso astiro gastatzen da: 1600 urte behar ditu erdira jaisteko.', 'At night they went back to the shed just to watch the tubes glow. Radium fades very slowly: it takes 1600 years to drop to a half.'),
  levels: (level, r): Task => {
    const years = slide(tx('Pasan los años', 'Urteak pasatzen dira', 'Years go by'), 0, 9600, 800, (v) => tx(`${v} años`, `${v} urte`, `${v} years`));
    const n = level === 0 ? 1 : level === 1 ? pick(r, [2, 3]) : pick(r, [3, 4, 5]),
      from = level === 2 ? 2 ** n * pick(r, [2, 3, 5]) : 0,
      left = level === 2 ? from / 2 ** n : 0;
    return {
      ask: level === 0 ? tx('Apaga la luz y adelanta el tiempo hasta que quede la mitad del brillo.', 'Itzali argia eta aurreratu denbora distiraren erdia geratu arte.', 'Turn off the light and move time forward until half of the glow is left.') : level === 1 ? tx(`¿Cuántos años tienen que pasar para que quede 1/${2 ** n} del brillo?`, `Zenbat urte pasatu behar dira distiraren 1/${2 ** n} geratzeko?`, `How many years must go by until 1/${2 ** n} of the glow is left?`) : tx(`Hay ${from} miligramos de radio. ¿Cuándo quedarán ${left}?`, `${from} miligramo radio daude. Noiz geratuko dira ${left}?`, `There are ${from} milligrams of radium. When will there be ${left}?`),
      ctrl: [years],
      start: [0],
      key: [n * halfLife],
      data: { from },
      ok: (v) => v[0] === n * halfLife,
      tell: (v) => { const h = v[0] / halfLife; return Number.isInteger(h) ? (from ? same(Array.from({ length: h + 1 }, (_, i) => num(from / 2 ** i).es).join(' → ')) : tx(`${v[0]} años son ${h} ${h === 1 ? 'mitad' : 'mitades'}: queda ${h ? `1/${2 ** h}` : 'todo'}.`, `${v[0]} urte ${h} erdi dira: ${h ? `1/${2 ** h}` : 'dena'} geratzen da.`, `${v[0]} years make ${h} ${h === 1 ? 'halving' : 'halvings'}: ${h ? `1/${2 ** h}` : 'all of it'} is left.`)) : tx('Estás entre una mitad y la siguiente.', 'Erdi baten eta hurrengoaren artean zaude.', 'You are between one halving and the next.'); },
      hint: tx('Cada 1600 años queda la mitad de lo que había.', '1600 urtero zegoenaren erdia geratzen da.', 'Every 1600 years half of what there was is left.'),
    };
  },
};
export const trials: Record<EraId, [Trial, Trial, Trial]> = {
  ekain: [argi, kolore, zaldi],
  victoria: [astrolabio, eguna, bela],
  galileo: [teleskopio, jupiter, plano],
  ada: [ehungailu, makina, musika],
  curie: [elektrometro, kristal, gau],
};
export const newTask = (era: EraId, i: number, level: 0 | 1 | 2, seed: number): Task => trials[era][i].levels(level, seeded(seed));

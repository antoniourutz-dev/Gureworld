import { pick, seeded, shuffle, tx, type Rng, type Text } from '../../grand/logic/util';

/** What the stand draws while the problem is on the table. `hide` keeps back what would give the answer away. */
export type Picture =
  | { is: 'market'; n: number; price: number; pay?: number; off?: number; hide?: boolean; what: 'sagar' | 'cheese' | 'tomato' | 'honey' | 'jersey' }
  | { is: 'build'; w: number; h: number; d?: number; cut?: number; tri?: boolean; fence?: boolean }
  | { is: 'train'; km?: number; v?: number; w?: number; from?: string; to?: string; cars?: number; perCar?: number; hide?: boolean }
  | { is: 'cake'; parts: number; done: number; kind?: 'cake' | 'tray' | 'eggs'; hide?: boolean }
  | { is: 'data'; bars: (number | null)[] }
  | { is: 'balance'; left: [number, number]; right: [number, number]; x: number }
  | { is: 'two'; sum: number; diff: number };
export interface Problem {
  text: Text;
  answer: number;
  unit: string;
  steps: [Text, Text];
  pic: Picture;
}
export type Level = 0 | 1 | 2;
export const workshopIds = ['azoka', 'obra', 'geltokia', 'gozotegia', 'datuak', 'balantza'] as const;
export type WorkshopId = (typeof workshopIds)[number];
export const workshopNames: Text[] = [
  tx('El mercado', 'Azoka', 'The market'),
  tx('La obra', 'Obra', 'The building site'),
  tx('La estación', 'Geltokia', 'The station'),
  tx('La pastelería', 'Gozotegia', 'The bakery'),
  tx('La sala de datos', 'Datuen gela', 'The data room'),
  tx('La balanza', 'Balantza', 'The scales'),
  tx('La torre de los retos', 'Erronken dorrea', 'The challenge tower'),
];
export const workshopThemes: Text[] = [
  tx('Dinero, precios y descuentos', 'Dirua, prezioak eta beherapenak', 'Money, prices and discounts'),
  tx('Medidas, áreas y volúmenes', 'Neurriak, azalerak eta bolumenak', 'Measures, areas and volumes'),
  tx('Tiempo, distancia y velocidad', 'Denbora, distantzia eta abiadura', 'Time, distance and speed'),
  tx('Fracciones y proporciones', 'Zatikiak eta proportzioak', 'Fractions and proportions'),
  tx('Gráficos, medias y porcentajes', 'Grafikoak, batezbestekoak eta ehunekoak', 'Charts, averages and percentages'),
  tx('Encuentra el número escondido', 'Aurkitu ezkutuko zenbakia', 'Find the hidden number'),
  tx('Problemas de todo. ¿Hasta qué altura llegas?', 'Denetariko problemak. Zer altueraraino iritsiko zara?', 'Problems of every kind. How high can you go?'),
];
const between = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const n1 = (x: number) => String(+x.toFixed(2)).replace('.', ',');
/** Money with its cents, when it has any. */
const eur = (x: number) => (Number.isInteger(+x.toFixed(2)) ? String(+x.toFixed(2)) : x.toFixed(2).replace('.', ','));
/** 20 and 40 end in a vowel when read in Basque. */
const ko = (n: number) => (n % 20 === 0 ? 'ko' : 'eko');
/** The same sentence in the three languages, with numbers written the way each one does. */
const t3 = (es: string, eu: string, en: string): Text => tx(es, eu, en.replace(/(\d),(\d)/g, '$1.$2'));
const clock = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const days = tx('lunes, martes, miércoles, jueves y viernes', 'astelehena, asteartea, asteazkena, osteguna eta ostirala', 'Monday, Tuesday, Wednesday, Thursday and Friday');

type Make = (r: Rng) => Problem;
const book: Record<WorkshopId, [Make[], Make[], Make[]]> = {
  azoka: [
    [
      (r) => {
        const n = between(r, 3, 9), p = between(r, 2, 6), s = n * p;
        return { text: t3(`Compras ${n} manzanas gigantes a ${p} € cada una. ¿Cuánto pagas?`, `${n} sagar erraldoi erosi dituzu. Bakoitza ${p} € da. Zenbat ordainduko duzu?`, `You buy ${n} giant apples at €${p} each. How much do you pay?`), answer: s, unit: '€', steps: [t3('Cada manzana cuesta lo mismo: multiplica.', 'Sagar guztiek berdin balio dute: biderkatu.', 'Every apple costs the same: multiply.'), t3(`${n} × ${p} = ${s} €`, `${n} × ${p} = ${s} €`, `${n} × ${p} = €${s}`)], pic: { is: 'market', n, price: p, what: 'sagar' } };
      },
      (r) => {
        const a = between(r, 4, 9), b = between(r, 2, 7), pay = 20, s = pay - a - b;
        return { text: t3(`El queso vale ${a} € y la miel ${b} €. Pagas con un billete de 20 €. ¿Cuánto te devuelven?`, `Gazta ${a} € da eta eztia ${b} €. 20 €-ko billete batekin ordaindu duzu. Zenbat itzuliko dizute?`, `The cheese costs €${a} and the honey €${b}. You pay with a €20 note. How much change do you get?`), answer: s, unit: '€', steps: [t3(`Primero suma lo que cuesta todo: ${a} + ${b} = ${a + b}.`, `Lehenengo, batu denaren prezioa: ${a} + ${b} = ${a + b}.`, `First add up the prices: ${a} + ${b} = ${a + b}.`), t3(`Luego resta: 20 − ${a + b} = ${s} €`, `Gero, kendu: 20 − ${a + b} = ${s} €`, `Then subtract: 20 − ${a + b} = €${s}`)], pic: { is: 'market', n: 2, price: a + b, pay, what: 'cheese', hide: true } };
      },
    ],
    [
      (r) => {
        const n = between(r, 3, 8), p = between(r, 1, 4) + 0.5, s = n * p;
        return { text: t3(`Un kilo de tomates vale ${eur(p)} €. ¿Cuánto cuestan ${n} kilos?`, `Tomate kiloa ${eur(p)} € da. Zenbat balio dute ${n} kilok?`, `A kilo of tomatoes costs €${eur(p)}. How much do ${n} kilos cost?`), answer: s, unit: '€', steps: [t3(`Haz dos partes: ${n} × ${p - 0.5} y ${n} × 0,5.`, `Egin bi zatitan: ${n} × ${p - 0.5} eta ${n} × 0,5.`, `Do it in two parts: ${n} × ${p - 0.5} and ${n} × 0,5.`), t3(`${n * (p - 0.5)} + ${eur(n / 2)} = ${eur(s)} €`, `${n * (p - 0.5)} + ${eur(n / 2)} = ${eur(s)} €`, `${n * (p - 0.5)} + ${eur(n / 2)} = €${eur(s)}`)], pic: { is: 'market', n, price: p, what: 'tomato' } };
      },
      (r) => {
        const u = between(r, 4, 9), a = between(r, 2, 4), b = a + between(r, 2, 5);
        return { text: t3(`${a} botes de miel cuestan ${a * u} €. ¿Cuánto cuestan ${b} botes?`, `${a} ezti-potek ${a * u} € balio dute. Zenbat balio dute ${b} potek?`, `${a} jars of honey cost €${a * u}. How much do ${b} jars cost?`), answer: b * u, unit: '€', steps: [t3(`Busca lo que vale un bote: ${a * u} ÷ ${a} = ${u} €.`, `Bilatu pote baten prezioa: ${a * u} ÷ ${a} = ${u} €.`, `Find the price of one jar: ${a * u} ÷ ${a} = €${u}.`), t3(`Ahora ${b} botes: ${b} × ${u} = ${b * u} €`, `Orain, ${b} pote: ${b} × ${u} = ${b * u} €`, `Now ${b} jars: ${b} × ${u} = €${b * u}`)], pic: { is: 'market', n: b, price: u, what: 'honey', hide: true } };
      },
    ],
    [
      (r) => {
        const p = between(r, 2, 9) * 20, o = pick(r, [10, 15, 20, 25, 30, 40, 50]), s = p * (1 - o / 100);
        return { text: t3(`Un jersey de ${p} € tiene un ${o} % de descuento. ¿Cuánto pagas?`, `Jertse baten prezioa ${p} € da, eta % ${o}${ko(o)} beherapena du. Zenbat ordainduko duzu?`, `A €${p} jumper has ${o}% off. How much do you pay?`), answer: s, unit: '€', steps: [t3(`Si te quitan el ${o} %, pagas el ${100 - o} %.`, `% ${o} kentzen badizute, % ${100 - o} ordainduko duzu.`, `If ${o}% is taken off, you pay ${100 - o}%.`), t3(`${p} × ${n1((100 - o) / 100)} = ${eur(s)} €`, `${p} × ${n1((100 - o) / 100)} = ${eur(s)} €`, `${p} × ${n1((100 - o) / 100)} = €${eur(s)}`)], pic: { is: 'market', n: 1, price: p, off: o, what: 'jersey' } };
      },
      (r) => {
        const o = pick(r, [10, 20, 25, 50]), p = between(r, 2, 9) * 20, s = p * (1 - o / 100);
        return { text: t3(`Con un ${o} % de descuento, un jersey te cuesta ${eur(s)} €. ¿Cuánto valía antes?`, `% ${o}${ko(o)} beherapenarekin, jertse batek ${eur(s)} € balio du. Zenbat balio zuen lehen?`, `With ${o}% off, a jumper costs you €${eur(s)}. How much was it before?`), answer: p, unit: '€', steps: [t3(`Lo que pagas es el ${100 - o} % del precio de antes.`, `Ordaintzen duzuna lehengo prezioaren % ${100 - o} da.`, `What you pay is ${100 - o}% of the old price.`), t3(`${eur(s)} ÷ ${n1((100 - o) / 100)} = ${p} €`, `${eur(s)} ÷ ${n1((100 - o) / 100)} = ${p} €`, `${eur(s)} ÷ ${n1((100 - o) / 100)} = €${p}`)], pic: { is: 'market', n: 1, price: s, off: o, what: 'jersey' } };
      },
    ],
  ],
  obra: [
    [
      (r) => {
        const w = between(r, 3, 9), h = between(r, 2, 6), s = w * h;
        return { text: t3(`Una pared tiene ${w} baldosas de ancho y ${h} de alto. ¿Cuántas baldosas hacen falta?`, `Horma batek ${w} lauza ditu zabaleran eta ${h} altueran. Zenbat lauza behar dira?`, `A wall is ${w} tiles wide and ${h} tiles high. How many tiles are needed?`), answer: s, unit: '', steps: [t3(`Son ${h} filas iguales de ${w}.`, `${h} ilara berdin dira, ${w} lauzakoak.`, `There are ${h} equal rows of ${w}.`), t3(`${h} × ${w} = ${s}`, `${h} × ${w} = ${s}`, `${h} × ${w} = ${s}`)], pic: { is: 'build', w, h } };
      },
      (r) => {
        const w = between(r, 5, 9), h = between(r, 2, 5), s = 2 * (w + h);
        return { text: t3(`Quieres poner una valla alrededor de una huerta de ${w} m por ${h} m. ¿Cuántos metros de valla necesitas?`, `Hesi bat jarri nahi duzu ${w} m × ${h} m-ko baratze baten inguruan. Zenbat metro hesi behar dituzu?`, `You want a fence round a garden that is ${w} m by ${h} m. How many metres of fence do you need?`), answer: s, unit: 'm', steps: [t3('Suma dos veces el largo y dos veces el ancho.', 'Batu bi aldiz luzera eta bi aldiz zabalera.', 'Add the length twice and the width twice.'), t3(`${w} + ${h} + ${w} + ${h} = ${s} m`, `${w} + ${h} + ${w} + ${h} = ${s} m`, `${w} + ${h} + ${w} + ${h} = ${s} m`)], pic: { is: 'build', w, h, fence: true } };
      },
    ],
    [
      (r) => {
        const w = between(r, 5, 9), h = between(r, 3, 6), c = between(r, 1, 2) * 2, s = w * h - c;
        return { text: t3(`Hay que pintar una pared de ${w} m por ${h} m. La puerta ocupa ${c} m² y no se pinta. ¿Cuántos m² se pintan?`, `${w} m × ${h} m-ko horma bat margotu behar da. Ateak ${c} m² hartzen ditu eta ez da margotzen. Zenbat m² margotu behar dira?`, `A wall of ${w} m by ${h} m must be painted. The door takes up ${c} m² and is not painted. How many m² are painted?`), answer: s, unit: 'm²', steps: [t3(`La pared entera: ${w} × ${h} = ${w * h} m².`, `Horma osoa: ${w} × ${h} = ${w * h} m².`, `The whole wall: ${w} × ${h} = ${w * h} m².`), t3(`Quita la puerta: ${w * h} − ${c} = ${s} m²`, `Kendu atea: ${w * h} − ${c} = ${s} m²`, `Take away the door: ${w * h} − ${c} = ${s} m²`)], pic: { is: 'build', w, h, cut: c } };
      },
      (r) => {
        const w = between(r, 2, 4) * 2, h = between(r, 3, 7), s = (w * h) / 2;
        return { text: t3(`Una vela con forma de triángulo tiene ${w} m de base y ${h} m de altura. ¿Cuántos m² de tela lleva?`, `Triangelu formako bela batek ${w} m-ko oinarria eta ${h} m-ko altuera ditu. Zenbat m² oihal ditu?`, `A triangular sail has a base of ${w} m and a height of ${h} m. How many m² of cloth does it use?`), answer: s, unit: 'm²', steps: [t3('Un triángulo es la mitad de un rectángulo.', 'Triangelu bat laukizuzen baten erdia da.', 'A triangle is half a rectangle.'), t3(`${w} × ${h} ÷ 2 = ${s} m²`, `${w} × ${h} ÷ 2 = ${s} m²`, `${w} × ${h} ÷ 2 = ${s} m²`)], pic: { is: 'build', w, h, tri: true } };
      },
    ],
    [
      (r) => {
        const w = between(r, 3, 7), h = between(r, 2, 4), d = between(r, 2, 5), s = w * h * d;
        return { text: t3(`Un depósito mide ${w} m de largo, ${d} m de ancho y ${h} m de alto. ¿Cuántos m³ de agua caben?`, `Ur-biltegi batek ${w} m-ko luzera, ${d} m-ko zabalera eta ${h} m-ko altuera ditu. Zenbat m³ ur sartzen dira?`, `A tank is ${w} m long, ${d} m wide and ${h} m high. How many m³ of water does it hold?`), answer: s, unit: 'm³', steps: [t3(`Una capa de 1 m de alto tiene ${w} × ${d} = ${w * d} m³.`, `1 m-ko altuerako geruza batek ${w} × ${d} = ${w * d} m³ ditu.`, `A layer 1 m high holds ${w} × ${d} = ${w * d} m³.`), t3(`Hay ${h} capas: ${w * d} × ${h} = ${s} m³`, `${h} geruza daude: ${w * d} × ${h} = ${s} m³`, `There are ${h} layers: ${w * d} × ${h} = ${s} m³`)], pic: { is: 'build', w, h, d } };
      },
      (r) => {
        const k = between(r, 1, 3), [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), m = c > 10 ? 1 : k;
        return { text: t3(`El pie de una escalera está a ${a * m} m de la pared y su punta toca a ${b * m} m de altura. ¿Cuánto mide la escalera?`, `Eskailera baten oina hormatik ${a * m} m-ra dago eta punta ${b * m} m-ko altueran. Zenbat neurtzen du eskailerak?`, `The foot of a ladder is ${a * m} m from the wall and its tip is ${b * m} m up. How long is the ladder?`), answer: c * m, unit: 'm', steps: [t3(`Es un triángulo rectángulo: ${a * m}² + ${b * m}² = ${(a * m) ** 2 + (b * m) ** 2}.`, `Triangelu angeluzuzena da: ${a * m}² + ${b * m}² = ${(a * m) ** 2 + (b * m) ** 2}.`, `It is a right triangle: ${a * m}² + ${b * m}² = ${(a * m) ** 2 + (b * m) ** 2}.`), t3(`La raíz cuadrada de ${(c * m) ** 2} es ${c * m} m`, `${(c * m) ** 2} zenbakiaren erro karratua: ${c * m} m`, `The square root of ${(c * m) ** 2} is ${c * m} m`)], pic: { is: 'build', w: a * m, h: b * m, tri: true } };
      },
    ],
  ],
  geltokia: [
    [
      (r) => {
        const a = between(r, 8, 18) * 60 + between(r, 1, 4) * 5, s = between(r, 3, 6) * 5, e = a + s;
        return { text: t3(`El tren sale a las ${clock(a)} y llega a las ${clock(e)}. ¿Cuántos minutos dura el viaje?`, `Trenaren irteera: ${clock(a)}. Iritsiera: ${clock(e)}. Zenbat minutu irauten du bidaiak?`, `The train leaves at ${clock(a)} and arrives at ${clock(e)}. How many minutes does the trip take?`), answer: s, unit: 'min', steps: [t3('Es la misma hora: resta los minutos.', 'Ordu bera da: kendu minutuak.', 'It is the same hour: subtract the minutes.'), t3(`${e % 60} − ${a % 60} = ${s} min`, `${e % 60} − ${a % 60} = ${s} min`, `${e % 60} − ${a % 60} = ${s} min`)], pic: { is: 'train', from: clock(a), to: clock(e) } };
      },
      (r) => {
        const c = between(r, 3, 6), p = between(r, 2, 6) * 10, s = c * p;
        return { text: t3(`Un tren lleva ${c} vagones con ${p} personas en cada uno. ¿Cuántas personas viajan?`, `Tren batek ${c} bagoi ditu, eta bagoi bakoitzean ${p} pertsona daude. Zenbat pertsonak bidaiatzen dute?`, `A train has ${c} carriages with ${p} people in each. How many people are travelling?`), answer: s, unit: '', steps: [t3('Todos los vagones llevan lo mismo: multiplica.', 'Bagoi guztiek jende bera daramate: biderkatu.', 'Every carriage carries the same: multiply.'), t3(`${c} × ${p} = ${s}`, `${c} × ${p} = ${s}`, `${c} × ${p} = ${s}`)], pic: { is: 'train', cars: c, perCar: p } };
      },
    ],
    [
      (r) => {
        const v = between(r, 4, 12) * 10, h = between(r, 2, 5), s = v * h;
        return { text: t3(`Un tren va a ${v} km/h durante ${h} horas. ¿Cuántos kilómetros recorre?`, `Tren bat ${v} km/h-ra doa ${h} orduz. Zenbat kilometro egiten ditu?`, `A train travels at ${v} km/h for ${h} hours. How many kilometres does it cover?`), answer: s, unit: 'km', steps: [t3(`Cada hora avanza ${v} km.`, `Orduro ${v} km egiten ditu.`, `Every hour it covers ${v} km.`), t3(`${v} × ${h} = ${s} km`, `${v} × ${h} = ${s} km`, `${v} × ${h} = ${s} km`)], pic: { is: 'train', v, km: s, hide: true } };
      },
      (r) => {
        const a = between(r, 8, 17) * 60 + between(r, 7, 11) * 5, s = between(r, 13, 22) * 5, e = a + s, up = 60 - (a % 60);
        return { text: t3(`Sales a las ${clock(a)} y llegas a las ${clock(e)}. ¿Cuántos minutos has viajado?`, `Irteera: ${clock(a)}. Iritsiera: ${clock(e)}. Zenbat minutuz bidaiatu duzu?`, `You leave at ${clock(a)} and arrive at ${clock(e)}. How many minutes did you travel?`), answer: s, unit: 'min', steps: [t3(`Hasta la hora en punto faltan ${up} minutos.`, `Ordu punturaino ${up} minutu falta dira.`, `It is ${up} minutes to the next full hour.`), t3(`Después pasan ${s - up} más: ${up} + ${s - up} = ${s} min`, `Gero beste ${s - up} pasatzen dira: ${up} + ${s - up} = ${s} min`, `Then ${s - up} more go by: ${up} + ${s - up} = ${s} min`)], pic: { is: 'train', from: clock(a), to: clock(e) } };
      },
    ],
    [
      (r) => {
        const v = pick(r, [60, 80, 90, 120]), q = between(r, 3, 9), km = (v * q) / 4, s = q * 15;
        if (km % 1) return book.geltokia[2][0](r);
        return { text: t3(`Un tren recorre ${km} km a ${v} km/h. ¿Cuántos minutos tarda?`, `Tren batek ${km} km egiten ditu ${v} km/h-ra. Zenbat minutu behar ditu?`, `A train covers ${km} km at ${v} km/h. How many minutes does it take?`), answer: s, unit: 'min', steps: [t3(`Tiempo = distancia ÷ velocidad: ${km} ÷ ${v} = ${n1(km / v)} horas.`, `Denbora = distantzia ÷ abiadura: ${km} ÷ ${v} = ${n1(km / v)} ordu.`, `Time = distance ÷ speed: ${km} ÷ ${v} = ${n1(km / v)} hours.`), t3(`${n1(km / v)} × 60 = ${s} min`, `${n1(km / v)} × 60 = ${s} min`, `${n1(km / v)} × 60 = ${s} min`)], pic: { is: 'train', v, km } };
      },
      (r) => {
        const v = between(r, 5, 9) * 10, w = between(r, 5, 9) * 10, h = between(r, 2, 4), km = (v + w) * h;
        return { text: t3(`Dos trenes están a ${km} km y salen a la vez, uno hacia el otro, a ${v} y a ${w} km/h. ¿En cuántas horas se cruzan?`, `Bi tren ${km} km-ra daude elkarrengandik. Batera irten dira, bata bestearengana: ${v} eta ${w} km/h-ra. Zenbat ordutan gurutzatuko dira?`, `Two trains are ${km} km apart and set off at once towards each other, at ${v} and ${w} km/h. In how many hours do they meet?`), answer: h, unit: 'h', steps: [t3(`Cada hora se acercan ${v} + ${w} = ${v + w} km.`, `Orduro ${v} + ${w} = ${v + w} km hurbiltzen dira.`, `Every hour they get ${v} + ${w} = ${v + w} km closer.`), t3(`${km} ÷ ${v + w} = ${h} h`, `${km} ÷ ${v + w} = ${h} h`, `${km} ÷ ${v + w} = ${h} h`)], pic: { is: 'train', v, w, km } };
      },
    ],
  ],
  gozotegia: [
    [
      (r) => {
        const p = pick(r, [6, 8, 10, 12]), e = between(r, 2, p / 2), s = p - e;
        return { text: t3(`Una tarta tiene ${p} trozos y os coméis ${e}. ¿Cuántos trozos quedan?`, `Tarta batek ${p} zati ditu, eta ${e} jan dituzue. Zenbat zati geratzen dira?`, `A cake has ${p} slices and you eat ${e}. How many slices are left?`), answer: s, unit: '', steps: [t3('Quita los que ya no están.', 'Kendu jada ez daudenak.', 'Take away the ones that are gone.'), t3(`${p} − ${e} = ${s}`, `${p} − ${e} = ${s}`, `${p} − ${e} = ${s}`)], pic: { is: 'cake', parts: p, done: e } };
      },
      (r) => {
        const k = between(r, 2, 4), e = between(r, 2, 4), s = k * e;
        return { text: t3(`Una receta para 4 personas lleva ${e} huevos. ¿Cuántos huevos hacen falta para ${4 * k} personas?`, `4 lagunentzako errezeta batek ${e} arrautza behar ditu. Zenbat arrautza behar dira ${4 * k} lagunentzat?`, `A recipe for 4 people takes ${e} eggs. How many eggs are needed for ${4 * k} people?`), answer: s, unit: '', steps: [t3(`${4 * k} personas son ${k} veces 4.`, `${4 * k} lagun, 4 bider ${k} dira.`, `${4 * k} people is ${k} times 4.`), t3(`${k} × ${e} = ${s}`, `${k} × ${e} = ${s}`, `${k} × ${e} = ${s}`)], pic: { is: 'cake', parts: e, done: 0, kind: 'eggs' } };
      },
    ],
    [
      (r) => {
        const d = pick(r, [3, 4, 5, 6]), n = between(r, 2, d - 1), u = between(r, 2, Math.floor(24 / d)), T = d * u, s = n * u;
        return { text: t3(`En la bandeja hay ${T} galletas y se venden ${n}/${d}. ¿Cuántas galletas se han vendido?`, `Erretiluan ${T} galleta daude, eta ${n}/${d} saldu dira. Zenbat galleta saldu dira?`, `There are ${T} biscuits on the tray and ${n}/${d} are sold. How many biscuits have been sold?`), answer: s, unit: '', steps: [t3(`Una parte de ${d} son ${T} ÷ ${d} = ${u}.`, `1/${d} hau da: ${T} ÷ ${d} = ${u}.`, `One part out of ${d} is ${T} ÷ ${d} = ${u}.`), t3(`${n} partes: ${n} × ${u} = ${s}`, `${n}/${d}: ${n} × ${u} = ${s}`, `${n} parts: ${n} × ${u} = ${s}`)], pic: { is: 'cake', parts: T, done: s, kind: 'tray', hide: true } };
      },
      (r) => {
        const [a, b] = pick(r, [[2, 3], [3, 4], [2, 4], [3, 6]]), u = between(r, 1, 2), T = 12 * u, s = T / a + T / b;
        return { text: t3(`De ${T} pasteles, se vende 1/${a} del total inicial por la mañana y 1/${b} de ese mismo total por la tarde. ¿Cuántos se han vendido en total?`, `${T} pasteletik, hasierako kopuruaren 1/${a} saldu da goizean eta hasierako kopuruaren 1/${b} arratsaldean. Guztira, zenbat saldu dira?`, `Out of ${T} cakes, 1/${a} of the original batch is sold in the morning and 1/${b} of that same batch in the afternoon. How many have been sold in all?`), answer: s, unit: '', steps: [t3(`Por la mañana ${T} ÷ ${a} = ${T / a}, y por la tarde ${T} ÷ ${b} = ${T / b}.`, `Goizean ${T} ÷ ${a} = ${T / a}, eta arratsaldean ${T} ÷ ${b} = ${T / b}.`, `In the morning ${T} ÷ ${a} = ${T / a}, and in the afternoon ${T} ÷ ${b} = ${T / b}.`), t3(`${T / a} + ${T / b} = ${s}`, `${T / a} + ${T / b} = ${s}`, `${T / a} + ${T / b} = ${s}`)], pic: { is: 'cake', parts: T, done: s, kind: 'tray', hide: true } };
      },
    ],
    [
      (r) => {
        const g = between(r, 5, 12) * 10, a = pick(r, [4, 5, 6]), b = a + between(r, 1, 4), s = g * b;
        return { text: t3(`Para ${a} personas hacen falta ${g * a} g de harina. ¿Cuántos gramos para ${b}?`, `${a} lagunentzat ${g * a} g irin behar dira. Zenbat gramo ${b} lagunentzat?`, `For ${a} people you need ${g * a} g of flour. How many grams for ${b}?`), answer: s, unit: 'g', steps: [t3(`Para una persona: ${g * a} ÷ ${a} = ${g} g.`, `Lagun batentzat: ${g * a} ÷ ${a} = ${g} g.`, `For one person: ${g * a} ÷ ${a} = ${g} g.`), t3(`${g} × ${b} = ${s} g`, `${g} × ${b} = ${s} g`, `${g} × ${b} = ${s} g`)], pic: { is: 'cake', parts: b, done: 0 } };
      },
      (r) => {
        const d = pick(r, [3, 4, 5]), n = between(r, 1, d - 1), u = between(r, 2, 5), T = d * u, left = (d - n) * u;
        return { text: t3(`Se han vendido ${n}/${d} de los bollos y quedan ${left}. ¿Cuántos había al empezar?`, `Opilen ${n}/${d} saldu dira, eta ${left} geratzen dira. Zenbat zeuden hasieran?`, `${n}/${d} of the buns have been sold and ${left} are left. How many were there at the start?`), answer: T, unit: '', steps: [t3(`Quedan ${d - n} partes de ${d}. Cada parte: ${left} ÷ ${d - n} = ${u}.`, `${d - n}/${d} geratzen da. Zati bakoitza: ${left} ÷ ${d - n} = ${u}.`, `${d - n} parts out of ${d} are left. Each part: ${left} ÷ ${d - n} = ${u}.`), t3(`Eran ${d} partes: ${d} × ${u} = ${T}`, `Guztira ${d} zati ziren: ${d} × ${u} = ${T}`, `There were ${d} parts: ${d} × ${u} = ${T}`)], pic: { is: 'cake', parts: left, done: 0, kind: 'tray' } };
      },
    ],
  ],
  datuak: [
    [
      (r) => {
        const b = shuffle(r, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5), hi = Math.max(...b), lo = Math.min(...b);
        return { text: t3(`El gráfico cuenta los libros leídos cada día (${days.es}). ¿Cuántos hay de diferencia entre el día que más y el que menos?`, `Grafikoak egunero irakurritako liburuak erakusten ditu (${days.eu}). Zenbateko aldea dago gehien eta gutxien irakurri den egunen artean?`, `The chart counts the books read each day (${days.en}). What is the difference between the highest day and the lowest?`), answer: hi - lo, unit: '', steps: [t3(`La barra más alta marca ${hi} y la más baja ${lo}.`, `Barra altuena ${hi} da eta baxuena ${lo}.`, `The tallest bar shows ${hi} and the shortest ${lo}.`), t3(`${hi} − ${lo} = ${hi - lo}`, `${hi} − ${lo} = ${hi - lo}`, `${hi} − ${lo} = ${hi - lo}`)], pic: { is: 'data', bars: b } };
      },
      (r) => {
        const b = Array.from({ length: 5 }, () => between(r, 1, 9)), s = b.reduce((a, c) => a + c, 0);
        return { text: t3('El gráfico cuenta los goles de cinco partidos. ¿Cuántos goles hubo en total?', 'Grafikoak bost partidatako golak erakusten ditu. Zenbat gol izan ziren guztira?', 'The chart counts the goals in five matches. How many goals were there in all?'), answer: s, unit: '', steps: [t3('Suma las cinco barras. Busca parejas que den 10.', 'Batu bost barrak. Bilatu 10 ematen duten bikoteak.', 'Add the five bars. Look for pairs that make 10.'), t3(`${b.join(' + ')} = ${s}`, `${b.join(' + ')} = ${s}`, `${b.join(' + ')} = ${s}`)], pic: { is: 'data', bars: b } };
      },
    ],
    [
      (r) => {
        const m = between(r, 4, 7), d = shuffle(r, [-3, -1, 0, 1, 3]), b = d.map((x) => m + x);
        return { text: t3('El gráfico marca los grados de cinco días. ¿Cuál es la temperatura media?', 'Grafikoak bost egunetako graduak erakusten ditu. Zein da batez besteko tenperatura?', 'The chart shows the degrees on five days. What is the average temperature?'), answer: m, unit: '°', steps: [t3(`Suma los cinco: ${b.join(' + ')} = ${m * 5}.`, `Batu bostak: ${b.join(' + ')} = ${m * 5}.`, `Add the five: ${b.join(' + ')} = ${m * 5}.`), t3(`Reparte entre 5: ${m * 5} ÷ 5 = ${m}°`, `Zatitu 5ekin: ${m * 5} ÷ 5 = ${m}°`, `Share by 5: ${m * 5} ÷ 5 = ${m}°`)], pic: { is: 'data', bars: b } };
      },
      (r) => {
        const b = shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5), o = [...b].sort((x, y) => x - y);
        return { text: t3('Ordena las barras de menor a mayor. ¿Qué número queda en el centro (la mediana)?', 'Ordenatu barrak txikitik handira. Zein zenbaki geratzen da erdian (mediana)?', 'Sort the bars from lowest to highest. Which number is in the middle (the median)?'), answer: o[2], unit: '', steps: [t3(`Ordenadas: ${o.join(', ')}.`, `Ordenatuta: ${o.join(', ')}.`, `Sorted: ${o.join(' · ')}.`), t3(`En el centro está el ${o[2]}`, `Erdian ${o[2]} dago`, `In the middle there is ${o[2]}`)], pic: { is: 'data', bars: b } };
      },
    ],
    [
      (r) => {
        const m = between(r, 4, 7), b = [m + 2, m - 2, m + 1, m - 1], last = m * 5 - b.reduce((a, c) => a + c, 0);
        return { text: t3(`La media de los cinco días es ${m}. ¿Cuánto vale la barra que falta?`, `Bost egunen batezbestekoa ${m} da. Zenbat balio du falta den barrak?`, `The average of the five days is ${m}. What is the missing bar worth?`), answer: last, unit: '', steps: [t3(`Los cinco juntos tienen que sumar ${m} × 5 = ${m * 5}.`, `Bosten batura ${m} × 5 = ${m * 5} izan behar da.`, `The five together must add up to ${m} × 5 = ${m * 5}.`), t3(`${m * 5} − ${m * 5 - last} = ${last}`, `${m * 5} − ${m * 5 - last} = ${last}`, `${m * 5} − ${m * 5 - last} = ${last}`)], pic: { is: 'data', bars: [...b, null] } };
      },
      (r) => {
        const first = pick(r, [2, 4, 5, 6, 8]), rest = 20 - first, cut = between(r, 2, Math.min(5,rest-9)), b = [first, cut, 5, 3, rest - cut - 8];
        return { text: t3('¿Qué porcentaje del total es la primera barra?', 'Zer ehuneko da lehen barra, guztira kontuan hartuta?', 'What percentage of the total is the first bar?'), answer: first * 5, unit: '%', steps: [t3('Suma todo: el total es 20.', 'Batu dena: guztira 20 dira.', 'Add it all: the total is 20.'), t3(`${first} ÷ 20 × 100 = ${first * 5} %`, `${first} ÷ 20 × 100 = % ${first * 5}`, `${first} ÷ 20 × 100 = ${first * 5}%`)], pic: { is: 'data', bars: b } };
      },
    ],
  ],
  balantza: [
    [
      (r) => {
        const x = between(r, 2, 9), a = between(r, 2, 9);
        return { text: t3(`La balanza está en equilibrio: x + ${a} = ${x + a}. ¿Cuánto pesa la caja?`, `Balantza orekan dago: x + ${a} = ${x + a}. Zenbat pisatzen du kutxak?`, `The scales are level: x + ${a} = ${x + a}. How much does the box weigh?`), answer: x, unit: 'kg', steps: [t3(`Quita ${a} kg de los dos platos: sigue en equilibrio.`, `Kendu ${a} kg bi plateretatik: orekan jarraitzen du.`, `Take ${a} kg off both pans: they stay level.`), t3(`x = ${x + a} − ${a} = ${x}`, `x = ${x + a} − ${a} = ${x}`, `x = ${x + a} − ${a} = ${x}`)], pic: { is: 'balance', left: [1, a], right: [0, x + a], x } };
      },
      (r) => {
        const x = between(r, 2, 9), k = between(r, 2, 4);
        return { text: t3(`${k} cajas iguales pesan ${k * x} kg. ¿Cuánto pesa cada una?`, `${k} kutxa berdinek ${k * x} kg pisatzen dituzte. Zenbat pisatzen du bakoitzak?`, `${k} identical boxes weigh ${k * x} kg. How much does each one weigh?`), answer: x, unit: 'kg', steps: [t3(`Reparte ${k * x} entre ${k}.`, `Banatu ${k * x} ${k} zatitan.`, `Share ${k * x} between ${k}.`), t3(`${k * x} ÷ ${k} = ${x} kg`, `${k * x} ÷ ${k} = ${x} kg`, `${k * x} ÷ ${k} = ${x} kg`)], pic: { is: 'balance', left: [k, 0], right: [0, k * x], x } };
      },
    ],
    [
      (r) => {
        const x = between(r, 2, 8), k = between(r, 2, 4), a = between(r, 1, 9);
        return { text: t3(`La balanza está en equilibrio: ${k}x + ${a} = ${k * x + a}. ¿Cuánto vale x?`, `Balantza orekan dago: ${k}x + ${a} = ${k * x + a}. Zenbat balio du x-k?`, `The scales are level: ${k}x + ${a} = ${k * x + a}. What is x?`), answer: x, unit: '', steps: [t3(`Quita ${a} de cada lado: ${k}x = ${k * x}.`, `Kendu ${a} alde bakoitzetik: ${k}x = ${k * x}.`, `Take ${a} from each side: ${k}x = ${k * x}.`), t3(`Divide entre ${k}: x = ${x}`, `Zatitu ${k} zenbakiarekin: x = ${x}`, `Divide by ${k}: x = ${x}`)], pic: { is: 'balance', left: [k, a], right: [0, k * x + a], x } };
      },
      (r) => {
        const x = between(r, 5, 20), a = between(r, 2, 9);
        return { text: t3(`Pienso un número, lo multiplico por 2 y le quito ${a}. Me da ${2 * x - a}. ¿Qué número pensé?`, `Zenbaki bat pentsatu, bider 2 egin eta ${a} kendu dut. ${2 * x - a} atera zait. Zein zenbaki pentsatu nuen?`, `I think of a number, double it and take away ${a}. I get ${2 * x - a}. What was my number?`), answer: x, unit: '', steps: [t3(`Ve hacia atrás: ${2 * x - a} + ${a} = ${2 * x}.`, `Joan atzera: ${2 * x - a} + ${a} = ${2 * x}.`, `Work backwards: ${2 * x - a} + ${a} = ${2 * x}.`), t3(`La mitad: ${2 * x} ÷ 2 = ${x}`, `Erdia: ${2 * x} ÷ 2 = ${x}`, `Half of it: ${2 * x} ÷ 2 = ${x}`)], pic: { is: 'balance', left: [2, 0], right: [0, 2 * x], x } };
      },
    ],
    [
      (r) => {
        const x = between(r, 2, 6), c = between(r, 1, 2), k = c + between(r, 1, 2), a = between(r, 1, 5), d = (k - c) * x + a;
        const kx = k === 1 ? 'x' : k + 'x', cx = c === 1 ? 'x' : c + 'x', m = k - c, mx = m === 1 ? 'x' : m + 'x';
        return { text: t3(`Hay cajas en los dos platos: ${kx} + ${a} = ${cx} + ${d}. ¿Cuánto vale x?`, `Bi plateretan daude kutxak: ${kx} + ${a} = ${cx} + ${d}. Zenbat balio du x-k?`, `There are boxes on both pans: ${kx} + ${a} = ${cx} + ${d}. What is x?`), answer: x, unit: '', steps: [t3(`Quita ${cx} de cada lado: ${mx} + ${a} = ${d}.`, `Kendu ${cx} alde bakoitzetik: ${mx} + ${a} = ${d}.`, `Take ${cx} from each side: ${mx} + ${a} = ${d}.`), t3(`${mx} = ${d - a}, así que x = ${x}`, `${mx} = ${d - a}; beraz, x = ${x}`, `${mx} = ${d - a}; so x = ${x}`)], pic: { is: 'balance', left: [k, a], right: [c, d], x } };
      },
      (r) => {
        const a = between(r, 6, 20), b = between(r, 2, a - 2);
        return { text: t3(`Dos números suman ${a + b} y se diferencian en ${a - b}. ¿Cuál es el mayor?`, `Bi zenbakiren batura ${a + b} da, eta kendura ${a - b}. Zein da handiena?`, `Two numbers add up to ${a + b} and differ by ${a - b}. What is the bigger one?`), answer: a, unit: '', steps: [t3(`Suma y diferencia juntas dan dos veces el mayor: ${a + b} + ${a - b} = ${2 * a}.`, `Batura gehi kendura, handienaren bikoitza da: ${a + b} + ${a - b} = ${2 * a}.`, `Sum plus difference is twice the bigger one: ${a + b} + ${a - b} = ${2 * a}.`), t3(`${2 * a} ÷ 2 = ${a}`, `${2 * a} ÷ 2 = ${a}`, `${2 * a} ÷ 2 = ${a}`)], pic: { is: 'two', sum: a + b, diff: a - b } };
      },
    ],
  ],
};
/** Keep the values with the question, also on the tower where the 3D stand is out of sight. */
const tidy = (p: Problem): Problem => {
  const values = p.pic.is==='data' ? p.pic.bars.map(x=>x??'?').join(' · ') : '';
  return { ...p, answer: +p.answer.toFixed(2), text:values ?
    tx(p.text.es+'  '+values,p.text.eu+'  '+values,p.text.en+'  '+values) : p.text };
};
export const seriesLength = 5;
/** Five problems of one stand and level, never the same twice in a row. */
export function series(id: WorkshopId, level: Level, seed: number): Problem[] {
  const r = seeded(seed),
    makes = book[id][level],
    out: Problem[] = [];
  for (let i = 0; out.length < seriesLength && i < 60; i++) {
    const p = tidy(makes[i % makes.length](r));
    if (!out.some((o) => o.text.es === p.text.es && o.answer === p.answer && JSON.stringify(o.pic) === JSON.stringify(p.pic))) out.push(p);
  }
  return out;
}
/** The tower mixes every stand and gets harder as it grows. */
export function towerProblem(floor: number, seed: number): Problem & { from: WorkshopId } {
  const r = seeded(seed + floor * 977),
    from = workshopIds[(floor + (seed % 6)) % 6],
    level = (floor < 6 ? 0 : floor < 14 ? 1 : 2) as Level;
  return { ...tidy(pick(r, book[from][level])(r)), from };
}
/** Two points at the first try, one at the second. */
export const starsFor = (points: number) => (points >= 9 ? 3 : points >= 7 ? 2 : points >= 5 ? 1 : 0);
/** Reads "3,5" and "3.5". */
export const readNumber = (s: string) => (/^\d+([.,]\d{1,2})?$/.test(s) ? parseFloat(s.replace(',', '.')) : NaN);

/** Centre each row independently and give the second row its own raised shelf. */
export function marketSlot(n:number, index:number):[number,number,number] {
  const row = Math.floor(index / 5);
  const count = Math.min(5,n-5*row);
  return [((index%5)-(count-1)/2)*.74, 1.06+row*.58, .38-.8*row];
}
export function passengerTrain(cars:number) {
  return { wagons:cars, scale:Math.min(1,4.7/(.95+cars*.9)), centre:cars*.45 };
}
export function clockHands(time:string) {
  const [h,m] = time.split(':').map(Number);
  return {minute:-Math.PI*m/30,hour:-Math.PI*((h%12)+m/60)/6};
}

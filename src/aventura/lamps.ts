import { jauziHops, type JauziWorld } from '../grand/logic/jauzi';
import { pick, shuffle, tx, type Rng, type Text } from '../grand/logic/util';
import { seaBanks } from './seas';
import { travelBanks } from './travels';
import { toyBanks } from '../parkea/bank';
import { toys, type ToyId } from '../parkea/plan';
import { pastBanks } from '../denbora/bank';

/** One lamp is one thing the pupil has learnt. It dims when some days go by and shines again when it is remembered. */
export const ideas = ['eroale', 'zati', 'errota', 'watt', 'goiztiri'] as const;
export type Idea = (typeof ideas)[number];
/** Learnt flying and driving through Haizealde. */
export const travels = ['norabide', 'denbora', 'prezio', 'zama', 'sumendi', 'izen'] as const;
export type Travel = (typeof travels)[number];
/** Learnt with the boat and the helicopter. */
export const seas = ['mapa', 'itsaso', 'altuera', 'laguntza', 'zatiki', 'bela'] as const;
export type Sea = (typeof seas)[number];
/** Learnt by using the machines of the playground. */
export { toys };
/** Learnt in the past, with the people who found it out. */
export const pasts = ['mende', 'pigmentu', 'latitude', 'orbita', 'programa', 'erradio', 'arkua', 'truke', 'harresi'] as const;
export type Past = (typeof pasts)[number];
export type LampId = Idea | Travel | Sea | ToyId | Past | JauziWorld;
export type Subject = JauziWorld;
export interface Ask {
  text: Text;
  options: Text[];
  right: number;
  /** After the first slip. Never the answer. */
  hint: Text;
  /** After the second slip: how to get there, one step at a time. */
  steps: Text[];
  sound?: number[];
  voice?: 'eu-ES' | 'en-GB' | 'fr-FR';
}
export const lampNames: Record<LampId, Text> = {
  eroale: tx('Materiales conductores', 'Material eroaleak', 'Conductors'),
  zati: tx('Partes de un cable', 'Kable baten zatiak', 'Parts of a cable'),
  errota: tx('La energía del agua', 'Uraren energia', 'Energy from water'),
  watt: tx('Repartir la potencia', 'Potentzia banatu', 'Sharing power'),
  goiztiri: tx('Palabras que despiertan', 'Esnatzen diren hitzak', 'Words that wake up'),
  norabide: tx('Rumbos', 'Norabideak', 'Headings'),
  denbora: tx('Distancia y tiempo', 'Distantzia eta denbora', 'Distance and time'),
  prezio: tx('Precios y cambio', 'Prezioak eta bueltak', 'Prices and change'),
  zama: tx('Cajas y cargas', 'Kaxak eta zamak', 'Boxes and loads'),
  sumendi: tx('Volcanes', 'Sumendiak', 'Volcanoes'),
  izen: tx('Palabras que se unen', 'Elkartzen diren hitzak', 'Words that join'),
  mapa: tx('Coordenadas', 'Koordenatuak', 'Coordinates'),
  itsaso: tx('El mar', 'Itsasoa', 'The sea'),
  altuera: tx('Alturas y bajo cero', 'Altuerak eta zero azpitik', 'Heights and below zero'),
  laguntza: tx('Primeros auxilios', 'Lehen laguntza', 'First aid'),
  zatiki: tx('Fracciones', 'Zatikiak', 'Fractions'),
  bela: tx('Navegar a vela', 'Belaz nabigatu', 'Sailing'),
  kulunka: tx('El péndulo', 'Pendulua', 'The pendulum'),
  palanka: tx('La palanca', 'Palanka', 'The lever'),
  ponpa: tx('Litros y veces', 'Litroak eta aldiak', 'Litres and times'),
  sagar: tx('Repartir en partes iguales', 'Zati berdinetan banatu', 'Sharing equally'),
  mende: tx('Siglos y años', 'Mendeak eta urteak', 'Centuries and years'),
  pigmentu: tx('La Prehistoria', 'Historiaurrea', 'Prehistory'),
  latitude: tx('La vuelta al mundo', 'Munduari bira', 'Round the world'),
  orbita: tx('Galileo y el cielo', 'Galileo eta zerua', 'Galileo and the sky'),
  programa: tx('Programar', 'Programatu', 'Programming'),
  erradio: tx('Marie Curie y los átomos', 'Marie Curie eta atomoak', 'Marie Curie and atoms'),
  arkua: tx('Los ingenieros de Roma', 'Erromako ingeniariak', 'The engineers of Rome'),
  truke: tx('1492: dos mundos', '1492: bi mundu', '1492: two worlds'),
  harresi: tx('La Gran Muralla', 'Harresi Handia', 'The Great Wall'),
  ku: tx('Matemáticas', 'Matematika', 'Maths'),
  doinu: tx('Música', 'Musika', 'Music'),
  bira: tx('Euskera', 'Euskara', 'Basque'),
  zientzia: tx('Ciencia', 'Zientzia', 'Science'),
  natura: tx('Naturaleza', 'Natura', 'Nature'),
  historia: tx('Historia', 'Historia', 'History'),
  arte: tx('Arte', 'Artea', 'Art'),
  english: tx('Inglés', 'Ingelesa', 'English'),
  french: tx('Francés', 'Frantsesa', 'French'),
};
export const subjectOf = (id: LampId): Subject => ({ mende: 'historia', pigmentu: 'historia', latitude: 'historia', arkua: 'historia', truke: 'historia', harresi: 'ku', orbita: 'zientzia', programa: 'ku', erradio: 'zientzia', eroale: 'zientzia', errota: 'zientzia', sumendi: 'zientzia', zati: 'ku', watt: 'ku', norabide: 'ku', denbora: 'ku', prezio: 'ku', zama: 'ku', goiztiri: 'bira', izen: 'bira', mapa: 'ku', altuera: 'ku', zatiki: 'ku', itsaso: 'natura', laguntza: 'zientzia', bela: 'zientzia', kulunka: 'zientzia', palanka: 'zientzia', ponpa: 'ku', sagar: 'ku' } as Partial<Record<LampId, Subject>>)[id] ?? (id as Subject);

export const same = (s: string | number) => tx(String(s), String(s), String(s));
/** Decimal comma, except in English. */
export const num = (n: number): Text => {
  const s = String(Math.round(n * 100) / 100);
  return tx(s.replace('.', ','), s.replace('.', ','), s);
};
const unit = (n: number, u: string): Text => ({ es: num(n).es + ' ' + u, eu: num(n).eu + ' ' + u, en: num(n).en + ' ' + u });
export function make(r: Rng, text: Text, good: Text, bad: Text[], hint: Text, steps: Text[]): Ask {
  const options = shuffle(r, [good, ...bad.slice(0, 2)]);
  return { text, options, right: options.indexOf(good), hint, steps };
}
const metals = [tx('una moneda de cobre', 'kobrezko txanpon bat', 'a copper coin'), tx('una llave de hierro', 'burdinazko giltza bat', 'an iron key'), tx('papel de aluminio', 'aluminio-papera', 'aluminium foil'), tx('una cuchara de acero', 'altzairuzko koilara bat', 'a steel spoon')];
const others = [tx('un corcho', 'kortxo bat', 'a cork'), tx('una goma de borrar', 'borragoma bat', 'a rubber'), tx('un vaso de cristal', 'kristalezko edalontzi bat', 'a glass cup'), tx('un palo seco', 'makila lehor bat', 'a dry stick'), tx('un peine de plástico', 'plastikozko orrazi bat', 'a plastic comb')];
const metalWhy = tx('Los metales dejan pasar la electricidad. La madera seca, el plástico, la goma y el cristal no.', 'Metalek elektrizitatea pasatzen uzten dute. Egur lehorrak, plastikoak, gomak eta kristalak ez.', 'Metals let electricity through. Dry wood, plastic, rubber and glass do not.');
const same2 = (l: Text[], r: Rng) => shuffle(r, l).slice(0, 2);
const banks: Record<Idea, ((r: Rng) => Ask)[][]> = {
  eroale: [
    [
      (r) => make(r, tx('¿Con qué se encendería la bombilla?', 'Zerekin piztuko litzateke bonbilla?', 'What would light the bulb?'), pick(r, metals), same2(others, r), tx('Piensa de qué está hecho cada objeto.', 'Pentsatu zerez egina dagoen gauza bakoitza.', 'Think what each thing is made of.'), [metalWhy]),
      (r) => make(r, tx('¿Qué NO deja pasar la electricidad?', 'Zerk EZ du elektrizitatea pasatzen uzten?', 'What does NOT let electricity through?'), pick(r, others), same2(metals, r), tx('Busca el que no es de metal.', 'Bilatu metalezkoa ez dena.', 'Look for the one that is not metal.'), [metalWhy]),
    ],
    [
      (r) => make(r, tx('¿Por qué el cable va forrado de plástico?', 'Zergatik dago kablea plastikoz estalita?', 'Why is the cable covered in plastic?'), tx('Para que la corriente no salga', 'Korrontea ez ateratzeko', 'So the current cannot get out'), [tx('Para que pese menos', 'Arinagoa izateko', 'To make it lighter'), tx('Para que vaya más rápido', 'Azkarrago joateko', 'To make it go faster')], tx('El plástico, ¿conduce o aísla?', 'Plastikoak eroan ala isolatu egiten du?', 'Does plastic conduct or insulate?'), [tx('Dentro hay cobre: conduce.', 'Barruan kobrea dago: eroalea da.', 'Inside there is copper: it conducts.'), tx('Fuera hay plástico: aísla y te protege.', 'Kanpoan plastikoa dago: isolatu eta babestu egiten zaitu.', 'Outside there is plastic: it insulates and protects you.')]),
      (r) => make(r, tx('El circuito está abierto. ¿Qué hace la bombilla?', 'Zirkuitua irekita dago. Zer egiten du bonbillak?', 'The circuit is open. What does the bulb do?'), tx('No se enciende', 'Ez da pizten', 'It stays off'), [tx('Brilla la mitad', 'Erdia argitzen du', 'It shines at half'), tx('Brilla más', 'Gehiago argitzen du', 'It shines more')], tx('La corriente necesita un camino de ida y vuelta.', 'Korronteak joan-etorriko bidea behar du.', 'The current needs a way there and back.'), [tx('Abierto quiere decir que el camino está cortado.', 'Irekita esan nahi du bidea etenda dagoela.', 'Open means the path is cut.'), tx('Sin camino completo no pasa corriente.', 'Bide osorik gabe ez da korronterik pasatzen.', 'Without a full path no current flows.')]),
    ],
    [
      (r) => make(r, tx('Tres bombillas en fila, en serie. Se funde una. ¿Qué pasa?', 'Hiru bonbilla ilaran, seriean. Bat erre egiten da. Zer gertatzen da?', 'Three bulbs in series. One blows. What happens?'), tx('Se apagan todas', 'Denak itzaltzen dira', 'They all go out'), [tx('Se apaga solo esa', 'Hori bakarrik itzaltzen da', 'Only that one goes out'), tx('Las otras brillan más', 'Besteek gehiago argitzen dute', 'The others shine more')], tx('En serie solo hay un camino para la corriente.', 'Seriean korronteak bide bakarra du.', 'In series there is only one path.'), [tx('La bombilla fundida corta ese único camino.', 'Erretako bonbillak bide bakar hori eteten du.', 'The blown bulb cuts that only path.'), tx('Por eso en casa se conectan en paralelo.', 'Horregatik etxean paraleloan konektatzen dira.', 'That is why homes are wired in parallel.')]),
      (r) => make(r, tx('¿Qué partículas se mueven por el cobre?', 'Zer partikula mugitzen dira kobrean?', 'Which particles move through copper?'), tx('Los electrones', 'Elektroiak', 'Electrons'), [tx('Los protones', 'Protoiak', 'Protons'), tx('Las moléculas de aire', 'Airearen molekulak', 'Air molecules')], tx('Son las que están en la parte de fuera del átomo.', 'Atomoaren kanpoaldean daudenak dira.', 'They are the ones on the outside of the atom.'), [tx('En los metales, algunos electrones están sueltos.', 'Metaletan, elektroi batzuk aske daude.', 'In metals some electrons are free.'), tx('Cuando se mueven juntos, eso es la corriente.', 'Elkarrekin mugitzen direnean, hori da korrontea.', 'When they move together, that is the current.')]),
    ],
  ],
  zati: [
    [
      (r) => { const a = 3 + Math.floor(r() * 4), b = [1, 3, 5][Math.floor(r() * 3)], c = 20; return make(r, tx(`Faltan ${c} m de cable. Pones uno de ${a} m y otro de ${a + b} m. ¿Cuánto falta?`, `${c} m kable falta dira. ${a} m-ko bat eta ${a + b} m-ko bat jarri dituzu. Zenbat falta da?`, `${c} m of cable are missing. You lay ${a} m and ${a + b} m. How much is left?`), unit(c - 2 * a - b, 'm'), [unit(2 * a + b, 'm'), unit(c - 2 * a - b + 1, 'm')], tx('Primero junta lo que ya has puesto.', 'Lehenik, batu jarri duzuna.', 'First add what you have laid.'), [same(`${a} + ${a + b} = ${2 * a + b}`), same(`${c} − ${2 * a + b} = ${c - 2 * a - b} m`)]); },
    ],
    [
      (r) => { const d = pick(r, [3, 4, 5]), k = 4 + Math.floor(r() * 6), w = d * k; return make(r, tx(`El cable mide ${w} m y se ha roto 1/${d}. ¿Cuántos metros?`, `Kableak ${w} m ditu eta 1/${d} hautsi da. Zenbat metro?`, `The cable is ${w} m long and 1/${d} is broken. How many metres?`), unit(k, 'm'), [unit(w - k, 'm'), unit(k + 2, 'm')], tx(`1/${d} es una de ${d} partes iguales.`, `1/${d} da ${d} zati berdinetako bat.`, `1/${d} is one of ${d} equal parts.`), [same(`${w} ÷ ${d} = ${k} m`)]); },
      (r) => make(r, same('1/2 + 1/4 = ?'), same('3/4'), [same('2/6'), same('1/6')], tx('¿Cuántos cuartos hay en un medio?', 'Zenbat laurden daude erdi batean?', 'How many quarters are in a half?'), [same('1/2 = 2/4'), same('2/4 + 1/4 = 3/4')]),
    ],
    [
      (r) => { const [a, b, s, t1, t2] = pick(r, [[3, 6, '1/2', '2/6', '1/6'], [2, 3, '5/6', '3/6', '2/6'], [4, 6, '5/12', '3/12', '2/12']] as const); return make(r, same(`1/${a} + 1/${b} = ?`), same(s), [same(`2/${a + b}`), same(`1/${a + b}`)], tx('Busca un denominador común.', 'Bilatu izendatzaile komuna.', 'Find a common denominator.'), [same(`1/${a} = ${t1}`), same(`1/${b} = ${t2}`), same(`${t1} + ${t2} = ${s}`)]); },
      (r) => { const k = 3 + Math.floor(r() * 5), w = 8 * k; return make(r, tx(`Ya hay 5/8 de los ${w} m de cable. ¿Cuántos metros faltan?`, `${w} m kabletik 5/8 jarrita daude. Zenbat metro falta dira?`, `5/8 of the ${w} m of cable is laid. How many metres are left?`), unit(3 * k, 'm'), [unit(5 * k, 'm'), unit(k, 'm')], tx('¿Qué fracción falta?', 'Zer zatiki falta da?', 'What fraction is left?'), [same('8/8 − 5/8 = 3/8'), same(`${w} ÷ 8 = ${k}`), same(`3 × ${k} = ${3 * k} m`)]); },
    ],
  ],
  errota: [
    [
      (r) => make(r, tx('¿Qué mueve la rueda del molino?', 'Zerk mugitzen du errotaren gurpila?', 'What moves the mill wheel?'), tx('El agua que cae', 'Erortzen den urak', 'The falling water'), [tx('El cable', 'Kableak', 'The cable'), tx('La bombilla', 'Bonbillak', 'The bulb')], tx('¿Qué hay antes: movimiento o luz?', 'Zer dago lehenago: mugimendua ala argia?', 'What comes first, movement or light?'), [tx('El agua empuja, la rueda gira y la dinamo hace electricidad.', 'Urak bultzatu, gurpilak biratu eta dinamoak elektrizitatea egiten du.', 'Water pushes, the wheel turns and the dynamo makes electricity.')]),
      (r) => { const k = 2 + Math.floor(r() * 3); return make(r, tx(`Con 100 litros por segundo salen 1 kW. ¿Y con ${k * 100}?`, `Segundoko 100 litrorekin 1 kW ateratzen da. Eta ${k * 100}ekin?`, `100 litres a second give 1 kW. What about ${k * 100}?`), unit(k, 'kW'), [unit(k * 10, 'kW'), unit(1, 'kW')], tx('El doble de agua da el doble de energía.', 'Ur bikoitzak energia bikoitza ematen du.', 'Twice the water gives twice the energy.'), [same(`${k * 100} ÷ 100 = ${k}`), unit(k, 'kW')]); },
    ],
    [
      (r) => make(r, tx('El agua cae desde el doble de altura. ¿Cuánta energía da?', 'Ura altuera bikoitzetik erortzen da. Zenbat energia ematen du?', 'The water falls from twice the height. How much energy?'), tx('El doble', 'Bikoitza', 'Twice as much'), [tx('La misma', 'Berdina', 'The same'), tx('La mitad', 'Erdia', 'Half')], tx('Imagina la misma piedra desde más alto.', 'Imajinatu harri bera gorago dagoen leku batetik.', 'Picture the same stone from higher up.'), [tx('Energía del agua = cantidad × altura.', 'Uraren energia = kantitatea × altuera.', 'Energy of water = amount × height.'), tx('Si una se dobla, el resultado se dobla.', 'Bat bikoizten bada, emaitza bikoiztu egiten da.', 'Double one and the result doubles.')]),
      (r) => { const g = pick(r, [4, 6, 8, 10]); return make(r, tx(`Cada 100 litros dan 2 kW. ¿Cuántos litros para ${g} kW?`, `100 litro bakoitzak 2 kW ematen ditu. Zenbat litro ${g} kW-rako?`, `Every 100 litres give 2 kW. How many litres for ${g} kW?`), unit(g * 50, 'L'), [unit(g * 100, 'L'), unit(g * 200, 'L')], tx('¿Cuántas veces cabe el 2?', 'Zenbat aldiz sartzen da 2a?', 'How many times does 2 fit?'), [same(`${g} ÷ 2 = ${g / 2}`), same(`${g / 2} × 100 = ${g * 50} L`)]); },
    ],
    [
      (r) => { const g = pick(r, [4, 8, 12]); return make(r, tx(`En el cable se pierde 1/5. Quieres que lleguen ${g} kW. ¿Cuántos produces?`, `Kablean 1/5 galtzen da. ${g} kW iristea nahi duzu. Zenbat sortu behar duzu?`, `1/5 is lost in the cable. You want ${g} kW to arrive. How many do you make?`), unit(g / 0.8, 'kW'), [unit(g * 1.2, 'kW'), unit(g + 0.2, 'kW')], tx('Lo que llega son 4/5 de lo que produces.', 'Iristen dena sortutakoaren 4/5 da.', 'What arrives is 4/5 of what you make.'), [same(`${g} ÷ 4 = ${g / 4}  (1/5)`), { es: `${num(g / 4).es} × 5 = ${num(g / 0.8).es} kW`, eu: `${num(g / 4).eu} × 5 = ${num(g / 0.8).eu} kW`, en: `${num(g / 4).en} × 5 = ${num(g / 0.8).en} kW` }]); },
      (r) => make(r, tx('¿En qué orden cambia la energía en el molino?', 'Zer ordenatan aldatzen da energia errotan?', 'In which order does energy change in the mill?'), tx('Altura → movimiento → electricidad', 'Altuera → mugimendua → elektrizitatea', 'Height → movement → electricity'), [tx('Electricidad → altura → movimiento', 'Elektrizitatea → altuera → mugimendua', 'Electricity → height → movement'), tx('Movimiento → altura → electricidad', 'Mugimendua → altuera → elektrizitatea', 'Movement → height → electricity')], tx('Empieza por el agua antes de caer.', 'Hasi urarekin, erori aurretik.', 'Start with the water before it falls.'), [tx('Arriba, el agua tiene energía potencial.', 'Goian, urak energia potentziala du.', 'Up high, water has potential energy.'), tx('Al caer es cinética, y la dinamo la hace eléctrica.', 'Erortzean zinetikoa da, eta dinamoak elektriko bihurtzen du.', 'Falling it is kinetic, and the dynamo makes it electric.')]),
    ],
  ],
  watt: [
    [
      (r) => { const [a, b] = pick(r, [[3, 1], [2, 1], [2, 2]]), t = 5; return make(r, tx(`Hay ${t} kW. El horno gasta ${a} y la escuela ${b}. ¿Cuánto sobra?`, `${t} kW daude. Labeak ${a} gastatzen du eta eskolak ${b}. Zenbat soberan?`, `There are ${t} kW. The oven takes ${a} and the school ${b}. How much is left?`), unit(t - a - b, 'kW'), [unit(a + b, 'kW'), unit(t, 'kW')], tx('Suma lo que se gasta.', 'Batu gastatzen dena.', 'Add up what is used.'), [same(`${a} + ${b} = ${a + b}`), same(`${t} − ${a + b} = ${t - a - b} kW`)]); },
    ],
    [
      (r) => { const a = pick(r, [2.5, 3.5, 1.5]), b = pick(r, [1.25, 0.75]); const s = a + b; return make(r, { es: `${num(a).es} kW + ${num(b).es} kW = ?`, eu: `${num(a).eu} kW + ${num(b).eu} kW = ?`, en: `${num(a).en} kW + ${num(b).en} kW = ?` }, unit(s, 'kW'), [unit(s + 1, 'kW'), unit(s - 0.45, 'kW')], tx('Pon la coma debajo de la coma.', 'Jarri koma komaren azpian.', 'Line up the decimal points.'), [{ es: `${num(a).es}0 + ${num(b).es}`, eu: `${num(a).eu}0 + ${num(b).eu}`, en: `${num(a).en}0 + ${num(b).en}` }, unit(s, 'kW')]); },
      (r) => { const n = pick(r, [10, 20, 30]); return make(r, tx(`${n} bombillas LED de 10 W. ¿Cuántos vatios en total?`, `10 W-ko ${n} LED bonbilla. Zenbat watt guztira?`, `${n} LED bulbs of 10 W. How many watts in total?`), unit(n * 10, 'W'), [unit(n + 10, 'W'), unit(n * 100, 'W')], tx('Todas gastan lo mismo: multiplica.', 'Denek berdin gastatzen dute: biderkatu.', 'They all use the same: multiply.'), [same(`${n} × 10 = ${n * 10} W`)]); },
    ],
    [
      (r) => { const p = pick(r, [2, 3]), h = pick(r, [4, 5, 6]); return make(r, tx(`Un horno de ${p} kW funciona ${h} horas. ¿Cuánta energía gasta?`, `${p} kW-ko labe batek ${h} orduz dihardu. Zenbat energia gastatzen du?`, `A ${p} kW oven runs for ${h} hours. How much energy does it use?`), unit(p * h, 'kWh'), [unit(p + h, 'kWh'), unit(p, 'kWh')], tx('kWh es potencia por tiempo.', 'kWh potentzia bider denbora da.', 'kWh is power times time.'), [same(`${p} kW × ${h} h = ${p * h} kWh`)]); },
      (r) => { const t = pick(r, [4, 8, 12]); return make(r, tx(`La escuela usa el 25 % de ${t} kW. ¿Cuánto es?`, `Eskolak ${t} kW-ren % 25 erabiltzen du. Zenbat da?`, `The school uses 25% of ${t} kW. How much is it?`), unit(t / 4, 'kW'), [unit(t / 2, 'kW'), unit((t * 3) / 4, 'kW')], tx('25 % es una cuarta parte.', '% 25 laurden bat da.', '25% is one quarter.'), [same(`${t} ÷ 4 = ${t / 4} kW`)]); },
    ],
  ],
  goiztiri: [
    [
      (r) => make(r, tx('¿Qué es «goiztiri»?', 'Zer da «goiztiria»?', 'What is “goiztiri”?'), tx('La primera luz del día', 'Eguneko lehen argia', 'The first light of the day'), [tx('Una tormenta', 'Ekaitz bat', 'A storm'), tx('Una rueda', 'Gurpil bat', 'A wheel')], tx('«Goiz» quiere decir mañana.', '«Goiz» hitza dago barruan.', '“Goiz” means morning.'), [tx('goiz = mañana', 'goiz = egunaren hasiera', 'goiz = morning'), tx('goiztiri = amanecer', 'goiztiri = egunsentia', 'goiztiri = dawn')]),
      (r) => make(r, tx('En euskera, ¿cómo dices «buenos días»?', 'Nola agurtzen duzu goizean?', 'How do you say “good morning” in Basque?'), same('Egun on'), [same('Gabon'), same('Agur')], tx('«Egun» quiere decir día.', '«Egun» hitza dauka.', '“Egun” means day.'), [tx('egun = día, on = bueno', 'egun + on', 'egun = day, on = good'), tx('«Gabon» es para la noche.', '«Gabon» gauerako da.', '“Gabon” is for the night.')]),
    ],
    [
      (r) => make(r, tx('¿Qué palabra es lo contrario de «goiztiri»?', 'Zein da «goiztiri» hitzaren aurkakoa?', 'Which word is the opposite of “goiztiri”?'), same('ilunabar'), [same('egunsenti'), same('eguerdi')], tx('«Ilun» quiere decir oscuro.', '«Ilun» argirik gabe esan nahi du.', '“Ilun” means dark.'), [tx('ilunabar = cuando empieza a oscurecer', 'ilunabar = iluntzen hasten denean', 'ilunabar = dusk'), tx('eguerdi = mediodía', 'eguerdi = egunaren erdia', 'eguerdi = noon')]),
      (r) => make(r, tx('Si «haize» es viento y «errota» es molino, ¿qué es «haize-errota»?', 'Zerk mugitzen du haize-errota?', 'If “haize” is wind and “errota” is mill, what is “haize-errota”?'), tx('Molino de viento', 'Haizeak', 'Windmill'), [tx('Molino de agua', 'Urak', 'Watermill'), tx('Viento fuerte', 'Eguzkiak', 'Strong wind')], tx('Junta los dos significados.', 'Begiratu lehen hitzari.', 'Join both meanings.'), [same('haize + errota')]),
    ],
    [
      (r) => make(r, tx('¿De qué dos palabras sale «itsasontzi», barco?', 'Zein bi hitzetatik dator «itsasontzi»?', 'Which two words make “itsasontzi”, ship?'), same('itsaso + ontzi'), [same('itsas + hontz'), same('itxaso + etxe')], tx('Una es «mar» y la otra «recipiente».', 'Bat ur asko da; bestea, barruan gauzak daramatzana.', 'One is “sea”, the other “vessel”.'), [tx('itsaso = mar', 'itsaso = ur gazia', 'itsaso = sea'), tx('ontzi = recipiente', 'ontzi = gauzak gordetzekoa', 'ontzi = vessel')]),
      (r) => make(r, tx('¿Qué palabra NO tiene que ver con la luz del día?', 'Zein hitzek EZ du zerikusirik eguneko argiarekin?', 'Which word has nothing to do with daylight?'), same('itzal'), [same('goiztiri'), same('argitu')], tx('Una de ellas quiere decir sombra.', 'Bat eguzkiak iristen ez den lekua da.', 'One of them means shade.'), [tx('argitu = aclararse el día', 'argitu = eguna zabaltzea', 'argitu = to get light'), tx('itzal = sombra', 'itzal = argirik gabeko lekua', 'itzal = shade')]),
    ],
  ],
};
const isIdea = (id: LampId): id is Idea => (ideas as readonly string[]).includes(id);
const isSea = (id: LampId): id is Sea => (seas as readonly string[]).includes(id);
const isToy = (id: LampId): id is ToyId => (toys as readonly string[]).includes(id);
const isWorld = (id: LampId): id is JauziWorld => !isIdea(id) && !isTravel(id) && !isSea(id) && !isToy(id);
const isTravel = (id: LampId): id is Travel => (travels as readonly string[]).includes(id);
/** A question that brings one lamp back, for this level. */
export function askFor(id: LampId, level: number, r: Rng): Ask {
  const l = Math.max(0, Math.min(2, Math.round(level)));
  if (isIdea(id)) return pick(r, banks[id][l])(r);
  if (isTravel(id)) return pick(r, travelBanks[id][l])(r);
  if (isToy(id)) return pick(r, toyBanks[id][l])(r);
  if ((pasts as readonly string[]).includes(id)) return pick(r, pastBanks[id as Past][l])(r);
  if (isSea(id)) return pick(r, seaBanks[id][l])(r);
  if (!isWorld(id)) throw new Error(id);
  const h = jauziHops(id, l, [], r)[0];
  const listen = tx('Escúchalo otra vez, sin prisa.', 'Entzun berriro, presarik gabe.', 'Listen again, no rush.'),
    think = tx('Quita primero la que seguro que no es.', 'Kendu lehenik seguru ez dena.', 'First rule out the one it cannot be.');
  return { text: h.ask, options: h.pads, right: h.right, hint: h.sound ? listen : think, steps: [h.why], sound: h.sound, voice: h.voice };
}

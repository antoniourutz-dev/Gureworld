import type { Ask, Past } from '../aventura/lamps';
import { pick, shuffle, tx, type Rng, type Text } from '../grand/logic/util';

/** What is learnt in the past, as questions that come back on other days. */
const same = (s: string | number): Text => tx(String(s), String(s), String(s));
function make(r: Rng, text: Text, good: Text, bad: Text[], hint: Text, steps: Text[]): Ask {
  const options = shuffle(r, [good, ...bad.slice(0, 2)]);
  return { text, options, right: options.indexOf(good), hint, steps };
}
const roman = (n: number) => {
  let s = '';
  for (const [v, k] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']] as const) while (n >= v) (s += k), (n -= v);
  return s;
};
export const centuryOf = (year: number) => Math.ceil(year / 100);
const century = (c: number): Text => tx(`Siglo ${roman(c)}`, `${roman(c)}. mendea`, `${c}${c % 10 === 1 && c !== 11 ? 'st' : c % 10 === 2 && c !== 12 ? 'nd' : c % 10 === 3 && c !== 13 ? 'rd' : 'th'} century`);
const events: [number, Text][] = [
  [1522, tx('Elcano completa la vuelta al mundo', 'Elkanok munduari bira amaitu dio', 'Elcano completes the trip round the world')],
  [1610, tx('Galileo ve las lunas de Júpiter', 'Galileok Jupiterren ilargiak ikusi ditu', 'Galileo sees the moons of Jupiter')],
  [1843, tx('Ada publica su programa', 'Adak bere programa argitaratu du', 'Ada publishes her program')],
  [1898, tx('Marie Curie descubre el radio', 'Marie Curiek radioa aurkitu du', 'Marie Curie discovers radium')],
  [1969, tx('Primera persona en la Luna', 'Lehen pertsona Ilargian', 'First person on the Moon')],
  [1440, tx('Gutenberg y la imprenta', 'Gutenberg eta inprenta', 'Gutenberg and the printing press')],
];
const step = (year: number): Text[] => [tx(`En ${year}, quita las dos últimas cifras: ${Math.floor(year / 100)}.`, `${year}: kendu azken bi zifrak: ${Math.floor(year / 100)}.`, `In ${year}, drop the last two digits: ${Math.floor(year / 100)}.`), tx(`Suma 1: siglo ${roman(centuryOf(year))}.`, `Gehitu 1: ${roman(centuryOf(year))}. mendea.`, `Add 1: century ${centuryOf(year)}.`)];
/** The question the machine asks before each trip. */
export const askCentury = (r: Rng, year: number): Ask => {
  const c = centuryOf(year);
  return make(r, tx(`Pon el siglo en la máquina. ¿A qué siglo pertenece el año ${year}?`, `Jarri mendea makinan. Zein mendetakoa da ${year}. urtea?`, `Set the century on the machine. Which century does the year ${year} belong to?`), century(c), [century(c - 1), century(c + 1)], tx('El siglo I va del año 1 al 100. El II, del 101 al 200…', 'I. mendea 1etik 100era doa. II.a, 101etik 200era…', 'The 1st century goes from year 1 to 100. The 2nd, from 101 to 200…'), step(year));
};
export const askAges = (r: Rng): Ask =>
  make(r, tx('Ekain se pintó hace unos 15.000 años. ¿Cuántos siglos son?', 'Ekain duela 15.000 urte inguru margotu zen. Zenbat mende dira?', 'Ekain was painted about 15,000 years ago. How many centuries is that?'), tx('150 siglos', '150 mende', '150 centuries'), [tx('15 siglos', '15 mende', '15 centuries'), tx('1.500 siglos', '1.500 mende', '1,500 centuries')], tx('Un siglo son 100 años.', 'Mende bat 100 urte dira.', 'A century is 100 years.'), [same('15000 ÷ 100 = 150')]);
type Bank = ((r: Rng) => Ask)[][];
export const pastBanks: Record<Past, Bank> = {
  mende: [
    [(r) => { const y = pick(r, [1522, 1610, 1843, 1898, 1712, 1969]); return askCentury(r, y); }],
    [
      (r) => { const [a, b] = shuffle(r, events).slice(0, 2), first = a[0] < b[0] ? a : b, last = first === a ? b : a; return make(r, tx('¿Qué pasó antes?', 'Zer gertatu zen lehenago?', 'Which happened first?'), first[1], [last[1], tx('Las dos a la vez', 'Biak batera', 'Both at the same time')], tx('Piensa en qué objetos usaba cada uno.', 'Pentsatu bakoitzak zein gauza erabiltzen zituen.', 'Think about the objects each of them used.'), [tx(`Fue en ${first[0]}. Lo otro, en ${last[0]}.`, `${first[0]}(e)an izan zen. Bestea, ${last[0]}(e)an.`, `It was in ${first[0]}. The other, in ${last[0]}.`)]); },
      (r) => askAges(r),
    ],
    [(r) => { const [a, b] = shuffle(r, [1522, 1610, 1843, 1898]).slice(0, 2).sort((x, y) => x - y), d = b - a; return make(r, tx(`¿Cuántos años pasaron de ${a} a ${b}?`, `Zenbat urte igaro ziren ${a}tik ${b}ra?`, `How many years went by from ${a} to ${b}?`), same(d), [same(d + 10), same(d - 10)], tx('Ve por saltos: primero hasta el siglo siguiente.', 'Joan jauzika: lehenik hurrengo mendera arte.', 'Go in jumps: first to the next hundred.'), [same(`${b} − ${a} = ${d}`)]); }],
  ],
  pigmentu: [
    [
      (r) => make(r, tx('¿De dónde sale el rojo de las pinturas de las cuevas?', 'Nondik dator kobazuloetako margoen gorria?', 'Where does the red of cave paintings come from?'), tx('Del ocre, un mineral de hierro', 'Okretik, burdinazko mineral batetik', 'From ochre, an iron mineral'), [tx('De la sangre de los ciervos', 'Oreinen odoletik', 'From the blood of deer'), tx('De tomates machacados', 'Tomate txikituetatik', 'From crushed tomatoes')], tx('Es algo que se recoge de la tierra.', 'Lurretik jasotzen den zerbait da.', 'It is something picked up from the ground.'), [tx('El ocre es óxido de hierro. No se estropea en miles de años.', 'Okrea burdin oxidoa da. Ez da hondatzen milaka urtean.', 'Ochre is iron oxide. It does not spoil in thousands of years.')]),
      (r) => make(r, tx('¿Qué animal es el más pintado en Ekain?', 'Zein da Ekainen gehien margotutako animalia?', 'Which animal is painted most in Ekain?'), tx('El caballo', 'Zaldia', 'The horse'), [tx('El oso', 'Hartza', 'The bear'), tx('El mamut', 'Mamuta', 'The mammoth')], tx('Es el dibujo que hiciste con Ora.', 'Orarekin egin zenuen marrazkia da.', 'It is the drawing you made with Ora.'), [tx('Por eso la llaman la cueva de los caballos.', 'Horregatik deitzen diote zaldien kobazuloa.', 'That is why it is called the cave of horses.')]),
    ],
    [(r) => { const k = pick(r, [2, 3, 4, 5]); return make(r, tx(`Por cada 2 puñados de ocre van 3 conchas de agua. ¿Cuántas para ${2 * k} puñados?`, `2 ahurkada okrerentzat 3 maskor ur. Zenbat ${2 * k} ahurkadarentzat?`, `For 2 handfuls of ochre, 3 shells of water. How many for ${2 * k} handfuls?`), same(3 * k), [same(2 * k + 1), same(3 * k + 3)], tx('¿Cuántas veces haces la receta?', 'Zenbat aldiz egiten duzu errezeta?', 'How many times do you make the recipe?'), [same(`${2 * k} ÷ 2 = ${k}`), same(`${k} × 3 = ${3 * k}`)]); }],
    [
      (r) => make(r, tx('¿Cómo consigues rojo si solo tienes ocre amarillo?', 'Nola lortuko duzu gorria okre horia bakarrik baduzu?', 'How do you get red if you only have yellow ochre?'), tx('Calentándolo mucho', 'Asko berotuz', 'By heating it a lot'), [tx('Mojándolo', 'Bustiz', 'By wetting it'), tx('Dejándolo al sol', 'Eguzkitan utziz', 'By leaving it in the sun')], tx('Hace falta el fuego.', 'Sua behar da.', 'You need fire.'), [tx('A unos 300 °C pierde el agua de dentro y se vuelve rojo.', '300 °C inguruan barruko ura galtzen du eta gorritu egiten da.', 'At about 300 °C it loses the water inside and turns red.')]),
      (r) => make(r, tx('La mano está a 6 palmos de la pared y la lámpara a 3 de la mano. ¿Cómo es la sombra?', 'Eskua hormatik 6 arrara dago eta lanpara eskutik 3ra. Nolakoa da itzala?', 'The hand is 6 palms from the wall and the lamp 3 from the hand. What is the shadow like?'), tx('El triple de grande', 'Hiru aldiz handiagoa', 'Three times as big'), [tx('El doble de grande', 'Bi aldiz handiagoa', 'Twice as big'), tx('Igual de grande', 'Berdina', 'The same size')], tx('Divide la distancia lámpara-pared entre la distancia lámpara-mano.', 'Zatitu lanpara-horma distantzia lanpara-esku distantziarekin.', 'Divide lamp-to-wall by lamp-to-hand.'), [same('(3 + 6) ÷ 3 = 3')]),
    ],
  ],
  latitude: [
    [
      (r) => make(r, tx('¿Quién completó la primera vuelta al mundo?', 'Nork amaitu zuen munduari lehen bira?', 'Who completed the first trip round the world?'), tx('Juan Sebastián Elcano', 'Juan Sebastian Elkano', 'Juan Sebastián Elcano'), [tx('Cristóbal Colón', 'Kristobal Kolon', 'Christopher Columbus'), tx('Marco Polo', 'Marko Polo', 'Marco Polo')], tx('Era de Getaria.', 'Getariakoa zen.', 'He was from Getaria.'), [tx('Llegó en 1522 con 18 hombres y una sola nao: la Victoria.', '1522an iritsi zen 18 gizonekin eta ontzi bakar batekin: Victoria.', 'He arrived in 1522 with 18 men and a single ship: the Victoria.')]),
      (r) => make(r, tx('¿Qué medían con el astrolabio?', 'Zer neurtzen zuten astrolabioarekin?', 'What did they measure with the astrolabe?'), tx('La altura del Sol', 'Eguzkiaren altuera', 'The height of the Sun'), [tx('La fuerza del viento', 'Haizearen indarra', 'The strength of the wind'), tx('La hondura del mar', 'Itsasoaren sakonera', 'The depth of the sea')], tx('Había que mirar hacia arriba a mediodía.', 'Eguerdian gora begiratu behar zen.', 'You had to look up at noon.'), [tx('Con esa altura se calcula la latitud.', 'Altuera horrekin latitudea kalkulatzen da.', 'That height gives you the latitude.')]),
    ],
    [(r) => { const h = pick(r, [2, 3, 4, 6]); return make(r, tx(`La Tierra gira 15° cada hora. ¿Cuántas horas son ${h * 15}°?`, `Lurrak 15° biratzen ditu orduro. Zenbat ordu dira ${h * 15}°?`, `The Earth turns 15° an hour. How many hours are ${h * 15}°?`), same(h), [same(h + 1), same(h * 2)], tx('Divide entre 15.', 'Zatitu 15ekin.', 'Divide by 15.'), [same(`${h * 15} ÷ 15 = ${h}`)]); }],
    [
      (r) => { const lat = pick(r, [15, 28, 37, 43]); return make(r, tx(`Es equinoccio y el Sol está a ${90 - lat}° a mediodía. ¿En qué latitud estás?`, `Ekinozioa da eta Eguzkia ${90 - lat}°-tan dago eguerdian. Zein latitudetan zaude?`, `It is the equinox and the Sun is at ${90 - lat}° at noon. What is your latitude?`), same(`${lat}°`), [same(`${90 - lat}°`), same(`${lat + 10}°`)], tx('Resta desde 90.', 'Kendu 90etik.', 'Take it away from 90.'), [same(`90 − ${90 - lat} = ${lat}`)]); },
      (r) => make(r, tx('Das la vuelta al mundo hacia el oeste sin cambiar tu calendario. Al volver…', 'Munduari bira ematen diozu mendebalderantz, egutegia aldatu gabe. Itzultzean…', 'You go round the world westwards without changing your calendar. When you return…'), tx('Te falta un día', 'Egun bat falta zaizu', 'You are one day short'), [tx('Te sobra un día', 'Egun bat soberan duzu', 'You have one day extra'), tx('No cambia nada', 'Ez da ezer aldatzen', 'Nothing changes')], tx('Persigues al Sol: ves menos amaneceres.', 'Eguzkiaren atzetik zoaz: egunsenti gutxiago ikusten dituzu.', 'You chase the Sun: you see fewer sunrises.'), [tx('360 ÷ 15 = 24 horas: un día menos.', '360 ÷ 15 = 24 ordu: egun bat gutxiago.', '360 ÷ 15 = 24 hours: one day less.')]),
    ],
  ],
  orbita: [
    [
      (r) => make(r, tx('¿Qué eran las cuatro luces junto a Júpiter?', 'Zer ziren Jupiter ondoko lau argiak?', 'What were the four lights beside Jupiter?'), tx('Lunas que giran a su alrededor', 'Haren inguruan biratzen duten ilargiak', 'Moons going round it'), [tx('Estrellas lejanas', 'Urruneko izarrak', 'Distant stars'), tx('Cometas', 'Kometak', 'Comets')], tx('Iban y volvían, noche tras noche.', 'Joan eta etorri egiten ziren, gauez gau.', 'They came and went, night after night.'), [tx('Se llaman Ío, Europa, Ganímedes y Calisto.', 'Io, Europa, Ganimedes eta Kalisto dute izena.', 'They are Io, Europa, Ganymede and Callisto.')]),
    ],
    [(r) => { const [F, f] = pick(r, [[100, 5], [100, 10], [150, 5], [150, 10]] as const), x = F / f; return make(r, tx(`Telescopio con lentes de ${F} cm y ${f} cm. ¿Cuántos aumentos?`, `${F} cm eta ${f} cm-ko leiarrak dituen teleskopioa. Zenbat handipen?`, `A telescope with lenses of ${F} cm and ${f} cm. What is its magnification?`), same(x), [same(F - f), same(x + 5)], tx('Lente grande ÷ lente pequeña.', 'Leiar handia ÷ leiar txikia.', 'Big lens ÷ small lens.'), [same(`${F} ÷ ${f} = ${x}`)]); }],
    [
      (r) => make(r, tx('Una bola recorre 1 palmo en el primer instante. ¿A cuántos palmos está después de 3?', 'Bola batek arra bat egiten du lehen unean. Zenbat arratara dago 3 une igarota?', 'A ball rolls 1 palm in the first beat. How many palms has it gone after 3?'), same(9), [same(3), same(6)], tx('Va cada vez más rápido: 1, 4…', 'Gero eta azkarrago doa: 1, 4…', 'It goes faster and faster: 1, 4…'), [same('3 × 3 = 9')]),
      (r) => { const n = pick(r, [4, 5, 6]); return make(r, tx(`Sigue la regla de Galileo: 1, 4, 9… ¿Cuál es el número ${n}?`, `Jarraitu Galileoren araua: 1, 4, 9… Zein da ${n}. zenbakia?`, `Follow Galileo’s rule: 1, 4, 9… What is number ${n}?`), same(n * n), [same(n * n - 2), same(n * 3)], tx('Son cuadrados: 1×1, 2×2, 3×3…', 'Karratuak dira: 1×1, 2×2, 3×3…', 'They are squares: 1×1, 2×2, 3×3…'), [same(`${n} × ${n} = ${n * n}`)]); },
    ],
  ],
  programa: [
    [
      (r) => make(r, tx('¿Qué es un programa?', 'Zer da programa bat?', 'What is a program?'), tx('Una lista de pasos muy clara', 'Urratsen zerrenda oso argi bat', 'A very clear list of steps'), [tx('Una máquina de coser', 'Josteko makina bat', 'A sewing machine'), tx('Una pantalla grande', 'Pantaila handi bat', 'A big screen')], tx('Se parece a una receta.', 'Errezeta baten antza du.', 'It is like a recipe.'), [tx('La máquina hace los pasos uno por uno, en orden.', 'Makinak urratsak banan-banan egiten ditu, ordenan.', 'The machine does the steps one by one, in order.')]),
      (r) => { const a = 1 + Math.floor(r() * 5), n = 3 + Math.floor(r() * 3); return make(r, tx(`Empieza en ${a}. Repite ${n} veces: suma 3. ¿Dónde acabas?`, `Hasi ${a}(e)tik. Errepikatu ${n} aldiz: gehitu 3. Non amaitzen duzu?`, `Start at ${a}. Repeat ${n} times: add 3. Where do you end?`), same(a + 3 * n), [same(a + 3 * n + 3), same(a + n + 3)], tx('Hazlo vuelta a vuelta.', 'Egin birarik bira.', 'Do it turn by turn.'), [same(`${a} + ${n} × 3 = ${a + 3 * n}`)]); },
    ],
    [(r) => { const a = pick(r, [1, 2, 3, 5]), n = pick(r, [3, 4]); const g = a * 2 ** n; return make(r, tx(`Empieza en ${a}. Repite ${n} veces: dobla. ¿Dónde acabas?`, `Hasi ${a}(e)tik. Errepikatu ${n} aldiz: bikoiztu. Non amaitzen duzu?`, `Start at ${a}. Repeat ${n} times: double. Where do you end?`), same(g), [same(a * 2 * n), same(g * 2)], tx('Doblar no es sumar 2.', 'Bikoiztea ez da 2 gehitzea.', 'Doubling is not adding 2.'), [same(Array.from({ length: n + 1 }, (_, i) => a * 2 ** i).join(' → '))]); }],
    [
      (r) => { const n = pick(r, [5, 6, 9, 10, 11, 13]); const b = [8, 4, 2, 1].map((k) => +!!(n & k)).join(''); const w = shuffle(r, [3, 7, 12, 14]).slice(0, 2); return make(r, tx(`¿Qué número es ${b} en una tarjeta 8-4-2-1?`, `Zein zenbaki da ${b} 8-4-2-1 txartelean?`, `Which number is ${b} on an 8-4-2-1 card?`), same(n), w.map(same), tx('Suma lo que valen las columnas con un 1.', 'Batu 1a duten zutabeek balio dutena.', 'Add the value of the columns that have a 1.'), [same(`${[8, 4, 2, 1].filter((k) => n & k).join(' + ')} = ${n}`)]); },
    ],
  ],
  erradio: [
    [
      (r) => make(r, tx('¿Qué dos elementos descubrieron Marie y Pierre Curie?', 'Zein bi elementu aurkitu zituzten Marie eta Pierre Curiek?', 'Which two elements did Marie and Pierre Curie discover?'), tx('El polonio y el radio', 'Polonioa eta radioa', 'Polonium and radium'), [tx('El oro y la plata', 'Urrea eta zilarra', 'Gold and silver'), tx('El hierro y el cobre', 'Burdina eta kobrea', 'Iron and copper')], tx('Uno se llama como su país.', 'Batek bere herriaren izena du.', 'One is named after her country.'), [tx('Polonio, por Polonia. Radio, por los rayos.', 'Polonioa, Poloniagatik. Radioa, izpiengatik.', 'Polonium, for Poland. Radium, for the rays.')]),
      (r) => make(r, tx('¿Por qué hoy se trabaja con protección cuando hay radiación?', 'Zergatik lan egiten da gaur babesarekin erradiazioa dagoenean?', 'Why do people work with protection around radiation today?'), tx('Porque puede dañar el cuerpo', 'Gorputzari kalte egin diezaiokeelako', 'Because it can harm the body'), [tx('Porque huele mal', 'Usain txarra duelako', 'Because it smells bad'), tx('Porque mancha la ropa', 'Arropa zikintzen duelako', 'Because it stains clothes')], tx('Marie tenía los dedos agrietados y no sabía por qué.', 'Mariek hatzak arrakalatuta zituen eta ez zekien zergatik.', 'Marie had cracked fingers and did not know why.'), [tx('En los hospitales se usa en su justa medida, y sirve para curar.', 'Ospitaleetan neurri egokian erabiltzen da, eta sendatzeko balio du.', 'Hospitals use it in the right amount, and it helps to cure.')]),
    ],
    [(r) => { const k = pick(r, [40, 60, 80, 24]); return make(r, tx(`Hay ${k} mg de radio. ¿Cuántos quedan al cabo de 1600 años?`, `${k} mg radio daude. Zenbat geratzen dira 1600 urte igarota?`, `There are ${k} mg of radium. How many are left after 1600 years?`), same(k / 2), [same(k), same(k / 4)], tx('En 1600 años se gasta la mitad.', '1600 urtean erdia gastatzen da.', 'Half of it is gone in 1600 years.'), [same(`${k} ÷ 2 = ${k / 2}`)]); }],
    [
      (r) => { const n = pick(r, [2, 3, 4]); return make(r, tx(`¿Qué parte queda cuando se ha partido por la mitad ${n} veces?`, `Zein zati geratzen da ${n} aldiz erditik zatitu ondoren?`, `What part is left after halving ${n} times?`), same(`1/${2 ** n}`), [same(`1/${2 * n + 1}`), same(`1/${2 ** (n + 1)}`)], tx('La mitad de la mitad es un cuarto.', 'Erdiaren erdia laurden bat da.', 'Half of a half is a quarter.'), [same(Array.from({ length: n }, (_, i) => `1/${2 ** (i + 1)}`).join(' → '))]); },
      (r) => make(r, tx('La pechblenda daba más rayos que el uranio que contenía. ¿Qué pensó Marie?', 'Petxblendak barruan zuen uranioak baino izpi gehiago ematen zituen. Zer pentsatu zuen Mariek?', 'Pitchblende gave more rays than the uranium in it. What did Marie think?'), tx('Que escondía otro elemento', 'Beste elementu bat ezkutatzen zuela', 'That it hid another element'), [tx('Que el aparato estaba roto', 'Aparatua hautsita zegoela', 'That the instrument was broken'), tx('Que el uranio crecía', 'Uranioa hazten zela', 'That the uranium was growing')], tx('Lo midió muchas veces y siempre salía igual.', 'Askotan neurtu zuen eta beti berdin ateratzen zen.', 'She measured it many times and it was always the same.'), [tx('83 es mucho más que 24: tenía que haber algo desconocido.', '83 askoz gehiago da 24 baino: zerbait ezezaguna egon behar zuen.', '83 is much more than 24: there had to be something unknown.')]),
    ],
  ],
};

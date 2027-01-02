import { pick, shuffle, tx, type Rng, type Text } from '../grand/logic/util';
import type { Ask, Sea } from './lamps';

/** Questions learnt on the boat and in the helicopter. Read by lamps.ts, so it brings its own small helpers. */
const same = (s: string | number) => tx(String(s), String(s), String(s));
const minus = (n: number) => (n < 0 ? '−' + -n : String(n));
const unit = (n: number, u: string) => same(`${minus(n)} ${u}`);
const deg = (n: number) => same(`${minus(n)} °C`);
const at = (x: number, y: number) => same(`(${minus(x)}, ${minus(y)})`);
const int = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
function make(r: Rng, text: Text, good: Text, bad: Text[], hint: Text, steps: Text[]): Ask {
  const seen = new Set([good.es]),
    wrong = bad.filter((b) => !seen.has(b.es) && seen.add(b.es)).slice(0, 2),
    options = shuffle(r, [good, ...wrong]);
  return { text, options, right: options.indexOf(good), hint, steps };
}
const cols = 'ABCDEF';
type Bank = ((r: Rng) => Ask)[];
const first = tx('Primero de lado, después hacia arriba.', 'Lehenik alboetara, gero gora.', 'First across, then up.');
export const seaBanks: Record<Sea, Bank[]> = {
  mapa: [
    [
      (r) => {
        const c = int(r, 1, 3),
          f = int(r, 2, 4),
          k = int(r, 1, 2);
        return make(r, tx(`Estás en la casilla ${cols[c]}${f} y avanzas ${k} a la derecha. ¿Dónde estás?`, `${cols[c]}${f} laukian zaude eta ${k} aurreratzen duzu eskuinera. Non zaude?`, `You are in square ${cols[c]}${f} and move ${k} to the right. Where are you?`), same(cols[c + k] + f), [same(cols[c - 1] + f), same(cols[c] + (f + k)), same(cols[c + k] + (f + 1))], tx('Hacia los lados solo cambia la letra.', 'Alboetara letra bakarrik aldatzen da.', 'Moving sideways only changes the letter.'), [same(`${cols[c]} → ${cols[c + k]}`), same(cols[c + k] + f)]);
      },
      (r) => {
        const c = int(r, 0, 4),
          f = int(r, 1, 3);
        return make(r, tx(`Desde ${cols[c]}${f} subes 2 casillas. ¿Dónde estás?`, `${cols[c]}${f} laukitik 2 igotzen dituzu. Non zaude?`, `From ${cols[c]}${f} you go up 2 squares. Where are you?`), same(cols[c] + (f + 2)), [same(cols[c + 1] + f), same(cols[c] + (f + 1)), same(cols[c + 1] + (f + 2))], tx('Hacia arriba la letra se queda y cambia el número.', 'Gora joatean letra bera da eta zenbakia aldatzen da.', 'Going up, the letter stays and the number changes.'), [same(`${f} + 2 = ${f + 2}`), same(cols[c] + (f + 2))]);
      },
    ],
    [
      (r) => {
        const x = int(r, 1, 4),
          y = int(r, 5, 8);
        return make(r, tx(`La boya está ${x} a la derecha y ${y} hacia arriba. ¿Cómo se escribe?`, `Buia ${x} eskuinera eta ${y} gora dago. Nola idazten da?`, `The buoy is ${x} to the right and ${y} up. How do you write it?`), at(x, y), [at(y, x), at(x, y - 1), at(x + 1, y)], first, [tx(`De lado: ${x}. Hacia arriba: ${y}.`, `Alboetara: ${x}. Gora: ${y}.`, `Across: ${x}. Up: ${y}.`), at(x, y)]);
      },
      (r) => {
        const x = int(r, 1, 4),
          y = int(r, 1, 4),
          a = int(r, 2, 4);
        return make(r, tx(`Sales de (${x}, ${y}) y avanzas ${a} hacia arriba. ¿Dónde llegas?`, `(${x}, ${y}) puntutik ${a} aurreratzen duzu gora. Nora iristen zara?`, `You leave (${x}, ${y}) and go ${a} up. Where do you get to?`), at(x, y + a), [at(x + a, y), at(x, y + a - 1), at(x + a, y + a)], tx('Hacia arriba solo cambia el segundo número.', 'Gora joatean bigarren zenbakia bakarrik aldatzen da.', 'Going up only changes the second number.'), [same(`${y} + ${a} = ${y + a}`), at(x, y + a)]);
      },
    ],
    [
      (r) => {
        const x = int(r, 1, 4),
          y = int(r, 1, 4),
          a = x + int(r, 1, 3);
        return make(r, tx(`Estás en (${x}, ${y}) y vas ${a} a la izquierda. ¿Dónde estás?`, `(${x}, ${y}) puntuan zaude eta ${a} zoaz ezkerrera. Non zaude?`, `You are at (${x}, ${y}) and go ${a} to the left. Where are you?`), at(x - a, y), [at(a - x, y), at(x, y - a), at(x + a, y)], tx('A la izquierda se resta. Puedes pasar de cero.', 'Ezkerrera kendu egiten da. Zerotik behera pasa zaitezke.', 'Going left you subtract. You can go below zero.'), [same(`${x} − ${a} = ${minus(x - a)}`), at(x - a, y)]);
      },
      (r) => {
        const x = -int(r, 1, 5),
          y = int(r, 1, 5),
          up = r() < 0.5;
        const yy = up ? y : -y,
          name = up ? tx('Arriba a la izquierda', 'Goian ezkerrean', 'Top left') : tx('Abajo a la izquierda', 'Behean ezkerrean', 'Bottom left');
        return make(r, tx(`¿En qué parte del mapa está (${minus(x)}, ${minus(yy)})?`, `Maparen zein aldetan dago (${minus(x)}, ${minus(yy)})?`, `In which part of the map is (${minus(x)}, ${minus(yy)})?`), name, [tx('Arriba a la derecha', 'Goian eskuinean', 'Top right'), up ? tx('Abajo a la izquierda', 'Behean ezkerrean', 'Bottom left') : tx('Arriba a la izquierda', 'Goian ezkerrean', 'Top left')], tx('El primer número negativo lleva a la izquierda. El segundo, hacia abajo.', 'Lehen zenbaki negatiboak ezkerrera darama. Bigarrenak, behera.', 'A negative first number means left. A negative second one means down.'), [tx(`${minus(x)}: izquierda.`, `${minus(x)}: ezkerrera.`, `${minus(x)}: left.`), up ? tx(`${y}: arriba.`, `${y}: gora.`, `${y}: up.`) : tx(`${minus(yy)}: abajo.`, `${minus(yy)}: behera.`, `${minus(yy)}: down.`)]);
      },
    ],
  ],
  itsaso: [
    [
      (r) => make(r, tx('¿Cómo respira una ballena?', 'Nola arnasten du baleak?', 'How does a whale breathe?'), tx('Sube a por aire', 'Airera igotzen da', 'It comes up for air'), [tx('Con branquias', 'Zakatzekin', 'With gills'), tx('Por la cola', 'Isatsetik', 'Through its tail')], tx('La ballena no es un pez: es un mamífero.', 'Balea ez da arraina: ugaztuna da.', 'A whale is not a fish: it is a mammal.'), [tx('Tiene pulmones, como tú.', 'Birikak ditu, zuk bezala.', 'It has lungs, like you.'), tx('Echa el aire por el espiráculo, encima de la cabeza.', 'Airea buru gaineko zulotik botatzen du.', 'It blows the air out through a hole on its head.')]),
      (r) => make(r, tx('¿Qué toma una cría de ballena?', 'Zer hartzen du balearen kumeak?', 'What does a baby whale drink?'), tx('Leche de su madre', 'Amaren esnea', 'Its mother’s milk'), [tx('Agua de mar', 'Itsasoko ura', 'Sea water'), tx('Algas', 'Algak', 'Seaweed')], tx('Los mamíferos empiezan igual que tú.', 'Ugaztunak zu bezala hasten dira.', 'Mammals start the way you did.'), [tx('La ballena es un mamífero: da leche a su cría.', 'Balea ugaztuna da: esnea ematen dio kumeari.', 'A whale is a mammal: it feeds its calf milk.')]),
      (r) => make(r, tx('¿Qué hacemos con una bolsa que flota en el mar?', 'Zer egin itsasoan dabilen poltsa batekin?', 'What do we do with a bag floating in the sea?'), tx('Recogerla', 'Jaso', 'Pick it up'), [tx('Dejarla', 'Utzi', 'Leave it'), tx('Hundirla', 'Hondoratu', 'Sink it')], tx('Una tortuga puede confundirla con una medusa.', 'Dortoka batek marmokatzat har dezake.', 'A turtle may take it for a jellyfish.'), [tx('El plástico hace daño a los animales y tarda cientos de años en deshacerse.', 'Plastikoak kalte egiten die animaliei, eta ehunka urte behar ditu desegiteko.', 'Plastic harms animals and takes hundreds of years to break down.')]),
    ],
    [
      (r) => make(r, tx('Dos veces al día el mar sube y baja. ¿Qué lo mueve?', 'Egunean bi aldiz itsasoa igo eta jaitsi egiten da. Zerk mugitzen du?', 'Twice a day the sea rises and falls. What moves it?'), tx('La Luna', 'Ilargiak', 'The Moon'), [tx('Las ballenas', 'Baleek', 'The whales'), tx('El faro', 'Itsasargiak', 'The lighthouse')], tx('Está en el cielo y tira del agua.', 'Zeruan dago eta uretik tira egiten du.', 'It is in the sky and pulls on the water.'), [tx('La Luna atrae el agua. El Sol también ayuda.', 'Ilargiak ura erakartzen du. Eguzkiak ere laguntzen du.', 'The Moon attracts the water. The Sun helps too.'), tx('Eso son las mareas.', 'Horiek dira mareak.', 'Those are the tides.')]),
      (r) => make(r, tx('Plancton → kril → ballena. ¿Qué pasa si falta el plancton?', 'Planktona → krilla → balea. Zer gertatzen da planktona falta bada?', 'Plankton → krill → whale. What if the plankton goes?'), tx('La ballena pasa hambre', 'Balea gose da', 'The whale goes hungry'), [tx('Hay más kril', 'Kril gehiago dago', 'There is more krill'), tx('No cambia nada', 'Ez da ezer aldatzen', 'Nothing changes')], tx('Sigue la cadena desde el principio.', 'Jarraitu kateari hasieratik.', 'Follow the chain from the start.'), [tx('Sin plancton, el kril no come.', 'Planktonik gabe, krillak ez du jaten.', 'Without plankton the krill cannot eat.'), tx('Sin kril, la ballena tampoco.', 'Krillik gabe, baleak ere ez.', 'Without krill neither can the whale.')]),
      (r) => make(r, tx('¿Dónde viaja más rápido el sonido?', 'Non doa azkarrago soinua?', 'Where does sound travel faster?'), tx('En el agua', 'Uretan', 'In water'), [tx('En el aire', 'Airean', 'In air'), tx('Igual en los dos', 'Berdin bietan', 'The same in both')], tx('Las ballenas se oyen a muchísimos kilómetros.', 'Baleek kilometro askotara entzuten dute elkar.', 'Whales hear each other many kilometres away.'), [tx('En el agua: unos 1500 metros por segundo.', 'Uretan: 1500 metro inguru segundoko.', 'In water: about 1500 metres per second.'), tx('En el aire: unos 340.', 'Airean: 340 inguru.', 'In air: about 340.')]),
    ],
    [
      (r) => make(r, tx('¿Cuándo son más grandes las mareas?', 'Noiz dira mareak handienak?', 'When are tides the biggest?'), tx('Con luna llena o nueva', 'Ilbetean edo ilberrian', 'At full or new moon'), [tx('Con media luna', 'Ilargi erdian', 'At half moon'), tx('Siempre son iguales', 'Beti berdinak dira', 'They are always the same')], tx('Piensa cuándo están el Sol, la Tierra y la Luna en fila.', 'Pentsatu noiz dauden Eguzkia, Lurra eta Ilargia lerroan.', 'Think when the Sun, Earth and Moon are in a line.'), [tx('En fila, el Sol y la Luna tiran juntos.', 'Lerroan, Eguzkiak eta Ilargiak batera egiten dute tira.', 'In a line, the Sun and Moon pull together.'), tx('Son las mareas vivas.', 'Marea biziak dira.', 'These are the spring tides.')]),
      (r) => make(r, tx('¿Por qué flota un barco de hierro?', 'Zergatik flotatzen du burdinazko itsasontzi batek?', 'Why does an iron ship float?'), tx('Aparta mucha agua', 'Ur asko baztertzen du', 'It pushes aside a lot of water'), [tx('El hierro es ligero', 'Burdina arina da', 'Iron is light'), tx('El mar lo pega', 'Itsasoak itsasten du', 'The sea sticks to it')], tx('Está hueco y lleno de aire.', 'Hutsa dago barrutik, airez beteta.', 'It is hollow and full of air.'), [tx('El agua empuja hacia arriba tanto como pesa el agua apartada.', 'Urak gora bultzatzen du, baztertutako urak pisatzen duen adina.', 'Water pushes up as much as the water moved aside weighs.'), tx('Lo descubrió Arquímedes.', 'Arkimedesek aurkitu zuen.', 'Archimedes found this out.')]),
      (r) => {
        const s = int(r, 2, 6);
        return make(r, tx(`El sonar oye el eco ${s} s después. El sonido va a 1500 m/s. ¿A qué distancia está el fondo?`, `Sonarrak ${s} s geroago entzuten du oihartzuna. Soinua 1500 m/s doa. Zenbatera dago hondoa?`, `Sonar hears the echo after ${s} s. Sound goes at 1500 m/s. How far is the bottom?`), unit(750 * s, 'm'), [unit(1500 * s, 'm'), unit(750 * s + 750, 'm')], tx('El sonido va y vuelve.', 'Soinua joan eta etorri egiten da.', 'The sound goes there and back.'), [same(`1500 × ${s} = ${1500 * s}`), tx(`Ida y vuelta: ${1500 * s} ÷ 2 = ${750 * s} m`, `Joan-etorria: ${1500 * s} ÷ 2 = ${750 * s} m`, `There and back: ${1500 * s} ÷ 2 = ${750 * s} m`)]);
      },
    ],
  ],
  altuera: [
    [
      (r) => {
        const a = int(r, 2, 6) * 100,
          b = int(r, 1, 4) * 100;
        return make(r, tx(`Vuelas a ${a} m y subes ${b} m. ¿A qué altura estás?`, `${a} m-ra zaude eta ${b} m igotzen dituzu. Zein altueratan zaude?`, `You fly at ${a} m and climb ${b} m. How high are you?`), unit(a + b, 'm'), [unit(a + b + 100, 'm'), unit(Math.abs(a - b) || a + b - 100, 'm')], tx('Subir es sumar.', 'Igotzea batzea da.', 'Going up is adding.'), [same(`${a} + ${b} = ${a + b}`)]);
      },
      (r) => {
        const a = int(r, 6, 9) * 100,
          b = int(r, 2, 5) * 100;
        return make(r, tx(`Estás a ${a} m y el refugio a ${b} m. ¿Cuánto bajas?`, `${a} m-ra zaude eta aterpea ${b} m-ra. Zenbat jaitsi behar duzu?`, `You are at ${a} m and the hut is at ${b} m. How far down do you go?`), unit(a - b, 'm'), [unit(a + b, 'm'), unit(a - b + 100, 'm')], tx('Busca la diferencia entre las dos alturas.', 'Bilatu bi altueren arteko aldea.', 'Find the difference between the two heights.'), [same(`${a} − ${b} = ${a - b}`)]);
      },
    ],
    [
      (r) => {
        const t = int(r, 2, 6),
          d = t + int(r, 1, 6);
        return make(r, tx(`Abajo hay ${t} °C. Arriba hace ${d} grados menos. ¿Qué temperatura hay?`, `Behean ${t} °C daude. Goian ${d} gradu gutxiago. Zer tenperatura dago?`, `It is ${t} °C below. Up here it is ${d} degrees colder. What is the temperature?`), deg(t - d), [deg(d - t), deg(t + d)], tx('Baja por el termómetro y pasa por el cero.', 'Jaitsi termometroan eta pasatu zerotik.', 'Go down the thermometer, past zero.'), [tx(`De ${t} a 0 bajas ${t}.`, `Lehenik 0raino: ${t} behera.`, `From ${t} to 0 is ${t} down.`), tx(`Faltan ${d - t}: ${minus(t - d)} °C`, `${d - t} falta dira: ${minus(t - d)} °C`, `${d - t} more: ${minus(t - d)} °C`)]);
      },
      (r) => {
        const a = int(r, 3, 8) * 10,
          b = int(r, 1, 4) * 10;
        return make(r, tx(`El helicóptero está a ${a} m sobre el mar y el submarino a −${b} m. ¿Qué distancia hay?`, `Helikopteroa itsasotik ${a} m gora dago eta urpekoa −${b} m-ra. Zenbat dago bien artean?`, `The helicopter is ${a} m above the sea and the submarine at −${b} m. How far apart are they?`), unit(a + b, 'm'), [unit(a - b || a, 'm'), unit(a + b + 10, 'm')], tx('Primero hasta el mar, después hacia el fondo.', 'Lehenik itsasoraino, gero hondorantz.', 'First down to the sea, then below it.'), [same(`${a} + ${b} = ${a + b}`)]);
      },
    ],
    [
      (r) => {
        const k = int(r, 2, 4),
          t = int(r, 4, 12);
        return make(r, tx(`Cada 1000 m hace 6 °C menos. En el valle hay ${t} °C. ¿Y ${k * 500} m más arriba?`, `1000 m-ro 6 °C gutxiago. Haranean ${t} °C daude. Eta ${k * 500} m gorago?`, `Every 1000 m it is 6 °C colder. The valley is at ${t} °C. And ${k * 500} m higher?`), deg(t - 3 * k), [deg(t - 6 * k), deg(t + 3 * k)], tx('500 m son la mitad: 3 grados menos.', '500 m erdia dira: 3 gradu gutxiago.', '500 m is half of that: 3 degrees less.'), [same(`${k * 500} ÷ 500 = ${k}`), same(`${k} × 3 = ${3 * k}`), same(`${t} − ${3 * k} = ${minus(t - 3 * k)}`)]);
      },
      (r) => {
        const a = -int(r, 2, 9),
          b = -int(r, 2, 9) - 9;
        return make(r, tx(`¿Qué temperatura es más alta?`, `Zein tenperatura da altuagoa?`, `Which temperature is higher?`), deg(a), [deg(b), deg(b - 4)], tx('En los negativos, el que está más cerca de cero es mayor.', 'Negatiboetan, zerotik hurbilen dagoena handiagoa da.', 'With negatives, the one nearer to zero is greater.'), [same(`${minus(a)} > ${minus(b)} > ${minus(b - 4)}`)]);
      },
    ],
  ],
  laguntza: [
    [
      (r) => make(r, tx('Alguien necesita ayuda urgente. ¿A qué número llamas?', 'Norbaitek premiazko laguntza behar du. Zein zenbakira deitzen duzu?', 'Someone needs urgent help. Which number do you call?'), same('112'), [same('010'), same('360')], tx('Es el mismo en toda Europa.', 'Europa osoan berdina da.', 'It is the same all over Europe.'), [tx('112: es gratis y contesta día y noche.', '112: doakoa da, eta gau eta egun erantzuten du.', '112: it is free and answers day and night.')]),
      (r) => make(r, tx('Tienes frío en la nieve. ¿Qué haces primero?', 'Hotz zara elurretan. Zer egiten duzu lehenik?', 'You are cold in the snow. What do you do first?'), tx('Abrigarte y ponerte a cubierto', 'Jantzi eta babestu', 'Wrap up and take cover'), [tx('Quitarte el abrigo', 'Berokia kendu', 'Take off your coat'), tx('Dormir en la nieve', 'Elurretan lo egin', 'Sleep in the snow')], tx('Hay que conservar el calor del cuerpo.', 'Gorputzaren beroa gorde behar da.', 'You need to keep your body heat.'), [tx('Ropa seca, un sitio sin viento y todos juntos.', 'Arropa lehorra, haizerik gabeko lekua eta denak elkarrekin.', 'Dry clothes, a place out of the wind and everyone close together.')]),
      (r) => make(r, tx('Te has quemado un poco un dedo. ¿Qué haces?', 'Hatza pixka bat erre duzu. Zer egiten duzu?', 'You have burnt your finger a little. What do you do?'), tx('Ponerlo bajo agua fresca', 'Ur freskoaren azpian jarri', 'Hold it under cool water'), [tx('Taparlo con lana', 'Artilez estali', 'Cover it with wool'), tx('Soplar y seguir', 'Putz egin eta jarraitu', 'Blow on it and go on')], tx('Hay que quitarle el calor poco a poco.', 'Beroa pixkanaka kendu behar zaio.', 'The heat has to be taken away little by little.'), [tx('Agua fresca del grifo durante unos 20 minutos, y avisa a una persona adulta.', 'Iturriko ur freskoa 20 minutu inguruz, eta abisatu heldu bati.', 'Cool tap water for about 20 minutes, and tell an adult.')]),
      (r) => make(r, tx('Una amiga se marea. ¿Qué hacéis?', 'Lagun bat zorabiatu da. Zer egingo duzue?', 'A friend feels dizzy. What do you do?'), tx('Que se siente o se tumbe', 'Eseri edo etzan dadila', 'Get her to sit or lie down'), [tx('Correr juntas', 'Elkarrekin korrika egin', 'Go for a run together'), tx('Dejarla sola', 'Bakarrik utzi', 'Leave her alone')], tx('Así no se cae ni se golpea.', 'Horrela ez da erori ez kolperik hartuko.', 'That way she will not fall and get hurt.'), [tx('Sentada o tumbada, con aire fresco y acompañada. Y avisa a una persona adulta.', 'Eserita edo etzanda, aire freskoarekin eta lagunduta. Eta abisatu heldu bati.', 'Sitting or lying down, with fresh air and company. And tell an adult.')]),
    ],
    [
      (r) => make(r, tx('Llamas al 112. ¿Qué dices primero?', '112ra deitzen duzu. Zer esaten duzu lehenik?', 'You call 112. What do you say first?'), tx('Dónde estás y qué pasa', 'Non zauden eta zer gertatzen den', 'Where you are and what is wrong'), [tx('Tu color favorito', 'Zure kolore gogokoena', 'Your favourite colour'), tx('Nada, y cuelgas', 'Ezer ez, eta eseki', 'Nothing, and hang up')], tx('Sin una cosa no pueden encontrarte.', 'Gauza bat gabe ezin zaituzte aurkitu.', 'Without one thing they cannot find you.'), [tx('Lugar, qué ha pasado y cuántas personas hay.', 'Lekua, zer gertatu den eta zenbat pertsona dauden.', 'Place, what happened and how many people.'), tx('No cuelgues hasta que te lo digan.', 'Ez eseki esaten dizuten arte.', 'Do not hang up until they tell you.')]),
      (r) => make(r, tx('Una herida pequeña y sucia. ¿Qué se hace?', 'Zauri txiki eta zikina. Zer egiten da?', 'A small dirty cut. What do you do?'), tx('Lavarla con agua y jabón', 'Urez eta xaboiz garbitu', 'Wash it with soap and water'), [tx('Taparla sin limpiar', 'Garbitu gabe estali', 'Cover it without cleaning'), tx('Echarle tierra', 'Lurra bota', 'Put soil on it')], tx('Los microbios entran con la suciedad.', 'Mikrobioak zikinkeriarekin sartzen dira.', 'Germs get in with the dirt.'), [tx('Primero limpiar, después tapar. Y avisa a una persona adulta.', 'Lehenik garbitu, gero estali. Eta abisatu heldu bati.', 'Clean first, then cover. And tell an adult.')]),
      (r) => make(r, tx('En un accidente, ¿qué va antes de todo?', 'Istripu batean, zer da lehenengoa?', 'In an accident, what comes first of all?'), tx('Que no haya más peligro', 'Arrisku gehiagorik ez egotea', 'Making sure there is no more danger'), [tx('Hacer una foto', 'Argazki bat egin', 'Taking a photo'), tx('Mover a la persona', 'Pertsona mugitu', 'Moving the person')], tx('Proteger, avisar y ayudar.', 'Babestu, abisatu eta lagundu.', 'Protect, call and help.'), [tx('Si tú también te haces daño, nadie podrá ayudar.', 'Zuk ere min hartzen baduzu, inork ezin izango du lagundu.', 'If you get hurt too, nobody will be able to help.')]),
      (r) => make(r, tx('Un golpe en la pierna se está hinchando. ¿Qué ayuda?', 'Hankako kolpe bat puzten ari da. Zerk laguntzen du?', 'A knock on the leg is swelling. What helps?'), tx('Frío envuelto en un paño', 'Hotza, oihal batean bilduta', 'Something cold wrapped in a cloth'), [tx('Una manta caliente', 'Manta bero bat', 'A warm blanket'), tx('Saltar un rato', 'Pixka batean jauzi egin', 'Jumping for a while')], tx('Lo frío hace que llegue menos sangre a la zona.', 'Hotzak odol gutxiago iristea eragiten du.', 'Cold makes less blood reach the area.'), [tx('Con un paño, para que el hielo no dañe la piel. Unos 10 minutos.', 'Oihalarekin, izotzak azala mindu ez dezan. 10 minutu inguru.', 'With a cloth, so that the ice does not hurt the skin. About 10 minutes.')]),
    ],
    [
      (r) => make(r, tx('¿Por qué la manta de rescate es brillante?', 'Zergatik egiten du distira erreskate-mantak?', 'Why is a rescue blanket shiny?'), tx('Devuelve el calor del cuerpo', 'Gorputzaren beroa itzultzen du', 'It reflects body heat'), [tx('Da calor por sí sola', 'Berez ematen du beroa', 'It makes heat by itself'), tx('Absorbe el agua', 'Ura xurgatzen du', 'It soaks up water')], tx('Un espejo hace lo mismo con la luz.', 'Ispilu batek gauza bera egiten du argiarekin.', 'A mirror does the same with light.'), [tx('El metal refleja la radiación de calor, y así se pierde menos.', 'Metalak bero-erradiazioa islatzen du, eta horrela gutxiago galtzen da.', 'Metal reflects heat radiation, so less is lost.')]),
      (r) => make(r, tx('En el pico cuesta respirar. ¿Por qué?', 'Gailurrean arnasa hartzea kosta egiten da. Zergatik?', 'On the peak it is hard to breathe. Why?'), tx('El aire está menos denso', 'Airea ez da hain trinkoa', 'The air is thinner'), [tx('No hay aire', 'Ez dago airerik', 'There is no air'), tx('El aire pesa más', 'Aireak gehiago pisatzen du', 'The air is heavier')], tx('Cuanto más alto, menos aire tienes encima.', 'Zenbat eta gorago, orduan eta aire gutxiago duzu gainean.', 'The higher you go, the less air is above you.'), [tx('Con menos presión, en cada respiración entra menos oxígeno.', 'Presio txikiagoarekin, arnasaldi bakoitzean oxigeno gutxiago sartzen da.', 'With less pressure, each breath brings in less oxygen.')]),
      (r) => make(r, tx('Una herida sangra bastante. ¿Qué se hace mientras llega ayuda?', 'Zauri batek odol dezente dario. Zer egin laguntza iritsi bitartean?', 'A cut is bleeding quite a lot. What do you do until help comes?'), tx('Apretar con un paño limpio', 'Oihal garbi batekin estutu', 'Press with a clean cloth'), [tx('Mirarla cada segundo', 'Segundoro begiratu', 'Look at it every second'), tx('Mover mucho la zona', 'Asko mugitu', 'Move that part a lot')], tx('La presión ayuda a que la sangre se pare.', 'Presioak odola gelditzen laguntzen du.', 'Pressure helps the blood to stop.'), [tx('Aprieta sin soltar, llama al 112 y avisa a una persona adulta.', 'Estutu askatu gabe, deitu 112ra eta abisatu heldu bati.', 'Press without letting go, call 112 and tell an adult.')]),
    ],
  ],
  zatiki: [
    [
      (r) => {
        const n = pick(r, [200, 400, 600, 800]),
          h = r() < 0.5;
        return make(r, h ? tx(`La mitad de ${n} litros, ¿cuánto es?`, `Zenbat da ${n} litroren erdia?`, `How much is half of ${n} litres?`) : tx(`Un cuarto de ${n} litros, ¿cuánto es?`, `Zenbat da ${n} litroren laurdena?`, `How much is a quarter of ${n} litres?`), unit(n / (h ? 2 : 4), 'l'), [unit(n / (h ? 4 : 2), 'l'), unit(n / (h ? 2 : 4) + 20, 'l')], h ? tx('Reparte en 2 partes iguales.', 'Banatu 2 zati berdinetan.', 'Share into 2 equal parts.') : tx('Haz la mitad de la mitad.', 'Egin erdiaren erdia.', 'Take half of the half.'), h ? [same(`${n} ÷ 2 = ${n / 2}`)] : [same(`${n} ÷ 2 = ${n / 2}`), same(`${n / 2} ÷ 2 = ${n / 4}`)]);
      },
      (r) => make(r, tx('Una pizza en 4 trozos iguales. Comes 1. ¿Qué parte es?', 'Pizza bat 4 zati berdinetan. 1 jaten duzu. Zer zati da?', 'A pizza in 4 equal slices. You eat 1. What part is it?'), same('1/4'), [same('1/2'), same('4/1')], tx('Abajo va en cuántas partes se corta.', 'Behean doa zenbat zatitan mozten den.', 'The bottom number says how many parts there are.'), [same('1 / 4')]),
    ],
    [
      (r) => {
        const n = pick(r, [400, 800, 1200]),
          [a, b] = pick(r, [[3, 4], [2, 4], [1, 4]] as const);
        return make(r, tx(`¿Cuánto es ${a}/${b} de ${n} litros?`, `Zenbat da ${n} litroren ${a}/${b}?`, `How much is ${a}/${b} of ${n} litres?`), unit((n / b) * a, 'l'), [unit(n / b + (a === 1 ? 50 : 0), 'l'), unit(n - (n / b) * a + (a === 2 ? 100 : 0), 'l'), unit((n / b) * a + 100, 'l')], tx(`Divide entre ${b} y coge ${a}.`, `Egin ${b} zati berdin eta hartu ${a}.`, `Divide by ${b} and take ${a}.`), [same(`${n} ÷ ${b} = ${n / b}`), same(`${n / b} × ${a} = ${(n / b) * a}`)]);
      },
      (r) => {
        const [g, b1, b2] = pick(r, [['1/2', '1/3', '1/4'], ['3/4', '1/2', '1/4'], ['2/3', '1/3', '1/6']]);
        return make(r, tx('¿Qué fracción es la mayor?', 'Zein zatiki da handiena?', 'Which fraction is the greatest?'), same(g), [same(b1), same(b2)], tx('Dibuja el mismo depósito y llena cada parte.', 'Marraztu depositu bera eta bete zati bakoitza.', 'Draw the same tank and fill each part.'), [same(`${g} > ${b1} > ${b2}`)]);
      },
    ],
    [
      (r) => {
        const [a, b, c, bad] = pick(r, [['1/2', '1/4', '3/4', '2/6'], ['1/3', '1/6', '1/2', '2/9'], ['1/2', '1/3', '5/6', '2/5'], ['3/8', '1/4', '5/8', '4/12']]);
        return make(r, same(`${a} + ${b} = ?`), same(c), [same(bad), same('1')], tx('Primero haz que las dos tengan partes iguales.', 'Lehenik, jarri biak zati berdinetan.', 'First make both into parts of the same size.'), [tx('No se suman los de abajo: se busca un denominador común.', 'Behekoak ez dira batzen: izendatzaile komuna bilatzen da.', 'You do not add the bottom numbers: find a common one.'), same(`${a} + ${b} = ${c}`)]);
      },
      (r) => {
        const n = pick(r, [600, 900, 1200]),
          k = pick(r, [3, 5, 6]);
        const g = (n * (k - 1)) / k;
        return make(r, tx(`El cubo lleva ${n} l y pierde 1/${k}. ¿Cuánto queda?`, `Ontziak ${n} l daramatza eta 1/${k} galtzen du. Zenbat geratzen da?`, `The bucket holds ${n} l and loses 1/${k}. How much is left?`), unit(g, 'l'), [unit(n / k, 'l'), unit(n - k * 10, 'l')], tx('Calcula lo que pierde y réstalo.', 'Kalkulatu galtzen duena eta kendu.', 'Work out what is lost and take it away.'), [same(`${n} ÷ ${k} = ${n / k}`), same(`${n} − ${n / k} = ${g}`)]);
      },
    ],
  ],
  bela: [
    [
      (r) => make(r, tx('¿Cómo se llama la parte de delante de un barco?', 'Nola du izena itsasontziaren aurreko aldeak?', 'What is the front of a boat called?'), tx('Proa', 'Branka', 'Bow'), [tx('Popa', 'Txopa', 'Stern'), tx('Botavara', 'Botabara', 'Boom')], tx('Es la punta que corta el agua.', 'Ura mozten duen punta da.', 'It is the point that cuts the water.'), [tx('Delante, proa. Detrás, popa.', 'Aurrean, branka. Atzean, txopa.', 'In front, the bow. Behind, the stern.')]),
      (r) => make(r, tx('¿Qué cabo abre y cierra la vela?', 'Zein sokak ireki eta ixten du bela?', 'Which rope lets the sail in and out?'), tx('La escota', 'Eskota', 'The sheet'), [tx('La orza', 'Orza', 'The centreboard'), tx('El mástil', 'Masta', 'The mast')], tx('La llevas en la mano mientras navegas.', 'Eskuan daramazu nabigatzean.', 'You hold it in your hand as you sail.'), [tx('Tirar de la escota es cazar. Soltarla es largar.', 'Eskotari tiratzea biltzea da. Askatzea, larga uztea.', 'You pull the sheet in, or you ease it out.')]),
      (r) => make(r, tx('¿Qué te pones siempre antes de subir a un velero?', 'Zer janzten duzu beti belaontzira igo aurretik?', 'What do you always put on before boarding a sailing boat?'), tx('El chaleco salvavidas', 'Salbamendu-jaka', 'A life jacket'), [tx('Unas aletas', 'Hegatsak', 'Flippers'), tx('Una capa', 'Kapa bat', 'A cape')], tx('Te ayuda a flotar.', 'Flotatzen laguntzen dizu.', 'It helps you float.'), [tx('También lo lleva quien nada muy bien: un golpe puede pasar a cualquiera.', 'Ondo igeri egiten duenak ere eramaten du: kolpe bat edonork har dezake.', 'Good swimmers wear one too: anybody can take a knock.')]),
    ],
    [
      (r) => make(r, tx('Miras hacia la proa. ¿Qué lado es babor?', 'Brankari begira zaude. Zein alde da ababor?', 'You are facing the bow. Which side is port?'), tx('La izquierda', 'Ezkerra', 'Left'), [tx('La derecha', 'Eskuina', 'Right'), tx('Detrás', 'Atzea', 'Behind')], tx('Estribor es la derecha.', 'Istribor eskuina da.', 'Starboard is the right.'), [tx('Babor es la izquierda y su luz es roja. La de estribor es verde.', 'Ababor ezkerra da eta argi gorria du. Istriborrekoa berdea da.', 'Port is left and its light is red. The starboard one is green.')]),
      (r) => make(r, tx('Navegas y la vela flamea como una bandera. ¿Qué haces?', 'Nabigatzen ari zara eta belak dardar egiten du. Zer egiten duzu?', 'You are sailing and the sail flaps like a flag. What do you do?'), tx('Cazar la escota', 'Eskota bildu', 'Pull in the sheet'), [tx('Largar la escota', 'Eskota askatu', 'Ease the sheet'), tx('Subir la orza', 'Orza igo', 'Raise the centreboard')], tx('Está demasiado suelta.', 'Askeegi dago.', 'It is too loose.'), [tx('Tira hasta que deje de temblar, y ni un poco más.', 'Tiratu dardarari utzi arte, eta ez gehiago.', 'Pull until it stops shaking, and no more.')]),
      (r) => make(r, tx('Empujas la caña del timón a la derecha. ¿Hacia dónde gira la proa?', 'Lema-besoa eskuinera bultzatzen duzu. Nora biratzen du brankak?', 'You push the tiller to the right. Which way does the bow turn?'), tx('A la izquierda', 'Ezkerrera', 'To the left'), [tx('A la derecha', 'Eskuinera', 'To the right'), tx('Sigue recta', 'Zuzen doa', 'Straight on')], tx('La caña va al revés que la proa.', 'Lema-besoa brankaren kontra doa.', 'The tiller goes the opposite way to the bow.'), [tx('La pala va al otro lado que la caña, y el agua empuja la popa.', 'Lemaren pala besoaren beste aldera doa, eta urak txopa bultzatzen du.', 'The blade goes to the other side, and the water pushes the stern.')]),
    ],
    [
      (r) => make(r, tx('La meta está justo de donde viene el viento. ¿Cómo llegas a vela?', 'Helmuga haizea datorren lekuan dago. Nola iristen zara belaz?', 'The finish is exactly where the wind comes from. How do you sail there?'), tx('En zigzag', 'Sigi-sagan', 'In a zigzag'), [tx('En línea recta', 'Zuzenean', 'In a straight line'), tx('Hacia atrás', 'Atzeraka', 'Backwards')], tx('Ningún velero avanza con la proa al viento.', 'Belaontzirik ez doa aurrera branka haizeari begira.', 'No sailing boat moves forward with its bow to the wind.'), [tx('Se ciñe a unos 45° hacia un lado y luego hacia el otro.', '45° inguru alde batera eta gero bestera.', 'You sail about 45° to one side and then to the other.')]),
      (r) => make(r, tx('Dos veleros se cruzan. ¿Quién cede el paso?', 'Bi belaontzi gurutzatzen dira. Nork uzten dio pasatzen besteari?', 'Two sailing boats meet. Who gives way?'), tx('El que recibe el viento por babor', 'Haizea ababorretik duenak', 'The one with the wind on its port side'), [tx('El que recibe el viento por estribor', 'Haizea istriborretik duenak', 'The one with the wind on its starboard side'), tx('El más grande', 'Handienak', 'The biggest one')], tx('Babor es la izquierda.', 'Ababor ezkerra da.', 'Port is the left.'), [tx('Amurado a babor cede. Amurado a estribor tiene preferencia.', 'Haizea ababorretik: pasatzen utzi. Istriborretik: lehentasuna.', 'Port tack gives way. Starboard tack has right of way.')]),
      (r) => {
        const n = pick(r, [5, 10, 20]);
        return make(r, tx(`Un nudo son 1,85 km/h. ¿Cuánto son ${n} nudos?`, `Korapilo bat 1,85 km/h da. Zenbat dira ${n} korapilo?`, `One knot is 1.85 km/h. How much is ${n} knots?`), tx(`${String(n * 1.85).replace('.', ',')} km/h`, `${String(n * 1.85).replace('.', ',')} km/h`, `${n * 1.85} km/h`), [same(`${n} km/h`), same(`${n * 10} km/h`)], tx('Casi el doble.', 'Ia bikoitza.', 'Almost double.'), [tx(`${n} × 1,85 = ${String(n * 1.85).replace('.', ',')}`, `${n} × 1,85 = ${String(n * 1.85).replace('.', ',')}`, `${n} × 1.85 = ${n * 1.85}`)]);
      },
    ],
  ],
};

import { pick, shuffle, tx, type Rng, type Text } from '../grand/logic/util';
import type { Ask, Travel } from './lamps';

// This file is read by lamps.ts, so it brings its own small helpers.
const same = (s: string | number) => tx(String(s), String(s), String(s));
const dec = (n: number) => String(Math.round(n * 100) / 100);
const n3 = (n: number, u = ''): Text => tx(dec(n).replace('.', ',') + u, dec(n).replace('.', ',') + u, dec(n) + u);
/** Prices always show their cents when there are any. */
export const euros = (c: number): Text => {
  const s = c % 100 ? (c / 100).toFixed(2) : String(c / 100);
  return tx(s.replace('.', ',') + ' €', s.replace('.', ',') + ' €', '€' + s);
};
function make(r: Rng, text: Text, good: Text, bad: Text[], hint: Text, steps: Text[]): Ask {
  const seen = new Set([good.es]),
    wrong = bad.filter((b) => !seen.has(b.es) && seen.add(b.es)).slice(0, 2),
    options = shuffle(r, [good, ...wrong]);
  return { text, options, right: options.indexOf(good), hint, steps };
}
export const winds: Text[] = [
  tx('Norte', 'Iparra', 'North'),
  tx('Noreste', 'Ipar-ekialdea', 'North-east'),
  tx('Este', 'Ekialdea', 'East'),
  tx('Sureste', 'Hego-ekialdea', 'South-east'),
  tx('Sur', 'Hegoa', 'South'),
  tx('Suroeste', 'Hego-mendebaldea', 'South-west'),
  tx('Oeste', 'Mendebaldea', 'West'),
  tx('Noroeste', 'Ipar-mendebaldea', 'North-west'),
];
const side = (right: boolean) => (right ? tx('derecha', 'eskuinera', 'right') : tx('izquierda', 'ezkerrera', 'left'));
const compass = tx('Imagina la brújula: norte arriba, este a la derecha, sur abajo y oeste a la izquierda.', 'Irudikatu iparrorratza: iparra goian, ekialdea eskuinean, hegoa behean eta mendebaldea ezkerrean.', 'Picture the compass: north up, east right, south down, west left.');
const int = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
type Bank = ((r: Rng) => Ask)[];
export const travelBanks: Record<Travel, Bank[]> = {
  norabide: [
    [
      (r) => {
        const a = int(r, 0, 3) * 2,
          right = r() < 0.5,
          b = (a + (right ? 2 : 6)) % 8,
          s = side(right);
        return make(r, tx(`Vuelas hacia el ${winds[a].es.toLowerCase()} y giras un cuarto de vuelta a la ${s.es}. ¿Hacia dónde vas?`, `Hegan zoaz. Norabidea: ${winds[a].eu.toLowerCase()}. Bira laurden bat egiten duzu ${s.eu}. Nora zoaz orain?`, `You fly ${winds[a].en.toLowerCase()} and make a quarter turn to the ${s.en}. Where are you heading?`), winds[b], [winds[(b + 4) % 8], winds[(a + 4) % 8]], compass, [tx('Un cuarto de vuelta te lleva al siguiente punto cardinal.', 'Bira laurden batek hurrengo puntu kardinalera zaramatza.', 'A quarter turn takes you to the next main point.'), tx(`${winds[a].es} → ${winds[b].es}`, `${winds[a].eu} → ${winds[b].eu}`, `${winds[a].en} → ${winds[b].en}`)]);
      },
      (r) => make(r, tx('Por la mañana ves salir el sol. ¿Hacia dónde miras?', 'Goizean eguzkia ateratzen ikusten duzu. Nora begiratzen duzu?', 'In the morning you watch the sun rise. Which way are you facing?'), winds[2], [winds[6], winds[0]], tx('El sol sale por un lado y se pone por el contrario, el oeste.', 'Eguzkia alde batetik ateratzen da eta kontrakotik sartzen da, mendebaldetik.', 'The sun rises on one side and sets on the opposite one, the west.'), [tx('El sol sale por el este.', 'Eguzkia ekialdetik ateratzen da.', 'The sun rises in the east.')]),
    ],
    [
      (r) => {
        const a = int(r, 0, 3) * 2 + 1,
          b = (a + 7) % 8,
          c = (a + 1) % 8;
        return make(r, tx(`¿Qué rumbo está justo entre ${winds[b].es.toLowerCase()} y ${winds[c].es.toLowerCase()}?`, `Zein norabide dago ${winds[b].eu.toLowerCase()} eta ${winds[c].eu.toLowerCase()} artean?`, `Which heading is halfway between ${winds[b].en.toLowerCase()} and ${winds[c].en.toLowerCase()}?`), winds[a], [winds[(a + 4) % 8], winds[(a + 2) % 8]], tx('Su nombre junta los dos.', 'Bere izenak biak elkartzen ditu.', 'Its name joins the two.'), [winds[a]]);
      },
      (r) => {
        const a = int(r, 0, 7),
          b = (a + 4) % 8;
        return make(r, tx(`Fuiste hacia el ${winds[a].es.toLowerCase()}. ¿Qué rumbo te lleva de vuelta?`, `Joateko norabidea: ${winds[a].eu.toLowerCase()}. Zein norabidek zaramatza itzulera?`, `You went ${winds[a].en.toLowerCase()}. Which heading takes you back?`), winds[b], [winds[(a + 2) % 8], winds[(a + 6) % 8]], tx('Volver es media vuelta: el lado contrario de la brújula.', 'Itzultzea bira erdia da: iparrorratzaren beste aldea.', 'Going back is half a turn: the other side of the compass.'), [tx(`Lo contrario de ${winds[a].es.toLowerCase()} es ${winds[b].es.toLowerCase()}.`, `${winds[a].eu} ↔ ${winds[b].eu}`, `The opposite of ${winds[a].en.toLowerCase()} is ${winds[b].en.toLowerCase()}.`)]);
      },
    ],
    [
      (r) => {
        const a = int(r, 0, 7) * 45,
          t = pick(r, [45, 90, 135]),
          b = (a + t) % 360;
        return make(r, tx(`Llevas rumbo ${a}° y giras ${t}° a la derecha. ¿Nuevo rumbo?`, `${a}°-ko norabidea duzu eta ${t}° biratzen duzu eskuinera. Norabide berria?`, `Your heading is ${a}° and you turn ${t}° right. New heading?`), same(b + '°'), [same(((a - t + 360) % 360) + '°'), same(((b + 180) % 360) + '°'), same(((b + 45) % 360) + '°')], tx('A la derecha se suma. Si pasas de 360, empiezas otra vez desde 0.', 'Eskuinera batu egiten da. 360tik pasatzen bazara, berriro 0tik hasi.', 'Turning right adds. Past 360, start again from 0.'), [same(`${a} + ${t} = ${a + t}`), ...(a + t >= 360 ? [same(`${a + t} − 360 = ${b}`)] : [])]);
      },
      (r) => {
        const i = pick(r, [1, 2, 3, 5, 6, 7]);
        return make(r, tx(`Norte es 0° y se cuenta hacia la derecha. ¿Qué rumbo es ${i * 45}°?`, `Iparra 0° da eta eskuinera zenbatzen da. Zein norabide da ${i * 45}°?`, `North is 0° and you count to the right. Which heading is ${i * 45}°?`), winds[i], [winds[(i + 4) % 8], winds[(8 - i) % 8], winds[(i + 1) % 8]], tx('El este es 90°, el sur 180° y el oeste 270°.', 'Ekialdea 90° da, hegoa 180° eta mendebaldea 270°.', 'East is 90°, south 180° and west 270°.'), [tx(`${i * 45}° = ${winds[i].es.toLowerCase()}`, `${i * 45}° = ${winds[i].eu.toLowerCase()}`, `${i * 45}° = ${winds[i].en.toLowerCase()}`)]);
      },
    ],
  ],
  denbora: [
    [
      (r) => {
        const v = pick(r, [40, 50, 60, 80]),
          h = int(r, 2, 4);
        return make(r, tx(`Vas a ${v} km/h durante ${h} horas. ¿Cuántos kilómetros haces?`, `${v} km/h-ko abiaduran zoaz ${h} orduz. Zenbat kilometro egiten dituzu?`, `You go at ${v} km/h for ${h} hours. How many kilometres?`), n3(v * h, ' km'), [n3(v + h, ' km'), n3(v * (h - 1), ' km'), n3(v * (h + 1), ' km')], tx(`Cada hora haces ${v} km.`, `Ordu bakoitzean ${v} km egiten dituzu.`, `Every hour you do ${v} km.`), [same(`${v} × ${h} = ${v * h}`)]);
      },
      (r) => {
        const v = pick(r, [60, 80, 100, 120]);
        return make(r, tx(`Un avión hace ${v * 2} km en 1 hora. ¿Y en media hora?`, `Hegazkin batek ${v * 2} km egiten ditu ordubetean. Eta ordu erdian?`, `A plane does ${v * 2} km in 1 hour. And in half an hour?`), n3(v, ' km'), [n3(v * 4, ' km'), n3(v / 2, ' km')], tx('Media hora es la mitad del tiempo.', 'Ordu erdia denboraren erdia da.', 'Half an hour is half the time.'), [same(`${v * 2} ÷ 2 = ${v}`)]);
      },
    ],
    [
      (r) => {
        const v = pick(r, [60, 120, 180]),
          m = pick(r, [20, 30, 40, 10]),
          d = (v * m) / 60;
        return make(r, tx(`Son ${d} km a ${v} km/h. ¿Cuántos minutos tardas?`, `${d} km dira, ${v} km/h-ko abiaduran. Zenbat minutu behar dituzu?`, `It is ${d} km at ${v} km/h. How many minutes?`), n3(m, ' min'), [n3(m * 2, ' min'), n3(m + 5, ' min')], tx(`A ${v} km/h haces ${v / 60} km cada minuto.`, `${v} km/h-ko abiaduran ${v / 60} km egiten dituzu minutuko.`, `At ${v} km/h you do ${v / 60} km every minute.`), [same(`${v} ÷ 60 = ${v / 60}`), same(`${d} ÷ ${v / 60} = ${m}`)]);
      },
      (r) => {
        const h = int(r, 8, 17),
          m = pick(r, [15, 25, 40, 45]),
          t = pick(r, [30, 35, 50]),
          e = h * 60 + m + t,
          f = (q: number) => `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`;
        return make(r, tx(`Sales a las ${f(h * 60 + m)} y el viaje dura ${t} minutos. ¿A qué hora llegas?`, `Irteera: ${f(h * 60 + m)}. Bidaiak ${t} minutu irauten du. Zein ordutan iristen zara?`, `You leave at ${f(h * 60 + m)} and the trip takes ${t} minutes. When do you arrive?`), same(f(e)), [same(f(e + 10)), same(f(e - 60)), same(f(e - 10))], tx('Llega primero a la hora en punto y suma lo que falta.', 'Heldu lehenik ordu puntura eta batu falta dena.', 'Get to the full hour first, then add the rest.'), [same(`${m} + ${t} = ${m + t}`), ...(m + t >= 60 ? [same(`${m + t} − 60 = ${m + t - 60}`)] : []), same(f(e))]);
      },
    ],
    [
      (r) => {
        const v = pick(r, [80, 100, 120]),
          h = pick(r, [1.5, 2.5, 0.75]);
        return make(r, tx(`Recorres ${v * h} km a ${v} km/h. ¿Cuántas horas tardas?`, `${v * h} km egiten dituzu, ${v} km/h-ko abiaduran. Zenbat ordu behar dituzu?`, `You travel ${v * h} km at ${v} km/h. How many hours?`), n3(h, ' h'), [n3(h + 0.5, ' h'), n3(h * 2, ' h')], tx('Tiempo = distancia ÷ velocidad.', 'Denbora = distantzia ÷ abiadura.', 'Time = distance ÷ speed.'), [tx(`${v * h} ÷ ${v} = ${dec(h).replace('.', ',')}`, `${v * h} ÷ ${v} = ${dec(h).replace('.', ',')}`, `${v * h} ÷ ${v} = ${dec(h)}`)]);
      },
      (r) => {
        const l = pick(r, [12, 15, 20]),
          k = int(r, 3, 6);
        return make(r, tx(`El avión gasta ${l} litros cada 100 km. ¿Cuánto gasta en ${k * 50} km?`, `Hegazkinak ${l} litro gastatzen ditu 100 km-ro. Zenbat gastatzen du ${k * 50} km-tan?`, `The plane uses ${l} litres every 100 km. How much for ${k * 50} km?`), n3((l * k) / 2, ' l'), [n3(l * k, ' l'), n3((l * k) / 2 + l, ' l')], tx(`Cada 50 km gasta la mitad: ${dec(l / 2).replace('.', ',')} litros.`, `50 km-ro erdia gastatzen du: ${dec(l / 2).replace('.', ',')} litro.`, `Every 50 km it uses half: ${dec(l / 2)} litres.`), [tx(`${k} × ${dec(l / 2).replace('.', ',')} = ${dec((l * k) / 2).replace('.', ',')}`, `${k} × ${dec(l / 2).replace('.', ',')} = ${dec((l * k) / 2).replace('.', ',')}`, `${k} × ${dec(l / 2)} = ${dec((l * k) / 2)}`)]);
      },
    ],
  ],
  prezio: [
    [
      (r) => {
        const n = int(r, 3, 6),
          p = int(r, 2, 5);
        return make(r, tx(`${n} cestas a ${p} € cada una. ¿Cuánto es?`, `${n} saski, bakoitza ${p} €. Zenbat da?`, `${n} baskets at €${p} each. How much is it?`), euros(n * p * 100), [euros((n + p) * 100), euros((n * p + p) * 100), euros((n * p - p) * 100)], tx(`Son ${n} veces ${p}.`, `${n} aldiz ${p} da.`, `It is ${n} times ${p}.`), [same(`${n} × ${p} = ${n * p}`)]);
      },
      (r) => {
        const c = int(r, 11, 18);
        return make(r, tx(`Cuesta ${c} € y pagas con 20 €. ¿Qué cambio te dan?`, `${c} € balio du eta 20 € ematen dituzu. Zenbat itzultzen dizute?`, `It costs €${c} and you pay with €20. How much change?`), euros((20 - c) * 100), [euros((21 - c) * 100), euros((30 - c) * 100)], tx(`Cuenta desde ${c} hasta 20.`, `Zenbatu ${c}(e)tik 20ra.`, `Count from ${c} up to 20.`), [same(`20 − ${c} = ${20 - c}`)]);
      },
    ],
    [
      (r) => {
        const a = pick(r, [250, 375, 420, 180]),
          b = pick(r, [150, 230, 320, 495]);
        return make(r, tx(`Compras por ${euros(a).es} y por ${euros(b).es}. ¿Cuánto pagas?`, `${euros(a).eu} eta ${euros(b).eu} gastatzen dituzu. Zenbat ordaintzen duzu?`, `You buy things for ${euros(a).en} and ${euros(b).en}. How much do you pay?`), euros(a + b), [euros(a + b - 100), euros(a + b + 10)], tx('Suma los euros por un lado y los céntimos por otro.', 'Batu euroak alde batetik eta zentimoak bestetik.', 'Add the euros and the cents separately.'), [euros(a + b)]);
      },
      (r) => {
        const c = pick(r, [640, 725, 385, 860]);
        return make(r, tx(`Cuesta ${euros(c).es} y pagas con 10 €. ¿Cambio?`, `${euros(c).eu} balio du eta 10 € ematen dituzu. Buelta?`, `It costs ${euros(c).en} and you pay with €10. Change?`), euros(1000 - c), [euros(1100 - c), euros(1000 - c + 20)], tx('Sube primero hasta el euro entero.', 'Igo lehenik euro osora.', 'Go up to the full euro first.'), [tx(`${euros(c).es} → ${Math.ceil(c / 100)} € → 10 €`, `${euros(c).eu} → ${Math.ceil(c / 100)} € → 10 €`, `${euros(c).en} → €${Math.ceil(c / 100)} → €10`), euros(1000 - c)]);
      },
    ],
    [
      (r) => {
        const p = pick(r, [20, 40, 60, 80]),
          d = pick(r, [10, 25, 50]);
        return make(r, tx(`Vale ${p} € y tiene un ${d} % de descuento. ¿Cuánto pagas?`, `${p} € balio du eta % ${d}ko beherapena du. Zenbat ordaintzen duzu?`, `It costs €${p} with ${d}% off. How much do you pay?`), euros(p * (100 - d)), [euros(p * d), euros(Math.max(1, p - d) * 100), euros(p * (100 - d) + 300), euros(p * (100 - d) + 500)], tx(`Calcula primero el ${d} % y réstalo.`, `Kalkulatu lehenik % ${d} eta kendu.`, `First work out ${d}% and take it away.`), [tx(`${d} % de ${p} = ${dec((p * d) / 100).replace('.', ',')}`, `${p}(r)en % ${d} = ${dec((p * d) / 100).replace('.', ',')}`, `${d}% of ${p} = ${dec((p * d) / 100)}`), euros(p * (100 - d))]);
      },
      (r) => {
        const k = pick(r, [2, 3, 4]),
          p = pick(r, [180, 240, 320]);
        return make(r, tx(`Medio kilo cuesta ${euros(p).es}. ¿Cuánto cuestan ${k} kilos?`, `Kilo erdiak ${euros(p).eu} balio du. Zenbat balio dute ${k} kilok?`, `Half a kilo costs ${euros(p).en}. How much are ${k} kilos?`), euros(p * 2 * k), [euros(p * k), euros(p * (2 * k - 1))], tx('Un kilo son dos medios kilos.', 'Kilo bat bi kilo erdi dira.', 'One kilo is two half kilos.'), [same(`2 × ${k} = ${2 * k}`), euros(p * 2 * k)]);
      },
    ],
  ],
  zama: [
    [
      (r) => {
        const b = int(r, 3, 7),
          n = pick(r, [5, 6, 8, 10]);
        return make(r, tx(`${b} cajas con ${n} manzanas cada una. ¿Cuántas manzanas?`, `${b} kaxa, bakoitzean ${n} sagar. Zenbat sagar?`, `${b} boxes with ${n} apples each. How many apples?`), same(b * n), [same(b * n - n), same(b + n), same(b * n + n)], tx(`Cuenta de ${n} en ${n}.`, `Zenbatu ${n}naka.`, `Count in ${n}s.`), [same(`${b} × ${n} = ${b * n}`)]);
      },
      (r) => {
        const b = int(r, 3, 6),
          n = pick(r, [5, 6, 10]);
        return make(r, tx(`${b * n} manzanas en cajas de ${n}. ¿Cuántas cajas llenas?`, `${b * n} sagar, ${n}ko kaxetan. Zenbat kaxa betetzen dituzu?`, `${b * n} apples in boxes of ${n}. How many boxes do you fill?`), same(b), [same(b + 2), same(b - 1)], tx(`¿Cuántas veces cabe ${n} en ${b * n}?`, `Zenbat aldiz sartzen da ${n} ${b * n}(e)an?`, `How many times does ${n} go into ${b * n}?`), [same(`${b * n} ÷ ${n} = ${b}`)]);
      },
    ],
    [
      (r) => {
        const n = pick(r, [6, 8, 12]),
          b = int(r, 4, 7),
          x = int(r, 1, n - 1);
        return make(r, tx(`Hay que llevar ${b * n + x} manzanas en cajas de ${n}. ¿Cuántas cajas necesitas?`, `${b * n + x} sagar eraman behar dira ${n}ko kaxetan. Zenbat kaxa behar dituzu?`, `You must carry ${b * n + x} apples in boxes of ${n}. How many boxes do you need?`), same(b + 1), [same(b), same(b + 2)], tx('Las que sobran también viajan en una caja.', 'Soberan daudenek ere kaxa bat behar dute.', 'The ones left over need a box too.'), [same(`${b} × ${n} = ${b * n}`), tx(`Sobran ${x}: una caja más.`, `${x} soberan: beste kaxa bat.`, `${x} left over: one more box.`)]);
      },
      (r) => {
        const k = int(r, 2, 5),
          g = pick(r, [250, 500, 750]);
        return make(r, tx(`${k} kg y ${g} g. ¿Cuántos gramos son?`, `${k} kg eta ${g} g. Zenbat gramo dira?`, `${k} kg and ${g} g. How many grams?`), n3(k * 1000 + g, ' g'), [n3(k * 100 + g, ' g'), n3(k * 1000 + g / 10, ' g')], tx('Un kilo son 1000 gramos.', 'Kilo bat 1000 gramo dira.', 'One kilo is 1000 grams.'), [same(`${k} × 1000 = ${k * 1000}`), same(`${k * 1000} + ${g} = ${k * 1000 + g}`)]);
      },
    ],
    [
      (r) => {
        const w = pick(r, [7.5, 12.5, 4.5]),
          n = pick(r, [4, 6, 8]);
        return make(r, tx(`${n} cajas de ${dec(w).replace('.', ',')} kg. ¿Cuánto pesan?`, `${dec(w).replace('.', ',')} kg-ko ${n} kaxa. Zenbat pisatzen dute?`, `${n} boxes of ${dec(w)} kg. How much do they weigh?`), n3(w * n, ' kg'), [n3(w * n + n / 2, ' kg'), n3(Math.floor(w) * n, ' kg')], tx('Multiplica los kilos enteros y luego los medios.', 'Biderkatu kilo osoak eta gero erdiak.', 'Multiply the whole kilos, then the halves.'), [same(`${n} × ${Math.floor(w)} = ${n * Math.floor(w)}`), tx(`${n} × 0,5 = ${n / 2}`, `${n} × 0,5 = ${n / 2}`, `${n} × 0.5 = ${n / 2}`)]);
      },
      (r) => {
        const m = pick(r, [120, 150, 200]),
          w = pick(r, [15, 25, 30]),
          b = Math.floor(m / w);
        return make(r, tx(`El coche puede llevar ${m} kg y cada saco pesa ${w} kg. ¿Cuántos sacos como máximo?`, `Autoak ${m} kg eraman ditzake eta zaku bakoitzak ${w} kg pisatzen du. Gehienez, zenbat zaku?`, `The car can carry ${m} kg and each sack weighs ${w} kg. How many sacks at most?`), same(b), [same(b + 1), same(b - 2)], tx('No te pases del máximo.', 'Ez pasatu gehienezkotik.', 'Do not go over the limit.'), [same(`${b} × ${w} = ${b * w}`), same(`${b + 1} × ${w} = ${(b + 1) * w} > ${m}`)]);
      },
    ],
  ],
  sumendi: [
    [
      (r) => make(r, tx('¿Qué sale de un volcán en erupción?', 'Zer ateratzen da sumendi batetik erupzioan?', 'What comes out of an erupting volcano?'), tx('Lava, ceniza y gases', 'Laba, errautsa eta gasak', 'Lava, ash and gases'), [tx('Agua del mar', 'Itsasoko ura', 'Sea water'), tx('Arena y hielo', 'Harea eta izotza', 'Sand and ice')], tx('Es roca tan caliente que se derrite.', 'Urtzeraino berotutako harria da.', 'It is rock so hot that it melts.'), [tx('La roca derretida sube y sale con gases y ceniza.', 'Harri urtua igo eta gasekin eta errautsarekin ateratzen da.', 'Melted rock rises and comes out with gas and ash.')]),
      (r) => make(r, tx('La lava se enfría. ¿En qué se convierte?', 'Laba hozten da. Zer bihurtzen da?', 'Lava cools down. What does it become?'), tx('En roca', 'Harri', 'Rock'), [tx('En agua', 'Ur', 'Water'), tx('En arena', 'Harea', 'Sand')], tx('Mira el suelo negro de la isla.', 'Begiratu uharteko lur beltzari.', 'Look at the black ground of the island.'), [tx('Al enfriarse se vuelve sólida: basalto, por ejemplo.', 'Hoztean solido bihurtzen da: basalto, adibidez.', 'When it cools it turns solid: basalt, for example.')]),
    ],
    [
      (r) => make(r, tx('Roca derretida bajo tierra se llama…', 'Lurpean dagoen harri urtuari… deitzen zaio', 'Melted rock under the ground is called…'), tx('Magma', 'Magma', 'Magma'), [tx('Lava', 'Laba', 'Lava'), tx('Ceniza', 'Errautsa', 'Ash')], tx('Cambia de nombre al salir a la superficie.', 'Izena aldatzen du azalera ateratzean.', 'It changes its name when it reaches the surface.'), [tx('Dentro es magma. Fuera es lava.', 'Barruan magma da. Kanpoan laba.', 'Inside it is magma. Outside it is lava.')]),
      (r) => make(r, tx('¿Por qué flota la piedra pómez?', 'Zergatik flotatzen du pumita-harriak?', 'Why does pumice float?'), tx('Está llena de agujeros con aire', 'Airezko zuloz beteta dago', 'It is full of holes with air'), [tx('Es de madera', 'Egurrezkoa da', 'It is made of wood'), tx('Está muy caliente', 'Oso bero dago', 'It is very hot')], tx('Los gases dejaron burbujas dentro.', 'Gasek burbuilak utzi zituzten barruan.', 'Gases left bubbles inside.'), [tx('Con tanto aire pesa menos que el agua.', 'Hainbeste airerekin urak baino gutxiago pisatzen du.', 'With so much air it weighs less than water.')]),
    ],
    [
      (r) => make(r, tx('¿Qué tipo de roca es el basalto?', 'Zer motatako harria da basaltoa?', 'What kind of rock is basalt?'), tx('Magmática', 'Magmatikoa', 'Igneous'), [tx('Sedimentaria', 'Sedimentarioa', 'Sedimentary'), tx('Metamórfica', 'Metamorfikoa', 'Metamorphic')], tx('Se forma cuando se enfría el magma.', 'Magma hoztean sortzen da.', 'It forms when magma cools.'), [tx('Del magma: roca magmática. De capas de arena o barro: sedimentaria.', 'Magmatik: harri magmatikoa. Harea edo lokatz geruzetatik: sedimentarioa.', 'From magma: igneous. From layers of sand or mud: sedimentary.')]),
      (r) => make(r, tx('¿Dónde hay más volcanes?', 'Non daude sumendi gehien?', 'Where are most volcanoes?'), tx('En los bordes de las placas', 'Plaken ertzetan', 'At the edges of the plates'), [tx('En el centro de los continentes', 'Kontinenteen erdian', 'In the middle of continents'), tx('Solo en los polos', 'Poloetan bakarrik', 'Only at the poles')], tx('La corteza está partida en piezas que se mueven.', 'Lurrazala mugitzen diren piezatan banatuta dago.', 'The crust is broken into pieces that move.'), [tx('Donde las placas chocan o se separan, el magma encuentra camino.', 'Plakek talka egin edo banatzen diren lekuan, magmak bidea aurkitzen du.', 'Where plates collide or pull apart, magma finds a way up.')]),
    ],
  ],
  izen: [
    [
      (r) => make(r, tx('«Elur» es nieve. ¿Qué pueblo es Elurtza?', 'Zein herri da Elurtza?', '“Elur” is snow. Which village is Elurtza?'), tx('El de la montaña nevada', 'Mendi elurtukoa', 'The one on the snowy mountain'), [tx('El del puerto', 'Portukoa', 'The one by the harbour'), tx('El de los manzanos', 'Sagarrondoena', 'The one with apple trees')], tx('El nombre cuenta lo que hay allí.', 'Izenak han dagoena kontatzen du.', 'The name tells what is there.'), [tx('elur + -tza = mucha nieve', 'elur + -tza = elur asko', 'elur + -tza = lots of snow')]),
      (r) => make(r, tx('¿De qué palabras sale «Portuzar»?', 'Zein hitzetatik dator «Portuzar»?', 'Which words make “Portuzar”?'), same('portu + zahar'), [same('porru + zuri'), same('ports + hartz')], tx('«Zahar» quiere decir viejo.', '«Zahar» ez da berria.', '“Zahar” means old.'), [tx('portu + zahar = puerto viejo', 'portu + zahar = portu zaharra', 'portu + zahar = old harbour')]),
    ],
    [
      (r) => make(r, tx('«Sagar» es manzana. ¿Qué es un «sagardi»?', 'Zer da sagardi bat?', '“Sagar” is apple. What is a “sagardi”?'), tx('Un campo de manzanos', 'Sagarrondoz betetako lekua', 'A field of apple trees'), [tx('Un zumo', 'Zuku bat', 'A juice'), tx('Una sola manzana', 'Sagar bakar bat', 'A single apple')], tx('Un «pagadi» es un bosque de hayas.', '«Pagadi» pagoz betetako basoa da.', 'A “pagadi” is a beech wood.'), [tx('-di habla de un lugar lleno de esos árboles.', '-di atzizkiak zuhaitz horiez betetako lekua adierazten du.', '-di means a place full of those trees.')]),
      (r) => make(r, tx('«Liburu» es libro. ¿Dónde estás si estás en una «liburutegi»?', 'Zer dago liburutegi batean?', '“Liburu” is book. Where are you in a “liburutegi”?'), tx('En una biblioteca', 'Liburu asko', 'In a library'), [tx('En una panadería', 'Ogi asko', 'In a bakery'), tx('En un jardín', 'Lore asko', 'In a garden')], tx('-tegi es «lugar de».', '-tegi «lekua» da.', '-tegi means “place of”.'), [tx('liburu + -tegi = lugar de libros', 'liburu + -tegi = liburuen lekua', 'liburu + -tegi = place of books')]),
    ],
    [
      (r) => make(r, tx('«Ardi» es oveja y «-zain» el que cuida. ¿Qué es un «artzain»?', 'Zer egiten du artzain batek?', '“Ardi” is sheep and “-zain” is keeper. What is an “artzain”?'), tx('Un pastor', 'Ardiak zaindu', 'A shepherd'), [tx('Un perro', 'Ogia egin', 'A dog'), tx('Un queso', 'Arrantzan egin', 'A cheese')], tx('Es una persona que trabaja en el monte.', 'Mendian lan egiten duen pertsona da.', 'A person who works on the hills.'), [tx('ardi + zain → artzain: quien cuida ovejas', 'ardi + zain → artzain: ardiak zaintzen dituena', 'ardi + zain → artzain: who keeps sheep')]),
      (r) => make(r, tx('«Su» es fuego y «harri» piedra. ¿Qué es «suharri»?', 'Zein hitz dago «suharri» barruan?', '“Su” is fire and “harri” is stone. What is “suharri”?'), tx('Piedra de fuego', 'Sua eta harria', 'Fire stone'), [tx('Agua caliente', 'Sugea eta arra', 'Hot water'), tx('Humo negro', 'Sukaldea eta argia', 'Black smoke')], tx('Con ella se hacían chispas.', 'Harekin txinpartak egiten ziren.', 'People struck sparks with it.'), [tx('su + harri: también es el nombre del sílex.', 'su + harri: silexaren izena ere bada.', 'su + harri: it is also the name for flint.')]),
    ],
  ],
};

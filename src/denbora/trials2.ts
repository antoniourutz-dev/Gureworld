import { pick, shuffle, tx, type Text } from '../grand/logic/util';
import { choose, num, same, slide } from './tools';
import type { Show, Task, Trial } from './types';

const people: Show = (v) => tx(`${v} persona${v === 1 ? '' : 's'}`, `${v} pertsona`, `${v} ${v === 1 ? 'person' : 'people'}`);
const big = (n: number): Text => { const s = String(n).replace(/\B(?=(\d{3})+$)/g, '.'); return tx(s, s, s.replace('.', ',')); };

// ------------------------------------------------------------------ Rome
/** Kilos that one person moves when the bar is as long as the drum is wide. */
export const pushEach = 30;
export const igogailu: Trial = {
  id: 'igogailu',
  name: tx('El ascensor de la arena', 'Arenaren igogailua', 'The lift of the arena'),
  what: tx('Bajo la arena del Coliseo había decenas de ascensores de madera. Varias personas giraban un torno y por una trampilla aparecía, como por magia, un árbol o una fiera.', 'Koliseoko arenaren azpian zurezko hamaika igogailu zeuden. Hainbat lagunek tornua biratzen zuten eta tranpola batetik, magiaz bezala, zuhaitz bat edo piztia bat agertzen zen.', 'Under the arena of the Colosseum there were dozens of wooden lifts. Several people turned a capstan and, as if by magic, a tree or a wild animal came up through a trapdoor.'),
  levels: (level, r): Task => {
    const crew = slide(tx('Personas en el torno', 'Pertsonak tornuan', 'People at the capstan'), 1, 8, 1, people),
      go = { label: tx('Girar el torno', 'Tornua biratu', 'Turn the capstan'), wait: 3.4 };
    if (level === 0) {
      const k = 3 + Math.floor(r() * 5),
        load = 60 * k;
      return {
        ask: tx(`Con este torno, cada persona levanta 60 kg. La plataforma pesa ${load} kg. ¿Cuántas personas hacen falta, como mínimo?`, `Tornu honekin pertsona bakoitzak 60 kg altxatzen ditu. Plataformak ${load} kg pisatzen ditu. Zenbat pertsona behar dira, gutxienez?`, `With this capstan, each person lifts 60 kg. The platform weighs ${load} kg. How many people are needed, at least?`),
        ctrl: [crew],
        start: [1],
        key: [k],
        data: { load, each: 60, turns: 4 },
        go,
        ok: (v) => v[0] === k,
        tell: (v) => (v[0] < k ? tx(`${v[0]} × 60 = ${v[0] * 60} kg. No se mueve: faltan manos.`, `${v[0]} × 60 = ${v[0] * 60} kg. Ez da mugitzen: eskuak falta dira.`, `${v[0]} × 60 = ${v[0] * 60} kg. It does not move: more hands are needed.`) : v[0] > k ? tx(`${v[0]} × 60 = ${v[0] * 60} kg. Sube, pero sobra gente.`, `${v[0]} × 60 = ${v[0] * 60} kg. Igotzen da, baina jendea soberan dago.`, `${v[0]} × 60 = ${v[0] * 60} kg. It goes up, but there are people to spare.`) : same(`${load} ÷ 60 = ${k}`)),
        hint: tx('¿Cuántas veces cabe 60 en el peso?', 'Zenbat aldiz sartzen da 60 pisuan?', 'How many times does 60 fit in the weight?'),
      };
    }
    if (level === 1) {
      const m = 2 + Math.floor(r() * 5),
        load = 120 * m;
      return {
        ask: tx(`4 personas empujan con 30 kg cada una. Una barra 2 veces más larga que el radio del torno dobla la fuerza; 3 veces más larga, la triplica. La jaula pesa ${load} kg. ¿Qué barra pones?`, `4 pertsonak 30 kg-ko indarrez bultzatzen dute. Tornuaren erradioa baino 2 aldiz luzeagoa den barrak indarra bikoizten du; 3 aldiz luzeagoak, hirukoizten. Kaiolak ${load} kg pisatzen ditu. Zein barra jarriko duzu?`, `4 people push with 30 kg each. A bar 2 times as long as the radius of the capstan doubles the force; 3 times as long, it triples it. The cage weighs ${load} kg. Which bar do you fit?`),
        ctrl: [slide(tx('Largo de la barra', 'Barraren luzera', 'Length of the bar'), 1, 8, 1, (v) => tx(`${v} × el radio`, `${v} × erradioa`, `${v} × the radius`))],
        start: [1],
        key: [m],
        data: { load, crew: 4, bar: 1, turns: 4 },
        go,
        ok: (v) => v[0] === m,
        tell: (v) => { const f = 120 * v[0]; return v[0] < m ? tx(`4 × 30 × ${v[0]} = ${f} kg. No llega.`, `4 × 30 × ${v[0]} = ${f} kg. Ez da iristen.`, `4 × 30 × ${v[0]} = ${f} kg. Not enough.`) : v[0] > m ? tx(`4 × 30 × ${v[0]} = ${f} kg. Sube, pero con una barra más corta bastaba.`, `4 × 30 × ${v[0]} = ${f} kg. Igotzen da, baina barra laburrago bat nahikoa zen.`, `4 × 30 × ${v[0]} = ${f} kg. It goes up, but a shorter bar would do.`) : same(`4 × 30 × ${m} = ${load} kg`); },
        hint: tx('Entre los cuatro hacen 120 kg. ¿Por cuánto hay que multiplicarlos?', 'Lauren artean 120 kg egiten dituzte. Zenbatez biderkatu behar dira?', 'The four of them make 120 kg. What do you have to multiply it by?'),
      };
    }
    const [high, each, turns] = pick<readonly [number, number, number]>(r, [[6, 1.5, 4], [6, 2, 3], [7.5, 1.5, 5], [8, 2, 4], [6, 1, 6]]),
      k = 2 + Math.floor(r() * 4),
      load = 120 * k;
    return {
      ask: tx(`Aquí cada persona levanta 120 kg y cada vuelta recoge ${num(each).es} m de cuerda. Hay que subir ${load} kg a ${num(high).es} m de altura. ¿Cuántas personas y cuántas vueltas?`, `Hemen pertsona bakoitzak 120 kg altxatzen ditu eta bira bakoitzak ${num(each).eu} m soka biltzen du. ${load} kg igo behar dira ${num(high).eu} m-ko altuerara. Zenbat pertsona eta zenbat bira?`, `Here each person lifts 120 kg and each turn winds in ${num(each).en} m of rope. You have to raise ${load} kg to a height of ${num(high).en} m. How many people and how many turns?`),
      ctrl: [crew, slide(tx('Vueltas del torno', 'Tornuaren birak', 'Turns of the capstan'), 1, 8)],
      start: [1, 1],
      key: [k, turns],
      data: { load, each: 120, high, rope: each, turns },
      go,
      ok: (v) => v[0] === k && v[1] === turns,
      tell: (v) => (v[0] < k ? tx(`${v[0]} × 120 = ${v[0] * 120} kg: no se mueve.`, `${v[0]} × 120 = ${v[0] * 120} kg: ez da mugitzen.`, `${v[0]} × 120 = ${v[0] * 120} kg: it does not move.`) : v[0] > k ? tx('Sobra gente en el torno.', 'Jendea soberan dago tornuan.', 'There are people to spare at the capstan.') : v[1] !== turns ? tx(`${v[1]} × ${num(each).es} = ${num(v[1] * each).es} m. ${v[1] < turns ? 'No llega a la trampilla.' : '¡Se pasa de largo!'}`, `${v[1]} × ${num(each).eu} = ${num(v[1] * each).eu} m. ${v[1] < turns ? 'Ez da tranpolara iristen.' : 'Gehiegi igo da!'}`, `${v[1]} × ${num(each).en} = ${num(v[1] * each).en} m. ${v[1] < turns ? 'It does not reach the trapdoor.' : 'It goes too far!'}`) : tx(`${load} ÷ 120 = ${k} · ${num(high).es} ÷ ${num(each).es} = ${turns}`, `${load} ÷ 120 = ${k} · ${num(high).eu} ÷ ${num(each).eu} = ${turns}`, `${load} ÷ 120 = ${k} · ${num(high).en} ÷ ${num(each).en} = ${turns}`)),
      hint: tx('Son dos divisiones: peso entre 120, y altura entre lo que recoge cada vuelta.', 'Bi zatiketa dira: pisua zati 120, eta altuera zati bira bakoitzak biltzen duena.', 'It is two divisions: weight by 120, and height by what each turn winds in.'),
    };
  },
};
export const arku: Trial = {
  id: 'arku',
  name: tx('El arco que se sujeta solo', 'Bere kabuz eusten den arkua', 'The arch that holds itself up'),
  what: tx('El Coliseo tiene 80 arcos en cada uno de sus tres primeros pisos. Un arco se monta sobre un molde de madera, la cimbra. Cuando se coloca la última piedra, la clave, se quita el molde y no se cae.', 'Koliseoak 80 arku ditu lehen hiru solairuetako bakoitzean. Arkua zurezko molde baten gainean muntatzen da: zinbria. Azken harria, giltzarria, jartzen denean moldea kendu eta ez da erortzen.', 'The Colosseum has 80 arches on each of its first three floors. An arch is built on a wooden mould called a centring. Once the last stone, the keystone, is in place, the mould is removed and it does not fall.'),
  levels: (level, r): Task => {
    const go = { label: tx('Quitar el molde', 'Moldea kendu', 'Take the mould away'), wait: 2.8 },
      stones = slide(tx('Piedras', 'Harriak', 'Stones'), 1, 16);
    if (level === 0) {
      const a = pick(r, [12, 20, 36]),
        n = 180 / a;
      return {
        ask: tx(`El arco es medio círculo: 180°. Cada piedra ocupa ${a}°. ¿Cuántas piedras necesitas?`, `Arkua zirkulu erdia da: 180°. Harri bakoitzak ${a}° hartzen ditu. Zenbat harri behar dituzu?`, `The arch is half a circle: 180°. Each stone takes up ${a}°. How many stones do you need?`),
        ctrl: [stones],
        start: [1],
        key: [n],
        data: { arc: 180, a },
        go,
        ok: (v) => v[0] === n,
        tell: (v) => (v[0] === n ? tx(`180 ÷ ${a} = ${n}. Cada piedra empuja a la siguiente y el peso baja por los lados.`, `180 ÷ ${a} = ${n}. Harri bakoitzak hurrengoa bultzatzen du eta pisua alboetatik jaisten da.`, `180 ÷ ${a} = ${n}. Each stone pushes the next one, and the weight goes down the sides.`) : v[0] < n ? tx(`${v[0]} × ${a} = ${v[0] * a}°. Queda un hueco y el arco se cae.`, `${v[0]} × ${a} = ${v[0] * a}°. Hutsune bat geratzen da eta arkua erori egiten da.`, `${v[0]} × ${a} = ${v[0] * a}°. There is a gap, and the arch falls.`) : tx(`${v[0]} × ${a} = ${v[0] * a}°. No caben todas.`, `${v[0]} × ${a} = ${v[0] * a}°. Ez dira denak sartzen.`, `${v[0]} × ${a} = ${v[0] * a}°. They do not all fit.`)),
        hint: tx(`Ve sumando ${a} hasta llegar a 180.`, `Joan ${a} gehitzen 180era iritsi arte.`, `Keep adding ${a} until you reach 180.`),
      };
    }
    if (level === 1) {
      const n = pick(r, [5, 9, 15]),
        a = 180 / n;
      return {
        ask: tx(`Tienes ${n} piedras para un arco de medio círculo. ¿Con qué ángulo las talla el cantero para que encajen justas?`, `${n} harri dituzu zirkulu erdiko arku baterako. Zein angelurekin landuko ditu hargina zehatz sar daitezen?`, `You have ${n} stones for a half-circle arch. At what angle must the mason cut them so that they fit exactly?`),
        ctrl: [slide(tx('Ángulo de cada piedra', 'Harri bakoitzaren angelua', 'Angle of each stone'), 4, 40, 1, (v) => `${v}°`)],
        start: [4],
        key: [a],
        data: { arc: 180, n },
        go,
        ok: (v) => v[0] === a,
        tell: (v) => tx(`${n} × ${v[0]}° = ${n * v[0]}°. ${v[0] === a ? '¡Justo medio círculo!' : v[0] < a ? 'Quedan huecos.' : 'Son demasiado anchas.'}`, `${n} × ${v[0]}° = ${n * v[0]}°. ${v[0] === a ? 'Justu zirkulu erdia!' : v[0] < a ? 'Hutsuneak geratzen dira.' : 'Zabalegiak dira.'}`, `${n} × ${v[0]}° = ${n * v[0]}°. ${v[0] === a ? 'Exactly half a circle!' : v[0] < a ? 'There are gaps.' : 'They are too wide.'}`),
        hint: tx('Reparte 180 entre todas las piedras.', 'Banatu 180 harri guztien artean.', 'Share 180 among all the stones.'),
      };
    }
    const [arc, a] = pick<readonly [number, number]>(r, [[108, 12], [120, 8], [100, 20], [140, 20], [126, 14], [150, 10]]),
      n = arc / a,
      key = (n + 1) / 2;
    return {
      ask: tx(`Este arco es más bajo: solo ${arc}°. Cada piedra ocupa ${a}°. ¿Cuántas hacen falta y cuál es la clave, la del centro, contando desde un lado?`, `Arku hau baxuagoa da: ${arc}° bakarrik. Harri bakoitzak ${a}° hartzen ditu. Zenbat behar dira eta zein da giltzarria, erdikoa, albo batetik zenbatuta?`, `This arch is lower: only ${arc}°. Each stone takes up ${a}°. How many do you need, and which one is the keystone, the middle one, counting from one side?`),
      ctrl: [stones, slide(tx('La clave es la número…', 'Giltzarria zenbakia…', 'The keystone is number…'), 1, 16)],
      start: [1, 1],
      key: [n, key],
      data: { arc, a, mark: 1 },
      go,
      ok: (v) => v[0] === n && v[1] === key,
      tell: (v) => (v[0] !== n ? tx(`${v[0]} × ${a} = ${v[0] * a}°, y el arco mide ${arc}°.`, `${v[0]} × ${a} = ${v[0] * a}°, eta arkuak ${arc}° neurtzen ditu.`, `${v[0]} × ${a} = ${v[0] * a}°, and the arch measures ${arc}°.`) : v[1] !== key ? tx(`Son ${n} piedras. La del centro tiene las mismas a cada lado.`, `${n} harri dira. Erdikoak kopuru bera du alde bakoitzean.`, `There are ${n} stones. The middle one has the same number on each side.`) : tx(`${arc} ÷ ${a} = ${n}. Con ${key - 1} a cada lado, la clave es la ${key}.`, `${arc} ÷ ${a} = ${n}. Alde bakoitzean ${key - 1} daudela, giltzarria ${key}.a da.`, `${arc} ÷ ${a} = ${n}. With ${key - 1} on each side, the keystone is number ${key}.`)),
      hint: tx('La clave deja el mismo número de piedras a los dos lados.', 'Giltzarriak harri kopuru bera uzten du bi aldeetan.', 'The keystone leaves the same number of stones on both sides.'),
    };
  },
};
/** A hair of space between letters: without it, XIV can be read as XN. */
export const apart = (s: string) => s.split('').join('\u200a');
const tens = ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX'].map(apart),
  ones = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'].map(apart);
export const romanOf = (n: number) => [tens[Math.floor(n / 10)], ones[n % 10]].filter(Boolean).join('\u200a');
export const zenbakiak: Trial = {
  id: 'zenbakiak',
  name: tx('La puerta de tu entrada', 'Zure sarreraren atea', 'The gate on your ticket'),
  what: tx('Entrar era gratis, pero hacía falta una tésera: una ficha con el número de tu puerta. 76 de los 80 arcos de abajo llevaban un número encima. ¡Y eran números romanos!', 'Sartzea doan zen, baina tesera bat behar zen: zure atearen zenbakia zuen fitxa. Beheko 80 arkuetatik 76k zenbaki bat zuten gainean. Eta zenbaki erromatarrak ziren!', 'Getting in was free, but you needed a tessera: a token with the number of your gate. 76 of the 80 arches at the bottom had a number above them. And they were Roman numerals!'),
  levels: (level, r): Task => {
    const go = { label: tx('Enseñar la ficha', 'Fitxa erakutsi', 'Show the token'), wait: 1.8 },
      dash = same('—');
    if (level === 0) {
      const n = pick(r, [14, 19, 24, 27, 36, 42, 46, 49, 54, 58, 63, 69, 72, 75]);
      return {
        ask: tx(`Tu ficha dice ${romanOf(n)}. ¿A qué puerta vas?`, `Zure fitxak ${romanOf(n)} dio. Zein atetara joango zara?`, `Your token says ${romanOf(n)}. Which gate do you go to?`),
        ctrl: [slide(tx('Puerta', 'Atea', 'Gate'), 1, 76)],
        start: [1],
        key: [n],
        data: { gate: n, read: 1 },
        go,
        ok: (v) => v[0] === n,
        tell: (v) => (v[0] === n ? tx(`${tens[Math.floor(n / 10)]} son ${Math.floor(n / 10) * 10} y ${ones[n % 10]} son ${n % 10}: ${n}.`, `${tens[Math.floor(n / 10)]} ${Math.floor(n / 10) * 10} da eta ${ones[n % 10]} ${n % 10}: ${n}.`, `${tens[Math.floor(n / 10)]} is ${Math.floor(n / 10) * 10} and ${ones[n % 10]} is ${n % 10}: ${n}.`) : tx(`La puerta ${v[0]} lleva escrito ${romanOf(v[0])}.`, `${v[0]}. ateak ${romanOf(v[0])} dauka idatzita.`, `Gate ${v[0]} has ${romanOf(v[0])} written on it.`)),
        hint: tx('I es 1, V es 5, X es 10 y L es 50. Una letra pequeña delante de una grande se resta.', 'I 1 da, V 5, X 10 eta L 50. Letra txiki bat handi baten aurrean badago, kendu egiten da.', 'I is 1, V is 5, X is 10 and L is 50. A small letter in front of a big one is taken away.'),
      };
    }
    const from = level === 2 ? 11 + Math.floor(r() * 28) : 0,
      more = level === 2 ? pick(r, [8, 12, 15, 17, 23, 26]) : 0,
      n = level === 2 ? from + more : pick(r, [16, 29, 34, 38, 41, 47, 53, 59, 64, 66, 71, 74]);
    const read = (v: number[]) => v[0] * 10 + v[1];
    return {
      ask: level === 1 ? tx(`Pinta el número de la puerta ${n} en romano.`, `Margotu ${n}. atearen zenbakia erromatarrez.`, `Paint the number of gate ${n} in Roman numerals.`) : tx(`La familia de Marco entra por la ${romanOf(from)}. La tuya, ${more} puertas más allá. Escribe tu número en romano.`, `Markoren familia ${romanOf(from)}.etik sartzen da. Zurea, ${more} ate harago. Idatzi zure zenbakia erromatarrez.`, `Marcus’s family goes in by gate ${romanOf(from)}. Yours is ${more} gates further on. Write your number in Roman numerals.`),
      ctrl: [choose(tx('Decenas', 'Hamarrekoak', 'Tens'), tens.map((x) => (x ? same(x) : dash))), choose(tx('Unidades', 'Batekoak', 'Ones'), ones.map((x) => (x ? same(x) : dash)))],
      start: [0, 0],
      key: [Math.floor(n / 10), n % 10],
      data: { gate: n, read: 0 },
      go,
      ok: (v) => read(v) === n,
      tell: (v) => (read(v) === n ? (level === 1 ? same(`${n} = ${Math.floor(n / 10) * 10} + ${n % 10} = ${romanOf(n)}`) : same(`${romanOf(from)} (${from}) + ${more} = ${n} = ${romanOf(n)}`)) : read(v) ? tx(`${romanOf(read(v))} es ${read(v)}.`, `${romanOf(read(v))} ${read(v)} da.`, `${romanOf(read(v))} is ${read(v)}.`) : tx('Los romanos no tenían el cero.', 'Erromatarrek ez zuten zerorik.', 'The Romans had no zero.')),
      hint: tx('Primero las decenas: X es 10, XL es 40 y L es 50. Después las unidades.', 'Lehenik hamarrekoak: X 10 da, XL 40 eta L 50. Gero batekoak.', 'Tens first: X is 10, XL is 40 and L is 50. Then the ones.'),
    };
  },
};

// ------------------------------------------------------------------ Guanahani, 1492
const miles: Show = (v) => tx(`${v} millas`, `${v} milia`, `${v} miles`);
export const ampolleta: Trial = {
  id: 'ampolleta',
  name: tx('Navegar a estima', 'Estimaz nabigatu', 'Dead reckoning'),
  what: tx('Sin satélites ni relojes, los pilotos calculaban: a esta velocidad, durante este tiempo, hemos avanzado tanto. El tiempo lo medía un reloj de arena de media hora, la ampolleta.', 'Satelite eta erlojurik gabe, pilotuek kalkulatu egiten zuten: abiadura honetan, denbora honetan, hainbeste aurreratu dugu. Denbora ordu erdiko harea-erloju batek neurtzen zuen.', 'With no satellites or clocks, pilots worked it out: at this speed, for this long, we have gone this far. Time was measured with a half-hour sandglass.'),
  levels: (level, r): Task => {
    if (level === 0) {
      const n = pick(r, [3, 5, 6, 7, 8, 9, 11]);
      return {
        ask: tx(`La ampolleta tarda media hora en vaciarse. El grumete le ha dado la vuelta ${n} veces. ¿Cuántas horas han pasado?`, `Harea-erlojuak ordu erdi behar du husteko. Mutilak ${n} aldiz eman dio buelta. Zenbat ordu igaro dira?`, `The sandglass takes half an hour to empty. The ship’s boy has turned it ${n} times. How many hours have gone by?`),
        ctrl: [slide(tx('Horas', 'Orduak', 'Hours'), 0, 8, 0.5, (v) => { const q = num(v); return tx(`${q.es} h`, `${q.eu} h`, `${q.en} h`); })],
        start: [0],
        key: [n / 2],
        data: { turns: n, speed: 8 },
        ok: (v) => v[0] === n / 2,
        tell: (v) => tx(`En ${num(v[0]).es} horas caben ${v[0] * 2} ampolletas${v[0] === n / 2 ? '. ¡Eso es!' : `, no ${n}.`}`, `${num(v[0]).eu} ordutan ${v[0] * 2} harea-erloju sartzen dira${v[0] === n / 2 ? '. Hori da!' : `, ez ${n}.`}`, `${num(v[0]).en} hours hold ${v[0] * 2} sandglasses${v[0] === n / 2 ? '. That is it!' : `, not ${n}.`}`),
        hint: tx('Dos ampolletas hacen una hora.', 'Bi harea-erlojuk ordubete egiten dute.', 'Two sandglasses make an hour.'),
      };
    }
    const v1 = pick(r, [4, 6, 8]),
      n1 = pick(r, [4, 6, 8, 10]),
      v2 = level === 2 ? pick(r, [4, 6, 8].filter((x) => x !== v1)) : 0,
      n2 = level === 2 ? pick(r, [4, 6, 8]) : 0,
      goal = (v1 * n1 + v2 * n2) / 2;
    return {
      ask: level === 1 ? tx(`El barco hace ${v1} millas cada hora. El grumete ha girado la ampolleta ${n1} veces. ¿Cuántas millas apuntas en la carta?`, `Ontziak ${v1} milia egiten ditu orduro. Mutilak ${n1} aldiz buelta eman dio harea-erlojuari. Zenbat milia apuntatuko dituzu kartan?`, `The ship does ${v1} miles every hour. The boy has turned the sandglass ${n1} times. How many miles do you write on the chart?`) : tx(`De noche, ${v1} millas por hora durante ${n1} ampolletas. De día, ${v2} millas por hora durante ${n2}. ¿Cuántas millas en total?`, `Gauez, ${v1} milia orduko ${n1} harea-erlojutan. Egunez, ${v2} milia orduko ${n2}tan. Zenbat milia guztira?`, `By night, ${v1} miles an hour for ${n1} sandglasses. By day, ${v2} miles an hour for ${n2}. How many miles altogether?`),
      ctrl: [slide(tx('Millas en la carta', 'Miliak kartan', 'Miles on the chart'), 0, 80, 1, miles)],
      start: [0],
      key: [goal],
      data: { turns: n1 + n2, speed: v1, goal },
      ok: (v) => v[0] === goal,
      tell: (v) => (v[0] === goal ? (level === 1 ? tx(`${n1} ampolletas son ${n1 / 2} horas, y ${v1} × ${n1 / 2} = ${goal}.`, `${n1} harea-erloju ${n1 / 2} ordu dira, eta ${v1} × ${n1 / 2} = ${goal}.`, `${n1} sandglasses are ${n1 / 2} hours, and ${v1} × ${n1 / 2} = ${goal}.`) : same(`${v1} × ${n1 / 2} + ${v2} × ${n2 / 2} = ${(v1 * n1) / 2} + ${(v2 * n2) / 2} = ${goal}`)) : v[0] === goal * 2 ? tx('¡Ojo! Cada ampolleta es media hora, no una.', 'Kontuz! Harea-erloju bakoitza ordu erdia da, ez ordubete.', 'Careful! Each sandglass is half an hour, not one.') : tx('El barco dibujado no llega adonde llegó el de verdad.', 'Marraztutako ontzia ez da benetakoa iritsi zen lekura iristen.', 'The ship on the chart does not end up where the real one did.')),
      hint: tx('Pasa primero las ampolletas a horas. Después, multiplica por la velocidad.', 'Pasatu lehenik harea-erlojuak ordutara. Gero, biderkatu abiadurarekin.', 'First turn the sandglasses into hours. Then multiply by the speed.'),
    };
  },
};
/** Around the Earth in kilometres, as it is and as Columbus believed. */
export const around = { real: 40000, belief: 30000 };
export const lurra: Trial = {
  id: 'lurra',
  name: tx('El tamaño de la Tierra', 'Lurraren tamaina', 'The size of the Earth'),
  what: tx('Colón no demostró que la Tierra es redonda: eso ya se sabía desde hacía casi dos mil años. Lo que pasó es que la creía más pequeña de lo que es.', 'Kolonek ez zuen frogatu Lurra biribila dela: hori ia bi mila urte lehenagotik zekiten. Gertatu zena da benetan dena baino txikiagoa zela uste zuela.', 'Columbus did not prove that the Earth is round: that had been known for almost two thousand years. What happened is that he thought it was smaller than it is.'),
  levels: (level): Task => {
    const km: Show = (v) => { const q = big(v); return tx(`${q.es} km`, `${q.eu} km`, `${q.en} km`); };
    if (level === 0)
      return {
        ask: tx('Eratóstenes midió la sombra en dos ciudades separadas 800 km. Entre las dos hay 1/50 de la vuelta a la Tierra. ¿Cuánto mide la vuelta entera?', 'Eratostenesek itzala neurtu zuen elkarrengandik 800 km-ra dauden bi hiritan. Bien artean Lurraren biraren 1/50 dago. Zenbat neurtzen du bira osoak?', 'Eratosthenes measured the shadow in two cities 800 km apart. Between them lies 1/50 of the way round the Earth. How long is the whole way round?'),
        ctrl: [slide(tx('Vuelta a la Tierra', 'Lurraren bira', 'Round the Earth'), 10000, 60000, 5000, km)],
        start: [10000],
        key: [40000],
        data: { mode: 0 },
        ok: (v) => v[0] === 40000,
        tell: (v) => (v[0] === 40000 ? tx('50 × 800 = 40.000 km. Lo calculó hace más de 2200 años, ¡con sombras!', '50 × 800 = 40.000 km. Duela 2200 urte baino gehiago kalkulatu zuen, itzalekin!', '50 × 800 = 40,000 km. He worked it out over 2,200 years ago, with shadows!') : tx(`${big(v[0]).es} ÷ 50 = ${big(v[0] / 50).es} km, y las ciudades están a 800.`, `${big(v[0]).eu} ÷ 50 = ${big(v[0] / 50).eu} km, eta hiriak 800era daude.`, `${big(v[0]).en} ÷ 50 = ${big(v[0] / 50).en} km, and the cities are 800 apart.`)),
        hint: tx('Hacen falta 50 trozos de 800 km para dar la vuelta.', '800 km-ko 50 zati behar dira bira osatzeko.', 'You need 50 pieces of 800 km to go all the way round.'),
      };
    if (level === 1)
      return {
        ask: tx('Colón confundió dos clases de millas y le salió una Tierra de 30.000 km de vuelta. La de verdad tiene 40.000. ¿Qué parte de la Tierra real era la suya?', 'Kolonek bi milia mota nahastu zituen eta 30.000 km-ko birako Lurra atera zitzaion. Benetakoak 40.000 ditu. Benetako Lurraren zein zati zen berea?', 'Columbus mixed up two kinds of mile and got an Earth 30,000 km around. The real one is 40,000. What part of the real Earth was his?'),
        ctrl: [choose(tx('Su Tierra era…', 'Haren Lurra… zen', 'His Earth was…'), [tx('la mitad', 'erdia', 'a half'), tx('dos tercios', 'bi heren', 'two thirds'), tx('tres cuartos', 'hiru laurden', 'three quarters')])],
        start: [0],
        key: [2],
        data: { mode: 1 },
        ok: (v) => v[0] === 2,
        tell: (v) => (v[0] === 2 ? tx('30.000 de 40.000 es 3 de cada 4. Le faltaba un cuarto de planeta.', '40.000tik 30.000 lautik hiru da. Planetaren laurden bat falta zitzaion.', '30,000 out of 40,000 is 3 in every 4. He was missing a quarter of the planet.') : v[0] === 0 ? tx('La mitad de 40.000 son 20.000.', '40.000ren erdia 20.000 da.', 'Half of 40,000 is 20,000.') : tx('Dos tercios de 40.000 son casi 26.700.', '40.000ren bi heren ia 26.700 dira.', 'Two thirds of 40,000 is almost 26,700.')),
        hint: tx('Quita tres ceros: 30/40. Simplifica.', 'Kendu hiru zero: 30/40. Sinplifikatu.', 'Drop three zeros: 30/40. Now simplify.'),
      };
    return {
      ask: tx('De Canarias a Japón, hacia el oeste, hay unos 20.000 km. La nao hace unos 200 km al día y lleva agua para 60 días. Si América no estuviera en medio, ¿cuántos días tardaría? ¿Llegaría?', 'Kanarietatik Japoniara, mendebalderantz, 20.000 km inguru daude. Ontziak 200 km inguru egiten ditu egunean eta 60 egunerako ura darama. Amerika tartean ez balego, zenbat egun beharko lituzke? Iritsiko litzateke?', 'From the Canaries to Japan, going west, it is about 20,000 km. The ship does about 200 km a day and carries water for 60 days. If America were not in the way, how many days would it take? Would it get there?'),
      ctrl: [slide(tx('Días de viaje', 'Bidaia-egunak', 'Days at sea'), 0, 150, 10), choose(tx('¿Llegaría?', 'Iritsiko litzateke?', 'Would it arrive?'), [tx('Sí', 'Bai', 'Yes'), tx('No', 'Ez', 'No')])],
      start: [0, 0],
      key: [100, 1],
      data: { mode: 2 },
      ok: (v) => v[0] === 100 && v[1] === 1,
      tell: (v) => (v[0] !== 100 ? tx(`En ${v[0]} días se hacen ${big(v[0] * 200).es} km.`, `${v[0]} egunetan ${big(v[0] * 200).eu} km egiten dira.`, `In ${v[0]} days you do ${big(v[0] * 200).en} km.`) : v[1] ? tx('100 días con agua para 60. Se salvaron porque en medio había un continente que en Europa nadie conocía.', '100 egun 60 egunerako urarekin. Tartean Europan inork ezagutzen ez zuen kontinente bat zegoelako salbatu ziren.', '100 days with water for 60. They were saved because in between lay a continent that nobody in Europe knew about.') : tx('Son 100 días. ¿Y cuánta agua llevan?', '100 egun dira. Eta zenbat ur daramate?', 'It is 100 days. And how much water do they carry?')),
      hint: tx('Divide los kilómetros entre lo que hace cada día y compáralo con el agua.', 'Zatitu kilometroak egunean egiten duenarekin eta konparatu urarekin.', 'Divide the kilometres by what it does each day, and compare that with the water.'),
    };
  },
};
/** Food from each side of the sea. The first ten grew only in America. */
export const foods: { name: Text; color: string; shape: 'ball' | 'long' | 'heap' | 'leaf' }[] = [
  { name: tx('Maíz', 'Artoa', 'Maize'), color: '#f2c230', shape: 'long' },
  { name: tx('Patata', 'Patata', 'Potato'), color: '#b98a52', shape: 'ball' },
  { name: tx('Tomate', 'Tomatea', 'Tomato'), color: '#d8372a', shape: 'ball' },
  { name: tx('Cacao', 'Kakaoa', 'Cocoa'), color: '#7a3f22', shape: 'long' },
  { name: tx('Calabaza', 'Kuia', 'Pumpkin'), color: '#e8862a', shape: 'ball' },
  { name: tx('Piña', 'Anana', 'Pineapple'), color: '#d6a02c', shape: 'leaf' },
  { name: tx('Cacahuete', 'Kakahuetea', 'Peanut'), color: '#cfa163', shape: 'heap' },
  { name: tx('Pimiento', 'Piperra', 'Pepper'), color: '#2f9a3c', shape: 'long' },
  { name: tx('Girasol', 'Ekilorea', 'Sunflower'), color: '#f5b81c', shape: 'leaf' },
  { name: tx('Aguacate', 'Ahuakatea', 'Avocado'), color: '#4b6a2a', shape: 'ball' },
  { name: tx('Trigo', 'Garia', 'Wheat'), color: '#e0bd62', shape: 'leaf' },
  { name: tx('Uva', 'Mahatsa', 'Grapes'), color: '#5d3579', shape: 'heap' },
  { name: tx('Manzana', 'Sagarra', 'Apple'), color: '#c43b30', shape: 'ball' },
  { name: tx('Aceituna', 'Oliba', 'Olive'), color: '#6a7a34', shape: 'heap' },
  { name: tx('Cebolla', 'Tipula', 'Onion'), color: '#e6d3b0', shape: 'ball' },
  { name: tx('Naranja', 'Laranja', 'Orange'), color: '#f08a1e', shape: 'ball' },
  { name: tx('Plátano', 'Banana', 'Banana'), color: '#f3d23a', shape: 'long' },
  { name: tx('Café', 'Kafea', 'Coffee'), color: '#4a2a1a', shape: 'heap' },
  { name: tx('Arroz', 'Arroza', 'Rice'), color: '#f3eee0', shape: 'heap' },
  { name: tx('Caña de azúcar', 'Azukre-kanabera', 'Sugar cane'), color: '#9cb552', shape: 'leaf' },
];
const taino = [tx('canoa', 'kanoa', 'canoe'), tx('hamaca', 'hamaka', 'hammock'), tx('huracán', 'urakana', 'hurricane'), tx('barbacoa', 'barbakoa', 'barbecue'), tx('iguana', 'iguana', 'iguana')],
  nahuatl = [tx('chocolate', 'txokolatea', 'chocolate'), tx('tomate', 'tomatea', 'tomato'), tx('aguacate', 'ahuakatea', 'avocado'), tx('coyote', 'koiotea', 'coyote'), tx('chicle', 'txiklea', 'chewing gum')];
const list = (x: Text[]): Text => tx(x.map((t) => t.es).join(', '), x.map((t) => t.eu).join(', '), x.map((t) => t.en).join(', '));
export const trukea: Trial = {
  id: 'trukea',
  name: tx('Lo que cruzó el mar', 'Itsasoa zeharkatu zuena', 'What crossed the sea'),
  what: tx('Después de 1492 viajaron en los dos sentidos plantas, animales y palabras. Cruzaron también enfermedades que en América no existían y que causaron muchísimas muertes.', '1492aren ondoren landareak, animaliak eta hitzak bidaiatu zuten bi norabideetan. Amerikan ez zeuden gaixotasunak ere zeharkatu zuten, eta heriotza ugari eragin zituzten.', 'After 1492 plants, animals and words travelled in both directions. Illnesses that did not exist in America crossed too, and caused a great many deaths.'),
  levels: (level, r): Task => {
    const words = level === 2;
    const good = words ? [] : shuffle(r, level ? [4, 5, 6, 7, 8, 9] : [0, 1, 2, 3]).slice(0, 4),
      bad = words ? [] : shuffle(r, level ? [15, 16, 17, 18, 19] : [10, 11, 12, 13, 14]).slice(0, 4);
    const ids = shuffle(r, words ? [0, 1, 2, 3, 4, 5, 6, 7] : [...good, ...bad]);
    const pool = words ? [...shuffle(r, taino).slice(0, 4), ...shuffle(r, nahuatl).slice(0, 4)] : [];
    const names = ids.map((i) => (words ? pool[i] : foods[i].name)),
      key = ids.map((i) => +(words ? i < 4 : i < 10));
    return {
      ask: words ? tx('Estas palabras son americanas. Marca las cuatro que vienen del taíno, la lengua de Caona. Las otras son del náhuatl, de México.', 'Hitz hauek amerikarrak dira. Markatu tainotik, Caonaren hizkuntzatik, datozen laurak. Besteak nahuatletik datoz, Mexikotik.', 'These words are American. Mark the four that come from Taíno, Caona’s language. The others are from Nahuatl, in Mexico.') : tx('Antes de 1492, cuatro de estos alimentos solo existían en América. Márcalos.', '1492 baino lehen, elikagai hauetako lau Amerikan bakarrik zeuden. Markatu.', 'Before 1492, four of these foods existed only in America. Mark them.'),
      ctrl: [{ k: 'grid', label: words ? tx('Palabras', 'Hitzak', 'Words') : tx('Alimentos', 'Elikagaiak', 'Foods'), w: 2, h: 4, names }],
      start: key.map(() => 0),
      key,
      data: { words: +words, ...Object.fromEntries(ids.map((id, i) => ['i' + i, id])) },
      ok: (v) => v.every((b, i) => b === key[i]),
      tell: (v) => {
        const wrong = names.filter((_, i) => v[i] && !key[i]),
          left = key.filter((k, i) => k && !v[i]).length;
        if (wrong.length) { const w = list(wrong); return words ? tx(`Del náhuatl: ${w.es}.`, `Nahuatletik: ${w.eu}.`, `From Nahuatl: ${w.en}.`) : tx(`Esto ya se conocía a este lado del mar: ${w.es}.`, `Hau itsasoaren alde honetan ezagutzen zen jada: ${w.eu}.`, `This was already known on the other side of the sea: ${w.en}.`); }
        if (left) return tx(`Vas bien. ${left === 1 ? 'Falta 1.' : `Faltan ${left}.`}`, `Ondo zoaz. ${left} falta ${left === 1 ? 'da' : 'dira'}.`, `So far so good. ${left} to go.`);
        return words ? tx('Las usamos todos los días sin saber que son taínas.', 'Egunero erabiltzen ditugu, tainoak direla jakin gabe.', 'We use them every day without knowing they are Taíno.') : level ? tx('¡Y la piperrada no existiría sin los pimientos de América!', 'Eta piperrada ez litzateke existituko Amerikako piperrik gabe!', 'And there would be no piperrada without peppers from America!') : tx('Antes no había tortilla de patatas, ni pizza con tomate, ni chocolate.', 'Lehen ez zegoen patata-tortillarik, ezta tomatedun pizzarik edo txokolaterik ere.', 'Before that there was no potato omelette, no tomato pizza and no chocolate.');
      },
      hint: words ? tx('Las taínas hablan de islas: el mar, el viento, cómo duermen y cómo cocinan.', 'Tainoek uharteez hitz egiten dute: itsasoaz, haizeaz, nola egiten duten lo eta nola prestatzen duten janaria.', 'The Taíno ones are about islands: the sea, the wind, how they sleep and how they cook.') : tx('Piensa en qué comían los romanos: pan, aceite, vino… Eso no era de América.', 'Pentsatu zer jaten zuten erromatarrek: ogia, olioa, ardoa… Hori ez zen Amerikakoa.', 'Think of what the Romans ate: bread, oil, wine… Those did not come from America.'),
    };
  },
};

// ------------------------------------------------------------------ The Great Wall
/** Fires (and shots) for the number of enemies, as in the Ming orders. */
export const alarm = [[80, 1], [500, 2], [2000, 3], [7000, 4], [12000, 5]] as const;
export const suak: Trial = {
  id: 'suak',
  name: tx('Las torres que se hablan', 'Hitz egiten duten dorreak', 'The towers that talk'),
  what: tx('De día, humo; de noche, fuego. Cada torre repetía la señal de la anterior, y el aviso corría más rápido que un caballo.', 'Egunez, kea; gauez, sua. Dorre bakoitzak aurrekoaren seinalea errepikatzen zuen, eta abisua zaldi bat baino azkarrago zihoan.', 'Smoke by day, fire by night. Each tower repeated the signal of the one before, and the warning ran faster than a horse.'),
  levels: (level, r): Task => {
    const go = { label: tx('Encender', 'Piztu', 'Light up'), wait: 3 };
    if (level === 0) {
      const [n, fires] = pick(r, alarm);
      return {
        ask: tx(`Vienen ${big(n).es} jinetes. La orden dice: 1 fuego, hasta 100 · 2, unos 500 · 3, más de 1000 · 4, más de 5000 · 5, más de 10.000. ¿Cuántos enciendes?`, `${big(n).eu} zaldizko datoz. Aginduak dio: 1 su, 100 arte · 2, 500 inguru · 3, 1000 baino gehiago · 4, 5000 baino gehiago · 5, 10.000 baino gehiago. Zenbat piztuko dituzu?`, `${big(n).en} riders are coming. The orders say: 1 fire, up to 100 · 2, about 500 · 3, over 1000 · 4, over 5000 · 5, over 10,000. How many do you light?`),
        ctrl: [slide(tx('Fuegos', 'Suak', 'Fires'), 0, 5)],
        start: [0],
        key: [fires],
        data: { mode: 0 },
        go,
        ok: (v) => v[0] === fires,
        tell: (v) => (v[0] === fires ? tx(`${fires === 1 ? 'Un fuego y un cañonazo' : `${fires} fuegos y ${fires} cañonazos`}: en la siguiente torre ya lo saben.`, `${fires === 1 ? 'Su bat eta kanoikada bat' : `${fires} su eta ${fires} kanoikada`}: hurrengo dorrean badakite.`, `${fires === 1 ? 'One fire and one cannon shot' : `${fires} fires and ${fires} cannon shots`}: the next tower knows already.`) : v[0] < fires ? tx('Pensarán que son menos. Vendrá poca ayuda.', 'Gutxiago direla pentsatuko dute. Laguntza gutxi etorriko da.', 'They will think there are fewer. Not enough help will come.') : tx('Pensarán que son más. ¡Despertarás a todo el imperio!', 'Gehiago direla pentsatuko dute. Inperio osoa esnatuko duzu!', 'They will think there are more. You will wake up the whole empire!')),
        hint: tx('Busca el número más grande que no se pasa.', 'Bilatu gainditzen ez den zenbakirik handiena.', 'Find the biggest number that is not too big.'),
      };
    }
    if (level === 1) {
      const d = pick(r, [30, 40, 50, 60]),
        m = pick(r, [2, 3]),
        n = d / 2.5,
        goal = n * m;
      return {
        ask: tx(`Hay una torre cada 2,5 km y cada una tarda ${m} minutos en repetir la señal. ¿Cuánto tarda en llegar a ${d} km?`, `2,5 km-ro dorre bat dago eta bakoitzak ${m} minutu behar ditu seinalea errepikatzeko. Zenbat denbora behar du ${d} km-ra iristeko?`, `There is a tower every 2.5 km and each one takes ${m} minutes to repeat the signal. How long does it take to go ${d} km?`),
        ctrl: [slide(tx('Minutos', 'Minutuak', 'Minutes'), 0, 90, 1, (v) => `${v} min`)],
        start: [0],
        key: [goal],
        data: { mode: 1 },
        go,
        ok: (v) => v[0] === goal,
        tell: (v) => (v[0] === goal ? tx(`${d} ÷ 2,5 = ${n} torres, y ${n} × ${m} = ${goal} minutos. ¡A caballo serían horas!`, `${d} ÷ 2,5 = ${n} dorre, eta ${n} × ${m} = ${goal} minutu. Zaldiz orduak lirateke!`, `${d} ÷ 2.5 = ${n} towers, and ${n} × ${m} = ${goal} minutes. On horseback it would be hours!`) : tx(`En ${v[0]} minutos responden ${num(v[0] / m).es} torres.`, `${v[0]} minututan ${num(v[0] / m).eu} dorrek erantzuten dute.`, `In ${v[0]} minutes, ${num(v[0] / m).en} towers answer.`)),
        hint: tx('Primero, cuántas torres hay. En 10 km hay 4.', 'Lehenik, zenbat dorre dauden. 10 km-tan 4 daude.', 'First, how many towers there are. In 10 km there are 4.'),
      };
    }
    const n = pick(r, [3, 4, 5]);
    return {
      ask: tx(`Inventa un código: ${n} hogueras en fila, cada una encendida o apagada. ¿Cuántos mensajes distintos se pueden mandar? También cuenta «todas apagadas».`, `Asmatu kode bat: ${n} su ilaran, bakoitza piztuta edo itzalita. Zenbat mezu desberdin bidal daitezke? «Denak itzalita» ere balio du.`, `Invent a code: ${n} bonfires in a row, each one lit or unlit. How many different messages can you send? “All unlit” counts too.`),
      ctrl: [slide(tx('Mensajes', 'Mezuak', 'Messages'), 0, 40)],
      start: [0],
      key: [2 ** n],
      data: { mode: 2, n },
      go,
      ok: (v) => v[0] === 2 ** n,
      tell: (v) => (v[0] === 2 ** n ? tx(`${Array(n).fill(2).join(' × ')} = ${2 ** n}. Encendido o apagado: igual que los unos y ceros de un ordenador.`, `${Array(n).fill(2).join(' × ')} = ${2 ** n}. Piztuta ala itzalita: ordenagailu baten bat eta zeroak bezala.`, `${Array(n).fill(2).join(' × ')} = ${2 ** n}. Lit or unlit: just like the ones and zeros of a computer.`) : v[0] === n * 2 ? tx('No se suman: cada hoguera nueva dobla los mensajes que ya tenías.', 'Ez dira batzen: su berri bakoitzak lehen zeneuzkan mezuak bikoizten ditu.', 'They are not added: each new bonfire doubles the messages you already had.') : tx('Prueba con una hoguera: 2 mensajes. Con dos: 4.', 'Probatu su batekin: 2 mezu. Birekin: 4.', 'Try it with one bonfire: 2 messages. With two: 4.')),
      hint: tx('Cada hoguera que añades dobla los mensajes: 2, 4, 8…', 'Gehitzen duzun su bakoitzak mezuak bikoizten ditu: 2, 4, 8…', 'Each bonfire you add doubles the messages: 2, 4, 8…'),
    };
  },
};
/** Kilos to push to move a weight up a ramp, without friction. */
export const rampPush = (w: number, high: number, long: number) => (w * high) / long;
export const aldapa: Trial = {
  id: 'aldapa',
  name: tx('La rampa de las piedras', 'Harrien aldapa', 'The ramp of stones'),
  what: tx('¿Cómo se suben bloques de cientos de kilos a una montaña? Con rampas, palancas y carretillas. Una rampa más larga pide menos fuerza, aunque el camino es mayor.', 'Nola igotzen dira ehunka kiloko blokeak mendi batera? Aldapekin, palankekin eta eskorgekin. Aldapa luzeago batek indar gutxiago eskatzen du, bidea luzeagoa den arren.', 'How do you get blocks weighing hundreds of kilos up a mountain? With ramps, levers and wheelbarrows. A longer ramp needs less force, although the way is longer.'),
  levels: (level, r): Task => {
    const go = { label: tx('¡A empujar!', 'Bultzatu!', 'Push!'), wait: 3.2 },
      metres: Show = (v) => `${v} m`;
    if (level === 0) {
      const w = pick(r, [120, 160, 200, 240]),
        long = (w * 2) / 40;
      return {
        ask: tx(`Lin empuja con 40 kg de fuerza. El bloque pesa ${w} kg y hay que subirlo 2 m. Alarga la rampa hasta que pueda, sin que sobre.`, `Linek 40 kg-ko indarrez bultzatzen du. Blokeak ${w} kg pisatzen ditu eta 2 m igo behar da. Luzatu aldapa ahal duen arte, soberarik gabe.`, `Lin pushes with a force of 40 kg. The block weighs ${w} kg and has to go up 2 m. Make the ramp longer until she can do it, and no more.`),
        ctrl: [slide(tx('Largo de la rampa', 'Aldaparen luzera', 'Length of the ramp'), 3, 14, 1, metres)],
        start: [3],
        key: [long],
        data: { w, high: 2, push: 40 },
        go,
        ok: (v) => v[0] === long,
        tell: (v) => { const f = num(rampPush(w, 2, v[0])); return tx(`${w} × 2 ÷ ${v[0]} = ${f.es} kg. ${v[0] === long ? '¡Justo lo que puede!' : v[0] < long ? 'Pesa demasiado.' : 'Puede de sobra: la rampa es más larga de lo necesario.'}`, `${w} × 2 ÷ ${v[0]} = ${f.eu} kg. ${v[0] === long ? 'Ahal duen justua!' : v[0] < long ? 'Gehiegi pisatzen du.' : 'Erraz egiten du: aldapa behar baino luzeagoa da.'}`, `${w} × 2 ÷ ${v[0]} = ${f.en} kg. ${v[0] === long ? 'Exactly what she can manage!' : v[0] < long ? 'It is too heavy.' : 'Easily: the ramp is longer than it needs to be.'}`); },
        hint: tx('Fuerza = peso × altura ÷ largo.', 'Indarra = pisua × altuera ÷ luzera.', 'Force = weight × height ÷ length.'),
      };
    }
    const [w, high, long] = pick<readonly [number, number, number]>(r, level === 1 ? [[300, 2, 10], [400, 2, 8], [240, 3, 12], [500, 2, 10], [360, 3, 9]] : [[480, 3, 9], [600, 2, 10], [800, 3, 12], [640, 2, 8], [960, 2, 8]]),
      f = rampPush(w, high, long);
    if (level === 1)
      return {
        ask: tx(`Un bloque de ${w} kg sube ${high} m por una rampa de ${long} m. ¿Con cuánta fuerza hay que empujar? (Fuerza = peso × altura ÷ largo)`, `${w} kg-ko bloke bat ${high} m igotzen da ${long} m-ko aldapa batetik. Zenbateko indarrez bultzatu behar da? (Indarra = pisua × altuera ÷ luzera)`, `A block of ${w} kg goes up ${high} m on a ramp ${long} m long. How hard do you have to push? (Force = weight × height ÷ length)`),
        ctrl: [slide(tx('Fuerza', 'Indarra', 'Force'), 0, 200, 10, (v) => `${v} kg`)],
        start: [0],
        key: [f],
        data: { w, high, long },
        go,
        ok: (v) => v[0] === f,
        tell: (v) => (v[0] === f ? tx(`${w} × ${high} ÷ ${long} = ${f} kg. Mucho menos que los ${w} de levantarlo a pulso.`, `${w} × ${high} ÷ ${long} = ${f} kg. Zuzenean altxatzeko ${w}ak baino askoz gutxiago.`, `${w} × ${high} ÷ ${long} = ${f} kg. Far less than the ${w} you would need to lift it straight up.`) : v[0] < f ? tx('No se mueve. Falta fuerza.', 'Ez da mugitzen. Indarra falta da.', 'It does not move. More force is needed.') : tx('Sube, pero con menos bastaba.', 'Igotzen da, baina gutxiagorekin nahikoa zen.', 'It goes up, but less would do.')),
        hint: tx('Multiplica primero el peso por la altura.', 'Biderkatu lehenik pisua altuerarekin.', 'First multiply the weight by the height.'),
      };
    return {
      ask: tx(`El bloque pesa ${w} kg, sube ${high} m y la rampa mide ${long} m. Cada persona empuja con 40 kg. ¿Cuántas hacen falta?`, `Blokeak ${w} kg pisatzen ditu, ${high} m igo behar da eta aldapak ${long} m neurtzen ditu. Pertsona bakoitzak 40 kg-ko indarrez bultzatzen du. Zenbat behar dira?`, `The block weighs ${w} kg, goes up ${high} m and the ramp is ${long} m long. Each person pushes with 40 kg. How many are needed?`),
      ctrl: [slide(tx('Personas', 'Pertsonak', 'People'), 1, 8, 1, people)],
      start: [1],
      key: [f / 40],
      data: { w, high, long, team: 1 },
      go,
      ok: (v) => v[0] === f / 40,
      tell: (v) => (v[0] === f / 40 ? same(`${w} × ${high} ÷ ${long} = ${f} · ${f} ÷ 40 = ${f / 40}`) : tx(`${v[0]} × 40 = ${v[0] * 40} kg. ${v[0] * 40 < f ? 'No se mueve.' : 'Sobra gente.'}`, `${v[0]} × 40 = ${v[0] * 40} kg. ${v[0] * 40 < f ? 'Ez da mugitzen.' : 'Jendea soberan dago.'}`, `${v[0]} × 40 = ${v[0] * 40} kg. ${v[0] * 40 < f ? 'It does not move.' : 'There are people to spare.'}`)),
      hint: tx('Calcula primero la fuerza y repártela de 40 en 40.', 'Kalkulatu lehenik indarra eta banatu 40naka.', 'Work out the force first, then share it out in forties.'),
    };
  },
};
/** What two rods of the abacus show. */
export const beads = (v: number[]) => (v[0] * 5 + v[1]) * 10 + v[2] * 5 + v[3];
const onRods = (n: number) => { const a = Math.floor(n / 10), b = n % 10; return [Math.floor(a / 5), a % 5, Math.floor(b / 5), b % 5]; };
export const abako: Trial = {
  id: 'abako',
  name: tx('El ábaco del almacén', 'Biltegiko abakoa', 'The storehouse abacus'),
  what: tx('Con el ábaco chino, el suanpan, se contaban ladrillos, arroz y soldados. Cada varilla es una cifra: las bolas de arriba valen 5 y las de abajo, 1.', 'Txinatar abakoarekin, suanpanarekin, adreiluak, arroza eta soldaduak zenbatzen ziren. Hagatxo bakoitza zifra bat da: goiko bolek 5 balio dute eta behekoek, 1.', 'With the Chinese abacus, the suanpan, they counted bricks, rice and soldiers. Each rod is a digit: the beads on top are worth 5 and the ones below, 1.'),
  levels: (level, r): Task => {
    const [a, b] = level === 0 ? [12 + Math.floor(r() * 86), 0] : level === 1 ? [18 + Math.floor(r() * 30), 13 + Math.floor(r() * 30)] : pick<readonly [number, number]>(r, [[7, 12], [6, 14], [8, 11], [4, 23], [5, 17], [3, 29], [9, 8]]),
      n = level === 2 ? a * b : a + b,
      key = onRods(n);
    const up = (t: Text, worth: number) => tx(`${t.es} · arriba (×${worth})`, `${t.eu} · goian (×${worth})`, `${t.en} · top (×${worth})`),
      down = (t: Text, worth: number) => tx(`${t.es} · abajo (×${worth})`, `${t.eu} · behean (×${worth})`, `${t.en} · bottom (×${worth})`),
      T = tx('Decenas', 'Hamarrekoak', 'Tens'),
      U = tx('Unidades', 'Batekoak', 'Ones');
    return {
      ask: [tx(`Pon ${n} en el ábaco.`, `Jarri ${n} abakoan.`, `Set ${n} on the abacus.`), tx(`Ayer llegaron ${a} carros de ladrillos y hoy, ${b}. Pon el total en el ábaco.`, `Atzo ${a} gurdi adreilu iritsi ziren eta gaur, ${b}. Jarri guztira abakoan.`, `Yesterday ${a} carts of bricks arrived, and today ${b}. Set the total on the abacus.`), tx(`En la torre viven ${a} soldados y cada uno come ${b} cuencos de arroz esta semana. Pon el total en el ábaco.`, `Dorrean ${a} soldadu bizi dira eta bakoitzak ${b} katilu arroz jaten ditu aste honetan. Jarri guztira abakoan.`, `${a} soldiers live in the tower and each one eats ${b} bowls of rice this week. Set the total on the abacus.`)][level],
      ctrl: [slide(up(T, 50), 0, 1), slide(down(T, 10), 0, 4), slide(up(U, 5), 0, 1), slide(down(U, 1), 0, 4)],
      start: [0, 0, 0, 0],
      key,
      data: { n },
      ok: (v) => beads(v) === n,
      tell: (v) => { const at = beads(v), sum = [v[0] && '50', v[1] && `${v[1]}×10`, v[2] && '5', v[3] && `${v[3]}×1`].filter(Boolean).join(' + ') || '0'; return at === n && level ? same(`${a} ${level === 1 ? '+' : '×'} ${b} = ${n} = ${sum}`) : at === n ? same(`${sum} = ${n}`) : tx(`En el ábaco pone ${sum}${sum === String(at) ? '' : ` = ${at}`}.`, `Abakoan ${sum}${sum === String(at) ? '' : ` = ${at}`} jartzen du.`, `The abacus shows ${sum}${sum === String(at) ? '' : ` = ${at}`}.`); },
      hint: level ? tx('Haz primero la cuenta. Luego pon las decenas y, al final, las unidades.', 'Egin lehenik kontua. Gero jarri hamarrekoak eta, azkenean, batekoak.', 'Do the sum first. Then set the tens and, last, the ones.') : tx('El 7 es una bola de 5 y dos de 1.', '7a 5eko bola bat eta 1eko bi dira.', '7 is one five-bead and two one-beads.'),
    };
  },
};

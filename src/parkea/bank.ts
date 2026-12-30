import { pick, shuffle, tx, type Rng, type Text } from '../grand/logic/util';
import type { Ask } from '../aventura/lamps';
import { appleTask, leverTask, pumpTask, type ToyId } from './plan';

/** The same ideas as in the playground, as questions to bring them back on another day. */
const same = (s: string | number) => tx(String(s), String(s), String(s));
const n = (v: number): Text => {
  const s = String(Math.round(v * 100) / 100);
  return tx(s.replace('.', ','), s.replace('.', ','), s);
};
const unit = (v: number, u: string): Text => tx(`${n(v).es} ${u}`, `${n(v).eu} ${u}`, `${n(v).en} ${u}`);
function make(r: Rng, text: Text, good: Text, bad: Text[], hint: Text, steps: Text[]): Ask {
  const seen = new Set([good.es]),
    wrong = bad.filter((b) => !seen.has(b.es) && seen.add(b.es)).slice(0, 2),
    options = shuffle(r, [good, ...wrong]);
  return { text, options, right: options.indexOf(good), hint, steps };
}
const short = tx('El de cuerda corta', 'Soka motzekoa', 'The one with the short rope'),
  long = tx('El de cuerda larga', 'Soka luzekoa', 'The one with the long rope'),
  equal = tx('Tardan lo mismo', 'Denbora bera behar dute', 'They take the same time');
const ropeRule = tx('En un columpio solo manda la cuerda: más larga, más lento.', 'Kulunkan sokak bakarrik agintzen du: luzeagoa, motelagoa.', 'On a swing only the rope matters: the longer, the slower.');
type Bank = ((r: Rng) => Ask)[];
export const toyBanks: Record<ToyId, Bank[]> = {
  kulunka: [
    [
      (r) => make(r, tx('¿Qué columpio va y vuelve más rápido?', 'Zein kulunkak egiten du joan-etorria azkarren?', 'Which swing goes and comes back fastest?'), short, [long, equal], tx('Súbete a los dos y cuenta despacio.', 'Igo bietara eta zenbatu poliki.', 'Get on both and count slowly.'), [ropeRule]),
      (r) => make(r, tx('Quieres un columpio más lento y tranquilo. ¿Qué cambias?', 'Kulunka motelagoa nahi duzu. Zer aldatzen duzu?', 'You want a slower, calmer swing. What do you change?'), tx('Pongo cuerda más larga', 'Soka luzeagoa jarri', 'I use a longer rope'), [tx('Pongo cuerda más corta', 'Soka motzagoa jarri', 'I use a shorter rope'), tx('Pinto el asiento', 'Eserlekua margotu', 'I paint the seat')], tx('Mira los tres: ¿cuál tarda más?', 'Begiratu hirurei: zeinek behar du denbora gehien?', 'Look at the three: which one takes longest?'), [ropeRule]),
    ],
    [
      (r) => make(r, tx('Coges más impulso y subes más alto. ¿Tarda más en ir y volver?', 'Bultzada handiagoa hartu eta gorago zoaz. Denbora gehiago behar du joan-etorriak?', 'You push harder and go higher. Does it take longer to go and come back?'), tx('No, casi lo mismo', 'Ez, ia berdin', 'No, almost the same'), [tx('Sí, el doble', 'Bai, bikoitza', 'Yes, twice as long'), tx('No, mucho menos', 'Ez, askoz gutxiago', 'No, much less')], tx('Más alto es más camino, pero también vas más deprisa.', 'Gorago bide gehiago da, baina azkarrago ere bazoaz.', 'Higher is a longer way, but you also go faster.'), [tx('Lo descubrió Galileo mirando una lámpara: el tiempo no cambia.', 'Galileok aurkitu zuen lanpara bati begira: denbora ez da aldatzen.', 'Galileo found out watching a lamp: the time does not change.')]),
      (r) => {
        const each = pick(r, [2, 3, 4]),
          k = pick(r, [5, 6, 8]);
        return make(r, tx(`Una ida y vuelta tarda ${each} segundos. ¿Cuánto tardan ${k}?`, `Joan-etorri batek ${each} segundo behar ditu. Zenbat ${k}k?`, `There and back takes ${each} seconds. How long do ${k} take?`), unit(each * k, 's'), [unit(each + k, 's'), unit(each * (k + 1), 's'), unit(each * k - 2, 's')], tx('Todas tardan lo mismo: puedes multiplicar.', 'Guztiek denbora bera behar dute: biderkatu dezakezu.', 'They all take the same: you can multiply.'), [same(`${each} × ${k} = ${each * k}`)]);
      },
    ],
    [
      (r) => {
        const k = pick(r, [4, 5, 8]),
          each = pick(r, [2.5, 1.5, 3.5]);
        return make(r, tx(`Mides ${n(k * each).es} segundos para ${k} idas y vueltas. ¿Cuánto tarda una?`, `${n(k * each).eu} segundo neurtu dituzu ${k} joan-etorritan. Zenbat behar du batek?`, `You time ${n(k * each).en} seconds for ${k} swings there and back. How long is one?`), unit(each, 's'), [unit(each + 1, 's'), unit(each * 2, 's'), unit(k, 's')], tx('Reparte el tiempo entre las veces.', 'Banatu denbora aldien artean.', 'Share the time among the swings.'), [tx(`${n(k * each).es} ÷ ${k} = ${n(each).es}`, `${n(k * each).eu} ÷ ${k} = ${n(each).eu}`, `${n(k * each).en} ÷ ${k} = ${n(each).en}`), tx('Medir muchas y dividir da un número más exacto que medir una.', 'Asko neurtu eta zatitzeak bat neurtzeak baino zenbaki zehatzagoa ematen du.', 'Timing many and dividing is more exact than timing just one.')]);
      },
      (r) => make(r, tx('Un reloj de péndulo se retrasa. ¿Qué haces?', 'Pendulu-erloju bat atzeratzen ari da. Zer egiten duzu?', 'A pendulum clock is running slow. What do you do?'), tx('Acorto el péndulo', 'Pendulua laburtu', 'Shorten the pendulum'), [tx('Alargo el péndulo', 'Pendulua luzatu', 'Lengthen the pendulum'), tx('Lo empujo más fuerte', 'Indartsuago bultzatu', 'Push it harder')], tx('Va demasiado lento. ¿Qué cuerda va más deprisa?', 'Motelegi doa. Zein soka doa azkarrago?', 'It is too slow. Which rope goes faster?'), [ropeRule, tx('Más corto, más rápido: el reloj recupera su hora.', 'Motzagoa, azkarragoa: erlojuak ordua berreskuratzen du.', 'Shorter, faster: the clock catches up.')]),
    ],
  ],
  palanka: [0, 1, 2].map((l): Bank => [
    (r) => {
      const k = leverTask(l, r),
        left = k.me * k.mine,
        there = k.set ? k.set.kg * k.set.at : 0;
      const extra = k.set ? [` y ya hay un saco de ${k.set.kg} kg en la marca ${k.set.at}`, ` eta ${k.set.kg} kg-ko zaku bat dago ${k.set.at}. markan`, ` and there is already a ${k.set.kg} kg sack on mark ${k.set.at}`] : ['', '', ''];
      return make(
        r,
        tx(`Pesas ${k.me} kg y estás en la marca ${k.mine}${extra[0]}. ¿Dónde pones el saco de ${k.kg} kg?`, `${k.me} kg dituzu eta ${k.mine}. markan zaude${extra[1]}. Non jarriko duzu ${k.kg} kg-ko zakua?`, `You weigh ${k.me} kg and sit on mark ${k.mine}${extra[2]}. Where does the ${k.kg} kg sack go?`),
        same(k.at),
        [1, 2, 3, 4].filter((q) => q !== k.at).sort((a, b) => Math.abs(a - k.at) - Math.abs(b - k.at)).map(same),
        tx('Peso por distancia tiene que dar lo mismo en los dos lados.', 'Pisua bider distantzia berdina izan behar da bi aldeetan.', 'Weight times distance must be the same on both sides.'),
        [same(`${k.me} × ${k.mine} = ${left}`), same((there ? `${left} − ${there} = ${left - there} → ` : '') + `${k.kg} × ${k.at} = ${k.kg * k.at}`)],
      );
    },
  ]),
  ponpa: [0, 1, 2].map((l): Bank => [
    (r) => {
      const k = pumpTask(l, r);
      return make(
        r,
        k.start
          ? tx(`Hay ${k.start} L en el cubo y cada bombeo da ${k.each} L. ¿Cuántos bombeos para llegar a ${k.goal} L?`, `Ontzian ${k.start} L daude eta ponpaldi bakoitzak ${k.each} L ematen ditu. Zenbat ponpaldi ${k.goal} L-ra iristeko?`, `There are ${k.start} L in the bucket and each stroke gives ${k.each} L. How many strokes to reach ${k.goal} L?`)
          : tx(`Cada bombeo da ${n(k.each).es} L. ¿Cuántos hacen falta para ${n(k.goal).es} L?`, `Ponpaldi bakoitzak ${n(k.each).eu} L ematen ditu. Zenbat behar dira ${n(k.goal).eu} L-rako?`, `Each stroke gives ${n(k.each).en} L. How many do you need for ${n(k.goal).en} L?`),
        same(k.strokes),
        [same(k.strokes + 1), same(k.strokes - 1), same(k.strokes + 2)],
        k.start ? tx('Quita primero lo que ya hay.', 'Kendu lehenik dagoena.', 'Take away what is already there first.') : tx('¿Cuántas veces cabe?', 'Zenbat aldiz sartzen da?', 'How many times does it fit?'),
        [...(k.start ? [same(`${k.goal} − ${k.start} = ${k.goal - k.start}`)] : []), tx(`${n(k.goal - k.start).es} ÷ ${n(k.each).es} = ${k.strokes}`, `${n(k.goal - k.start).eu} ÷ ${n(k.each).eu} = ${k.strokes}`, `${n(k.goal - k.start).en} ÷ ${n(k.each).en} = ${k.strokes}`)],
      );
    },
  ]),
  sagar: [0, 1, 2].map((l): Bank => [
    (r) => {
      const k = appleTask(l, r);
      return k.left
        ? make(r, tx(`Repartes ${k.apples} manzanas en ${k.baskets} cestos iguales. ¿Cuántas sobran?`, `${k.apples} sagar ${k.baskets} otarretan berdin banatzen dituzu. Zenbat geratzen dira soberan?`, `You share ${k.apples} apples into ${k.baskets} equal baskets. How many are left over?`), same(k.left), [same(k.left + 1), same(Math.max(0, k.left - 1)), same(k.each)], tx('Busca el múltiplo más cercano sin pasarte.', 'Bilatu multiplo hurbilena, pasa gabe.', 'Find the nearest multiple without going over.'), [same(`${k.baskets} × ${k.each} = ${k.baskets * k.each}`), same(`${k.apples} − ${k.baskets * k.each} = ${k.left}`)])
        : make(r, tx(`${k.apples} manzanas en ${k.baskets} cestos iguales. ¿Cuántas en cada uno?`, `${k.apples} sagar ${k.baskets} otarre berdinetan. Zenbat bakoitzean?`, `${k.apples} apples in ${k.baskets} equal baskets. How many in each?`), same(k.each), [same(k.each + 1), same(k.each - 1), same(k.each + 2)], tx('Pon una en cada cesto, y otra vuelta, hasta que se acaben.', 'Jarri bana otarre bakoitzean, eta beste buelta bat, amaitu arte.', 'Put one in each basket, then go round again until they run out.'), [same(`${k.apples} ÷ ${k.baskets} = ${k.each}`), same(`${k.baskets} × ${k.each} = ${k.apples}`)]);
    },
  ]),
};

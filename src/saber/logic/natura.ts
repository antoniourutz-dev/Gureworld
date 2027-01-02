import { tx, type Text } from '../../grand/logic/util';
import { dial, goal, type Hall } from '../types';

export const months: Text[] = [
  tx('enero', 'urtarrila', 'January'), tx('febrero', 'otsaila', 'February'), tx('marzo', 'martxoa', 'March'), tx('abril', 'apirila', 'April'), tx('mayo', 'maiatza', 'May'), tx('junio', 'ekaina', 'June'),
  tx('julio', 'uztaila', 'July'), tx('agosto', 'abuztua', 'August'), tx('septiembre', 'iraila', 'September'), tx('octubre', 'urria', 'October'), tx('noviembre', 'azaroa', 'November'), tx('diciembre', 'abendua', 'December'),
];
/** Tilt of the sun around the 21st of each month, in degrees. */
export const sunTilt = (month: number) => 23.44 * Math.sin(((month - 3) / 12) * Math.PI * 2);
export function daylight(month: number, latitude: number) {
  const k = -Math.tan((latitude * Math.PI) / 180) * Math.tan((sunTilt(month) * Math.PI) / 180);
  return (24 / Math.PI) * Math.acos(Math.max(-1, Math.min(1, k)));
}
export const sugar = (light: number, water: number, air: number) => Math.min(light, water, air);
export const fed = (grass: number, rabbits: number, foxes: number) => ({ rabbits: grass >= rabbits * 10, foxes: rabbits >= foxes * 10 });
export const oakHasAcorns = (age:number, month:number) => age >= 40 && month >= 9 && month <= 11;
export function oakStage(y: number): Text {
  if (y < 10) return tx('Una bellota germina', 'Ezkur bat ernetzen', 'An acorn sprouts');
  if (y < 40) return tx('Joven y flexible', 'Gaztea eta malgua', 'Young and bendy');
  if (y < 100) return tx('Ya da bellotas', 'Ezkurrak ematen ditu', 'It bears acorns');
  if (y < 300) return tx('Roble adulto', 'Haritz heldua', 'Mature oak');
  return tx('Veterano, con huecos para vivir', 'Beteranoa, bizitzeko zuloekin', 'Veteran, with hollows to live in');
}
export const natura: Hall = [
  {
    id: 'katea',
    name: tx('La balanza de la vida', 'Bizitzaren balantza', 'The balance of life'),
    dials: [dial(tx('Hierba', 'Belarra', 'Grass'), 50, 1000, 100, 50, (v) => v + ' kg'), dial(tx('Conejos', 'Untxiak', 'Rabbits'), 0, 100, 40, 5), dial(tx('Zorros', 'Azeriak', 'Foxes'), 0, 10, 2)],
    cards: [
      tx('La hierba alimenta a los conejos y los conejos, a los zorros. Si falta un escalón, los de arriba pasan hambre.', 'Belarrak untxiak elikatzen ditu, eta untxiek azeriak. Maila bat falta bada, goikoak gose dira.', 'Grass feeds the rabbits, and rabbits feed the foxes. If a step is missing, those above go hungry.'),
      tx('Cada animal gasta casi toda su energía en moverse y calentarse. Por eso hacen falta muchos conejos para pocos zorros.', 'Animalia bakoitzak ia energia guztia mugitzen eta berotzen gastatzen du. Horregatik behar dira untxi asko azeri gutxirentzat.', 'Each animal spends nearly all its energy moving and keeping warm. That is why many rabbits are needed for a few foxes.'),
      tx('Regla del 10 %: de un escalón al siguiente pasa más o menos una décima parte de la energía. Por eso casi no hay cadenas de más de cinco escalones.', '% 10eko araua: maila batetik hurrengora energiaren hamarren bat inguru pasatzen da. Horregatik ia ez dago bost maila baino gehiagoko katerik.', 'The 10% rule: roughly a tenth of the energy passes from one step to the next. That is why chains of more than five steps are rare.'),
    ],
    goals: [
      goal(tx('Que 30 conejos tengan comida para todos (10 kg cada uno).', 'Izan dezatela 30 untxik denentzako janaria (10 kg bakoitzak).', 'Give 30 rabbits enough food for all (10 kg each).'), [300, 30, 0], ([g, r]) => r === 30 && g >= 300),
      goal(tx('Mantén a 3 zorros sin que nadie pase hambre (10 conejos cada uno).', 'Mantendu 3 azeri, inor gose izan gabe (10 untxi bakoitzak).', 'Keep 3 foxes with nobody going hungry (10 rabbits each).'), [400, 40, 3], ([g, r, f]) => f === 3 && r >= 30 && g >= r * 10),
      goal(tx('5 zorros, y que no sobre ni una brizna ni un conejo.', '5 azeri, eta ez dadila belar izpirik ez untxirik soberan geratu.', '5 foxes, with not one blade or rabbit left over.'), [500, 50, 5], ([g, r, f]) => f === 5 && r === 50 && g === 500),
    ],
  },
  {
    id: 'urtaroak',
    name: tx('El globo de las estaciones', 'Urtaroen globoa', 'The globe of the seasons'),
    dials: [dial(tx('Día 21 de', 'Hilaren 21a', '21st of'), 1, 12, 3, 1, (v) => months[v - 1]), dial(tx('Latitud', 'Latitudea', 'Latitude'), -60, 60, 45, 5, (v) => (v === 0 ? tx('0° ecuador', '0° ekuatorea', '0° equator') : Math.abs(v) + '° ' + (v > 0 ? 'N' : 'S')))],
    cards: [
      tx('En verano no estamos más cerca del Sol. La Tierra está inclinada, y en verano nuestra mitad mira hacia él.', 'Udan ez gaude Eguzkitik gertuago. Lurra okertuta dago, eta udan gure erdiak hari begiratzen dio.', 'In summer we are not closer to the Sun. The Earth is tilted, and in summer our half faces it.'),
      tx('Cuando es verano en Bilbao, es invierno en Buenos Aires. En el ecuador los días duran unas 12 horas todo el año.', 'Bilbon uda denean, negua da Buenos Airesen. Ekuatorean egunek 12 ordu inguru irauten dute urte osoan.', 'When it is summer in Bilbao, it is winter in Buenos Aires. The equator gets about 12 hours of daylight year-round.'),
      tx('El eje está inclinado 23,4°. En los equinoccios, hacia el 21 de marzo y de septiembre, el día y la noche duran casi lo mismo en todo el planeta.', 'Ardatza 23,4° okertuta dago. Ekinokzioetan, martxoaren eta irailaren 21 inguruan, egunak eta gauak ia berdin irauten dute planeta osoan.', 'The axis is tilted 23.4°. At the equinoxes, around 21 March and September, day and night last almost the same all over the planet.'),
    ],
    goals: [
      goal(tx('A 45° N, busca el día más largo del año.', '45° N-n, bilatu urteko egunik luzeena.', 'At 45° N, find the longest day of the year.'), [6, 45], ([m, l]) => m === 6 && l === 45),
      goal(tx('Encuentra un verano en el sur: más de 14 horas de luz.', 'Aurkitu uda bat hegoaldean: 14 ordu argi baino gehiago.', 'Find a summer in the south: more than 14 hours of light.'), [12, -40], ([m, l]) => l < 0 && daylight(m, l) > 14),
      goal(tx('En diciembre, busca el lugar donde el día dura 12 horas.', 'Abenduan, bilatu egunak 12 ordu irauten dituen tokia.', 'In December, find the place where the day lasts 12 hours.'), [12, 0], ([m, l]) => m === 12 && l === 0),
    ],
  },
  {
    id: 'hostoa',
    name: tx('La hoja cocinera', 'Hosto sukaldaria', 'The leaf that cooks'),
    dials: [dial(tx('Luz', 'Argia', 'Light'), 0, 10, 8), dial(tx('Agua', 'Ura', 'Water'), 0, 10, 2), dial(tx('CO₂ del aire', 'Aireko CO₂', 'CO₂ from the air'), 0, 10, 6)],
    cards: [
      tx('Las plantas cocinan su comida con luz, agua y aire. Hacen azúcar y sueltan el oxígeno que tú respiras.', 'Landareek argiz, urez eta airez prestatzen dute janaria. Azukrea egiten dute, eta zuk arnasten duzun oxigenoa askatzen dute.', 'Plants cook their food with light, water and air. They make sugar and let out the oxygen you breathe.'),
      tx('Se llama fotosíntesis. El ingrediente que más escasea manda: por mucha luz que haya, sin agua no hay azúcar.', 'Fotosintesia du izena. Gutxien dagoen osagaiak agintzen du: argi asko egonda ere, urik gabe ez dago azukrerik.', 'It is called photosynthesis. The scarcest ingredient rules: however much light there is, without water there is no sugar.'),
      tx('6 CO₂ + 6 H₂O + luz → C₆H₁₂O₆ + 6 O₂. Pasa en los cloroplastos, verdes porque la clorofila aprovecha sobre todo la luz roja y la azul.', '6 CO₂ + 6 H₂O + argia → C₆H₁₂O₆ + 6 O₂. Kloroplastoetan gertatzen da; berdeak dira, klorofilak batez ere argi gorria eta urdina aprobetxatzen dituelako.', '6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂. It happens in chloroplasts, green because chlorophyll mostly uses red and blue light.'),
    ],
    goals: [
      goal(tx('Haz que la hoja fabrique 5 de azúcar o más.', 'Egin hostoak 5 azukre edo gehiago fabrika ditzan.', 'Make the leaf produce 5 sugar or more.'), [8, 5, 6], (v) => sugar(v[0], v[1], v[2]) >= 5),
      goal(tx('Haz que lo que más falte sea la luz, sin apagarla del todo.', 'Egin gehien falta dena argia izan dadin, guztiz itzali gabe.', 'Make light the scarcest thing, without switching it off.'), [2, 6, 6], ([l, w, a]) => l >= 1 && l < w && l < a),
      goal(tx('Fabrica 7 de azúcar sin que sobre nada.', 'Fabrikatu 7 azukre, ezer soberan geratu gabe.', 'Produce 7 sugar with nothing left over.'), [7, 7, 7], (v) => v.every((x) => x === 7)),
    ],
  },
  {
    id: 'haritza',
    name: tx('Quinientos años de roble', 'Haritzaren bostehun urte', 'Five hundred years of an oak'),
    dials: [dial(tx('Edad', 'Adina', 'Age'), 0, 500, 20, 10, (v) => tx(v + ' años', v + ' urte', v + ' years')), dial(tx('Mes', 'Hilabetea', 'Month'), 1, 12, 6, 1, (v) => months[v - 1])],
    cards: [
      tx('De una bellota sale un roble. Mueve la edad y míralo crecer: en un segundo ves lo que tardaría siete vidas.', 'Ezkur batetik haritz bat ateratzen da. Mugitu adina eta ikusi hazten: segundo batean, zazpi bizitza beharko lituzkeena.', 'An oak comes from an acorn. Move the age and watch it grow: in a second you see what would take seven lifetimes.'),
      tx('En este modelo hay un anillo por año. Un anillo estrecho indica poco crecimiento. Para saber si hubo sequía, compara varios árboles y los datos de lluvia.', 'Eredu honetan eraztun bat dago urteko. Eraztun estuak hazkunde txikia adierazten du. Lehortea izan zen jakiteko, alderatu hainbat zuhaitz eta euri datuak.', 'In this model there is one ring per year. A narrow ring means slow growth. Compare several trees and rainfall records before concluding that there was a drought.'),
      tx('Un roble viejo es una ciudad: cientos de especies viven en él. Los huecos del tronco no son una enfermedad, son casas de búhos y murciélagos.', 'Haritz zahar bat hiri bat da: ehunka espezie bizi dira bertan. Enborreko zuloak ez dira gaixotasun bat, hontzen eta saguzarren etxeak baizik.', 'An old oak is a city: hundreds of species live in it. The hollows in the trunk are not a disease, they are homes for owls and bats.'),
    ],
    goals: [
      goal(tx('Elige un mes entre septiembre y noviembre. Avanza por décadas hasta la primera edad en que aparecen bellotas.', 'Aukeratu hilabete bat irailetik azarora bitartean. Egin aurrera hamar urtez behin lehen ezkurrak agertu arte.', 'Choose September, October or November. Move forward in decades to the first age when acorns appear.'), [40, 9], ([y,m]) => y === 40 && oakHasAcorns(y,m)),
      goal(tx('Un tronco cortado tiene 120 anillos. Pon su edad.', 'Moztutako enbor batek 120 eraztun ditu. Jarri haren adina.', 'A cut trunk has 120 rings. Set its age.'), [120, 6], ([y]) => y === 120),
      goal(tx('Un veterano con búho, en plena caída de la hoja.', 'Hontza duen beteranoa, hostoak erortzen diren garaian.', 'A veteran with an owl, just as the leaves fall.'), [350, 10], ([y, m]) => y >= 300 && (m === 10 || m === 11)),
    ],
  },
];

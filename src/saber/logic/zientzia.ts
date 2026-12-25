import { tx, type Text } from '../../grand/logic/util';
import { dial, goal, type Hall } from '../types';

/** Lit part of the moon seen from here, 0 to 1. */
export const moonLight = (day: number) => (1 - Math.cos((day / 29.5) * Math.PI * 2)) / 2;
export function moonName(day: number): Text {
  if (day <= 1 || day >= 28) return tx('Luna nueva', 'Ilberria', 'New moon');
  if (day < 6) return tx('Creciente', 'Ilgora', 'Waxing crescent');
  if (day <= 8) return tx('Cuarto creciente', 'Ilgora erdia', 'First quarter');
  if (day < 14) return tx('Casi llena', 'Ia betea', 'Waxing gibbous');
  if (day <= 16) return tx('Luna llena', 'Ilbetea', 'Full moon');
  if (day < 21) return tx('Empieza a menguar', 'Txikitzen hasita', 'Waning gibbous');
  if (day <= 23) return tx('Cuarto menguante', 'Ilbehera erdia', 'Last quarter');
  return tx('Menguante', 'Ilbehera', 'Waning crescent');
}
export const elements = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'];
export const elementNames: Text[] = [
  tx('', '', ''), tx('Hidrógeno', 'Hidrogenoa', 'Hydrogen'), tx('Helio', 'Helioa', 'Helium'), tx('Litio', 'Litioa', 'Lithium'), tx('Berilio', 'Berilioa', 'Beryllium'), tx('Boro', 'Boroa', 'Boron'), tx('Carbono', 'Karbonoa', 'Carbon'), tx('Nitrógeno', 'Nitrogenoa', 'Nitrogen'), tx('Oxígeno', 'Oxigenoa', 'Oxygen'), tx('Flúor', 'Fluorra', 'Fluorine'), tx('Neón', 'Neona', 'Neon'),
];
export function charge(p: number, e: number) {
  const n = Math.abs(p - e);
  return n ? (n > 1 ? [...String(n)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('') : '') + (p > e ? '⁺' : '⁻') : '';
}
/** Kepler: years, with the distance in Earth–Sun distances and the star in suns. */
export const year = (a: number, m: number) => Math.sqrt(a ** 3 / m);
/** A simplified rocket: one tonne empty, no air. Kilometres. */
export const rocketHeight = (fuel: number, load: number) => 18 * (3 * Math.log((1 + load + fuel) / (1 + load))) ** 2;
export const zientzia: Hall = [
  {
    id: 'ilargia',
    name: tx('Las caras de la Luna', 'Ilargiaren aurpegiak', 'The faces of the Moon'),
    dials: [dial(tx('Día del ciclo', 'Zikloaren eguna', 'Day of the cycle'), 0, 29, 3)],
    cards: [
      tx('La Luna no tiene luz propia: refleja la del Sol. Según dónde está, vemos más o menos parte iluminada.', 'Ilargiak ez du berezko argirik: Eguzkiarena islatzen du. Non dagoen, zati argiztatu handiagoa edo txikiagoa ikusten dugu.', 'The Moon has no light of its own: it reflects the Sun’s. Depending on where it is, we see more or less of the lit part.'),
      tx('De luna llena a luna llena pasan 29 días y medio. Media Luna está siempre iluminada; lo que cambia es desde dónde la miramos.', 'Ilbetetik ilbetera 29 egun eta erdi pasatzen dira. Ilargiaren erdia beti dago argituta; aldatzen dena nondik begiratzen dugun da.', 'From full moon to full moon takes 29 and a half days. Half the Moon is always lit; what changes is where we look from.'),
      tx('No hay eclipse cada mes porque la órbita de la Luna está inclinada unos 5°: casi siempre pasa un poco por encima o por debajo.', 'Ez dago eklipserik hilero, Ilargiaren orbita 5° inguru okertuta dagoelako: ia beti gainetik edo azpitik pasatzen da.', 'There is no eclipse every month because the Moon’s orbit is tilted by about 5°: it nearly always passes a little above or below.'),
    ],
    goals: [
      goal(tx('Consigue la luna llena.', 'Lortu ilbetea.', 'Get the full moon.'), [15], ([d]) => d >= 14 && d <= 16),
      goal(tx('Busca el cuarto menguante.', 'Bilatu ilbehera erdia.', 'Find the last quarter.'), [22], ([d]) => d >= 21 && d <= 23),
      goal(tx('¿En qué fase puede haber un eclipse de Sol? Ponla.', 'Zein fasetan gerta daiteke eguzki-eklipse bat? Jarri.', 'In which phase can there be an eclipse of the Sun? Set it.'), [0], ([d]) => d <= 1 || d >= 28),
    ],
  },
  {
    id: 'atomoa',
    name: tx('Constructor de átomos', 'Atomo-eraikitzailea', 'Atom builder'),
    dials: [dial(tx('Protones', 'Protoiak', 'Protons'), 1, 10, 1), dial(tx('Neutrones', 'Neutroiak', 'Neutrons'), 0, 12, 0), dial(tx('Electrones', 'Elektroiak', 'Electrons'), 0, 10, 1)],
    cards: [
      tx('Todo está hecho de átomos. En el centro hay protones y neutrones; alrededor, electrones.', 'Dena atomoz egina dago. Erdian protoiak eta neutroiak daude; inguruan, elektroiak.', 'Everything is made of atoms. In the centre are protons and neutrons; around them, electrons.'),
      tx('El número de protones decide qué elemento es: con 6 siempre es carbono, el del lápiz y el del diamante.', 'Protoi kopuruak erabakitzen du zein elementu den: 6rekin beti karbonoa da, arkatzarena eta diamantearena.', 'The number of protons decides which element it is: with 6 it is always carbon, as in pencils and diamonds.'),
      tx('Si faltan o sobran electrones, el átomo tiene carga y se llama ion. Si cambian los neutrones, es un isótopo del mismo elemento.', 'Elektroiak falta edo sobera badira, atomoak karga du eta ioi deitzen zaio. Neutroiak aldatzen badira, elementu beraren isotopo bat da.', 'If electrons are missing or extra, the atom has a charge and is called an ion. If the neutrons change, it is an isotope of the same element.'),
    ],
    goals: [
      goal(tx('Construye helio neutro con 2 neutrones, el gas de los globos.', 'Eraiki helio neutroa 2 neutroirekin, puxiken gasa.', 'Build neutral helium with 2 neutrons, the balloon gas.'), [2, 2, 2], ([p, n, e]) => p === 2 && n === 2 && e === 2),
      goal(tx('Construye carbono neutro con 6 neutrones.', 'Eraiki karbono neutroa 6 neutroirekin.', 'Build neutral carbon with 6 neutrons.'), [6, 6, 6], ([p, n, e]) => p === 6 && n === 6 && e === 6),
      goal(tx('Haz un ion de oxígeno con carga −2.', 'Egin −2 kargako oxigeno-ioi bat.', 'Make an oxygen ion with charge −2.'), [8, 8, 10], ([p, , e]) => p === 8 && e === 10),
    ],
  },
  {
    id: 'orbitak',
    name: tx('Fábrica de planetas', 'Planeta-lantegia', 'Planet factory'),
    dials: [dial(tx('Distancia a la estrella', 'Izarrarekiko distantzia', 'Distance to the star'), 0.5, 5, 1.5, 0.5, (v) => v.toFixed(1).replace('.', ',') + ' ua'), dial(tx('Masa de la estrella', 'Izarraren masa', 'Mass of the star'), 1, 8, 1, 1, (v) => tx(v + (v > 1 ? ' soles' : ' sol'), v + ' eguzki', v + (v > 1 ? ' suns' : ' sun')))],
    cards: [
      tx('Un planeta cae hacia su estrella todo el rato, pero va tan deprisa de lado que nunca llega. Eso es una órbita.', 'Planeta bat etengabe erortzen da bere izarrerantz, baina hain azkar doa alboka, inoiz ez da iristen. Hori da orbita bat.', 'A planet falls towards its star all the time, but it moves sideways so fast that it never gets there. That is an orbit.'),
      tx('Cuanto más lejos, más despacio va y más largo es el camino. Neptuno tarda 165 años nuestros en dar una vuelta.', 'Zenbat eta urrunago, orduan eta astiroago doa, eta bidea luzeagoa da. Neptunok gure 165 urte behar ditu bira bat emateko.', 'The further away, the slower it goes and the longer the path. Neptune takes 165 of our years to go round once.'),
      tx('Kepler lo escribió así: T² = a³ (en años y unidades astronómicas). Con una estrella más pesada se divide entre su masa: T² = a³ / M.', 'Keplerrek horrela idatzi zuen: T² = a³ (urteetan eta unitate astronomikoetan). Izar astunago batekin, masaz zatitzen da: T² = a³ / M.', 'Kepler wrote it like this: T² = a³ (in years and astronomical units). With a heavier star you divide by its mass: T² = a³ / M.'),
    ],
    goals: [
      goal(tx('Alrededor de un sol, haz un año como el de la Tierra.', 'Eguzki baten inguruan, egin Lurrarena bezalako urtea.', 'Around one sun, make a year like Earth’s.'), [1, 1], ([a, m]) => a === 1 && m === 1),
      goal(tx('Alrededor de un sol, consigue un año que dure 8 de los nuestros.', 'Eguzki baten inguruan, lortu gure 8 urte irauten duen urtea.', 'Around one sun, get a year that lasts 8 of ours.'), [4, 1], ([a, m]) => a === 4 && m === 1),
      goal(tx('Con el planeta a 2 ua, haz que su año dure 1 año.', 'Planeta 2 ua-ra dagoela, egin haren urteak urtebete iraun dezan.', 'With the planet at 2 au, make its year last 1 year.'), [2, 8], ([a, m]) => a === 2 && m === 8),
    ],
  },
  {
    id: 'suziria',
    name: tx('Plataforma de lanzamiento', 'Jaurtiketa-plataforma', 'Launch pad'),
    dials: [dial(tx('Combustible', 'Erregaia', 'Fuel'), 0, 10, 2, 1, (v) => v + ' t'), dial(tx('Carga', 'Zama', 'Load'), 0, 5, 2, 1, (v) => v + ' t')],
    go: { label: tx('¡Lanzar!', 'Jaurti!', 'Launch!'), wait: 5.2 },
    cards: [
      tx('El cohete empuja gas hacia abajo, y el gas lo empuja a él hacia arriba. Acción y reacción, como un globo que se suelta.', 'Suziriak gasa behera bultzatzen du, eta gasak suziria gora. Akzioa eta erreakzioa, askatutako puxika bat bezala.', 'The rocket pushes gas down, and the gas pushes the rocket up. Action and reaction, like a balloon let go.'),
      tx('Más carga significa menos altura con el mismo combustible. Y el combustible también pesa, así que doblarlo no dobla la altura.', 'Zama gehiagok altuera gutxiago esan nahi du erregai berarekin. Eta erregaiak ere pisatzen du: bikoizteak ez du altuera bikoizten.', 'More load means less height with the same fuel. And fuel weighs too, so doubling it does not double the height.'),
      tx('Lo que manda es cuántas veces pesa más el cohete lleno que vacío. Es la ecuación de Tsiolkovski, de 1903. Esta máquina no cuenta el aire.', 'Agintzen duena suziriak beteta hutsik baino zenbat aldiz gehiago pisatzen duen da. Tsiolkovskiren ekuazioa da, 1903koa. Makina honek ez du airea kontuan hartzen.', 'What matters is how many times heavier the rocket is full than empty. That is Tsiolkovsky’s equation, from 1903. This machine leaves out the air.'),
    ],
    goals: [
      goal(tx('Llega al espacio con 2 toneladas o más: pasa de 100 km.', 'Iritsi espaziora 2 tona edo gehiagorekin: gainditu 100 km.', 'Reach space with 2 tonnes or more: go beyond 100 km.'), [6, 2], ([f, l]) => l >= 2 && rocketHeight(f, l) >= 100),
      goal(tx('Sube 3 toneladas o más por encima de 200 km.', 'Igo 3 tona edo gehiago 200 km-tik gora.', 'Lift 3 tonnes or more above 200 km.'), [9, 3], ([f, l]) => l >= 3 && rocketHeight(f, l) >= 200),
      goal(tx('Lleva 1 tonelada a la altura de la Estación Espacial: entre 400 y 440 km.', 'Eraman tona 1 Espazio Estazioaren altuerara: 400 eta 440 km artean.', 'Take 1 tonne to the height of the Space Station: between 400 and 440 km.'), [8, 1], ([f, l]) => l === 1 && rocketHeight(f, l) >= 400 && rocketHeight(f, l) <= 440),
    ],
  },
];

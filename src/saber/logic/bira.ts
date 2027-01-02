import { tx, type Text } from '../../grand/logic/util';
import { dial, goal, type Hall } from '../types';

const same = (w: string): Text => tx(w, w, w);
export const words = ['etxe', 'mendi', 'baso', 'itsaso'];
export const endings = ['-a', '-an', '-ra', '-tik', '-ko'];
export const forms: string[][] = [
  ['etxea', 'etxean', 'etxera', 'etxetik', 'etxeko'],
  ['mendia', 'mendian', 'mendira', 'menditik', 'mendiko'],
  ['basoa', 'basoan', 'basora', 'basotik', 'basoko'],
  ['itsasoa', 'itsasoan', 'itsasora', 'itsasotik', 'itsasoko'],
];
const places = [tx('la casa', '', 'the house'), tx('el monte', '', 'the mountain'), tx('el bosque', '', 'the forest'), tx('el mar', '', 'the sea')];
export function formMeaning(w: number, e: number): Text {
  const p = places[w],
    es = [p.es, 'en ' + p.es, 'a ' + p.es, 'desde ' + p.es, 'de ' + p.es][e].replace(/\b(a|de) el\b/g, (_, k: string) => (k === 'a' ? 'al' : 'del'));
  return tx(es, ['Zer?', 'Non?', 'Nora?', 'Nondik?', 'Nongo?'][e], [p.en, 'in ' + p.en, 'to ' + p.en, 'from ' + p.en, 'of ' + p.en][e]);
}
const small = ['', 'bat', 'bi', 'hiru', 'lau', 'bost', 'sei', 'zazpi', 'zortzi', 'bederatzi', 'hamar', 'hamaika', 'hamabi', 'hamahiru', 'hamalau', 'hamabost', 'hamasei', 'hamazazpi', 'hemezortzi', 'hemeretzi'];
const scores = ['', 'hogei', 'berrogei', 'hirurogei', 'laurogei'];
export const basqueNumber = (twenties: number, rest: number) => (!twenties ? small[rest] || 'zero' : scores[twenties] + (rest ? 'ta ' + small[rest] : ''));
export const people = ['Nik', 'Zuk', 'Hark', 'Guk', 'Zuek', 'Haiek'];
const one = ['dut', 'duzu', 'du', 'dugu', 'duzue', 'dute'],
  many = ['ditut', 'dituzu', 'ditu', 'ditugu', 'dituzue', 'dituzte'];
export const eaten = (who: number, plural: number) => `${people[who]} ${plural ? 'sagarrak' : 'sagarra'} jan ${(plural ? many : one)[who]}.`;
export const myths: { name: string; home: Text; about: Text }[] = [
  { name: 'Mari', home: tx('la cueva de Anboto', 'Anbotoko koba', 'the cave of Anboto'), about: tx('Dama de Anboto. Manda sobre el tiempo: donde ella está, hay niebla o sol.', 'Anbotoko dama. Eguraldiaren jabea da: bera dagoen lekuan lainoa edo eguzkia dago.', 'Lady of Anboto. She rules the weather: wherever she is, there is fog or sun.') },
  { name: 'Basajaun', home: tx('el bosque profundo', 'baso sakona', 'the deep forest'), about: tx('Señor del bosque. Cuida los rebaños y enseñó a los humanos a sembrar trigo.', 'Basoko jauna. Artaldeak zaintzen ditu, eta gizakiei garia ereiten erakutsi zien.', 'Lord of the forest. He looks after flocks and taught humans to sow wheat.') },
  { name: 'Lamia', home: tx('la orilla del río', 'ibaiertza', 'the river bank'), about: tx('Se peina con un peine de oro junto al agua. Tiene pies de pato.', 'Urrezko orrazi batekin orrazten da ur ondoan. Ahate-oinak ditu.', 'She combs her hair with a golden comb by the water. She has duck feet.') },
  { name: 'Tartalo', home: tx('la cueva de las ovejas', 'ardien koba', 'the sheep cave'), about: tx('Gigante de un solo ojo, primo lejano del cíclope de Ulises.', 'Begi bakarreko erraldoia, Ulisesen ziklopearen urruneko lehengusua.', 'A one-eyed giant, a distant cousin of the Cyclops in the story of Ulysses.') },
  { name: 'Olentzero', home: tx('la carbonera del monte', 'mendiko ikaztegia', 'the charcoal pit on the hill'), about: tx('Carbonero que baja del monte en Navidad con regalos.', 'Eguberrietan menditik opariekin jaisten den ikazkina.', 'A charcoal burner who comes down from the hills at Christmas with presents.') },
];
export const bira: Hall = [
  {
    id: 'atzizkiak',
    name: tx('La máquina de terminaciones', 'Atzizkien makina', 'The ending machine'),
    dials: [dial(tx('Palabra', 'Hitza', 'Word'), 0, 3, 0, 1, (v) => same(words[v])), dial(tx('Terminación', 'Atzizkia', 'Ending'), 0, 4, 0, 1, (v) => same(endings[v]))],
    cards: [
      tx('En euskera las palabras se enganchan como vagones. «Etxe» es casa y «etxera» es a casa.', 'Euskaraz hitzak bagoien moduan lotzen dira: etxe + ra = etxera.', 'In Basque, words hook on like wagons. “Etxe” is house and “etxera” is to the house.'),
      tx('Con etxe, mendi, baso e itsaso, usa -an para indicar lugar, -ra para el destino y -tik para el origen.', 'Etxe, mendi, baso eta itsaso hitzekin erabili -an kokalekua adierazteko, -ra helmugarako eta -tik jatorrirako.', 'For etxe, mendi, baso and itsaso, use -an for location, -ra for destination and -tik for origin.'),
      tx('Hay dos «de»: -tik es movimiento («itsasotik nator», vengo del mar) y -ko es de qué lugar es algo («itsasoko haizea», el viento del mar).', '-tik mugimendua da («itsasotik nator»), eta -ko nongoa den esateko («itsasoko haizea»).', 'There are two kinds of “from/of”: -tik is movement (“itsasotik nator”, I come from the sea) and -ko says where something belongs (“itsasoko haizea”, the sea wind).'),
    ],
    goals: [
      goal(tx('Di que estás en el bosque.', 'Zuhaitzez inguratuta zaude baso batean. Osatu «… nago».', 'Say that you are in the forest.'), [2, 1], ([w, e]) => w === 2 && e === 1),
      goal(tx('Di que vas al monte.', 'Osatu: «… noa», helmuga mendia da.', 'Say that you are going to the mountain.'), [1, 2], ([w, e]) => w === 1 && e === 2),
      goal(tx('Completa «el viento del mar»: … haizea.', 'Osatu: «… haizea», itsasoan jotzen duena.', 'Complete “the sea wind”: … haizea.'), [3, 4], ([w, e]) => w === 3 && e === 4),
    ],
  },
  {
    id: 'hogeiak',
    name: tx('Contar de veinte en veinte', 'Hogeinaka zenbatzen', 'Counting in twenties'),
    dials: [dial(tx('Cestas de 20', '20ko saskiak', 'Baskets of 20'), 0, 4, 1), dial(tx('Manzanas sueltas', 'Sagar solteak', 'Loose apples'), 0, 19, 0)],
    cards: [
      tx('En euskera se cuenta en cestas de veinte: hogei es una cesta, berrogei dos, hirurogei tres y laurogei cuatro.', 'Euskaraz hogeiko saskietan zenbatzen da: hogei, berrogei, hirurogei, laurogei.', 'In Basque you count in baskets of twenty: hogei is one, berrogei two, hirurogei three and laurogei four.'),
      tx('70 es hirurogeita hamar: tres veintes y diez. El francés hace algo parecido con quatre-vingts, «cuatro veintes».', '70 hirurogeita hamar da: hiru hogei eta hamar. Frantsesak antzera egiten du: quatre-vingts.', '70 is hirurogeita hamar: three twenties and ten. French does something similar with quatre-vingts, “four twenties”.'),
      tx('Contar de veinte en veinte se llama sistema vigesimal: dedos de manos y pies. Los mayas también lo usaban, y tenían cero.', 'Hogeinaka zenbatzeari sistema hogeitarra deritzo: esku eta oinetako hatzak. Maiek ere erabiltzen zuten, eta zeroa zuten.', 'Counting in twenties is called the vigesimal system: fingers and toes. The Maya used it too, and they had a zero.'),
    ],
    goals: [
      goal(tx('Forma «hogeita hamar».', 'Osatu 30: hogeita hamar.', 'Make “hogeita hamar”.'), [1, 10], ([t, r]) => t * 20 + r === 30),
      goal(tx('Forma «berrogeita hamazazpi».', 'Osatu «berrogeita hamazazpi».', 'Make “berrogeita hamazazpi”.'), [2, 17], ([t, r]) => t * 20 + r === 57),
      goal(tx('Forma el número más grande antes de «ehun» (100).', 'Osatu «ehun» baino lehenagoko zenbakirik handiena.', 'Make the biggest number before “ehun” (100).'), [4, 19], ([t, r]) => t === 4 && r === 19),
    ],
  },
  {
    id: 'sagarrak',
    name: tx('¿Quién ha comido qué?', 'Nork zer jan du?', 'Who has eaten what?'),
    dials: [dial(tx('Quién', 'Nork', 'Who'), 0, 5, 2, 1, (v) => same(people[v])), dial(tx('Qué', 'Zer', 'What'), 0, 1, 0, 1, (v) => (v ? tx('las manzanas', 'sagarrak', 'the apples') : tx('la manzana', 'sagarra', 'the apple')))],
    cards: [
      tx('El verbo vasco cambia según quién hace la acción: nik dut, zuk duzu, hark du.', 'Aditza aldatu egiten da nork egiten duenaren arabera: nik dut, zuk duzu, hark du.', 'The Basque verb changes depending on who does the action: nik dut, zuk duzu, hark du.'),
      tx('Fíjate en «Nik sagarra jan dut» y «Nik sagarrak jan ditut». La persona es la misma. Al cambiar el número de manzanas cambia el auxiliar.', 'Alderatu «Nik sagarra jan dut» eta «Nik sagarrak jan ditut». Pertsona bera da. Sagar kopurua aldatzean, laguntzailea ere aldatu da.', 'Compare “Nik sagarra jan dut” and “Nik sagarrak jan ditut”. The subject stays the same. Changing the number of apples changes the auxiliary verb.'),
      tx('La -k de nik, guk o haiek marca a quien hace algo a otra cosa. Se llama ergativo, y pocas lenguas de Europa lo tienen.', 'Nik, guk edo haiek hitzen -k horrek egilea markatzen du. Ergatiboa da, eta Europako hizkuntza gutxik dute.', 'The -k in nik, guk or haiek marks who does something to something else. It is called the ergative, and few European languages have it.'),
    ],
    goals: [
      goal(tx('Di: «Yo he comido la manzana».', 'Osatu: «Nik … jan dut» (bat).', 'Say: “I have eaten the apple”.'), [0, 0], ([w, n]) => w === 0 && n === 0),
      goal(tx('Di: «Nosotros hemos comido las manzanas».', 'Osatu: «Guk … jan ditugu».', 'Say: “We have eaten the apples”.'), [3, 1], ([w, n]) => w === 3 && n === 1),
      goal(tx('Busca quién necesita «dituzue».', 'Bilatu nork behar duen «dituzue».', 'Find who needs “dituzue”.'), [4, 1], ([w, n]) => w === 4 && n === 1),
    ],
  },
  {
    id: 'mitologia',
    name: tx('El carrusel de los seres antiguos', 'Antzinako izakien zaldiko-maldikoa', 'The carousel of ancient beings'),
    dials: [dial(tx('Personaje', 'Pertsonaia', 'Character'), 0, 4, 0, 1, (v) => same(myths[v].name)), dial(tx('Su casa', 'Haren etxea', 'Its home'), 0, 4, 1, 1, (v) => myths[v].home)],
    cards: [
      tx('Antes de la escuela y la tele, la gente explicaba el mundo con cuentos junto al fuego. Gira el carrusel y conócelos.', 'Eskolaren eta telebistaren aurretik, jendeak sutondoko ipuinekin azaltzen zuen mundua. Biratu eta ezagutu.', 'Before school and TV, people explained the world with stories by the fire. Turn the carousel and meet them.'),
      tx('Cada ser cuida un lugar: Mari la montaña, Basajaun el bosque, las lamias el agua. Los cuentos enseñaban a respetarlos.', 'Izaki bakoitzak leku bat zaintzen du: Marik mendia, Basajaunek basoa, lamiek ura. Ipuinek errespetatzen irakasten zuten.', 'Each being looks after a place: Mari the mountain, Basajaun the forest, the lamias the water. The stories taught respect for them.'),
      tx('José Miguel de Barandiaran recorrió caseríos durante décadas para apuntar estas historias antes de que se olvidaran. Eso es la etnografía.', 'Jose Migel Barandiaranek hamarkadak eman zituen baserriz baserri istorio hauek jasotzen, ahaztu baino lehen. Hori etnografia da.', 'José Miguel de Barandiaran spent decades going from farm to farm to write these stories down before they were forgotten. That is ethnography.'),
    ],
    goals: [
      goal(tx('Lleva a la lamia a su casa.', 'Eraman lamia bere etxera.', 'Take the lamia to its home.'), [2, 2], ([a, b]) => a === 2 && b === 2),
      goal(tx('Lleva a casa a quien enseñó a sembrar trigo.', 'Eraman etxera garia ereiten erakutsi zuena.', 'Take home the one who taught people to sow wheat.'), [1, 1], ([a, b]) => a === 1 && b === 1),
      goal(tx('Lleva a casa al pariente del cíclope de Ulises.', 'Eraman etxera Ulisesen ziklopearen ahaidea.', 'Take home the relative of Ulysses’ Cyclops.'), [3, 3], ([a, b]) => a === 3 && b === 3),
    ],
  },
];

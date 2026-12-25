import { tx, type Text } from '../../grand/logic/util';
import { dial, goal, type Exhibit } from '../../saber/types';
import type { Look } from '../../world/HeroBody';
import type { ModelId } from '../../grand/models';

/** Ten sacks in the barn: some are sown, the rest is eaten. Each sack sown gives five. */
export const harvest = (people: number, sown: number) => ({ fed: 10 - sown >= people, next: sown * 5 });
export const sixty = (s: number, tens: number, ones: number) => s * 60 + tens * 10 + ones;
/** A child pushes like 50 kg. */
export const lever = (stone: number, mine: number, its: number) => 50 * mine >= stone * its;
/** Centimetres of drop for each kilometre. Water stops under 20 and wears the stone over 150. */
export const slope = (drop: number, km: number) => (drop * 100) / km;
export const flows = (s: number) => s >= 20 && s <= 150;
/** The old Basque forge: iron comes out over 1200 degrees, with as much charcoal as ore. */
export const forge = (coal: number, ore: number, bellows: number) => {
  const heat = coal ? 600 + bellows * 70 : 20;
  return { heat, iron: heat >= 1200 && coal >= ore ? ore * 3 : 0 };
};
/** Books of 200 pages in ten hours of work. */
export const press = (presses: number, sheets: number) => (presses * sheets * 10) / 200;
export const trip = (speed: number, km: number) => km / speed;
export const binary = (v: number[]) => v.reduce((n, b) => n * 2 + b, 0);
export const century = (c: number) => (c < 0 ? tx(`siglo ${roman(-c)} a. C.`, `K.a. ${roman(-c)}. mendea`, `${ordinal(-c)} century BC`) : tx(`siglo ${roman(c)}`, `${roman(c)}. mendea`, `${ordinal(c)} century`));
function roman(n: number) {
  let s = '';
  for (const [v, r] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']] as const) while (n >= v) ((s += r), (n -= v));
  return s;
}
const ordinal = (n: number) => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'));
export const events: { name: Text; century: number; model: ModelId }[] = [
  { name: tx('Cae Roma de Occidente', 'Mendebaldeko Erroma erortzen da', 'Rome falls in the West'), century: 5, model: 'colosseum' },
  { name: tx('Nace la villa de Bilbao', 'Bilboko hiribildua jaiotzen da', 'The town of Bilbao is born'), century: 13, model: 'bilbao' },
  { name: tx('Elcano da la vuelta al mundo', 'Elkanok munduari itzulia ematen dio', 'Elcano sails round the world'), century: 16, model: 'elcano' },
  { name: tx('Se abre el Puente Bizkaia', 'Bizkaiko Zubia irekitzen da', 'The Vizcaya Bridge opens'), century: 19, model: 'bridge' },
  { name: tx('Primer paso en la Luna', 'Lehen urratsa Ilargian', 'First step on the Moon'), century: 20, model: 'moon' },
];
export interface Witness {
  era: Text;
  who: Text;
  /** Life in that age, told by someone who lived it. The people are invented; what they tell is not. */
  tale: Text;
  look: Look;
}
const on = (v: number) => (v ? '1' : '0');
export const witnesses: Witness[] = [
  { era: tx('Hace 7000 años', 'Duela 7000 urte', '7,000 years ago'), who: tx('Haizea, de la primera aldea', 'Haizea, lehen herrixkakoa', 'Haizea, from the first village'), tale: tx('Mi abuela seguía a los ciervos. Yo no: guardamos semillas, las enterramos y vuelven multiplicadas. Ahora tenemos casa, cabras y vecinos.', 'Nire amonak oreinei jarraitzen zien. Nik ez: haziak gorde, lurperatu eta ugalduta itzultzen dira. Orain etxea, ahuntzak eta auzokoak ditugu.', 'My grandmother followed the deer. I do not: we keep seeds, bury them, and they come back many times over. Now we have a house, goats and neighbours.'), look: { gender: 'chica', hairStyle: 'braids', hairColor: '#4a2c18', jacketColor: '#9b7448', scarfColor: '#d9b06a', cut: 'tunic', skinColor: '#b98058' } },
  { era: tx('Mesopotamia, hace 4000 años', 'Mesopotamia, duela 4000 urte', 'Mesopotamia, 4,000 years ago'), who: tx('Enlil, aprendiz de escriba', 'Enlil, eskriba-ikastuna', 'Enlil, a scribe’s apprentice'), tale: tx('Voy a la escuela de las tablillas. Con una caña marco cuñas en el barro: así nadie olvida cuántas ovejas se deben. Contamos de sesenta en sesenta.', 'Oholtxoen eskolara noa. Kanabera batekin ziriak markatzen ditut buztinean: horrela inork ez du ahazten zenbat ardi zor diren. Hirurogeinaka zenbatzen dugu.', 'I go to tablet school. With a reed I press wedges into clay, so nobody forgets how many sheep are owed. We count in sixties.'), look: { gender: 'chico', hairStyle: 'curly', hairColor: '#17100c', jacketColor: '#e0cfa4', scarfColor: '#2f6fb5', cut: 'tunic', skinColor: '#a86f48' } },
  { era: tx('Grecia, hace 2300 años', 'Grezia, duela 2300 urte', 'Greece, 2,300 years ago'), who: tx('Kallisto, curiosa de Siracusa', 'Kallisto, Sirakusako jakin-mina', 'Kallisto, a curious girl from Syracuse'), tale: tx('En la plaza la gente discute por qué pasan las cosas, sin echar la culpa a los dioses. Dicen que Arquímedes movería el mundo con un palo largo.', 'Plazan jendeak gauzak zergatik gertatzen diren eztabaidatzen du, jainkoei errua bota gabe. Diotenez, Arkimedesek mundua mugituko luke makila luze batekin.', 'In the square people argue about why things happen, without blaming the gods. They say Archimedes could move the world with a long stick.'), look: { gender: 'chica', hairStyle: 'bun', hairColor: '#5a3418', jacketColor: '#f4f1e8', scarfColor: '#3f8fd0', cut: 'tunic', skinColor: '#d9a57c' } },
  { era: tx('Roma, hace 1900 años', 'Erroma, duela 1900 urte', 'Rome, 1,900 years ago'), who: tx('Lucio, hijo de un aguador', 'Luzio, ur-garraiatzaile baten semea', 'Lucius, a water carrier’s son'), tale: tx('Antes mi padre subía cántaros del río. Ahora el agua llega sola desde la montaña, por encima de unos arcos altísimos, hasta la fuente de mi calle.', 'Lehen nire aitak pegarrak igotzen zituen ibaitik. Orain ura bakarrik iristen da menditik, arku garai-garai batzuen gainetik, nire kaleko iturriraino.', 'My father used to carry jars up from the river. Now water comes by itself from the mountain, over very tall arches, to the fountain in my street.'), look: { gender: 'chico', hairStyle: 'short', hairColor: '#3a2416', jacketColor: '#b23a2e', scarfColor: '#f0e2c0', cut: 'tunic', skinColor: '#d9a57c' } },
  { era: tx('Edad Media, hace 600 años', 'Erdi Aroa, duela 600 urte', 'Middle Ages, 600 years ago'), who: tx('Martin, ferrón', 'Martin, olagizona', 'Martin, the ironworker'), tale: tx('El río mueve el fuelle y el mazo de la ferrería. De noche el valle entero brilla. Nuestro hierro sale en barcos hacia Inglaterra y Flandes.', 'Ibaiak burdinolako hauspoa eta gabia mugitzen ditu. Gauez haran osoak distiratzen du. Gure burdina itsasontziz doa Ingalaterrara eta Flandriara.', 'The river drives the bellows and the hammer of our forge. At night the whole valley glows. Our iron leaves by ship for England and Flanders.'), look: { gender: 'chico', hairStyle: 'long', hairColor: '#6b4524', jacketColor: '#5a4632', scarfColor: '#8c3b1f', cut: 'coat', beard: true } },
  { era: tx('Renacimiento, hace 550 años', 'Errenazimentua, duela 550 urte', 'Renaissance, 550 years ago'), who: tx('Greta, aprendiza de imprenta', 'Greta, inprentako ikastuna', 'Greta, a printer’s apprentice'), tale: tx('Copiar un libro a mano costaba meses, y solo los ricos tenían uno. Aquí colocamos letras de metal, damos tinta, y ¡zas!: cien páginas iguales.', 'Liburu bat eskuz kopiatzeak hilabeteak eskatzen zituen, eta aberatsek bakarrik zuten bat. Hemen metalezko letrak jartzen ditugu, tinta eman eta, zast!, ehun orri berdin.', 'Copying a book by hand took months, and only the rich had one. Here we set metal letters, ink them, and bang! a hundred identical pages.'), look: { gender: 'chica', hairStyle: 'ponytail', hairColor: '#c98a3a', jacketColor: '#3f6b4a', scarfColor: '#f4efe2', cut: 'dress' } },
  { era: tx('Revolución industrial, 1863', 'Industria-iraultza, 1863', 'Industrial Revolution, 1863'), who: tx('Pilar, hija de un maquinista', 'Pilar, makinista baten alaba', 'Pilar, an engine driver’s daughter'), tale: tx('El tren ha llegado a Bilbao. Lo que era un día de diligencia ahora son unas horas. En las fábricas hay trabajo, pero también humo, y niños que no van a la escuela.', 'Trena Bilbora iritsi da. Diligentziaz egun bat zena orain ordu batzuk dira. Lantegietan lana dago, baina kea ere bai, eta eskolara joaten ez diren haurrak.', 'The train has reached Bilbao. What was a day by stagecoach is now a few hours. There is work in the factories, but also smoke, and children who do not go to school.'), look: { gender: 'chica', hairStyle: 'bun', hairColor: '#2c1c12', jacketColor: '#4a3f63', scarfColor: '#c9b48a', cut: 'dress' } },
  { era: tx('Los primeros ordenadores, 1950', 'Lehen ordenagailuak, 1950', 'The first computers, 1950'), who: tx('Betty, programadora', 'Betty, programatzailea', 'Betty, a programmer'), tale: tx('Este ordenador llena una habitación y puede menos que tu reloj. Lo programamos varias mujeres moviendo cables. Solo entiende dos cosas: encendido y apagado.', 'Ordenagailu honek gela bat betetzen du, eta zure erlojuak baino gutxiago egin dezake. Hainbat emakumek programatzen dugu, kableak mugituz. Bi gauza baino ez ditu ulertzen: piztuta eta itzalita.', 'This computer fills a room and can do less than your watch. Several of us women program it by moving cables. It only understands two things: on and off.'), look: { gender: 'chica', hairStyle: 'short', hairColor: '#7a4a24', jacketColor: '#2f7f8f', scarfColor: '#ffd23e', cut: 'dress', glasses: true } },
];
export const ages: Exhibit[] = [
  {
    id: 'aldea',
    name: tx('El granero de la aldea', 'Herrixkako garautegia', 'The village barn'),
    dials: [dial(tx('Personas', 'Pertsonak', 'People'), 1, 10, 4), dial(tx('Sacos que siembras', 'Ereiten dituzun zakuak', 'Sacks you sow'), 0, 10, 0)],
    cards: [
      tx('Hay 10 sacos. Lo que siembras no te lo comes, pero cada saco sembrado da cinco en verano.', '10 zaku daude. Ereiten duzuna ez duzu jaten, baina ereindako zaku bakoitzak bost ematen ditu udan.', 'There are 10 sacks. What you sow you cannot eat, but each sack sown gives five in summer.'),
      tx('Con la agricultura la gente dejó de viajar detrás de la comida. Nacieron las aldeas, la cerámica y los almacenes.', 'Nekazaritzarekin jendeak janariaren atzetik ibiltzeari utzi zion. Herrixkak, zeramika eta biltegiak sortu ziren.', 'With farming, people stopped travelling after food. Villages, pottery and storehouses were born.'),
      tx('Pasó por separado en varios lugares: trigo en Oriente Próximo, arroz en China, maíz en México. Al País Vasco llegó hace unos 7000 años.', 'Leku askotan bere aldetik gertatu zen: garia Ekialde Hurbilean, arroza Txinan, artoa Mexikon. Euskal Herrira duela 7000 urte inguru iritsi zen.', 'It happened separately in several places: wheat in the Near East, rice in China, maize in Mexico. It reached the Basque Country about 7,000 years ago.'),
    ],
    goals: [
      goal(tx('Da de comer a 5 personas y recoge 20 sacos o más en verano.', 'Eman jaten 5 pertsonari eta bildu 20 zaku edo gehiago udan.', 'Feed 5 people and gather 20 sacks or more in summer.'), [5, 4], ([p, s]) => p === 5 && harvest(p, s).fed && harvest(p, s).next >= 20),
      goal(tx('Son 8 personas y todas comen. Guarda la mayor siembra posible.', '8 pertsona dira eta denek jaten dute. Erein ahalik eta gehien.', 'There are 8 people and all of them eat. Sow as much as you can.'), [8, 2], ([p, s]) => p === 8 && s === 2),
      goal(tx('Con 3 personas, consigue la mayor cosecha sin que nadie pase hambre.', '3 pertsonarekin, lortu uztarik handiena, inor gose izan gabe.', 'With 3 people, get the biggest harvest with nobody going hungry.'), [3, 7], ([p, s]) => p === 3 && s === 7),
    ],
  },
  {
    id: 'buztina',
    name: tx('La tablilla de barro', 'Buztinezko oholtxoa', 'The clay tablet'),
    dials: [dial(tx('Sesentas', 'Hirurogeikoak', 'Sixties'), 0, 5, 0), dial(tx('Dieces', 'Hamarrekoak', 'Tens'), 0, 5, 1), dial(tx('Unos', 'Batekoak', 'Ones'), 0, 9, 2)],
    cards: [
      tx('Una cuña de pie vale uno y una tumbada vale diez. Con ellas apuntaban ovejas, cebada y deudas.', 'Zutik dagoen ziri batek bat balio du, eta etzanda dagoenak hamar. Haiekin ardiak, garagarra eta zorrak idazten zituzten.', 'A standing wedge is one and a slanted one is ten. With them they wrote down sheep, barley and debts.'),
      tx('Al llegar a 60 volvían a empezar, un sitio más a la izquierda. ¿Te suena? Es como tu reloj: 60 segundos, 60 minutos.', '60ra iristean berriro hasten ziren, leku bat ezkerrerago. Ezaguna egiten zaizu? Zure erlojua bezalakoa da: 60 segundo, 60 minutu.', 'On reaching 60 they started again, one place to the left. Sound familiar? It is like your clock: 60 seconds, 60 minutes.'),
      tx('60 es muy cómodo porque se divide entre 2, 3, 4, 5, 6, 10, 12, 15, 20 y 30. De Mesopotamia también nos quedan los 360 grados del círculo.', '60 oso erosoa da: 2, 3, 4, 5, 6, 10, 12, 15, 20 eta 30ekin zatitzen da. Mesopotamiatik datoz zirkuluaren 360 graduak ere.', '60 is very handy because it divides by 2, 3, 4, 5, 6, 10, 12, 15, 20 and 30. The 360 degrees of a circle also come from Mesopotamia.'),
    ],
    goals: [
      goal(tx('Escribe 75 ovejas.', 'Idatzi 75 ardi.', 'Write 75 sheep.'), [1, 1, 5], (v) => sixty(v[0], v[1], v[2]) === 75),
      goal(tx('¿Cuántos minutos son 2 horas y 5 minutos? Escríbelo.', 'Zenbat minutu dira 2 ordu eta 5 minutu? Idatzi.', 'How many minutes are 2 hours and 5 minutes? Write it.'), [2, 0, 5], (v) => sixty(v[0], v[1], v[2]) === 125),
      goal(tx('Escribe 299.', 'Idatzi 299.', 'Write 299.'), [4, 5, 9], (v) => sixty(v[0], v[1], v[2]) === 299),
    ],
  },
  {
    id: 'palanka',
    name: tx('La palanca de Arquímedes', 'Arkimedesen palanka', 'The lever of Archimedes'),
    dials: [dial(tx('La piedra pesa', 'Harriaren pisua', 'The stone weighs'), 100, 500, 100, 50, (v) => v + ' kg'), dial(tx('Tu lado del palo', 'Makilaren zure aldea', 'Your side of the pole'), 1, 10, 1, 1, (v) => v + ' m'), dial(tx('El lado de la piedra', 'Harriaren aldea', 'The stone’s side'), 1, 4, 2, 1, (v) => v + ' m')],
    cards: [
      tx('Con un palo y un apoyo puedes levantar algo que pesa mucho más que tú. ¡Es como un balancín!', 'Makila bat eta euskarri bat nahikoa dira zuk baino askoz gehiago pisatzen duen zerbait altxatzeko. Zabu bat bezalakoa da!', 'With a pole and a pivot you can lift something much heavier than you. It is like a seesaw!'),
      tx('Cuanto más largo es tu lado y más corto el de la piedra, menos fuerza haces. Aquí empujas como 50 kg.', 'Zenbat eta luzeagoa zure aldea eta laburragoa harriarena, orduan eta indar gutxiago egin behar duzu. Hemen 50 kg bezala bultzatzen duzu.', 'The longer your side and the shorter the stone’s, the less force you need. Here you push like 50 kg.'),
      tx('Tu fuerza × tu distancia = su peso × su distancia. Tijeras, carretillas y abrebotellas son palancas. No regala nada: bajas mucho para que la piedra suba poco.', 'Zure indarra × zure distantzia = haren pisua × haren distantzia. Guraizeak, eskorgak eta botila-irekigailuak palankak dira. Ez du ezer oparitzen: asko jaisten zara harria pixka bat igotzeko.', 'Your force × your distance = its weight × its distance. Scissors, wheelbarrows and bottle openers are levers. Nothing is free: you go down a lot so the stone goes up a little.'),
    ],
    goals: [
      goal(tx('Levanta una piedra de 200 kg.', 'Altxatu 200 kg-ko harri bat.', 'Lift a 200 kg stone.'), [200, 5, 1], ([s, m, i]) => s === 200 && lever(s, m, i)),
      goal(tx('Levanta 150 kg con el apoyo a 2 m de la piedra.', 'Altxatu 150 kg, euskarria harritik 2 m-ra dagoela.', 'Lift 150 kg with the pivot 2 m from the stone.'), [150, 6, 2], ([s, m, i]) => s === 150 && i === 2 && lever(s, m, i)),
      goal(tx('Levanta la mayor piedra que hay.', 'Altxatu dagoen harririk handiena.', 'Lift the biggest stone there is.'), [500, 10, 1], ([s, m, i]) => s === 500 && lever(s, m, i)),
    ],
  },
  {
    id: 'akueduktua',
    name: tx('El acueducto', 'Akueduktua', 'The aqueduct'),
    dials: [dial(tx('Desnivel', 'Desnibela', 'Drop'), 1, 30, 1, 1, (v) => v + ' m'), dial(tx('Distancia', 'Distantzia', 'Distance'), 5, 50, 20, 5, (v) => v + ' km')],
    cards: [
      tx('El agua solo baja. Los romanos hacían un canal con una cuesta tan suave que no se nota al mirarla.', 'Ura jaitsi baino ez da egiten. Erromatarrek hain aldapa leuneko ubidea egiten zuten, begiratuta ez baita igartzen.', 'Water only goes down. The Romans built a channel with a slope so gentle you cannot see it.'),
      tx('Si la cuesta es poca, el agua se para. Si es mucha, corre tanto que rompe la piedra. Aquí va bien entre 20 y 150 cm por kilómetro.', 'Aldapa txikiegia bada, ura gelditu egiten da. Handiegia bada, hain azkar doa, harria hausten baitu. Hemen ondo doa kilometroko 20 eta 150 cm artean.', 'If the slope is too little, water stops. If it is too much, it runs so fast that it breaks the stone. Here it works between 20 and 150 cm per kilometre.'),
      tx('El acueducto de Nimes recorría unos 50 km y solo bajaba 12 metros: unos 25 cm por kilómetro. Lo midieron con niveles de agua y plomadas.', 'Nimesko akueduktuak 50 km inguru egiten zituen eta 12 metro baino ez zen jaisten: kilometroko 25 cm inguru. Ur-nibelekin eta berunekin neurtu zuten.', 'The aqueduct of Nîmes ran for about 50 km and dropped only 12 metres: about 25 cm per kilometre. They measured it with water levels and plumb lines.'),
    ],
    goals: [
      goal(tx('Lleva el agua a una ciudad que está a 20 km.', 'Eraman ura 20 km-ra dagoen hiri batera.', 'Bring water to a town 20 km away.'), [10, 20], ([d, k]) => k === 20 && flows(slope(d, k))),
      goal(tx('Haz uno como el de Nimes: 50 km y unos 25 cm por kilómetro.', 'Egin Nimeskoa bezalako bat: 50 km eta kilometroko 25 cm inguru.', 'Build one like Nîmes: 50 km and about 25 cm per kilometre.'), [12, 50], ([d, k]) => k === 50 && d >= 12 && d <= 13),
      goal(tx('Solo tienes 5 m de desnivel. ¿Hasta dónde puede llegar el agua como mucho?', '5 m-ko desnibela baino ez duzu. Noraino irits daiteke ura gehienez?', 'You only have a 5 m drop. How far can the water go at most?'), [5, 25], ([d, k]) => d === 5 && k === 25),
    ],
  },
  {
    id: 'burdinola',
    name: tx('La ferrería', 'Burdinola', 'The iron forge'),
    dials: [dial(tx('Carbón vegetal', 'Egur-ikatza', 'Charcoal'), 0, 10, 3), dial(tx('Mineral', 'Minerala', 'Ore'), 0, 10, 5), dial(tx('Fuelle', 'Hauspoa', 'Bellows'), 0, 10, 3)],
    cards: [
      tx('La piedra roja de los montes vascos lleva hierro escondido. Con mucho calor, la piedra lo suelta.', 'Euskal mendietako harri gorriak burdina ezkutatzen du. Bero askorekin, harriak askatu egiten du.', 'The red stone of the Basque hills has iron hidden inside. With great heat, the stone lets it go.'),
      tx('El fuelle mete aire y sube la temperatura. Hacen falta más de 1200 grados, y tanto carbón como mineral.', 'Hauspoak airea sartzen du eta tenperatura igotzen du. 1200 gradu baino gehiago behar dira, eta minerala adina ikatz.', 'The bellows push in air and raise the temperature. You need over 1,200 degrees, and as much charcoal as ore.'),
      tx('El carbono del carbón le quita el oxígeno al mineral: es una reducción química. Hacían falta bosques enteros, así que se podaban los árboles para que volvieran a crecer: los trasmochos.', 'Ikatzaren karbonoak oxigenoa kentzen dio mineralari: erredukzio kimikoa da. Baso osoak behar ziren, eta horregatik zuhaitzak inausi egiten ziren berriro hazteko: lepatuak.', 'The carbon in the charcoal takes the oxygen from the ore: a chemical reduction. Whole forests were needed, so trees were pollarded to grow back.'),
    ],
    goals: [
      goal(tx('Consigue tu primer hierro.', 'Lortu zure lehen burdina.', 'Get your first iron.'), [6, 4, 9], (v) => forge(v[0], v[1], v[2]).iron > 0),
      goal(tx('Saca 18 kg de hierro o más.', 'Atera 18 kg burdina edo gehiago.', 'Get 18 kg of iron or more.'), [7, 6, 9], (v) => forge(v[0], v[1], v[2]).iron >= 18),
      goal(tx('Haz 15 kg gastando lo mínimo de carbón, mineral y fuelle.', 'Egin 15 kg, ikatz, mineral eta hauspo gutxienarekin.', 'Make 15 kg using the least charcoal, ore and bellows.'), [5, 5, 9], (v) => v[0] === 5 && v[1] === 5 && v[2] === 9),
    ],
  },
  {
    id: 'inprenta',
    name: tx('La imprenta', 'Inprenta', 'The printing press'),
    dials: [dial(tx('Prensas', 'Prentsak', 'Presses'), 1, 6, 1), dial(tx('Páginas por hora', 'Orrialdeak orduko', 'Pages per hour'), 20, 240, 20, 20)],
    cards: [
      tx('Se colocan letras sueltas de metal, se entintan y se aprietan contra el papel. Las mismas letras sirven para otro libro.', 'Metalezko letra solteak jartzen dira, tinta ematen zaie eta paperaren kontra estutzen dira. Letra berek beste liburu baterako balio dute.', 'Loose metal letters are set, inked and pressed onto paper. The same letters can be used for another book.'),
      tx('Con libros baratos más gente aprendió a leer, y las ideas viajaron deprisa. En China y Corea ya se imprimía siglos antes.', 'Liburu merkeekin jende gehiagok ikasi zuen irakurtzen, eta ideiak azkar bidaiatu zuten. Txinan eta Korean mende batzuk lehenago inprimatzen zen jada.', 'With cheap books more people learnt to read, and ideas travelled fast. In China and Korea they had printed centuries earlier.'),
      tx('El primer libro impreso en euskera es «Linguae Vasconum Primitiae», de Bernat Etxepare, en 1545. Un libro de 200 páginas en 10 horas: prensas × páginas por hora × 10 ÷ 200.', 'Euskaraz inprimatutako lehen liburua Bernat Etxepareren «Linguae Vasconum Primitiae» da, 1545ekoa. 200 orrialdeko liburuak 10 ordutan: prentsak × orrialdeak orduko × 10 ÷ 200.', 'The first book printed in Basque is Bernat Etxepare’s “Linguae Vasconum Primitiae”, from 1545. Books of 200 pages in 10 hours: presses × pages per hour × 10 ÷ 200.'),
    ],
    goals: [
      goal(tx('Haz 6 libros en un día.', 'Egin 6 liburu egun batean.', 'Make 6 books in a day.'), [1, 120], (v) => press(v[0], v[1]) === 6),
      goal(tx('Con prensas lentas, de 60 páginas por hora, haz 12 libros.', 'Prentsa motelekin, orduko 60 orrialde, egin 12 liburu.', 'With slow presses, 60 pages an hour, make 12 books.'), [4, 60], (v) => v[1] === 60 && press(v[0], v[1]) === 12),
      goal(tx('Un encargo de 50 libros para hoy. ¿Con cuántas prensas como poco?', '50 liburuko eskaera gaurko. Gutxienez zenbat prentsarekin?', 'An order of 50 books for today. With how many presses at least?'), [5, 200], (v) => v[0] === 5 && press(v[0], v[1]) >= 50),
    ],
  },
  {
    id: 'trena',
    name: tx('El tren de vapor', 'Lurrunezko trena', 'The steam train'),
    dials: [dial(tx('Velocidad', 'Abiadura', 'Speed'), 10, 100, 10, 10, (v) => v + ' km/h'), dial(tx('Viaje', 'Bidaia', 'Journey'), 50, 400, 100, 50, (v) => v + ' km')],
    cards: [
      tx('Una diligencia iba a unos 10 km por hora, a sacudidas. El tren iba a 40 y llevaba a cientos de personas.', 'Diligentzia bat orduko 10 km-ra zihoan gutxi gorabehera, dantzan. Trena 40ra zihoan eta ehunka pertsona zeramatzan.', 'A stagecoach went at about 10 km an hour, bumping along. The train did 40 and carried hundreds of people.'),
      tx('Tiempo = distancia ÷ velocidad. A 40 km/h, 200 km son 5 horas. A 10 km/h serían 20.', 'Denbora = distantzia ÷ abiadura. 40 km/h-ra, 200 km 5 ordu dira. 10 km/h-ra 20 lirateke.', 'Time = distance ÷ speed. At 40 km/h, 200 km take 5 hours. At 10 km/h it would be 20.'),
      tx('Antes cada ciudad tenía su hora, según el Sol. Los trenes obligaron a poner la misma hora en todo el país: si no, ¡no había horario posible!', 'Lehen hiri bakoitzak bere ordua zuen, Eguzkiaren arabera. Trenek herrialde osoan ordu bera jartzera behartu zuten: bestela, ezinezkoa zen ordutegirik egitea!', 'Each town used to have its own time, set by the Sun. Trains forced whole countries to share one time: otherwise no timetable was possible!'),
    ],
    goals: [
      goal(tx('Recorre 200 km en 5 horas justas.', 'Egin 200 km 5 ordu zehatzetan.', 'Travel 200 km in exactly 5 hours.'), [40, 200], ([v, d]) => d === 200 && trip(v, d) === 5),
      goal(tx('A 60 km/h, busca un viaje de 5 horas.', '60 km/h-ra, bilatu 5 orduko bidaia bat.', 'At 60 km/h, find a 5-hour journey.'), [60, 300], ([v, d]) => v === 60 && trip(v, d) === 5),
      goal(tx('Recorre 350 km en 3 horas y media.', 'Egin 350 km hiru ordu eta erdian.', 'Travel 350 km in three and a half hours.'), [100, 350], ([v, d]) => d === 350 && trip(v, d) === 3.5),
    ],
  },
  {
    id: 'ordenagailua',
    name: tx('El ordenador de luces', 'Argien ordenagailua', 'The computer of lights'),
    dials: [16, 8, 4, 2, 1].map((n, i) => dial(tx(`Luz del ${n}`, `${n}ko argia`, `Light worth ${n}`), 0, 1, i === 4 ? 1 : 0, 1, on)),
    cards: [
      tx('Un ordenador cuenta con luces: apagada es 0, encendida es 1. Suma las que están encendidas.', 'Ordenagailu batek argiekin zenbatzen du: itzalita 0 da, piztuta 1. Batu piztuta daudenak.', 'A computer counts with lights: off is 0, on is 1. Add up the ones that are on.'),
      tx('Cada luz vale el doble que la siguiente: 16, 8, 4, 2, 1. Con cinco luces llegas hasta 31.', 'Argi bakoitzak hurrengoaren bikoitza balio du: 16, 8, 4, 2, 1. Bost argirekin 31raino iristen zara.', 'Each light is worth twice the next: 16, 8, 4, 2, 1. With five lights you can reach 31.'),
      tx('Se llama sistema binario, y cada luz es un bit. Una foto de tu móvil son millones de bits. ENIAC, de 1945, lo programaron seis mujeres a las que casi nadie nombró durante años.', 'Sistema bitarra deritzo, eta argi bakoitza bit bat da. Zure mugikorreko argazki bat milioika bit dira. ENIAC, 1945ekoa, sei emakumek programatu zuten, eta urteetan ia inork ez zituen aipatu.', 'It is called binary, and each light is a bit. A photo on your phone is millions of bits. ENIAC, from 1945, was programmed by six women whom almost nobody mentioned for years.'),
    ],
    goals: [
      goal(tx('Enciende las luces para que sumen 5.', 'Piztu argiak 5 batu dezaten.', 'Turn on lights that add up to 5.'), [0, 0, 1, 0, 1], (v) => binary(v) === 5),
      goal(tx('Escribe el 19.', 'Idatzi 19.', 'Write 19.'), [1, 0, 0, 1, 1], (v) => binary(v) === 19),
      goal(tx('Escribe el doble de 13.', 'Idatzi 13ren bikoitza.', 'Write twice 13.'), [1, 1, 0, 1, 0], (v) => binary(v) === 26),
    ],
  },
  {
    id: 'ibaia',
    name: tx('El río del tiempo', 'Denboraren ibaia', 'The river of time'),
    dials: [dial(tx('Lo que pasó', 'Gertatutakoa', 'What happened'), 0, 4, 0, 1, (v) => events[v].name), dial(tx('Cuándo', 'Noiz', 'When'), 1, 21, 10, 1, (v) => century(v))],
    cards: [
      tx('Un siglo son cien años. El siglo I va del año 1 al 100, así que el año 1500 es del siglo XV… por un pelo.', 'Mende bat ehun urte dira. I. mendea 1. urtetik 100era doa; beraz, 1500 urtea XV. mendekoa da… ozta-ozta.', 'A century is a hundred years. The 1st century goes from year 1 to 100, so the year 1500 is in the 15th… just.'),
      tx('Truco: quita las dos últimas cifras y suma uno. 1893 → 18 + 1 = siglo XIX.', 'Trikimailua: kendu azken bi zifrak eta gehitu bat. 1893 → 18 + 1 = XIX. mendea.', 'Trick: drop the last two digits and add one. 1893 → 18 + 1 = 19th century.'),
      tx('Llamamos «Edad Media» a mil años porque los del Renacimiento los vieron como un hueco en medio. Las épocas las inventamos después: nadie se acostó medieval y se levantó moderno.', 'Mila urteri «Erdi Aroa» deitzen diegu, Errenazimentukoek erdiko hutsune gisa ikusi zituztelako. Aroak gero asmatzen ditugu: inor ez zen erdiarotar oheratu eta moderno jaiki.', 'We call a thousand years the “Middle Ages” because people of the Renaissance saw them as a gap in the middle. We invent ages afterwards: nobody went to bed medieval and woke up modern.'),
    ],
    goals: [
      goal(tx('Coloca la caída de Roma de Occidente, en el año 476.', 'Kokatu Mendebaldeko Erromaren erorketa, 476. urtean.', 'Place the fall of Rome in the West, in the year 476.'), [0, 5], ([e, c]) => e === 0 && c === 5),
      goal(tx('Coloca la vuelta al mundo de Elcano: 1522.', 'Kokatu Elkanoren munduko itzulia: 1522.', 'Place Elcano’s voyage round the world: 1522.'), [2, 16], ([e, c]) => e === 2 && c === 16),
      goal(tx('Bilbao se fundó en 1300. ¿Seguro que es el siglo XIV?', 'Bilbo 1300ean sortu zen. Ziur XIV. mendea dela?', 'Bilbao was founded in 1300. Are you sure that is the 14th century?'), [1, 13], ([e, c]) => e === 1 && c === 13),
    ],
  },
];

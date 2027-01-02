import { pick, seeded, tx, type Text } from '../grand/logic/util';
import type { LampId } from '../aventura/lamps';
import type { AirId, DockId, VillageId } from './land';
import type { LetterHome, SpotId } from './towns';
import type { DrillId } from './vela/course';

export type Who = 'kimu' | 'nahia' | 'itxaso' | 'mattin' | 'edurne' | 'amets' | 'maren' | 'oier' | 'garazi';
export const people: Record<Who, { name: string; job: Text }> = {
  kimu: { name: 'Kimu', job: tx('Tu amigo', 'Zure laguna', 'Your friend') },
  nahia: { name: 'Nahia', job: tx('Mecánica', 'Mekanikaria', 'Mechanic') },
  itxaso: { name: 'Itxaso', job: tx('Pescadora', 'Arrantzalea', 'Fisherwoman') },
  mattin: { name: 'Mattin', job: tx('Manzanero', 'Sagar-zaina', 'Apple grower') },
  edurne: { name: 'Edurne', job: tx('Cartera', 'Postaria', 'Postwoman') },
  amets: { name: 'Amets', job: tx('Vulcanóloga', 'Sumendi-aditua', 'Volcano scientist') },
  maren: { name: 'Maren', job: tx('Bióloga marina', 'Itsas biologoa', 'Marine biologist') },
  oier: { name: 'Oier', job: tx('Piloto de rescate', 'Erreskate-pilotua', 'Rescue pilot') },
  garazi: { name: 'Garazi', job: tx('Profesora de vela', 'Bela-irakaslea', 'Sailing teacher') },
};
export type Job =
  | { do: 'talk' }
  | { do: 'ask'; lamp: LampId; times: number }
  | { do: 'join'; village: VillageId }
  | { do: 'load'; thing: 'apple' | 'fish' | 'letter' }
  | { do: 'sum'; what: 'money' | 'weight' }
  | { do: 'road' }
  | { do: 'letter'; home: LetterHome; lang: 'eu' | 'en' | 'fr' }
  | { do: 'fly'; to: AirId; lamp: LampId }
  /** By boat, choosing channels on the way. */
  | { do: 'sail'; to: DockId; lamp: LampId }
  | { do: 'chart' }
  /** Picking up what floats and putting it in its bin. */
  | { do: 'clean' }
  | { do: 'song' }
  /** The calf swims behind the boat. */
  | { do: 'lead'; lamp: LampId }
  /** The sailing course: what goes in the bag, the parts of a boat, a knot, and who gives way. */
  | { do: 'gear' | 'parts' | 'knot' | 'rules' }
  | { do: 'drill'; id: DrillId }
  | { do: 'race' }
  | { do: 'rescue' }
  | { do: 'douse' }
  | { do: 'end' };
export interface Step {
  id: string;
  at: SpotId;
  who: Who;
  /** Said before the work, one bubble at a time. */
  say: Text[];
  /** Short line at the top of the screen. */
  goal: Text;
  job: Job;
  /** Said when the work is done. */
  after?: Text;
  /** What rides on the roof rack from here on. */
  cargo?: Cargo | null;
}
export type Cargo = 'apple' | 'fish' | 'letter' | 'stone';
export const title = tx('Los nombres que se llevó la niebla', 'Lainoak eraman zituen izenak', 'The names the fog took');

export const steps: Step[] = [
  { id: 'takeoff', at: 'haStrip', who: 'kimu', goal: tx('Habla con Kimu junto al avión', 'Hitz egin Kimurekin hegazkinaren ondoan', 'Talk to Kimu by the plane'), say: [tx('Al otro lado del mar está Haizealde. Una niebla ha borrado los nombres de sus pueblos.', 'Itsasoaz bestalde Haizealde dago. Laino batek herrien izenak ezabatu ditu.', 'Across the sea lies Haizealde. A fog has wiped out the names of its villages.'), tx('Sin nombres nadie encuentra el camino. Solo se llega volando. ¿Pilotas tú?', 'Izenik gabe inork ez du biderik aurkitzen. Hegan bakarrik irits daiteke. Zuk pilotatuko duzu?', 'With no names nobody finds the way. You can only get there by air. Will you fly?')], job: { do: 'fly', to: 'haizealde', lamp: 'norabide' } },
  { id: 'car', at: 'hangar', who: 'nahia', goal: tx('Busca a Nahia en el hangar', 'Bilatu Nahia hangarrean', 'Find Nahia at the hangar'), say: [tx('¡Buen aterrizaje! Soy Nahia. Con esta niebla los carteles están en blanco.', 'Lur-hartze ona! Nahia naiz. Laino honekin seinaleak zuri daude.', 'Nice landing! I am Nahia. In this fog the signs are blank.'), tx('Llévate mi coche. Sigue la carretera hasta el puerto y pregunta por Itxaso.', 'Eraman nire autoa. Jarraitu errepidea porturaino eta galdetu Itxasorengatik.', 'Take my car. Follow the road to the harbour and ask for Itxaso.')], job: { do: 'talk' } },
  { id: 'port', at: 'market', who: 'itxaso', goal: tx('Conduce hasta el puerto', 'Gidatu porturaino', 'Drive to the harbour'), say: [tx('Desde que llegó la niebla, los barcos no encuentran este puerto. Hasta yo he olvidado cómo se llama.', 'Lainoa iritsi zenetik, itsasontziek ez dute portu hau aurkitzen. Nik ere ahaztu dut izena.', 'Since the fog came, boats cannot find this harbour. Even I have forgotten its name.')], job: { do: 'join', village: 'portuzar' }, after: tx('¡Portuzar! La niebla se levanta. ¡Mira el faro!', 'Portuzar! Lainoa altxatzen ari da. Begira itsasargiari!', 'Portuzar! The fog is lifting. Look at the lighthouse!') },
  { id: 'orchard', at: 'press', who: 'mattin', goal: tx('Ve al pueblo de los manzanos', 'Joan sagarrondoen herrira', 'Go to the village with the apple trees'), say: [tx('¿Te manda Itxaso? Espera fruta para el mercado, pero sin nombre en el cartel nadie viene.', 'Itxasok bidali zaitu? Azokarako fruta espero du, baina seinalean izenik gabe ez dator inor.', 'Did Itxaso send you? She needs fruit for the market, but with no name on the sign nobody comes.')], job: { do: 'join', village: 'sagardi' }, after: tx('¡Sagardi! Así se llamaba mi pueblo.', 'Sagardi! Horixe zen nire herriaren izena.', 'Sagardi! That was my village’s name.') },
  { id: 'apples', at: 'press', who: 'mattin', goal: tx('Carga las manzanas', 'Kargatu sagarrak', 'Load the apples'), say: [tx('Ahora, a cargar. Ni una caja de más, que pesa, ni una de menos.', 'Orain, kargatzera. Ez kaxa bat gehiago, pisatzen baitu, ez bat gutxiago.', 'Now let’s load. Not one box too many, they are heavy, and not one too few.')], job: { do: 'load', thing: 'apple' }, cargo: 'apple' },
  { id: 'market', at: 'market', who: 'itxaso', goal: tx('Lleva las manzanas a Portuzar', 'Eraman sagarrak Portuzarrera', 'Take the apples to Portuzar'), say: [tx('¡Manzanas de Sagardi! Ayúdame en el puesto: esta clienta espera el cambio.', 'Sagardiko sagarrak! Lagundu postuan: bezero hau bueltaren zain dago.', 'Apples from Sagardi! Help me at the stall: this customer is waiting for her change.')], job: { do: 'sum', what: 'money' }, cargo: null },
  { id: 'fish', at: 'market', who: 'itxaso', goal: tx('Habla con Itxaso', 'Hitz egin Itxasorekin', 'Talk to Itxaso'), say: [tx('Arriba, en la nieve, esperan pescado fresco. Lleva hielo, pero no durará mucho.', 'Goian, elurretan, arrain freskoaren zain daude. Izotza darama, baina ez du asko iraungo.', 'Up in the snow they are waiting for fresh fish. It has ice, but it will not last long.')], job: { do: 'road' }, cargo: 'fish' },
  { id: 'snow', at: 'bell', who: 'edurne', goal: tx('Sube el pescado al pueblo de la nieve', 'Igo arraina elurraren herrira', 'Take the fish up to the snowy village'), say: [tx('¡Pescado fresco aquí arriba! Hacía semanas que nadie encontraba el pueblo.', 'Arrain freskoa hemen goian! Asteak ziren inork herria aurkitzen ez zuela.', 'Fresh fish up here! For weeks nobody has found the village.')], job: { do: 'join', village: 'elurtza' }, cargo: null, after: tx('¡Elurtza! ¿Oyes la campana?', 'Elurtza! Kanpaia entzuten duzu?', 'Elurtza! Can you hear the bell?') },
  { id: 'post', at: 'bell', who: 'edurne', goal: tx('Habla con Edurne', 'Hitz egin Edurnerekin', 'Talk to Edurne'), say: [tx('Soy la cartera. Tengo tres cartas para Sagardi, y cada una está escrita en un idioma.', 'Postaria naiz. Sagardirako hiru gutun ditut, eta bakoitza hizkuntza batean dago idatzita.', 'I am the postwoman. I have three letters for Sagardi, each one in a different language.'), tx('No llevan número: cuentan cómo es la casa. ¿Las repartes tú?', 'Ez dute zenbakirik: etxea nolakoa den kontatzen dute. Banatuko dituzu?', 'They have no number: they tell you what the house looks like. Will you deliver them?')], job: { do: 'talk' }, cargo: 'letter' },
  { id: 'letter1', at: 'house_red', who: 'edurne', goal: tx('Reparte las cartas en Sagardi', 'Banatu gutunak Sagardin', 'Deliver the letters in Sagardi'), say: [], job: { do: 'letter', home: 'red', lang: 'eu' } },
  { id: 'letter2', at: 'house_tower', who: 'edurne', goal: tx('Segunda carta', 'Bigarren gutuna', 'Second letter'), say: [], job: { do: 'letter', home: 'tower', lang: 'en' } },
  { id: 'letter3', at: 'house_tree', who: 'edurne', goal: tx('Tercera carta', 'Hirugarren gutuna', 'Third letter'), say: [], job: { do: 'letter', home: 'tree', lang: 'fr' }, cargo: null },
  { id: 'smoke', at: 'hangar', who: 'nahia', goal: tx('Vuelve al aeródromo', 'Itzuli aireportura', 'Go back to the airfield'), say: [tx('Tres pueblos ya tienen nombre. Pero la niebla sale de allí: de la isla que echa humo.', 'Hiru herrik badute izena. Baina lainoa hortik dator: kea botatzen duen uhartetik.', 'Three villages have their names back. But the fog comes from there: the island that smokes.'), tx('No hay barco que se acerque. El avión tiene el depósito lleno.', 'Ez dago hurbiltzen den itsasontzirik. Hegazkinak depositua beteta du.', 'No boat will go near it. The plane has a full tank.')], job: { do: 'fly', to: 'suharri', lamp: 'denbora' } },
  { id: 'lab', at: 'lab', who: 'amets', goal: tx('Busca a la científica en el pueblo', 'Bilatu zientzialaria herrian', 'Find the scientist in the village'), say: [tx('¡Una visita! No es niebla: es vapor del volcán. El agua del mar entra por una grieta y se calienta.', 'Bisita bat! Ez da lainoa: sumendiaren lurruna da. Itsasoko ura pitzadura batetik sartu eta berotzen da.', 'A visitor! It is not fog: it is steam from the volcano. Sea water gets in through a crack and heats up.'), tx('Si entiendes el volcán, sabremos cerrar la grieta.', 'Sumendia ulertzen baduzu, pitzadura ixten jakingo dugu.', 'If you understand the volcano, we will know how to close the crack.')], job: { do: 'ask', lamp: 'sumendi', times: 2 } },
  { id: 'stones', at: 'lab', who: 'amets', goal: tx('Pesa la piedra', 'Pisatu harria', 'Weigh the stone'), say: [tx('El basalto pesado tapará la grieta. Necesito saber exactamente cuánto pesa este.', 'Basalto astunak pitzadura estaliko du. Honek zenbat pisatzen duen zehatz jakin behar dut.', 'Heavy basalt will plug the crack. I need to know exactly how much this one weighs.')], job: { do: 'sum', what: 'weight' } },
  { id: 'fire', at: 'lab', who: 'amets', goal: tx('Pon nombre a la isla', 'Jarri izena uharteari', 'Name the island'), say: [tx('¡Grieta cerrada! El vapor se va. A la isla solo le falta recuperar su nombre.', 'Pitzadura itxita! Lurruna badoa. Uharteak izena berreskuratzea besterik ez du falta.', 'Crack closed! The steam is clearing. All the island needs now is its name.')], job: { do: 'join', village: 'suharri' }, after: tx('¡Suharri! Todos los nombres han vuelto.', 'Suharri! Izen guztiak itzuli dira.', 'Suharri! All the names are back.') },
  { id: 'home', at: 'suStrip', who: 'kimu', goal: tx('Vuelve al avión', 'Itzuli hegazkinera', 'Go back to the plane'), say: [tx('En Portuzar han colgado farolillos. ¡Nos esperan! ¿Qué rumbo llevamos?', 'Portuzarren farolak zintzilikatu dituzte. Zain ditugu! Zein norabide daramagu?', 'They have hung lanterns in Portuzar. They are waiting for us! What heading do we take?')], job: { do: 'fly', to: 'haizealde', lamp: 'norabide' } },
  { id: 'party', at: 'market', who: 'itxaso', goal: tx('Conduce hasta la fiesta de Portuzar', 'Gidatu Portuzarko festaraino', 'Drive to the party in Portuzar'), say: [tx('Los barcos han vuelto, y todo gracias a ti. ¡Que empiece la fiesta!', 'Itsasontziak itzuli dira, eta zuri esker. Has dadila festa!', 'The boats are back, thanks to you. Let the party begin!')], job: { do: 'end' } },
];
export const letters: Record<LetterHome, Record<'eu' | 'en' | 'fr', string>> = {
  red: { eu: 'Egur gorriko etxea, enparantzaren ondoan. Atea ere gorria da.', en: 'The house with red wood, next to the square. The door is red too.', fr: 'La maison au bois rouge, près de la place. La porte aussi est rouge.' },
  blue: { eu: 'Egur urdineko etxea. Leihoak ere urdinak dira.', en: 'The house with blue wood. The windows are blue too.', fr: 'La maison au bois bleu. Les fenêtres aussi sont bleues.' },
  tower: { eu: 'Alboan harrizko dorre altua duen etxea.', en: 'The house with a tall stone tower at its side.', fr: 'La maison avec une haute tour en pierre à côté.' },
  tree: { eu: 'Atearen ondoan laranjondo bat duen etxea.', en: 'The house with an orange tree by the door.', fr: 'La maison avec un oranger près de la porte.' },
};
export const letterHelp: Record<LetterHome, Text> = {
  red: tx('Busca madera roja y una puerta roja.', 'Bilatu egur gorria eta ate gorria.', 'Look for red wood and a red door.'),
  blue: tx('Busca madera azul.', 'Bilatu egur urdina.', 'Look for blue wood.'),
  tower: tx('Busca una torre alta de piedra.', 'Bilatu harrizko dorre altu bat.', 'Look for a tall stone tower.'),
  tree: tx('Busca un árbol con naranjas junto a la puerta.', 'Bilatu laranjak dituen zuhaitza ate ondoan.', 'Look for a tree with oranges by the door.'),
};

// ---- Errands that never end ----
const place: Record<'portuzar' | 'sagardi' | 'elurtza', { at: SpotId; who: Who; to: Text; in: Text }> = {
  portuzar: { at: 'market', who: 'itxaso', to: tx('a Portuzar', 'Portuzarrera', 'to Portuzar'), in: tx('en Portuzar', 'Portuzarren', 'in Portuzar') },
  sagardi: { at: 'press', who: 'mattin', to: tx('a Sagardi', 'Sagardira', 'to Sagardi'), in: tx('en Sagardi', 'Sagardin', 'in Sagardi') },
  elurtza: { at: 'bell', who: 'edurne', to: tx('a Elurtza', 'Elurtzara', 'to Elurtza'), in: tx('en Elurtza', 'Elurtzan', 'in Elurtza') },
};
/** One errand: something is picked up in a village and taken to another. Every seed gives the same errand again. */
export function errand(n: number): Step[] {
  const r = seeded(n * 7919 + 13),
    ids = Object.keys(place) as (keyof typeof place)[],
    from = ids[n % 3],
    to = pick(r, ids.filter((k) => k !== from)),
    A = place[from],
    B = place[to],
    lamp = pick(r, ['prezio', 'denbora', 'zama', 'izen', 'norabide'] as LampId[]);
  const last: Job = n % 4 === 3 ? { do: 'letter', home: pick(r, ['red', 'blue', 'tower', 'tree'] as LetterHome[]), lang: pick(r, ['eu', 'en', 'fr'] as const) } : n % 2 ? { do: 'ask', lamp, times: 2 } : { do: 'sum', what: 'money' };
  const thing = last.do === 'letter' ? 'letter' : ({ portuzar: 'fish', sagardi: 'apple', elurtza: 'letter' } as const)[from],
    what = { fish: tx('pescado', 'arraina', 'fish'), apple: tx('manzanas', 'sagarrak', 'apples'), letter: tx('cartas', 'gutunak', 'letters') }[thing];
  const end: Step =
    last.do === 'letter'
      ? { id: `e${n}b`, at: `house_${last.home}`, who: 'mattin', goal: tx('Reparte la carta en Sagardi', 'Banatu gutuna Sagardin', 'Deliver the letter in Sagardi'), say: [], job: last, cargo: null }
      : { id: `e${n}b`, at: B.at, who: B.who, goal: tx(`Lleva ${what.es} ${B.to.es}`, `Eraman ${what.eu} ${B.to.eu}`, `Take the ${what.en} ${B.to.en}`), say: [tx('¡Justo a tiempo! Una cosa más y terminamos.', 'Garaiz! Beste gauza bat eta bukatu dugu.', 'Just in time! One more thing and we are done.')], job: last, cargo: null };
  return [
    { id: `e${n}a`, at: A.at, who: A.who, goal: tx(`Recoge ${what.es} ${A.in.es}`, `Hartu ${what.eu} ${A.in.eu}`, `Pick up ${what.en} ${A.in.en}`), say: [tx(`Tengo un recado: llevar ${what.es} ${last.do === 'letter' ? 'a Sagardi' : B.to.es}.`, `Mandatu bat daukat: ${what.eu} eraman ${last.do === 'letter' ? 'Sagardira' : B.to.eu}.`, `I have an errand: take ${what.en} ${last.do === 'letter' ? 'to Sagardi' : B.to.en}.`)], job: { do: 'load', thing }, cargo: thing },
    end,
  ];
}

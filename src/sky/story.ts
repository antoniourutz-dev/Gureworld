import { tx, type Text } from '../grand/logic/util';
import type { ModelId } from '../grand/models';
import { skyIds, type SkyId } from './plan';
import type { Sky } from './progress';

export type Trait = 'brave' | 'curious' | 'kind';
export interface Way {
  label: Text;
  trait: Trait;
  /** What happens, told by the guardian. */
  then: Text;
  /** Left at the nest as a memory. */
  token: ModelId;
  tint?: string;
}
export interface Chapter {
  who: Text;
  hello: Text;
  /** The dilemma. Both ways are good. */
  ask: Text;
  ways: [Way, Way];
}
export const dragonName = 'Txingar';
export const chapters: Record<SkyId, Chapter> = {
  ku: {
    who: tx('Maren, constructora de puentes', 'Maren, zubigilea', 'Maren, the bridge builder'),
    hello: tx('Mido, dibujo y después construyo. ¡Y nunca al revés!', 'Neurtu, marraztu eta gero eraiki. Inoiz ez alderantziz!', 'I measure, I draw and then I build. Never the other way round!'),
    ask: tx(
      'La tormenta se ha llevado el puente. Con la madera que queda puedo hacer uno corto hoy mismo, o uno largo que también llegue al caserío de arriba, pero tardaré una semana. ¿Qué hacemos?',
      'Ekaitzak zubia eraman du. Geratzen den egurrarekin zubi labur bat egin dezaket gaur bertan, edo goiko baserriraino ere iristen den luze bat, baina astebete beharko dut. Zer egingo dugu?',
      'The storm took the bridge. With the wood left I can build a short one today, or a long one that also reaches the farm up the hill, but it will take a week. What shall we do?',
    ),
    ways: [
      { label: tx('El corto, hoy mismo', 'Laburra, gaur bertan', 'The short one, today'), trait: 'brave', token: 'block', tint: '#e8a24a', then: tx('Txingar ha sujetado la primera viga con la cola, sin miedo al río. Esta noche ya se cruza.', 'Txingarrek buztanarekin eutsi dio lehen habeari, ibaiaren beldurrik gabe. Gaur gauean gurutzatu daiteke.', 'Txingar held the first beam with its tail, not afraid of the river. People can cross tonight.') },
      { label: tx('El largo, para todos', 'Luzea, denontzat', 'The long one, for everyone'), trait: 'kind', token: 'etxe', then: tx('Durante una semana Txingar ha llevado la compra al caserío. Ahora allí tiene una cama de paja.', 'Astebetez Txingarrek baserrira eraman ditu erosketak. Orain lastozko ohe bat dauka han.', 'For a week Txingar carried the shopping to the farm. Now it has a straw bed there.') },
    ],
  },
  doinu: {
    who: tx('Eneko, txalapartari', 'Eneko, txalapartaria', 'Eneko, the txalaparta player'),
    hello: tx('La txalaparta la tocan dos personas. Una sola no puede.', 'Txalaparta bi lagunek jotzen dute. Batek bakarrik ezin du.', 'The txalaparta is played by two people. One alone cannot do it.'),
    ask: tx(
      'Mañana tocamos en la plaza y mi compañera Irati pierde el ritmo en la parte rápida. Podemos tocarla más despacio, o convertir su fallo en un ritmo nuevo. ¿Tú qué harías?',
      'Bihar plazan joko dugu, eta Irati nire bikoteak erritmoa galtzen du zati azkarrean. Mantsoago jo dezakegu, edo haren akatsa erritmo berri bihurtu. Zuk zer egingo zenuke?',
      'Tomorrow we play in the square and my partner Irati loses the beat in the fast part. We can play it slower, or turn her slip into a new rhythm. What would you do?',
    ),
    ways: [
      { label: tx('Tocar al paso de Irati', 'Iratiren erritmora jo', 'Play at Irati’s pace'), trait: 'kind', token: 'lore', tint: '#ff8fb4', then: tx('Irati ha sonreído toda la canción. Txingar marcaba el compás con la cola.', 'Iratik irribarrez jo du abesti osoa. Txingarrek buztanarekin markatzen zuen konpasa.', 'Irati smiled all through the song. Txingar kept the beat with its tail.') },
      { label: tx('Inventar un ritmo nuevo', 'Erritmo berri bat asmatu', 'Invent a new rhythm'), trait: 'curious', token: 'gears', then: tx('El ritmo raro ha gustado tanto que ya tiene nombre: «Txingarrena».', 'Erritmo bitxia hainbeste gustatu da, izena ere baduela: «Txingarrena».', 'The odd rhythm was so well liked that it already has a name: “Txingarrena”.') },
    ],
  },
  bira: {
    who: tx('Joana, bertsolari', 'Joana, bertsolaria', 'Joana, the verse singer'),
    hello: tx('Una palabra que nadie usa se duerme. Aquí las despertamos.', 'Inork erabiltzen ez duen hitza lo gelditzen da. Hemen esnatu egiten ditugu.', 'A word nobody uses falls asleep. Here we wake them up.'),
    ask: tx(
      'En un cuaderno viejo hay una palabra que nadie entiende. La abuela Kontxi quizá la recuerde, y le encantaría tener visita. O podemos entrar en la cueva donde se escribió el cuaderno. ¿Por dónde empezamos?',
      'Koaderno zahar batean inork ulertzen ez duen hitz bat dago. Kontxi amonak gogoratuko du agian, eta bisita gustatuko litzaioke. Edo koadernoa idatzi zen kobazuloan sar gaitezke. Nondik hasiko gara?',
      'In an old notebook there is a word nobody understands. Grandma Kontxi may remember it, and she would love a visit. Or we can go into the cave where it was written. Where do we start?',
    ),
    ways: [
      { label: tx('Visitar a Kontxi', 'Kontxiri bisita egin', 'Visit Kontxi'), trait: 'kind', token: 'liburu', tint: '#e8534f', then: tx('La recordaba: era el nombre del primer rayo de sol en la ventana. Ha contado cosas toda la tarde.', 'Gogoan zuen: leihoko lehen eguzki izpiaren izena zen. Arratsalde osoa eman du kontatzen.', 'She remembered: it was the name of the first ray of sun on the window. She told stories all afternoon.') },
      { label: tx('Entrar en la cueva', 'Kobazuloan sartu', 'Go into the cave'), trait: 'brave', token: 'ekain', then: tx('Txingar iba delante con su llama. En la pared estaba la palabra, junto al dibujo de un sol.', 'Txingar aurretik zihoan bere garrarekin. Horman zegoen hitza, eguzki baten marrazkiaren ondoan.', 'Txingar went first with its flame. The word was on the wall, next to a drawing of a sun.') },
    ],
  },
  zientzia: {
    who: tx('Itziar, astrónoma', 'Itziar, astronomoa', 'Itziar, the astronomer'),
    hello: tx('Una idea se prueba. Y si falla, ¡mejor!: ya sabes algo nuevo.', 'Ideia bat probatu egiten da. Eta huts egiten badu, hobeto: badakizu zerbait berria.', 'You test an idea. And if it fails, great: you have learnt something.'),
    ask: tx(
      'El telescopio ha visto una luz que no está en ningún mapa. Puedo volver a medirla tres noches antes de decir nada, o avisar ahora a todo el valle para que miremos juntos. ¿Qué hago?',
      'Teleskopioak inongo mapatan ez dagoen argi bat ikusi du. Hiru gauez berriro neur dezaket ezer esan aurretik, edo orain bertan abisatu haran osoari, denok batera begiratzeko. Zer egingo dut?',
      'The telescope has seen a light that is on no map. I can measure it again for three nights before saying anything, or call the whole valley now so that we look together. What do I do?',
    ),
    ways: [
      { label: tx('Medir tres noches', 'Hiru gauez neurtu', 'Measure for three nights'), trait: 'curious', token: 'telescope', then: tx('Se movía un poco cada noche: ¡es un cometa! Txingar no ha dormido por no perdérselo.', 'Gauero pixka bat mugitzen zen: kometa bat da! Txingarrek ez du lorik egin, ez galtzeko.', 'It moved a little each night: it is a comet! Txingar did not sleep so as not to miss it.') },
      { label: tx('Mirar todos juntos', 'Denok batera begiratu', 'Look all together'), trait: 'kind', token: 'moon', then: tx('Cien personas en el prado, con mantas. La niña más pequeña ha visto que era un cometa.', 'Ehun lagun belardian, mantekin. Neskatorik txikienak ikusi du kometa bat zela.', 'A hundred people in the meadow, with blankets. The smallest girl saw it was a comet.') },
    ],
  },
  natura: {
    who: tx('Basajaun, señor del bosque', 'Basajaun, basoko jauna', 'Basajaun, lord of the forest'),
    hello: tx('Yo aviso con un grito cuando viene tormenta. Es mi oficio desde siempre.', 'Ekaitza datorrenean oihu egiten dut. Betidanik da nire lana.', 'I shout when a storm is coming. It has always been my job.'),
    ask: tx(
      'Una garza ha hecho el nido en la rueda del molino. Podemos parar el molino hasta que los pollos vuelen, o nadar hasta la rueda y mudar el nido a la isleta. ¿Qué te parece?',
      'Koartza batek errotako gurpilean egin du habia. Errota geldi dezakegu txitek hegan egin arte, edo gurpileraino igeri egin eta habia uhartetxora eraman. Zer iruditzen zaizu?',
      'A heron has built its nest on the mill wheel. We can stop the mill until the chicks fly, or swim to the wheel and move the nest to the islet. What do you think?',
    ),
    ways: [
      { label: tx('Parar el molino', 'Errota gelditu', 'Stop the mill'), trait: 'kind', token: 'heron', then: tx('El molinero ha protestado un día. Al siguiente ya llevaba pescado a los pollos.', 'Errotariak egun batez egin du kexu. Hurrengoan arraina zeramaien txitei.', 'The miller grumbled for a day. The next he was bringing fish to the chicks.') },
      { label: tx('Nadar y mudar el nido', 'Igeri egin eta habia eraman', 'Swim and move the nest'), trait: 'brave', token: 'nest', then: tx('Txingar ha nadado contra la corriente con el nido en la cabeza. ¡Ni una pluma mojada!', 'Txingarrek korrontearen kontra egin du igeri, habia buruan zuela. Lumarik ere ez da busti!', 'Txingar swam against the current with the nest on its head. Not one wet feather!') },
    ],
  },
  historia: {
    who: tx('Domenja, capitana de nao', 'Domenja, naoko kapitaina', 'Domenja, ship captain'),
    hello: tx('Cada objeto viejo es una pregunta. Hay que saber escucharla.', 'Gauza zahar bakoitza galdera bat da. Entzuten jakin behar da.', 'Every old thing is a question. You have to know how to listen.'),
    ask: tx(
      'La marea ha destapado una nao hundida hace siglos. Llega un temporal: podemos sacar la campana ahora, o dejarlo todo en su sitio, dibujarlo y volver con buzos. ¿Qué decides?',
      'Mareak duela mende batzuk hondoratutako nao bat agerian utzi du. Ekaitza dator: kanpaia orain atera dezakegu, edo dena bere lekuan utzi, marraztu eta urpekariekin itzuli. Zer erabakiko duzu?',
      'The tide has uncovered a ship that sank centuries ago. A storm is coming: we can take out the bell now, or leave everything in place, draw it and come back with divers. What do you decide?',
    ),
    ways: [
      { label: tx('Dibujarlo todo y volver', 'Dena marraztu eta itzuli', 'Draw it all and come back'), trait: 'curious', token: 'elcano', then: tx('El dibujo ha contado más que la campana: por cómo estaba la carga, se sabe de dónde venía.', 'Marrazkiak kanpaiak baino gehiago kontatu du: zama nola zegoen ikusita, badakigu nondik zetorren.', 'The drawing told more than the bell: from how the cargo lay, we know where it came from.') },
      { label: tx('Salvar la campana ya', 'Kanpaia orain salbatu', 'Save the bell now'), trait: 'brave', token: 'anchor', then: tx('Txingar ha tirado de la cuerda entre las olas. Hoy la campana ha vuelto a sonar.', 'Txingarrek sokatik tira egin du olatuen artean. Gaur kanpaiak berriro jo du.', 'Txingar pulled the rope among the waves. Today the bell rang again.') },
    ],
  },
  arte: {
    who: tx('Nerea, pintora de murales', 'Nerea, mural-margolaria', 'Nerea, the mural painter'),
    hello: tx('Primero miro la luz. El color viene después.', 'Lehenengo argiari begiratzen diot. Kolorea gero dator.', 'First I look at the light. Colour comes later.'),
    ask: tx(
      'El mural del frontón casi se ha borrado. Puedo investigar qué colores tenía y devolverlo a su aspecto, o invitar a toda la escuela a pintar uno nuevo al lado. ¿Qué te gusta más?',
      'Frontoiko murala ia ezabatu da. Zer kolore zituen iker dezaket eta bere itxura itzuli, edo eskola osoa gonbidatu ondoan berri bat margotzera. Zein gustatzen zaizu gehiago?',
      'The mural on the pelota court has almost faded away. I can find out what colours it had and bring it back, or invite the whole school to paint a new one beside it. Which do you prefer?',
    ),
    ways: [
      { label: tx('Investigar los colores', 'Koloreak ikertu', 'Find out the colours'), trait: 'curious', token: 'bucket', tint: '#2f7fe6', then: tx('Debajo del gris había un dragón azul pintado hace cien años. Txingar no paraba de mirarlo.', 'Grisaren azpian duela ehun urte margotutako herensuge urdin bat zegoen. Txingarrek ezin zion begiratzeari utzi.', 'Under the grey there was a blue dragon painted a hundred years ago. Txingar could not stop looking.') },
      { label: tx('Pintar con toda la escuela', 'Eskola osoarekin margotu', 'Paint with the whole school'), trait: 'kind', token: 'bucket', tint: '#ff8fb4', then: tx('Hay doscientas manos pintadas y una garra. Adivina de quién.', 'Berrehun esku margotu daude, eta atzapar bat. Asmatu norena.', 'There are two hundred painted hands and one claw. Guess whose.') },
    ],
  },
  english: {
    who: tx('Amelia, aviadora', 'Amelia, hegazkinlaria', 'Amelia, the pilot'),
    hello: tx('Con un idioma más, el mapa se hace el doble de grande.', 'Hizkuntza bat gehiagorekin, mapa bi aldiz handiagoa da.', 'With one more language, the map gets twice as big.'),
    ask: tx(
      'Una viajera se ha perdido en la niebla y solo habla inglés. Puedes volar hasta ella ahora y guiarla, o preguntarle por radio qué ve a su alrededor y averiguar dónde está. ¿Qué haces?',
      'Bidaiari bat lainoan galdu da, eta ingelesez baino ez daki. Orain harengana hegan joan eta gida dezakezu, edo irratiz galdetu zer ikusten duen inguruan, eta non dagoen asmatu. Zer egingo duzu?',
      'A traveller is lost in the fog and only speaks English. You can fly to her now and guide her, or ask her by radio what she can see around her and work out where she is. What do you do?',
    ),
    ways: [
      { label: tx('Volar hasta ella', 'Harengana hegan joan', 'Fly to her'), trait: 'brave', token: 'plane', then: tx('«Follow the light!», le has gritado. Y ha seguido la llama de Txingar hasta casa.', '«Follow the light!» oihu egin diozu. Eta Txingarren garrari jarraitu dio etxeraino.', '“Follow the light!” you shouted. And she followed Txingar’s flame all the way home.') },
      { label: tx('Preguntarle qué ve', 'Zer ikusten duen galdetu', 'Ask her what she sees'), trait: 'curious', token: 'phone', then: tx('«A tower and three sheep». Con eso ha bastado: solo hay un sitio así en el valle.', '«A tower and three sheep». Nahikoa izan da: haranean toki bakarra dago horrelakoa.', '“A tower and three sheep.” That was enough: there is only one place like that in the valley.') },
    ],
  },
};
export function traits(s: Sky) {
  const n: Record<Trait, number> = { brave: 0, curious: 0, kind: 0 };
  for (const id of skyIds) {
    const c = s.dragon.choices[id];
    if (c !== undefined) n[chapters[id].ways[c].trait]++;
  }
  return n;
}
/** The nature the dragon has learnt from the player. It shows in its colour. */
export function traitOf(s: Sky): Trait | 'plain' {
  const n = traits(s),
    best = Math.max(n.brave, n.curious, n.kind);
  return !best ? 'plain' : (['curious', 'brave', 'kind'] as const).find((k) => n[k] === best)!;
}
export const traitNames: Record<Trait, Text> = { brave: tx('valiente', 'ausarta', 'brave'), curious: tx('curioso', 'jakin-mina', 'curious'), kind: tx('bondadoso', 'bihozbera', 'kind') };

export const egg = {
  title: tx('El huevo del cielo', 'Zeruko arrautza', 'The egg in the sky'),
  far: tx('Algo brilla en la isla más alta del cielo. Sube a verlo con la avioneta.', 'Zerbait distiratzen da zeruko uharterik altuenean. Igo ikustera hegazkintxoarekin.', 'Something glows on the highest island in the sky. Take the little plane up to see it.'),
  found: tx(
    'Es un huevo de dragón, ¡y está templado! Dicen que el último Herensuge del valle lo dejó aquí y repartió sus ocho escamas entre ocho sabios. El dragón aprenderá de lo que tú aprendas, y será como tú decidas.',
    'Herensuge-arrautza bat da, eta epel dago! Diotenez, haraneko azken Herensugeak hemen utzi zuen, eta bere zortzi ezkatak zortzi jakintsuri banatu zizkien. Herensugeak zuk ikasitakotik ikasiko du, eta zure erabakien arabera haziko da.',
    'It is a dragon egg, and it is warm! They say the last Herensuge of the valley left it here and shared its eight scales among eight wise people. The dragon will learn from what you learn, and grow according to what you decide.',
  ),
  hatch: tx('¡Crac! El huevo se ha abierto. Se llama Txingar, que en euskera quiere decir «brasa», y ya no se separa de ti.', 'Krak! Arrautza ireki egin da. Txingar du izena, eta ez da zuregandik aldentzen.', 'Crack! The egg has opened. Its name is Txingar, which means “ember” in Basque, and it will not leave your side.'),
  grow: tx('Con cuatro escamas, Txingar ha crecido. ¡Mira qué alas!', 'Lau ezkatarekin, Txingar hazi egin da. Begira zer hegoak!', 'With four scales, Txingar has grown. Look at those wings!'),
  ready: tx('Tienes las ocho escamas. Vuelve al Nido: Txingar está a punto de cambiar.', 'Zortzi ezkatak dituzu. Itzuli Habiara: Txingar aldatzear dago.', 'You have all eight scales. Go back to the Nest: Txingar is about to change.'),
};
/** Last chapter: two shared pages, one that depends on the choices, and a farewell. */
export const finale = {
  open: tx('Una niebla espesa baja sobre el valle. No se ve ni la plaza. Txingar te mira: es su momento.', 'Laino lodi bat jaisten ari da haranera. Plaza ere ez da ikusten. Txingarrek begiratu egiten dizu: haren unea da.', 'A thick fog rolls down over the valley. You cannot even see the square. Txingar looks at you: its moment has come.'),
  deed: {
    brave: tx('Sin dudarlo, atraviesa la niebla en línea recta. Donde pasan sus alas se abre el cielo, y la gente encuentra el camino a casa.', 'Zalantzarik gabe, lainoa zeharkatzen du zuzen. Haren hegoak igarotzen diren lekuan zerua irekitzen da, eta jendeak etxerako bidea aurkitzen du.', 'Without a doubt, it flies straight through the fog. Where its wings pass the sky opens, and people find their way home.'),
    curious: tx('Primero la observa. Descubre que solo pesa porque está fría, así que calienta el río con su llama. La niebla sube sola y se hace nube.', 'Lehenengo aztertu egiten du. Hotz dagoelako bakarrik pisatzen duela ohartzen da, eta ibaia berotzen du bere garrarekin. Lainoa bere kabuz igotzen da, eta hodei bihurtzen.', 'First it watches. It finds out that the fog only sinks because it is cold, so it warms the river with its flame. The fog rises by itself and turns into a cloud.'),
    kind: tx('Va casa por casa y enciende una luz en cada ventana. Nadie está solo, y con tantas luces la niebla se deshace.', 'Etxez etxe doa, eta leiho bakoitzean argi bat pizten du. Inor ez dago bakarrik, eta hainbeste argirekin lainoa urtu egiten da.', 'It goes from house to house and lights a lamp in every window. Nobody is alone, and with so many lights the fog melts away.'),
  } as Record<Trait, Text>,
  end: tx('Cuando vuelve, ya no es pequeño. Txingar es el nuevo Herensuge del valle, y se agacha para que subas. ¿Volamos?', 'Itzultzen denean, jada ez da txikia. Txingar haraneko Herensuge berria da, eta makurtu egiten da zu igotzeko. Hegan egingo dugu?', 'When it returns, it is no longer small. Txingar is the new Herensuge of the valley, and it bends down so that you can climb on. Shall we fly?'),
};

import type { WorldId, AppLanguage } from '../types/world';
import { translator } from './puzzles';

export type Path = 0 | 1;
export type Lanterns = Partial<Record<WorldId, Path>>;

export const festivalName = (lang: AppLanguage) =>
  translator(lang)('La noche de los faroles', 'Farolen gaua', 'Lantern night');

export function storyFor(id: WorldId, lang: AppLanguage) {
  const t = translator(lang);
  switch (id) {
    case 'arte':
      return {
        title: t('El puente de los colores', 'Koloreen zubia', 'The bridge of colours'),
        scenes: [
          t(
            'La tormenta borró la luz del puente. En el taller quedan tres focos. ¿Podemos recuperar el color del cielo?',
            'Ekaitzak zubiko argia ezabatu du. Hiru foku geratzen dira tailerrean. Zeruaren kolorea berreskuratuko dugu?',
            'The storm washed the light off the bridge. Three spotlights remain. Can we bring back the colour of the sky?',
          ),
          t(
            'El sol ya brilla. Ahora quiero que las montañas parezcan lejanas, aunque el papel sea plano.',
            'Eguzkia atera da. Mendiak urrun ikustea nahi dut, papera laua izan arren.',
            'The sun is out! I want the mountains to look far away, even on flat paper.',
          ),
          t(
            'Encontré media vidriera bajo el arco. El agua refleja la otra mitad. ¿Puedes reconstruirla?',
            'Beiratearen erdia aurkitu dut arkupean. Urak beste erdia islatzen du. Osatuko duzu?',
            'I found half a stained-glass window under the arch. The river reflects the other half. Can you restore it?',
          ),
        ],
        fork: t(
          'Ya tenemos luz, profundidad y simetría. Tu propia vidriera será la pieza central de la galería. ¿Qué quieres reflejar?',
          'Argia, sakontasuna eta simetria ditugu. Zure beiratea galeriaren erdian jarriko dugu. Zer islatu nahi duzu?',
          'We have light, depth and symmetry. Your own window will hang in the gallery. What will it reflect?',
        ),
        choices: [
          t('Alas de mariposa', 'Tximeleta hegoak', 'Butterfly wings'),
          t('Reflejo en el río', 'Ibaiaren isla', 'River reflection'),
        ],
        endings: [
          t(
            'El puente despliega las alas. Margo cuelga tu obra en la galería y el sol pinta el camino.',
            'Zubiak hegoak zabaldu ditu. Margok zure lana galerian jarri du eta eguzkiak bidea margotu du.',
            'The bridge spreads its wings. Margo hangs your work in the gallery and sunlight paints the path.',
          ),
          t(
            'El agua devuelve cada color. Margo lleva tu obra a la galería para que el río también pueda visitarla.',
            'Urak kolore guztiak itzuli ditu. Margok zure lana galeriara eraman du, ibaiak ere ikus dezan.',
            'The water returns every colour. Margo brings your window to the gallery so the river can visit too.',
          ),
        ],
      };
    case 'historia':
      return {
        title: t('El reloj de Ortz', 'Ortzen erlojua', 'Ortz’s clock'),
        scenes: [
          t(
            '¡El reloj ha perdido su fecha! El archivo del castillo guarda cuatro documentos. Investiguemos cuándo apareció.',
            'Erlojuak data galdu du! Gazteluko artxiboan lau agiri daude. Noiz agertu zen?',
            'The clock lost its date! Four records in the castle archive may tell us when it appeared.',
          ),
          t(
            'Dicen que una riada detuvo las agujas. ¿Cuántas personas lo vieron de verdad?',
            'Uholde batek orratzak geldiarazi zituela diote. Zenbatek ikusi zuten?',
            'They say a flood stopped the hands. How many people actually saw it?',
          ),
          t(
            'La placa parece antigua, pero algo no encaja en su historia. Busca en los registros de la torre.',
            'Plakak zaharra dirudi, baina zerbait ez dator bat. Bilatu dorreko agirietan.',
            'The plaque looks old, but something about its story does not add up. Check the tower records.',
          ),
        ],
        fork: t(
          'Dentro hay un farol que ilumina un recuerdo. ¿Qué viaje quieres ver desde la torre?',
          'Barruan oroitzapen bat argitzen duen farola dago. Zein bidaia ikusi nahi duzu dorretik?',
          'Inside is a lantern that lights up a memory. Which voyage shall we watch from the tower?',
        ),
        choices: [t('Por mar', 'Itsasoz', 'By sea'), t('Por el aire', 'Airez', 'By air')],
        endings: [
          t(
            'Las velas de un barco cruzan la pared. Ortz por fin reconoce el dibujo que su abuela grabó en el reloj.',
            'Itsasontzi baten belak horman zehar doaz. Hortxe dago amonak erlojuan grabatutako irudia!',
            'Sails glide across the wall. Ortz finally recognises the picture Grandma carved into the clock.',
          ),
          t(
            'Una sombra con alas planea por el techo. Ortz corre a abrir la ventana y el avión de luz sale a dar la vuelta al valle.',
            'Hegodun itzal bat sabaian dabil. Ortzek leihoa ireki eta argizko hegazkinak haranari bira egin dio.',
            'A winged shadow sails across the ceiling. Ortz opens the window and the plane of light loops over the valley.',
          ),
        ],
      };
    case 'zientzia':
      return {
        title: t('El cielo de bolsillo', 'Poltsikoko zerua', 'A pocket sky'),
        scenes: [
          t(
            'Quiero proyectar un cielo diminuto en la cúpula. Empecemos con una lámpara y una figura.',
            'Zeru txiki bat proiektatu nahi dut kupulan. Has gaitezen lanpara eta irudi batekin.',
            'I want to project a tiny sky onto the dome. Let’s start with a lamp and a cutout.',
          ),
          t(
            'La silueta se queda corta. Acerca o aleja la figura sin cambiar su tamaño.',
            'Silueta txikiegia da. Hurbildu edo urrundu irudia tamaina aldatu gabe.',
            'The silhouette falls short. Move the cutout without changing its size.',
          ),
          t(
            'Necesito que parezca tres veces mayor. Para saber qué causa el cambio, conservemos la misma figura.',
            'Hiru aldiz handiagoa behar dut. Aldaketaren zergatia jakiteko, mantendu irudi bera.',
            'I need it three times bigger. Keep the same cutout to find out what makes the difference.',
          ),
        ],
        fork: t(
          'El cristal deja pasar un rayo. Puedo enviarlo a un farol con dos espejos. ¿Cuál encendemos?',
          'Argi izpi bat kristaletik igaro da. Bi ispilurekin farol batera bidal dezaket. Zein piztuko dugu?',
          'A ray shines through the glass. Two mirrors can steer it to a lantern. Which one shall we light?',
        ),
        choices: [t('La Luna', 'Ilargia', 'The Moon'), t('La estrella', 'Izarra', 'The star')],
        endings: [
          t(
            'Una luna de plata cabe ahora en la palma de Izar. Esta vez le cose un bolsillo con cremallera.',
            'Zilarrezko ilargia Izarren eskuan kabitzen da. Oraingoan kremaileradun poltsikoa josi dio.',
            'A silver moon fits in Izar’s palm. This time Izar sews a zip into the pocket.',
          ),
          t(
            'La estrella dibuja puntitos de luz en la cúpula. Izar los une con un hilo y aparece una constelación con tu silueta.',
            'Izarrak argi puntuak margotu ditu kupulan. Hari batez lotuta, zure itxurako konstelazioa agertu da.',
            'The star paints dots on the dome. Izar joins them with thread and a constellation takes your shape.',
          ),
        ],
      };
    case 'natura':
      return {
        title: t('La última abeja', 'Azken erlea', 'The last bee'),
        scenes: [
          t(
            'Una abeja no encuentra alimento. ¿Podemos devolverle un rincón del prado?',
            'Erle batek ez du janaririk aurkitzen. Belardi zati bat itzuliko diogu?',
            'A bee cannot find food. Can we restore a patch of meadow?',
          ),
          t(
            'El herrerillo también necesita refugio y comida para sus crías. Elige bien qué plantar.',
            'Amilotxak babesa eta kumeentzako jana ere behar ditu. Aukeratu ondo zer landatu.',
            'The blue tit needs shelter and food for its chicks too. Choose what to plant.',
          ),
          t(
            'El gavilán ha vuelto al valle. ¿Podrá vivir aquí si desaparecen los árboles?',
            'Gabiraia haranera itzuli da. Hemen biziko da zuhaitzak desagertuz gero?',
            'The sparrowhawk has returned. Can it live here if the trees disappear?',
          ),
        ],
        fork: t(
          '¡Ahí está la colmena! La abeja aún puede llevar polen de flor en flor. ¿Por dónde la guiamos?',
          'Hor dago erlauntza! Erleak oraindik polena eraman dezake lorez lore. Nondik joango gara?',
          'There’s the hive! She can still carry pollen from flower to flower. Which way shall we guide her?',
        ),
        choices: [t('El arroyo', 'Erreka', 'The stream'), t('El sendero', 'Bidezidorra', 'The path')],
        endings: [
          t(
            'Su zumbido se mezcla con el agua. Iratxo cuelga el farol en la orilla. ¡En el reflejo hay otro!',
            'Burrunba uraren hotsarekin nahastu da. Iratxok farola ertzean jarri du. Islan beste bat dago!',
            'Her hum blends with the water. Iratxo hangs the lantern on the bank. Its reflection makes two!',
          ),
          t(
            'Las abejas salen a recibirla. Iratxo ilumina el sendero para que mañana hasta la más pequeña sepa volver.',
            'Erleak harrera egitera atera dira. Iratxok bidea argitu du bihar txikienak ere etxera itzultzen jakin dezan.',
            'The bees fly out to greet her. Iratxo lights the path so even the smallest can find her way home tomorrow.',
          ),
        ],
      };
    case 'ku':
      return {
        title: t('El molino de Lau', 'Lauren errota', 'Lau’s mill'),
        scenes: [
          t(
            'El molino necesita trigo para el pan de la fiesta. Marca en el plano dónde vamos a sembrarlo.',
            'Errotak garia behar du jaietako ogirako. Markatu planoan non erein.',
            'The mill needs wheat for the festival bread. Mark where we should sow it.',
          ),
          t(
            'Hay que cercar los cultivos. Cada lado compartido nos ahorra madera.',
            'Laboreak hesitu behar ditugu. Alde partekatu bakoitzak egurra aurrezten du.',
            'We need a fence around the crops. Each shared side saves wood.',
          ),
          t(
            'Quiero dejar un hueco para la acequia. ¿Podemos cambiar la forma sin perder superficie de cultivo?',
            'Ubiderako tartea utzi nahi dut. Forma alda dezakegu azalera galdu gabe?',
            'Leave a gap for the irrigation channel. Can we change the shape without losing growing area?',
          ),
        ],
        fork: t(
          'El pan ya huele desde la plaza. Hay que equilibrar las alforjas para repartirlo. ¿Qué llevamos?',
          'Plazaraino iristen da ogi usaina. Zorroak orekatu behar ditugu banatzeko. Zer eramango dugu?',
          'You can smell bread from the square. Balance the saddlebags for delivery. What shall we take?',
        ),
        choices: [t('Panecillos', 'Ogitxoak', 'Rolls'), t('Hogazas', 'Ogi handiak', 'Loaves')],
        endings: [
          t(
            'Lau guarda el último panecillo para quien llega tarde. En la ventana, el farol encendido dice que aún queda sitio.',
            'Lauk azken ogitxoa gorde du berandu datorrenarentzat. Leihoko farolak tokia dagoela dio.',
            'Lau saves the last roll for a late arrival. A lantern in the window says there’s still room.',
          ),
          t(
            'La hogaza más grande pasa de mano en mano bajo el farol. Cuando vuelve a Lau solo quedan migas y una nota de agradecimiento.',
            'Ogi handiena eskuz esku dabil farolpean. Laurengana itzultzean apurrak eta esker ohar bat besterik ez dago.',
            'The biggest loaf goes from hand to hand under the lantern. It comes back to Lau as crumbs and a thank-you note.',
          ),
        ],
      };
    case 'bira':
      return {
        title: t('La carta sin sello', 'Zigilurik gabeko gutuna', 'The unstamped letter'),
        scenes: [
          t(
            'El viento se llevó parte de la dirección. Lee la postal y completa el mensaje.',
            'Haizeak helbidearen zati bat eraman du. Irakurri postala eta osatu mezua.',
            'The wind blew part of the address away. Read the postcard and complete the message.',
          ),
          t(
            'Una flecha en el sobre marca el camino. Fíjate en el destino de los viajeros.',
            'Gutun azaleko geziak bidea markatzen du. Begiratu bidaiarien helmuga.',
            'An arrow marks the route. Look where the travellers are going.',
          ),
          t(
            'Encontré otro sobre. Esta vez hay que indicar de dónde sale y adónde llega.',
            'Beste gutun azal bat aurkitu dut. Adierazi nondik atera eta nora doan.',
            'I found another envelope. This time give the starting point and the destination.',
          ),
        ],
        fork: t(
          '¡La carta se abre sola! Lleva dos mapas con indicaciones en euskera. ¿Dónde quedamos con Kimu?',
          'Gutuna berez ireki da! Bi mapa daude, argibideak euskaraz. Non elkartuko gara Kimurekin?',
          'The letter opens by itself! Two maps, both in Basque. Where shall we meet Kimu?',
        ),
        choices: [t('En casa', 'Etxean', 'At home'), t('En el bosque', 'Basoan', 'In the woods')],
        endings: [
          t(
            'Kimu lee la invitación en voz alta. Luma dobla el papel hasta formar un farol y lo cuelga sobre la puerta.',
            'Kimuk gonbidapena ozen irakurri du. Lumak papera tolestu, farola egin eta ate gainean jarri du.',
            'Kimu reads the invitation aloud. Luma folds the paper into a lantern and hangs it above the door.',
          ),
          t(
            '«Ongi etorri», dice la carta. Kimu y Luma dejan un farol en la rama más baja para dar la bienvenida a los más pequeños.',
            '«Ongi etorri» dio gutunak. Kimuk eta Lumak farola utzi dute adarrik baxuenean txikienei ongietorria egiteko.',
            '“Ongi etorri”, says the letter. Kimu and Luma hang a lantern on the lowest branch to welcome the littlest guests.',
          ),
        ],
      };
    case 'doinu':
      return {
        title: t('El eco tímido', 'Oihartzun lotsatia', 'The shy echo'),
        scenes: [
          t(
            'El eco se esconde en la bocina del quiosco. Prueba a llamarlo con tres notas.',
            'Oihartzuna kioskoko bozinan ezkutatu da. Deitu hiru notarekin.',
            'The echo is hiding in the bandstand horn. Call it with three notes.',
          ),
          t(
            '¡Ya contesta! Quiere cantar la misma idea un poco más arriba.',
            'Erantzun du! Ideia bera gorago abestu nahi du.',
            'It answered! It wants to sing the same idea a little higher.',
          ),
          t(
            'El eco ha descubierto un espejo musical. Cuando yo subo, él baja. ¿Puedes escribir su respuesta?',
            'Oihartzunak musika ispilua aurkitu du. Ni gorantz joatean bera beherantz doa. Idatziko duzu erantzuna?',
            'The echo found a musical mirror. When I go up, it goes down. Can you write its reply?',
          ),
        ],
        fork: t(
          'El eco quiere un solo. Dejemos huecos para que pueda contestar. ¿Qué ritmo le damos?',
          'Oihartzunak bakarka jo nahi du. Utzi tarteak erantzun dezan. Zein erritmo emango diogu?',
          'The echo wants a solo. Leave gaps so it can answer. Which beat shall we give it?',
        ),
        choices: [
          t('Gotas de lluvia', 'Euri tantak', 'Raindrops'),
          t('Pasos de baile', 'Dantza pausoak', 'Dance steps'),
        ],
        endings: [
          t(
            'En cada pausa cae una nota como una gota de lluvia. Txio apaga el micrófono. El eco ya canta solo bajo su farol.',
            'Isilune bakoitzean nota bat erortzen da euri tanta bezala. Txiok mikrofonoa itzali du. Oihartzuna bakarrik ari da kantuan farolpean.',
            'A note falls like rain into each pause. Txio turns off the microphone. The echo sings alone under its lantern.',
          ),
          t(
            'Txio marca el compás con las alas. El eco sale de la bocina, hace una reverencia y lleva su farol al baile.',
            'Txiok hegoekin markatu du erritmoa. Oihartzuna bozinatik atera da, agurra egin eta farola dantzara eraman du.',
            'Txio beats time with both wings. The echo steps out of the horn, bows and takes its lantern to the dance.',
          ),
        ],
      };
  }
}

import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';

export const islandName = (lang: AppLanguage) =>
  translator(lang)('La isla dormida', 'Uharte lokartua', 'The sleeping island');
export function tales(lang: AppLanguage) {
  const t = translator(lang);
  const red = t('Rojo', 'Gorria', 'Red'),
    blue = t('Azul', 'Urdina', 'Blue'),
    green = t('Verde', 'Berdea', 'Green');
  const left = t('Izquierda', 'Ezkerra', 'Left'),
    right = t('Derecha', 'Eskuina', 'Right');
  const bell = t('Campana', 'Kanpaia', 'Bell'),
    drum = t('Tambor', 'Danborra', 'Drum');
  const dial = (title: string, values: string[], solution: number) => ({ title, values, solution });
  return [
    {
      title: t('Un estornudo bajo el mar', 'Doministikua itsaspean', 'A sneeze beneath the sea'),
      tale: t(
        '¡Achís! Una isla acaba de estornudar. Muxu se agarra a una grúa. «¡Mis semillas! Si caen al agua salada, no brotarán».',
        'Atxis! Uharte batek doministiku egin du. Muxu garabiari helduta dago. «Nire haziak! Ur gazitan ez dira ernetuko».',
        'Achoo! An island just sneezed. Muxu clings to a crane. “My seeds! They won’t sprout in salt water.”',
      ),
      puzzle: t(
        'Hay 3 sacos a 2 metros del eje. Al otro lado, a 1 metro, cuelga sacos iguales para equilibrar la grúa. Elige agua para germinar.',
        'Hiru zaku daude ardatzetik 2 metrora. Orekatu garabia beste aldean, metro batera, zaku berdinak zintzilikatuz. Aukeratu ura.',
        'Three sacks hang 2 metres from the pivot. Balance them with identical sacks 1 metre away on the other side. Pick water for the seeds.',
      ),
      dials: [
        dial(t('Sacos', 'Zakuak', 'Sacks'), ['2', '3', '4', '6'], 3),
        dial(t('Agua', 'Ura', 'Water'), [t('Salada', 'Gazia', 'Salty'), t('Dulce', 'Geza', 'Fresh')], 1),
      ],
      clue: t(
        'Multiplica peso por distancia en los dos lados. La sal dificulta que la semilla absorba agua.',
        'Biderkatu pisua eta distantzia alde banatan. Gatzak ura xurgatzea zailtzen du.',
        'Multiply weight by distance on both sides. Salt makes it harder for seeds to absorb water.',
      ),
      reveal: t(
        'Seis sacos. De uno sale una raíz que apunta al bosque.',
        'Sei zaku. Sustrai batek basorako bidea erakutsi du.',
        'Six sacks! A root points towards the forest.',
      ),
    },
    {
      title: t('La flor que lee', 'Irakurtzen duen lorea', 'The flower that reads'),
      tale: t(
        'La raíz trepa por un haya. Garo guarda dos flores de papel. «Una abeja me ha dibujado un mapa en euskera».',
        'Sustraia pagoan gora doa. Garok paperezko bi lore ditu. «Erle batek mapa marraztu dit euskaraz».',
        'The root climbs a beech tree. Garo holds two paper flowers. “A bee drew me a map in Basque.”',
      ),
      puzzle: t(
        '«Eskuineko lorean». ¿En qué flor se posa la abeja y qué lleva de una flor a otra para polinizarlas?',
        '«Eskuineko lorean». Non pausatu da erlea? Zer darama lore batetik bestera polinizatzeko?',
        '“Eskuineko lorean.” Which flower does the bee land on? What does it carry between flowers to pollinate them?',
      ),
      dials: [
        dial(t('Flor', 'Lorea', 'Flower'), [left, right], 1),
        dial(
          t('Carga', 'Zama', 'Cargo'),
          [
            t('Semillas', 'Haziak', 'Seeds'),
            t('Néctar', 'Nektarra', 'Nectar'),
            t('Polen', 'Polena', 'Pollen'),
          ],
          2,
        ),
      ],
      clue: t(
        'Eskuin es derecha. El néctar es alimento. Busca el polvo que viaja en el cuerpo de la abeja.',
        'Eskuina, ez ezkerra. Nektarra elikagaia da. Bilatu erleak gorputzean daraman hautsa.',
        'Eskuin means right. Nectar is food. Look for the powder carried on the bee’s body.',
      ),
      reveal: t(
        'El polen revela una inscripción bajo la flor derecha.',
        'Polenak idazkun bat agerrarazi du eskuineko lorearen azpian.',
        'Pollen reveals an inscription under the flower on the right.',
      ),
    },
    {
      title: t('La puerta de ayer', 'Atzoko atea', 'Yesterday’s door'),
      tale: t(
        'Hodei oye golpes al otro lado de una puerta de piedra. Hay tres llaves enterradas y un aviso.',
        'Hodeik kolpeak entzun ditu harrizko atearen atzean. Hiru giltza eta ohar bat daude lurpean.',
        'Hodei hears knocking behind a stone door. Three keys and a note lie buried nearby.',
      ),
      puzzle: t(
        '«Hartu giltzarik zaharrena. Biratu ezkerrera». Elige la llave más antigua y gírala como dice el aviso.',
        '«Hartu giltzarik zaharrena. Biratu ezkerrera». Aukeratu giltza eta bete agindua.',
        '“Hartu giltzarik zaharrena. Biratu ezkerrera.” Pick the oldest key and turn it as instructed.',
      ),
      dials: [
        dial(
          t('Llave', 'Giltza', 'Key'),
          [
            t('20 a. C.', 'K.a. 20', '20 BC'),
            t('80 a. C.', 'K.a. 80', '80 BC'),
            t('10 d. C.', 'K.o. 10', 'AD 10'),
          ],
          1,
        ),
        dial(t('Giro', 'Bira', 'Turn'), [right, left], 1),
      ],
      clue: t(
        'Antes de nuestra era, los números disminuyen al avanzar el tiempo. Ezker significa izquierda.',
        'Gure aroaren aurretik, zenbakiak txikitu egiten dira denborak aurrera egin ahala. Eskuina ez den aldea da ezkerra.',
        'BC numbers decrease as time moves forward. Ezker means left.',
      ),
      reveal: t(
        'La llave del 80 a. C. abre una cámara de cristales. ¡Los golpes eran latidos!',
        'K.a. 80ko giltzak kristalezko gela ireki du. Taupadak ziren!',
        'The 80 BC key opens a glass chamber. Those knocks were heartbeats!',
      ),
    },
    {
      title: t('Las ventanas del tiempo', 'Denboraren leihoak', 'Windows in time'),
      tale: t(
        'Buztan limpia el polvo de tres vitrales. «Hay una figura escondida en el segundo que fabricaron».',
        'Buztanek hiru beirate garbitu ditu. «Bigarrenean irudi bat dago ezkutatuta».',
        'Buztan dusts three stained glass windows. “There’s a hidden picture in the second one they made.”',
      ),
      puzzle: t(
        'Ordena 1510, 1490 y 1580. Elige el segundo vitral y el color de luz que, sumado a luz roja, produce amarillo.',
        'Ordenatu 1510, 1490 eta 1580. Aukeratu bigarren beiratea eta argi gorriarekin horia ematen duen argia.',
        'Order 1510, 1490 and 1580. Pick the second window and the light that makes yellow when added to red light.',
      ),
      dials: [
        dial(t('Año', 'Urtea', 'Year'), ['1490', '1580', '1510'], 2),
        dial(t('Luz', 'Argia', 'Light'), [blue, green, red], 1),
      ],
      clue: t(
        'Busca el año intermedio. En una pantalla RGB, el amarillo tiene sus dos primeros canales encendidos.',
        'Bilatu erdiko urtea. RGB pantailan horiak lehen bi kanalak piztuta ditu.',
        'Find the middle year. On an RGB screen, yellow lights up the first two channels.',
      ),
      reveal: t(
        'En 1510 alguien pintó una tortuga tan grande como nuestro valle.',
        '1510ean norbaitek gure ibarra bezain handia zen dortoka margotu zuen.',
        'In 1510 someone painted a turtle as big as our valley.',
      ),
    },
    {
      title: t('Una partitura de luz', 'Argizko partitura', 'A score of light'),
      tale: t(
        'Tinta encuentra cuatro manchas de luz bajo el caparazón pintado. «¿Y si la tortuga está cantando?»',
        'Tintak lau argi-orban aurkitu ditu oskolaren azpian. «Eta dortoka abesten ari bada?»',
        'Tinta spots four lights beneath the painted shell. “What if the turtle is singing?”',
      ),
      puzzle: t(
        'Luz roja y azul forman una señal. Se oye en los pulsos 1 y 3 de cada cuatro. Tras dos compases, ¿qué color ves y cuántos golpes oyes?',
        'Argi gorriak eta urdinak seinalea osatu dute. Lau pultsutik 1ean eta 3an entzuten da. Bi konpasetan, zer kolore eta zenbat kolpe?',
        'Red and blue light form a signal. It sounds on beats 1 and 3 of every four. After two bars, what colour and how many hits?',
      ),
      dials: [
        dial(t('Color', 'Kolorea', 'Colour'), [green, 'Magenta', t('Amarillo', 'Horia', 'Yellow')], 1),
        dial(t('Golpes', 'Kolpeak', 'Hits'), ['2', '8', '4'], 2),
      ],
      clue: t(
        'Prueba R y B en el mezclador de luz. Marca dos veces la secuencia golpe, pausa, golpe, pausa.',
        'Probatu R eta B nahasgailuan. Egin bi aldiz kolpea, etenaldia, kolpea, etenaldia.',
        'Try R and B in the light mixer. Tap hit, rest, hit, rest twice.',
      ),
      reveal: t(
        'Cuatro destellos magenta. La pintura respira al compás.',
        'Lau distira magenta. Koadroak erritmoan arnasten du.',
        'Four magenta flashes. The painting breathes in time.',
      ),
    },
    {
      title: t('El péndulo cantor', 'Pendulu kantaria', 'The singing pendulum'),
      tale: t(
        'Kili toca las campanas del acantilado. Entre una nota y la siguiente se oye una voz bajo el agua.',
        'Kilik itsaslabarreko kanpaiak jo ditu. Bi notaren artean ahotsa entzun da urpean.',
        'Kili rings the cliff bells. A voice rises from the water between notes.',
      ),
      puzzle: t(
        'El péndulo tarda demasiado en volver. Ajusta la cuerda para acelerar el compás. Invierte la secuencia tambor, tambor, campana. ¿Qué suena primero?',
        'Pendulua motel dabil. Egokitu soka erritmoa bizkortzeko. Alderantzikatu danborra, danborra, kanpaia. Zer entzun da lehenik?',
        'The pendulum takes too long to return. Change its string to speed up the beat. Reverse drum, drum, bell. Which sounds first?',
      ),
      dials: [
        dial(
          t('Cuerda', 'Soka', 'String'),
          [t('Alargar', 'Luzatu', 'Longer'), t('Acortar', 'Laburtu', 'Shorter')],
          1,
        ),
        dial(t('Inicio', 'Hasiera', 'Start'), [bell, drum], 0),
      ],
      clue: t(
        'Un péndulo corto tarda menos en oscilar. Lee los instrumentos desde el final.',
        'Pendulu laburrak denbora gutxiago behar du. Irakurri amaieratik hasita.',
        'A shorter pendulum swings faster. Read the instruments from the end.',
      ),
      reveal: t(
        'La campana rompe el silencio. «Soy Itsaso. Me dormí esperando a mis crías».',
        'Kanpaiak isiltasuna hautsi du. «Itsaso naiz. Kumeen zain lo hartu nuen».',
        'The bell breaks the silence. “I am Itsaso. I fell asleep waiting for my little ones.”',
      ),
    },
    {
      title: t('Una voz en la niebla', 'Ahotsa laino artean', 'A voice in the fog'),
      tale: t(
        'Orbita ve moverse la costa. La isla entera es Itsaso. Hay que avisar a Pip por radio antes de que zarpe.',
        'Orbitak kostaldea mugitzen ikusi du. Uhartea Itsaso da. Abisatu Pipi itsasoratu aurretik.',
        'Orbita sees the coast move. The whole island is Itsaso. Warn Pip by radio before he sails.',
      ),
      puzzle: t(
        '“I see two boats. The wind is blowing east.” ¿Cuántos barcos hay y hacia dónde se mueve un globo a la deriva con ese viento?',
        '“I see two boats. The wind is blowing east.” Zenbat ontzi daude eta norantz mugituko da puxika haizearekin?',
        '“I see two boats. The wind is blowing east.” Set the boat count and the direction a balloon drifts with that wind.',
      ),
      dials: [
        dial(t('Barcos', 'Ontziak', 'Boats'), ['3', '1', '2'], 2),
        dial(
          t('Rumbo', 'Norabidea', 'Direction'),
          [t('Oeste', 'Mendebaldea', 'West'), t('Este', 'Ekialdea', 'East'), t('Sur', 'Hegoa', 'South')],
          1,
        ),
      ],
      clue: t(
        'Two es uno más uno. East es donde sale el sol en los equinoccios.',
        'Two bat gehi bat da. East eguzkia ekinozioan ateratzen den aldea da.',
        'Two is one plus one. East is where the sun rises at the equinox.',
      ),
      reveal: t(
        'Los dos barcos siguen el globo al este y encuentran un nido flotante.',
        'Bi ontziek puxikari jarraitu diote ekialdera. Habia flotatzen!',
        'The two boats follow the balloon east to a floating nest.',
      ),
    },
    {
      title: t('El viaje a casa', 'Etxerako bidaia', 'The journey home'),
      tale: t(
        'Bits encuentra ocho tortuguitas en el nido. «Necesitamos un puente de barcas para que vuelvan con su madre».',
        'Bitsek zortzi dortoka txiki aurkitu ditu habian. «Ontzizko zubia behar dugu amarengana itzultzeko».',
        'Bits finds eight tiny turtles in the nest. “We need a bridge of boats to reach their mother.”',
      ),
      puzzle: t(
        '“Turn left at the bridge. Four turtles per boat.” Para llevar a las ocho en un solo viaje, ¿hacia dónde giras y cuántas barcas necesitas como mínimo?',
        '“Turn left at the bridge. Four turtles per boat.” Zortziak bidaia batean eramateko, nora biratu eta gutxienez zenbat ontzi behar dituzu?',
        '“Turn left at the bridge. Four turtles per boat.” Which way do you turn? What is the fewest boats that can carry all eight in one trip?',
      ),
      dials: [
        dial(t('Giro', 'Bira', 'Turn'), [right, left], 1),
        dial(t('Barcas', 'Ontziak', 'Boats'), ['4', '8', '2'], 2),
      ],
      clue: t(
        'Left es izquierda. Haz grupos de cuatro hasta reunir ocho.',
        'Left ezkerra da. Osatu lauko taldeak zortzira iritsi arte.',
        'Left is the opposite of right. Make groups of four until you have eight.',
      ),
      reveal: t(
        'Las ocho suben al caparazón. Itsaso abre los ojos. «¿Me enseñáis el camino al mar?»',
        'Zortziak oskolera igo dira. Itsasok begiak ireki ditu. «Erakutsiko didazue itsasorako bidea?»',
        'All eight climb onto the shell. Itsaso opens her eyes. “Will you show me the way to the sea?”',
      ),
    },
  ];
}

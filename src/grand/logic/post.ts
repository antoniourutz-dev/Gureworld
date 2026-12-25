import { placeIds, places, type PlaceId } from '../../world/villagePlan';
import { recallFirst, shuffle, tx, type Rng, type Text } from './util';

export interface Letter {
  id: string;
  to: PlaceId;
  kind: 'clue' | 'compass' | 'grid';
  text: Text;
  why: Text;
}
type Clue = [string, PlaceId, Text, Text];
/** Every clue is a small question. The answer is the place that studies it. */
export const clues: Clue[] = [
  ['perimeter', 'ku', tx('Quiero vallar mi huerta. ¿Quién me ayuda a calcular el perímetro?', 'Nire baratzea hesitu nahi dut. Nork lagunduko dit perimetroa kalkulatzen?', 'I want to fence my garden. Who can help me find the perimeter?'), tx('El perímetro es la suma de los lados. Eso es geometría.', 'Perimetroa aldeen batura da. Hori geometria da.', 'The perimeter is the sum of the sides. That is geometry.')],
  ['percent', 'ku', tx('Una txapela de 40 € tiene un 25 % de descuento. ¿Quién sabe lo que pago?', '40 €-ko txapela batek % 25eko beherapena du. Nork daki zenbat ordaindu?', 'A €40 beret is 25% off. Who knows what I pay?'), tx('El 25 % de 40 son 10, así que pagas 30 €.', '40ren % 25 10 da; beraz, 30 € ordainduko duzu.', '25% of 40 is 10, so you pay €30.')],
  ['mean', 'ku', tx('He sacado 6, 8 y 10. ¿Dónde me explican la media?', '6, 8 eta 10 atera ditut. Non azalduko didate batezbestekoa?', 'I scored 6, 8 and 10. Where will they explain the mean?'), tx('6 + 8 + 10 = 24, y 24 ÷ 3 = 8.', '6 + 8 + 10 = 24, eta 24 ÷ 3 = 8.', '6 + 8 + 10 = 24, and 24 ÷ 3 = 8.')],
  ['rhythm', 'doinu', tx('Una negra dura un tiempo y una blanca, dos. ¿A quién escribo?', 'Beltz batek denbora bat irauten du eta zuri batek, bi. Nori idatziko diot?', 'A crotchet lasts one beat and a minim lasts two. Who do I write to?'), tx('Negra y blanca son figuras musicales.', 'Beltza eta zuria musika-figurak dira.', 'Crotchets and minims are musical notes.')],
  ['txalaparta', 'doinu', tx('Busco pareja para tocar la txalaparta.', 'Txalaparta jotzeko bikotea bilatzen dut.', 'I am looking for a partner to play the txalaparta.'), tx('La txalaparta se toca entre dos personas, con tablas de madera.', 'Txalaparta bi lagunek jotzen dute, egurrezko oholekin.', 'The txalaparta is played by two people on wooden boards.')],
  ['pitch', 'doinu', tx('¿Por qué una cuerda corta suena más aguda que una larga?', 'Zergatik du soinu zorrotzagoa soka labur batek?', 'Why does a short string sound higher than a long one?'), tx('La cuerda corta vibra más veces por segundo y suena más aguda.', 'Soka laburrak bizkorrago dardaratzen du eta zorrotzago jotzen du.', 'A short string vibrates more times each second, so it sounds higher.')],
  ['ergative', 'bira', tx('¿Se dice «Nik ogia jan dut» o «Ni ogia jan dut»?', '«Nik ogia jan dut» ala «Ni ogia jan dut» esaten da?', 'Is it “Nik ogia jan dut” or “Ni ogia jan dut”?'), tx('Se dice «Nik»: quien hace la acción lleva -k con «dut».', '«Nik» esaten da: egileak -k darama «dut» aditzarekin.', 'It is “Nik”: the doer takes -k with “dut”.')],
  ['bertso', 'bira', tx('Quiero aprender a rimar para cantar bertsoak en euskera.', 'Errimatzen ikasi nahi dut, euskaraz bertsoak kantatzeko.', 'I want to learn to rhyme so I can sing Basque bertsoak.'), tx('Los bertsoak son versos cantados e improvisados en euskera.', 'Bertsoak euskaraz bat-batean kantatzen diren bertsoak dira.', 'Bertsoak are verses sung and improvised in Basque.')],
  ['hiru', 'bira', tx('¿Cómo cuento en euskera: bat, bi, hiru…?', 'Nola zenbatzen da euskaraz: bat, bi, hiru…?', 'How do I go on counting in Basque: bat, bi, hiru…?'), tx('Sigue lau, bost, sei.', 'Ondoren: lau, bost, sei.', 'Next come lau, bost, sei.')],
  ['planet', 'zientzia', tx('¿Qué planeta es el más grande del sistema solar?', 'Zein da eguzki-sistemako planetarik handiena?', 'Which is the largest planet in the solar system?'), tx('Es Júpiter, un gigante gaseoso.', 'Jupiter da, gasezko erraldoia.', 'It is Jupiter, a gas giant.')],
  ['circuit', 'zientzia', tx('Mi linterna no se enciende. ¿Estará abierto el circuito?', 'Nire linterna ez da pizten. Zirkuitua irekita ote dago?', 'My torch will not light. Could the circuit be open?'), tx('La corriente solo circula si el circuito está cerrado.', 'Korrontea zirkuitua itxita dagoenean bakarrik dabil.', 'Current only flows when the circuit is closed.')],
  ['state', 'zientzia', tx('El agua hierve y se vuelve vapor. ¿Cómo se llama ese cambio?', 'Urak irakiten du eta lurrun bihurtzen da. Nola deitzen da aldaketa hori?', 'Water boils and turns to vapour. What is that change called?'), tx('Es la vaporización: de líquido a gas.', 'Lurruntzea da: likidotik gasera.', 'It is vaporisation: from liquid to gas.')],
  ['pollen', 'natura', tx('¿Qué pasaría con las manzanas si no hubiera abejas?', 'Zer gertatuko litzateke sagarrekin erlerik ez balego?', 'What would happen to apples without bees?'), tx('Las abejas polinizan las flores. Sin ellas habría muchas menos manzanas.', 'Erleek loreak polinizatzen dituzte. Haiek gabe sagar askoz gutxiago egongo litzateke.', 'Bees pollinate the flowers. Without them there would be far fewer apples.')],
  ['photo', 'natura', tx('¿Cómo fabrica su alimento una planta con luz, agua y aire?', 'Nola egiten du landare batek bere janaria argiz, urez eta airez?', 'How does a plant make its food from light, water and air?'), tx('Con la fotosíntesis, en las hojas verdes.', 'Fotosintesiarekin, hosto berdeetan.', 'By photosynthesis, in its green leaves.')],
  ['amphibian', 'natura', tx('Mi renacuajo ya tiene patas. ¿Quién me explica la metamorfosis?', 'Nire zapaburuak hankak ditu. Nork azalduko dit metamorfosia?', 'My tadpole has legs now. Who can explain metamorphosis?'), tx('El renacuajo se convierte en rana: es un anfibio.', 'Zapaburua igel bihurtzen da: anfibioa da.', 'A tadpole turns into a frog: it is an amphibian.')],
  ['century', 'historia', tx('Bilbao se fundó en 1300. ¿Quién sabe qué siglo era?', 'Bilbo 1300ean sortu zen. Nork daki zein mende zen?', 'Bilbao was founded in 1300. Who knows which century that was?'), tx('1300 es el último año del siglo XIII.', '1300 XIII. mendeko azken urtea da.', '1300 was the last year of the 13th century.')],
  ['cave', 'historia', tx('He visto caballos pintados en una cueva. ¿Quién sabe su edad?', 'Zaldi margotuak ikusi ditut kobazulo batean. Nork daki zenbat urte dituzten?', 'I saw painted horses in a cave. Who knows how old they are?'), tx('Las pinturas de Ekain tienen unos 15.000 años.', 'Ekaingo margolanek 15.000 urte inguru dituzte.', 'The paintings at Ekain are about 15,000 years old.')],
  ['rome', 'historia', tx('Encontré una moneda romana. ¿Dónde me cuentan cómo vivían?', 'Erromatar txanpon bat aurkitu dut. Non kontatuko didate nola bizi ziren?', 'I found a Roman coin. Where can I learn how they lived?'), tx('Las monedas son fuentes históricas: nos dan nombres y fechas.', 'Txanponak iturri historikoak dira: izenak eta datak ematen dituzte.', 'Coins are historical sources: they give us names and dates.')],
  ['green', 'arte', tx('Solo tengo azul y amarillo, y necesito pintar un prado.', 'Urdina eta horia baino ez ditut, eta belardi bat margotu behar dut.', 'I only have blue and yellow, and I need to paint a meadow.'), tx('Azul y amarillo hacen verde.', 'Urdinak eta horiak berdea egiten dute.', 'Blue and yellow make green.')],
  ['symmetry', 'arte', tx('Quiero hacer una vidriera igual a los dos lados.', 'Bi aldeetan berdina den beirate bat egin nahi dut.', 'I want to make a stained-glass window that matches on both sides.'), tx('Eso es simetría.', 'Hori simetria da.', 'That is symmetry.')],
  ['warm', 'arte', tx('¿Con qué colores pinto un atardecer cálido?', 'Zein kolorez margotuko dut ilunabar bero bat?', 'Which colours should I use for a warm sunset?'), tx('Rojo, naranja y amarillo son colores cálidos.', 'Gorria, laranja eta horia kolore beroak dira.', 'Red, orange and yellow are warm colours.')],
  ['ticket', 'english', tx('I would like two tickets to London, please.', 'I would like two tickets to London, please.', 'I would like two tickets to London, please.'), tx('«I would like» es la forma amable de pedir algo.', '«I would like» zerbait eskatzeko modu adeitsua da.', '“I would like” is a polite way to ask.')],
  ['yesterday', 'english', tx('Yesterday I went to the beach. Is “went” right?', 'Yesterday I went to the beach. Is “went” right?', 'Yesterday I went to the beach. Is “went” right?'), tx('Sí: «went» es el pasado de «go».', 'Bai: «went» «go» aditzaren iragana da.', 'Yes: “went” is the past of “go”.')],
  ['weather', 'english', tx('What’s the weather like? It’s raining cats and dogs!', 'What’s the weather like? It’s raining cats and dogs!', 'What’s the weather like? It’s raining cats and dogs!'), tx('Quiere decir que llueve muchísimo.', 'Euri jasa handia ari duela esan nahi du.', 'It means it is raining very hard.')],
  ['bakery', 'french', tx('Bonjour ! Je voudrais deux croissants, s’il vous plaît.', 'Bonjour ! Je voudrais deux croissants, s’il vous plaît.', 'Bonjour ! Je voudrais deux croissants, s’il vous plaît.'), tx('Está en francés: pide dos cruasanes, por favor.', 'Frantsesez dago: bi kruasan eskatzen ditu, mesedez.', 'It is in French: it asks for two croissants, please.')],
  ['ouest', 'french', tx('Où est la tour Eiffel ? À gauche ou à droite ?', 'Où est la tour Eiffel ? À gauche ou à droite ?', 'Où est la tour Eiffel ? À gauche ou à droite ?'), tx('Está en francés: pregunta si la torre Eiffel está a la izquierda o a la derecha.', 'Frantsesez dago: Eiffel dorrea ezkerrean ala eskuinean dagoen galdetzen du.', 'It is in French: it asks if the Eiffel Tower is on the left or the right.')],
  ['quatrevingt', 'french', tx('Mi abuela cumple «quatre-vingts» años. ¿Quién sabe cuántos son?', 'Nire amonak «quatre-vingts» urte beteko ditu. Nork daki zenbat diren?', 'My grandmother is turning “quatre-vingts”. Who knows how old that is?'), tx('Cuatro veintes: 80 años.', 'Lau hogei: 80 urte.', 'Four twenties: 80 years.')],
  ['pixels', 'arcade', tx('Quiero retar a mis amigos a una partida en las máquinas.', 'Nire lagunei partida bat proposatu nahi diet makinetan.', 'I want to challenge my friends on the game machines.'), tx('Las máquinas están en el Arcade, en el barrio de los juegos.', 'Makinak Arcaden daude, jolasen auzoan.', 'The machines are at the Arcade, in the play quarter.')],
];
/** Grid squares are ten metres. East is positive x and north is positive y, as on squared paper. */
export const cell = (x: number, z: number) => [Math.round(x / 10), Math.round(-z / 10) || 0] as const;
const winds = [tx('norte', 'iparralderantz', 'north'), tx('noreste', 'ipar-ekialderantz', 'northeast'), tx('este', 'ekialderantz', 'east'), tx('sureste', 'hego-ekialderantz', 'southeast'), tx('sur', 'hegoalderantz', 'south'), tx('suroeste', 'hego-mendebalderantz', 'southwest'), tx('oeste', 'mendebalderantz', 'west'), tx('noroeste', 'ipar-mendebalderantz', 'northwest')];
export function heading(x: number, z: number, id: PlaceId) {
  const dx = places[id].x - x,
    dz = places[id].z - z;
  return { wind: ((Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) % 8) + 8) % 8, metres: Math.round(Math.hypot(dx, dz) / 10) * 10 };
}
/** Only one place fits the wind and distance, with room for a child's estimate. */
export const clear = (x: number, z: number, id: PlaceId) => {
  const h = heading(x, z, id);
  return h.metres > 40 && placeIds.every((o) => o === id || heading(x, z, o).wind !== h.wind || Math.abs(heading(x, z, o).metres - h.metres) >= 40);
};
export function postRound(misses: string[], r: Rng, n = 4): Letter[] {
  const kinds = shuffle(r, ['clue', 'clue', 'compass', 'grid'] as const).slice(0, n);
  const pool = recallFirst(r, clues, (c) => c[0], misses, clues.length);
  const used = new Set<PlaceId>();
  let x = 0,
    z = 0;
  return kinds.map((kind) => {
    let to: PlaceId;
    let letter: Letter;
    const open = shuffle(r, placeIds.filter((p) => !used.has(p)));
    if (kind === 'clue') {
      const c = pool.find((q) => !used.has(q[1]))!;
      to = c[1];
      letter = { id: c[0], to, kind, text: c[2], why: c[3] };
    } else if (kind === 'compass' && open.some((p) => clear(x, z, p))) {
      to = open.find((p) => clear(x, z, p))!;
      const h = heading(x, z, to),
        w = winds[h.wind];
      letter = {
        id: 'compass',
        to,
        kind,
        text: tx(`Desde donde estás, viaja unos ${h.metres} m hacia el ${w.es}.`, `Zauden lekutik, joan ${h.metres} m inguru ${w.eu}.`, `From where you are, travel about ${h.metres} m ${w.en}.`),
        why: tx('Has seguido un rumbo y una distancia, como en un mapa de verdad.', 'Norabide bat eta distantzia bat jarraitu dituzu, benetako mapa batean bezala.', 'You followed a bearing and a distance, just like on a real map.'),
      };
    } else {
      to = open[0];
      const [a, b] = cell(places[to].x, places[to].z);
      letter = {
        id: 'grid',
        to,
        kind: 'grid',
        text: tx(`Lleva esta carta a la casilla (${a}, ${b}).`, `Eraman gutun hau (${a}, ${b}) laukira.`, `Take this letter to square (${a}, ${b}).`),
        why: tx('La primera coordenada va de oeste a este. La segunda, de sur a norte.', 'Lehen koordenatua mendebaldetik ekialdera doa. Bigarrena, hegoaldetik iparraldera.', 'The first coordinate runs west to east. The second runs south to north.'),
      };
    }
    used.add(to);
    x = places[to].x;
    z = places[to].z;
    return letter;
  });
}
/** Generous time for the trip. Lateness only loses the speed bonus. */
export const timeFor = (x: number, z: number, to: PlaceId) => Math.round(18 + Math.hypot(places[to].x - x, places[to].z - z) / 7);
export const pay = (left: number, wrong: number) => Math.max(20, 60 + Math.min(40, Math.max(0, Math.round(left))) - wrong * 20);

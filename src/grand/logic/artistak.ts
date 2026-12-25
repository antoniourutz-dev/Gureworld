import { recallFirst, shuffle, tx, type Rng, type Text } from './util';

export interface Artist {
  id: string;
  name: string;
  /** What to look for in the picture. */
  clue: Text;
  fact: Text;
}
export const artists: Artist[] = [
  { id: 'vangogh', name: 'Vincent van Gogh', clue: tx('pinceladas gruesas que giran como remolinos', 'zurrunbilo baten moduan biratzen duten pintzelkada lodiak', 'thick strokes that swirl like whirlpools'), fact: tx('Pintor neerlandés. Su obra más famosa es La noche estrellada (1889).', 'Margolari herbeheretarra. Bere lanik ospetsuena Gau izartsua da (1889).', 'Dutch painter. His best-known work is The Starry Night (1889).') },
  { id: 'monet', name: 'Claude Monet', clue: tx('toques sueltos que captan la luz sobre el agua', 'ur gaineko argia jasotzen duten ukitu solteak', 'loose dabs that catch the light on water'), fact: tx('Impresionista francés. Pintó los nenúfares de su jardín una y otra vez.', 'Inpresionista frantsesa. Bere lorategiko nenufarrak behin eta berriz margotu zituen.', 'French Impressionist. He painted the water lilies in his garden again and again.') },
  { id: 'seurat', name: 'Georges Seurat', clue: tx('miles de puntitos de color puro', 'kolore puruko milaka puntutxo', 'thousands of tiny dots of pure colour'), fact: tx('Francés, creador del puntillismo. El ojo mezcla los puntos desde lejos.', 'Frantsesa, puntillismoaren sortzailea. Begiak urrunetik nahasten ditu puntuak.', 'French, creator of pointillism. From afar, the eye mixes the dots.') },
  { id: 'mondrian', name: 'Piet Mondrian', clue: tx('líneas negras rectas y rojo, azul y amarillo', 'lerro beltz zuzenak eta gorria, urdina eta horia', 'straight black lines with red, blue and yellow'), fact: tx('Pintor neerlandés. Buscaba el equilibrio solo con líneas y colores primarios.', 'Margolari herbeheretarra. Lerroekin eta lehen mailako koloreekin bakarrik bilatzen zuen oreka.', 'Dutch painter. He looked for balance using only lines and primary colours.') },
  { id: 'kandinsky', name: 'Vasili Kandinski', clue: tx('círculos y líneas que parecen música', 'musika diruditen zirkulu eta lerroak', 'circles and lines that look like music'), fact: tx('Ruso, pionero del arte abstracto. Comparaba los colores con sonidos.', 'Errusiarra, arte abstraktuaren aitzindaria. Koloreak soinuekin alderatzen zituen.', 'Russian pioneer of abstract art. He compared colours to sounds.') },
  { id: 'hokusai', name: 'Katsushika Hokusai', clue: tx('contornos finos, mar azul y el monte Fuji', 'ertz finak, itsaso urdina eta Fuji mendia', 'fine outlines, blue sea and Mount Fuji'), fact: tx('Grabador japonés. La gran ola de Kanagawa es una de sus vistas del monte Fuji.', 'Grabatzaile japoniarra. Kanagawako olatu handia Fuji mendiaren bere ikuspegietako bat da.', 'Japanese printmaker. The Great Wave off Kanagawa is one of his views of Mount Fuji.') },
  { id: 'picasso', name: 'Pablo Picasso', clue: tx('una cara vista de frente y de lado a la vez', 'aurpegi bat aurretik eta alboz batera ikusita', 'a face seen from the front and the side at once'), fact: tx('Malagueño, creador del cubismo con Braque. Pintó el Guernica en 1937.', 'Malagarra, kubismoaren sortzailea Braquerekin. Guernica 1937an margotu zuen.', 'Born in Málaga, he created Cubism with Braque. He painted Guernica in 1937.') },
  { id: 'miro', name: 'Joan Miró', clue: tx('estrellas, ojos y formas que flotan en colores planos', 'izarrak, begiak eta kolore lauetan flotatzen duten formak', 'stars, eyes and shapes floating in flat colours'), fact: tx('Barcelonés cercano al surrealismo. Su fundación está en Barcelona.', 'Bartzelonarra, surrealismotik hurbil. Bere fundazioa Bartzelonan dago.', 'From Barcelona and close to Surrealism. His foundation is there.') },
  { id: 'klimt', name: 'Gustav Klimt', clue: tx('mucho dorado y dibujos como mosaicos', 'urre kolore asko eta mosaikoen moduko marrazkiak', 'lots of gold and mosaic-like patterns'), fact: tx('Pintor austriaco. Usó pan de oro en El beso.', 'Margolari austriarra. Urre-orria erabili zuen Musua lanean.', 'Austrian painter. He used gold leaf in The Kiss.') },
  { id: 'matisse', name: 'Henri Matisse', clue: tx('papeles de colores recortados con tijeras', 'guraizeekin ebakitako kolorezko paperak', 'coloured paper cut out with scissors'), fact: tx('Francés. De mayor «dibujaba con tijeras»: así hizo el libro Jazz.', 'Frantsesa. Adinekoa zela «guraizeekin marrazten» zuen: horrela egin zuen Jazz liburua.', 'French. In later life he “drew with scissors”, as in his book Jazz.') },
  { id: 'sorolla', name: 'Joaquín Sorolla', clue: tx('playas con mucha luz y telas blancas al viento', 'argi handiko hondartzak eta haizetan dauden oihal zuriak', 'bright beaches and white cloth in the wind'), fact: tx('Valenciano, maestro de la luz del Mediterráneo. Pintaba al aire libre en la playa.', 'Valentziarra, Mediterraneoko argiaren maisua. Hondartzan bertan margotzen zuen.', 'From Valencia, a master of Mediterranean light. He painted outdoors on the beach.') },
  { id: 'chillida', name: 'Eduardo Chillida', clue: tx('grandes formas de hierro que abrazan el vacío', 'hutsunea besarkatzen duten burdinazko forma handiak', 'great iron shapes that embrace empty space'), fact: tx('Escultor donostiarra. Su Peine del Viento está frente al mar en San Sebastián.', 'Donostiako eskultorea. Bere Haizearen Orrazia itsas aurrean dago Donostian.', 'Sculptor from San Sebastián. His Comb of the Wind faces the sea there.') },
];
export interface Showing {
  answer: Artist;
  options: Artist[];
  seed: number;
}
/** Artists who are easy to confuse share a round only in the harder levels. */
const alike = [['vangogh', 'monet', 'seurat', 'sorolla'], ['mondrian', 'kandinsky', 'miro', 'matisse'], ['picasso', 'klimt', 'miro'], ['hokusai', 'matisse']];
export function artistRounds(level: number, misses: string[], r: Rng, n = 6): Showing[] {
  return recallFirst(r, artists, (a) => a.id, misses, n).map((answer) => {
    const near = artists.filter((a) => a !== answer && alike.some((g) => g.includes(a.id) && g.includes(answer.id))),
      far = artists.filter((a) => a !== answer && !near.includes(a));
    const others = level === 0 ? shuffle(r, far).slice(0, 2) : [...shuffle(r, near).slice(0, 2), ...shuffle(r, far)].slice(0, 3);
    return { answer, options: shuffle(r, [answer, ...others]), seed: Math.floor(r() * 9999) };
  });
}

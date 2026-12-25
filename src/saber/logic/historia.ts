import { tx, type Text } from '../../grand/logic/util';
import { dial, goal, type Hall } from '../types';
import type { ModelId } from '../../grand/models';

const shift = (w: string, n: number) => [...w].map((c) => String.fromCharCode(((c.charCodeAt(0) - 65 + n + 26) % 26) + 65)).join('');
export const secrets = [
  ['KAIXO', 3],
  ['ZUBIA', 7],
  ['HERENSUGE', 13],
] as const;
export const coded = secrets.map(([w, n]) => shift(w, n));
export const decode = (msg: number, back: number) => shift(coded[msg], -back);
export function roman(n: number) {
  let s = '';
  for (const [v, r] of [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']] as const)
    while (n >= v) {
      s += r;
      n -= v;
    }
  return s;
}
export const eras: { when: Text; name: Text; about: Text; model: ModelId }[] = [
  { model: 'ekain', when: tx('hace 14 000 años', 'duela 14 000 urte', '14,000 years ago'), name: tx('Cuevas pintadas', 'Labar-pinturak', 'Painted caves'), about: tx('Alguien pinta caballos en Ekain a la luz de una lámpara de grasa.', 'Norbaitek zaldiak margotzen ditu Ekainen, gantz-lanpara baten argitan.', 'Someone paints horses in Ekain by the light of a fat lamp.') },
  { model: 'pyramid', when: tx('hacia 2560 a. C.', 'K.a. 2560 inguruan', 'around 2560 BC'), name: tx('La gran pirámide', 'Piramide handia', 'The Great Pyramid'), about: tx('En Guiza se levanta la tumba del faraón Keops.', 'Gizan Keops faraoiaren hilobia eraikitzen da.', 'In Giza the tomb of pharaoh Khufu is built.') },
  { model: 'colosseum', when: tx('hacia 50 a. C.', 'K.a. 50 inguruan', 'around 50 BC'), name: tx('Cleopatra y Julio César', 'Kleopatra eta Julio Zesar', 'Cleopatra and Julius Caesar'), about: tx('Roma domina el Mediterráneo. En Egipto reina Cleopatra.', 'Erromak Mediterraneoa menderatzen du. Egipton Kleopatra da erregina.', 'Rome rules the Mediterranean. Cleopatra is queen of Egypt.') },
  { model: 'bilbao', when: tx('1300', '1300', '1300'), name: tx('Nace una villa', 'Hiribildu bat jaiotzen da', 'A town is born'), about: tx('Diego López de Haro funda la villa de Bilbao junto a la ría.', 'Diego Lopez Harokoak Bilboko hiribildua sortzen du itsasadarraren ondoan.', 'Diego López de Haro founds the town of Bilbao beside the estuary.') },
  { model: 'elcano', when: tx('1522', '1522', '1522'), name: tx('La primera vuelta al mundo', 'Munduko lehen itzulia', 'The first voyage round the world'), about: tx('Elcano, de Getaria, vuelve con 18 marineros. Habían salido unos 240 con Magallanes.', 'Elkano getariarra 18 marinelekin itzultzen da. 240 inguru irten ziren Magallanesekin.', 'Elcano, from Getaria, returns with 18 sailors. About 240 had left with Magellan.') },
  { model: 'bridge', when: tx('1893', '1893', '1893'), name: tx('El puente que cuelga', 'Zubi esekia', 'The hanging bridge'), about: tx('Se inaugura el Puente Bizkaia, el primer transbordador colgante del mundo.', 'Bizkaiko Zubia inauguratzen da, munduko lehen transbordadore esekia.', 'The Vizcaya Bridge opens, the first transporter bridge in the world.') },
  { model: 'moon', when: tx('1969', '1969', '1969'), name: tx('Un paso en la Luna', 'Urrats bat Ilargian', 'A step on the Moon'), about: tx('Armstrong y Aldrin pisan la Luna. El programa que los guía cabría en una foto de tu móvil.', 'Armstrongek eta Aldrinek Ilargia zapaltzen dute. Gidatzen dituen programa zure mugikorreko argazki batean sartuko litzateke.', 'Armstrong and Aldrin walk on the Moon. The program that guides them would fit in one photo on your phone.') },
];
export const arch = (v: number[]) => ({ whole: v[0] === 10 && v[1] === 1, stands: v[2] === 1 || (v[0] === 10 && v[1] === 1) });
export const historia: Hall = [
  {
    id: 'arkua',
    name: tx('El arco que se sujeta solo', 'Bere kabuz eusten den arkua', 'The arch that holds itself up'),
    dials: [
      dial(tx('Piedras', 'Harriak', 'Stones'), 0, 10, 2, 2),
      dial(tx('Clave, la piedra de arriba', 'Giltzarria, goiko harria', 'Keystone, the top stone'), 0, 1, 0, 1, (v) => (v ? tx('puesta', 'jarrita', 'in place') : tx('sin poner', 'jarri gabe', 'missing'))),
      dial(tx('Andamio', 'Aldamioa', 'Scaffold'), 0, 1, 1, 1, (v) => (v ? tx('puesto', 'jarrita', 'in place') : tx('quitado', 'kenduta', 'removed'))),
      dial(tx('Peso encima', 'Gaineko pisua', 'Weight on top'), 0, 10, 0, 1, (v) => v + ' t'),
    ],
    cards: [
      tx('Un arco romano no lleva pegamento. Las piedras se empujan unas a otras y así ninguna puede caer.', 'Erromatar arku batek ez du kolarik. Harriek elkar bultzatzen dute, eta horrela bat ere ezin da erori.', 'A Roman arch has no glue. The stones push against each other, so none of them can fall.'),
      tx('Mientras se construye necesita un andamio de madera. La clave se pone la última, y entonces ya se puede quitar.', 'Eraikitzen den bitartean zurezko aldamioa behar du. Giltzarria azkena jartzen da, eta orduan kendu daiteke.', 'While it is being built it needs a wooden scaffold. The keystone goes in last, and then the scaffold can go.'),
      tx('El peso de arriba baja por la curva hasta el suelo: el arco convierte el peso en compresión, y la piedra la aguanta muy bien. Así siguen en pie puentes de 2000 años.', 'Goiko pisua kurban behera jaisten da lurreraino: arkuak pisua konpresio bihurtzen du, eta harriak oso ondo jasaten du. Horrela daude zutik 2000 urteko zubiak.', 'The weight above runs down the curve to the ground: the arch turns weight into compression, which stone bears very well. That is how 2000-year-old bridges still stand.'),
    ],
    goals: [
      goal(tx('Termina el arco: todas las piedras y la clave.', 'Amaitu arkua: harri guztiak eta giltzarria.', 'Finish the arch: all the stones and the keystone.'), [10, 1, 1, 0], (v) => arch(v).whole),
      goal(tx('Quita el andamio sin que se caiga.', 'Kendu aldamioa, erori gabe.', 'Remove the scaffold without it falling.'), [10, 1, 0, 0], (v) => v[2] === 0 && arch(v).whole),
      goal(tx('Sin andamio, que aguante un carro de 8 toneladas.', 'Aldamiorik gabe, jasan dezala 8 tonako gurdi bat.', 'With no scaffold, make it carry an 8-tonne cart.'), [10, 1, 0, 8], (v) => v[2] === 0 && arch(v).whole && v[3] >= 8),
    ],
  },
  {
    id: 'zifra',
    name: tx('El disco secreto de César', 'Zesarren disko sekretua', 'Caesar’s secret disc'),
    dials: [dial(tx('Mensaje', 'Mezua', 'Message'), 0, 2, 0, 1, (v) => coded[v]), dial(tx('Letras hacia atrás', 'Letrak atzera', 'Letters back'), 0, 25, 0)],
    cards: [
      tx('Julio César cambiaba cada letra por otra que estaba más adelante en el abecedario. Si sabes cuántas letras se movió, lo lees.', 'Julio Zesarrek letra bakoitza aurrerago zegoen beste batekin aldatzen zuen. Zenbat letra mugitu zen badakizu, irakurriko duzu.', 'Julius Caesar swapped each letter for one further along the alphabet. If you know how many letters it moved, you can read it.'),
      tx('Solo hay 25 giros posibles. Con paciencia se prueban todos: se llama ataque por fuerza bruta.', '25 bira baino ez daude. Pazientziaz denak proba daitezke: indar gordineko erasoa deritzo.', 'There are only 25 possible turns. With patience you can try them all: it is called a brute-force attack.'),
      tx('El sabio Al-Kindi, en el Bagdad del siglo IX, descubrió otra forma: contar las letras que más se repiten. Hoy tu móvil usa claves con más giros posibles que átomos hay en la Tierra.', 'Al-Kindi jakintsuak, IX. mendeko Bagdaden, beste modu bat aurkitu zuen: gehien errepikatzen diren letrak zenbatzea. Gaur zure mugikorrak Lurreko atomoak baino gako posible gehiago erabiltzen ditu.', 'The scholar Al-Kindi, in 9th-century Baghdad, found another way: counting which letters repeat most. Today your phone uses keys with more possible turns than there are atoms on Earth.'),
    ],
    goals: [
      goal(tx('Lee el primer mensaje. César movía 3 letras.', 'Irakurri lehen mezua. Zesarrek 3 letra mugitzen zituen.', 'Read the first message. Caesar moved 3 letters.'), [0, 3], ([m, s]) => m === 0 && s === 3),
      goal(tx('Lee el segundo: con él cruzas un río, en euskera.', 'Irakurri bigarrena: harekin ibai bat gurutzatzen duzu.', 'Read the second: you cross a river with it, in Basque.'), [1, 7], ([m, s]) => m === 1 && s === 7),
      goal(tx('Lee el tercero: dicen que vuela sobre el valle.', 'Irakurri hirugarrena: haranaren gainetik hegan egiten omen du.', 'Read the third: they say it flies over the valley.'), [2, 13], ([m, s]) => m === 2 && s === 13),
    ],
  },
  {
    id: 'zenbakiak',
    name: tx('Tallador de números romanos', 'Erromatar zenbakien zizelkaria', 'Roman numeral carver'),
    dials: [dial(tx('Miles', 'Milakoak', 'Thousands'), 0, 3, 0), dial(tx('Centenas', 'Ehunekoak', 'Hundreds'), 0, 9, 0), dial(tx('Decenas', 'Hamarrekoak', 'Tens'), 0, 9, 0), dial(tx('Unidades', 'Batekoak', 'Units'), 0, 9, 1)],
    cards: [
      tx('I es 1, V es 5, X es 10, L es 50, C es 100, D es 500 y M es 1000. Se suman de izquierda a derecha.', 'I 1 da, V 5, X 10, L 50, C 100, D 500 eta M 1000. Ezkerretik eskuinera batzen dira.', 'I is 1, V is 5, X is 10, L is 50, C is 100, D is 500 and M is 1000. You add them from left to right.'),
      tx('Si una pequeña va delante de una grande, resta: IV es 4, XC es 90. Así no se repite una letra cuatro veces.', 'Txiki bat handi baten aurretik badoa, kendu egiten da: IV 4 da, XC 90. Horrela ez da letra bat lau aldiz errepikatzen.', 'If a small one goes before a big one, it is subtracted: IV is 4, XC is 90. That way no letter repeats four times.'),
      tx('Los romanos no tenían cero ni posiciones, y multiplicar así es un lío. Los números que usas nacieron en la India y llegaron por el mundo árabe.', 'Erromatarrek ez zuten zerorik ez posiziorik, eta horrela biderkatzea nahaspila da. Zuk erabiltzen dituzunak Indian sortu ziren eta arabiar mundutik iritsi.', 'The Romans had no zero and no place value, so multiplying was a mess. The numbers you use were born in India and arrived through the Arab world.'),
    ],
    goals: [
      goal(tx('Talla XIV.', 'Zizelkatu XIV.', 'Carve XIV.'), [0, 0, 1, 4], (v) => v[0] * 1000 + v[1] * 100 + v[2] * 10 + v[3] === 14),
      goal(tx('Talla CDLXXVI, el año en que cayó Roma de Occidente.', 'Zizelkatu CDLXXVI, Mendebaldeko Erroma erori zen urtea.', 'Carve CDLXXVI, the year Rome fell in the West.'), [0, 4, 7, 6], (v) => v[0] * 1000 + v[1] * 100 + v[2] * 10 + v[3] === 476),
      goal(tx('Talla el año en que Elcano completó la vuelta al mundo.', 'Zizelkatu Elkanok munduari itzulia osatu zion urtea.', 'Carve the year Elcano completed the voyage round the world.'), [1, 5, 2, 2], (v) => v[0] * 1000 + v[1] * 100 + v[2] * 10 + v[3] === 1522),
    ],
  },
  {
    id: 'denbora',
    name: tx('La máquina del tiempo', 'Denboraren makina', 'The time machine'),
    dials: [dial(tx('Época', 'Garaia', 'Era'), 0, 6, 3, 1, (v) => eras[v].when)],
    cards: [
      tx('Gira la palanca y mira cómo cambia todo alrededor. Cada época dejó algo que todavía podemos visitar.', 'Biratu palanka eta ikusi nola aldatzen den ingurua. Garai bakoitzak oraindik bisita dezakegun zerbait utzi zuen.', 'Turn the lever and watch everything around you change. Each era left something we can still visit.'),
      tx('Las épocas no duran lo mismo. Entre las cuevas pintadas y las pirámides pasó mucho más tiempo que entre las pirámides y tú.', 'Garaiek ez dute berdin irauten. Labar-pinturen eta piramideen artean askoz denbora gehiago pasatu zen piramideen eta zure artean baino.', 'Eras do not last the same. Much more time passed between the painted caves and the pyramids than between the pyramids and you.'),
      tx('¿Cómo se sabe la fecha de una cueva? Con el carbono 14: la mitad desaparece cada 5730 años. Midiendo lo que queda, se calcula la edad.', 'Nola jakin kobazulo baten data? Karbono 14arekin: erdia desagertzen da 5730 urtean behin. Geratzen dena neurtuta, adina kalkulatzen da.', 'How do we know the date of a cave? With carbon-14: half of it disappears every 5730 years. By measuring what is left you can work out the age.'),
    ],
    goals: [
      goal(tx('Ve a cuando pintaban caballos en Ekain.', 'Joan Ekainen zaldiak margotzen zituzten garaira.', 'Go to when they painted horses in Ekain.'), [0], ([e]) => e === 0),
      goal(tx('Ve al año en que 18 marineros volvieron a casa.', 'Joan 18 marinel etxera itzuli ziren urtera.', 'Go to the year when 18 sailors came home.'), [4], ([e]) => e === 4),
      goal(tx('Ella vivió más cerca de la llegada a la Luna que de la gran pirámide. Ve a su época.', 'Bera Ilargira iritsi zirenetik gertuago bizi izan zen piramide handitik baino. Joan haren garaira.', 'She lived closer in time to the Moon landing than to the Great Pyramid. Go to her era.'), [2], ([e]) => e === 2),
    ],
  },
];

import { tx } from '../../grand/logic/util';
import { dial, goal, type Hall } from '../types';

export const hypotenuse = (a: number, b: number) => Math.sqrt(a * a + b * b);
export const goldenAngle = 137.5;
/** Straight arms seen in the flower at this angle, or 0 when the seeds fill it. */
export function arms(angle: number) {
  for (let n = 1; n <= 12; n++) if (Math.abs(((angle * n) / 360) % 1) < 1e-6) return n;
  return 0;
}
export const ku: Hall = [
  {
    id: 'zatiak',
    name: tx('Tarta de fracciones', 'Zatikien tarta', 'Fraction cake'),
    dials: [dial(tx('Trozos que coges', 'Hartzen dituzun zatiak', 'Slices you take'), 1, 14, 1), dial(tx('Partes iguales', 'Zati berdinak', 'Equal parts'), 1, 12, 2)],
    cards: [
      tx('El número de abajo dice en cuántas partes iguales cortas la tarta. El de arriba, cuántas coges.', 'Beheko zenbakiak esaten du tarta zenbat zati berdinetan mozten duzun. Goikoak, zenbat hartzen dituzun.', 'The bottom number says how many equal parts you cut the cake into. The top one, how many you take.'),
      tx('Si multiplicas arriba y abajo por lo mismo, la cantidad no cambia: 1/2 = 2/4 = 6/12. Son fracciones equivalentes.', 'Goikoa eta behekoa zenbaki berarekin biderkatuz gero, kantitatea ez da aldatzen: 1/2 = 2/4 = 6/12. Zatiki baliokideak dira.', 'Multiply top and bottom by the same number and the amount stays the same: 1/2 = 2/4 = 6/12. They are equivalent fractions.'),
      tx('Una tarta entera tiene tantos trozos como partes. Añade un trozo. ¿En cuántas partes debes cortar la tarta para que ese trozo sea menor que un cuarto?', 'Tarta osoak adina zati hartu eta bat gehitu. Zenbat zatitan moztu behar duzu tarta zati hori laurdena baino txikiagoa izateko?', 'Take all the slices of one cake and add one more slice. How many equal parts would make that extra slice smaller than a quarter?'),
    ],
    goals: [
      goal(tx('Coge tres cuartos de la tarta.', 'Hartu tartaren hiru laurden.', 'Take three quarters of the cake.'), [3, 4], ([n, d]) => n * 4 === d * 3),
      goal(tx('Haz la misma cantidad que 2/3, pero cortando en 9 partes o más.', 'Egin 2/3ren kantitate bera, baina 9 zati edo gehiago eginda.', 'Make the same amount as 2/3, but cutting into 9 parts or more.'), [6, 9], ([n, d]) => n * 3 === d * 2 && d >= 9),
      goal(tx('Haz una cantidad mayor que 1 y menor que 1 y cuarto.', 'Egin 1 baino handiagoa eta bat eta laurden baino txikiagoa den kantitate bat.', 'Make an amount greater than 1 and less than 1 and a quarter.'), [6, 5], ([n, d]) => n > d && n / d < 1.25),
    ],
  },
  {
    id: 'azalera',
    name: tx('Suelo de baldosas', 'Lauzazko lurra', 'Tiled floor'),
    dials: [dial(tx('Ancho', 'Zabalera', 'Width'), 1, 12, 3), dial(tx('Largo', 'Luzera', 'Length'), 1, 12, 2)],
    cards: [
      tx('El área son las baldosas que caben dentro. El perímetro es el camino de una hormiga que da la vuelta por el borde.', 'Azalera barruan sartzen diren lauzak dira. Perimetroa ertzetik bira egiten duen inurriaren bidea da.', 'The area is the number of tiles that fit inside. The perimeter is the path of an ant walking round the edge.'),
      tx('Área = ancho × largo. Perímetro = 2 × (ancho + largo). Dos suelos pueden tener la misma área y distinto perímetro.', 'Azalera = zabalera × luzera. Perimetroa = 2 × (zabalera + luzera). Bi lurrek azalera bera eta perimetro ezberdina izan dezakete.', 'Area = width × length. Perimeter = 2 × (width + length). Two floors can have the same area and different perimeters.'),
      tx('De todos los rectángulos con la misma área, el cuadrado es el que menos borde tiene. Por eso ahorra valla, pared y calor.', 'Azalera bereko laukizuzen guztien artean, karratuak du ertz gutxien. Horregatik aurrezten ditu hesia, horma eta beroa.', 'Of all rectangles with the same area, the square has the least edge. That is why it saves fence, wall and heat.'),
    ],
    goals: [
      goal(tx('Construye un suelo de 24 baldosas.', 'Eraiki 24 lauzako lur bat.', 'Build a floor of 24 tiles.'), [6, 4], ([a, b]) => a * b === 24),
      goal(tx('Usa 24 baldosas cuadradas de 1 m de lado. El perímetro debe medir 22 m.', 'Erabili metro bateko aldeko 24 lauza karratu. Perimetroak 22 m izan behar ditu.', 'Use 24 square tiles with sides of 1 m. Make the perimeter 22 m.'), [8, 3], ([a, b]) => a * b === 24 && a + b === 11),
      goal(tx('Área 36 con el borde más corto posible.', '36ko azalera, ahalik eta ertz laburrenarekin.', 'Area 36 with the shortest possible edge.'), [6, 6], ([a, b]) => a === 6 && b === 6),
    ],
  },
  {
    id: 'pitagoras',
    name: tx('Los cuadrados de Pitágoras', 'Pitagorasen karratuak', 'The squares of Pythagoras'),
    dials: [dial(tx('Lado a', 'a aldea', 'Side a'), 1, 12, 2), dial(tx('Lado b', 'b aldea', 'Side b'), 1, 12, 2)],
    cards: [
      tx('Este triángulo tiene una esquina recta, como la de un libro. Cada lado lleva pegado un cuadrado de baldosas.', 'Triangelu honek izkin zuzen bat du, liburu batena bezalakoa. Alde bakoitzak lauzazko karratu bat du itsatsita.', 'This triangle has a square corner, like a book. Each side has a square of tiles stuck to it.'),
      tx('Las baldosas de los dos cuadrados pequeños llenan justo el grande: a² + b² = c². Siempre.', 'Bi karratu txikien lauzek justu betetzen dute handia: a² + b² = c². Beti.', 'The tiles of the two small squares exactly fill the big one: a² + b² = c². Always.'),
      tx('En Babilonia ya apuntaban tríos como 3-4-5 más de mil años antes de Pitágoras. Hoy el GPS y los videojuegos lo usan para medir distancias.', 'Babilonian 3-4-5 bezalako hirukoteak idazten zituzten Pitagoras baino mila urte lehenago baino gehiago. Gaur GPSak eta bideojokoek distantziak neurtzeko erabiltzen dute.', 'In Babylon they wrote down trios like 3-4-5 over a thousand years before Pythagoras. Today GPS and video games use it to measure distances.'),
    ],
    goals: [
      goal(tx('Haz que el lado largo mida 5 justos.', 'Egin alde luzeak 5 zehatz neur dezan.', 'Make the long side exactly 5.'), [3, 4], ([a, b]) => a * a + b * b === 25),
      goal(tx('Con dos lados cortos iguales, que el cuadrado grande tenga 50 baldosas.', 'Bi alde labur berdinekin, izan dezala karratu handiak 50 lauza.', 'With two equal short sides, make the big square have 50 tiles.'), [5, 5], ([a, b]) => a === 5 && b === 5),
      goal(tx('Busca el trío cuyo lado largo mide 13.', 'Bilatu alde luzea 13koa duen hirukotea.', 'Find the trio whose long side is 13.'), [5, 12], ([a, b]) => a * a + b * b === 169),
    ],
  },
  {
    id: 'eguzkilorea',
    name: tx('El girasol gigante', 'Ekilore erraldoia', 'The giant sunflower'),
    dials: [dial(tx('Giro entre semillas', 'Hazien arteko bira', 'Turn between seeds'), 90, 180, 120, 0.5, (v) => v + '°'), dial(tx('Semillas', 'Haziak', 'Seeds'), 20, 400, 200, 20)],
    cards: [
      tx('El girasol pone una semilla, gira un poco y pone la siguiente. ¡El giro lo cambia todo!', 'Ekiloreak hazi bat jartzen du, pixka bat biratzen du eta hurrengoa jartzen du. Birak dena aldatzen du!', 'The sunflower places a seed, turns a little and places the next. The turn changes everything!'),
      tx('Si el giro es un trozo sencillo de la vuelta, como 120° (un tercio), salen brazos rectos y mucho hueco vacío.', 'Bira itzuliaren zati sinple bat bada, 120° adibidez (heren bat), beso zuzenak eta hutsune handiak sortzen dira.', 'If the turn is a simple piece of the circle, like 120° (a third), you get straight arms and lots of empty space.'),
      tx('El giro de los girasoles es casi 137,5°, el ángulo áureo. Cuenta sus espirales: salen números de Fibonacci (…8, 13, 21, 34, 55…).', 'Ekiloreen bira ia 137,5° da, urrezko angelua. Kontatu espiralak: Fibonacciren zenbakiak ateratzen dira (…8, 13, 21, 34, 55…).', 'Sunflowers turn almost 137.5°, the golden angle. Count their spirals: you get Fibonacci numbers (…8, 13, 21, 34, 55…).'),
    ],
    goals: [
      goal(tx('Consigue una flor con solo dos brazos.', 'Lortu bi beso besterik ez duen lore bat.', 'Make a flower with only two arms.'), [180, 200], ([a]) => arms(a) === 2),
      goal(tx('Ahora, una estrella de cinco brazos.', 'Orain, bost besoko izar bat.', 'Now, a star with five arms.'), [144, 200], ([a]) => arms(a) === 5),
      goal(tx('Usa el ángulo áureo redondeado al medio grado más próximo y al menos 300 semillas.', 'Erabili urrezko angelua gradu erdira biribilduta eta gutxienez 300 hazi.', 'Use the golden angle rounded to the nearest half degree and at least 300 seeds.'), [137.5, 320], ([a, n]) => a === goldenAngle && n >= 300),
    ],
  },
];

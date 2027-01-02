import { tx } from '../../grand/logic/util';
import { dial, goal, type Hall } from '../types';

export const paints = ['#e8412f', '#ff9a1f', '#ffd23e', '#33b14c', '#22b8e0', '#2f5fe6', '#9c4fd6', '#ff6fae', '#ffffff'];
export const arte: Hall = [
  {
    id: 'argiak',
    name: tx('Los tres focos', 'Hiru fokuak', 'The three spotlights'),
    dials: [dial(tx('Luz roja', 'Argi gorria', 'Red light'), 0, 10, 10), dial(tx('Luz verde', 'Argi berdea', 'Green light'), 0, 10, 0), dial(tx('Luz azul', 'Argi urdina', 'Blue light'), 0, 10, 0)],
    cards: [
      tx('Con luz no se mezcla como con pintura. Rojo y verde juntos dan ¡amarillo!', 'Argiarekin ez da margoarekin bezala nahasten. Gorria eta berdea elkarrekin: horia!', 'Mixing light is not like mixing paint. Red and green together make yellow!'),
      tx('Los tres focos a tope dan blanco. Todos apagados, negro. Tu pantalla hace todos sus colores solo con estas tres luces.', 'Hiru fokuak betean, zuria. Denak itzalita, beltza. Zure pantailak hiru argi hauekin bakarrik egiten ditu kolore guztiak.', 'All three spotlights at full make white. All off, black. Your screen makes every colour with just these three lights.'),
      tx('Es mezcla aditiva: sumas luz. La pintura es sustractiva: cada color se come parte de la luz. Tu ojo tiene justo tres tipos de sensores de color: los conos.', 'Nahasketa gehigarria da: argia batzen duzu. Margoa kentzailea da: kolore bakoitzak argiaren zati bat jaten du. Zure begiak hiru kolore-sentsore mota ditu: konoak.', 'This is additive mixing: you add light. Paint is subtractive: each colour eats part of the light. Your eye has exactly three kinds of colour sensors: the cones.'),
    ],
    goals: [
      goal(tx('Pinta con luz un amarillo vivo.', 'Margotu argiz hori bizi bat.', 'Paint a bright yellow with light.'), [10, 10, 0], ([r, g, b]) => r >= 8 && g >= 8 && b <= 2 && Math.abs(r - g) <= 2),
      goal(tx('Haz luz blanca.', 'Egin argi zuria.', 'Make white light.'), [10, 10, 10], (v) => v.every((x) => x >= 9)),
      goal(tx('Encuentra el naranja: ¿cuánto verde le pones al rojo?', 'Aurkitu laranja: zenbat berde jarriko diozu gorriari?', 'Find orange: how much green do you add to the red?'), [10, 5, 0], ([r, g, b]) => r >= 9 && g >= 4 && g <= 6 && b <= 1),
    ],
  },
  {
    id: 'ihesa',
    name: tx('El camino que se aleja', 'Urruntzen den bidea', 'The road that runs away'),
    dials: [dial(tx('Altura del horizonte', 'Zeruertzaren altuera', 'Height of the horizon'), 0, 10, 7), dial(tx('Punto de fuga', 'Ihes-puntua', 'Vanishing point'), -5, 5, 3, 1, (v) => (v === 0 ? tx('en el centro', 'erdian', 'in the centre') : v < 0 ? tx(`${-v} a la izquierda`, `${-v} ezkerrera`, `${-v} to the left`) : tx(`${v} a la derecha`, `${v} eskuinera`, `${v} to the right`)))],
    cards: [
      tx('Lo que está lejos se ve pequeño. Los lados de un camino recto parecen juntarse en un punto: el punto de fuga.', 'Urrun dagoena txiki ikusten da. Bide zuzen baten aldeek puntu batean elkartzen direla dirudi: ihes-puntua.', 'Things far away look small. The sides of a straight road seem to meet at one point: the vanishing point.'),
      tx('El horizonte está siempre a la altura de tus ojos. Si miras desde lo alto, sube en el cuadro y ves más suelo.', 'Zeruertza beti zure begien altueran dago. Goitik begiratzen baduzu, koadroan igo egiten da eta lur gehiago ikusten duzu.', 'The horizon is always at the height of your eyes. If you look from high up, it rises in the picture and you see more ground.'),
      tx('Brunelleschi lo demostró en Florencia hacia 1420 con un espejo. En «La última cena», Leonardo puso el punto de fuga junto a la cabeza de Jesús: todas las líneas te llevan allí.', 'Brunelleschik Florentzian frogatu zuen 1420 inguruan, ispilu batekin. «Azken afaria»n, Leonardok Jesusen buruaren ondoan jarri zuen ihes-puntua: lerro guztiek hara zaramatzate.', 'Brunelleschi proved it in Florence around 1420 with a mirror. In “The Last Supper”, Leonardo put the vanishing point by the head of Jesus: every line leads you there.'),
    ],
    goals: [
      goal(tx('Pinta el camino como lo ve un pájaro: horizonte muy alto.', 'Margotu bidea txori batek ikusten duen bezala: zeruertza oso goian.', 'Paint the road as a bird sees it: a very high horizon.'), [9, 3], ([h]) => h >= 9),
      goal(tx('Como una hormiga que mira hacia la izquierda.', 'Ezkerrera begira dagoen inurri batek bezala.', 'Like an ant looking to the left.'), [1, -4], ([h, x]) => h <= 2 && x <= -3),
      goal(tx('Todo en equilibrio, como en «La última cena»: centro y media altura.', 'Dena orekan, «Azken afaria»n bezala: erdian eta erdiko altueran.', 'All in balance, as in “The Last Supper”: centred and at mid height.'), [5, 0], ([h, x]) => h === 5 && x === 0),
    ],
  },
  {
    id: 'zootropoa',
    name: tx('El tambor que se mueve', 'Mugitzen den danborra', 'The drum that moves'),
    dials: [dial(tx('Dibujos por segundo', 'Marrazkiak segundoko', 'Drawings per second'), 1, 24, 3), dial(tx('Dibujos del tambor', 'Danborreko marrazkiak', 'Drawings in the drum'), 4, 16, 8)],
    cards: [
      tx('Una peli son dibujos quietos que pasan muy deprisa. Tu cerebro rellena los huecos y ve movimiento.', 'Film bat oso azkar pasatzen diren marrazki geldiak dira. Zure garunak hutsuneak betetzen ditu eta mugimendua ikusten du.', 'A film is still drawings going by very fast. Your brain fills in the gaps and sees movement.'),
      tx('Con pocos dibujos por segundo se ve a saltos. Desde unos 12 empieza a parecer fluido. El cine usa 24.', 'Segundoko marrazki gutxirekin jauzika ikusten da. 12 ingurutik aurrera jariakorra dirudi. Zinemak 24 erabiltzen ditu.', 'With few drawings per second it looks jumpy. From about 12 it starts to look smooth. Cinema uses 24.'),
      tx('Duración = dibujos ÷ dibujos por segundo. Muchos estudios animan «a doses»: 12 dibujos por segundo, cada uno repetido dos veces.', 'Iraupena = marrazkiak ÷ marrazkiak segundoko. Estudio askok «binaka» animatzen dute: segundoko 12 marrazki, bakoitza bi aldiz.', 'Length = drawings ÷ drawings per second. Many studios animate “on twos”: 12 drawings per second, each shown twice.'),
    ],
    goals: [
      goal(tx('Compara el salto lento con uno de 11 a 14 dibujos por segundo. Deja el tambor en ese intervalo.', 'Alderatu jauzi motela segundoko 11 eta 14 marrazki arteko jauziarekin. Utzi danborra tarte horretan.', 'Compare the slow jump with one at 11 to 14 drawings per second. Leave the drum in that range.'), [12, 8], ([f]) => f >= 11 && f <= 14),
      goal(tx('Dobla la velocidad de 12 dibujos por segundo para probar un ritmo habitual de cine.', 'Bikoiztu segundoko 12 marrazkiko abiadura zinema erritmo arrunt bat probatzeko.', 'Double 12 drawings per second to try a common cinema frame rate.'), [24, 8], ([f]) => f === 24),
      goal(tx('Con 16 dibujos, que el salto dure justo 2 segundos.', '16 marrazkirekin, iraun dezala jauziak 2 segundo zehatz.', 'With 16 drawings, make the jump last exactly 2 seconds.'), [8, 16], ([f, n]) => n === 16 && f === 8),
    ],
  },
  {
    id: 'mandala',
    name: tx('El suelo que pintas andando', 'Ibiliz margotzen duzun lurra', 'The floor you paint by walking'),
    dials: [dial(tx('Repeticiones', 'Errepikapenak', 'Repeats'), 1, 12, 2), dial(tx('Espejo', 'Ispilua', 'Mirror'), 0, 1, 0, 1, (v) => (v ? tx('sí', 'bai', 'on') : tx('no', 'ez', 'off'))), { ...dial(tx('Color', 'Kolorea', 'Colour'), 0, 8, 0), swatch: paints }],
    cards: [
      tx('Cierra el panel y camina por el círculo: tus pies pintan, y el suelo repite tu trazo alrededor del centro.', 'Itxi panela eta ibili zirkuluan: zure oinek margotzen dute, eta lurrak erdiaren inguruan errepikatzen du zure marra.', 'Close the panel and walk around the circle: your feet paint, and the floor repeats your line around the centre.'),
      tx('Si giras el dibujo y queda igual, tiene simetría de rotación. Si lo doblas y coincide, tiene simetría de espejo.', 'Marrazkia biratu eta berdin geratzen bada, biraketa-simetria du. Tolestu eta bat badator, ispilu-simetria.', 'If you turn the drawing and it stays the same, it has rotational symmetry. If you fold it and it matches, it has mirror symmetry.'),
      tx('Los copos de nieve tienen seis partes por cómo se ordenan las moléculas de agua. El lauburu gira pero no se refleja: su espejo gira al revés.', 'Elur-malutek sei zati dituzte, ur-molekulak antolatzen diren moduagatik. Lauburuak biratu egiten du, baina ez da islatzen: ispiluan alderantziz biratzen du.', 'Snowflakes have six parts because of how water molecules line up. The lauburu turns but does not mirror: its reflection spins the other way.'),
    ],
    goals: [
      goal(tx('Prepara el suelo para un copo de nieve, con espejo.', 'Prestatu lurra elur-maluta baterako, ispiluarekin.', 'Set the floor for a snowflake, with mirror.'), [6, 1, 8], ([n, m]) => n === 6 && m === 1),
      goal(tx('Una flor de ocho pétalos que gire, sin espejo.', 'Biratzen duen zortzi petaloko lore bat, ispilurik gabe.', 'A turning flower with eight petals, no mirror.'), [8, 0, 7], ([n, m]) => n === 8 && m === 0),
      goal(tx('La simetría del lauburu.', 'Lauburuaren simetria.', 'The symmetry of the lauburu.'), [4, 0, 0], ([n, m]) => n === 4 && m === 0),
    ],
  },
];

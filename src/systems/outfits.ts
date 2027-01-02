import { tx, type Text } from '../grand/logic/util';
import type { AvatarCustomization } from '../types/world';

/** A whole look. Whoever answers the tailor's question pays half. */
export interface Outfit {
  id: string;
  name: Text;
  price: number;
  wear: Partial<AvatarCustomization>;
  ask: Text;
  /** The first one is right. They are shown in another order. */
  options: [Text, Text, Text];
  why: Text;
}
const white = '#f8f6ef';
export const outfits: Outfit[] = [
  {
    id: 'pelotari', name: tx('Pelotari', 'Pilotaria', 'Pelota player'), price: 90,
    wear: { cut: 'sash', jacketColor: white, scarfColor: '#c9252b', print: 'none', neck: 'none', bottom: 'jeans', legs: '#f2f0e8', shoes: 'sneakers', hat: 'none' },
    ask: tx('En el frontón unos van de rojo y otros de azul. ¿Para qué?', 'Frontoian batzuk gorriz doaz eta besteak urdinez. Zertarako?', 'In pelota some wear red and others blue. What for?'),
    options: [tx('Para distinguir los dos bandos', 'Bi aldeak bereizteko', 'To tell the two sides apart'), tx('Para que la pelota bote más', 'Pilotak gehiago errebotatzeko', 'To make the ball bounce more'), tx('Para no pasar frío', 'Hotzik ez pasatzeko', 'To keep warm')],
    why: tx('En un partido de pelota vasca hay un bando colorado y otro azul. Así se sabe de quién es cada tanto.', 'Euskal pilotako partida batean alde gorria eta alde urdina daude. Horrela jakiten da tanto bakoitza norena den.', 'In Basque pelota there is a red side and a blue side, so everyone knows whose point it is.'),
  },
  {
    id: 'dantzari', name: tx('Dantzari', 'Dantzaria', 'Basque dancer'), price: 110,
    wear: { cut: 'sash', jacketColor: '#fbf9f3', scarfColor: '#d01f2b', print: 'none', neck: 'kerchief', bottom: 'jeans', legs: '#fbf9f3', shoes: 'espartinak', hat: 'beret_artist' },
    ask: tx('¿Para qué se baila un aurresku de honor?', 'Zertarako dantzatzen da ohorezko aurreskua?', 'Why is an “aurresku” of honour danced?'),
    options: [tx('Para homenajear a alguien', 'Norbaiti omenaldia egiteko', 'To honour somebody'), tx('Para llamar a la lluvia', 'Euriari deitzeko', 'To call the rain'), tx('Para entrenar antes de correr', 'Korrika egin aurretik entrenatzeko', 'To warm up before running')],
    why: tx('Se baila delante de la persona homenajeada, con txistu y tamboril.', 'Omendutako pertsonaren aurrean dantzatzen da, txistuarekin eta danbolinarekin.', 'It is danced in front of the person honoured, to the sound of the txistu and a small drum.'),
  },
  {
    id: 'arrantzale', name: tx('Arrantzale', 'Arrantzalea', 'Fisher'), price: 100,
    wear: { cut: 'coat', jacketColor: '#f2bd16', scarfColor: '#23406f', print: 'none', neck: 'none', bottom: 'trousers', legs: '#23406f', shoes: 'wellies', hat: 'beanie' },
    ask: tx('¿Por qué muchos trajes de mar son amarillos?', 'Zergatik dira horiak itsasoko jantzi asko?', 'Why are many sea clothes yellow?'),
    options: [tx('Porque se ven desde lejos', 'Urrutitik ikusten direlako', 'They can be seen from afar'), tx('Porque gustan a los peces', 'Arrainei gustatzen zaielako', 'Because fish like them'), tx('Porque pesan menos', 'Gutxiago pisatzen dutelako', 'Because they weigh less')],
    why: tx('Entre el azul y el gris del mar, un color vivo ayuda a encontrar a quien cae al agua.', 'Itsasoaren urdin eta grisen artean, kolore biziak laguntzen du uretara erori dena aurkitzen.', 'Against the blue and grey of the sea, a bright colour helps to find someone who falls in.'),
  },
  {
    id: 'mendizale', name: tx('Mendizale', 'Mendizalea', 'Mountaineer'), price: 120,
    wear: { cut: 'puffer', jacketColor: '#d8432c', scarfColor: '#23262f', print: 'none', neck: 'none', bottom: 'cargo', legs: '#4b5548', shoes: 'none', hat: 'beanie' },
    ask: tx('¿Qué es lo que más abriga en un plumífero?', 'Zerk berotzen du gehien lumazko jakan?', 'What keeps you warm in a puffer jacket?'),
    options: [tx('El aire atrapado entre las plumas', 'Lumen artean harrapatutako airea', 'The air trapped among the feathers'), tx('El color rojo', 'Kolore gorria', 'The colour red'), tx('La cremallera', 'Kremailera', 'The zip')],
    why: tx('El aire quieto deja pasar muy poco calor. Por eso un plumífero aplastado o mojado abriga menos.', 'Aire geldiak oso bero gutxi pasatzen uzten du. Horregatik, zapaldutako edo bustitako lumazko jakak gutxiago berotzen du.', 'Still air lets very little heat through. That is why a squashed or wet jacket is less warm.'),
  },
  {
    id: 'errugbi', name: tx('Rugby', 'Errugbia', 'Rugby'), price: 95,
    wear: { cut: 'tee', jacketColor: '#1f6b46', scarfColor: '#f4f1e6', print: 'stripes', neck: 'none', bottom: 'shorts', legs: '#f4f1e6', shoes: 'skate', hat: 'none' },
    ask: tx('En rugby, ¿hacia dónde se puede pasar el balón con la mano?', 'Errugbian, norantz pasa daiteke baloia eskuz?', 'In rugby, which way can you pass the ball by hand?'),
    options: [tx('Hacia atrás o hacia un lado', 'Atzerantz edo alde batera', 'Backwards or sideways'), tx('Solo hacia delante', 'Aurrerantz bakarrik', 'Only forwards'), tx('Solo hacia arriba', 'Gorantz bakarrik', 'Only upwards')],
    why: tx('Para avanzar hay que correr con el balón o darle con el pie. Por eso se juega siempre en equipo.', 'Aurrera egiteko, baloiarekin korrika egin edo oinez jo behar da. Horregatik jokatzen da beti taldean.', 'To move forward you run with the ball or kick it. That is why it takes a whole team.'),
  },
  {
    id: 'saski', name: tx('Baloncesto', 'Saskibaloia', 'Basketball'), price: 95,
    wear: { cut: 'tee', jacketColor: '#e8742a', scarfColor: '#23406f', print: 'none', neck: 'none', bottom: 'shorts', legs: '#23406f', shoes: 'sneakers', hat: 'headband' },
    ask: tx('Metes 4 triples y 3 canastas de dos. ¿Cuántos puntos son?', '4 hiruko eta 3 biko sartu dituzu. Zenbat puntu dira?', 'You score 4 three-pointers and 3 two-pointers. How many points?'),
    options: [tx('18', '18', '18'), tx('14', '14', '14'), tx('17', '17', '17')],
    why: tx('4 × 3 = 12 y 3 × 2 = 6. En total, 12 + 6 = 18.', '4 × 3 = 12 eta 3 × 2 = 6. Guztira, 12 + 6 = 18.', '4 × 3 = 12 and 3 × 2 = 6. In all, 12 + 6 = 18.'),
  },
  {
    id: 'skate', name: tx('Skater', 'Skaterra', 'Skater'), price: 110,
    wear: { cut: 'hoodie', jacketColor: '#3a3f4b', scarfColor: '#8ad14b', print: 'none', neck: 'none', bottom: 'cargo', legs: '#8a7a5c', shoes: 'skate', hat: 'cap_back' },
    ask: tx('¿Por qué la tabla lleva lija por encima?', 'Zergatik dauka taulak lixa gainean?', 'Why is there grip tape on a skateboard?'),
    options: [tx('Para que haya rozamiento y no resbales', 'Marruskadura egon dadin eta irrist ez egiteko', 'To add friction, so you do not slip'), tx('Para que pese más', 'Gehiago pisatzeko', 'To make it heavier'), tx('Para que las ruedas giren', 'Gurpilak biratzeko', 'To make the wheels turn')],
    why: tx('Arriba interesa mucho rozamiento, para agarrarse. En las ruedas, poco, para rodar.', 'Goian marruskadura handia komeni da, eusteko. Gurpiletan, txikia, ibiltzeko.', 'On top you want lots of friction, to hold on. In the wheels, very little, to roll.'),
  },
  {
    id: 'judo', name: tx('Judoka', 'Judoka', 'Judoka'), price: 100,
    wear: { cut: 'gi', jacketColor: '#f7f5ee', scarfColor: '#2f6fd0', print: 'none', neck: 'none', bottom: 'jeans', legs: '#f7f5ee', shoes: 'bare', hat: 'none' },
    ask: tx('¿Qué quiere decir «judo» en japonés?', 'Zer esan nahi du «judo» hitzak japonieraz?', 'What does “judo” mean in Japanese?'),
    options: [tx('El camino de la suavidad', 'Leuntasunaren bidea', 'The gentle way'), tx('Golpe muy fuerte', 'Kolpe oso indartsua', 'Very strong hit'), tx('Cinturón blanco', 'Gerriko zuria', 'White belt')],
    why: tx('Se aprovecha el empujón del otro en vez de chocar contra él. «Ju» es suave y «do», camino.', 'Bestearen bultzada aprobetxatzen da, haren kontra jo beharrean. «Ju» leuna da, eta «do», bidea.', 'You use the other person’s push instead of fighting it. “Ju” is gentle and “do” is way.'),
  },
  {
    id: 'baserri', name: tx('Huerta', 'Baratzea', 'Market garden'), price: 105,
    wear: { cut: 'overalls', jacketColor: '#c8452f', scarfColor: '#f4e3c0', print: 'checks', neck: 'none', bottom: 'jeans', legs: '#3f6494', shoes: 'none', hat: 'straw' },
    ask: tx('¿Qué hacen las lombrices en la huerta?', 'Zer egiten dute zizareek baratzean?', 'What do earthworms do in a garden?'),
    options: [tx('Abren túneles por donde entran aire y agua', 'Airea eta ura sartzeko tunelak irekitzen dituzte', 'They dig tunnels that let in air and water'), tx('Se comen las raíces sanas', 'Sustrai osasuntsuak jaten dituzte', 'They eat healthy roots'), tx('Asustan a los pájaros', 'Txoriak uxatzen dituzte', 'They scare birds away')],
    why: tx('Además comen hojas secas y las convierten en abono. Una tierra con lombrices es buena tierra.', 'Gainera, hosto lehorrak jan eta ongarri bihurtzen dituzte. Zizareak dituen lurra lur ona da.', 'They also eat dead leaves and turn them into compost. Soil with worms is good soil.'),
  },
  {
    id: 'rock', name: tx('Estrella de rock', 'Rock izarra', 'Rock star'), price: 130,
    wear: { cut: 'bomber', jacketColor: '#22242c', scarfColor: '#b3202f', print: 'none', neck: 'none', bottom: 'jeans', legs: '#2f4f7d', shoes: 'skate', hat: 'none' },
    ask: tx('Si pisas una cuerda de guitarra y vibra un trozo más corto, ¿cómo suena?', 'Gitarraren soka bat zapaldu eta zati laburragoak dar-dar egiten badu, nola entzuten da?', 'If you press a guitar string and a shorter piece vibrates, how does it sound?'),
    options: [tx('Más aguda', 'Zorrotzagoa', 'Higher'), tx('Más grave', 'Baxuagoa', 'Lower'), tx('Igual', 'Berdin', 'The same')],
    why: tx('Una cuerda más corta vibra más veces por segundo. Con la mitad de largo suena una octava más arriba.', 'Soka laburragoak dardara gehiago egiten ditu segundoko. Luzeraren erdiarekin zortzidun bat gorago entzuten da.', 'A shorter string vibrates more times a second. Half the length sounds one octave higher.'),
  },
  {
    id: 'kale_artista', name: tx('Arte de calle', 'Kale-artista', 'Street artist'), price: 105,
    wear: { cut: 'shirt', jacketColor: '#3fa7a0', scarfColor: '#ffd45c', print: 'checks', neck: 'none', bottom: 'shorts', legs: '#33405a', shoes: 'sneakers', hat: 'bucket' },
    ask: tx('Solo te quedan pintura azul y amarilla. ¿Qué color puedes conseguir?', 'Pintura urdina eta horia bakarrik geratzen zaizkizu. Zer kolore lor dezakezu?', 'You only have blue and yellow paint left. Which colour can you make?'),
    options: [tx('Verde', 'Berdea', 'Green'), tx('Rojo', 'Gorria', 'Red'), tx('Morado', 'Morea', 'Purple')],
    why: tx('Azul y amarillo dan verde. Para el morado necesitas azul y rojo.', 'Urdinak eta horiak berdea ematen dute. Morerako urdina eta gorria behar dira.', 'Blue and yellow make green. For purple you need blue and red.'),
  },
  {
    id: 'surf', name: tx('Surf', 'Surfa', 'Surf'), price: 90,
    wear: { cut: 'tee', jacketColor: '#2aa4c8', scarfColor: '#fff2c9', print: 'waves', neck: 'none', bottom: 'shorts', legs: '#f0703f', shoes: 'bare', hat: 'none' },
    ask: tx('¿Qué forma la mayoría de las olas del mar?', 'Zerk sortzen ditu itsasoko olatu gehienak?', 'What makes most of the waves in the sea?'),
    options: [tx('El viento', 'Haizeak', 'The wind'), tx('Los barcos', 'Itsasontziek', 'Ships'), tx('Los peces grandes', 'Arrain handiek', 'Big fish')],
    why: tx('El viento empuja el agua a veces a miles de kilómetros, y la ola llega después a la playa.', 'Haizeak batzuetan milaka kilometrora bultzatzen du ura, eta olatua gero iristen da hondartzara.', 'The wind pushes the water, sometimes thousands of kilometres away, and the wave reaches the beach later.'),
  },
  {
    id: 'detektibe', name: tx('Detective', 'Detektibea', 'Detective'), price: 120,
    wear: { cut: 'coat', jacketColor: '#b99864', scarfColor: '#5b3a2a', print: 'none', neck: 'none', bottom: 'jeans', legs: '#3a3f4b', shoes: 'sneakers', hat: 'bucket' },
    ask: tx('¿Tienen las mismas huellas dactilares dos gemelos idénticos?', 'Hatz-marka berberak al dituzte bi biki berdinek?', 'Do identical twins have the same fingerprints?'),
    options: [tx('No, cada persona tiene las suyas', 'Ez, pertsona bakoitzak bereak ditu', 'No, everyone has their own'), tx('Sí, siempre', 'Bai, beti', 'Yes, always'), tx('Solo si son zurdos', 'Ezkerrak badira bakarrik', 'Only if they are left-handed')],
    why: tx('Se parecen, pero no son iguales. Se forman antes de nacer y cambian con cada pequeño roce.', 'Antza dute, baina ez dira berdinak. Jaio aurretik eratzen dira, eta ukitu txiki bakoitzarekin aldatzen dira.', 'They look alike, but they are not the same. They form before birth, and every small touch changes them.'),
  },
  {
    id: 'ikerlari', name: tx('Laboratorio', 'Laborategia', 'Laboratory'), price: 100,
    wear: { cut: 'coat', jacketColor: '#f4f6f8', scarfColor: '#2f8f83', print: 'none', neck: 'none', bottom: 'skirt', legs: '#2f8f83', shoes: 'sneakers', hat: 'none' },
    ask: tx('¿Por qué es útil que la bata del laboratorio sea blanca?', 'Zergatik da erabilgarria laborategiko mantala zuria izatea?', 'Why is it useful for a lab coat to be white?'),
    options: [tx('Porque se ve enseguida cualquier mancha', 'Edozein orban berehala ikusten delako', 'Any stain shows at once'), tx('Porque brilla en la oscuridad', 'Iluntasunean distira egiten duelako', 'It glows in the dark'), tx('Porque el blanco no se moja', 'Zuria ez delako bustitzen', 'White does not get wet')],
    why: tx('Una mancha avisa de que algo ha salpicado. La bata se queda en el laboratorio para no llevarlo a casa.', 'Orbanak zerbaitek zipriztindu duela adierazten du. Mantala laborategian uzten da, etxera ez eramateko.', 'A stain warns you that something has splashed. The coat stays in the lab, so nothing goes home with you.'),
  },
];
/** Same order for a question every time, but not always the right one first. */
export function shuffled(o: Outfit) {
  const k = [...o.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  return [0, 1, 2].map((i) => (i + k) % 3);
}

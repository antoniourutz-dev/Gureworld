import { pick, shuffle, tx, type Rng, type Text } from '../../grand/logic/util';
import { rad, type Wind } from './sailing';

/** What is learnt on dry land: the bag, the parts of a dinghy, a knot and the rules of the road. */
export interface Thing {
  id: string;
  icon: string;
  name: Text;
  take: boolean;
  why: Text;
}
export const bag: Thing[] = [
  { id: 'jacket', icon: '🦺', name: tx('Chaleco salvavidas', 'Salbamendu-jaka', 'Life jacket'), take: true, why: tx('Lo más importante. Bien abrochado, te mantiene a flote.', 'Garrantzitsuena. Ondo lotuta, flotatzen laguntzen dizu.', 'The most important thing. Done up well, it keeps you afloat.') },
  { id: 'shoes', icon: '👟', name: tx('Calzado cerrado', 'Oinetako itxiak', 'Closed shoes'), take: true, why: tx('La cubierta mojada resbala y tiene piezas duras.', 'Bizkar bustia labainkorra da eta pieza gogorrak ditu.', 'A wet deck is slippery and has hard fittings.') },
  { id: 'cream', icon: '🧴', name: tx('Crema solar', 'Eguzkitako krema', 'Sun cream'), take: true, why: tx('El mar refleja el sol: quema por arriba y por abajo.', 'Itsasoak eguzkia islatzen du: goitik eta behetik erretzen du.', 'The sea reflects the sun: it burns from above and from below.') },
  { id: 'cap', icon: '🧢', name: tx('Gorra', 'Bisera', 'Cap'), take: true, why: tx('Protege la cabeza y te deja mirar la vela sin deslumbrarte.', 'Burua babesten du eta bela begiratzen uzten dizu itsutu gabe.', 'It protects your head and lets you look at the sail without glare.') },
  { id: 'water', icon: '💧', name: tx('Agua para beber', 'Edateko ura', 'Drinking water'), take: true, why: tx('El agua de mar no se puede beber: da más sed.', 'Itsasoko ura ezin da edan: egarri gehiago ematen du.', 'You cannot drink sea water: it makes you thirstier.') },
  { id: 'umbrella', icon: '☂️', name: tx('Paraguas', 'Aterkia', 'Umbrella'), take: false, why: tx('El viento se lo lleva. ¡Ya tenemos una vela!', 'Haizeak eramango luke. Badugu bela bat!', 'The wind would take it. We already have a sail!') },
  { id: 'heels', icon: '🛼', name: tx('Patines', 'Patinak', 'Roller skates'), take: false, why: tx('En un barco que se mueve, mejor nada con ruedas.', 'Mugitzen den ontzi batean, hobe gurpilik gabe.', 'On a boat that moves, better nothing with wheels.') },
  { id: 'dryer', icon: '📺', name: tx('Televisor', 'Telebista', 'Television'), take: false, why: tx('No hay enchufe, y las vistas son mejores.', 'Ez dago entxuferik, eta ikuspegia hobea da.', 'There is no socket, and the view is better.') },
];

export const partIds = ['bow', 'stern', 'port', 'starboard', 'mast', 'boom', 'sail', 'sheet', 'rudder', 'board'] as const;
export type PartId = (typeof partIds)[number];
export const parts: Record<PartId, { name: Text; does: Text; ask: Text }> = {
  bow: { name: tx('Proa', 'Branka', 'Bow'), does: tx('La parte de delante. Corta el agua.', 'Aurreko aldea. Ura mozten du.', 'The front. It cuts the water.'), ask: tx('¿Qué parte corta el agua?', 'Zein zatik mozten du ura?', 'Which part cuts the water?') },
  stern: { name: tx('Popa', 'Txopa', 'Stern'), does: tx('La parte de atrás. Ahí va el timón.', 'Atzeko aldea. Hor doa lema.', 'The back. The rudder goes there.'), ask: tx('¿Cuál es la parte de atrás?', 'Zein da atzeko aldea?', 'Which is the back part?') },
  port: { name: tx('Babor', 'Ababor', 'Port'), does: tx('El lado izquierdo mirando a proa. Su color es el rojo.', 'Ezkerreko aldea, brankari begira. Gorria du kolorea.', 'The left side when you face the bow. Its colour is red.'), ask: tx('Mirando a proa, ¿cuál es el lado izquierdo?', 'Brankari begira, zein da ezkerreko aldea?', 'Facing the bow, which is the left side?') },
  starboard: { name: tx('Estribor', 'Istribor', 'Starboard'), does: tx('El lado derecho mirando a proa. Su color es el verde.', 'Eskuineko aldea, brankari begira. Berdea du kolorea.', 'The right side when you face the bow. Its colour is green.'), ask: tx('Mirando a proa, ¿cuál es el lado derecho?', 'Brankari begira, zein da eskuineko aldea?', 'Facing the bow, which is the right side?') },
  mast: { name: tx('Mástil', 'Masta', 'Mast'), does: tx('El palo alto que sujeta la vela. Arriba, una flecha señala el viento.', 'Bela eusten duen makila luzea. Goian, gezi batek haizea erakusten du.', 'The tall pole that holds the sail. At the top, an arrow shows the wind.'), ask: tx('¿Qué sujeta la vela de pie?', 'Zerk eusten dio belari zutik?', 'What holds the sail up?') },
  boom: { name: tx('Botavara', 'Botabara', 'Boom'), does: tx('El palo tumbado bajo la vela. Cruza al virar: ¡agáchate!', 'Belaren azpiko makila etzana. Biratzean alde batetik bestera doa: makurtu!', 'The pole lying under the sail. It swings across in a turn: duck!'), ask: tx('¿Qué palo cruza de lado a lado al girar?', 'Zein makila doa alde batetik bestera biratzean?', 'Which pole swings from side to side in a turn?') },
  sail: { name: tx('Vela', 'Bela', 'Sail'), does: tx('Es el motor: atrapa el viento y empuja el barco.', 'Motorra da: haizea hartu eta ontzia bultzatzen du.', 'It is the engine: it catches the wind and pushes the boat.'), ask: tx('¿Cuál es el motor de este barco?', 'Zein da ontzi honen motorra?', 'What is the engine of this boat?') },
  sheet: { name: tx('Escota', 'Eskota', 'Sheet'), does: tx('El cabo que abre y cierra la vela. Es tu acelerador.', 'Bela ireki eta ixten duen soka. Zure azeleragailua da.', 'The rope that lets the sail in and out. It is your accelerator.'), ask: tx('¿Con qué abres y cierras la vela?', 'Zerekin ireki eta ixten duzu bela?', 'What do you use to open and close the sail?') },
  rudder: { name: tx('Timón y caña', 'Lema eta besoa', 'Rudder and tiller'), does: tx('Mueves la caña y la pala gira el barco hacia el lado contrario.', 'Besoa mugitu eta palak ontzia kontrako aldera biratzen du.', 'You move the tiller and the blade turns the boat the opposite way.'), ask: tx('¿Con qué giras?', 'Zerekin biratzen duzu?', 'What do you steer with?') },
  board: { name: tx('Orza', 'Orza', 'Centreboard'), does: tx('La tabla que baja al agua. Evita que el viento te lleve de lado.', 'Uretara jaisten den ohola. Haizeak alboka ez eramateko da.', 'The board that goes down into the water. It stops you drifting sideways.'), ask: tx('¿Qué evita que el barco se vaya de lado?', 'Zerk eragozten du ontzia alboka joatea?', 'What stops the boat drifting sideways?') },
};
/** Five pieces to point at. With more experience, by what they do instead of by their name. */
export const partsJob = (level: number, r: Rng): { id: PartId; byName: boolean }[] => shuffle(r, [...partIds]).slice(0, 5).map((id, i) => ({ id, byName: level === 0 || (level === 1 && i % 2 === 0) }));

/** The figure-eight knot, one pass at a time. `over` is where the end has to go. */
export const knot: { ask: Text; a: Text; b: Text; right: 0 | 1; say: Text }[] = [
  { ask: tx('Haz un ojo con la punta. ¿Por dónde cruza el cabo?', 'Egin begi bat puntarekin. Nondik gurutzatzen du soka?', 'Make a loop with the end. How does it cross the rope?'), a: tx('Por delante', 'Aurretik', 'In front'), b: tx('Por el ojo', 'Begitik', 'Through the loop'), right: 0, say: tx('Ya tienes el primer ojo.', 'Badaukazu lehen begia.', 'You have the first loop.') },
  { ask: tx('Rodea el cabo largo para hacer el otro lado del ocho.', 'Inguratu soka luzea, zortziaren beste aldea egiteko.', 'Go round the long rope to make the other half of the eight.'), a: tx('Por delante otra vez', 'Berriro aurretik', 'In front again'), b: tx('Por detrás', 'Atzetik', 'Behind'), right: 1, say: tx('Delante, detrás… ¡ya se ve el ocho!', 'Aurretik, atzetik… ikusten da zortzia!', 'In front, behind… you can see the eight!') },
  { ask: tx('Queda la punta suelta. ¿Dónde la metes?', 'Punta aske dago. Non sartzen duzu?', 'The end is still loose. Where does it go?'), a: tx('Por el ojo de arriba', 'Goiko begitik', 'Through the top loop'), b: tx('Alrededor otra vez', 'Berriro inguruan', 'Round again'), right: 0, say: tx('¡Nudo en ocho! Ahora, tira de las dos puntas.', 'Zortzi-korapiloa! Orain, tiratu bi puntetatik.', 'A figure of eight! Now pull both ends.') },
];

// ---- Who gives way ----
export interface Meeting {
  /** Seen from above with the wind coming from the top. Yaw 0 points up and grows to the right, in degrees. */
  boats: { x: number; y: number; yaw: number }[];
  /** The one that keeps clear. */
  gives: 0 | 1;
  rule: Text;
  hint: Text;
}
/** One meeting for each of the three rules, sometimes seen in a mirror. */
export function meetings(r: Rng): Meeting[] {
  const list: Meeting[] = [
    {
      boats: [{ x: 92, y: 142, yaw: 45 }, { x: 228, y: 142, yaw: -45 }],
      // Heading up to the right, the wind comes over the left side: port tack.
      gives: 0,
      rule: tx('Con el viento por babor, cedes. Con el viento por estribor, pasas.', 'Haizea ababorretik: pasatzen utzi. Haizea istriborretik: aurrera.', 'Wind on your port side: give way. Wind on your starboard side: go on.'),
      hint: tx('Mira por qué lado le llega el viento a cada uno. Babor es la izquierda.', 'Begiratu zein aldetatik iristen zaion haizea bakoitzari. Ababor ezkerra da.', 'Look at which side the wind reaches each boat from. Port is the left.'),
    },
    {
      boats: [{ x: 128, y: 92, yaw: 78 }, { x: 146, y: 150, yaw: 62 }],
      gives: 0,
      rule: tx('Con el viento por el mismo lado, cede el de barlovento: el que está más cerca del viento.', 'Haizea alde beretik dutenean, haizealdean dagoenak uzten du pasatzen: haizetik hurbilen dagoenak.', 'With the wind on the same side, the windward boat gives way: the one nearer the wind.'),
      hint: tx('¿A cuál de los dos le llega antes el viento?', 'Zeini iristen zaio lehenago haizea?', 'Which one does the wind reach first?'),
    },
    {
      boats: [{ x: 84, y: 126, yaw: 90 }, { x: 196, y: 122, yaw: 90 }],
      gives: 0,
      rule: tx('El que adelanta se aparta del que va delante.', 'Aurreratzen duena da baztertu behar dena.', 'The boat that overtakes keeps clear of the one in front.'),
      hint: tx('El de delante no tiene ojos en la popa.', 'Aurrekoak ez du begirik txopan.', 'The one in front has no eyes in its stern.'),
    },
  ];
  return list.map((m) => {
    // The mirror changes the side of the wind, so the first rule changes its answer too.
    const flip = r() < 0.5,
      swap = r() < 0.5,
      port = m === list[0];
    let boats = flip ? m.boats.map((b) => ({ ...b, x: 320 - b.x, yaw: -b.yaw })) : m.boats,
      gives: 0 | 1 = flip && port ? 1 : m.gives;
    if (swap) [boats, gives] = [[boats[1], boats[0]], (1 - gives) as 0 | 1];
    return { ...m, boats, gives };
  });
}
/** Wind of the drawings, for the sail of each boat. */
export const paperWind: Wind = { from: 0, knots: 10 };
export const paperYaw = (deg: number) => -deg * rad;
export const praise = (r: Rng) => pick(r, [tx('¡Eso es!', 'Hori da!', 'That’s it!'), tx('¡Muy bien!', 'Oso ondo!', 'Well done!'), tx('¡A todo trapo!', 'Bela guztiekin!', 'Full sail!')]);

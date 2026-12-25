import { recallFirst, shuffle, tx, type Rng, type Text } from './util';

export interface Relic {
  id: string;
  /** Negative years are BCE. Prehistoric dates are rounded. */
  year: number;
  name: Text;
  when: Text;
  fact: Text;
}
const about = (n: string) => tx(`hace unos ${n} años`, `duela ${n} urte inguru`, `about ${n} years ago`);
const bce = (n: number) => tx(`${n} a. C.`, `K.a. ${n}`, `${n} BCE`);
const ce = (n: number) => tx(String(n), String(n), String(n));
export const relics: Relic[] = [
  { id: 'fire', year: -400000, name: tx('Fuego', 'Sua', 'Fire'), when: about('400.000'), fact: tx('El fuego dio calor, luz y comida cocinada.', 'Suak beroa, argia eta janari egosia eman zituen.', 'Fire gave warmth, light and cooked food.') },
  { id: 'ekain', year: -13000, name: tx('Pinturas de Ekain', 'Ekaingo margolanak', 'Ekain cave art'), when: about('15.000'), fact: tx('En la cueva de Ekain, en Gipuzkoa, hay caballos pintados.', 'Gipuzkoako Ekain kobazuloan zaldiak daude margotuta.', 'Horses are painted in Ekain cave, in Gipuzkoa.') },
  { id: 'wheel', year: -3500, name: tx('Rueda', 'Gurpila', 'Wheel'), when: bce(3500), fact: tx('Con la rueda se pudieron mover cargas pesadas.', 'Gurpilari esker zama astunak mugitu ahal izan ziren.', 'The wheel made heavy loads easy to move.') },
  { id: 'pyramid', year: -2560, name: tx('Gran Pirámide', 'Piramide Handia', 'Great Pyramid'), when: bce(2560), fact: tx('Se construyó en Guiza como tumba del faraón Keops.', 'Gizan eraiki zen, Keops faraoiaren hilobi gisa.', 'It was built at Giza as the tomb of King Khufu.') },
  { id: 'colosseum', year: 80, name: tx('Coliseo', 'Koliseoa', 'Colosseum'), when: tx('hacia el año 80', '80. urte inguruan', 'about 80 CE'), fact: tx('Roma lo abrió con cien días de espectáculos.', 'Erromak ehun egunetako ikuskizunekin inauguratu zuen.', 'Rome opened it with a hundred days of games.') },
  { id: 'bilbao', year: 1300, name: tx('Fundación de Bilbao', 'Bilboren sorrera', 'Founding of Bilbao'), when: ce(1300), fact: tx('Bilbao recibió su carta de villa en 1300.', 'Bilbok 1300ean jaso zuen hiri-gutuna.', 'Bilbao received its town charter in 1300.') },
  { id: 'press', year: 1450, name: tx('Imprenta', 'Inprenta', 'Printing press'), when: tx('hacia 1450', '1450 inguruan', 'about 1450'), fact: tx('La imprenta de Gutenberg abarató los libros en Europa.', 'Gutenbergen inprentak liburuak merketu zituen Europan.', 'Gutenberg’s press made books cheaper in Europe.') },
  { id: 'elcano', year: 1522, name: tx('Elcano da la vuelta al mundo', 'Elkanok munduari bira', 'Elcano circles the globe'), when: ce(1522), fact: tx('Elcano, de Getaria, completó la primera vuelta al mundo.', 'Elkanok, getariarrak, osatu zuen munduaren lehen bira.', 'Elcano, from Getaria, completed the first trip around the world.') },
  { id: 'telescope', year: 1609, name: tx('Telescopio de Galileo', 'Galileoren teleskopioa', 'Galileo’s telescope'), when: ce(1609), fact: tx('Galileo vio montañas en la Luna.', 'Galileok mendiak ikusi zituen Ilargian.', 'Galileo saw mountains on the Moon.') },
  { id: 'train', year: 1804, name: tx('Locomotora de vapor', 'Lurrun-lokomotora', 'Steam locomotive'), when: ce(1804), fact: tx('Trevithick hizo rodar la primera sobre raíles.', 'Trevithickek jarri zuen lehena errailen gainean.', 'Trevithick ran the first one on rails.') },
  { id: 'phone', year: 1876, name: tx('Teléfono', 'Telefonoa', 'Telephone'), when: ce(1876), fact: tx('Bell patentó el teléfono en 1876.', 'Bellek 1876an patentatu zuen telefonoa.', 'Bell patented the telephone in 1876.') },
  { id: 'bridge', year: 1893, name: tx('Puente Bizkaia', 'Bizkaia zubia', 'Vizcaya Bridge'), when: ce(1893), fact: tx('Es el puente transbordador más antiguo que sigue en uso.', 'Munduko zubi transbordadore zaharrena da.', 'It is the world’s oldest transporter bridge.') },
  { id: 'plane', year: 1903, name: tx('Avión', 'Hegazkina', 'Aeroplane'), when: ce(1903), fact: tx('El primer vuelo de los Wright duró 12 segundos.', 'Wright anaien lehen hegaldiak 12 segundo iraun zuen.', 'The Wrights’ first flight lasted 12 seconds.') },
  { id: 'penicillin', year: 1928, name: tx('Penicilina', 'Penizilina', 'Penicillin'), when: ce(1928), fact: tx('Fleming la descubrió en una placa con moho.', 'Flemingek lizundutako plaka batean aurkitu zuen.', 'Fleming found it on a mouldy dish.') },
  { id: 'moon', year: 1969, name: tx('Llegada a la Luna', 'Ilargira iristea', 'Moon landing'), when: ce(1969), fact: tx('El Apolo 11 llevó a las primeras personas a la Luna.', 'Apollo 11k eraman zituen lehen pertsonak Ilargira.', 'Apollo 11 took the first people to the Moon.') },
  { id: 'web', year: 1989, name: tx('La Web', 'Weba', 'The Web'), when: ce(1989), fact: tx('Tim Berners-Lee la propuso en el CERN.', 'Tim Berners-Leek CERNen proposatu zuen.', 'Tim Berners-Lee proposed it at CERN.') },
  { id: 'guggenheim', year: 1997, name: tx('Guggenheim Bilbao', 'Guggenheim Bilbao', 'Guggenheim Bilbao'), when: ce(1997), fact: tx('Está cubierto de finas placas de titanio.', 'Titaniozko xafla mehez estalita dago.', 'It is covered in thin titanium panels.') },
];
/** Easy sets are far apart in time. Hard ones sit close together. */
const pools = [
  ['fire', 'ekain', 'wheel', 'pyramid', 'colosseum', 'press', 'train', 'moon', 'web'],
  ['wheel', 'pyramid', 'colosseum', 'bilbao', 'press', 'elcano', 'train', 'plane', 'moon', 'web'],
  ['bilbao', 'press', 'elcano', 'telescope', 'train', 'phone', 'bridge', 'plane', 'penicillin', 'moon', 'web', 'guggenheim'],
];
export const historiaSize = (level: number) => (level ? 5 : 4);
export function historiaRounds(level: number, misses: string[], r: Rng, n = 3) {
  const pool = pools[level].map((id) => relics.find((x) => x.id === id)!);
  return Array.from({ length: n }, (_, i) => {
    const set = recallFirst(r, pool, (x) => x.id, i ? [] : misses, historiaSize(level));
    // Never hand the pieces out already sorted.
    let order = shuffle(r, set);
    while (inOrder(order)) order = shuffle(r, set);
    return order;
  });
}
export const inOrder = (list: Relic[]) => list.every((x, i) => !i || list[i - 1].year < x.year);

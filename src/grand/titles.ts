import { tx, type Text } from './logic/util';
import type { GrandId } from './progress';

/** Kept apart from the games so the menus do not load them. */
export const titles: Record<GrandId, Text> = {
  ku: tx('Islas de números', 'Zenbakien uharteak', 'Number Isles'),
  doinu: tx('El piano gigante', 'Piano erraldoia', 'The Giant Piano'),
  bira: tx('Órdenes en el claro', 'Soilguneko aginduak', 'Orders in the Glade'),
  zientzia: tx('Enciende el circuito', 'Piztu zirkuitua', 'Light the Circuit'),
  natura: tx('La red de la vida', 'Bizitzaren sarea', 'The Web of Life'),
  historia: tx('El puente del tiempo', 'Denboraren zubia', 'The Bridge of Time'),
  arte: tx('Pinta con los pies', 'Margotu oinekin', 'Paint with Your Feet'),
  english: tx('Pip says', 'Pip says', 'Pip says'),
  french: tx('Colette a dit', 'Colette a dit', 'Colette a dit'),
  artistak: tx('¿Quién lo pintó?', 'Nork margotu du?', 'Who Painted It?'),
  egipto: tx('Viaje a Egipto', 'Egiptora bidaia', 'Journey to Egypt'),
  makinak: tx('Ciudad de las máquinas', 'Makinen hiria', 'City of Machines'),
  bizia: tx('El jardín de la vida', 'Bizitzaren lorategia', 'The Garden of Life'),
  jauzi_ku: tx('Cálculo a saltos', 'Kalkulua jauzika', 'Leap and Count'),
  jauzi_doinu: tx('Oído saltarín', 'Belarri jauzilaria', 'Leaping Ears'),
  jauzi_bira: tx('Palabras sobre nubes', 'Hitzak hodei gainean', 'Words on Clouds'),
  jauzi_zientzia: tx('Salto espacial', 'Espazioko jauzia', 'Space Leap'),
  jauzi_natura: tx('Saltos en el bosque', 'Basoko jauziak', 'Forest Leaps'),
  jauzi_historia: tx('Saltos en el tiempo', 'Denboran jauzika', 'Time Leaps'),
  jauzi_arte: tx('Saltos de color', 'Kolore-jauziak', 'Colour Leaps'),
  jauzi_english: tx('Harbour Hop', 'Harbour Hop', 'Harbour Hop'),
  jauzi_french: tx('Saute, Colette !', 'Saute, Colette !', 'Saute, Colette !'),
};
export const postTitle = tx('Correo del valle', 'Haraneko posta', 'Valley Post');
/** Games that are only for fun. */
export const funTitles = {
  blokeak: tx('Bloques del caserío', 'Baserriko blokeak', 'Farmhouse Blocks'),
  zerura: tx('Kimu al cielo', 'Kimu zerura', 'Kimu to the Sky'),
  pilota: tx('Frontón rompemuros', 'Pilotaleku apurtzailea', 'Fronton Breaker'),
  rallya: tx('Rally del valle', 'Haraneko rallya', 'Valley Rally'),
};

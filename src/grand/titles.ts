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
};
export const postTitle = tx('Correo del valle', 'Haraneko posta', 'Valley Post');

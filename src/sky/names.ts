import type { AppLanguage } from '../types/world';
import type { Course, Isle } from './plan';

type T = Record<AppLanguage, string>;
const n = (es: string, eu: string, en: string): T => ({ es, eu, en });
export const isleNames: Record<Isle['id'], T> = {
  ku: n('Isla de las formas', 'Formen uhartea', 'Isle of Shapes'),
  doinu: n('Isla del sonido', 'Soinuaren uhartea', 'Isle of Sound'),
  bira: n('Isla de las palabras', 'Hitzen uhartea', 'Isle of Words'),
  zientzia: n('Isla del cosmos', 'Kosmosaren uhartea', 'Isle of the Cosmos'),
  natura: n('Isla de la vida', 'Bizitzaren uhartea', 'Isle of Life'),
  historia: n('Isla del tiempo', 'Denboraren uhartea', 'Isle of Time'),
  arte: n('Isla de la luz', 'Argiaren uhartea', 'Isle of Light'),
  english: n('Isla del viajero', 'Bidaiariaren uhartea', 'Traveller’s Isle'),
  habia: n('El nido', 'Habia', 'The Nest'),
};
export const courseNames: Record<Course['id'], T> = {
  posta: n('Correo del río', 'Ibaiko posta', 'River mail'),
  soros: n('Rescate en la sierra', 'Mendiko erreskatea', 'Mountain rescue'),
  haizea: n('Vuelta del viento', 'Haizearen itzulia', 'Wind Circuit'),
  hodeiak: n('Ruta de las nubes', 'Hodeien bidea', 'Cloud Route'),
  herensuge: n('Vuelo del dragón', 'Herensugearen hegaldia', 'Dragon Flight'),
};

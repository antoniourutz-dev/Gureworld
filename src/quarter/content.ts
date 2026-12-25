import type { Exhibit } from '../saber/types';
import { ages } from './logic/historia';
import { workshopNames } from './logic/ku';
import { compost } from './logic/natura';
import { cards, instrumentIds } from './music/pieces';
import { wordsHall } from './logic/french';
import { energy } from './logic/zientzia';
import { tx, type Text } from '../grand/logic/util';
import { quarterNames, type QuarterId } from './plan';

/** Quarters whose stands are machines with dials. Progress is saved as `<key>.<exhibit>`. */
export const machinesOf: Partial<Record<QuarterId, { key: string; list: Exhibit[] }>> = {
  zientzia: { key: 'energia', list: energy },
  historia: { key: 'aroak', list: ages },
  french: { key: 'mots', list: wordsHall },
};
/** The heap of the gardens is a machine too. */
export const heapAt = 12;
export const shedAt = 13;
export function exhibitAt(id: QuarterId, i: number): { key: string; e: Exhibit } | null {
  if (id === 'natura') return i === heapAt ? { key: 'baratza.konposta', e: compost } : null;
  const m = machinesOf[id];
  return m?.list[i] ? { key: `${m.key}.${m.list[i].id}`, e: m.list[i] } : null;
}
export const stageAt = 10;
const stageName = tx('El escenario', 'Oholtza', 'The stage');
const plot = tx('Cuidar esta huerta', 'Zaindu baratze hau', 'Look after this bed'),
  shed = tx('La cocina de la huerta', 'Baratzeko sukaldea', 'The garden kitchen');
export const standName = (id: QuarterId, i: number): Text => exhibitAt(id, i)?.e.name ?? (id === 'doinu' ? (i === stageAt ? stageName : cards[instrumentIds[i]].name) : id === 'natura' ? (i === shedAt ? shed : plot) : id === 'ku' ? workshopNames[i] : quarterNames[id]);

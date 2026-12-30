import { useMemo } from 'react';
import { jauziWorlds } from '../grand/logic/jauzi';
import { tx, type Text } from '../grand/logic/util';
import type { SavedGameState } from '../types/world';
import { at, over, told } from '../viaje/progress';
import { tales } from '../viaje/tales';
import { airfield, places } from '../world/villagePlan';
import { steps } from './chapter1';
import { lampNames } from './lamps';
import { dim, levelOf, today } from './progress';

export interface Goal {
  key: string;
  text: Text;
  at?: [number, number];
  open?: 'story' | 'lamps';
}
export const fountainFront: [number, number] = [0, 6.4];
/** What comes next for this pupil: the story, what is about to be forgotten, or something new. */
export function goalOf(p: SavedGameState['pedagogical'], scene: string, day: number): Goal | null {
  const a = p.aventura;
  if (a.mode !== 'story' || !a.grade) return null;
  if (a.chapter === 0) {
    const s = steps[Math.min(a.step, steps.length - 1)];
    return { key: s.id, text: s.goal, at: s.at, open: 'story' };
  }
  const due = dim(a, day);
  if (due.length)
    return {
      key: 'dim',
      text: due.length === 1 ? tx('Una luz se apaga: despiértala', 'Argi bat itzaltzen ari da: esnatu', 'One light is fading: wake it') : tx(`${due.length} luces se apagan: despiértalas`, `${due.length} argi itzaltzen ari dira: esnatu`, `${due.length} lights are fading: wake them`),
      at: fountainFront,
      open: 'lamps',
    };
  if (!over(p.viaje))
    return {
      key: 'haizealde',
      text: p.viaje.step ? tx('Sigue el viaje a Haizealde', 'Jarraitu Haizealderako bidaia', 'Carry on with the trip to Haizealde') : tx('Una niebla ha borrado los nombres de Haizealde: ve al avión', 'Laino batek Haizealdeko izenak ezabatu ditu: joan hegazkinera', 'A fog has wiped out the names of Haizealde: go to the plane'),
      at: [airfield.x + 6.5, airfield.z + 6],
    };
  // Between lights, the two adventures of Haizealde that go by sea and by air.
  for (const t of ['whale', 'summit'] as const)
    if (at(p.viaje, t) > 0 && !told(p.viaje, t))
      return { key: 'tale-' + t, text: tx(`Sigue «${tales[t].title.es}»`, `Jarraitu «${tales[t].title.eu}»`, `Carry on with “${tales[t].title.en}”`), at: [airfield.x + 6.5, airfield.z + 6] };
  // The next new light: the subject that is lowest, in the order of the valley.
  const fresh = jauziWorlds.filter((id) => !a.lamps[id]).sort((x, y) => levelOf(a, x) - levelOf(a, y))[0];
  if (fresh) {
    const n = lampNames[fresh];
    if (scene === fresh) return { key: 'in-' + fresh, text: tx('Gana una estrella aquí y se encenderá su luz', 'Irabazi izar bat hemen eta bere argia piztuko da', 'Win a star here and its light will shine') };
    const [x, , z] = places[fresh].door;
    return { key: 'new-' + fresh, text: tx(`Enciende una luz nueva: ${n.es}`, `Piztu argi berri bat: ${n.eu}`, `Light a new lantern: ${n.en}`), at: [x, z] };
  }
  return { key: 'all', text: tx('Todas tus luces brillan. Explora a tu aire', 'Zure argi guztiak piztuta. Esploratu nahi bezala', 'All your lights shine. Explore as you like') };
}
export const useTexts = (p: SavedGameState['pedagogical'], scene: string) => useMemo(() => goalOf(p, scene, today()), [p.aventura, scene]);

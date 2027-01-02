import { faces } from '../denbora/faces';
import type { Look } from '../world/HeroBody';
import type { GelaId } from './plan';

/** Who waits in each house. Pip and Colette have bodies of their own. */
export const hosts: Record<GelaId, { name: string; look?: Look; tall: number }> = {
  ku: { name: 'Ada', look: faces.ada, tall: 1.05 },
  zientzia: { name: 'Marie', look: faces.curie, tall: 1.04 },
  bira: { name: 'Bizenta', tall: 1.0, look: { gender: 'chica', hairStyle: 'bun', hairColor: '#4a3426', jacketColor: '#2f6a4a', scarfColor: '#f4ecd8', cut: 'gown', eyeColor: '#4a3524', trim: '#f4ecd8', sole: '#2b201a', headScale: 1.18 } },
  french: { name: 'Colette', tall: 1 },
  english: { name: 'Pip', tall: 1 },
};

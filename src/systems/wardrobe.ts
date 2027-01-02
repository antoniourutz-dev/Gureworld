import { passed, starSum, type Grand, type GrandId } from '../grand/progress';
import { titles } from '../grand/titles';
import type { AppLanguage, AvatarCustomization } from '../types/world';
import { translator } from '../valley/puzzles';

type T = Record<AppLanguage, string>;
const n = (es: string, eu: string, en: string): T => ({ es, eu, en });
export interface Prize {
  id: string;
  name: T;
  /** Either a number of trainings, or three stars in one big game. */
  need: number | GrandId;
  wear: Partial<AvatarCustomization>;
}
/** Hair and accessories cannot be bought. Each one is the souvenir of something learnt. */
export const prizes: Prize[] = [
  { id: 'hair_bun', name: n('Moño', 'Motoa', 'Bun'), need: 1, wear: { hairStyle: 'bun' } },
  { id: 'hair_pigtails', name: n('Dos coletas', 'Bi mototx', 'Pigtails'), need: 3, wear: { hairStyle: 'pigtails' } },
  { id: 'hair_spiky', name: n('Pelo de punta', 'Ile zutena', 'Spiky hair'), need: 5, wear: { hairStyle: 'spiky' } },
  { id: 'hair_afro', name: n('Afro', 'Afroa', 'Afro'), need: 8, wear: { hairStyle: 'afro' } },
  { id: 'hair_crest', name: n('Cresta', 'Gandorra', 'Crest'), need: 12, wear: { hairStyle: 'crest' } },
  { id: 'hair_topcurls', name: n('Rizos arriba', 'Kizkurrak goian', 'Curly top'), need: 2, wear: { hairStyle: 'topcurls' } },
  { id: 'hair_surfer', name: n('Melena surfera', 'Surflari-ilea', 'Surfer hair'), need: 4, wear: { hairStyle: 'surfer' } },
  { id: 'hair_sidebraid', name: n('Trenza de lado', 'Alboko txirikorda', 'Side braid'), need: 4, wear: { hairStyle: 'sidebraid' } },
  { id: 'hair_samurai', name: n('Moño samurái', 'Samurai-motoa', 'Samurai knot'), need: 6, wear: { hairStyle: 'samurai' } },
  { id: 'hair_halfup', name: n('Semirrecogido', 'Erdi bildua', 'Half up'), need: 7, wear: { hairStyle: 'halfup' } },
  { id: 'hair_mullet', name: n('Corto delante, largo detrás', 'Motz aurrean, luze atzean', 'Mullet'), need: 9, wear: { hairStyle: 'mullet' } },
  { id: 'hair_dreads', name: n('Rastas', 'Rastak', 'Locs'), need: 10, wear: { hairStyle: 'dreads' } },
  { id: 'glasses', name: n('Gafas de pensar', 'Pentsatzeko betaurrekoak', 'Thinking glasses'), need: 'ku', wear: { extra: 'glasses' } },
  { id: 'headset', name: n('Notas flotantes', 'Nota flotagarriak', 'Floating notes'), need: 'doinu', wear: { extra: 'notes' } },
  { id: 'badge', name: n('Eguzkilore', 'Eguzkilorea', 'Eguzkilore flower'), need: 'bira', wear: { extra: 'eguzkilore' } },
  { id: 'goggles', name: n('Gafas de laboratorio', 'Laborategiko betaurrekoak', 'Lab goggles'), need: 'zientzia', wear: { extra: 'goggles', hat: 'none' } },
  { id: 'flower', name: n('Corona de flores', 'Lore-koroa', 'Flower crown'), need: 'natura', wear: { extra: 'flowers', hat: 'none' } },
  { id: 'cape', name: n('Capa de viajera del tiempo', 'Denboran bidaiatzeko kapa', 'Time traveller’s cape'), need: 'historia', wear: { extra: 'cape' } },
  { id: 'brush', name: n('Pinceles a la espalda', 'Pintzelak bizkarrean', 'Brushes on your back'), need: 'arte', wear: { extra: 'brushes' } },
  { id: 'medal', name: n('Medalla de museo', 'Museoko domina', 'Museum medal'), need: 'artistak', wear: { extra: 'medal' } },
  { id: 'sailor', name: n('Pañuelo marinero', 'Marinel-zapia', 'Sailor collar'), need: 'english', wear: { extra: 'sailor' } },
  { id: 'nemes', name: n('Tocado de faraón', 'Faraoiaren burukoa', 'Pharaoh’s headdress'), need: 'egipto', wear: { extra: 'nemes', hat: 'none' } },
  { id: 'antenna', name: n('Antenas de robot', 'Robot-antenak', 'Robot antennae'), need: 'makinak', wear: { extra: 'antenna', hat: 'none' } },
  { id: 'wings', name: n('Alas de mariposa', 'Tximeleta-hegoak', 'Butterfly wings'), need: 'bizia', wear: { extra: 'wings' } },
];
export const owned = (g: Grand, p: Prize) => (typeof p.need === 'number' ? passed(g) >= p.need : starSum(g, p.need) >= 3);
export function howTo(p: Prize, lang: AppLanguage) {
  const t = translator(lang);
  if (typeof p.need === 'number') return t(`Supera ${p.need} ${p.need === 1 ? 'formación' : 'formaciones'}`, `Gainditu ${p.need} prestakuntza`, `Pass ${p.need} ${p.need === 1 ? 'training' : 'trainings'}`);
  const name = titles[p.need][lang];
  return t(`3 estrellas en «${name}»`, `3 izar «${name}» jokoan`, `3 stars in “${name}”`);
}
/** Newly earned between two moments, to celebrate them once. */
export const earned = (before: Grand, after: Grand) => prizes.filter((p) => owned(after, p) && !owned(before, p));
/** Souvenirs that take the place of a hat. */
export const onHead: (string | undefined)[] = prizes.filter((p) => p.wear.hat).map((p) => p.wear.extra);

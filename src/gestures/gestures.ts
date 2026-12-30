import type { Act } from '../figure/rig';
import { tx, type Text } from '../grand/logic/util';
import type { SavedGameState } from '../types/world';

/** Everything said with a gesture exists in the four languages of the game. */
export const tongues = ['eu', 'en', 'fr', 'es'] as const;
export type Tongue = (typeof tongues)[number];
export const tongueNames: Record<Tongue, string> = { eu: 'Euskara', en: 'English', fr: 'Français', es: 'Español' };
export const voices: Record<Tongue, string> = { eu: 'eu-ES', en: 'en-GB', fr: 'fr-FR', es: 'es-ES' };
type Said = Record<Tongue, string>;
const four = (eu: string, en: string, fr: string, es: string): Said => ({ eu, en, fr, es });
export interface Gesture {
  id: string;
  act: Act;
  secs: number;
  face: string;
  name: Text;
  say: Said;
  /** What a neighbour does and says back. */
  back: Act;
  reply: Said;
}
export const gestures: Gesture[] = [
  { id: 'wave', act: 'wave', secs: 2.2, face: '👋', name: tx('Saludar', 'Agurtu', 'Wave'), say: four('Kaixo!', 'Hello!', 'Salut !', '¡Hola!'), back: 'wave', reply: four('Zer moduz?', 'How are you?', 'Ça va ?', '¿Qué tal?') },
  { id: 'thumb', act: 'thumb', secs: 2.2, face: '👍', name: tx('¡Bien!', 'Ondo!', 'Thumbs up'), say: four('Oso ondo!', 'Very good!', 'Très bien !', '¡Muy bien!'), back: 'thumb', reply: four('Primeran!', 'Perfect!', 'Parfait !', '¡Perfecto!') },
  { id: 'clap', act: 'clap', secs: 2.6, face: '👏', name: tx('Aplaudir', 'Txalotu', 'Clap'), say: four('Zorionak!', 'Congratulations!', 'Félicitations !', '¡Felicidades!'), back: 'bow', reply: four('Mila esker!', 'Thanks a lot!', 'Merci beaucoup !', '¡Muchas gracias!') },
  { id: 'laugh', act: 'laugh', secs: 2.6, face: '😄', name: tx('Reír', 'Barre egin', 'Laugh'), say: four('Zein barregarria!', 'How funny!', "C'est drôle !", '¡Qué gracioso!'), back: 'laugh', reply: four('Bai, asko!', 'Yes, very!', 'Oui, très !', '¡Sí, mucho!') },
  { id: 'dance', act: 'dance', secs: 6, face: '🕺', name: tx('Bailar', 'Dantzatu', 'Dance'), say: four('Dantzatuko dugu?', 'Shall we dance?', 'On danse ?', '¿Bailamos?'), back: 'dance', reply: four('Goazen!', "Let's go!", 'Allons-y !', '¡Vamos!') },
  { id: 'aurresku', act: 'aurresku', secs: 6, face: '🎗️', name: tx('Aurresku', 'Aurreskua', 'Aurresku'), say: four('Zure omenez!', 'In your honour!', 'En ton honneur !', '¡En tu honor!'), back: 'clap', reply: four('Zein ederra!', 'How beautiful!', "Que c'est beau !", '¡Qué bonito!') },
  { id: 'bow', act: 'bow', secs: 2.4, face: '🙇', name: tx('Dar las gracias', 'Eskerrak eman', 'Say thanks'), say: four('Eskerrik asko!', 'Thank you!', 'Merci !', '¡Gracias!'), back: 'nod', reply: four('Ez horregatik!', "You're welcome!", 'De rien !', '¡De nada!') },
  { id: 'shrug', act: 'shrug', secs: 2.2, face: '🤷', name: tx('No lo sé', 'Ez dakit', 'Shrug'), say: four('Ez dakit!', "I don't know!", 'Je ne sais pas !', '¡No lo sé!'), back: 'shrug', reply: four('Nik ere ez!', 'Me neither!', 'Moi non plus !', '¡Yo tampoco!') },
];
export const gestureOf = (id: string) => gestures.find((g) => g.id === id) ?? gestures[0];
export const phraseKey = (id: string, t: Tongue) => id + '.' + t;
export const phraseKeys = gestures.flatMap((g) => tongues.map((t) => phraseKey(g.id, t)));

type P = SavedGameState['pedagogical'];
/** A phrase used for the first time counts. The whole set of a gesture brings coins. */
export function speak(p: P, id: string, t: Tongue) {
  const key = phraseKey(id, t),
    said = p.aventura.said;
  if (said.includes(key) || !phraseKeys.includes(key)) return { fresh: false, set: false, next: p };
  const now = [...said, key],
    set = tongues.every((x) => now.includes(phraseKey(id, x)));
  return { fresh: true, set, next: { ...p, totalPoints: p.totalPoints + 3, coins: p.coins + (set ? 6 : 0), aventura: { ...p.aventura, said: now } } };
}

import type { AppLanguage, AvatarCustomization, HeroId, SavedGameState } from '../types/world';

export interface Hero {
  id: HeroId;
  /** Used when the player leaves the name box empty. */
  name: string;
  look: Record<AppLanguage, string>;
  avatar: Pick<
    AvatarCustomization,
    'gender' | 'hairStyle' | 'hairColor' | 'eyeColor' | 'height' | 'headScale' | 'skinColor' | 'cut' | 'jacketColor' | 'scarfColor'
  >;
}

export const heroes: Hero[] = [
  {
    id: 'rubia',
    name: 'Nahia',
    look: {
      es: 'Pelo largo y rubio, ojos azules',
      eu: 'Ile luze eta horia, begi urdinak',
      en: 'Long blonde hair, blue eyes',
    },
    avatar: {
      gender: 'chica',
      hairStyle: 'long',
      hairColor: '#e9b949',
      eyeColor: '#2f8fe0',
      height: 1,
      jacketColor: '#12908c',
      scarfColor: '#ff7d9c',
    },
  },
  {
    id: 'peque',
    name: 'June',
    look: {
      es: 'Media melena castaña, ojos marrones',
      eu: 'Ile ertain gaztaina, begi marroiak',
      en: 'Chestnut bob, brown eyes',
    },
    avatar: {
      gender: 'chica',
      hairStyle: 'bob',
      hairColor: '#7a4526',
      eyeColor: '#8a4f24',
      height: 0.84,
      jacketColor: '#e8952b',
      scarfColor: '#37a6d8',
    },
  },
  {
    id: 'morena',
    name: 'Izar',
    look: {
      es: 'Pelo largo y negro, ojos castaño oscuro',
      eu: 'Ile luze eta beltza, begi gaztain ilunak',
      en: 'Long black hair, dark brown eyes',
    },
    avatar: {
      gender: 'chica',
      hairStyle: 'long_fringe',
      hairColor: '#191a22',
      eyeColor: '#4b2a18',
      height: 1,
      jacketColor: '#7446b8',
      scarfColor: '#ffc83d',
    },
  },
  {
    id: 'rubio',
    name: 'Unax',
    look: {
      es: 'Pelo corto y rubio, ojos azules',
      eu: 'Ile motz eta horia, begi urdinak',
      en: 'Short blond hair, blue eyes',
    },
    avatar: {
      gender: 'chico',
      hairStyle: 'short',
      hairColor: '#e3b04b',
      eyeColor: '#2f8fe0',
      height: 1,
      jacketColor: '#2865b5',
      scarfColor: '#f0702f',
    },
  },
  {
    id: 'irati',
    name: 'Irati',
    look: {
      es: 'Alta, coleta pelirroja, ojos verdes',
      eu: 'Altua, motots gorrixka, begi berdeak',
      en: 'Tall, red ponytail, green eyes',
    },
    avatar: {
      gender: 'chica',
      hairStyle: 'ponytail',
      hairColor: '#9a4020',
      eyeColor: '#3c9460',
      height: 1.25,
      headScale: 1,
      cut: 'jacket',
      jacketColor: '#c2403c',
      scarfColor: '#f4dfb4',
    },
  },
  {
    id: 'oihan',
    name: 'Oihan',
    look: {
      es: 'Alto, pelo oscuro y rizado, ojos marrones',
      eu: 'Altua, ile ilun eta kizkurra, begi marroiak',
      en: 'Tall, dark curly hair, brown eyes',
    },
    avatar: {
      gender: 'chico',
      hairStyle: 'curly',
      hairColor: '#2b1d17',
      eyeColor: '#6a3f22',
      height: 1.32,
      headScale: 0.98,
      cut: 'jacket',
      skinColor: '#e6b692',
      jacketColor: '#3d7f50',
      scarfColor: '#f2b531',
    },
  },
];

export const nameLimit = 14;
export const heroById = (id?: string) => heroes.find((h) => h.id === id);

/** Keep letters, digits, spaces, hyphens and apostrophes in any alphabet. */
export function cleanName(raw: unknown) {
  if (typeof raw !== 'string') return '';
  return [...raw.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} '’-]/gu, '').replace(/\s+/g, ' ')]
    .slice(0, nameLimit)
    .join('')
    .trim();
}

/** Changing hero keeps progress and everything bought or earned: hat, backpack and board. */
export function chooseHero(state: SavedGameState, id: HeroId, name: string): SavedGameState {
  const hero = heroById(id)!;
  const same = state.narrative.heroId === id;
  return {
    ...state,
    narrative: {
      ...state.narrative,
      heroId: id,
      playerName: cleanName(name) || hero.name,
      avatar: same ? state.narrative.avatar : { ...state.narrative.avatar, headScale: undefined, skinColor: undefined, cut: undefined, ...hero.avatar },
    },
  };
}

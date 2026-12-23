import type {
  AppLanguage,
  BiomeToyId,
  DailyAdventureState,
  DailyGoalEventKind,
  DistrictId,
  SavedGameState,
} from '../types/world';

export interface DailyAdventureGoal {
  id: string;
  slot: 0 | 1 | 2;
  eventKinds: DailyGoalEventKind[];
  title: string;
  description: string;
  ctaLabel: string;
  accentColor: string;
  rewardXp: number;
  rewardCoins: number;
  /** Quick jump target so students can jump straight into the activity in 1 click */
  quickAction:
    | { kind: 'travel'; districtId: DistrictId }
    | { kind: 'open_korrika' }
    | { kind: 'open_postals' }
    | { kind: 'open_blitz' }
    | { kind: 'open_stories' };
}

interface GoalBlueprint {
  id: string;
  slot: 0 | 1 | 2;
  eventKinds: DailyGoalEventKind[];
  accentColor: string;
  rewardXp: number;
  rewardCoins: number;
  quickAction: DailyAdventureGoal['quickAction'];
  copy: Record<AppLanguage, { title: string; description: string; ctaLabel: string }>;
}

const SLOT_0_LEARNING: GoalBlueprint[] = [
  {
    id: 'daily_blitz_sprint',
    slot: 0,
    eventKinds: ['blitz', 'study'],
    accentColor: '#f59e0b',
    rewardXp: 35,
    rewardCoins: 20,
    quickAction: { kind: 'open_blitz' },
    copy: {
      es: {
        title: 'Chispa del Saber',
        description: 'Supera un Reto Relámpago Diario o completa cualquier reto de academia.',
        ctaLabel: 'Jugar Blitz',
      },
      eu: {
        title: 'Jakintzaren Txinparta',
        description: 'Gainditu Eguneroko Tximista Erronka edo osatu edozein akademiako erronka.',
        ctaLabel: 'Jokatu Blitz',
      },
      en: {
        title: 'Spark of Knowledge',
        description: 'Complete a Daily Study Blitz or finish any academy challenge.',
        ctaLabel: 'Play Blitz',
      },
    },
  },
  {
    id: 'daily_academy_quest',
    slot: 0,
    eventKinds: ['study', 'blitz'],
    accentColor: '#38bdf8',
    rewardXp: 35,
    rewardCoins: 20,
    quickAction: { kind: 'travel', districtId: 'ku' },
    copy: {
      es: {
        title: 'Aventura en una Academia',
        description: 'Completa una actividad, laboratorio o minijuego en cualquier mundo del valle.',
        ctaLabel: 'Ir a Ku',
      },
      eu: {
        title: 'Abentura Akademia batean',
        description: 'Osatu jarduera, laborategi edo minijoko bat haraneko edozein mundutan.',
        ctaLabel: 'Joan Ku-ra',
      },
      en: {
        title: 'Academy Quest',
        description: 'Finish an activity, lab, or mini-game in any valley world.',
        ctaLabel: 'Visit Ku',
      },
    },
  },
  {
    id: 'daily_chronicle_reader',
    slot: 0,
    eventKinds: ['story', 'study'],
    accentColor: '#fb7185',
    rewardXp: 35,
    rewardCoins: 20,
    quickAction: { kind: 'open_stories' },
    copy: {
      es: {
        title: 'Lector de Crónicas Vascas',
        description: 'Lee una crónica interactiva del Valle o completa un taller de aprendizaje.',
        ctaLabel: 'Abrir Crónicas',
      },
      eu: {
        title: 'Euskal Kroniken Irakurlea',
        description: 'Irakurri Haraneko kronika interaktibo bat edo osatu ikasketa tailer bat.',
        ctaLabel: 'Ireki Kronikak',
      },
      en: {
        title: 'Valley Story Reader',
        description: 'Read an interactive Basque chronicle or complete a learning challenge.',
        ctaLabel: 'Open Stories',
      },
    },
  },
];

const SLOT_1_PLAY_CREATE: GoalBlueprint[] = [
  {
    id: 'daily_korrika_run',
    slot: 1,
    eventKinds: ['korrika'],
    accentColor: '#06b6d4',
    rewardXp: 40,
    rewardCoins: 25,
    quickAction: { kind: 'open_korrika' },
    copy: {
      es: {
        title: 'Carrera en Korrika World 3D',
        description: 'Corre con tu guardián favorito en la cabina central del Mundo Arcade.',
        ctaLabel: 'Correr Korrika',
      },
      eu: {
        title: 'Korrika World 3D Lasterketa',
        description: 'Egin lasterketa zure zaindari gogokoenarekin Arcade Munduko kabina nagusian.',
        ctaLabel: 'Korrika egin',
      },
      en: {
        title: 'Korrika World 3D Run',
        description: 'Sprint with your favorite guardian at the central Arcade World pod.',
        ctaLabel: 'Play Korrika',
      },
    },
  },
  {
    id: 'daily_postal_creation',
    slot: 1,
    eventKinds: ['postal'],
    accentColor: '#f43f5e',
    rewardXp: 40,
    rewardCoins: 25,
    quickAction: { kind: 'open_postals' },
    copy: {
      es: {
        title: 'Postal Mágica del Valle',
        description: 'Diseña, guarda o exporta una postal creativa en el Taller de Postales.',
        ctaLabel: 'Crear Postal',
      },
      eu: {
        title: 'Haraneko Postal Magikoa',
        description: 'Diseinatu, gorde edo esportatu postal sortzaile bat Postalen Tailerrean.',
        ctaLabel: 'Sortu Postala',
      },
      en: {
        title: 'Magic Valley Postcard',
        description: 'Design, save, or export a creative postcard in the Postcard Studio.',
        ctaLabel: 'Open Studio',
      },
    },
  },
];

const SLOT_2_LIVING_WORLD: GoalBlueprint[] = [
  {
    id: 'daily_ku_fractions_toy',
    slot: 2,
    eventKinds: ['toy', 'explore'],
    accentColor: '#60a5fa',
    rewardXp: 40,
    rewardCoins: 25,
    quickAction: { kind: 'travel', districtId: 'ku' },
    copy: {
      es: {
        title: 'Juguete 3D · Puente de Fracciones',
        description: 'Activa un juguete 3D en un bioma (como las piedras de fracciones en Ku) o recoge un tesoro.',
        ctaLabel: 'Ir a Mundo Ku',
      },
      eu: {
        title: '3D Jostailua · Zatiki Zubia',
        description: 'Aktibatu 3D jostailu bat bioma batean (Ku-ko zatiki harriak, adibidez) edo bildu altxor bat.',
        ctaLabel: 'Joan Ku Mundura',
      },
      en: {
        title: '3D Toy · Fraction Stones',
        description: 'Trigger a 3D biome toy (like Ku’s Fraction Stones) or discover a valley treasure.',
        ctaLabel: 'Visit Ku World',
      },
    },
  },
  {
    id: 'daily_natura_wind_toy',
    slot: 2,
    eventKinds: ['toy', 'explore'],
    accentColor: '#10b981',
    rewardXp: 40,
    rewardCoins: 25,
    quickAction: { kind: 'travel', districtId: 'natura' },
    copy: {
      es: {
        title: 'Juguete 3D · Vientos de Natura',
        description: 'Vuela en las corrientes térmicas de Natura o explora un secreto 3D del valle.',
        ctaLabel: 'Ir a Natura',
      },
      eu: {
        title: '3D Jostailua · Naturako Haizeak',
        description: 'Hegan egin Naturako haize-korronteetan edo esploratu haraneko 3D sekretu bat.',
        ctaLabel: 'Joan Naturara',
      },
      en: {
        title: '3D Toy · Natura Updrafts',
        description: 'Soar on Natura’s thermal wind spirals or uncover a 3D valley secret.',
        ctaLabel: 'Visit Natura',
      },
    },
  },
  {
    id: 'daily_zientzia_stars_toy',
    slot: 2,
    eventKinds: ['toy', 'explore'],
    accentColor: '#22d3ee',
    rewardXp: 40,
    rewardCoins: 25,
    quickAction: { kind: 'travel', districtId: 'zientzia_gunea' },
    copy: {
      es: {
        title: 'Juguete 3D · Constelaciones',
        description: 'Enciende las constelaciones del Observatorio en Zientzia o descubre una reliquia 3D.',
        ctaLabel: 'Ir a Zientzia',
      },
      eu: {
        title: '3D Jostailua · Konstelazioak',
        description: 'Piztu Zientzia Behatokiko konstelazioak edo aurkitu 3D errelikia bat.',
        ctaLabel: 'Joan Zientziara',
      },
      en: {
        title: '3D Toy · Star Constellations',
        description: 'Light up Zientzia’s observatory constellations or discover a 3D relic.',
        ctaLabel: 'Visit Zientzia',
      },
    },
  },
  {
    id: 'daily_historia_sundial_toy',
    slot: 2,
    eventKinds: ['toy', 'explore'],
    accentColor: '#f59e0b',
    rewardXp: 40,
    rewardCoins: 25,
    quickAction: { kind: 'travel', districtId: 'historia' },
    copy: {
      es: {
        title: 'Juguete 3D · Reloj de las 5 Eras',
        description: 'Viaja por el Reloj de Sol de Historia o recoge una estrella/galtzagorri del valle.',
        ctaLabel: 'Ir a Historia',
      },
      eu: {
        title: '3D Jostailua · 5 Aroen Erlojua',
        description: 'Bidaiatu Historiako Eguzki-Erlojuan edo bildu izar edo galtzagorri bat.',
        ctaLabel: 'Joan Historiara',
      },
      en: {
        title: '3D Toy · 5-Era Sundial',
        description: 'Shift time at Historia’s 5-Era Sundial or collect a valley star/galtzagorri.',
        ctaLabel: 'Visit Historia',
      },
    },
  },
];

function hashDateKey(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

export function getTodayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyAdventureGoals(dateKey: string, lang: AppLanguage): DailyAdventureGoal[] {
  const seed = hashDateKey(dateKey);
  const picks = [
    SLOT_0_LEARNING[seed % SLOT_0_LEARNING.length],
    SLOT_1_PLAY_CREATE[Math.floor(seed / 7) % SLOT_1_PLAY_CREATE.length],
    SLOT_2_LIVING_WORLD[Math.floor(seed / 17) % SLOT_2_LIVING_WORLD.length],
  ];
  return picks.map((bp) => ({
    id: bp.id,
    slot: bp.slot,
    eventKinds: bp.eventKinds,
    accentColor: bp.accentColor,
    rewardXp: bp.rewardXp,
    rewardCoins: bp.rewardCoins,
    quickAction: bp.quickAction,
    ...bp.copy[lang],
  }));
}

export function normalizeDailyAdventure(
  current: DailyAdventureState | undefined,
  dateKey: string = getTodayDateKey()
): DailyAdventureState {
  if (current && current.dateKey === dateKey) {
    return {
      dateKey,
      completedGoalIds: Array.isArray(current.completedGoalIds) ? current.completedGoalIds : [],
      chestClaimed: Boolean(current.chestClaimed),
    };
  }
  return { dateKey, completedGoalIds: [], chestClaimed: false };
}

export interface DailyEventOutcome {
  nextState: SavedGameState;
  newlyCompletedGoals: DailyAdventureGoal[];
  xpAwarded: number;
  coinsAwarded: number;
  chestReady: boolean;
}

export function recordDailyAdventureEvent(
  prev: SavedGameState,
  eventKind: DailyGoalEventKind,
  dateKey: string = getTodayDateKey()
): DailyEventOutcome {
  const lang = prev.preferences.language ?? 'es';
  const goals = getDailyAdventureGoals(dateKey, lang);
  const daily = normalizeDailyAdventure(prev.narrative.dailyAdventure, dateKey);

  const newlyCompletedGoals: DailyAdventureGoal[] = [];
  const nextCompleted = [...daily.completedGoalIds];
  let xpAwarded = 0;
  let coinsAwarded = 0;

  for (const goal of goals) {
    if (nextCompleted.includes(goal.id)) continue;
    if (goal.eventKinds.includes(eventKind)) {
      nextCompleted.push(goal.id);
      newlyCompletedGoals.push(goal);
      xpAwarded += goal.rewardXp;
      coinsAwarded += goal.rewardCoins;
      // Credit at most one matching goal per single action so players experience distinct moments
      break;
    }
  }

  const nextDaily: DailyAdventureState = {
    dateKey,
    completedGoalIds: nextCompleted,
    chestClaimed: daily.chestClaimed,
  };
  const chestReady = nextCompleted.length >= goals.length && !nextDaily.chestClaimed;

  if (newlyCompletedGoals.length === 0 && prev.narrative.dailyAdventure?.dateKey === dateKey) {
    return { nextState: prev, newlyCompletedGoals, xpAwarded: 0, coinsAwarded: 0, chestReady };
  }

  return {
    nextState: {
      ...prev,
      narrative: {
        ...prev.narrative,
        dailyAdventure: nextDaily,
      },
      pedagogical: {
        ...prev.pedagogical,
        totalPoints: prev.pedagogical.totalPoints + xpAwarded,
        coins: (prev.pedagogical.coins ?? 0) + coinsAwarded,
      },
    },
    newlyCompletedGoals,
    xpAwarded,
    coinsAwarded,
    chestReady,
  };
}

export interface DailyChestOutcome {
  nextState: SavedGameState;
  claimed: boolean;
  xpAwarded: number;
  coinsAwarded: number;
  unlockedChampionBadge: boolean;
}

export function claimDailyAdventureChest(
  prev: SavedGameState,
  dateKey: string = getTodayDateKey()
): DailyChestOutcome {
  const lang = prev.preferences.language ?? 'es';
  const goals = getDailyAdventureGoals(dateKey, lang);
  const daily = normalizeDailyAdventure(prev.narrative.dailyAdventure, dateKey);

  if (daily.chestClaimed || daily.completedGoalIds.length < goals.length) {
    return {
      nextState: prev,
      claimed: false,
      xpAwarded: 0,
      coinsAwarded: 0,
      unlockedChampionBadge: false,
    };
  }

  const unlockedChampionBadge = !prev.pedagogical.earnedBadges.includes('daily_champion');
  const xpAwarded = 150 + (unlockedChampionBadge ? 50 : 0);
  const coinsAwarded = 80 + (unlockedChampionBadge ? 25 : 0);
  const nextBadges = unlockedChampionBadge
    ? [...prev.pedagogical.earnedBadges, 'daily_champion']
    : prev.pedagogical.earnedBadges;

  return {
    nextState: {
      ...prev,
      narrative: {
        ...prev.narrative,
        dailyAdventure: {
          ...daily,
          chestClaimed: true,
        },
        dailyAdventuresCompleted: (prev.narrative.dailyAdventuresCompleted ?? 0) + 1,
      },
      pedagogical: {
        ...prev.pedagogical,
        totalPoints: prev.pedagogical.totalPoints + xpAwarded,
        coins: (prev.pedagogical.coins ?? 0) + coinsAwarded,
        earnedBadges: nextBadges,
      },
    },
    claimed: true,
    xpAwarded,
    coinsAwarded,
    unlockedChampionBadge,
  };
}

export interface BiomeToyOutcome {
  nextState: SavedGameState;
  firstTime: boolean;
  xpAwarded: number;
  coinsAwarded: number;
  unlockedWonderBadge: boolean;
  dailyGoalCompleted?: DailyAdventureGoal;
}

export function applyBiomeToyReward(
  prev: SavedGameState,
  toyId: BiomeToyId,
  dateKey: string = getTodayDateKey()
): BiomeToyOutcome {
  const prevSolved = prev.narrative.solvedBiomeToys ?? [];
  const firstTime = !prevSolved.includes(toyId);
  const nextSolved = firstTime ? [...prevSolved, toyId] : prevSolved;
  const unlockedWonderBadge =
    nextSolved.length >= 3 && !prev.pedagogical.earnedBadges.includes('wonder_explorer');

  const baseXp = firstTime ? 55 : 15;
  const baseCoins = firstTime ? 30 : 10;
  const badgeXp = unlockedWonderBadge ? 100 : 0;
  const badgeCoins = unlockedWonderBadge ? 40 : 0;

  const afterToy: SavedGameState = {
    ...prev,
    narrative: {
      ...prev.narrative,
      solvedBiomeToys: nextSolved,
    },
    pedagogical: {
      ...prev.pedagogical,
      totalPoints: prev.pedagogical.totalPoints + baseXp + badgeXp,
      coins: (prev.pedagogical.coins ?? 0) + baseCoins + badgeCoins,
      earnedBadges: unlockedWonderBadge
        ? [...prev.pedagogical.earnedBadges, 'wonder_explorer']
        : prev.pedagogical.earnedBadges,
    },
  };

  const dailyOutcome = recordDailyAdventureEvent(afterToy, 'toy', dateKey);

  return {
    nextState: dailyOutcome.nextState,
    firstTime,
    xpAwarded: baseXp + badgeXp + dailyOutcome.xpAwarded,
    coinsAwarded: baseCoins + badgeCoins + dailyOutcome.coinsAwarded,
    unlockedWonderBadge,
    dailyGoalCompleted: dailyOutcome.newlyCompletedGoals[0],
  };
}

export const BIOME_TOY_COPY: Record<
  BiomeToyId,
  Record<AppLanguage, { title: string; solvedDetail: string }>
> = {
  ku_fractions: {
    es: {
      title: '¡Puente de Fracciones Completo!',
      solvedDetail: 'Ordenaste 1/4 → 1/2 → 3/4 → 1 → 3/2 iluminando el archipiélago de Ku.',
    },
    eu: {
      title: 'Zatiki Zubia Osatuta!',
      solvedDetail: '1/4 → 1/2 → 3/4 → 1 → 3/2 ordenatu eta Ku artxipelagoa argitu duzu.',
    },
    en: {
      title: 'Fraction Bridge Complete!',
      solvedDetail: 'You stepped 1/4 → 1/2 → 3/4 → 1 → 3/2 in order, lighting up Ku’s archipelago.',
    },
  },
  natura_updrafts: {
    es: {
      title: '¡Vientos de la Biosfera Dominados!',
      solvedDetail: 'Atrapaste los 3 pólenes dorados volando sobre las corrientes térmicas de Natura.',
    },
    eu: {
      title: 'Biosferako Haizeak Menderatuta!',
      solvedDetail: 'Naturako haize-korronteetan hegan eginez 3 urrezko polenak bildu dituzu.',
    },
    en: {
      title: 'Biosphere Winds Mastered!',
      solvedDetail: 'You caught all 3 golden pollen orbs soaring on Natura’s thermal updrafts.',
    },
  },
  zientzia_constellations: {
    es: {
      title: '¡Cúpula de Constelaciones Iluminada!',
      solvedDetail: 'Encendiste Osa Mayor, Orión, Casiopea y el Cisne sobre el Observatorio.',
    },
    eu: {
      title: 'Konstelazioen Kupula Argituta!',
      solvedDetail: 'Hartz Handia, Orion, Kasiopea eta Beltxarga piztu dituzu Behatokian.',
    },
    en: {
      title: 'Constellation Dome Illuminated!',
      solvedDetail: 'You lit Ursa Major, Orion, Cassiopeia, and Cygnus above the Observatory.',
    },
  },
  historia_sundial: {
    es: {
      title: '¡Reloj de las 5 Eras Sincronizado!',
      solvedDetail: 'Recorriste Prehistoria, Antigüedad, Clásica, Edad Media y Futuro en la Ciudadela.',
    },
    eu: {
      title: '5 Aroen Eguzki-Erlojua Sinkronizatuta!',
      solvedDetail: 'Historiaurrea, Antzinaroa, Klasikoa, Erdi Aroa eta Etorkizuna zeharkatu dituzu.',
    },
    en: {
      title: '5-Era Sundial Synchronized!',
      solvedDetail: 'You shifted light across Prehistory, Antiquity, Classical, Medieval, and Future eras.',
    },
  },
};

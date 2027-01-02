import { WELCOME_QUEST_ID } from './ProgressManager';
import {
  AcademyId,
  AppLanguage,
  DistrictId,
  NarrativeProgress,
  PedagogicalProgress,
  QuestId,
} from '../types/world';
import { ACADEMY_IDS, SCHOOL_REGISTRY } from './SchoolRegistry';
import { InventorySystem } from './InventorySystem';
import { WORLD_PIONEER_IDS } from './NPCSystem';
import { WORLD_RELICS } from './InteractionSystem';
import { getDistrictCopy } from './i18n';

export interface QuestObjectiveStatus {
  id: string;
  label: string;
  completed: boolean;
}

export interface QuestViewState {
  questId: QuestId;
  title: string;
  subtitle: string;
  rewardSummary: string;
  isCompleted: boolean;
  isPaused: boolean;
  currentStepHint: string;
  targetPosition: [number, number, number] | null;
  targetLabel: string | null;
  objectives: QuestObjectiveStatus[];
  readyToClaimInPlaza: boolean;
  readyToClaimQuestId: QuestId | null;
}

export { WELCOME_QUEST_ID };
export const VALLE_VIVO_QUEST_ID: QuestId = 'valle_vivo';
export const MAESTRO_QUEST_ID: QuestId = 'maestro_ikasigune';
export const PIONEERS_QUEST_ID: QuestId = 'pioneras_saber';
export const EXPEDITION_QUEST_ID: QuestId = 'expedicion_interdisciplinar';
export const HISTORIA_QUEST_ID: QuestId = 'cronicas_historia';

export const ALL_QUEST_IDS: QuestId[] = [
  WELCOME_QUEST_ID,
  VALLE_VIVO_QUEST_ID,
  MAESTRO_QUEST_ID,
  PIONEERS_QUEST_ID,
  EXPEDITION_QUEST_ID,
  HISTORIA_QUEST_ID,
];

function pick(lang: AppLanguage, es: string, eu: string, en: string): string {
  return lang === 'eu' ? eu : lang === 'en' ? en : es;
}

export class QuestEngine {
  static evaluateQuest(
    questId: QuestId,
    narrative: NarrativeProgress,
    pedagogical: PedagogicalProgress,
    lang: AppLanguage = 'es'
  ): QuestViewState {
    if (questId === VALLE_VIVO_QUEST_ID) {
      return this.evaluateValleVivoQuest(narrative, pedagogical, lang);
    }
    if (questId === MAESTRO_QUEST_ID) {
      return this.evaluateMaestroQuest(narrative, pedagogical, lang);
    }
    if (questId === PIONEERS_QUEST_ID) {
      return this.evaluatePioneersQuest(narrative, lang);
    }
    if (questId === EXPEDITION_QUEST_ID) {
      return this.evaluateExpeditionQuest(narrative, lang);
    }
    if (questId === HISTORIA_QUEST_ID) {
      return this.evaluateHistoriaQuest(narrative, pedagogical, lang);
    }
    return this.evaluateWelcomeQuest(narrative, pedagogical, lang);
  }

  static evaluateAllQuests(
    narrative: NarrativeProgress,
    pedagogical: PedagogicalProgress,
    lang: AppLanguage = 'es'
  ): QuestViewState[] {
    return ALL_QUEST_IDS.map((id) => this.evaluateQuest(id, narrative, pedagogical, lang));
  }

  static evaluateActiveQuest(
    narrative: NarrativeProgress,
    pedagogical: PedagogicalProgress,
    lang: AppLanguage = 'es'
  ): QuestViewState {
    const activeId = ALL_QUEST_IDS.includes(narrative.activeQuestId)
      ? narrative.activeQuestId
      : WELCOME_QUEST_ID;
    return this.evaluateQuest(activeId, narrative, pedagogical, lang);
  }

  static evaluateWelcomeQuest(
    narrative: NarrativeProgress,
    pedagogical: PedagogicalProgress,
    lang: AppLanguage = 'es'
  ): QuestViewState {
    const discoveredAcademies = ACADEMY_IDS.filter((id) =>
      narrative.discoveredPlaces.includes(id)
    );
    const completedActivities = ACADEMY_IDS.filter(
      (id) => pedagogical.activities[id]?.completed
    );

    const allDiscovered = discoveredAcademies.length === ACADEMY_IDS.length;
    const allActivitiesDone = completedActivities.length === ACADEMY_IDS.length;
    const isCompleted =
      narrative.completedQuests.includes(WELCOME_QUEST_ID) ||
      narrative.claimedWelcomeBadge;

    const readyToClaimInPlaza =
      narrative.talkedToKimuIntro && allDiscovered && allActivitiesDone && !isCompleted;

    const objectives: QuestObjectiveStatus[] = [
      {
        id: 'talk_kimu',
        label: pick(
          lang,
          'Habla con Kimu en Kimu Plaza',
          'Hitz egin Kimurekin Kimu Plazan',
          'Talk to Kimu in Kimu Plaza'
        ),
        completed: narrative.talkedToKimuIntro,
      },
      {
        id: 'discover_academies',
        label: pick(
          lang,
          `Descubre los 3 portales iniciales (${discoveredAcademies.length}/3)`,
          `Aurkitu hasierako 3 atariak (${discoveredAcademies.length}/3)`,
          `Discover the 3 starter portals (${discoveredAcademies.length}/3)`
        ),
        completed: allDiscovered,
      },
      {
        id: 'complete_ku',
        label: pick(
          lang,
          'Completa el reto de Ku (Matemáticas)',
          'Osatu Kuren erronka (Matematika)',
          'Complete Ku’s challenge (Math)'
        ),
        completed: Boolean(pedagogical.activities.ku?.completed),
      },
      {
        id: 'complete_doinu',
        label: pick(
          lang,
          'Completa el reto de Doinu (Música)',
          'Osatu Doinuren erronka (Musika)',
          'Complete Doinu’s challenge (Music)'
        ),
        completed: Boolean(pedagogical.activities.doinu?.completed),
      },
      {
        id: 'complete_bira',
        label: pick(
          lang,
          'Completa el reto de Bira (Euskera)',
          'Osatu Biraren erronka (Euskara)',
          'Complete Bira’s challenge (Basque)'
        ),
        completed: Boolean(pedagogical.activities.bira?.completed),
      },
      {
        id: 'return_plaza',
        label: pick(
          lang,
          'Regresa a Kimu Plaza y recibe tu insignia',
          'Itzuli Kimu Plazara eta jaso zure domina',
          'Return to Kimu Plaza and claim your badge'
        ),
        completed: isCompleted,
      },
    ];

    let currentStepHint = pick(
      lang,
      'Misión completada. Activa «El Secreto del Valle Vivo» o explora el Portal Natura.',
      'Misioa osatuta. Aktibatu «Haran Biziaren Sekretua» edo esploratu Natura Ataria.',
      'Quest complete! Activate "Secret of the Living Valley" or explore the Nature Portal.'
    );
    let targetPosition: [number, number, number] | null = null;
    let targetLabel: string | null = null;

    if (!isCompleted) {
      if (!narrative.talkedToKimuIntro) {
        currentStepHint = pick(
          lang,
          'Acércate a Kimu junto a la fuente y salúdale.',
          'Hurbildu Kimurengana iturriaren ondora eta agurtu.',
          'Walk up to Kimu by the fountain and say hello.'
        );
        targetPosition = [1.8, 0, 5.5];
        targetLabel = 'Kimu · Plaza';
      } else if (!allActivitiesDone) {
        const nextAcademy: AcademyId =
          ACADEMY_IDS.find((id) => !narrative.discoveredPlaces.includes(id)) ??
          ACADEMY_IDS.find((id) => !pedagogical.activities[id]?.completed) ??
          'ku';
        const school = SCHOOL_REGISTRY[nextAcademy];
        const localized = getDistrictCopy(nextAcademy, lang);
        const discovered = narrative.discoveredPlaces.includes(nextAcademy);
        currentStepHint = discovered
          ? pick(
              lang,
              `Entra en ${localized.name} y completa su actividad educativa.`,
              `Sartu ${localized.name} munduan eta osatu bertako erronka.`,
              `Enter ${localized.name} and complete its main challenge.`
            )
          : pick(
              lang,
              `Dirígete hacia ${localized.name} siguiendo los caminos desde la plaza.`,
              `Zoaz ${localized.name} aldera plazako bideak jarraituz.`,
              `Head toward ${localized.name} along the pathways from the plaza.`
            );
        targetPosition = school.doorPosition ?? school.position;
        targetLabel = localized.name.split(' — ')[0];
      } else {
        currentStepHint = pick(
          lang,
          '¡Has superado las tres academias! Vuelve a Kimu Plaza y habla con Kimu.',
          'Hiru akademiak gainditu dituzu! Itzuli Kimu Plazara eta hitz egin Kimurekin.',
          'All three academies cleared! Return to Kimu Plaza and speak with Kimu.'
        );
        targetPosition = [0, 0, 5.5];
        targetLabel = 'Kimu Plaza';
      }
    }

    return {
      questId: WELCOME_QUEST_ID,
      title: pick(
        lang,
        'El Despertar de IkasiGune',
        'IkasiGuneren Esnatzea',
        'Awakening of IkasiGune'
      ),
      subtitle: pick(
        lang,
        'Misión 1 · Enciende los 3 cristales de las academias',
        '1. Misioa · Piztu 3 akademietako kristalak',
        'Quest 1 · Ignite the 3 Academy Crystals'
      ),
      rewardSummary: pick(
        lang,
        'Insignia Esploratzailea + Estela 3D + 250 XP',
        'Esploratzailea Domina + 3D Estela + 250 XP',
        'Explorer Badge + 3D Stele + 250 XP'
      ),
      isCompleted,
      isPaused: narrative.questTrackingPaused,
      currentStepHint,
      targetPosition: narrative.questTrackingPaused ? null : targetPosition,
      targetLabel: narrative.questTrackingPaused ? null : targetLabel,
      objectives,
      readyToClaimInPlaza,
      readyToClaimQuestId: readyToClaimInPlaza ? WELCOME_QUEST_ID : null,
    };
  }

  static evaluateValleVivoQuest(
    narrative: NarrativeProgress,
    pedagogical: PedagogicalProgress,
    lang: AppLanguage = 'es'
  ): QuestViewState {
    const foundPark = narrative.discoveredPlaces.includes('jolas_parkea');
    const zientziaDone = Boolean(pedagogical.activities.zientzia?.completed);
    const naturaDone = Boolean(pedagogical.activities.natura?.completed);
    const starsCount = narrative.collectedStars.length;
    const starsGoal = starsCount >= 4;
    const melodyDone = narrative.melodyPuzzleSolved;
    const machineTried = (narrative.exploredExplainers?.length ?? 0) >= 1;
    const isCompleted = narrative.completedQuests.includes(VALLE_VIVO_QUEST_ID);
    const allReady = foundPark && zientziaDone && starsGoal && melodyDone && machineTried;
    const readyToClaimInPlaza = allReady && !isCompleted;

    const objectives: QuestObjectiveStatus[] = [
      {
        id: 'visit_jolas',
        label: pick(
          lang,
          'Salta en los trampolines de Jolas Parkea (oeste)',
          'Egin salto Jolas Parkeko tranpolinetan (mendebaldea)',
          'Bounce on the trampolines at Jolas Parkea (West)'
        ),
        completed: foundPark,
      },
      {
        id: 'try_explainer_machine',
        label: pick(
          lang,
          `Visita una isla de experimentos (${Math.min(1, narrative.exploredExplainers?.length ?? 0)}/1)`,
          `Bisitatu esperimentuen uharte bat (${Math.min(1, narrative.exploredExplainers?.length ?? 0)}/1)`,
          `Visit an isle of experiments (${Math.min(1, narrative.exploredExplainers?.length ?? 0)}/1)`
        ),
        completed: machineTried,
      },
      {
        id: 'solve_zientzia',
        label: pick(
          lang,
          'Activa la energía limpia en Zientzia Gunea',
          'Aktibatu energia garbia Zientzia Gunean',
          'Balance clean energy in Zientzia World'
        ),
        completed: zientziaDone,
      },
      {
        id: 'collect_4_stars',
        label: pick(
          lang,
          `Reúne 4 Estrellas del Saber (${Math.min(4, starsCount)}/4)`,
          `Bildu 4 Jakintzaren Izar (${Math.min(4, starsCount)}/4)`,
          `Collect 4 Knowledge Stars (${Math.min(4, starsCount)}/4)`
        ),
        completed: starsGoal,
      },
      {
        id: 'solve_melody',
        label: pick(
          lang,
          'Despierta la melodía secreta Do-Mi-Sol-La en Plaza Sonora',
          'Esnatu Do-Mi-Sol-La melodia sekretua Plaza Sonoran',
          'Play the secret Do-Mi-Sol-La melody at Sound Plaza'
        ),
        completed: melodyDone,
      },
    ];

    if (naturaDone) {
      objectives.push({
        id: 'bonus_natura',
        label: pick(
          lang,
          'Extra: Guardián de la Biosfera en Natura',
          'Gehigarria: Biosferaren Zaindaria Naturan',
          'Bonus: Biosphere Guardian in Natura'
        ),
        completed: true,
      });
    }

    let currentStepHint = pick(
      lang,
      '¡Eres Guardián del Valle! Prueba la Misión 3 o explora el Mundo Natura.',
      'Haraneko Zaindaria zara! Probatu 3. Misioa edo esploratu Natura Mundua.',
      'You are Valley Guardian! Try Quest 3 or explore Biosphere Valley.'
    );
    let targetPosition: [number, number, number] | null = null;
    let targetLabel: string | null = null;

    if (!isCompleted) {
      if (!foundPark) {
        currentStepHint = pick(
          lang,
          'Ve al oeste, pasa la Plaza Sonora y sigue el sendero amarillo hasta los trampolines.',
          'Zoaz mendebaldera, igaro Plaza Sonora eta jarraitu bide horiari tranpolinetaraino.',
          'Head west, pass Plaza Sonora and follow the yellow trail to the trampolines.'
        );
        targetPosition = [-69.4, 0, -29];
        targetLabel = 'Jolas Parkea';
      } else if (!melodyDone) {
        currentStepHint = pick(
          lang,
          'Salta sobre las Piedras Musicales al oeste en orden: Do → Mi → Sol → La.',
          'Zapaldu mendebaldeko Harri Musikalak ordenan: Do → Mi → Sol → La.',
          'Step on the Musical Stones to the west in order: Do → Mi → Sol → La.'
        );
        targetPosition = [-44, 0, 0];
        targetLabel = 'Plaza Sonora';
      } else if (!machineTried) {
        currentStepHint = pick(
          lang,
          'Cruza el Portal de Naturaleza al sur (o Ciencia al este) y entra por la estación del este en su isla de experimentos.',
          'Zeharkatu hegoaldeko Natura Ataria (edo Zientzia) eta sartu ekialdeko gunetik esperimentuen uhartera.',
          'Step through the Nature Portal (South) or Science Portal (East) and use the east station to reach its isle of experiments.'
        );
        targetPosition = SCHOOL_REGISTRY.natura.doorPosition ?? [0, 0, 29.8];
        targetLabel = pick(lang, 'Portal Natura', 'Natura Ataria', 'Nature Portal');
      } else if (!zientziaDone) {
        currentStepHint = pick(
          lang,
          'Cruza el Portal de Ciencia al este y supera la primera sala de la casa de los experimentos.',
          'Zeharkatu ekialdeko Zientzia Ataria eta gainditu esperimentuen etxeko lehen gela.',
          'Cross the Science Portal to the east and pass the first room of the House of Experiments.'
        );
        targetPosition = SCHOOL_REGISTRY.zientzia_gunea.doorPosition ?? [60.8, 0, 0];
        targetLabel = pick(lang, 'Portal Ciencia', 'Zientzia Ataria', 'Science Portal');
      } else if (!starsGoal) {
        currentStepHint = pick(
          lang,
          `Recoge ${4 - starsCount} Estrellas del Saber más en puentes, jardines y plataformas.`,
          `Bildu beste ${4 - starsCount} Jakintzaren Izar zubietan, lorategietan eta plataformetan.`,
          `Collect ${4 - starsCount} more Knowledge Stars across bridges, gardens, and platforms.`
        );
        targetPosition = [78, 1.5, 0];
        targetLabel = pick(lang, 'Puente del Río', 'Ibaiko Zubia', 'River Bridge');
      } else {
        currentStepHint = pick(
          lang,
          '¡Todo listo! Habla con Kimu para recibir tu insignia «Guardián del Valle» (+250 XP).',
          'Dena prest! Hitz egin Kimurekin «Haraneko Zaindaria» domina jasotzeko (+250 XP).',
          'All set! Talk to Kimu to claim your "Valley Guardian" badge (+250 XP).'
        );
        targetPosition = [0, 0, 5.5];
        targetLabel = 'Kimu';
      }
    }

    return {
      questId: VALLE_VIVO_QUEST_ID,
      title: pick(
        lang,
        'El Secreto del Valle Vivo',
        'Haran Biziaren Sekretua',
        'Secret of the Living Valley'
      ),
      subtitle: pick(
        lang,
        'Misión 2 · Energía limpia, máquinas vivas y melodía',
        '2. Misioa · Energia garbia, makina biziak eta melodia',
        'Quest 2 · Clean Energy, Living Machines & Melody'
      ),
      rewardSummary: pick(
        lang,
        'Insignia Guardián del Valle + 250 XP',
        'Haraneko Zaindaria Domina + 250 XP',
        'Valley Guardian Badge + 250 XP'
      ),
      isCompleted,
      isPaused: narrative.questTrackingPaused,
      currentStepHint,
      targetPosition: narrative.questTrackingPaused ? null : targetPosition,
      targetLabel: narrative.questTrackingPaused ? null : targetLabel,
      objectives,
      readyToClaimInPlaza,
      readyToClaimQuestId: readyToClaimInPlaza ? VALLE_VIVO_QUEST_ID : null,
    };
  }

  static evaluateMaestroQuest(
    narrative: NarrativeProgress,
    pedagogical: PedagogicalProgress,
    lang: AppLanguage = 'es'
  ): QuestViewState {
    const anyAdvanced = (['ku', 'doinu', 'bira', 'zientzia', 'natura', 'historia'] as AcademyId[]).some(
      (id) => pedagogical.activities[id]?.completedAdvanced
    );
    const arenaDone = narrative.bestArenaTimeSec !== null;
    const blitzDone = pedagogical.dailyBlitzCompletedCount > 0;
    const styled = narrative.customizedStyleOnce;
    const levelInfo = InventorySystem.getExplorerLevel(pedagogical.totalPoints);
    const levelGoal = levelInfo.level >= 3;
    const isCompleted = narrative.completedQuests.includes(MAESTRO_QUEST_ID);
    const readyToClaimInPlaza =
      anyAdvanced && arenaDone && blitzDone && styled && levelGoal && !isCompleted;

    const objectives: QuestObjectiveStatus[] = [
      {
        id: 'any_advanced',
        label: pick(
          lang,
          'Supera un mundo en Nivel Avanzado (o Natura)',
          'Gainditu mundu bat Maila Aurreratuan (edo Natura)',
          'Clear a world in Advanced Mode (or Natura)'
        ),
        completed: anyAdvanced,
      },
      {
        id: 'arena_finish',
        label: pick(
          lang,
          'Completa la Carrera de 8 Anillos en IkasiGune Arena',
          'Osatu 8 Eraztunen Lasterketa IkasiGune Arenan',
          'Finish the 8-Ring Race at IkasiGune Arena'
        ),
        completed: arenaDone,
      },
      {
        id: 'daily_blitz',
        label: pick(
          lang,
          'Supera un Desafío Relámpago de Estudio',
          'Gainditu Ikasketa Erronka Azkar bat',
          'Complete a Quick Study Blitz'
        ),
        completed: blitzDone,
      },
      {
        id: 'customize_style',
        label: pick(
          lang,
          'Personaliza tu avatar o tu casa en Nire Etxea',
          'Pertsonalizatu abatarra edo Nire Etxea',
          'Customize your explorer or Nire Etxea home'
        ),
        completed: styled,
      },
      {
        id: 'reach_lv3',
        label: pick(
          lang,
          `Alcanza el Nivel 3 de Explorador (Actual: Nv.${levelInfo.level})`,
          `Iritsi Esploratzaile 3. Mailara (Orain: M.${levelInfo.level})`,
          `Reach Explorer Level 3 (Current: Lv.${levelInfo.level})`
        ),
        completed: levelGoal,
      },
    ];

    let currentStepHint = pick(
      lang,
      '¡Has alcanzado el rango de Leyenda de IkasiGune!',
      'IkasiGuneko Kondaira mailara iritsi zara!',
      'You have reached Legend of IkasiGune rank!'
    );
    let targetPosition: [number, number, number] | null = null;
    let targetLabel: string | null = null;

    if (!isCompleted) {
      if (!styled) {
        currentStepHint = pick(
          lang,
          'Visita Nire Etxea o pulsa «Estilo» abajo para personalizar tu ropa y sombrero.',
          'Bisitatu Nire Etxea edo sakatu «Estiloa» behean zure jantzia aldatzeko.',
          'Visit Nire Etxea or click "Style" below to customize your outfit.'
        );
        targetPosition = SCHOOL_REGISTRY.nire_etxea.doorPosition ?? [24, 0, 21];
        targetLabel = 'Nire Etxea';
      } else if (!arenaDone) {
        currentStepHint = pick(
          lang,
          'Ve al norte hacia IkasiGune Arena y activa el tótem rojo para la carrera.',
          'Zoaz iparraldera IkasiGune Arenara eta aktibatu totem gorria lasterketarako.',
          'Head north to IkasiGune Arena and activate the red race totem.'
        );
        targetPosition = [0, 0, -91.5];
        targetLabel = 'IkasiGune Arena';
      } else if (!blitzDone) {
        currentStepHint = pick(
          lang,
          'Pulsa «Reto» abajo o consulta el Panel de Kimu Plaza para el Desafío Relámpago.',
          'Sakatu «Erronka» behean edo Kimu Plazako taulan Erronka Azkarrerako.',
          'Click "Blitz" below or visit the Plaza Mission Board for a Quick Study Blitz.'
        );
        targetPosition = [-9.6, 0, 4.9];
        targetLabel = pick(lang, 'Panel de Misiones', 'Misioen Taula', 'Quest Board');
      } else if (!anyAdvanced) {
        currentStepHint = pick(
          lang,
          'Entra en Ku, Doinu, Bira o Natura y supera un reto avanzado.',
          'Sartu Ku, Doinu, Bira edo Naturan eta gainditu erronka aurreratu bat.',
          'Enter Ku, Doinu, Bira, or Natura and clear an advanced challenge.'
        );
        targetPosition = SCHOOL_REGISTRY.natura.doorPosition ?? [0, 0, 29.8];
        targetLabel = pick(lang, 'Portal Natura', 'Natura Ataria', 'Nature Portal');
      } else if (!levelGoal) {
        currentStepHint = pick(
          lang,
          'Sigue sumando XP recogiendo estrellas o superando retos hasta Nivel 3.',
          'Jarraitu XP batzen izarrak bilduz edo erronkak osatuz 3. Mailara arte.',
          'Keep earning XP from stars and challenges until you reach Level 3.'
        );
        targetPosition = null;
        targetLabel = null;
      } else {
        currentStepHint = pick(
          lang,
          '¡Lo has conseguido! Habla con Kimu para reclamar «Leyenda de IkasiGune» (+350 XP).',
          'Lortu duzu! Hitz egin Kimurekin «IkasiGuneko Kondaira» jasotzeko (+350 XP).',
          'You did it! Talk to Kimu to claim "Legend of IkasiGune" (+350 XP).'
        );
        targetPosition = [0, 0, 5.5];
        targetLabel = 'Kimu';
      }
    }

    return {
      questId: MAESTRO_QUEST_ID,
      title: pick(lang, 'Leyenda de IkasiGune', 'IkasiGuneko Kondaira', 'Legend of IkasiGune'),
      subtitle: pick(
        lang,
        'Misión 3 · Maestría, velocidad y estilo',
        '3. Misioa · Maisutasuna, abiadura eta estiloa',
        'Quest 3 · Mastery, Speed & Style'
      ),
      rewardSummary: pick(
        lang,
        'Insignia Leyenda de IkasiGune + 350 XP',
        'IkasiGuneko Kondaira Domina + 350 XP',
        'Legend of IkasiGune Badge + 350 XP'
      ),
      isCompleted,
      isPaused: narrative.questTrackingPaused,
      currentStepHint,
      targetPosition: narrative.questTrackingPaused ? null : targetPosition,
      targetLabel: narrative.questTrackingPaused ? null : targetLabel,
      objectives,
      readyToClaimInPlaza,
      readyToClaimQuestId: readyToClaimInPlaza ? MAESTRO_QUEST_ID : null,
    };
  }

  static evaluatePioneersQuest(
    narrative: NarrativeProgress,
    lang: AppLanguage = 'es'
  ): QuestViewState {
    const met = narrative.metPioneers ?? [];
    const labs = narrative.completedLabs ?? [];
    const metMarie = met.includes('npc_pioneer_marie_curie');
    const metAda = met.includes('npc_pioneer_ada_lovelace');
    const metClara = met.includes('npc_pioneer_clara_schumann');
    const metBizenta = met.includes('npc_pioneer_bizenta_mogel');
    const metJane = met.includes('npc_pioneer_jane_goodall');
    const metWorldCount = WORLD_PIONEER_IDS.filter((id) => met.includes(id)).length;
    const labsGoal = labs.length >= 2;
    const isCompleted = narrative.completedQuests.includes(PIONEERS_QUEST_ID);
    const readyToClaimInPlaza = metWorldCount >= 4 && labsGoal && !isCompleted;

    const objectives: QuestObjectiveStatus[] = [
      {
        id: 'meet_marie',
        label: pick(
          lang,
          'Encuentra a Marie Curie caminando en Zientzia',
          'Aurkitu Marie Curie Zientzian oinez',
          'Find Marie Curie strolling in Zientzia World'
        ),
        completed: metMarie,
      },
      {
        id: 'meet_ada',
        label: pick(
          lang,
          'Habla con Ada Lovelace en el mundo Ku',
          'Hitz egin Ada Lovelacerekin Ku munduan',
          'Speak with Ada Lovelace in Ku Math World'
        ),
        completed: metAda,
      },
      {
        id: 'meet_clara',
        label: pick(
          lang,
          'Escucha a Clara Schumann en Doinu (Música)',
          'Entzun Clara Schumann Doinun (Musika)',
          'Listen to Clara Schumann in Doinu Music World'
        ),
        completed: metClara,
      },
      {
        id: 'meet_bizenta',
        label: pick(
          lang,
          'Conoce a Bizenta Mogel en el Bosque Bira',
          'Ezagutu Bizenta Mogel Bira Basoan',
          'Meet Bizenta Mogel in Bira Basque Forest'
        ),
        completed: metBizenta,
      },
      {
        id: 'meet_jane',
        label: pick(
          lang,
          'Saluda a Jane Goodall en el Valle Natura',
          'Agurtu Jane Goodall Natura Haranean',
          'Meet Jane Goodall in Natura Biosphere Valley'
        ),
        completed: metJane,
      },
      {
        id: 'complete_2_labs',
        label: pick(
          lang,
          `Resuelve un experimento en 2 islas (${Math.min(2, labs.length)}/2)`,
          `Ebatzi esperimentu bana 2 uhartetan (${Math.min(2, labs.length)}/2)`,
          `Solve an experiment on 2 isles (${Math.min(2, labs.length)}/2)`
        ),
        completed: labsGoal,
      },
    ];

    let currentStepHint = pick(
      lang,
      '¡Has reunido las historias de las pioneras! Prueba ahora la Gran Expedición Práctica.',
      'Aitzindarien istorioak bildu dituzu! Probatu orain Espedizio Praktiko Handia.',
      'You gathered the pioneers’ stories! Try the Grand Hands-On Expedition next.'
    );
    let targetPosition: [number, number, number] | null = null;
    let targetLabel: string | null = null;

    if (!isCompleted) {
      if (!metMarie) {
        currentStepHint = pick(
          lang,
          'Cruza el Portal de Ciencia al este y busca a Marie Curie paseando por el Observatorio.',
          'Zeharkatu Zientzia Ataria ekialdean eta bilatu Marie Curie Behatokian oinez.',
          'Cross the Science Portal to the east and find Marie Curie strolling the Observatory.'
        );
        targetPosition = SCHOOL_REGISTRY.zientzia_gunea.doorPosition ?? [60.8, 0, 0];
        targetLabel = 'Marie Curie · Zientzia';
      } else if (!metAda) {
        currentStepHint = pick(
          lang,
          'Cruza el Portal de Matemáticas (noroeste) y conversa con Ada Lovelace.',
          'Zeharkatu Matematika Ataria (ipar-mendebaldea) eta hitz egin Ada Lovelacerekin.',
          'Cross the Math Portal (NW) and talk with Ada Lovelace.'
        );
        targetPosition = SCHOOL_REGISTRY.ku.doorPosition ?? [-28, 0, -22];
        targetLabel = 'Ada Lovelace · Ku';
      } else if (!metClara) {
        currentStepHint = pick(
          lang,
          'Cruza el Portal de Música (noreste) y escucha a Clara Schumann.',
          'Zeharkatu Musika Ataria (ipar-ekialdea) eta entzun Clara Schumann.',
          'Cross the Music Portal (NE) and listen to Clara Schumann.'
        );
        targetPosition = SCHOOL_REGISTRY.doinu.doorPosition ?? [26, 0, -22];
        targetLabel = 'Clara Schumann · Doinu';
      } else if (!metBizenta) {
        currentStepHint = pick(
          lang,
          'Cruza el Portal de Euskera (suroeste) y busca a Bizenta Mogel en el bosque.',
          'Zeharkatu Euskara Ataria (hego-mendebaldea) eta bilatu Bizenta Mogel basoan.',
          'Cross the Basque Portal (SW) and find Bizenta Mogel in the forest.'
        );
        targetPosition = SCHOOL_REGISTRY.bira.doorPosition ?? [-26, 0, 24];
        targetLabel = 'Bizenta Mogel · Bira';
      } else if (!metJane && metWorldCount < 4) {
        currentStepHint = pick(
          lang,
          'Cruza el Portal de Naturaleza (sur) y conversa con Jane Goodall.',
          'Zeharkatu Natura Ataria (hegoaldea) eta hitz egin Jane Goodallekin.',
          'Cross the Nature Portal (South) and talk with Jane Goodall.'
        );
        targetPosition = SCHOOL_REGISTRY.natura.doorPosition ?? [0, 0, 29.8];
        targetLabel = 'Jane Goodall · Natura';
      } else if (!labsGoal) {
        currentStepHint = pick(
          lang,
          `Viaja a la isla de un mundo desde su estación del este, o con una pionera, y resuelve un experimento (${labs.length}/2).`,
          `Joan mundu baten uhartera ekialdeko gunetik, edo aitzindari batekin, eta ebatzi esperimentu bat (${labs.length}/2).`,
          `Travel to the isle of a world from its east station, or with a pioneer, and solve an experiment (${labs.length}/2).`
        );
        targetPosition = SCHOOL_REGISTRY.natura.doorPosition ?? [0, 0, 29.8];
        targetLabel = pick(lang, 'Experimentos', 'Esperimentuak', 'Experiments');
      } else {
        currentStepHint = pick(
          lang,
          '¡Misión lista! Habla con Kimu en la plaza para recibir «Voces de Pioneras» (+300 XP).',
          'Misioa prest! Hitz egin Kimurekin «Aitzindarien Ahotsak» jasotzeko (+300 XP).',
          'Quest ready! Talk to Kimu in the plaza to claim "Voices of Pioneers" (+300 XP).'
        );
        targetPosition = [0, 0, 5.5];
        targetLabel = 'Kimu';
      }
    }

    return {
      questId: PIONEERS_QUEST_ID,
      title: pick(lang, 'Voces de Pioneras', 'Aitzindarien Ahotsak', 'Voices of Pioneers'),
      subtitle: pick(
        lang,
        'Misión 4 · Mujeres que transformaron el saber',
        '4. Misioa · Jakintza eraldatu zuten emakumeak',
        'Quest 4 · Women Who Changed Knowledge'
      ),
      rewardSummary: pick(
        lang,
        'Insignia Voces de Pioneras + Medallón 3D + 300 XP',
        'Aitzindarien Domina + 3D Medailoia + 300 XP',
        'Voices of Pioneers Badge + 3D Medallion + 300 XP'
      ),
      isCompleted,
      isPaused: narrative.questTrackingPaused,
      currentStepHint,
      targetPosition: narrative.questTrackingPaused ? null : targetPosition,
      targetLabel: narrative.questTrackingPaused ? null : targetLabel,
      objectives,
      readyToClaimInPlaza,
      readyToClaimQuestId: readyToClaimInPlaza ? PIONEERS_QUEST_ID : null,
    };
  }

  static evaluateExpeditionQuest(
    narrative: NarrativeProgress,
    lang: AppLanguage = 'es'
  ): QuestViewState {
    const relics = narrative.collectedRelics ?? [];
    const labs = narrative.completedLabs ?? [];
    const relicsGoal = relics.length >= 3;
    const kuLab = labs.includes('ku');
    const doinuLab = labs.includes('doinu');
    const zientziaOrNaturaLab = labs.includes('zientzia') || labs.includes('natura');
    const physicalChallenge = narrative.melodyPuzzleSolved || narrative.bestArenaTimeSec !== null;
    const isCompleted = narrative.completedQuests.includes(EXPEDITION_QUEST_ID);

    const readyToClaimInPlaza =
      relicsGoal && kuLab && doinuLab && zientziaOrNaturaLab && physicalChallenge && !isCompleted;

    const objectives: QuestObjectiveStatus[] = [
      {
        id: 'collect_3_relics',
        label: pick(
          lang,
          `Recoge 3 Reliquias 3D escondidas en los mundos (${Math.min(3, relics.length)}/${WORLD_RELICS.length})`,
          `Bildu munduetan ezkutatutako 3 Errelikia 3D (${Math.min(3, relics.length)}/${WORLD_RELICS.length})`,
          `Collect 3 hidden 3D Pioneer Relics across the worlds (${Math.min(3, relics.length)}/${WORLD_RELICS.length})`
        ),
        completed: relicsGoal,
      },
      {
        id: 'lab_ku_blueprint',
        label: pick(
          lang,
          'Construye un plano simétrico (Área 8, Perím. 12) en el Lab de Ku',
          'Eraiki plano simetriko bat (Azalera 8, Perim. 12) Kuren Lab-ean',
          'Build a symmetric blueprint (Area 8, Perim 12) in Ku’s Geoboard Lab'
        ),
        completed: kuLab,
      },
      {
        id: 'lab_doinu_compose',
        label: pick(
          lang,
          'Compón y escucha un ritmo de 8 tiempos en el Lab de Doinu',
          'Konposatu eta entzun 8 denborako erritmoa Doinuren Lab-ean',
          'Compose and play an 8-beat loop in Doinu’s Sequencer Lab'
        ),
        completed: doinuLab,
      },
      {
        id: 'lab_science_or_nature',
        label: pick(
          lang,
          'Escanea 3 muestras con Rayos X (Zientzia) o equilibra el Terrario (Natura)',
          'Eskaneatu 3 lagin X izpiekin (Zientzia) edo orekatu Terrarioa (Natura)',
          'Scan 3 X-ray specimens (Zientzia) or balance the Terrarium (Natura)'
        ),
        completed: zientziaOrNaturaLab,
      },
      {
        id: 'valley_physical_action',
        label: pick(
          lang,
          'Completa un reto físico del valle (Melodía de Piedras o Carrera Arena)',
          'Osatu haraneko erronka fisiko bat (Harri Musikalak edo Arena Lasterketa)',
          'Complete a physical valley challenge (Musical Stones or Arena Race)'
        ),
        completed: physicalChallenge,
      },
    ];

    let currentStepHint = pick(
      lang,
      '¡Expedición Práctica completada! Eres un verdadero creador interdisciplinar.',
      'Espedizio Praktikoa osatuta! Benetako sortzaile diziplinartekoa zara.',
      'Grand Hands-On Expedition complete! You are a true cross-disciplinary creator.'
    );
    let targetPosition: [number, number, number] | null = null;
    let targetLabel: string | null = null;

    if (!isCompleted) {
      if (!relicsGoal) {
        const missingRelic = WORLD_RELICS.find((r) => !relics.includes(r.id)) ?? WORLD_RELICS[0];
        const distKey: DistrictId =
          missingRelic.worldId === 'zientzia' ? 'zientzia_gunea' : missingRelic.worldId;
        currentStepHint = pick(
          lang,
          `Explora el borde del mundo ${missingRelic.worldId.toUpperCase()} y camina sobre el pedestal dorado para recoger «${missingRelic.label.es}».`,
          `Esploratu ${missingRelic.worldId.toUpperCase()} munduko ertza eta jaso «${missingRelic.label.eu}» idulki urreztatutik.`,
          `Explore the outer clearing of ${missingRelic.worldId.toUpperCase()} world and walk up to collect "${missingRelic.label.en}".`
        );
        targetPosition = SCHOOL_REGISTRY[distKey].doorPosition ?? [0, 0, 0];
        targetLabel = missingRelic.label[lang];
      } else if (!kuLab) {
        currentStepHint = pick(
          lang,
          'Entra al mundo Ku, viaja desde el este a la Isla de las formas y resuelve un experimento.',
          'Sartu Ku munduan, joan ekialdetik Formen uhartera eta ebatzi esperimentu bat.',
          'Enter Ku World, travel from the east to the Isle of Shapes and solve an experiment.'
        );
        targetPosition = SCHOOL_REGISTRY.ku.doorPosition ?? [-28, 0, -22];
        targetLabel = 'Lab · Ku';
      } else if (!doinuLab) {
        currentStepHint = pick(
          lang,
          'Entra al mundo Doinu, viaja desde el este a la Isla del sonido y resuelve un experimento.',
          'Sartu Doinu munduan, joan ekialdetik Soinuaren uhartera eta ebatzi esperimentu bat.',
          'Enter Doinu World, travel from the east to the Isle of Sound and solve an experiment.'
        );
        targetPosition = SCHOOL_REGISTRY.doinu.doorPosition ?? [26, 0, -22];
        targetLabel = 'Lab · Doinu';
      } else if (!zientziaOrNaturaLab) {
        currentStepHint = pick(
          lang,
          'Resuelve un experimento en la Isla del cosmos (Zientzia) o en la Isla de la vida (Natura).',
          'Ebatzi esperimentu bat Kosmosaren uhartean (Zientzia) edo Bizitzaren uhartean (Natura).',
          'Solve an experiment on the Isle of the Cosmos (Zientzia) or the Isle of Life (Natura).'
        );
        targetPosition = SCHOOL_REGISTRY.zientzia_gunea.doorPosition ?? [60.8, 0, 0];
        targetLabel = 'Lab · Zientzia / Natura';
      } else if (!physicalChallenge) {
        currentStepHint = pick(
          lang,
          'Toca Do-Mi-Sol-La en las Piedras Musicales (oeste) o corre los 8 anillos del Arena (norte).',
          'Jo Do-Mi-Sol-La Harri Musikaletan (mendebaldea) edo korrika egin Arenan (iparraldea).',
          'Play Do-Mi-Sol-La on the Musical Stones (West) or finish the Arena Ring Race (North).'
        );
        targetPosition = [-44, 0, 0];
        targetLabel = 'Plaza Sonora';
      } else {
        currentStepHint = pick(
          lang,
          '¡Expedición lograda! Habla con Kimu para reclamar el Astrolabio 3D y +350 XP.',
          'Espedizioa lortuta! Hitz egin Kimurekin 3D Astrolabioa eta +350 XP jasotzeko.',
          'Expedition complete! Speak with Kimu to claim your 3D Astrolabe and +350 XP.'
        );
        targetPosition = [0, 0, 5.5];
        targetLabel = 'Kimu';
      }
    }

    return {
      questId: EXPEDITION_QUEST_ID,
      title: pick(
        lang,
        'Gran Expedición Práctica',
        'Espedizio Praktiko Handia',
        'Grand Hands-On Expedition'
      ),
      subtitle: pick(
        lang,
        'Misión 5 · Construye, compone, experimenta y explora',
        '5. Misioa · Eraiki, konposatu, esperimentatu eta esploratu',
        'Quest 5 · Build, Compose, Scan & Explore'
      ),
      rewardSummary: pick(
        lang,
        'Insignia Gran Expedicionario + Astrolabio 3D + 350 XP',
        'Espediziogile Domina + 3D Astrolabioa + 350 XP',
        'Grand Expedition Badge + 3D Astrolabe + 350 XP'
      ),
      isCompleted,
      isPaused: narrative.questTrackingPaused,
      currentStepHint,
      targetPosition: narrative.questTrackingPaused ? null : targetPosition,
      targetLabel: narrative.questTrackingPaused ? null : targetLabel,
      objectives,
      readyToClaimInPlaza,
      readyToClaimQuestId: readyToClaimInPlaza ? EXPEDITION_QUEST_ID : null,
    };
  }

  static evaluateHistoriaQuest(
    narrative: NarrativeProgress,
    pedagogical: PedagogicalProgress,
    lang: AppLanguage = 'es'
  ): QuestViewState {
    const visitedHistoria = (narrative.visitedWorlds ?? []).includes('historia');
    const metHypatia = (narrative.metPioneers ?? []).includes('npc_pioneer_hypatia');
    const historiaLab = (narrative.completedLabs ?? []).includes('historia');
    const historiaTimeline = Boolean(pedagogical.activities.historia?.completed);
    const relicOrArcade =
      (narrative.collectedRelics ?? []).includes('relic_historia_astrolabe') ||
      (narrative.arcadeHighScores?.historia ?? 0) > 0;
    const isCompleted = narrative.completedQuests.includes(HISTORIA_QUEST_ID);

    const readyToClaimInPlaza =
      visitedHistoria && metHypatia && historiaLab && historiaTimeline && relicOrArcade && !isCompleted;

    const objectives: QuestObjectiveStatus[] = [
      {
        id: 'enter_historia',
        label: pick(
          lang,
          'Cruza el Portal de Historia (sur del valle)',
          'Zeharkatu Historia Ataria (haranaren hegoaldea)',
          'Enter the History Portal (South Valley)'
        ),
        completed: visitedHistoria,
      },
      {
        id: 'meet_hypatia',
        label: pick(
          lang,
          'Conversa con Hipatia de Alejandría en la Ciudadela',
          'Hitz egin Hipatia Alexandriakoarekin Ziudadelan',
          'Speak with Hypatia of Alexandria in the Citadel'
        ),
        completed: metHypatia,
      },
      {
        id: 'lab_historia',
        label: pick(
          lang,
          'Resuelve un experimento en la Isla del tiempo',
          'Ebatzi esperimentu bat Denboraren uhartean',
          'Solve an experiment on the Isle of Time'
        ),
        completed: historiaLab,
      },
      {
        id: 'timeline_historia',
        label: pick(
          lang,
          'Supera un nivel de «El puente del tiempo»',
          'Gainditu «Denboraren zubia» jokoaren maila bat',
          'Pass a level of “The Bridge of Time”'
        ),
        completed: historiaTimeline,
      },
      {
        id: 'historia_relic_arcade',
        label: pick(
          lang,
          'Recoge el Astrolabio de Hipatia o juega al Arcade de Historia',
          'Jaso Hipatiaren Astrolabioa edo jokatu Historia Arcadera',
          'Collect Hypatia’s Astrolabe or play Time Runner Arcade'
        ),
        completed: relicOrArcade,
      },
    ];

    let currentStepHint = pick(
      lang,
      '¡Eres Guardián de la Memoria Histórica!',
      'Memoriaren Zaindaria zara orain!',
      'You are now a Guardian of Historical Memory!'
    );
    let targetPosition: [number, number, number] | null = null;
    let targetLabel: string | null = null;

    if (!isCompleted) {
      if (!visitedHistoria) {
        currentStepHint = pick(
          lang,
          'Sigue el camino sur más allá de Natura y cruza el Portal dorado de Historia.',
          'Jarraitu hegoaldeko bidea Naturatik harago eta zeharkatu Historiako urrezko ataria.',
          'Follow the southern path past Natura and step through the golden History Portal.'
        );
        targetPosition = SCHOOL_REGISTRY.historia.doorPosition ?? [0, 0, 53.8];
        targetLabel = pick(lang, 'Portal Historia', 'Historia Ataria', 'History Portal');
      } else if (!metHypatia) {
        currentStepHint = pick(
          lang,
          'Busca a Hipatia de Alejandría caminando por la Ciudadela del Tiempo.',
          'Bilatu Hipatia Alexandriakoa Denboraren Ziudadelan oinez.',
          'Find Hypatia of Alexandria strolling inside the Citadel of Time.'
        );
        targetPosition = SCHOOL_REGISTRY.historia.doorPosition ?? [0, 0, 53.8];
        targetLabel = 'Hipatia · Historia';
      } else if (!historiaLab) {
        currentStepHint = pick(
          lang,
          'Viaja a la Isla del tiempo desde la estación del este y resuelve un experimento.',
          'Joan Denboraren uhartera ekialdeko gunetik eta ebatzi esperimentu bat.',
          'Travel to the Isle of Time from the east station and solve an experiment.'
        );
        targetPosition = SCHOOL_REGISTRY.historia.doorPosition ?? [0, 0, 53.8];
        targetLabel = 'Lab · Historia';
      } else if (!historiaTimeline) {
        currentStepHint = pick(
          lang,
          'Supera un nivel de «El puente del tiempo» en la estación del norte.',
          'Gainditu «Denboraren zubia» jokoaren maila bat iparraldeko gunean.',
          'Pass a level of “The Bridge of Time” at the north station.'
        );
        targetPosition = SCHOOL_REGISTRY.historia.doorPosition ?? [0, 0, 53.8];
        targetLabel = pick(lang, 'El puente del tiempo', 'Denboraren zubia', 'The Bridge of Time');
      } else if (!relicOrArcade) {
        currentStepHint = pick(
          lang,
          'Recoge el Astrolabio dorado al suroeste de la Ciudadela o juega la cabina Arcade de Historia.',
          'Jaso urrezko Astrolabioa Ziudadelako hego-mendebaldean edo jokatu Historia Arcadera.',
          'Grab the golden Astrolabe in the Citadel or play History Time Runner Arcade.'
        );
        targetPosition = SCHOOL_REGISTRY.historia.doorPosition ?? [0, 0, 53.8];
        targetLabel = pick(lang, 'Reliquia / Arcade', 'Errelikia / Arcade', 'Relic / Arcade');
      } else {
        currentStepHint = pick(
          lang,
          '¡Crónicas completadas! Habla con Kimu en la plaza para recibir el Códice Dorado (+360 XP).',
          'Kronikak osatuta! Hitz egin Kimurekin plazan Urrezko Kodex-a jasotzeko (+360 XP).',
          'Chronicles complete! Speak with Kimu in the plaza to claim the Golden Codex (+360 XP).'
        );
        targetPosition = [0, 0, 5.5];
        targetLabel = 'Kimu';
      }
    }

    return {
      questId: HISTORIA_QUEST_ID,
      title: pick(
        lang,
        'Crónicas del Tiempo y la Historia',
        'Denboraren eta Historiaren Kronikak',
        'Chronicles of Time & History'
      ),
      subtitle: pick(
        lang,
        'Misión 6 · Hipatia, excavación arqueológica y eras',
        '6. Misioa · Hipatia, indusketa eta aroak',
        'Quest 6 · Hypatia, Excavation & Eras'
      ),
      rewardSummary: pick(
        lang,
        'Insignia Guardián de la Memoria + Códice Dorado 3D + 360 XP',
        'Memoriaren Zaindaria Domina + 3D Kodex-a + 360 XP',
        'Memory Guardian Badge + 3D Codex + 360 XP'
      ),
      isCompleted,
      isPaused: narrative.questTrackingPaused,
      currentStepHint,
      targetPosition: narrative.questTrackingPaused ? null : targetPosition,
      targetLabel: narrative.questTrackingPaused ? null : targetLabel,
      objectives,
      readyToClaimInPlaza,
      readyToClaimQuestId: readyToClaimInPlaza ? HISTORIA_QUEST_ID : null,
    };
  }

  static getDistrictDiscoveryCount(discovered: DistrictId[]): number {
    return discovered.length;
  }
}

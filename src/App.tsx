import { hand } from './grand/store';
import { stepIndex, steps } from './aventura/chapter1';
import { dim, gather, today } from './aventura/progress';
import { GestureDock } from './gestures/GestureDock';
import { gestureOf, phraseKey, speak, tongues, voices } from './gestures/gestures';
import { talk } from './gestures/store';
import { facts } from './grand/logic/facts';
import { say } from './grand/store';
import { square } from './world/villagePlan';
import { toys, type ToyId } from './parkea/plan';
import { StoryHud } from './aventura/StoryHud';
import { tellStory, useStory } from './aventura/store';
import { usePhone } from './ui/usePhone';
import { eraOf, eras, type EraId } from './denbora/plan';
import { showClock } from './denbora/store';
import { insideOf, isle, isleBack, type Course, type InsideId, type SkyId } from './sky/plan';
import { crown as crownDragon, decide, finishCourse, scoreBall, solveExhibit, startDragon } from './sky/progress';
import { SkyPlay } from './sky/SkyPlay';
import { tellSky } from './sky/store';
import { quarterDoor, type QuarterId } from './quarter/plan';
import { NowPlaying } from './quarter/Music';
import { silence } from './quarter/music/band';
import { tellQuarter, usePlaying } from './quarter/store';
import { spots, type SpotId } from './french/talks';
import { QuarterPlay } from './quarter/QuarterPlay';
import { stage, stageY } from './grand/stage';
import { airfield, helipad } from './world/villagePlan';
import { aboard, awayFromPad, bearing, callBack, createHeli, fits, homeSpot, reach, savedSpot, stepOff, tend } from './world/heli';
import { chuteAt } from './sky/flight';
import { dressWith } from './systems/closet';
import { gelaOf, type GelaKey } from './gelak/plan';
import { passRoom } from './gelak/progress';
import { keepBest, payFun, scoreGrand, scorePost, type GrandId } from './grand/progress';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {growth,isIsland} from './voyage/progress';
import {Soundtrack} from './voyage/Soundtrack';
import {useLabs} from './labs/Hub';
import type {LabId} from './labs/progress';
import {openCache} from './beacon/cacheReward';
import {KimuDock} from './kimu/KimuButton';
import {kimu,useKimu,useTopic} from './kimu/store';
import { Globe, MessageCircle, Settings, Shirt, Users, Volume2, VolumeX } from 'lucide-react';
import { Account } from './Cloud';
import { cloudReady } from './cloud/config';
import type { PhoneItem } from './ui/PhoneHud';
import {subjectLamp} from './kimu/where';
import {levelOf} from './aventura/progress';
import {tx} from './grand/logic/util';
import {Cache} from './beacon/Cache';
import { useContext, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AcademyId,
  AppLanguage,
  ArcadeCabinetId,
  AvatarCustomization,
  BiomeToyId,
  CelebrationEvent,
  DailyGoalEventKind,
  DialogueSession,
  DifficultyLevel,
  DistrictId,
  HomeThemeId,
  InteractableTarget,
  MiniGameId,
  QuestId,
  SavedGameState,
  SceneId,
  WorldId,
  UserPreferences,
} from './types/world';
import type { KorrikaRunSummary } from './arcade/korrika/rewards';
import { applyPostalReward } from './postals/rewards';
import {
  applyBiomeToyReward,
  BIOME_TOY_COPY,
  claimDailyAdventureChest,
  recordDailyAdventureEvent,
  getTodayDateKey,
  type DailyAdventureGoal,
} from './systems/DailyAdventureSystem';
import type { OnboardingProgress } from './ui/OnboardingGuide';
import { ALL_DISTRICTS, SCHOOL_REGISTRY } from './systems/SchoolRegistry';
import { groundHeightAt,
  COLLECTIBLE_STARS,
  GALTZAGORRI_HIDEOUTS,
  TREASURE_CHESTS,
} from './systems/CollisionSystem';
import { vehicleById, vehicleProgress, vehicles, type VehicleId } from './systems/vehicles';
import { ProgressManager } from './systems/ProgressManager';
import {
  InventorySystem,
  SHOP_CATALOG,
  getArenaMedal,
  getLocalizedArenaMedal,
} from './systems/InventorySystem';
import {
  EXPEDITION_QUEST_ID,
  HISTORIA_QUEST_ID,
  MAESTRO_QUEST_ID,
  PIONEERS_QUEST_ID,
  QuestEngine,
  VALLE_VIVO_QUEST_ID,
  WELCOME_QUEST_ID,
} from './systems/QuestEngine';
import { EDUCATION_REWARDS } from './systems/EducationEngine';
import {
  InteractionSystem,
  localizeInteractable,
  WORLD_RELICS,
} from './systems/InteractionSystem';
import { NPCSystem, PIONEER_NPC_IDS, WORLD_NPCS } from './systems/NPCSystem';
import { AudioManager } from './systems/AudioManager';
import {
  getDistrictCopy,
  getExplorerLevelTitle,
  getSceneTitle,
  getUiCopy,
  LANGUAGE_META,
  nextLanguage,
} from './systems/i18n';
import { createWorldRuntimeState } from './world/RuntimeBridge';
import { WorldEngine } from './world/WorldEngine';
import { HudSnapshot, WorldUI } from './ui/WorldUI';
import { translator } from './valley/puzzles';
import { attemptSong,landings,route } from './systems/WaterSong';
import {AtlasBook} from './ui/AtlasBook';
import {AtlasPlay} from './ui/AtlasPlay';
import { answerAtlas,worlds,indexOfRun,type Run } from './systems/Atlas';
import { Festival, SongPanel } from './ui/SongPanel';
import { landmarks } from './valley/Map';
import { lights, subjects, levels } from './valley/learning';
import { ActiveMenuTab } from './ui/MenusOverlay';

function getLocalizedSignDialogue(key: string, lang: AppLanguage): DialogueSession | null {
  if (key === 'plaza_sign') {
    if (lang === 'eu') {
      return {
        speaker: 'Atarien Seinalea · Kimu Plaza',
        role: '8 Munduen Orientazioa',
        accentColor: '#2ea873',
        lines: [
          '8 Mundu Haranean: Ipar-mendebaldean Matematika (Ku) · Ipar-ekialdean Musika (Doinu) · Hego-mendebaldean Euskara (Bira) · Ekialdean Zientzia, Zubiko Arte Galeria eta English Harbour · Hegoaldean Natura eta Historia.',
          'Atari bakoitzak 3D mundu guztiz desberdina irekitzen du, tailer, laborategi eta joko propioekin!',
        ],
      };
    }
    if (lang === 'en') {
      return {
        speaker: 'Portal Signpost · Kimu Plaza',
        role: 'Guide to the 8 Worlds',
        accentColor: '#2ea873',
        lines: [
          '8 Valley Worlds: NW Math (Ku) · NE Music (Doinu) · SW Basque (Bira) · East Science, Bridge Art Gallery & English Harbour · South Nature & History (Citadel of Time).',
          'Every portal opens a unique 3D world with interactive labs, creative workshops, and playable challenges!',
        ],
      };
    }
    return {
      speaker: 'Señalización de Portales · Kimu Plaza',
      role: 'Orientación de los 8 Mundos',
      accentColor: '#2ea873',
      lines: [
        '8 Mundos del Valle: Noroeste Matemáticas (Ku) · Noreste Música (Doinu) · Suroeste Euskera (Bira) · Este Ciencia, Galería de Arte y English Harbour · Sur Naturaleza e Historia (Ciudadela del Tiempo).',
        '¡Cada portal abre un mundo 3D distinto con talleres, laboratorios y juegos propios!',
      ],
    };
  }
  if (key === 'plaza_sonora_clue') {
    if (lang === 'eu') {
      return {
        speaker: 'Plaza Sonorako Totema',
        role: 'Igarkizun Harmonikoa',
        accentColor: '#a855f7',
        lines: [
          'Totemeko lau kristalek haraneko melodia sekretua erakusten dute goitik behera: Gorria (Do) → Berdea (Mi) → Urdina (Sol) → Morea (La).',
          'Ibili edo salto egin harri musikalen gainean ordena zehatz horretan domina irabazteko!',
        ],
      };
    }
    if (lang === 'en') {
      return {
        speaker: 'Plaza Sonora Totem',
        role: 'Harmonic Riddle',
        accentColor: '#a855f7',
        lines: [
          'The four crystals reveal the valley’s secret melody from top to bottom: Red (C) → Green (E) → Blue (G) → Purple (A).',
          'Step or jump onto the musical stones in that exact order to unlock the Valley Ear badge!',
        ],
      };
    }
    return {
      speaker: 'Tótem de la Plaza Sonora',
      role: 'Acertijo Armónico',
      accentColor: '#a855f7',
      lines: [
        'Los cuatro cristales del tótem revelan la melodía secreta del valle de arriba hacia abajo: Rojo (Do) → Verde (Mi) → Azul (Sol) → Morado (La).',
        'Camina o salta sobre las piedras musicales en ese orden exacto para despertar el acorde mágico y ganar la insignia "Oído del Valle".',
      ],
    };
  }
  return null;
}

const Viaje=lazy(()=>import('./viaje/Viaje'));
const GelaPlay=lazy(()=>import('./gelak/GelaPlay').then(m=>({default:m.GelaPlay})));
const GrandPlay=lazy(()=>import('./grand/GrandPlay').then(m=>({default:m.GrandPlay})));
const SaberPlay=lazy(()=>import('./saber/SaberPlay').then(m=>({default:m.SaberPlay})));
const TalkPlay=lazy(()=>import('./french/TalkPlay').then(m=>({default:m.TalkPlay})));
const StoryPlay=lazy(()=>import('./aventura/StoryPlay').then(m=>({default:m.StoryPlay})));
const LampPlay=lazy(()=>import('./aventura/StoryPlay').then(m=>({default:m.LampPlay})));
const TimeDesk=lazy(()=>import('./denbora/TimeDesk').then(m=>({default:m.TimeDesk})));
const PastPlay=lazy(()=>import('./denbora/PastPlay').then(m=>({default:m.PastPlay})));
const Tunnel=lazy(()=>import('./denbora/Tunnel').then(m=>({default:m.Tunnel})));
const ParkPlay=lazy(()=>import('./parkea/ParkPlay').then(m=>({default:m.ParkPlay})));
const PostPlay=lazy(()=>import('./grand/PostPlay').then(m=>({default:m.PostPlay})));
/** A few bars for each dance: frequency and when. */
const tune = (id: string): [number, number][] =>
  id === 'dance'
    ? [0, 4, 7, 4, 5, 9, 12, 9, 7, 11, 14, 11, 12, 7, 4, 0].map((n, i) => [392 * 2 ** (n / 12), i * 0.36 - (i % 2) * 0.06])
    : ([[0, 0], [0, 0.5], [3, 0.75], [5, 1.25], [7, 1.75], [7, 2.5], [5, 2.75], [3, 3.25], [2, 3.75], [0, 4.25], [0, 5]] as const).map(([n, at]) => [294 * 2 ** (n / 12), at]);
/** Something worth knowing, a different one each time. */
let told = Math.floor(Math.random() * 97);
const curious = () => {
  const all = Object.values(facts).flat(2);
  return all[(told += 7) % all.length];
};
export default function App({ gameState, setGameState, onMap,onPickHero,initialRun,initialWorld }: {
  onPickHero: () => void;
  initialWorld: WorldId | 'english' | 'french' | null;
  initialRun:Run|null;
  gameState: SavedGameState;
  setGameState: React.Dispatch<React.SetStateAction<SavedGameState>>;
  onMap: () => void;
}) {
  const account = useContext(Account);
  const [atlasOpen,setAtlasOpen]=useState(false);
  const [run,setRun]=useState<Run|null>(initialRun);
  const [atlasLocked,setAtlasLocked]=useState(false);
  const [skyLocked,setSkyLocked]=useState(false);
  /** A big game or the valley post. It owns the screen and the keys while it is open. */
  const [grand,setGrand]=useState<GrandId|'post'|InsideId|`past_${EraId}`|GelaKey|null>(null);
  /** Away in Haizealde. The valley rests until the pupil comes back. */
  const [viaje,setViaje]=useState(false);
  const kimuOpen=useKimu().open;
  const inside=insideOf(grand);
  const era=eraOf(grand);
  const gela=gelaOf(grand);
  // Going to another time, or coming back (null).
  const [trip,setTrip]=useState<{to:EraId|null;from:EraId|null}|null>(null);
  const yearNow=new Date().getFullYear();
  const [stand,setStand]=useState<{id:QuarterId|'talk'|'story'|'lamps'|'park'|'time';i:number}|null>(null);
  const leaveQuarterStand=useCallback(()=>setStand(null),[]);
  const tale=gameState.pedagogical.aventura;
  const storyLit=useStory().lit;
  const phone=usePhone();
  // The valley shows the point of the story where the pupil is.
  useEffect(()=>{
    const on=tale.mode==='story'||tale.chapter>0;
    tellStory({on,chapter:tale.chapter,step:tale.step,litres:0,lit:!on||tale.chapter>0||tale.step>stepIndex('lights'),
      loads:tale.step>stepIndex('share')?(tale.choices.share==='oven'?['oven','fountain']:['school','fountain']):[]});
  },[tale.mode,tale.chapter,tale.step]);
  // Lanterns wait at the fountain while something is about to be forgotten.
  useEffect(()=>{
    if(stand?.id!=='lamps')tellStory({lanterns:dim(tale,today()).length,back:0});
  },[tale.lamps,stand]);
  // Whatever is learnt playing freely lights its lamp too.
  useEffect(()=>{
    if(gather(gameState.pedagogical,today())===tale)return;
    setGameState(g=>({...g,pedagogical:{...g.pedagogical,aventura:gather(g.pedagogical,today())}}));
  },[gameState.pedagogical.grand,gameState.pedagogical.french]);
  const [nest,setNest]=useState(false);
  useEffect(()=>showClock(gameState.pedagogical.denbora),[gameState.pedagogical.denbora]);
  const closeNest=useCallback(()=>setNest(false),[]);
  const leaveGrand=useCallback(()=>setGrand(null),[]);
  const atlas=gameState.pedagogical.atlas;
  const reunion=run?.n===11&&run.day===null&&atlas.results.length===12;
  const expeditionScene=run?(reunion?'exterior':worlds[indexOfRun(run)]):null;
  const posing=!!run&&run.day===null&&run.n%2===1&&atlas.results.length>run.n;
  const [songIndex,setSongIndex]=useState<number|null>(null);
  const [dedication,setDedication]=useState<number|null>(null);
  const waterSong=gameState.pedagogical.waterSong;
  const waterStage=waterSong.results.length;
  const guide=waterSong.tracking?route[waterStage]:undefined;
  const [activeMenu, setActiveMenu] = useState<ActiveMenuTab | null>(null);
  const [activeActivity, setActiveActivity] = useState<AcademyId | null>(null);
  const [activeExplainer, setActiveExplainer] = useState<AcademyId | null>(null);
  const [explainerInitialTab, setExplainerInitialTab] = useState<'machine' | 'lab'>('machine');
  const [activeMiniGame, setActiveMiniGame] = useState<MiniGameId | null>(null);
  const [activeArcadeGame, setActiveArcadeGame] = useState<ArcadeCabinetId | null>(null);
  const [postalStudioOpen, setPostalStudioOpen] = useState(false);
  const [postalStudioInitialPhoto, setPostalStudioInitialPhoto] = useState<{
    dataUrl: string;
    zoneTitle: string;
  } | null>(null);
  const [dailyAdventureOpen, setDailyAdventureOpen] = useState(false);
  const [onboardingMoved, setOnboardingMoved] = useState(false);
  const [onboardingUsedSkill, setOnboardingUsedSkill] = useState(false);
  const [storybookOpen, setStorybookOpen] = useState(false);
  const [cache,setCache]=useState(-1);
  const [challenge, setChallenge] = useState<WorldId | 'daily' | 'stations' | 'district' | 'beacon' | 'studio' | null>(null);
  const hub=useLabs();
  const challengeOpen = challenge !== null||cache!==-1||hub.active;
  const [dialogue, setDialogue] = useState<DialogueSession | null>(null);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [kimuToast, setKimuToast] = useState<{ title: string; message: string } | null>(null);
  const [celebration, setCelebration] = useState<CelebrationEvent | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const prevLevelRef = useRef<number>(
    InventorySystem.getExplorerLevel(gameState.pedagogical.totalPoints).level
  );

  const runtimeRef = useRef(
    createWorldRuntimeState(
      gameState.narrative.scene,
      gameState.narrative.playerPosition.x,
      gameState.narrative.playerPosition.y,
      gameState.narrative.playerPosition.z,
      gameState.narrative.playerYaw,
      gameState.narrative.heli
    )
  );

  if (import.meta.env.DEV) (window as unknown as { __rt: unknown }).__rt = runtimeRef.current;
  if (import.meta.env.DEV) (window as unknown as { __go: unknown }).__go = setGrand;
  if (import.meta.env.DEV) Object.assign(window, { __stand: setStand, __menu: setActiveMenu });

  const [hud, setHud] = useState<HudSnapshot>({
    x: gameState.narrative.playerPosition.x,
    z: gameState.narrative.playerPosition.z,
    playerYaw: gameState.narrative.playerYaw,
    cameraYaw: gameState.narrative.playerYaw - Math.PI,
    zoneTitle: 'Kimu Plaza',
    nearestTarget: null,
    hoverboardActive: false,
    arenaRaceActive: false,
    arenaRaceRingIndex: 0,
    arenaRaceElapsedSec: 0,
  });

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  const language: AppLanguage = gameState.preferences.language ?? 'es';

  const onboardingActive = Boolean(
    !gameState.narrative.onboardingCompleted && gameState.pedagogical.aventura.mode !== 'story' && !run && songIndex === null && dedication === null
  );
  const onboardingProgress: OnboardingProgress = useMemo(
    () => ({
      moved: onboardingMoved || gameState.narrative.collectedStars.length > 0,
      collectedStar: gameState.narrative.collectedStars.length > 0,
      usedSkill: onboardingUsedSkill,
      enteredPortal:
        (gameState.narrative.visitedWorlds ?? []).length > 0 ||
        gameState.narrative.scene !== 'exterior',
    }),
    [
      onboardingMoved,
      onboardingUsedSkill,
      gameState.narrative.collectedStars.length,
      gameState.narrative.visitedWorlds,
      gameState.narrative.scene,
    ]
  );

  useEffect(() => {
    if (
      !onboardingActive ||
      !onboardingProgress.moved ||
      !onboardingProgress.collectedStar ||
      !onboardingProgress.usedSkill ||
      !onboardingProgress.enteredPortal
    ) {
      return;
    }
    const t = translator(language);
    AudioManager.playSuccess();
    runtimeRef.current.kimuCelebrateTimer = 2.6;
    setGameState((prev) => {
      if (prev.narrative.onboardingCompleted) return prev;
      return {
        ...prev,
        narrative: { ...prev.narrative, onboardingCompleted: true },
        pedagogical: {
          ...prev.pedagogical,
          totalPoints: prev.pedagogical.totalPoints + 100,
          coins: (prev.pedagogical.coins ?? 0) + 50,
        },
      };
    });
    setCelebration({
      id: `onboarding_done_${Date.now()}`,
      kind: 'quest_complete',
      subtitle: t('Guía de Kimu Completada', 'Kimuren Gida Osatuta', 'Kimu Guide Completed'),
      title: t('¡Bienvenido al Valle!', 'Ongi etorri Haranera!', 'Welcome to the Valley!'),
      rewardText: t('+100 XP · +50 monedas', '+100 XP · +50 txanpon', '+100 XP · +50 coins'),
      accentColor: '#34d399',
    });
  }, [onboardingActive, onboardingProgress, language, setGameState]);

  const crystals = useMemo(() => subjects
    .filter(id => lights(gameState.pedagogical.journey, id) === levels)
    .map(id => landmarks[id].color), [gameState.pedagogical.journey]);
  const allQuests = useMemo(
    () => QuestEngine.evaluateAllQuests(gameState.narrative, gameState.pedagogical, language),
    [gameState.narrative, gameState.pedagogical, language]
  );

  const activeQuest = useMemo(
    () => QuestEngine.evaluateActiveQuest(gameState.narrative, gameState.pedagogical, language),
    [gameState.narrative, gameState.pedagogical, language]
  );
  const allQuestsRef = useRef(allQuests);
  allQuestsRef.current = allQuests;
  const activeQuestRef = useRef(activeQuest);
  activeQuestRef.current = activeQuest;

  const showToast = useCallback((title: string, message: string, durationMs = 4600) => {
    setKimuToast({ title, message });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setKimuToast(null);
    }, durationMs);
  }, []);

  const creditDailyGoal = useCallback(
    (kind: DailyGoalEventKind) => {
      const cur = gameStateRef.current;
      const preview = recordDailyAdventureEvent(cur, kind);
      setGameState((prev) => recordDailyAdventureEvent(prev, kind).nextState);
      if (preview.newlyCompletedGoals.length > 0) {
        const goal = preview.newlyCompletedGoals[0];
        const t = translator(cur.preferences.language ?? 'es');
        AudioManager.playSuccess();
        runtimeRef.current.kimuCelebrateTimer = 2.0;
        showToast(
          preview.chestReady
            ? t(
                '¡Cofre Diario de Kimu listo!',
                'Kimuren Eguneroko Kutxa prest!',
                'Kimu’s Daily Chest is ready!'
              )
            : t(
                `Aventura del Día · ${goal.title}`,
                `Eguneroko Abentura · ${goal.title}`,
                `Daily Adventure · ${goal.title}`
              ),
          preview.chestReady
            ? t(
                `+${preview.xpAwarded} XP · +${preview.coinsAwarded} monedas · Abre «Hoy 3/3» para recoger tu tesoro.`,
                `+${preview.xpAwarded} XP · +${preview.coinsAwarded} txanpon · Ireki «Gaur 3/3» altxorra hartzeko.`,
                `+${preview.xpAwarded} XP · +${preview.coinsAwarded} coins · Open “Today 3/3” to claim your chest.`
              )
            : t(
                `Reto diario completado (+${preview.xpAwarded} XP · +${preview.coinsAwarded} monedas).`,
                `Eguneroko erronka osatuta (+${preview.xpAwarded} XP · +${preview.coinsAwarded} txanpon).`,
                `Daily goal completed (+${preview.xpAwarded} XP · +${preview.coinsAwarded} coins).`
              ),
          4800
        );
      }
    },
    [showToast]
  );

  useEffect(() => {
    const speaker = songIndex === null ? null : route[songIndex];
    runtimeRef.current.closeUp = speaker && songIndex !== null
      ? { x: speaker.x, z: speaker.z, reveal: waterStage > songIndex ? waterStage : undefined }
      : null;
    // The person who is speaking gestures while the dialogue is open.
    runtimeRef.current.talking = dialogue ? (WORLD_NPCS.find((n) => n.name === dialogue.speaker)?.id ?? 'kimu') : null;
    runtimeRef.current.expedition=!!run;
    runtimeRef.current.pose=posing;
    runtimeRef.current.controlsLocked = Boolean(kimuOpen || atlasOpen || atlasLocked || trip || skyLocked || stand ||
      songIndex!==null || dedication!==null ||
      activeMenu ||
        activeActivity ||
        activeExplainer ||
        activeMiniGame ||
        activeArcadeGame ||
        postalStudioOpen ||
        dailyAdventureOpen ||
        storybookOpen ||
        challengeOpen ||
        dialogue ||
        isTransitioning
    );
    if (runtimeRef.current.controlsLocked) {
      const inp = runtimeRef.current.input;
      inp.joystickX = inp.joystickY = 0;
      inp.forward = false;
      inp.backward = false;
      inp.left = false;
      inp.right = false;
      inp.sprint = false;
      inp.jumpPressed = false;
      inp.up = inp.down = false;
    }
  }, [
    kimuOpen,stand,songIndex,waterStage,dedication,activeMenu,atlasOpen,atlasLocked,trip,skyLocked,run,posing,
    activeActivity,
    activeExplainer,
    activeMiniGame,
    activeArcadeGame,
    postalStudioOpen,
    dailyAdventureOpen,
    storybookOpen,
    challengeOpen,
    dialogue,
    isTransitioning,
  ]);

  // Trigger joyful celebration banner automatically when explorer levels up
  useEffect(() => {
    const info = InventorySystem.getExplorerLevel(gameState.pedagogical.totalPoints);
    if (info.level > prevLevelRef.current && songIndex===null && !run && !grand) {
      const ui = getUiCopy(language);
      const rankTitle = getExplorerLevelTitle(info.level, language);
      AudioManager.playSuccess();
      runtimeRef.current.kimuCelebrateTimer = 2.4;
      setCelebration({
        id: `lv_${info.level}_${Date.now()}`,
        kind: 'level_up',
        subtitle: `${ui.celebLevelUpSub} (${ui.levelPrefix}${info.level})`,
        title: rankTitle,
        rewardText: `${info.currentXp} XP · IkasiGune World`,
        accentColor: '#34d399',
      });
    }
    prevLevelRef.current = info.level;
  }, [gameState.pedagogical.totalPoints, language]);

  useEffect(() => {
    if (!gameState.narrative.talkedToKimuIntro && !guide && gameState.narrative.onboardingCompleted) {
      const t = translator(language);
      const controls = gameState.preferences.showTouchControls
        ? t('Muévete con el mando izquierdo y desliza a la derecha para mirar.',
            'Mugitu ezkerreko agintearekin eta arrastatu eskuinaldean ingurua ikusteko.',
            'Use the left stick to move and swipe on the right to look around.')
        : t('Muévete con las flechas, arrastra para mirar y pulsa E para hablar.',
            'Mugitu geziekin, arrastatu ingurua ikusteko eta sakatu E hitz egiteko.',
            'Move with the arrow keys, drag to look around and press E to talk.');
      showToast('Kimu · IkasiGune World', controls, 6200);
    }
    return () => { if (toastTimerRef.current) clearTimeout(toastTimerRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const transitionToScene = useCallback(
    (
      nextScene: SceneId,
      spawnPos: [number, number, number],
      spawnYaw = Math.PI,
      discoverDistrict?: DistrictId
    ) => {
      AudioManager.playUiClick();
      setIsTransitioning(true);
      setActiveMenu(null);
      setActiveExplainer(null);
      setActiveMiniGame(null);
      setActiveArcadeGame(null);
      setPostalStudioOpen(false);
      setPostalStudioInitialPhoto(null);
      setDailyAdventureOpen(false);
      setStorybookOpen(false);
      setDialogue(null);
      runtimeRef.current.arenaRaceActive = false;
      runtimeRef.current.portalCooldownUntil = performance.now() + 1800;
      if (nextScene !== 'exterior') {
        runtimeRef.current.hoverboardActive = false;
      }

      const isPortalWorld =
        nextScene === 'ku' ||
        nextScene === 'doinu' ||
        nextScene === 'bira' ||
        nextScene === 'zientzia' ||
        nextScene === 'natura' ||
        nextScene === 'historia' ||
        nextScene === 'french' || nextScene === 'english'||nextScene === 'arte';

      window.setTimeout(() => {
        runtimeRef.current.scene = nextScene;
        runtimeRef.current.teleportQueue = {
          x: spawnPos[0],
          y: spawnPos[1],
          z: spawnPos[2],
          yaw: spawnYaw,
        };
        runtimeRef.current.kimuPos.set(spawnPos[0] + 1.4, spawnPos[1] + 1.65, spawnPos[2] - 1.0);

        let justUnlockedVoyager = false;
        setGameState((prev) => {
          const discovered =
            discoverDistrict && !prev.narrative.discoveredPlaces.includes(discoverDistrict)
              ? [...prev.narrative.discoveredPlaces, discoverDistrict]
              : prev.narrative.discoveredPlaces;
          const prevVisited = prev.narrative.visitedWorlds ?? [];
          const nextVisited =
            isPortalWorld && !prevVisited.includes(nextScene)
              ? [...prevVisited, nextScene]
              : prevVisited;
          const unlockVoyager =
            nextVisited.length >= 4 && !prev.pedagogical.earnedBadges.includes('portal_voyager');
          if (unlockVoyager) {
            justUnlockedVoyager = true;
          }
          return {
            ...prev,
            narrative: {
              ...prev.narrative,
              scene: nextScene,
              playerPosition: { x: spawnPos[0], y: spawnPos[1], z: spawnPos[2] },
              playerYaw: spawnYaw,
              discoveredPlaces: discovered,
              visitedWorlds: nextVisited,
            },
            pedagogical: unlockVoyager
              ? {
                  ...prev.pedagogical,
                  earnedBadges: [...prev.pedagogical.earnedBadges, 'portal_voyager'],
                  totalPoints: prev.pedagogical.totalPoints + 100,
                }
              : prev.pedagogical,
          };
        });

        window.setTimeout(() => {
          setIsTransitioning(false);
          if (justUnlockedVoyager) {
            const curLang: AppLanguage = gameStateRef.current.preferences.language ?? 'es';
            const t = translator(curLang);
            AudioManager.playSuccess();
            runtimeRef.current.kimuCelebrateTimer = 2.4;
            setCelebration({
              id: `portal_voyager_${Date.now()}`,
              kind: 'badge_unlocked',
              subtitle: t(
                'Insignia Desbloqueada · Mundos Dimensionales',
                'Domina Desblokeatuta · Mundu Dimentsionalak',
                'Badge Unlocked · Dimensional Worlds'
              ),
              title: t('Viajero de los Mundos', 'Munduen Bidaiaria', 'Portal Voyager'),
              rewardText: t(
                '+100 XP por cruzar los Portales Dimensionales',
                '+100 XP Atari Dimentsionalak zeharkatzeagatik',
                '+100 XP for crossing the Dimensional Portals'
              ),
              accentColor: '#38bdf8',
            });
          }
        }, 180);
      }, 180);
    },
    []
  );

  useEffect(() => {
    if(initialWorld) {
      transitionToScene(initialWorld,[0,0,11.2],Math.PI,initialWorld==='zientzia'?'zientzia_gunea':initialWorld);
    }
  },[initialWorld,transitionToScene]);

  useEffect(()=>{
    if(!expeditionScene)return;
    const dest=expeditionScene;
    setCelebration(null);
    const rt=runtimeRef.current;
    rt.cameraPitch=.23;
    rt.cameraDistance=7.6;
    rt.hoverboardActive=false;
    if(dest==='exterior')transitionToScene(dest,[0,0,8],0,'kimu_plaza');
    else transitionToScene(dest,[0,0,11.2],Math.PI,dest==='zientzia'?'zientzia_gunea':dest);
  },[run,expeditionScene,transitionToScene]);
  const visitSong = () => {
    if(isTransitioning || runtimeRef.current.arenaRaceActive)return;
    const person=route[waterStage];
    if(!person){setSongIndex(route.length);return;}
    const pos=runtimeRef.current.playerPos;
    if(Math.hypot(person.x-pos.x,person.z-pos.z)<=3.9) {
      setSongIndex(waterStage);
      return;
    }
    const [x,z]=landings[waterStage];
    transitionToScene('exterior',[x,0,z],Math.atan2(person.x-x,person.z-z));
  };
  const endFestival = useCallback(()=>{
    runtimeRef.current.festivalStart=null;
    setDedication(null);
  },[]);
  const savePosition = useCallback(() => {
    const rt = runtimeRef.current;
    if (rt.teleportQueue || stage.on) return;
    const { x, y, z } = rt.playerPos;
    const yaw = rt.playerYaw;
    const heli = savedSpot(rt.heli);
    setGameState(prev => {
      const pos = prev.narrative.playerPosition;
      const was = prev.narrative.heli ?? homeSpot;
      if (Math.hypot(was.x - heli.x, was.y - heli.y, was.z - heli.z) < 0.05 && Math.hypot(pos.x - x, pos.z - z) < 0.1 && Math.abs(prev.narrative.playerYaw - yaw) < 0.05) return prev;
      return {...prev, narrative:{...prev.narrative, playerPosition:{x,y,z}, playerYaw:yaw, heli}};
    });
  }, [setGameState]);

  // Instant 60 Hz gameplay trigger handlers invoked by WorldTriggers60Hz inside R3F useFrame
  const handleMelodySolved60Hz = useCallback(() => {
    const curState = gameStateRef.current;
    const rt = runtimeRef.current;
    const curLang: AppLanguage = curState.preferences.language ?? 'es';
    const t = translator(curLang);
    AudioManager.playMelodySolved();
    rt.kimuCelebrateTimer = 2.4;
    const alreadySolved = curState.narrative.melodyPuzzleSolved;
    showToast(
      t(
        '¡Melodía Secreta del Valle despertada!',
        'Haraneko Melodia Sekretua esnatuta!',
        'Secret Valley Melody Awakened!'
      ),
      alreadySolved
        ? t(
            '¡Do · Mi · Sol · La! Qué armonía tan brillante en la Plaza Sonora.',
            'Do · Mi · Sol · La! Zein harmonia distiratsua Plaza Sonoran.',
            'C · E · G · A! What a bright harmony in Plaza Sonora.'
          )
        : t(
            'Has tocado Do · Mi · Sol · La · Insignia "Oído del Valle" +100 XP.',
            'Do · Mi · Sol · La jo duzu · "Haraneko Belarria" domina +100 XP.',
            'You played C · E · G · A · "Valley Ear" badge +100 XP.'
          ),
      5400
    );
    if (!alreadySolved) {
      setGameState((prev) => ({
        ...prev,
        narrative: { ...prev.narrative, melodyPuzzleSolved: true },
        pedagogical: {
          ...prev.pedagogical,
          earnedBadges: prev.pedagogical.earnedBadges.includes('melody_keeper')
            ? prev.pedagogical.earnedBadges
            : [...prev.pedagogical.earnedBadges, 'melody_keeper'],
          totalPoints: prev.pedagogical.totalPoints + 100,
        },
      }));
    }
  }, [showToast]);

  const handleCollectStar60Hz = useCallback(
    (starId: string) => {
      const curState = gameStateRef.current;
      if (curState.narrative.collectedStars.includes(starId)) return;
      const star = COLLECTIBLE_STARS.find((s) => s.id === starId);
      if (!star) return;
      const curLang: AppLanguage = curState.preferences.language ?? 'es';
      const t = translator(curLang);
      AudioManager.playStarCollect();
      runtimeRef.current.kimuCelebrateTimer = 1.4;
      const nextCount = curState.narrative.collectedStars.length + 1;
      showToast(
        t(
          `¡${star.label} recogida! (${nextCount}/${COLLECTIBLE_STARS.length})`,
          `Jakintza Izarra bilduta! (${nextCount}/${COLLECTIBLE_STARS.length})`,
          `Knowledge Star collected! (${nextCount}/${COLLECTIBLE_STARS.length})`
        ),
        t(
          '+30 XP de Exploración · Sigue buscando por puentes, plataformas y montes.',
          '+30 Esplorazio XP · Jarraitu zubi, plataforma eta mendietan bilatzen.',
          '+30 Exploration XP · Keep searching across bridges, platforms, and hills.'
        ),
        4200
      );
      setGameState((prev) => {
        if (prev.narrative.collectedStars.includes(starId)) return prev;
        const nextStars = [...prev.narrative.collectedStars, starId];
        const unlockHunter =
          nextStars.length >= 6 && !prev.pedagogical.earnedBadges.includes('star_hunter');
        return {
          ...prev,
          narrative: {
            ...prev.narrative,
            collectedStars: nextStars,
          },
          pedagogical: {
            ...prev.pedagogical,
            totalPoints: prev.pedagogical.totalPoints + 30 + (unlockHunter ? 80 : 0),
            coins: (prev.pedagogical.coins ?? 0) + 25,
            earnedBadges: unlockHunter
              ? [...prev.pedagogical.earnedBadges, 'star_hunter']
              : prev.pedagogical.earnedBadges,
          },
        };
      });
      creditDailyGoal('explore');
    },
    [creditDailyGoal, showToast]
  );

  const handleTrail = useCallback(
    (id: string) => {
      const today = getTodayDateKey();
      const t = translator(gameStateRef.current.preferences.language ?? 'es');
      AudioManager.playSuccess();
      runtimeRef.current.kimuCelebrateTimer = 2;
      showToast(
        t('¡Sendero completo!', 'Bidea osatuta!', 'Trail complete!'),
        t('Has recogido todas sus chispas. +15 monedas · +15 XP', 'Txinparta guztiak bildu dituzu. +15 txanpon · +15 XP', 'You collected every spark. +15 coins · +15 XP'),
        3200
      );
      setGameState((prev) => {
        const old = prev.narrative.trailDay;
        const ids = old?.dateKey === today ? old.ids : [];
        if (ids.includes(id)) return prev;
        return {
          ...prev,
          narrative: { ...prev.narrative, trailDay: { dateKey: today, ids: [...ids, id] } },
          pedagogical: {
            ...prev.pedagogical,
            coins: (prev.pedagogical.coins ?? 0) + 15,
            totalPoints: prev.pedagogical.totalPoints + 15,
          },
        };
      });
    },
    [showToast, setGameState]
  );
  const trailDay = gameState.narrative.trailDay;
  const trailsDone = useMemo(() => (trailDay?.dateKey === getTodayDateKey() ? trailDay.ids : []), [trailDay]);

  const handleArenaRingPass60Hz = useCallback(
    (ringIndex: number, finished: boolean, finalTimeSec?: number) => {
      AudioManager.playRingPass(ringIndex);
      if (!finished || finalTimeSec === undefined) return;
      const curState = gameStateRef.current;
      const curLang: AppLanguage = curState.preferences.language ?? 'es';
      const t = translator(curLang);
      runtimeRef.current.kimuCelebrateTimer = 2.4;
      AudioManager.playSuccess();
      const medal = getArenaMedal(finalTimeSec);
      const medalLabel = medal ? ` · ${getLocalizedArenaMedal(medal, curLang)}` : '';
      showToast(
        t(
          `¡Carrera del Arena en ${finalTimeSec}s${medalLabel}!`,
          `Arenako lasterketa ${finalTimeSec}s-tan${medalLabel}!`,
          `Arena Race in ${finalTimeSec}s${medalLabel}!`
        ),
        medal === 'gold'
          ? t(
              '¡Tiempo récord de Oro (≤22s)! Insignia Relámpago de Oro +80 XP extra.',
              'Urrezko errekorra (≤22s)! Urrezko Tximista domina +80 XP gehigarri.',
              'Gold Medal record (≤22s)! Golden Lightning badge +80 bonus XP.'
            )
          : t(
              'Has atravesado los 8 anillos luminosos · Baja de 22s para lograr el Oro.',
              '8 eraztun argitsuak zeharkatu dituzu · Jaitsi 22s-tik behera Urrea lortzeko.',
              'You flew through all 8 rings · Beat 22s to claim the Gold Medal.'
            ),
        5600
      );
      setGameState((prev) => {
        const prevBest = prev.narrative.bestArenaTimeSec;
        const bestTime = prevBest === null ? finalTimeSec : Math.min(prevBest, finalTimeSec);
        const hasBadge = prev.pedagogical.earnedBadges.includes('arena_athlete');
        const unlockGold = medal === 'gold' && !prev.pedagogical.earnedBadges.includes('arena_gold');
        const nextBadges = [...prev.pedagogical.earnedBadges];
        if (!hasBadge) nextBadges.push('arena_athlete');
        if (unlockGold) nextBadges.push('arena_gold');
        return {
          ...prev,
          narrative: {
            ...prev.narrative,
            bestArenaTimeSec: bestTime,
          },
          pedagogical: {
            ...prev.pedagogical,
            earnedBadges: nextBadges,
            totalPoints: prev.pedagogical.totalPoints + (hasBadge ? 40 : 120) + (unlockGold ? 80 : 0),
            coins: (prev.pedagogical.coins ?? 0) + (medal === 'gold' ? 45 : medal === 'silver' ? 30 : 20),
          },
        };
      });
    },
    [showToast]
  );

  const handleFindGaltzagorri60Hz = useCallback(
    (galtzagorriId: string) => {
      const curState = gameStateRef.current;
      const prevFound = curState.narrative.foundGaltzagorris ?? [];
      if (prevFound.includes(galtzagorriId)) return;
      const g = GALTZAGORRI_HIDEOUTS.find((item) => item.id === galtzagorriId);
      if (!g) return;
      const curLang: AppLanguage = curState.preferences.language ?? 'es';
      const t = translator(curLang);
      AudioManager.playDiscovery();
      runtimeRef.current.kimuCelebrateTimer = 2.0;
      const nextCount = prevFound.length + 1;
      const foundAll = nextCount >= GALTZAGORRI_HIDEOUTS.length;
      showToast(
        `${g.name[curLang]} (${nextCount}/${GALTZAGORRI_HIDEOUTS.length})`,
        foundAll
          ? t(
              '¡Has encontrado a los 6 galtzagorris! Insignia Amigo de los Galtzagorris +140 XP.',
              '6 galtzagorriak aurkitu dituzu! Galtzagorrien Laguna domina +140 XP.',
              'You found all 6 galtzagorris! Friend of the Galtzagorris badge +140 XP.'
            )
          : `${g.hint[curLang]} · +40 XP · +35`,
        4800
      );
      setGameState((prev) => {
        const curList = prev.narrative.foundGaltzagorris ?? [];
        if (curList.includes(galtzagorriId)) return prev;
        const nextList = [...curList, galtzagorriId];
        const unlockBadge =
          nextList.length >= GALTZAGORRI_HIDEOUTS.length &&
          !prev.pedagogical.earnedBadges.includes('galtzagorri_finder');
        return {
          ...prev,
          narrative: {
            ...prev.narrative,
            foundGaltzagorris: nextList,
          },
          pedagogical: {
            ...prev.pedagogical,
            totalPoints: prev.pedagogical.totalPoints + 40 + (unlockBadge ? 100 : 0),
            coins: (prev.pedagogical.coins ?? 0) + 35 + (unlockBadge ? 65 : 0),
            earnedBadges: unlockBadge
              ? [...prev.pedagogical.earnedBadges, 'galtzagorri_finder']
              : prev.pedagogical.earnedBadges,
          },
        };
      });
      creditDailyGoal('explore');
    },
    [creditDailyGoal, showToast]
  );

  const handleCollectRelic60Hz = useCallback(
    (relicId: string) => {
      const curState = gameStateRef.current;
      const collectedRelics = curState.narrative.collectedRelics ?? [];
      if (collectedRelics.includes(relicId)) return;
      const relic = WORLD_RELICS.find((r) => r.id === relicId);
      if (!relic) return;
      const curLang: AppLanguage = curState.preferences.language ?? 'es';
      AudioManager.playStarCollect();
      runtimeRef.current.kimuCelebrateTimer = 1.8;
      const nextTotal = collectedRelics.length + 1;
      showToast(
        `${relic.label[curLang]} (${nextTotal}/${WORLD_RELICS.length})`,
        `${relic.hint[curLang]} · +50 XP`,
        4800
      );
      setGameState((prev) => {
        const prevRelics = prev.narrative.collectedRelics ?? [];
        if (prevRelics.includes(relicId)) return prev;
        return {
          ...prev,
          narrative: {
            ...prev.narrative,
            collectedRelics: [...prevRelics, relicId],
          },
          pedagogical: {
            ...prev.pedagogical,
            totalPoints: prev.pedagogical.totalPoints + 50,
            coins: (prev.pedagogical.coins ?? 0) + 50,
          },
        };
      });
      creditDailyGoal('explore');
    },
    [creditDailyGoal, showToast]
  );

  const handlePortalEnter60Hz = useCallback(
    (dest: Exclude<SceneId, 'exterior' | 'etxea'>, districtId: DistrictId) => {
      transitionToScene(dest, [0, 0, 11.2], Math.PI, districtId);
    },
    [transitionToScene]
  );

  const handlePortalReturn60Hz = useCallback(
    (fromScene: Exclude<SceneId, 'exterior' | 'etxea'>) => {
      const districtId: DistrictId = fromScene === 'zientzia' ? 'zientzia_gunea' : fromScene;
      const school = SCHOOL_REGISTRY[districtId] ?? SCHOOL_REGISTRY.kimu_plaza;
      const [rx, , rz] = school.exteriorReturnPosition;
      const returnYaw = Math.atan2(-rx, -rz);
      transitionToScene('exterior', school.exteriorReturnPosition, returnYaw);
    },
    [transitionToScene]
  );

  // Calm HUD & District Discovery sync (hot pickups & portals run at 60 Hz inside WorldTriggers60Hz)
  useEffect(() => {
    const interval = window.setInterval(() => {
      const rt = runtimeRef.current;
      if (rt.controlsLocked) return;
      const curState = gameStateRef.current;
      const px = rt.playerPos.x;
      const pz = rt.playerPos.z;

      const curLang: AppLanguage = curState.preferences.language ?? 'es';
      const rawTarget = InteractionSystem.findNearest(
        rt.scene,
        px,
        pz,
        rt.kimuPos,
        rt.npcPositions,
        rt.playerPos.y,
        rt.heli
      );
      const inHeli = aboard(rt);
      let nearestTarget = rawTarget && !inHeli ? localizeInteractable(rawTarget, curLang) : null;
      if (inHeli && rt.isGrounded) {
        const t = translator(curLang);
        nearestTarget = { id: 'heli_leave', scene: 'exterior', type: 'flight', position: [px, 0, pz], radius: reach, label: t('Bajar del helicóptero', 'Helikopterotik jaitsi', 'Get out of the helicopter'), sublabel: t('Se queda aquí', 'Hemen geratuko da', 'It stays here') };
      } else if (nearestTarget?.id === 'valley_helipad') {
        const where = bearing(helipad, rt.heli, curLang);
        nearestTarget.sublabel = translator(curLang)(`Está ${where}`, `${where} dago`, `It is ${where}`);
      }

      let zoneTitle = getUiCopy(curLang).valleyLabel;
      if (rt.scene === 'exterior') {
        for (let i = 0; i < ALL_DISTRICTS.length; i++) {
          const d = ALL_DISTRICTS[i];
          const dist = Math.hypot(px - d.position[0], pz - d.position[2]);
          if (dist <= d.discoveryRadius) {
            const dCopy = getDistrictCopy(d.id, curLang);
            zoneTitle = dCopy.name.split(' — ')[0];
            if (!curState.narrative.discoveredPlaces.includes(d.id)) {
              AudioManager.playDiscovery();
              rt.kimuCelebrateTimer = 1.6;
              showToast(`${getUiCopy(curLang).discoveredLabel} · ${dCopy.name}`, dCopy.description, 5200);
              setGameState((prev) => {
                if (prev.narrative.discoveredPlaces.includes(d.id)) return prev;
                return {
                  ...prev,
                  narrative: {
                    ...prev.narrative,
                    discoveredPlaces: [...prev.narrative.discoveredPlaces, d.id],
                  },
                };
              });
            }
            break;
          }
        }
      } else {
        zoneTitle = getSceneTitle(rt.scene, curLang);
      }

      if (rt.hasMovedOrJumped) {
        setOnboardingMoved((prev) => (prev ? prev : true));
      }

      setHud((previous) => {
        if (
          Math.abs(previous.x - px) < 0.04 &&
          Math.abs(previous.z - pz) < 0.04 &&
          Math.abs(previous.cameraYaw - rt.cameraYaw) < 0.02 &&
          Math.abs(previous.playerYaw - rt.playerYaw) < 0.02 &&
          previous.zoneTitle === zoneTitle &&
          previous.nearestTarget?.id === nearestTarget?.id &&
          previous.nearestTarget?.label === nearestTarget?.label &&
          previous.hoverboardActive === rt.hoverboardActive &&
          !previous.arenaRaceActive &&
          !rt.arenaRaceActive
        ) {
          return previous;
        }
        return {
          x: px,
          z: pz,
          playerYaw: rt.playerYaw,
          cameraYaw: rt.cameraYaw,
          zoneTitle,
          nearestTarget,
          hoverboardActive: rt.hoverboardActive,
          arenaRaceActive: rt.arenaRaceActive,
          arenaRaceRingIndex: rt.arenaRaceRingIndex,
          arenaRaceElapsedSec: rt.arenaRaceElapsedSec,
        };
      });
    }, 120);

    const saveInterval = window.setInterval(savePosition, 2500);

    return () => {
      window.clearInterval(interval);
      window.clearInterval(saveInterval);
    };
  }, [showToast, savePosition]);

  /** What the helicopter says only once per visit. */
  const heliTold = useRef(new Set<string>());
  const heliSays = useCallback((id: string, title: string, text: string, ms: number, always = false) => {
    if (!always && heliTold.current.has(id)) return;
    heliTold.current.add(id);
    showToast(title, text, ms);
  }, [showToast]);

  const boardHelicopter = useCallback(() => {
    const rt = runtimeRef.current, h = rt.heli;
    if (rt.scene !== 'exterior' || aboard(rt) || h.to) return;
    const t = translator(gameStateRef.current.preferences.language ?? 'es');
    if (Math.hypot(rt.playerPos.x - h.x, rt.playerPos.z - h.z) > reach || Math.abs(rt.playerPos.y - h.y) > 1.5) {
      // Tapped from a few steps away: walk up to the door.
      rt.auto = [stepOff(h)];
      return;
    }
    if (!rt.isGrounded) return;
    rt.auto = null;
    rt.perch = null;
    rt.playerPos.set(h.x, h.y, h.z);
    rt.playerVel.set(0, 0, 0);
    rt.playerYaw = h.yaw;
    rt.cameraRecenterTimer = 0.48;
    rt.vehicle = 'helikoptero';
    rt.hoverboardActive = true;
    rt.mounted = 0;
    setOnboardingUsedSkill(true);
    AudioManager.playHoverToggle(true);
    heliSays('fly', t('Helicóptero', 'Helikopteroa', 'Helicopter'), t('Mantén Subir o Espacio para despegar. Con el aro verde en el suelo puedes aterrizar y dejarlo ahí.',
      'Eutsi Igo edo zuriune-barrari aireratzeko. Lurreko uztaia berdea bada, lurreratu eta bertan utz dezakezu.',
      'Hold Up or Space to take off. Where the ring on the ground is green you can land and leave it there.'), 6500);
  }, [heliSays]);

  const leaveHelicopter = useCallback(() => {
    const rt = runtimeRef.current, h = rt.heli;
    if (!aboard(rt)) return;
    const t = translator(gameStateRef.current.preferences.language ?? 'es');
    const title = t('Helicóptero', 'Helikopteroa', 'Helicopter');
    const { x, y, z } = rt.playerPos;
    const jump = !rt.isGrounded;
    if (jump && y - groundHeightAt(x, z, 'exterior', y) < chuteAt + 1) {
      heliSays('low', title, t('Aterriza para bajar, o sube más para saltar en paracaídas.', 'Lurreratu jaisteko, edo igo gehiago jauzgailuz salto egiteko.', 'Land to get out, or climb higher to jump with a parachute.'), 3200, true);
      return;
    }
    const room = jump || fits(x, z, y);
    rt.hoverboardActive = false;
    rt.vehicle = rt.own;
    Object.assign(h, { x, y, z, yaw: rt.playerYaw });
    tend(rt, 0);
    const spot = h.to ?? h;
    // Step out on the side that is free. In the air, far enough from the blades.
    const [sx, sz] = jump ? [x + Math.cos(rt.playerYaw) * 3.6, z - Math.sin(rt.playerYaw) * 3.6] : stepOff(room ? spot : h);
    rt.playerPos.set(sx, y, sz);
    rt.playerVel.set(0, 0, 0);
    AudioManager.playHoverToggle(false);
    savePosition();
    if (jump) heliSays('jump', t('¡A saltar!', 'Salto!', 'Jump!'), t('El helicóptero baja solo: el aire que sube hace girar las palas y lo frena. Se llama autorrotación.',
      'Helikopteroa bakarrik jaisten da: gora datorren aireak palak biratzen ditu eta balaztatu egiten du. Autorrotazioa deitzen da.',
      'The helicopter comes down alone: the rising air turns its blades and slows it. That is called autorotation.'), 6500);
    else if (!room) heliSays('tight', title, t('Aquí no cabía. Se ha apartado al hueco libre más cercano.', 'Hemen ez zen sartzen. Hurbilen dagoen leku librera joan da.', 'There was no room here. It has moved to the nearest free spot.'), 4200, true);
    else heliSays('stay', title, t('Se queda aquí esperándote. Búscalo en el mapa redondo.', 'Hemen geratuko da zure zain. Bilatu mapa biribilean.', 'It will wait for you here. Look for it on the round map.'), 4600);
  }, [heliSays, savePosition]);

  const callHelicopter = useCallback(() => {
    const rt = runtimeRef.current;
    if (aboard(rt) || rt.heli.to || !awayFromPad(rt.heli)) return;
    const lang = gameStateRef.current.preferences.language ?? 'es';
    const t = translator(lang);
    const where = bearing(helipad, rt.heli, lang);
    callBack(rt.heli);
    AudioManager.playKimuChirp();
    savePosition();
    showToast(t('Kimu lo trae', 'Kimuk dakar', 'Kimu brings it back'), t(`Estaba ${where}. Ya viene por control remoto.`, `${where} zegoen. Urrutiko agintez dator.`, `It was ${where}. It is on its way by remote control.`), 4600);
  }, [savePosition, showToast]);

  const handleToggleHoverboard = useCallback(() => {
    const rt = runtimeRef.current;
    if (aboard(rt)) return leaveHelicopter();
    const curLang: AppLanguage = gameStateRef.current.preferences.language ?? 'es';
    const t = translator(curLang);
    if (rt.scene === 'etxea') {
      showToast(
        t('Solo al aire libre', 'Kanpoaldean bakarrik', 'Outdoors only'),
        t(
          'El Eco-Patinete Volador se usa en el valle y en los Mundos.',
          'Eko-Aeropatinetea haranean eta Munduetan erabiltzen da.',
          'The Eco-Hoverboard is used outdoors in the valley and worlds.'
        ),
        2800
      );
      return;
    }
    const saved = vehicleById(gameStateRef.current.narrative.vehicle);
    const ride = vehicleProgress(saved, gameStateRef.current).open ? saved : vehicles[0];
    const next = !rt.hoverboardActive;
    rt.own = rt.vehicle = ride.id;
    rt.hoverboardActive = next;
    setOnboardingUsedSkill(true);
    AudioManager.playHoverToggle(next);
    if (next) {
      rt.kimuCelebrateTimer = 0.8;
      showToast(
        rt.scene === 'exterior' ? ride.name[curLang] : vehicles[0].name[curLang],
        t(
          'Por los senderos de color irás más rápido.',
          'Koloretako bideetan azkarrago joango zara.',
          'You go faster on the coloured trails.'
        ),
        2800
      );
    }
  }, [showToast, leaveHelicopter]);

  const handlePickVehicle = useCallback(
    (id: VehicleId) => {
      if (vehicleById(id).found || !vehicleProgress(vehicleById(id), gameStateRef.current).open) return;
      const rt = runtimeRef.current;
      rt.own = rt.vehicle = id;
      rt.hoverboardActive = rt.scene !== 'etxea';
      setOnboardingUsedSkill(true);
      AudioManager.playHoverToggle(true);
      setGameState((prev) => ({ ...prev, narrative: { ...prev.narrative, vehicle: id } }));
    },
    [setGameState]
  );

  const handleCourse = useCallback((c: Course, seconds: number) => {
    const out = finishCourse(gameStateRef.current.pedagogical, c, seconds);
    AudioManager.playSuccess();
    tellSky({ course: null, done: { id: c.id, seconds, stars: out.stars, record: out.record } });
    setGameState((g) => ({ ...g, pedagogical: finishCourse(g.pedagogical, c, seconds).next }));
  }, [setGameState]);

  const handleBall = useCallback(() => {
    const id = runtimeRef.current.scene as SkyId;
    setGameState((g) => ({ ...g, pedagogical: scoreBall(g.pedagogical, id) }));
  }, [setGameState]);

  const skyTravel = useCallback(
    (id: SkyId | 'habia') => {
      const i = isle(id);
      runtimeRef.current.hoverboardActive = false;
      if (runtimeRef.current.scene !== 'exterior') transitionToScene('exterior', isleBack(i), Math.PI);
      else {
        const [x, y, z] = isleBack(i);
        AudioManager.playDiscovery();
        runtimeRef.current.teleportQueue = { x, y, z, yaw: Math.PI };
        runtimeRef.current.kimuPos.set(x + 1.4, y + 1.6, z);
      }
    },
    [transitionToScene]
  );

  /** A gesture is also a phrase, each time in another language. */
  const handleGesture = useCallback((id: string) => {
    const rt = runtimeRef.current,
      g = gestureOf(id),
      s = talk.get(),
      said = gameStateRef.current.pedagogical.aventura.said,
      n = (s.line?.n ?? turns.current) + 1;
    turns.current = n;
    const tongue = s.tongue ?? tongues.find((x) => !said.includes(phraseKey(id, x)) && x !== s.line?.tongue) ?? tongues[n % tongues.length];
    const out = speak(gameStateRef.current.pedagogical, id, tongue);
    if (out.fresh) setGameState((q) => ({ ...q, pedagogical: speak(q.pedagogical, id, tongue).next }));
    talk.set({ last: id, open: false, line: { id, tongue, back: false, fresh: out.fresh, set: out.set, n } });
    rt.gesture = { id, tongue, left: g.secs, age: 0, n };
    rt.emoteTimer = 1.4;
    if (id !== 'shrug') rt.kimuCelebrateTimer = Math.max(1.4, Math.min(1.5, g.secs));
    setOnboardingUsedSkill(true);
    AudioManager.playUiClick();
    if (!say(g.say[tongue], voices[tongue]) || id === 'wave') AudioManager.playEmoteCheer();
    if (id === 'dance' || id === 'aurresku') tune(id).forEach(([f, at]) => AudioManager.playPianoNote(f, 0.42, 0.24, id === 'dance' ? 'crystal' : 'txalaparta', at));
  }, []);
  const turns = useRef(0);
  const handleEmote = useCallback(() => {
    const rt = runtimeRef.current;
    if (!rt.hoverboardActive && !stage.on) return handleGesture(talk.get().last);
    if (rt.hoverboardActive && rt.scene === 'exterior' && rt.vehicle !== 'patinete') {
      // The bell, the pony's hooves or the horn
      const tune = { bici: [1568, 1568], pottoka: [196, 220, 196], kotxe: [392, 494], hegazkina: [330, 415, 494], helikoptero: [440, 440], herensuge: [98, 131, 147] }[rt.vehicle];
      tune.forEach((f, i) => AudioManager.playPianoNote(f, 0.35, 0.3, rt.vehicle === 'pottoka' ? 'txalaparta' : 'crystal', i * 0.13));
    }
    rt.emoteTimer = 1.4;
    rt.kimuCelebrateTimer = 1.4;
    setOnboardingUsedSkill(true);
    AudioManager.playEmoteCheer();
  }, []);

  const openKimuDialogue = useCallback(() => {
    const cur = gameStateRef.current;
    const quests = allQuestsRef.current;
    const rt = runtimeRef.current;
    AudioManager.playKimuChirp();
    rt.kimuCelebrateTimer = 1.0;

    const curLang: AppLanguage = cur.preferences.language ?? 'es';
    if (!cur.narrative.talkedToKimuIntro) {
      setGameState((prev) => ({
        ...prev,
        narrative: { ...prev.narrative, talkedToKimuIntro: true },
      }));
      setDialogue({
        speaker: 'Kimu',
        role:
          curLang === 'eu'
            ? 'Zure IkasiGune Lagun Gidaria'
            : curLang === 'en'
              ? 'Your IkasiGune Guide Companion'
              : 'Tu Compañero Guía de IkasiGune',
        accentColor: '#2ea873',
        lines:
          curLang === 'eu'
            ? [
                'Ongi etorri IkasiGune World-era! Kimu naiz eta haranean zehar esploratzen, jolasten eta ikasten lagunduko dizut.',
                'Bederatzi mundu dituzu zain haranean. Matematika, Musika, Euskara, Zientzia, Natura, Historia, Artea, Ingelesa eta Frantsesa landuko ditugu.',
                'Iparraldeko aerodromoan helikopteroa duzu zain. Igo, hegan egin eta utzi nahi duzun lekuan: bertan itxarongo dizu.',
              ]
            : curLang === 'en'
              ? [
                  'Welcome to IkasiGune World! I am Kimu, your companion across the valley as you explore, play, and learn.',
                  'Explore nine worlds across the valley. Try maths, music, Basque, science, nature, history, art, English and French.',
                  'Look for the helicopter at the northern airfield. Climb in, fly, and leave it wherever you like: it will wait for you there.',
                ]
              : [
                  `¡Ongi etorri, ${cur.narrative.playerName ?? 'explorador'}! Soy Kimu y te acompañaré mientras exploras, juegas y aprendes por todo el valle.`,
                  'Los senderos de colores llevan a nueve mundos. Al norte están la Colina de los retos y el aeródromo. Al este verás la Ribera, al sur el Bosque y al oeste el barrio de Juegos.',
                  'En el aeródromo espera un helicóptero. Súbete, vuela y déjalo donde quieras: te esperará allí. Y si ves una oveja latxa, salúdala con F.',
                ],
      });
      setDialogueIndex(0);
      return;
    }

    // Check if ANY of the 3 quests is ready to claim!
    const claimable = quests.find((q) => q.readyToClaimInPlaza);
    if (claimable) {
      AudioManager.playSuccess();
      rt.kimuCelebrateTimer = 2.6;
      const qId = claimable.questId;

      if (qId === WELCOME_QUEST_ID) {
        setGameState((prev) => ({
          ...prev,
          narrative: {
            ...prev.narrative,
            claimedWelcomeBadge: true,
            completedQuests: prev.narrative.completedQuests.includes(WELCOME_QUEST_ID)
              ? prev.narrative.completedQuests
              : [...prev.narrative.completedQuests, WELCOME_QUEST_ID],
            activeQuestId: VALLE_VIVO_QUEST_ID,
          },
          pedagogical: {
            ...prev.pedagogical,
            earnedBadges: prev.pedagogical.earnedBadges.includes('ikasigune_explorer')
              ? prev.pedagogical.earnedBadges
              : [...prev.pedagogical.earnedBadges, 'ikasigune_explorer'],
            inventoryIds: prev.pedagogical.inventoryIds.includes('trofeo_esploratzailea')
              ? prev.pedagogical.inventoryIds
              : [...prev.pedagogical.inventoryIds, 'trofeo_esploratzailea'],
            totalPoints: prev.pedagogical.totalPoints + 250,
            coins: (prev.pedagogical.coins ?? 0) + 150,
          },
        }));
        setCelebration({
          id: `quest_1_${Date.now()}`,
          kind: 'quest_complete',
          subtitle: 'Misión 1 Completada',
          title: 'El Despertar de IkasiGune',
          rewardText: 'Insignia Esploratzailea + Estela 3D + 250 XP',
          accentColor: '#2ea873',
        });
        setDialogue({
          speaker: 'Kimu',
          role: 'Misión 1 Completada · El Despertar de IkasiGune',
          accentColor: '#2ea873',
          lines: [
            '¡Zorionak, explorador! Recibes la Insignia "IkasiGune Esploratzailea", la Estela 3D para Nire Etxea y +250 XP.',
            'He activado tu siguiente aventura: "El Secreto del Valle Vivo" (Jolas Parkea, Plaza Sonora, Máquinas Vivas y Estrellas del Saber).',
          ],
        });
      } else if (qId === VALLE_VIVO_QUEST_ID) {
        setGameState((prev) => ({
          ...prev,
          narrative: {
            ...prev.narrative,
            completedQuests: prev.narrative.completedQuests.includes(VALLE_VIVO_QUEST_ID)
              ? prev.narrative.completedQuests
              : [...prev.narrative.completedQuests, VALLE_VIVO_QUEST_ID],
            activeQuestId: MAESTRO_QUEST_ID,
          },
          pedagogical: {
            ...prev.pedagogical,
            earnedBadges: prev.pedagogical.earnedBadges.includes('valley_guardian')
              ? prev.pedagogical.earnedBadges
              : [...prev.pedagogical.earnedBadges, 'valley_guardian'],
            totalPoints: prev.pedagogical.totalPoints + 250,
            coins: (prev.pedagogical.coins ?? 0) + 180,
          },
        }));
        setCelebration({
          id: `quest_2_${Date.now()}`,
          kind: 'quest_complete',
          subtitle: 'Misión 2 Completada',
          title: 'El Secreto del Valle Vivo',
          rewardText: 'Insignia Guardián del Valle + 250 XP',
          accentColor: '#06b6d4',
        });
        setDialogue({
          speaker: 'Kimu',
          role: 'Misión 2 Completada · El Secreto del Valle Vivo',
          accentColor: '#06b6d4',
          lines: [
            '¡Asombroso! Has equilibrado la energía limpia, despertado la Plaza Sonora y reunido Estrellas del Saber.',
            'Recibes la Insignia "Guardián del Valle" (+250 XP). Ahora puedes emprender la misión final: "Leyenda de IkasiGune".',
          ],
        });
      } else if (qId === MAESTRO_QUEST_ID) {
        setGameState((prev) => ({
          ...prev,
          narrative: {
            ...prev.narrative,
            completedQuests: prev.narrative.completedQuests.includes(MAESTRO_QUEST_ID)
              ? prev.narrative.completedQuests
              : [...prev.narrative.completedQuests, MAESTRO_QUEST_ID],
            activeQuestId: PIONEERS_QUEST_ID,
          },
          pedagogical: {
            ...prev.pedagogical,
            earnedBadges: prev.pedagogical.earnedBadges.includes('ikasigune_master')
              ? prev.pedagogical.earnedBadges
              : [...prev.pedagogical.earnedBadges, 'ikasigune_master'],
            totalPoints: prev.pedagogical.totalPoints + 350,
            coins: (prev.pedagogical.coins ?? 0) + 250,
          },
        }));
        setCelebration({
          id: `quest_3_${Date.now()}`,
          kind: 'quest_complete',
          subtitle: 'Misión 3 Completada',
          title: 'Leyenda de IkasiGune',
          rewardText: 'Insignia Leyenda de IkasiGune + 350 XP',
          accentColor: '#eab308',
        });
        setDialogue({
          speaker: 'Kimu',
          role: 'Misión 3 Completada · Leyenda de IkasiGune',
          accentColor: '#eab308',
          lines: [
            '¡Zorionak, Leyenda de IkasiGune! Recibes la insignia "Leyenda de IkasiGune" y +350 XP.',
            'Ahora he activado la misión «Voces de Pioneras»: busca a Marie Curie, Ada Lovelace, Clara Schumann, Bizenta Mogel, Jane Goodall e Hipatia paseando por los 6 mundos.',
          ],
        });
      } else if (qId === PIONEERS_QUEST_ID) {
        setGameState((prev) => ({
          ...prev,
          narrative: {
            ...prev.narrative,
            completedQuests: prev.narrative.completedQuests.includes(PIONEERS_QUEST_ID)
              ? prev.narrative.completedQuests
              : [...prev.narrative.completedQuests, PIONEERS_QUEST_ID],
            activeQuestId: EXPEDITION_QUEST_ID,
          },
          pedagogical: {
            ...prev.pedagogical,
            earnedBadges: prev.pedagogical.earnedBadges.includes('pioneers_chronicle')
              ? prev.pedagogical.earnedBadges
              : [...prev.pedagogical.earnedBadges, 'pioneers_chronicle'],
            inventoryIds: prev.pedagogical.inventoryIds.includes('trofeo_pioneras')
              ? prev.pedagogical.inventoryIds
              : [...prev.pedagogical.inventoryIds, 'trofeo_pioneras'],
            totalPoints: prev.pedagogical.totalPoints + 300,
            coins: (prev.pedagogical.coins ?? 0) + 220,
          },
        }));
        setCelebration({
          id: `quest_4_${Date.now()}`,
          kind: 'quest_complete',
          subtitle: 'Misión 4 Completada',
          title: 'Voces de Pioneras',
          rewardText: 'Insignia Voces de Pioneras + Medallón 3D + 300 XP',
          accentColor: '#f472b6',
        });
        setDialogue({
          speaker: 'Kimu',
          role: 'Misión 4 Completada · Voces de Pioneras',
          accentColor: '#f472b6',
          lines: [
            '¡Zorionak! Has escuchado las historias de grandes mujeres pioneras y experimentado en sus laboratorios prácticos. Recibes el Medallón de Pioneras y +300 XP.',
            'Tu siguiente aventura es «Gran Expedición Práctica»: recoge Reliquias 3D escondidas en los mundos y construye, compone y experimenta en los talleres.',
          ],
        });
      } else if (qId === EXPEDITION_QUEST_ID) {
        setGameState((prev) => ({
          ...prev,
          narrative: {
            ...prev.narrative,
            completedQuests: prev.narrative.completedQuests.includes(EXPEDITION_QUEST_ID)
              ? prev.narrative.completedQuests
              : [...prev.narrative.completedQuests, EXPEDITION_QUEST_ID],
            activeQuestId: HISTORIA_QUEST_ID,
          },
          pedagogical: {
            ...prev.pedagogical,
            earnedBadges: prev.pedagogical.earnedBadges.includes('grand_expedition')
              ? prev.pedagogical.earnedBadges
              : [...prev.pedagogical.earnedBadges, 'grand_expedition'],
            inventoryIds: prev.pedagogical.inventoryIds.includes('trofeo_expedicion')
              ? prev.pedagogical.inventoryIds
              : [...prev.pedagogical.inventoryIds, 'trofeo_expedicion'],
            totalPoints: prev.pedagogical.totalPoints + 350,
            coins: (prev.pedagogical.coins ?? 0) + 250,
          },
        }));
        setCelebration({
          id: `quest_5_${Date.now()}`,
          kind: 'quest_complete',
          subtitle: 'Misión 5 Completada',
          title: 'Gran Expedición Práctica',
          rewardText: 'Insignia Gran Expedicionario + Astrolabio 3D + 350 XP',
          accentColor: '#f59e0b',
        });
        setDialogue({
          speaker: 'Kimu',
          role: 'Misión 5 Completada · Gran Expedición Práctica',
          accentColor: '#f59e0b',
          lines: [
            '¡Increíble logro interdisciplinar! Has recogido reliquias 3D, esculpido planos geométricos, compuesto música y equilibrado la ciencia y la naturaleza.',
            'He activado tu nueva misión: «Crónicas de Historia» en la Ciudadela del Tiempo al sur del valle. ¡Habla con Hipatia de Alejandría y excava estratos antiguos!',
          ],
        });
      } else if (qId === HISTORIA_QUEST_ID) {
        setGameState((prev) => ({
          ...prev,
          narrative: {
            ...prev.narrative,
            completedQuests: prev.narrative.completedQuests.includes(HISTORIA_QUEST_ID)
              ? prev.narrative.completedQuests
              : [...prev.narrative.completedQuests, HISTORIA_QUEST_ID],
          },
          pedagogical: {
            ...prev.pedagogical,
            earnedBadges: prev.pedagogical.earnedBadges.includes('cronicas_historia_badge')
              ? prev.pedagogical.earnedBadges
              : [...prev.pedagogical.earnedBadges, 'cronicas_historia_badge'],
            inventoryIds: prev.pedagogical.inventoryIds.includes('trofeo_cronicas')
              ? prev.pedagogical.inventoryIds
              : [...prev.pedagogical.inventoryIds, 'trofeo_cronicas'],
            totalPoints: prev.pedagogical.totalPoints + 380,
            coins: (prev.pedagogical.coins ?? 0) + 260,
          },
        }));
        setCelebration({
          id: `quest_6_${Date.now()}`,
          kind: 'quest_complete',
          subtitle: 'Misión 6 Completada',
          title: 'Crónicas de Historia',
          rewardText: 'Insignia Guardián de la Memoria + Reloj Solar 3D + 380 XP',
          accentColor: '#d97706',
        });
        setDialogue({
          speaker: 'Kimu',
          role: 'Misión 6 Completada · Crónicas de Historia',
          accentColor: '#d97706',
          lines: [
            '¡Asombroso viaje por los siglos! Has excavado reliquias milenarias con Hipatia y tejido la cronología desde la Prehistoria hasta hoy.',
            'Recibes el Reloj Solar de Bronce 3D para Nire Etxea, la insignia "Guardián de la Memoria", +380 XP y +260 monedas.',
          ],
        });
      }
      setDialogueIndex(0);
      return;
    }

    // Nothing to celebrate: Kimu is here to help.
    kimu.open();
  }, []);

  const startArenaRace = useCallback(() => {
    const rt = runtimeRef.current;
    const t = translator(gameStateRef.current.preferences.language ?? 'es');
    AudioManager.playSuccess();
    rt.arenaRaceActive = true;
    rt.arenaRaceRingIndex = 0;
    rt.arenaRaceStartMs = performance.now();
    rt.arenaRaceElapsedSec = 0;
    rt.kimuCelebrateTimer = 1.2;
    showToast(
      t('¡Carrera del Arena en marcha!', 'Arenako lasterketa martxan!', 'Arena Race underway!'),
      t(
        'Usa Shift (o el Eco-Patinete con V) y atraviesa los 8 anillos dorados en orden.',
        'Erabili Shift (edo Eko-Aeropatinetea V-rekin) eta zeharkatu 8 eraztunak ordenan.',
        'Hold Shift (or press V for Hoverboard) and dash through all 8 golden rings in order.'
      ),
      3800
    );
  }, [showToast]);

  const handleOpenExplainer = useCallback(
    (academyId: AcademyId, initialTab: 'machine' | 'lab' = 'machine') => {
      AudioManager.playUiClick();
      setExplainerInitialTab(initialTab);
      setActiveExplainer(academyId);

      const cur = gameStateRef.current;
      const t = translator(cur.preferences.language ?? 'es');
      const alreadyExplored = cur.narrative.exploredExplainers ?? [];
      if (!alreadyExplored.includes(academyId)) {
        const nextExplored: AcademyId[] = [...alreadyExplored, academyId];
        const unlockedCurious =
          nextExplored.length >= 4 && !cur.pedagogical.earnedBadges.includes('curious_mind');

        setGameState((prev) => {
          const prevExplored = prev.narrative.exploredExplainers ?? [];
          if (prevExplored.includes(academyId)) return prev;
          const updatedExplored: AcademyId[] = [...prevExplored, academyId];
          const awardBadge =
            updatedExplored.length >= 4 &&
            !prev.pedagogical.earnedBadges.includes('curious_mind');
          return {
            ...prev,
            narrative: {
              ...prev.narrative,
              exploredExplainers: updatedExplored,
            },
            pedagogical: {
              ...prev.pedagogical,
              earnedBadges: awardBadge
                ? [...prev.pedagogical.earnedBadges, 'curious_mind']
                : prev.pedagogical.earnedBadges,
              totalPoints: prev.pedagogical.totalPoints + 40 + (awardBadge ? 80 : 0),
            },
          };
        });

        if (unlockedCurious) {
          AudioManager.playSuccess();
          setCelebration({
            id: `badge_curious_${Date.now()}`,
            kind: 'badge_unlocked',
            subtitle: t('Insignia Desbloqueada', 'Domina Desblokeatuta', 'Badge Unlocked'),
            title: t('Mente Curiosa · 4 Máquinas', 'Burmuin Jakin-mina · 4 Makina', 'Curious Mind · 4 Machines'),
            rewardText: t(
              '+120 XP por experimentar en las máquinas interactivas',
              '+120 XP makina interaktiboetan esperimentatzeagatik',
              '+120 XP for experimenting with the interactive machines'
            ),
            accentColor: '#38bdf8',
          });
        } else {
          showToast(
            t(
              '¡Descubrimiento interactivo! (+40 XP)',
              'Aurkikuntza interaktiboa! (+40 XP)',
              'Interactive Discovery! (+40 XP)'
            ),
            t(
              `Has probado ${nextExplored.length}/6 máquinas vivas del valle. ¡Explora 4 para ganar "Mente Curiosa"!`,
              `Haraneko ${nextExplored.length}/6 makina probatu dituzu. Esploratu 4 "Burmuin Jakin-mina" lortzeko!`,
              `You tried ${nextExplored.length}/6 living machines. Explore 4 to earn "Curious Mind"!`
            ),
            4200
          );
        }
      }
    },
    [showToast]
  );

  const handleCompleteLab = useCallback(
    (academyId: AcademyId) => {
      const cur = gameStateRef.current;
      const t = translator(cur.preferences.language ?? 'es');
      const prevLabs = cur.narrative.completedLabs ?? [];
      const firstTime = !prevLabs.includes(academyId);
      const nextLabs = firstTime ? [...prevLabs, academyId] : prevLabs;
      const unlockLabBadge =
        nextLabs.length >= 3 && !cur.pedagogical.earnedBadges.includes('hands_on_scientist');

      runtimeRef.current.kimuCelebrateTimer = 2.0;

      if (firstTime) {
        setGameState((prev) => {
          const curLabs = prev.narrative.completedLabs ?? [];
          if (curLabs.includes(academyId)) return prev;
          const updatedLabs = [...curLabs, academyId];
          const awardBadge =
            updatedLabs.length >= 3 &&
            !prev.pedagogical.earnedBadges.includes('hands_on_scientist');
          return {
            ...prev,
            narrative: {
              ...prev.narrative,
              completedLabs: updatedLabs,
            },
            pedagogical: {
              ...prev.pedagogical,
              earnedBadges: awardBadge
                ? [...prev.pedagogical.earnedBadges, 'hands_on_scientist']
                : prev.pedagogical.earnedBadges,
              totalPoints: prev.pedagogical.totalPoints + 70 + (awardBadge ? 90 : 0),
              coins: (prev.pedagogical.coins ?? 0) + 55,
            },
          };
        });

        if (unlockLabBadge) {
          setCelebration({
            id: `badge_labs_${Date.now()}`,
            kind: 'badge_unlocked',
            subtitle: t(
              'Insignia Práctica Desbloqueada',
              'Domina Praktikoa Desblokeatuta',
              'Hands-On Badge Unlocked'
            ),
            title: t('Creador de Laboratorio', 'Laborategiko Sortzailea', 'Hands-On Maker'),
            rewardText: t(
              '+160 XP por superar 3 talleres prácticos interactivos',
              '+160 XP 3 tailer praktiko gainditzeagatik',
              '+160 XP for completing 3 hands-on workshops'
            ),
            accentColor: '#38bdf8',
          });
        } else {
          showToast(
            t(
              `¡Laboratorio Práctico completado! (${nextLabs.length}/6)`,
              `Laborategi Praktikoa osatuta! (${nextLabs.length}/6)`,
              `Hands-On Lab Completed! (${nextLabs.length}/6)`
            ),
            t(
              '+70 XP · ¡Gran experimento práctico!',
              '+70 XP · Esperimentu praktiko bikaina!',
              '+70 XP · Great hands-on experiment!'
            ),
            4400
          );
        }
      }
      creditDailyGoal('study');
    },
    [creditDailyGoal, showToast]
  );

  const executeInteractable = useCallback(
    (target: InteractableTarget) => {
      switch (target.type) {
        case 'door_enter': {
          const dest = target.payload as Exclude<SceneId, 'exterior'>;
          const spawnZ = dest === 'etxea' ? 4.3 : 11.2;
          const districtId: DistrictId =
            dest === 'etxea' ? 'nire_etxea' : dest === 'zientzia' ? 'zientzia_gunea' : dest;
          transitionToScene(dest, [0, 0, spawnZ], Math.PI, districtId);
          break;
        }
        case 'door_exit': {
          const districtId = target.payload as DistrictId;
          const school = SCHOOL_REGISTRY[districtId] ?? SCHOOL_REGISTRY.kimu_plaza;
          const [rx, , rz] = school.exteriorReturnPosition;
          const exitYaw = Math.atan2(-rx, -rz);
          transitionToScene('exterior', school.exteriorReturnPosition, exitYaw);
          break;
        }
        case 'workbench':
          hub.open(target.payload as LabId);
          AudioManager.playDiscovery();
          break;
        case 'beacon':
          setChallenge('beacon');
          AudioManager.playDiscovery();
          break;
        case 'lantern': {
          setChallenge(target.payload as WorldId);
          AudioManager.playKimuChirp();
          break;
        }
        case 'activity': {
          AudioManager.playUiClick();
          setActiveActivity(target.payload as AcademyId);
          break;
        }
        case 'explainer': {
          handleOpenExplainer(target.payload as AcademyId);
          break;
        }
        case 'minigame': {
          AudioManager.playUiClick();
          if (target.payload === 'zientzia_astronomy' || target.payload === 'zientzia_energy_grid') setActiveMiniGame(target.payload);
          else setGrand(`jauzi_${target.payload as AcademyId}`);
          break;
        }
        case 'saber':
          AudioManager.playDiscovery();
          runtimeRef.current.hoverboardActive = false;
          setGrand(`saber_${target.payload as SkyId}`);
          break;
        case 'quarter': {
          const [id, i] = target.payload!.split(':');
          setStand({ id: id as QuarterId, i: +i });
          break;
        }
        case 'talk':
          setStand({ id: 'talk', i: spots.indexOf(target.payload as SpotId) });
          break;
        case 'seat': {
          const [x, z, yaw] = square.benches[Number(target.payload)];
          const rt = runtimeRef.current;
          rt.hoverboardActive = false;
          rt.playerVel.set(0, 0, 0);
          rt.perch = { x: x + 0.45 * Math.cos(yaw), y: 0.1, z: z + Math.sin(yaw) * -0.45, yaw, free: [x + Math.sin(yaw) * 1.15, z + Math.cos(yaw) * 1.15], pose: { sit: 0.42, hands: { L: [-0.13, 0.62, 0.24], R: [0.13, 0.62, 0.24] }, across: 0 } };
          const f = curious();
          showToast(f.ask[language], f.why[language], 9000);
          break;
        }
        case 'toy':
          setStand({ id: 'park', i: toys.indexOf(target.payload as ToyId) });
          break;
        case 'time':
          AudioManager.playUiClick();
          setStand({ id: 'time', i: 0 });
          break;
        case 'flight':
          setActiveMenu(null);
          if (target.id === 'valley_heli') {
            boardHelicopter();
            break;
          }
          if (target.id === 'valley_helipad') {
            callHelicopter();
            break;
          }
          setViaje(true);
          break;
        case 'lamps':
          setStand({ id: 'lamps', i: 0 });
          break;
        case 'nest':
          setNest(true);
          break;
        case 'arena_race': {
          startArenaRace();
          break;
        }
        case 'wardrobe': {
          AudioManager.playUiClick();
          setActiveMenu('style');
          break;
        }
        case 'shop': {
          runtimeRef.current.interactAnimTimer = 0.65;
          AudioManager.playUiClick();
          setActiveMenu('shop');
          break;
        }
        case 'story': {
          runtimeRef.current.interactAnimTimer = 0.65;
          AudioManager.playUiClick();
          setStorybookOpen(true);
          break;
        }
        case 'arcade_game': {
          runtimeRef.current.interactAnimTimer = 0.65;
          AudioManager.playUiClick();
          setActiveArcadeGame(target.payload as ArcadeCabinetId);
          break;
        }
        case 'postal_studio': {
          runtimeRef.current.interactAnimTimer = 0.65;
          AudioManager.playUiClick();
          setPostalStudioInitialPhoto(null);
          setPostalStudioOpen(true);
          break;
        }
        case 'chest': {
          runtimeRef.current.interactAnimTimer = 0.65;
          const chest = TREASURE_CHESTS.find((c) => c.id === (target.payload ?? target.id));
          if (!chest) break;
          const curState = gameStateRef.current;
          const curChests = curState.narrative.collectedChests ?? [];
          if (curChests.includes(chest.id)) break;
          setCache(TREASURE_CHESTS.indexOf(chest));
          AudioManager.playDiscovery();
          break;
        }
        case 'daily_blitz': {
          AudioManager.playUiClick();
          setChallenge('daily');
          break;
        }
        case 'npc': {
          AudioManager.playUiClick();
          const npcId = target.payload ?? '';
          const curState = gameStateRef.current;
          const curLang: AppLanguage = curState.preferences.language ?? 'es';
          const song=curState.pedagogical.waterSong;
          const tale=curState.pedagogical.aventura;
          if((tale.mode!=='story'||tale.chapter>0) && song.tracking && route[song.results.length]?.id===npcId && !runtimeRef.current.arenaRaceActive){
            setSongIndex(song.results.length);
            break;
          }
          const npcDef = NPCSystem.getById(npcId);
          if (npcDef?.isPioneer) {
            const prevMet = curState.narrative.metPioneers ?? [];
            if (!prevMet.includes(npcId)) {
              const nextCount = prevMet.length + 1;
              AudioManager.playDiscovery();
              runtimeRef.current.kimuCelebrateTimer = 1.6;
              showToast(
                `${npcDef.name} (${nextCount}/${PIONEER_NPC_IDS.length})`,
                curLang === 'eu'
                  ? '+45 XP · Emakume aitzindari berria ezagututa!'
                  : curLang === 'en'
                    ? '+45 XP · New Woman Pioneer discovered!'
                    : '+45 XP · ¡Nueva pionera descubierta!',
                4200
              );
              setGameState((prev) => {
                const curMet = prev.narrative.metPioneers ?? [];
                if (curMet.includes(npcId)) return prev;
                return {
                  ...prev,
                  narrative: {
                    ...prev.narrative,
                    metPioneers: [...curMet, npcId],
                  },
                  pedagogical: {
                    ...prev.pedagogical,
                    totalPoints: prev.pedagogical.totalPoints + 45,
                  },
                };
              });
            }
          }
          const session = NPCSystem.getDialogue(
            npcId,
            curState.pedagogical,
            (actId) => setActiveActivity(actId),
            curLang,
            (labId) => handleOpenExplainer(labId, 'lab'),
            () => setActiveMenu('shop')
          );
          setDialogue(session);
          setDialogueIndex(0);
          break;
        }
        case 'kimu': {
          const a = gameStateRef.current.pedagogical.aventura;
          if (a.mode === 'story' && a.chapter === 0 && !steps[a.step]?.at) {
            setStand({ id: 'story', i: 0 });
            break;
          }
          openKimuDialogue();
          break;
        }
        case 'board': {
          AudioManager.playUiClick();
          setActiveMenu('missions');
          break;
        }
        case 'trophy': {
          AudioManager.playUiClick();
          setActiveMenu('inventory');
          break;
        }
        case 'sign': {
          AudioManager.playUiClick();
          const curLang: AppLanguage = gameStateRef.current.preferences.language ?? 'es';
          const signDoc = getLocalizedSignDialogue(target.payload ?? 'plaza_sign', curLang);
          if (signDoc) {
            setDialogue(signDoc);
            setDialogueIndex(0);
          }
          break;
        }
      }
    },
    [boardHelicopter, callHelicopter, handleOpenExplainer, openKimuDialogue, showToast, startArenaRace, transitionToScene]
  );

  const handleInteract = useCallback(() => {
    if(songIndex!==null||dedication!==null)return;
    if (
      activeMenu ||
      activeActivity ||
      activeExplainer ||
      activeMiniGame ||
      activeArcadeGame ||
      postalStudioOpen ||
      dailyAdventureOpen ||
      storybookOpen ||
      challengeOpen ||
      isTransitioning
    )
      return;

    if (dialogue) {
      AudioManager.playUiClick();
      if (dialogueIndex + 1 < dialogue.lines.length) {
        setDialogueIndex((i) => i + 1);
      } else {
        setDialogue(null);
        setDialogueIndex(0);
      }
      return;
    }

    const rt = runtimeRef.current;
    if (aboard(rt)) {
      if (rt.isGrounded) leaveHelicopter();
      return;
    }
    const target = InteractionSystem.findNearest(
      rt.scene,
      rt.playerPos.x,
      rt.playerPos.z,
      rt.kimuPos,
      rt.npcPositions,
      rt.playerPos.y,
      rt.heli
    );
    if (!target) return;
    executeInteractable(target);
  }, [
    activeActivity,
    activeArcadeGame,
    activeExplainer,
    activeMenu,
    activeMiniGame,
    challengeOpen,
    dailyAdventureOpen,
    dialogue,
    dialogueIndex,
    songIndex,dedication,
    executeInteractable,
    leaveHelicopter,
    isTransitioning,
    postalStudioOpen,
    storybookOpen,
  ]);

  const handleClickInteractable = useCallback(
    (target: InteractableTarget) => {
      if (
        activeMenu ||
        activeActivity ||
        activeExplainer ||
        activeMiniGame ||
        activeArcadeGame ||
        postalStudioOpen ||
        dailyAdventureOpen ||
        storybookOpen ||
        challengeOpen ||
        dialogue ||
        isTransitioning
      ) {
        return;
      }
      if(runtimeRef.current.controlsLocked)return;
      const rt = runtimeRef.current;
      if (aboard(rt)) return;
      const p = rt.playerPos;
      let tx = target.position[0];
      let tz = target.position[2];
      if (target.id === 'valley_heli') {
        tx = rt.heli.x;
        tz = rt.heli.z;
      }
      if (target.type === 'npc' && target.payload) {
        const live = runtimeRef.current.npcPositions[target.payload];
        if (live) {
          tx = live.x;
          tz = live.z;
        }
      }
      const dist = Math.hypot(p.x - tx, p.z - tz);
      if (dist <= target.radius + 5.5) {
        executeInteractable(target);
      } else {
        AudioManager.playUiClick();
        showToast(
          target.label,
          `Acércate un poco más (${Math.round(dist)} m) para interactuar directamente.`,
          2600
        );
      }
    },
    [
      activeActivity,
      activeArcadeGame,
      activeExplainer,
      activeMenu,
      activeMiniGame,
      challengeOpen,
      dailyAdventureOpen,
      dialogue,
      executeInteractable,
      isTransitioning,
      postalStudioOpen,
      showToast,
      storybookOpen,
    ]
  );

  const handleCompleteActivity = useCallback(
    (activityId: AcademyId, score: number, difficulty: DifficultyLevel) => {
      const reward = EDUCATION_REWARDS[activityId];
      const prior = gameStateRef.current.pedagogical.activities[activityId];
      const xp = !prior.completed ? reward.points : difficulty === 'avanzado' && !prior.completedAdvanced ? 100 : 35;
      const earnedStars = score >= 95 ? 3 : score >= 80 ? 2 : score >= 60 ? 1 : 0;
      runtimeRef.current.kimuCelebrateTimer = 2.2;

      setGameState((prev) => {
        const prevAct = prev.pedagogical.activities[activityId];
        const firstTime = !prevAct.completed;
        const firstAdvanced = difficulty === 'avanzado' && !prevAct.completedAdvanced;
        const earnedBadges = prev.pedagogical.earnedBadges.includes(reward.badgeId)
          ? prev.pedagogical.earnedBadges
          : [...prev.pedagogical.earnedBadges, reward.badgeId];
        const inventoryIds = prev.pedagogical.inventoryIds.includes(reward.trophyId)
          ? prev.pedagogical.inventoryIds
          : [...prev.pedagogical.inventoryIds, reward.trophyId];
        const bonusXp = firstTime ? reward.points : firstAdvanced ? 100 : 35;

        return {
          ...prev,
          pedagogical: {
            ...prev.pedagogical,
            activities: {
              ...prev.pedagogical.activities,
              [activityId]: {
                activityId,
                completed: true,
                bestScore: Math.max(prevAct.bestScore, score),
                maxScore: 100,
                starsEarned: Math.max(prevAct.starsEarned, earnedStars),
                completedAdvanced: prevAct.completedAdvanced || difficulty === 'avanzado',
                attempts: prevAct.attempts + 1,
                lastCompletedAt: new Date().toISOString(),
              },
            },
            earnedBadges,
            inventoryIds,
            totalPoints: prev.pedagogical.totalPoints + bonusXp,
            coins: (prev.pedagogical.coins ?? 0) + (firstTime ? 70 : 30),
          },
        };
      });

      showToast(
        `Actividad superada · ${reward.title}`,
        `+${xp} XP · +${prior.completed ? 30 : 70} monedas · ${earnedStars}/3 estrellas.`,
        5200
      );
      creditDailyGoal('study');
    },
    [creditDailyGoal, showToast]
  );

  const handleCompleteMiniGame = useCallback(
    (gameId: MiniGameId, score: number, xpEarned: number) => {
      runtimeRef.current.kimuCelebrateTimer = 2.2;
      const academyId: AcademyId =
        gameId === 'zientzia_astronomy' || gameId === 'zientzia_energy_grid' ? 'zientzia' : gameId;
      const badgeToUnlock =
        gameId === 'zientzia_astronomy'
          ? 'astronomy_navigator'
          : gameId === 'zientzia_energy_grid'
            ? 'energy_architect'
            : null;

      const alreadyHadBadge = badgeToUnlock
        ? gameStateRef.current.pedagogical.earnedBadges.includes(badgeToUnlock)
        : true;

      setGameState((prev) => {
        const prevDone = prev.narrative.completedMiniGames ?? [];
        const nextDone = prevDone.includes(academyId) ? prevDone : [...prevDone, academyId];
        const addBadge =
          badgeToUnlock && !prev.pedagogical.earnedBadges.includes(badgeToUnlock);
        return {
          ...prev,
          narrative: {
            ...prev.narrative,
            completedMiniGames: nextDone,
          },
          pedagogical: {
            ...prev.pedagogical,
            earnedBadges: addBadge
              ? [...prev.pedagogical.earnedBadges, badgeToUnlock]
              : prev.pedagogical.earnedBadges,
            totalPoints: prev.pedagogical.totalPoints + xpEarned + (addBadge ? 80 : 0),
            coins: (prev.pedagogical.coins ?? 0) + 40,
          },
        };
      });

      if (badgeToUnlock && !alreadyHadBadge) {
        setCelebration({
          id: `${badgeToUnlock}_${Date.now()}`,
          kind: 'badge_unlocked',
          subtitle: 'Insignia de Ciencia Desbloqueada',
          title:
            badgeToUnlock === 'astronomy_navigator'
              ? 'Astrónomo del Cosmos'
              : 'Maestro de la Red Limpia',
          rewardText: `+${xpEarned + 80} XP en el Observatorio Cósmico`,
          accentColor: badgeToUnlock === 'astronomy_navigator' ? '#818cf8' : '#34d399',
        });
      }

      showToast(
        gameId === 'zientzia_astronomy'
          ? `¡Misión de Astronomía completada (${score}%)!`
          : gameId === 'zientzia_energy_grid'
            ? `¡Red Eléctrica 24h equilibrada (${score}%)!`
            : `¡Minijuego completado (${score}%)!`,
        gameId === 'zientzia_astronomy' || gameId === 'zientzia_energy_grid'
          ? `+${xpEarned} XP ganados en el Observatorio Cósmico.`
          : `+${xpEarned} XP ganados en este mundo dimensional.`,
        4600
      );
      creditDailyGoal('study');
    },
    [creditDailyGoal, showToast]
  );

  const handleUpdateAvatar = useCallback((patch: Partial<AvatarCustomization>) => {
    AudioManager.playUiClick();
    setGameState((prev) => ({
      ...prev,
      narrative: {
        ...prev.narrative,
        customizedStyleOnce: true,
        avatar: dressWith(prev.narrative.avatar, patch),
      },
    }));
  }, []);

  const handleUpdateHomeTheme = useCallback((homeTheme: HomeThemeId) => {
    AudioManager.playUiClick();
    setGameState((prev) => ({
      ...prev,
      narrative: {
        ...prev.narrative,
        customizedStyleOnce: true,
        homeTheme,
      },
    }));
  }, []);

  const handleSelectActiveQuest = useCallback((questId: QuestId) => {
    AudioManager.playUiClick();
    setGameState((prev) => ({
      ...prev,
      narrative: {
        ...prev.narrative,
        activeQuestId: questId,
        questTrackingPaused: false,
      },
    }));
  }, []);

  const handleFastTravel = useCallback(
    (districtId: DistrictId, enterInterior = false) => {
      const school = SCHOOL_REGISTRY[districtId];
      if (!school) return;
      if (enterInterior && school.interiorSceneId) {
        const spawnZ = school.interiorSceneId === 'etxea' ? 4.3 : 11.2;
        transitionToScene(school.interiorSceneId, [0, 0, spawnZ], Math.PI, districtId);
      } else {
        transitionToScene('exterior', school.exteriorReturnPosition, Math.PI, districtId);
      }
    },
    [transitionToScene]
  );

  const handleRespawn = useCallback(() => {
    const t = translator(gameStateRef.current.preferences.language ?? 'es');
    transitionToScene('exterior', [0, 0, 9.2], Math.PI);
    showToast(
      t('Reaparición segura', 'Itzulera segurua', 'Safe Respawn'),
      t('Has regresado a Kimu Plaza.', 'Kimu Plazara itzuli zara.', 'Safe and sound back in Kimu Plaza!')
    );
  }, [showToast, transitionToScene]);

  const handleBuyShopItem = useCallback(
    (itemId: string) => {
      const item = SHOP_CATALOG.find((i) => i.id === itemId);
      if (!item) return;
      const cur = gameStateRef.current;
      const curOwned = cur.pedagogical.ownedShopIds ?? [];
      if (curOwned.includes(item.id)) return;
      const curCoins = cur.pedagogical.coins ?? 0;
      const totalTreasures =
        cur.narrative.collectedStars.length +
        (cur.narrative.collectedRelics?.length ?? 0) +
        (cur.narrative.collectedChests?.length ?? 0);
      const questsDone = cur.narrative.completedQuests.length;

      if (curCoins < item.price) return;
      if (item.requiredTreasures !== undefined && totalTreasures < item.requiredTreasures) return;
      if (item.requiredQuests !== undefined && questsDone < item.requiredQuests) return;

      AudioManager.playSuccess();
      runtimeRef.current.kimuCelebrateTimer = 1.6;
      const curLang: AppLanguage = cur.preferences.language ?? 'es';
      setGameState((prev) => ({
        ...prev,
        narrative: {
          ...prev.narrative,
          customizedStyleOnce: true,
          avatar: { ...prev.narrative.avatar, ...item.applyPatch },
        },
        pedagogical: {
          ...prev.pedagogical,
          coins: Math.max(0, (prev.pedagogical.coins ?? 0) - item.price),
          ownedShopIds: [...(prev.pedagogical.ownedShopIds ?? []), item.id],
        },
      }));
      showToast(
        `${item.name[curLang]}`,
        item.category === 'home'
          ? curLang === 'eu'
            ? 'Erosita eta Nire Etxean jarrita 3Dn!'
            : curLang === 'en'
              ? 'Purchased & placed inside Nire Etxea in 3D!'
              : '¡Comprado y colocado en Nire Etxea en 3D!'
          : curLang === 'eu'
            ? 'Erosita eta jantzita!'
            : curLang === 'en'
              ? 'Purchased & equipped!'
              : '¡Comprado y equipado en tu personaje 3D!',
        3800
      );
    },
    [showToast]
  );

  const handleCompleteStory = useCallback(
    (storyId: string) => {
      const cur = gameStateRef.current;
      const t = translator(cur.preferences.language ?? 'es');
      const prevStories = cur.narrative.readStories ?? [];
      creditDailyGoal('story');
      if (prevStories.includes(storyId)) return;
      const nextCount = prevStories.length + 1;
      const unlockBadge =
        nextCount >= 3 && !cur.pedagogical.earnedBadges.includes('story_keeper');

      runtimeRef.current.kimuCelebrateTimer = 1.8;
      setGameState((prev) => {
        const curStories = prev.narrative.readStories ?? [];
        if (curStories.includes(storyId)) return prev;
        const updated = [...curStories, storyId];
        const awardBadge =
          updated.length >= 3 && !prev.pedagogical.earnedBadges.includes('story_keeper');
        return {
          ...prev,
          narrative: {
            ...prev.narrative,
            readStories: updated,
          },
          pedagogical: {
            ...prev.pedagogical,
            totalPoints: prev.pedagogical.totalPoints + 40 + (awardBadge ? 80 : 0),
            coins: (prev.pedagogical.coins ?? 0) + 35,
            earnedBadges: awardBadge
              ? [...prev.pedagogical.earnedBadges, 'story_keeper']
              : prev.pedagogical.earnedBadges,
          },
        };
      });

      if (unlockBadge) {
        setCelebration({
          id: `badge_story_${Date.now()}`,
          kind: 'badge_unlocked',
          subtitle: t(
            'Insignia de Crónicas Desbloqueada',
            'Kroniken Domina Desblokeatuta',
            'Chronicles Badge Unlocked'
          ),
          title: t('Cronista del Valle', 'Haraneko Kronikaria', 'Story Keeper'),
          rewardText: t('+35 monedas · +120 XP', '+35 txanpon · +120 XP', '+35 coins · +120 XP'),
          accentColor: '#fb7185',
        });
      }
    },
    [creditDailyGoal]
  );

  const handleCompleteArcadeGame = useCallback(
    (academyId: AcademyId, score: number, xpEarned: number, coinsEarned: number) => {
      runtimeRef.current.kimuCelebrateTimer = 2.0;
      const cur = gameStateRef.current;
      const t = translator(cur.preferences.language ?? 'es');
      const prevScores = cur.narrative.arcadeHighScores ?? {
        ku: 0,
        doinu: 0,
        bira: 0,
        zientzia: 0,
        natura: 0,
        historia: 0,
      };
      const updatedScores = {
        ...prevScores,
        [academyId]: Math.max(prevScores[academyId] ?? 0, score),
      };
      const playedCount = Object.values(updatedScores).filter((s) => s > 0).length;
      const unlockArcadeBadge =
        playedCount >= 3 && !cur.pedagogical.earnedBadges.includes('arcade_champion');

      setGameState((prev) => {
        const curScores = prev.narrative.arcadeHighScores ?? {
          ku: 0,
          doinu: 0,
          bira: 0,
          zientzia: 0,
          natura: 0,
          historia: 0,
        };
        const nextScores = {
          ...curScores,
          [academyId]: Math.max(curScores[academyId] ?? 0, score),
        };
        const playedDistinct = Object.values(nextScores).filter((s) => s > 0).length;
        const awardBadge =
          playedDistinct >= 3 && !prev.pedagogical.earnedBadges.includes('arcade_champion');
        return {
          ...prev,
          narrative: {
            ...prev.narrative,
            arcadeHighScores: nextScores,
          },
          pedagogical: {
            ...prev.pedagogical,
            totalPoints: prev.pedagogical.totalPoints + xpEarned + (awardBadge ? 90 : 0),
            coins: (prev.pedagogical.coins ?? 0) + coinsEarned,
            earnedBadges: awardBadge
              ? [...prev.pedagogical.earnedBadges, 'arcade_champion']
              : prev.pedagogical.earnedBadges,
          },
        };
      });

      if (unlockArcadeBadge) {
        setCelebration({
          id: `badge_arcade_${Date.now()}`,
          kind: 'badge_unlocked',
          subtitle: t(
            'Insignia Neo-Retro Desbloqueada',
            'Neo-Retro Domina Desblokeatuta',
            'Neo-Retro Badge Unlocked'
          ),
          title: t('Campeón Neo-Retro', 'Neo-Retro Txapelduna', 'Neo-Retro Champion'),
          rewardText: t(
            `+${coinsEarned} monedas · +${xpEarned + 90} XP`,
            `+${coinsEarned} txanpon · +${xpEarned + 90} XP`,
            `+${coinsEarned} coins · +${xpEarned + 90} XP`
          ),
          accentColor: '#e879f9',
        });
      }
      creditDailyGoal('study');
    },
    [creditDailyGoal]
  );

  const handleCompleteKorrikaRun = useCallback(
    (summary: KorrikaRunSummary) => {
      runtimeRef.current.kimuCelebrateTimer = 2.4;
      const cur = gameStateRef.current;
      const t = translator(cur.preferences.language ?? 'es');
      const prevBadges = cur.pedagogical.earnedBadges;
      const unlockRunner = !prevBadges.includes('korrika_runner');
      const qualifiesChampion =
        summary.score >= 1500 || summary.maxStreak >= 6 || summary.bossesDefeated >= 1;
      const unlockChampion = qualifiesChampion && !prevBadges.includes('korrika_champion');
      const bonusXp = (unlockRunner ? 60 : 0) + (unlockChampion ? 120 : 0);

      setGameState((prev) => {
        const nextBadges = [...prev.pedagogical.earnedBadges];
        if (!nextBadges.includes('korrika_runner')) nextBadges.push('korrika_runner');
        if (qualifiesChampion && !nextBadges.includes('korrika_champion')) {
          nextBadges.push('korrika_champion');
        }
        return {
          ...prev,
          narrative: {
            ...prev.narrative,
            korrikaBestScore: Math.max(prev.narrative.korrikaBestScore ?? 0, summary.score),
            korrikaRuns: (prev.narrative.korrikaRuns ?? 0) + 1,
            korrikaBestDistance: Math.max(
              prev.narrative.korrikaBestDistance ?? 0,
              summary.distance
            ),
          },
          pedagogical: {
            ...prev.pedagogical,
            totalPoints: prev.pedagogical.totalPoints + summary.xpEarned + bonusXp,
            coins: (prev.pedagogical.coins ?? 0) + summary.coinsEarned,
            earnedBadges: nextBadges,
          },
        };
      });

      if (unlockChampion) {
        setCelebration({
          id: `badge_korrika_champ_${Date.now()}`,
          kind: 'badge_unlocked',
          subtitle: t(
            'Insignia Korrika Desbloqueada',
            'Korrika Domina Desblokeatuta',
            'Korrika Badge Unlocked'
          ),
          title: t('Campeón de Korrika', 'Korrika Txapelduna', 'Korrika Champion'),
          rewardText: t(
            `+${summary.coinsEarned} monedas · +${summary.xpEarned + bonusXp} XP`,
            `+${summary.coinsEarned} txanpon · +${summary.xpEarned + bonusXp} XP`,
            `+${summary.coinsEarned} coins · +${summary.xpEarned + bonusXp} XP`
          ),
          accentColor: '#fbbf24',
        });
      } else if (unlockRunner) {
        setCelebration({
          id: `badge_korrika_runner_${Date.now()}`,
          kind: 'badge_unlocked',
          subtitle: t(
            'Insignia Korrika Desbloqueada',
            'Korrika Domina Desblokeatuta',
            'Korrika Badge Unlocked'
          ),
          title: t('Corredor de Korrika', 'Korrika Korrikalaria', 'Korrika Runner'),
          rewardText: t(
            `+${summary.coinsEarned} monedas · +${summary.xpEarned + bonusXp} XP`,
            `+${summary.coinsEarned} txanpon · +${summary.xpEarned + bonusXp} XP`,
            `+${summary.coinsEarned} coins · +${summary.xpEarned + bonusXp} XP`
          ),
          accentColor: '#38bdf8',
        });
      }
      creditDailyGoal('korrika');
    },
    [creditDailyGoal]
  );

  const handleOpenPostalStudio = useCallback(
    (photo?: { dataUrl: string; zoneTitle: string }) => {
      AudioManager.playUiClick();
      setPostalStudioInitialPhoto(photo ?? null);
      setPostalStudioOpen(true);
    },
    []
  );

  const handleClosePostalStudio = useCallback(() => {
    setPostalStudioOpen(false);
    setPostalStudioInitialPhoto(null);
  }, []);

  const handlePostalSaved = useCallback(
    ({ name }: { projectId: string; name: string }) => {
      const cur = gameStateRef.current;
      const t = translator(cur.preferences.language ?? 'es');
      const outcome = applyPostalReward(cur, 'save');
      runtimeRef.current.kimuCelebrateTimer = 2.1;
      AudioManager.playSuccess();
      setGameState((prev) => applyPostalReward(prev, 'save').nextState);

      if (outcome.unlockedMaster) {
        setCelebration({
          id: `badge_postal_master_${Date.now()}`,
          kind: 'badge_unlocked',
          subtitle: t(
            'Insignia de Arte Desbloqueada',
            'Arte Domina Desblokeatuta',
            'Art Badge Unlocked'
          ),
          title: t('Maestro del Correo Mágico', 'Posta Magikoaren Maisua', 'Master Postcard Maker'),
          rewardText: t(
            `+${outcome.coinsAwarded} monedas · +${outcome.xpAwarded} XP`,
            `+${outcome.coinsAwarded} txanpon · +${outcome.xpAwarded} XP`,
            `+${outcome.coinsAwarded} coins · +${outcome.xpAwarded} XP`
          ),
          accentColor: '#fbbf24',
        });
      } else if (outcome.unlockedArtist) {
        setCelebration({
          id: `badge_postal_artist_${Date.now()}`,
          kind: 'badge_unlocked',
          subtitle: t(
            'Insignia de Arte Desbloqueada',
            'Arte Domina Desblokeatuta',
            'Art Badge Unlocked'
          ),
          title: t('Artista Postal del Valle', 'Haraneko Postal Artista', 'Valley Postcard Artist'),
          rewardText: t(
            `+${outcome.coinsAwarded} monedas · +${outcome.xpAwarded} XP`,
            `+${outcome.coinsAwarded} txanpon · +${outcome.xpAwarded} XP`,
            `+${outcome.coinsAwarded} coins · +${outcome.xpAwarded} XP`
          ),
          accentColor: '#f43f5e',
        });
      } else {
        showToast(
          t('¡Postal guardada en la Galería!', 'Postala Galerian gordeta!', 'Postcard saved to Gallery!'),
          t(
            `«${name}» · +${outcome.xpAwarded} XP · +${outcome.coinsAwarded} monedas`,
            `«${name}» · +${outcome.xpAwarded} XP · +${outcome.coinsAwarded} txanpon`,
            `“${name}” · +${outcome.xpAwarded} XP · +${outcome.coinsAwarded} coins`
          ),
          4200
        );
      }
      creditDailyGoal('postal');
    },
    [creditDailyGoal, showToast]
  );

  const handlePostalExported = useCallback(
    ({ format, name }: { format: string; name: string }) => {
      const cur = gameStateRef.current;
      const t = translator(cur.preferences.language ?? 'es');
      const outcome = applyPostalReward(cur, 'export', format);
      runtimeRef.current.kimuCelebrateTimer = 2.4;
      AudioManager.playSuccess();
      setGameState((prev) => applyPostalReward(prev, 'export', format).nextState);

      if (outcome.unlockedMaster) {
        setCelebration({
          id: `badge_postal_master_exp_${Date.now()}`,
          kind: 'badge_unlocked',
          subtitle: t(
            'Insignia de Arte Desbloqueada',
            'Arte Domina Desblokeatuta',
            'Art Badge Unlocked'
          ),
          title: t('Maestro del Correo Mágico', 'Posta Magikoaren Maisua', 'Master Postcard Maker'),
          rewardText: t(
            `+${outcome.coinsAwarded} monedas · +${outcome.xpAwarded} XP`,
            `+${outcome.coinsAwarded} txanpon · +${outcome.xpAwarded} XP`,
            `+${outcome.coinsAwarded} coins · +${outcome.xpAwarded} XP`
          ),
          accentColor: '#fbbf24',
        });
      } else if (outcome.unlockedArtist) {
        setCelebration({
          id: `badge_postal_artist_exp_${Date.now()}`,
          kind: 'badge_unlocked',
          subtitle: t(
            'Insignia de Arte Desbloqueada',
            'Arte Domina Desblokeatuta',
            'Art Badge Unlocked'
          ),
          title: t('Artista Postal del Valle', 'Haraneko Postal Artista', 'Valley Postcard Artist'),
          rewardText: t(
            `+${outcome.coinsAwarded} monedas · +${outcome.xpAwarded} XP`,
            `+${outcome.coinsAwarded} txanpon · +${outcome.xpAwarded} XP`,
            `+${outcome.coinsAwarded} coins · +${outcome.xpAwarded} XP`
          ),
          accentColor: '#f43f5e',
        });
      } else {
        showToast(
          t('¡Postal exportada!', 'Postala esportatuta!', 'Postcard exported!'),
          t(
            `«${name}» (${format.toUpperCase()}) · +${outcome.xpAwarded} XP · +${outcome.coinsAwarded} monedas`,
            `«${name}» (${format.toUpperCase()}) · +${outcome.xpAwarded} XP · +${outcome.coinsAwarded} txanpon`,
            `“${name}” (${format.toUpperCase()}) · +${outcome.xpAwarded} XP · +${outcome.coinsAwarded} coins`
          ),
          4400
        );
      }
      creditDailyGoal('postal');
    },
    [creditDailyGoal, showToast]
  );

  const handleClaimDailyChest = useCallback(() => {
    const cur = gameStateRef.current;
    const outcome = claimDailyAdventureChest(cur);
    if (!outcome.claimed) return;
    const t = translator(cur.preferences.language ?? 'es');
    AudioManager.playSuccess();
    runtimeRef.current.kimuCelebrateTimer = 2.8;
    setGameState((prev) => claimDailyAdventureChest(prev).nextState);
    setDailyAdventureOpen(false);
    setCelebration({
      id: `daily_chest_${Date.now()}`,
      kind: outcome.unlockedChampionBadge ? 'badge_unlocked' : 'quest_complete',
      subtitle: outcome.unlockedChampionBadge
        ? t('Insignia Diaria Desbloqueada', 'Eguneroko Domina Desblokeatuta', 'Daily Badge Unlocked')
        : t('Cofre Diario de Kimu', 'Kimuren Eguneroko Kutxa', 'Kimu’s Daily Chest'),
      title: outcome.unlockedChampionBadge
        ? t('Espíritu del Valle', 'Haraneko Izpiritua', 'Valley Spirit')
        : t('¡Aventura del Día Completa!', 'Eguneroko Abentura Osatuta!', 'Daily Adventure Complete!'),
      rewardText: t(
        `+${outcome.xpAwarded} XP · +${outcome.coinsAwarded} monedas`,
        `+${outcome.xpAwarded} XP · +${outcome.coinsAwarded} txanpon`,
        `+${outcome.xpAwarded} XP · +${outcome.coinsAwarded} coins`
      ),
      accentColor: '#f59e0b',
    });
  }, []);

  const handleExecuteDailyGoalAction = useCallback(
    (action: DailyAdventureGoal['quickAction']) => {
      setDailyAdventureOpen(false);
      switch (action.kind) {
        case 'travel':
          handleFastTravel(action.districtId, true);
          break;
        case 'open_korrika':
          AudioManager.playUiClick();
          setActiveArcadeGame('korrika');
          break;
        case 'open_postals':
          handleOpenPostalStudio();
          break;
        case 'open_blitz':
          AudioManager.playUiClick();
          setChallenge('daily');
          break;
        case 'open_stories':
          AudioManager.playUiClick();
          setStorybookOpen(true);
          break;
      }
    },
    [handleFastTravel, handleOpenPostalStudio]
  );

  const handleBiomeToySolved = useCallback(
    (toyId: BiomeToyId) => {
      const cur = gameStateRef.current;
      const curLang: AppLanguage = cur.preferences.language ?? 'es';
      const t = translator(curLang);
      const outcome = applyBiomeToyReward(cur, toyId);
      const copy = BIOME_TOY_COPY[toyId][curLang];
      AudioManager.playSuccess();
      runtimeRef.current.kimuCelebrateTimer = 2.6;
      setGameState((prev) => applyBiomeToyReward(prev, toyId).nextState);

      if (outcome.unlockedWonderBadge) {
        setCelebration({
          id: `badge_wonder_${Date.now()}`,
          kind: 'badge_unlocked',
          subtitle: t(
            'Insignia 3D Desbloqueada',
            '3D Domina Desblokeatuta',
            '3D Wonder Badge Unlocked'
          ),
          title: t('Explorador de Maravillas', 'Mirarien Esploratzailea', 'Wonder Explorer'),
          rewardText: t(
            `+${outcome.xpAwarded} XP · +${outcome.coinsAwarded} monedas`,
            `+${outcome.xpAwarded} XP · +${outcome.coinsAwarded} txanpon`,
            `+${outcome.xpAwarded} XP · +${outcome.coinsAwarded} coins`
          ),
          accentColor: '#38bdf8',
        });
      } else {
        showToast(
          copy.title,
          `${copy.solvedDetail} · +${outcome.xpAwarded} XP · +${outcome.coinsAwarded}`,
          5400
        );
      }
    },
    [showToast]
  );

  const handleBiomeToyToast = useCallback(
    (title: string, message: string) => {
      showToast(title, message, 4200);
    },
    [showToast]
  );

  const handleSkipOnboarding = useCallback(() => {
    AudioManager.playUiClick();
    setGameState((prev) => ({
      ...prev,
      narrative: { ...prev.narrative, onboardingCompleted: true },
    }));
  }, []);

  const handleUpdateChallenge = useCallback(
    (pedagogical: SavedGameState['pedagogical']) => {
      const prevPed = gameStateRef.current.pedagogical;
      const prevDailyLen = prevPed.journey.daily?.results.length ?? 0;
      const nextDailyLen = pedagogical.journey.daily?.results.length ?? 0;
      const routeLen = pedagogical.journey.daily?.route.length ?? 3;
      const finishedDailyBlitz =
        challenge === 'daily' && nextDailyLen >= routeLen && prevDailyLen < routeLen;
      const gainedXp = pedagogical.totalPoints > prevPed.totalPoints;

      setGameState((prev) => ({ ...prev, pedagogical }));

      if (finishedDailyBlitz) {
        creditDailyGoal('blitz');
      } else if (challenge !== 'daily' && gainedXp) {
        creditDailyGoal('study');
      }
    },
    [challenge, creditDailyGoal]
  );

  const handleResetProgress = useCallback(() => {
    const prevLang = gameStateRef.current.preferences.language ?? 'es';
    const t = translator(prevLang);
    const fresh = ProgressManager.resetProgress();
    fresh.preferences.language = prevLang;
    ProgressManager.saveSync(fresh);
    setGameState(fresh);
    setActiveMenu(null);
    setActiveActivity(null);
    setActiveExplainer(null);
    setActiveMiniGame(null);
    setActiveArcadeGame(null);
    setPostalStudioOpen(false);
    setPostalStudioInitialPhoto(null);
    setDailyAdventureOpen(false);
    setOnboardingMoved(false);
    setOnboardingUsedSkill(false);
    setStorybookOpen(false);
    setChallenge(null);
    setCache(-1);
    setDialogue(null);
    runtimeRef.current.arenaRaceActive = false;
    runtimeRef.current.hoverboardActive = false;
    runtimeRef.current.own = runtimeRef.current.vehicle = 'patinete';
    runtimeRef.current.heli = createHeli();
    runtimeRef.current.hasMovedOrJumped = false;
    transitionToScene('exterior', [0, 0, 9.2], Math.PI);
    showToast(
      t('Progreso reiniciado', 'Aurrerapena berrezarrita', 'Progress reset'),
      t(
        'Comienzas una nueva aventura en IkasiGune World.',
        'Abentura berri bat hasi da IkasiGune World-en.',
        'A brand-new adventure begins in IkasiGune World.'
      )
    );
  }, [showToast, transitionToScene]);

  const handlePauseKey = useCallback(() => {
    if(songIndex!==null){setSongIndex(null);return;}
    if(dedication!==null){endFestival();return;}
    if (activeExplainer) {
      setActiveExplainer(null);
    } else if (activeArcadeGame) {
      setActiveArcadeGame(null);
    } else if (postalStudioOpen) {
      setPostalStudioOpen(false);
      setPostalStudioInitialPhoto(null);
    } else if (dailyAdventureOpen) {
      setDailyAdventureOpen(false);
    } else if (storybookOpen) {
      setStorybookOpen(false);
    } else if (activeMiniGame) {
      setActiveMiniGame(null);
    } else if (challengeOpen) {
      setCache(-1);
      setChallenge(null);
    } else if (activeActivity) {
      setActiveActivity(null);
    } else if (dialogue) {
      setDialogue(null);
    } else if (activeMenu) {
      setActiveMenu(null);
    } else {
      setActiveMenu('settings');
    }
  }, [
    songIndex,dedication,endFestival,activeActivity,
    activeArcadeGame,
    activeExplainer,
    activeMenu,
    activeMiniGame,
    challengeOpen,
    dailyAdventureOpen,
    dialogue,
    postalStudioOpen,
    storybookOpen,
  ]);

  const dismissCelebration = useCallback(() => setCelebration(null), []);

  const handleUpdatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setGameState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const handleChangeLanguage = useCallback(
    (nextLang: AppLanguage) => {
      AudioManager.playUiClick();
      setGameState((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, language: nextLang },
      }));
      const meta = LANGUAGE_META[nextLang];
      const nextUi = getUiCopy(nextLang);
      showToast(`${meta.code} · ${meta.nativeName}`, nextUi.languageDesc, 2600);
    },
    [showToast]
  );

  const handleCycleLanguage = useCallback(() => {
    const cur = gameStateRef.current.preferences.language ?? 'es';
    handleChangeLanguage(nextLanguage(cur));
  }, [handleChangeLanguage]);

  const handleToggleQuestPause = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      narrative: {
        ...prev.narrative,
        questTrackingPaused: !prev.narrative.questTrackingPaused,
      },
    }));
  }, []);

  const onStage = usePlaying();
  // The band stops at the door of its world.
  useEffect(() => {
    if (gameState.narrative.scene === 'doinu' && !grand) return;
    silence();
    tellQuarter({ playing: null });
  }, [gameState.narrative.scene, grand]);
  const ambienceActive =
    !onStage &&
    !(stand?.id === 'doinu') &&
    gameState.preferences.soundEnabled &&
    !hub.active &&
    !run &&
    songIndex === null &&
    !activeActivity &&
    !activeExplainer &&
    !activeMiniGame &&
    !activeArcadeGame &&
    !postalStudioOpen &&
    !challengeOpen &&
    !isTransitioning;
  const audioDucked = Boolean(
    dialogue || activeMenu || storybookOpen || dailyAdventureOpen || atlasOpen
  );

  useEffect(() => {
    AudioManager.setAmbience(
      gameState.narrative.scene,
      ambienceActive,
      gameState.preferences.masterVolume,
      audioDucked
    );
  }, [gameState.narrative.scene, ambienceActive, gameState.preferences.masterVolume, audioDucked]);

  useEffect(() => {
    return () => {
      AudioManager.setAmbience('exterior', false, 0, false);
    };
  }, []);

  const foundGaltzagorris = gameState.narrative.foundGaltzagorris ?? [];
  const masteryScore = Math.min(
    6,
    Math.floor(
      (gameState.pedagogical.earnedBadges.length +
        Math.floor(gameState.narrative.collectedStars.length / 3) +
        (gameState.narrative.collectedRelics?.length ?? 0) +
        Math.floor(foundGaltzagorris.length / 2) +
        Object.keys(gameState.pedagogical.lanterns ?? {}).length) /
        2
    )
  );

  /** Works out what is earned from the state as it is, and applies it to the state as it will be. */
  const toggleGestures = () => {
    AudioManager.playUiClick();
    talk.set({ open: !talk.get().open });
  };
  const commitLearning = <T extends { next: SavedGameState['pedagogical'] }>(f: (p: SavedGameState['pedagogical']) => T): T => {
    const out = f(gameStateRef.current.pedagogical);
    setGameState((g) => ({ ...g, pedagogical: f(g.pedagogical).next }));
    creditDailyGoal('study');
    return out;
  };
  const handleSolve = (key: string, goal: 0 | 1 | 2) => {
    const out = solveExhibit(gameStateRef.current.pedagogical, key, goal);
    if (out.fresh) {
      setGameState((g) => ({ ...g, pedagogical: solveExhibit(g.pedagogical, key, goal).next }));
      creditDailyGoal('study');
    }
    return out;
  };
  const overlayOpen = Boolean(
          hub.active ||
            activeMenu ||
            activeActivity ||
            activeExplainer ||
            activeMiniGame ||
            activeArcadeGame ||
            postalStudioOpen ||
            dailyAdventureOpen ||
            storybookOpen ||
            challengeOpen ||
            atlasOpen ||
            kimuOpen
  );

  const sceneNow=gameState.narrative.scene,inWorld=subjectLamp(sceneNow);
  useTopic(viaje?null:{
    base:true,
    lamp:inWorld??undefined,
    level:inWorld?levelOf(gameState.pedagogical.aventura,inWorld):undefined,
    goal:tx(activeQuest.currentStepHint,activeQuest.currentStepHint,activeQuest.currentStepHint),
    how:phone?[tx('Mueve el mando de la izquierda para andar. Al borde, corres.','Mugitu ezkerreko palanka ibiltzeko. Ertzean, korrika.','Move the stick on the left to walk. At the edge, you run.'),tx('El botón amarillo aparece cuando hay algo que hacer cerca.','Botoi horia agertzen da gertu zer egina dagoenean.','The yellow button shows up when there is something to do nearby.')]
      :[tx('W A S D o flechas para andar, Mayús para correr y Espacio para saltar.','W A S D edo geziak ibiltzeko, Maius korrika egiteko eta Zuriunea jauzi egiteko.','W A S D or arrows to walk, Shift to run and Space to jump.'),tx('E para hablar o usar algo. V para subir a tu vehículo y F para saludar.','E hitz egiteko edo zerbait erabiltzeko. V ibilgailura igotzeko eta F agurtzeko.','E to talk or use something. V to get on your ride and F to wave.')],
    more:[{id:'missions',label:tx('Mis misiones','Nire misioak','My missions'),go:()=>setActiveMenu('missions')}],
  },[viaje,sceneNow,activeQuest.currentStepHint,phone,gameState.pedagogical.aventura.skill]);
  const storyProps={p:gameState.pedagogical,name:gameState.narrative.playerName??'',lang:language,rt:runtimeRef,commit:commitLearning,close:leaveQuarterStand,wear:handleUpdateAvatar};
  const place = translator(language);
  // What stays at hand wherever the pupil is.
  const switches: PhoneItem[] = [
    { id: 'language', stay: true, icon: <Globe />, label: { es: 'Castellano', eu: 'Euskara', en: 'English' }[language], go: handleCycleLanguage },
    { id: 'sound', stay: true, icon: gameState.preferences.soundEnabled ? <Volume2 /> : <VolumeX />, label: place('Sonido', 'Soinua', 'Sound'), go: () => handleUpdatePreferences({ soundEnabled: !gameState.preferences.soundEnabled }) },
  ];
  if(viaje)return (
    <main className="fixed inset-0 overflow-hidden bg-[#17496b]">
      <Soundtrack scene="exterior" volume={gameState.preferences.masterVolume} active={!!gameState.preferences.musicEnabled && ambienceActive} ducked={false}/>
      <Suspense fallback={null}>
        <Viaje p={gameState.pedagogical} lang={language} avatar={gameState.narrative.avatar} quality={gameState.preferences.graphicsQuality} volume={gameState.preferences.masterVolume} commit={commitLearning} switches={switches}
          close={()=>{runtimeRef.current.teleportQueue={x:airfield.x+6.5,y:.4,z:airfield.z+9,yaw:.4};setViaje(false);}}/>
      </Suspense>
    </main>
  );
  const worldUi = (
      <WorldUI
        onGrand={setGrand}
        onFun={setActiveArcadeGame}
        onFunPay={id=>{const next=payFun(gameStateRef.current.pedagogical.grand,id);if(!next)return false;setGameState(g=>({...g,pedagogical:{...g.pedagogical,grand:payFun(g.pedagogical.grand,id)??g.pedagogical.grand}}));return true;}}
        onFunRefund={()=>setGameState(g=>({...g,pedagogical:{...g.pedagogical,grand:{...g.pedagogical.grand,fun:{...g.pedagogical.grand.fun,tokens:g.pedagogical.grand.fun.tokens+1}}}}))}
        onFunScore={(id,score)=>setGameState(g=>({...g,pedagogical:{...g.pedagogical,grand:keepBest(g.pedagogical.grand,id,score)}}))}
        onAtlas={()=>setAtlasOpen(true)} onVisitSong={visitSong}
        onToggleSong={()=>setGameState(prev=>({...prev,pedagogical:{...prev.pedagogical,waterSong:{...prev.pedagogical.waterSong,tracking:!prev.pedagogical.waterSong.tracking}}}))}
        gameState={gameState}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        onCycleLanguage={handleCycleLanguage}
        activeQuest={activeQuest}
        allQuests={allQuests}
        hud={hud}
        runtimeRef={runtimeRef}
        activeMenu={activeMenu}
        onOpenMenu={setActiveMenu}
        activeActivity={activeActivity}
        onCloseActivity={() => setActiveActivity(null)}
        onCompleteActivity={handleCompleteActivity}
        activeExplainer={activeExplainer}
        explainerInitialTab={explainerInitialTab}
        onOpenExplainer={handleOpenExplainer}
        onCloseExplainer={() => setActiveExplainer(null)}
        onCompleteLab={handleCompleteLab}
        onLaunchActivityFromExplainer={(id) => {
          setActiveExplainer(null);
          setActiveActivity(id);
        }}
        activeMiniGame={activeMiniGame}
        onCloseMiniGame={() => setActiveMiniGame(null)}
        onCompleteMiniGame={handleCompleteMiniGame}
        activeArcadeGame={activeArcadeGame}
        onCloseArcadeGame={() => setActiveArcadeGame(null)}
        onCompleteArcadeGame={handleCompleteArcadeGame}
        onCompleteKorrikaRun={handleCompleteKorrikaRun}
        postalStudioOpen={postalStudioOpen}
        postalStudioInitialPhoto={postalStudioInitialPhoto}
        onOpenPostalStudio={handleOpenPostalStudio}
        onClosePostalStudio={handleClosePostalStudio}
        onPostalSaved={handlePostalSaved}
        onPostalExported={handlePostalExported}
        storybookOpen={storybookOpen}
        onOpenStorybook={() => {
          AudioManager.playUiClick();
          setStorybookOpen(true);
        }}
        onCloseStorybook={() => setStorybookOpen(false)}
        onCompleteStory={handleCompleteStory}
        challenge={challenge}
        onAdventure={setChallenge}
        onSelectStation={target => {
          setChallenge(null);
          executeInteractable(target);
        }}
        onOpenDailyBlitz={() => setChallenge('daily')}
        onCloseChallenge={() => setChallenge(null)}
        onUpdateChallenge={handleUpdateChallenge}
        onMap={()=>{savePosition();onMap();}}
        dialogue={dialogue}
        dialogueIndex={dialogueIndex}
        onAdvanceDialogue={() => {
          if (!dialogue) return;
          AudioManager.playUiClick();
          if (dialogueIndex + 1 < dialogue.lines.length) {
            setDialogueIndex((i) => i + 1);
          } else {
            setDialogue(null);
            setDialogueIndex(0);
          }
        }}
        onCloseDialogue={() => {
          setDialogue(null);
          setDialogueIndex(0);
        }}
        kimuToast={kimuToast}
        celebration={celebration}
        onDismissCelebration={dismissCelebration}
        isTransitioning={isTransitioning}
        onInteract={handleInteract}
        onKimu={openKimuDialogue}
        onToggleHoverboard={handleToggleHoverboard}
        onEmote={handleEmote}
        onGestures={toggleGestures}
        onPickVehicle={handlePickVehicle}
        onCancelArenaRace={() => {
          runtimeRef.current.arenaRaceActive = false;
        }}
        onSelectActiveQuest={handleSelectActiveQuest}
        onToggleQuestPause={handleToggleQuestPause}
        onState={setGameState}
        onPickPlayer={cloudReady() ? () => {
          setActiveMenu(null);
          account.ask();
        } : undefined}
        onPickHero={() => {
          setActiveMenu(null);
          onPickHero();
        }}
        onBuyShopItem={handleBuyShopItem}
        onUpdateHomeTheme={handleUpdateHomeTheme}
        onFastTravel={(...a)=>{setGrand(null);handleFastTravel(...a);}}
        onFly={()=>{setActiveMenu(null);setViaje(true)}}
        onUpdatePreferences={handleUpdatePreferences}
        onRespawn={()=>{setGrand(null);handleRespawn();}}
        onResetProgress={handleResetProgress}
        dailyAdventureOpen={dailyAdventureOpen}
        onOpenDailyAdventure={() => {
          AudioManager.playUiClick();
          setDailyAdventureOpen(true);
        }}
        onCloseDailyAdventure={() => setDailyAdventureOpen(false)}
        onExecuteDailyGoalAction={handleExecuteDailyGoalAction}
        onClaimDailyChest={handleClaimDailyChest}
        onboardingActive={onboardingActive}
        onboardingProgress={onboardingProgress}
        onSkipOnboarding={handleSkipOnboarding}
      />
  );
  const insideItems: PhoneItem[] = [
    { id: 'kimu', icon: <MessageCircle />, label: place('Pregunta a Kimu', 'Galdetu Kimuri', 'Ask Kimu'), go: kimu.open },
    { id: 'style', icon: <Shirt />, label: place('Vestidor', 'Aldagela', 'Wardrobe'), go: () => setActiveMenu('style') },
    ...(cloudReady() ? [{ id: 'player', icon: <Users />, label: place('Cambiar de jugador', 'Aldatu jokalaria', 'Change player'), go: account.ask }] : []),
    { id: 'settings', icon: <Settings />, label: place('Ajustes', 'Ezarpenak', 'Settings'), go: () => setActiveMenu('settings') },
    ...switches,
  ];
  return (
    <main className="fixed inset-0 overflow-hidden bg-[#0e171f]">
      <KimuDock lang={language}/>
      <Soundtrack
        scene={gameState.narrative.scene}
        volume={gameState.preferences.masterVolume}
        active={!!gameState.preferences.musicEnabled && ambienceActive}
        ducked={audioDucked}
      />
      <WorldEngine
        trailsDone={trailsDone}
        onTrail={handleTrail}
        sceneId={gameState.narrative.scene}
        language={language}
        graphicsQuality={gameState.preferences.graphicsQuality}
        skyPreset={reunion?'morning':dedication!==null?'sunset':tale.mode==='story'&&tale.chapter===0?'night':gameState.preferences.skyPreset}
        cameraSensitivity={gameState.preferences.cameraSensitivity}
        runtimeRef={runtimeRef}
        grand={grand}
        learned={gameState.pedagogical}
        sky={gameState.pedagogical.sky} onCourse={handleCourse} onBall={handleBall}
        waterStage={waterStage} atlas={atlas} run={isTransitioning?null:run}
        questTargetPos={
          tale.mode !== 'story' && !run && !grand && gameState.narrative.scene === 'exterior' && songIndex===null && dedication===null ?
            guide ? [guide.x,0,guide.z] : activeQuest.targetPosition : null
        }
        nearestTargetId={hud.nearestTarget?.id ?? null}
        gallery={gameState.pedagogical.gallery}
        voyage={gameState.pedagogical.voyage}
        level={isIsland(gameState.narrative.scene)?growth(gameState.pedagogical,gameState.narrative.scene):0}
        labs={gameState.pedagogical.labs}
        paused={overlayOpen}
        beacon={gameState.pedagogical.beacon}
        lanterns={gameState.pedagogical.lanterns}
        crystals={crystals}
        earnedBadges={gameState.pedagogical.earnedBadges}
        ownedShopIds={gameState.pedagogical.ownedShopIds ?? []}
        collectedStars={gameState.narrative.collectedStars}
        collectedRelics={gameState.narrative.collectedRelics ?? []}
        collectedChests={gameState.narrative.collectedChests ?? []}
        foundGaltzagorris={foundGaltzagorris}
        masteryScore={masteryScore}
        arenaRaceActive={hud.arenaRaceActive}
        arenaRaceRingIndex={hud.arenaRaceRingIndex}
        zientziaCompleted={gameState.pedagogical.activities.zientzia.completed}
        avatar={gameState.narrative.avatar}
        homeTheme={gameState.narrative.homeTheme}
        onClickInteractable={run||grand||stand?()=>{}:handleClickInteractable}
        onInteractKey={stand?()=>{}:grand?()=>hand.act?.():run?()=>{}:handleInteract}
        onPauseKey={stand?leaveQuarterStand:grand&&!activeMenu?()=>hand.pause?.():atlasOpen?()=>setAtlasOpen(false):run?()=>setAtlasOpen(true):handlePauseKey}
        onRespawnKey={grand?()=>{if(stage.on)runtimeRef.current.teleportQueue={x:stage.spawn[0],y:stageY,z:stage.spawn[1],yaw:Math.PI}}:run?()=>setRun({...run}):handleRespawn}
        onHoverToggleKey={stand||grand&&grand!=='post'?()=>{}:handleToggleHoverboard}
        onEmoteKey={handleEmote}
        onGesturesKey={grand||stand||overlayOpen?()=>{}:toggleGestures}
        onCollectStar={handleCollectStar60Hz}
        onCollectRelic={handleCollectRelic60Hz}
        onFindGaltzagorri={handleFindGaltzagorri60Hz}
        onArenaRingPass={handleArenaRingPass60Hz}
        onMelodySolved={handleMelodySolved60Hz}
        onPortalEnter={grand?()=>{}:handlePortalEnter60Hz}
        onPortalReturn={handlePortalReturn60Hz}
        onBiomeToySolved={handleBiomeToySolved}
        onBiomeToyToast={handleBiomeToyToast}
      />

      {tale.mode==='story'&&!grand&&!run&&songIndex===null&&dedication===null&&<StoryHud p={gameState.pedagogical} scene={gameState.narrative.scene} lang={language} rt={runtimeRef} phone={phone}
        hidden={(overlayOpen&&!kimuOpen)||isTransitioning||!!stand||!!dialogue||skyLocked||hud.arenaRaceActive||!!celebration} open={id=>setStand({id,i:0})}
        home={()=>{const s=gameState.narrative.scene;if(s==='exterior'||s==='etxea')handleRespawn();else handlePortalReturn60Hz(s);}}/>}
      {onStage && !stand && !overlayOpen && <NowPlaying lang={language} id={onStage} />}
      {cache!==-1&&<Cache index={cache} lang={language} onClose={()=>setCache(-1)}
        bonus={gameState.narrative.collectedChests.length>=2&&!gameState.pedagogical.earnedBadges.includes('treasure_finder')} onOpen={v=>{runtimeRef.current.kimuCelebrateTimer=2;setGameState(prev=>openCache(prev,cache,v));creditDailyGoal('explore');}}/>}
      {atlasOpen&&<AtlasBook lang={language} atlas={atlas} close={()=>setAtlasOpen(false)}
        equip={equipped=>setGameState(g=>({...g,pedagogical:{...g.pedagogical,atlas:{...g.pedagogical.atlas,equipped}}}))}
        launch={r=>{setAtlasOpen(false);setRun(r)}}/>}
      {!grand&&!run&&songIndex===null&&dedication===null&&<SkyPlay sky={gameState.pedagogical.sky} lang={language} rt={runtimeRef}
        hidden={overlayOpen||isTransitioning||!!stand} outdoors={gameState.narrative.scene==='exterior'} nest={nest} closeNest={closeNest} lock={setSkyLocked}
        begin={()=>setGameState(g=>({...g,pedagogical:startDragon(g.pedagogical)}))} crown={()=>setGameState(g=>({...g,pedagogical:crownDragon(g.pedagogical)}))}
        travel={skyTravel} fly={()=>handlePickVehicle(gameState.pedagogical.sky.dragon.crowned?'herensuge':'hegazkina')} riding={hud.hoverboardActive?runtimeRef.current.vehicle:null}/>}
      {trip&&<Suspense fallback={null}><Tunnel key={trip.to??'back'} lang={language} from={trip.from?eras[trip.from].year:yearNow} to={trip.to?eras[trip.to].year:yearNow}
          middle={()=>{setStand(null);setGrand(trip.to?`past_${trip.to}`:null)}} end={()=>setTrip(null)}/></Suspense>}
      {era?<Suspense fallback={null}><PastPlay id={era} p={gameState.pedagogical} lang={language} rt={runtimeRef} touch={gameState.preferences.showTouchControls}
          lock={setAtlasLocked} leave={()=>setTrip(t=>t??{from:era,to:null})} commit={commitLearning} items={insideItems} away={!!activeMenu}/>{activeMenu&&worldUi}</Suspense>
      :inside?<Suspense fallback={null}><SaberPlay id={inside} sky={gameState.pedagogical.sky} lang={language} rt={runtimeRef} touch={gameState.preferences.showTouchControls}
          lock={setAtlasLocked} leave={leaveGrand}
          solve={handleSolve}
          decide={choice=>setGameState(g=>({...g,pedagogical:decide(g.pedagogical,inside,choice)}))} items={insideItems} away={!!activeMenu}/>{activeMenu&&worldUi}</Suspense>
      :gela?<Suspense fallback={null}><GelaPlay id={gela} gelak={gameState.pedagogical.gelak} lang={language} rt={runtimeRef} touch={gameState.preferences.showTouchControls}
          lock={setAtlasLocked} leave={leaveGrand} score={(room,stars,missed,solved)=>{
            const out=commitLearning(p=>passRoom(p,gela,room,stars,missed,solved));
            // Crossing rooms is the work of this world: its missions and its people notice.
            if(out.first&&(gela==='ku'||gela==='zientzia'||gela==='bira')&&(room===0||room===3))handleCompleteActivity(gela,[60,80,100][stars-1],room?'avanzado':'basico');
            return out;}}/></Suspense>
      :grand?<Suspense fallback={null}>{grand==='post'?
        <PostPlay grand={gameState.pedagogical.grand} lang={language} rt={runtimeRef} touch={gameState.preferences.showTouchControls}
          lock={setAtlasLocked} leave={leaveGrand}
          score={r=>{const out=scorePost(gameStateRef.current.pedagogical,r);setGameState(g=>({...g,pedagogical:scorePost(g.pedagogical,r).next}));creditDailyGoal('explore');return out;}}/>
        :<GrandPlay id={grand as GrandId} grand={gameState.pedagogical.grand} lang={language} rt={runtimeRef} touch={gameState.preferences.showTouchControls}
          lock={setAtlasLocked} leave={leaveGrand}
          score={r=>{const out=scoreGrand(gameStateRef.current.pedagogical,r);setGameState(g=>({...g,pedagogical:scoreGrand(g.pedagogical,r).next}));creditDailyGoal('study');return out;}} wear={handleUpdateAvatar}/>}
      </Suspense>:stand?.id==='talk'?<Suspense fallback={null}><TalkPlay i={stand.i} p={gameState.pedagogical} lang={language} rt={runtimeRef} commit={commitLearning} close={leaveQuarterStand}/></Suspense>:stand?.id==='time'?<Suspense fallback={null}><TimeDesk p={gameState.pedagogical} lang={language} rt={runtimeRef} commit={commitLearning} close={leaveQuarterStand} travel={id=>setTrip({from:null,to:id})}/></Suspense>:stand?.id==='park'?<Suspense fallback={null}><ParkPlay key={stand.i} i={stand.i} p={gameState.pedagogical} lang={language} rt={runtimeRef} commit={commitLearning} close={leaveQuarterStand}/></Suspense>:stand?.id==='story'||stand?.id==='lamps'?<Suspense fallback={null}>{stand.id==='story'?<StoryPlay {...storyProps}/>:<LampPlay {...storyProps}/>}</Suspense>:stand?<QuarterPlay id={stand.id} stand={stand.i} p={gameState.pedagogical} lang={language} rt={runtimeRef} close={leaveQuarterStand} solve={handleSolve} commit={commitLearning}/>
      :run?(!isTransitioning&&gameState.narrative.scene===expeditionScene&&
      <AtlasPlay key={run.n+'-'+run.day} rt={runtimeRef} run={run} atlas={atlas} lang={language}
        lock={setAtlasLocked} book={()=>setAtlasOpen(true)} leave={()=>{setRun(null);setCelebration(null)}}
        travel={setRun} touch={gameState.preferences.showTouchControls}
        submit={picks=>setGameState(g=>({...g,pedagogical:answerAtlas(g.pedagogical,run,picks)}))}/>):songIndex!==null?<SongPanel n={songIndex} lang={language} song={waterSong}
        exit={()=>setSongIndex(null)}
        respond={answer=>{
          setGameState(prev=>({...prev,pedagogical:attemptSong(prev.pedagogical,songIndex,answer)}));
        }}
        celebrate={choice=>{
          runtimeRef.current.festivalStart=performance.now();
          setSongIndex(null);
          setDedication(choice);
        }}
      /> : dedication!==null?<Festival lang={language} choice={dedication} onExit={endFestival}/>:
      worldUi}
      <GestureDock lang={language} said={gameState.pedagogical.aventura.said} make={handleGesture} hidden={overlayOpen || isTransitioning || !!stand || !!grand || !!run || !!dialogue || hud.arenaRaceActive || !!celebration} />
    </main>
  );
}

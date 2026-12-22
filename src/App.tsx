/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {growth,isIsland} from './voyage/progress';
import {Soundtrack} from './voyage/Soundtrack';
import {useLabs} from './labs/Hub';
import type {LabId} from './labs/progress';
import {openCache} from './beacon/cacheReward';
import {Cache} from './beacon/Cache';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AcademyId,
  AppLanguage,
  AvatarCustomization,
  CelebrationEvent,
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
import { ALL_DISTRICTS, SCHOOL_REGISTRY } from './systems/SchoolRegistry';
import {
  ARENA_RACE_RINGS,
  COLLECTIBLE_STARS,
  TREASURE_CHESTS,
} from './systems/CollisionSystem';
import { ProgressManager } from './systems/ProgressManager';
import { InventorySystem, SHOP_CATALOG } from './systems/InventorySystem';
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
import { NPCSystem, PIONEER_NPC_IDS } from './systems/NPCSystem';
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
        role: '6 Munduen Orientazioa',
        accentColor: '#2ea873',
        lines: [
          '6 Atari Dimentsional: Ipar-mendebaldean Matematika (Ku) · Ipar-ekialdean Musika (Doinu) · Hego-mendebaldean Euskara (Bira) · Ekialdean Zientzia · Hegoaldean Natura · Hegoalde urrunean Historia (Denboraren Gotorlekua).',
          'Atari bakoitzak 3D mundu guztiz desberdina irekitzen du, azalpen-makina eta joko propioekin!',
        ],
      };
    }
    if (lang === 'en') {
      return {
        speaker: 'Portal Signpost · Kimu Plaza',
        role: 'Guide to the 6 Worlds',
        accentColor: '#2ea873',
        lines: [
          '6 Dimensional Portals: NW Math (Ku) · NE Music (Doinu) · SW Basque (Bira) · East Science (Zientzia) · South Nature (Biosphere) · Far South History (Citadel of Time).',
          'Every portal opens a completely unique 3D world with interactive learning machines and playable challenges!',
        ],
      };
    }
    return {
      speaker: 'Señalización de Portales · Kimu Plaza',
      role: 'Orientación de los 6 Mundos',
      accentColor: '#2ea873',
      lines: [
        '6 Portales Dimensionales: Noroeste Matemáticas (Ku) · Noreste Música (Doinu) · Suroeste Euskera (Bira) · Este tras el puente Ciencia · Sur Naturaleza · Sur lejano Historia (Ciudadela del Tiempo).',
        '¡Cada portal abre un mundo 3D totalmente distinto con máquinas interactivas y juegos propios!',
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

export default function App({ gameState, setGameState, onMap,initialRun,initialWorld }: {
  initialWorld: WorldId | 'english' | null;
  initialRun:Run|null;
  gameState: SavedGameState;
  setGameState: React.Dispatch<React.SetStateAction<SavedGameState>>;
  onMap: () => void;
}) {
  const [atlasOpen,setAtlasOpen]=useState(false);
  const [run,setRun]=useState<Run|null>(initialRun);
  const [atlasLocked,setAtlasLocked]=useState(false);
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
  const [activeArcadeGame, setActiveArcadeGame] = useState<AcademyId | null>(null);
  const [storybookOpen, setStorybookOpen] = useState(false);
  const [cache,setCache]=useState(-1);
  const [challenge, setChallenge] = useState<WorldId | 'daily' | 'stations' | 'beacon' | 'studio' | null>(null);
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
      gameState.narrative.playerYaw
    )
  );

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

  useEffect(() => {
    const speaker = songIndex === null ? null : route[songIndex];
    runtimeRef.current.closeUp = speaker && songIndex !== null
      ? { x: speaker.x, z: speaker.z, reveal: waterStage > songIndex ? waterStage : undefined }
      : null;
    runtimeRef.current.expedition=!!run;
    runtimeRef.current.pose=posing;
    runtimeRef.current.controlsLocked = Boolean(atlasOpen || atlasLocked ||
      songIndex!==null || dedication!==null ||
      activeMenu ||
        activeActivity ||
        activeExplainer ||
        activeMiniGame ||
        activeArcadeGame ||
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
    }
  }, [
    songIndex,waterStage,dedication,activeMenu,atlasOpen,atlasLocked,run,posing,
    activeActivity,
    activeExplainer,
    activeMiniGame,
    activeArcadeGame,
    storybookOpen,
    challengeOpen,
    dialogue,
    isTransitioning,
  ]);

  // Trigger joyful celebration banner automatically when explorer levels up
  useEffect(() => {
    const info = InventorySystem.getExplorerLevel(gameState.pedagogical.totalPoints);
    if (info.level > prevLevelRef.current && songIndex===null && !run) {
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
    if (!gameState.narrative.talkedToKimuIntro && !guide) {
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
      setStorybookOpen(false);
      setDialogue(null);
      runtimeRef.current.arenaRaceActive = false;
      runtimeRef.current.portalCooldownUntil = performance.now() + 1800;
      if (nextScene === 'etxea') {
        runtimeRef.current.hoverboardActive = false;
      }

      const isPortalWorld =
        nextScene === 'ku' ||
        nextScene === 'doinu' ||
        nextScene === 'bira' ||
        nextScene === 'zientzia' ||
        nextScene === 'natura' ||
        nextScene === 'historia' ||
        nextScene === 'english'||nextScene === 'arte';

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
            AudioManager.playSuccess();
            runtimeRef.current.kimuCelebrateTimer = 2.4;
            setCelebration({
              id: `portal_voyager_${Date.now()}`,
              kind: 'badge_unlocked',
              subtitle: 'Insignia Desbloqueada · Mundos Dimensionales',
              title: 'Viajero de los Mundos',
              rewardText: '+100 XP por cruzar los Portales Dimensionales',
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
    if (rt.teleportQueue) return;
    const { x, y, z } = rt.playerPos;
    const yaw = rt.playerYaw;
    setGameState(prev => {
      const pos = prev.narrative.playerPosition;
      if (Math.hypot(pos.x - x, pos.z - z) < 0.1 && Math.abs(prev.narrative.playerYaw - yaw) < 0.05) return prev;
      return {...prev, narrative:{...prev.narrative, playerPosition:{x,y,z}, playerYaw:yaw}};
    });
  }, [setGameState]);

  // 12Hz HUD & Live World Gameplay Loop (discoveries, stars, Plaza Sonora melody puzzle, Arena race)
  useEffect(() => {
    const interval = window.setInterval(() => {
      const rt = runtimeRef.current;
      if (rt.controlsLocked) return;
      const curState = gameStateRef.current;
      const px = rt.playerPos.x;
      const py = rt.playerPos.y;
      const pz = rt.playerPos.z;

      const curLang: AppLanguage = curState.preferences.language ?? 'es';
      const rawTarget = InteractionSystem.findNearest(
        rt.scene,
        px,
        pz,
        rt.kimuPos,
        rt.npcPositions
      );
      const nearestTarget = rawTarget ? localizeInteractable(rawTarget, curLang) : null;

      let zoneTitle = getUiCopy(curLang).valleyLabel;
      if (rt.scene === 'exterior') {
        // 1. District Discovery detection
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

        // 2. Plaza Sonora Secret Melody Puzzle trigger!
        if (rt.melodySolvedTrigger) {
          rt.melodySolvedTrigger = false;
          AudioManager.playMelodySolved();
          rt.kimuCelebrateTimer = 2.4;
          const alreadySolved = curState.narrative.melodyPuzzleSolved;
          showToast(
            '¡Melodía Secreta del Valle despertada!',
            alreadySolved
              ? '¡Do · Mi · Sol · La! Qué armonía tan brillante en la Plaza Sonora.'
              : 'Has tocado Do · Mi · Sol · La · Insignia "Oído del Valle" +100 XP.',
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
        }

        // 3. Collectible 3D Knowledge Stars detection
        for (let i = 0; i < COLLECTIBLE_STARS.length; i++) {
          const star = COLLECTIBLE_STARS[i];
          if (curState.narrative.collectedStars.includes(star.id)) continue;
          const dist3d = Math.hypot(px - star.x, py + 0.9 - star.y, pz - star.z);
          if (dist3d <= 1.85) {
            AudioManager.playStarCollect();
            rt.kimuCelebrateTimer = 1.4;
            const nextCount = curState.narrative.collectedStars.length + 1;
            showToast(
              `¡${star.label} recogida! (${nextCount}/${COLLECTIBLE_STARS.length})`,
              '+30 XP de Exploración · Sigue buscando por puentes, plataformas y montes.',
              4200
            );
            setGameState((prev) => {
              if (prev.narrative.collectedStars.includes(star.id)) return prev;
              const nextStars = [...prev.narrative.collectedStars, star.id];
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
            break;
          }
        }

        // 4. IkasiGune Arena Timed Energy Ring Run
        if (rt.arenaRaceActive) {
          rt.arenaRaceElapsedSec = (performance.now() - rt.arenaRaceStartMs) / 1000;
          const targetRing = ARENA_RACE_RINGS[rt.arenaRaceRingIndex];
          if (targetRing) {
            const distRing = Math.hypot(
              px - targetRing[0],
              py + 0.9 - targetRing[1],
              pz - targetRing[2]
            );
            if (distRing <= 2.45) {
              AudioManager.playRingPass(rt.arenaRaceRingIndex);
              if (rt.arenaRaceRingIndex + 1 >= ARENA_RACE_RINGS.length) {
                const finalTime = Number(rt.arenaRaceElapsedSec.toFixed(1));
                rt.arenaRaceActive = false;
                rt.arenaRaceRingIndex = 0;
                rt.kimuCelebrateTimer = 2.4;
                AudioManager.playSuccess();
                showToast(
                  `¡Carrera del Arena completada en ${finalTime}s!`,
                  'Has atravesado los 8 anillos luminosos · Insignia Atleta del Arena +120 XP.',
                  5600
                );
                setGameState((prev) => {
                  const prevBest = prev.narrative.bestArenaTimeSec;
                  const bestTime = prevBest === null ? finalTime : Math.min(prevBest, finalTime);
                  const hasBadge = prev.pedagogical.earnedBadges.includes('arena_athlete');
                  return {
                    ...prev,
                    narrative: {
                      ...prev.narrative,
                      bestArenaTimeSec: bestTime,
                    },
                    pedagogical: {
                      ...prev.pedagogical,
                      earnedBadges: hasBadge
                        ? prev.pedagogical.earnedBadges
                        : [...prev.pedagogical.earnedBadges, 'arena_athlete'],
                      totalPoints: prev.pedagogical.totalPoints + (hasBadge ? 40 : 120),
                    },
                  };
                });
              } else {
                rt.arenaRaceRingIndex += 1;
              }
            }
          }
        }
      } else {
        zoneTitle = getSceneTitle(rt.scene, curLang);

        // 5. Collectible 3D Pioneer Field Relics inside each themed world
        if (rt.scene !== 'etxea') {
          const collectedRelics = curState.narrative.collectedRelics ?? [];
          for (let i = 0; i < WORLD_RELICS.length; i++) {
            const relic = WORLD_RELICS[i];
            if (relic.worldId !== rt.scene) continue;
            if (collectedRelics.includes(relic.id)) continue;
            const dRelic = Math.hypot(px - relic.position[0], pz - relic.position[2]);
            if (dRelic <= 2.1) {
              AudioManager.playStarCollect();
              rt.kimuCelebrateTimer = 1.8;
              const nextTotal = collectedRelics.length + 1;
              showToast(
                `${relic.label[curLang]} (${nextTotal}/${WORLD_RELICS.length})`,
                `${relic.hint[curLang]} · +50 XP`,
                4800
              );
              setGameState((prev) => {
                const prevRelics = prev.narrative.collectedRelics ?? [];
                if (prevRelics.includes(relic.id)) return prev;
                return {
                  ...prev,
                  narrative: {
                    ...prev.narrative,
                    collectedRelics: [...prevRelics, relic.id],
                  },
                  pedagogical: {
                    ...prev.pedagogical,
                    totalPoints: prev.pedagogical.totalPoints + 50,
                    coins: (prev.pedagogical.coins ?? 0) + 50,
                  },
                };
              });
              break;
            }
          }
        }
      }

      // Seamless walk-through teleportation when stepping straight into a dimensional portal vortex
      if (!rt.controlsLocked && !rt.expedition && performance.now() > rt.portalCooldownUntil) {
        if (rt.scene === 'exterior') {
          const portalEntries: {
            id: DistrictId;
            dest: Exclude<SceneId, 'exterior' | 'etxea'>;
            x: number;
            z: number;
          }[] = [
            { id: 'ku', dest: 'ku', x: -28, z: -22 },
            { id: 'doinu', dest: 'doinu', x: 26, z: -22 },
            { id: 'bira', dest: 'bira', x: -26, z: 24 },
            { id: 'zientzia_gunea', dest: 'zientzia', x: 63, z: 0 },
            { id: 'natura', dest: 'natura', x: 0, z: 32 },
            { id: 'historia', dest: 'historia', x: 0, z: 56 },
            {id:'english',dest:'english',x:0,z:-22},
            { id: 'arte', dest: 'arte', x: 20, z: 0 },
            { id: 'arcade', dest: 'arcade', x: -36, z: 0 },
          ];
          for (let i = 0; i < portalEntries.length; i++) {
            const p = portalEntries[i];
            if (Math.hypot(px - p.x, pz - p.z) < 2.15) {
              transitionToScene(p.dest, [0, 0, 11.2], Math.PI, p.id);
              break;
            }
          }
        } else if (rt.scene !== 'etxea') {
          if (Math.hypot(px, pz - 15.8) < 2.15) {
            const districtId: DistrictId =
              rt.scene === 'zientzia' ? 'zientzia_gunea' : rt.scene;
            const school = SCHOOL_REGISTRY[districtId] ?? SCHOOL_REGISTRY.kimu_plaza;
            const [rx, , rz] = school.exteriorReturnPosition;
            const returnYaw = Math.atan2(-rx, -rz);
            transitionToScene('exterior', school.exteriorReturnPosition, returnYaw);
          }
        }
      }

      setHud(previous => {
        if (previous.x === px && previous.z === pz && previous.cameraYaw === rt.cameraYaw &&
          previous.playerYaw === rt.playerYaw && previous.zoneTitle === zoneTitle &&
          previous.nearestTarget?.id === nearestTarget?.id && previous.nearestTarget?.label === nearestTarget?.label &&
          previous.hoverboardActive === rt.hoverboardActive && !previous.arenaRaceActive && !rt.arenaRaceActive) return previous;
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
    }, 85);

    const saveInterval = window.setInterval(savePosition, 2500);

    return () => {
      window.clearInterval(interval);
      window.clearInterval(saveInterval);
    };
  }, [showToast, transitionToScene, savePosition]);

  const handleToggleHoverboard = useCallback(() => {
    const rt = runtimeRef.current;
    if (rt.scene === 'etxea') {
      showToast('Solo al aire libre', 'El Eco-Patinete Volador se usa en el valle y en los Mundos.', 2800);
      return;
    }
    const next = !rt.hoverboardActive;
    rt.hoverboardActive = next;
    AudioManager.playHoverToggle(next);
    if (next) {
      rt.kimuCelebrateTimer = 0.8;
      showToast('Eco-Patinete activado', 'Deslízate rápido por el valle · Mantén Shift para turbo.', 2800);
    }
  }, [showToast]);

  const handleEmote = useCallback(() => {
    const rt = runtimeRef.current;
    rt.emoteTimer = 1.4;
    rt.kimuCelebrateTimer = 1.4;
    AudioManager.playEmoteCheer();
  }, []);

  const openKimuDialogue = useCallback(() => {
    const cur = gameStateRef.current;
    const quests = allQuestsRef.current;
    const active = activeQuestRef.current;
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
                '6 atari dimentsional dituzu plazaren inguruan: Matematika (Ku), Musika (Doinu), Euskara (Bira), Zientzia, Natura eta Historia (Denboraren Gotorlekua).',
                'Sakatu V aeropatinetea aktibatzeko edo aldatu hizkuntza (ES/EU/EN) beheko barran nahi duzunean!',
              ]
            : curLang === 'en'
              ? [
                  'Welcome to IkasiGune World! I am Kimu, your companion across the valley as you explore, play, and learn.',
                  'Around the plaza wait 6 glowing portals: Math (Ku), Music (Doinu), Basque (Bira), Science, Nature, and History (Citadel of Time).',
                  'Press V for your Eco-Hoverboard or switch between Spanish, Basque, and English anytime from the bottom bar!',
                ]
              : [
                  '¡Ongi etorri a IkasiGune World! Soy Kimu y te acompañaré mientras exploras, juegas y aprendes por todo el valle.',
                  'Alrededor de la plaza te esperan 6 portales luminosos: Matemáticas (Ku), Música (Doinu), Euskera (Bira), Ciencia, Naturaleza e Historia (Ciudadela del Tiempo).',
                  'Pulsa V para tu Eco-Patinete Volador o cambia el idioma entre Español, Euskara e Inglés en un clic desde la barra inferior.',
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

    setDialogue({
      speaker: 'Kimu',
      role: `Misión activa · ${active.title}`,
      accentColor: '#2ea873',
      lines: [
        active.currentStepHint,
        `Llevas ${cur.narrative.collectedStars.length}/${COLLECTIBLE_STARS.length} estrellas y ${cur.pedagogical.totalPoints} XP. Recuerda: V activa el Eco-Patinete y F saluda.`,
      ],
    });
    setDialogueIndex(0);
  }, []);

  const startArenaRace = useCallback(() => {
    const rt = runtimeRef.current;
    AudioManager.playSuccess();
    rt.arenaRaceActive = true;
    rt.arenaRaceRingIndex = 0;
    rt.arenaRaceStartMs = performance.now();
    rt.arenaRaceElapsedSec = 0;
    rt.kimuCelebrateTimer = 1.2;
    showToast(
      '¡Carrera del Arena en marcha!',
      'Usa Shift (o el Eco-Patinete con V) y atraviesa los 8 anillos dorados en orden.',
      3800
    );
  }, [showToast]);

  const handleOpenExplainer = useCallback(
    (academyId: AcademyId, initialTab: 'machine' | 'lab' = 'machine') => {
      AudioManager.playUiClick();
      setExplainerInitialTab(initialTab);
      setActiveExplainer(academyId);

      const cur = gameStateRef.current;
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
            subtitle: 'Insignia Desbloqueada',
            title: 'Mente Curiosa · 4/4 Máquinas',
            rewardText: '+120 XP por experimentar en todas las academias',
            accentColor: '#38bdf8',
          });
        } else {
          showToast(
            '¡Descubrimiento interactivo! (+40 XP)',
            `Has probado ${nextExplored.length}/6 máquinas vivas del valle. ¡Explora 4 para ganar "Mente Curiosa"!`,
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
            subtitle: 'Insignia Práctica Desbloqueada',
            title: 'Creador de Laboratorio',
            rewardText: '+160 XP por superar 3 talleres prácticos interactivos',
            accentColor: '#38bdf8',
          });
        } else {
          const curLang = cur.preferences.language ?? 'es';
          showToast(
            curLang === 'eu'
              ? `Laborategi Praktikoa osatuta! (${nextLabs.length}/6)`
              : curLang === 'en'
                ? `Hands-On Lab Completed! (${nextLabs.length}/6)`
                : `¡Laboratorio Práctico completado! (${nextLabs.length}/6)`,
            '+70 XP · ¡Gran experimento práctico!',
            4400
          );
        }
      }
    },
    [showToast]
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
          setActiveMiniGame(target.payload as MiniGameId);
          break;
        }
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
          setActiveArcadeGame(target.payload as AcademyId);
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
          if(song.tracking && route[song.results.length]?.id===npcId && !runtimeRef.current.arenaRaceActive){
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
    [handleOpenExplainer, openKimuDialogue, showToast, startArenaRace, transitionToScene]
  );

  const handleInteract = useCallback(() => {
    if(songIndex!==null||dedication!==null)return;
    if (
      activeMenu ||
      activeActivity ||
      activeExplainer ||
      activeMiniGame ||
      activeArcadeGame ||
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
    const target = InteractionSystem.findNearest(
      rt.scene,
      rt.playerPos.x,
      rt.playerPos.z,
      rt.kimuPos,
      rt.npcPositions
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
    dialogue,
    dialogueIndex,
    songIndex,dedication,
    executeInteractable,
    isTransitioning,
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
        storybookOpen ||
        challengeOpen ||
        dialogue ||
        isTransitioning
      ) {
        return;
      }
      if(runtimeRef.current.controlsLocked)return;
      const p = runtimeRef.current.playerPos;
      let tx = target.position[0];
      let tz = target.position[2];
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
      dialogue,
      executeInteractable,
      isTransitioning,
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
    },
    [showToast]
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
    },
    [showToast]
  );

  const handleUpdateAvatar = useCallback((patch: Partial<AvatarCustomization>) => {
    AudioManager.playUiClick();
    setGameState((prev) => ({
      ...prev,
      narrative: {
        ...prev.narrative,
        customizedStyleOnce: true,
        avatar: { ...prev.narrative.avatar, ...patch },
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
    transitionToScene('exterior', [0, 0, 9.2], Math.PI);
    showToast('Reaparición segura', 'Has regresado a Kimu Plaza.');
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
        curLang === 'eu'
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
      const prevStories = cur.narrative.readStories ?? [];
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
          subtitle: 'Insignia de Crónicas Desbloqueada',
          title: 'Cronista del Valle',
          rewardText: '+35 monedas · +120 XP',
          accentColor: '#fb7185',
        });
      }
    },
    []
  );

  const handleCompleteArcadeGame = useCallback(
    (academyId: AcademyId, score: number, xpEarned: number, coinsEarned: number) => {
      runtimeRef.current.kimuCelebrateTimer = 2.0;
      const cur = gameStateRef.current;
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
          subtitle: 'Insignia Neo-Retro Desbloqueada',
          title: 'Campeón Neo-Retro',
          rewardText: `+${coinsEarned} monedas · +${xpEarned + 90} XP`,
          accentColor: '#e879f9',
        });
      }
    },
    []
  );

  const handleResetProgress = useCallback(() => {
    const fresh = ProgressManager.resetProgress();
    setGameState(fresh);
    setActiveMenu(null);
    setActiveActivity(null);
    setActiveExplainer(null);
    setActiveMiniGame(null);
    setActiveArcadeGame(null);
    setStorybookOpen(false);
    setChallenge(null);
    setCache(-1);
    setDialogue(null);
    runtimeRef.current.arenaRaceActive = false;
    runtimeRef.current.hoverboardActive = false;
    transitionToScene('exterior', [0, 0, 9.2], Math.PI);
    showToast('Progreso reiniciado', 'Comienzas una nueva aventura en IkasiGune World.');
  }, [showToast, transitionToScene]);

  const handlePauseKey = useCallback(() => {
    if(songIndex!==null){setSongIndex(null);return;}
    if(dedication!==null){endFestival();return;}
    if (activeExplainer) {
      setActiveExplainer(null);
    } else if (activeArcadeGame) {
      setActiveArcadeGame(null);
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
    dialogue,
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

  return (
    <main className="w-screen h-screen overflow-hidden relative bg-[#0e171f]">
      <Soundtrack scene={gameState.narrative.scene} volume={gameState.preferences.masterVolume}
        active={!!gameState.preferences.musicEnabled && gameState.preferences.soundEnabled && !hub.active && !run && songIndex===null && !activeMenu && !activeActivity && !activeExplainer && !activeMiniGame && !activeArcadeGame && !storybookOpen && !challengeOpen && !dialogue && !isTransitioning && !atlasOpen} />
      <WorldEngine
        sceneId={gameState.narrative.scene}
        language={language}
        graphicsQuality={gameState.preferences.graphicsQuality}
        skyPreset={reunion?'morning':dedication!==null?'sunset':gameState.preferences.skyPreset}
        cameraSensitivity={gameState.preferences.cameraSensitivity}
        runtimeRef={runtimeRef}
        waterStage={waterStage} atlas={atlas} run={isTransitioning?null:run}
        questTargetPos={
          !run && gameState.narrative.scene === 'exterior' && songIndex===null && dedication===null ?
            guide ? [guide.x,0,guide.z] : activeQuest.targetPosition : null
        }
        nearestTargetId={hud.nearestTarget?.id ?? null}
        gallery={gameState.pedagogical.gallery}
        voyage={gameState.pedagogical.voyage}
        level={isIsland(gameState.narrative.scene)?growth(gameState.pedagogical,gameState.narrative.scene):0}
        labs={gameState.pedagogical.labs} labOpen={hub.active} beacon={gameState.pedagogical.beacon} lanterns={gameState.pedagogical.lanterns}
        crystals={crystals}
        earnedBadges={gameState.pedagogical.earnedBadges}
        collectedStars={gameState.narrative.collectedStars}
        collectedRelics={gameState.narrative.collectedRelics ?? []}
        collectedChests={gameState.narrative.collectedChests ?? []}
        arenaRaceActive={hud.arenaRaceActive}
        arenaRaceRingIndex={hud.arenaRaceRingIndex}
        zientziaCompleted={gameState.pedagogical.activities.zientzia.completed}
        avatar={gameState.narrative.avatar}
        homeTheme={gameState.narrative.homeTheme}
        onClickInteractable={run?()=>{}:handleClickInteractable}
        onInteractKey={run?()=>{}:handleInteract}
        onPauseKey={atlasOpen?()=>setAtlasOpen(false):run?()=>setAtlasOpen(true):handlePauseKey}
        onRespawnKey={run?()=>setRun({...run}):handleRespawn}
        onHoverToggleKey={handleToggleHoverboard}
        onEmoteKey={handleEmote}
      />

      {cache!==-1&&<Cache index={cache} lang={language} onClose={()=>setCache(-1)}
        bonus={gameState.narrative.collectedChests.length>=2&&!gameState.pedagogical.earnedBadges.includes('treasure_finder')} onOpen={v=>{runtimeRef.current.kimuCelebrateTimer=2;setGameState(prev=>openCache(prev,cache,v))}}/>}
      {atlasOpen&&<AtlasBook lang={language} atlas={atlas} close={()=>setAtlasOpen(false)}
        equip={equipped=>setGameState(g=>({...g,pedagogical:{...g.pedagogical,atlas:{...g.pedagogical.atlas,equipped}}}))}
        launch={r=>{setAtlasOpen(false);setRun(r)}}/>}
      {run?(!isTransitioning&&gameState.narrative.scene===expeditionScene&&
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
      <WorldUI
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
        onUpdateChallenge={pedagogical=>setGameState(prev=>({...prev,pedagogical}))}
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
        onToggleHoverboard={handleToggleHoverboard}
        onCancelArenaRace={() => {
          runtimeRef.current.arenaRaceActive = false;
        }}
        onSelectActiveQuest={handleSelectActiveQuest}
        onToggleQuestPause={handleToggleQuestPause}
        onUpdateAvatar={handleUpdateAvatar}
        onBuyShopItem={handleBuyShopItem}
        onUpdateHomeTheme={handleUpdateHomeTheme}
        onFastTravel={handleFastTravel}
        onUpdatePreferences={handleUpdatePreferences}
        onRespawn={handleRespawn}
        onResetProgress={handleResetProgress}
      />}
    </main>
  );
}

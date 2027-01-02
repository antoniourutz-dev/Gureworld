import { KimuButton } from '../kimu/KimuButton';
import {useLabs} from '../labs/Hub';
import {spoken,voiceStart,growth,isIsland} from '../voyage/progress';
import {labName,stars,ports,titles} from '../labs/progress';
import {FlaskConical,Headphones,
  Plane,
} from 'lucide-react';
import {fragments} from '../beacon/progress';
import { translator } from '../valley/puzzles';
import { studioInfo } from '../play/model';
import { Lantern } from '../valley/Lantern';
import { storyFor } from '../valley/stories';
import { lights } from '../valley/learning';
import { ChevronRight, Lamp, Shirt, Signpost, Egg, Footprints, Hand, Trophy } from 'lucide-react';
import { funIds, starSum, type GrandId } from '../grand/progress';
import type { FunId } from '../types/world';
import { postTitle, titles as grandTitles } from '../grand/titles';
import { SongTracker } from './SongPanel';
import { route } from '../systems/WaterSong';
import React, { useState } from 'react';
import {
  Award,
  Backpack,
  BookOpen,
  Camera,
  Coins,
  Compass,
  DoorOpen,
  Flag,
  Gamepad2,
  Gift,
  Globe,
  Mail,
  MapPin,
  Map as MapIcon,
  MessageCircle,
  Moon,
  MoreHorizontal,
  Users,
  PackageOpen,
  Pause,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  Timer,
  Telescope,
  Volume2,
  VolumeX,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  AcademyId,
  ArcadeCabinetId,
  WorldId,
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
  SkyPreset,
  UserPreferences,
} from '../types/world';
import type { KorrikaRunSummary } from '../arcade/korrika/rewards';
import { ARENA_RACE_RINGS, COLLECTIBLE_STARS, GALTZAGORRI_HIDEOUTS } from '../systems/CollisionSystem';
import { AudioManager } from '../systems/AudioManager';
import {
  getDailyAdventureGoals,
  getTodayDateKey,
  normalizeDailyAdventure,
  type DailyAdventureGoal,
} from '../systems/DailyAdventureSystem';
import { InventorySystem } from '../systems/InventorySystem';
import { QuestViewState } from '../systems/QuestEngine';
import { getExplorerLevelTitle, getUiCopy, LANGUAGE_META } from '../systems/i18n';
import { WorldRuntimeState } from '../world/RuntimeBridge';
import { Minimap } from './Minimap';
import type { ActiveMenuTab } from './MenusOverlay';
import { CelebrationOverlay } from './CelebrationOverlay';
import { MobileControls } from './MobileControls';
import { PhotoPostcardModal, captureStorybookPostcard } from './PhotoPostcardModal';
import { OnboardingGuide, type OnboardingProgress } from './OnboardingGuide';
import { DailyAdventureModal } from './DailyAdventureModal';
import { WorldGuide, worldSteps } from './WorldGuide';
import { isQuarter, quarterDoor, quarterHints, quarterNames } from '../quarter/plan';
import { quarterDone } from '../quarter/progress';
import { phrases } from '../french/progress';
import { PhoneHud, type PhoneItem } from './PhoneHud';
import { usePhone } from './usePhone';
import { afterFrame } from '../engine/shutter';
import { isleNames } from '../sky/names';
import type { InsideId } from '../sky/plan';
import { solvedAt } from '../sky/progress';
import { ArcadeGuide } from './ArcadeGuide';
import { aboard } from '../world/heli';
import { VehiclePicker, vehicleIcons } from './VehiclePicker';
import { HeroFace } from '../hero/HeroFace';
import type { VehicleId } from '../systems/vehicles';

const FieldGuide = React.lazy(() => import('./FieldGuide'));
const AcademyMenu = React.lazy(() => import('./AcademyMenu').then(m => ({ default: m.AcademyMenu })));
const WorldPlay = React.lazy(() => import('../play/Studio').then(m => ({ default: m.WorldPlay })));
const DailyBlitzModal = React.lazy(() => import('./DailyBlitzModal').then(m => ({ default: m.DailyBlitzModal })));
const Closet = React.lazy(() => import('./Closet').then(m => ({ default: m.Closet })));
const MenusOverlay = React.lazy(() => import('./MenusOverlay').then(m => ({ default: m.MenusOverlay })));
const ActivityModal = React.lazy(() => import('./ActivityModal').then(m => ({ default: m.ActivityModal })));
const InteractiveExplainerModal = React.lazy(() => import('./InteractiveExplainerModal').then(m => ({ default: m.InteractiveExplainerModal })));
const AstronomyGame = React.lazy(() => import('./games/AstronomyGame').then(m => ({ default: m.AstronomyGame })));
const EnergyGridGame = React.lazy(() => import('./games/EnergyGridGame').then(m => ({ default: m.EnergyGridGame })));
const FunArcade = React.lazy(() => import('../fun/FunArcade').then(m => ({ default: m.FunArcade })));
const isFun = (id: ArcadeCabinetId): id is FunId => (funIds as string[]).includes(id);
const ArcadeGameModal = React.lazy(() => import('./ArcadeGameModal').then(m => ({ default: m.ArcadeGameModal })));
const KorrikaArcadeModal = React.lazy(() =>
  import('../arcade/korrika/KorrikaArcadeModal').then(m => ({ default: m.KorrikaArcadeModal }))
);
const PostalStudioModal = React.lazy(() =>
  import('../postals/PostalStudioModal').then(m => ({ default: m.PostalStudioModal }))
);
const StorybookModal = React.lazy(() => import('./StorybookModal').then(m => ({ default: m.StorybookModal })));

export interface HudSnapshot {
  x: number;
  z: number;
  playerYaw: number;
  cameraYaw: number;
  zoneTitle: string;
  nearestTarget: InteractableTarget | null;
  hoverboardActive: boolean;
  arenaRaceActive: boolean;
  arenaRaceRingIndex: number;
  arenaRaceElapsedSec: number;
}

interface WorldUIProps {
  onAtlas: () => void;
  onVisitSong: () => void;
  onToggleSong: () => void;
  gameState: SavedGameState;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  onCycleLanguage: () => void;
  activeQuest: QuestViewState;
  allQuests: QuestViewState[];
  hud: HudSnapshot;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  activeMenu: ActiveMenuTab | null;
  onOpenMenu: (tab: ActiveMenuTab | null) => void;
  activeActivity: AcademyId | null;
  onCloseActivity: () => void;
  onCompleteActivity: (id: AcademyId, score: number, diff: DifficultyLevel) => void;
  activeExplainer: AcademyId | null;
  explainerInitialTab: 'machine' | 'lab';
  onOpenExplainer: (id: AcademyId, initialTab?: 'machine' | 'lab') => void;
  onCloseExplainer: () => void;
  onCompleteLab: (id: AcademyId) => void;
  onLaunchActivityFromExplainer: (id: AcademyId) => void;
  activeMiniGame: MiniGameId | null;
  onCloseMiniGame: () => void;
  onCompleteMiniGame: (gameId: MiniGameId, score: number, xpEarned: number) => void;
  activeArcadeGame: ArcadeCabinetId | null;
  onCloseArcadeGame: () => void;
  onCompleteArcadeGame: (academyId: AcademyId, score: number, xpEarned: number, coinsEarned: number) => void;
  onCompleteKorrikaRun: (summary: KorrikaRunSummary) => void;
  postalStudioOpen: boolean;
  postalStudioInitialPhoto: { dataUrl: string; zoneTitle: string } | null;
  onOpenPostalStudio: (photo?: { dataUrl: string; zoneTitle: string }) => void;
  onClosePostalStudio: () => void;
  onPostalSaved: (info: { projectId: string; name: string }) => void;
  onPostalExported: (info: { format: string; name: string }) => void;
  storybookOpen: boolean;
  onOpenStorybook: () => void;
  onCloseStorybook: () => void;
  onCompleteStory: (storyId: string) => void;
  challenge: WorldId | 'daily' | 'stations' | 'district' | 'beacon' | 'studio' | null;
  onSelectStation: (target: InteractableTarget) => void;
  onGrand: (id: GrandId | 'post' | InsideId) => void;
  onFun: (id: FunId) => void;
  onFunPay: (id: FunId) => boolean;
  onFunRefund: () => void;
  onFunScore: (id: FunId, score: number) => void;
  onAdventure: (id: WorldId | 'stations' | 'district' | 'beacon' | 'studio') => void;
  onOpenDailyBlitz: () => void;
  onCloseChallenge: () => void;
  onUpdateChallenge: (pedagogical: SavedGameState['pedagogical']) => void;
  onMap: () => void;
  dialogue: DialogueSession | null;
  dialogueIndex: number;
  onAdvanceDialogue: () => void;
  onCloseDialogue: () => void;
  kimuToast: { title: string; message: string } | null;
  celebration: CelebrationEvent | null;
  onDismissCelebration: () => void;
  isTransitioning: boolean;
  onInteract: () => void;
  onKimu: () => void;
  onToggleHoverboard: () => void;
  onPickVehicle: (id: VehicleId) => void;
  onEmote: () => void;
  onGestures: () => void;
  onCancelArenaRace: () => void;
  onSelectActiveQuest: (questId: QuestId) => void;
  onToggleQuestPause: () => void;
  onPickHero: () => void;
  /** Somebody else wants to play. Missing where games have no codes. */
  onPickPlayer?: () => void;
  onState: (f: (s: SavedGameState) => SavedGameState) => void;
  onBuyShopItem: (itemId: string) => void;
  onUpdateHomeTheme: (theme: HomeThemeId) => void;
  onFastTravel: (districtId: DistrictId, enterInterior?: boolean) => void;
  onFly?: () => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onRespawn: () => void;
  onResetProgress: () => void;
  dailyAdventureOpen: boolean;
  onOpenDailyAdventure: () => void;
  onCloseDailyAdventure: () => void;
  onExecuteDailyGoalAction: (action: DailyAdventureGoal['quickAction']) => void;
  onClaimDailyChest: () => void;
  onboardingActive: boolean;
  onboardingProgress: OnboardingProgress;
  onSkipOnboarding: () => void;
}

const SKY_CYCLE: SkyPreset[] = ['morning', 'noon', 'sunset', 'night'];

function getInteractAccent(type: InteractableTarget['type']) {
  switch (type) {
    case 'door_enter':
    case 'door_exit':
      return { color: '#34d399', Icon: DoorOpen };
    case 'explainer':
      return { color: '#38bdf8', Icon: BookOpen };
    case 'activity':
      return { color: '#a78bfa', Icon: Sparkles };
    case 'minigame':
      return { color: '#f472b6', Icon: Gamepad2 };
    case 'arcade_game':
      return { color: '#e879f9', Icon: Gamepad2 };
    case 'postal_studio':
      return { color: '#f43f5e', Icon: Mail };
    case 'shop':
      return { color: '#fbbf24', Icon: ShoppingBag };
    case 'lamps':
      return { color: '#ffd561', Icon: Lamp };
    case 'seat':
      return { color: '#8fd3a5', Icon: Sparkles };
    case 'time':
    case 'toy':
      return { color: '#ffc21f', Icon: Sparkles };
    case 'flight':
      return { color: '#ff7a5c', Icon: Plane };
    case 'beacon':
    case 'chest':
      return { color: '#f59e0b', Icon: PackageOpen };
    case 'story':
      return { color: '#fb7185', Icon: BookOpen };
    case 'npc':
    case 'kimu':
      return { color: '#fbbf24', Icon: MessageCircle };
    case 'arena_race':
      return { color: '#f87171', Icon: Flag };
    default:
      return { color: '#2ea873', Icon: Compass };
  }
}

export const WorldUI: React.FC<WorldUIProps> = ({
  gameState,
  onAtlas,onVisitSong,onToggleSong,
  language,
  onChangeLanguage,
  onCycleLanguage,
  activeQuest,
  allQuests,
  hud,
  runtimeRef,
  activeMenu,
  onOpenMenu,
  activeActivity,
  onCloseActivity,
  onCompleteActivity,
  activeExplainer,
  explainerInitialTab,
  onOpenExplainer,
  onCloseExplainer,
  onCompleteLab,
  onLaunchActivityFromExplainer,
  activeMiniGame,
  onCloseMiniGame,
  onCompleteMiniGame,
  activeArcadeGame,
  onCloseArcadeGame,
  onCompleteArcadeGame,
  onCompleteKorrikaRun,
  postalStudioOpen,
  postalStudioInitialPhoto,
  onOpenPostalStudio,
  onClosePostalStudio,
  onPostalSaved,
  onPostalExported,
  storybookOpen,
  onOpenStorybook,
  onCloseStorybook,
  onCompleteStory,
  challenge, onGrand, onFun, onFunPay, onFunRefund, onFunScore, onAdventure, onSelectStation,
  onOpenDailyBlitz,
  onCloseChallenge,
  onUpdateChallenge,
  onMap,
  dialogue,
  dialogueIndex,
  onAdvanceDialogue,
  onCloseDialogue,
  kimuToast,
  celebration,
  onDismissCelebration,
  isTransitioning,
  onInteract,
  onKimu,
  onToggleHoverboard,
  onPickVehicle,
  onEmote,
  onGestures,
  onCancelArenaRace,
  onSelectActiveQuest,
  onToggleQuestPause,
  onPickHero,
  onPickPlayer,
  onState,
  onBuyShopItem,
  onUpdateHomeTheme,
  onFastTravel,
  onFly,
  onUpdatePreferences,
  onRespawn,
  onResetProgress,
  dailyAdventureOpen,
  onOpenDailyAdventure,
  onCloseDailyAdventure,
  onExecuteDailyGoalAction,
  onClaimDailyChest,
  onboardingActive,
  onboardingProgress,
  onSkipOnboarding,
}) => {
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);
  const [garageOpen, setGarageOpen] = useState(false);
  const inHeli = hud.hoverboardActive && aboard(runtimeRef.current);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const ui = getUiCopy(language);

  const challengeOpen = challenge !== null;
  const anyModalOpen = Boolean(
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
      photoDataUrl
  );
  const todayKey = getTodayDateKey();
  const dailyGoals = getDailyAdventureGoals(todayKey, language);
  const dailyState = normalizeDailyAdventure(gameState.narrative.dailyAdventure, todayKey);
  const dailyDoneCount = dailyGoals.filter((g) => dailyState.completedGoalIds.includes(g.id)).length;
  const dailyChestReady = dailyDoneCount >= dailyGoals.length && !dailyState.chestClaimed;
  const song=gameState.pedagogical.waterSong;
  const showGuide=gameState.narrative.scene==='exterior'&&!hud.arenaRaceActive&&!anyModalOpen&&!isTransitioning;
  const guide=showGuide&&song.tracking?route[song.results.length]:undefined;
  const guideDistance=guide?Math.hypot(hud.x-guide.x,hud.z-guide.z):0;
  const completedCount = activeQuest.objectives.filter((o) => o.completed).length;
  const levelInfo = InventorySystem.getExplorerLevel(gameState.pedagogical.totalPoints);
  const levelTitle = getExplorerLevelTitle(levelInfo.level, language);

  // Nearest uncollected Knowledge Star in exterior (used by 90s onboarding beacon)
  const nearestStarMeters = (() => {
    if (gameState.narrative.scene !== 'exterior') return null;
    let best = Infinity;
    for (const s of COLLECTIBLE_STARS) {
      if (gameState.narrative.collectedStars.includes(s.id)) continue;
      const d = Math.hypot(hud.x - s.x, hud.z - s.z);
      if (d < best) best = d;
    }
    return Number.isFinite(best) ? Math.round(best) : null;
  })();

  // Kimu proximity radar: senses nearby uncollected Knowledge Stars or hidden Galtzagorris (< 16m)
  /** While the story is being told, its own line says what to do. */
  const telling = gameState.pedagogical.aventura.mode === 'story';
  const nearbySense = (() => {
    if (gameState.narrative.scene !== 'exterior' || anyModalOpen || hud.arenaRaceActive || kimuToast || onboardingActive || telling) {
      return null;
    }
    let best: { kind: 'star' | 'galtzagorri'; dist: number } | null = null;
    const foundGaltzas = gameState.narrative.foundGaltzagorris ?? [];
    for (const g of GALTZAGORRI_HIDEOUTS) {
      if (foundGaltzas.includes(g.id)) continue;
      const d = Math.hypot(hud.x - g.x, hud.z - g.z);
      if (d < 16 && (!best || d < best.dist)) best = { kind: 'galtzagorri', dist: Math.round(d) };
    }
    for (const s of COLLECTIBLE_STARS) {
      if (gameState.narrative.collectedStars.includes(s.id)) continue;
      const d = Math.hypot(hud.x - s.x, hud.z - s.z);
      if (d < 15 && (!best || d < best.dist)) best = { kind: 'star', dist: Math.round(d) };
    }
    return best;
  })();

  const handleCapturePostcard = async () => {
    setMoreDrawerOpen(false);
    const img = await afterFrame(() => captureStorybookPostcard(hud.zoneTitle, levelInfo.level, levelTitle));
    if (!img) return;
    AudioManager.playKimuChirp();
    setPhotoDataUrl(img);
  };

  const questDistanceMeters =
    gameState.narrative.scene === 'exterior' && activeQuest.targetPosition
      ? Math.round(
          Math.hypot(
            hud.x - activeQuest.targetPosition[0],
            hud.z - activeQuest.targetPosition[2]
          )
        )
      : null;

  const contextualAcademy: AcademyId =
    gameState.narrative.scene === 'ku' ||
    gameState.narrative.scene === 'doinu' ||
    gameState.narrative.scene === 'bira' ||
    gameState.narrative.scene === 'zientzia' ||
    gameState.narrative.scene === 'natura' ||
    gameState.narrative.scene === 'historia'
      ? gameState.narrative.scene
      : 'natura';

  const hub=useLabs();
  const world = gameState.narrative.scene === 'arte' ? 'arte' : contextualAcademy;
  const cycleSkyPreset = () => {
    const idx = SKY_CYCLE.indexOf(gameState.preferences.skyPreset);
    const next = SKY_CYCLE[(idx + 1) % SKY_CYCLE.length];
    onUpdatePreferences({ skyPreset: next });
  };

  const phone = usePhone();
  const zoneName = isQuarter(gameState.narrative.scene) && hud.z < -34 ? quarterNames[gameState.narrative.scene][language] : hud.zoneTitle;
  const radar = (
        <Minimap
          scene={gameState.narrative.scene}
          language={language}
          playerX={hud.x}
          playerZ={hud.z}
          playerYaw={hud.playerYaw}
          cameraYaw={hud.cameraYaw}
          discoveredPlaces={gameState.narrative.discoveredPlaces}
          questTargetPos={
            gameState.narrative.scene === 'exterior' ? guide?[guide.x,0,guide.z]:activeQuest.targetPosition : null
          }
          heli={inHeli ? null : runtimeRef.current.heli}
          onOpenFastTravel={() => onOpenMenu('travel')}
        />
  );
  const garage = (
            <VehiclePicker
              lang={language}
              state={gameState}
              riding={hud.hoverboardActive}
              onPick={(id) => {
                onPickVehicle(id);
                setGarageOpen(false);
              }}
              onWalk={() => {
                if (hud.hoverboardActive) onToggleHoverboard();
                setGarageOpen(false);
              }}
            />
  );
  const goQuarter = () => {
    const r = runtimeRef.current;
    r.hoverboardActive = false;
    r.teleportQueue = { x: quarterDoor.x, y: 0, z: quarterDoor.z, yaw: quarterDoor.yaw };
    r.cameraYaw = 0;
  };
  /** The two worlds where a language is spoken. */
  const tongue = gameState.narrative.scene === 'english' || gameState.narrative.scene === 'french' ? gameState.narrative.scene : null;
  const tracker = (
    <>
          <div className="city-hero">
            <button type="button" onClick={() => onOpenMenu('style')} aria-label={ui.dockStyle}>
              <HeroFace avatar={gameState.narrative.avatar} />
              <b>{levelInfo.level}</b>
            </button>
            <div>
              <strong>{gameState.narrative.playerName ?? 'IkasiGune'}</strong>
              <span>{zoneName}</span>
              <i>
                <i style={{ width: `${Math.max(6, levelInfo.progressPct)}%` }} />
              </i>
            </div>
            <div className="city-hero-loot">
              <span title={ui.menuShop}>
                <Coins className="w-4 h-4" />
                {gameState.pedagogical.coins ?? 0}
              </span>
              <span>
                <Star className="w-4 h-4 fill-amber-400" />
                {gameState.narrative.collectedStars.length}/{COLLECTIBLE_STARS.length}
              </span>
            </div>
          </div>

          {gameState.narrative.scene===world && !anyModalOpen && !isTransitioning && (
            <WorldGuide
              id={world}
              lang={language}
              p={gameState.pedagogical}
              onStep={(step) => step === 'grand' ? onGrand(world) : step === 'jump' ? onGrand(`jauzi_${world}`) : (step === 'lab' ? hub.open(world) : onAdventure(step === 'story' ? world : step === 'chest' ? 'beacon' : 'studio'))}
              onGrand={onGrand}
              onQuarter={()=>onAdventure('district')}
              onStations={() => onAdventure('stations')}
              onPostals={() => onOpenPostalStudio()}
            />
          )}
          {(tongue || (gameState.narrative.scene === 'exterior' && !telling && (phone || !onboardingActive))) && !anyModalOpen && !isTransitioning && (
            <button className="world-guide-next" data-testid="grand-open" onClick={() => onGrand(tongue ?? 'post')}>
              {tongue ? <Trophy size={24} /> : <Mail size={24} />}
              <span>
                <small>{translator(language)('Gran juego', 'Joko handia', 'Big game')}</small>
                {tongue ? grandTitles[tongue][language] : postTitle[language]}
              </span>
              <ChevronRight size={20} />
            </button>
          )}
          {tongue && !anyModalOpen && !isTransitioning && (
            <button className="world-guide-trip" data-testid="jump-open" onClick={() => onGrand(`jauzi_${tongue}`)}>
              <Footprints size={22} />
              <span>
                {grandTitles[`jauzi_${tongue}`][language]}
                <small>{starSum(gameState.pedagogical.grand, `jauzi_${tongue}`)}/9 ★</small>
              </span>
            </button>
          )}
          {tongue === 'french' && !anyModalOpen && !isTransitioning && (
            <>
              <button className="world-guide-trip quarter" data-testid="world-quarter" onClick={()=>onAdventure('district')}>
                <Signpost size={22} />
                <span>
                  {quarterNames.french[language]}
                  <small>{quarterHints.french[language]} · {quarterDone('french', gameState.pedagogical).join('/')}</small>
                </span>
              </button>
              <p className="tongue-talks"><MessageCircle size={18} /> Colette, Hugo, Zoé · {phrases(gameState.pedagogical.french)}/27</p>
            </>
          )}
          {tongue === 'english' && !anyModalOpen && !isTransitioning && (
            <button className="world-guide-trip" data-testid="world-saber" onClick={() => onGrand('saber_english')}>
              <Telescope size={22} />
              <span>
                {isleNames.english[language]}
                <small>Learn more · {solvedAt(gameState.pedagogical.sky, 'english')}/12</small>
              </span>
            </button>
          )}
          {gameState.narrative.scene === 'english' && !anyModalOpen && (
            <details className="lab-harbour">
              <summary className="lab-harbour-head">
                <Headphones size={13} />
                <strong>English Harbour · {spoken(gameState.pedagogical.voyage)}/27</strong>
              </summary>
              <div className="lab-harbour-row">
                {ports.map((w) => (
                  <button className="lab-door" key={w} onClick={() => hub.open(w)}>
                    <Headphones size={13} />
                    <span>{titles(language)[w]}</span>
                    <b>
                      {gameState.pedagogical.voyage.voice
                        .slice(voiceStart(w, 0), voiceStart(w, 0) + 9)
                        .filter((x) => x.best).length}
                      /9
                    </b>
                  </button>
                ))}
              </div>
            </details>
          )}
          {gameState.narrative.scene === 'arcade' && !anyModalOpen && !isTransitioning && <ArcadeGuide more={()=>onAdventure('district')} grand={gameState.pedagogical.grand} lang={language} onOpen={onFun} />}
          {!guide&&!telling&&(phone||!onboardingActive)&&gameState.narrative.scene!=='arcade'&&!tongue&&gameState.narrative.scene!==world&&(<button
            type="button"
            onClick={() => onOpenMenu('missions')}
            className="w-full text-left pt-1.5 border-t border-amber-100/20 group"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
              <span className="font-semibold text-[#fff8df] group-hover:text-emerald-300 transition-colors truncate">
                {activeQuest.isPaused ? ui.missionLabel : activeQuest.title}
              </span>
              <span className="font-mono-num shrink-0 text-emerald-300">
                {questDistanceMeters !== null && activeQuest.targetLabel
                  ? `${questDistanceMeters} m · ${completedCount}/${activeQuest.objectives.length}`
                  : `${completedCount}/${activeQuest.objectives.length}`}
              </span>
            </div>
            <p className="city-quest-hint text-xs text-slate-200/90 leading-snug mt-0.5 line-clamp-2">
              {activeQuest.isPaused ? ui.pauseMissionNotice : activeQuest.currentStepHint}
            </p>
          </button>)}
          {showGuide && !telling && !onboardingActive && <SongTracker lang={language} song={song} near={guideDistance<=3.9}
             distance={Math.round(guideDistance)} onVisit={onVisitSong} onToggle={onToggleSong}/>}
    </>
  );
  const tr = translator(language);
  const here = gameState.narrative.scene;
  const phoneProgress =
    here === world
      ? `${worldSteps(world, gameState.pedagogical, language).reduce((n, s) => n + s.done, 0)}/18`
      : here === 'english'
        ? `${spoken(gameState.pedagogical.voyage)}/27`
        : here === 'french'
        ? `${phrases(gameState.pedagogical.french)}/27`
        : here === 'exterior' && questDistanceMeters !== null && !activeQuest.isPaused
          ? `${questDistanceMeters} m`
          : undefined;
  const phoneItems: PhoneItem[] = [
    { id: 'daily', main: true, icon: dailyChestReady ? <Gift /> : <Sparkles />, label: `${tr('Hoy', 'Gaur', 'Today')} ${dailyDoneCount}/${dailyGoals.length}`, go: onOpenDailyAdventure, alert: dailyChestReady },
    { id: 'missions', main: true, icon: <Backpack />, label: tr('Misiones', 'Misioak', 'Missions'), go: () => onOpenMenu('missions') },
    { id: 'travel', main: true, icon: <MapPin />, label: tr('Viajar', 'Bidaiatu', 'Travel'), go: () => onOpenMenu('travel') },
    { id: 'valley', icon: <MapIcon />, label: tr('Mapa del valle', 'Haraneko mapa', 'Valley map'), go: onMap },
    { id: 'style', main: true, icon: <Shirt />, label: ui.dockStyle, go: () => onOpenMenu('style') },
    ...(onPickPlayer ? [{ id: 'player', main: true, icon: <Users />, label: tr('Jugador', 'Jokalaria', 'Player'), go: onPickPlayer }] : []),
    { id: 'settings', main: !onPickPlayer, icon: <Pause />, label: tr('Ajustes', 'Ezarpenak', 'Settings'), go: () => onOpenMenu('settings') },
    { id: 'photo', icon: <Camera />, label: tr('Foto', 'Argazkia', 'Photo'), go: handleCapturePostcard },
    { id: 'kimu', icon: <MessageCircle />, label: 'Kimu', go: onKimu },
    { id: 'badges', icon: <Award />, label: tr('Insignias', 'Intsigniak', 'Badges'), go: () => onOpenMenu('inventory') },
    { id: 'stories', icon: <BookOpen />, label: ui.dockStories, go: onOpenStorybook },
    { id: 'blitz', icon: <Zap />, label: ui.dockBlitz, go: onOpenDailyBlitz },
    { id: 'learn', icon: <Telescope />, label: ui.dockLearn, go: () => (here === 'english' ? hub.open('cafe') : world === 'arte' ? onAdventure(world) : onOpenExplainer(contextualAcademy)) },
    { id: 'atlas', icon: <Footprints />, label: 'Atlas', go: onAtlas },
    ...(here === 'exterior' ? [{ id: 'dragon', icon: <Egg />, label: tr('El dragón', 'Herensugea', 'The dragon'), go: () => void window.dispatchEvent(new Event('sky-card')) }, { id: 'sky', stay: true, icon: gameState.preferences.skyPreset === 'night' ? <Moon /> : <Sun />, label: tr('Hora del día', 'Eguneko ordua', 'Time of day'), go: cycleSkyPreset }] : []),
    { id: 'wave', icon: <Hand />, label: tr('Gestos', 'Keinuak', 'Gestures'), go: onGestures },
    { id: 'language', stay: true, icon: <Globe />, label: LANGUAGE_META[language].code, go: onCycleLanguage },
    { id: 'sound', stay: true, icon: gameState.preferences.soundEnabled ? <Volume2 /> : <VolumeX />, label: tr('Sonido', 'Soinua', 'Sound'), go: () => onUpdatePreferences({ soundEnabled: !gameState.preferences.soundEnabled }) },
  ];

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Smooth Storybook Scene Transition Veil */}
      <div
        className={`fixed inset-0 z-50 bg-gradient-to-b from-[#0d2233] via-[#0e2d3a] to-[#0a1b28] pointer-events-none transition-opacity duration-200 flex items-center justify-center ${
          isTransitioning ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="flex flex-col items-center gap-2 text-amber-200/90">
          <Sparkles className="w-7 h-7 animate-pulse" />
          <span className="font-display text-sm tracking-wide text-[#fff8df]">IkasiGune World</span>
        </div>
      </div>

      {/* PLAYABLE 90-SECOND ONBOARDING GUIDE ("Tu primer día en el Valle") */}
      {onboardingActive && gameState.narrative.scene === 'exterior' && !anyModalOpen && !isTransitioning && !hud.arenaRaceActive && (
        <OnboardingGuide
          language={language}
          progress={onboardingProgress}
          isTouch={gameState.preferences.showTouchControls}
          nearestStarMeters={nearestStarMeters}
          onTriggerHoverboard={onToggleHoverboard}
          onSkip={onSkipOnboarding}
        />
      )}

      {/* TOP-LEFT: Compact Storybook Tracker */}
      {!phone && (
        <div className="city-tracker fixed top-4 left-4 z-20 max-w-[278px] sm:max-w-[336px] pointer-events-auto">
          <div className="city-tracker-card px-3.5 py-2.5 space-y-1.5">{tracker}</div>
        </div>
      )}
      {phone && (
        <PhoneHud
          lang={language}
          avatar={gameState.narrative.avatar}
          level={levelInfo.level}
          zone={zoneName.split(' · ')[0]}
          progress={phoneProgress}
          items={phoneItems}
          guide={tracker}
          radar={gameState.narrative.scene === 'exterior' ? radar : undefined}
          act={hud.nearestTarget && !garageOpen && (hud.nearestTarget.type !== 'kimu' || (here === 'exterior' && !gameState.narrative.talkedToKimuIntro)) ? { label: hud.nearestTarget.label, icon: React.createElement(getInteractAccent(hud.nearestTarget.type).Icon, { size: 21 }), color: getInteractAccent(hud.nearestTarget.type).color, go: onInteract } : undefined}
          blocked={anyModalOpen || isTransitioning}
          ride={
            gameState.narrative.scene !== 'exterior' ? undefined : (
              <>
                {garageOpen && <div className="ph-garage">{garage}</div>}
                <button className={'ph-ride' + (hud.hoverboardActive || garageOpen ? ' on' : '')} data-testid="hud-vehicle" aria-expanded={garageOpen} aria-label={inHeli ? translator(language)('Salir del helicóptero', 'Helikopterotik irten', 'Leave the helicopter') : translator(language)('Vehículo', 'Ibilgailua', 'Ride')} onClick={() => (inHeli ? onToggleHoverboard() : setGarageOpen((v) => !v))}>
                  {React.createElement(vehicleIcons[inHeli ? 'helikoptero' : gameState.narrative.vehicle ?? 'patinete'])}
                </button>
              </>
            )
          }
        />
      )}

      {!phone && !anyModalOpen && !isTransitioning && !hud.arenaRaceActive && (
        <button className="city-map" onClick={onMap}>
          <MapIcon size={18}/>{language==='eu'?'Harana':language==='es'?'Valle':'Valley'}
        </button>
      )}

      {gameState.pedagogical.aventura.mode !== 'story' && !anyModalOpen && !isTransitioning && !hud.arenaRaceActive && !onboardingActive && (
        <div className={'city-kimu' + (phone ? ' phone' : '')}>
          <KimuButton lang={language} />
        </div>
      )}

      {/* TOP-RIGHT: Dynamic Circular Minimap */}
      {!phone && <div className="city-radar fixed top-4 right-4 z-20 pointer-events-auto">{radar}</div>}

      {/* ACTIVE ARENA TIMED RING RACE TRACKER (Top-Center) */}
      {hud.arenaRaceActive && !anyModalOpen && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-auto">
          <div className="city-tracker-card px-4 py-2 flex items-center gap-4">
            <div className="flex items-center gap-2 text-amber-300 font-semibold text-xs">
              <Timer className="w-4 h-4" />
              <span>{ui.arenaRaceTitle}</span>
            </div>
            <span className="font-mono-num text-sm font-bold text-white">
              {ui.arenaRings} {hud.arenaRaceRingIndex + 1}/{ARENA_RACE_RINGS.length}
            </span>
            <span className="font-mono-num text-sm text-emerald-300">
              {hud.arenaRaceElapsedSec.toFixed(1)}s
            </span>
            <button
              type="button"
              onClick={onCancelArenaRace}
              className="text-[11px] text-slate-300 hover:text-white underline"
            >
              {ui.closeLabel}
            </button>
          </div>
        </div>
      )}

      {/* KIMU CONTEXTUAL NOTIFICATION BANNER */}
      {kimuToast && !anyModalOpen && !hud.arenaRaceActive && (
        <div className="city-toast fixed top-4 left-1/2 -translate-x-1/2 z-30 max-w-md w-[90vw] pointer-events-none">
          <div className="city-tracker-card px-4 py-2.5 text-center">
            <div className="font-display text-xs font-bold text-amber-200">{kimuToast.title}</div>
            <div className="text-xs text-slate-100 mt-0.5 leading-snug">{kimuToast.message}</div>
          </div>
        </div>
      )}

      {/* KIMU PROXIMITY RADAR (Nearby Knowledge Star or hidden Galtzagorri) */}
      {nearbySense && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="city-tracker-card px-3.5 py-1.5 inline-flex items-center gap-2 text-xs font-semibold">
            {nearbySense.kind === 'galtzagorri' ? (
              <>
                <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                <span className="text-rose-200">
                  {language === 'eu'
                    ? `Galtzagorri bat gertu · ~${nearbySense.dist}m`
                    : language === 'en'
                      ? `Hidden Galtzagorri nearby · ~${nearbySense.dist}m`
                      : `Galtzagorri escondido cerca · ~${nearbySense.dist}m`}
                </span>
              </>
            ) : (
              <>
                <Star className="w-3.5 h-3.5 text-amber-300" />
                <span className="text-amber-100">
                  {language === 'eu'
                    ? `Jakintza Izarra gertu · ~${nearbySense.dist}m`
                    : language === 'en'
                      ? `Knowledge Star nearby · ~${nearbySense.dist}m`
                      : `Estrella del Saber cerca · ~${nearbySense.dist}m`}
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* LEVEL-UP / QUEST / BADGE CELEBRATION BANNER */}
      <CelebrationOverlay event={celebration} onDismiss={onDismissCelebration} />

      {/* CONTEXTUAL INTERACTION PROMPT (TYPE-CODED + CLICK/E SUPPORT) */}
      {!phone && hud.nearestTarget && !anyModalOpen && (() => {
        const { color, Icon } = getInteractAccent(hud.nearestTarget.type);
        return (
          <div
            className={`city-prompt ${moreDrawerOpen || garageOpen ? 'bottom-52' : 'dock-closed bottom-24'} fixed left-1/2 -translate-x-1/2 z-20 pointer-events-auto transition-[bottom] duration-150`}
          >
            <button
              type="button"
              onClick={onInteract}
              className="city-prompt-btn flex items-center gap-3 px-4 py-2.5 border-2 transition-transform hover:scale-[1.02] active:scale-[0.98]"
              style={{ borderColor: color }}
            >
              <span
                className="w-8 h-8 rounded-lg text-slate-950 font-bold text-xs font-mono-num flex items-center justify-center shrink-0"
                style={{ backgroundColor: color }}
              >
                E
              </span>
              <div className="text-left">
                <div className="flex items-center gap-1.5 font-display text-sm font-bold text-[#fff8df] whitespace-nowrap leading-tight">
                  <Icon className="w-3.5 h-3.5 shrink-0" style={{ color }} />
                  <span>{hud.nearestTarget.label}</span>
                </div>
                <div className="city-prompt-sub text-[11px] text-slate-200 whitespace-nowrap leading-tight mt-0.5">
                  {gameState.preferences.showTouchControls
                    ? hud.nearestTarget.sublabel || ui.clickOrPressE
                    : hud.nearestTarget.sublabel
                      ? `${hud.nearestTarget.sublabel} · ${ui.clickOrPressE} E`
                      : `${ui.clickOrPressE} E`}
                </div>
              </div>
            </button>
          </div>
        );
      })()}

      {/* DIALOGUE BAR */}
      {dialogue && !activeActivity && !activeExplainer && !activeMiniGame && !activeArcadeGame && !postalStudioOpen && !dailyAdventureOpen && !storybookOpen && !activeMenu && !challengeOpen && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-30 w-[min(640px,92vw)] pointer-events-auto">
          <div className="city-dialogue-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <span className="font-display text-base font-bold" style={{ color: dialogue.accentColor }}>
                  {dialogue.speaker}
                </span>
                <span className="text-xs text-slate-300 ml-2">{dialogue.role}</span>
              </div>
              <span className="text-xs font-mono-num text-slate-300">
                {dialogueIndex + 1}/{dialogue.lines.length}
              </span>
            </div>

            <p className="text-sm sm:text-[15px] text-slate-100 leading-relaxed">
              {dialogue.lines[dialogueIndex]}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              {dialogue.actionLabel && dialogue.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    const fn = dialogue.onAction;
                    onCloseDialogue();
                    fn?.();
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-950 transition-colors"
                  style={{ backgroundColor: dialogue.accentColor }}
                >
                  {dialogue.actionLabel}
                </button>
              )}

              <button
                type="button"
                onClick={onAdvanceDialogue}
                className="px-4 py-2 rounded-xl bg-[#2ea873] hover:bg-[#38bd83] text-slate-950 text-xs font-bold transition-colors"
              >
                {dialogueIndex + 1 < dialogue.lines.length ? ui.nextBtn : ui.continueBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE / TABLET VIRTUAL CONTROLS */}
      {gameState.preferences.showTouchControls && !anyModalOpen && (
        <MobileControls
          language={language}
          runtimeRef={runtimeRef}
          hasInteractable={Boolean(hud.nearestTarget)}
          onInteract={onInteract}
          canHover={false}
          hoverboardActive={hud.hoverboardActive}
          onToggleHoverboard={onToggleHoverboard}
          onEmote={onGestures}
        />
      )}

      {/* MINIMALIST STORYBOOK VASCO BOTTOM ACTION BAR */}
      {!phone && !anyModalOpen && (
        <div className="city-dock fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-auto max-w-[95vw]">
          {moreDrawerOpen && (
            <div
              data-testid="hud-more-drawer"
              className="storybook-card mb-2 p-2 flex flex-wrap items-center justify-center gap-1 max-w-[min(92vw,540px)]"
            >
              <button
                type="button"
                onClick={() => {
                  setMoreDrawerOpen(false);
                  onOpenDailyBlitz();
                }}
                className="city-dock-pill text-amber-200 hover:bg-white/10"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                {ui.dockBlitz}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMoreDrawerOpen(false);
                  if (gameState.narrative.scene === 'english') hub.open('cafe');
                  else if (world === 'arte') onAdventure(world);
                  else onOpenExplainer(contextualAcademy);
                }}
                title={ui.explainerSubtitle}
                className="city-dock-pill text-sky-200 hover:bg-white/10"
              >
                <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                {ui.dockLearn}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMoreDrawerOpen(false);
                  onOpenStorybook();
                }}
                className="city-dock-pill text-rose-200 hover:bg-white/10"
              >
                <BookOpen className="w-3.5 h-3.5 text-rose-400" />
                {ui.dockStories}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMoreDrawerOpen(false);
                  onOpenMenu('style');
                }}
                className="city-dock-pill text-slate-100 hover:bg-white/10"
              >
                <Shirt className="w-3.5 h-3.5 text-amber-300" />
                {ui.dockStyle}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreDrawerOpen(false);
                  onGestures();
                }}
                className="city-dock-pill text-slate-100 hover:bg-white/10"
              >
                <Hand className="w-3.5 h-3.5 text-amber-300" />
                {tr('Gestos', 'Keinuak', 'Gestures')}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMoreDrawerOpen(false);
                  onOpenMenu('inventory');
                }}
                className="city-dock-pill text-slate-100 hover:bg-white/10"
              >
                <Award className="w-3.5 h-3.5 text-amber-400" />
                {gameState.pedagogical.earnedBadges.length}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMoreDrawerOpen(false);
                  onOpenMenu('travel');
                }}
                className="city-dock-pill text-slate-100 hover:bg-white/10"
              >
                <MapPin className="w-3.5 h-3.5 text-sky-400" />
                {ui.dockMap}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMoreDrawerOpen(false);
                  onAtlas();
                }}
                className="city-dock-pill text-emerald-200 hover:bg-white/10"
              >
                <Footprints className="w-3.5 h-3.5 text-emerald-300" />
                Atlas
              </button>

              {gameState.narrative.scene === 'exterior' && (
                <button type="button" onClick={cycleSkyPreset} className="city-dock-pill text-amber-200 hover:bg-white/10">
                  {gameState.preferences.skyPreset === 'night' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                  {ui.skyTitle}
                </button>
              )}

              <button
                type="button"
                onClick={onCycleLanguage}
                title={ui.languageTitle}
                className="city-dock-pill text-emerald-200 bg-emerald-500/15 border border-emerald-400/35 hover:bg-emerald-500/25 font-mono-num"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-300" />
                {LANGUAGE_META[language].code}
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdatePreferences({ soundEnabled: !gameState.preferences.soundEnabled })
                }
                className="city-dock-pill text-slate-200 hover:bg-white/10"
                aria-label={ui.soundEffects}
              >
                {gameState.preferences.soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>

              {onPickPlayer && (
                <button
                  type="button"
                  data-testid="dock-player"
                  onClick={() => {
                    setMoreDrawerOpen(false);
                    onPickPlayer();
                  }}
                  className="city-dock-pill text-slate-100 hover:bg-white/10"
                >
                  <Users className="w-3.5 h-3.5 text-sky-300" />
                  {tr('Cambiar de jugador', 'Aldatu jokalaria', 'Change player')}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setMoreDrawerOpen(false);
                  onOpenMenu('settings');
                }}
                className="city-dock-pill text-slate-100 hover:bg-white/10"
              >
                <Pause className="w-3.5 h-3.5 text-slate-300" />
                {ui.dockPause}
              </button>
            </div>
          )}

          {garageOpen && gameState.narrative.scene === 'exterior' && (
            garage
          )}

          <div className="city-dock-bar flex items-center gap-1 px-2 py-1.5 max-w-full">
            <button
              type="button"
              data-testid="hud-daily-adventure"
              onClick={() => {
                setMoreDrawerOpen(false);
                onOpenDailyAdventure();
              }}
              className={`city-dock-pill ${
                dailyChestReady
                  ? 'bg-gradient-to-r from-amber-300 to-emerald-300 text-slate-950 shadow-md animate-pulse'
                  : 'text-amber-100 hover:bg-white/10'
              }`}
            >
              {dailyChestReady ? (
                <Gift className="w-3.5 h-3.5" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              )}
              <span>{language === 'eu' ? 'Gaur' : language === 'en' ? 'Daily' : 'Hoy'}</span>
              <span
                className={`font-mono-num text-[11px] px-1.5 py-0.2 rounded-md ${
                  dailyChestReady ? 'bg-slate-950/15 text-slate-950' : 'bg-white/10 text-emerald-300'
                }`}
              >
                {dailyDoneCount}/{dailyGoals.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMoreDrawerOpen(false);
                onOpenMenu('missions');
              }}
              className="city-dock-pill text-[#fff8df] hover:bg-white/10"
            >
              <Backpack className="w-3.5 h-3.5 text-emerald-300" />
              <span>{language === 'eu' ? 'Motxila' : language === 'en' ? 'Pack' : 'Mochila'}</span>
            </button>

            {gameState.narrative.scene !== 'etxea' && (
              <button
                type="button"
                data-testid="hud-vehicle"
                aria-expanded={garageOpen}
                onClick={() => {
                  setMoreDrawerOpen(false);
                  if (gameState.narrative.scene === 'exterior' && !inHeli) setGarageOpen((v) => !v);
                  else onToggleHoverboard();
                }}
                title="V"
                className={`city-dock-pill ${hud.hoverboardActive || garageOpen ? 'bg-cyan-300 text-slate-950' : 'text-cyan-200 hover:bg-white/10'}`}
              >
                {React.createElement(vehicleIcons[inHeli ? 'helikoptero' : gameState.narrative.scene === 'exterior' ? gameState.narrative.vehicle ?? 'patinete' : 'patinete'], { className: 'w-4 h-4' })}
                <span>{inHeli ? translator(language)('Salir', 'Irten', 'Get out') : language === 'eu' ? 'Ibilgailua' : language === 'en' ? 'Ride' : 'Vehículo'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCapturePostcard}
              title={
                language === 'eu'
                  ? 'Haraneko Postal 3D'
                  : language === 'en'
                    ? '3D Postcard Photo'
                    : 'Postal 3D'
              }
              className="city-dock-pill text-amber-100 hover:bg-white/10"
            >
              <Camera className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">
                {language === 'eu' ? 'Argazkia' : language === 'en' ? 'Photo' : 'Foto'}
              </span>
            </button>

            <button
              type="button"
              data-testid="hud-more-toggle"
              aria-expanded={moreDrawerOpen}
              onClick={() => {
                setGarageOpen(false);
                setMoreDrawerOpen((v) => !v);
              }}
              className={`city-dock-pill ${
                moreDrawerOpen
                  ? 'bg-amber-300/20 text-amber-200 border border-amber-300/40'
                  : 'text-slate-200 hover:bg-white/10'
              }`}
              aria-label={language === 'eu' ? 'Gehiago' : language === 'en' ? 'More' : 'Más'}
            >
              {moreDrawerOpen ? <X className="w-3.5 h-3.5" /> : <MoreHorizontal className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}

      <React.Suspense fallback={
        <div className="fixed inset-0 z-40 bg-slate-950/75 grid place-items-center pointer-events-auto" role="status">
          <span className="text-xl">{language === 'eu' ? 'Kargatzen…' : language === 'en' ? 'Loading…' : 'Cargando…'}</span>
        </div>
      }>
      {/* DRESSING ROOM: try, buy and change */}
      {(activeMenu === 'style' || activeMenu === 'shop') && (
        <div className="pointer-events-auto">
          <Closet
            state={gameState}
            lang={language}
            onChange={onState}
            onBuyHome={onBuyShopItem}
            onTheme={onUpdateHomeTheme}
            onPickHero={onPickHero}
            onHome={() => {
              onOpenMenu(null);
              onFastTravel('nire_etxea', true);
            }}
            onClose={() => onOpenMenu(null)}
          />
        </div>
      )}
      {/* MENUS OVERLAY */}
      {activeMenu && activeMenu !== 'style' && activeMenu !== 'shop' && (
        <div className="pointer-events-auto">
          <MenusOverlay
            activeTab={activeMenu}
            language={language}
            onChangeLanguage={onChangeLanguage}
            onSelectTab={(tab) => onOpenMenu(tab)}
            onClose={() => onOpenMenu(null)}
            gameState={gameState}
            activeQuest={activeQuest}
            allQuests={allQuests}
            onSelectActiveQuest={onSelectActiveQuest}
            onToggleQuestPause={onToggleQuestPause}
            onOpenDailyBlitz={() => {
              onOpenMenu(null);
              onOpenDailyBlitz();
            }}
            onState={onState}
            onFastTravel={onFastTravel}
            onFly={onFly}
            onUpdatePreferences={onUpdatePreferences}
            onRespawn={onRespawn}
            onResetProgress={onResetProgress}
          />
        </div>
      )}

      {/* EDUCATIONAL ACTIVITY MODAL */}
      {activeActivity && (
        <div className="pointer-events-auto">
          <ActivityModal
            activityId={activeActivity}
            language={language}
            onClose={onCloseActivity}
            onComplete={onCompleteActivity}
            onOpenExplainer={onOpenExplainer}
          />
        </div>
      )}

      {/* INTERACTIVE EXPLAINER MACHINES & HANDS-ON PIONEER LABS */}
      {activeExplainer && (
        <div className="pointer-events-auto">
          <InteractiveExplainerModal
            academyId={activeExplainer}
            language={language}
            initialTab={explainerInitialTab}
            completedLabs={gameState.narrative.completedLabs ?? []}
            onCompleteLab={onCompleteLab}
            onClose={onCloseExplainer}
            onLaunchActivity={activeActivity ? undefined : onLaunchActivityFromExplainer}
          />
        </div>
      )}

      {/* WORLD ARCADE MINI-GAMES & DEDICATED ASTRONOMY / ENERGY GAMES */}
      {activeMiniGame && (
        <div className="pointer-events-auto">
          {activeMiniGame === 'zientzia_astronomy' ? (
            <AstronomyGame
              onClose={onCloseMiniGame}
              onComplete={(score, xp) => onCompleteMiniGame('zientzia_astronomy', score, xp)}
            />
          ) : (
            <EnergyGridGame
              onClose={onCloseMiniGame}
              onComplete={(score, xp) => onCompleteMiniGame('zientzia_energy_grid', score, xp)}
            />
                    )}
        </div>
      )}

      {/* DAILY STUDY BLITZ MODAL */}
      {challenge==='stations' && (
        <AcademyMenu id={contextualAcademy} game={gameState} onClose={onCloseChallenge}
          onSelect={onSelectStation} onBook={()=>{onCloseChallenge();onOpenStorybook()}} />
      )}
      {challenge==='district' && (here==='arcade'||isQuarter(here)) && (
        <FieldGuide game={gameState} id={here} close={onCloseChallenge} walk={goQuarter} choose={onSelectStation} />
      )}
      {challenge && challenge!=='daily' && challenge!=='stations' && challenge!=='district' && (
        <WorldPlay
          id={challenge==='studio'||challenge==='beacon'?world:challenge}
          startBeacon={challenge==='beacon'}
          startStory={challenge!=='studio'&&challenge!=='beacon'}
          preferences={gameState.preferences}
          onPrefs={onUpdatePreferences}
          lang={language}
          progress={gameState.pedagogical}
          onClose={onCloseChallenge}
          onUpdate={onUpdateChallenge}
          onOpenPostalStudio={
            world === 'arte'
              ? () => {
                  onCloseChallenge();
                  onOpenPostalStudio();
                }
              : undefined
          }
        />
      )}
      {challenge==='daily' && (
        <div className="pointer-events-auto">
          <DailyBlitzModal
            language={language}
            onClose={onCloseChallenge}
            progress={gameState.pedagogical}
            onUpdate={onUpdateChallenge}
          />
        </div>
      )}

      {/* NEO-RETRO ARCADE & FLAGSHIP KORRIKA WORLD MODAL */}
      {activeArcadeGame === 'korrika' && (
        <div className="pointer-events-auto">
          <KorrikaArcadeModal
            language={language}
            initialMuted={!gameState.preferences.soundEnabled}
            initialMusicEnabled={Boolean(gameState.preferences.musicEnabled ?? true)}
            masterVolume={gameState.preferences.masterVolume}
            gureworldBestScore={gameState.narrative.korrikaBestScore ?? 0}
            onSyncAudio={(soundEnabled, musicEnabled) =>
              onUpdatePreferences({ soundEnabled, musicEnabled })
            }
            onRunComplete={onCompleteKorrikaRun}
            onClose={onCloseArcadeGame}
          />
        </div>
      )}
      {activeArcadeGame && isFun(activeArcadeGame) && (
        <React.Suspense fallback={null}>
          <FunArcade
            id={activeArcadeGame}
            grand={gameState.pedagogical.grand}
            lang={language}
            avatar={gameState.narrative.avatar}
            low={gameState.preferences.graphicsQuality === 'low'}
            volume={gameState.preferences.soundEnabled ? gameState.preferences.masterVolume : 0}
            touch={gameState.preferences.showTouchControls}
            onPay={() => onFunPay(activeArcadeGame)}
            onRefund={onFunRefund}
            onScore={(score) => onFunScore(activeArcadeGame, score)}
            onClose={onCloseArcadeGame}
          />
        </React.Suspense>
      )}
      {activeArcadeGame && activeArcadeGame !== 'korrika' && !isFun(activeArcadeGame) && (
        <div className="pointer-events-auto">
          <ArcadeGameModal
            academyId={activeArcadeGame}
            language={language}
            bestScore={(gameState.narrative.arcadeHighScores ?? {})[activeArcadeGame] ?? 0}
            onClose={onCloseArcadeGame}
            onComplete={onCompleteArcadeGame}
          />
        </div>
      )}

      {/* TALLER DE POSTALES DEL VALLE MODAL (MUNDO DE ARTE + FOTO 3D BRIDGE) */}
      {postalStudioOpen && (
        <div className="pointer-events-auto">
          <PostalStudioModal
            language={language}
            initialPhotoDataUrl={postalStudioInitialPhoto?.dataUrl ?? null}
            initialZoneTitle={postalStudioInitialPhoto?.zoneTitle}
            onChangeLanguage={onChangeLanguage}
            onPostalSaved={onPostalSaved}
            onPostalExported={onPostalExported}
            onClose={onClosePostalStudio}
          />
        </div>
      )}

      {/* INTERACTIVE VALLEY STORYBOOK MODAL */}
      {storybookOpen && (
        <div className="pointer-events-auto">
          <StorybookModal
            subject={gameState.narrative.scene===contextualAcademy?contextualAcademy:undefined}
            language={language}
            readStories={gameState.narrative.readStories ?? []}
            onCompleteStory={onCompleteStory}
            onClose={onCloseStorybook}
          />
        </div>
      )}
      </React.Suspense>

      {/* KIMU'S DAILY ADVENTURE MODAL */}
      {dailyAdventureOpen && (
        <DailyAdventureModal
          language={language}
          gameState={gameState}
          dateKey={todayKey}
          onExecuteGoalAction={onExecuteDailyGoalAction}
          onClaimChest={onClaimDailyChest}
          onTravelDistrict={(districtId) => {
            onCloseDailyAdventure();
            onFastTravel(districtId, true);
          }}
          onClose={onCloseDailyAdventure}
        />
      )}

      {/* 3D VALLEY STORYBOOK PHOTO POSTCARD MODAL */}
      {photoDataUrl && (
        <PhotoPostcardModal
          dataUrl={photoDataUrl}
          zoneTitle={hud.zoneTitle}
          level={levelInfo.level}
          levelTitle={levelTitle}
          language={language}
          onOpenInPostalStudio={(capturedUrl, capturedZone) => {
            setPhotoDataUrl(null);
            onOpenPostalStudio({ dataUrl: capturedUrl, zoneTitle: capturedZone });
          }}
          onClose={() => setPhotoDataUrl(null)}
        />
      )}
    </div>
  );
};

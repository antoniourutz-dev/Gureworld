import { restoreGelak } from '../gelak/progress';
import { readSpot } from '../world/spot';
import { vehicles } from './vehicles';
import { restoreGrand } from '../grand/progress';
import { restoreFrench } from '../french/progress';
import { restoreAventura } from '../aventura/progress';
import { restoreViaje } from '../viaje/progress';
import { restoreDenbora } from '../denbora/progress';
import { restoreQuarters } from '../quarter/progress';
import { restoreMail } from '../airmail/logbook';
import { restoreSky } from '../sky/progress';
import {restoreVoyage} from '../voyage/progress';
import {readLabs} from '../labs/progress';
import { restoreBeacon } from '../beacon/progress';
import { restoreStudio } from '../play/model';
import { restoreGallery } from '../valley/mosaic';
import { restoreLanterns } from '../valley/finales';
import { restoreAtlas } from './Atlas';
import { restoreSong } from './WaterSong';
import {
  AcademyId,
  IkasiGuneSyncAdapter,
  NarrativeProgress,
  PedagogicalProgress,
  SavedGameState,
  UserPreferences,
} from '../types/world';
import { InventorySystem } from './InventorySystem';
import { cleanName, heroById } from './heroes';
import { restoreJourney } from '../valley/learning';
export const WELCOME_QUEST_ID = 'ikasigune_ongietorri';

const STORAGE_KEY = 'ikasigune_world_v01_state';
const CURRENT_VERSION = 7;
// A choice belongs to the tab, so switching pupils cannot redirect another tab's writes.
const selectedKey = 'ikasiworld:profile';
function activeSlot(){
  try{
    const n=Number(window.sessionStorage.getItem(selectedKey))
    return Number.isInteger(n)&&n>=0&&n<4?n:0
  }catch{return 0}
}
const keyFor=(n:number)=>n===0?STORAGE_KEY:STORAGE_KEY+'_'+n;

function createEmptyActivity(id: AcademyId) {
  return {
    activityId: id,
    completed: false,
    bestScore: 0,
    maxScore: 100,
    starsEarned: 0,
    completedAdvanced: false,
    attempts: 0,
    lastCompletedAt: null,
  };
}

export function createInitialGameState(): SavedGameState {
  const isTouchDevice =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(pointer: coarse)').matches) &&
    !Boolean(window.matchMedia?.('(pointer: fine)').matches);

  return {
    version: CURRENT_VERSION,
    updatedAt: new Date().toISOString(),
    narrative: {
      scene: 'exterior',
      playerPosition: { x: 0, y: 0, z: 9.2 },
      playerYaw: Math.PI,
      discoveredPlaces: ['kimu_plaza'],
      collectedStars: [],
      exploredExplainers: [],
      visitedWorlds: [],
      completedMiniGames: [],
      metPioneers: [],
      completedLabs: [],
      collectedRelics: [],
      collectedChests: [],
      foundGaltzagorris: [],
      readStories: [],
      arcadeHighScores: {
        ku: 0,
        doinu: 0,
        bira: 0,
        zientzia: 0,
        natura: 0,
        historia: 0,
      },
      korrikaBestScore: 0,
      korrikaRuns: 0,
      korrikaBestDistance: 0,
      postalsCreated: 0,
      postalsExported: 0,
      onboardingCompleted: false,
      solvedBiomeToys: [],
      dailyAdventuresCompleted: 0,
      bestArenaTimeSec: null,
      melodyPuzzleSolved: false,
      customizedStyleOnce: false,
      activeQuestId: WELCOME_QUEST_ID,
      questTrackingPaused: false,
      talkedToKimuIntro: false,
      completedQuests: [],
      claimedWelcomeBadge: false,
      avatar: {
        gender: 'chico',
        hairStyle: 'short',
        jacketColor: '#1f6f63',
        scarfColor: '#d98a36',
        hairColor: '#2e221d',
        hat: 'none',
        backpack: 'classic',
        hoverboardSkin: 'cyan',
      },
      homeTheme: 'bosque',
    },
    pedagogical: {
      grand: restoreGrand(),
      gelak: restoreGelak(undefined),
      sky: restoreSky(),
      airMail: {},
      french: restoreFrench(),
      aventura: restoreAventura(),
      viaje: restoreViaje(),
      denbora: restoreDenbora(),
      quarters: restoreQuarters(),
      gallery: {},
      lanterns: {},
      activities: {
        ku: createEmptyActivity('ku'),
        doinu: createEmptyActivity('doinu'),
        bira: createEmptyActivity('bira'),
        zientzia: createEmptyActivity('zientzia'),
        natura: createEmptyActivity('natura'),
        historia: createEmptyActivity('historia'),
      },
      earnedBadges: [],
      inventoryIds: InventorySystem.getStarterItemIds(),
      totalPoints: 0,
      coins: 80,
      ownedShopIds: [],
      dailyBlitzCompletedCount: 0,
      bestBlitzScore: 0,
      waterSong: restoreSong(),
      atlas: restoreAtlas(),
      voyage: restoreVoyage(),
      labs: {},
      beacon: restoreBeacon(),
      studio: restoreStudio(),
      journey: restoreJourney(),
      studyStreakDays: 0,
      lastStudyDate: null,
    },
    preferences: {
      language: 'es',
      graphicsQuality: isTouchDevice ? 'medium' : 'high',
      skyPreset: 'noon',
      soundEnabled: true,
      musicEnabled: true,
      masterVolume: 0.65,
      showTouchControls: isTouchDevice,
      cameraSensitivity: 1.0,
    },
  };
}

class LocalStorageSyncAdapter implements IkasiGuneSyncAdapter {
  readonly providerName = 'local' as const;

  async loadState(): Promise<SavedGameState | null> {
    return ProgressManager.loadSync();
  }

  async saveNarrative(narrative: NarrativeProgress): Promise<void> {
    const current = ProgressManager.loadSync();
    ProgressManager.saveSync({
      ...current,
      updatedAt: new Date().toISOString(),
      narrative,
    });
  }

  async savePedagogical(pedagogical: PedagogicalProgress): Promise<void> {
    const current = ProgressManager.loadSync();
    ProgressManager.saveSync({
      ...current,
      updatedAt: new Date().toISOString(),
      pedagogical,
    });
  }

  async savePreferences(preferences: UserPreferences): Promise<void> {
    const current = ProgressManager.loadSync();
    ProgressManager.saveSync({
      ...current,
      updatedAt: new Date().toISOString(),
      preferences,
    });
  }
}

let asked = false;
/** Asks the browser not to throw the games away when it needs room. Firefox would show a question, so it is left alone. */
function keepSafe() {
  if (asked || typeof navigator === 'undefined') return;
  asked = true;
  if (!/firefox/i.test(navigator.userAgent ?? '')) void navigator.storage?.persist?.().catch(() => {});
}

export class ProgressManager {
  private static slot=activeSlot();
  static currentSlot(){return this.slot}
  static switchSlot(n:number,current:SavedGameState){
    if(n===this.slot||!Number.isInteger(n)||n<0||n>=4||!this.saveSync(current))return null
    try{
      const fresh=window.localStorage.getItem(keyFor(n))===null
      window.sessionStorage.setItem(selectedKey,String(n))
      this.slot=n
      const next=this.loadSync()
      if(fresh)next.preferences.language=current.preferences.language
      return next
    }catch{return null}
  }
  private static adapter: IkasiGuneSyncAdapter = new LocalStorageSyncAdapter();

  static setSyncAdapter(adapter: IkasiGuneSyncAdapter): void {
    this.adapter = adapter;
  }

  static getSyncAdapter(): IkasiGuneSyncAdapter {
    return this.adapter;
  }

  /** The game kept in this browser, whoever is playing with a code. */
  static loadLocal(): SavedGameState {
    return this.loadSync();
  }

  static loadSync(): SavedGameState {
    const fallback = createInitialGameState();
    if (typeof window === 'undefined') return fallback;
    try {
      const raw = window.localStorage.getItem(keyFor(this.slot));
      if (!raw) return fallback;
      return this.restore(raw);
    } catch { return fallback; }
  }

  /** Names for the save picker. Null marks a save nobody has started. */
  static slotName(n: number): string | null {
    try {
      const raw = window.localStorage.getItem(keyFor(n));
      return raw ? cleanName(JSON.parse(raw)?.narrative?.playerName) || null : null;
    } catch {
      return null;
    }
  }

  static cloud = false;
  static restore(raw: string): SavedGameState {
    const fallback = createInitialGameState();
    try {
      const parsed = JSON.parse(raw) as Partial<SavedGameState>;
      if (!parsed || typeof parsed !== 'object') return fallback;

      const studio = restoreStudio(parsed.pedagogical?.studio);
      const journey = restoreJourney(parsed.pedagogical?.journey);
      const labs = readLabs(parsed.pedagogical?.labs);
      return {
        version: CURRENT_VERSION,
        updatedAt: parsed.updatedAt ?? fallback.updatedAt,
        narrative: {
          ...fallback.narrative,
          ...(parsed.narrative ?? {}),
          heroId: heroById(parsed.narrative?.heroId)?.id,
          playerName: cleanName(parsed.narrative?.playerName) || undefined,
          // The helicopter used to be picked like the rest. Now it waits in the valley.
          vehicle: vehicles.some((v) => v.id === parsed.narrative?.vehicle && !v.found) ? parsed.narrative!.vehicle : undefined,
          heli: readSpot(parsed.narrative?.heli),
          trailDay: Array.isArray(parsed.narrative?.trailDay?.ids) ? parsed.narrative.trailDay : undefined,
          playerPosition: {
            ...fallback.narrative.playerPosition,
            ...(parsed.narrative?.playerPosition ?? {}),
          },
          avatar: {
            ...fallback.narrative.avatar,
            ...(parsed.narrative?.avatar ?? {}),
          },
          discoveredPlaces: Array.isArray(parsed.narrative?.discoveredPlaces)
            ? parsed.narrative.discoveredPlaces
            : fallback.narrative.discoveredPlaces,
          collectedStars: Array.isArray(parsed.narrative?.collectedStars)
            ? parsed.narrative.collectedStars
            : fallback.narrative.collectedStars,
          exploredExplainers: Array.isArray(parsed.narrative?.exploredExplainers)
            ? parsed.narrative.exploredExplainers
            : fallback.narrative.exploredExplainers,
          visitedWorlds: Array.isArray(parsed.narrative?.visitedWorlds)
            ? parsed.narrative.visitedWorlds
            : fallback.narrative.visitedWorlds,
          completedMiniGames: Array.isArray(parsed.narrative?.completedMiniGames)
            ? parsed.narrative.completedMiniGames
            : fallback.narrative.completedMiniGames,
          metPioneers: Array.isArray(parsed.narrative?.metPioneers)
            ? parsed.narrative.metPioneers
            : fallback.narrative.metPioneers,
          completedLabs: Array.isArray(parsed.narrative?.completedLabs)
            ? parsed.narrative.completedLabs
            : fallback.narrative.completedLabs,
          collectedRelics: Array.isArray(parsed.narrative?.collectedRelics)
            ? parsed.narrative.collectedRelics
            : fallback.narrative.collectedRelics,
          collectedChests: Array.isArray(parsed.narrative?.collectedChests)
            ? parsed.narrative.collectedChests
            : fallback.narrative.collectedChests,
          foundGaltzagorris: Array.isArray(parsed.narrative?.foundGaltzagorris)
            ? parsed.narrative.foundGaltzagorris
            : fallback.narrative.foundGaltzagorris,
          readStories: Array.isArray(parsed.narrative?.readStories)
            ? parsed.narrative.readStories
            : fallback.narrative.readStories,
          arcadeHighScores: {
            ...fallback.narrative.arcadeHighScores,
            ...(parsed.narrative?.arcadeHighScores ?? {}),
          },
          korrikaBestScore:
            typeof parsed.narrative?.korrikaBestScore === 'number'
              ? parsed.narrative.korrikaBestScore
              : fallback.narrative.korrikaBestScore,
          korrikaRuns:
            typeof parsed.narrative?.korrikaRuns === 'number'
              ? parsed.narrative.korrikaRuns
              : fallback.narrative.korrikaRuns,
          korrikaBestDistance:
            typeof parsed.narrative?.korrikaBestDistance === 'number'
              ? parsed.narrative.korrikaBestDistance
              : fallback.narrative.korrikaBestDistance,
          postalsCreated:
            typeof parsed.narrative?.postalsCreated === 'number'
              ? parsed.narrative.postalsCreated
              : fallback.narrative.postalsCreated,
          postalsExported:
            typeof parsed.narrative?.postalsExported === 'number'
              ? parsed.narrative.postalsExported
              : fallback.narrative.postalsExported,
          onboardingCompleted:
            typeof parsed.narrative?.onboardingCompleted === 'boolean'
              ? parsed.narrative.onboardingCompleted
              : Boolean(
                  parsed.narrative?.talkedToKimuIntro ||
                    (Array.isArray(parsed.narrative?.collectedStars) &&
                      parsed.narrative.collectedStars.length > 0) ||
                    (Array.isArray(parsed.narrative?.visitedWorlds) &&
                      parsed.narrative.visitedWorlds.length > 0)
                ),
          solvedBiomeToys: Array.isArray(parsed.narrative?.solvedBiomeToys)
            ? parsed.narrative.solvedBiomeToys
            : fallback.narrative.solvedBiomeToys,
          dailyAdventure:
            parsed.narrative?.dailyAdventure &&
            typeof parsed.narrative.dailyAdventure.dateKey === 'string' &&
            Array.isArray(parsed.narrative.dailyAdventure.completedGoalIds)
              ? {
                  dateKey: parsed.narrative.dailyAdventure.dateKey,
                  completedGoalIds: parsed.narrative.dailyAdventure.completedGoalIds,
                  chestClaimed: Boolean(parsed.narrative.dailyAdventure.chestClaimed),
                }
              : undefined,
          dailyAdventuresCompleted:
            typeof parsed.narrative?.dailyAdventuresCompleted === 'number'
              ? parsed.narrative.dailyAdventuresCompleted
              : fallback.narrative.dailyAdventuresCompleted,
          completedQuests: Array.isArray(parsed.narrative?.completedQuests)
            ? parsed.narrative.completedQuests
            : fallback.narrative.completedQuests,
        },
        pedagogical: {
          ...fallback.pedagogical,
          ...(parsed.pedagogical ?? {}),
          grand: restoreGrand(parsed.pedagogical?.grand),
          gelak: restoreGelak(parsed.pedagogical?.gelak),
          sky: restoreSky(parsed.pedagogical?.sky),
          airMail: restoreMail(parsed.pedagogical?.airMail),
          french: restoreFrench(parsed.pedagogical?.french),
          aventura: restoreAventura(parsed.pedagogical?.aventura),
          viaje: restoreViaje(parsed.pedagogical?.viaje),
          denbora: restoreDenbora(parsed.pedagogical?.denbora),
          quarters: restoreQuarters(parsed.pedagogical?.quarters),
          waterSong: restoreSong(parsed.pedagogical?.waterSong),
          atlas: restoreAtlas(parsed.pedagogical?.atlas),
          studio,
          voyage: restoreVoyage(parsed.pedagogical?.voyage, labs),
          labs,
          beacon: restoreBeacon(parsed.pedagogical?.beacon,studio),
          journey,
          gallery: restoreGallery(parsed.pedagogical?.gallery),
          lanterns: restoreLanterns(parsed.pedagogical?.lanterns, journey.cleared),
          coins:
            typeof parsed.pedagogical?.coins === 'number'
              ? parsed.pedagogical.coins
              : fallback.pedagogical.coins,
          ownedShopIds: Array.isArray(parsed.pedagogical?.ownedShopIds)
            ? parsed.pedagogical.ownedShopIds
            : fallback.pedagogical.ownedShopIds,
          activities: {
            ku: { ...fallback.pedagogical.activities.ku, ...(parsed.pedagogical?.activities?.ku ?? {}) },
            doinu: { ...fallback.pedagogical.activities.doinu, ...(parsed.pedagogical?.activities?.doinu ?? {}) },
            bira: { ...fallback.pedagogical.activities.bira, ...(parsed.pedagogical?.activities?.bira ?? {}) },
            zientzia: { ...fallback.pedagogical.activities.zientzia, ...(parsed.pedagogical?.activities?.zientzia ?? {}) },
            natura: { ...fallback.pedagogical.activities.natura, ...(parsed.pedagogical?.activities?.natura ?? {}) },
            historia: { ...fallback.pedagogical.activities.historia, ...(parsed.pedagogical?.activities?.historia ?? {}) },
          },
          earnedBadges: Array.isArray(parsed.pedagogical?.earnedBadges)
            ? parsed.pedagogical.earnedBadges
            : fallback.pedagogical.earnedBadges,
          inventoryIds: Array.isArray(parsed.pedagogical?.inventoryIds)
            ? parsed.pedagogical.inventoryIds
            : fallback.pedagogical.inventoryIds,
        },
        preferences: {
          ...fallback.preferences,
          ...(parsed.preferences ?? {}),
        },
      };
    } catch {
      return fallback;
    }
  }

  static saveSync(state: SavedGameState): boolean {
    if (this.cloud) return true;
    if (typeof window === 'undefined') return false;
    try {
      const payload: SavedGameState = {
        ...state,
        version: CURRENT_VERSION,
        updatedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(keyFor(this.slot), JSON.stringify(payload));
      keepSafe();
      return true;
    } catch {
      return false;
    }
  }

  static resetProgress(): SavedGameState {
    const fresh = createInitialGameState();
    this.saveSync(fresh);
    return fresh;
  }
}

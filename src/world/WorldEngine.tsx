import { StoryScene } from '../aventura/StoryScene';
const ValleyAirfield = React.lazy(() => import('./ValleyAirfield'));
import { closeStage, stage } from '../grand/stage';
import { tones } from '../figure/Dragon';
import { Balloon } from '../ball/Balloon';
import { BallGame } from '../ball/BallGame';
import { insideOf, skyIds, type Course, type InsideId, type SkyId } from '../sky/plan';
import { eraOf, type EraId } from '../denbora/plan';
import { dressFor } from './Costume';
import type { Sky } from '../sky/progress';
import { traitOf } from '../sky/story';
import { Follower, SkyIsles } from '../sky/SkyIsles';
import { gelaOf, isGela, type GelaKey } from '../gelak/plan';
import type { GrandId } from '../grand/progress';
import { Growth } from './Growth';
import type { Voyage } from '../voyage/progress';
import type { LabBook } from '../labs/progress';
import { Bench } from './Bench';

import { BeaconChest } from './BeaconChest';
import type { Beacon } from '../beacon/progress';

import type { Gallery } from '../valley/mosaic';
import { LanternScene } from './LanternScene';
import type { Lanterns } from '../valley/stories';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AppLanguage,
  AvatarCustomization,
  BiomeToyId,
  DistrictId,
  GraphicsQuality,
  HomeThemeId,
  InteractableTarget,
  SceneId,
  SkyPreset,
} from '../types/world';
import { getUiCopy } from '../systems/i18n';
import { createProceduralTextureSet } from './ProceduralTextures';
import { CharacterController } from './CharacterController';
import { CameraController } from './CameraController';
import { KimuCompanion } from './KimuCompanion';
import { SKY_THEMES, SkyAndAtmosphere } from './SkyAndAtmosphere';
import { skyMaterial } from './Finish';
import { JuiceFX3D } from './JuiceFX3D';
import { Batcher } from '../engine/Batcher';
import { Distant, ShadowPace } from '../engine/Economy';
import { Pace } from '../engine/Pace';
import { Opening, Plainer } from '../engine/Opening';
import { gate as newGate, type Gate } from '../engine/warm';
import { recall, remember } from '../engine/judge';
import { Curtain } from '../ui/Curtain';
import { WorldTriggers60Hz } from './WorldTriggers60Hz';

import { InteractableMarkers3D } from './InteractableMarkers3D';
import type { Atlas, Run } from '../systems/Atlas';
import { LivingWorld } from './LivingWorld';
import { isQuarter } from '../quarter/plan';
const Place = React.lazy(() => import('../french/Place').then((m) => ({ default: m.Place })));
import { Quarter } from '../quarter/Quarter';
import { TrailScene } from './TrailScene';
import { WorldRuntimeState } from './RuntimeBridge';

const PastScene = React.lazy(() => import('../denbora/scene/Past').then((m) => ({ default: m.PastScene })));
const SaberScene = React.lazy(() => import('../saber/SaberScene').then((m) => ({ default: m.SaberScene })));
const HouseScene = React.lazy(() => import('../gelak/scene/House').then((m) => ({ default: m.HouseScene })));
const GrandScene = React.lazy(() => import('../grand/GrandScene').then((m) => ({ default: m.GrandScene })));
const PostScene = React.lazy(() => import('../grand/PostScene').then((m) => ({ default: m.PostScene })));
const PostFX = React.lazy(() => import('./PostFX').then((m) => ({ default: m.PostFX })));

const Harbour = React.lazy(() => import('./Harbour').then((m) => ({ default: m.Harbour })));
const GalleryScene = React.lazy(() => import('./GalleryScene').then((m) => ({ default: m.GalleryScene })));
const ArcadeWorldScene = React.lazy(() =>
  import('./ArcadeWorldScene').then((m) => ({ default: m.ArcadeWorldScene })),
);
const InteriorScene = React.lazy(() => import('./InteriorScene').then((m) => ({ default: m.InteriorScene })));
const BasqueCityScene = React.lazy(() =>
  import('./BasqueCityScene').then((m) => ({ default: m.BasqueCityScene })),
);
const Gate = React.lazy(() => import('../gelak/Gate').then((m) => ({ default: m.Gate })));
const ThemedWorldsScene = React.lazy(() =>
  import('./ThemedWorldsScene').then((m) => ({ default: m.ThemedWorldsScene })),
);
interface WorldEngineProps {
  grand: GrandId | 'post' | InsideId | `past_${EraId}` | GelaKey | null;
  /** Everything learned so far. */
  learned: import('../types/world').SavedGameState['pedagogical'];
  sky: Sky;
  onCourse: (c: Course, seconds: number) => void;
  onBall: () => void;
  trailsDone: string[];
  onTrail: (id: string) => void;
  paused: boolean;
  sceneId: SceneId;
  graphicsQuality: GraphicsQuality;
  skyPreset: SkyPreset;
  language: AppLanguage;
  cameraSensitivity: number;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  atlas: Atlas;
  run: Run | null;
  waterStage: number;
  questTargetPos: [number, number, number] | null;
  nearestTargetId: string | null;
  gallery: Gallery;
  voyage: Voyage;
  level: number;
  labs: LabBook;
  beacon: Beacon;
  lanterns: Lanterns;
  crystals: string[];
  earnedBadges: string[];
  ownedShopIds: string[];
  collectedStars: string[];
  collectedRelics: string[];
  collectedChests: string[];
  foundGaltzagorris: string[];
  masteryScore: number;
  arenaRaceActive: boolean;
  arenaRaceRingIndex: number;
  zientziaCompleted: boolean;
  avatar: AvatarCustomization;
  homeTheme: HomeThemeId;
  onClickInteractable: (target: InteractableTarget) => void;
  onInteractKey: () => void;
  onPauseKey: () => void;
  onRespawnKey: () => void;
  onHoverToggleKey: () => void;
  onEmoteKey: () => void;
  onGesturesKey: () => void;
  onCollectStar: (starId: string) => void;
  onCollectRelic: (relicId: string) => void;
  onFindGaltzagorri: (galtzagorriId: string) => void;
  onArenaRingPass: (ringIndex: number, finished: boolean, finalTimeSec?: number) => void;
  onMelodySolved: () => void;
  onPortalEnter: (dest: Exclude<SceneId, 'exterior' | 'etxea'>, districtId: DistrictId) => void;
  onPortalReturn: (fromScene: Exclude<SceneId, 'exterior' | 'etxea'>) => void;
  onBiomeToySolved?: (toyId: BiomeToyId) => void;
  onBiomeToyToast?: (title: string, message: string) => void;
}

function detectSoftwareWebGL(): boolean | null {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return null;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

const EnvironmentAndLightingRig: React.FC<{
  sceneId: SceneId;
  graphicsQuality: GraphicsQuality;
  skyPreset: SkyPreset;
  isSoftwareGl: boolean;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
}> = ({ sceneId, graphicsQuality, skyPreset, isSoftwareGl, runtimeRef }) => {
  const { gl, scene } = useThree();

  // Procedural RoomEnvironment IBL on every device for crisp PBR metals & glass
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    let envTarget: THREE.WebGLRenderTarget;
    if (sceneId === 'exterior' && !isSoftwareGl) {
      // Outdoors, glass, water and metal mirror the sky that is really there.
      const k = SKY_THEMES[skyPreset],
        sky = skyMaterial({ top: k.topColor, mid: k.midColor, horizon: k.horizonColor, sun: k.sunPos as [number, number, number], glow: k.sunColor, cloud: k.cloudColor, shade: k.ridgeFar, cover: 0.42 }),
        ball = new THREE.Mesh(new THREE.SphereGeometry(40, 32, 20), sky),
        floor = new THREE.Mesh(new THREE.CircleGeometry(39, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: k.hemiGround })),
        s = new THREE.Scene();
      floor.position.y = -3;
      s.add(ball, floor);
      envTarget = pmrem.fromScene(s, 0.02, 0.1, 100);
      [ball, floor].forEach((m) => (m.geometry.dispose(), (m.material as THREE.Material).dispose()));
    } else {
      const roomEnv = new RoomEnvironment();
      envTarget = pmrem.fromScene(roomEnv, 0.04);
      roomEnv.dispose();
    }
    scene.environment = envTarget.texture;
    return () => {
      scene.environment = null;
      envTarget.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, sceneId === 'exterior', skyPreset, isSoftwareGl]);

  useEffect(() => {
    scene.environmentIntensity =
      sceneId === 'exterior' ? (isSoftwareGl ? (skyPreset === 'night' ? 0.09 : 0.32) : skyPreset === 'night' ? 0.5 : 0.62) : sceneId === 'etxea' ? 0.82 : 0.27;
  }, [scene, sceneId, skyPreset]);

  // Indoor background & fog only when inside Nire Etxea (themed worlds own their sky & fog)
  useEffect(() => {
    if (sceneId === 'etxea') {
      const indoorBg = '#1b2733';
      scene.background = new THREE.Color(indoorBg);
      scene.fog = new THREE.FogExp2(indoorBg, 0.012);
      return () => {
        scene.fog = null;
      };
    }
  }, [scene, sceneId]);

  if (sceneId === 'exterior') {
    return (
      <SkyAndAtmosphere
        skyPreset={skyPreset}
        graphicsQuality={graphicsQuality}
        isSoftwareGl={isSoftwareGl}
        runtimeRef={runtimeRef}
      />
    );
  }

  if (sceneId !== 'etxea') {
    return null;
  }

  const shadowsEnabled = !isSoftwareGl && graphicsQuality !== 'low';
  const shadowSize = graphicsQuality === 'high' ? 2048 : 1024;

  return (
    <>
      <hemisphereLight args={['#e6eef5', '#574a3e', 0.78]} />
      <directionalLight
        position={[10, 18, 12]}
        intensity={0.95}
        color="#fff5e0"
        castShadow={shadowsEnabled}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />
      <directionalLight position={[-14, 12, -14]} intensity={0.38} color="#b6d6f5" />
    </>
  );
};

/** Tells that the world around it has finished mounting. */
function Arrived({ id, gate }: { id: string; gate: React.RefObject<Gate> }) {
  useEffect(() => {
    const g = gate.current;
    g.world = id;
    return () => void (g.world = null);
  }, [id, gate]);
  return null;
}

const SceneContents: React.FC<{
  gate: React.RefObject<Gate>;
  lush: 0 | 1 | 2;
  grand: GrandId | 'post' | InsideId | `past_${EraId}` | GelaKey | null;
  sky: Sky;
  onCourse: (c: Course, seconds: number) => void;
  onBall: () => void;
  trailsDone: string[];
  onTrail: (id: string) => void;
  sceneId: SceneId;
  graphicsQuality: GraphicsQuality;
  skyPreset: SkyPreset;
  language: AppLanguage;
  cameraSensitivity: number;
  isSoftwareGl: boolean;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  atlas: Atlas;
  run: Run | null;
  waterStage: number;
  questTargetPos: [number, number, number] | null;
  nearestTargetId: string | null;
  gallery: Gallery;
  voyage: Voyage;
  level: number;
  labs: LabBook;
  beacon: Beacon;
  lanterns: Lanterns;
  crystals: string[];
  earnedBadges: string[];
  ownedShopIds: string[];
  collectedStars: string[];
  collectedRelics: string[];
  collectedChests: string[];
  foundGaltzagorris: string[];
  masteryScore: number;
  arenaRaceActive: boolean;
  arenaRaceRingIndex: number;
  zientziaCompleted: boolean;
  avatar: AvatarCustomization;
  homeTheme: HomeThemeId;
  onClickInteractable: (target: InteractableTarget) => void;
  onCollectStar: (starId: string) => void;
  onCollectRelic: (relicId: string) => void;
  onFindGaltzagorri: (galtzagorriId: string) => void;
  onArenaRingPass: (ringIndex: number, finished: boolean, finalTimeSec?: number) => void;
  onMelodySolved: () => void;
  onPortalEnter: (dest: Exclude<SceneId, 'exterior' | 'etxea'>, districtId: DistrictId) => void;
  onPortalReturn: (fromScene: Exclude<SceneId, 'exterior' | 'etxea'>) => void;
  onBiomeToySolved?: (toyId: BiomeToyId) => void;
  onBiomeToyToast?: (title: string, message: string) => void;
  learned: import('../types/world').SavedGameState['pedagogical'];
}> = ({
  gate,
  lush,
  grand,
  trailsDone,
  onTrail,
  sceneId,
  graphicsQuality,
  skyPreset,
  language,
  cameraSensitivity,
  isSoftwareGl,
  runtimeRef,
  atlas,
  run,
  waterStage,
  questTargetPos,
  nearestTargetId,
  gallery,
  voyage,
  level,
  labs,
  beacon,
  lanterns,
  crystals,
  earnedBadges,
  ownedShopIds,
  collectedStars,
  collectedRelics,
  collectedChests,
  foundGaltzagorris,
  masteryScore,
  arenaRaceActive,
  arenaRaceRingIndex,
  zientziaCompleted,
  avatar,
  homeTheme,
  onClickInteractable,
  onCollectStar,
  onCollectRelic,
  onFindGaltzagorri,
  onArenaRingPass,
  onMelodySolved,
  onPortalEnter,
  onPortalReturn,
  sky,
  learned,
  onCourse,
  onBall,
  onBiomeToySolved,
  onBiomeToyToast,
}) => {
  const { gl } = useThree();
  const dragonTone = tones[traitOf(sky)];
  const textures = useMemo(() => {
    const maxAniso = isSoftwareGl ? 1 : gl.capabilities.getMaxAnisotropy();
    return createProceduralTextureSet(maxAniso);
  }, [gl, isSoftwareGl]);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  const inside = insideOf(grand),
    era = eraOf(grand),
    gela = gelaOf(grand),
    dressed = useMemo(() => dressFor(avatar, era), [avatar, era]);
  // The valley measures its ground while it mounts, so the platform has to be gone by then.
  if (stage.on && (!grand || grand === 'post')) closeStage();
  // A big game takes the whole stage: the island and its triggers rest until it closes.
  if (grand && grand !== 'post')
    return (
      <>
        <CharacterController runtimeRef={runtimeRef} contactShadowTex={textures.contactShadow} avatar={dressed} dragonTone={dragonTone} />
        <CameraController runtimeRef={runtimeRef} sensitivity={cameraSensitivity} />
        <KimuCompanion runtimeRef={runtimeRef} crystals={crystals} />
        <JuiceFX3D runtimeRef={runtimeRef} />
        <React.Suspense fallback={null}>
          <Arrived id={sceneId} gate={gate} />
          {gela ? (
            <HouseScene id={gela} rt={runtimeRef} lang={language} low={isSoftwareGl || graphicsQuality === 'low'} />
          ) : era ? (
            <PastScene id={era} rt={runtimeRef} lang={language} low={isSoftwareGl || graphicsQuality === 'low'} />
          ) : inside ? (
            <SaberScene id={inside} rt={runtimeRef} lang={language} sky={sky} low={isSoftwareGl || graphicsQuality === 'low'} />
          ) : (
            <GrandScene id={grand as GrandId} rt={runtimeRef} lang={language} shadows={!isSoftwareGl && graphicsQuality !== 'low'} />
          )}
        </React.Suspense>
      </>
    );

  return (
    <>
      {grand === 'post' && (
        <React.Suspense fallback={null}>
          <PostScene rt={runtimeRef} />
        </React.Suspense>
      )}
      <EnvironmentAndLightingRig
        sceneId={sceneId}
        graphicsQuality={graphicsQuality}
        skyPreset={skyPreset}
        isSoftwareGl={isSoftwareGl}
        runtimeRef={runtimeRef}
      />
      <CharacterController
        runtimeRef={runtimeRef}
        contactShadowTex={textures.contactShadow}
        avatar={avatar}
        dragonTone={dragonTone}
      />
      <CameraController runtimeRef={runtimeRef} sensitivity={cameraSensitivity} />
      <KimuCompanion runtimeRef={runtimeRef} crystals={crystals} />
      <JuiceFX3D runtimeRef={runtimeRef} />
      <WorldTriggers60Hz
        runtimeRef={runtimeRef}
        collectedStars={collectedStars}
        collectedRelics={collectedRelics}
        foundGaltzagorris={foundGaltzagorris}
        onCollectStar={onCollectStar}
        onCollectRelic={onCollectRelic}
        onFindGaltzagorri={onFindGaltzagorri}
        onArenaRingPass={onArenaRingPass}
        onMelodySolved={onMelodySolved}
        onPortalEnter={onPortalEnter}
        onPortalReturn={onPortalReturn}
      />
      {sceneId !== 'arte' && sceneId !== 'english' && sceneId !== 'french' && (
        <LivingWorld
          key={sceneId}
          scene={sceneId}
          low={isSoftwareGl || graphicsQuality === 'low'}
          shadow={textures.contactShadow}
          count={Math.floor(atlas.results.length / 2)}
        />
      )}
      {!run && isQuarter(sceneId) && (
        <Quarter key={'quarter-' + sceneId} id={sceneId} near={nearestTargetId} rt={runtimeRef} lang={language} low={isSoftwareGl || graphicsQuality === 'low'} p={learned} shadow={textures.contactShadow} />
      )}
      <TrailScene atlas={atlas} run={run} rt={runtimeRef} scene={sceneId} />
      {!run && (
        <Growth
          v={voyage}
          level={level}
          scene={sceneId}
          rt={runtimeRef}
          act={onClickInteractable}
          hasFamiliar={atlas.equipped !== null}
        />
      )}
      <Bench lang={language} scene={sceneId} book={labs} act={onClickInteractable} />
      {!run && <BeaconChest scene={sceneId} beacon={beacon} />}
      {!run && <LanternScene scene={sceneId} lanterns={lanterns} />}
      {!run && (
        <InteractableMarkers3D
          sceneId={sceneId}
          runtimeRef={runtimeRef}
          nearestTargetId={nearestTargetId}
          collectedChests={collectedChests}
          onClickInteractable={onClickInteractable}
        />
      )}

      {isGela(sceneId) && (
        <React.Suspense fallback={null}>
          <Gate id={sceneId} lang={language} />
        </React.Suspense>
      )}
      <Follower rt={runtimeRef} sky={sky} />
      {!run && (skyIds as readonly string[]).includes(sceneId) && (
        <React.Fragment key={'play-' + sceneId}>
          <Balloon id={sceneId as SkyId} lang={language} />
          <BallGame id={sceneId as SkyId} rt={runtimeRef} lang={language} scored={sky.goals[sceneId as SkyId] ?? 0} onGoal={onBall} />
        </React.Fragment>
      )}
      {sceneId === 'exterior' && (
        <React.Suspense fallback={null}>
          <ValleyAirfield rt={runtimeRef} />
        </React.Suspense>
      )}
      {sceneId === 'exterior' && <StoryScene rt={runtimeRef} lang={language} low={isSoftwareGl || graphicsQuality === 'low'} shadow={textures.contactShadow} />}
      {sceneId === 'exterior' && grand !== 'post' && <SkyIsles rt={runtimeRef} sky={sky} lang={language} low={isSoftwareGl || graphicsQuality === 'low'} finish={onCourse} />}

      <React.Suspense fallback={null}>
        <Arrived id={sceneId} gate={gate} />
        {sceneId === 'exterior' ? (
          <BasqueCityScene
            lush={lush}
            trailsDone={trailsDone}
            onTrail={onTrail}
            textures={textures}
            graphicsQuality={graphicsQuality}
            skyPreset={skyPreset}
            language={language}
            runtimeRef={runtimeRef}
            waterStage={waterStage}
            questTargetPos={questTargetPos}
            collectedStars={collectedStars}
            collectedChests={collectedChests}
            foundGaltzagorris={foundGaltzagorris}
            masteryScore={masteryScore}
            arenaRaceActive={arenaRaceActive}
            arenaRaceRingIndex={arenaRaceRingIndex}
            zientziaCompleted={zientziaCompleted}
          />
        ) : sceneId === 'etxea' ? (
          <InteriorScene
            textures={textures}
            language={language}
            runtimeRef={runtimeRef}
            earnedBadges={earnedBadges}
            homeTheme={homeTheme}
            ownedShopIds={ownedShopIds}
            gallery={gallery}
          />
        ) : sceneId === 'french' ? (
          <Place french={learned.french} lang={language} low={isSoftwareGl || graphicsQuality === 'low'} rt={runtimeRef} shadow={textures.contactShadow} />
        ) : sceneId === 'english' ? (
          <Harbour
            v={voyage}
            act={onClickInteractable}
            book={labs}
            lit={beacon.lit}
            low={isSoftwareGl || graphicsQuality === 'low'}
          />
        ) : sceneId === 'arte' ? (
          <GalleryScene gallery={gallery} current={lanterns.arte} lang={language} />
        ) : sceneId === 'arcade' ? (
          <ArcadeWorldScene
            textures={textures}
            language={language}
            runtimeRef={runtimeRef}
            graphicsQuality={graphicsQuality}
            isSoftwareGl={isSoftwareGl}
          />
        ) : (
          <ThemedWorldsScene
            worldId={sceneId}
            textures={textures}
            language={language}
            runtimeRef={runtimeRef}
            graphicsQuality={graphicsQuality}
            isSoftwareGl={isSoftwareGl}
            collectedRelics={collectedRelics}
            onBiomeToySolved={onBiomeToySolved}
            onBiomeToyToast={onBiomeToyToast}
          />
        )}
      </React.Suspense>
    </>
  );
};

export const WorldEngine: React.FC<WorldEngineProps> = ({
  sky,
  learned,
  onCourse,
  onBall,
  grand,
  trailsDone,
  onTrail,
  sceneId,
  graphicsQuality,
  skyPreset,
  language,
  cameraSensitivity,
  runtimeRef,
  paused,
  atlas,
  run,
  waterStage,
  questTargetPos,
  nearestTargetId,
  gallery,
  voyage,
  level,
  labs,
  beacon,
  lanterns,
  crystals,
  earnedBadges,
  ownedShopIds,
  collectedStars,
  collectedRelics,
  collectedChests,
  foundGaltzagorris,
  masteryScore,
  arenaRaceActive,
  arenaRaceRingIndex,
  zientziaCompleted,
  avatar,
  homeTheme,
  onClickInteractable,
  onInteractKey,
  onPauseKey,
  onRespawnKey,
  onHoverToggleKey,
  onEmoteKey,
  onGesturesKey,
  onCollectStar,
  onCollectRelic,
  onFindGaltzagorri,
  onArenaRingPass,
  onMelodySolved,
  onPortalEnter,
  onPortalReturn,
  onBiomeToySolved,
  onBiomeToyToast,
}) => {
  const isSoftwareGl = useMemo(
    () => (import.meta.env.DEV && location.search.includes('gpu') ? false : detectSoftwareWebGL()),
    [],
  );
  // Each step trades one effect for speed: glow, then grass, then leaves and resolution.
  const known = useMemo(() => recall(graphicsQuality), [graphicsQuality]);
  const [slow, setSlow] = useState(known?.slow ?? 0);
  const [res, setRes] = useState(known?.res ?? 1);
  const gate = useRef(newGate());
  // The world is prepared behind a curtain, and nothing is played until it opens.
  const [opening, setOpening] = useState(true);
  const openingRef = useRef(opening);
  openingRef.current = opening;
  const [share, setShare] = useState(0);
  const [plain, setPlain] = useState(false);
  // A bad moment while playing (another program, a download) must not leave the valley without grass for a week.
  const proven = useRef(known?.slow ?? null);
  const open = React.useCallback((found?: { slow: number }) => {
    if (found) proven.current = found.slow;
    gate.current.hold = gate.current.rush = false;
    setOpening(false);
  }, []);
  useEffect(() => {
    if (!opening) return;
    // Whatever happens, the game starts.
    const n = window.setTimeout(() => open(), 20000);
    return () => window.clearTimeout(n);
  }, [opening, open]);
  const judged = !isSoftwareGl && !import.meta.env.DEV;
  useEffect(() => {
    if (judged && !opening && proven.current !== null) remember(graphicsQuality, { res, slow: Math.min(slow, Math.max(1, proven.current)) });
  }, [judged, opening, graphicsQuality, res, slow]);
  const fxOn = !isSoftwareGl && graphicsQuality === 'high' && slow === 0;
  if (isSoftwareGl === null) throw new Error('WebGL 2 unavailable');
  const [contextLost, setContextLost] = useState(false);

  const interactCbRef = useRef(onInteractKey);
  interactCbRef.current = onInteractKey;
  const pauseCbRef = useRef(onPauseKey);
  pauseCbRef.current = onPauseKey;
  const respawnCbRef = useRef(onRespawnKey);
  respawnCbRef.current = onRespawnKey;
  const hoverCbRef = useRef(onHoverToggleKey);
  hoverCbRef.current = onHoverToggleKey;
  const emoteCbRef = useRef(onEmoteKey);
  emoteCbRef.current = onEmoteKey;
  const gesturesCbRef = useRef(onGesturesKey);
  gesturesCbRef.current = onGesturesKey;

  useEffect(() => {
    const clearHeldInput = () => {
      const input = runtimeRef.current.input;
      input.joystickX = input.joystickY = 0;
      input.forward = false;
      input.backward = false;
      input.left = false;
      input.right = false;
      input.sprint = false;
      input.jumpPressed = false;
      input.up = input.down = false;
    };

    const blurFocusedButton = () => {
      const active = document.activeElement;
      if (active instanceof HTMLButtonElement || active instanceof HTMLAnchorElement) {
        active.blur();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      // Native dialogs and embedded fullscreen studios (Korrika / Postals) own keyboard input while open.
      if (e.target instanceof Element && e.target.closest('dialog[open]')) return;
      if (document.querySelector('[data-capture-keyboard="true"]')) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (openingRef.current) return;
      const code = e.code;
      const key = e.key.toLowerCase();
      const input = runtimeRef.current.input;

      if (code === 'Escape' || key === 'escape') {
        if (!e.repeat) {
          e.preventDefault();
          pauseCbRef.current();
        }
        return;
      }

      // Allow E and Enter to advance open dialogues (handleInteract safely ignores other modals)
      if (code === 'KeyE' || key === 'e') {
        e.preventDefault();
        if (!e.repeat) {
          blurFocusedButton();
          interactCbRef.current();
        }
        return;
      }

      if (runtimeRef.current.controlsLocked) {
        // Let Enter advance dialogue cleanly when a dialogue box is open
        if ((code === 'Enter' || code === 'Space') && !e.repeat) {
          // Only intercept Space/Enter if no button inside a modal is actively focused
          if (!(document.activeElement instanceof HTMLButtonElement)) {
            interactCbRef.current();
          }
        }
        return;
      }

      // Gameplay movement & action keys: blur any previously clicked HUD button so Space never re-clicks it
      if (code === 'KeyW' || code === 'ArrowUp' || key === 'w' || key === 'arrowup') {
        e.preventDefault();
        blurFocusedButton();
        input.forward = true;
      } else if (code === 'KeyS' || code === 'ArrowDown' || key === 's' || key === 'arrowdown') {
        e.preventDefault();
        blurFocusedButton();
        input.backward = true;
      } else if (code === 'KeyA' || code === 'ArrowLeft' || key === 'a' || key === 'arrowleft') {
        e.preventDefault();
        blurFocusedButton();
        input.left = true;
      } else if (code === 'KeyD' || code === 'ArrowRight' || key === 'd' || key === 'arrowright') {
        e.preventDefault();
        blurFocusedButton();
        input.right = true;
      } else if (code === 'ShiftLeft' || code === 'ShiftRight' || key === 'shift') {
        input.sprint = true;
      } else if (code === 'Space' || key === ' ') {
        e.preventDefault();
        blurFocusedButton();
        input.up = true;
        if (!e.repeat) {
          input.jumpPressed = true;
        }
      } else if (code === 'KeyQ' || key === 'q') {
        input.down = true;
      } else if (code === 'KeyR' || key === 'r') {
        if (!e.repeat) {
          blurFocusedButton();
          respawnCbRef.current();
        }
      } else if (code === 'KeyV' || key === 'v') {
        if (!e.repeat) {
          blurFocusedButton();
          hoverCbRef.current();
        }
      } else if (code === 'KeyG' || key === 'g') {
        if (!e.repeat) {
          blurFocusedButton();
          gesturesCbRef.current();
        }
      } else if (code === 'KeyF' || key === 'f') {
        if (!e.repeat) {
          blurFocusedButton();
          emoteCbRef.current();
        }
      } else if (code === 'KeyC' || key === 'c') {
        if (!e.repeat) {
          blurFocusedButton();
          runtimeRef.current.cameraRecenterTimer = 0.48;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      const key = e.key.toLowerCase();
      const input = runtimeRef.current.input;

      if (code === 'KeyW' || code === 'ArrowUp' || key === 'w' || key === 'arrowup') {
        input.forward = false;
      } else if (code === 'KeyS' || code === 'ArrowDown' || key === 's' || key === 'arrowdown') {
        input.backward = false;
      } else if (code === 'KeyA' || code === 'ArrowLeft' || key === 'a' || key === 'arrowleft') {
        input.left = false;
      } else if (code === 'KeyD' || code === 'ArrowRight' || key === 'd' || key === 'arrowright') {
        input.right = false;
      } else if (code === 'ShiftLeft' || code === 'ShiftRight' || key === 'shift') {
        input.sprint = false;
      } else if (code === 'Space' || key === ' ') {
        input.up = false;
      } else if (code === 'KeyQ' || key === 'q') {
        input.down = false;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) clearHeldInput();
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', clearHeldInput);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('blur', clearHeldInput);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [runtimeRef]);

  // Keep UI text at native resolution while limiting the software renderer's pixel load.
  const screen = window.devicePixelRatio || 1;
  const dpr = isSoftwareGl
    ? Math.max(0.55, Math.min(1, Math.sqrt(420000 / (window.innerWidth * window.innerHeight))))
    : Math.max(0.7, Math.min(screen, graphicsQuality === 'low' ? 1 : graphicsQuality === 'medium' ? 1.6 : 2) * res);

  const lush = isSoftwareGl || graphicsQuality === 'low' || slow > 2 ? 0 : slow > 1 ? 1 : 2;
  const farPlane = graphicsQuality === 'low' ? 380 : 480;

  if (contextLost) {
    const ui = getUiCopy(language);
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#121d26] text-slate-100 p-6">
        <div className="max-w-md text-center space-y-3">
          <h2 className="text-xl font-semibold">{ui.webglLostTitle}</h2>
          <p className="text-sm text-slate-300">{ui.webglLostBody}</p>
          <button
            type="button"
            onClick={() => setContextLost(false)}
            className="px-5 py-2.5 rounded-lg bg-[#2ea873] text-slate-950 font-semibold text-sm hover:bg-[#38bd83] transition-colors"
          >
            {ui.webglRetry}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full relative outline-none"
      tabIndex={0}
      onPointerDown={(e) => {
        if (document.activeElement instanceof HTMLButtonElement) {
          document.activeElement.blur();
        }
        e.currentTarget.focus({ preventScroll: true });
      }}
    >
      <Curtain open={!opening} share={share} language={language} />
      <Canvas
        frameloop={paused && !opening ? 'never' : 'always'}
        shadows={!isSoftwareGl && graphicsQuality !== 'low'}
        dpr={dpr}
        camera={{ fov: 52, near: 0.2, far: farPlane, position: [0, 4.5, 16] }}
        gl={{
          antialias: !isSoftwareGl && graphicsQuality !== 'low',
          powerPreference: 'high-performance',
          toneMapping: THREE.NeutralToneMapping,
          toneMappingExposure: 0.92,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl, scene, camera }) => {
          if (import.meta.env.DEV) Object.assign(window, { __three: { gl, scene, camera } });
          const dom = gl.domElement;
          dom.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          dom.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
      >
        {opening && (
          <Opening
            gate={gate}
            scene={sceneId}
            level={{ res, slow }}
            effects={!isSoftwareGl && graphicsQuality === 'high'}
            measure={judged && !known}
            setLevel={(l) => (setRes(l.res), setSlow(l.slow))}
            step={setShare}
            done={open}
          />
        )}
        {judged && !opening && <Pace key={sceneId} res={res} setRes={setRes} onSlow={() => (fxOn ? setPlain(true) : setSlow((n) => Math.min(3, n + 1)))} />}
        {plain && fxOn && <Plainer ready={() => (setPlain(false), setSlow((n) => Math.max(1, n)), setRes(0.84))} />}
        <Batcher key={'batch-' + sceneId + (grand ?? '')} gate={gate} />
        <Distant key={'far-' + sceneId + (grand ?? '')} />
        <ShadowPace every={graphicsQuality === 'high' && slow === 0 ? 1 : 2} />
        {fxOn && (
          <React.Suspense fallback={null}>
            <PostFX gate={gate} />
          </React.Suspense>
        )}
        <SceneContents
          gate={gate}
          lush={lush}
          grand={grand}
          sky={sky}
          learned={learned}
          onCourse={onCourse}
          onBall={onBall}
          trailsDone={trailsDone}
          onTrail={onTrail}
          sceneId={sceneId}
          graphicsQuality={graphicsQuality}
          skyPreset={skyPreset}
          language={language}
          cameraSensitivity={cameraSensitivity}
          isSoftwareGl={isSoftwareGl}
          runtimeRef={runtimeRef}
          waterStage={waterStage}
          atlas={atlas}
          run={run}
          questTargetPos={questTargetPos}
          nearestTargetId={nearestTargetId}
          gallery={gallery}
          voyage={voyage}
          level={level}
          labs={labs}
          beacon={beacon}
          lanterns={lanterns}
          crystals={crystals}
          earnedBadges={earnedBadges}
          ownedShopIds={ownedShopIds}
          collectedStars={collectedStars}
          collectedRelics={collectedRelics}
          collectedChests={collectedChests}
          foundGaltzagorris={foundGaltzagorris}
          masteryScore={masteryScore}
          arenaRaceActive={arenaRaceActive}
          arenaRaceRingIndex={arenaRaceRingIndex}
          zientziaCompleted={zientziaCompleted}
          avatar={avatar}
          homeTheme={homeTheme}
          onClickInteractable={onClickInteractable}
          onCollectStar={onCollectStar}
          onCollectRelic={onCollectRelic}
          onFindGaltzagorri={onFindGaltzagorri}
          onArenaRingPass={onArenaRingPass}
          onMelodySolved={onMelodySolved}
          onPortalEnter={onPortalEnter}
          onPortalReturn={onPortalReturn}
          onBiomeToySolved={onBiomeToySolved}
          onBiomeToyToast={onBiomeToyToast}
        />
      </Canvas>
    </div>
  );
};

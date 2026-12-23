import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { AppLanguage } from '../../types/world';
import { GuardianId } from './game/guardians';
import { MathDifficulty } from './game/mathEngine';
import { getTopicOptionsForGuardian, TopicMode } from './game/questionEngine';
import {
  AccessoryId,
  createInitialRunStats,
  GamePlayMode,
  loadProgress,
  SpeedPreset,
} from './game/rules';
import { HudSnapshot, RunnerEngine } from './game/RunnerEngine';
import { TitleOverlay } from './components/TitleOverlay';
import { GameHud } from './components/GameHud';
import { GameOverModal, PauseModal } from './components/StatusModals';
import { computeKorrikaGureworldRewards, type KorrikaRunSummary } from './rewards';
import './korrika.css';

export interface KorrikaArcadeModalProps {
  language: AppLanguage;
  initialMuted: boolean;
  initialMusicEnabled: boolean;
  masterVolume: number;
  gureworldBestScore: number;
  onSyncAudio: (soundEnabled: boolean, musicEnabled: boolean) => void;
  onRunComplete: (summary: KorrikaRunSummary) => void;
  onClose: () => void;
}

export const KorrikaArcadeModal: React.FC<KorrikaArcadeModalProps> = ({
  language,
  initialMuted,
  initialMusicEnabled,
  masterVolume,
  gureworldBestScore,
  onSyncAudio,
  onRunComplete,
  onClose,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RunnerEngine | null>(null);
  const onRunCompleteRef = useRef(onRunComplete);
  const onSyncAudioRef = useRef(onSyncAudio);
  const onCloseRef = useRef(onClose);
  const guardianIdRef = useRef<GuardianId>('ku');

  onRunCompleteRef.current = onRunComplete;
  onSyncAudioRef.current = onSyncAudio;
  onCloseRef.current = onClose;

  const [guardianId, setGuardianId] = useState<GuardianId>('ku');
  const [playMode, setPlayMode] = useState<GamePlayMode>('aventura');
  const [topicMode, setTopicMode] = useState<TopicMode>('mixed');
  const [difficulty, setDifficulty] = useState<MathDifficulty>('medio');
  const [speedPreset, setSpeedPreset] = useState<SpeedPreset>('normal');
  const [accessory, setAccessory] = useState<AccessoryId>(
    () => loadProgress().selectedAccessory,
  );
  const [lastRewards, setLastRewards] = useState<{ xpEarned: number; coinsEarned: number } | null>(
    null,
  );

  const [hud, setHud] = useState<HudSnapshot>(() => {
    const progress = loadProgress();
    const mergedBest = Math.max(progress.bestScore, gureworldBestScore);
    return {
      phase: 'title',
      lane: 0,
      guardianId: 'ku',
      stats: createInitialRunStats('ku', mergedBest, 'normal', 0, 'aventura'),
      progress: { ...progress, bestScore: mergedBest },
      activeQuestion: null,
      questionProgress: 0,
      feedback: null,
      missionToast: null,
      eventBanner: null,
      bossState: null,
      muted: initialMuted,
      musicEnabled: initialMusicEnabled,
      hitFlash: 0,
    };
  });

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const initialProgress = loadProgress();
    const engine = new RunnerEngine(
      mountEl,
      {
        guardianId: 'ku',
        playMode: 'aventura',
        topicMode: 'mixed',
        difficulty: 'medio',
        speedPreset: 'normal',
        accessory: initialProgress.selectedAccessory,
      },
      (snapshot) => {
        setHud(snapshot);
      },
      {
        initialMuted,
        initialMusicEnabled,
        masterVolume,
        initialBestScore: gureworldBestScore,
        onRunComplete: (stats) => {
          const summary = computeKorrikaGureworldRewards(guardianIdRef.current, stats);
          if (summary.xpEarned > 0 || summary.coinsEarned > 0) {
            setLastRewards({ xpEarned: summary.xpEarned, coinsEarned: summary.coinsEarned });
            onRunCompleteRef.current(summary);
          }
        },
        onAudioChange: (muted, musicEnabled) => {
          onSyncAudioRef.current(!muted, musicEnabled);
        },
        onExitRequest: () => {
          onCloseRef.current();
        },
      },
    );
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // Mount RunnerEngine once for the modal session; callbacks stay fresh via refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectGuardian = useCallback((id: GuardianId) => {
    const defaultTopic = getTopicOptionsForGuardian(id).defaultTopic;
    guardianIdRef.current = id;
    setGuardianId(id);
    setTopicMode(defaultTopic);
    engineRef.current?.setConfig({ guardianId: id, topicMode: defaultTopic });
  }, []);

  const handleSelectPlayMode = useCallback((mode: GamePlayMode) => {
    setPlayMode(mode);
    engineRef.current?.setConfig({ playMode: mode });
  }, []);

  const handleSelectTopic = useCallback((mode: TopicMode) => {
    setTopicMode(mode);
    engineRef.current?.setConfig({ topicMode: mode });
  }, []);

  const handleSelectDifficulty = useCallback((diff: MathDifficulty) => {
    setDifficulty(diff);
    engineRef.current?.setConfig({ difficulty: diff });
  }, []);

  const handleSelectSpeed = useCallback((preset: SpeedPreset) => {
    setSpeedPreset(preset);
    engineRef.current?.setConfig({ speedPreset: preset });
  }, []);

  const handleSelectAccessory = useCallback((acc: AccessoryId) => {
    setAccessory(acc);
    engineRef.current?.setConfig({ accessory: acc });
  }, []);

  const handleStart = useCallback(() => {
    setLastRewards(null);
    engineRef.current?.startRun();
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.pause();
  }, []);

  const handleResume = useCallback(() => {
    engineRef.current?.resume();
  }, []);

  const handleFinishRun = useCallback(() => {
    engineRef.current?.finishRun();
  }, []);

  const handleReturnTitle = useCallback(() => {
    engineRef.current?.returnToTitle();
  }, []);

  const handleToggleMute = useCallback(() => {
    engineRef.current?.toggleMute();
  }, []);

  const handleExitArcade = useCallback(() => {
    if (engineRef.current && (hud.phase === 'playing' || hud.phase === 'paused')) {
      engineRef.current.returnToTitle();
    }
    onClose();
  }, [hud.phase, onClose]);

  const handleFrame = useCallback((frame: DOMRect) => {
    engineRef.current?.frameGuardian(frame);
  }, []);

  const handleRotate = useCallback((angle: number) => {
    engineRef.current?.rotateGuardian(angle);
  }, []);

  const handlePreview = useCallback((active: boolean) => {
    engineRef.current?.previewGuardian(active);
  }, []);

  return (
    <div
      className="korrika-root fixed inset-0 z-50 w-screen h-dvh overflow-hidden bg-[#1e407a]"
      data-capture-keyboard="true"
      data-testid="korrika-arcade-modal"
    >
      {/* Dedicated isolated WebGL canvas container */}
      <div
        ref={canvasMountRef}
        data-testid="game-canvas-mount"
        className="absolute inset-0 w-full h-full"
      />

      {hud.phase === 'title' && (
        <TitleOverlay
          language={language}
          onFrame={handleFrame}
          onRotate={handleRotate}
          onPreview={handlePreview}
          muted={hud.muted}
          onToggleMute={handleToggleMute}
          guardianId={guardianId}
          playMode={playMode}
          topicMode={topicMode}
          difficulty={difficulty}
          speedPreset={speedPreset}
          accessory={accessory}
          progress={hud.progress}
          bestScore={gureworldBestScore}
          onSelectGuardian={handleSelectGuardian}
          onSelectPlayMode={handleSelectPlayMode}
          onSelectTopic={handleSelectTopic}
          onSelectDifficulty={handleSelectDifficulty}
          onSelectSpeed={handleSelectSpeed}
          onSelectAccessory={handleSelectAccessory}
          onStart={handleStart}
          onExit={handleExitArcade}
        />
      )}

      {(hud.phase === 'playing' || hud.phase === 'paused') && (
        <GameHud
          language={language}
          hud={hud}
          onToggleMute={handleToggleMute}
          onToggleMusic={() => engineRef.current?.toggleMusic()}
          onPause={handlePause}
          onChooseLane={(lane) => engineRef.current?.chooseLane(lane)}
          onUsePotion={() => engineRef.current?.triggerPotion()}
          onTriggerHoverboard={() => engineRef.current?.triggerHoverboard()}
          onReplayAudio={() => engineRef.current?.replayAudioCue()}
          onMoveLeft={() => engineRef.current?.shiftLane(-1)}
          onMoveRight={() => engineRef.current?.shiftLane(1)}
          onJump={() => engineRef.current?.triggerJump()}
          onSlide={() => engineRef.current?.triggerSlide()}
        />
      )}

      {hud.phase === 'paused' && (
        <PauseModal
          language={language}
          guardianId={hud.guardianId}
          stats={hud.stats}
          onResume={handleResume}
          onRestart={handleStart}
          onFinishRun={handleFinishRun}
          onReturnTitle={handleReturnTitle}
          onExitArcade={handleExitArcade}
        />
      )}

      {hud.phase === 'gameover' && (
        <GameOverModal
          language={language}
          onListen={(question) => engineRef.current?.playQuestionAudio(question)}
          guardianId={hud.guardianId}
          stats={hud.stats}
          progress={hud.progress}
          gureworldRewards={lastRewards}
          onRestart={handleStart}
          onReturnTitle={handleReturnTitle}
          onExitArcade={handleExitArcade}
        />
      )}
    </div>
  );
};

export default KorrikaArcadeModal;

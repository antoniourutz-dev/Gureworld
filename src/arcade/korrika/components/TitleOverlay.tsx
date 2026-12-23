import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronsRight,
  CircleHelp,
  Flag,
  Gauge,
  Lock,
  Map,
  Play,
  Rotate3D,
  Shirt,
  Square,
  SlidersHorizontal,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AppLanguage } from '../../../types/world';
import { GUARDIANS, GUARDIAN_LIST, GuardianId } from '../game/guardians';
import { MathDifficulty } from '../game/mathEngine';
import { getTopicOptionsForGuardian, TopicMode } from '../game/questionEngine';
import {
  ACCESSORIES,
  AccessoryId,
  buildAdventurePlan,
  computeLevelFromXp,
  GamePlayMode,
  PersistedProgress,
  SpeedPreset,
} from '../game/rules';
import { getKorrikaCopy } from '../i18n';
import { GuardianPortrait } from './GuardianPortrait';

interface TitleOverlayProps {
  language: AppLanguage;
  guardianId: GuardianId;
  playMode: GamePlayMode;
  topicMode: TopicMode;
  difficulty: MathDifficulty;
  speedPreset: SpeedPreset;
  accessory: AccessoryId;
  progress: PersistedProgress;
  bestScore: number;
  onSelectGuardian: (id: GuardianId) => void;
  onSelectPlayMode: (mode: GamePlayMode) => void;
  onSelectTopic: (mode: TopicMode) => void;
  onSelectDifficulty: (diff: MathDifficulty) => void;
  onSelectSpeed: (preset: SpeedPreset) => void;
  onSelectAccessory: (acc: AccessoryId) => void;
  muted: boolean;
  onToggleMute: () => void;
  onFrame: (frame: DOMRect) => void;
  onRotate: (radians: number) => void;
  onPreview: (active: boolean) => void;
  onStart: () => void;
  onExit: () => void;
}

const DIFFICULTY_IDS: MathDifficulty[] = ['basico', 'medio', 'avanzado'];
const SPEED_IDS: SpeedPreset[] = ['entrenamiento', 'tranquilo', 'normal', 'rapido'];

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  language,
  guardianId,
  playMode,
  topicMode,
  difficulty,
  speedPreset,
  accessory,
  progress,
  bestScore,
  onSelectGuardian,
  onSelectPlayMode,
  onSelectTopic,
  onSelectDifficulty,
  onSelectSpeed,
  onSelectAccessory,
  onFrame,
  onRotate,
  onPreview,
  onStart,
  onExit,
  muted,
  onToggleMute,
}) => {
  const c = getKorrikaCopy(language);
  const locale = language === 'en' ? 'en-US' : 'es-ES';
  const activeGuardian = GUARDIANS[guardianId];
  const topicSpec = getTopicOptionsForGuardian(guardianId);
  const adventurePlan = buildAdventurePlan(guardianId);
  const level = computeLevelFromXp(progress.xp);
  const stage = useRef<HTMLDivElement>(null);
  const dragX = useRef(0);
  const [preview, setPreview] = useState(false);

  React.useEffect(() => {
    const element = stage.current!;
    const observer = new ResizeObserver(() => onFrame(element.getBoundingClientRect()));
    observer.observe(element);
    return () => observer.disconnect();
  }, [onFrame]);

  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<'race' | 'locker' | 'help'>('race');
  const open = (next: typeof panel) => {
    setPanel(next);
    dialog.current?.showModal();
  };

  const paceLabel = c.speedLabels[speedPreset];
  const topic = topicSpec.options.find((item) => item.id === topicMode);
  const bonus = c.guardianBonus[guardianId];
  const displayBest = Math.max(progress.bestScore, bestScore);

  return (
    <section className="lobby" aria-label="Korrika World">
      <header className="lobby-header">
        <button
          type="button"
          className="profile"
          onClick={() => open('locker')}
          aria-label={c.sheetLocker}
        >
          <Star fill="#ffcf39" color="#ffec94" size={27} />
          <span>
            {c.level} {level.level}
            <small>
              {level.currentLevelXp} / {level.nextLevelXp} XP
            </small>
            <i>
              <b style={{ width: (level.currentLevelXp / level.nextLevelXp) * 100 + '%' }} />
            </i>
          </span>
        </button>
        <div className="record">
          <Trophy size={21} color="#ffdc49" />
          {c.record} {displayBest.toLocaleString(locale)}
        </div>
        <button type="button" className="round" aria-label={c.accessories} onClick={() => open('locker')}>
          <Shirt />
        </button>
        <button
          type="button"
          className="round"
          aria-label={muted ? c.unmuteSound : c.muteSound}
          onClick={onToggleMute}
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </button>
        <button type="button" className="round" aria-label={c.howToPlay} onClick={() => open('help')}>
          <CircleHelp />
        </button>
        <button
          type="button"
          className="korrika-exit-btn"
          data-testid="korrika-exit-arcade"
          onClick={onExit}
          aria-label={c.backToArcade}
        >
          <ArrowLeft size={17} />
          <span>{c.exitArcade}</span>
        </button>
      </header>

      <h1 className="game-logo">
        <small>
          <i /> IkasiGune Arcade <i />
        </small>
        <span>KORRIKA</span>
        <strong>WORLD</strong>
      </h1>

      <div className="showcase">
        <div ref={stage} className="guardian-stage">
          <div
            className="turntable"
            aria-hidden="true"
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              dragX.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
              onRotate(((e.clientX - dragX.current) * 2 * Math.PI) / e.currentTarget.clientWidth);
              dragX.current = e.clientX;
            }}
          />
          <button
            type="button"
            className="show-action rotate"
            title={c.rotateHint}
            aria-label={c.rotate}
            onClick={() => onRotate(Math.PI / 2)}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
              e.preventDefault();
              onRotate((e.key === 'ArrowLeft' ? -1 : 1) * (Math.PI / 12));
            }}
          >
            <Rotate3D /> {c.rotate}
          </button>
          <button
            type="button"
            className="show-action preview"
            aria-pressed={preview}
            onClick={() => {
              onPreview(!preview);
              setPreview(!preview);
            }}
          >
            {preview ? <Square fill="currentColor" /> : <Play fill="currentColor" />}
            {preview ? c.stop : c.action}
          </button>
        </div>
        <div className="guardian-tag" aria-live="polite">
          <strong>{activeGuardian.name}</strong>
          <span>{bonus}</span>
        </div>
      </div>

      <div className="lobby-options">
        <div className="pick-title">{c.pickGuardian}</div>
        <div className="guardians" role="group" aria-label={c.pickGuardian}>
          {GUARDIAN_LIST.map((g) => (
            <button
              type="button"
              key={g.id}
              aria-pressed={g.id === guardianId}
              style={{ '--color': g.palette.cssPrimary, '--shine': g.palette.cssAccent } as React.CSSProperties}
              onClick={() => onSelectGuardian(g.id)}
            >
              <GuardianPortrait id={g.id} />
              <b>{g.name}</b>
              <small>{c.guardianShort[g.id]}</small>
              {g.id === guardianId && <Check size={20} strokeWidth={4} />}
            </button>
          ))}
        </div>

        <div className="modes">
          <button
            type="button"
            data-testid="mode-aventura"
            aria-pressed={playMode === 'aventura'}
            onClick={() => onSelectPlayMode('aventura')}
          >
            <Map />
            {c.modeAdventure}
          </button>
          <button
            type="button"
            data-testid="mode-libre"
            aria-pressed={playMode === 'libre'}
            onClick={() => {
              onSelectPlayMode('libre');
              open('race');
            }}
          >
            <Flag />
            {c.modeFree}
          </button>
        </div>

        <button type="button" className="setup" onClick={() => open('race')} aria-label={c.configureRace}>
          <Gauge size={19} /> {paceLabel} ·{' '}
          {playMode === 'aventura'
            ? `${adventurePlan.length} ${c.phases}`
            : `${topic?.label ?? ''} · ${c.difficultyLabels[difficulty]}`}
          <SlidersHorizontal size={19} />
        </button>

        <button type="button" data-start="true" className="go" onClick={onStart}>
          {speedPreset === 'entrenamiento' ? c.startTrain : c.startRun}{' '}
          <ChevronsRight size={34} strokeWidth={4} />
        </button>
      </div>

      <dialog
        ref={dialog}
        className="options-sheet"
        aria-labelledby="sheet-title"
        onClick={(e) => {
          if (e.currentTarget === e.target) dialog.current?.close();
        }}
      >
        <div>
          <header>
            <h2 id="sheet-title">
              {{ race: c.sheetRace, locker: c.sheetLocker, help: c.sheetHelp }[panel]}
            </h2>
            <button type="button" className="round" aria-label={c.close} onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </header>

          {panel === 'race' && (
            <>
              <h3>{c.paceTitle}</h3>
              <div className="choices">
                {SPEED_IDS.map((opt) => (
                  <button
                    type="button"
                    key={opt}
                    aria-pressed={speedPreset === opt}
                    onClick={() => onSelectSpeed(opt)}
                  >
                    {c.speedLabels[opt]}
                  </button>
                ))}
              </div>
              <p>{c.paceDesc[speedPreset]}</p>

              {playMode === 'aventura' ? (
                <div data-testid="adventure-roadmap">
                  <h3>
                    {adventurePlan.length} {c.phases} · {c.startsIn} {activeGuardian.world}
                  </h3>
                  <ol>
                    {adventurePlan.map((step) => (
                      <li key={step.id}>
                        <b>
                          {GUARDIANS[step.worldId].name} · {step.topicLabel}
                        </b>
                        <span>
                          {c.difficultyLabels[step.difficulty]} · {step.targetSolves} {c.challenges}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : (
                <>
                  <h3>{topicSpec.title}</h3>
                  <div className="choices">
                    {topicSpec.options.map((opt) => (
                      <button
                        type="button"
                        key={opt.id}
                        aria-pressed={topicMode === opt.id}
                        onClick={() => onSelectTopic(opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <h3>{c.difficultyTitle}</h3>
                  <div className="choices">
                    {DIFFICULTY_IDS.map((opt) => (
                      <button
                        type="button"
                        key={opt}
                        aria-pressed={difficulty === opt}
                        onClick={() => onSelectDifficulty(opt)}
                      >
                        {c.difficultyLabels[opt]}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </>
          )}

          {panel === 'locker' && (
            <>
              <h3>
                {activeGuardian.name} · {activeGuardian.bonusTitle}
              </h3>
              <p>{bonus}</p>
              <h3>
                {c.accessories} · {progress.totalSolved} {c.correctCount}
              </h3>
              <div className="lockers">
                {ACCESSORIES.map((item) => {
                  const remaining = item.unlockSolved - progress.totalSolved;
                  return (
                    <button
                      type="button"
                      key={item.id}
                      disabled={remaining > 0}
                      aria-pressed={accessory === item.id}
                      onClick={() => onSelectAccessory(item.id)}
                    >
                      {item.label}
                      {remaining > 0 && (
                        <small>
                          <Lock size={13} /> {c.remaining} {remaining}
                        </small>
                      )}
                    </button>
                  );
                })}
              </div>
              <h3>{c.myRecords}</h3>
              <p>
                {displayBest.toLocaleString(locale)} {c.points} · {c.streakOf} {progress.bestStreak} ·{' '}
                {progress.completedMissions} {c.missions}
              </p>
            </>
          )}

          {panel === 'help' && (
            <>
              <h3>{c.help1Title}</h3>
              <p>{c.help1Body}</p>
              <h3>{c.help2Title}</h3>
              <p>{c.help2Body}</p>
              <h3>{c.help3Title}</h3>
              <p>{c.help3Body}</p>
              <h3>{c.help4Title}</h3>
              <p>{c.help4Body}</p>
            </>
          )}

          <button type="button" className="go" onClick={() => dialog.current?.close()}>
            {c.done} <Check />
          </button>
        </div>
      </dialog>
    </section>
  );
};

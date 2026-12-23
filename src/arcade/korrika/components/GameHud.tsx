import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Flame,
  Magnet,
  Music,
  Pause,
  Target,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import type { AppLanguage } from '../../../types/world';
import type { HudSnapshot } from '../game/RunnerEngine';
import {
  ACADEMIC_MISTAKES_PER_LIFE,
  DISTRICT_META,
  earnedXp,
  LaneIndex,
  POTION_DURATION_SECONDS,
  POTION_MAX_CHARGE,
} from '../game/rules';
import { SUBJECT_ACCENT_HEX } from '../game/questionEngine';
import { getKorrikaCopy } from '../i18n';
import { CoinSvg, HeartSocketSvg, PotionVialSvg, ShieldSocketSvg } from './GameSvgIcons';

interface GameHudProps {
  language: AppLanguage;
  hud: HudSnapshot;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onPause: () => void;
  onUsePotion: () => void;
  onTriggerHoverboard: () => void;
  onReplayAudio: () => void;
  onChooseLane: (lane: LaneIndex) => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onJump: () => void;
  onSlide: () => void;
}

const lanes = [-1, 0, 1] as const;

export function GameHud({
  language,
  hud,
  onToggleMute,
  onToggleMusic,
  onPause,
  onUsePotion,
  onTriggerHoverboard,
  onReplayAudio,
  onChooseLane,
  onMoveLeft,
  onMoveRight,
  onJump,
  onSlide,
}: GameHudProps) {
  const c = getKorrikaCopy(language);
  const locale = language === 'en' ? 'en-US' : 'es-ES';
  const {
    stats,
    activeQuestion: question,
    questionProgress,
    feedback,
    eventBanner,
    missionToast,
    bossState,
    muted,
    musicEnabled,
    hitFlash,
  } = hud;
  const {
    mission,
    trainingMode,
    hoverboardRemaining,
    hoverboardCooldown,
    potionActiveRemaining,
    potionCharge,
    feverRemaining,
    multiplier2xRemaining,
    magnetRemaining,
  } = stats;
  const audio = question && (question.audioCueNotes?.length || question.audioCueHz);
  const boardTimer = Math.ceil(hoverboardRemaining || hoverboardCooldown);
  const inDanger = !trainingMode && stats.lives === 1 && stats.shields === 0;
  const phase = stats.playMode === 'aventura';

  return (
    <div
      className="race"
      inert={hud.phase === 'paused'}
      style={{
        boxShadow:
          hitFlash > 0.05 || inDanger
            ? 'inset 0 0 70px #ff204477'
            : feverRemaining > 0
              ? 'inset 0 0 70px #ffca2266'
              : undefined,
      }}
      onClick={(event) => (event.target as HTMLElement).closest('button')?.blur()}
    >
      <div className="race-stats">
        <div className="health">
          {trainingMode ? (
            <b>{c.trainingBadge}</b>
          ) : (
            <>
              <div aria-label={`${stats.lives}/${stats.maxLives}`}>
                {Array.from({ length: stats.maxLives }, (_, i) => (
                  <HeartSocketSvg key={i} filled={i < stats.lives} className="life" />
                ))}
                {stats.shields > 0 && (
                  <span>
                    <ShieldSocketSvg className="life" />
                    {stats.shields > 1 && stats.shields}
                  </span>
                )}
              </div>
              <small data-testid="mistakes-meter">
                {c.mistakes} {stats.academicMistakesMeter}/{ACADEMIC_MISTAKES_PER_LIFE}
              </small>
            </>
          )}
        </div>
        <div className="points">
          <b data-testid="hud-score">
            {Math.round(stats.score).toLocaleString(locale)} {c.pts}
          </b>
          <span>
            <CoinSvg className="coin" />
            {stats.coins}
            <span data-testid="hud-solved">
              <Check size={15} />
              {stats.solvedCount}
            </span>
            {stats.multiplier > 1 && <em>×{stats.multiplier}</em>}
          </span>
        </div>
      </div>

      <div className="race-menu">
        <button
          type="button"
          aria-label={musicEnabled ? c.muteMusic : c.unmuteMusic}
          onClick={onToggleMusic}
          aria-pressed={musicEnabled}
        >
          <Music />
        </button>
        <button
          type="button"
          aria-label={muted ? c.unmuteSound : c.muteSound}
          onClick={onToggleMute}
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </button>
        <button type="button" aria-label={c.pauseAria} onClick={onPause}>
          <Pause fill="currentColor" />
        </button>
      </div>

      <div className="race-meta">
        <div>
          {DISTRICT_META[stats.districtIndex].name.split('·')[0]} · {Math.round(stats.distance)} m ·{' '}
          {c.streak} {stats.streak} · +{earnedXp(stats)} XP
        </div>
        <div data-testid="hud-mission">
          <Target size={16} /> {mission.label} · {Math.min(mission.current, mission.target)}/{mission.target}
        </div>
      </div>

      <section className="challenge">
        <div
          className="task-card"
          data-testid="math-equation-banner"
          style={{ borderColor: question ? SUBJECT_ACCENT_HEX[question.subject] : undefined }}
        >
          <div className="phase-label">
            {question?.isReview ? (
              c.review
            ) : phase ? (
              <span data-testid="adventure-phase-tracker">
                {c.phase} {stats.phaseIndex + 1}/{stats.phaseTotal} · {stats.activePhaseLabel} ·{' '}
                {stats.phaseSolves}/{stats.phaseTargetSolves}
              </span>
            ) : (
              question && c.subjectLabels[question.subject]
            )}
            {bossState && (
              <b data-testid="boss-hud-bar">
                {c.drone} {bossState.hp}/{bossState.maxHp}
              </b>
            )}
          </div>
          {question && (
            <>
              <div className="prompt" aria-live="polite">
                <strong className={question.prompt.length > 12 ? 'long' : ''}>{question.prompt}</strong>
                {!!audio && (
                  <button
                    type="button"
                    aria-label={muted ? c.unmuteSound : c.replayAudio}
                    onClick={onReplayAudio}
                  >
                    {muted ? <VolumeX /> : <Volume2 />}
                  </button>
                )}
              </div>
              {question.hint && (trainingMode || question.isReview) && (
                <div className="hint">{question.hint}</div>
              )}
              <div className="time-left">
                <i style={{ transform: `scaleX(${1 - questionProgress})` }} />
              </div>
            </>
          )}
        </div>

        {question && (
          <div className="answers" role="group" aria-label={c.help1Title}>
            {lanes.map((lane, i) => (
              <button
                type="button"
                key={lane}
                aria-pressed={lane === hud.lane}
                onClick={() => onChooseLane(lane)}
                aria-keyshortcuts={String(i + 1)}
                className={question.choices[i].length > 5 ? 'word' : ''}
              >
                <kbd>{i + 1}</kbd>
                {question.choices[i]}
              </button>
            ))}
          </div>
        )}

        <div role="status" className="notifications">
          {feedback ? (
            <div data-testid="math-feedback" className={feedback.correct ? 'correct' : 'miss'}>
              {feedback.correct ? (feedback.isReview ? c.mastered : c.great) : c.solution}
              {feedback.equation}{' '}
              {feedback.correct
                ? '+' + feedback.points
                : feedback.lifeLostFromMistakes
                  ? c.minusLife
                  : ''}
            </div>
          ) : missionToast ? (
            <div data-testid="mission-toast">
              {c.missionComplete} +{missionToast.xp} XP
            </div>
          ) : (
            eventBanner &&
            stats.attemptedCount > 0 && (
              <div data-testid="event-banner">
                {eventBanner.title}
                <small>{eventBanner.subtitle}</small>
              </div>
            )
          )}
        </div>
      </section>

      <div className="powers">
        <button
          type="button"
          data-testid="hoverboard-btn"
          aria-label={c.board}
          disabled={boardTimer > 0}
          onClick={onTriggerHoverboard}
        >
          <Zap size={20} fill={hoverboardRemaining > 0 ? 'currentColor' : 'none'} />{' '}
          {boardTimer ? boardTimer + ' s' : c.board}
          <kbd>⇧</kbd>
        </button>
        <button
          type="button"
          aria-label="Potion (E)"
          disabled={potionCharge < POTION_MAX_CHARGE || potionActiveRemaining > 0}
          onClick={onUsePotion}
        >
          <PotionVialSvg
            className="potion"
            fillRatio={
              potionActiveRemaining
                ? potionActiveRemaining / POTION_DURATION_SECONDS
                : potionCharge / POTION_MAX_CHARGE
            }
          />
          {potionActiveRemaining
            ? Math.ceil(potionActiveRemaining) + ' s'
            : potionCharge + '/' + POTION_MAX_CHARGE}
          <kbd>E</kbd>
        </button>
      </div>

      <div className="boosts">
        {feverRemaining > 0 && (
          <span>
            <Flame size={16} />
            ×2 · {Math.ceil(feverRemaining)} s
          </span>
        )}
        {multiplier2xRemaining > 0 && <span>×2 · {Math.ceil(multiplier2xRemaining)} s</span>}
        {magnetRemaining > 0 && !feverRemaining && (
          <span>
            <Magnet size={15} /> {Math.ceil(magnetRemaining)} s
          </span>
        )}
      </div>

      <div className="steer">
        <button type="button" aria-label="Left" onClick={onMoveLeft}>
          <ArrowLeft />
        </button>
        <button type="button" aria-label="Right" onClick={onMoveRight}>
          <ArrowRight />
        </button>
        <button type="button" aria-label="Slide" onClick={onSlide}>
          <ArrowDown />
        </button>
        <button type="button" aria-label="Jump" onClick={onJump}>
          <ArrowUp />
        </button>
      </div>
    </div>
  );
}

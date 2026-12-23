import React from 'react';
import { ArrowLeft, CheckCircle2, Coins, Sparkles, Target } from 'lucide-react';
import type { AppLanguage } from '../../../types/world';
import { GUARDIANS, GuardianId } from '../game/guardians';
import {
  PortalQuestion,
  QuestionSubject,
  SUBJECT_ACCENT_HEX,
} from '../game/questionEngine';
import {
  computeAccuracyPercent,
  earnedXp,
  computeLevelFromXp,
  PersistedProgress,
  RunStats,
} from '../game/rules';
import { getKorrikaCopy } from '../i18n';
import { GuardianPortrait } from './GuardianPortrait';

interface PauseModalProps {
  language: AppLanguage;
  guardianId: GuardianId;
  stats: RunStats;
  onResume: () => void;
  onRestart: () => void;
  onFinishRun: () => void;
  onReturnTitle: () => void;
  onExitArcade: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  language,
  guardianId,
  stats,
  onResume,
  onRestart,
  onFinishRun,
  onReturnTitle,
  onExitArcade,
}) => {
  const c = getKorrikaCopy(language);
  const locale = language === 'en' ? 'en-US' : 'es-ES';
  const guardian = GUARDIANS[guardianId];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#071022]/72 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pause-title"
        className="w-full max-w-[395px] max-h-[92dvh] overflow-y-auto rounded-2xl border-2 border-[#6d8cc9] bg-[#122244] p-5 sm:p-6 shadow-[0_22px_54px_rgba(3,8,20,0.8)]"
      >
        <div className="flex items-center gap-3 mb-4">
          <GuardianPortrait id={guardianId} className="w-12 h-12 shrink-0" />
          <div>
            <h2 id="pause-title" className="font-display text-2xl font-bold text-white leading-tight">
              {c.pausedTitle}
            </h2>
            <p className="text-xs font-medium text-[#a5c0ed]">
              {guardian.name} ·{' '}
              {stats.playMode === 'aventura'
                ? `${c.phase} ${stats.phaseIndex + 1}/${stats.phaseTotal} (${stats.activePhaseLabel})`
                : guardian.world}
              {stats.trainingMode ? ` · ${c.speedLabels.entrenamiento}` : ''}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-3.5">
          <div className="rounded-xl bg-[#0d1934] border border-[#2a4275] p-2.5 text-center">
            <div className="text-[11px] font-semibold text-[#96b2e6]">{c.scoreLabel}</div>
            <div className="font-display text-lg font-bold text-[#ffe27a] tabular-nums">
              {Math.round(stats.score).toLocaleString(locale)}
            </div>
          </div>
          <div className="rounded-xl bg-[#0d1934] border border-[#2a4275] p-2.5 text-center">
            <div className="text-[11px] font-semibold text-[#96b2e6]">{c.solved}</div>
            <div className="font-display text-lg font-bold text-[#8ef5a8] tabular-nums">
              {stats.solvedCount}
            </div>
          </div>
          <div className="rounded-xl bg-[#0d1934] border border-[#2a4275] p-2.5 text-center">
            <div className="text-[11px] font-semibold text-[#96b2e6]">{c.xpEarned}</div>
            <div className="font-display text-lg font-bold text-[#7ad8ff] tabular-nums">
              +{earnedXp(stats)}
            </div>
          </div>
        </div>

        <div className="mb-4 flex items-center gap-2 rounded-xl bg-[#0d1830] border border-[#2a4275] px-3 py-2 text-xs text-[#d6e6ff]">
          {stats.mission.completed ? (
            <CheckCircle2 className="w-4 h-4 text-[#8df7b2] shrink-0" />
          ) : (
            <Target className="w-4 h-4 text-[#ffe07d] shrink-0" />
          )}
          <span className="truncate">{stats.mission.label}</span>
          <span className="ml-auto font-bold tabular-nums text-[#ffe07d]">
            {Math.min(stats.mission.current, stats.mission.target)}/{stats.mission.target}
          </span>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onResume();
            }}
            className="w-full py-3 px-4 rounded-xl bg-[#f5b427] hover:bg-[#ffc642] text-[#111c36] font-display text-lg font-bold border-2 border-[#fff0b3] shadow-[0_4px_0_#9e6809] cursor-pointer"
          >
            {c.resume}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="py-2.5 px-3 rounded-xl bg-[#1e366b] hover:bg-[#2a498c] text-white text-sm font-semibold border border-[#4f6da8] cursor-pointer"
            >
              {c.restart}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onFinishRun();
              }}
              className="py-2.5 px-3 rounded-xl bg-[#164a46] hover:bg-[#1e615c] text-[#d9fff8] text-sm font-semibold border border-[#3aa69b] cursor-pointer"
            >
              {c.viewSummary}
            </button>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onReturnTitle();
            }}
            className="w-full py-2 px-3 rounded-xl bg-[#17284d] hover:bg-[#213869] text-[#cfe0ff] text-xs font-semibold border border-[#3a558c] cursor-pointer"
          >
            {c.returnTitleSave}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onExitArcade();
            }}
            className="w-full py-2 px-3 rounded-xl bg-[#2a154d] hover:bg-[#3a1f69] text-[#f5d0fe] text-xs font-semibold border border-[#a855f7]/50 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {c.backToArcade}
          </button>
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  language: AppLanguage;
  onListen: (question: PortalQuestion) => void;
  guardianId: GuardianId;
  stats: RunStats;
  progress: PersistedProgress;
  gureworldRewards: { xpEarned: number; coinsEarned: number } | null;
  onRestart: () => void;
  onReturnTitle: () => void;
  onExitArcade: () => void;
}

const SUBJECT_ORDER: QuestionSubject[] = ['math', 'music', 'euskara'];

export const GameOverModal: React.FC<GameOverModalProps> = ({
  language,
  onListen,
  guardianId,
  stats,
  progress,
  gureworldRewards,
  onRestart,
  onReturnTitle,
  onExitArcade,
}) => {
  const c = getKorrikaCopy(language);
  const locale = language === 'en' ? 'en-US' : 'es-ES';
  const guardian = GUARDIANS[guardianId];
  const accuracy = computeAccuracyPercent(stats.solvedCount, stats.attemptedCount);
  const levelInfo = computeLevelFromXp(progress.xp);

  const activeMasterySubjects = SUBJECT_ORDER.filter(
    (s) => (progress.subjectMastery[s]?.attempted ?? 0) > 0,
  );

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#071022]/78 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gameover-title"
        className="w-full max-w-[446px] max-h-[92dvh] overflow-y-auto rounded-2xl border-2 border-[#7292d1] bg-[#122244] p-5 sm:p-6 shadow-[0_24px_60px_rgba(3,8,20,0.85)]"
      >
        <div className="flex items-center gap-3 mb-3.5">
          <GuardianPortrait id={guardianId} className="w-13 h-13 shrink-0" />
          <div>
            <h2
              id="gameover-title"
              className="font-display text-2xl font-bold text-[#ffe27a] leading-tight"
            >
              {c.greatRunWith} {guardian.name}!
            </h2>
            <p className="text-xs font-medium text-[#adc7f2]">
              {Math.round(stats.distance)} m · {c.maxStreak} {stats.maxStreak} ·{' '}
              {stats.playMode === 'aventura'
                ? `${c.phase} ${stats.phaseIndex + 1}/${stats.phaseTotal} (${stats.phasesCompleted} ${c.completedWord}) · `
                : ''}
              <span className="text-[#ffe27a] font-bold">+{earnedXp(stats)} XP</span>
            </p>
          </div>
        </div>

        {/* Synced Gureworld Rewards Banner */}
        {gureworldRewards && (
          <div className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-[#1c1045] via-[#2b1559] to-[#13354a] border border-[#e879f9]/50 px-3 py-2 text-xs">
            <span className="font-bold text-[#f5d0fe] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#fbbf24] shrink-0" />
              {c.gureworldRewardTitle}
            </span>
            <span className="flex items-center gap-2.5 font-extrabold tabular-nums">
              <span className="text-[#7ad8ff]">+{gureworldRewards.xpEarned} XP</span>
              <span className="text-[#fde047] inline-flex items-center gap-1">
                <Coins className="w-3.5 h-3.5" />+{gureworldRewards.coinsEarned}
              </span>
            </span>
          </div>
        )}

        {/* Explorer Level & Mission Badge */}
        <div className="mb-3.5 flex items-center justify-between gap-2 rounded-xl bg-[#0d1934] border border-[#2d4880] px-3 py-2 text-xs">
          <span className="flex items-center gap-1.5 font-bold text-[#ffe27a]">
            <Sparkles className="w-4 h-4 shrink-0" />
            {c.explorerLevel} {levelInfo.level}
          </span>
          <span className="text-[#9fc0f5] tabular-nums">
            {stats.mission.completed
              ? c.missionComplete
              : `${c.missionLabel}: ${Math.min(stats.mission.current, stats.mission.target)}/${stats.mission.target}`}
          </span>
        </div>

        {/* Mastery & Progress Stat Tiles */}
        <div className="grid grid-cols-3 gap-2.5 mb-3.5">
          <div className="rounded-xl bg-[#0d1934] border border-[#2d4880] p-2.5 text-center">
            <div className="text-[11px] font-semibold text-[#96b2e6]">{c.scoreLabel}</div>
            <div className="font-display text-xl font-bold text-[#ffe27a] tabular-nums">
              {Math.round(stats.score).toLocaleString(locale)}
            </div>
            <div className="text-[10px] text-[#88a4d9] tabular-nums">
              {c.bestLabel} {Math.round(stats.bestScore).toLocaleString(locale)}
            </div>
          </div>

          <div className="rounded-xl bg-[#0d1934] border border-[#2d4880] p-2.5 text-center">
            <div className="text-[11px] font-semibold text-[#96b2e6]">{c.solved}</div>
            <div className="font-display text-xl font-bold text-[#8ef5a8] tabular-nums">
              {stats.solvedCount}
            </div>
            <div className="text-[10px] text-[#88a4d9] tabular-nums">
              / {stats.attemptedCount} {c.ofChallenges}
            </div>
          </div>

          <div className="rounded-xl bg-[#0d1934] border border-[#2d4880] p-2.5 text-center">
            <div className="text-[11px] font-semibold text-[#96b2e6]">{c.accuracyLabel}</div>
            <div className="font-display text-xl font-bold text-[#7ad8ff] tabular-nums">
              {accuracy}%
            </div>
            <div className="text-[10px] text-[#88a4d9] tabular-nums">
              {stats.coins} {c.coinsLabel}
            </div>
          </div>
        </div>

        {/* Subject Mastery Progress Bars */}
        {activeMasterySubjects.length > 0 && (
          <div className="mb-3.5 rounded-xl bg-[#0d1830] border border-[#2a4275] p-3">
            <div className="text-[11px] font-semibold text-[#b8d0fa] mb-2">{c.masteryTitle}</div>
            <div className="space-y-1.5">
              {activeMasterySubjects.map((subj) => {
                const st = progress.subjectMastery[subj];
                const pct = computeAccuracyPercent(st.solved, st.attempted);
                return (
                  <div key={subj} className="flex items-center gap-2 text-xs">
                    <span className="w-22 font-semibold text-[#dbe9ff] truncate">
                      {c.subjectLabels[subj]}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-[#1a2f59] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(5, pct)}%`,
                          backgroundColor: SUBJECT_ACCENT_HEX[subj],
                        }}
                      />
                    </div>
                    <span className="w-10 text-right font-bold tabular-nums text-[#cfe0ff]">
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {stats.missedEquations.length > 0 && (
          <Practice language={language} mistakes={stats.missedEquations} onListen={onListen} />
        )}

        <div className="space-y-2.5">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            className="w-full py-3 px-5 rounded-xl bg-[#f5b427] hover:bg-[#ffc642] text-[#111c36] font-display text-xl font-bold border-2 border-[#fff0b3] shadow-[0_5px_0_#9e6809] cursor-pointer"
          >
            {c.playAgain}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onReturnTitle();
              }}
              className="py-2.5 px-3 rounded-xl bg-[#1a2f5c] hover:bg-[#24407a] text-[#d9e7ff] text-xs font-semibold border border-[#46649e] cursor-pointer"
            >
              {c.changeGuardian}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onExitArcade();
              }}
              className="py-2.5 px-3 rounded-xl bg-[#2a154d] hover:bg-[#3a1f69] text-[#f5d0fe] text-xs font-semibold border border-[#a855f7]/60 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {c.exitArcade}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

function Practice({
  language,
  mistakes,
  onListen,
}: {
  language: AppLanguage;
  mistakes: RunStats['missedEquations'];
  onListen: GameOverModalProps['onListen'];
}) {
  const c = getKorrikaCopy(language);
  const [index, setIndex] = React.useState(0);
  const [choice, setChoice] = React.useState<string>();
  const miss = mistakes[index];
  const q = miss?.question;
  const answered = choice !== undefined;
  const correct = choice === String(miss?.correct);

  return (
    <section
      className="mb-4 rounded-xl bg-[#0d1830] border border-[#324c82] p-3 text-center text-sm"
      aria-label={c.practiceTitle}
    >
      {!miss ? (
        <b className="text-green-300">{c.practiceDone}</b>
      ) : (
        <>
          <div className="text-xs font-bold text-cyan-200">
            {c.practiceTitle} · {index + 1}/{mistakes.length}
          </div>
          <div className="font-display font-semibold text-lg my-1">{miss.prompt}</div>
          {(q?.audioCueHz || q?.audioCueNotes) && (
            <button
              type="button"
              className="mb-2 underline text-cyan-200"
              onClick={() => onListen(q)}
            >
              {c.listenAgain}
            </button>
          )}
          {q && (
            <div className="grid grid-cols-3 gap-1">
              {q.choices.map((label) => (
                <button
                  type="button"
                  key={label}
                  disabled={answered}
                  onClick={() => setChoice(label)}
                  className={`rounded-lg min-h-11 p-1 font-bold wrap-anywhere ${
                    answered && label === q.correctLabel
                      ? 'bg-green-800'
                      : label === choice
                        ? 'bg-red-900'
                        : 'bg-[#21407a]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          {(!q || answered) && (
            <div role="status" className="mt-2">
              <div className="font-bold">
                {correct ? c.great : c.solution}
                {miss.fullEquation}
              </div>
              <div className="text-xs text-[#b8d0fa]">
                {c.chosenInRun} «{miss.chosen}».
              </div>
              <button
                type="button"
                className="mt-2 py-2 px-4 rounded-xl bg-[#2456bb] font-bold"
                onClick={() => {
                  setChoice(undefined);
                  setIndex(index + 1);
                }}
              >
                {index + 1 === mistakes.length ? c.finishPractice : c.nextChallenge}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

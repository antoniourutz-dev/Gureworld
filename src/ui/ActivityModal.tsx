import { Apply } from '../workshop/Apply';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Flame,
  Landmark,
  Lightbulb,
  Music,
  RotateCcw,
  Star,
  Sun,
  Volume2,
  Waves,
  Wind,
  X,
} from 'lucide-react';
import { AcademyId, AppLanguage, DifficultyLevel } from '../types/world';
import {
  BIRA_SENTENCE_STAGES,
  DOINU_PIANO_NOTES,
  DOINU_SEQUENCE_STAGES,
  EDUCATION_REWARDS,
  EducationEngine,
  HISTORIA_TIMELINE_STAGES,
  KU_BRIDGE_STAGES,
  ZIENTZIA_ENERGY_STAGES,
} from '../systems/EducationEngine';
import { translator } from '../valley/puzzles';
import { AudioManager, InstrumentVoice } from '../systems/AudioManager';
import { ZientziaMachine } from './explainers/ZientziaMachine';
import { NaturaGame } from './games/NaturaGame';

interface ActivityModalProps {
  activityId: AcademyId;
  language: AppLanguage;
  onClose: () => void;
  onComplete: (activityId: AcademyId, score: number, difficulty: DifficultyLevel) => void;
  onOpenExplainer: (academyId: AcademyId) => void;
}

export const ActivityModal: React.FC<ActivityModalProps> = ({
  activityId,
  language,
  onClose,
  onComplete,
  onOpenExplainer,
}) => {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(9, 15, 22, 0.8)' }}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto ikasi-scroll rounded-2xl border border-white/15 shadow-2xl text-slate-100"
        style={{ backgroundColor: '#131f2a' }}
      >
        {activityId === 'ku' && (
          <KuBridgeActivity
            onClose={onClose}
            onComplete={onComplete}
            onOpenExplainer={() => onOpenExplainer('ku')}
          />
        )}
        {activityId === 'doinu' && (
          <DoinuPianoActivity
            onClose={onClose}
            onComplete={onComplete}
            onOpenExplainer={() => onOpenExplainer('doinu')}
          />
        )}
        {activityId === 'bira' && (
          <BiraLanguageActivity
            onClose={onClose}
            onComplete={onComplete}
            onOpenExplainer={() => onOpenExplainer('bira')}
          />
        )}
        {activityId === 'zientzia' && (
          <ZientziaEnergyActivity onClose={onClose} onComplete={onComplete} />
        )}
        {activityId === 'natura' && (
          <NaturaGame
            language={language}
            onClose={onClose}
            onComplete={(score, diff) => onComplete('natura', score, diff)}
            onOpenExplainer={() => onOpenExplainer('natura')}
          />
        )}
        {activityId === 'historia' && (
          <HistoriaTimelineActivity
            language={language}
            onClose={onClose}
            onComplete={onComplete}
            onOpenExplainer={() => onOpenExplainer('historia')}
          />
        )}
        <Apply id={activityId} lang={language}/>
      </div>
    </div>
  );
};

const ActivityProgressStrip: React.FC<{
  total: number;
  currentIndex: number;
  stageSolved: boolean;
  streak: number;
  accentColor: string;
}> = ({ total, currentIndex, stageSolved, streak, accentColor }) => {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-1.5 flex-1">
        {Array.from({ length: total }, (_, idx) => {
          const isDone = idx < currentIndex || (idx === currentIndex && stageSolved);
          const isCurrent = idx === currentIndex && !stageSolved;
          return (
            <div
              key={idx}
              className="h-2 flex-1 rounded-full transition-all duration-300"
              style={{
                backgroundColor: isDone
                  ? accentColor
                  : isCurrent
                    ? `${accentColor}66`
                    : 'rgba(148, 163, 184, 0.2)',
              }}
            />
          );
        })}
      </div>
      <div className="flex items-center gap-2 text-xs font-mono-num shrink-0">
        <span className="text-slate-300">
          Fase {Math.min(total, currentIndex + 1)}/{total}
        </span>
        {streak >= 1 && (
          <span className="inline-flex items-center gap-1 font-bold text-amber-300">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            Racha ×{streak}
          </span>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   1. KU — CONSTRUCTOR DEL PUENTE MATEMÁTICO (BÁSICO + AVANZADO)
   ============================================================================ */
const KuBridgeActivity: React.FC<{
  onClose: () => void;
  onComplete: (id: AcademyId, score: number, diff: DifficultyLevel) => void;
  onOpenExplainer: () => void;
}> = ({ onClose, onComplete, onOpenExplainer }) => {
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('basico');
  const [stageIdx, setStageIdx] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const stages = useMemo(
    () => KU_BRIDGE_STAGES.filter((s) => s.difficulty === difficulty),
    [difficulty]
  );
  const stage = stages[stageIdx] ?? stages[0];

  const switchDifficulty = (next: DifficultyLevel) => {
    AudioManager.playUiClick();
    setDifficulty(next);
    setStageIdx(0);
    setSelectedIds([]);
    setShowHint(false);
    setFeedback(null);
    setMistakes(0);
    setStreak(0);
    setFinished(false);
  };

  const selectedPieces = selectedIds
    .map((id) => stage.availablePieces.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const currentSum = Number(selectedPieces.reduce((acc, p) => acc + p.length, 0).toFixed(2));

  const togglePiece = (id: string) => {
    if (feedback?.ok) return;
    AudioManager.playUiClick();
    setFeedback(null);
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= stage.requiredPieces) return prev;
      return [...prev, id];
    });
  };

  const handleValidate = () => {
    const res = EducationEngine.validateKuStage(stage, selectedIds);
    setFeedback({ ok: res.valid, text: res.feedback });
    if (res.valid) {
      setStreak((s) => s + 1);
      AudioManager.playSuccess();
    } else {
      setMistakes((m) => m + 1);
      setStreak(0);
      AudioManager.playError();
    }
  };

  const handleNext = () => {
    AudioManager.playUiClick();
    if (stageIdx + 1 < stages.length) {
      setStageIdx((i) => i + 1);
      setSelectedIds([]);
      setShowHint(false);
      setFeedback(null);
    } else {
      const score = Math.max(60, 100 - mistakes * 10);
      setFinished(true);
      onComplete('ku', score, difficulty);
    }
  };

  const remaining = Number((stage.targetSpanMeters-currentSum).toFixed(2));
  const fillPct = Math.min(130, (currentSum / stage.targetSpanMeters) * 100);
  const finalScore = Math.max(60, 100 - mistakes * 10);

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs font-medium text-sky-400">
            Ku · Matematikaren Akademia · {stage.conceptTag}
          </p>
          <h2 className="text-2xl font-bold text-white mt-0.5">
            Constructor del Puente Matemático
          </h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              AudioManager.playUiClick();
              onOpenExplainer();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sky-400/45 bg-sky-500/15 hover:bg-sky-500/25 text-xs font-semibold text-sky-200 transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Mates en la vida real
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Cerrar actividad"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Difficulty Selector */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0d1720] border border-white/10">
          <button
            type="button"
            onClick={() => switchDifficulty('basico')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              difficulty === 'basico'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Nivel Básico (Sumas y multiplicación)
          </button>
          <button
            type="button"
            onClick={() => switchDifficulty('avanzado')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              difficulty === 'avanzado'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Nivel Avanzado (Decimales y perímetro)
          </button>
        </div>

        <span className="text-xs font-mono-num text-slate-400">
          Reto {stageIdx + 1}/{stages.length}
        </span>
      </div>

      {!finished && (
        <ActivityProgressStrip
          total={stages.length}
          currentIndex={stageIdx}
          stageSolved={Boolean(feedback?.ok)}
          streak={streak}
          accentColor="#38bdf8"
        />
      )}

      {finished ? (
        <CompletionCard
          accentColor="#2b82d9"
          title="¡Puente de Ku completado!"
          badgeName="Insignia Ku Arkitektoa + Maqueta del Puente"
          score={finalScore}
          points={EDUCATION_REWARDS.ku.points}
          takeaways={stages.map((s) => s.studyTakeaway)}
          onReplay={() => switchDifficulty(difficulty)}
          onClose={onClose}
        />
      ) : (
        <>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-white">{stage.title}</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{stage.prompt}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-medium text-amber-300 hover:bg-white/10 shrink-0 transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              Pista de Kimu
            </button>
          </div>

          {showHint && (
            <div className="px-4 py-2.5 rounded-xl bg-amber-950/40 border border-amber-500/30 text-xs text-amber-200">
              {stage.operationHint}
            </div>
          )}

          {/* Interactive Bridge Blueprint */}
          <div className="rounded-xl border border-white/10 bg-[#0d1720] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-300 font-mono-num">
              <span>Objetivo: {stage.targetSpanMeters} m</span>
              <span>
                Suma actual: {currentSum} m · Piezas: {selectedPieces.length}/{stage.requiredPieces}
              </span>
            </div>

            <div className="relative h-28 rounded-lg bg-[#0a1219] border border-white/5 overflow-hidden flex items-center px-6">
              <div className="w-12 h-20 bg-[#4c5b66] rounded-r-md shrink-0 self-end border-t-2 border-slate-300/40" />
              <div className="flex-1 h-full relative flex flex-col justify-end pb-5 px-1">
                <div className="absolute top-2.5 inset-x-1 border-b border-dashed border-sky-400/50 text-center text-[11px] font-mono-num text-sky-300 pb-1">
                  {stage.targetSpanMeters} metros exactos
                </div>
                <div className="w-full h-9 bg-slate-900/80 rounded border border-white/10 flex items-center overflow-hidden">
                  {selectedPieces.map((piece) => {
                    const widthPct = (piece.length / stage.targetSpanMeters) * 100;
                    return (
                      <button
                        key={piece.id}
                        type="button"
                        onClick={() => togglePiece(piece.id)}
                        style={{ width: `${Math.min(100, widthPct)}%` }}
                        className="h-full bg-sky-600/85 hover:bg-sky-500 border-r border-slate-950 flex items-center justify-center text-xs font-semibold text-white transition-colors shrink-0"
                        title="Pulsa para retirar esta viga"
                      >
                        {piece.label}
                      </button>
                    );
                  })}
                </div>
                <div className="absolute bottom-0 inset-x-0 h-3 bg-cyan-800/60" />
              </div>
              <div className="w-12 h-20 bg-[#4c5b66] rounded-l-md shrink-0 self-end border-t-2 border-slate-300/40" />
            </div>

            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full transition-all duration-200"
                style={{
                  width: `${Math.min(100, fillPct)}%`,
                  backgroundColor:
                    currentSum === stage.targetSpanMeters
                      ? '#2ea873'
                      : currentSum > stage.targetSpanMeters
                        ? '#e0584c'
                        : '#2b82d9',
                }}
              />
            </div>
          </div>

          <p role="status" className="text-sm font-bold text-sky-200">
            {remaining===0 ? 'Longitud exacta' : remaining>0 ? `Faltan ${remaining} m` : `Sobran ${-remaining} m`}
            {' · '}{selectedIds.length===stage.requiredPieces
              ? remaining===0 ? 'Comprueba el puente' : 'Retira una viga para sustituirla'
              : `Por colocar · ${stage.requiredPieces-selectedIds.length}`}
          </p>
          {/* Available Pieces */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {stage.availablePieces.map((piece) => {
              const chosen = selectedIds.includes(piece.id);
              return (
                <button
                  key={piece.id}
                  type="button"
                  onClick={() => togglePiece(piece.id)}
                  aria-pressed={chosen}
                  disabled={feedback?.ok || (!chosen && selectedIds.length===stage.requiredPieces)}
                  className={`px-3.5 py-3 rounded-xl border text-left transition-colors disabled:opacity-60 ${
                    chosen
                      ? 'bg-sky-600/25 border-sky-400 text-white'
                      : 'bg-[#1a2936] border-white/10 text-slate-200 hover:border-white/25'
                  }`}
                >
                  <div className="text-lg font-bold font-mono-num">{piece.label}</div>
                  <div className="text-xs text-slate-400">{piece.material}</div>
                </button>
              );
            })}
          </div>

          {feedback && (
            <div
              className={`p-3.5 rounded-xl border text-sm space-y-1 ${
                feedback.ok
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                  : 'bg-amber-950/60 border-amber-500/40 text-amber-200'
              }`}
            >
              <div>{feedback.text}</div>
              {feedback.ok && (
                <div className="text-xs text-emerald-300/90 pt-0.5">
                  Idea clave: {stage.studyTakeaway}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={feedback?.ok}
              onClick={() => {
                setSelectedIds([]);
                setFeedback(null);
              }}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              Limpiar piezas
            </button>

            {feedback?.ok ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-lg bg-[#2ea873] hover:bg-[#38bd83] text-slate-950 font-semibold text-sm transition-colors"
              >
                {stageIdx + 1 < stages.length ? 'Siguiente tramo' : 'Finalizar puente'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleValidate}
                className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors"
              >
                Comprobar puente
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

/* ============================================================================
   2. DOINU — ESTUDIO MUSICAL (PIANO, TXALAPARTA, CRISTAL + 2 NIVELES)
   ============================================================================ */
const DoinuPianoActivity: React.FC<{
  onClose: () => void;
  onComplete: (id: AcademyId, score: number, diff: DifficultyLevel) => void;
  onOpenExplainer: () => void;
}> = ({ onClose, onComplete, onOpenExplainer }) => {
  const [mode, setMode] = useState<'challenge' | 'free'>('challenge');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('basico');
  const [voice, setVoice] = useState<InstrumentVoice>('piano');
  const [stageIdx, setStageIdx] = useState(0);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [enteredNotes, setEnteredNotes] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);

  const highlightTimer=useRef<number|undefined>(undefined);
  const [slowDemo, setSlowDemo] = useState(false);
  const timeoutsRef = useRef<number[]>([]);
  const stages = useMemo(
    () => DOINU_SEQUENCE_STAGES.filter((s) => s.difficulty === difficulty),
    [difficulty]
  );
  const stage = stages[stageIdx] ?? stages[0];

  const clearTimers = useCallback(() => {
    window.clearTimeout(highlightTimer.current);
    timeoutsRef.current.forEach((t) => window.clearTimeout(t));
    timeoutsRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const switchDifficulty = (next: DifficultyLevel) => {
    clearTimers();
    setIsPlayingDemo(false);
    setActiveNoteId(null);
    AudioManager.playUiClick();
    setDifficulty(next);
    setStageIdx(0);
    setEnteredNotes([]);
    setFeedback(null);
    setMistakes(0);
    setFinished(false);
    setMode('challenge');
  };

  const playDemoSequence = useCallback(() => {
    clearTimers();
    setIsPlayingDemo(true);
    setEnteredNotes([]);
    setFeedback(null);

    const beat = slowDemo ? 850 : 520;
    stage.sequence.forEach((noteId, idx) => {
      const note = DOINU_PIANO_NOTES.find((n) => n.id === noteId);
      const t1 = window.setTimeout(() => {
        if (note) {
          AudioManager.playPianoNote(note.freq, 0.72, 0.36, voice);
          setActiveNoteId(note.id);
        }
      }, idx * beat + 100);

      const t2 = window.setTimeout(() => {
        setActiveNoteId(null);
      }, idx * beat + beat - 60);

      timeoutsRef.current.push(t1, t2);
    });

    const tEnd = window.setTimeout(() => {
      setIsPlayingDemo(false);
    }, stage.sequence.length * beat + 100);
    timeoutsRef.current.push(tEnd);
  }, [clearTimers, stage.sequence, voice, slowDemo]);

  const triggerNote = useCallback(
    (noteId: string) => {
      if (isPlayingDemo) return;
      const note = DOINU_PIANO_NOTES.find((n) => n.id === noteId);
      if (!note) return;

      AudioManager.playPianoNote(note.freq, 0.85, 0.38, voice);
      setActiveNoteId(noteId);
      window.clearTimeout(highlightTimer.current);
      highlightTimer.current = window.setTimeout(() => {
        setActiveNoteId((cur) => (cur === noteId ? null : cur));
      }, 220);

      if (mode === 'free' || finished || feedback?.ok) return;

      const nextPos = enteredNotes.length;
      const expected = stage.sequence[nextPos];
      if (noteId === expected) {
        const nextEntered = [...enteredNotes, noteId];
        setFeedback(null);
        setEnteredNotes(nextEntered);
        if (nextEntered.length === stage.sequence.length) {
          setFeedback({
            ok: true,
            text: `¡Bravo! Has interpretado "${stage.title}" con gran oído musical.`,
          });
          timeoutsRef.current.push(window.setTimeout(() => AudioManager.playSuccess(), 260));
        }
      } else {
        setMistakes((m) => m + 1);
        const expectedNote = DOINU_PIANO_NOTES.find((n) => n.id === expected);
        setFeedback({
          ok: false,
          text: `Tocaste ${note.label}. Prueba con ${expectedNote?.label ?? expected} en el paso ${nextPos+1}. Conservas las notas anteriores.`,
        });
      }
    },
    [enteredNotes, feedback?.ok, finished, isPlayingDemo, mode, stage.sequence, stage.title, voice]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key.toUpperCase();
      const note = DOINU_PIANO_NOTES.find((n) => n.keyHint === k);
      if (note) {
        e.preventDefault();
        triggerNote(note.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [triggerNote]);

  const handleNext = () => {
    AudioManager.playUiClick();
    if (stageIdx + 1 < stages.length) {
      setStageIdx((i) => i + 1);
      setEnteredNotes([]);
      setFeedback(null);
    } else {
      const score = Math.max(60, 100 - mistakes * 8);
      setFinished(true);
      onComplete('doinu', score, difficulty);
    }
  };

  const whiteKeys = DOINU_PIANO_NOTES.filter((n) => !n.isSharp);
  const blackKeyPositions: Record<string, number> = {
    'C#4': 0,
    'D#4': 1,
    'F#4': 3,
    'G#4': 4,
    'A#4': 5,
  };
  const finalScore = Math.max(60, 100 - mistakes * 8);

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs font-medium text-amber-400">
            Doinu · Musika Akademia · {stage.conceptTag}
          </p>
          <h2 className="text-2xl font-bold text-white mt-0.5">
            Estudio Musical de Doinu
          </h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              AudioManager.playUiClick();
              onOpenExplainer();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25 text-xs font-semibold text-amber-200 transition-colors whitespace-nowrap"
          >
            <Music className="w-3.5 h-3.5" />
            Partitura e instrumentos
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Cerrar actividad"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mode, Difficulty & Instrument Voice Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-2.5">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0d1720] border border-white/10">
          <button
            type="button"
            onClick={() => switchDifficulty('basico')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              mode === 'challenge' && difficulty === 'basico'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Básico
          </button>
          <button
            type="button"
            onClick={() => switchDifficulty('avanzado')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              mode === 'challenge' && difficulty === 'avanzado'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Avanzado
          </button>
          <button
            type="button"
            onClick={() => {
              clearTimers();
              setIsPlayingDemo(false);
              setActiveNoteId(null);
              setFinished(false);
              setMode('free');
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              mode === 'free'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Modo Libre
          </button>
        </div>

        {/* Instrument Voice Selector */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0d1720] border border-white/10">
          {(
            [
              ['piano', 'Piano'],
              ['txalaparta', 'Txalaparta'],
              ['crystal', 'Cristal'],
            ] as [InstrumentVoice, string][]
          ).map(([vId, vLabel]) => (
            <button
              key={vId}
              type="button"
              onClick={() => {
                setVoice(vId);
                AudioManager.playPianoNote(392, 0.45, 0.3, vId);
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                voice === vId ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {vLabel}
            </button>
          ))}
        </div>

        {mode === 'challenge' && !finished && (
          <button type="button" disabled={isPlayingDemo} aria-pressed={slowDemo}
            className="px-3 py-2 text-xs rounded-lg bg-white/10 text-amber-100 aria-pressed:bg-amber-800"
            onClick={()=>setSlowDemo(v=>!v)}>{slowDemo?'Ritmo lento':'Ritmo normal'}</button>
        )}
        {mode === 'challenge' && !finished && (
          <button
            type="button"
            onClick={playDemoSequence}
            disabled={isPlayingDemo}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-semibold text-xs transition-colors"
          >
            <Volume2 className="w-4 h-4" />
            {isPlayingDemo ? 'Escuchando...' : 'Escuchar melodía'}
          </button>
        )}
      </div>

      {mode === 'challenge' && !finished && (
        <ActivityProgressStrip
          total={stages.length}
          currentIndex={stageIdx}
          stageSolved={Boolean(feedback?.ok)}
          streak={mistakes === 0 ? stageIdx + (feedback?.ok ? 1 : 0) : 0}
          accentColor="#f59e0b"
        />
      )}

      {finished && mode === 'challenge' ? (
        <CompletionCard
          accentColor="#d97b2b"
          title="¡Reto musical de Doinu superado!"
          badgeName="Insignia Doinu Musikaria + Diapasón de Bronce"
          score={finalScore}
          points={EDUCATION_REWARDS.doinu.points}
          takeaways={stages.map((s) => s.studyTakeaway)}
          onReplay={() => switchDifficulty(difficulty)}
          onClose={onClose}
        />
      ) : (
        <>
          {mode === 'challenge' ? (
            <div className="rounded-xl border border-white/10 bg-[#0d1720] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-white">{stage.title}</h3>
                <span className="text-xs font-mono-num text-slate-400">
                  Melodía {stageIdx + 1}/{stages.length} · Notas {enteredNotes.length}/{stage.sequence.length}
                </span>
              </div>
              <p className="text-sm text-slate-300">{stage.hint}</p>
              <div className="flex items-center flex-wrap gap-2 pt-1">
                {stage.sequence.map((noteId, idx) => {
                  const done = idx < enteredNotes.length;
                  const note = DOINU_PIANO_NOTES.find((n) => n.id === noteId);
                  return (
                    <div
                      key={idx}
                      className={`px-3 py-1 rounded-md text-xs font-semibold font-mono-num border ${
                        done
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-slate-800/80 border-white/10 text-slate-400'
                      }`}
                    >
                      {done ? note?.label : `Nota ${idx + 1}`}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-white/10 bg-[#0d1720] p-4 text-sm text-slate-300 flex items-center gap-3">
              <Music className="w-5 h-5 text-amber-400 shrink-0" />
              <span>
                Cambia entre Piano, Txalaparta vasca y Cristal, y toca libremente con clic, tacto o teclas A–K.
              </span>
            </div>
          )}

          {/* Interactive 13-key Synthesized Piano */}
          <div className="relative select-none rounded-xl bg-[#0b1117] border border-white/10 p-4 pt-5">
            <div className="relative h-44 flex">
              {whiteKeys.map((note) => {
                const isActive = activeNoteId === note.id;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={(e)=>{if(e.detail===0)triggerNote(note.id)}}
                    onPointerDown={() => triggerNote(note.id)}
                    className={`flex-1 h-full border border-slate-300/80 rounded-b-lg flex flex-col justify-end items-center pb-3 transition-colors ${
                      isActive
                        ? 'bg-amber-300 text-slate-950'
                        : 'bg-[#f6f5f0] hover:bg-amber-50 text-slate-800'
                    }`}
                  >
                    <span className="text-xs font-bold">{note.label}</span>
                    <span className="text-[10px] text-slate-500 font-mono-num mt-0.5">
                      {note.keyHint}
                    </span>
                  </button>
                );
              })}

              {DOINU_PIANO_NOTES.filter((n) => n.isSharp).map((note) => {
                const slot = blackKeyPositions[note.id];
                const leftPct = ((slot + 0.68) / whiteKeys.length) * 100;
                const isActive = activeNoteId === note.id;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={(e)=>{if(e.detail===0)triggerNote(note.id)}}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      triggerNote(note.id);
                    }}
                    style={{ left: `${leftPct}%`, width: `${(0.64 / whiteKeys.length) * 100}%` }}
                    className={`absolute top-0 h-28 rounded-b-md z-10 border border-slate-950 flex flex-col justify-end items-center pb-2 transition-colors ${
                      isActive
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-[#1c242d] hover:bg-[#2a3642] text-slate-200'
                    }`}
                  >
                    <span className="text-[10px] font-semibold">{note.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {feedback && mode === 'challenge' && (
            <div
              className={`p-3.5 rounded-xl border text-sm space-y-1 ${
                feedback.ok
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                  : 'bg-amber-950/60 border-amber-500/40 text-amber-200'
              }`}
            >
              <div>{feedback.text}</div>
              {feedback.ok && (
                <div className="text-xs text-emerald-300/90 pt-0.5">
                  Idea clave: {stage.studyTakeaway}
                </div>
              )}
            </div>
          )}

          {feedback?.ok && mode === 'challenge' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-lg bg-[#2ea873] hover:bg-[#38bd83] text-slate-950 font-semibold text-sm transition-colors"
              >
                {stageIdx + 1 < stages.length ? 'Siguiente melodía' : 'Completar desafío'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

/* ============================================================================
   3. BIRA — TALLER DE EUSKERA + GLOSARIO INTERACTIVO (BÁSICO + AVANZADO)
   ============================================================================ */
const BiraLanguageActivity: React.FC<{
  onClose: () => void;
  onComplete: (id: AcademyId, score: number, diff: DifficultyLevel) => void;
  onOpenExplainer: () => void;
}> = ({ onClose, onComplete, onOpenExplainer }) => {
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('basico');
  const [stageIdx, setStageIdx] = useState(0);
  const [placedIndices, setPlacedIndices] = useState<number[]>([]);
  const [showGlossary, setShowGlossary] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);

  const stages = useMemo(
    () => BIRA_SENTENCE_STAGES.filter((s) => s.difficulty === difficulty),
    [difficulty]
  );
  const stage = stages[stageIdx] ?? stages[0];
  const builtWords = placedIndices.map((idx) => stage.scrambled[idx]);
  const firstMismatch = builtWords.findIndex((word,i)=>word!==stage.correctOrder[i]);

  const switchDifficulty = (next: DifficultyLevel) => {
    AudioManager.playUiClick();
    setDifficulty(next);
    setStageIdx(0);
    setPlacedIndices([]);
    setShowGlossary(false);
    setFeedback(null);
    setMistakes(0);
    setFinished(false);
  };

  const addWord = (idx: number) => {
    if (feedback?.ok || placedIndices.includes(idx)) return;
    AudioManager.playUiClick();
    setFeedback(null);
    setPlacedIndices((prev) => [...prev, idx]);
  };

  const removeWordAt = (slot: number) => {
    if (feedback?.ok) return;
    AudioManager.playUiClick();
    setFeedback(null);
    setPlacedIndices((prev) => prev.filter((_, i) => i !== slot));
  };

  const handleCheck = () => {
    const res = EducationEngine.validateBiraStage(stage, builtWords);
    setFeedback({ ok: res.valid, text: res.feedback });
    if (res.valid) {
      AudioManager.playSuccess();
    } else {
      setMistakes((m) => m + 1);
      AudioManager.playError();
    }
  };

  const handleNext = () => {
    AudioManager.playUiClick();
    if (stageIdx + 1 < stages.length) {
      setStageIdx((i) => i + 1);
      setPlacedIndices([]);
      setFeedback(null);
    } else {
      const score = Math.max(60, 100 - mistakes * 10);
      setFinished(true);
      onComplete('bira', score, difficulty);
    }
  };

  const finalScore = Math.max(60, 100 - mistakes * 10);

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs font-medium text-emerald-400">
            Bira · Euskararen Akademia · {stage.conceptTag}
          </p>
          <h2 className="text-2xl font-bold text-white mt-0.5">
            Taller de Euskera y Glosario Vivo
          </h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              AudioManager.playUiClick();
              onOpenExplainer();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-400/45 bg-emerald-500/15 hover:bg-emerald-500/25 text-xs font-semibold text-emerald-200 transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Mitología vasca
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Cerrar actividad"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Difficulty + Glossary Toggle */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0d1720] border border-white/10">
          <button
            type="button"
            onClick={() => switchDifficulty('basico')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              difficulty === 'basico'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Nivel Básico
          </button>
          <button
            type="button"
            onClick={() => switchDifficulty('avanzado')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              difficulty === 'avanzado'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Nivel Avanzado
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowGlossary((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 text-xs font-medium text-emerald-300 hover:bg-white/10 transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5" />
          {showGlossary ? 'Ocultar glosario' : 'Ver glosario de palabras'}
        </button>
      </div>

      {!finished && (
        <ActivityProgressStrip
          total={stages.length}
          currentIndex={stageIdx}
          stageSolved={Boolean(feedback?.ok)}
          streak={mistakes === 0 ? stageIdx + (feedback?.ok ? 1 : 0) : 0}
          accentColor="#34d399"
        />
      )}

      {finished ? (
        <CompletionCard
          accentColor="#369964"
          title="¡Zorionak! Taller de Bira superado"
          badgeName="Insignia Bira Hizlaria + Libro Tallado de Bira"
          score={finalScore}
          points={EDUCATION_REWARDS.bira.points}
          takeaways={stages.map((s) => `${s.correctOrder.join(' ')} → ${s.spanishMeaning}`)}
          onReplay={() => switchDifficulty(difficulty)}
          onClose={onClose}
        />
      ) : (
        <>
          <div className="rounded-xl border border-white/10 bg-[#0d1720] p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Construye en euskera:</span>
              <span className="font-mono-num">
                Frase {stageIdx + 1}/{stages.length}
              </span>
            </div>
            <p className="text-lg font-semibold text-white">«{stage.spanishMeaning}»</p>
            <p className="text-xs text-emerald-300/90 pt-1">Clave gramatical: {stage.grammarTip}</p>
          </div>

          {showGlossary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-xl bg-[#0c1a1c] border border-emerald-500/25">
              {Object.entries(stage.glossary).map(([eu, es]) => (
                <div key={eu} className="text-xs">
                  <div className="font-bold text-emerald-300">{eu}</div>
                  <div className="text-slate-300">{es}</div>
                </div>
              ))}
            </div>
          )}

          {/* Sentence Slot */}
          <div className="space-y-2">
            <p className="text-xs text-slate-400">Tu frase (pulsa una palabra para devolverla):</p>
            <div className="min-h-[64px] rounded-xl border border-white/15 bg-[#0a131b] p-3 flex flex-wrap items-center gap-2">
              {builtWords.length === 0 ? (
                <span className="text-sm text-slate-500">
                  Pulsa las palabras de abajo en el orden correcto...
                </span>
              ) : (
                builtWords.map((word, slot) => (
                  <button
                    key={`${word}-${slot}`}
                    type="button"
                    onClick={() => removeWordAt(slot)}
                    disabled={feedback?.ok}
                    style={feedback && slot===firstMismatch ? {outline:'2px solid #ffc254'} : undefined}
                    className="px-3.5 py-2 rounded-lg bg-emerald-600/30 border border-emerald-400/60 text-white font-semibold text-sm hover:bg-emerald-600/45 transition-colors"
                  >
                    {word}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Word Bank */}
          <div className="flex flex-wrap gap-2.5">
            {stage.scrambled.map((word, idx) => {
              const used = placedIndices.includes(idx);
              return (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  disabled={used}
                  onClick={() => addWord(idx)}
                  className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors ${
                    used
                      ? 'bg-slate-900/40 border-white/5 text-slate-600 cursor-default'
                      : 'bg-[#1a2936] border-white/15 text-slate-100 hover:border-emerald-400/60 hover:bg-[#203443]'
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>

          {feedback && (
            <div
              className={`p-3.5 rounded-xl border text-sm ${
                feedback.ok
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                  : 'bg-amber-950/60 border-amber-500/40 text-amber-200'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={feedback?.ok}
              onClick={() => {
                setPlacedIndices(feedback && firstMismatch>0 ? placedIndices.slice(0,firstMismatch) : []);
                setFeedback(null);
              }}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              {feedback && firstMismatch>0 ? `Corregir desde la palabra ${firstMismatch+1}` : 'Vaciar frase'}
            </button>

            {feedback?.ok ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-lg bg-[#2ea873] hover:bg-[#38bd83] text-slate-950 font-semibold text-sm transition-colors"
              >
                {stageIdx + 1 < stages.length ? 'Siguiente frase' : 'Finalizar taller'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCheck}
                disabled={builtWords.length!==stage.correctOrder.length}
                className="px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors disabled:opacity-50"
              >
                Comprobar frase
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

/* ============================================================================
   4. ZIENTZIA GUNEA — SIMULADOR DE ENERGÍA LIMPIA (NUEVO)
   ============================================================================ */
const ZientziaEnergyActivity: React.FC<{
  onClose: () => void;
  onComplete: (id: AcademyId, score: number, diff: DifficultyLevel) => void;
}> = ({ onClose, onComplete }) => {
  const [stageIdx, setStageIdx] = useState(0);
  const [windUnits, setWindUnits] = useState(1);
  const [solarUnits, setSolarUnits] = useState(1);
  const [hydroUnits, setHydroUnits] = useState(1);
  const [showHint, setShowHint] = useState(false);
  const [showMachine, setShowMachine] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);

  const stage = ZIENTZIA_ENERGY_STAGES[stageIdx];
  const usedUnits = windUnits + solarUnits + hydroUnits;
  const windKw = windUnits * stage.windOutputPerUnit;
  const solarKw = solarUnits * stage.solarOutputPerUnit;
  const hydroKw = hydroUnits * stage.hydroOutputPerUnit;
  const totalKw = windKw + solarKw + hydroKw;

  const adjust = (setter: React.Dispatch<React.SetStateAction<number>>, delta: number) => {
    if (feedback?.ok) return;
    AudioManager.playUiClick();
    setFeedback(null);
    setter((prev) => {
      const next = prev + delta;
      if (next < 0 || next > stage.maxBudgetUnits) return prev;
      if (delta > 0 && usedUnits >= stage.maxBudgetUnits) return prev;
      return next;
    });
  };

  const handleCheck = () => {
    const res = EducationEngine.validateZientziaStage(stage, windUnits, solarUnits, hydroUnits);
    setFeedback({ ok: res.valid, text: res.feedback });
    if (res.valid) {
      AudioManager.playSuccess();
    } else {
      setMistakes((m) => m + 1);
      AudioManager.playError();
    }
  };

  const handleNext = () => {
    AudioManager.playUiClick();
    if (stageIdx + 1 < ZIENTZIA_ENERGY_STAGES.length) {
      setStageIdx((i) => i + 1);
      setWindUnits(1);
      setSolarUnits(1);
      setHydroUnits(1);
      setShowHint(false);
      setFeedback(null);
    } else {
      const score = Math.max(60, 100 - mistakes * 10);
      setFinished(true);
      onComplete('zientzia', score, 'avanzado');
    }
  };

  const handleRestart = () => {
    AudioManager.playUiClick();
    setStageIdx(0);
    setWindUnits(1);
    setSolarUnits(1);
    setHydroUnits(1);
    setShowHint(false);
    setFeedback(null);
    setMistakes(0);
    setFinished(false);
  };

  const finalScore = Math.max(60, 100 - mistakes * 10);

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs font-medium text-cyan-400">
            Zientzia Gunea · Ciencias y Energía Renovable · Misión {stageIdx + 1}/
            {ZIENTZIA_ENERGY_STAGES.length}
          </p>
          <h2 className="text-2xl font-bold text-white mt-0.5">
            Laboratorio de Energía Limpia
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Cerrar actividad"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {!finished && (
        <ActivityProgressStrip
          total={ZIENTZIA_ENERGY_STAGES.length}
          currentIndex={stageIdx}
          stageSolved={Boolean(feedback?.ok)}
          streak={mistakes === 0 ? stageIdx + (feedback?.ok ? 1 : 0) : 0}
          accentColor="#22d3ee"
        />
      )}

      {finished ? (
        <CompletionCard
          accentColor="#1f9aa8"
          title="¡Ciudad 100% renovable conseguida!"
          badgeName="Insignia Zientzia Berritzailea + Turbina de Zientzia"
          score={finalScore}
          points={EDUCATION_REWARDS.zientzia.points}
          takeaways={ZIENTZIA_ENERGY_STAGES.map((s) => s.studyTakeaway)}
          onReplay={handleRestart}
          onClose={onClose}
        />
      ) : (
        <>
          <div className="rounded-xl border border-white/10 bg-[#0d1720] p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <h3 className="text-base font-semibold text-white">
                {stage.title} · <span className="text-cyan-300">{stage.weatherLabel}</span>
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    AudioManager.playUiClick();
                    setShowMachine((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                    showMachine
                      ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                      : 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
                  }`}
                >
                  <Wind className="w-3.5 h-3.5" />
                  {showMachine ? 'Ocultar máquina' : 'Probar máquina viva'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    AudioManager.playUiClick();
                    setShowHint((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-white/15 text-xs text-amber-300 hover:bg-white/10"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  Pista
                </button>
              </div>
            </div>
            <p className="text-sm text-slate-300">{stage.weatherDescription}</p>
            {showHint && <p className="text-xs text-amber-200 pt-1">{stage.hint}</p>}
          </div>

          {/* Interactive Live Energy Simulation Machine (Zero Wall-of-Text!) */}
          {showMachine && (
            <div className="rounded-xl border border-cyan-400/35 bg-[#0b1721] p-4">
              <ZientziaMachine />
            </div>
          )}

          {/* Live Grid Output Meter */}
          <div className="rounded-xl border border-white/10 bg-[#0b141d] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono-num">
              <span className="text-slate-300">
                Producción limpia: <strong className="text-white text-sm">{totalKw} kW</strong> /{' '}
                {stage.targetKw} kW objetivo
              </span>
              <span className="text-cyan-300">
                Módulos usados: {usedUnits}/{stage.maxBudgetUnits}
              </span>
            </div>
            <p role="status" className="text-sm font-bold text-cyan-100">
              {totalKw===stage.targetKw ? 'Producción exacta' : totalKw>stage.targetKw ? `Sobran ${totalKw-stage.targetKw} kW` : `Faltan ${stage.targetKw-totalKw} kW`}
              {usedUnits===stage.maxBudgetUnits && totalKw!==stage.targetKw && ' · Quita un módulo antes de añadir otro'}
            </p>
            <div className="h-3 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full transition-all duration-200"
                style={{
                  width: `${Math.min(100, (totalKw / stage.targetKw) * 100)}%`,
                  backgroundColor:
                    totalKw === stage.targetKw
                      ? '#2ea873'
                      : totalKw > stage.targetKw
                        ? '#ef4444'
                        : '#22d3ee',
                }}
              />
            </div>
          </div>

          {/* 3 Renewable Energy Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                label: 'Eólica',
                icon: <Wind className="w-5 h-5 text-sky-300" />,
                rate: stage.windOutputPerUnit,
                count: windUnits,
                setter: setWindUnits,
              },
              {
                label: 'Solar',
                icon: <Sun className="w-5 h-5 text-amber-300" />,
                rate: stage.solarOutputPerUnit,
                count: solarUnits,
                setter: setSolarUnits,
              },
              {
                label: 'Hidráulica',
                icon: <Waves className="w-5 h-5 text-cyan-300" />,
                rate: stage.hydroOutputPerUnit,
                count: hydroUnits,
                setter: setHydroUnits,
              },
            ].map((src) => (
              <div
                key={src.label}
                className="p-4 rounded-xl border border-white/10 bg-[#182633] flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {src.icon}
                    <span className="font-semibold text-sm text-white">{src.label}</span>
                  </div>
                  <span className="text-xs font-mono-num text-slate-300">{src.rate} kW/u</span>
                </div>
                <div className="text-xs text-slate-400 font-mono-num">
                  Aporta: <strong className="text-white">{src.count * src.rate} kW</strong>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    aria-label={'Quitar · '+src.label}
                    disabled={feedback?.ok || !src.count}
                    onClick={() => adjust(src.setter, -1)}
                    className="w-11 h-11 disabled:opacity-40 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-base"
                  >
                    −
                  </button>
                  <span className="text-lg font-bold font-mono-num text-white">{src.count}</span>
                  <button
                    type="button"
                    aria-label={'Añadir · '+src.label}
                    disabled={feedback?.ok || usedUnits>=stage.maxBudgetUnits}
                    onClick={() => adjust(src.setter, 1)}
                    className="w-11 h-11 disabled:opacity-40 rounded-lg bg-cyan-500/30 hover:bg-cyan-500/45 border border-cyan-400/40 text-white font-bold text-base"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          {feedback && (
            <div
              className={`p-3.5 rounded-xl border text-sm space-y-1 ${
                feedback.ok
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                  : 'bg-amber-950/60 border-amber-500/40 text-amber-200'
              }`}
            >
              <div>{feedback.text}</div>
              {feedback.ok && (
                <div className="text-xs text-emerald-300/90 pt-0.5">
                  Idea clave: {stage.studyTakeaway}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end pt-1">
            {feedback?.ok ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-lg bg-[#2ea873] hover:bg-[#38bd83] text-slate-950 font-semibold text-sm transition-colors"
              >
                {stageIdx + 1 < ZIENTZIA_ENERGY_STAGES.length
                  ? 'Siguiente escenario'
                  : 'Finalizar simulación'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCheck}
                className="px-5 py-2.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-semibold text-sm transition-colors"
              >
                Activar red eléctrica
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

/* ============================================================================
   5. HISTORIA — EL TELAR DEL TIEMPO (ORDEN CRONOLÓGICO VIVO)
   ============================================================================ */
const HistoriaTimelineActivity: React.FC<{
  language: AppLanguage;
  onClose: () => void;
  onComplete: (id: AcademyId, score: number, diff: DifficultyLevel) => void;
  onOpenExplainer: () => void;
}> = ({ language, onClose, onComplete, onOpenExplainer }) => {
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('basico');
  const [stageIdx, setStageIdx] = useState(0);
  const [orderedIds, setOrderedIds] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const stages = useMemo(
    () => HISTORIA_TIMELINE_STAGES.filter((s) => s.difficulty === difficulty),
    [difficulty]
  );
  const stage = stages[stageIdx] ?? stages[0];

  const switchDifficulty = (next: DifficultyLevel) => {
    AudioManager.playUiClick();
    setDifficulty(next);
    setStageIdx(0);
    setOrderedIds([]);
    setShowHint(false);
    setFeedback(null);
    setMistakes(0);
    setStreak(0);
    setFinished(false);
  };

  const firstSwap=orderedIds.findIndex((id,i)=>stage.correctIds[i]!==id);
  const t=translator(language);
  const toggleEvent = (id: string) => {
    if (feedback?.ok) return;
    AudioManager.playUiClick();
    setFeedback(null);
    setOrderedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const handleCheck = () => {
    if (orderedIds.length < stage.correctIds.length) {
      AudioManager.playError();
      setFeedback({
        ok: false,
        text:
          language === 'eu'
            ? 'Kokatu 4 gertaerak denbora-lerroan egiaztatu aurretik.'
            : language === 'en'
              ? 'Place all 4 historical events on the timeline before checking.'
              : 'Coloca los 4 hitos en el telar cronológico antes de comprobar.',
      });
      return;
    }

    const isExact = stage.correctIds.every((id, idx) => orderedIds[idx] === id);
    if (isExact) {
      AudioManager.playSuccess();
      setStreak((s) => s + 1);
      setFeedback({
        ok: true,
        text: stage.studyTakeaway[language],
      });
    } else {
      AudioManager.playError();
      setMistakes((m) => m + 1);
      setStreak(0);
      setFeedback({
        ok: false,
        text:
          language === 'eu'
            ? 'Ordena ez da zuzena. Begiratu urteei eta klikatu jarritako txartelak mugitzeko.'
            : language === 'en'
              ? 'Order is not quite right yet. Check each era clue and click placed cards to adjust.'
              : 'El orden aún no encaja. Fíjate en la pista temporal y haz clic en las tarjetas colocadas para reordenarlas.',
      });
    }
  };

  const handleNext = () => {
    AudioManager.playUiClick();
    if (stageIdx + 1 < stages.length) {
      setStageIdx((i) => i + 1);
      setOrderedIds([]);
      setShowHint(false);
      setFeedback(null);
    } else {
      const score = Math.max(65, 100 - mistakes * 10);
      setFinished(true);
      onComplete('historia', score, difficulty);
    }
  };

  const finalScore = Math.max(65, 100 - mistakes * 10);

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs font-medium text-amber-400">
            {language === 'eu'
              ? `Historia · Denboraren Ehundegia · ${stageIdx + 1}/${stages.length} Erronka`
              : language === 'en'
                ? `History · Timeline Loom · Stage ${stageIdx + 1}/${stages.length}`
                : `Ciudadela del Tiempo · El Telar del Tiempo · Reto ${stageIdx + 1}/${stages.length}`}
          </p>
          <h2 className="text-2xl font-bold text-white mt-0.5">
            {language === 'eu'
              ? 'Ordenatu Historiaren Hariak'
              : language === 'en'
                ? 'Weave the Timeline of History'
                : 'Teje la Cronología Histórica'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Cerrar actividad"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Mode & Visual Explainer Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg bg-[#0c141c] p-1 border border-white/10">
          {(['basico', 'avanzado'] as DifficultyLevel[]).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => switchDifficulty(level)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                difficulty === level ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              {level === 'basico'
                ? language === 'eu'
                  ? 'Oinarrizkoa'
                  : language === 'en'
                    ? 'Basic'
                    : 'Nivel Básico'
                : language === 'eu'
                  ? 'Aurreratua'
                  : language === 'en'
                    ? 'Advanced'
                    : 'Nivel Avanzado'}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenExplainer}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400/35 text-xs font-medium text-amber-300 hover:bg-amber-400/10 transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5" />
          {language === 'eu'
            ? 'Ikusi 5 Aroen Makina'
            : language === 'en'
              ? 'Open 5-Era Machine'
              : 'Abrir Máquina de las 5 Eras'}
        </button>
      </div>

      {!finished && (
        <ActivityProgressStrip
          total={stages.length}
          currentIndex={stageIdx}
          stageSolved={Boolean(feedback?.ok)}
          streak={streak}
          accentColor="#f59e0b"
        />
      )}

      {finished ? (
        <CompletionCard
          accentColor="#d97706"
          title={
            language === 'eu'
              ? 'Denboraren ehundegia osatuta!'
              : language === 'en'
                ? 'Timeline Loom mastered!'
                : '¡Telar del Tiempo dominado!'
          }
          badgeName={
            language === 'eu'
              ? 'Denboraren Kronikagilea Domina'
              : language === 'en'
                ? 'Chronicler of Time Badge'
                : 'Insignia Cronista del Tiempo'
          }
          score={finalScore}
          points={EDUCATION_REWARDS.historia.points}
          takeaways={stages.map((s) => s.studyTakeaway[language])}
          onReplay={() => switchDifficulty(difficulty)}
          onClose={onClose}
        />
      ) : (
        <>
          <div className="rounded-xl border border-white/10 bg-[#0d1720] p-4 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-white">{stage.title[language]}</h3>
              <button
                type="button"
                onClick={() => {
                  AudioManager.playUiClick();
                  setShowHint((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/15 text-xs text-amber-300 hover:bg-white/10"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                {language === 'eu' ? 'Pista' : language === 'en' ? 'Hint' : 'Pista'}
              </button>
            </div>
            <p className="text-sm text-slate-300">{stage.prompt[language]}</p>
            {showHint && (
              <p className="text-xs text-amber-200 pt-1">
                {language === 'eu'
                  ? 'Ordena orokorra: Historiaurrea → Antzinaroa → Erdi Aroa → Aro Modernoa → Aro Garaikidea.'
                  : language === 'en'
                    ? 'Golden order: Prehistory → Antiquity → Middle Ages → Early Modern → Contemporary.'
                    : 'Secuencia guía: Prehistoria → Antigüedad → Edad Media → Edad Moderna → Edad Contemporánea.'}
              </p>
            )}
          </div>

          {/* Chronological Loom Slots (Oldest #1 -> Newest #4) */}
          <div className="rounded-xl border border-amber-400/25 bg-[#0b131b] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-amber-300">
              <span className="inline-flex items-center gap-1.5">
                <Landmark className="w-4 h-4" />
                {language === 'eu'
                  ? 'Zaharrenetik (1.) Berrienera (4.)'
                  : language === 'en'
                    ? 'Earliest (1st) to Most Recent (4th)'
                    : 'Del más antiguo (1.º) al más reciente (4.º)'}
              </span>
              {orderedIds.length > 0 && !feedback?.ok && (
                <button
                  type="button"
                  onClick={() => {
                    AudioManager.playUiClick();
                    setOrderedIds([]);
                    setFeedback(null);
                  }}
                  className="text-slate-400 hover:text-white underline text-[11px]"
                >
                  {language === 'eu' ? 'Garbitu' : language === 'en' ? 'Clear' : 'Limpiar'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              {[0, 1, 2, 3].map((slotIdx) => {
                const placedId = orderedIds[slotIdx];
                const ev = stage.events.find((e) => e.id === placedId);
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    disabled={!ev || Boolean(feedback?.ok)}
                    onClick={() => ev && toggleEvent(ev.id)}
                    style={feedback && slotIdx===firstSwap ? {outline:'2px solid #fb7185'} : undefined}
                    className={`min-h-[86px] rounded-xl border p-2.5 text-left transition-colors flex flex-col justify-between ${
                      ev
                        ? feedback?.ok
                          ? 'bg-emerald-500/20 border-emerald-400 text-white'
                          : 'bg-amber-400/15 border-amber-300 text-white hover:bg-amber-400/25'
                        : 'bg-[#0f1a24] border-dashed border-white/20 text-slate-500 cursor-default'
                    }`}
                  >
                    <div className="text-[10px] font-mono font-bold text-amber-300">
                      #{slotIdx + 1} {ev ? `· ${ev.era[language]}` : ''}
                    </div>
                    <div className="text-xs font-bold leading-snug">
                      {ev
                        ? ev.title[language]
                        : language === 'eu'
                          ? 'Hutsunea'
                          : language === 'en'
                            ? 'Empty slot'
                            : 'Espacio vacío'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {feedback && !feedback.ok && firstSwap>=0 &&
            <button type="button" className="rounded-lg bg-amber-300/15 font-bold text-amber-200 py-3 px-4" onClick={()=>{
              setOrderedIds(orderedIds.slice(0,firstSwap));
              setFeedback(null);
              AudioManager.playUiClick();
            }}>
              {t('Corregir desde el paso','Zuzendu urrats honetatik','Correct from step')} {firstSwap+1}
            </button>}
          {/* Event Pool Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {stage.events.map((ev) => {
              const placedPos = orderedIds.indexOf(ev.id);
              const isPlaced = placedPos !== -1;
              return (
                <button
                  key={ev.id}
                  type="button"
                  disabled={Boolean(feedback?.ok)}
                  onClick={() => toggleEvent(ev.id)}
                  className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-3 ${
                    isPlaced
                      ? 'bg-[#1a2430] border-amber-400/50 text-slate-300 opacity-70'
                      : 'bg-[#0e1821] border-white/15 hover:border-amber-400 text-white'
                  }`}
                >
                  <div>
                    <div className="text-[11px] font-semibold text-amber-300">
                      {ev.era[language]}
                    </div>
                    <div className="text-sm font-bold mt-0.5">{ev.title[language]}</div>
                  </div>
                  <span className="text-xs font-mono font-bold px-2 py-1 rounded bg-white/5 text-amber-200 shrink-0">
                    {isPlaced ? `#${placedPos + 1}` : '+'}
                  </span>
                </button>
              );
            })}
          </div>

          {feedback && (
            <div
              className={`rounded-xl p-3.5 text-sm font-medium border ${
                feedback.ok
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-1">
            {feedback?.ok ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors"
              >
                {stageIdx + 1 < stages.length
                  ? language === 'eu'
                    ? 'Hurrengo Erronka'
                    : language === 'en'
                      ? 'Next Challenge'
                      : 'Siguiente Reto'
                  : language === 'eu'
                    ? 'Osatu eta jaso saria'
                    : language === 'en'
                      ? 'Finish & Claim Reward'
                      : 'Completar y recoger recompensa'}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCheck}
                className="px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors"
              >
                {language === 'eu'
                  ? 'Egiaztatu Kronologia'
                  : language === 'en'
                    ? 'Check Timeline'
                    : 'Comprobar Cronología'}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

/* ============================================================================
   SHARED COMPLETION + STUDY SUMMARY CARD ("LO QUE APRENDISTE")
   ============================================================================ */
const CompletionCard: React.FC<{
  accentColor: string;
  title: string;
  badgeName: string;
  score: number;
  points: number;
  takeaways: string[];
  onReplay: () => void;
  onClose: () => void;
}> = ({ accentColor, title, badgeName, score, points, takeaways, onReplay, onClose }) => {
  const stars = score >= 95 ? 3 : score >= 80 ? 2 : 1;

  return (
    <div className="py-4 space-y-5">
      <div className="text-center space-y-2.5">
        <div
          className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center border border-white/20"
          style={{ backgroundColor: accentColor }}
        >
          <Check className="w-7 h-7 text-slate-950 stroke-[2.5]" />
        </div>
        <h3 className="text-2xl font-bold text-white">{title}</h3>
        <div className="flex items-center justify-center gap-1.5">
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`w-5 h-5 ${
                n <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-600'
              }`}
            />
          ))}
        </div>
        <p className="text-xs font-medium text-emerald-300 font-mono-num">
          {badgeName} · Puntuación {score}/100 · +{points} XP
        </p>
      </div>

      {/* Study Takeaways Box */}
      <div className="rounded-xl border border-white/10 bg-[#0d1720] p-4 space-y-2">
        <div className="text-xs font-semibold text-slate-300">
          Ficha de estudio · Lo que has practicado hoy
        </div>
        <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
          {takeaways.map((line, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-emerald-400 font-bold">·</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/15 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Practicar de nuevo
        </button>
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 rounded-lg bg-[#2ea873] hover:bg-[#38bd83] text-slate-950 font-semibold text-sm transition-colors"
        >
          Volver al mundo 3D
        </button>
      </div>
    </div>
  );
};

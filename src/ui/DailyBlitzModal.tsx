import { Workshop } from '../workshop/Workshop';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowRight,
  Check,
  Coins,
  Gem,
  Lightbulb,
  Play,
  RotateCcw,
  Star,
  X,
  Trophy,
  Undo2,
  Zap,
} from 'lucide-react';
import type { WorldId, AppLanguage, PedagogicalProgress } from '../types/world';
import { AudioManager } from '../systems/AudioManager';
import { dailyPlan, solve, stopId, studyDay } from '../valley/learning';
import { matches, names, pitches, puzzleFor, tileOrder, translator } from '../valley/puzzles';
import { landmarks, Sheet } from '../valley/Map';

interface ChallengeProps {
  language: AppLanguage;
  progress: PedagogicalProgress;
  onClose: () => void;
  onUpdate: (next: PedagogicalProgress) => void;
}

export function DailyBlitzModal({ language, progress, onClose, onUpdate }: ChallengeProps) {
  const t = translator(language);
  const labels = names(language);
  const [day] = useState(studyDay);
  const [plan] = useState(() => dailyPlan(progress.journey, day));
  const route = plan.route;
  const [index, setIndex] = useState(plan.results.length);
  const [review, setReview] = useState(false);
  const [reward, setReward] = useState({ xp: 0, coins: 0, badge: false });
  const stop = route[index];
  const title = t('Reto diario', 'Eguneko erronka', 'Daily challenge');
  const results = progress.journey.daily?.day === day ? progress.journey.daily.results : [];
  const count = results.filter(Boolean).length;
  const [replay, setReplay] = useState(review ? 1 : 0);
  const ended = !stop;
  // Switch to the longer construction task for spaced practice after a scene has been cleared.
  const Task = stop && progress.journey.cleared.includes(stopId(stop)) ? Workshop : PuzzleBoard;
  const { color } = landmarks[stop?.subject ?? 'ku'];
  return (
    <Sheet title={title} lang={language} onClose={onClose}>
      <div style={{ '--accent': color } as CSSProperties}>
        <div className="v-head">
          <Zap />
          {title}
          {!ended && (
            <span>
              {index + 1} / {route.length}
            </span>
          )}
        </div>
        {ended ? (
          <section className="v-finish">
            <Trophy />
            <h2>{t('¡Reto completado!', 'Erronka osatu duzu!', 'Challenge complete!')}</h2>
            <p>
              {t(
                'A la primera y sin pistas',
                'Lehen saiakeran eta laguntzarik gabe',
                'First try without hints',
              )}{' '}
              · {count}/{route.length}
            </p>
            <div className="v-summary">
              {route.map((s, i) => (
                <span key={s.subject}>
                  {results[i] ? <Check /> : <Lightbulb />}
                  {labels[s.subject]}
                </span>
              ))}
            </div>
            <p>
              {count < route.length
                ? t(
                    'Volveremos a practicar las pruebas con ayuda.',
                    'Laguntzarekin egindako probak berriro landuko ditugu.',
                    'We’ll practise the assisted tasks again.',
                  )
                : t(
                    'Mañana tendrás otro reto.',
                    'Bihar beste erronka bat izango duzu.',
                    'A fresh challenge arrives tomorrow.',
                  )}
            </p>
            {reward.badge && <b>{t('Mente relámpago', 'Buru argia', 'Lightning mind')}</b>}
            {reward.xp > 0 && (
              <div className="v-totals">
                <span>
                  <Gem /> +{reward.xp} XP
                </span>
                <span>
                  <Coins /> +{reward.coins}
                </span>
              </div>
            )}
            <div className="v-actions">
              <button
                onClick={() => {
                  setReview(true);
                  setReplay((r) => r + 1);
                  setReward({ xp: 0, coins: 0, badge: false });
                  setIndex(0);
                }}
              >
                <RotateCcw />
                {t('Practicar', 'Praktikatu', 'Practise')}
              </button>
              <button className="primary" onClick={onClose}>
                {t('Volver', 'Itzuli', 'Return')}
                <ArrowRight />
              </button>
            </div>
          </section>
        ) : (
          <Task
            stop={{ ...stop, seed: stop.seed + replay }}
            key={replay + '-' + index}
            lang={language}
            subject={stop.subject}
            subtitle={(review ? t('Práctica', 'Praktika', 'Practice') + ' · ' : '') + labels[stop.subject]}
            puzzle={puzzleFor({ ...stop, seed: stop.seed + replay }, language)}
            seed={stop.seed + index + replay}
            last={index === route.length - 1}
            onNext={() => setIndex((i) => i + 1)}
            onHelp={() => {
              if (review || progress.journey.assisted.includes(stopId(stop))) return;
              const journey = { ...progress.journey, assisted: [...progress.journey.assisted, stopId(stop)] };
              journey.daily = dailyPlan(journey, day);
              onUpdate({ ...progress, journey });
            }}
            onSolved={(independent) => {
              if (review) return;
              const next = solve(progress, {
                stop,
                day,
                independent,
                dailyIndex: index,
              });
              setReward((r) => ({
                xp: r.xp + next.totalPoints - progress.totalPoints,
                coins: r.coins + next.coins - progress.coins,
                badge: r.badge || next.earnedBadges.length > progress.earnedBadges.length,
              }));
              onUpdate(next);
            }}
          />
        )}
      </div>
    </Sheet>
  );
}

export function PuzzleBoard({
  lang,
  subject,
  puzzle,
  seed,
  subtitle,
  last,
  nextLabel,
  onNext,
  onHelp,
  onSolved,
}: {
  lang: AppLanguage;
  subject: WorldId;
  puzzle: ReturnType<typeof puzzleFor>;
  seed: number;
  subtitle?: string;
  last: boolean;
  nextLabel?: string;
  onNext: () => void;
  onHelp: () => void;
  onSolved: (independent: boolean) => void;
}) {
  const t = translator(lang);
  const [selected, setSelected] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [wrong, setWrong] = useState(false);
  const [hint, setHint] = useState(false);
  const [solved, setSolved] = useState(false);
  const [playing, setPlaying] = useState<number | null>(null);
  const [heard, setHeard] = useState(false);
  const timers = useRef<number[]>([]);
  const box = useRef<HTMLElement>(null);
  const { tiles, answer, kind } = puzzle;
  const melody = kind === 'melody';
  const unit = puzzle.unit;
  const sum = selected.reduce((n, i) => n + Number(tiles[i]), 0);
  const full = selected.length === answer.length;
  const { Icon } = landmarks[subject];
  useEffect(() => {
    box.current?.closest('dialog')?.scrollTo(0, 0);
    box.current?.focus({ preventScroll: true });
    return () => timers.current.forEach((id) => clearTimeout(id));
  }, []);
  const play = () => {
    setHeard(true);
    setPlaying(-1);
    timers.current = answer.flatMap((note, i) => [
      window.setTimeout(() => {
        setPlaying(note);
        AudioManager.playPianoNote(pitches[note], 0.52);
      }, i * 620),
      window.setTimeout(() => setPlaying(i === answer.length - 1 ? null : -1), i * 620 + 450),
    ]);
  };
  const remove = (i: number) => {
    setWrong(false);
    setSelected(selected.filter((_, n) => n !== i));
    AudioManager.playUiClick();
  };
  const pick = (idx: number) => {
    if (melody) AudioManager.playPianoNote(pitches[idx], 0.48);
    else AudioManager.playUiClick();
    setWrong(false);
    setSelected(kind === 'word' ? [idx] : [...selected, idx]);
  };
  const submit = () => {
    if (matches(puzzle, selected)) {
      setSolved(true);
      AudioManager.playStarCollect();
      onSolved(!hint && attempts === 0);
    } else {
      onHelp();
      AudioManager.playError();
      setWrong(true);
      setAttempts((n) => n + 1);
    }
  };
  const undo = () => {
    setWrong(false);
    setSelected(selected.slice(0, -1));
  };
  useEffect(() => {
    if (wrong || hint) box.current?.querySelector('.v-actions')?.scrollIntoView({ block: 'nearest' });
  }, [wrong, hint, attempts]);
  const firstError = selected.findIndex((v, i) => v !== answer[i]);
  return (
    <section ref={box} tabIndex={-1} className="v-task">
      {subtitle && (
        <b className="v-tag">
          <Icon />
          {subtitle}
        </b>
      )}
      <h2>{puzzle.prompt}</h2>
      {puzzle.clue && (
        <strong lang={subject === 'bira' ? 'eu' : lang}>
          {puzzle.clue.replace('___', tiles[selected[0]] ?? '___')}
        </strong>
      )}
      {melody && !solved && (
        <button className="v-listen" disabled={playing !== null} onClick={play}>
          <Play size={18} />
          {t('Escuchar y ver', 'Entzun eta ikusi', 'Listen and watch')}
          <span aria-live="polite">{playing !== null && playing >= 0 ? tiles[playing] : ''}</span>
        </button>
      )}
      {kind === 'sum' && puzzle.target && (
        <div className={'v-meter' + (sum > puzzle.target ? ' over' : '')} aria-hidden="true">
          <div style={{ width: Math.min(100, (sum * 100) / puzzle.target) + '%' }} />
        </div>
      )}
      {kind !== 'word' && (
        <div className={'v-slots ' + (wrong ? 'wrong' : solved ? 'right' : '')} aria-live="polite">
          {answer.map((_, i) => (
            <span
              key={i}
              className={
                selected[i] === undefined
                  ? 'empty'
                  : wrong && kind !== 'sum' && firstError === i
                    ? 'error'
                    : ''
              }
            >
              {selected[i] !== undefined && !solved ? (
                <button
                  disabled={playing !== null}
                  onClick={() => remove(i)}
                  aria-label={t('Quitar', 'Kendu', 'Remove') + ' ' + tiles[selected[i]] + ' · ' + (i + 1)}
                >
                  {tiles[selected[i]]} <X size={14} />
                </button>
              ) : (
                (tiles[selected[i]] ?? i + 1)
              )}
            </span>
          ))}
          {kind === 'sum' && (
            <b>
              = {sum} {unit}
            </b>
          )}
        </div>
      )}
      {!solved && (
        <>
          <div className={'v-tiles ' + kind}>
            {tileOrder(puzzle, seed).map((i) => (
              <button
                key={i}
                onClick={() => pick(i)}
                lang={subject === 'bira' ? 'eu' : lang}
                className={playing === i ? 'sounding' : ''}
                aria-pressed={kind === 'word' ? selected.includes(i) : undefined}
                disabled={
                  playing !== null ||
                  (melody && !heard) ||
                  (kind !== 'word' && (full || (!melody && selected.includes(i))))
                }
              >
                {tiles[i]}
                {kind === 'sum' ? ' ' + unit : ''}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {(wrong || hint) && (
              <div className="v-help">
                {wrong && (
                  <b>
                    {kind === 'sum'
                      ? sum > puzzle.target!
                        ? t('Te has pasado.', 'Gehiegi da.', 'Too much.')
                        : t('Todavía falta.', 'Gutxiegi da.', 'Not enough.')
                      : subject === 'bira'
                        ? ['Non?', 'Nora?', 'Nondik?', t('¿De qué lugar?', 'Nongoa?', 'Of which place?')][
                            selected[0]
                          ] +
                          ' → ' +
                          tiles[selected[0]] +
                          '.'
                        : t(
                            `Revisa el paso ${firstError + 1}.`,
                            `Berrikusi ${firstError + 1}. urratsa.`,
                            `Check step ${firstError + 1}.`,
                          )}{' '}
                  </b>
                )}
                {attempts >= 2
                  ? answer.map((i) => tiles[i]).join(kind === 'sum' ? ' + ' : ' → ')
                  : puzzle.hint}
              </div>
            )}
          </div>
          <div className="v-actions">
            <button
              disabled={hint || wrong}
              onClick={() => {
                onHelp();
                setHint(true);
              }}
            >
              <Lightbulb />
              {t('Pista', 'Pista', 'Hint')}
            </button>
            <button aria-label={t('Deshacer', 'Desegin', 'Undo')} disabled={!selected.length} onClick={undo}>
              <Undo2 />
            </button>
            {wrong ? (
              <button
                className="primary"
                onClick={() => {
                  setSelected(kind === 'order' || melody ? selected.slice(0, firstError) : []);
                  setWrong(false);
                  setHint(true);
                }}
              >
                {t('Corregir', 'Zuzendu', 'Correct')}
                <RotateCcw />
              </button>
            ) : (
              <button className="primary" disabled={!full || playing !== null} onClick={submit}>
                {t('Comprobar', 'Egiaztatu', 'Check')}
                <Check />
              </button>
            )}
          </div>
        </>
      )}
      {solved && (
        <div role="status" className="v-success">
          <b>
            <Star />
            {t('¡Lo has conseguido!', 'Lortu duzu!', 'You got it!')}
          </b>
          <p>{puzzle.why}</p>
          <button className="primary" autoFocus onClick={onNext}>
            {nextLabel ??
              (last
                ? t('Ver resultado', 'Ikusi emaitza', 'See result')
                : t('Siguiente', 'Hurrengoa', 'Next'))}
            <ArrowRight />
          </button>
        </div>
      )}
    </section>
  );
}

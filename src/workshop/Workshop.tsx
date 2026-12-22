import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Lightbulb, RotateCcw, Star, Eye } from 'lucide-react';
import type { AppLanguage } from '../types/world';
import type { Stop } from '../valley/learning';
import { AudioManager } from '../systems/AudioManager';
import { translator } from '../valley/puzzles';
import { Board } from './Boards';
import { lesson } from './lessons';
import './workshop.css';

type Props = {
  stop: Stop;
  lang: AppLanguage;
  subtitle?: string;
  last: boolean;
  nextLabel?: string;
  onNext: () => void;
  onHelp: () => void;
  onSolved: (independent: boolean) => void;
};
export function Workshop({ stop, lang, subtitle, last, nextLabel, onNext, onHelp, onSolved }: Props) {
  const t = translator(lang);
  const task = lesson(stop, lang);
  const [board, setBoard] = useState(task.initial);
  const [help, setHelp] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [example, setExample] = useState(false);
  const [solved, setSolved] = useState(false);
  const [reset, setReset] = useState(0);
  const bottom = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    panel.current?.closest('dialog')?.scrollTo(0, 0);
    panel.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (feedback || help || solved) bottom.current?.scrollIntoView({ block: 'nearest' });
  }, [feedback, help, solved, attempts]);
  function check() {
    const issue = task.diagnose(board);
    if (issue) {
      setAttempts((n) => n + 1);
      setFeedback(issue);
      onHelp();
      AudioManager.playError();
    } else {
      setSolved(true);
      AudioManager.playStarCollect();
      onSolved(!help && !attempts);
    }
  }
  return (
    <section ref={panel} tabIndex={-1} className="workshop">
      <div className="lesson-title">
        {subtitle && <span>{subtitle} · </span>}
        {task.title}
      </div>
      <h2>{task.task}</h2>
      <fieldset disabled={solved || example} className="lab-board" aria-label={task.title}>
        <Board
          key={reset + '-' + Number(example)}
          lang={lang}
          stop={stop}
          board={example ? task.answer : board}
          change={(b) => {
            setFeedback('');
            setBoard(b);
          }}
        />
      </fieldset>
      <div ref={bottom} className="lesson-foot">
        {solved ? (
          <div role="status" className="v-success">
            <b>
              <Star />
              {t('¡Lo has conseguido!', 'Lortu duzu!', 'You got it!')}
            </b>
            <p>{task.why}</p>
            <button autoFocus className="primary" onClick={onNext}>
              {nextLabel ??
                (last
                  ? t('Ver resultado', 'Ikusi emaitza', 'See result')
                  : t('Siguiente', 'Hurrengoa', 'Next'))}
              <ArrowRight />
            </button>
          </div>
        ) : (
          <>
            <div role="status">
              {(help || feedback || example) && (
                <div className="v-help">
                  {feedback && <b>{feedback} </b>}
                  {(help || attempts >= 2) && task.hint}
                </div>
              )}
            </div>
            {attempts >= 2 && (
              <button className="sample" aria-pressed={example} onClick={() => setExample(!example)}>
                <Eye size={16} />
                {example
                  ? t('Volver a mi intento', 'Itzuli nire saiakerara', 'Back to my attempt')
                  : t('Ver un ejemplo resuelto', 'Ikusi adibide ebatzia', 'See a worked example')}
              </button>
            )}
            <div className="v-actions">
              <button
                disabled={example || help}
                onClick={() => {
                  onHelp();
                  setHelp(true);
                }}
              >
                <Lightbulb />
                {t('Pista', 'Pista', 'Hint')}
              </button>
              <button
                aria-label={t('Reiniciar', 'Berrabiarazi', 'Reset')}
                disabled={example}
                onClick={() => {
                  setBoard(task.initial);
                  setFeedback('');
                  setReset((r) => r + 1);
                }}
              >
                <RotateCcw />
              </button>
              <button className="primary" disabled={example} onClick={check}>
                {t('Comprobar', 'Egiaztatu', 'Check')}
                <Check />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

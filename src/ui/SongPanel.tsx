import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  BookOpen,
  ChevronRight,
  Droplets,
  Heart,
  Lightbulb,
  Minus,
  Music2,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import type { AppLanguage } from '../types/world';
import { AudioManager } from '../systems/AudioManager';
import {
  concert,
  beatMs,
  chapter,
  recallTask,
  route,
  songName,
  songTask,
  type SongProgress,
} from '../systems/WaterSong';
import { pitches, translator } from '../valley/puzzles';
import './song.css';

export function SongTracker({
  lang,
  song,
  near,
  distance,
  onVisit,
  onToggle,
}: {
  lang: AppLanguage;
  song: SongProgress;
  near: boolean;
  distance: number;
  onVisit: () => void;
  onToggle: () => void;
}) {
  const t = translator(lang),
    n = song.results.length;
  const active = route[n];
  return (
    <div className="song-tracker">
      {active && song.tracking ? (
        <div className="song-guide">
          <strong>
            <Droplets />
            {songName(lang)}
          </strong>
          <small>
            {chapter(n, lang)} · {n + 1}/6
          </small>
          <div className="song-meter">
            {route.map((actor, i) => (
              <i key={i} className={n > i ? 'done' : n === i ? 'now' : ''} />
            ))}
          </div>
          <div>
            <button className="song-go" onClick={onVisit}>
              {near ? t('Hablar con ', 'Hitz egin · ', 'Talk to ') : t('Ir con ', 'Joan · ', 'Go to ')}
              {active.name} {!near && <span>{distance} m</span>}
              <ChevronRight />
            </button>
            <button
              className="song-other"
              onClick={onToggle}
              aria-label={t('Ver misiones del valle', 'Ikusi haraneko misioak', 'View valley quests')}
              title={t('Ver misiones del valle', 'Ikusi haraneko misioak', 'View valley quests')}
            >
              <BookOpen />
              <span>{t('Misiones', 'Misioak', 'Quests')}</span>
            </button>
          </div>
        </div>
      ) : (
        <button className="song-return" onClick={active ? onToggle : onVisit}>
          {active ? <Droplets /> : <Sparkles />}
          {active ? songName(lang) : t('Revivir la fiesta', 'Jaia berriz ikusi', 'Replay festival')}
        </button>
      )}
    </div>
  );
}

export function dedications(lang: AppLanguage) {
  const t = translator(lang);
  return [
    t('A quienes me enseñan', 'Irakasten didatenei', 'To those who teach me'),
    t('A mis amigos', 'Nire lagunei', 'To my friends'),
    t('Al río y sus criaturas', 'Ibaiari eta bertako izakiei', 'To the river and its creatures'),
  ];
}

export function Festival({
  lang,
  choice,
  onExit,
}: {
  lang: AppLanguage;
  choice: number;
  onExit: () => void;
}) {
  const t = translator(lang);
  const [beat, setBeat] = useState(-1);
  useEffect(() => {
    const timers = concert.map((note, i) =>
      window.setTimeout(
        () => {
          setBeat(note);
          AudioManager.playPianoNote(pitches[note], 0.88, 0.28, i % 8 < 4 ? 'piano' : 'crystal');
          if (i % 4 === 0) AudioManager.playPianoNote(pitches[note] / 2, 1.52, 0.19);
        },
        i * beatMs + 240,
      ),
    );
    timers.push(window.setTimeout(() => setBeat(-1), 7900));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);
  return (
    <div className="festival">
      <h2>{songName(lang)}</h2>
      <div>
        <p>
          <Heart fill="currentColor" />
          {dedications(lang)[choice]}
        </p>
        <div className="song-meter">
          {pitches.map((_, i) => (
            <i key={i} className={beat === i ? 'now' : ''} />
          ))}
        </div>
        <button autoFocus onClick={onExit}>
          {t('Volver a la plaza', 'Itzuli plazara', 'Back to the square')}
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}

export function SongPanel({
  n,
  lang,
  song,
  respond,
  exit,
  celebrate,
  variant,
}: {
  variant?: number;
  n: number;
  lang: AppLanguage;
  song: SongProgress;
  respond: (answer: number[] | null) => void;
  exit: () => void;
  celebrate: (choice: number) => void;
}) {
  const t = translator(lang),
    person = route[n],
    task = variant === undefined ? songTask(n, lang) : recallTask(n, lang, variant);
  const review = variant === undefined ? undefined : song.reviews[n];
  const finale = !review && n === 5;
  const flow = task?.kind === 'flow',
    echo = task?.kind === 'echo';
  const total = task?.answer.reduce((a, b) => a + b, 0) ?? 0;
  const [picks, setPicks] = useState<number[]>(flow ? [0, 0, 0] : []);
  const [hint, setHint] = useState((review ?? song).assisted);
  const [mistakes, setMistakes] = useState(0);
  const [error, setError] = useState('');
  const [pulse, setPulse] = useState<number | null>(null);
  const [heard, setHeard] = useState(false);
  const [give, setGive] = useState(n === route.length);
  const timers = useRef<number[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const solved = review ? review.variant !== variant : n < song.results.length;
  const remaining = total - picks.reduce((a, b) => a + b, 0);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => {
      node.close();
      timers.current.forEach((id) => clearTimeout(id));
    };
  }, []);
  function listen() {
    if (!task.sample) return;
    setHeard(true);
    setPulse(-1);
    timers.current = task.sample.flatMap((note, i, arr) => [
      window.setTimeout(() => {
        AudioManager.playPianoNote(pitches[note], 0.63);
        setPulse(note);
      }, i * 620),
      window.setTimeout(() => setPulse(i === arr.length - 1 ? null : -1), i * 620 + 480),
    ]);
  }
  function choose(i: number) {
    setError('');
    if (echo) AudioManager.playPianoNote(pitches[i], 0.52);
    else AudioManager.playUiClick();
    setPicks([...picks, i]);
  }
  function adjust(index: number, change: number) {
    const next = picks.map((v, i) => (i === index ? Math.max(0, Math.min(v + change, v + remaining)) : v));
    setPicks(next);
    setError('');
    AudioManager.playPianoNote(260 + next[index] * 19, 0.23, 0.14, 'crystal');
  }
  function check() {
    const correct = task.answer.length === picks.length && task.answer.every((v, i) => v === picks[i]);
    respond(picks);
    if (correct) {
      AudioManager.playSuccess();
      return;
    }
    const idx = task.answer.findIndex((v, i) => v !== picks[i]);
    setMistakes((m) => m + 1);
    setError(
      flow
        ? task.labels[idx] +
            (picks[idx] > task.answer[idx]
              ? t(' tiene demasiado.', ' · Gehiegi.', ' has too much.')
              : t(' necesita más.', ' · Gutxiegi.', ' needs more.'))
        : t('Revisa el paso ', 'Berrikusi urrats hau · ', 'Check step ') + (idx + 1) + '.',
    );
    setHint(true);
    AudioManager.playError();
  }
  const ready = flow ? remaining === 0 : picks.length === task?.answer.length;
  const good = review ? review.independent : solved && song.results[n];
  return (
    <dialog
      className="song-panel"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        exit();
      }}
      aria-label={songName(lang)}
    >
      <header>
        <span>
          {give ? <Heart /> : flow ? <Droplets /> : echo ? <Music2 /> : <Sparkles />}
          {person?.name ?? 'Kimu'}
        </span>
        <b>{give ? songName(lang) : chapter(n, lang)}</b>
        <button onClick={exit} aria-label={t('Cerrar', 'Itxi', 'Close')}>
          <X />
        </button>
      </header>
      {give ? (
        <section className="song-give">
          <h2>
            {t('¿A quién dedicas la canción?', 'Nori eskaini nahi diozu kantua?', 'Who is the song for?')}
          </h2>
          <p>
            {t(
              'Tu llamada y la respuesta de la fuente sonarán juntas.',
              'Zure deia eta iturriaren erantzuna elkarrekin entzungo dira.',
              'Your call and the fountain’s reply will play together.',
            )}
          </p>
          <div>
            {dedications(lang).map((text, i) => (
              <button key={i} onClick={() => celebrate(i)}>
                <Heart />
                {text}
              </button>
            ))}
          </div>
        </section>
      ) : solved ? (
        <section role="status" className="song-success">
          <b>
            <Check />{' '}
            {good
              ? t('Sin ayuda', 'Laguntzarik gabe', 'Unaided')
              : t('Con apoyo', 'Laguntzarekin', 'With help')}
            {!review && ' · +' + (finale ? 80 : 25) + ' XP'}
          </b>
          <p>{task.end}</p>
          <button autoFocus className="song-gold" onClick={() => (finale ? setGive(true) : exit())}>
            {finale
              ? t('Dedicar la canción', 'Eskaini kantua', 'Dedicate the song')
              : t('Continuar', 'Jarraitu', 'Continue')}{' '}
            <ArrowRight />
          </button>
        </section>
      ) : (
        <section>
          <p>{task.line}</p>
          <h2>{task.prompt}</h2>
          {flow ? (
            <div className="song-flow">
              <b>
                {task.clue} · {t('Quedan', 'Falta dira', 'Left')} {remaining} L
              </b>
              {task.labels.map((label, i) => (
                <div key={i}>
                  <span>{label}</span>
                  <button aria-label={'− ' + label} disabled={!picks[i]} onClick={() => adjust(i, -1)}>
                    <Minus />
                  </button>
                  <span className="gauge">
                    <i style={{ width: (100 * picks[i]) / total + '%' }} />
                    <b>{picks[i]} L</b>
                    <input
                      type="range"
                      min={0}
                      max={total}
                      value={picks[i]}
                      aria-label={label}
                      aria-valuetext={picks[i] + ' L'}
                      onChange={(event) => adjust(i, Number(event.target.value) - picks[i])}
                    />
                  </span>
                  <button aria-label={'+ ' + label} disabled={!remaining} onClick={() => adjust(i, 1)}>
                    <Plus />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="song-line">
                {echo ? (
                  <button className="song-listen" disabled={pulse !== null} onClick={listen}>
                    <Play />
                    {t('Llamada', 'Deia', 'Call')}
                  </button>
                ) : (
                  <b lang={n === 0 ? 'eu' : lang}>{task.clue}</b>
                )}
                <span aria-live="polite">
                  {pulse !== null
                    ? (task.labels[pulse] ?? '♪')
                    : task.answer.map((_, i) => task.labels[picks[i]] ?? '…').join(' → ')}
                </span>
                <button
                  disabled={!picks.length || pulse !== null}
                  aria-label={t('Deshacer', 'Desegin', 'Undo')}
                  onClick={() => {
                    setPicks(picks.slice(0, -1));
                    setError('');
                  }}
                >
                  <Undo2 />
                </button>
              </div>
              <div className={'song-keys ' + task.kind}>
                {task.labels.map((label, i) => (
                  <button
                    className={pulse === i ? 'lit' : ''}
                    disabled={ready || pulse !== null || (echo && !heard) || (!echo && picks.includes(i))}
                    key={i}
                    onClick={() => choose(i)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}
          {hint && (
            <aside aria-live="polite">
              <b>{error} </b>
              {mistakes < 2
                ? task.hint
                : task.answer
                    .map((v, i) => (flow ? task.labels[i] + ' ' + v + ' L' : task.labels[v]))
                    .join(flow ? ' · ' : ' → ')}
            </aside>
          )}
          <footer>
            <button
              disabled={hint}
              onClick={() => {
                setHint(true);
                respond(null);
              }}
            >
              <Lightbulb />
              {t('Pista', 'Pista', 'Hint')}
            </button>
            {error && !flow ? (
              <button
                className="song-gold"
                onClick={() => {
                  setPicks([]);
                  setError('');
                }}
              >
                {t('Reintentar', 'Saiatu berriro', 'Retry')}
                <RotateCcw />
              </button>
            ) : (
              <button className="song-gold" disabled={!ready || !!error || pulse !== null} onClick={check}>
                {t('Probar', 'Probatu', 'Try it')}
                <Check />
              </button>
            )}
          </footer>
        </section>
      )}
    </dialog>
  );
}

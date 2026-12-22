import { useEffect, useRef, useState } from 'react';
import { Check, Droplet, Eye, Lightbulb, Play, RotateCcw, Sun, Undo2 } from 'lucide-react';
import type { WorldId, AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { AudioManager } from '../systems/AudioManager';
import { mission, matches, type Task } from './tasks';
import { type RecordEntry } from './progress';

type T = ReturnType<typeof translator>;
type BoardProps = { q: Task; t: T; v: number[]; change: (value: number[]) => void; solved: boolean };
const toggle = (v: number[], n: number) =>
  v.includes(n) ? v.filter((x) => x !== n) : [...v, n].sort((a, b) => a - b);

function Score({ q, v, change, t, solved }: BoardProps) {
  const [rows, ...call] = q.data;
  const [playing, setPlaying] = useState([-1, -1]);
  const timers = useRef<number[]>([]);
  useEffect(
    () => () => {
      timers.current.forEach((n) => window.clearTimeout(n));
    },
    [],
  );
  const sound = (row: number) => {
    if (rows === 3 && q.level === 0) AudioManager.playPianoNote([261.63, 329.63, 392][row], 0.42, 0.24);
    else AudioManager.playPianoNote([89, 264, 930][row], 0.22, 0.25, 'txalaparta');
  };
  const play = (beats: number[], index: number) => {
    timers.current.forEach((n) => window.clearTimeout(n));
    timers.current = [0, 1, 2, 3, 4].map((beat) =>
      window.setTimeout(() => {
        setPlaying(beat === 4 ? [-1, -1] : [index, beat]);
        beats.filter((x) => x % 4 === beat).forEach((n) => sound(Math.floor(n / 4)));
      }, beat * 520),
    );
  };
  return (
    <div className="be-scores">
      {[call, v].map((hits, i) => (
        <div key={i}>
          <button className="be-side" disabled={!hits.length} onClick={() => play(hits, i)}>
            <Play size={15} />
            {i ? t('Respuesta', 'Erantzuna', 'Reply') : t('Llamada', 'Deia', 'Call')}
          </button>
          <div className="be-score">
            <span />
            {[1, 2, 3, 4].map((n) => (
              <span key={n}>{n}</span>
            ))}
            {q.labels.flatMap((label, row) => [
              <label key={'r' + row}>{label}</label>,
              ...[0, 1, 2, 3].map((beat) => {
                const n = row * 4 + beat,
                  filled = hits.includes(n);
                const cls = (filled ? 'on ' : '') + (playing[0] === i && playing[1] === beat ? 'pulse' : '');
                return i === 0 ? (
                  <span key={n} className={cls}>
                    {filled ? '●' : '·'}
                  </span>
                ) : (
                  <button
                    key={n}
                    aria-label={label + ' ' + (beat + 1)}
                    aria-pressed={filled}
                    disabled={solved}
                    className={cls}
                    onClick={() => {
                      sound(row);
                      change(toggle(v, n));
                    }}
                  >
                    {filled ? '●' : '·'}
                  </button>
                );
              }),
            ])}
          </div>
        </div>
      ))}
    </div>
  );
}

function Lamps({ q, v, change, t }: BoardProps) {
  const [volts, a, b] = q.data,
    parallel = q.level === 2;
  const Amps = (i: number) => (
    <label>
      <b>{'AB'[i]}</b>
      <select
        aria-label={'AB'[i]}
        value={v[i]}
        onChange={(e) => change(v.map((x, j) => (i === j ? Number(e.target.value) : x)))}
      >
        <option value={-1}>? A</option>
        {q.labels.map((label, j) => (
          <option value={j} key={j}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
  const lamp = (x: number, y: number, n: number) => (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <circle r="16" stroke="#fdd17a" strokeWidth="2.5" fill={v[n] > 0 ? '#ffc448' : '#132f52'} />
      <path d="M-9 -9L9 9M-9 9L9 -9" stroke={v[n] > 0 ? '#8a4718' : '#fff'} strokeWidth="2.5" />
      <text y="-21">{'AB'[n]}</text>
    </g>
  );
  const state = (on: number) => (on ? t('Cerrado', 'Itxita', 'Closed') : t('Abierto', 'Irekita', 'Open'));
  const gate = (on: number, y: number) => (
    <g transform={'translate(108 ' + y + ')'}>
      <path d={'M0 0L38 ' + (on ? 0 : -20)} stroke="#ffcd5b" strokeWidth="4" />
      {[0, 38].map((x) => (
        <circle key={x} cx={x} r={4} fill="#ffcd5b" />
      ))}
      <text x="19" y="19">
        {state(on)}
      </text>
    </g>
  );
  return (
    <div className="be-amps">
      <svg
        viewBox="0 0 360 160"
        aria-label={
          volts +
          ' V · ' +
          (parallel
            ? t('En paralelo', 'Paraleloan', 'Parallel') + ' · A ' + state(a) + ' · B ' + state(b)
            : (q.level === 1 ? t('En serie', 'Seriean', 'Series') + ' · ' : '') + state(a))
        }
        role="img"
      >
        <path
          d={'M45 73 V42 H108 M146 42 H326 ' + (parallel ? 'V117 H146 M108 117 H45' : 'V133 H45') + ' V87'}
          fill="none"
          stroke="#88e8e4"
          strokeWidth="3.5"
        />

        <path d="M28 73 H62 M35 87 H55" stroke="#ffdd86" strokeWidth="4" />
        <text x="18" y="65">
          +
        </text>
        <text x="18" y="102">
          −
        </text>
        <text x="49" y="154">
          {String(volts).replace('.', t(',', ',', '.'))} V
        </text>
        {gate(a, 42)}
        {lamp(218, 42, 0)}
        {q.level === 1 && lamp(286, 42, 1)}
        {parallel && (
          <>
            {gate(b, 117)}
            {lamp(218, 117, 1)}
          </>
        )}
      </svg>
      <div>
        {Amps(0)}
        {q.level > 0 && Amps(1)}
      </div>
    </div>
  );
}

function Board(props: BoardProps) {
  const { q, t, v, change } = props,
    { labels, data } = q;
  const select = (n: number) => ({ 'aria-pressed': v.includes(n), onClick: () => change(toggle(v, n)) });
  switch (q.id) {
    case 'ku':
      return (
        <div className="be-sail">
          <div style={{ gridTemplateColumns: 'repeat(' + data[0] / 2 + ',1fr)' }}>
            {Array.from({ length: data[0] }, (_, j) => (
              <button key={j} {...select(j)} aria-label={t('Parche', 'Adabakia', 'Patch') + ' ' + (j + 1)}>
                {v.includes(j) ? <Check size={19} /> : j + 1}
              </button>
            ))}
          </div>
          <b>
            {v.length} / {data[0]}
          </b>
        </div>
      );
    case 'zientzia':
      return <Lamps {...props} />;
    case 'natura':
      return (
        <>
          <div className="be-crop">
            {labels[0]} · {t('Luz recomendada', 'Gomendatutako argia', 'Ideal light')} {data[0]}
          </div>
          <div className="be-pots">
            {[0, 1, 2, 3].map((j) => (
              <button key={j} {...select(j)}>
                <svg viewBox="0 0 72 65" aria-hidden="true">
                  <path d="M36 40Q35 16 42 13" fill="none" stroke="#29895b" strokeWidth="4" />
                  <path d="M35 32Q8 31 12 11Q30 10 35 32M39 21Q34 0 62 4Q61 25 39 21" fill="#2cab73" />
                  <path d="M12 34H60L54 61H18Z" fill="#d56740" />
                  <rect x="9" y="32" width="54" height="9" rx="3" fill="#fa9a58" />
                  <text x="36" y="57" textAnchor="middle" fill="white">
                    {'ABCD'[j]}
                  </text>
                </svg>
                <span>
                  <Sun size={18} aria-label={t('Luz', 'Argia', 'Light')} />
                  {data[3 + j * 2]}
                </span>
                <span>
                  <Droplet size={18} aria-label={t('Humedad', 'Hezetasuna', 'Moisture')} />
                  {data[4 + j * 2]}
                </span>
              </button>
            ))}
          </div>
          <small>
            ☀ {t('Luz', 'Argia', 'Light')} · ♢{' '}
            {t('Humedad del suelo', 'Lurraren hezetasuna', 'Soil moisture')}
          </small>
        </>
      );
    case 'bira':
      return (
        <div className="be-word" lang="eu">
          {[0, 1].map((row) => (
            <div key={row}>
              <p>
                {row + 1}. {labels[3 + row]}
              </p>
              <div>
                {labels.slice(0, 3).map((text, j) => (
                  <button
                    key={j}
                    aria-pressed={v[row] === j}
                    onClick={() => change(v.map((x, i) => (i === row ? j : x)))}
                  >
                    {text}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    case 'historia':
      return (
        <div className="be-archive">
          <div style={{ backgroundPosition: 'center ' + q.level * 50 + '%' }}>
            <b>{labels[3]}</b>
          </div>
          {labels.slice(0, 3).map((s, i) => (
            <button key={i} {...select(i)}>
              <b>{v.includes(i) ? '✓' : 'ABC'[i]}</b>
              {s}
            </button>
          ))}
        </div>
      );
    case 'doinu':
      return <Score {...props} />;
    case 'arte':
      return (
        <div className="be-tiles">
          {[data, v].map((set, i) => (
            <div key={i}>
              <b>{i ? t('Tu mosaico', 'Zure mosaikoa', 'Your mosaic') : t('Modelo', 'Eredua', 'Model')}</b>
              <div className={'be-grid ' + (!q.level ? 'axis' : '')}>
                {Array.from({ length: 25 }, (_, j) => {
                  const label = String.fromCharCode(65 + (j % 5)) + (1 + Math.floor(j / 5));
                  return !i ? (
                    <span key={j} className={set.includes(j) ? 'on' : ''} aria-label={label}>
                      {set.includes(j) ? '◆' : '·'}
                    </span>
                  ) : (
                    <button key={j} aria-label={label} {...select(j)}>
                      {set.includes(j) ? '◆' : '·'}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      );
  }
}

export function TaskPane({
  id,
  level,
  lang,
  round,
  initial,
  onAttempt,
  success,
  onBack,
}: {
  id: WorldId;
  level: number;
  lang: AppLanguage;
  round: number;
  initial?: RecordEntry;
  onAttempt: (v: number[] | null) => void;
  success: React.ReactNode;
  onBack: () => void;
}) {
  const t = translator(lang),
    q = mission(id, level, round, lang);
  const blank = id === 'zientzia' ? (level ? [-1, -1] : [-1]) : id === 'bira' ? [-1, -1] : [];
  const [v, set] = useState<number[]>(blank),
    [help, setHelp] = useState(!!initial?.helped),
    [errors, setErrors] = useState(initial?.errors ?? 0);
  const [feedback, tell] = useState(''),
    [solved, win] = useState(false),
    [example, show] = useState(false);
  const footer = useRef<HTMLDivElement>(null);
  function check() {
    if (solved || example) return;
    if (matches(q, v)) {
      win(true);
      AudioManager.playSuccess();
    } else {
      tell(q.error(v));
      setHelp(true);
      setErrors((n) => n + 1);
      AudioManager.playError();
    }
    onAttempt(v);
    requestAnimationFrame(() => footer.current?.scrollIntoView({ block: 'nearest' }));
  }
  return (
    <div className="be-pane">
      <small>{q.goal}</small>
      <h2>{q.prompt}</h2>
      <fieldset className="be-board" aria-label={q.goal} disabled={example || solved}>
        <Board
          q={q}
          v={example ? q.answer : v}
          t={t}
          change={(next) => {
            tell('');
            set(next);
          }}
          solved={solved}
        />
      </fieldset>
      <div ref={footer}>
        {solved ? (
          <div role="status" className="be-correct">
            <p>{q.why}</p>
            {success}
          </div>
        ) : (
          <>
            <div role="status">
              {(help || feedback) && (
                <div className="be-help">
                  {feedback && <b>{feedback} </b>}
                  {example ? q.why : q.hint}
                </div>
              )}
            </div>
            {errors >= 2 && (
              <button className="be-show" onClick={() => show(!example)}>
                <Eye size={16} />
                {example
                  ? t('Ocultar ejemplo y probar', 'Ezkutatu adibidea eta saiatu', 'Hide example and try')
                  : t('Ver cómo se hace', 'Nola egiten den ikusi', 'Show me how')}
              </button>
            )}
            <div className="be-actions">
              <button onClick={onBack} aria-label={t('Volver', 'Itzuli', 'Back')}>
                <Undo2 size={18} />
              </button>
              <button
                disabled={example}
                onClick={() => {
                  set(blank);
                  tell('');
                }}
                aria-label={t('Reiniciar', 'Berrabiarazi', 'Reset')}
              >
                <RotateCcw size={17} />
              </button>
              {!help && (
                <button
                  onClick={() => {
                    setHelp(true);
                    onAttempt(null);
                  }}
                >
                  <Lightbulb size={17} />
                  {t('Pista', 'Pista', 'Hint')}
                </button>
              )}
              <button className="be-go" disabled={example} onClick={check}>
                {t('Comprobar', 'Egiaztatu', 'Check')}
                <Check size={18} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

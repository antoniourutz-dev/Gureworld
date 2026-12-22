import { useEffect, useRef, useState } from 'react';
import { Play, Minus, Plus, ChevronRight, Leaf, Mail, ScrollText } from 'lucide-react';
import type { AppLanguage } from '../types/world';
import { AudioManager } from '../systems/AudioManager';
import { translator } from '../valley/puzzles';
import { Mosaic } from '../valley/GlassEditor';
import type { Stop } from '../valley/learning';
import { archive, letter } from './language';
import { species } from './lessons';
import {
  artwork,
  cells,
  cost,
  distances,
  habitat,
  keys,
  optics,
  phrase,
  plot,
  projection,
  reserve,
  rgb,
  side,
} from './models';

type Props = { stop: Stop; lang: AppLanguage; board: number[]; change: (b: number[]) => void };
function Stepper({
  label,
  value,
  min = 0,
  max = 4,
  update,
  unit = '',
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  update: (n: number) => void;
  unit?: string;
}) {
  return (
    <div className="steps">
      <span>{label}</span>
      <button aria-label={label + ' −'} disabled={value <= min} onClick={() => update(value - 1)}>
        <Minus size={16} />
      </button>
      <b>
        {value}
        {unit}
      </b>
      <button aria-label={label + ' +'} disabled={value >= max} onClick={() => update(value + 1)}>
        <Plus size={16} />
      </button>
    </div>
  );
}

function Music({ stop, lang, board, change }: Props) {
  const t = translator(lang);
  const { motif, answer } = phrase(stop);
  const notes =
    lang === 'en'
      ? ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C⁺']
      : ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do⁺'];
  const [playing, setPlaying] = useState(-1);
  const [slow, setSlow] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  function play(seq: number[]) {
    timers.current.forEach(clearTimeout);
    const step = slow ? 800 : 440;
    timers.current = seq.map((n, i) =>
      window.setTimeout(() => {
        setPlaying(i);
        if (n >= 0) AudioManager.playPianoNote(keys[n], step / 1100);
      }, i * step),
    );
    timers.current.push(window.setTimeout(() => setPlaying(-1), seq.length * step));
  }
  return (
    <>
      <div className="score-tools">
        <button onClick={() => play(motif)}>
          <Play size={16} />
          {t('Modelo', 'Eredua', 'Model')}
        </button>
        <button onClick={() => play(board)}>
          <Play size={16} />
          {t('Mi versión', 'Nire bertsioa', 'My version')}
        </button>
        <button onClick={() => setSlow(!slow)} aria-pressed={slow}>
          {slow ? '×0.55' : '×1'}
        </button>
      </div>
      <div className="staff" style={{ gridTemplateColumns: '32px repeat(' + motif.length + ',1fr)' }}>
        <span>♫</span>
        {motif.map((n, i) => (
          <b key={i} className={i === playing ? 'lit' : ''}>
            {notes[n]}
          </b>
        ))}
        {cells(keys.length)
          .reverse()
          .map((n) => (
            <div key={n} className="staff-row">
              <span>{notes[n]}</span>
              {board.map((v, i) => (
                <button
                  key={i}
                  aria-pressed={n === v}
                  aria-label={notes[n] + ' · ' + t('pulso', 'pultsua', 'beat') + ' ' + (i + 1)}
                  className={i === playing ? 'lit' : ''}
                  onClick={() => {
                    AudioManager.playPianoNote(keys[n], 0.45);
                    change(board.map((x, j) => (i === j ? n : x)));
                  }}
                >
                  {v === n ? '●' : stop.level === 2 && i === 0 && n === answer[0] ? '◎' : ''}
                </button>
              ))}
            </div>
          ))}
      </div>
    </>
  );
}

function Landscape({ board }: Pick<Props, 'board'>) {
  return (
    <svg viewBox="0 0 360 142" className="panorama" aria-hidden="true">
      <rect width="360" height="142" fill="#abe0f5" />
      <circle cx="277" cy="33" r="23" fill="#fff3ac" />
      <path d="M0 64L54 22L83 47L143 11L207 59L247 37L360 70V142H0" fill="#86b9ce" />
      <path d="M0 72Q120 44 257 79T360 64V142H0" fill="#9abfa3" />
      <path d="M0 92Q110 110 190 82T360 86V142H0" fill="#5eab8c" />
      <path d="M0 115Q93 84 209 117T360 106V142H0" fill="#268371" />
      {board.map((n, i) => (
        <g
          key={i}
          transform={'translate(' + [67, 179, 273][i] + ',' + [61, 90, 124][i] + ') scale(' + n * 0.25 + ')'}
          fill={['', '#7b9da7', '#4c7d7c', '#295a55', '#133c46'][n]}
        >
          <rect width="8" height="31" x="-4" y="-30" />
          <path d="M0 -88L-25 -45L-16 -45L-34 -21H34L16 -45H25Z" />
        </g>
      ))}
    </svg>
  );
}

export function Board(props: Props) {
  const { stop, lang, board: b, change } = props;
  const { subject, level } = stop;
  const t = translator(lang);
  const toggle = (n: number) => change(b.includes(n) ? b.filter((v) => v !== n) : [...b, n]);
  const set = (i: number, n: number) => change(b.map((v, j) => (j === i ? n : v)));
  switch (subject) {
    case 'ku': {
      const { area, border } = plot(b);
      return (
        <>
          <div className="field">
            {cells(side * side).map((n) => {
              const active = b.includes(n);
              const line = (i: number) =>
                active && !b.includes(i) ? '3px solid #924912' : '1px solid #bbd5be';
              return (
                <button
                  key={n}
                  style={{
                    borderTop: line(n - side),
                    borderBottom: line(n + side),
                    borderLeft: line(n % side ? n - 1 : -1),
                    borderRight: line(n % side === side - 1 ? -1 : n + 1),
                  }}
                  aria-label={1 + Math.floor(n / side) + ', ' + (1 + (n % side))}
                  aria-pressed={active}
                  onClick={() => toggle(n)}
                >
                  {active && <Leaf size={17} />}
                </button>
              );
            })}
          </div>
          <div className="meter">
            {t('Área', 'Azalera', 'Area')} <b>{area} m²</b> · {t('Perímetro', 'Perimetroa', 'Perimeter')}{' '}
            <b>{border} m</b>
          </div>
        </>
      );
    }
    case 'zientzia': {
      const [h, d] = b,
        shadow = projection(b),
        goal = optics(stop).target;
      const x = 28 + 24 * d;
      return (
        <>
          <svg className="optics" viewBox="0 0 360 185" aria-hidden="true">
            <rect width="360" height="185" fill="#102b48" />
            <path
              d={'M28 161 L316 ' + (161 - shadow * 6) + ' V161Z'}
              fill="#ffda6055"
              stroke="#ffd574"
              strokeWidth="2"
            />
            <path d="M316 6V165" stroke="#ecf1f3" strokeWidth="10" />
            <path d={'M316 161v-' + shadow * 6} stroke="#7974d5" strokeWidth="10" />
            <path d={'M300 ' + (161 - goal * 6) + 'h33'} stroke="#63f8ce" strokeWidth="4" />
            <circle cx="28" cy="161" r="12" fill="#ffda60" />
            <rect x={x - 4} y={161 - h * 6} width="8" height={6 * h} fill="#ff7a66" />
            <g fill="#fff">
              <text x={x} y={151 - h * 6} textAnchor="middle">
                {h} cm
              </text>
              <text x={x / 2 + 14} y="179" textAnchor="middle">
                {d} cm
              </text>
              <text x="310" y="179" textAnchor="end">
                12 cm
              </text>
            </g>
          </svg>
          <div className="meter">
            {t('Sombra', 'Itzala', 'Shadow')} <b>{shadow} cm</b> · {t('Meta', 'Helburua', 'Target')}{' '}
            <b>{goal} cm</b>
          </div>
          {level !== 1 && (
            <Stepper
              label={t('Altura', 'Altuera', 'Height')}
              min={1}
              value={h}
              update={(n) => set(0, n)}
              unit=" cm"
            />
          )}
          {level > 0 && (
            <div>
              <div className="distance-label">
                {t('Distancia al foco', 'Fokurainoko distantzia', 'Distance to light')}
              </div>
              <div className="choices">
                {distances.map((n) => (
                  <button key={n} onClick={() => set(1, n)} aria-pressed={d === n}>
                    {n} cm
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      );
    }
    case 'natura': {
      const list = species(lang),
        { goal, budget } = reserve(stop);
      return (
        <>
          <div className="meter">
            {t('Coste', 'Kostua', 'Cost')}{' '}
            <b>
              {cost(b)} / {budget}
            </b>{' '}
            ·{' '}
            {t(
              'Cada ficha indica qué necesita',
              'Fitxa bakoitzak beharrak erakusten ditu',
              'Cards show what they need',
            )}
          </div>
          <div className="reserve">
            {list.map((name, i) => (
              <button key={i} onClick={() => toggle(i)} aria-pressed={b.includes(i)}>
                <span>
                  {goal.includes(i) ? '★ ' : ''}
                  {name}
                  <small>
                    {habitat[i].needs.length
                      ? '→ ' + habitat[i].needs.map((n) => list[n]).join(' + ')
                      : t('Base', 'Oinarria', 'Base')}
                  </small>
                </span>
                <b>{habitat[i].cost}</b>
              </button>
            ))}
          </div>
        </>
      );
    }
    case 'bira': {
      const { subject, context, rows } = letter(stop, lang);
      return (
        <>
          <div className="postcard">
            <Mail size={20} />
            {context}
            <p lang="eu">
              {subject} {rows.map((r, i) => r.options[b[i]] ?? '___').join(' ')}.
            </p>
          </div>
          {rows.map((row, i) => (
            <div className="word-line" key={i} lang="eu">
              <b>{row.label}</b>
              <div className="choices">
                {row.options.map((v, j) => (
                  <button key={j} aria-pressed={b[i] === j} onClick={() => set(i, j)}>
                    {v}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </>
      );
    }
    case 'historia': {
      const { docs } = archive(stop, lang);
      return (
        <div className="records">
          {docs.map(([year, author, claim], i) => (
            <button key={i} aria-pressed={b.includes(i)} onClick={() => toggle(i)}>
              <b>
                <ScrollText size={17} />
                {year}
              </b>
              <span>{author}</span>
              {claim}
            </button>
          ))}
        </div>
      );
    }
    case 'doinu':
      return <Music {...props} />;
    case 'arte': {
      if (level === 2) return <Mosaic lang={lang} axis={0} cells={b} change={change} study />;
      const labels =
        level === 0
          ? [
              'R · ' + t('Rojo', 'Gorria', 'Red'),
              'G · ' + t('Verde', 'Berdea', 'Green'),
              'B · ' + t('Azul', 'Urdina', 'Blue'),
            ]
          : [
              t('Fondo', 'Hondoa', 'Background'),
              t('Plano medio', 'Erdiko planoa', 'Middle'),
              t('Primer plano', 'Lehen planoa', 'Foreground'),
            ];
      const target = artwork(stop).answer;
      return (
        <>
          {level === 0 ? (
            <div className="swatches">
              {[b, target].map((channels, i) => (
                <div key={i}>
                  <span>
                    {i ? t('Muestra', 'Lagina', 'Sample') : t('Mi mezcla', 'Nire nahastea', 'My mix')}
                  </span>
                  <div style={{ background: rgb(channels) }}></div>
                  {i === 1 && (
                    <div className="values">
                      {channels.map((v, j) => (
                        <span key={j} aria-label={labels[j] + ' ' + v}>
                          {'RGB'[j]} {'•'.repeat(v) || '–'}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <ChevronRight />
            </div>
          ) : (
            <Landscape board={b} />
          )}
          {labels.map((label, i) => (
            <Stepper key={i} label={label} min={level} value={b[i]} update={(v) => set(i, v)} />
          ))}
        </>
      );
    }
  }
}

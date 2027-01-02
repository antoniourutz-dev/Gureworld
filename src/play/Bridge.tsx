import { useState } from 'react';
import { Undo2 } from 'lucide-react';
import type { GameProps } from './Studio';
import { bridges, canComplete, fits, sum } from './model';
import { Kimu } from '../valley/Map';
import './bridge.css';

const colors: Record<number, string> = {
  6: '#ffbd49',
  4: '#7ce6ab',
  3: '#73d5ff',
  2: '#edb6fc',
  1: '#ff9889',
};
const label = (n: number) => '1/' + 12 / n;
export function Bridge({ t, level, finish, won }: GameProps) {
  const [planks, setPlanks] = useState<number[]>([]);
  const [over, setOver] = useState(0);
  const [drag, setDrag] = useState(0);
  const { ticks, pieces, goal } = bridges[level];
  const unit = 12 / ticks,
    total = sum(planks),
    space = 12 - total;
  const done = fits(level, planks);
  const blocked = planks.length > 0 && !canComplete(level, planks);
  const remaining = goal - planks.length;
  const gap = space / unit + '/' + ticks;
  const repeated = level > 0 && new Set(planks).size < planks.length;
  function lay(n: number) {
    setDrag(0);
    if (done || planks.length >= goal || !pieces.includes(n)) return;
    if (n > space) {
      setOver(n);
      return;
    }
    const next = [...planks, n];
    setPlanks(next);
    setOver(0);
    if (fits(level, next))
      finish(
        t('¡Kimu ha cruzado!', 'Kimuk zubia zeharkatu du!', 'Kimu made it across!') +
          ' ' +
          next.map(label).join(' + ') +
          ' = 1',
      );
  }
  function remove(i: number) {
    setOver(0);
    setPlanks(planks.filter((_, k) => k !== i));
  }
  const instruction =
    level === 0
      ? t(
          'Cruza con dos tablas iguales. El puente entero mide 1.',
          'Erabili bi ohol berdin. Zubi osoak 1 neurtzen du.',
          'Use two equal planks to cross. The whole bridge measures 1.',
        )
      : t(
          'Completa una unidad con ' + goal + ' fracciones distintas.',
          'Osatu unitate bat ' + goal + ' zatiki desberdinekin.',
          'Build one whole with ' + goal + ' different fractions.',
        );
  return (
    <>
      <div className="st-task">{instruction}</div>
      <div
        className="st-stage br-stage"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          lay(drag);
        }}
      >
        <svg viewBox="0 0 840 372" aria-hidden="true">
          <defs>
            <linearGradient id="br-sky" x2="0" y2="1">
              <stop stopColor="#5dc8ee" />
              <stop offset="1" stopColor="#fff4b6" />
            </linearGradient>
            <linearGradient id="br-sea" x2="0" y2="1">
              <stop stopColor="#64efdc" />
              <stop offset="1" stopColor="#108da9" />
            </linearGradient>
            <g id="br-fir">
              <path d="M0 10V-60" stroke="#573e32" strokeWidth="7" />
              <path d="M-25 -5L-12 -29H-21L-9 -52H-16L0 -89L16 -52H9L21 -29H12L25 -5Z" fill="#176765" />
              <path d="M0 -89L16 -52H9L21 -29H12L25 -5H0Z" fill="#30a379" />
            </g>
            <g id="br-cliff">
              <path d="M-5 210H120L102 275L76 294L91 315L77 372H-5" fill="#874f3c" />
              <path d="M-5 227H97L79 259L21 277L67 278L27 372H-5" fill="#c47b4e" />
              <path d="M0 197Q20 184 45 191T98 193Q135 193 122 225L57 222L38 239L22 223H0" fill="#50963b" />
              <path d="M0 195Q35 179 78 191Q129 179 125 213H0Z" fill="#bce34e" />
              <use href="#br-fir" x="14" y="192" />
              <use href="#br-fir" x="40" y="184" transform="translate(-8 47)scale(.74)" />
            </g>
          </defs>
          <rect width="840" height="372" fill="url(#br-sky)" />
          <circle cx="602" cy="82" r="52" fill="#fff5aa" />
          <path
            fill="#fff"
            opacity=".8"
            d="M92 75Q102 51 142 58Q166 10 216 55Q251 42 276 75ZM639 99Q677 73 701 82Q733 43 777 99Z"
          />
          <path fill="#6593a5" d="M0 71L175 172L357 32L513 160L686 110L840 27V300H0" />
          <path fill="#e2f6ed" d="M264 103L357 32L436 97L385 74L378 103L343 79L330 105L320 79Z" />
          <path fill="#449b7b" d="M0 127Q160 92 428 235Q730 93 840 114V319H0" />
          <path fill="#167069" d="M0 115Q139 152 232 249L390 316L620 226Q766 145 840 164V335H0" />
          {Array.from({ length: 9 }, (_, i) => (
            <use
              key={i}
              href="#br-fir"
              transform={'translate(' + (i * 94 + 46) + ' ' + (279 + Math.sin(i) * 10) + ')scale(.6)'}
            />
          ))}
          <path d="M0 287Q230 304 444 285T840 289V372H0" fill="url(#br-sea)" />
          <path
            className="br-ripples"
            d="M161 319h155m28 25h95m23 -31h110m28 24h52"
            stroke="white"
            opacity=".7"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="28 15"
          />
          <use href="#br-cliff" />
          <use href="#br-cliff" transform="translate(840 0)scale(-1 1)" />
          <path d="M750 192V79" stroke="#824828" strokeWidth="9" />
          <path d="M746 80L681 103L746 123Z" fill={won ? '#1ee384' : '#fc6547'} />
          <path d="M120 210Q411 282 720 210" stroke="#6c492b" strokeWidth="7" fill="none" />
          <rect x="120" y="177" width="600" height="45" rx="8" fill="#152c42b0" />
          {Array.from({ length: ticks + 1 }, (_, i) => (
            <path
              key={i}
              d={'M' + (120 + (i * 600) / ticks) + ' 179v45'}
              stroke="white"
              strokeWidth="3"
              opacity=".8"
            />
          ))}
          {drag > 0 && drag <= space && (
            <rect
              x={120 + total * 50}
              y="177"
              width={drag * 50}
              height="45"
              rx="6"
              fill={colors[drag]}
              opacity=".6"
            />
          )}
        </svg>
        <div className={'br-kimu' + (won ? ' crossed' : '')}>
          <Kimu />
        </div>
        <div className="br-deck">
          {planks.map((n, i) => (
            <button
              key={i}
              aria-label={t('Quitar', 'Kendu', 'Remove') + ' ' + label(n)}
              disabled={won}
              style={{ width: (n / 12) * 100 + '%', background: colors[n] }}
              onClick={() => remove(i)}
            >
              {label(n)}
            </button>
          ))}
        </div>
        <output className="br-meter">
          {total / unit}/{ticks} {ticks !== 12 && '= ' + total + '/12'}
        </output>
      </div>
      <div className="br-sum">
        {planks.length
          ? planks.map(label).join(' + ') +
            ' = ' +
            (planks.length > 1 ? '(' + planks.map((n) => n / unit).join(' + ') + ')/' + ticks + ' = ' : '') +
            total / unit +
            '/' +
            ticks
          : t(
              'Toca una tabla o arrástrala al puente.',
              'Sakatu ohola edo arrastatu zubira.',
              'Tap a plank or drag it to the bridge.',
            )}
      </div>
      <div className="br-pieces">
        {pieces.map((n) => (
          <button
            key={n}
            disabled={won || !remaining}
            draggable={!won && remaining > 0}
            onDragStart={(e) => {
              setDrag(n);
              e.dataTransfer.setData('text/plain', label(n));
            }}
            onDragEnd={() => setDrag(0)}
            onClick={() => lay(n)}
          >
            {label(n)}
            <i>
              <span style={{ width: (n / 6) * 100 + '%', background: colors[n] }} />
            </i>
            <small>
              {n / unit}/{ticks}
            </small>
          </button>
        ))}
        <button
          aria-label={t('Deshacer', 'Desegin', 'Undo')}
          disabled={!planks.length || won}
          onClick={() => remove(planks.length - 1)}
        >
          <Undo2 />
        </button>
      </div>
      {!won && (
        <div className="st-help" aria-live="polite">
          {over
            ? label(over) +
              t(' no cabe. Sobran ', ' ez da sartzen. Soberan dago ', ' is too long. Excess length ') +
              (over - space) / unit +
              '/' +
              ticks
            : repeated
              ? t(
                  'Hay dos tablas iguales. Toca una para quitarla.',
                  'Bi ohol berdin daude. Sakatu bat kentzeko.',
                  'Two planks match. Tap one to remove it.',
                )
              : blocked && space > 0 && remaining === 0
                ? t('Ya usaste todas las tablas y aún falta ', 'Ohol guztiak erabili dituzu. Oraindik falta da ', 'All planks used. The gap is still ') + gap +
                  t('. Cambia una por otra más larga.', '. Ordezkatu bat ohol luzeago batekin.', '. Swap one for a longer plank.')
              : total === 12 || planks.length >= goal
                ? t(
                    'Cambia una tabla. Necesitas exactamente ',
                    'Aldatu ohol bat. Behar duzun kopurua ',
                    'Change a plank. You need exactly ',
                  ) + goal
                : blocked
                  ? t(
                      'Queda ' + gap + '. Aún necesitas ' + remaining + (remaining === 1 ? ' tabla.' : ' tablas.') + ' Cambia la última y cuenta las divisiones.',
                      'Falta da ' + gap + '. Oraindik ' + remaining + ' ohol behar dituzu. Aldatu azkena eta begiratu markei.',
                      'Gap ' + gap + ', planks left ' + remaining + '. Replace the last plank and count the divisions.',
                    )
                  : t('Faltan ', 'Falta da ', 'Remaining ') +
                    space / unit +
                    '/' +
                    ticks +
                    ' · ' +
                    t('Tablas', 'Oholak', 'Planks') +
                    ' ' +
                    planks.length +
                    '/' +
                    goal}
        </div>
      )}
    </>
  );
}

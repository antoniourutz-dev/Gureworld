import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  MailOpen,
  Compass,
  Lock,
  Sunrise,
  X,
  Footprints,
} from 'lucide-react';
import type { AppLanguage } from '../types/world';
import {
  alphabet,
  dailyRun,
  ending,
  friends,
  indexOfRun,
  titleFor,
  worlds,
  type Atlas,
  type Run,
} from '../systems/Atlas';
import { studyDay } from '../valley/learning';
import { names, translator } from '../valley/puzzles';
import { letterCount, pagesPerTale, starLetter } from '../systems/StarLetters';
import './atlas.css';

export function Portrait({ i }: { i: number | 'arte' }) {
  const { color, trim, mark } =
    i === 'arte' ? { color: '#ec537f', trim: '#ffdc83', mark: 'artist' } : friends[i];
  const ears =
    mark === 'rabbit'
      ? 'M19 54C-6 -4 26 -20 36 42'
      : mark === 'leaf'
        ? 'M46 40Q9 37 14 6Q43 10 46 40'
        : mark === 'owl'
          ? 'M17 56L9 16L45 33'
          : 'M14 56L19 9Q30 14 42 38';
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="a-face">
      {[-1, 1].map((s) => (
        <g key={s} transform={s === 1 ? '' : 'translate(100,0) scale(-1,1)'}>
          <path
            d={ears}
            stroke="#112c44"
            strokeWidth="4"
            fill={mark === 'leaf' ? trim : color}
            strokeLinejoin="round"
          />
          {mark !== 'leaf' && <path d="M22 46L22 24L35 40" fill={trim} />}
        </g>
      ))}
      <path d="M50 29C96 27 106 92 50 92C-6 92 4 27 50 29Z" fill={color} stroke="#112c44" strokeWidth="4" />
      <path d="M16 65Q23 50 50 65Q77 50 84 65C82 96 18 96 16 65Z" fill="#fff3cd" />
      {[-1, 1].map((s) => (
        <g key={s} transform={'translate(' + (50 + s * 17) + ' 60)'}>
          <ellipse rx={mark === 'owl' ? 14 : 9} ry={mark === 'owl' ? 15 : 11} fill="#fff7df" />
          <ellipse rx="7" ry="9" fill="#102d43" />
          <circle cx="-2" cy="-3" r="2.8" fill="white" />
          <ellipse cx={s * 6} cy="12" rx="5" ry="2.7" fill="#f5897a" />
        </g>
      ))}
      <path d="M45 70Q50 68 55 70L50 75Z" fill="#132f46" />
      <path d="M43 77Q46 81 50 76Q54 81 57 77" stroke="#132f46" strokeWidth="2" fill="none" />
      <path d="M50 25L54 37L62 40L54 43L50 52L46 43L38 40L46 37Z" fill={trim} />
      {mark === 'artist' && (
        <g transform="rotate(-12 50 26)" stroke="#112c44" strokeWidth="3">
          <path d="M22 30 Q12 23 25 17 Q56 2 77 17 Q90 26 74 31 Z" fill="#6a52bf" />
          <circle cx="53" cy="12" r="4" fill="#ffd367" />
        </g>
      )}
      {mark === 'star' && (
        <ellipse
          cx="50"
          cy="33"
          rx="46"
          ry="13"
          transform="rotate(-16,50,33)"
          stroke={trim}
          fill="none"
          strokeWidth="4"
        />
      )}
    </svg>
  );
}
export function AtlasBook({
  lang,
  atlas,
  close,
  launch,
  equip,
}: {
  lang: AppLanguage;
  atlas: Atlas;
  close: () => void;
  launch: (run: Run) => void;
  equip: (i: number | null) => void;
}) {
  const t = translator(lang),
    labels = names(lang);
  const ref = useRef<HTMLDialogElement>(null);
  const [day, setDay] = useState(studyDay);
  const n = atlas.results.length,
    count = Math.floor(n / 2),
    current = Math.min(5, count);
  const [focus, setFocus] = useState(current);
  const unlocked = focus < count,
    found = atlas.lastDay === day;
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    const id = setInterval(() => setDay(studyDay()), 15000);
    return () => {
      clearInterval(id);
      el.close();
    };
  }, []);
  const next = indexOfRun(dailyRun(found ? day + 1 : day));
  return (
    <dialog
      ref={ref}
      className="a-book"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-labelledby="atlas-heading"
    >
      <header>
        <Compass />
        <h2 id="atlas-heading">
          {t('Atlas de las seis huellas', 'Sei aztarnen atlasa', 'Atlas of six trails')}
        </h2>
        <button aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close}>
          <X />
        </button>
      </header>
      <section className="a-page">
        <div className="a-hero">
          <Portrait i={focus} />
          <div>
            <small>
              {labels[worlds[focus]]} · {focus + 1}/6
            </small>
            <h3>{unlocked ? friends[focus].name : titleFor(focus, lang)}</h3>
            <p>
              {unlocked
                ? ending(focus, lang)
                : focus !== current
                  ? t(
                      'Sigue la pista anterior para llegar hasta aquí.',
                      'Jarraitu aurreko arrastoari hona iristeko.',
                      'Follow the previous clue to get here.',
                    )
                  : n === 0
                    ? t(
                        'El sol no ha salido. Descubre seis letras y reúne a los guardianes del amanecer.',
                        'Eguzkia ez da atera. Bildu sei letra eta elkartu egunsentiaren zaindariak.',
                        'The sun has not risen. Find six letters and reunite the guardians of dawn.',
                      )
                    : t('Sigue a ', 'Jarraitu honi · ', 'Follow ') +
                      friends[focus].name +
                      t(
                        ' y descubre la siguiente letra.',
                        ' eta aurkitu hurrengo letra.',
                        ' and find the next letter.',
                      )}
            </p>
          </div>
        </div>
        <div className="a-friends">
          {friends.map((f, i) => (
            <button
              key={i}
              aria-pressed={i === focus}
              onClick={() => setFocus(i)}
              aria-label={
                i <= count
                  ? f.name
                  : labels[worlds[i]] + ' · ' + t('Por descubrir', 'Aurkitzeko', 'Undiscovered')
              }
              className={i > count ? 'locked' : ''}
            >
              <Portrait i={i} />
              <span>{i <= count ? f.name : <Lock size={15} />}</span>
              {i === atlas.equipped && <Check size={18} />}
            </button>
          ))}
        </div>
        <div className="a-word">
          {friends.map((f, i) => (
            <span key={f.name} className={i < count ? 'lit' : ''}>
              {i < count ? alphabet[i] : '·'}
            </span>
          ))}
        </div>
        {unlocked && (
          <button className="a-equip" onClick={() => equip(atlas.equipped === focus ? null : focus)}>
            {atlas.equipped === focus
              ? t('Viajar solo con Kimu', 'Bidaiatu Kimurekin bakarrik', 'Travel with Kimu alone')
              : t('Viajar con ', 'Bidaidea · ', 'Travel with ') + friends[focus].name}
          </button>
        )}
        {n < 12 ? (
          <button className="a-start" onClick={() => launch({ n, day: null })}>
            <Compass />
            {n
              ? t('Continuar', 'Jarraitu', 'Continue')
              : t('Empezar expedición', 'Hasi espedizioa', 'Start expedition')}{' '}
            · {labels[worlds[current]]}
            <ChevronRight />
          </button>
        ) : (
          <button className="a-start a-done" onClick={() => launch({ n: 11, day: null })}>
            <Sunrise />
            {t('Volver a ver el amanecer', 'Ikusi berriro egunsentia', 'Replay the sunrise')} · 6/6
          </button>
        )}
        <button className="a-today" disabled={found} onClick={() => launch(dailyRun(day))}>
          <Footprints />
          <span>
            {found
              ? t('Mañana', 'Bihar', 'Tomorrow')
              : t('La huella de hoy', 'Gaurko aztarna', 'Today’s trail')}{' '}
            · {friends[next].name}
            <small>
              {labels[worlds[next]]} ·{' '}
              {atlas.discoveries < letterCount
                ? t('Carta', 'Gutuna', 'Letter') + ' ' + (atlas.discoveries + 1) + '/' + letterCount
                : t('Huellas encontradas', 'Aurkitutako aztarnak', 'Trails found') + ' ' + atlas.discoveries}
            </small>
          </span>
          {found ? <Check /> : <ChevronRight />}
        </button>
        {atlas.discoveries > 0 && <NightMail count={atlas.discoveries} lang={lang} />}
      </section>
    </dialog>
  );
}

export function Letter({ page, lang }: { page: number; lang: AppLanguage }) {
  const { step, points, edges, text, title } = starLetter(page, lang);
  return (
    <article className="a-letter" aria-live="polite">
      <svg viewBox="0 0 102 93" aria-hidden="true">
        {edges.map(
          ([a, b], k) =>
            a <= step &&
            b <= step && (
              <line
                key={k}
                x1={points[a][0]}
                y1={points[a][1]}
                x2={points[b][0]}
                y2={points[b][1]}
                stroke="#88eeff"
                strokeWidth="1.25"
              />
            ),
        )}
        {points.map(([x, y], k) => (
          <g key={k} transform={'translate(' + x + ' ' + y + ')'}>
            <circle r={k <= step ? 6 : 2} fill={k <= step ? '#ffcd623d' : '#fff6'} />
            {k <= step && <path d="M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z" fill="#ffe288" />}
          </g>
        ))}
      </svg>
      <div>
        <h3>
          {title} · {step + 1}/{pagesPerTale}
        </h3>
        <p>{text}</p>
      </div>
    </article>
  );
}

function NightMail({ count, lang }: { count: number; lang: AppLanguage }) {
  const t = translator(lang);
  const last = Math.min(count, letterCount) - 1;
  const [page, setPage] = useState(last);
  return (
    <details className="a-mail">
      <summary>
        <MailOpen />
        {t('Cartas de las estrellas', 'Izarren gutunak', 'Letters from the stars')} · {last + 1}/{letterCount}
      </summary>
      <Letter page={page} lang={lang} />
      <div>
        <button
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
          aria-label={t('Carta anterior', 'Aurreko gutuna', 'Previous letter')}
        >
          <ChevronLeft />
        </button>
        <span>
          {page + 1} / {last + 1}
        </span>
        <button
          disabled={page === last}
          onClick={() => setPage(page + 1)}
          aria-label={t('Carta siguiente', 'Hurrengo gutuna', 'Next letter')}
        >
          <ChevronRight />
        </button>
      </div>
    </details>
  );
}

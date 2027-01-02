import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { ArrowRight, Check, Flag, Lock, Sailboat, Star, X } from 'lucide-react';
import { kimu, useTopic } from '../../kimu/store';
import { KimuButton } from '../../kimu/KimuButton';
import { seeded, shuffle, tx, type Text } from '../../grand/logic/util';
import { AudioManager } from '../../systems/AudioManager';
import type { AppLanguage } from '../../types/world';
import { translator } from '../../valley/puzzles';
import { cloths, cupStars, raceOpen, type Viaje } from '../progress';
import { races } from './course';
import { bag, knot, meetings, paperWind, paperYaw, partIds, parts, partsJob, praise, type Meeting, type PartId, type Thing } from './learn';
import { bestBoom, toWind } from './sailing';

interface Base {
  lang: AppLanguage;
  level: number;
  seed: number;
  done: (slips: number) => void;
  next: () => void;
}
const good = (i: number) => AudioManager.playPianoNote(440 + i * 65, 0.5, 0.28, 'crystal');
function Go({ lang, next, label }: { lang: AppLanguage; next: () => void; label?: string }) {
  const b = useRef<HTMLButtonElement>(null);
  useEffect(() => b.current?.focus({ preventScroll: true }), []);
  return (
    <button ref={b} className="saber-go" onClick={next} data-testid="vj-next">
      {label ?? translator(lang)('Seguir', 'Jarraitu', 'Go on')} <ArrowRight size={22} />
    </button>
  );
}
/** What goes on board, one thing at a time, with its reason. */
export function Gear({ lang, seed, done, next }: Base) {
  const t = translator(lang),
    list = useMemo(() => shuffle(seeded(seed), bag), [seed]),
    need = bag.filter((x) => x.take).length;
  const [got, setGot] = useState<string[]>([]),
    [bad, setBad] = useState<string[]>([]),
    [last, setLast] = useState<Thing | null>(null),
    won = got.length === need;
  const text = tx('¿Qué llevas al velero?', 'Zer eramango duzu belaontzira?', 'What do you take on the dinghy?');
  useTopic(won ? null : { lamp: 'bela', text, hint: tx('Piensa en el sol, el agua y el viento.', 'Pentsatu eguzkian, uretan eta haizean.', 'Think of the sun, the water and the wind.'), drop: null, how: [] }, [won]);
  function tap(x: Thing) {
    setLast(x);
    if (!x.take) {
      AudioManager.playError();
      setBad([...bad, x.id]);
      return;
    }
    const n = [...got, x.id];
    setGot(n);
    good(n.length);
    if (n.length === need) {
      AudioManager.playSuccess();
      done(bad.length);
    }
  }
  return (
    <>
      <p className="q-ask" data-testid="vj-text">{won ? t('¡Bolsa lista!', 'Poltsa prest!', 'Your bag is ready!') : text[lang]}</p>
      <div className="vl-bag" aria-label={t('Bolsa', 'Poltsa', 'Bag')}>
        {Array.from({ length: need }, (_, i) => (
          <i key={i} className={got[i] ? 'on' : ''}>{bag.find((x) => x.id === got[i])?.icon}</i>
        ))}
      </div>
      {!won && (
        <div className="vl-things">
          {list.map((x) => (
            <button key={x.id} disabled={got.includes(x.id) || bad.includes(x.id)} className={got.includes(x.id) ? 'in' : ''} onClick={() => tap(x)} data-right={(x.take && !got.includes(x.id)) || undefined}>
              <i>{x.icon}</i>
              {x.name[lang]}
            </button>
          ))}
        </div>
      )}
      {last && (
        <p className={'saber-note' + (last.take ? ' good' : '')} role="status">
          {last.take ? <Check size={22} /> : <X size={22} />}
          {last.why[lang]}
        </p>
      )}
      {won ? <Go lang={lang} next={next} /> : <KimuButton lang={lang} inline />}
    </>
  );
}
/** The pieces of the real dinghy: first each one says what it does, then they have to be found. */
export function Parts({ lang, level, seed, done, next, dots, close }: Base & { dots: RefObject<Partial<Record<PartId, HTMLElement | null>>>; close: () => void }) {
  const t = translator(lang),
    job = useMemo(() => partsJob(level, seeded(seed)), [level, seed]);
  const [seen, setSeen] = useState<PartId[]>([]),
    [open, setOpen] = useState<PartId | null>(null),
    [at, setAt] = useState(-1),
    [bad, setBad] = useState<PartId[]>([]),
    [slips, setSlips] = useState(0),
    [fine, setFine] = useState<PartId | null>(null),
    all = seen.length === partIds.length,
    q = job[at],
    won = at >= job.length;
  const ask = (k: (typeof job)[number]): Text => (k.byName ? tx(`Señala: ${parts[k.id].name.es}`, `Erakutsi: ${parts[k.id].name.eu}`, `Point to the ${parts[k.id].name.en.toLowerCase()}`) : parts[k.id].ask);
  const text = q ? ask(q) : tx('Toca los puntos para conocer cada pieza.', 'Ukitu puntuak pieza bakoitza ezagutzeko.', 'Tap the dots to meet each piece.');
  useTopic(won ? null : { lamp: 'bela', text, hint: q ? parts[q.id].does : text, drop: null, how: [] }, [at, won]);
  function tap(id: PartId) {
    if (at < 0) {
      AudioManager.playPianoNote(560 + partIds.indexOf(id) * 35, 0.45, 0.25, 'crystal');
      setOpen(id);
      if (!seen.includes(id)) setSeen([...seen, id]);
      return;
    }
    if (!q || fine) return;
    if (id !== q.id) {
      AudioManager.playError();
      setSlips(slips + 1);
      setBad([...bad, id]);
      if (bad.length) kimu.nudge('stuck');
      return;
    }
    setFine(id);
    setBad([]);
    good(at);
    setTimeout(() => {
      setFine(null);
      setAt(at + 1);
      if (at === job.length - 1) {
        AudioManager.playSuccess();
        done(slips);
      }
    }, 1000);
  }
  const wrong = bad[bad.length - 1];
  return (
    <div className="saber vl-parts">
      <div className="vl-dots">
        {partIds.map((id) => (
          <button
            key={id}
            ref={(e) => void (dots.current[id] = e)}
            className={(at < 0 ? (open === id ? 'now ' : '') + (seen.includes(id) ? 'seen' : '') : fine === id ? 'yes' : bad.includes(id) ? 'no' : '') || undefined}
            aria-label={at < 0 && seen.includes(id) ? parts[id].name[lang] : `${t('Pieza', 'Pieza', 'Piece')} ${partIds.indexOf(id) + 1}`}
            hidden={won}
            onClick={() => tap(id)}
            data-right={(at < 0 ? !seen.includes(id) : q?.id === id) || undefined}
          >
            <i />
            {((at < 0 && open === id) || fine === id) && <b>{parts[id].name[lang]}</b>}
          </button>
        ))}
      </div>
      <section className="saber-panel q-panel vl-card" role="dialog" aria-label={t('Partes del velero', 'Belaontziaren zatiak', 'Parts of the dinghy')}>
        <h2>{at < 0 && open ? parts[open].name[lang] : t('Partes del velero', 'Belaontziaren zatiak', 'Parts of the dinghy')}</h2>
        <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close}>
          <X size={22} />
        </button>
        {at < 0 ? (
          <>
            <p className="q-ask" data-testid="vj-text">{(open ? parts[open].does : text)[lang]}</p>
            {all ? (
              <button className="saber-go" onClick={() => (setAt(0), setOpen(null), AudioManager.playUiClick())} data-testid="vl-find">
                {t('Ahora, encuéntralas', 'Orain, aurkitu', 'Now find them')} <ArrowRight size={22} />
              </button>
            ) : (
              <div className="vl-seen" aria-live="polite">{seen.length}/{partIds.length}</div>
            )}
          </>
        ) : won ? (
          <>
            <p className="q-ask">{t('¡Ya conoces tu barco!', 'Ezagutzen duzu zure ontzia!', 'Now you know your boat!')}</p>
            <Go lang={lang} next={next} />
          </>
        ) : (
          <>
            <p className="q-ask" data-testid="vj-text" aria-live="polite">{text[lang]}</p>
            <span className="q-dots">{job.map((_, i) => <i key={i} className={i < at ? 'done' : i === at ? 'now' : ''} />)}</span>
            {wrong && (
              <p className="saber-note" role="status">
                {t(`Eso es: ${parts[wrong].name.es}.`, `Hori hau da: ${parts[wrong].name.eu}.`, `That is the ${parts[wrong].name.en.toLowerCase()}.`)}
                {bad.length > 1 && ' ' + parts[q.id].does[lang]}
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
}
// ---- Knot ----
/** The rope as one line that is drawn in pieces, so that it can pass over and under itself. */
const rope: [number, number][] = [[150, 236], [150, 205], [153, 172], [172, 134], [197, 100], [199, 62], [162, 38], [124, 60], [124, 98], [158, 134], [194, 166], [186, 198], [148, 208], [106, 190], [88, 142], [100, 92], [136, 78], [172, 74], [212, 58], [252, 40]];
const line = (from: number, to: number) => {
  const p: string[] = [];
  for (let i = from; i < to; i++)
    for (let k = 0; k <= 10; k++) {
      const s = k / 10,
        [a, b, c, d] = [-1, 0, 1, 2].map((o) => rope[Math.max(0, Math.min(rope.length - 1, i + o))]);
      p.push([0, 1].map((j) => (0.5 * (2 * b[j] + (c[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s * s + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * s * s * s)).toFixed(1)).join(' '));
    }
  return 'M' + p.join('L');
};
const pieces = { stand: line(0, 7), cross: line(7, 11), round: line(11, 15), eye: line(15, 17), out: line(17, 19) };
const Strand = ({ d, fresh }: { d: string; fresh?: boolean }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round" className={fresh ? 'fresh' : undefined}>
    <path d={d} stroke="#7a5416" strokeWidth="21" />
    <path d={d} stroke="#f2b21f" strokeWidth="15" />
    <path d={d} stroke="#fbe3a0" strokeWidth="4" strokeDasharray="2 11" />
  </g>
);
export function Knot({ lang, done, next }: Base) {
  const t = translator(lang),
    [at, setAt] = useState(0),
    [slips, setSlips] = useState(0),
    [bad, setBad] = useState(false),
    won = at >= knot.length,
    q = knot[at];
  useTopic(won ? null : { lamp: 'bela', text: q.ask, hint: tx('El cabo dibuja un 8: delante, detrás y por el ojo.', 'Sokak 8 bat marrazten du: aurretik, atzetik eta begitik.', 'The rope draws an 8: in front, behind and through the loop.'), drop: null, how: [] }, [at]);
  function tap(i: 0 | 1) {
    if (i !== q.right) {
      AudioManager.playError();
      setSlips(slips + 1);
      setBad(true);
      return;
    }
    setBad(false);
    setAt(at + 1);
    if (at === knot.length - 1) {
      AudioManager.playSuccess();
      done(slips);
    } else good(at * 2);
  }
  return (
    <>
      <p className="q-ask" data-testid="vj-text">{won ? knot[knot.length - 1].say[lang] : q.ask[lang]}</p>
      <svg viewBox="60 22 210 212" className={'vl-knot' + (won ? ' tight' : '')} role="img" aria-label={t('Nudo en ocho', 'Zortzi-korapiloa', 'Figure-eight knot')}>
        {at > 1 && <Strand d={pieces.round} fresh={at === 2} />}
        {at > 2 && <Strand d={pieces.out} fresh />}
        <Strand d={pieces.stand} />
        {at > 0 && <Strand d={pieces.cross} fresh={at === 1} />}
        {at > 2 && <Strand d={pieces.eye} fresh />}
        {!won && <circle cx={[rope[7], rope[11], rope[15]][at][0]} cy={[rope[7], rope[11], rope[15]][at][1]} r="13" className="tip" />}
      </svg>
      {!won && (
        <div className="vl-two">
          {[q.a, q.b].map((o, i) => (
            <button key={at + '.' + i} onClick={() => tap(i as 0 | 1)} data-right={i === q.right || undefined}>
              {o[lang]}
            </button>
          ))}
        </div>
      )}
      {(bad || at > 0) && !won && (
        <p className={'saber-note' + (bad ? '' : ' good')} role="status">
          {bad ? t('Así se soltaría. Mira cómo se dibuja un 8.', 'Horrela askatuko litzateke. Begira nola marrazten den 8 bat.', 'That would come undone. Look at how an 8 is drawn.') : knot[at - 1].say[lang]}
        </p>
      )}
      {won ? <Go lang={lang} next={next} /> : <KimuButton lang={lang} inline />}
    </>
  );
}
// ---- Rules ----
const hull = 'M0 -25C10 -13 11 4 8 20H-8C-11 4 -10 -13 0 -25Z';
function Boat({ b, i, lang, state, tap, right }: { b: Meeting['boats'][number]; i: number; lang: AppLanguage; state: 'yes' | 'no' | ''; tap: () => void; right: boolean }) {
  const a = toWind({ yaw: paperYaw(b.yaw) }, paperWind),
    boom = bestBoom(a) * (a >= 0 ? -1 : 1),
    c = ['#1f6fa8', '#e4691f'][i],
    name = [tx('Barco azul', 'Ontzi urdina', 'Blue boat'), tx('Barco naranja', 'Ontzi laranja', 'Orange boat')][i][lang],
    e = [-Math.sin(boom) * 30, Math.cos(boom) * 30 - 8];
  return (
    <g transform={`translate(${b.x} ${b.y})`} role="button" tabIndex={0} aria-label={name} onClick={tap} onKeyDown={(k) => (k.key === 'Enter' || k.key === ' ') && (k.preventDefault(), tap())} className={'vl-boat ' + state} data-right={right || undefined}>
      <circle r="38" className="halo" />
      <g transform={`rotate(${b.yaw}) scale(1.3)`}>
        <path d="M-5 27Q-9 44 -13 60M5 27Q9 44 13 60" stroke="#fff" strokeWidth="3.5" fill="none" opacity=".75" strokeLinecap="round" />
        <path d={hull} fill={c} stroke="#17324b" strokeWidth="3" />
        {/* Red and green, as in the lights of any boat */}
        <circle cx="-8" cy="-2" r="4" fill="#e0352a" stroke="#fff" strokeWidth="1.5" />
        <circle cx="8" cy="-2" r="4" fill="#1f9d57" stroke="#fff" strokeWidth="1.5" />
        <path d={`M0 -8Q${e[0] * 0.5 + Math.cos(boom) * Math.sign(-boom) * 9} ${e[1] * 0.5 + Math.sin(boom) * 4} ${e[0]} ${e[1]}`} stroke="#fffaf0" strokeWidth="7" fill="none" strokeLinecap="round" />
        <path d={`M0 -8Q${e[0] * 0.5 + Math.cos(boom) * Math.sign(-boom) * 9} ${e[1] * 0.5 + Math.sin(boom) * 4} ${e[0]} ${e[1]}`} stroke="#17324b" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}
export function Rules({ lang, seed, done, next }: Base) {
  const t = translator(lang),
    list = useMemo(() => meetings(seeded(seed)), [seed]),
    [at, setAt] = useState(0),
    [slips, setSlips] = useState(0),
    [bad, setBad] = useState<number | null>(null),
    [ok, setOk] = useState(false),
    m = list[at],
    text = tx('¿Qué barco cede el paso? Tócalo.', 'Zein ontzik uzten du pasatzen? Ukitu.', 'Which boat gives way? Tap it.');
  useTopic(ok ? null : { lamp: 'bela', text, hint: m.hint, drop: null, how: [] }, [at, ok]);
  function tap(i: number) {
    if (ok) return;
    if (i !== m.gives) {
      AudioManager.playError();
      setBad(i);
      return setSlips(slips + 1);
    }
    setOk(true);
    setBad(null);
    if (at === list.length - 1) {
      AudioManager.playSuccess();
      done(slips);
    } else good(at * 2);
  }
  return (
    <>
      <p className="q-ask" data-testid="vj-text">{ok ? praise(seeded(seed + at))[lang] : text[lang]}</p>
      <svg viewBox="0 0 320 212" className="vl-sea">
        <rect width="320" height="212" rx="18" fill="#4fb3d9" />
        <path d="M30 60q12 -7 24 0t24 0M232 88q12 -7 24 0t24 0M20 190q12 -7 24 0t24 0M240 196q12 -7 24 0t24 0" stroke="#ffffff66" strokeWidth="3" fill="none" />
        <g fill="#fffaf0">
          <path d="M153 8h14v22h12l-19 21l-19 -21h12z" stroke="#17324b" strokeWidth="2.5" />
          <text x="186" y="28" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="17">{t('Viento', 'Haizea', 'Wind')}</text>
        </g>
        {m.boats.map((b, i) => (
          <Boat key={at + '.' + i} b={b} i={i} lang={lang} tap={() => tap(i)} state={ok && i === m.gives ? 'yes' : bad === i ? 'no' : ''} right={!ok && i === m.gives} />
        ))}
      </svg>
      <span className="q-dots">{list.map((_, i) => <i key={i} className={i < at || (ok && i === at) ? 'done' : i === at ? 'now' : ''} />)}</span>
      {(ok || bad !== null) && (
        <p className={'saber-note' + (ok ? ' good' : '')} role="status">
          {(ok ? m.rule : m.hint)[lang]}
        </p>
      )}
      {ok ? (
        <Go
          key={at}
          lang={lang}
          next={() => {
            if (at === list.length - 1) return next();
            setAt(at + 1);
            setOk(false);
          }}
        />
      ) : (
        <KimuButton lang={lang} inline />
      )}
    </>
  );
}
// ---- Races ----
export const clockOf = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const Stars = ({ n, size = 22 }: { n: number; size?: number }) => (
  <span className="q-stars" role="img" aria-label={`${n}/3`}>
    {[1, 2, 3].map((i) => (
      <Star key={i} size={size} className={i <= n ? 'on' : ''} />
    ))}
  </span>
);
/** The school when the course is over: races, sailing for pleasure and the colours of the sail. */
export function Club({ v, lang, race, free, hoist, close }: { v: Viaje; lang: AppLanguage; race: (i: number) => void; free: () => void; hoist: (i: number) => void; close: () => void }) {
  const t = translator(lang),
    n = cupStars(v);
  return (
    <div className="saber">
      <section className="saber-panel q-panel vj-panel" role="dialog" aria-label={t('Escuela de vela', 'Bela-eskola', 'Sailing school')}>
        <h2>{t('Escuela de vela', 'Bela-eskola', 'Sailing school')}</h2>
        <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close}>
          <X size={22} />
        </button>
        {races.map((r, i) => {
          const shut = !raceOpen(v, i);
          return (
            <button key={i} className="q-level" disabled={shut} onClick={() => race(i)} data-testid={'vl-race-' + i}>
              <b>{shut ? <Lock size={21} /> : <Flag size={21} />}</b>
              <span>
                {r.title[lang]}
                <small className="vj-far">{shut ? t('Termina antes la anterior', 'Amaitu aurrekoa lehenik', 'Finish the one before first') : v.times[i] ? `${r.about[lang]} · ${clockOf(v.times[i])}` : r.about[lang]}</small>
              </span>
              {!shut && <Stars n={v.cups[i]} />}
            </button>
          );
        })}
        <button className="q-level" onClick={free} data-testid="vl-free">
          <b>
            <Sailboat size={22} />
          </b>
          <span>{t('Navegar por gusto', 'Gogoz nabigatu', 'Sail for fun')}</span>
        </button>
        <div className="vl-cloths" role="group" aria-label={t('Color de la vela', 'Belaren kolorea', 'Colour of the sail')}>
          {cloths.map((c, i) => (
            <button key={i} aria-pressed={v.cloth === i} disabled={n < c.need} onClick={() => hoist(i)} aria-label={`${t('Vela', 'Bela', 'Sail')} ${i + 1}${n < c.need ? ` (${c.need} ★)` : ''}`}>
              <svg viewBox="0 0 44 52" aria-hidden="true">
                <path d="M8 3Q36 22 40 46H8Z" fill={c.a} stroke="#17324b" strokeWidth="2.5" strokeLinejoin="round" />
                <path d="M8 36Q24 31 39 39L40 46H8Z" fill={c.b} />
              </svg>
              {n < c.need && <small>{c.need} ★</small>}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
export interface Cup {
  i: number;
  place: number;
  time: number;
  early: boolean;
  best: number;
  stars: number;
}
export function Result({ cup, lang, course, again, next }: { cup: Cup; lang: AppLanguage; course: boolean; again: () => void; next: () => void }) {
  const t = translator(lang);
  return (
    <div className="saber">
      <section className="saber-talk vj-landed" role="dialog" aria-label={races[cup.i].title[lang]}>
        <Stars n={cup.stars} size={30} />
        <h2>{cup.place === 1 ? t('¡Has ganado la regata!', 'Estropada irabazi duzu!', 'You won the race!') : t(`¡Llegas en el puesto ${cup.place}!`, `${cup.place}. postuan iritsi zara!`, `You finish number ${cup.place}!`)}</h2>
        <p>
          {clockOf(cup.time)}
          {cup.early && t(' (con 5 s por salida adelantada)', ' (5 s gehiago, goizegi irteteagatik)', ' (with 5 s for starting early)')}
          {!cup.early && cup.best > 0 && Math.round(cup.time) < cup.best && ' · ' + t('¡Tu mejor tiempo!', 'Zure denborarik onena!', 'Your best time!')}
        </p>
        <Go lang={lang} next={next} />
        {!course && (
          <button className="q-soft" onClick={again} data-testid="vl-again">
            {t('Correrla otra vez', 'Berriro egin', 'Sail it again')}
          </button>
        )}
      </section>
    </div>
  );
}

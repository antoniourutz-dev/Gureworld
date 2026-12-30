import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Droplets, Lightbulb, Minus, Play as PlayIcon, Plus, Volume2 } from 'lucide-react';
import type { LampId } from '../aventura/lamps';
import { KimuButton } from '../kimu/KimuButton';
import { kimu, useTopic } from '../kimu/store';
import { euros } from '../aventura/travels';
import { say } from '../grand/store';
import type { Text } from '../grand/logic/util';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { bins, type Bin, type ChartJob, type FillJob, type Trash } from './tales';
import { grams, type JoinJob, type LoadJob, type RoadJob, type SumJob } from './jobs';

interface Base {
  lang: AppLanguage;
  /** How many slips it took. Called once. */
  done: (slips: number) => void;
  next: () => void;
  lamp?: LampId;
  level?: number;
}
/** Help that grows: a hint after the first slip and the whole way after the second. */
export function Help({ slips, won, hint, steps, lang, next, lamp, level, text }: { slips: number; won: boolean; hint: Text; steps: Text[]; lang: AppLanguage; next: () => void; lamp?: LampId; level?: number; text?: Text }) {
  const t = translator(lang),
    go = useRef<HTMLButtonElement>(null);
  useTopic(won ? null : { lamp, level, text: text ?? hint, hint, drop: null, how: [] }, [won, hint.es, text?.es]);
  useEffect(() => {
    if (slips && !won) kimu.nudge('stuck');
  }, [slips]);
  useEffect(() => {
    if (won) go.current?.focus({ preventScroll: true });
  }, [won]);
  return (
    <>
      <div aria-live="polite" className="av-help">
        {(won || slips > 1) && (
          <div className={'saber-note' + (won ? ' good' : '')}>
            {won ? <Check size={24} /> : <Lightbulb size={24} />}
            <ol className="av-steps">
              {steps.map((s, i) => (
                <li key={i}>{s[lang]}</li>
              ))}
            </ol>
          </div>
        )}
        {!won && slips === 1 && (
          <div className="saber-note">
            <Lightbulb size={24} />
            {hint[lang]}
          </div>
        )}
      </div>
      {!won && <KimuButton lang={lang} inline />}
      {won && (
        <button ref={go} className="saber-go" onClick={next} data-testid="vj-next">
          {t('Seguir', 'Jarraitu', 'Go on')} <ArrowRight size={22} />
        </button>
      )}
    </>
  );
}
function useTries(done: (slips: number) => void) {
  const [slips, setSlips] = useState(0),
    [won, setWon] = useState(false);
  return {
    slips,
    won,
    check(ok: boolean) {
      if (won) return;
      if (ok) {
        AudioManager.playSuccess();
        setWon(true);
        done(slips);
      } else {
        AudioManager.playError();
        setSlips(slips + 1);
      }
    },
  };
}
const icon = { apple: '🍎', fish: '🐟', letter: '✉️' };
export function Load({ job, lang, done, next, lamp, level }: Base & { job: LoadJob }) {
  const t = translator(lang),
    [n, setN] = useState(0),
    w = useTries(done);
  const put = (k: number) => {
    setN((v) => Math.max(0, Math.min(12, v + k)));
    AudioManager.playFootstep(false, 'wood');
  };
  return (
    <>
      <p className="q-ask" data-testid="vj-text">{job.text[lang]}</p>
      <div className="vj-truck" role="img" aria-label={t(`${n} cajas cargadas`, `${n} kaxa kargatuta`, `${n} boxes loaded`)}>
        {Array.from({ length: n }, (_, i) => (
          <i key={i}>
            {icon[job.thing]}
            <b>{job.per}</b>
          </i>
        ))}
        {!n && <span>{t('El coche está vacío', 'Autoa hutsik dago', 'The car is empty')}</span>}
      </div>
      {!w.won && (
        <div className="vj-count">
          <button onClick={() => put(-1)} disabled={!n} aria-label={t('Quitar una caja', 'Kendu kaxa bat', 'Take a box off')}>
            <Minus size={26} />
          </button>
          <output data-testid="vj-count">{n}</output>
          <button onClick={() => put(1)} disabled={n >= 12} aria-label={t('Poner una caja', 'Jarri kaxa bat', 'Put a box on')} data-testid="vj-plus">
            <Plus size={26} />
          </button>
          <button className="saber-go" disabled={!n} onClick={() => w.check(n === job.right)} data-testid="vj-check">
            {t('Listo', 'Prest', 'Ready')}
          </button>
        </div>
      )}
      <Help {...w} hint={job.hint} steps={job.steps} text={job.text} lang={lang} next={next} lamp={lamp} level={level} />
    </>
  );
}
const face = (n: number, what: SumJob['what'], lang: AppLanguage) => (what === 'money' ? (n >= 100 ? euros(n)[lang] : n + ' c') : grams(n)[lang]);
/** Coins in a hand or weights on the scales. */
export function Sum({ job, lang, done, next, lamp, level }: Base & { job: SumJob }) {
  const t = translator(lang),
    [on, setOn] = useState<number[]>([]),
    w = useTries(done);
  const total = on.reduce((s, i) => s + job.tokens[i], 0),
    tilt = Math.max(-14, Math.min(14, ((total - job.goal) / job.goal) * 22));
  const flip = (i: number) => {
    if (w.won) return;
    setOn((l) => (l.includes(i) ? l.filter((k) => k !== i) : [...l, i]));
    AudioManager.playPianoNote(on.includes(i) ? 520 : 780, 0.5, 0.16, 'crystal');
  };
  return (
    <>
      <p className="q-ask" data-testid="vj-text">{job.text[lang]}</p>
      {job.what === 'weight' && (
        <svg viewBox="0 0 300 120" className="vj-scale" aria-hidden="true">
          <path d="M150 112V30M118 112h64" stroke="#5a4630" strokeWidth="7" strokeLinecap="round" />
          <g style={{ transform: `rotate(${tilt}deg)`, transformOrigin: '150px 30px', transition: 'transform .35s' }}>
            <path d="M42 30H258" stroke="#8a6340" strokeWidth="8" strokeLinecap="round" />
            {[42, 258].map((x) => (
              <g key={x}>
                <path d={`M${x} 30l-30 44h60z`} fill="none" stroke="#9aa6ad" strokeWidth="2.5" />
                <path d={`M${x - 36} 74h72q-6 18-36 18t-36-18z`} fill="#d9a92e" />
              </g>
            ))}
            <path d="M24 73q2-26 20-25t18 25z" fill="#3f3a40" />
            {on.map((i, k) => (
              <rect key={i} x={232 + (k % 4) * 14} y={62 - Math.floor(k / 4) * 13} width="12" height="12" rx="2" fill="#5b6b78" />
            ))}
          </g>
        </svg>
      )}
      <div className={'vj-tray ' + job.what} aria-live="polite">
        <span>{job.what === 'money' ? t('En la mano', 'Eskuan', 'In her hand') : t('En la balanza', 'Balantzan', 'On the scales')}</span>
        <output data-testid="vj-total">{job.what === 'money' ? euros(total)[lang] : total + ' g'}</output>
      </div>
      <div className={'vj-tokens ' + job.what}>
        {job.tokens.map((n, i) => (
          <button key={i} aria-pressed={on.includes(i)} className={job.what === 'money' ? (n >= 500 ? 'note n' + n : n >= 100 ? 'coin big' : 'coin') : 'mass'} style={job.what === 'weight' ? ({ '--s': 0.72 + Math.cbrt(n) / 26 } as React.CSSProperties) : undefined} onClick={() => flip(i)} data-n={n}>
            {face(n, job.what, lang)}
          </button>
        ))}
      </div>
      {!w.won && (
        <button className="saber-go" disabled={!total} onClick={() => w.check(total === job.goal)} data-testid="vj-check">
          {job.what === 'money' ? t('Dar el cambio', 'Eman buelta', 'Give the change') : t('Comprobar', 'Egiaztatu', 'Check')}
        </button>
      )}
      <Help {...w} hint={job.hint} steps={job.steps} text={job.text} lang={lang} next={next} lamp={lamp} level={level} />
    </>
  );
}
export function Road({ job, lang, done, next, lamp, level }: Base & { job: RoadJob }) {
  const w = useTries(done),
    [bad, setBad] = useState<number[]>([]);
  return (
    <>
      <p className="q-ask" data-testid="vj-text">{job.text[lang]}</p>
      <div className="vj-roads">
        {job.ways.map((r, i) => (
          <button
            key={i}
            data-right={i === job.right || undefined}
            className={w.won && i === job.right ? 'yes' : ''}
            disabled={w.won || bad.includes(i)}
            onClick={() => {
              if (i !== job.right) setBad([...bad, i]);
              w.check(i === job.right);
            }}
          >
            <b>{r.name[lang]}</b>
            <span>
              {r.km} km <i className="vj-limit">{r.speed}</i> km/h
            </span>
          </button>
        ))}
      </div>
      <Help {...w} hint={job.hint} steps={job.steps} text={job.text} lang={lang} next={next} lamp={lamp} level={level} />
    </>
  );
}
export function Join({ job, lang, done, next, lamp, level }: Base & { job: JoinJob }) {
  const t = translator(lang),
    [on, setOn] = useState<string[]>([]),
    w = useTries(done);
  const tap = (p: string) => {
    if (w.won) return;
    AudioManager.playUiClick();
    setOn((l) => (l.includes(p) ? l.filter((q) => q !== p) : l.length < 2 ? [...l, p] : [l[0], p]));
  };
  return (
    <>
      <p className="q-ask" data-testid="vj-text">{job.text[lang]}</p>
      <div className={'vj-sign' + (w.won ? ' lit' : '')} aria-live="polite">
        {w.won ? <strong>{job.whole}</strong> : [0, 1].map((i) => <span key={i}>{on[i] ?? '?'}</span>)}
      </div>
      {!w.won && (
        <>
          <div className="vj-pieces">
            {job.pieces.map((p) => (
              <button key={p} aria-pressed={on.includes(p)} onClick={() => tap(p)} data-right={job.parts.includes(p) || undefined}>
                {p}
              </button>
            ))}
          </div>
          <button
            className="saber-go"
            disabled={on.length < 2}
            data-testid="vj-check"
            onClick={() => {
              const ok = job.parts.every((p) => on.includes(p));
              w.check(ok);
              if (ok) say(job.whole, 'eu-ES');
              else setOn([]);
            }}
          >
            {t('Escribir el cartel', 'Idatzi seinalea', 'Write the sign')}
          </button>
        </>
      )}
      <Help {...w} hint={job.hint} steps={job.steps} text={job.text} lang={lang} next={next} lamp={lamp} level={level} />
    </>
  );
}
const cols = 'ABCDEF';
/** The sea chart: each sighting goes where its two numbers say. */
export function Chart({ job, lang, done, next, lamp, level }: Base & { job: ChartJob }) {
  const t = translator(lang),
    [at, setAt] = useState(0),
    [bad, setBad] = useState<[number, number] | null>(null),
    w = useTries(done);
  const n = job.to - job.from + 1,
    c = 40,
    pad = 30,
    X = (x: number) => pad + (x - job.from + (job.letters ? 0.5 : 0)) * c,
    Y = (y: number) => pad + (job.to - y + (job.letters ? 0.5 : 0)) * c,
    size = pad * 2 + (job.letters ? n : n - 1) * c,
    p = job.points[Math.min(at, 2)],
    all = Array.from({ length: n }, (_, i) => job.from + i),
    m = (v: number) => String(v).replace('-', '−');
  function put(x: number, y: number) {
    if (w.won) return;
    if (x === p.x && y === p.y) {
      AudioManager.playPianoNote(520 + at * 130, 0.5, 0.3, 'crystal');
      setBad(null);
      setAt(at + 1);
      if (at === 2) w.check(true);
    } else {
      setBad([x, y]);
      w.check(false);
    }
  }
  const h = (v: number, pos: string, neg: string) => (v < 0 ? `${-v} ${neg}` : `${v} ${pos}`),
    way = job.letters
      ? { es: `${p.name}: columna ${cols[p.x - 1]}, fila ${p.y}.`, eu: `${p.name}: ${cols[p.x - 1]} zutabea, ${p.y}. errenkada.`, en: `${p.name}: column ${cols[p.x - 1]}, row ${p.y}.` }
      : { es: `${p.name}: ${h(p.x, 'a la derecha', 'a la izquierda')} y ${h(p.y, 'hacia arriba', 'hacia abajo')}.`, eu: `${p.name}: ${h(p.x, 'eskuinera', 'ezkerrera')} eta ${h(p.y, 'gora', 'behera')}.`, en: `${p.name}: ${h(p.x, 'right', 'left')} and ${h(p.y, 'up', 'down')}.` };
  const text = { es: `Marca ${p.name} en la carta.`, eu: `Markatu ${p.name} itsas kartan.`, en: `Mark ${p.name} on the chart.` };
  return (
    <>
      <p className="q-ask" data-testid="vj-text">{w.won ? t('¡Ya sabemos por dónde nada!', 'Badakigu nondik dabilen!', 'Now we know where it swims!') : text[lang]}</p>
      <svg className="vj-chart" viewBox={`0 0 ${size} ${size}`} role="group" aria-label={t('Carta de navegación', 'Itsas karta', 'Sea chart')}>
        <rect width={size} height={size} rx="16" fill="#cfeaf4" />
        <path d={`M${size - 8} ${size * 0.55}Q${size * 0.8} ${size * 0.7} ${size * 0.86} ${size - 8}H${size - 20}q12 0 12 -12Z`} fill="#b9d58a" stroke="#f1dfae" strokeWidth="6" />
        {(job.letters ? [...all, job.to + 1] : all).map((v) => (
          <g key={v} stroke="#8fb9cc" strokeWidth="1.6">
            <path d={`M${pad + (v - job.from) * c} ${pad}V${size - pad}`} />
            <path d={`M${pad} ${pad + (v - job.from) * c}H${size - pad}`} />
          </g>
        ))}
        {!job.letters && <path d={`M${X(0)} ${pad}V${size - pad}M${pad} ${Y(0)}H${size - pad}`} stroke="#17324b" strokeWidth="3.4" />}
        {all.map((v) => (
          <g key={'l' + v} fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="15" fill="#17324b" textAnchor="middle">
            <text x={X(v)} y={job.from < 0 ? size - 9 : size - 9}>{job.letters ? cols[v - 1] : m(v)}</text>
            <text x={14} y={Y(v) + 5}>{m(v)}</text>
          </g>
        ))}
        {job.points.slice(0, at).map((q, i) => (
          <g key={i} transform={`translate(${X(q.x)} ${Y(q.y)})`}>
            <circle r="15" fill="#1f8f5c" stroke="#fff" strokeWidth="3" />
            <path d="M-8 2Q-6 -6 2 -5Q8 -4 9 1L13 -3L12 4Q7 8 0 7Q-7 7 -8 2Z" fill="#fff" />
          </g>
        ))}
        {bad && <path d={`M${X(bad[0]) - 8} ${Y(bad[1]) - 8}l16 16m0 -16l-16 16`} stroke="#d8342a" strokeWidth="5" strokeLinecap="round" />}
        {!w.won &&
          all.flatMap((x) =>
            all.map((y) => (
              <circle key={x + '.' + y} className="vj-dot" cx={X(x)} cy={Y(y)} r={c / 2 - 1} tabIndex={0} role="button" aria-label={job.letters ? cols[x - 1] + y : `(${m(x)}, ${m(y)})`} data-right={(x === p.x && y === p.y) || undefined} onClick={() => put(x, y)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), put(x, y))} />
            )),
          )}
      </svg>
      <Help {...w} hint={job.hint} steps={w.won ? job.points.map((q) => ({ es: q.name, eu: q.name, en: q.name })) : [way]} text={text} lang={lang} next={next} lamp={lamp} level={level} />
    </>
  );
}
/** What was picked up goes into its bin, one thing at a time. */
export function Sort({ job, lang, done, next }: Base & { job: Trash[] }) {
  const t = translator(lang),
    [at, setAt] = useState(0),
    [bad, setBad] = useState<Bin[]>([]),
    [why, setWhy] = useState<Text | null>(null),
    w = useTries(done);
  const x = job[at],
    text = { es: `¿Dónde va? ${x?.name.es ?? ''}`, eu: `Non doa? ${x?.name.eu ?? ''}`, en: `Where does it go? ${x?.name.en ?? ''}` };
  function put(b: Bin) {
    if (b !== x.bin) {
      setBad([...bad, b]);
      return w.check(false);
    }
    setWhy(x.why);
    setBad([]);
    if (at === job.length - 1) w.check(true);
    else AudioManager.playPianoNote(440 + at * 70, 0.5, 0.28, 'crystal');
    setAt(at + 1);
  }
  const last = { es: 'Amarillo para envases, azul para papel, verde para vidrio y marrón para restos de comida.', eu: 'Horia ontzientzat, urdina paperarentzat, berdea beirarentzat eta marroia janari-hondarrentzat.', en: 'Yellow for packaging, blue for paper, green for glass and brown for food scraps.' };
  return (
    <>
      {x ? (
        <>
          <p className="q-ask" data-testid="vj-text">{t('¿En qué contenedor va?', 'Zein edukiontzitan doa?', 'Which bin does it go in?')}</p>
          <div className="vj-thing" key={x.id}>
            <i>{x.icon}</i>
            <b>{x.name[lang]}</b>
            <span className="q-dots">{job.map((k, i) => <i key={k.id} className={i < at ? 'done' : i === at ? 'now' : ''} />)}</span>
          </div>
        </>
      ) : (
        <p className="q-ask">{t('¡Todo en su sitio!', 'Dena bere lekuan!', 'Everything in its place!')}</p>
      )}
      {x && (
        <div className="vj-bins">
          {(Object.keys(bins) as Bin[]).map((b) => (
            <button key={b} disabled={bad.includes(b)} style={{ '--c': bins[b].color } as React.CSSProperties} onClick={() => put(b)} data-right={b === x.bin || undefined}>
              {bins[b].name[lang]}
            </button>
          ))}
        </div>
      )}
      {why && !w.won && !bad.length && <p className="vj-why" role="status">{why[lang]}</p>}
      <Help {...w} hint={last} steps={[last]} text={text} lang={lang} next={next} lamp="itsaso" />
    </>
  );
}
const tones = [146, 220, 330, 494];
/** The voice of a whale: a long note that slides. */
function sing(k: number, volume: number) {
  if (!volume || typeof AudioContext === 'undefined') return;
  try {
    const a = (sing.ctx ??= new AudioContext()),
      now = a.currentTime,
      o = a.createOscillator(),
      v = a.createOscillator(),
      d = a.createGain(),
      g = a.createGain(),
      e = a.createDelay(),
      f = a.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(tones[k] * 0.86, now);
    o.frequency.exponentialRampToValueAtTime(tones[k] * 1.12, now + 0.4);
    o.frequency.exponentialRampToValueAtTime(tones[k] * 0.92, now + 0.95);
    v.frequency.value = 5.5;
    d.gain.value = tones[k] * 0.018;
    v.connect(d);
    d.connect(o.frequency);
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.32 * volume, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
    e.delayTime.value = 0.24;
    f.gain.value = 0.34;
    o.connect(g);
    g.connect(a.destination);
    g.connect(e);
    e.connect(f);
    f.connect(a.destination);
    [o, v].forEach((x) => (x.start(now), x.stop(now + 1.1)));
  } catch {
    // Without sound the lights still tell the song.
  }
}
sing.ctx = undefined as AudioContext | undefined;
/** The song of the calf, repeated from the deepest note to the highest. */
export function Song({ job, lang, done, next, volume }: Base & { job: number[]; volume: number }) {
  const t = translator(lang),
    [lit, setLit] = useState(-1),
    [busy, setBusy] = useState(true),
    [got, setGot] = useState(0),
    [round, setRound] = useState(1),
    w = useTries(done),
    timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (f: () => void, ms: number) => timers.current.push(setTimeout(f, ms));
  // One note more in every round.
  const now = job.slice(0, 1 + round);
  function play(list = now) {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setBusy(true);
    setGot(0);
    list.forEach((k, i) => {
      later(() => (setLit(k), sing(k, volume)), 450 + i * 1000);
      later(() => setLit(-1), 450 + i * 1000 + 700);
    });
    later(() => setBusy(false), 500 + list.length * 1000);
  }
  useEffect(() => {
    play();
    return () => timers.current.forEach(clearTimeout);
  }, []);
  function tap(k: number) {
    if (busy || w.won) return;
    sing(k, volume);
    setLit(k);
    later(() => setLit(-1), 380);
    if (k !== now[got]) {
      w.check(false);
      setBusy(true);
      return later(() => play(), 900);
    }
    if (got < now.length - 1) return setGot(got + 1);
    if (now.length === job.length) return w.check(true);
    setBusy(true);
    setRound(round + 1);
    later(() => play(job.slice(0, 2 + round)), 900);
  }
  const text = { es: 'Repite el canto de la cría.', eu: 'Errepikatu kumearen kantua.', en: 'Repeat the calf’s song.' },
    hint = { es: 'Las ondas anchas son sonidos graves y las estrechas, agudos.', eu: 'Uhin zabalak soinu baxuak dira eta estuak, zorrotzak.', en: 'Wide waves are low sounds and narrow ones are high.' };
  return (
    <>
      <p className="q-ask" data-testid="vj-text">{w.won ? t('¡Te contesta!', 'Erantzun dizu!', 'It answers you!') : busy ? t('Escucha…', 'Entzun…', 'Listen…') : text[lang]}</p>
      <div className="vj-song" data-busy={busy || undefined}>
        {[0, 1, 2, 3].map((k) => (
          <button key={k} className={lit === k ? 'lit' : ''} disabled={busy || w.won} onClick={() => tap(k)} data-right={(!busy && k === now[got]) || undefined} aria-label={[t('Muy grave', 'Oso baxua', 'Very low'), t('Grave', 'Baxua', 'Low'), t('Agudo', 'Zorrotza', 'High'), t('Muy agudo', 'Oso zorrotza', 'Very high')][k]}>
            <svg viewBox="0 0 120 40" aria-hidden="true">
              <path d={'M0 20' + Array.from({ length: 41 }, (_, i) => `L${i * 3} ${(20 - Math.sin((i / 40) * Math.PI * 2 * (k + 1) * 1.25) * 14).toFixed(1)}`).join('')} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
      </div>
      {!w.won && (
        <button className="q-soft" disabled={busy} onClick={() => play()} data-testid="vj-again">
          <PlayIcon size={16} style={{ display: 'inline', verticalAlign: -2 }} /> {t('Oírlo otra vez', 'Berriro entzun', 'Hear it again')}
        </button>
      )}
      <Help {...w} hint={hint} steps={[hint]} text={text} lang={lang} next={next} lamp="itsaso" />
    </>
  );
}
/** The bucket fills up to a mark: a fraction that can be seen. */
export function Fill({ job, lang, done, next, lamp, level }: Base & { job: FillJob }) {
  const t = translator(lang),
    [n, setN] = useState(0),
    w = useTries(done);
  const put = (k: number) => {
    setN((v) => Math.max(0, Math.min(job.parts, v + k)));
    AudioManager.playPianoNote(300 + (n + k) * 40, 0.3, 0.16, 'crystal');
  };
  return (
    <>
      <p className="q-ask" data-testid="vj-text">{job.text[lang]}</p>
      <div className="vj-tank">
        <svg viewBox="0 0 220 190" aria-hidden="true">
          <defs>
            <clipPath id="vj-pail">
              <path d="M34 14H186L166 178H54Z" />
            </clipPath>
          </defs>
          <path d="M34 14H186L166 178H54Z" fill="#fff" />
          <g clipPath="url(#vj-pail)">
            <g style={{ transform: `translateY(${164 - (n / job.parts) * 164}px)`, transition: 'transform .35s' }}>
              <path d="M0 14q27 -9 55 0t55 0t55 0t55 0V230H0Z" fill="#3aa6d8" />
              <path d="M0 14q27 -9 55 0t55 0t55 0t55 0" fill="none" stroke="#b9e8fa" strokeWidth="5" />
            </g>
            {Array.from({ length: job.parts - 1 }, (_, i) => (
              <path key={i} d={`M20 ${178 - ((i + 1) * 164) / job.parts}h${(i + 1) % (job.parts / 2) === 0 ? 74 : 46}`} stroke="#17324b" strokeWidth="3" opacity=".75" />
            ))}
          </g>
          <path d="M34 14H186L166 178H54Z" fill="none" stroke="#e4691f" strokeWidth="8" strokeLinejoin="round" />
        </svg>
        <div className="vj-count tall">
          <button onClick={() => put(1)} disabled={w.won || n >= job.parts} aria-label={t('Más agua', 'Ur gehiago', 'More water')} data-testid="vj-plus">
            <Plus size={28} />
          </button>
          <output data-testid="vj-count">
            {n}/{job.parts}
          </output>
          <button onClick={() => put(-1)} disabled={w.won || !n} aria-label={t('Menos agua', 'Ur gutxiago', 'Less water')}>
            <Minus size={28} />
          </button>
        </div>
      </div>
      {!w.won && (
        <button className="saber-go" disabled={!n} onClick={() => w.check(n === job.right)} data-testid="vj-check">
          <Droplets size={22} /> {t('Cargar el agua', 'Ura kargatu', 'Take the water')}
        </button>
      )}
      <Help {...w} hint={job.hint} steps={job.steps} text={job.text} lang={lang} next={next} lamp={lamp} level={level} />
    </>
  );
}
const voice = { eu: 'eu-ES', en: 'en-GB', fr: 'fr-FR' } as const;
export function Letter({ text, lang, tongue, help }: { text: string; lang: AppLanguage; tongue: 'eu' | 'en' | 'fr'; help: Text | null }) {
  const t = translator(lang);
  const heard = useMemo(() => typeof window !== 'undefined' && !!window.speechSynthesis, []);
  return (
    <div className="vj-letter" data-testid="vj-letter">
      <p lang={tongue}>{text}</p>
      {heard && (
        <button aria-label={t('Escuchar la carta', 'Entzun gutuna', 'Listen to the letter')} onClick={() => say(text, voice[tongue])}>
          <Volume2 size={20} />
        </button>
      )}
      {help && (
        <small>
          <Lightbulb size={16} /> {help[lang]}
        </small>
      )}
    </div>
  );
}

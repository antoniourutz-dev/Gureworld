import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Lightbulb, Minus, Plus, Volume2 } from 'lucide-react';
import { euros } from '../aventura/travels';
import { say } from '../grand/store';
import type { Text } from '../grand/logic/util';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { grams, type JoinJob, type LoadJob, type RoadJob, type SumJob } from './jobs';

interface Base {
  lang: AppLanguage;
  /** How many slips it took. Called once. */
  done: (slips: number) => void;
  next: () => void;
}
/** Help that grows: a hint after the first slip and the whole way after the second. */
export function Help({ slips, won, hint, steps, lang, next }: { slips: number; won: boolean; hint: Text; steps: Text[]; lang: AppLanguage; next: () => void }) {
  const t = translator(lang),
    go = useRef<HTMLButtonElement>(null);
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
export function Load({ job, lang, done, next }: Base & { job: LoadJob }) {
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
      <Help {...w} hint={job.hint} steps={job.steps} lang={lang} next={next} />
    </>
  );
}
const face = (n: number, what: SumJob['what'], lang: AppLanguage) => (what === 'money' ? (n >= 100 ? euros(n)[lang] : n + ' c') : grams(n)[lang]);
/** Coins in a hand or weights on the scales. */
export function Sum({ job, lang, done, next }: Base & { job: SumJob }) {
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
      <Help {...w} hint={job.hint} steps={job.steps} lang={lang} next={next} />
    </>
  );
}
export function Road({ job, lang, done, next }: Base & { job: RoadJob }) {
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
      <Help {...w} hint={job.hint} steps={job.steps} lang={lang} next={next} />
    </>
  );
}
export function Join({ job, lang, done, next }: Base & { job: JoinJob }) {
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
      <Help {...w} hint={job.hint} steps={job.steps} lang={lang} next={next} />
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

import { hush } from '../systems/sound';
import { useEffect, useRef, useState } from 'react';
import { Check, MessageCircle, Volume2, X } from 'lucide-react';
import { say } from '../grand/store';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import type { Text } from '../grand/logic/util';
import { translator } from '../valley/puzzles';
import './saber.css';
import type { Exhibit } from './types';

export const voices = { es: 'es-ES', eu: 'eu-ES', en: 'en-GB' };
export type Out = { fresh: boolean; xp: number; coins: number };

/** The controls of a machine: challenges, dials and what there is to know. */
export function Panel({ e, had, v, hue, mute, lang, set, start, solve, close, wide, tale }: {
  e: Exhibit;
  /** Challenges already solved, as bits. */
  had: number;
  v: number[];
  hue: string;
  /** Machines that make their own sound. */
  mute?: boolean;
  lang: AppLanguage;
  set: (i: number, value: number) => void;
  start: () => void;
  solve: (goal: 0 | 1 | 2) => Out;
  close: () => void;
  wide: boolean;
  /** Someone of the place, with something to tell. */
  tale?: { who: Text; text: Text };
}) {
  const t = translator(lang);
  const next = [0, 1, 2].find((g) => !(had & (1 << g))) ?? 0;
  const [goal, setGoal] = useState(next as 0 | 1 | 2);
  const [card, setCard] = useState(tale ? -1 : 0);
  const words = (card < 0 && tale ? tale.text : e.cards[Math.max(0, card)])[lang];
  const [note, setNote] = useState<{ good: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [silent, setSilent] = useState(false);
  // Lights that are on or off are switches, side by side.
  const bits = e.dials.length === 5 && e.dials.every((d) => d.min === 0 && d.max === 1);
  const fails = useRef(0),
    timer = useRef(0);
  useEffect(() => () => (clearTimeout(timer.current), hush()), []);
  const text = (x: string | Record<AppLanguage, string>) => (typeof x === 'string' ? x : x[lang]);
  function turn(i: number, value: number) {
    const d = e.dials[i],
      x = Math.min(d.max, Math.max(d.min, Math.round((value - d.min) / d.step) * d.step + d.min));
    if (x === v[i]) return;
    setNote(null);
    set(i, +x.toFixed(3));
    if (!mute) AudioManager.playPianoNote(300 + ((x - d.min) / (d.max - d.min)) * 420, 0.09, 0.09, 'crystal');
  }
  function settle() {
    setBusy(false);
    const ok = e.goals[goal].ok(v);
    if (!ok) {
      AudioManager.playError();
      fails.current++;
      if (fails.current === 2) setCard(goal);
      return setNote({ good: false, text: fails.current >= 2 ? t('Todavía no. La explicación de abajo te da una pista.', 'Oraindik ez. Beheko azalpenak pista bat ematen dizu.', 'Not yet. The explanation below gives you a clue.') : t('Todavía no. Mueve algo y prueba otra vez.', 'Oraindik ez. Mugitu zerbait eta saiatu berriro.', 'Not yet. Move something and try again.') });
    }
    fails.current = 0;
    const out = solve(goal);
    AudioManager.playSuccess();
    const now = had | (1 << goal);
    setNote({ good: true, text: out.fresh ? t(`¡Conseguido! +${out.xp} XP y +${out.coins} monedas`, `Lortuta! +${out.xp} XP eta +${out.coins} txanpon`, `Done it! +${out.xp} XP and +${out.coins} coins`) : t('¡Conseguido otra vez!', 'Berriro lortuta!', 'Done it again!') });
    const after = [0, 1, 2].find((g) => !(now & (1 << g)));
    if (after !== undefined) timer.current = window.setTimeout(() => (setGoal(after as 0 | 1 | 2), setCard(after)), 1500);
  }
  function check() {
    if (busy) return;
    start();
    setNote(null);
    if (!e.go) return settle();
    setBusy(true);
    timer.current = window.setTimeout(settle, e.go.wait * 1000);
  }
  return (
    <section className="saber-panel" role="dialog" aria-label={e.name[lang]} style={{ '--c': hue } as React.CSSProperties} data-testid="saber-panel" data-wide={wide}>
      <h2>{e.name[lang]}</h2>
      <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close} data-testid="saber-close">
        <X size={22} />
      </button>
      <div className="saber-goal">
        <div className="saber-tabs">
          {([0, 1, 2] as const).map((g) => (
            <button key={g} aria-pressed={goal === g} className={had & (1 << g) ? 'done' : ''} onClick={() => (setGoal(g), setNote(null))} aria-label={t(`Reto ${g + 1}`, `${g + 1}. erronka`, `Challenge ${g + 1}`)}>
              {had & (1 << g) ? <Check size={19} strokeWidth={3.4} /> : g + 1}
            </button>
          ))}
        </div>
        <p aria-live="polite" data-testid="saber-goal">{e.goals[goal].ask[lang]}</p>
      </div>
      {bits && (
        <div className="saber-bits">
          {e.dials.map((d, i) => (
            <button key={i} role="switch" aria-checked={!!v[i]} aria-label={d.label[lang]} disabled={busy} data-testid={'bit-' + i} onClick={() => turn(i, 1 - v[i])}>
              {v[i]}
              <small>{16 >> i}</small>
            </button>
          ))}
        </div>
      )}
      {!bits && e.dials.map((d, i) => (
        <label className="saber-dial" key={i}>
          <span>
            {d.label[lang]}
            <output>{d.swatch ? <i style={{ display: 'block', width: 46, height: 24, borderRadius: 12, background: d.swatch[v[i]], border: '2px solid #17324b' }} /> : d.show ? text(d.show(v[i])) : v[i]}</output>
          </span>
          <div>
            <button type="button" aria-label={t('Menos', 'Gutxiago', 'Less')} disabled={busy || v[i] <= d.min} onClick={(ev) => (ev.preventDefault(), turn(i, v[i] - d.step))}>−</button>
            <input type="range" min={d.min} max={d.max} step={d.step} value={v[i]} disabled={busy} data-testid={'dial-' + i} aria-valuetext={d.show ? text(d.show(v[i])) : String(v[i])} style={{ '--k': ((v[i] - d.min) / (d.max - d.min)) * 100 + '%' } as React.CSSProperties} onChange={(ev) => turn(i, +ev.target.value)} />
            <button type="button" aria-label={t('Más', 'Gehiago', 'More')} disabled={busy || v[i] >= d.max} onClick={(ev) => (ev.preventDefault(), turn(i, v[i] + d.step))}>+</button>
          </div>
        </label>
      ))}
      {note && (
        <div className={'saber-note' + (note.good ? ' good' : '')} role="status">
          {note.good && <Check size={22} strokeWidth={3} />}
          {note.text}
        </div>
      )}
      <button className="saber-go" onClick={check} disabled={busy} data-testid="saber-check">
        {busy ? t('Mira…', 'Begira…', 'Watch…') : e.go ? e.go.label[lang] : t('Comprobar', 'Egiaztatu', 'Check')}
      </button>
      <div className="saber-learn">
        <div>
          {tale && (
            <button aria-pressed={card < 0} onClick={() => setCard(-1)} aria-label={tale.who[lang]} data-testid="saber-tale">
              <MessageCircle size={19} />
            </button>
          )}
          {[t('Fácil', 'Erraza', 'Easy'), t('Más', 'Gehiago', 'More'), t('Experto', 'Aditua', 'Expert')].map((l, i) => (
            <button key={i} aria-pressed={card === i} onClick={() => setCard(i)}>{l}</button>
          ))}
          <button aria-label={t('Escuchar', 'Entzun', 'Listen')} onClick={() => setSilent(!say(words, voices[lang]))}>
            <Volume2 size={20} />
          </button>
        </div>
        {card < 0 && tale && <strong>{tale.who[lang]}</strong>}
        <p>{silent ? t('Este dispositivo no tiene esa voz. Lee tú en voz alta.', 'Gailu honek ez du euskarazko ahotsik. Irakurri zuk ozen.', 'This device does not have that voice. Read it aloud yourself.') : words}</p>
      </div>
    </section>
  );
}

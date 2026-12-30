import { useEffect } from 'react';
import { RefreshCw, Volume2, X } from 'lucide-react';
import { say } from '../grand/store';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { gestureOf, gestures, phraseKey, phraseKeys, tongueNames, tongues, voices } from './gestures';
import { talk, useTalk } from './store';
import './gestures.css';

/** The wheel of gestures and, under it, what has just been said and what it means. */
export function GestureDock({ lang, said, make, hidden }: { lang: AppLanguage; said: string[]; make: (id: string) => void; hidden: boolean }) {
  const s = useTalk(),
    t = translator(lang);
  const line = s.line,
    g = line && gestureOf(line.id);
  useEffect(() => {
    if (!line) return;
    const f = window.setTimeout(() => talk.set({ line: null }), 7000);
    return () => clearTimeout(f);
  }, [line?.n]);
  useEffect(() => {
    if (hidden) talk.set({ open: false, line: null });
  }, [hidden]);
  useEffect(() => {
    if (!s.open) return;
    const key = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (e.key === 'Escape') {
        e.stopPropagation();
        talk.set({ open: false });
      } else if (n >= 1 && n <= gestures.length) make(gestures[n - 1].id);
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [s.open, make]);
  if (hidden) return null;
  return (
    <div className="gest" data-testid="gestures">
      {line && g && (
        <div className="gest-line" role="status" key={line.n}>
          <button onClick={() => say(g.say[line.tongue], voices[line.tongue])} aria-label={t('Escuchar', 'Entzun', 'Listen')}>
            <Volume2 size={20} />
          </button>
          <p>
            <small>{tongueNames[line.tongue]}{line.fresh && <em>+3 XP</em>}{line.set && <em>+6 🪙</em>}</small>
            <b lang={line.tongue}>{g.say[line.tongue]}</b>
            {line.tongue !== lang && <span>{g.say[lang]}</span>}
          </p>
          {line.back && (
            <p className="gest-back">
              <small>{t('Te responden', 'Erantzuna', 'They answer')}</small>
              <b lang={line.tongue}>{g.reply[line.tongue]}</b>
              {line.tongue !== lang && <span>{g.reply[lang]}</span>}
            </p>
          )}
        </div>
      )}
      {s.open && (
        <section className="gest-panel" aria-label={t('Gestos', 'Keinuak', 'Gestures')}>
          <header>
            <b>{said.length}/{phraseKeys.length}</b>
            <div role="group" aria-label={t('Idioma', 'Hizkuntza', 'Language')}>
              <button aria-pressed={!s.tongue} onClick={() => talk.set({ tongue: null })} aria-label={t('Uno cada vez', 'Txandaka', 'Take turns')}>
                <RefreshCw size={16} />
              </button>
              {tongues.map((x) => (
                <button key={x} aria-pressed={s.tongue === x} aria-label={tongueNames[x]} onClick={() => talk.set({ tongue: x })} data-testid={'tongue-' + x}>
                  {x.toUpperCase()}
                </button>
              ))}
            </div>
            <button className="gest-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={() => talk.set({ open: false })}>
              <X size={20} />
            </button>
          </header>
          <div className="gest-grid">
            {gestures.map((x, i) => (
              <button key={x.id} onClick={() => make(x.id)} data-testid={'gesture-' + x.id}>
                <span aria-hidden>{x.face}</span>
                {x.name[lang]}
                <i aria-hidden>{tongues.map((q) => <u key={q} className={said.includes(phraseKey(x.id, q)) ? 'on' : ''} />)}</i>
                <kbd aria-hidden>{i + 1}</kbd>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

import { hush } from '../systems/sound';
import { useEffect, useRef, useState } from 'react';
import { Check, Delete, Lock, Star, Volume2, X } from 'lucide-react';
import { say } from '../grand/store';
import { voices } from '../saber/Panel';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage, SavedGameState } from '../types/world';
import { translator } from '../valley/puzzles';
import { readNumber, series, starsFor, towerProblem, workshopIds, workshopNames, workshopThemes, type Level, type Problem } from './logic/ku';
import { levelOpen, scoreSeries, scoreTower } from './progress';
import { quarter, tellQuarter } from './store';

type P = SavedGameState['pedagogical'];
type Commit = <T extends { next: P }>(f: (p: P) => T) => T;
export const Stars = ({ n, size = 18 }: { n: number; size?: number }) => (
  <span className="q-stars" role="img" aria-label={n + '/3'}>
    {[1, 2, 3].map((k) => (
      <Star key={k} size={size} className={k <= n ? 'on' : ''} />
    ))}
  </span>
);
export const show = (n: number) => String(n).replace('.', ',');
/** Series of five problems, or a tower that goes on until the third mistake. */
export function Workshop({ stand, p, lang, commit, close }: { stand: number; p: P; lang: AppLanguage; commit: Commit; close: () => void }) {
  const t = translator(lang),
    tower = stand === workshopIds.length,
    id = workshopIds[Math.min(stand, 5)],
    q = p.quarters;
  const [level, setLevel] = useState<Level | null>(null);
  const [seed, setSeed] = useState(1);
  const [list, setList] = useState<Problem[]>([]);
  const [at, setAt] = useState(0);
  const [text, setText] = useState('');
  const [tries, setTries] = useState(0);
  const [points, setPoints] = useState(0);
  const [solved, setSolved] = useState<null | 'good' | 'told'>(null);
  const [lives, setLives] = useState(3);
  const [end, setEnd] = useState<{ stars: number; xp: number; coins: number; record?: boolean } | null>(null);
  const now = list[at];
  const nextButton = useRef<HTMLButtonElement>(null);
  useEffect(() => () => (hush(), tellQuarter({ pic: null, told: false, floors: 0 })), []);
  useEffect(() => tellQuarter({ pic: now?.pic ?? null, told: !!solved }), [now, solved]);
  useEffect(() => {
    if (solved || end) nextButton.current?.focus({ preventScroll: true });
  }, [solved, end]);
  function start(l: Level) {
    const s = (Date.now() % 1e7) + 1;
    AudioManager.playUiClick();
    setSeed(s);
    setLevel(l);
    setList(tower ? [towerProblem(0, s)] : series(id, l, s));
    setAt(0);
    setPoints(0);
    setLives(3);
    setEnd(null);
    fresh();
    tellQuarter({ floors: 0 });
  }
  function fresh() {
    setText('');
    setTries(0);
    setSolved(null);
  }
  function type(k: string) {
    if (solved) return;
    AudioManager.playPianoNote(420, 0.05, 0.06, 'crystal');
    if (k === '⌫') return setText((x) => x.slice(0, -1));
    setText((x) => (x.length > 6 || (k === ',' && (!x || x.includes(','))) ? x : x + k));
  }
  function check() {
    if (!now || solved || !text) return;
    if (Math.abs(readNumber(text) - now.answer) < 0.005) {
      AudioManager.playSuccess();
      setSolved('good');
      setPoints((n) => n + (tries ? 1 : 2));
      tellQuarter({ cheers: quarter().cheers + 1, floors: tower ? at + 1 : 0 });
      return;
    }
    AudioManager.playError();
    setText('');
    setTries(tries + 1);
    if (tries >= 1) {
      setSolved('told');
      if (tower) setLives(lives - 1);
    }
  }
  function next() {
    if (tower) {
      if (lives <= 0) {
        const floors = quarter().floors,
          out = commit((p) => scoreTower(p, floors));
        return setEnd({ stars: 0, xp: out.xp, coins: out.coins, record: out.record });
      }
      // A floor that was not solved is tried again with another problem.
      const up = solved === 'good' ? at + 1 : at;
      const more = [...list.slice(0, up), towerProblem(up, seed + list.length * 31 + (solved === 'good' ? 0 : lives * 7919))];
      setList(more);
      setAt(up);
      return fresh();
    }
    if (at + 1 < list.length) return (setAt(at + 1), fresh());
    const stars = starsFor(points),
      out = commit((p) => scoreSeries(p, id, level!, stars));
    if (stars) AudioManager.playSuccess();
    setEnd({ stars, xp: out.xp, coins: out.coins });
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!now || end || (e.target as HTMLElement)?.tagName === 'BUTTON' && e.key === 'Enter') return;
      if (/^\d$/.test(e.key)) type(e.key);
      else if (e.key === ',' || e.key === '.') type(',');
      else if (e.key === 'Backspace') type('⌫');
      else if (e.key === 'Enter') solved ? next() : check();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  const name = workshopNames[stand][lang];
  return (
    <section className="saber-panel q-panel" role="dialog" aria-label={name} style={{ '--c': '#2f8fe6' } as React.CSSProperties} data-testid="workshop">
      <h2>{name}</h2>
      <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close} data-testid="saber-close">
        <X size={22} />
      </button>
      {end ? (
        <div className="q-end">
          {tower ? <strong className="q-big">{t(`${quarter().floors} pisos`, `${quarter().floors} solairu`, `${quarter().floors} floors`)}</strong> : <Stars n={end.stars} size={44} />}
          <p>
            {tower
              ? end.record ? t('¡Es tu torre más alta!', 'Zure dorrerik altuena da!', 'It is your tallest tower!') : t(`Tu récord son ${q.tower} pisos.`, `Zure errekorra ${q.tower} solairu dira.`, `Your record is ${q.tower} floors.`)
              : end.stars === 3 ? t('¡Serie perfecta!', 'Serie bikaina!', 'A perfect series!') : end.stars ? t('¡Bien resuelto!', 'Ondo ebatzita!', 'Well solved!') : t('Mira cómo se resuelven y prueba otra serie.', 'Begiratu nola ebazten diren eta saiatu beste serie batekin.', 'See how they are solved and try another series.')}
          </p>
          <p className="q-pay">+{end.xp} XP · +{end.coins} {t('monedas', 'txanpon', 'coins')}</p>
          <button ref={nextButton} className="saber-go" onClick={() => start(level ?? 0)} data-testid="q-again">{t('Otra serie', 'Beste serie bat', 'Another series')}</button>
          {!tower && <button className="q-soft" onClick={() => (setLevel(null), setList([]), setEnd(null))}>{t('Elegir nivel', 'Aukeratu maila', 'Choose a level')}</button>}
        </div>
      ) : !now ? (
        <>
          <p className="q-lead">{workshopThemes[stand][lang]}</p>
          {tower ? (
            <>
              <p className="q-lead">{t(`Tres fallos y se acaba. Tu récord: ${q.tower} pisos.`, `Hiru huts eginez gero, amaitu da. Zure errekorra: ${q.tower} solairu.`, `Three mistakes and it is over. Your record: ${q.tower} floors.`)}</p>
              <button className="saber-go" onClick={() => start(0)} data-testid="q-level-0">{t('¡A construir!', 'Eraikitzera!', 'Let’s build!')}</button>
            </>
          ) : (
            ([0, 1, 2] as const).map((l) => {
              const open = levelOpen(q, id, l);
              return (
                <button key={l} className="q-level" disabled={!open} onClick={() => start(l)} data-testid={'q-level-' + l}>
                  <b>{open ? l + 1 : <Lock size={17} />}</b>
                  {[t('Explorador', 'Esploratzailea', 'Explorer'), t('Investigador', 'Ikertzailea', 'Investigator'), t('Maestría', 'Maisutza', 'Mastery')][l]}
                  <Stars n={q.workshop[`${id}.${l}`] ?? 0} />
                </button>
              );
            })
          )}
        </>
      ) : (
        <>
          <div className="q-top">
            {tower ? (
              <>
                <b>{t(`Piso ${at + 1}`, `${at + 1}. solairua`, `Floor ${at + 1}`)}</b>
                <span aria-label={t(`Quedan ${lives} fallos`, `${lives} huts geratzen dira`, `${lives} mistakes left`)}>{'♥'.repeat(Math.max(0, lives))}<i>{'♥'.repeat(3 - Math.max(0, lives))}</i></span>
              </>
            ) : (
              <div className="q-dots" role="img" aria-label={`${at + 1}/${list.length}`}>
                {list.map((_, i) => (
                  <i key={i} className={i < at ? 'done' : i === at ? 'now' : ''} />
                ))}
              </div>
            )}
            <button className="q-say" aria-label={t('Escuchar', 'Entzun', 'Listen')} onClick={() => say(now.text[lang], voices[lang])}>
              <Volume2 size={20} />
            </button>
          </div>
          <p className="q-ask" aria-live="polite" data-testid="q-ask" data-answer={import.meta.env.DEV ? now.answer : undefined}>{now.text[lang]}</p>
          {(tries > 0 || solved) && (
            <div className={'saber-note' + (solved === 'good' ? ' good' : '')} role="status">
              {solved === 'good' ? (
                <>
                  <Check size={22} strokeWidth={3} /> {now.steps[1][lang]}
                </>
              ) : (
                <span>
                  {now.steps[0][lang]}
                  {solved === 'told' && <b style={{ display: 'block' }}>{now.steps[1][lang]}</b>}
                </span>
              )}
            </div>
          )}
          {solved ? (
            <button ref={nextButton} className="saber-go" onClick={next} data-testid="q-next">{t('Siguiente', 'Hurrengoa', 'Next')}</button>
          ) : (
            <>
              <output className="q-answer" data-empty={!text} data-testid="q-answer">
                {text ? lang==='en'?text.replace(',','.'):text : '?'} <small>{now.unit}</small>
              </output>
              <div className="q-keys">
                {['7', '8', '9', '4', '5', '6', '1', '2', '3', ',', '0', '⌫'].map((k) => (
                  <button key={k} onClick={() => type(k)} aria-label={k === '⌫' ? t('Borrar', 'Ezabatu', 'Delete') : k===',' && lang==='en'?'.':k} data-testid={'key-' + k}>{k === '⌫' ? <Delete size={22} /> : k===',' && lang==='en'?'.':k}</button>
                ))}
              </div>
              <button className="saber-go" onClick={check} disabled={!text} data-testid="q-check">{t('Comprobar', 'Egiaztatu', 'Check')}</button>
            </>
          )}
        </>
      )}
    </section>
  );
}

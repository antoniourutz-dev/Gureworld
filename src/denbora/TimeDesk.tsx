import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Hourglass, Search, X } from 'lucide-react';
import { AskBox } from '../aventura/AskBox';
import { levelOf, today } from '../aventura/progress';
import { seeded } from '../grand/logic/util';
import { HeroFace } from '../hero/HeroFace';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage, AvatarCustomization, SavedGameState } from '../types/world';
import { translator } from '../valley/puzzles';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import '../saber/saber.css';
import '../quarter/quarter.css';
import '../aventura/aventura.css';
import './denbora.css';
import { askAges, askCentury } from './bank';
import { eneritz } from './faces';
import { Gear } from './Gear';
import { byClock, clockSpot, eraIds, eras, type EraId } from './plan';
import { askMine, depart, levelsDone } from './progress';
import { findTexts, keeper, mine, speeches } from './talk';

const PIhalf = Math.PI / 2;
type P = SavedGameState['pedagogical'];
type View = 'home' | 'book' | 'mine' | { go: EraId };
/** Eneritz's bench: where to travel, what is known so far, and the last question. */
export function TimeDesk({ p, lang, rt, commit, close, travel }: { p: P; lang: AppLanguage; rt: RefObject<WorldRuntimeState>; commit: <T extends { next: P }>(f: (p: P) => T) => T; close: () => void; travel: (id: EraId) => void }) {
  const t = translator(lang),
    d = p.denbora,
    [view, setView] = useState<View>('home'),
    [set, setSet] = useState(false),
    [rule, setRule] = useState(d.trips > 0),
    seed = useMemo(() => Math.floor(Math.random() * 1e6), [view]),
    top = useRef<HTMLElement>(null);
  const all = d.gears.length === eraIds.length;
  useEffect(() => {
    const r = rt.current!;
    r.hoverboardActive = false;
    r.playerVel.set(0, 0, 0);
    const [x, z] = byClock(-1.9, 4),
      [a, b] = byClock(0.35, 1.1);
    r.perch = { x, y: 0, z, yaw: clockSpot.yaw - PIhalf - 0.7, pose: { act: 'none', lookX: 0.1, lookY: 0.05, bend: 0, across: 0, hands: { L: [-0.2, 0.86, 0.16], R: [0.2, 0.86, 0.16] } }, free: byClock(-1.2, 4.9) };
    r.shot = { x: a, y: 2.95, z: b, d: 9, yaw: clockSpot.yaw - 0.1, pitch: 0.06 };
    r.talking = 'npc_eneritz';
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') (e.preventDefault(), e.stopImmediatePropagation(), close());
    };
    addEventListener('keydown', key, true);
    return () => {
      removeEventListener('keydown', key, true);
      r.perch = null;
      r.shot = null;
      r.talking = null;
    };
  }, []);
  useEffect(() => void top.current?.scrollTo(0, 0), [view]);
  const go = typeof view === 'object' ? view.go : null,
    ask = useMemo(() => (go ? (go === 'ekain' ? askAges(seeded(seed)) : askCentury(seeded(seed), eras[go].year)) : null), [go, seed]);
  const line = d.mine !== null ? (all ? keeper.done : keeper.more) : all ? keeper.all : d.gears.length ? keeper.some : rule ? keeper.rule : keeper.first;
  // The place starts to load while the century is being set.
  useEffect(() => void (go && import('./scene/Past')), [go]);
  const open = (v: View) => (AudioManager.playUiClick(), setSet(false), setView(v));
  return (
    <section ref={top} className="saber-panel time-desk" role="dialog" aria-label={t('La máquina del tiempo', 'Denboraren makina', 'The time machine')} data-testid="time-desk">
      <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close} data-testid="time-close">
        <X size={22} />
      </button>
      {view !== 'home' && (
        <button className="time-back" onClick={() => open('home')}>
          <ArrowLeft size={20} /> {t('Volver', 'Itzuli', 'Back')}
        </button>
      )}
      {view === 'home' && (
        <>
          <header className="time-who">
            <span className="av-face"><HeroFace avatar={eneritz as unknown as AvatarCustomization} /></span>
            <div>
              <h2>{keeper.who[lang]}</h2>
              <small>{keeper.role[lang]}</small>
            </div>
          </header>
          <p className="time-says" aria-live="polite">{line[lang]}</p>
          {!rule && !d.gears.length ? (
            <button className="saber-go" autoFocus onClick={() => (AudioManager.playUiClick(), setRule(true))} data-testid="time-help">
              {t('¡Te ayudo a buscarlos!', 'Bilatzen lagunduko dizut!', 'I will help you find them!')}
            </button>
          ) : (
            <>
              {(all || d.mine !== null) && (
                <button className="saber-go" onClick={() => open('mine')} data-testid="time-mine">
                  {d.mine === null ? t('Poner mi pregunta', 'Nire galdera jarri', 'Put in my question') : t('Cambiar mi pregunta', 'Nire galdera aldatu', 'Change my question')}
                </button>
              )}
              <ul className="time-trips">
                {[...eraIds].reverse().map((id) => {
                  const e = eras[id],
                    got = d.gears.includes(id),
                    n = levelsDone(d, id),
                    f = e.finds.filter((x) => d.finds.includes(x.id)).length;
                  return (
                    <li key={id}>
                      <button onClick={() => open({ go: id })} style={{ '--c': e.hue } as React.CSSProperties} data-testid={'time-' + id}>
                        <span className={'time-slot' + (got ? ' on' : '')}>{got ? <Gear hue={e.hue} size={50} /> : <b className={e.year < 0 ? 'long' : ''}>{e.year < 0 ? '−13.000' : e.year}</b>}</span>
                        <span>
                          <strong>{e.name[lang]}</strong>
                          <small>{e.where[lang]}</small>
                        </span>
                        {(n > 0 || f > 0) && (
                          <em>
                            <Check size={14} strokeWidth={3.2} /> {n}/9
                            <br />
                            <Search size={13} /> {f}/{e.finds.length}
                          </em>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {d.trips > 0 && (
                <button className="q-soft" onClick={() => open('book')} data-testid="time-book">
                  <BookOpen size={18} /> {t('Mi cuaderno de viajes', 'Nire bidaia-koadernoa', 'My travel notebook')}
                </button>
              )}
            </>
          )}
        </>
      )}
      {go && ask && (
        <>
          <h2>{eras[go].name[lang]}</h2>
          <p className="time-when">
            <Hourglass size={17} /> {eras[go].when[lang]} · {speeches[go].who[lang]}
          </p>
          <AskBox ask={ask} lang={lang} lamp="mende" level={levelOf(p.aventura, 'historia')} done={(slips) => { commit((q) => depart(q, slips, today())); setSet(true); }} next={() => travel(go)} />
          {!set && <p className="past-after">{t('Cuando la fecha esté bien puesta, la palanca se suelta sola.', 'Data ondo jarrita dagoenean, palanka bere kabuz askatzen da.', 'Once the date is set right, the lever comes loose by itself.')}</p>}
        </>
      )}
      {view === 'mine' && (
        <>
          <h2>{t('El último engranaje', 'Azken engranajea', 'The last gear')}</h2>
          <p className="time-says">{t('¿Qué te gustaría descubrir a ti? Nadie sabe todavía la respuesta completa.', 'Zer aurkitu nahiko zenuke zuk? Inork ez daki oraindik erantzun osoa.', 'What would you like to find out? Nobody knows the whole answer yet.')}</p>
          <div className="time-mine">
            {mine.map((m, i) => (
              <button key={i} aria-pressed={d.mine === i} data-testid={'time-mine-' + i} onClick={() => { const g = commit((q) => askMine(q, i)); if (g.fresh) (AudioManager.playDiscovery(), (rt.current!.kimuCelebrateTimer = 2)); else AudioManager.playUiClick(); setView('home'); }}>
                {m[lang]}
              </button>
            ))}
          </div>
        </>
      )}
      {view === 'book' && (
        <>
          <h2>{t('Mi cuaderno de viajes', 'Nire bidaia-koadernoa', 'My travel notebook')}</h2>
          {d.mine !== null && <p className="time-own"><small>{t('Mi pregunta', 'Nire galdera', 'My question')}</small>{mine[d.mine][lang]}</p>}
          {eraIds.filter((id) => levelsDone(d, id) || d.gears.includes(id) || eras[id].finds.some((f) => d.finds.includes(f.id))).map((id) => (
            <article key={id} className="time-page" style={{ '--c': eras[id].hue } as React.CSSProperties}>
              <h3>{speeches[id].who[lang]} <small>{eras[id].when[lang]}</small></h3>
              {d.gears.includes(id) && <><q>{speeches[id].question[lang]}</q><p>{speeches[id].after[lang]}</p></>}
              {eras[id].finds.filter((f) => d.finds.includes(f.id)).map((f) => <p key={f.id}><b>{findTexts[f.id].name[lang]}.</b> {findTexts[f.id].fact[lang]}</p>)}
            </article>
          ))}
          <p className="past-after">{keeper.true[lang]}</p>
        </>
      )}
    </section>
  );
}

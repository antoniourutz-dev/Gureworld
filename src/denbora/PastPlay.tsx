import { hush as quiet } from '../systems/sound';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { ArrowRight, Check, Eye, Hand, Hourglass, Lightbulb, LogOut, MessageCircle, Search, Shirt, Volume2, X } from 'lucide-react';
import { levelOf, today } from '../aventura/progress';
import { subjectOf } from '../aventura/lamps';
import { say, hand } from '../grand/store';
import { stage, stageY } from '../grand/stage';
import { HeroFace } from '../hero/HeroFace';
import { KimuButton } from '../kimu/KimuButton';
import { kimu, useTopic } from '../kimu/store';
import { voices } from '../saber/Panel';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage, AvatarCustomization, SavedGameState } from '../types/world';
import { MobileControls } from '../ui/MobileControls';
import type { PhoneItem } from '../ui/PhoneHud';
import { PlaceMenu } from '../ui/PlaceMenu';
import { translator } from '../valley/puzzles';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import '../saber/saber.css';
import '../quarter/quarter.css';
import '../aventura/aventura.css';
import './denbora.css';
import { Controls } from './Controls';
import { eras, type EraId } from './plan';
import { ship } from './ship';
import { answerDoubt, discover, lampOf, levelsDone, ready, solveTrial, takeGear, type Gain } from './progress';
import { past, setSlot, tellPast, usePast } from './store';
import { findTexts, speeches } from './talk';
import { newTask, trials } from './trials';
import { slots } from './types';
import { faces } from './faces';
import { Gear } from './Gear';
import { outfit } from '../world/Costume';

type P = SavedGameState['pedagogical'];
type Commit = <T extends { next: P }>(f: (p: P) => T) => T;
type Lv = 0 | 1 | 2;
const Speak = ({ text, lang }: { text: string; lang: AppLanguage }) => {
  const t = translator(lang),
    [silent, setSilent] = useState(false);
  return (
    <button className={'past-voice' + (silent ? ' no' : '')} aria-label={silent ? t('Este dispositivo no tiene esa voz', 'Gailu honek ez du ahots hori', 'This device does not have that voice') : t('Escuchar', 'Entzun', 'Listen')} onClick={() => setSilent(!say(text, voices[lang]))}>
      <Volume2 size={19} />
    </button>
  );
};

/** One experiment: try, see what happens, and find out why. */
function Bench({ id, i, p, lang, commit, close, won }: { id: EraId; i: 0 | 1 | 2; p: P; lang: AppLanguage; commit: Commit; close: () => void; won: (g: Gain) => void }) {
  const t = translator(lang),
    trial = trials[id][i],
    had = p.denbora.done[id][i],
    base = levelOf(p.aventura, subjectOf(lampOf[id]));
  const [level, setLevel] = useState<Lv>(() => ([0, 1, 2].find((l) => !(had & (1 << l))) ?? base) as Lv),
    [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e6)),
    [note, setNote] = useState<{ good: boolean; text: string } | null>(null),
    [slips, setSlips] = useState(0),
    [done, setDone] = useState(false),
    [intro, setIntro] = useState(had === 0),
    view = usePast(),
    timer = useRef(0),
    go = useRef<HTMLButtonElement>(null),
    tellRef = useRef<HTMLDivElement>(null);
  const task = useMemo(() => newTask(id, i, level, seed), [id, i, level, seed]);
  useEffect(() => {
    clearTimeout(timer.current);
    setNote(null);
    setSlips(0);
    setDone(false);
    tellPast({ task, v: [...task.start], run: 0, busy: false });
    return () => clearTimeout(timer.current);
  }, [task]);
  const topic = { lamp: lampOf[id], level, text: task.ask, hint: task.hint, calm: false };
  useTopic(done || intro ? null : topic, [task, done, intro]);
  const v = view.task === task ? view.v : task.start,
    trace = task.ctrl[0].k === 'trace';
  function settle() {
    const now = past().v;
    tellPast({ busy: false });
    const text = task.tell(now)[lang];
    if (task.ok(now)) {
      const out = commit((q) => solveTrial(q, id, i, level, slips, today()));
      AudioManager.playSuccess();
      setNote({ good: true, text });
      setDone(true);
      won(out);
      setTimeout(() => (go.current?.focus({ preventScroll: true }), tellRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })), 60);
    } else {
      AudioManager.playError();
      setNote({ good: false, text });
      setTimeout(() => tellRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
      setSlips((n) => n + 1);
      kimu.nudge('stuck');
    }
  }
  function start() {
    if (past().busy || done) return;
    setNote(null);
    if (!task.go) return settle();
    tellPast({ run: past().run + 1, since: performance.now(), busy: true });
    timer.current = window.setTimeout(settle, task.go.wait * 1000);
  }
  // A drawing is finished when its last point is joined.
  useEffect(() => {
    if (trace && !done && view.task === task && task.ok(view.v)) settle();
  }, [view.v]);
  const next = ([0, 1, 2] as const).find((l) => !(had & (1 << l)) && l !== level);
  const other = () => (next !== undefined && next > level ? setLevel(next) : setSeed(seed + 1 + Math.floor(Math.random() * 9999)));
  return (
    <section className="saber-panel past-bench" role="dialog" aria-label={trial.name[lang]} style={{ '--c': eras[id].hue } as React.CSSProperties} data-testid="past-bench">
      <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close} data-testid="past-close">
        <X size={22} />
      </button>
      <h2>{trial.name[lang]}</h2>
      {intro ? (
        <>
          <p className="past-what">
            {trial.what[lang]} <Speak text={trial.what[lang]} lang={lang} />
          </p>
          <button className="saber-go" onClick={() => setIntro(false)} data-testid="past-begin">
            {t('¡A probar!', 'Probatzera!', 'Let me try!')} <ArrowRight size={22} />
          </button>
        </>
      ) : (
        <>
          <div className="saber-goal">
            <div className="saber-tabs">
              {([0, 1, 2] as const).map((l) => (
                <button key={l} aria-pressed={level === l} className={had & (1 << l) ? 'done' : ''} disabled={view.busy} onClick={() => setLevel(l)} aria-label={t(`Nivel ${l + 1}`, `${l + 1}. maila`, `Level ${l + 1}`)}>
                  {had & (1 << l) ? <Check size={19} strokeWidth={3.4} /> : l + 1}
                </button>
              ))}
            </div>
            <p aria-live="polite" data-testid="past-ask">{task.ask[lang].replace(/(\d) (°|cm|mg|kg|km|g|h|m)\b/g, '$1\u00a0$2')}</p>
          </div>
          <Controls task={task} v={v} lang={lang} off={view.busy || done} touched={() => setNote(null)} />
          <div ref={tellRef} aria-live="polite" className="av-help">
            {note && (
              <div className={'saber-note' + (note.good ? ' good' : '')} data-testid="past-note">
                {note.good ? <Check size={24} strokeWidth={3} /> : <Lightbulb size={24} />}
                <span>
                  {note.text}
                  {!note.good && slips > 1 && <em>{task.hint[lang]}</em>}
                </span>
              </div>
            )}
          </div>
          {!done && !trace && (
            <button className="saber-go" onClick={start} disabled={view.busy} data-testid="past-go">
              {view.busy ? t('Mira…', 'Begira…', 'Watch…') : task.go ? task.go.label[lang] : t('Comprobar', 'Egiaztatu', 'Check')}
            </button>
          )}
          {!done && (
            <div className="past-help">
              <KimuButton lang={lang} inline />
              {slips > 2 && !trace && (
                <button className="past-show" onClick={() => (setNote(null), tellPast({ v: [...task.key] }))} data-testid="past-show">
                  {t('Enséñame cómo', 'Erakutsi nola', 'Show me how')}
                </button>
              )}
            </div>
          )}
          {done && (
            <button ref={go} className="saber-go" onClick={other} data-testid="past-next">
              {next !== undefined && next > level ? t('Siguiente nivel', 'Hurrengo maila', 'Next level') : t('Otro reto', 'Beste erronka bat', 'Another one')} <ArrowRight size={22} />
            </button>
          )}
        </>
      )}
    </section>
  );
}
/** Talking with someone of the time. */
function Talk({ id, p, lang, commit, close, won }: { id: EraId; p: P; lang: AppLanguage; commit: Commit; close: () => void; won: (g: Gain) => void }) {
  const t = translator(lang),
    s = speeches[id],
    d = p.denbora,
    got = d.gears.includes(id),
    can = ready(d, id) && !got;
  const [line, setLine] = useState<{ text: string; more?: 'hello' | 'gear' | 'given' }>(() => (can ? { text: s.bye[lang], more: 'gear' } : { text: s.hello[0][lang], more: 'hello' })),
    [asked, setAsked] = useState<number[]>([]),
    [doubt, setDoubt] = useState(false),
    first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus({ preventScroll: true }), [line, doubt]);
  useEffect(() => () => quiet(), []);
  const missing = d.done[id].filter((b) => !b).length;
  return (
    <section className="past-talk" role="dialog" aria-label={s.who[lang]} data-testid="past-talk">
      <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close} data-testid="past-close">
        <X size={22} />
      </button>
      <header>
        <span className="av-face"><HeroFace avatar={faces[id] as unknown as AvatarCustomization} /></span>
        <div><h2>{s.who[lang]}</h2><small>{s.role[lang]}</small></div>
      </header>
      {line.more === 'given' ? (
        <div className="past-given">
          <Gear hue={eras[id].hue} size={92} spin />
          <div><small>{t('Grabado en el engranaje', 'Engranajean grabatuta', 'Engraved on the gear')}</small><q>{s.question[lang]}</q></div>
        </div>
      ) : (
        <p className="past-says" aria-live="polite">{doubt ? s.doubt.ask[lang] : line.text} <Speak text={doubt ? s.doubt.ask[lang] : line.text} lang={lang} /></p>
      )}
      <div className="past-replies">
        {line.more === 'hello' ? (
          <button ref={first} className="saber-go" onClick={() => setLine({ text: s.hello[1][lang] })} data-testid="past-more">{t('Seguir', 'Jarraitu', 'Go on')} <ArrowRight size={20} /></button>
        ) : line.more === 'gear' ? (
          <button ref={first} className="saber-go" data-testid="past-gear" onClick={() => { const out = commit((q) => takeGear(q, id)); AudioManager.playDiscovery(); won(out); setLine({ text: '', more: 'given' }); }}>{t('Coger el engranaje', 'Engranajea hartu', 'Take the gear')}</button>
        ) : line.more === 'given' ? (
          <>
            <p className="past-after">{s.after[lang]}</p>
            <button ref={first} className="saber-go" onClick={() => setLine({ text: s.hello[1][lang] })}>{t('Seguir hablando', 'Hizketan jarraitu', 'Keep talking')}</button>
          </>
        ) : doubt ? (
          s.doubt.ways.map((w, k) => (
            <button key={k} ref={k ? undefined : first} data-testid={'past-way-' + k} onClick={() => { won(commit((q) => answerDoubt(q, id, k as 0 | 1))); setDoubt(false); setLine({ text: w.then[lang] }); AudioManager.playUiClick(); }}>{w.label[lang]}</button>
          ))
        ) : (
          <>
            {s.ask.map((a, k) => (
              <button key={k} ref={k ? undefined : first} className={asked.includes(k) ? 'seen' : ''} data-testid={'past-ask-' + k} onClick={() => { AudioManager.playUiClick(); setAsked((l) => [...new Set([...l, k])]); setLine({ text: a.a[lang] }); }}>{asked.includes(k) && <Check size={16} strokeWidth={3} />} {a.q[lang]}</button>
            ))}
            {(asked.length > 1 || d.doubts[id] !== undefined) && <button className="doubt" onClick={() => (AudioManager.playUiClick(), setDoubt(true))} data-testid="past-doubt">{t('¿Qué te preocupa?', 'Zerk kezkatzen zaitu?', 'What is on your mind?')}</button>}
            {!got && missing > 0 && <p className="past-after">{t(`Prueba ${missing === 3 ? 'los tres experimentos' : missing === 2 ? 'los dos experimentos que faltan' : 'el experimento que falta'} y vuelve: tiene algo para ti.`, `Probatu ${missing === 3 ? 'hiru esperimentuak' : missing === 2 ? 'falta diren bi esperimentuak' : 'falta den esperimentua'} eta itzuli: zerbait du zuretzat.`, `Try ${missing === 3 ? 'the three experiments' : missing === 2 ? 'the two experiments left' : 'the experiment left'} and come back: there is something for you.`)}</p>}
            {can && <button className="saber-go" onClick={() => setLine({ text: s.bye[lang], more: 'gear' })}>{t('¿Tienes algo mío?', 'Baduzu nire zerbait?', 'Do you have something of mine?')}</button>}
          </>
        )}
      </div>
    </section>
  );
}
export function PastPlay({ id, p, lang, rt, touch, lock, leave, commit, items, away }: { id: EraId; p: P; lang: AppLanguage; rt: RefObject<WorldRuntimeState>; touch: boolean; lock: (v: boolean) => void; leave: () => void; commit: Commit; items: PhoneItem[]; away: boolean }) {
  const t = translator(lang),
    v = usePast(),
    era = eras[id],
    d = p.denbora;
  const [find, setFind] = useState<string | null>(null),
    [gain, setGain] = useState<{ xp: number; coins: number; n: number } | null>(null),
    [hint, setHint] = useState(true);
  const won = (g: Gain) => {
    if (g.xp || g.coins) setGain((o) => ({ xp: g.xp, coins: g.coins, n: (o?.n ?? 0) + 1 }));
    if (g.fresh) rt.current!.kimuCelebrateTimer = 1.5;
  };
  useEffect(() => {
    if (!gain) return;
    const x = window.setTimeout(() => setGain(null), 2600);
    return () => clearTimeout(x);
  }, [gain]);
  function open(i: number) {
    const s = era.stands[i];
    AudioManager.playDiscovery();
    stage.look = { x: s.at[0] + (s.shot.x ?? 0), y: stageY + s.shot.y, z: s.at[1], d: s.shot.d, yaw: s.shot.yaw, pitch: s.shot.pitch };
    tellPast({ open: i, near: null });
    setHint(false);
  }
  function close() {
    const i = past().open,
      r = rt.current!;
    stage.look = null;
    r.perch = null;
    if (i !== null) r.teleportQueue = { x: era.stands[i].you[0], y: stageY, z: era.stands[i].you[1] + 0.35, yaw: Math.PI };
    tellPast({ open: null, task: null, v: [], run: 0, busy: false });
  }
  function speak() {
    const r = rt.current!,
      [x, z] = era.person.at,
      yaw = era.person.yaw + 0.5,
      a = x + Math.sin(yaw) * 1.55,
      b = z + Math.cos(yaw) * 1.55;
    AudioManager.playKimuChirp();
    r.teleportQueue = { x: a, y: stageY, z: b, yaw: Math.atan2(x - a, z - b) };
    // Seen from the side, so both faces show.
    stage.look = { x: (x + a) / 2, y: stageY + 1.32, z: (z + b) / 2, d: 4.1, yaw: yaw + (era.person.side ?? 1.15), pitch: 0.07, talk: true };
    r.talking = 'past_' + id;
    tellPast({ talking: true, near: null });
    setHint(false);
  }
  /** Up the shrouds to the crow's nest, and back. */
  function climb(up: boolean) {
    const r = rt.current!;
    AudioManager.playDiscovery();
    r.teleportQueue = up ? { x: 0.1, y: stageY + ship.nest.y, z: 0.8, yaw: Math.PI } : { x: ship.shrouds[0], y: stageY, z: ship.shrouds[1] + 0.9, yaw: Math.PI };
    tellPast({ near: null });
    setHint(false);
  }
  function hush() {
    stage.look = null;
    rt.current!.talking = null;
    tellPast({ talking: false });
  }
  const [fresh, setFresh] = useState(true);
  useEffect(() => {
    const n = setTimeout(() => setFresh(false), 11000);
    return () => clearTimeout(n);
  }, []);
  const busy = v.open !== null || v.talking || !!find;
  useEffect(() => {
    lock(busy);
    return () => lock(false);
  }, [busy, lock]);
  const near = v.near;
  const act = !near ? null : near === 'who' ? speak : near === 'door' ? leave : near === 'up' || near === 'down' ? () => climb(near === 'up') : near[0] === 't' ? () => open(+near[1]) : () => { const f = near.slice(2); AudioManager.playKimuChirp(); won(commit((q) => discover(q, f))); setFind(f); };
  useEffect(() => {
    hand.act = busy ? null : act;
    hand.pause = () => (past().open !== null ? close() : v.talking ? hush() : find ? setFind(null) : leave());
    return () => void (hand.act = hand.pause = null);
  });
  const label = !near ? '' : near === 'who' ? t(`Hablar con ${speeches[id].who.es.split(' ')[0] === 'Juan' ? 'Elcano' : speeches[id].who.es.split(' ')[0]}`, 'Hitz egin', `Talk to ${speeches[id].who.en}`) : near === 'door' ? t('Volver al presente', 'Orainaldira itzuli', 'Back to the present') : near === 'up' ? t('Trepar a la cofa', 'Gabiara igo', 'Climb to the crow’s nest') : near === 'down' ? t('Bajar a cubierta', 'Bizkarrera jaitsi', 'Down to the deck') : near[0] === 't' ? trials[id][+near[1]].name[lang] : findTexts[near.slice(2)].name[lang];
  // Dragging over the scene moves the first control: turning, pulling and drawing with the finger.
  const drag = useRef<{ x: number; v: number } | null>(null);
  const c0 = v.task?.ctrl.findIndex((c) => c.k === 'slide') ?? -1;
  const aim = (e: React.PointerEvent, down: boolean) => tellPast({ hand: { x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2, down } });
  const seen = era.finds.filter((f) => d.finds.includes(f.id)).length,
    pays = ready(d, id) && !d.gears.includes(id);
  return (
    <div className={'saber past' + (away ? ' away' : '')} data-testid="past">
      <div className="saber-top">
        <button className="saber-round" aria-label={t('Volver al presente', 'Orainaldira itzuli', 'Back to the present')} onClick={leave} data-testid="past-leave">
          <LogOut size={21} />
        </button>
        <PlaceMenu lang={lang} place={era.where[lang]} items={[...items, { id: 'leave', main: true, icon: <LogOut />, label: t('Volver al presente', 'Orainaldira itzuli', 'Back to the present'), go: leave }]} />
        {v.open === null && !v.talking && (
          <div className="saber-name">
            {era.where[lang]}
            <div className="past-bar">
              <span><Hourglass size={15} /> {era.when[lang]}</span>
              <span aria-label={t(`${levelsDone(d, id)} de 9 retos`, `9 erronkatik ${levelsDone(d, id)}`, `${levelsDone(d, id)} of 9 challenges`)}><Check size={15} strokeWidth={3} /> {levelsDone(d, id)}/9</span>
              <span aria-label={t(`${seen} de ${era.finds.length} descubrimientos`, `${era.finds.length} aurkikuntzatik ${seen}`, `${seen} of ${era.finds.length} discoveries`)}><Search size={15} /> {seen}/{era.finds.length}</span>
            </div>
          </div>
        )}
      </div>
      {gain && <div key={gain.n} className="past-gain">+{gain.xp} XP{gain.coins ? ` · +${gain.coins} 🪙` : ''}</div>}
      {touch && !busy && <MobileControls language={lang} runtimeRef={rt as RefObject<WorldRuntimeState>} hasInteractable={false} onInteract={() => hand.act?.()} onEmote={() => void (rt.current!.emoteTimer = 1.6)} />}
      {!busy && act && (
        <button className={'saber-act' + (touch ? ' touch' : '')} onClick={act} data-testid="past-act">
          {touch ? near === 'who' ? <MessageCircle size={22} /> : near![0] === 'f' ? <Eye size={22} /> : <Hand size={22} /> : <kbd>E</kbd>}
          {label}
        </button>
      )}
      {!busy && !act && fresh && <div className="saber-tip past-wear" data-testid="past-wear"><Shirt size={20} /> {outfit(id)[lang]}</div>}
      {!busy && !act && !fresh && (pays || hint) && <div className="saber-tip">{pays ? t(`${speeches[id].who.es} tiene algo para ti.`, `${speeches[id].who.eu}(e)k zerbait du zuretzat.`, `${speeches[id].who.en} has something for you.`) : t(`Habla con ${speeches[id].who.es} o acércate a algo que brille.`, `Hitz egin ${speeches[id].who.eu}(r)ekin edo hurbildu distira egiten duen zerbaitera.`, `Talk to ${speeches[id].who.en}, or walk up to something that sparkles.`)}</div>}
      {v.open !== null && (
        <>
          <div
            className="past-grab"
            onPointerDown={(e) => {
              (e.target as HTMLElement).setPointerCapture(e.pointerId);
              aim(e, true);
              if (c0 >= 0 && v.task && !v.busy) drag.current = { x: e.clientX, v: v.v[slots(v.task.ctrl)[c0]] };
            }}
            onPointerMove={(e) => {
              aim(e, past().hand.down);
              const c = v.task?.ctrl[c0],
                q = drag.current;
              if (!q || !c || c.k !== 'slide' || past().busy) return;
              const x = Math.round((q.v + ((e.clientX - q.x) / Math.min(620, innerWidth * 0.8)) * (c.max - c.min) - c.min) / c.step) * c.step + c.min,
                i = slots(v.task!.ctrl)[c0],
                to = +Math.min(c.max, Math.max(c.min, x)).toFixed(3);
              if (to !== past().v[i]) setSlot(i, to);
            }}
            onPointerUp={(e) => (aim(e, false), (drag.current = null))}
            onPointerCancel={(e) => (aim(e, false), (drag.current = null))}
          />
          <Bench key={v.open} id={id} i={v.open as 0 | 1 | 2} p={p} lang={lang} commit={commit} close={close} won={won} />
        </>
      )}
      {v.talking && <Talk id={id} p={p} lang={lang} commit={commit} close={hush} won={won} />}
      {find && (
        <section className="past-find" role="dialog" aria-label={findTexts[find].name[lang]} data-testid="past-find">
          <small><Search size={15} /> {t('Descubrimiento', 'Aurkikuntza', 'Discovery')} · {seen}/{era.finds.length}</small>
          <h2>{findTexts[find].name[lang]}</h2>
          <p>{findTexts[find].fact[lang]} <Speak text={findTexts[find].fact[lang]} lang={lang} /></p>
          <button className="saber-go" autoFocus onClick={() => setFind(null)} data-testid="past-close">{t('¡Qué interesante!', 'Zein interesgarria!', 'How interesting!')}</button>
        </section>
      )}
    </div>
  );
}

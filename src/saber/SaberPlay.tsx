import { useEffect, useRef, useState } from 'react';
import { Check, Hand, LogOut, Volume2, X } from 'lucide-react';
import { hand, say } from '../grand/store';
import { stage, stageY } from '../grand/stage';
import { EggDial } from '../sky/SkyPlay';
import { isleLook } from '../sky/look';
import { isleNames } from '../sky/names';
import type { SkyId } from '../sky/plan';
import { bits, scales, solvedAt, type Sky } from '../sky/progress';
import { chapters, dragonName, egg } from '../sky/story';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import { MobileControls } from '../ui/MobileControls';
import { translator } from '../valley/puzzles';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { guardianAt, halls, stands } from './halls';
import './saber.css';
import { saber, setDial, tellSaber, useSaber } from './store';

const voices = { es: 'es-ES', eu: 'eu-ES', en: 'en-GB' };
type Out = { fresh: boolean; xp: number; coins: number };

function Panel({ id, m, sky, lang, solve, close, wide }: { id: SkyId; m: number; sky: Sky; lang: AppLanguage; solve: (key: string, goal: 0 | 1 | 2) => Out; close: () => void; wide: boolean }) {
  const t = translator(lang),
    view = useSaber(),
    e = halls[id][m],
    key = `${id}.${e.id}`,
    had = sky.exhibits[key] ?? 0,
    hue = isleLook[id].hue;
  const next = [0, 1, 2].find((g) => !(had & (1 << g))) ?? 0;
  const [goal, setGoal] = useState(next as 0 | 1 | 2);
  const [card, setCard] = useState(0);
  const [note, setNote] = useState<{ good: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [silent, setSilent] = useState(false);
  const fails = useRef(0),
    timer = useRef(0),
    v = view.dials[m];
  useEffect(() => () => (clearTimeout(timer.current), window.speechSynthesis?.cancel()), []);
  const text = (x: string | Record<AppLanguage, string>) => (typeof x === 'string' ? x : x[lang]);
  function turn(i: number, value: number) {
    const d = e.dials[i],
      x = Math.min(d.max, Math.max(d.min, Math.round((value - d.min) / d.step) * d.step + d.min));
    if (x === v[i]) return;
    setNote(null);
    setDial(m, i, +x.toFixed(3));
    if (id !== 'doinu') AudioManager.playPianoNote(300 + ((x - d.min) / (d.max - d.min)) * 420, 0.09, 0.09, 'crystal');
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
    const out = solve(key, goal);
    AudioManager.playSuccess();
    const now = had | (1 << goal);
    setNote({ good: true, text: out.fresh ? t(`¡Conseguido! +${out.xp} XP y +${out.coins} monedas`, `Lortuta! +${out.xp} XP eta +${out.coins} txanpon`, `Done it! +${out.xp} XP and +${out.coins} coins`) : t('¡Conseguido otra vez!', 'Berriro lortuta!', 'Done it again!') });
    const after = [0, 1, 2].find((g) => !(now & (1 << g)));
    if (after !== undefined) timer.current = window.setTimeout(() => (setGoal(after as 0 | 1 | 2), setCard(after)), 1500);
  }
  function check() {
    if (busy) return;
    tellSaber({ runs: saber().runs.map((r, i) => (i === m ? r + 1 : r)) });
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
      {e.dials.map((d, i) => (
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
          {[t('Fácil', 'Erraza', 'Easy'), t('Más', 'Gehiago', 'More'), t('Experto', 'Aditua', 'Expert')].map((l, i) => (
            <button key={i} aria-pressed={card === i} onClick={() => setCard(i)}>{l}</button>
          ))}
          <button aria-label={t('Escuchar', 'Entzun', 'Listen')} onClick={() => setSilent(!say(e.cards[card][lang], voices[lang]))}>
            <Volume2 size={20} />
          </button>
        </div>
        <p>{silent ? t('Este dispositivo no tiene esa voz. Lee tú en voz alta.', 'Gailu honek ez du euskarazko ahotsik. Irakurri zuk ozen.', 'This device does not have that voice. Read it aloud yourself.') : e.cards[card][lang]}</p>
      </div>
    </section>
  );
}
function Talk({ id, sky, lang, close, decide }: { id: SkyId; sky: Sky; lang: AppLanguage; close: () => void; decide: (c: 0 | 1) => void }) {
  const t = translator(lang),
    c = chapters[id],
    old = sky.dragon.choices[id],
    great = halls[id][3],
    ready = bits(sky.exhibits[`${id}.${great.id}`]) >= 2;
  const [stepIn, setStepIn] = useState(false);
  const [done, setDone] = useState(false);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus(), [stepIn, done]);
  const n = scales(sky);
  return (
    <section className="saber-talk" role="dialog" aria-label={c.who[lang]} data-testid="saber-talk">
      <h2 style={{ color: isleLook[id].hue }}>{c.who[lang]}</h2>
      <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close}>
        <X size={22} />
      </button>
      {old !== undefined ? (
        <>
          <p>{c.ways[old].then[lang]}</p>
          {done && (
            <div className="saber-won">
              <span style={{ background: '#17324b', borderRadius: '50%', padding: 7 }}>
                <EggDial sky={sky} size={52} />
              </span>
              <p>{n === 1 ? egg.hatch[lang] : n === 4 ? egg.grow[lang] : n === 8 ? egg.ready[lang] : t(`Una escama más para ${dragonName}: ${n} de 8.`, `Ezkata bat gehiago ${dragonName}rentzat: ${n}/8.`, `One more scale for ${dragonName}: ${n} of 8.`)}</p>
            </div>
          )}
          <button ref={first} className="saber-go" onClick={close} data-testid="saber-bye">{t('¡Hasta pronto!', 'Laster arte!', 'See you soon!')}</button>
        </>
      ) : !stepIn ? (
        <>
          <p>{c.hello[lang]}</p>
          {!ready && <p>{t(`Supera dos retos en «${great.name.es}» y te contaré un problema que no sé resolver.`, `Gainditu bi erronka «${great.name.eu}» makinan, eta konpontzen ez dakidan arazo bat kontatuko dizut.`, `Pass two challenges at “${great.name.en}” and I will tell you a problem I cannot solve.`)}</p>}
          <button ref={first} className="saber-go" onClick={() => (ready ? setStepIn(true) : close())} data-testid="saber-next">
            {ready ? t('¿Qué problema?', 'Zein arazo?', 'What problem?') : t('¡Voy!', 'Banoa!', 'On my way!')}
          </button>
        </>
      ) : (
        <>
          <p>{c.ask[lang]}</p>
          <div className="saber-ways">
            {([0, 1] as const).map((k) => (
              <button key={k} ref={k ? undefined : first} data-testid={'way-' + k} onClick={() => (AudioManager.playSuccess(), setDone(true), decide(k))}>
                {c.ways[k].label[lang]}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
export function SaberPlay({ id, sky, lang, rt, touch, lock, leave, solve, decide }: {
  id: SkyId;
  sky: Sky;
  lang: AppLanguage;
  rt: React.RefObject<WorldRuntimeState>;
  touch: boolean;
  lock: (v: boolean) => void;
  leave: () => void;
  solve: (key: string, goal: 0 | 1 | 2) => Out;
  decide: (choice: 0 | 1) => void;
}) {
  const t = translator(lang),
    v = useSaber();
  const [talk, setTalk] = useState(false);
  const n = solvedAt(sky, id);
  function open(m: number) {
    const s = stands[m],
      big = m === 3,
      r = rt.current,
      a = big ? 2.5 : 2.42;
    AudioManager.playDiscovery();
    // The player stands beside the machine, turned towards it.
    const x = s.x - Math.cos(a - Math.PI / 2) * (s.r + 1.5),
      z = s.z + Math.abs(Math.cos(a)) * (s.r + 1.1);
    r.teleportQueue = { x, y: stageY, z, yaw: Math.atan2(s.x - x, s.z - z) };
    stage.look = { x: s.x, y: stageY + (big ? 5 : 2.7), z: s.z, d: big ? 18.5 : 9.6, yaw: 0, pitch: big ? 0.16 : 0.2 };
    tellSaber({ open: m });
  }
  function close() {
    stage.look = null;
    const m = saber().open;
    if (m !== null) {
      const s = stands[m];
      rt.current.teleportQueue = { x: s.x, y: stageY, z: s.z + s.r + 2, yaw: Math.PI };
    }
    tellSaber({ open: null });
  }
  function speak() {
    const r = rt.current;
    AudioManager.playKimuChirp();
    // Side by side, so both faces are seen.
    r.teleportQueue = { x: guardianAt[0] - 1.9, y: stageY, z: guardianAt[1] + 0.9, yaw: 1.95 };
    stage.look = { x: guardianAt[0] - 0.95, y: stageY + 0.55, z: guardianAt[1] + 0.5, d: 5.2, yaw: 0.1, pitch: 0.1, centre: true };
    setTalk(true);
  }
  function hush() {
    stage.look = null;
    setTalk(false);
  }
  const busy = v.open !== null || talk;
  useEffect(() => {
    lock(busy);
    return () => lock(false);
  }, [busy, lock]);
  const act = v.near === 'guardian' ? speak : v.near === 'exit' ? leave : v.near !== null ? () => open(v.near as number) : null;
  useEffect(() => {
    hand.act = busy ? null : act;
    hand.pause = () => (saber().open !== null ? close() : talk ? hush() : leave());
    return () => void (hand.act = hand.pause = null);
  });
  const label = v.near === 'guardian' ? t('Hablar', 'Hitz egin', 'Talk') : v.near === 'exit' ? t('Volver al valle', 'Haranera itzuli', 'Back to the valley') : v.near !== null ? halls[id][v.near].name[lang] : '';
  return (
    <div className="saber" data-testid="saber">
      <div className="saber-top">
        <button className="saber-round" aria-label={t('Salir de la isla', 'Uhartetik irten', 'Leave the island')} onClick={leave} data-testid="saber-leave">
          <LogOut size={21} />
        </button>
        <div className="saber-name">
          {isleNames[id][lang]}
          <div className="saber-dots" role="img" aria-label={`${n}/12`}>
            {halls[id].flatMap((e) => [1, 2, 4].map((b) => <i key={e.id + b} className={(sky.exhibits[`${id}.${e.id}`] ?? 0) & b ? 'on' : ''} />))}
          </div>
        </div>
      </div>
      {touch && !busy && <MobileControls language={lang} runtimeRef={rt} hasInteractable={false} onInteract={() => hand.act?.()} onEmote={() => void (rt.current.emoteTimer = 1.6)} />}
      {!busy && act && (
        <button className={'saber-act' + (touch ? ' touch' : '')} onClick={act} data-testid="saber-act">
          {touch ? <Hand size={22} /> : <kbd>E</kbd>}
          {label}
        </button>
      )}
      {!busy && !act && n === 0 && <div className="saber-tip">{t('Acércate a una máquina y ponla en marcha. ¡Aquí se toca todo!', 'Hurbildu makina batera eta jarri martxan. Hemen dena ukitzen da!', 'Walk up to a machine and start it. Here you can touch everything!')}</div>}
      {v.open !== null && <Panel key={v.open} id={id} m={v.open} sky={sky} lang={lang} solve={solve} close={close} wide={innerWidth > innerHeight} />}
      {talk && <Talk id={id} sky={sky} lang={lang} close={hush} decide={decide} />}
    </div>
  );
}

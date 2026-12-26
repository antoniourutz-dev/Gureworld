import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Lightbulb, Minus, Plus, Power, Zap } from 'lucide-react';
import { seeded } from '../grand/logic/util';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { num } from './lamps';
import { millMade, millRules, millSends, millStep, reels, reelSum, shares, shareState, shareSum, wireRules, wireThings, type LoadId } from './machines';
import { tellStory } from './store';

export interface MachineProps {
  level: number;
  lang: AppLanguage;
  /** Finished, and how many times it went wrong on the way. */
  done: (slips: number, choice?: string) => void;
}
const Note = ({ good, children }: { good?: boolean; children: React.ReactNode }) => (
  <div className={'saber-note' + (good ? ' good' : '')} role="status">
    {good ? <Check size={24} /> : <Lightbulb size={24} />}
    <span>{children}</span>
  </div>
);
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Try things with the bulb, then choose the one that joins the cable. */
export function Wire({ level, lang, done }: MachineProps) {
  const t = translator(lang);
  const list = useMemo(() => wireThings(level, seeded((Date.now() % 1e6) + 1)), [level]);
  const { tests } = wireRules[level];
  const [now, setNow] = useState<string | null>(null);
  const [tried, setTried] = useState<string[]>([]);
  const [note, setNote] = useState<null | 'good' | 'bad' | 'none'>(null);
  const [slips, setSlips] = useState(0);
  const thing = list.find((x) => x.id === now),
    known = !!now && tried.includes(now),
    on = (known || note === 'good') && !!thing?.metal,
    left = tests - tried.length;
  function test() {
    if (!thing || known || left <= 0) return;
    setTried([...tried, thing.id]);
    setNote(null);
    thing.metal ? AudioManager.playDiscovery() : AudioManager.playUiClick();
  }
  function join() {
    if (!thing) return setNote('none');
    if (thing.metal) {
      AudioManager.playSuccess();
      setNote('good');
      return done(slips);
    }
    AudioManager.playError();
    setSlips(slips + 1);
    setNote('bad');
  }
  return (
    <>
      <svg className="av-bench" viewBox="0 0 300 112" role="img" aria-label={on ? t('La bombilla se enciende', 'Bonbilla piztu da', 'The bulb lights up') : t('La bombilla está apagada', 'Bonbilla itzalita dago', 'The bulb is off')}>
        <path d="M52 78V98H250V62" fill="none" stroke="#33506a" strokeWidth="5" strokeLinecap="round" />
        <path d="M52 40V22H112M188 22H250V28" fill="none" stroke="#33506a" strokeWidth="5" strokeLinecap="round" />
        <rect x="32" y="40" width="40" height="38" rx="7" fill="#2ea873" />
        <text x="52" y="66" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff">+</text>
        {[112, 188].map((x) => <circle key={x} cx={x} cy="22" r="6" fill="#c98a12" />)}
        <text x="150" y="37" textAnchor="middle" fontSize="42">{thing?.icon}</text>
        {on && <circle cx="250" cy="44" r="34" fill="#ffd83d" opacity=".35" />}
        <circle cx="250" cy="44" r="17" fill={on ? '#ffe25a' : '#cfd9df'} stroke="#33506a" strokeWidth="4" />
        <path d="M243 45l4 6 6-6 4 6" fill="none" stroke={on ? '#a86a00' : '#7d8f9c'} strokeWidth="2.6" />
      </svg>
      <div className="av-things">
        {list.map((x) => (
          <button key={x.id} aria-pressed={x.id === now} disabled={note === 'good'} data-testid={'av-' + x.id} data-right={x.metal || undefined} onClick={() => (AudioManager.playUiClick(), setNow(x.id), setNote(null))}>
            <span aria-hidden="true">{x.icon}</span>
            {x.name[lang]}
            {tried.includes(x.id) && <i className={x.metal ? 'on' : ''}>{x.metal ? <Zap size={13} fill="currentColor" /> : '×'}</i>}
          </button>
        ))}
      </div>
      {note === 'bad' && <Note>{t('No pasa nada… ¿De qué está hecho?', 'Ez da ezer pasatzen… Zerez egina dago?', 'Nothing gets through… What is it made of?')}</Note>}
      {note === 'none' && <Note>{t('Elige primero un objeto.', 'Aukeratu lehenik gauza bat.', 'Choose something first.')}</Note>}
      {note !== 'good' && (
        <div className="av-two">
          <button className="q-care-like" disabled={!thing || known || left <= 0} onClick={test} data-testid="av-test">
            {t('Probar', 'Probatu', 'Test')} {tests < 9 && <small>{left}</small>}
          </button>
          <button className="saber-go" onClick={join} data-testid="av-join">{t('Unir el cable', 'Kablea lotu', 'Join the cable')}</button>
        </div>
      )}
    </>
  );
}

/** Pieces that have to fill the gap exactly. */
export function ReelBox({ level, lang, done }: MachineProps) {
  const t = translator(lang),
    reel = reels[level];
  const [on, setOn] = useState<number[]>([]);
  const [note, setNote] = useState<null | 'good' | 'short' | 'long'>(null);
  const [slips, setSlips] = useState(0);
  const sum = reelSum(reel, on),
    most = Math.max(reel.gap * 1.25, sum);
  function check() {
    if (sum === reel.gap) {
      AudioManager.playSuccess();
      setNote('good');
      return done(slips);
    }
    AudioManager.playError();
    setSlips(slips + 1);
    setNote(sum < reel.gap ? 'short' : 'long');
  }
  const cut = (n: number) => (level === 0 ? n + ' m' : level === 1 ? num(n / 10)[lang] + ' m' : `${n}/24`);
  return (
    <>
      <p className="q-ask">{reel.label[lang]}</p>
      <div className="av-gap" style={{ '--full': `${(reel.gap / most) * 100}%` } as React.CSSProperties}>
        <div>
          {on.map((i) => (
            <button key={i} style={{ width: `${(reel.pieces[i].size / most) * 100}%` }} disabled={note === 'good'} aria-label={t('Quitar', 'Kendu', 'Remove') + ' ' + reel.pieces[i].name[lang]} onClick={() => (AudioManager.playUiClick(), setOn(on.filter((k) => k !== i)), setNote(null))}>
              {reel.pieces[i].name[lang]}
            </button>
          ))}
        </div>
        <u />
      </div>
      <div className="av-pieces">
        {reel.pieces.map((p, i) => (
          <button key={i} disabled={on.includes(i) || note === 'good'} onClick={() => (AudioManager.playUiClick(), setOn([...on, i]), setNote(null))} data-testid={'av-piece-' + i}>
            <Plus size={16} />
            {p.name[lang]}
          </button>
        ))}
      </div>
      {note === 'short' && <Note>{slips > 1 ? t(`Llevas ${cut(sum)}. Te faltan ${cut(reel.gap - sum)}.`, `${cut(sum)} daramazu. ${cut(reel.gap - sum)} falta da.`, `You have ${cut(sum)}. You need ${cut(reel.gap - sum)} more.`) : level === 2 ? t('Se queda corto. Prueba a pasarlo todo a doceavos.', 'Labur geratu da. Pasatu dena hamabirenetara.', 'Too short. Try turning it all into twelfths.') : t('Se queda corto.', 'Labur geratu da.', 'Too short.')}</Note>}
      {note === 'long' && <Note>{slips > 1 ? t(`Llevas ${cut(sum)}. Te sobran ${cut(sum - reel.gap)}.`, `${cut(sum)} daramazu. ${cut(sum - reel.gap)} soberan.`, `You have ${cut(sum)}. That is ${cut(sum - reel.gap)} too much.`) : t('Sobra cable. Cambia una pieza.', 'Kablea soberan. Aldatu pieza bat.', 'Too long. Change one piece.')}</Note>}
      {note !== 'good' && (
        <button className="saber-go" disabled={!on.length} onClick={check} data-testid="av-lay">{t('Colocar el cable', 'Kablea jarri', 'Lay the cable')}</button>
      )}
    </>
  );
}

/** The sluice gate: think first, then open it and watch the wheel. */
export function Mill({ level, lang, done }: MachineProps) {
  const t = translator(lang),
    rule = millRules[level],
    step = millStep[level];
  const [litres, setLitres] = useState(100);
  const [high, setHigh] = useState(false);
  const [run, setRun] = useState<null | { kw: number; state: 'turning' | 'low' | 'over' | 'good' }>(null);
  const [slips, setSlips] = useState(0);
  const later = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(later.current), []);
  const change = (n: number) => {
    setLitres(Math.max(step, Math.min(rule.most, n)));
    setRun(null);
    tellStory({ litres: 0 });
  };
  function open() {
    const kw = Math.round(millSends(level, litres, high) * 100) / 100;
    AudioManager.playDiscovery();
    tellStory({ litres, high });
    setRun({ kw, state: 'turning' });
    later.current = setTimeout(
      () => {
        const state = Math.abs(kw - rule.goal) < 0.001 ? 'good' : kw < rule.goal ? 'low' : 'over';
        setRun({ kw, state });
        if (state === 'good') {
          AudioManager.playSuccess();
          return done(slips);
        }
        AudioManager.playError();
        setSlips((n) => n + 1);
        if (state === 'over') tellStory({ litres: 0 });
      },
      calm() ? 500 : 2100,
    );
  }
  const made = millMade(litres, high),
    busy = run?.state === 'turning' || run?.state === 'good';
  return (
    <>
      <p className="q-ask">
        {rule.loss
          ? t(`Tienen que llegar ${rule.goal} kW a la plaza. Por el cable se pierde 1/5.`, `${rule.goal} kW iritsi behar dira plazara. Kablean 1/5 galtzen da.`, `${rule.goal} kW must reach the square. The cable loses 1/5.`)
          : t(`La plaza necesita ${rule.goal} kW.`, `Plazak ${rule.goal} kW behar ditu.`, `The square needs ${rule.goal} kW.`)}
      </p>
      <p className="av-rule">
        <Lightbulb size={20} />
        {rule.high
          ? t('Cada 100 litros dan 1 kW. Si caen del doble de alto, dan el doble.', '100 litro bakoitzak 1 kW ematen du. Altuera bikoitzetik erorita, bikoitza.', 'Every 100 litres give 1 kW. Falling from twice as high, they give twice as much.')
          : t('Cada 100 litros por segundo dan 1 kW.', 'Segundoko 100 litro bakoitzak 1 kW ematen du.', 'Every 100 litres a second give 1 kW.')}
      </p>
      <div className="saber-dial" style={{ '--c': '#2f8fd6', '--k': `${((litres - step) / (rule.most - step)) * 100}%` } as React.CSSProperties}>
        <span>
          {t('Agua por segundo', 'Ura segundoko', 'Water each second')}
          <output>{litres} L</output>
        </span>
        <div>
          <button aria-label={t('Menos', 'Gutxiago', 'Less')} disabled={busy || litres <= step} onClick={() => change(litres - step)}><Minus size={20} className="av-mid" /></button>
          <input type="range" min={step} max={rule.most} step={step} value={litres} disabled={busy} aria-label={t('Litros por segundo', 'Litro segundoko', 'Litres a second')} onChange={(e) => change(+e.target.value)} data-testid="av-litres" />
          <button aria-label={t('Más', 'Gehiago', 'More')} disabled={busy || litres >= rule.most} onClick={() => change(litres + step)}><Plus size={20} className="av-mid" /></button>
        </div>
      </div>
      {rule.high && (
        <div className="av-two" role="group" aria-label={t('Altura de la caída', 'Ur-jauziaren altuera', 'Height of the fall')}>
          {[false, true].map((h) => (
            <button key={String(h)} className="q-care-like" aria-pressed={h === high} disabled={busy} onClick={() => (setHigh(h), change(litres))} data-testid={h ? 'av-high' : 'av-low'}>
              {h ? t('Caída doble', 'Jauzi bikoitza', 'Double fall') : t('Caída normal', 'Jauzi normala', 'Normal fall')}
            </button>
          ))}
        </div>
      )}
      <div className="q-basket" aria-live="polite">
        <Zap size={20} fill="currentColor" />
        {run && run.state !== 'turning' ? (
          <>
            {num(run.kw)[lang]} kW
            {!!rule.loss && <small>{num(made)[lang]} − 1/5</small>}
          </>
        ) : run ? (
          '…'
        ) : (
          '? kW'
        )}
      </div>
      {run?.state === 'low' && <Note>{slips > 1 ? t(`Te faltan ${num(rule.goal - run.kw).es} kW.`, `${num(rule.goal - run.kw).eu} kW falta dira.`, `You need ${num(rule.goal - run.kw).en} kW more.`) : t('Es poco. ¿Qué puedes subir?', 'Gutxi da. Zer igo dezakezu?', 'Not enough. What can you raise?')}</Note>}
      {run?.state === 'over' && <Note>{slips > 1 ? t(`Te pasas en ${num(run.kw - rule.goal).es} kW.`, `${num(run.kw - rule.goal).eu} kW gehiegi dira.`, `That is ${num(run.kw - rule.goal).en} kW too much.`) : t('¡Ha saltado el freno! Es demasiado.', 'Balaztak salto egin du! Gehiegi da.', 'The brake came on! That is too much.')}</Note>}
      {!busy && <button className="saber-go" onClick={open} data-testid="av-open">{t('Abrir la compuerta', 'Uhatea ireki', 'Open the gate')}</button>}
    </>
  );
}

/** Who gets the power tonight. There are several good answers and the neighbours will remember. */
export function Share({ level, lang, done }: MachineProps) {
  const t = translator(lang),
    { total, loads } = shares[level];
  const [on, setOn] = useState<LoadId[]>([]);
  const [note, setNote] = useState<null | 'good' | 'over' | 'spare'>(null);
  const [slips, setSlips] = useState(0);
  const used = shareSum(level, on);
  useEffect(() => tellStory({ loads: on }), [on]);
  const flip = (id: LoadId) => {
    AudioManager.playUiClick();
    setOn(on.includes(id) ? on.filter((k) => k !== id) : [...on, id]);
    setNote(null);
  };
  function check() {
    const s = shareState(level, on);
    setNote(s);
    if (s === 'good') {
      AudioManager.playSuccess();
      return done(slips, on.includes('oven') ? 'oven' : 'school');
    }
    AudioManager.playError();
    setSlips(slips + 1);
  }
  return (
    <>
      <p className="q-ask">{t(`Hay ${total} kW. Aprovéchalos bien, sin pasarte.`, `${total} kW daude. Aprobetxatu ondo, gainditu gabe.`, `There are ${total} kW. Use them well, without going over.`)}</p>
      <div className="q-options av-loads">
        {loads.map((l) => (
          <button key={l.id} aria-pressed={on.includes(l.id)} disabled={note === 'good'} onClick={() => flip(l.id)} data-testid={'av-' + l.id}>
            <span aria-hidden="true">{l.icon}</span>
            {l.name[lang]}
            <b>{l.label ? l.label[lang] : num(l.kw)[lang] + ' kW'}</b>
            <Power size={20} />
          </button>
        ))}
      </div>
      {level < 2 && (
        <div className={'av-meter' + (used > total ? ' over' : '')}>
          <i style={{ width: `${Math.min(100, (used / total) * 100)}%` }} />
          <span>{num(used)[lang]} / {total} kW</span>
        </div>
      )}
      {note === 'over' && <Note>{t(`Eso son ${num(used).es} kW. No caben.`, `Hori ${num(used).eu} kW da. Ez da sartzen.`, `That is ${num(used).en} kW. It does not fit.`)}</Note>}
      {note === 'spare' && <Note>{t(`Sobran ${num(total - used).es} kW. Aún cabe algo más.`, `${num(total - used).eu} kW soberan. Oraindik zerbait sartzen da.`, `${num(total - used).en} kW are left. Something else still fits.`)}</Note>}
      {note !== 'good' && <button className="saber-go" disabled={!on.length} onClick={check} data-testid="av-share">{t('Repartir así', 'Horrela banatu', 'Share it like this')}</button>}
    </>
  );
}
export const NextButton = ({ lang, go, label }: { lang: AppLanguage; go: () => void; label?: string }) => {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <button ref={ref} className="saber-go" onClick={go} data-testid="av-next">
      {label ?? translator(lang)('Seguir', 'Jarraitu', 'Go on')} <ArrowRight size={22} />
    </button>
  );
};

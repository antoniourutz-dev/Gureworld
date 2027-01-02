import { useEffect, useRef, useState, type RefObject } from 'react';
import { Anchor, Lightbulb, Wind as WindIcon } from 'lucide-react';
import { tx, type Text } from '../../grand/logic/util';
import { AudioManager } from '../../systems/AudioManager';
import type { AppLanguage } from '../../types/world';
import { translator } from '../../valley/puzzles';
import { wrap } from '../motion';
import type { Play } from '../store';
import { coach, drills, holdFor, names, nextLine, place, races, type Sailing } from './course';
import { clockOf } from './Panels';
import { bestBoom, courseOf, rad, sheetFor, toWind } from './sailing';

const arc = (a: number, b: number, r: number, r0: number) => {
  const p = (t: number, d: number) => `${(Math.sin(t * rad) * d).toFixed(1)} ${(-Math.cos(t * rad) * d).toFixed(1)}`;
  return `M${p(a, r)}A${r} ${r} 0 0 1 ${p(b, r)}L${p(b, r0)}A${r0} ${r0} 0 0 0 ${p(a, r0)}Z`;
};
/** The knob never covers the words at both ends. */
const edge = 15,
  along = (sheet: number) => `calc(${edge}px + (100% - ${edge * 2}px) * ${(1 - sheet).toFixed(3)})`;
interface Seen {
  small: string;
  text: Text;
  bar: number | null;
  tip: Text | null;
  shown: boolean;
  auto: boolean;
  sheet: boolean;
  race: boolean;
  count: number;
}
/** What has to be done now, in a few words. */
function aimOf(s: Sailing): Text {
  const l = nextLine(s);
  if (s.run.kind === 'free') return tx('Navega por donde quieras', 'Nabigatu nahi duzun tokitik', 'Sail wherever you like');
  if (s.run.kind === 'race') {
    if (!s.started) return s.t < 0 ? tx('Prepárate: no cruces aún la línea', 'Prestatu: ez zeharkatu oraindik lerroa', 'Get ready: do not cross the line yet') : tx('¡Cruza la línea de salida!', 'Zeharkatu irteera-lerroa!', 'Cross the start line!');
    return l?.kind === 'mark' ? tx(`${l.name!.es}: déjala a babor`, `${l.name!.eu}: utzi ababorrean`, `${l.name!.en}: leave it to port`) : (l?.name ?? tx('Meta', 'Helmuga', 'Finish'));
  }
  switch (s.run.id) {
    case 'tiller':
      return tx('Pasa entre las boyas', 'Pasatu buien artetik', 'Go between the buoys');
    case 'sheet': {
      const n = names[(['beam', 'close', 'run'] as const)[s.hold]];
      return tx(`${n.es}: lleva la vela a la zona verde`, `${n.eu}: eraman bela eremu berdera`, `${n.en}: bring the sail to the green zone`);
    }
    case 'courses':
      return l?.name ? tx(`Siguiente puerta: ${l.name.es}`, `Hurrengo atea: ${l.name.eu}`, `Next gate: ${l.name.en}`) : tx('', '', '');
    case 'tack':
      return tx('Sube en zigzag hasta la puerta', 'Igo sigi-sagan ateraino', 'Zigzag up to the gate');
    case 'gybe':
      return tx('Baja hasta la puerta trasluchando', 'Jaitsi ateraino, txopaz biratuz', 'Run down to the gate with a gybe');
  }
}
/** Hands on the boat: the dial of the wind, the sheet, and a word of advice. */
export function Helm({ g, lang, touch, back }: { g: RefObject<Play>; lang: AppLanguage; touch: boolean; back: () => void }) {
  const t = translator(lang),
    wind = useRef<SVGGElement>(null),
    zone = useRef<SVGPathElement>(null),
    sail = useRef<SVGPathElement>(null),
    speed = useRef<SVGTextElement>(null),
    course = useRef<HTMLSpanElement>(null),
    knob = useRef<HTMLElement>(null),
    fit = useRef<HTMLElement>(null),
    track = useRef<HTMLDivElement>(null),
    mark = useRef<SVGPathElement>(null),
    hold = useRef<number | null>(null);
  const [seen, setSeen] = useState<Seen | null>(null);
  useEffect(() => {
    let id = 0,
      sent = 0,
      tip: Text | null = null,
      since = 0,
      key = '';
    const step = (now: number) => {
      id = requestAnimationFrame(step);
      const s = g.current.vela;
      if (!s) return;
      const b = s.boat,
        a = toWind(b, s.wind),
        best = bestBoom(a),
        lee = a >= 0 ? -1 : 1;
      wind.current?.setAttribute('transform', `rotate(${(-a / rad).toFixed(1)})`);
      // A yellow tip on the rim shows the way to the next buoy.
      const to = s.over ? null : nextLine(s);
      mark.current?.setAttribute('opacity', to ? '1' : '0');
      if (to) mark.current?.setAttribute('transform', `rotate(${(-wrap(Math.atan2(to.x - b.x, to.z - b.z) - b.yaw) / rad).toFixed(1)})`);
      // The boom points backwards, so its zone is drawn from the stern.
      const mid = 180 + (lee * best) / rad;
      zone.current?.setAttribute('d', Math.abs(a) < 36 * rad ? '' : arc(mid - 9, mid + 9, 52, 10));
      const e = [-Math.sin(b.boom) * 48, Math.cos(b.boom) * 48],
        belly = 7 * (1 - b.flap) * b.side,
        shake = b.flap > 0.3 ? Math.sin(now / 45) * 5 * b.flap : 0;
      sail.current?.setAttribute('d', `M0 -8Q${(e[0] / 2 - Math.cos(b.boom) * (belly + shake)).toFixed(1)} ${(e[1] / 2 - Math.sin(b.boom) * (belly + shake)).toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`);
      sail.current?.setAttribute('stroke', b.trim > 0.93 && Math.abs(a) > 36 * rad ? '#4fe08c' : '#fffaf0');
      if (speed.current) speed.current.textContent = Math.max(0, b.v * 0.8).toFixed(1).replace('.', lang === 'en' ? '.' : ',');
      if (course.current) course.current.textContent = names[courseOf(a)][lang];
      if (knob.current) knob.current.style.top = along(b.sheet);
      if (fit.current) fit.current.style.cssText = `top:${along(sheetFor(best))};opacity:${Math.abs(a) < 36 * rad ? 0 : 1}`;
      if (now - sent < 160) return;
      sent = now;
      const c = g.current.busy ? null : coach(s);
      // A piece of advice stays long enough to be read, and does not jump in at once.
      if (c?.es !== tip?.es && now - since > (tip ? 1500 : 900)) {
        tip = c;
        since = now;
      } else if (c?.es === tip?.es && !c) since = now;
      const d = s.run.kind === 'drill' ? drills[s.run.id] : null,
        race = s.run.kind === 'race';
      const v: Seen = {
        small: race ? (s.t < 0 ? races[(s.run as { i: number }).i].title[lang] : `${place(s)}${lang === 'en' ? '/' : '.º / '}${s.rivals.length + 1} · ${clockOf(Math.max(0, s.t))}`) : d && s.lines.length ? `${Math.min(s.at + 1, s.lines.length)}/${s.lines.length}` : d ? `${s.hold + 1}/3` : names[courseOf(a)][lang],
        text: aimOf(s),
        bar: d?.helps === 'rudder' ? Math.round((s.held / holdFor) * 20) / 20 : null,
        tip: s.shown ? tx('Kimu navega. Fíjate en la caña y en la vela.', 'Kimu ari da nabigatzen. Begiratu lemari eta belari.', 'Kimu is sailing. Watch the tiller and the sail.') : tip,
        shown: s.shown,
        auto: s.auto,
        sheet: !s.auto && d?.helps !== 'sheet',
        race,
        count: race && s.t < 0 ? Math.ceil(-s.t) : 0,
      };
      if (lang === 'eu') v.small = v.small.replace('.º', '.');
      const k = JSON.stringify(v);
      if (k !== key) {
        key = k;
        setSeen(v);
      }
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [lang]);
  const pull = (e: React.PointerEvent) => {
    const s = g.current.vela,
      r = track.current!.getBoundingClientRect();
    if (s) s.sheet = Math.max(0, Math.min(1, 1 - (e.clientY - r.top - edge) / (r.height - edge * 2)));
  };
  return (
    <>
      <div className="vl-top" data-testid="vl-top">
        <small>{seen?.small}</small>
        <strong>{seen?.text[lang]}</strong>
        {seen?.bar != null && (
          <i className="vj-bar">
            <u style={{ width: `${seen.bar * 100}%` }} />
          </i>
        )}
      </div>
      {!!seen?.count && (
        <div className="vl-count" aria-live="polite" key={seen.count > 5 ? 0 : seen.count}>
          {seen.count}
        </div>
      )}
      {seen?.tip && (
        <div className="vl-tip" role="status">
          <Lightbulb size={19} /> {seen.tip[lang]}
        </div>
      )}
      <div className="vl-dial">
        <svg viewBox="-82 -82 164 164" aria-hidden="true">
          <circle r="66" fill="#10283de6" stroke="#fff0cf" strokeWidth="3" />
          <g ref={wind}>
            <path d={arc(-38, 38, 62, 12)} fill="#e0432f" opacity=".72" />
            <path d="M-8 -66H8V-50H15L0 -33L-15 -50H-8Z" fill="#fffaf0" stroke="#17324b" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
          <path ref={mark} d="M0 -82L12 -63Q0 -67 -12 -63Z" fill="#ffc21f" stroke="#17324b" strokeWidth="2.5" strokeLinejoin="round" />
          <path ref={zone} fill="#35c270" opacity=".85" />
          <path d="M0 -38C13 -20 14 6 10 32H-10C-14 6 -13 -20 0 -38Z" fill="none" stroke="#fffaf0" strokeWidth="3.4" />
          <path ref={sail} fill="none" stroke="#fffaf0" strokeWidth="6.5" strokeLinecap="round" />
        </svg>
        <div>
          <svg viewBox="0 0 54 24" aria-hidden="true">
            <text ref={speed} x="27" y="20" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="23" fill="#fff8df" />
          </svg>
          {t('nudos', 'korapilo', 'knots')}
          <span ref={course} />
        </div>
      </div>
      {seen?.sheet && (
        <div className="vl-sheet" data-shown={seen.shown || undefined}>
          <b>{t('Larga', 'Askatu', 'Ease')}{!touch && <kbd>↓</kbd>}</b>
          <div
            ref={track}
            role="slider"
            tabIndex={0}
            aria-label={t('Escota', 'Eskota', 'Sheet')}
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round((g.current.vela?.sheet ?? 0) * 100)}
            onPointerDown={(e) => {
              hold.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              pull(e);
            }}
            onPointerMove={(e) => hold.current === e.pointerId && pull(e)}
            onPointerUp={() => (hold.current = null)}
            onPointerCancel={() => (hold.current = null)}
          >
            <em ref={fit} />
            <i ref={knob} />
          </div>
          <b>{t('Caza', 'Bildu', 'Pull')}{!touch && <kbd>↑</kbd>}</b>
        </div>
      )}
      <div className="vl-side">
        {seen?.race && (
          <button
            aria-pressed={seen.auto}
            data-testid="vl-auto"
            onClick={() => {
              const s = g.current.vela;
              if (s) s.auto = !s.auto;
              AudioManager.playUiClick();
            }}
          >
            <WindIcon size={19} />
            {seen.auto ? t('Kimu lleva la vela', 'Kimuk darama bela', 'Kimu trims the sail') : t('Kimu, ayúdame con la vela', 'Kimu, lagundu belarekin', 'Kimu, help me with the sail')}
          </button>
        )}
        {seen?.shown && (
          <button
            data-testid="vl-mine"
            onClick={() => {
              if (g.current.vela) g.current.vela.shown = false;
            }}
          >
            {t('¡Ahora yo!', 'Orain nik!', 'My turn!')}
          </button>
        )}
        <button onClick={back} data-testid="vl-back" aria-label={t('Volver a tierra', 'Lehorrera itzuli', 'Back to shore')}>
          <Anchor size={19} />
          <span>{t('A tierra', 'Lehorrera', 'Ashore')}</span>
        </button>
      </div>
    </>
  );
}

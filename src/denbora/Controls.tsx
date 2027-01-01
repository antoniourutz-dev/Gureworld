import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import type { Text } from '../grand/logic/util';
import { translator } from '../valley/puzzles';
import { setSlot } from './store';
import { slots, type Task } from './types';

const text = (x: string | Text, lang: AppLanguage) => (typeof x === 'string' ? x : x[lang]);
/** Everything a machine of the past can be asked to do, made for fingers and for the keyboard. */
export function Controls({ task, v, lang, off, touched }: { task: Task; v: number[]; lang: AppLanguage; off: boolean; touched: () => void }) {
  const t = translator(lang),
    at = slots(task.ctrl);
  const put = (i: number, x: number, sound = 0) => {
    if (off || x === v[i]) return;
    touched();
    setSlot(i, +x.toFixed(3));
    AudioManager.playPianoNote(300 + sound * 420, 0.09, 0.08, 'crystal');
  };
  return (
    <>
      {task.ctrl.map((c, k) => {
        const i = at[k];
        if (c.k === 'slide') {
          const to = (x: number) => { const q = Math.min(c.max, Math.max(c.min, Math.round((x - c.min) / c.step) * c.step + c.min)); put(i, q, (q - c.min) / (c.max - c.min)); };
          return (
            <label className="saber-dial" key={k}>
              <span>
                {c.label[lang]}
                <output data-testid={'past-out-' + k}>{c.show ? text(c.show(v[i]), lang) : v[i]}</output>
              </span>
              <div>
                <button type="button" aria-label={t('Menos', 'Gutxiago', 'Less')} disabled={off || v[i] <= c.min} onClick={(e) => (e.preventDefault(), to(v[i] - c.step))}>−</button>
                <input type="range" min={c.min} max={c.max} step={c.step} value={v[i]} disabled={off} data-testid={'past-slide-' + k} aria-valuetext={c.show ? text(c.show(v[i]), lang) : String(v[i])} style={{ '--k': ((v[i] - c.min) / (c.max - c.min)) * 100 + '%' } as React.CSSProperties} onChange={(e) => to(+e.target.value)} />
                <button type="button" aria-label={t('Más', 'Gehiago', 'More')} disabled={off || v[i] >= c.max} onClick={(e) => (e.preventDefault(), to(v[i] + c.step))}>+</button>
              </div>
            </label>
          );
        }
        if (c.k === 'pick')
          return (
            <fieldset className="past-pick" key={k}>
              <legend>{c.label[lang]}</legend>
              {c.of.map((o, q) => (
                <button key={q} type="button" aria-pressed={v[i] === q} disabled={off} data-testid={`past-pick-${k}-${q}`} onClick={() => put(i, q, q / c.of.length)}>
                  {o[lang]}
                </button>
              ))}
            </fieldset>
          );
        if (c.k === 'grid')
          return (
            <fieldset className={'past-holes' + (c.names ? ' named' : '')} key={k} style={{ '--w': c.w } as React.CSSProperties}>
              <legend>{c.label[lang]}</legend>
              {Array.from({ length: c.w * c.h }, (_, q) => (
                <button key={q} type="button" role="switch" aria-checked={!!v[i + q]} disabled={off || q % c.w < (c.locked ?? 0)} data-testid={'past-hole-' + q} aria-label={c.names ? c.names[q][lang] : t(`Fila ${Math.floor(q / c.w) + 1}, columna ${(q % c.w) + 1}`, `${Math.floor(q / c.w) + 1}. lerroa, ${(q % c.w) + 1}. zutabea`, `Row ${Math.floor(q / c.w) + 1}, column ${(q % c.w) + 1}`)} onClick={() => put(i + q, 1 - v[i + q], (q % c.w) / c.w)}>
                  {c.names?.[q][lang]}
                </button>
              ))}
            </fieldset>
          );
        return (
          <div className="past-trace" key={k}>
            <i><i style={{ width: `${(v[i] / c.n) * 100}%` }} /></i>
            <button type="button" disabled={off || v[i] >= c.n} onClick={() => put(i, v[i] + 1, v[i] / c.n)} data-testid="past-stroke">
              {t('Un trazo más', 'Trazu bat gehiago', 'One more stroke')}
            </button>
            <button type="button" disabled={off || !v[i]} onClick={() => put(i, 0)}>
              {t('Borrar', 'Ezabatu', 'Clear')}
            </button>
          </div>
        );
      })}
    </>
  );
}

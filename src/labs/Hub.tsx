import { createContext, useContext } from 'react';
import { FlaskConical, Headphones, ChevronRight, Check } from 'lucide-react';
import { spoken, voiceStart, voiceWins, type Voyage } from '../voyage/progress';
import { levels, ports } from './progress';
import type { LabBook, LabId } from './progress';
import { labName, labs, titles, plan, stars, isPort } from './progress';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { studyDay } from '../valley/learning';

export type Selected = { id: LabId; l?: number; speech?: boolean };
export const LabContext = createContext<{
  open: (id: LabId, l?: number, speech?: boolean) => void;
  active: boolean;
}>({
  open: () => {},
  active: false,
});
export const useLabs = () => useContext(LabContext);
export function Log({ b, lang, v }: { b: LabBook; lang: AppLanguage; v: Voyage }) {
  const t = translator(lang),
    hub = useLabs(),
    day = studyDay(),
    all = plan(b, day),
    due = all.filter((x) => x.due);
  return (
    <>
      <details className="be-record lab-log">
        <summary>
          {t('Inglés oral', 'Ahozko ingelesa', 'Spoken English')} · {spoken(v)}/27
        </summary>
        <p>
          {t(
            'Mejor puntuación al superar cada frase. Un guion indica que sigue pendiente.',
            'Esaldi bakoitza gainditzean lortutako puntuazio onena. Marratxoa badago, oraindik egin gabe dago.',
            'Best passing score for each line. A dash means not yet passed.',
          )}
        </p>
        {ports.map((id) => (
          <div key={id}>
            {levels.map((l) => {
              const offset = voiceStart(id, l);
              return (
                <button key={l} onClick={() => hub.open(id, l, true)}>
                  <Headphones />
                  <span>
                    {titles(lang)[id]} · {l + 1}
                    <small>
                      {v.voice
                        .slice(offset, offset + 3)
                        .map((hit) => (hit.best ? Math.floor(hit.best) : '—'))
                        .join('  ·  ')}
                    </small>
                  </span>
                  {voiceWins(v, id, l)}/3 <ChevronRight />
                </button>
              );
            })}
          </div>
        ))}
      </details>
      <details className="be-record lab-log" open={due.length > 0}>
        <summary>
          {labName(lang)} · English Harbour · {all.filter((x) => x.e.wins).length}/30
        </summary>
        <p>
          {t('Por repasar', 'Berrikusteko', 'Due')} · {due.length}　
          {t('Recordadas', 'Gogoratuta', 'Recalled')} · {all.filter((x) => x.e.recall && !x.e.help).length}
        </p>
        {labs.map((id) => {
          const row = all.find((x) => x.id === id)!;
          return (
            <button key={id} onClick={() => hub.open(id, row.l, false)}>
              {isPort(id) ? <Headphones /> : <FlaskConical />}
              <span>
                {titles(lang)[id]} · {stars(b, id)}/3
                <small>
                  {row.due
                    ? t('Repasar hoy', 'Gaur berrikusi', 'Review today')
                    : row.e.help
                      ? t('En curso con ayuda', 'Bidean laguntzarekin', 'In progress with help')
                      : row.e.wins
                        ? t('Repaso en ', 'Berrikuspena · ', 'Review in ') + (row.e.due - day) + ' d'
                        : t('Siguiente', 'Hurrengoa', 'Next') + ' · ' + (row.l + 1)}
                </small>
              </span>
              {stars(b, id) === 3 ? <Check /> : <ChevronRight />}
            </button>
          );
        })}
      </details>
    </>
  );
}

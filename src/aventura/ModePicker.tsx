import type { AppLanguage, SavedGameState } from '../types/world';
import { translator } from '../valley/puzzles';
import { gradeNames, grades, type Aventura, type Grade } from './progress';
import './aventura.css';

export function GradeButtons({ value, lang, pick }: { value: Grade | null; lang: AppLanguage; pick: (g: Grade) => void }) {
  return (
    <div className="av-grades">
      {grades.map((g) => (
        <button type="button" key={g} aria-pressed={g === value} onClick={() => pick(g)} data-testid={'grade-' + g}>
          {gradeNames[g][lang]}
        </button>
      ))}
    </div>
  );
}
/** How to play and for which school year. Both can be changed at any time and nothing is lost. */
export function ModePicker({ p, lang, set }: { p: SavedGameState['pedagogical']; lang: AppLanguage; set: (patch: Partial<Aventura>) => void }) {
  const t = translator(lang),
    a = p.aventura;
  return (
    <section className="av-modes">
      <h3>{t('Cómo jugar', 'Nola jolastu', 'How to play')}</h3>
      <div>
        {(['story', 'free'] as const).map((m) => (
          <button type="button" key={m} aria-pressed={(a.mode ?? 'free') === m} onClick={() => set({ mode: m, grade: a.grade ?? (m === 'story' ? 5 : null) })} data-testid={'mode-' + m}>
            <b>{m === 'story' ? t('Aventura', 'Abentura', 'Adventure') : t('Modo libre', 'Modu librea', 'Free play')}</b>
            {m === 'story' ? t('Una historia que te guía', 'Gidatzen zaituen istorioa', 'A story that guides you') : t('Todo el valle, a tu aire', 'Haran osoa, nahi bezala', 'The whole valley, your way')}
          </button>
        ))}
      </div>
      <h3>{t('Curso', 'Maila', 'School year')}</h3>
      <GradeButtons value={a.grade} lang={lang} pick={(grade) => set({ grade, skill: {} })} />
    </section>
  );
}

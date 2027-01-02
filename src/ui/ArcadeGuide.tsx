import { ChevronRight, Lock, Ticket } from 'lucide-react';
import { funIds, funOpen, funOpens, passed, type Grand } from '../grand/progress';
import { funTitles } from '../grand/titles';
import type { AppLanguage, FunId } from '../types/world';
import { translator } from '../valley/puzzles';

/** What the arcade hall is about: tokens earned by learning, and which machines are open. */
export function ArcadeGuide({ grand, lang, onOpen, more }: { more:()=>void; grand: Grand; lang: AppLanguage; onOpen: (id: FunId) => void }) {
  const t = translator(lang);
  const done = passed(grand);
  return (
    <div className="world-guide">
      <p className="arcade-tokens">
        <Ticket size={20} />
        <b>{grand.fun.tokens}</b> {t(grand.fun.tokens === 1 ? 'ficha para jugar' : 'fichas para jugar', 'fitxa jolasteko', grand.fun.tokens === 1 ? 'token to play' : 'tokens to play')}
      </p>
      <div className="world-guide-list arcade-list">
        <button data-testid="arcade-more" onClick={more}>
          <ChevronRight size={17} /><span>{t('Korrika y juegos por materia','Korrika eta ikasgaietako jokoak','Korrika and subject games')}</span>
        </button>
        {funIds.map((id) => {
          const open = funOpen(grand, id);
          return (
            <button key={id} onClick={() => onOpen(id)} data-testid={'arcade-' + id}>
              {open ? <ChevronRight size={17} /> : <Lock size={16} />}
              <span>{funTitles[id][lang]}</span>
              <b>{open ? (grand.fun.best[id] ?? '–') : `${done}/${funOpens[id]}`}</b>
            </button>
          );
        })}
      </div>
    </div>
  );
}

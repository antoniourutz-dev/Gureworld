import { useState } from 'react';
import { PackageOpen, Check } from 'lucide-react';
import type { AppLanguage } from '../types/world';
import { TREASURE_CHESTS } from '../systems/CollisionSystem';
import { names, translator } from '../valley/puzzles';
import { Sheet } from '../valley/Map';
import { matches, mission } from './tasks';
import { subjectOf } from './cacheReward';
import { TaskPane } from './TaskPane';

export function Cache({
  lang,
  index,
  onClose,
  onOpen,
  bonus,
}: {
  lang: AppLanguage;
  index: number;
  onClose: () => void;
  onOpen: (answer: number[]) => void;
  bonus: boolean;
}) {
  const chest = TREASURE_CHESTS[index],
    id = subjectOf(index);
  const [badge] = useState(bonus);
  const t = translator(lang);
  return (
    <Sheet className="beacon be-test" title={chest.label[lang]} onClose={onClose} lang={lang}>
      <header className="be-top">
        <PackageOpen />
        <div>
          <small>{names(lang)[id]}</small>
          <h1>{chest.label[lang]}</h1>
        </div>
      </header>
      <TaskPane
        level={0}
        round={2}
        id={id}
        lang={lang}
        onBack={onClose}
        onAttempt={(v) => {
          if (v && matches(mission(id, 0, 2, lang), v)) onOpen(v);
        }}
        success={
          <>
            <b>
              {t('¡Cofre abierto!', 'Kutxa irekita!', 'Chest opened!')} +{chest.xp + (badge ? 80 : 0)} XP · +
              {chest.coins} {t('monedas', 'txanpon', 'coins')}
            </b>
            {badge && (
              <p>
                {t('Insignia · Buscador de cofres', 'Domina · Kutxa bilatzailea', 'Badge · Treasure hunter')}
              </p>
            )}
            <div className="be-actions">
              <button className="be-go" onClick={onClose}>
                <Check />
                {t('Explorar', 'Esploratu', 'Explore')}
              </button>
            </div>
          </>
        }
      />
    </Sheet>
  );
}

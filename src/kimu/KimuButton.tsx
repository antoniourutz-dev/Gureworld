import { lazy, Suspense, useEffect } from 'react';
import type { AppLanguage } from '../types/world';
import { Kimu } from '../valley/Map';
import { translator } from '../valley/puzzles';
import { kimu, useKimu } from './store';
import './kimu.css';

const load = () => import('./Helper'),
  Helper = lazy(load);
/** Kimu's face, always at hand. It speaks first when it sees that something is hard. */
export function KimuButton({ lang, inline }: { lang: AppLanguage; inline?: boolean }) {
  const t = translator(lang),
    { nudge } = useKimu();
  const offer = nudge === 'stuck' ? t('¿Te echo una mano?', 'Lagunduko dizut?', 'Need a hand?') : nudge === 'lost' ? t('¿Te llevo?', 'Eramango zaitut?', 'Shall I take you?') : '';
  return (
    <button type="button" className={'km-btn' + (inline ? ' inline' : '') + (offer ? ' offer' : '')} onClick={() => kimu.open()} aria-label={offer || t('Pregunta a Kimu', 'Galdetu Kimuri', 'Ask Kimu')} data-testid="kimu-help">
      <Kimu />
      {(offer || inline) && <span>{offer || t('Pregunta a Kimu', 'Galdetu Kimuri', 'Ask Kimu')}</span>}
    </button>
  );
}
/** The window itself. One for the whole game, above everything else. */
export function KimuDock({ lang }: { lang: AppLanguage }) {
  const { open } = useKimu();
  // Ready before the first question, without delaying the world.
  useEffect(() => {
    const id = setTimeout(() => void load().catch(() => {}), 9000);
    return () => clearTimeout(id);
  }, []);
  return open ? (
    <Suspense fallback={null}>
      <Helper lang={lang} />
    </Suspense>
  ) : null;
}

import { useState } from 'react';
import { ChevronDown, ChevronRight, FlaskConical, Gamepad2, Mail, PackageOpen, Sparkles, Star, Trophy } from 'lucide-react';
import type { AppLanguage, SavedGameState, WorldId } from '../types/world';
import { studioInfo } from '../play/model';
import { lights } from '../valley/learning';
import { storyFor } from '../valley/stories';
import { labName, stars } from '../labs/progress';
import { fragments } from '../beacon/progress';
import { starsOf } from '../grand/progress';
import { titles } from '../grand/titles';
import { translator } from '../valley/puzzles';

type Step = 'grand' | 'studio' | 'story' | 'lab' | 'chest';

/** The big game opens each world. Then a smaller game, the story, the experiment and the chest that mixes them all. */
export function worldSteps(id: WorldId, p: SavedGameState['pedagogical'], lang: AppLanguage) {
  const t = translator(lang);
  const badges = p.studio.badges[id] ?? 0;
  return [
    { id: 'grand' as Step, verb: t('Gran juego', 'Joko handia', 'Big game'), title: titles[id][lang], done: starsOf(p.grand, id).filter(Boolean).length },
    { id: 'studio' as Step, verb: t('Juega', 'Jolastu', 'Play'), title: studioInfo(lang)[id][0], done: [1, 2, 4].filter((b) => badges & b).length },
    { id: 'story' as Step, verb: t('Vive la aventura', 'Bizi abentura', 'Live the story'), title: storyFor(id, lang).title, done: lights(p.journey, id) },
    { id: 'lab' as Step, verb: t('Experimenta', 'Esperimentatu', 'Experiment'), title: labName(lang), done: stars(p.labs, id) },
    { id: 'chest' as Step, verb: t('Abre el cofre', 'Ireki kutxa', 'Open the chest'), title: t('Cofre del faro', 'Itsasargiko kutxa', 'Lighthouse chest'), done: fragments(p.beacon, id) },
  ];
}
const icons = { grand: Trophy, studio: Gamepad2, story: Star, lab: FlaskConical, chest: PackageOpen };

export function WorldGuide({
  id,
  lang,
  p,
  onStep,
  onStations,
  onPostals,
}: {
  id: WorldId;
  lang: AppLanguage;
  p: SavedGameState['pedagogical'];
  onStep: (step: Step) => void;
  onStations: () => void;
  onPostals: () => void;
}) {
  const [open, setOpen] = useState(false);
  const t = translator(lang);
  const steps = worldSteps(id, p, lang);
  const total = steps.reduce((n, s) => n + s.done, 0);
  // The least advanced step comes next, so games, stories and experiments take turns.
  const least = Math.min(...steps.map((s) => s.done));
  const next = steps.find((s) => s.done < 3 && s.done === least);
  const Icon = next ? icons[next.id] : Sparkles;
  return (
    <div className="world-guide">
      <div className="world-guide-bar" role="img" aria-label={total + '/15'}>
        {steps.map((s) => (
          <i key={s.id} style={{ '--fill': (s.done / 3) * 100 + '%' } as React.CSSProperties} />
        ))}
        <b>{total}/15</b>
      </div>
      <button className="world-guide-next" data-testid="world-next" onClick={() => (next ? onStep(next.id) : onStations())}>
        <Icon size={24} />
        <span>
          <small>{next ? next.verb : t('¡Mundo completo!', 'Mundua osatuta!', 'World complete!')}</small>
          {next ? next.title : t('Sigue jugando', 'Jarraitu jolasten', 'Keep playing')}
        </span>
        <ChevronRight size={20} />
      </button>
      <button className="world-guide-more" aria-expanded={open} onClick={() => setOpen(!open)}>
        {t('Elegir otra cosa', 'Beste zerbait aukeratu', 'Choose something else')}
        <ChevronDown size={16} style={{ rotate: open ? '180deg' : '0deg' }} />
      </button>
      {open && (
        <div className="world-guide-list">
          {steps.map((s) => {
            const StepIcon = icons[s.id];
            return (
              <button key={s.id} onClick={() => onStep(s.id)}>
                <StepIcon size={17} />
                <span>{s.title}</span>
                <b>{s.done}/3</b>
              </button>
            );
          })}
          <button onClick={id === 'arte' ? onPostals : onStations} data-testid={id === 'arte' ? 'hud-open-postal-studio' : undefined}>
            {id === 'arte' ? <Mail size={17} /> : <Gamepad2 size={17} />}
            <span>{id === 'arte' ? t('Postales', 'Postalak', 'Postcards') : t('Todas las actividades', 'Jarduera guztiak', 'All activities')}</span>
          </button>
        </div>
      )}
    </div>
  );
}

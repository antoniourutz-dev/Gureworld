import { useState } from 'react';
import { ChevronDown, ChevronRight, DoorOpen, FlaskConical, Footprints, Gamepad2, Lock, Mail, PackageOpen, Palette, Plane, Signpost, Sparkles, Star, Telescope, Trophy } from 'lucide-react';
import type { AppLanguage, SavedGameState, WorldId } from '../types/world';
import { studioInfo } from '../play/model';
import { lights } from '../valley/learning';
import { storyFor } from '../valley/stories';
import { labName, stars } from '../labs/progress';
import { fragments } from '../beacon/progress';
import { starSum, starsOf, tripNeeds, tripOpen, type GrandId } from '../grand/progress';
import { houses, isGela, roomCount, roomNames, type GelaId, type GelaKey } from '../gelak/plan';
import { passed, type GelakProgress } from '../gelak/progress';
import { titles } from '../grand/titles';
import { isQuarter, quarterHints, quarterNames } from '../quarter/plan';
import { quarterDone } from '../quarter/progress';
import { isleNames } from '../sky/names';
import type { InsideId } from '../sky/plan';
import { solvedAt } from '../sky/progress';
import { translator } from '../valley/puzzles';

type Step = 'grand' | 'jump' | 'studio' | 'story' | 'lab' | 'chest';

/** The big game opens each world. Then a smaller game, the story, the experiment and the chest that mixes them all. */
export function worldSteps(id: WorldId, p: SavedGameState['pedagogical'], lang: AppLanguage) {
  const t = translator(lang);
  const badges = p.studio.badges[id] ?? 0;
  return [
    { id: 'grand' as Step, verb: t('Gran juego', 'Joko handia', 'Big game'), title: titles[id][lang], done: starsOf(p.grand, id).filter(Boolean).length },
    { id: 'jump' as Step, verb: t('Salta y acierta', 'Egin salto eta asmatu', 'Leap and answer'), title: titles[`jauzi_${id}`][lang], done: starsOf(p.grand, `jauzi_${id}`).filter(Boolean).length },
    { id: 'studio' as Step, verb: t('Juega', 'Jolastu', 'Play'), title: studioInfo(lang)[id][0], done: [1, 2, 4].filter((b) => badges & b).length },
    { id: 'story' as Step, verb: t('Vive la aventura', 'Bizi abentura', 'Live the story'), title: storyFor(id, lang).title, done: lights(p.journey, id) },
    { id: 'lab' as Step, verb: t('Experimenta', 'Esperimentatu', 'Experiment'), title: labName(lang), done: stars(p.labs, id) },
    { id: 'chest' as Step, verb: t('Abre el cofre', 'Ireki kutxa', 'Open the chest'), title: t('Cofre del faro', 'Itsasargiko kutxa', 'Lighthouse chest'), done: fragments(p.beacon, id) },
  ];
}
const icons = { grand: Trophy, jump: Footprints, studio: Gamepad2, story: Star, lab: FlaskConical, chest: PackageOpen };

/** The way into the house of rooms, with the room that comes next. */
export function HouseButton({ id, gelak, lang, open }: { id: GelaId; gelak: GelakProgress; lang: AppLanguage; open: () => void }) {
  const n = passed(gelak, id),
    t = translator(lang);
  return (
    <button className="world-guide-next" data-testid="world-gela" onClick={open}>
      <DoorOpen size={24} />
      <span>
        <small>
          {houses[id].name[lang]} · {n}/{roomCount}
        </small>
        {n < roomCount ? roomNames[id][n][lang] : t('¡Casa completa!', 'Etxea osatuta!', 'House complete!')}
      </span>
      <ChevronRight size={20} />
    </button>
  );
}

export function WorldGuide({
  id,
  lang,
  p,
  onStep,
  onStations,
  onPostals,
  onGrand,
  onQuarter,
}: {
  id: WorldId;
  lang: AppLanguage;
  p: SavedGameState['pedagogical'];
  onStep: (step: Step) => void;
  onStations: () => void;
  onPostals: () => void;
  onGrand: (id: GrandId | InsideId | GelaKey) => void;
  onQuarter: () => void;
}) {
  const [open, setOpen] = useState(false);
  const t = translator(lang);
  const steps = worldSteps(id, p, lang);
  const total = steps.reduce((n, s) => n + s.done, 0);
  // The least advanced step comes next, so games, stories and experiments take turns.
  const least = Math.min(...steps.map((s) => s.done));
  const next = steps.find((s) => s.done < 3 && s.done === least);
  const trip = ({ historia: 'egipto', zientzia: 'makinak', natura: 'bizia', arte: 'artistak' } as Partial<Record<WorldId, 'egipto' | 'makinak' | 'bizia' | 'artistak'>>)[id];
  const ready = !!trip && (trip === 'artistak' || tripOpen(p.grand, trip));
  const Icon = next ? icons[next.id] : Sparkles;
  return (
    <div className="world-guide">
      <div className="world-guide-bar" role="img" aria-label={total + '/18'}>
        {steps.map((s) => (
          <i key={s.id} style={{ '--fill': (s.done / 3) * 100 + '%' } as React.CSSProperties} />
        ))}
        <b>{total}/18</b>
      </div>
      {isGela(id) && <HouseButton id={id} gelak={p.gelak} lang={lang} open={() => onGrand(`gela_${id}`)} />}
      <button className={isGela(id) ? 'world-guide-trip' : 'world-guide-next'} data-testid="world-next" onClick={() => (next ? onStep(next.id) : onStations())}>
        <Icon size={24} />
        <span>
          <small>{next ? next.verb : t('¡Mundo completo!', 'Mundua osatuta!', 'World complete!')}</small>
          {next ? next.title : t('Sigue jugando', 'Jarraitu jolasten', 'Keep playing')}
        </span>
        {!isGela(id) && <ChevronRight size={20} />}
      </button>
      {trip && (
        <button className={'world-guide-trip' + (ready ? '' : ' shut') + (open ? ' open' : '')} data-testid="world-trip" onClick={() => onGrand(ready ? trip : id)}>
          {trip === 'artistak' ? <Palette size={22} /> : ready ? <Plane size={22} /> : <Lock size={20} />}
          <span>
            {titles[trip][lang]}
            <small>
              {ready
                ? `${starSum(p.grand, trip)}/9 ★`
                : t(`Supera ${tripNeeds} niveles de «${titles[id][lang]}»`, `Gainditu «${titles[id][lang]}» jokoaren ${tripNeeds} maila`, `Pass ${tripNeeds} levels of “${titles[id][lang]}”`)}
            </small>
          </span>
        </button>
      )}
      {isQuarter(id) && (
        <button className="world-guide-trip quarter" data-testid="world-quarter" onClick={onQuarter}>
          <Signpost size={22} />
          <span>
            {quarterNames[id][lang]}
            <small>{quarterHints[id][lang]} · {quarterDone(id, p).join('/')}</small>
          </span>
        </button>
      )}
      <button className="world-guide-trip" data-testid="world-saber" onClick={() => onGrand(`saber_${id}`)}>
        <Telescope size={22} />
        <span>
          {isleNames[id][lang]}
          <small>{t(`Aprende más · ${solvedAt(p.sky, id)}/12`, `Ikasi gehiago · ${solvedAt(p.sky, id)}/12`, `Learn more · ${solvedAt(p.sky, id)}/12`)}</small>
        </span>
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

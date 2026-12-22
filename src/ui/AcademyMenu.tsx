import { BookOpen, ChevronRight, Gamepad2, GraduationCap, Library, Telescope } from 'lucide-react';
import type { AcademyId, InteractableTarget, SavedGameState } from '../types/world';
import { InteractionSystem, localizeInteractable } from '../systems/InteractionSystem';
import { Sheet, landmarks } from '../valley/Map';
import { names, translator } from '../valley/puzzles';

export function AcademyMenu({
  id,
  game,
  onClose,
  onSelect,
  onBook,
}: {
  id: AcademyId;
  game: SavedGameState;
  onClose: () => void;
  onSelect: (target: InteractableTarget) => void;
  onBook: () => void;
}) {
  const { language: lang } = game.preferences;
  const t = translator(lang);
  const title = names(lang)[id];
  const { Icon } = landmarks[id];
  const activity = game.pedagogical.activities[id];
  const stations = InteractionSystem.getInteractablesForScene(id).filter((target) =>
    ['activity', 'explainer', 'minigame'].includes(target.type),
  );
  return (
    <Sheet title={title} lang={lang} onClose={onClose} className="adv-stations">
      <div className="v-head">
        <Icon />
        {title}
      </div>
      <section>
        <div className="v-list">
          {stations.map((target) => {
            const item = localizeInteractable(target, lang)!;
            const Mark =
              target.type === 'activity' ? GraduationCap : target.type === 'explainer' ? Telescope : Gamepad2;
            const showBest = activity.completed && target.type === 'activity';
            return (
              <button key={target.id} onClick={() => onSelect(target)}>
                <Mark color="#127561" />
                <span>
                  {item.label}
                  <small>{item.sublabel}</small>
                  {showBest && (
                    <small>
                      {t('Mejor marca', 'Markarik onena', 'Best score')} · {activity.bestScore}/
                      {activity.maxScore}
                    </small>
                  )}
                </span>
                <ChevronRight />
              </button>
            );
          })}
          <button onClick={onBook}>
            <Library color="#b84a28" />
            <span>
              {t('Crónicas del valle', 'Haraneko kronikak', 'Valley chronicles')}
              <small>
                {t('Historias leídas', 'Irakurritako ipuinak', 'Stories read')} ·{' '}
                {game.narrative.readStories.length}/6
              </small>
            </span>
            <BookOpen />
          </button>
        </div>
      </section>
    </Sheet>
  );
}

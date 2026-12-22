import { Prints } from './GlassEditor';
import { Concert } from './Concert';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowRight,
  Gamepad2,
  Box,
  ChevronRight,
  Coins,
  Gem,
  LockKeyhole,
  RotateCcw,
  Star,
} from 'lucide-react';
import type { WorldId, AppLanguage, PedagogicalProgress } from '../types/world';
import { friends, worlds } from '../systems/Atlas';
import { AudioManager } from '../systems/AudioManager';
import { Portrait } from '../ui/AtlasBook';
import { Workshop } from '../workshop/Workshop';
import { Sheet, landmarks } from './Map';
import { subjects, solve, stopId, studyDay, trail } from './learning';
import { names, translator } from './puzzles';
import { festivalName, storyFor, type Path } from './stories';
import { lightLantern } from './finales';
import { Finale } from './Finale';
import { Lantern } from './Lantern';
import './adventure.css';

interface Props {
  lang: AppLanguage;
  id: WorldId;
  progress: PedagogicalProgress;
  onClose: () => void;
  onUpdate: (next: PedagogicalProgress) => void;
  onVisit?: (id: WorldId) => void;
  onMission?: () => void;
  onStudio?: () => void;
  reviewLevel?: number;
}

type Stage = number | 'fork' | 'ending' | 'game';
const framing: Record<WorldId, string> = {
  arte: '51% 42%',
  historia: '10% 12%',
  zientzia: '51% 0%',
  natura: '94% 19%',
  ku: '3% 60%',
  bira: '48% 76%',
  doinu: '98% 62%',
};

export function Adventure({
  lang,
  id,
  progress: p,
  onClose,
  onUpdate,
  onVisit,
  onStudio,
  onMission,
  reviewLevel,
}: Props) {
  const t = translator(lang);
  const title = names(lang)[id];
  const story = storyFor(id, lang);
  const friend = id === 'arte' ? 'arte' : worlds.indexOf(id);
  const { color, Icon } = landmarks[id];
  const cleared = trail(id).map((stop) => p.journey.cleared.includes(stopId(stop)));
  const next = cleared.indexOf(false);
  const saved = p.lanterns[id];
  const [stage, setStage] = useState<Stage>(() =>
    reviewLevel !== undefined && cleared[reviewLevel]
      ? reviewLevel
      : next >= 0
        ? next
        : saved === undefined
          ? 'fork'
          : 'ending',
  );
  const [path, setPath] = useState<Path>(saved ?? 0);
  const [replay, setReplay] = useState(reviewLevel !== undefined ? studyDay() : 0);
  const [earned, setEarned] = useState({ xp: 0, coins: 0, badge: false });
  const focus = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const panel = focus.current!;
    panel.closest('dialog')?.scrollTo(0, 0);
    panel.focus({ preventScroll: true });
  }, [stage, replay]);
  const changeStage = (s: Stage) => {
    AudioManager.playUiClick();
    setStage(s);
    setEarned({ xp: 0, coins: 0, badge: false });
  };
  function record(updated: PedagogicalProgress) {
    setEarned({
      xp: updated.totalPoints - p.totalPoints,
      coins: updated.coins - p.coins,
      badge: updated.earnedBadges.length > p.earnedBadges.length,
    });
    onUpdate(updated);
  }
  const ending = stage === 'ending';
  const restored = Object.keys(p.lanterns).length;
  const line =
    typeof stage === 'number' ? story.scenes[stage] : ending ? story.endings[saved ?? path] : story.fork;
  const stop = typeof stage === 'number' ? trail(id)[stage] : null;
  const finalName = t('Desenlace', 'Amaiera', 'Finale');
  const round = t('Escena', 'Eszena', 'Scene');
  const stageName =
    typeof stage === 'number'
      ? round + ' ' + (stage + 1) + ' / 3'
      : stage === 'game'
        ? story.choices[path]
        : finalName;
  const seed = replay + (stop?.level ?? 0);
  return (
    <Sheet title={story.title} lang={lang} onClose={onClose} className="adv">
      <div
        className={'adv-layout ' + id}
        style={{ '--accent': color, '--frame': framing[id] } as CSSProperties}
      >
        <aside className="adv-story">
          <div className="adv-image">
            <span className="adv-subject">
              <Icon size={18} />
              {title}
            </span>
            <h2>{story.title}</h2>
          </div>
          <div className="adv-line">
            <div className="adv-name">
              <Portrait i={friend} />
              <b>{friend === 'arte' ? 'Margo' : friends[friend].name}</b>
            </div>
            <p key={line}>{line}</p>
          </div>
          <div className="adv-links">
            {stage === 'game' && (
              <button onClick={() => changeStage('fork')}>
                <RotateCcw size={16} />
                {t('Cambiar ruta', 'Aldatu bidea', 'Change path')}
              </button>
            )}
            {onStudio && (
              <button onClick={onStudio}>
                <Gamepad2 size={18} />
                {t('Juegos', 'Jokoak', 'Games')}
              </button>
            )}
            {onMission && (
              <button onClick={onMission}>
                <Gem size={17} />
                {t('Misión', 'Misioa', 'Mission')}
              </button>
            )}
            {onVisit && (
              <button onClick={() => onVisit(id)}>
                <Box size={18} />
                {t('Visitar en 3D', 'Bisitatu 3Dn', 'Visit in 3D')}
              </button>
            )}
          </div>
        </aside>
        <div className="adv-play" ref={focus} tabIndex={-1} aria-label={stageName} role="group">
          <div className="adv-progress">
            <span>{stageName}</span>
            <nav aria-label={story.title}>
              {cleared.map((done, i) => (
                <button
                  key={i}
                  disabled={!done && next !== i}
                  aria-label={round + ' ' + (i + 1)}
                  aria-current={stage === i ? 'step' : undefined}
                  onClick={() => {
                    if (done) setReplay((r) => r + 1);
                    changeStage(i);
                  }}
                >
                  {done ? <Star size={19} /> : next === i ? i + 1 : <LockKeyhole size={15} />}
                </button>
              ))}
              <button
                disabled={next >= 0}
                aria-current={!stop ? 'step' : undefined}
                aria-label={finalName}
                onClick={() => changeStage(saved === undefined ? 'fork' : 'ending')}
              >
                <Lantern lit={saved !== undefined} />
              </button>
            </nav>
          </div>
          {earned.xp > 0 && (
            <div className="adv-earned" role="status">
              {earned.badge && t('Guardián del valle', 'Haraneko zaindaria', 'Valley keeper')}
              <Gem size={17} /> +{earned.xp} XP <Coins size={17} /> +{earned.coins}
            </div>
          )}
          {stop && (
            <Workshop
              key={stop.level + '-' + replay}
              lang={lang}
              stop={{ ...stop, seed }}
              last={stop.level === 2}
              nextLabel={
                reviewLevel !== undefined
                  ? t('Volver al mapa', 'Itzuli mapara', 'Return to map')
                  : stop.level === 2
                    ? t('Elegir ruta', 'Aukeratu bidea', 'Choose a path')
                    : undefined
              }
              onNext={() =>
                reviewLevel !== undefined
                  ? onClose()
                  : changeStage(stop.level < 2 ? stop.level + 1 : next >= 0 ? next : 'fork')
              }
              onHelp={() => {
                if (p.journey.assisted.includes(stopId(stop))) return;
                onUpdate({
                  ...p,
                  journey: { ...p.journey, assisted: [...p.journey.assisted, stopId(stop)] },
                });
              }}
              onSolved={(independent) => {
                record(solve(p, { stop, day: studyDay(), independent }));
              }}
            />
          )}
          {stage === 'fork' && (
            <section className="adv-fork">
              <Lantern lit={false} />
              <h2>
                {t(
                  'Elige cómo termina la historia',
                  'Aukeratu istorioaren amaiera',
                  'Choose how the story ends',
                )}
              </h2>
              {story.choices.map((choice, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setPath(i as Path);
                    changeStage('game');
                  }}
                >
                  <span>{i === 0 ? 'A' : 'B'}</span>
                  {choice}
                  {i === saved && <Star />}
                  <ChevronRight />
                </button>
              ))}
              <p>
                {t(
                  'Cada ruta cambia la prueba final. Podrás volver y probar las dos.',
                  'Bide bakoitzak azken proba aldatzen du. Itzuli eta biak probatu ahal dituzu.',
                  'Each path changes the final challenge. Come back to try both.',
                )}
              </p>
            </section>
          )}
          {stage === 'game' && (
            <Finale
              lang={lang}
              id={id}
              path={path}
              previous={id === 'arte' ? p.gallery[path] : undefined}
              onWin={(board) => {
                const updated = lightLantern(p, id, path, board, studyDay());
                if (updated === p) return;
                record(updated);
                AudioManager.playMelodySolved();
                setStage('ending');
              }}
            />
          )}
          {ending && (
            <section className="adv-ending">
              <Lantern lit />
              <h2>
                {restored === subjects.length
                  ? festivalName(lang)
                  : t('¡Farol encendido!', 'Farola piztu da!', 'Lantern lit!')}
              </h2>
              {restored < subjects.length && (
                <b>
                  {festivalName(lang)} · {restored}/{subjects.length}
                </b>
              )}
              {id === 'arte' && <Prints gallery={p.gallery} lang={lang} />}
              <Concert lang={lang} lanterns={p.lanterns} />
              <p>
                {restored === subjects.length
                  ? t(
                      'Siete luces se reflejan en el río. Bajo el puente, Kimu cuenta ocho. La última es la de tu ventana.',
                      'Zazpi argi islatzen dira ibaian. Zubi azpian Kimuk zortzi zenbatu ditu. Azkena zure leihokoa da.',
                      'Seven lights shine in the river. Beneath the bridge Kimu counts eight. The last one is your window.',
                    )
                  : t(
                      'Tu farol brilla en el valle y en este mundo 3D. Busca los demás en el mapa.',
                      'Zure farolak haranean eta 3D mundu honetan egiten du distira. Bilatu besteak mapan.',
                      'Your lantern shines in the valley and this 3D world. Find the others on the map.',
                    )}
              </p>
              {onMission && (
                <button className="primary" onClick={onMission}>
                  <Gem size={18} />
                  {t('Ir al faro', 'Joan itsasargira', 'Go to lighthouse')}
                </button>
              )}
              <button className="primary" onClick={onClose}>
                {t('Volver', 'Itzuli', 'Return')}
                <ArrowRight />
              </button>
              <button
                onClick={() => {
                  setReplay((n) => n + 1);
                  changeStage(0);
                }}
              >
                <Star size={17} />
                {t('Volver al taller', 'Itzuli tailerrera', 'Replay workshop')}
              </button>
              <button onClick={() => changeStage('fork')}>
                <RotateCcw size={17} />
                {t('Probar otra ruta', 'Beste bide bat probatu', 'Try another path')}
              </button>
            </section>
          )}
        </div>
      </div>
    </Sheet>
  );
}

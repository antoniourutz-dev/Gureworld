import { Log, useLabs } from '../labs/Hub';
import { labName, stars as labStars } from '../labs/progress';
import { FlaskConical } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Check,
  ChevronRight,
  ChartNoAxesColumn,
  Gamepad2,
  Gem,
  Lightbulb,
  RefreshCcw,
  Undo2,
  Waves,
} from 'lucide-react';
import type { WorldId, AppLanguage, PedagogicalProgress } from '../types/world';
import { Sheet } from '../valley/Map';
import { translator, names } from '../valley/puzzles';
import { lights, studyDay } from '../valley/learning';
import { studioInfo, studioGoal } from '../play/model';
import { AudioManager } from '../systems/AudioManager';
import { mission } from './tasks';
import {
  coast,
  entry,
  fragments,
  itinerary,
  levels,
  lightBeacon,
  recordAnswer,
  signal,
  taskRound,
  treasures,
  unlocked,
} from './progress';
import { cargo, Medal, Sea } from './Coast';
import { TaskPane } from './TaskPane';
import './beacon.css';

export type Mode = 'mission' | 'log' | 'studio' | 'story' | 'trial' | 'signal';
type Props = {
  lang: AppLanguage;
  progress: PedagogicalProgress;
  id: WorldId;
  level: number;
  mode: Mode;
  open: (id: WorldId, l: number, m: Mode) => void;
  onUpdate: (p: PedagogicalProgress) => void;
  onClose: () => void;
};
export const beaconName = (lang: AppLanguage) =>
  translator(lang)('El faro de Lur', 'Lurren itsasargia', 'Lur’s lighthouse');
export function Beacon({ lang, progress: p, id, level, mode, open, onUpdate, onClose }: Props) {
  const hub = useLabs();
  const t = translator(lang),
    worldNames = names(lang),
    game = studioInfo(lang),
    b = p.beacon,
    got = treasures(b),
    title = beaconName(lang);
  const [today, setToday] = useState(studyDay);
  const tasks = itinerary(p, today),
    pending = tasks.filter((x) => x.due);
  const [day] = useState(studyDay);
  const [round] = useState(() => taskRound(entry(b, id, level), day));
  const task = entry(b, id, level);
  const [name, hook] = cargo(id, lang);
  const log = mode === 'log',
    trial = mode === 'trial',
    final = mode === 'signal';
  const [tune, setTune] = useState<number[]>([]);
  const [played, setPlayed] = useState(b.lit);
  const [notice, setNotice] = useState('');
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    root.current?.closest('dialog')?.scrollTo(0, 0);
    const timer = window.setInterval(() => setToday(studyDay()), 15000);
    return () => window.clearInterval(timer);
  }, []);
  const map = t('Misiones', 'Misioak', 'Missions'),
    report = t('Mi aprendizaje', 'Nire ikaskuntza', 'My learning');
  const again = t('Repasar', 'Berrikusi', 'Review');
  const current = unlocked(p.studio, id, level);
  const canCheck = current && (!task.solved || task.due <= today);
  const show = (w: WorldId) => open(w, itinerary(p, today, w)[0].level, 'mission');
  const go = (w: WorldId, l: number) => open(w, l, unlocked(p.studio, w, l) ? 'trial' : 'studio');
  const main = () => open(id, level, 'mission');
  const [reward, setReward] = useState(0);
  function tryIt(v: number[] | null) {
    const next = recordAnswer(p, id, level, round, v, day);
    if (next !== p) {
      setReward(next.totalPoints - p.totalPoints);
      onUpdate(next);
    }
  }
  function advance() {
    if (got.length === 7 && !b.lit) {
      open(id, level, 'signal');
      return;
    }
    const target = itinerary(p, today, id).find((x) => x.score < 6) ?? tasks[0];
    if (target.score < 6) open(target.id, target.level, 'mission');
    else open(id, level, 'log');
  }
  function place(i: number) {
    if (tune.includes(i) || played) return;
    if (signal[i] !== tune.length + 1) {
      setNotice(
        t(
          'El barco espera este número de pulsos',
          'Ontziak pultsu kopuru hau espero du',
          'The boat expects this many beats',
        ) +
          ' · ' +
          (tune.length + 1),
      );
      AudioManager.playError();
      return;
    }
    const next = [...tune, i];
    setTune(next);
    setNotice('');
    AudioManager.playPianoNote(
      [261.63, 293.66, 329.63, 349.23, 392, 440, 523.25][next.length - 1],
      0.6,
      0.24,
      'crystal',
    );
    if (next.length === coast.length) {
      setPlayed(true);
      const updated = lightBeacon(p, next);
      if (updated !== p) {
        onUpdate(updated);
        setReward(updated.totalPoints - p.totalPoints);
      }
      AudioManager.playMelodySolved();
    }
  }
  const home = () => open(id, level, 'mission');
  return (
    <Sheet title={title} lang={lang} onClose={onClose} className={'beacon' + (trial ? ' be-test' : '')}>
      <div ref={root}>
        <header className="be-top">
          <button
            onClick={trial || log || final ? home : () => open(id, level, 'log')}
            aria-label={trial || log || final ? map : report}
          >
            {trial || log || final ? <Undo2 /> : <ChartNoAxesColumn />}
          </button>
          <div>
            <small>
              {trial
                ? worldNames[id] + ' · ' + game[id][level + 1]
                : log
                  ? title
                  : map + ' · ' + got.length + '/7'}
            </small>
            <h1>{trial ? name : log ? report : title}</h1>
          </div>
          {!trial && !final && !log && (
            <button className="be-report" onClick={() => open(id, level, 'log')}>
              {report}
            </button>
          )}
        </header>
        {trial ? (
          <TaskPane
            id={id}
            lang={lang}
            level={level}
            round={round}
            initial={task}
            onAttempt={tryIt}
            onBack={main}
            success={
              <>
                <div className="be-earned">
                  <Medal id={id} lit />
                  <div>
                    <b>
                      {reward
                        ? (got.includes(id)
                            ? name
                            : t('Fragmento encontrado', 'Zatia aurkitu duzu', 'Fragment found') +
                              ' · ' +
                              fragments(b, id) +
                              '/3') +
                          ' · +' +
                          reward +
                          ' XP'
                        : task.solved > round
                          ? t('Repaso completado', 'Berrikuspena eginda', 'Review complete')
                          : t('Práctica completada', 'Praktika eginda', 'Practice complete')}
                    </b>
                    <small>
                      {task.solved > round &&
                        (!task.lastAlone
                          ? t(
                              'Mañana lo probarás de otra forma.',
                              'Bihar beste modu batean saiatuko zara.',
                              'Try another version tomorrow.',
                            )
                          : task.retained
                            ? t(
                                '¡Lo has recordado sin ayuda!',
                                'Laguntzarik gabe gogoratu duzu!',
                                'You remembered it unaided!',
                              )
                            : t(
                                'Sin ayuda. Volveremos a probar en tres días.',
                                'Laguntzarik gabe. Hiru egun barru berriro.',
                                'Unaided. Try again in three days.',
                              ))}
                    </small>
                  </div>
                </div>
                <div className="be-actions">
                  <button onClick={main}>{map}</button>
                  <button className="be-go" onClick={advance}>
                    {got.length === 7 && !b.lit
                      ? t('Encender el faro', 'Piztu itsasargia', 'Light the beacon')
                      : t('Continuar', 'Jarraitu', 'Continue')}
                    <ArrowRight size={17} />
                  </button>
                </div>
              </>
            }
          />
        ) : log ? (
          <div className="be-log">
            <div className="be-summary">
              <b>
                {tasks.filter((x) => x.e.solved).length}/21{' '}
                <small>{t('Aplicadas', 'Aplikatuta', 'Applied')}</small>
              </b>
              <b>
                {tasks.filter((x) => x.e.retained && !x.e.helped).length}/21{' '}
                <small>{t('Recordadas', 'Gogoratuta', 'Recalled')}</small>
              </b>
              <b>
                {pending.length} <small>{t('Para hoy', 'Gaurko', 'Due today')}</small>
              </b>
            </div>
            <p>
              {t(
                'Una destreza cuenta como recordada cuando la vuelves a aplicar sin ayuda en una revisión posterior.',
                'Trebetasuna gogoratutzat jotzen da hurrengo berrikuspenean laguntzarik gabe erabiltzen baduzu.',
                'A skill counts as recalled when you use it independently in a later scheduled review.',
              )}
            </p>
            <Log lang={lang} b={p.labs} v={p.voyage} />
            <details className="be-record">
              <summary>
                {t(
                  'Juegos y aventuras por mundo',
                  'Jokoak eta abenturak munduz mundu',
                  'Games and adventures by world',
                )}
              </summary>
              {coast.map((w) => {
                const next = levels.find((l) => !unlocked(p.studio, w, l)) ?? 0;
                const wins = levels.filter((l) => unlocked(p.studio, w, l)).length;
                return (
                  <div key={w}>
                    <strong>{worldNames[w]}</strong>
                    <button
                      onClick={() => open(w, next, 'studio')}
                      aria-label={worldNames[w] + ' · ' + game[w][0] + ' ' + wins + '/3'}
                    >
                      <Gamepad2 size={18} />
                      {wins}/3
                    </button>
                    <button
                      onClick={() => open(w, next, 'story')}
                      aria-label={
                        worldNames[w] +
                        ' · ' +
                        t('Aventura', 'Abentura', 'Adventure') +
                        ' ' +
                        lights(p.journey, w) +
                        '/3'
                      }
                    >
                      <BookOpen size={18} />
                      {lights(p.journey, w)}/3
                    </button>
                  </div>
                );
              })}
            </details>
            {tasks.map(({ id: w, level: l, e, open: unlocked, due }) => (
              <button key={w + l} onClick={() => go(w, l)}>
                <Medal id={w} lit={!!e.solved} />
                <span>
                  <small>
                    {worldNames[w]} · {game[w][l + 1]}
                  </small>
                  <b>{mission(w, l, 0, lang).goal}</b>
                  <small>
                    {!e.solved
                      ? e.helped
                        ? t('En curso · con pista', 'Bidean · pistarekin', 'In progress · with hint')
                        : unlocked
                          ? t('Listo para aplicar', 'Aplikatzeko prest', 'Ready to apply')
                          : t('Empieza por el juego', 'Hasi jokoarekin', 'Start the game')
                      : (e.helped
                          ? t('Revisión con apoyo', 'Berrikuspena laguntzarekin', 'Review with help')
                          : e.retained
                            ? t('Recordada', 'Gogoratuta', 'Recalled')
                            : e.lastAlone
                              ? t('Sin ayuda', 'Laguntzarik gabe', 'Unaided')
                              : t('Con apoyo', 'Laguntzarekin', 'With help')) +
                        ' · ' +
                        (due
                          ? t('Repasar hoy', 'Gaur berrikusi', 'Review today')
                          : t(
                              'Repaso en ' + (e.due - today) + ' d',
                              e.due - today + ' egun barru',
                              'Review in ' + (e.due - today) + ' d',
                            ))}
                  </small>
                </span>
                {due ? (
                  <CalendarCheck />
                ) : e.retained ? (
                  <Check />
                ) : e.helped ? (
                  <Lightbulb />
                ) : (
                  <ChevronRight />
                )}
              </button>
            ))}
          </div>
        ) : final ? (
          <div className="be-final">
            <Sea count={got.length} lit={played} />
            {played ? (
              <>
                <h2>{t('¡Lur ha vuelto al puerto!', 'Lur portura itzuli da!', 'Lur is home!')}</h2>
                <p>
                  {t(
                    'Desde cubierta, Lur devuelve los siete destellos. En la vela que remendaste hay un mensaje bordado. «Eskerrik asko». Gracias por guiarme a casa.',
                    'Bizkarretik, Lurrek zazpi distirak itzuli ditu. Zuk konpondutako belan mezu bat dago josita. «Eskerrik asko etxerako bidea erakusteagatik».',
                    'From the deck, Lur returns seven flashes. A message is stitched into the sail you mended. “Eskerrik asko.” Thank you for guiding me home.',
                  )}
                </p>
                <b>Itsasargi {reward > 0 ? ' · +100 XP · +30 ' + t('monedas', 'txanpon', 'coins') : ''}</b>
                <div className="be-actions">
                  <button
                    onClick={() => {
                      setTune([]);
                      setPlayed(false);
                      setReward(0);
                    }}
                  >
                    <RefreshCcw size={16} />
                    {t('Repetir', 'Errepikatu', 'Replay')}
                  </button>
                  <button className="be-go" onClick={() => open(id, level, 'log')}>
                    {report}
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2>{t('La señal de regreso', 'Itzulerako seinalea', 'The homeward signal')}</h2>
                <p>
                  {t(
                    'Ordena los tesoros de menor a mayor número de pulsos. Cada uno hará sonar una nota.',
                    'Ordenatu altxorrak pultsu kopuruaren arabera, txikienetik handienera. Bakoitzak nota bat joko du.',
                    'Order the treasures from fewest beats to most. Each will play a note.',
                  )}
                </p>
                <div className="be-pulses">
                  {coast.map((w, i) => (
                    <button
                      key={w}
                      disabled={tune.includes(i)}
                      onClick={() => place(i)}
                      aria-label={cargo(w, lang)[0] + ' · ' + signal[i]}
                    >
                      <Medal id={w} lit />
                      <span>{tune.includes(i) ? '✓' : '•'.repeat(signal[i])}</span>
                    </button>
                  ))}
                </div>
                <b role="status">{notice || tune.length + ' / 7'}</b>
              </>
            )}
          </div>
        ) : (
          <>
            <div className="be-hero">
              <Sea count={got.length} lit={b.lit} />
              <div>
                <p>
                  {b.lit
                    ? t(
                        'Desde el puerto se ven las siete luces. ¿Recuerdas cómo se encendieron?',
                        'Portutik zazpi argiak ikusten dira. Gogoratzen al duzu nola piztu ziren?',
                        'Seven lights shine over the harbour. Remember how you lit them?',
                      )
                    : t(
                        'La niebla esconde el puerto. Reúne siete tesoros para guiar el barco de Lur.',
                        'Lainoak portua ezkutatu du. Bildu zazpi altxor Lurren ontzia gidatzeko.',
                        'Fog hides the harbour. Gather seven treasures to guide Lur’s boat.',
                      )}
                </p>
                {got.length === 7 ? (
                  <button className="be-go" onClick={() => open(id, level, 'signal')}>
                    <Waves size={18} />
                    {b.lit
                      ? t('Ver el final', 'Ikusi amaiera', 'See ending')
                      : t('Encender el faro', 'Piztu itsasargia', 'Light the beacon')}
                  </button>
                ) : (
                  <small>
                    {t('3 fragmentos por tesoro', '3 zati altxor bakoitzeko', '3 fragments per treasure')}
                  </small>
                )}
              </div>
            </div>
            <div className="be-nav" aria-label={map}>
              {coast.map((w) => (
                <button
                  key={w}
                  onClick={() => show(w)}
                  aria-pressed={id === w}
                  aria-label={worldNames[w] + ' · ' + fragments(b, w) + '/3'}
                  title={worldNames[w]}
                >
                  <Medal id={w} lit={got.includes(w)} />
                  <span>
                    {levels.map((l) => (
                      <i key={l} className={entry(b, w, l).solved ? 'found' : ''} />
                    ))}
                  </span>
                </button>
              ))}
            </div>
            <div className="be-details">
              <small>
                {worldNames[id]} · {fragments(b, id)}/3
              </small>
              <h2>{name}</h2>
              <p>{hook}</p>
              <div className="be-levels">
                {levels.map((l) => (
                  <button key={l} onClick={() => open(id, l, 'mission')} aria-pressed={l === level}>
                    {entry(b, id, l).solved ? (
                      <Gem size={16} />
                    ) : unlocked(p.studio, id, l) ? (
                      <Check size={16} />
                    ) : (
                      l + 1
                    )}{' '}
                    {game[id][l + 1]}
                  </button>
                ))}
              </div>
              <div className="be-next">
                <div>
                  <small>
                    {current ? t('Aplica', 'Aplikatu', 'Apply') : t('Juega', 'Jokatu', 'Play')} · {level + 1}
                    /3
                  </small>
                  <b>{current ? mission(id, level, 0, lang).goal : studioGoal(id, level, lang)}</b>
                </div>
                <button className="be-go" onClick={() => go(id, level)}>
                  {!current ? <Gamepad2 size={18} /> : <Gem size={18} />}
                  {!current
                    ? t('Jugar', 'Jokatu', 'Play')
                    : !task.solved
                      ? t('Resolver', 'Ebatzi', 'Solve')
                      : canCheck
                        ? again
                        : t('Practicar', 'Praktikatu', 'Practise')}
                  <ArrowRight size={16} />
                </button>
              </div>
              <div className="be-more">
                {current && (
                  <button onClick={() => open(id, level, 'studio')}>
                    <Gamepad2 size={17} />
                    {t('Juego', 'Jokoa', 'Game')}
                  </button>
                )}
                <button onClick={() => open(id, level, 'story')}>
                  <BookOpen size={16} />
                  {t('Aventura', 'Abentura', 'Adventure')} · {lights(p.journey, id)}/3
                </button>
                <button onClick={() => hub.open(id)}>
                  <FlaskConical size={17} />
                  {labName(lang)} · {labStars(p.labs, id)}/3
                </button>
                {pending.length > 0 && (
                  <button onClick={() => go(pending[0].id, pending[0].level)}>
                    <CalendarCheck size={16} />
                    {again} · {pending.length}
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}

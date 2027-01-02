import { WorldCrest } from '../ui/WorldCrest';
import { MailDoor } from '../airmail/MailDoor';
import { useLabs } from '../labs/Hub';
import { stars, labName } from '../labs/progress';
import { FlaskConical } from 'lucide-react';
import { Beacon, type Mode } from '../beacon/Beacon';
import { entry, fragments, itinerary, unlocked } from '../beacon/progress';
import type { WorldId } from '../types/world';
import { useEffect, useRef, useState, type CSSProperties, type ComponentProps } from 'react';
import { ArrowRight, BookOpen, Box, Check, Gem, Mail, RotateCcw, Trophy } from 'lucide-react';
import { Adventure } from '../valley/Adventure';
import { Sheet, landmarks } from '../valley/Map';
import { translator, names } from '../valley/puzzles';
import { AudioManager } from '../systems/AudioManager';
import type { UserPreferences } from '../types/world';
import { completeStudio, studioInfo, type Score } from './model';
import { Music } from './Music';
import { Circuit } from './Circuit';
import { Bridge } from './Bridge';
import { Legends, History } from './Picture';
import { Greenhouse } from './Greenhouse';
import { Art } from './Art';
import './studio.css';

export interface GameProps {
  t: ReturnType<typeof translator>;
  level: number;
  finish: (message: string) => void;
  won: boolean;
}
const games = {
  ku: Bridge,
  doinu: Music,
  bira: Legends,
  historia: History,
  zientzia: Circuit,
  arte: Art,
  natura: Greenhouse,
};

export function WorldPlay({
  startStory = false,
  startBeacon = false,
  startReport = false,
  preferences,
  onPrefs,
  onOpenPostalStudio,
  ...props
}: ComponentProps<typeof Adventure> & {
  startStory?: boolean;
  startBeacon?: boolean;
  startReport?: boolean;
  preferences: UserPreferences;
  onPrefs: (changes: Partial<UserPreferences>) => void;
  onOpenPostalStudio?: () => void;
}) {
  const { lang, progress, onUpdate, onClose, onVisit } = props;
  const [id, setId] = useState(props.id);
  const [mode, setMode] = useState<Mode>(
    startReport ? 'log' : startBeacon ? 'mission' : startStory ? 'story' : 'studio',
  );
  const { studio } = progress;
  const mask = studio.badges[id] ?? 0;

  const [level, setLevel] = useState(() =>
    startBeacon
      ? itinerary(progress, undefined, id)[0].level
      : ([0, 1, 2].find((i) => !(mask & (1 << i))) ?? itinerary(progress, undefined, id)[0].level),
  );
  const [message, setMessage] = useState('');
  const win = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (message && id !== 'arte' && id !== 'doinu') win.current?.scrollIntoView({ block: 'nearest' });
  }, [message, id]);
  const [run, setRun] = useState(0);
  const t = translator(lang);
  const [title, ...labels] = studioInfo(lang)[id];
  const { color } = landmarks[id];
  const Game = games[id];
  function change(next: number) {
    setLevel(next);
    setMessage('');
    setRun((n) => n + 1);
  }
  function finish(text: string) {
    if (message) return;
    const next = completeStudio(progress, id, level);
    setMessage(next === progress ? text : text + '  +15 XP');
    if (id !== 'doinu') AudioManager.playSuccess();
    if (next !== progress) onUpdate(next);
  }
  function open(w: WorldId, l: number, m: Mode) {
    setId(w);
    change(l);
    setMode(m);
  }
  const hub = useLabs();
  const quest = () => open(id, level, 'mission');
  const visit = onVisit ? () => onVisit(id) : undefined;
  const done = entry(progress.beacon, id, level).solved > 0;
  if (mode === 'story')
    return (
      <Adventure
        {...props}
        id={id}
        onVisit={visit}
        reviewLevel={props.id === id ? props.reviewLevel : undefined}
        onMission={quest}
        onStudio={() => open(id, level, 'studio')}
      />
    );
  if (mode !== 'studio')
    return (
      <Beacon
        key={run}
        id={id}
        level={level}
        lang={lang}
        progress={progress}
        mode={mode}
        open={open}
        onUpdate={onUpdate}
        onClose={onClose}
      />
    );
  return (
    <Sheet title={title} lang={lang} onClose={onClose} className={'studio studio-' + id}>
      <div style={{ '--tone': color } as CSSProperties}>
        <div className="st-head">
          <WorldCrest id={id} />
          <div>
            <small>{names(lang)[id]}</small>
            <h1>{title}</h1>
          </div>
          <div className="st-actions">
            {id === 'arte' && onOpenPostalStudio && (
              <button className="st-mission" onClick={onOpenPostalStudio}>
                <Mail size={17} />
                {t('Taller de Postales', 'Postalen Tailerra', 'Postcard Studio')}
              </button>
            )}
            <button className="st-mission" onClick={quest}>
              <Gem size={17} />
              {t('Misión', 'Misioa', 'Mission')} {fragments(progress.beacon, id)}/3
            </button>
            <button onClick={() => open(id, level, 'story')}>
              <BookOpen size={18} />
              {t('Aventura', 'Abentura', 'Adventure')}
            </button>
            {onVisit && (
              <button onClick={visit}>
                <Box size={18} />
                3D
              </button>
            )}
          </div>
        </div>
        <div className="st-body">
          <div className="st-doors">
          <button className="lab-door" onClick={() => hub.open(id)}>
            <FlaskConical size={18} />
            {labName(lang)} · {stars(progress.labs, id)}/3
            <ArrowRight size={16} />
          </button>
          <MailDoor id={id} p={progress} lang={lang} update={onUpdate} />
          </div>
          <div className="st-levels">
            {labels.map((label, i) => (
              <button key={i} aria-pressed={i === level} onClick={() => i !== level && change(i)}>
                <b>
                  {mask & (1 << i) ? (
                    entry(progress.beacon, id, i).solved ? (
                      <Gem size={16} aria-label={t('Fragmento', 'Zatia', 'Fragment')} />
                    ) : (
                      <Check size={17} aria-label={t('Superado', 'Gaindituta', 'Complete')} />
                    )
                  ) : (
                    i + 1
                  )}
                </b>
                {label}
              </button>
            ))}
            {id !== 'doinu' && (
              <button
                className="st-reset"
                title={t('Reiniciar reto', 'Berrabiarazi erronka', 'Restart challenge')}
                aria-label={t('Reiniciar reto', 'Berrabiarazi erronka', 'Restart challenge')}
                onClick={() => change(level)}
              >
                <RotateCcw size={19} />
              </button>
            )}
          </div>
          <Game
            key={run}
            t={t}
            level={level}
            won={!!message}
            finish={finish}
            preferences={preferences}
            onPrefs={onPrefs}
            song={studio.song}
            save={(song: Score) => onUpdate({ ...progress, studio: { ...studio, song } })}
          />
          {!message && unlocked(studio, id, level) && (
            <button className="st-pocket" onClick={() => open(id, level, 'trial')}>
              <Gem size={16} />
              {done
                ? t(
                    'Practicar con otra variante',
                    'Beste aldaera batekin praktikatu',
                    'Practise another version',
                  )
                : t(
                    'Juego superado · Conseguir fragmento',
                    'Jokoa gaindituta · Lortu zatia',
                    'Game cleared · Collect fragment',
                  )}
              <ArrowRight size={16} />
            </button>
          )}
          {message && (
            <div ref={win} className="st-win" role="status">
              <Trophy size={23} />
              <span>{message}</span>
              {!done ? (
                <button className="to-trial" onClick={() => open(id, level, 'trial')}>
                  <Gem size={17} />
                  {t('Ganar el fragmento', 'Irabazi zatia', 'Earn fragment')}
                  <ArrowRight size={17} />
                </button>
              ) : mask !== 7 ? (
                <button
                  onClick={() => change([level + 1, 0, 1, 2].find((n) => n < 3 && !(mask & (1 << n)))!)}
                >
                  {t('Siguiente', 'Hurrengoa', 'Next')}
                  <ArrowRight size={18} />
                </button>
              ) : (
                <button onClick={quest}>
                  {t('Misiones', 'Misioak', 'Missions')}
                  <ArrowRight size={18} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </Sheet>
  );
}

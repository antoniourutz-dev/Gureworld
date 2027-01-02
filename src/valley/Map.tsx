import { WorldCrest } from '../ui/WorldCrest';
import { MailDoor } from '../airmail/MailDoor';
import { GradeButtons } from '../aventura/ModePicker';
import { dim, today, type Grade } from '../aventura/progress';
import { Account, CloudPanel } from '../Cloud';
import { cloudReady } from '../cloud/config';
import { ProgressManager } from '../systems/ProgressManager';
import { Sprite } from '../voyage/Sprite';
import { islands, spoken } from '../voyage/progress';
import { useLabs } from '../labs/Hub';
import { portStars, labName, plan, ports } from '../labs/progress';
import { ArrowLeftRight, Sparkles, Mic, FlaskConical } from 'lucide-react';
import { itinerary, treasures, fragments } from '../beacon/progress';
import { Compass, ChartNoAxesColumn } from 'lucide-react';
import { studioInfo } from '../play/model';
import { lesson } from '../workshop/lessons';
import { Concert } from './Concert';
import { useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  Castle,
  Gamepad2,
  Palette,
  Moon,
  Sun,
  Footprints,
  Telescope,
  Leaf,
  Calculator,
  MessagesSquare,
  Music2,
  Play,
  Star,
  Volume2,
  VolumeX,
  BookOpen,
  Zap,
  Globe2,
  Check,
  X,
  Flame,
  Coins,
  ChevronRight,
  Gem,
  Award,
} from 'lucide-react';
import type { WorldId, AppLanguage, SavedGameState, UserPreferences } from '../types/world';
import { AudioManager } from '../systems/AudioManager';
import { LANGUAGE_META, nextLanguage } from '../systems/i18n';
import {
  currentStreak,
  dailyPlan,
  dailySize,
  levels,
  lights,
  stopId,
  studyDay,
  subjects,
  trail,
} from './learning';
import { names, translator } from './puzzles';
import { recallSong, songName } from '../systems/WaterSong';
import { SongPanel } from '../ui/SongPanel';
import { worlds } from '../systems/Atlas';
import { Lantern } from './Lantern';
import { phrases } from '../french/progress';
import { festivalName, storyFor } from './stories';
import { Portrait } from '../ui/AtlasBook';
import { HeroFace } from '../hero/HeroFace';
import './valley.css';

export const landmarks = {
  arte: { Icon: Palette, color: '#cf3672', x: 44, y: 48, mx: 26, my: 40 },
  historia: { Icon: Castle, color: '#df6239', x: 20, y: 38, mx: 26, my: 28 },
  zientzia: { Icon: Telescope, color: '#247ed6', x: 51, y: 24, mx: 74, my: 28 },
  natura: { Icon: Leaf, color: '#229b52', x: 82, y: 41, mx: 26, my: 52 },
  ku: { Icon: Calculator, color: '#ed9215', x: 16, y: 71, mx: 74, my: 52 },
  bira: { Icon: MessagesSquare, color: '#1aa59c', x: 48, y: 77, mx: 26, my: 74 },
  doinu: { Icon: Music2, color: '#9151cc', x: 84, y: 72, mx: 74, my: 74 },
};

export function Kimu() {
  return (
    <svg className="kimu" viewBox="0 0 110 112" aria-hidden="true">
      <defs>
        <radialGradient id="pod" cx=".35" cy=".2" r=".8">
          <stop stopColor="#baff89" />
          <stop offset=".54" stopColor="#43d88a" />
          <stop offset="1" stopColor="#008372" />
        </radialGradient>
        <linearGradient id="gold">
          <stop stopColor="#eda231" />
          <stop offset=".5" stopColor="#fff4aa" />
          <stop offset="1" stopColor="#de8125" />
        </linearGradient>
      </defs>
      <g stroke="#10403a" strokeWidth="3" strokeLinejoin="round">
        <path fill="#51ca69" d="M55 35Q13 35 17 6Q52 4 55 35Z" />
        <path fill="#b9f455" d="M53 33Q51 2 88 4Q89 31 53 33Z" />
        <path fill="#fffada" d="M34 79Q53 130 78 79Z" />
        <path fill="url(#pod)" d="M24 50Q-9 37 6 72Q15 89 27 66M86 56Q116 26 104 62Q97 84 85 71" />
        <ellipse cx="55" cy="61" rx="39" ry="36" fill="url(#pod)" />
        <path fill="none" stroke="url(#gold)" strokeWidth="5" d="M15 61C-4 108 115 79 95 43" />
        <rect x="25" y="43" width="60" height="38" rx="18" fill="#103347" stroke="#e4ffe5" />
      </g>
      <g fill="#89ffdb">
        <rect x="38" y="53" width="7" height="15" rx="4" />
        <rect x="65" y="53" width="7" height="15" rx="4" />
      </g>
      <path d="M50 67Q55 74 60 67" stroke="#89ffdb" fill="none" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Sheet({
  className = '',
  title,
  onClose,
  children,
  lang,
}: {
  className?: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
  lang: AppLanguage;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className={'v-sheet ' + className}
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <button className="v-close" aria-label={translator(lang)('Cerrar', 'Itxi', 'Close')} onClick={onClose}>
        <X />
      </button>
      {children}
    </dialog>
  );
}

export function ValleyMap({
  state,
  onPlay,
  onEnter,
  onAdventure,
  onPrefs,
  onProgress,
  switchSlot,
  onVoyage,
  onAtlas,
  onPickHero,
  onFrench,
}: {
  /** Straight to the French square, in 3D. */
  onFrench: () => void;
  onPickHero: () => void;
  state: SavedGameState;
  switchSlot: (n: number) => boolean;
  onVoyage: () => void;
  onAtlas: () => void;
  onProgress: (progress: SavedGameState['pedagogical']) => void;
  onPlay: (
    subject: WorldId | 'daily',
    reviewLevel?: number,
    story?: boolean,
    mode?: 'mission' | 'log',
  ) => void;
  onEnter: (story?: boolean) => void;
  onAdventure: (grade: Grade) => void;
  onPrefs: (prefs: Partial<UserPreferences>) => void;
}) {
  const account = useContext(Account);
  const [recall, setRecall] = useState<{ n: number; variant: number } | null>(null);
  const [grading, setGrading] = useState(false);
  const dimmed = dim(state.pedagogical.aventura, today()).length;
  const [guide, setGuide] = useState(false);
  const [night, setNight] = useState<boolean | null>(null);
  const [slotError, warnSlot] = useState(false);
  const [book, setBook] = useState(false);
  const [day, setDay] = useState(studyDay);
  useEffect(() => {
    const refresh = () => setDay(studyDay());
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  const { language: lang, soundEnabled } = state.preferences;
  const t = translator(lang);
  const hub = useLabs();
  const labels = names(lang);
  const p = state.pedagogical;
  const journey = p.journey;
  const lit = Object.keys(p.lanterns).length;
  const festival = festivalName(lang);
  const route = itinerary(p, day),
    due = route.filter((x) => x.due).length;
  const mission = (mode: 'mission' | 'log') => {
    setBook(false);
    onPlay(route[0].id, undefined, false, mode);
  };
  const beacon = t('Misiones', 'Misioak', 'Missions');
  const evening = night ?? lit > 0;
  const done = subjects.filter((id) => lights(journey, id) === levels).length;
  const daily = dailyPlan(journey, day);
  const dueLabs = plan(p.labs, day).filter((s) => s.due).length;
  const journal = t('Mi cuaderno', 'Nire koadernoa', 'My journal');
  const sound = t('Sonido', 'Soinua', 'Sound');
  const streak = currentStreak(p, day);
  // Suggest the world with the least progress, in reading order of the map
  const reached = (id: WorldId) => lights(journey, id) + [1, 2, 4].filter((b) => (p.studio.badges[id] ?? 0) & b).length;
  const suggested = [...subjects].sort((a, b) => reached(a) - reached(b))[0];
  return (
    <>
      <main className={'valley' + (evening ? ' evening' : '')}>
        <div className="v-land" aria-hidden="true" />
        <div className="v-sky" aria-hidden="true">
          {Array.from({ length: evening ? 48 : 16 }, (_, i) => (
            <i
              key={i}
              style={{
                top: (evening ? (37 * i) % 86 : 39 + ((37 * i) % 49)) + '%',
                left: ((47 * i) % 99) + '%',
                animationDelay: -0.7 * i + 's',
                animationDuration: 4 + (i % 5) + 's',
              }}
            />
          ))}
        </div>
        <header>
          <div className="v-brand">
            <h1>
              IkasiGune <span>World</span>
            </h1>
            <button className="v-hero" data-testid="map-hero" onClick={cloudReady() ? account.ask : onPickHero} title={t('Jugador y personaje', 'Jokalaria eta pertsonaia', 'Player and character')}>
              <HeroFace avatar={state.narrative.avatar} />
              <span>
                {state.narrative.playerName}
                <small>{p.totalPoints} XP</small>
              </span>
              {cloudReady() && <i aria-hidden="true"><ArrowLeftRight size={15} /></i>}
            </button>
          </div>
          <div className="v-festival be-launch">
            <button
              className="be-quest"
              aria-label={beacon + ' · ' + treasures(p.beacon).length + '/7'}
              onClick={() => mission('mission')}
            >
              <Compass size={23} />
              <span>{beacon}</span>
              <b>{treasures(p.beacon).length}/7</b>
              {due > 0 && <em>{due}</em>}
            </button>
            {lit > 0 && <button
              className="be-lanterns"
              aria-label={festival + ' · ' + lit + '/7'}
              title={festival}
              onClick={() => {
                AudioManager.playKimuChirp();
                setGuide(true);
              }}
            >
              <Lantern lit />
              <b>{lit}/7</b>
            </button>}
          </div>
          <div className="v-tools">
            <button
              aria-pressed={evening}
              aria-label={t('Mapa nocturno', 'Gaueko mapa', 'Night map')}
              onClick={() => setNight(!evening)}
            >
              {evening ? <Sun /> : <Moon />}
            </button>
            <button
              className="v-book"
              aria-label={
                journal + (dueLabs ? ' · ' + dueLabs + ' ' + t('repasos', 'berrikuspen', 'reviews') : '')
              }
              title={journal}
              onClick={() => {
                AudioManager.playUiClick();
                setBook(true);
              }}
            >
              <BookOpen />
              <Gem />
              {done}/{subjects.length}
              {dueLabs > 0 && <em className="lab-due">{dueLabs}</em>}
            </button>
            <button
              aria-label={t('Idioma', 'Hizkuntza', 'Language') + ' · ' + LANGUAGE_META[lang].nativeName}
              onClick={() => {
                AudioManager.playUiClick();
                onPrefs({ language: nextLanguage(lang) });
              }}
            >
              <Globe2 />
              {lang.toUpperCase()}
            </button>
            <button
              aria-label={sound}
              aria-pressed={soundEnabled}
              onClick={() => onPrefs({ soundEnabled: !soundEnabled })}
            >
              {soundEnabled ? <Volume2 /> : <VolumeX />}
            </button>
          </div>
        </header>
        <button
          className="v-pin v-pin-english"
          style={
            {
              '--accent': '#ed5f36',
              '--x': '61%',
              '--y': '57%',
              '--mx': '74%',
              '--my': '40%',
            } as CSSProperties
          }
          aria-label={'English Harbour · ' + spoken(p.voyage) + '/27'}
          onClick={() =>
            hub.open(
              ports.find((_, i) => p.voyage.voice.slice(i * 9, i * 9 + 9).some((x) => !x.best)) ?? 'cafe',
            )
          }
        >
          <span className="v-peek">
            <Mic />
            English Harbour
          </span>
          <span className="v-medal">
            <WorldCrest id="english" />
          </span>
          <span className="v-sign">
            {t('Inglés', 'Ingelesa', 'English')}
            <span className="v-stars">
              <span className="v-games">
                <Mic />
                {spoken(p.voyage)}/27
              </span>
            </span>
          </span>
        </button>
        <button
          className="v-pin v-pin-french"
          style={{ '--accent': '#3f6fe0', '--x': '68%', '--y': '80%', '--mx': '50%', '--my': '63%' } as CSSProperties}
          aria-label={'Place des Amis · ' + phrases(p.french) + '/27'}
          data-testid="map-french"
          onClick={onFrench}
        >
          <span className="v-peek">
            <Mic />
            Place des Amis
          </span>
          <span className="v-medal">
            <WorldCrest id="french" />
          </span>
          <span className="v-sign">
            {t('Francés', 'Frantsesa', 'French')}
            <span className="v-stars">
              <span className="v-games">
                <Mic />
                {phrases(p.french)}/27
              </span>
            </span>
          </span>
        </button>
        {subjects.map((id) => {
          const { x, y, mx, my, color } = landmarks[id];
          const count = lights(journey, id);
          const isLit = p.lanterns[id] !== undefined;
          const gameTitle = studioInfo(lang)[id][0];
          const wins = [1, 2, 4].filter((bit) => (p.studio.badges[id] ?? 0) & bit).length;
          return (
            <button
              key={id}
              className={
                'v-pin v-pin-' + id + (count === levels ? ' is-lit' : '') + (isLit ? ' has-lantern' : '')
              }
              style={
                {
                  '--accent': color,
                  '--x': x + '%',
                  '--y': y + '%',
                  '--mx': mx + '%',
                  '--my': my + '%',
                } as CSSProperties
              }
              aria-label={
                labels[id] +
                ' · ' +
                gameTitle +
                ' ' +
                wins +
                '/3 · ' +
                t('Aventura', 'Abentura', 'Adventure') +
                ' ' +
                count +
                '/3'
              }
              onClick={() => onPlay(id)}
            >
              <span className="v-peek">
                <Portrait i={id === 'arte' ? 'arte' : worlds.indexOf(id)} />
                {gameTitle}
              </span>
              {isLit && <Lantern lit />}
              {id === suggested && (
                <span className="v-here">
                  {p.totalPoints ? t('¡Prueba aquí!', 'Saiatu hemen!', 'Try here!') : t('¡Empieza aquí!', 'Hasi hemen!', 'Start here!')}
                </span>
              )}
              {fragments(p.beacon, id) === 3 && (
                <i className="be-pin">
                  <Gem size={14} />
                </i>
              )}
              <span className="v-medal">
                <WorldCrest id={id} />
              </span>
              <span className="v-sign">
                {labels[id]}
                <span className="v-stars">
                  {wins > 0 && (
                    <span className="v-games">
                      <Gamepad2 />
                      {wins}/3
                    </span>
                  )}
                  {[0, 1, 2].map((n) => (
                    <Star key={n} className={count > n ? 'won' : ''} />
                  ))}
                </span>
              </span>
            </button>
          );
        })}
        <footer>
          <button className="v-guide atlas-trigger vo-trigger" onClick={onVoyage}>
            <Sprite i={p.voyage.friend ? islands.indexOf(p.voyage.friend) : Math.min(7, p.voyage.chapter)} />
            <span>
              <b>{t('La isla dormida', 'Uharte lokartua', 'The sleeping island')}</b>
              {t('Expediciones', 'Espedizioak', 'Expeditions')} · {p.voyage.chapter}/8
            </span>
          </button>
          <div className="v-starts">
            <button className="v-play" data-testid="play-story" onClick={() => (p.aventura.grade ? onAdventure(p.aventura.grade) : setGrading(true))}>
              <Sparkles fill="currentColor" />
              <span>
                {t('Aventura', 'Abentura', 'Adventure')}
                <small>
                  {p.aventura.chapter === 0
                    ? p.aventura.step
                      ? t('Sigue el capítulo 1', 'Jarraitu 1. kapituluarekin', 'Carry on with chapter 1')
                      : t('La plaza a oscuras', 'Plaza ilunpetan', 'The square goes dark')
                    : dimmed
                      ? t(`${dimmed} ${dimmed === 1 ? 'luz te espera' : 'luces te esperan'}`, `${dimmed} argi zain`, `${dimmed} ${dimmed === 1 ? 'light is' : 'lights are'} waiting`)
                      : t('Enciende luces nuevas', 'Piztu argi berriak', 'Light new lanterns')}
                </small>
              </span>
            </button>
            <button className="v-free" data-testid="play-free" onClick={() => onEnter()}>
              <Play fill="currentColor" />
              {t('Explorar en 3D', 'Esploratu 3Dn', 'Explore in 3D')}
            </button>
          </div>
          <button className="v-daily" onClick={() => onPlay('daily')}>
            {daily.results.length === dailySize ? <Check /> : <Zap fill="currentColor" />}
            <span>
              {t('Reto diario', 'Eguneko erronka', 'Daily challenge')}
              <small>
                {daily.results.length}/{dailySize} · {streak} <Flame size={15} />
              </small>
            </span>
            <ChevronRight />
          </button>
        </footer>
        {grading && (
          <Sheet title={t('¿En qué curso estás?', 'Zein mailatan zaude?', 'How old are you?')} lang={lang} onClose={() => setGrading(false)} className="av-start">
            <div className="av-ask-grade">
              <Kimu />
              <div>
                <h2>{t('¿En qué curso estás?', 'Zein mailatan zaude?', 'How old are you?')}</h2>
                <p>{t('Así los retos serán de tu nivel. Luego se ajustan solos.', 'Horrela erronkak zure mailakoak izango dira. Gero bakarrik egokitzen dira.', 'So the challenges are right for you. Then they adjust by themselves.')}</p>
              </div>
            </div>
            <GradeButtons value={null} lang={lang} pick={(g) => (setGrading(false), onAdventure(g))} />
          </Sheet>
        )}
        {guide && (
          <Sheet title={festival} lang={lang} onClose={() => setGuide(false)} className="v-stories">
            <div className="v-head">
              <Lantern lit />
              {festival}
            </div>
            <section>
              <div className="v-intro">
                <Kimu />
                <p>
                  {lit === subjects.length
                    ? t(
                        '¡Ya brillan los siete faroles! En la plaza 3D bailan sobre la fuente. Vuelve a un cuento para descubrir su otro final.',
                        'Zazpi farolak piztu dira! 3D plazako iturri gainean dabiltza dantzan. Itzuli ipuin batera beste amaiera ezagutzeko.',
                        'All seven lanterns are dancing over the fountain in the 3D plaza! Revisit a story to discover its other ending.',
                      )
                    : t(
                        'Esta noche hay fiesta, pero la plaza está a oscuras. Elige un cuento, reúne sus tres estrellas y decide cómo encender el farol.',
                        'Gaur gauean jaia dago, baina plaza ilun dago. Aukeratu ipuin bat, bildu hiru izarrak eta erabaki nola piztu farola.',
                        'Tonight is the festival, but the square is dark. Pick a story, collect three stars and choose how to light its lantern.',
                      )}
                </p>
              </div>
              {lit > 0 && <Concert lang={lang} lanterns={p.lanterns} />}
              <div className="v-list">
                {subjects.map((id) => {
                  const story = storyFor(id, lang);
                  const path = p.lanterns[id];
                  const count = lights(journey, id);
                  return (
                    <button
                      key={id}
                      onClick={() => {
                        setGuide(false);
                        onPlay(id, undefined, true);
                      }}
                    >
                      <Portrait i={id === 'arte' ? 'arte' : worlds.indexOf(id)} />
                      <span>
                        {story.title}
                        <small>
                          {labels[id]} ·{' '}
                          {path !== undefined
                            ? story.choices[path]
                            : count === levels
                              ? t('Elegir ruta', 'Aukeratu bidea', 'Choose a path')
                              : count + '/3'}
                        </small>
                      </span>
                      <Lantern lit={path !== undefined} />
                      <ChevronRight />
                    </button>
                  );
                })}
              </div>
            </section>
          </Sheet>
        )}
        {book && (
          <Sheet title={journal} lang={lang} onClose={() => setBook(false)}>
            <div className="v-head">
              <BookOpen />
              {journal}
            </div>
            <section>
              <MailDoor p={p} lang={lang} update={onProgress} />
              <CloudPanel state={state} />
              {!ProgressManager.cloud && (
                <details className="vo-slots">
                  <summary>
                    {t('Partida', 'Partida', 'Save')} {ProgressManager.currentSlot() + 1} ·{' '}
                    {t('Cambiar de alumno', 'Aldatu ikaslea', 'Switch learner')}
                  </summary>
                  <p>
                    {t(
                      'Cuatro partidas en este navegador. Quien use el dispositivo puede abrirlas.',
                      'Lau partida nabigatzaile honetan. Gailua erabiltzen duen edonork ireki ditzake.',
                      'Four saves on this browser. Anyone using this device can open them.',
                    )}
                  </p>
                  <div>
                    {[0, 1, 2, 3].map((n) => (
                      <button
                        key={n}
                        disabled={n === ProgressManager.currentSlot()}
                        aria-pressed={n === ProgressManager.currentSlot()}
                        onClick={() => {
                          const ok = switchSlot(n);
                          warnSlot(!ok);
                          if (ok) {
                            setBook(false);
                            setNight(null);
                            setRecall(null);
                          }
                        }}
                      >
                        <Sprite i={n * 2} />
                        {(n === ProgressManager.currentSlot() ? state.narrative.playerName : ProgressManager.slotName(n)) ?? n + 1}
                      </button>
                    ))}
                  </div>
                  {slotError && (
                    <p role="alert">
                      {t(
                        'No se pudo guardar. Se mantiene la partida actual.',
                        'Ezin izan da gorde. Oraingo partidan jarraituko duzu.',
                        'Save failed. You are still in your current game.',
                      )}
                    </p>
                  )}
                </details>
              )}
              <div className="v-totals">
                <span>
                  <Star />
                  {p.totalPoints} XP
                </span>
                <span>
                  <Coins />
                  {p.coins}
                </span>
                <span>
                  <Flame />
                  {streak} {streak === 1 ? t('día', 'egun', 'day') : t('días', 'egun', 'days')}
                </span>
              </div>
              <div className="v-list">
                <button
                  onClick={() => {
                    const s = plan(p.labs, day)[0];
                    hub.open(s.id, s.l, false);
                  }}
                >
                  <FlaskConical />
                  <span>
                    {labName(lang)}
                    <small>English Harbour · {portStars(p.labs)}/9</small>
                  </span>
                  {plan(p.labs, day).filter((s) => s.e.wins).length}/30
                  <ChevronRight />
                </button>
                <button onClick={() => mission('log')}>
                  <ChartNoAxesColumn color="#13876b" />
                  <span>
                    {t('Mi aprendizaje', 'Nire ikaskuntza', 'My learning')}
                    <small>
                      {t(
                        'Destrezas y repasos pendientes',
                        'Trebetasunak eta berrikuspenak',
                        'Skills and reviews due',
                      )}
                    </small>
                  </span>
                  {due}
                  <ChevronRight />
                </button>
                <button onClick={() => mission('mission')}>
                  <Compass color="#c57416" />
                  <span>
                    {t('El faro de Lur', 'Lurren itsasargia', 'Lur’s lighthouse')}
                    <small>{beacon}</small>
                  </span>
                  {treasures(p.beacon).length}/7
                  <ChevronRight />
                </button>
                <button
                  onClick={() => {
                    setBook(false);
                    onVoyage();
                  }}
                >
                  <Compass />
                  <span>
                    {t('La isla dormida', 'Uharte lokartua', 'The sleeping island')} · {p.voyage.chapter}/8
                  </span>
                  <ChevronRight />
                </button>
                <button
                  onClick={() => {
                    setBook(false);
                    onAtlas();
                  }}
                >
                  <Footprints color="#158869" />
                  <span>
                    {t('Expediciones', 'Espedizioak', 'Expeditions')}
                    <small>
                      {t('Atlas de las seis huellas', 'Sei aztarnen atlasa', 'Atlas of six trails')}
                    </small>
                  </span>
                  {Math.floor(p.atlas.results.length / 2)}/6
                  <ChevronRight />
                </button>
                <button
                  onClick={() => {
                    setBook(false);
                    setGuide(true);
                  }}
                >
                  <Lantern lit />
                  <span>{festival}</span>
                  {lit}/7
                  <ChevronRight />
                </button>
                <button onClick={() => onEnter(true)}>
                  <Music2 color="#0c887d" />
                  <span>
                    {songName(lang)} · 3D
                    <small>{t('Aventura en la ciudad', 'Abentura hirian', 'City adventure')}</small>
                  </span>
                  {p.waterSong.results.length}/6 <ChevronRight />
                </button>
                {[1, 3, 5].map((n, i) => {
                  const r = p.waterSong.reviews[n];
                  if (!r) return null;
                  const Icon = [MessagesSquare, Calculator, Music2][i];
                  const title = [
                    t('Rutas en euskera', 'Ibilbideak euskaraz', 'Basque routes'),
                    t('Fracciones', 'Zatikiak', 'Fractions'),
                    t('Ecos musicales', 'Musika-oihartzunak', 'Musical echoes'),
                  ][i];
                  const help = (ok: boolean) =>
                    ok
                      ? t('Sin ayuda', 'Laguntzarik gabe', 'Unaided')
                      : t('Con apoyo', 'Laguntzarekin', 'With help');
                  return (
                    <button key={n} className="v-recall" onClick={() => setRecall({ n, variant: r.variant })}>
                      <Icon color="#0c887d" />
                      <span>
                        {title}
                        <small>
                          {r.independent === undefined
                            ? p.waterSong.results
                                .slice(n - 1, n + 1)
                                .map(help)
                                .join(' → ')
                            : t('Último repaso', 'Azken errepasoa', 'Last review') +
                              ' · ' +
                              help(r.independent)}
                        </small>
                      </span>
                      {day >= r.due
                        ? t('Repasar hoy', 'Gaur berrikusi', 'Review today')
                        : t('Practicar', 'Landu', 'Practise')}
                      <ChevronRight />
                    </button>
                  );
                })}
              </div>
              <h2>
                {done === subjects.length ? (
                  <>
                    <Award />
                    {t('Guardián del valle', 'Haraneko zaindaria', 'Valley keeper')}
                  </>
                ) : (
                  t('Las siete luces del valle', 'Haraneko zazpi argiak', 'Seven lights of the valley')
                )}
              </h2>
              <p>
                {t(
                  'Cada lugar con tres estrellas añade una gema al aro de Kimu en 3D.',
                  'Leku bakoitzeko hiru izarrek harribitxi bat gehitzen diote Kimuren uztaiari 3Dn.',
                  'Each place with three stars adds a gem to Kimu’s ring in 3D.',
                )}
              </p>
              <div className="v-list">
                {subjects.map((id) => {
                  const { Icon, color } = landmarks[id];
                  const records = trail(id)
                    .map((s) => journey.review[stopId(s)])
                    .filter(Boolean);
                  const due = trail(id)
                    .filter(
                      (s) => journey.cleared.includes(stopId(s)) && journey.review[stopId(s)]?.due <= day,
                    )
                    .sort((a, b) => journey.review[stopId(a)].due - journey.review[stopId(b)].due)[0];
                  return (
                    <button
                      key={id}
                      onClick={() => {
                        setBook(false);
                        onPlay(id, due?.level, true);
                      }}
                    >
                      <Icon color={color} />
                      <span>
                        {labels[id]}
                        <small>
                          {due
                            ? t('Repasar', 'Berrikusi', 'Review') +
                              ' · ' +
                              lesson(due, lang).title +
                              ' · ' +
                              (due.level + 1)
                            : records.length
                              ? t('Sin ayuda', 'Laguntzarik gabe', 'Unaided') +
                                ' · ' +
                                records.filter((r) => r.independent).length +
                                '/' +
                                records.length
                              : t('Por descubrir', 'Ezagutzeko', 'Undiscovered')}
                        </small>
                      </span>
                      <Star />
                      {lights(journey, id)}/3
                      <ChevronRight />
                    </button>
                  );
                })}
              </div>
            </section>
          </Sheet>
        )}
      </main>
      {recall && (
        <SongPanel
          lang={lang}
          n={recall.n}
          variant={recall.variant}
          song={p.waterSong}
          exit={() => setRecall(null)}
          celebrate={() => setRecall(null)}
          respond={(answer) => onProgress(recallSong(p, recall.n, recall.variant, answer, day))}
        />
      )}
    </>
  );
}

import { Account, bootSession, hasAsked, mustAsk, PlayerWindow, SessionWindow, type Session, useSave, useSession } from './Cloud';
import { Component, lazy, Suspense, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { cloudReady } from './cloud/config';
import { LabContext, type Selected } from './labs/Hub';
import { createRoot } from 'react-dom/client';
import { AudioManager } from './systems/AudioManager';
import { ProgressManager } from './systems/ProgressManager';
import type { WorldId } from './types/world';
import { arrive, type Assignment, type Island } from './voyage/progress';

import { ValleyMap } from './valley/Map';
import { translator } from './valley/puzzles';
import { prepareCity } from './world/ahead';
import type { Run } from './systems/Atlas';
import { AtlasBook } from './ui/AtlasBook';
import { applyPostalReward } from './postals/rewards';
import { HeroPicker } from './hero/HeroPicker';
import { chooseHero } from './systems/heroes';
import './index.css';
import './ui/phone.css';

const Voyage = lazy(() => import('./voyage/Voyage'));
const DailyBlitzModal = lazy(() =>
  import('./ui/DailyBlitzModal').then((m) => ({ default: m.DailyBlitzModal })),
);
const WorldPlay = lazy(() => import('./play/Studio').then((m) => ({ default: m.WorldPlay })));
const Lab = lazy(() => import('./labs/Lab'));
const City = lazy(() => import('./App'));
const PostalStudioModal = lazy(() =>
  import('./postals/PostalStudioModal').then((m) => ({ default: m.PostalStudioModal })),
);
const SharedPostalViewer = lazy(() => import('./postals/SharedPostalViewer'));

function hasSharedPostalUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash || '';
  if (hash.startsWith('#postal=') || hash.startsWith('#gabon=')) return true;
  return new URLSearchParams(window.location.search).has('card');
}

class CityBoundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Game({ session }: { session: Session | null }) {
  const [game, setGame] = useState(() => session?.game ?? ProgressManager.loadSync());
  const [voyage, island] = useState(false);
  const [task, assign] = useState<Assignment | null>(null);
  const [selected, select] = useState<Selected | null>(null);
  const [epoch, advance] = useState(0);
  const hub = {
    active: !!selected,
    open: (id: Selected['id'], l?: number, speech?: boolean) => {
      select({ id, l, speech });
      advance((n) => n + 1);
    },
  };
  const [destination, setDestination] = useState<WorldId | 'english' | 'french' | null>(null);
  const [city, setCity] = useState(false);
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [postalOpen, setPostalOpen] = useState(false);
  const [entry, setEntry] = useState<Run | null>(null);
  const [saving, setSaving] = useState(true);
  const [mission, setMission] = useState<'mission' | 'log' | null>(null);
  const [startStory, setStartStory] = useState(false);
  const [reviewLevel, setReviewLevel] = useState<number>();
  const [active, setActive] = useState<WorldId | 'daily' | null>(null);
  const [picking, setPicking] = useState(false);
  const { language, soundEnabled, masterVolume } = game.preferences;
  const t = translator(language);
  const account = useContext(Account),
    withCode = useMemo(() => ({ ...account, ask: () => setCoding(true) }), [account]);

  useEffect(() => {
    if (session) return;
    setSaving(ProgressManager.saveSync(game));
  }, [game, session]);
  useSave(session, game);
  const [coding, setCoding] = useState(false);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  useEffect(() => {
    // First the map, calmly.
    const n = setTimeout(() => void prepareCity(), 1200);
    return () => clearTimeout(n);
  }, []);
  useEffect(() => {
    AudioManager.setSettings(soundEnabled, masterVolume);
  }, [soundEnabled, masterVolume]);

  const status = (failed: boolean) => (
    <div className="v-loading" role="status">
      <strong>
        {failed
          ? t(
              'No se pudo abrir la ciudad 3D. Puedes seguir jugando en el mapa.',
              'Ezin izan da 3D hiria ireki. Mapan joka dezakezu.',
              'The 3D city could not load. You can still play on the map.',
            )
          : t('Preparando la ciudad…', 'Hiria prestatzen…', 'Preparing the city…')}
      </strong>
      <button
        onClick={() => {
          setCity(false);
          setEntry(null);
          setDestination(null);
        }}
      >
        {t('Volver al mapa', 'Itzuli mapara', 'Return to map')}
      </button>
    </div>
  );

  return (
    <Account.Provider value={withCode}>
    <LabContext.Provider value={hub}>
      {city ? (
        <CityBoundary fallback={status(true)}>
          <Suspense fallback={status(false)}>
            <City
              initialWorld={destination}
              initialRun={entry}
              gameState={game}
              setGameState={setGame}
              onPickHero={() => setPicking(true)}
              onMap={() => {
                setEntry(null);
                setDestination(null);
                setCity(false);
              }}
            />
          </Suspense>
        </CityBoundary>
      ) : (
        <>
          {atlasOpen && (
            <AtlasBook
              lang={language}
              atlas={game.pedagogical.atlas}
              close={() => setAtlasOpen(false)}
              equip={(equipped) =>
                setGame((g) => ({
                  ...g,
                  pedagogical: { ...g.pedagogical, atlas: { ...g.pedagogical.atlas, equipped } },
                }))
              }
              launch={(run) => {
                AudioManager.playDiscovery();
                setEntry(run);
                setAtlasOpen(false);
                setCity(true);
              }}
            />
          )}
          {voyage && (
            <Suspense fallback={<div className="v-loading">✦</div>}>
              <Voyage
                p={game.pedagogical}
                lang={language}
                update={(pedagogical) => setGame((g) => ({ ...g, pedagogical }))}
                send={(a) => {
                  assign(a);
                  hub.open(a.id, a.l, a.subject === 'english');
                }}
                close={() => island(false)}
                atlas={() => {
                  island(false);
                  setAtlasOpen(true);
                }}
                music={!!game.preferences.musicEnabled && soundEnabled}
                toggle={() =>
                  setGame((g) => ({
                    ...g,
                    preferences: {
                      ...g.preferences,
                      soundEnabled: true,
                      musicEnabled: !g.preferences.musicEnabled || !g.preferences.soundEnabled,
                    },
                  }))
                }
                visit={(id: Island) => {
                  island(false);
                  setDestination(id);
                  setCity(true);
                }}
              />
            </Suspense>
          )}
          <ValleyMap
            onPickHero={() => setPicking(true)}
            switchSlot={(n) => {
              const state = ProgressManager.switchSlot(n, game);
              if (state) {
                setGame(state);
                return true;
              }
              return false;
            }}
            onVoyage={() => {
              AudioManager.playDiscovery();
              island(true);
            }}
            onAtlas={() => setAtlasOpen(true)}
            state={game}
            onProgress={(pedagogical) => setGame((g) => ({ ...g, pedagogical }))}
            onPlay={(id, review, story = false, mode) => {
              setMission(mode ?? null);
              setStartStory(story);
              setReviewLevel(review);
              AudioManager.playUiClick();
              setActive(id);
            }}
            onAdventure={(grade) => {
              setGame((g) => ({
                ...g,
                // The first chapter starts in the square.
                narrative: g.pedagogical.aventura.chapter || g.pedagogical.aventura.step ? g.narrative : { ...g.narrative, scene: 'exterior', playerPosition: { x: 0, y: 0, z: 9.2 }, playerYaw: Math.PI },
                pedagogical: { ...g.pedagogical, aventura: { ...g.pedagogical.aventura, mode: 'story', grade } },
              }));
              AudioManager.playDiscovery();
              setCity(true);
            }}
            onEnter={(story) => {
              setGame((g) => ({ ...g, pedagogical: { ...g.pedagogical, aventura: { ...g.pedagogical.aventura, mode: 'free' } } }));
              if (story) {
                setGame((g) => ({
                  ...g,
                  narrative: {
                    ...g.narrative,
                    scene: 'exterior',
                    playerPosition: { x: 0, y: 0, z: 9.2 },
                    playerYaw: Math.PI,
                  },
                  pedagogical: {
                    ...g.pedagogical,
                    waterSong: {
                      ...g.pedagogical.waterSong,
                      tracking: g.pedagogical.waterSong.results.length < 6,
                    },
                  },
                }));
              }
              AudioManager.playDiscovery();
              setCity(true);
            }}
            onFrench={() => {
              AudioManager.playDiscovery();
              setDestination('french');
              setCity(true);
            }}
            onPrefs={(patch) => setGame((g) => ({ ...g, preferences: { ...g.preferences, ...patch } }))}
          />
          <Suspense fallback={<div className="v-loading">✦</div>}>
            {active && active !== 'daily' && (
              <WorldPlay
                startBeacon={!!mission}
                startReport={mission === 'log'}
                startStory={startStory}
                preferences={game.preferences}
                onPrefs={(patch) => setGame((g) => ({ ...g, preferences: { ...g.preferences, ...patch } }))}
                id={active}
                reviewLevel={reviewLevel}
                lang={language}
                progress={game.pedagogical}
                onUpdate={(pedagogical) => setGame((g) => ({ ...g, pedagogical }))}
                onClose={() => setActive(null)}
                onOpenPostalStudio={
                  active === 'arte'
                    ? () => {
                        setActive(null);
                        setPostalOpen(true);
                      }
                    : undefined
                }
                onVisit={(world) => {
                  AudioManager.playDiscovery();
                  setDestination(world);
                  setActive(null);
                  setCity(true);
                }}
              />
            )}
            {active === 'daily' && (
              <DailyBlitzModal
                progress={game.pedagogical}
                language={language}
                onClose={() => setActive(null)}
                onUpdate={(pedagogical) => setGame((g) => ({ ...g, pedagogical }))}
              />
            )}
            {postalOpen && (
              <PostalStudioModal
                language={language}
                onChangeLanguage={(lang) =>
                  setGame((g) => ({ ...g, preferences: { ...g.preferences, language: lang } }))
                }
                onPostalSaved={() => {
                  AudioManager.playSuccess();
                  setGame((g) => applyPostalReward(g, 'save').nextState);
                }}
                onPostalExported={({ format }) => {
                  AudioManager.playSuccess();
                  setGame((g) => applyPostalReward(g, 'export', format).nextState);
                }}
                onClose={() => setPostalOpen(false)}
              />
            )}
          </Suspense>
        </>
      )}
      {selected && (
        <Suspense
          fallback={
            <div className="v-loading" role="status">
              ✦
            </div>
          }
        >
          <Lab
            key={epoch}
            p={game.pedagogical}
            lang={language}
            update={(pedagogical) => setGame((g) => ({ ...g, pedagogical }))}
            selection={selected}
            open={hub.open}
            close={() => {
              select(null);
              assign(null);
            }}
            earn={
              task
                ? (next, fallback) => setGame((g) => ({ ...g, pedagogical: arrive(next, task, fallback) }))
                : undefined
            }
            complete={
              task
                ? (next, fallback) => {
                    setGame((g) => ({ ...g, pedagogical: arrive(next, task, fallback) }));
                    select(null);
                    assign(null);
                  }
                : undefined
            }
            visit={
              city
                ? undefined
                : (world) => {
                    select(null);
                    setActive(null);
                    setDestination(world);
                    setCity(true);
                  }
            }
          />
        </Suspense>
      )}
      {(picking || !game.narrative.heroId) && !session?.blank && (
        <HeroPicker
          lang={language}
          heroId={game.narrative.heroId}
          playerName={game.narrative.playerName}
          onLanguage={(next) => setGame((g) => ({ ...g, preferences: { ...g.preferences, language: next } }))}
          onConfirm={(id, name) => {
            setGame((g) => chooseHero(g, id, name));
            setPicking(false);
          }}
          onClose={game.narrative.heroId ? () => setPicking(false) : undefined}
          onCode={session || !cloudReady() ? undefined : () => setCoding(true)}
        />
      )}
      <SessionWindow session={session} lang={language} />
      {coding && <PlayerWindow lang={language} here={game} close={() => setCoding(false)} character={() => setPicking(true)} onSession={account.change} />}
      {!saving && (
        <div role="alert" className="v-save">
          {t(
            'No se puede guardar en este navegador.',
            'Ezin da nabigatzaile honetan gorde.',
            'This browser cannot save progress.',
          )}
        </div>
      )}
    </LabContext.Provider>
    </Account.Provider>
  );
}

function Root() {
  const [sharedPostal, setSharedPostal] = useState(hasSharedPostalUrl);
  const [session, setSession] = useState<Session | null>(() => (mustAsk() ? null : bootSession()));
  const [asking, setAsking] = useState(mustAsk);
  useSession(session);
  const [waiting, setWaiting] = useState(!!session);
  // With a code the browser's own games are left alone.
  ProgressManager.cloud = !!session;
  // Another device may have gone further: it is asked before anything is shown, but never for long.
  useEffect(() => {
    if (!waiting) return;
    const n = setTimeout(() => setWaiting(false), 3500);
    void session?.check().finally(() => setWaiting(false));
    return () => clearTimeout(n);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const account = useMemo(() => ({ session, change: (s: Session | null) => (hasAsked(), setSession(s)), ask: () => {} }), [session]);

  useEffect(() => {
    const sync = () => setSharedPostal(hasSharedPostalUrl());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  if (sharedPostal) {
    return (
      <Suspense fallback={<div className="v-loading" role="status">✦</div>}>
        <SharedPostalViewer />
      </Suspense>
    );
  }

  if (asking)
    return (
      <Account.Provider value={account}>
        <div className="gw-door">
          <PlayerWindow
            lang={bootLanguage()}
            onSession={(s) => {
              hasAsked();
              setSession(s);
              setAsking(false);
            }}
          />
        </div>
      </Account.Provider>
    );
  if (waiting) return <div className="v-loading" role="status">✦</div>;
  return (
    <Account.Provider value={account}>
      <Game key={session ? `${session.who.id}:${session.epoch}` : 'local'} session={session} />
    </Account.Provider>
  );
}
/** Whoever played last chose it. */
const bootLanguage = () => bootSession()?.game.preferences.language ?? ProgressManager.loadSync().preferences.language;
createRoot(document.getElementById('root')!).render(<Root />);

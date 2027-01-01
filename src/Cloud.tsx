import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Cloud as CloudIcon, CloudOff, Coins, KeyRound, LogOut, Star, UserPlus, X } from 'lucide-react';
import { ProgressManager, createInitialGameState } from './systems/ProgressManager';
import { translator } from './valley/puzzles';
import { HeroFace } from './hero/HeroFace';
import { CodeError, Session, device, local, type Game, type Known } from './cloud/session';
import { cloudReady } from './cloud/config';
import './cloud/cloud.css';

export { Session, isPositionOnlyChange } from './cloud/session';
type T = ReturnType<typeof translator>;

export const Account = createContext<{
  session: Session | null;
  change: (s: Session | null) => void;
  /** Opens the screen where the code is typed. */
  ask: () => void;
}>({ session: null, change: () => {}, ask: () => {} });
const none = () => () => {};
export function useSession(s: Session | null) {
  return useSyncExternalStore(s?.subscribe ?? none, s?.snapshot ?? (() => ''));
}

/** Sends the game as it changes, and looks for news when the player comes back to the screen. */
export function useSave(s: Session | null, game: Game) {
  useEffect(() => {
    s?.enqueue(game);
  }, [s, game]);
  useEffect(() => {
    if (!s) return;
    let left = 0;
    const online = () => void (s.status === 'offline' && s.check());
    const seen = () => {
      if (document.visibilityState === 'hidden') {
        left = Date.now();
        void s.flush(true);
      } else if (Date.now() - left > 15000) void s.check();
    };
    window.addEventListener('online', online);
    document.addEventListener('visibilitychange', seen);
    return () => {
      window.removeEventListener('online', online);
      document.removeEventListener('visibilitychange', seen);
    };
  }, [s]);
}

function Window({ children, close, label, lang }: { children: ReactNode; close?: () => void; label: string; lang: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={ref} className="gw-code" aria-label={label} lang={lang} onKeyDown={(e) => e.stopPropagation()} onCancel={(e) => { e.preventDefault(); close?.(); }} /* Browsers close it at the second Escape, whatever one says. */ onClose={() => { if (!close && ref.current?.isConnected && !ref.current.open) ref.current.showModal(); }}>
      {children}
    </dialog>
  );
}

const when = (iso: string | null, lang: string) => (iso ? new Date(iso).toLocaleString(lang, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '');
function GameCard({ game, title, note, onPick, testid }: { game: Game; title: string; note?: string; onPick: () => void; testid: string }) {
  return (
    <button type="button" className="gw-game" onClick={onPick} data-testid={testid}>
      <span className="gw-face"><HeroFace avatar={game.narrative.avatar} /></span>
      <span className="gw-what">
        <b>{title}</b>
        {game.narrative.playerName && <span>{game.narrative.playerName}</span>}
        <span className="gw-sums">
          <Star size={17} aria-hidden /> {game.pedagogical.totalPoints} XP <Coins size={17} aria-hidden /> {game.pedagogical.coins}
        </span>
        {note && <small>{note}</small>}
      </span>
    </button>
  );
}

const nap = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Who is playing: the ones of this device, one tap away, and the code for whoever is new here. */
export function PlayerWindow({ lang, here, close, character, onSession }: { lang: Game['preferences']['language']; /** The game that is open now. Nobody yet when the day begins. */ here?: Game; close?: () => void; /** Same player, another character or name. */ character?: () => void; onSession: (s: Session) => void }) {
  const { session } = useContext(Account);
  const t = translator(lang);
  const known = device.read().list.filter((k) => k.id !== session?.who.id);
  const [typing, type] = useState(!known.length),
    [code, setCode] = useState(''),
    [busy, lock] = useState(''),
    [msg, say] = useState('');
  const swap = async (s: Session) => {
    // What the last one did is sent first; if there is no connection it waits on the device.
    if (session) {
      await Promise.race([session.flush(), nap(2500)]);
      session.end();
    }
    onSession(s);
    close?.();
  };
  const back = async (k: Known) => {
    if (busy) return;
    lock(k.id);
    device.activate(k.id);
    const s = new Session(k);
    await Promise.race([s.check(), nap(3000)]);
    await swap(s);
  };
  const enter = async () => {
    if (busy || !code.trim()) return;
    lock('code');
    say('');
    try {
      await swap(await Session.enter(code));
    } catch (e) {
      const why = e instanceof CodeError ? e.why : 'offline';
      say(
        {
          code: t('Ese código no existe. Míralo otra vez: son una palabra y cuatro números.', 'Kode hori ez dago. Begiratu berriro: hitz bat eta lau zenbaki dira.', 'That code does not exist. Look again: it is one word and four numbers.'),
          wait: t('Demasiados intentos. Espera un cuarto de hora y prueba otra vez. Si sigue igual, prueba mañana.', 'Saiakera gehiegi. Itxaron ordu laurden bat eta saiatu berriro. Berdin jarraitzen badu, saiatu bihar.', 'Too many tries. Wait a quarter of an hour and try again. If it is still the same, try tomorrow.'),
          offline: t('No hay conexión. Comprueba internet y prueba otra vez.', 'Ez dago konexiorik. Egiaztatu internet eta saiatu berriro.', 'No connection. Check the internet and try again.'),
          version: t('Tu partida es de una versión más nueva del juego. Recarga la página.', 'Zure partida jokoaren bertsio berriago batekoa da. Birkargatu orria.', 'Your game is from a newer version. Reload the page.'),
        }[why],
      );
      lock('');
    }
  };
  const title = t('¿Quién juega?', 'Nork jokatuko du?', 'Who is playing?');
  return (
    <Window label={title} lang={lang} close={close}>
      <form className="gw-sheet gw-who" data-testid="players" aria-busy={!!busy} onSubmit={(e) => { e.preventDefault(); void enter(); }}>
        {close && <button type="button" className="gw-x" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close}><X /></button>}
        <h2>{title}</h2>
        {here?.narrative.heroId && (
          <div className="gw-now">
            <span className="gw-face"><HeroFace avatar={here.narrative.avatar} /></span>
            <span className="gw-what">
              <b>{here.narrative.playerName}</b>
              <small>{t('Jugando ahora', 'Orain jokatzen', 'Playing now')}</small>
            </span>
            {character && <button type="button" onClick={() => { close?.(); character(); }} data-testid="player-character">{t('Cambiar mi personaje', 'Aldatu nire pertsonaia', 'Change my character')}</button>}
          </div>
        )}
        {known.length > 0 && (
          <div className="gw-players">
            {known.map((k) => {
              const g = device.gameOf(k);
              return (
                <button type="button" key={k.id} disabled={!!busy} className={busy === k.id ? 'on' : ''} onClick={() => void back(k)} data-testid="player">
                  <span className="gw-face">{g ? <HeroFace avatar={g.narrative.avatar} /> : <UserPlus />}</span>
                  <b>{device.nameOf(k)}</b>
                  <small>{busy === k.id ? t('Abriendo…', 'Irekitzen…', 'Opening…') : `${g?.pedagogical.totalPoints ?? 0} XP`}</small>
                </button>
              );
            })}
          </div>
        )}
        {typing ? (
          <div className="gw-type">
            <label htmlFor="gw-code-input">{t('Escribe tu código', 'Idatzi zure kodea', 'Type your code')}</label>
            <input id="gw-code-input" value={code} onChange={(e) => setCode(e.target.value)} placeholder={t('palabra 1234', 'hitza 1234', 'word 1234')} autoFocus={known.length > 0} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false} maxLength={60} enterKeyHint="go" data-testid="code-input" />
            <p role="alert" className="gw-msg">{msg}</p>
            <button className="gw-go" disabled={!!busy || !code.trim()} data-testid="code-go">{busy === 'code' ? t('Buscando tu partida…', 'Zure partida bilatzen…', 'Finding your game…') : t('Entrar', 'Sartu', 'Go in')}</button>
          </div>
        ) : (
          <button type="button" className="gw-plain" onClick={() => type(true)} data-testid="player-other"><KeyRound aria-hidden /> {t('Soy otro: tengo un código', 'Beste bat naiz: kodea daukat', 'I am somebody else: I have a code')}</button>
        )}
      </form>
    </Window>
  );
}

/** What only the player can decide: where a new code begins, and which of two games goes on. */
export function SessionWindow({ session, lang }: { session: Session | null; lang: Game['preferences']['language'] }) {
  useSession(session);
  const { ask, change } = useContext(Account);
  const t = translator(lang);
  if (!session) return null;
  if (session.blank) {
    const here = ProgressManager.loadLocal(),
      slot = ProgressManager.currentSlot();
    const fresh = () => {
      const g = createInitialGameState();
      g.preferences.language = lang;
      session.begin(g);
    };
    if (!local.free(slot, here, session.who.id)) return <Begin run={fresh} />;
    return (
      <Window label={t('Tu partida', 'Zure partida', 'Your game')} lang={lang}>
        <div className="gw-sheet">
          <h2>{t('¡Código correcto!', 'Kodea zuzena da!', 'That is your code!')}</h2>
          <p>{t('En este dispositivo ya hay una partida. ¿Es la tuya?', 'Gailu honetan badago partida bat. Zurea da?', 'There is already a game on this device. Is it yours?')}</p>
          <GameCard testid="first-mine" game={here} title={t('Sí, seguir con esta', 'Bai, honekin jarraitu', 'Yes, go on with this one')} onPick={() => (local.claim(slot, here), session.begin(here))} />
          <button type="button" className="gw-plain" onClick={fresh} data-testid="first-new"><UserPlus /> {t('No, empezar una nueva', 'Ez, berri bat hasi', 'No, start a new one')}</button>
        </div>
      </Window>
    );
  }
  if (session.status === 'choose' && session.rival)
    return (
      <Window label={t('Elige partida', 'Aukeratu partida', 'Choose a game')} lang={lang}>
        <div className="gw-sheet">
          <h2>{t('Hay dos partidas tuyas', 'Zure bi partida daude', 'You have two games')}</h2>
          <p>{t('Has jugado en dos sitios sin conexión entre ellos. Elige con cuál sigues. La otra se guarda 30 días por si acaso.', 'Bi lekutan jokatu duzu, elkarren artean konexiorik gabe. Aukeratu zeinekin jarraitu. Bestea 30 egunez gordeko da, badaezpada.', 'You have played in two places that were not connected. Choose which one goes on. The other is kept for 30 days, just in case.')}</p>
          <GameCard testid="keep-mine" game={session.game} title={t('La de este dispositivo', 'Gailu honetakoa', 'The one on this device')} onPick={() => void session.choose(true)} />
          <GameCard testid="keep-theirs" game={session.rival.game} title={t('La del otro dispositivo', 'Beste gailukoa', 'The one on the other device')} note={when(session.rival.at, lang)} onPick={() => void session.choose(false)} />
        </div>
      </Window>
    );
  if (session.status === 'out')
    return (
      <div role="alert" className="gw-toast">
        <KeyRound size={20} aria-hidden />
        <span>{t('Tu código ha cambiado. Escribe el nuevo para seguir guardando.', 'Zure kodea aldatu da. Idatzi berria gordetzen jarraitzeko.', 'Your code has changed. Type the new one to keep saving.')}</span>
        <button type="button" onClick={ask}>{t('Escribir', 'Idatzi', 'Type it')}</button>
        <button type="button" onClick={() => { session.end(); device.activate(null); change(null); }}>{t('Ahora no', 'Orain ez', 'Not now')}</button>
      </div>
    );
  return null;
}
function Begin({ run }: { run: () => void }) {
  const once = useRef(false);
  useEffect(() => {
    if (!once.current) run();
    once.current = true;
  });
  return null;
}

const words = (t: T, status: Session['status']) =>
  ({
    saved: t('Todo guardado', 'Dena gordeta', 'Everything saved'),
    pending: t('Guardando…', 'Gordetzen…', 'Saving…'),
    offline: t('Sin conexión. Se guarda aquí y se enviará después.', 'Konexiorik gabe. Hemen gordetzen da eta gero bidaliko da.', 'No connection. It is saved here and will be sent later.'),
    choose: t('Elige con qué partida sigues', 'Aukeratu zein partidarekin jarraitu', 'Choose which game goes on'),
    out: t('Hay que escribir el código otra vez', 'Kodea berriro idatzi behar da', 'The code has to be typed again'),
    error: t('No se ha podido enviar. Recarga la página.', 'Ezin izan da bidali. Birkargatu orria.', 'It could not be sent. Reload the page.'),
  })[status];

/** Inside the notebook: whose game it is and whether it is safe. */
export function CloudPanel({ state }: { state: Game }) {
  const { session, change, ask } = useContext(Account);
  useSession(session);
  const t = translator(state.preferences.language);
  if (!cloudReady()) return null;
  if (!session)
    return (
      <div className="gw-panel">
        <CloudIcon aria-hidden />
        <p>{t('¿Tienes un código? Guarda tu partida y síguela en otro dispositivo.', 'Koderik baduzu? Gorde zure partida eta jarraitu beste gailu batean.', 'Do you have a code? Save your game and carry on with it on another device.')}</p>
        <button type="button" onClick={ask} data-testid="code-open">{t('Escribir mi código', 'Nire kodea idatzi', 'Type my code')}</button>
      </div>
    );
  return (
    <div className="gw-panel">
      {session.status === 'offline' ? <CloudOff aria-hidden /> : <CloudIcon aria-hidden />}
      <p role="status" data-testid="cloud-status">
        <b>{session.who.label}</b> {words(t, session.status)}
      </p>
      <button type="button" onClick={ask} data-testid="code-open">{t('Cambiar de jugador', 'Aldatu jokalaria', 'Change player')}</button>
      <button
        type="button"
        data-testid="code-leave"
        onClick={async () => {
          if (!confirm(t('¿Quitar esta partida de este dispositivo? Con tu código la recuperas cuando quieras.', 'Partida hau gailu honetatik kendu? Zure kodearekin nahi duzunean berreskuratuko duzu.', 'Remove this game from this device? Your code brings it back whenever you want.'))) return;
          if (!(await session.leave()) && !(confirm(t('Hay cosas sin enviar y se perderían. ¿Quitarla igualmente?', 'Bidali gabeko gauzak daude eta galdu egingo lirateke. Hala ere kendu?', 'Some things have not been sent and would be lost. Remove it anyway?')) && (await session.leave(true)))) return;
          change(null);
        }}
      >
        <LogOut size={18} aria-hidden /> {t('Salir de este dispositivo', 'Irten gailu honetatik', 'Leave this device')}
      </button>
    </div>
  );
}
const askedKey = 'gureworld_asked';
/** Several players share this device: the first thing to know each time is who has it in their hands. */
export const mustAsk = () => {
  if (!cloudReady() || device.read().list.length < 2) return false;
  try {
    return !window.sessionStorage.getItem(askedKey);
  } catch {
    return true;
  }
};
export const hasAsked = () => {
  try {
    window.sessionStorage.setItem(askedKey, '1');
  } catch {
    /* It will ask again next time. */
  }
};
export const bootSession = () => {
  if (!cloudReady()) return null;
  const { active, list } = device.read(),
    who = list.find((k) => k.id === active);
  return who ? new Session(who) : null;
};

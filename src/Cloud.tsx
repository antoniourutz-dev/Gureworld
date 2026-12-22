import { createContext, useContext, useState, useEffect, useSyncExternalStore } from 'react';
import { ProgressManager, createInitialGameState } from './systems/ProgressManager';
import { translator } from './valley/puzzles';
type Game = ReturnType<typeof createInitialGameState>;
const base = 'https://awdajwrzxceqazmaorxc.supabase.co';
const apikey = 'sb_publishable_USopGmel8SEMUckG1DoXTA_2-O0fQQk';
type Tokens = { access_token: string; refresh_token: string; expires_in: number };
async function request(path: string, body?: object, jwt?: string, method = body ? 'POST' : 'GET') {
  const r = await fetch(base + path, {
    method,
    signal: AbortSignal.timeout(15000),
    cache: 'no-store',
    headers: {
      apikey,
      'Content-Type': 'application/json',
      ...(jwt ? { Authorization: 'Bearer ' + jwt, Prefer: 'return=representation' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw Error(String(r.status));
  return r.status === 204 ? null : r.json();
}
const saves = '/rest/v1/gureworld_saves?select=state,revision';
export class Session {
  id = crypto.randomUUID();
  initial!: Game;
  revision = 0;
  status: 'saved' | 'pending' | 'error' | 'conflict' = 'saved';
  private expires: number;
  private latest?: Game;
  private busy = false;
  private listeners = new Set<() => void>();
  subscribe = (f: () => void) => {
    this.listeners.add(f);
    return () => {
      this.listeners.delete(f);
    };
  };
  snapshot = () => this.status;
  private report(status: Session['status']) {
    this.status = status;
    this.listeners.forEach((f) => f());
  }
  constructor(private token: Tokens) {
    this.expires = Date.now() + token.expires_in * 1000;
  }
  async open() {
    const [row] = await request(saves, undefined, this.token.access_token);
    if (row) {
      if (row.state.version !== createInitialGameState().version) throw Error('version');
      this.initial = ProgressManager.restore(JSON.stringify(row.state));
      this.revision = row.revision;
    }
    return !!row;
  }
  async logout() {
    await request('/auth/v1/logout?scope=local', {}, this.token.access_token).catch(() => {});
  }
  enqueue(game: Game) {
    if (game === this.initial && this.revision) return;
    this.latest = game;
    if (this.status !== 'conflict') void this.flush();
  }
  async flush() {
    if (this.busy || !this.latest || this.status === 'conflict') return;
    this.busy = true;
    this.report('pending');
    try {
      while (this.latest) {
        const game: Game = this.latest;
        if (Date.now() > this.expires - 60000) {
          this.token = await request('/auth/v1/token?grant_type=refresh_token', {
            refresh_token: this.token.refresh_token,
          });
          this.expires = Date.now() + this.token.expires_in * 1000;
        }
        const [row] = await request(
          saves + (this.revision ? '&revision=eq.' + this.revision : ''),
          { state: { ...game, updatedAt: new Date().toISOString() } },
          this.token.access_token,
          this.revision ? 'PATCH' : 'POST',
        );
        if (!row) {
          this.report('conflict');
          return;
        }
        this.revision = row.revision;
        if (this.latest === game) this.latest = undefined;
      }
      this.report('saved');
    } catch (e) {
      this.report(e instanceof Error && e.message === '409' ? 'conflict' : 'error');
    } finally {
      this.busy = false;
    }
  }
}
export const Account = createContext<{ session: Session | null; change: (s: Session | null) => void }>({
  session: null,
  change: () => {},
});
const idle = () => 'saved' as const;
const noop = () => () => {};
function useStatus(s: Session | null) {
  return useSyncExternalStore(s?.subscribe ?? noop, s?.snapshot ?? idle);
}
export function useSave(s: Session | null, game: Game) {
  const status = useStatus(s);
  const t = translator(game.preferences.language);
  useEffect(() => {
    s?.enqueue(game);
  }, [s, game]);
  useEffect(() => {
    if (!s) return;
    function warn(e: BeforeUnloadEvent) {
      if (s?.status !== 'saved') {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [s]);
  return status === 'error' || status === 'conflict' ? (
    <div
      role="alert"
      style={{
        position: 'fixed',
        bottom: 6,
        left: 8,
        zIndex: 9999,
        background: '#742c27',
        color: 'white',
        padding: 8,
        pointerEvents: 'none',
      }}
    >
      {t('Sin guardar · Abre el diario', 'Gorde gabe · Ireki egunkaria', 'Unsaved · Open journal')}
    </div>
  ) : null;
}
export function CloudPanel({ state }: { state: Game }) {
  const { session, change } = useContext(Account);
  const status = useStatus(session);
  const [busy, lock] = useState(false);
  const [msg, say] = useState('');
  const t = translator(state.preferences.language);
  async function login(form: HTMLFormElement, register: boolean) {
    if (!form.reportValidity() || busy) return;
    const data = new FormData(form);
    lock(true);
    say('');
    try {
      const alias = 'gw' + crypto.randomUUID().slice(0, 8);
      const token = await request('/auth/v1/' + (register ? 'signup' : 'token?grant_type=password'), {
        ...(register ? { data: { username: alias, display_name: alias, name: alias } } : {}),
        email: String(data.get('email')).trim(),
        password: data.get('password'),
      });
      form.reset();
      if (!token.access_token) {
        say(
          t(
            'Confirma tu correo y vuelve para entrar.',
            'Berretsi helbide elektronikoa eta itzuli.',
            'Confirm your email and return to sign in.',
          ),
        );
        return;
      }
      const s = new Session(token);
      const existing = await s.open();
      if (!form.isConnected) {
        void s.logout();
        return;
      }
      if (!existing) {
        s.initial = confirm(
          t(
            '¿Copiar esta partida a tu cuenta? Cancelar empieza una nueva.',
            'Partida hau kontura kopiatu? Utziz gero, berri bat hasiko da.',
            'Copy this save to your account? Cancel starts a new game.',
          ),
        )
          ? state
          : createInitialGameState();
      }
      ProgressManager.cloud = true;
      change(s);
    } catch {
      say(
        t(
          'No se pudo acceder. Comprueba tu conexión, correo y contraseña.',
          'Ezin izan da sartu. Egiaztatu konexioa, posta eta pasahitza.',
          'Access failed. Check connection, email and password.',
        ),
      );
    } finally {
      lock(false);
    }
  }
  return (
    <details className="vo-slots" open={!!session}>
      <summary>
        ☁ {t('Mi cuenta · Guardar en la nube', 'Nire kontua · Gorde hodeian', 'My account · Cloud save')}
      </summary>
      {session ? (
        <>
          <p role="status">
            {
              {
                saved: t('Partida sincronizada', 'Partida sinkronizatuta', 'Game synced'),
                pending: t('Guardando…', 'Gordetzen…', 'Saving…'),
                error: t('Error al guardar', 'Errorea gordetzean', 'Save failed'),
                conflict: t(
                  'Otro dispositivo guardó antes. Vuelve a entrar para recuperar esa versión.',
                  'Beste gailu batek gorde du. Sartu berriro bertsio hori irekitzeko.',
                  'Another device saved first. Sign in again to load that version.',
                ),
              }[status]
            }
          </p>
          {status === 'error' && (
            <button onClick={() => session.flush()}>{t('Reintentar', 'Saiatu berriro', 'Retry')}</button>
          )}
          <button
            disabled={status === 'pending'}
            onClick={() => {
              if (
                status !== 'saved' &&
                !confirm(
                  t(
                    '¿Descartar cambios sin guardar?',
                    'Gorde gabeko aldaketak baztertu?',
                    'Discard unsaved changes?',
                  ),
                )
              )
                return;
              void session.logout();
              ProgressManager.cloud = false;
              change(null);
            }}
          >
            {t('Cerrar sesión', 'Amaitu saioa', 'Sign out')}
          </button>
        </>
      ) : (
        <form
          style={{ display: 'grid', gap: 10 }}
          onSubmit={(e) => {
            e.preventDefault();
            void login(e.currentTarget, false);
          }}
        >
          <p>
            {t(
              'Usa tu cuenta de Lexikoa o pide ayuda a tu familia para crear una. La sesión termina al recargar.',
              'Erabili Lexikoako kontua edo eskatu laguntza familiari. Birkargatzean saioa amaituko da.',
              'Use your Lexikoa account or ask family to create one. Reloading signs you out.',
            )}
          </p>
          <label>
            {t('Correo', 'Posta elektronikoa', 'Email')}
            <input
              style={{ display: 'block', width: '100%', padding: 8 }}
              name="email"
              type="email"
              autoComplete="username"
              required
            />
          </label>
          <label>
            {t('Contraseña', 'Pasahitza', 'Password')}
            <input
              style={{ display: 'block', width: '100%', padding: 8 }}
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </label>
          <button disabled={busy}>{t('Entrar', 'Sartu', 'Sign in')}</button>
          <button type="button" disabled={busy} onClick={(e) => void login(e.currentTarget.form!, true)}>
            {t('Crear cuenta de Lexikoa', 'Sortu Lexikoako kontua', 'Create Lexikoa account')}
          </button>
          <span role="status">{msg}</span>
        </form>
      )}
    </details>
  );
}

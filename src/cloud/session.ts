import { ProgressManager, createInitialGameState } from '../systems/ProgressManager';
import { cloud } from './config';

export type Game = ReturnType<typeof createInitialGameState>;
/** A player who has already typed their code on this device. */
export interface Known {
  id: string;
  label: string;
  token: string;
}
/** What is waiting to be sent: nothing, only where the player stands, or something worth keeping. */
type Due = 0 | 1 | 2;
interface Copy {
  game: Game;
  revision: number;
  due: Due;
  /** Marks of the last games sent, to recognise one's own when the answer got lost on the way. */
  sent: string[];
}
interface Remote {
  revision: number;
  state?: unknown;
  saved_at?: string | null;
  error?: 'code' | 'wait' | 'token' | 'state' | 'newer';
}
export type Status = 'saved' | 'pending' | 'offline' | 'choose' | 'out' | 'error';
export class CodeError extends Error {
  constructor(public why: 'code' | 'wait' | 'offline' | 'version') {
    super(why);
  }
}

const listKey = 'gureworld_players',
  copyKey = (id: string) => 'gureworld_player_' + id;
function read<T>(key: string): T | null {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
/** The players of this device, and who was playing last. */
export const device = {
  read(): { active: string | null; list: Known[] } {
    const d = read<{ active: string | null; list: Known[] }>(listKey);
    const list = Array.isArray(d?.list) ? d.list.filter((k) => k && typeof k.id === 'string' && typeof k.token === 'string') : [];
    return { active: list.some((k) => k.id === d?.active) ? d!.active : null, list };
  },
  remember(k: Known) {
    const { list } = this.read();
    write(listKey, { active: k.id, list: [...list.filter((x) => x.id !== k.id), k] });
  },
  activate(id: string | null) {
    write(listKey, { ...this.read(), active: id });
  },
  forget(id: string) {
    const d = this.read();
    write(listKey, { active: d.active === id ? null : d.active, list: d.list.filter((x) => x.id !== id) });
    write(copyKey(id), null);
  },
  /** Name the player gave to their character, to tell the players of a device apart. */
  nameOf(k: Known) {
    return read<Copy>(copyKey(k.id))?.game?.narrative?.playerName || k.label;
  },
  gameOf(k: Known) {
    const g = read<Copy>(copyKey(k.id))?.game;
    return g?.narrative?.avatar && g.pedagogical ? g : null;
  },
};

const claimKey = 'gureworld_claimed';
/**
 * The game of this browser can only be offered once: when somebody has taken it with their code,
 * the next child of the house must not get a copy. It counts again if it was played further without a code.
 */
export const local = {
  claim(slot: number, game: Game) {
    write(claimKey, { ...read<Record<string, number>>(claimKey), [slot]: game.pedagogical.totalPoints });
  },
  free(slot: number, game: Game, me?: string) {
    if (!game.narrative.heroId) return false;
    const taken = read<Record<string, number>>(claimKey)?.[slot];
    if (taken !== undefined) return game.pedagogical.totalPoints > taken;
    const name = game.narrative.playerName;
    return !device.read().list.some((k) => k.id !== me && read<Copy>(copyKey(k.id))?.game?.narrative?.playerName === name);
  },
};

async function call(name: string, body: object, keepalive = false): Promise<Remote & Record<string, unknown>> {
  const text = JSON.stringify(body);
  const r = await fetch(`${cloud.base}/rest/v1/rpc/gureworld_${name}`, {
    method: 'POST',
    cache: 'no-store',
    // Browsers only let a page that is closing send small things.
    keepalive: keepalive && text.length < 60000,
    signal: AbortSignal.timeout(15000),
    headers: { apikey: cloud.key, 'Content-Type': 'application/json' },
    body: text,
  });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

export function isPositionOnlyChange(prev: Game | undefined, next: Game): boolean {
  if (!prev) return false;
  if (prev === next) return true;
  if (prev.pedagogical !== next.pedagogical || prev.preferences !== next.preferences) return false;
  if (prev.narrative === next.narrative) return true;
  const { playerPosition: _ap, playerYaw: _ay, heli: _ah, ...a } = prev.narrative;
  const { playerPosition: _bp, playerYaw: _by, heli: _bh, ...b } = next.narrative;
  return JSON.stringify(a) === JSON.stringify(b);
}
function restore(state: unknown): Game {
  const version = (state as { version?: unknown } | null)?.version,
    current = createInitialGameState().version;
  // A tab that has been open for days must not overwrite what a newer game saved.
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1 || version > current) throw new CodeError('version');
  return ProgressManager.restore(JSON.stringify(state));
}

const soon = 2500,
  later = 20000,
  retry = 30000;
/** The game of one player. Everything is kept on the device first and sent afterwards, so a lost connection loses nothing. */
export class Session {
  game: Game;
  revision = 0;
  status: Status = 'saved';
  /** The player has never saved anything anywhere. */
  blank = false;
  /** The other game, when two devices went on without knowing of each other. */
  rival: { game: Game; at: string | null } | null = null;
  /** Goes up when the game is replaced from outside. */
  epoch = 0;
  private rivalRevision = 0;
  private due: Due = 0;
  private sent: string[] = [];
  private timer?: ReturnType<typeof setTimeout>;
  private timerAt = Infinity;
  private busy = false;
  private ended = false;
  private listeners = new Set<() => void>();

  constructor(readonly who: Known) {
    const c = read<Copy>(copyKey(who.id));
    this.game = c?.game ? ProgressManager.restore(JSON.stringify(c.game)) : createInitialGameState();
    this.revision = c?.revision ?? 0;
    this.due = c?.due ?? 0;
    this.sent = c?.sent ?? [];
    this.blank = !c;
  }
  /** Opens the game of a code. Throws a CodeError that says what to tell the child. */
  static async enter(code: string): Promise<Session> {
    let r;
    try {
      r = await call('enter', { code });
    } catch {
      throw new CodeError('offline');
    }
    if (r.error === 'wait' || r.error) throw new CodeError(r.error === 'wait' ? 'wait' : 'code');
    const s = new Session({ id: String(r.player), label: String(r.label), token: String(r.token) });
    s.receive(r);
    device.remember(s.who);
    return s;
  }

  subscribe = (f: () => void) => {
    this.listeners.add(f);
    return () => void this.listeners.delete(f);
  };
  /** One value that changes whenever anything to show does. */
  snapshot = () => `${this.status}:${this.epoch}:${+this.blank}`;
  private report(status: Status) {
    this.status = status;
    this.listeners.forEach((f) => f());
  }
  private keep() {
    return write(copyKey(this.who.id), { game: this.game, revision: this.revision, due: this.due, sent: this.sent } satisfies Copy);
  }
  private take(game: Game, revision: number) {
    this.game = game;
    this.revision = revision;
    this.due = 0;
    this.rival = null;
    this.blank = false;
    this.epoch++;
    this.keep();
    this.report('saved');
  }
  /** Decides what to do with what the server has. */
  private receive(r: Remote) {
    if (r.error === 'token') return this.report('out');
    if (r.error && r.error !== 'newer') return this.report('error');
    if (!r.state) {
      // Nothing newer there, or nothing at all.
      if (!r.revision && !this.blank) {
        this.revision = 0;
        this.due = 2;
      }
      if (this.due) this.plan(0);
      else this.report('saved');
      return;
    }
    const stamp = (r.state as { mark?: string }).mark;
    if (stamp && this.sent.includes(stamp)) {
      // It is this very device's: the answer never arrived.
      this.revision = r.revision;
      if (this.due < 2 && this.sent[this.sent.length - 1] === stamp) this.due = 0;
      this.keep();
      if (this.due) this.plan(0);
      else this.report('saved');
      return;
    }
    const game = restore(r.state);
    if (this.due < 2 || this.blank) return this.take(game, r.revision);
    if (r.revision === this.revision) return this.plan(0);
    this.rival = { game, at: r.saved_at ?? null };
    this.rivalRevision = r.revision;
    this.report('choose');
  }
  /** Asks whether another device has gone further. */
  async check() {
    if (this.busy || this.ended || this.status === 'choose' || this.status === 'out') return;
    this.busy = true;
    try {
      const r = await call('pull', { token: this.who.token, known: this.revision });
      if (!this.ended) this.receive(r);
    } catch (e) {
      if (e instanceof CodeError) this.report('error');
      else if (!this.ended) {
        this.report('offline');
        this.plan(retry);
      }
    } finally {
      this.busy = false;
    }
  }
  /** The first game of a player: the one of this device, or a new one. */
  begin(game: Game) {
    this.take(game, this.revision);
    this.due = 2;
    this.keep();
    void this.flush();
  }
  enqueue(game: Game) {
    if (game === this.game || this.ended) return;
    const soft = isPositionOnlyChange(this.game, game);
    this.game = game;
    if (this.blank) return;
    this.due = Math.max(this.due, soft ? 1 : 2) as Due;
    this.keep();
    if (!['choose', 'out', 'error'].includes(this.status)) this.plan(this.due === 2 ? soon : later);
  }
  private plan(ms: number) {
    const at = Date.now() + ms;
    if (this.timer !== undefined && this.timerAt <= at) return;
    clearTimeout(this.timer);
    this.timerAt = at;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.timerAt = Infinity;
      void (this.due ? this.flush() : this.check());
    }, ms);
  }
  async flush(closing = false, aside = false) {
    if (this.busy && this.due && !this.ended) this.plan(soon);
    if (this.busy || this.ended || !this.due || this.status === 'choose' || this.status === 'out') return;
    clearTimeout(this.timer);
    this.timer = undefined;
    this.timerAt = Infinity;
    this.busy = true;
    const game = this.game,
      updatedAt = new Date().toISOString(),
      mark = Array.from(crypto.getRandomValues(new Uint32Array(3)), (n) => n.toString(36)).join('');
    this.sent = [...this.sent, mark].slice(-5);
    this.keep();
    if (this.status !== 'offline') this.report('pending');
    let next: Remote | null = null;
    try {
      next = await call('push', { token: this.who.token, known: this.revision, state: { ...game, updatedAt, mark }, aside }, closing);
    } catch {
      if (!this.ended) {
        this.report('offline');
        this.plan(retry);
      }
    } finally {
      this.busy = false;
    }
    if (!next || this.ended) return;
    if (next.error) {
      try {
        this.receive(next);
      } catch {
        this.report('error');
      }
      return;
    }
    this.revision = next.revision;
    if (this.game === game) this.due = 0;
    this.keep();
    this.report('saved');
    if (this.due) this.plan(soon);
  }
  /** Two devices went on separately. The one that is left aside stays on the server for thirty days. */
  async choose(mine: boolean) {
    const rival = this.rival;
    if (!rival) return;
    if (mine) {
      this.revision = this.rivalRevision;
      this.rival = null;
      this.due = 2;
      this.keep();
      this.report('pending');
      return this.flush(false, true);
    }
    const old = this.game;
    this.take(rival.game, this.rivalRevision);
    await call('lay_aside', { token: this.who.token, state: old }).catch(() => {});
  }
  /** Stops sending. What was waiting stays on the device for the next time. */
  end() {
    this.ended = true;
    clearTimeout(this.timer);
  }
  /** Leaves the device without a trace of this player. False if something could not be sent: then nothing is removed. */
  async leave(force = false) {
    if (this.due === 2) await this.flush();
    if (this.due === 2 && !force) return false;
    this.end();
    await call('leave', { token: this.who.token }).catch(() => {});
    device.forget(this.who.id);
    return true;
  }
}

import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ChevronsDown, Coins, Lock, Pause, Play, RotateCw, Ticket, Trophy, X } from 'lucide-react';
import { funOpen, funOpens, passed, tokensEach, type Grand } from '../grand/progress';
import { tx, type Text } from '../grand/logic/util';
import { funTitles } from '../grand/titles';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage, AvatarCustomization, FunId } from '../types/world';
import { translator } from '../valley/puzzles';
import { Blocks } from './blocks';
import { newInput, type Cue, type Game2D, type Input } from './engine';
import { Jumper } from './jumper';
import { Pilota } from './pilota';
import './fun.css';

const Rally = lazy(() => import('./Rally').then((m) => ({ default: m.Rally })));
export const funInfo: Record<FunId, { title: Text; how: Text; color: string }> = {
  blokeak: {
    title: funTitles.blokeak,
    how: tx('Encaja las piezas que caen y completa filas. Flechas para mover y girar, espacio para soltar.', 'Egokitu erortzen diren piezak eta osatu lerroak. Geziak mugitzeko eta biratzeko, zuriunea askatzeko.', 'Fit the falling pieces and complete rows. Arrows to move and turn, space to drop.'),
    color: '#b98cff',
  },
  zerura: {
    title: funTitles.zerura,
    how: tx('Salta de nube en nube y sube todo lo que puedas. Muévete con las flechas o arrastra el dedo.', 'Egin salto hodeiz hodei eta igo ahal duzun guztia. Mugitu geziekin edo hatza arrastatuz.', 'Hop from cloud to cloud as high as you can. Use the arrows or drag your finger.'),
    color: '#5db4ff',
  },
  pilota: {
    title: funTitles.pilota,
    how: tx('Devuelve la pelota y rompe todas las piedras del muro. Muévete con las flechas o arrastra el dedo.', 'Itzuli pilota eta apurtu hormako harri guztiak. Mugitu geziekin edo hatza arrastatuz.', 'Return the ball and break every stone in the wall. Use the arrows or drag your finger.'),
    color: '#5fd9a2',
  },
  rallya: {
    title: funTitles.rallya,
    how: tx('Tres vueltas contra cinco rivales. El coche acelera solo: gira con las flechas y derrapa con abajo.', 'Hiru itzuli bost aurkariren aurka. Autoak berez azeleratzen du: biratu geziekin eta irristatu beherako geziarekin.', 'Three laps against five rivals. The car speeds up by itself: steer with the arrows and slide with down.'),
    color: '#ff8f5a',
  },
};
const sounds: Record<Cue, () => void> = {
  move: () => AudioManager.playPianoNote(330, 0.25, 0.07, 'txalaparta'),
  turn: () => AudioManager.playPianoNote(440, 0.3, 0.08, 'txalaparta'),
  drop: () => AudioManager.playPianoNote(147, 0.7, 0.18, 'txalaparta'),
  line: () => AudioManager.playPianoNote(659, 0.8, 0.4, 'crystal'),
  big: () => AudioManager.playSuccess(),
  hit: () => AudioManager.playPianoNote(523, 0.45, 0.1, 'txalaparta'),
  coin: () => AudioManager.playPianoNote(988, 0.6, 0.25, 'crystal'),
  lose: () => AudioManager.playError(),
  spring: () => AudioManager.playBouncePad(),
  level: () => AudioManager.playDiscovery(),
};
const keys: Record<string, 'left' | 'right' | 'up' | 'down' | 'a'> = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'a' };

function Board({ make, input, paused, onEnd, onScore }: { make: () => Game2D; input: React.RefObject<Input>; paused: boolean; onEnd: (score: number) => void; onScore: (score: number, level: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game2D>(null);
  if (!game.current) game.current = make();
  const stop = useRef(paused);
  stop.current = paused;
  const cb = useRef({ onEnd, onScore });
  cb.current = { onEnd, onScore };
  useEffect(() => {
    const g = game.current!,
      c = ref.current!,
      x = c.getContext('2d')!;
    const k = Math.min(2, window.devicePixelRatio || 1) * 1.25;
    c.width = g.w * k;
    c.height = g.h * k;
    let id = 0,
      last = performance.now(),
      end = 0,
      seen = -1;
    const loop = (now: number) => {
      id = requestAnimationFrame(loop);
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      if (!stop.current) {
        g.update(dt, input.current);
        input.current.tap.clear();
        // One sound of each kind per frame is plenty.
        for (const q of new Set(g.cues)) sounds[q]();
        g.cues.length = 0;
        if (g.score !== seen) cb.current.onScore((seen = g.score), g.level);
        if (g.over && (end += dt) > 1.1) {
          cancelAnimationFrame(id);
          cb.current.onEnd(g.score);
        }
      }
      x.setTransform(k, 0, 0, k, 0, 0);
      g.draw(x, now / 1000);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
  const g = game.current!;
  const point = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    input.current.px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  };
  return <canvas ref={ref} className="fun-board" style={{ aspectRatio: `${g.w}/${g.h}` }} onPointerDown={point} onPointerMove={(e) => (e.buttons || e.pointerType === 'mouse') && point(e)} />;
}
/** The race needs WebGL. If it cannot start, the token comes back. */
class Safe extends Component<{ onFail: () => void; children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() {
    return { bad: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.bad ? null : this.props.children;
  }
}

export function FunArcade({ id, grand, lang, avatar, low, volume, touch, onPay, onRefund, onScore, onClose }: {
  id: FunId;
  grand: Grand;
  lang: AppLanguage;
  avatar: AvatarCustomization;
  low: boolean;
  volume: number;
  touch: boolean;
  onPay: () => boolean;
  onRefund: () => void;
  onScore: (score: number) => void;
  onClose: () => void;
}) {
  const t = translator(lang);
  const info = funInfo[id];
  const input = useRef<Input>(newInput());
  const [phase, setPhase] = useState<'door' | 'play' | 'end'>('door');
  const [round, setRound] = useState(0);
  const [paused, setPaused] = useState(false);
  const [live, setLive] = useState({ score: 0, level: 1 });
  const [last, setLast] = useState({ score: 0, line: '', record: false });
  const open = funOpen(grand, id),
    need = funOpens[id],
    have = passed(grand),
    best = grand.fun.best[id] ?? 0;
  const playing = phase === 'play' && !paused;
  const state = useRef({ playing, phase });
  state.current = { playing, phase };

  function play() {
    if (!onPay()) return;
    AudioManager.playDiscovery();
    input.current = Object.assign(input.current, newInput());
    setLive({ score: 0, level: 1 });
    setPaused(false);
    setRound((n) => n + 1);
    setPhase('play');
  }
  function end(score: number, line = '') {
    setLast({ score, line, record: score > best });
    onScore(score);
    if (score > best) AudioManager.playSuccess();
    setPhase('end');
  }
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (state.current.phase === 'play') setPaused((p) => !p);
        else onClose();
        return;
      }
      const k = keys[e.code];
      if (!k || !state.current.playing) return;
      e.preventDefault();
      if (!e.repeat) input.current.tap.add(k);
      if (k !== 'a') input.current[k] = true;
      input.current.px = null;
    };
    const up = (e: KeyboardEvent) => {
      const k = keys[e.code];
      if (k && k !== 'a') input.current[k] = false;
    };
    const blur = () => {
      Object.assign(input.current, newInput());
      if (state.current.playing) setPaused(true);
    };
    window.addEventListener('keydown', down, true);
    window.addEventListener('keyup', up, true);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down, true);
      window.removeEventListener('keyup', up, true);
      window.removeEventListener('blur', blur);
    };
  }, [onClose]);
  const pad = (k: 'left' | 'right' | 'up' | 'down' | 'a', label: string, icon: ReactNode) => (
    <button
      aria-label={label}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        input.current.tap.add(k);
        if (k !== 'a') input.current[k] = true;
        input.current.px = null;
      }}
      onPointerUp={() => k !== 'a' && (input.current[k] = false)}
      onPointerCancel={() => k !== 'a' && (input.current[k] = false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {icon}
    </button>
  );
  const tokens = (
    <p className="fun-tokens">
      <Ticket size={20} /> {grand.fun.tokens} {t(grand.fun.tokens === 1 ? 'ficha' : 'fichas', 'fitxa', grand.fun.tokens === 1 ? 'token' : 'tokens')}
    </p>
  );
  return (
    <div className="fun" data-capture-keyboard="true" data-testid="fun-arcade" style={{ '--c': info.color } as React.CSSProperties} role="dialog" aria-label={info.title[lang]}>
      {phase === 'play' && (
        <div className={'fun-stage ' + id}>
          {id === 'rallya' ? (
            <Safe
              onFail={() => {
                onRefund();
                setPhase('door');
              }}
            >
              <Suspense fallback={<p className="fun-load">{t('Preparando la carrera…', 'Lasterketa prestatzen…', 'Getting the race ready…')}</p>}>
                <Rally key={round} input={input} avatar={avatar} lang={lang} low={low} volume={volume} paused={paused} onEnd={end} />
              </Suspense>
            </Safe>
          ) : (
            <>
              <div className="fun-top">
                <b data-testid="fun-score">{live.score}</b>
                <span>
                  {t('Nivel', 'Maila', 'Level')} {live.level}
                </span>
              </div>
              <Board key={round} make={() => (id === 'blokeak' ? new Blocks() : id === 'zerura' ? new Jumper() : new Pilota())} input={input} paused={paused} onEnd={end} onScore={(score, level) => setLive({ score, level })} />
            </>
          )}
          {(touch || id === 'blokeak') && (
            <div className={'fun-pad' + (touch ? '' : ' mouse')}>
              {pad('left', t('Izquierda', 'Ezkerrera', 'Left'), <ArrowLeft size={30} />)}
              {id === 'blokeak' && pad('up', t('Girar', 'Biratu', 'Turn'), <RotateCw size={28} />)}
              {(id === 'blokeak' || id === 'rallya') && pad('down', id === 'rallya' ? t('Derrapar', 'Irristatu', 'Slide') : t('Bajar', 'Jaitsi', 'Down'), <ArrowDown size={30} />)}
              {id === 'blokeak' && pad('a', t('Soltar', 'Askatu', 'Drop'), <ChevronsDown size={30} />)}
              {pad('right', t('Derecha', 'Eskuinera', 'Right'), <ArrowRight size={30} />)}
            </div>
          )}
          <button className="fun-round" aria-label={t('Pausa', 'Pausa', 'Pause')} onClick={() => setPaused(true)}>
            <Pause size={22} />
          </button>
        </div>
      )}
      {(phase !== 'play' || paused) && (
        <section className="fun-card">
          <button className="fun-round close" aria-label={t('Salir', 'Irten', 'Exit')} onClick={onClose} data-testid="fun-close">
            <X size={22} />
          </button>
          {phase === 'play' ? (
            <>
              <h2>{t('En pausa', 'Pausan', 'Paused')}</h2>
              <p>{info.how[lang]}</p>
              <button className="fun-go" onClick={() => setPaused(false)}>
                <Play size={24} /> {t('Seguir', 'Jarraitu', 'Resume')}
              </button>
            </>
          ) : !open ? (
            <>
              <Lock size={42} />
              <h2>{info.title[lang]}</h2>
              <p>{t(`Esta máquina se abre al superar ${need} formaciones. Cada nivel de un gran juego cuenta como una.`, `Makina hau ${need} prestakuntza gaindituta irekitzen da. Joko handi bateko maila bakoitza bat da.`, `This machine opens once you pass ${need} trainings. Each level of a big game counts as one.`)}</p>
              <div className="fun-bar" role="img" aria-label={`${have}/${need}`}>
                <i style={{ width: (have / need) * 100 + '%' }} />
                <b>
                  {have}/{need}
                </b>
              </div>
              <button className="fun-go" onClick={onClose}>
                {t('Voy a por ellas', 'Banoa haien bila', 'Let’s earn them')}
              </button>
            </>
          ) : (
            <>
              {phase === 'end' ? (
                <>
                  <h2>{last.record ? t('¡Nuevo récord!', 'Errekor berria!', 'New record!') : t('¡Buena partida!', 'Partida ona!', 'Good game!')}</h2>
                  {last.line && <p>{last.line}</p>}
                  <strong data-testid="fun-final">{last.score}</strong>
                </>
              ) : (
                <>
                  <h2>{info.title[lang]}</h2>
                  <p>{info.how[lang]}</p>
                </>
              )}
              {best > 0 && (
                <p className="fun-tokens">
                  <Trophy size={20} /> {t('Récord', 'Errekorra', 'Best')}: {best}
                </p>
              )}
              {tokens}
              {grand.fun.tokens > 0 ? (
                <button className="fun-go" onClick={play} data-testid="fun-play">
                  <Coins size={24} /> {phase === 'end' ? t('Otra partida · 1 ficha', 'Beste partida bat · fitxa 1', 'Play again · 1 token') : t('Jugar · 1 ficha', 'Jolastu · fitxa 1', 'Play · 1 token')}
                </button>
              ) : (
                <>
                  <p>{t(`Te has quedado sin fichas. Supera cualquier nivel de un gran juego y ganarás ${tokensEach}.`, `Fitxarik gabe geratu zara. Gainditu joko handi bateko edozein maila eta ${tokensEach} irabaziko dituzu.`, `You are out of tokens. Pass any level of a big game and you will earn ${tokensEach}.`)}</p>
                  <button className="fun-go" onClick={onClose}>
                    {t('Voy a ganar fichas', 'Fitxak irabaztera noa', 'I’ll earn some')}
                  </button>
                </>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}

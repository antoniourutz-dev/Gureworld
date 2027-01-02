import { WorldCrest, worldOf } from '../ui/WorldCrest';
import { hush } from '../systems/sound';
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Languages, Lightbulb, Lock, Pause, Play, RotateCcw, Star, Volume2, X, Gift, Sparkles } from 'lucide-react';
import { AudioManager } from '../systems/AudioManager';
import type { AvatarCustomization, AppLanguage } from '../types/world';
import { MobileControls } from '../ui/MobileControls';
import { KimuButton } from '../kimu/KimuButton';
import { kimu, useKimu, useTopic } from '../kimu/store';
import { subjectLamp } from '../kimu/where';
import { translator } from '../valley/puzzles';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import './grand.css';
import { how, lens, levels } from './info';
import { levelOpen, starsOf, type Grand, type GrandId, type Level, type Result, funIds, funOpen, tripFrom, tripOpen } from './progress';
import { stage, stageY } from './stage';
import { clearView, hand, say, show, starsFor, useView } from './store';
import { funTitles, titles } from './titles';
import { earned, type Prize } from '../systems/wardrobe';

const Stars = ({ n, size = 20 }: { n: number; size?: number }) => (
  <span className="grand-stars" role="img" aria-label={n + '/3'}>
    {[1, 2, 3].map((i) => (
      <Star key={i} size={size} className={i <= n ? 'on' : ''} style={{ '--i': i } as React.CSSProperties} />
    ))}
  </span>
);

export function GrandPlay({ id, grand, lang, rt, touch, lock, leave, score, wear }: {
  id: GrandId;
  grand: Grand;
  lang: AppLanguage;
  rt: React.MutableRefObject<WorldRuntimeState>;
  touch: boolean;
  lock: (v: boolean) => void;
  leave: () => void;
  score: (r: Result) => { xp: number; coins: number; next: { grand: Grand } };
  wear: (patch: Partial<AvatarCustomization>) => void;
}) {
  const t = translator(lang);
  const v = useView();
  const [level, setLevel] = useState<Level>(() => (starsOf(grand, id).findIndex((s, i) => !s && levelOpen(grand, id, i as Level)) + 3) % 3 as Level);
  const [paused, setPaused] = useState(false);
  const [helped, setHelped] = useState(false);
  const [prize, setPrize] = useState<{ xp: number; coins: number; tokens: number; news: Prize[]; opens: string[] } | null>(null);
  const [worn, setWorn] = useState<string[]>([]);
  const misses = useRef(grand.misses[id] ?? []);
  const playing = !!v.play && !v.result;
  const { open: helping } = useKimu(),
    lamp = subjectLamp(id);
  // Kimu explains the rules and the idea behind them. The game waits meanwhile.
  useTopic({ lamp: lamp ?? undefined, level, goal: how[id], how: [], lead: null, more: [] }, [id, level]);
  useEffect(() => {
    if (helping) setPaused(true);
  }, [helping]);
  useEffect(() => {
    if (playing && v.errors > 1) kimu.nudge('stuck');
  }, [v.errors]);

  function start(l: Level) {
    AudioManager.playUiClick();
    setLevel(l);
    setPrize(null);
    setPaused(false);
    misses.current = grand.misses[id] ?? [];
    const r = rt.current;
    r.hoverboardActive = false;
    [r.cameraDistance, r.cameraPitch] = lens[id];
    show({ play: { id, level: l, key: performance.now(), misses: misses.current }, result: null, errors: 0, step: 0, note: null, row: [], act: null, clock: null, prompt: '', help: '', voice: null });
    // The game sets its own start point as it mounts.
    requestAnimationFrame(() => requestAnimationFrame(respawn));
  }
  function respawn() {
    rt.current.teleportQueue = { x: stage.spawn[0], y: stageY, z: stage.spawn[1], yaw: Math.PI };
  }
  useEffect(() => {
    const r = rt.current;
    [r.cameraDistance, r.cameraPitch] = [9.5, 0.2];
    // Face the camera, like an actor before the curtain.
    r.teleportQueue = { x: 0, y: stageY, z: 4, yaw: Math.PI };
    const turn = window.setTimeout(() => (r.playerYaw = 0.25), 250);
    return () => {
      clearTimeout(turn);
      clearView();
      hush();
    };
  }, []);
  useEffect(() => {
    hand.pause = () => setPaused((p) => playing && !p);
    return () => {
      hand.pause = null;
    };
  }, [playing]);
  useEffect(() => {
    lock(!playing || paused);
    return () => lock(false);
  }, [playing, paused, lock]);
  useEffect(() => setHelped(false), [v.prompt]);
  useEffect(() => {
    if (!v.result) return;
    const stars = starsFor(v.result.errors);
    const out = score({ id, level, stars, missed: v.result.missed, solved: v.result.solved }),
      now = out.next.grand;
    const fun = funIds.filter((f) => funOpen(now, f) && !funOpen(grand, f)).map((f) => t(`Nueva máquina en la recreativa: ${funTitles[f].es}`, `Makina berria arkadean: ${funTitles[f].eu}`, `New machine in the arcade: ${funTitles[f].en}`));
    const trips = (Object.keys(tripFrom) as (keyof typeof tripFrom)[]).filter((k) => tripOpen(now, k) && !tripOpen(grand, k)).map((k) => t(`Nuevo destino: ${titles[k].es}`, `Helmuga berria: ${titles[k].eu}`, `New destination: ${titles[k].en}`));
    setWorn([]);
    setPrize({ xp: out.xp, coins: out.coins, tokens: now.fun.tokens - grand.fun.tokens, news: earned(grand, now), opens: [...trips, ...fun] });
  }, [v.result]);

  const stars = v.result ? starsFor(v.result.errors) : 0;
  const best = starsOf(grand, id);
  const nextLevel = level < 2 ? ((level + 1) as Level) : null;
  return (
    <div className="grand" data-testid="grand-play">
      {playing && (
        <>
          <div className="grand-top">
            <button className="grand-round" aria-label={t('Pausa', 'Pausa', 'Pause')} onClick={() => setPaused(true)}>
              <Pause size={22} />
            </button>
            <div className="grand-ask">
              <div className="grand-steps" role="img" aria-label={`${v.step + 1}/${v.total}`}>
                {Array.from({ length: v.total }, (_, i) => (
                  <i key={i} className={i < v.step ? 'done' : i === v.step ? 'now' : ''} />
                ))}
              </div>
              <p lang={v.voice?.slice(0, 2)} data-testid="grand-prompt" aria-live="polite">
                {v.prompt}
              </p>
              {helped && v.help && <small>{v.help}</small>}
              {v.clock && <b key={v.clock.n} className={'grand-clock' + (paused ? ' off' : '')} style={{ animationDuration: v.clock.seconds + 's' }} />}
              {(v.voice || v.help) && (
                <div className="grand-tools">
                  {v.voice && (
                    <button
                      onClick={() => {
                        if (!say(v.prompt, v.voice!)) show({ note: { n: performance.now(), good: false, text: t('Este dispositivo no tiene esa voz. Lee la frase en alto tú.', 'Gailu honek ez du ahots hori. Irakurri zuk ozen.', 'This device does not have that voice. Read the sentence aloud yourself.') } });
                      }}
                    >
                      <Volume2 size={18} /> <span>{t('Escuchar', 'Entzun', 'Listen')}</span>
                    </button>
                  )}
                  {v.help && !helped && !(lang === 'eu' && id === 'bira') && (
                    <button onClick={() => setHelped(true)}>
                      <Languages size={18} /> <span>{t('Traducir', 'Itzuli', 'Translate')}</span>
                    </button>
                  )}
                </div>
              )}
              {v.row.length > 0 && (
                <div className={id.startsWith('jauzi_') ? 'grand-row hop-options' : 'grand-row'}>
                  {v.row.map((r, i) => (
                    <span key={i} className={(r.on ? 'on' : '') + (r.label ? '' : ' dot')} style={{ '--c': r.color } as React.CSSProperties}>
                      {r.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="grand-now">
              <Stars n={starsFor(v.errors)} size={19} />
              <KimuButton lang={lang} />
            </div>
          </div>
          {v.note && (
            <div key={v.note.n} className={'grand-note ' + (v.note.good ? 'good' : 'bad')} role="status">
              {v.note.good ? <Check size={22} /> : <Lightbulb size={22} />}
              <span>{v.note.text}</span>
            </div>
          )}
          {v.act && !touch && (
            <button className="grand-act" onClick={() => hand.act?.()}>
              {v.act} <kbd>E</kbd>
            </button>
          )}
          {touch && (
            <>
              {v.act && (
                <button className="grand-act touch" onClick={() => hand.act?.()}>
                  {v.act}
                </button>
              )}
              {!paused && <MobileControls language={lang} runtimeRef={rt} hasInteractable={false} onInteract={() => hand.act?.()} onEmote={() => (rt.current.emoteTimer = 1.6)} wave={id === 'english' || id === 'french'} />}
            </>
          )}
          {!touch && v.step === 0 && !v.act && (
            <div className="grand-keys">
              <kbd>W A S D</kbd> {t('moverse', 'mugitu', 'move')} <kbd>{t('Espacio', 'Zuriunea', 'Space')}</kbd> {t('saltar', 'salto egin', 'jump')}
              {(id === 'english' || id === 'french') && (
                <>
                  {' '}
                  <kbd>F</kbd> {t('saludar', 'agurtu', 'wave')}
                </>
              )}
            </div>
          )}
        </>
      )}
      {(!playing || paused) && (
        <div className={'grand-back' + (v.result || paused ? ' dim' : '')}>
          <section className="grand-card" role="dialog" aria-label={titles[id][lang]}>
            <button className="grand-round close" aria-label={t('Salir', 'Irten', 'Exit')} onClick={leave} data-testid="grand-leave">
              <X size={22} />
            </button>
            {paused && playing ? (
              <>
                <h2>{t('En pausa', 'Pausan', 'Paused')}</h2>
                <p>{how[id][lang]}</p>
                <button className="grand-go" onClick={() => setPaused(false)}>
                  <Play size={24} /> {t('Seguir jugando', 'Jarraitu jolasten', 'Keep playing')}
                </button>
                <button className="grand-soft" onClick={() => start(level)}>
                  <RotateCcw size={18} /> {t('Empezar de nuevo', 'Hasi berriro', 'Start again')}
                </button>
                <button className="grand-soft" onClick={leave}>
                  {t('Volver al mundo', 'Itzuli mundura', 'Back to the world')}
                </button>
              </>
            ) : v.result ? (
              <>
                <h2>{[, t('¡Lo has conseguido!', 'Lortu duzu!', 'You did it!'), t('¡Muy bien!', 'Oso ondo!', 'Very good!'), t('¡Espectacular!', 'Ikaragarria!', 'Spectacular!')][stars]}</h2>
                <div className="grand-big">
                  <Stars n={stars} size={54} />
                </div>
                {prize && (
                  <p className="grand-prize">
                    +{prize.xp} XP{prize.coins > 0 && ` · +${prize.coins} ${t('monedas', 'txanpon', 'coins')}`}
                    {prize.tokens > 0 && ` · +${prize.tokens} ${t('fichas de recreativa', 'arkade-fitxa', 'arcade tokens')}`}
                  </p>
                )}
                {prize?.opens.map((o) => (
                  <p className="grand-news" key={o}>
                    <Sparkles size={20} /> {o}
                  </p>
                ))}
                {prize?.news.map((n) => (
                  <button
                    key={n.id}
                    className="grand-news gift"
                    disabled={worn.includes(n.id)}
                    onClick={() => {
                      wear(n.wear);
                      setWorn((w) => [...w, n.id]);
                    }}
                  >
                    <Gift size={20} />
                    <span>
                      {t('Has ganado', 'Irabazi duzu', 'You earned')}: {n.name[lang]}
                      <small>{worn.includes(n.id) ? t('¡Puesto!', 'Jantzita!', 'You are wearing it!') : t('Pulsa para ponértelo', 'Sakatu janzteko', 'Press to put it on')}</small>
                    </span>
                  </button>
                ))}
                {v.result.reasons.length > 0 && (
                  <div className="grand-learn">
                    <b>{t('Para recordar', 'Gogoratzeko', 'To remember')}</b>
                    {v.result.reasons.map((r) => (
                      <span key={r}>{r}</span>
                    ))}
                  </div>
                )}
                {nextLevel !== null && levelOpen(grand, id, nextLevel) && (
                  <button className="grand-go" onClick={() => start(nextLevel)} data-testid="grand-next">
                    <span>
                      <small>{t('Siguiente nivel', 'Hurrengo maila', 'Next level')}</small>
                      {levels[id][nextLevel][lang]}
                    </span>
                    <ChevronRight size={24} />
                  </button>
                )}
                <button className="grand-soft" onClick={() => start(level)}>
                  <RotateCcw size={18} /> {t('Jugar otra vez', 'Jolastu berriro', 'Play again')}
                </button>
                <button className="grand-soft" onClick={leave}>
                  {t('Volver al mundo', 'Itzuli mundura', 'Back to the world')}
                </button>
              </>
            ) : (
              <>
                <div className="grand-identity">
                  <WorldCrest id={worldOf(id)} />
                  <h2>{titles[id][lang]}</h2>
                </div>
                <p>{how[id][lang]}</p>
                <div className="grand-levels">
                  {([0, 1, 2] as const).map((l) => {
                    const open = levelOpen(grand, id, l);
                    return (
                      <button key={l} disabled={!open} className={l === level ? 'now' : ''} onClick={() => start(l)} data-testid={'grand-level-' + l}>
                        <i>{open ? l + 1 : <Lock size={18} />}</i>
                        <span>{levels[id][l][lang]}</span>
                        <Stars n={best[l]} />
                      </button>
                    );
                  })}
                </div>
                {misses.current.length > 0 && <p className="grand-hint">{t('Empezarás repasando lo que más te costó la última vez.', 'Azken aldian gehien kostatu zitzaizuna errepasatzen hasiko zara.', 'You will start by practising what was hardest last time.')}</p>}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

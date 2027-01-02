import { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, DoorOpen, Languages, Lightbulb, Lock, Pause, Play, RotateCcw, Star, Volume2, X } from 'lucide-react';
import { clearView, hand, say, show, starsFor, useView } from '../grand/store';
import '../grand/grand.css';
import './gela.css';
import { KimuButton } from '../kimu/KimuButton';
import { kimu, useKimu, useTopic } from '../kimu/store';
import { subjectLamp } from '../kimu/where';
import { AudioManager } from '../systems/AudioManager';
import { hush } from '../systems/sound';
import type { AppLanguage } from '../types/world';
import { MobileControls } from '../ui/MobileControls';
import { translator } from '../valley/puzzles';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { houses, roomCount, roomNames, stages, type GelaId, type RoomNo } from './plan';
import { isOpen, passed, type GelakProgress } from './progress';
import { tellGelak } from './saved';
import { tellGela, useGela } from './store';
import { tx } from '../grand/logic/util';

const Stars = ({ n, size = 20 }: { n: number; size?: number }) => (
  <span className="grand-stars" role="img" aria-label={n + '/3'}>
    {[1, 2, 3].map((i) => (
      <Star key={i} size={size} className={i <= n ? 'on' : ''} style={{ '--i': i } as React.CSSProperties} />
    ))}
  </span>
);
const rules = tx('Resuelve lo que pide cada sala. Al terminar se abre la puerta y pasas a la siguiente, que es un poco más difícil.', 'Ebatzi gela bakoitzak eskatzen duena. Amaitzean atea irekiko da, eta hurrengo gelara igaroko zara, pixka bat zailagora.', 'Solve what each room asks. The door then opens and you go on to the next one, which is a little harder.');

export function GelaPlay({ id, gelak, lang, rt, touch, lock, leave, score }: {
  id: GelaId;
  gelak: GelakProgress;
  lang: AppLanguage;
  rt: React.RefObject<WorldRuntimeState>;
  touch: boolean;
  lock: (v: boolean) => void;
  leave: () => void;
  score: (room: RoomNo, stars: number, missed: string[], solved: string[]) => { xp: number; coins: number };
}) {
  const t = translator(lang),
    v = useView(),
    g = useGela(),
    done = passed(gelak, id),
    [paused, setPaused] = useState(false),
    [helped, setHelped] = useState(false),
    [prize, setPrize] = useState<{ xp: number; coins: number } | null>(null),
    helping = useKimu().open,
    playing = g.id === id && g.phase !== 'door' && g.phase !== 'end',
    house = houses[id];
  tellGelak(gelak);
  useTopic({ lamp: subjectLamp(id === 'french' || id === 'english' ? id : id) ?? undefined, level: Math.min(2, g.room >> 1), goal: rules, how: [], lead: null, more: [] }, [id, g.room]);
  useEffect(() => {
    tellGela({ id, room: Math.min(done, roomCount - 1) as RoomNo, phase: 'door', n: 0 });
    return () => {
      clearView();
      hush();
      tellGela({ id: null, phase: 'door' });
    };
  }, []);
  useEffect(() => {
    if (helping) setPaused(true);
  }, [helping]);
  useEffect(() => {
    if (playing && v.errors > 1) kimu.nudge('stuck');
  }, [v.errors]);
  useEffect(() => {
    hand.pause = () => setPaused((p) => playing && !p);
    return () => void (hand.pause = null);
  }, [playing]);
  useEffect(() => {
    lock(!playing || paused);
    return () => lock(false);
  }, [playing, paused, lock]);
  useEffect(() => setHelped(false), [v.prompt]);
  useEffect(() => {
    if (!v.result || g.phase !== 'play') return;
    setPrize(score(g.room, starsFor(v.result.errors), v.result.missed, v.result.solved));
    AudioManager.playSuccess();
    tellGela({ phase: g.room === roomCount - 1 ? 'end' : 'won' });
  }, [v.result]);
  const fresh = { result: null, errors: 0, step: 0, note: null, row: [], act: null, clock: null, prompt: '', help: '', voice: null };
  function start(room: RoomNo) {
    AudioManager.playUiClick();
    setPaused(false);
    setPrize(null);
    show(fresh);
    tellGela({ id, room, n: performance.now(), phase: 'play', misses: gelak.misses[id] ?? [] });
  }
  if (import.meta.env.DEV) (window as unknown as { __room: unknown }).__room = start;
  const again = (
    <button className="grand-soft" onClick={() => start(g.room)}>
      <RotateCcw size={18} /> {t('Empezar esta sala de nuevo', 'Hasi berriro gela hau', 'Start this room again')}
    </button>
  );
  const rooms = (
    <div className="gela-rooms">
      {stages.map((s, i) => {
        const open = isOpen(gelak, id, i);
        return (
          <button key={i} disabled={!open} className={i === Math.min(done, roomCount - 1) ? 'now' : ''} onClick={() => start(i as RoomNo)} data-testid={'gela-' + i}>
            <i>{open ? i + 1 : <Lock size={18} />}</i>
            <span>
              {roomNames[id][i][lang]}
              <small>{s[lang]}</small>
            </span>
            <Stars n={gelak.stars[id][i]} size={18} />
          </button>
        );
      })}
    </div>
  );
  return (
    <div className="grand gela" data-testid="gela-play">
      {playing && (
        <>
          <div className="grand-top">
            <button className="grand-round" aria-label={t('Pausa', 'Pausa', 'Pause')} onClick={() => setPaused(true)}>
              <Pause size={22} />
            </button>
            {g.phase === 'won' ? (
              <div className="grand-ask gela-won" data-testid="gela-won">
                <Stars n={starsFor(v.errors)} size={30} />
                <p>
                  <DoorOpen size={24} /> {t('¡La puerta está abierta! Crúzala.', 'Atea irekita dago! Zeharkatu.', 'The door is open! Go through.')}
                </p>
                {prize && (
                  <small>
                    +{prize.xp} XP{prize.coins > 0 && ` · +${prize.coins} ${t('monedas', 'txanpon', 'coins')}`}
                  </small>
                )}
              </div>
            ) : (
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
                {(v.voice || v.help) && (
                  <div className="grand-tools">
                    {v.voice && (
                      <button
                        onClick={() => {
                          if (!say(v.prompt.replace(/_+/g, ', '), v.voice!)) show({ note: { n: performance.now(), good: false, text: t('Este dispositivo no tiene esa voz. Lee la frase en alto tú.', 'Gailu honek ez du ahots hori. Irakurri zuk ozen.', 'This device does not have that voice. Read the sentence aloud yourself.') } });
                        }}
                      >
                        <Volume2 size={18} /> <span>{t('Escuchar', 'Entzun', 'Listen')}</span>
                      </button>
                    )}
                    {v.help && !helped && !(lang === 'eu' && id === 'bira') && !(lang === 'en' && id === 'english') && (
                      <button onClick={() => setHelped(true)}>
                        <Languages size={18} /> <span>{t('Traducir', 'Itzuli', 'Translate')}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
            <div className="grand-now">
              {g.phase === 'play' && <Stars n={starsFor(v.errors)} size={19} />}
              <KimuButton lang={lang} />
            </div>
          </div>
          {v.note && (
            <div key={v.note.n} className={'grand-note ' + (v.note.good ? 'good' : 'bad')} role="status">
              {v.note.good ? <Check size={22} /> : <Lightbulb size={22} />}
              <span>{v.note.text}</span>
            </div>
          )}
          {v.act && (
            <button className={'grand-act' + (touch ? ' touch' : '')} data-testid="gela-act" onClick={() => hand.act?.()}>
              {v.act} {!touch && <kbd>E</kbd>}
            </button>
          )}
          {touch && !paused && <MobileControls language={lang} runtimeRef={rt as never} hasInteractable={false} onInteract={() => hand.act?.()} onEmote={() => (rt.current!.emoteTimer = 1.6)} />}
          {!touch && v.step === 0 && !v.act && g.phase === 'play' && (
            <div className="grand-keys">
              <kbd>W A S D</kbd> {t('moverse', 'mugitu', 'move')}
            </div>
          )}
        </>
      )}
      {(!playing || paused) && (
        <div className={'grand-back' + (playing || g.phase === 'end' ? ' dim' : '')}>
          <section className="grand-card" role="dialog" aria-label={house.name[lang]}>
            <button className="grand-round close" aria-label={t('Salir', 'Irten', 'Exit')} onClick={leave} data-testid="gela-leave">
              <X size={22} />
            </button>
            {playing ? (
              <>
                <h2>{roomNames[id][g.room][lang]}</h2>
                <p>{stages[g.room][lang]}</p>
                <button className="grand-go" onClick={() => setPaused(false)}>
                  <Play size={24} /> {t('Seguir jugando', 'Jarraitu jolasten', 'Keep playing')}
                </button>
                {again}
                <button className="grand-soft" onClick={() => (setPaused(false), show(fresh), tellGela({ phase: 'door' }))}>
                  {t('Ver todas las salas', 'Ikusi gela guztiak', 'See all the rooms')}
                </button>
                <button className="grand-soft" onClick={leave}>
                  {t('Volver al mundo', 'Itzuli mundura', 'Back to the world')}
                </button>
              </>
            ) : g.phase === 'end' ? (
              <>
                <h2>{t('¡Has llegado al final!', 'Amaierara iritsi zara!', 'You have reached the end!')}</h2>
                <p>{t(`Has cruzado las seis salas de ${house.name.es}, de Primaria a Bachillerato.`, `${house.name.eu}: sei gelak zeharkatu dituzu, Lehen Hezkuntzatik Batxilergora.`, `You have crossed the six rooms of ${house.name.en}.`)}</p>
                <div className="grand-big">
                  <Stars n={starsFor(v.errors)} size={54} />
                </div>
                {prize && (
                  <p className="grand-prize">
                    +{prize.xp} XP{prize.coins > 0 && ` · +${prize.coins} ${t('monedas', 'txanpon', 'coins')}`}
                  </p>
                )}
                <button className="grand-go" onClick={leave} data-testid="gela-finish">
                  {t('Volver al mundo', 'Itzuli mundura', 'Back to the world')} <ChevronRight size={24} />
                </button>
                {again}
              </>
            ) : (
              <>
                <h2>{house.name[lang]}</h2>
                <p>{rules[lang]}</p>
                {rooms}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

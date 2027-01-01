import { hush } from '../systems/sound';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Lamp, Power, Shirt, Volume2, X } from 'lucide-react';
import { hand, say } from '../grand/store';
import { seeded } from '../grand/logic/util';
import { HeroFace } from '../hero/HeroFace';
import { voices } from '../saber/Panel';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage, AvatarCustomization, SavedGameState } from '../types/world';
import { Kimu } from '../valley/Map';
import { translator } from '../valley/puzzles';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { AskBox } from './AskBox';
import { after, chapterName, names, nextName, steps, teaser, type Who } from './chapter1';
import { askFor, ideas, lampNames, subjectOf, type LampId } from './lamps';
import { Mill, NextButton, ReelBox, Share, Wire } from './Machines';
import { looks, npcOf, shots } from './people';
import { advance, choose, dim, finish, isDim, lampCount, lampIds, learn, levelOf, revive, shining, today } from './progress';
import { tellStory } from './store';
import './aventura.css';

type P = SavedGameState['pedagogical'];
type Commit = <T extends { next: P }>(f: (p: P) => T) => T;
interface Props {
  p: P;
  name: string;
  lang: AppLanguage;
  rt: React.RefObject<WorldRuntimeState>;
  commit: Commit;
  close: () => void;
  wear: (patch: Partial<AvatarCustomization>) => void;
}
const Face = ({ who }: { who: Who }) => <span className="av-face">{who === 'kimu' ? <Kimu /> : <HeroFace avatar={looks[who] as AvatarCustomization} />}</span>;

/** Puts the camera and the pupil where they have to be, and leaves everything as it was. */
function useShot(rt: Props['rt'], key: string | null, who = '') {
  useEffect(() => {
    const s = key ? shots[key] : null,
      r = rt.current!;
    if (!s) return;
    if (s.you) r.teleportQueue = { x: s.you[0], y: 0.4, z: s.you[1], yaw: Math.atan2(s.see[0] - s.you[0], s.see[1] - s.you[1]) };
    r.only = who;
    r.shot = { x: s.see[0], y: s.y ?? 1.6, z: s.see[1], d: s.d, yaw: s.yaw, pitch: s.pitch ?? 0.12 };
  }, [key]);
  useEffect(
    () => () => {
      const r = rt.current!;
      r.shot = null;
      r.only = null;
      r.talking = null;
      r.cameraYaw = r.playerYaw + Math.PI;
      r.cameraSnapRequested = true;
    },
    [],
  );
}

/** One scene of the chapter: somebody speaks, the pupil does something, and one idea stays. */
export function StoryPlay({ p, name, lang, rt, commit, close, wear }: Props) {
  const t = translator(lang),
    a = p.aventura;
  const [at, setAt] = useState(() => Math.min(a.step, steps.length - 1));
  const step = steps[at];
  const [line, setLine] = useState(0);
  const [phase, setPhase] = useState<'talk' | 'do' | 'done' | 'end'>('talk');
  const [won, setWon] = useState<{ xp: number; coins: number } | null>(null);
  const [mute, setMute] = useState(false);
  const day = today();
  const level = step.idea ? levelOf(a, subjectOf(step.idea)) : 0;
  // The level is fixed when the machine starts, even if the answer moves it.
  const held = useRef(level);
  if (phase === 'talk') held.current = level;
  const word = useMemo(() => askFor('goiztiri', 0, () => 0.1), []);
  useShot(rt, phase === 'talk' || !shots[step.id + '_do'] ? step.id : step.id + '_do', npcOf[step.who]);
  useEffect(() => {
    hand.pause = close;
    const r = rt.current!;
    r.hoverboardActive = false;
    r.auto = null;
    AudioManager.playDiscovery();
    return () => void (hand.pause = null);
  }, []);
  useEffect(() => {
    const r = rt.current!;
    r.talking = phase === 'talk' ? npcOf[step.who] : null;
    if (step.who === 'kimu' && phase === 'talk') r.kimuCelebrateTimer = 0.6;
  }, [step, phase, line]);
  const words = phase === 'talk' ? step.lines[line] : null;

  function onward() {
    commit((q) => advance(q, at));
    const next = steps[at + 1],
      r = rt.current!.playerPos;
    if (!next || (next.at && Math.hypot(next.at[0] - r.x, next.at[1] - r.z) > 6)) return close();
    setAt(at + 1);
    setLine(0);
    setWon(null);
    setPhase('talk');
  }
  function said() {
    hush();
    AudioManager.playUiClick();
    if (line + 1 < step.lines.length) return setLine(line + 1);
    if (step.machine) return setPhase('do');
    onward();
  }
  function made(slips: number, choice?: string) {
    if (choice) commit((q) => choose(q, 'share', choice));
    const out = commit((q) => learn(q, step.idea!, slips, day));
    setWon({ xp: out.xp, coins: out.coins });
    setPhase('done');
    rt.current!.kimuCelebrateTimer = 1.6;
  }
  function flip() {
    const r = rt.current!;
    tellStory({ lit: true });
    AudioManager.playSuccess();
    [0, 4, 7, 12, 16, 19].forEach((n, i) => setTimeout(() => AudioManager.playPianoNote(261.63 * 2 ** (n / 12), 1.1, 0.4, 'crystal'), 160 + i * 190));
    r.kimuCelebrateTimer = 2.6;
    [[-3, 15], [3, 15], [15, 3], [15, -3], [3, -15], [-3, -15], [-15, -3], [-15, 3]].forEach(([x, z], i) => setTimeout(() => r.fxQueue.push({ x, y: 3.2, z, color: '#ffd561', kind: 'star' }), 200 + i * 170));
    setPhase('done');
  }
  function endChapter() {
    const out = commit((q) => finish({ ...q, aventura: { ...q.aventura, step: steps.length } }, 1));
    setWon({ xp: out.xp, coins: out.coins });
    AudioManager.playSuccess();
    rt.current!.kimuCelebrateTimer = 2.6;
    setPhase('end');
  }
  if (phase === 'end')
    return (
      <div className="saber" data-testid="story">
        <section className="saber-panel q-panel av-end" role="dialog" aria-label={chapterName[lang]} style={{ '--c': '#e8941a' } as React.CSSProperties}>
          <p className="av-kicker">{t('Capítulo 1 terminado', '1. kapitulua amaituta', 'Chapter 1 finished')}</p>
          <h2>{chapterName[lang]}</h2>
          <ul className="av-lamps">
            {ideas.map((id) => (
              <li key={id} className="on">
                <Lamp size={20} />
                {lampNames[id][lang]}
              </li>
            ))}
          </ul>
          <p className="q-lead">{t('Estas luces se irán apagando. Cuando vuelvas, las despertamos.', 'Argi hauek itzaltzen joango dira. Itzultzean, esnatuko ditugu.', 'These lights will slowly dim. When you come back, we will wake them.')}</p>
          {!!won?.xp && <p className="q-pay">+{won.xp} XP · +{won.coins} {t('monedas', 'txanpon', 'coins')} · {t('Farol del molinero', 'Errotariaren farola', 'The miller’s lantern')}</p>}
          <p className="av-tease">
            <b>{nextName[lang]}</b>
            {teaser[lang]}
          </p>
          <div className="av-two">
            <button className="q-care-like" onClick={() => (AudioManager.playUiClick(), wear({ hand: 'lantern' }), close())} data-testid="av-wear">
              <Shirt size={20} /> {t('Llevar el farol', 'Farola eraman', 'Carry the lantern')}
            </button>
            <NextButton lang={lang} go={close} />
          </div>
        </section>
      </div>
    );
  if (phase === 'talk')
    return (
      <div className="saber" data-testid="story">
        <section className="saber-talk av-talk" role="dialog" aria-label={names[step.who]}>
          <Face who={step.who} />
          <div>
            <h2>{names[step.who]}</h2>
            <p key={at + '.' + line} aria-live="polite">
              {at === 0 && line === 0 ? name + ': ' : ''}
              {words![lang]}
            </p>
            <div className="av-row">
              {!mute && (
                <button className="q-say" aria-label={t('Escuchar', 'Entzun', 'Listen')} onClick={() => setMute(!say(words![lang], voices[lang]))}>
                  <Volume2 size={20} />
                </button>
              )}
              <span className="av-beads" aria-hidden="true">{step.lines.length > 1 && step.lines.map((_, i) => <i key={i} className={i <= line ? 'on' : ''} />)}</span>
              <NextButton key={at + '.' + line} lang={lang} go={said} label={step.machine === 'lights' ? t('Voy', 'Banoa', 'Here I go') : undefined} />
            </div>
          </div>
          <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close} data-testid="saber-close">
            <X size={22} />
          </button>
        </section>
      </div>
    );
  const machine = { level: held.current, lang, done: made };
  const chosen = a.choices.share as 'oven' | 'school' | undefined;
  return (
    <div className="saber" data-testid="story">
      <section className={'saber-panel q-panel' + (phase === 'done' ? ' done' : '')} role="dialog" aria-label={step.goal[lang]} style={{ '--c': '#e8941a' } as React.CSSProperties}>
        <h2>{step.machine === 'lights' ? chapterName[lang] : step.machine === 'word' ? 'Goiztiri' : lampNames[step.idea!][lang]}</h2>
        <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close} data-testid="saber-close">
          <X size={22} />
        </button>
        {step.machine === 'wire' && <Wire {...machine} />}
        {step.machine === 'reel' && <ReelBox {...machine} />}
        {step.machine === 'mill' && <Mill {...machine} />}
        {step.machine === 'share' && <Share {...machine} />}
        {step.machine === 'word' && (
          <>
            <p className="av-plate" lang="eu">GOIZTIRI</p>
            <AskBox ask={word} lang={lang} done={(slips) => { const out = commit((q) => learn(q, 'goiztiri', slips, day)); setWon({ xp: out.xp, coins: out.coins }); }} next={endChapter} />
          </>
        )}
        {step.machine === 'lights' &&
          (phase === 'do' ? (
            <button className="av-switch" onClick={flip} data-testid="av-switch">
              <Power size={54} />
              {t('Encender', 'Piztu', 'Switch on')}
            </button>
          ) : (
            <>
              <p className="q-ask">{t('¡La plaza brilla otra vez!', 'Plaza berriro distiratsu!', 'The square shines again!')}</p>
              {chosen && <p className="q-lead">{after[chosen][lang]}</p>}
              <NextButton lang={lang} go={onward} />
            </>
          ))}
        {phase === 'done' && step.idea && (
          <>
            <div className="saber-note good">
              <Lamp size={26} />
              <span>{step.learnt![lang]}</span>
            </div>
            {!!won?.xp && <p className="q-pay av-pay">+{won.xp} XP · +{won.coins} {t('monedas', 'txanpon', 'coins')}</p>}
            <NextButton lang={lang} go={onward} />
          </>
        )}
      </section>
    </div>
  );
}

/** The lanterns of the fountain: what is about to be forgotten comes back here. */
export function LampPlay({ p, lang, rt, commit, close }: Props) {
  const t = translator(lang),
    a = p.aventura,
    day = today();
  const [list] = useState<LampId[]>(() => dim(a, day));
  const [at, setAt] = useState(0);
  const [round, setRound] = useState(0);
  const [won, setWon] = useState({ xp: 0, coins: 0 });
  const id = list[at];
  const ask = useMemo(() => (id ? askFor(id, levelOf(a, subjectOf(id)), seeded((Date.now() % 1e7) + at * 77 + 1)) : null), [id, round]);
  useShot(rt, 'lamps');
  useEffect(() => {
    hand.pause = close;
    rt.current!.hoverboardActive = false;
    rt.current!.auto = null;
    AudioManager.playKimuChirp();
    tellStory({ lanterns: list.length, back: 0 });
    return () => {
      hand.pause = null;
      tellStory({ back: 0 });
    };
  }, []);
  useEffect(() => tellStory({ back: at }), [at]);
  const owned = lampIds.filter((k) => a.lamps[k]);
  return (
    <div className="saber" data-testid="lamps">
      <section className="saber-panel q-panel" role="dialog" aria-label={t('Tus luces', 'Zure argiak', 'Your lights')} style={{ '--c': '#e8941a' } as React.CSSProperties}>
        <h2>{id ? lampNames[id][lang] : t('Tus luces', 'Zure argiak', 'Your lights')}</h2>
        <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close} data-testid="saber-close">
          <X size={22} />
        </button>
        {ask ? (
          <>
            <div className="q-dots">{list.map((k, i) => <i key={k} className={i < at ? 'done' : i === at ? 'now' : ''} />)}</div>
            <AskBox
              key={at + '.' + round}
              ask={ask}
              lang={lang}
              done={(slips) => {
                const out = commit((q) => revive(q, id, slips, day));
                setWon((w) => ({ xp: w.xp + out.xp, coins: w.coins + out.coins }));
                rt.current!.kimuCelebrateTimer = 1.2;
              }}
              next={() => {
                setAt(at + 1);
                setRound(round + 1);
              }}
            />
          </>
        ) : (
          <>
            {won.xp > 0 && (
              <div className="saber-note good">
                <Check size={24} />
                <span>{t('¡Todas despiertas! Volverán a necesitarte en unos días.', 'Denak esna! Egun batzuk barru berriro beharko zaituzte.', 'All awake! They will need you again in a few days.')}</span>
              </div>
            )}
            {won.xp > 0 && <p className="q-pay av-pay">+{won.xp} XP · +{won.coins} {t('monedas', 'txanpon', 'coins')}</p>}
            <p className="q-lead">
              {owned.length
                ? t(`Brillan ${shining(a, day)} de ${lampCount(a)}. Cada cosa que aprendes enciende otra.`, `${lampCount(a)}etik ${shining(a, day)} piztuta. Ikasten duzun gauza bakoitzak beste bat pizten du.`, `${shining(a, day)} of ${lampCount(a)} shine. Each thing you learn lights another.`)
                : t('Cada cosa que aprendes en el valle enciende aquí una luz.', 'Haranean ikasten duzun gauza bakoitzak argi bat pizten du hemen.', 'Each thing you learn in the valley lights a lantern here.')}
            </p>
            {owned.length > 0 && (
              <ul className="av-lamps">
                {owned.map((k) => {
                  const l = a.lamps[k]!,
                    off = isDim(l, day);
                  return (
                    <li key={k} className={off ? '' : 'on'}>
                      <Lamp size={20} />
                      {lampNames[k][lang]}
                      <small>{off ? t('hoy', 'gaur', 'today') : l.due - day === 1 ? t('mañana', 'bihar', 'tomorrow') : t(`${l.due - day} días`, `${l.due - day} egun`, `${l.due - day} days`)}</small>
                    </li>
                  );
                })}
              </ul>
            )}
            <NextButton lang={lang} go={close} label={t('Volver al valle', 'Itzuli haranera', 'Back to the valley')} />
          </>
        )}
      </section>
    </div>
  );
}

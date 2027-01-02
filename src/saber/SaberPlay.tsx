import { useEffect, useRef, useState } from 'react';
import { Hand, LogOut, X, Waypoints } from 'lucide-react';
import { hand } from '../grand/store';
import { stage, stageY } from '../grand/stage';
import { EggDial } from '../sky/SkyPlay';
import { isleLook } from '../sky/look';
import { isleNames } from '../sky/names';
import type { SkyId } from '../sky/plan';
import { bits, scales, solvedAt, type Sky } from '../sky/progress';
import { chapters, dragonName, egg } from '../sky/story';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import { MobileControls } from '../ui/MobileControls';
import type { PhoneItem } from '../ui/PhoneHud';
import { PlaceMenu } from '../ui/PlaceMenu';
import { translator } from '../valley/puzzles';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { guardianAt, halls, stands } from './halls';
import { Panel, type Out } from './Panel';
import './saber.css';
import { saber, setDial, tellSaber, useSaber } from './store';


function Talk({ id, sky, lang, close, decide }: { id: SkyId; sky: Sky; lang: AppLanguage; close: () => void; decide: (c: 0 | 1) => void }) {
  const t = translator(lang),
    c = chapters[id],
    old = sky.dragon.choices[id],
    great = halls[id][3],
    ready = bits(sky.exhibits[`${id}.${great.id}`]) >= 2;
  const [stepIn, setStepIn] = useState(false);
  const [done, setDone] = useState(false);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus(), [stepIn, done]);
  const n = scales(sky);
  return (
    <section className="saber-talk" role="dialog" aria-label={c.who[lang]} data-testid="saber-talk">
      <h2 style={{ color: isleLook[id].hue }}>{c.who[lang]}</h2>
      <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={close}>
        <X size={22} />
      </button>
      {old !== undefined ? (
        <>
          <p>{c.ways[old].then[lang]}</p>
          {done && (
            <div className="saber-won">
              <span style={{ background: '#17324b', borderRadius: '50%', padding: 7 }}>
                <EggDial sky={sky} size={52} />
              </span>
              <p>{n === 1 ? egg.hatch[lang] : n === 4 ? egg.grow[lang] : n === 8 ? egg.ready[lang] : t(`Una escama más para ${dragonName}: ${n} de 8.`, `Ezkata bat gehiago ${dragonName}rentzat: ${n}/8.`, `One more scale for ${dragonName}: ${n} of 8.`)}</p>
            </div>
          )}
          <button ref={first} className="saber-go" onClick={close} data-testid="saber-bye">{t('¡Hasta pronto!', 'Laster arte!', 'See you soon!')}</button>
        </>
      ) : !stepIn ? (
        <>
          <p>{c.hello[lang]}</p>
          {!ready && <p>{t(`Supera dos retos en «${great.name.es}» y te contaré un problema que no sé resolver.`, `Gainditu bi erronka «${great.name.eu}» makinan, eta konpontzen ez dakidan arazo bat kontatuko dizut.`, `Pass two challenges at “${great.name.en}” and I will tell you a problem I cannot solve.`)}</p>}
          <button ref={first} className="saber-go" onClick={() => (ready ? setStepIn(true) : close())} data-testid="saber-next">
            {ready ? t('¿Qué problema?', 'Zein arazo?', 'What problem?') : t('¡Voy!', 'Banoa!', 'On my way!')}
          </button>
        </>
      ) : (
        <>
          <p>{c.ask[lang]}</p>
          <div className="saber-ways">
            {([0, 1] as const).map((k) => (
              <button key={k} ref={k ? undefined : first} data-testid={'way-' + k} onClick={() => (AudioManager.playSuccess(), setDone(true), decide(k))}>
                {c.ways[k].label[lang]}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
export function SaberPlay({ id, sky, lang, rt, touch, lock, leave, solve, decide, items, away }: {
  id: SkyId;
  sky: Sky;
  lang: AppLanguage;
  rt: React.RefObject<WorldRuntimeState>;
  touch: boolean;
  lock: (v: boolean) => void;
  leave: () => void;
  solve: (key: string, goal: 0 | 1 | 2) => Out;
  decide: (choice: 0 | 1) => void;
  items: PhoneItem[];
  /** Another panel is over this one. */
  away: boolean;
}) {
  const t = translator(lang),
    v = useSaber();
  const [talk, setTalk] = useState(false);
  const n = solvedAt(sky, id);
  function open(m: number) {
    if (saber().id !== id) return;
    const s = stands[m],
      big = m === 3,
      r = rt.current,
      a = big ? 2.5 : 2.42;
    AudioManager.playDiscovery();
    // The player stands beside the machine, turned towards it.
    const x = s.x - Math.cos(a - Math.PI / 2) * (s.r + 1.5),
      z = s.z + Math.abs(Math.cos(a)) * (s.r + 1.1);
    r.teleportQueue = { x, y: stageY, z, yaw: Math.atan2(s.x - x, s.z - z) };
    stage.look = { x: s.x, y: stageY + (big ? 5 : 2.7), z: s.z, d: big ? 18.5 : 9.6, yaw: 0, pitch: big ? 0.16 : 0.2 };
    tellSaber({ open: m });
  }
  function close() {
    stage.look = null;
    const m = saber().open;
    if (m !== null) {
      const s = stands[m];
      rt.current.teleportQueue = { x: s.x, y: stageY, z: s.z + s.r + 2, yaw: Math.PI };
    }
    tellSaber({ open: null });
  }
  function speak() {
    const r = rt.current;
    AudioManager.playKimuChirp();
    // Side by side, so both faces are seen.
    r.teleportQueue = { x: guardianAt[0] - 1.9, y: stageY, z: guardianAt[1] + 0.9, yaw: 1.95 };
    stage.look = { x: guardianAt[0] - 0.95, y: stageY + 0.55, z: guardianAt[1] + 0.5, d: 5.2, yaw: 0.1, pitch: 0.1, centre: true };
    setTalk(true);
  }
  function hush() {
    stage.look = null;
    setTalk(false);
  }
  const busy = v.open !== null || talk;
  useEffect(() => {
    lock(busy);
    return () => lock(false);
  }, [busy, lock]);
  const machines: PhoneItem[] = busy ? [] : halls[id].map((machine, i) => ({
    id: 'machine-' + i,
    icon: <Waypoints />,
    label: machine.name[lang] + ' · ' + bits(sky.exhibits[id + '.' + machine.id]) + '/3',
    go: () => open(i),
  }));
  const act = v.near === 'guardian' ? speak : v.near === 'exit' ? leave : v.near !== null ? () => open(v.near as number) : null;
  useEffect(() => {
    hand.act = busy ? null : act;
    hand.pause = () => (saber().open !== null ? close() : talk ? hush() : leave());
    return () => void (hand.act = hand.pause = null);
  });
  const label = v.near === 'guardian' ? t('Hablar', 'Hitz egin', 'Talk') : v.near === 'exit' ? t('Volver al valle', 'Haranera itzuli', 'Back to the valley') : v.near !== null ? halls[id][v.near].name[lang] : '';
  return (
    <div className={'saber' + (away ? ' away' : '')} data-testid="saber">
      <div className="saber-top">
        <button className="saber-round" aria-label={t('Salir de la isla', 'Uhartetik irten', 'Leave the island')} onClick={leave} data-testid="saber-leave">
          <LogOut size={21} />
        </button>
        <PlaceMenu lang={lang} place={isleNames[id][lang]} items={[...machines, ...items, { id: 'leave', main: true, icon: <LogOut />, label: t('Volver al valle', 'Haranera itzuli', 'Back to the valley'), go: leave }]} />
        <div className="saber-name">
          {isleNames[id][lang]}
          <div className="saber-dots" role="img" aria-label={`${n}/12`}>
            {halls[id].flatMap((e) => [1, 2, 4].map((b) => <i key={e.id + b} className={(sky.exhibits[`${id}.${e.id}`] ?? 0) & b ? 'on' : ''} />))}
          </div>
        </div>
      </div>
      {touch && !busy && <MobileControls language={lang} runtimeRef={rt} hasInteractable={false} onInteract={() => hand.act?.()} onEmote={() => void (rt.current.emoteTimer = 1.6)} />}
      {!busy && act && (
        <button className={'saber-act' + (touch ? ' touch' : '')} onClick={act} data-testid="saber-act">
          {touch ? <Hand size={22} /> : <kbd>E</kbd>}
          {label}
        </button>
      )}
      {!busy && !act && n === 0 && <div className="saber-tip">{t('Acércate a una máquina o elígela en el menú.', 'Hurbildu makina batera edo aukeratu menuan.', 'Walk up to a machine or choose one from the menu.')}</div>}
      {v.open !== null && 
        <Panel
          key={v.open}
          subject={id}
          e={halls[id][v.open]}
          had={sky.exhibits[`${id}.${halls[id][v.open].id}`] ?? 0}
          v={v.dials[v.open]}
          hue={isleLook[id].hue}
          mute={id === 'doinu'}
          lang={lang}
          set={(i, x) => setDial(v.open!, i, x)}
          start={() => tellSaber({ runs: saber().runs.map((r, i) => (i === v.open ? r + 1 : r)) })}
          solve={(goal) => solve(`${id}.${halls[id][v.open!].id}`, goal)}
          close={close}
          wide={innerWidth > innerHeight}
        />
      }
      {talk && <Talk id={id} sky={sky} lang={lang} close={hush} decide={decide} />}
    </div>
  );
}

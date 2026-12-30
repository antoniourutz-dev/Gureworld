import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Footprints } from 'lucide-react';
import { useTexts } from './goal';
import type { AppLanguage, SavedGameState } from '../types/world';
import { translator } from '../valley/puzzles';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { chapterName, steps } from './chapter1';
import { route } from './walk';
import { tellStory } from './store';
import { tx } from '../grand/logic/util';
import { KimuButton } from '../kimu/KimuButton';
import { kimu, useTopic } from '../kimu/store';
import './aventura.css';

/** One line with what comes next, and one button that takes you there. */
export function StoryHud({ p, scene, lang, rt, hidden, phone, open, home }: {
  p: SavedGameState['pedagogical'];
  scene: string;
  lang: AppLanguage;
  rt: React.RefObject<WorldRuntimeState>;
  hidden: boolean;
  phone: boolean;
  open: (id: 'story' | 'lamps') => void;
  home: () => void;
}) {
  const show = (id: 'story' | 'lamps') => {
    opened.current = true;
    open(id);
  };
  const t = translator(lang),
    goal = useTexts(p, scene);
  const [far, setFar] = useState(0);
  const [going, setGoing] = useState(false);
  /** Closed on purpose here: it does not open again until the pupil walks away. */
  const shut = useRef(false),
    opened = useRef(false);
  const out = scene === 'exterior';
  useEffect(() => {
    tellStory({ target: out && !hidden && goal?.at ? goal.at : null });
    return () => tellStory({ target: null });
  }, [out, hidden, goal?.at?.[0], goal?.at?.[1]]);
  useEffect(() => {
    if (!hidden && opened.current) shut.current = true;
    if (!hidden) opened.current = false;
  }, [hidden]);
  useEffect(() => {
    shut.current = false;
  }, [goal?.key]);
  useEffect(() => {
    if (hidden || !goal) return;
    const id = setInterval(() => {
      const r = rt.current!;
      setGoing(!!r.auto);
      if (!out || !goal.at || r.scene !== 'exterior') return;
      const d = Math.hypot(goal.at[0] - r.playerPos.x, goal.at[1] - r.playerPos.z);
      setFar(Math.round(d));
      if (d > 5) shut.current = false;
      if (d < 2.4 && goal.open && !shut.current && r.playerPos.y < 6) show(goal.open);
    }, 160);
    return () => clearInterval(id);
  }, [hidden, goal?.key, out]);
  // The story begins by itself the first time.
  const begun = useRef(false);
  useEffect(() => {
    if (hidden || begun.current || goal?.key !== 'dark' || !out) return;
    const id = setTimeout(() => {
      begun.current = true;
      show('story');
    }, 1500);
    return () => clearTimeout(id);
  }, [hidden, goal?.key, out]);
  const lead = useRef(() => {});
  // Kimu knows the next step, and can take the pupil there.
  useTopic(hidden || !goal ? null : { goal: goal.text, lead: { label: !out ? tx('Volvemos al valle', 'Haranera itzuliko gara', 'Back to the valley') : goal.at ? tx('Llévame hasta allí', 'Eraman nazazu hara', 'Take me there') : tx('Vamos', 'Goazen', 'Let’s go'), go: () => lead.current() } }, [hidden, goal?.key, out]);
  // After a minute without getting there, it offers to.
  const slow = useRef({ far: 1e9, t: 0 });
  useEffect(() => {
    if (hidden || !out || going || far < 8) return void (slow.current = { far: 1e9, t: Date.now() });
    if (far < slow.current.far - 6) slow.current = { far, t: Date.now() };
  }, [far, hidden, out, going]);
  useEffect(() => {
    if (hidden || !out) return;
    const id = setInterval(() => {
      if (slow.current.far < 1e8 && Date.now() - slow.current.t > 60000) {
        kimu.nudge('lost');
        slow.current = { far: 1e9, t: Date.now() };
      }
    }, 4000);
    return () => clearInterval(id);
  }, [hidden, out]);
  if (hidden || !goal) return null;
  lead.current = go;
  function go() {
    const r = rt.current!;
    if (!out) return home();
    if (!goal!.at) return goal!.open ? show(goal!.open) : undefined;
    if (r.auto) return void (r.auto = null);
    const d = Math.hypot(goal!.at[0] - r.playerPos.x, goal!.at[1] - r.playerPos.z);
    shut.current = false;
    if (d < 2.4 && goal!.open) return show(goal!.open);
    if (r.flying) r.hoverboardActive = false;
    r.auto = route([r.playerPos.x, r.playerPos.z], goal!.at);
  }
  const chapter = p.aventura.chapter === 0;
  return (
    <div className={'av-goal' + (phone ? ' phone' : '')} data-testid="story-goal">
      <KimuButton lang={lang} />
      <div>
        {chapter && !phone && (
          <small>
            {t('Capítulo 1', '1. kapitulua', 'Chapter 1')} · {chapterName[lang]}
          </small>
        )}
        <strong>{goal.text[lang]}</strong>
        {chapter && (
          <span className="av-beads" aria-hidden="true">
            {steps.map((s, i) => (
              <i key={s.id} className={i < p.aventura.step ? 'on' : ''} />
            ))}
          </span>
        )}
      </div>
      {(goal.at || goal.open || !out) && (
        <button onClick={go} data-testid="story-go" aria-pressed={going}>
          {going ? <Footprints size={20} /> : null}
          {!out ? t('Al valle', 'Haranera', 'To the valley') : going ? t('Parar', 'Gelditu', 'Stop') : t('Seguir', 'Jarraitu', 'Go on')}
          {!going && <ChevronRight size={20} />}
          {out && goal.at && far > 3 && <small>{far} m</small>}
        </button>
      )}
    </div>
  );
}

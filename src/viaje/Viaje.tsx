import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ArrowRight, Car as CarIcon, Check, ChevronsUp, Compass, DoorOpen, Hand, Lightbulb, LogOut, MailOpen, Octagon, Palette, Plane as PlaneIcon, Star, X } from 'lucide-react';
import * as THREE from 'three';
import { AskBox } from '../aventura/AskBox';
import { askFor, lampNames, travels, type Ask, type LampId, subjectOf } from '../aventura/lamps';
import { dim, levelOf, today } from '../aventura/progress';
import { Pace } from '../engine/Pace';
import { seeded, tx, type Text } from '../grand/logic/util';
import { HeroFace } from '../hero/HeroFace';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage, AvatarCustomization, GraphicsQuality, SavedGameState } from '../types/world';
import { usePhone } from '../ui/usePhone';
import { Kimu } from '../valley/Map';
import { translator } from '../valley/puzzles';
import { SurfaceClock } from '../world/Finish';
import { PostFX } from '../world/PostFX';
import '../quarter/quarter.css';
import '../saber/saber.css';
import '../aventura/aventura.css';
import './viaje.css';
import { joinJob, loadJob, roadJob, sumJob } from './jobs';
import { isleAt, roads, strips, villageIds, villages, type AirId } from './land';
import type { News } from './motion';
import { finishErrand, finishStep, hasCar, landed, named as namedOf, over, paints, practise, repaint, type Gain } from './progress';
import { Beacon, Boats, Fireworks, Flock, Gates, Guide, Gulls, looks, People, ringColors, Signs, Slope, Socks, Weather } from './scene/Life';
import { day, dusk, Heaven, Lands, Meadow, Puffs, Rocks, Sea, Sun, Woods } from './scene/Land';
import { Biplane, Car } from './scene/Models';
import { Buildings } from './scene/Towns';
import { Sim, Walker, type Hud } from './Sim';
import { errand, letterHelp, letters, people, steps, title, type Step, type Who } from './story';
import { getOut, newPlay, takeOff, type Play } from './store';
import { parked, spotOf } from './towns';
import { Join, Letter, Load, Road, Sum } from './Work';

type P = SavedGameState['pedagogical'];
interface Props {
  p: P;
  lang: AppLanguage;
  avatar: AvatarCustomization;
  quality: GraphicsQuality;
  volume: number;
  commit: <T extends { next: P }>(f: (p: P) => T) => T;
  close: () => void;
}
const places: Record<AirId, Text> = {
  harana: tx('Tu valle', 'Zure harana', 'Your valley'),
  haizealde: tx('Haizealde', 'Haizealde', 'Haizealde'),
  suharri: tx('Isla del volcán', 'Sumendiaren uhartea', 'Volcano island'),
};
type Panel = { kind: 'step'; part: 'say' | 'job' | 'after'; line: number; n?: number } | { kind: 'plan'; to: AirId; lamp: LampId; story: boolean } | { kind: 'plane' } | { kind: 'landed'; stars: number; right: number; asked: number } | { kind: 'car' } | { kind: 'end' } | null;
interface Flight {
  to: AirId;
  story: boolean;
  lamp: LampId;
  ask: Ask;
  slips: number;
  right: number;
  asked: number;
  told: 'good' | 'bad' | 'none' | null;
}
const software = (gl: THREE.WebGLRenderer) => {
  const c = gl.getContext(),
    e = c.getExtension('WEBGL_debug_renderer_info');
  return !!e && /swiftshader|llvmpipe|software/i.test(String(c.getParameter(e.UNMASKED_RENDERER_WEBGL)));
};
const Portrait = ({ who }: { who: Who }) => <span className="av-face">{who === 'kimu' ? <Kimu /> : <HeroFace avatar={looks[who] as unknown as AvatarCustomization} />}</span>;
const Stars = ({ n }: { n: number }) => (
  <span className="q-stars" role="img" aria-label={`${n}/3`}>
    {[1, 2, 3].map((i) => (
      <Star key={i} size={30} className={i <= n ? 'on' : ''} />
    ))}
  </span>
);

/** Haizealde: an island region that is reached by plane and crossed by car. */
export default function Viaje({ p, lang, avatar, quality, volume, commit, close }: Props) {
  const t = translator(lang),
    phone = usePhone(),
    v = p.viaje,
    now = today();
  const g = useRef<Play>(null as unknown as Play);
  if (!g.current) {
    const s = steps[v.step];
    g.current = newPlay(v.step === 0 ? 'harana' : s && spotOf(s.at).x > 600 ? 'suharri' : 'haizealde');
    // For the test robot, in development only.
    if (import.meta.env.DEV) (window as unknown as { __vj: unknown }).__vj = g.current;
  }
  const eye = useRef({ x: g.current.feet.x, y: g.current.feet.y, z: g.current.feet.z, wide: 44 });
  const [hud, setHud] = useState<Hud | null>(null),
    [panel, setPanel] = useState<Panel>(null),
    [flight, setFlight] = useState<Flight | null>(null),
    [part, setPart] = useState(0),
    [gain, setGain] = useState<{ xp: number; coins: number; n: number } | null>(null),
    [slip, setSlip] = useState(0),
    [note, setNote] = useState<{ text: Text; n: number } | null>(null),
    [dark, setDark] = useState(false),
    [res, setRes] = useState(1),
    [fx, setFx] = useState(quality === 'high'),
    [soft, setSoft] = useState(false),
    [ready, setReady] = useState(false),
    [party, setParty] = useState(false);
  const low = quality === 'low' || soft;
  const free = over(v),
    list = useMemo(() => (free ? errand(v.errands) : steps), [free, v.errands]),
    step: Step = free ? list[Math.min(part, 1)] : steps[v.step];
  const seed = useRef(Math.floor(Math.random() * 1e6)),
    round = useRef(0);
  const said = panel?.kind === 'step' && panel.part === 'after' && step.job.do === 'join' ? step.job.village : null,
    nameSet = useMemo(() => new Set(said ? [...namedOf(v), said] : namedOf(v)), [v.step, said]);
  const flightRef = useRef(flight);
  flightRef.current = flight;
  const level = (lamp: LampId) => levelOf(p.aventura, subjectOf(lamp));

  // The world follows the story.
  useEffect(() => {
    const q = g.current,
      s = spotOf(step.at);
    q.step = step;
    q.named = nameSet;
    // Letters are found by reading, so the light only shows the village.
    q.target = step.job.do === 'letter' ? { id: step.at, x: villages.sagardi.x, z: villages.sagardi.z, r: 12 } : { id: step.at, x: s.x, z: s.z, r: s.r };
    const here = isleAt(s.x, s.z);
    if (here !== q.field && !flight) {
      const f = parked[q.field];
      q.target = { id: 'strip', x: f.x, z: f.z, r: 9 };
    }
    // Loading comes before the step that carries it.
    const at = free ? part : v.step;
    let cargo: Play['cargo'] = null;
    for (let i = 0; i < at; i++) if (list[i].cargo !== undefined) cargo = list[i].cargo ?? null;
    q.cargo = cargo;
    setSlip(0);
  }, [step, nameSet, hud?.mode === 'fly', flight === null]);
  const busy = !!panel;
  useEffect(() => {
    g.current.busy = busy;
    g.current.panel = panel?.kind === 'plan' || (panel?.kind === 'step' && panel.part === 'job');
    g.current.talk = panel?.kind === 'step' || (panel?.kind === 'plan' && panel.story) ? step.at : panel?.kind === 'end' ? step.at : null;
    g.current.act = panel?.kind === 'step' || panel?.kind === 'plan' ? 'talk' : 'none';
    if (panel) g.current.input = { x: 0, y: 0, run: false, jump: false, brake: false };
  }, [panel, step, busy]);

  const tell = useCallback((text: Text) => setNote((n) => ({ text, n: (n?.n ?? 0) + 1 })), []);
  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(null), 5200);
    return () => clearTimeout(id);
  }, [note]);
  const reward = useCallback((x: Gain) => {
    if (x.xp || x.coins) setGain((o) => ({ xp: x.xp, coins: x.coins, n: (o?.n ?? 0) + 1 }));
  }, []);
  useEffect(() => {
    if (!gain) return;
    const id = setTimeout(() => setGain(null), 2600);
    return () => clearTimeout(id);
  }, [gain]);
  const newAsk = useCallback((lamp: LampId, flying = false) => {
    let a = askFor(lamp, level(lamp), seeded(seed.current + round.current++ * 97));
    // Rings hold short answers, and everything in the air is read, not heard.
    if (flying) for (let i = 0; i < 30 && (a.options.length !== 3 || a.sound || a.options.some((o) => o[lang].length > 17) || a.text[lang].length > 120); i++) a = askFor(lamp, level(lamp), seeded(seed.current + round.current++ * 97));
    return a;
  }, [p.aventura, lang]);

  const doneStep = useCallback(() => {
    g.current.cheer = 2.2;
    if (free) {
      if (part === 0) {
        setPart(1);
        AudioManager.playSuccess();
      } else {
        reward(commit((q) => finishErrand(q, v.errands)));
        AudioManager.playDiscovery();
        setPart(0);
      }
    } else {
      reward(commit((q) => finishStep(q, v.step)));
      AudioManager.playDiscovery();
    }
  }, [free, part, v.errands, v.step, commit, reward]);

  function talk() {
    const q = g.current,
      s = spotOf(step.at);
    if (q.mode === 'drive') {
      q.mode = 'walk';
      q.car.v = 0;
    }
    q.auto = false;
    q.feet.x = s.x + Math.sin(s.yaw) * 1.7;
    q.feet.z = s.z + Math.cos(s.yaw) * 1.7;
    q.feet.yaw = s.yaw + Math.PI;
    q.feet.v = 0;
    q.look.yaw = s.yaw + 0.5;
    AudioManager.playUiClick();
    setPanel({ kind: 'step', part: step.say.length ? 'say' : 'job', line: 0 });
  }
  function deliver(door: string) {
    if (step.job.do !== 'letter') return;
    if (door === step.job.home) {
      AudioManager.playSuccess();
      if (step.job.lang === 'eu') reward(commit((q) => practise(q, 'izen', slip, now)));
      tell(tx('¡Era aquí! Carta entregada.', 'Hementxe zen! Gutuna emanda.', 'This is the one! Letter delivered.'));
      doneStep();
    } else {
      AudioManager.playError();
      setSlip((n) => n + 1);
      tell(tx('Aquí no es. Lee la carta otra vez.', 'Ez da hemen. Irakurri gutuna berriro.', 'Not this one. Read the letter again.'));
    }
  }
  function act() {
    const q = g.current;
    if (panel || q.mode === 'fly') return;
    switch (q.near) {
      case 'talk':
        if (q.target?.id === 'strip' && step.at !== 'strip') return setPanel({ kind: 'plane' });
        return talk();
      case 'letter':
        return q.door ? deliver(q.door) : undefined;
      case 'plane':
        return setPanel({ kind: 'plane' });
      case 'car':
        if (!hasCar(v)) return tell(tx('Pídele el coche a Nahia.', 'Eskatu autoa Nahiari.', 'Ask Nahia for the car.'));
        q.mode = 'drive';
        q.look = { yaw: 0, pitch: 0.24, idle: 9 };
        AudioManager.playHoverToggle(true);
        return;
      case 'out': {
        q.mode = 'walk';
        q.auto = false;
        q.car.v = 0;
        q.feet.x = q.car.x + Math.cos(q.car.yaw) * 1.9;
        q.feet.z = q.car.z - Math.sin(q.car.yaw) * 1.9;
        q.feet.yaw = q.car.yaw;
        q.look = { yaw: q.car.yaw + Math.PI, pitch: 0.24, idle: 9 };
        AudioManager.playHoverToggle(false);
      }
    }
  }
  const actRef = useRef(act);
  actRef.current = act;

  // ---- Keys ----
  useEffect(() => {
    const down = new Set<string>();
    const read = () => {
      const has = (...k: string[]) => k.some((c) => down.has(c)),
        q = g.current;
      q.input.x = (has('KeyD', 'ArrowRight') ? 1 : 0) - (has('KeyA', 'ArrowLeft') ? 1 : 0);
      q.input.y = (has('KeyW', 'ArrowUp') ? 1 : 0) - (has('KeyS', 'ArrowDown') ? 1 : 0);
      q.input.run = has('ShiftLeft', 'ShiftRight');
      q.input.brake = q.mode === 'drive' && has('Space');
      // Walking at full stick is running; keys walk unless Shift is held.
      if (q.mode === 'walk' && !q.input.run) {
        const l = Math.hypot(q.input.x, q.input.y);
        if (l) {
          q.input.x *= 0.9 / l;
          q.input.y *= 0.9 / l;
        }
      }
      if (q.auto && (q.input.x || q.input.y || q.input.brake)) q.auto = false;
    };
    const press = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.('input, textarea')) return;
      if (e.code === 'Escape') return setPanel((o) => (o && (o.kind === 'plane' || o.kind === 'car') ? null : o));
      if (g.current.busy) return;
      if (/^(Arrow|Key[WASD]|Space)/.test(e.code)) e.preventDefault();
      if (!e.repeat && (e.code === 'KeyE' || e.code === 'Enter')) {
        e.preventDefault();
        return actRef.current();
      }
      if (!e.repeat && e.code === 'Space' && g.current.mode === 'walk') g.current.input.jump = true;
      if (!e.repeat && /^Digit[123]$/.test(e.code) && g.current.plane) g.current.plane.ring = Number(e.code.slice(5)) - 1;
      down.add(e.code);
      read();
    };
    const up = (e: KeyboardEvent) => {
      down.delete(e.code);
      read();
    };
    const blur = () => {
      down.clear();
      read();
    };
    window.addEventListener('keydown', press);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', press);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, []);

  // ---- Flying ----
  function depart(to: AirId, lamp: LampId, story: boolean) {
    const q = g.current;
    takeOff(q, to);
    q.open = true;
    setFlight({ to, story, lamp, ask: newAsk(lamp, true), slips: 0, right: 0, asked: 0, told: null });
    setPanel(null);
    AudioManager.playHoverToggle(true);
  }
  const news = useCallback(
    (e: News) => {
      const f = flightRef.current,
        q = g.current;
      if (!f) return;
      if (e.kind === 'gate') {
        if (e.ring === null) {
          setFlight({ ...f, told: 'none' });
        } else if (e.ring === f.ask.right) {
          AudioManager.playRingPass(e.gate + f.right);
          q.cheer = 1.4;
          reward(commit((x) => practise(x, f.lamp, f.slips, now)));
          setFlight({ ...f, told: 'good', right: f.right + (f.slips ? 0 : 1), asked: f.asked + 1 });
          // The next question waits until this answer has been read.
          setTimeout(() => {
            const n = flightRef.current;
            if (n && g.current.mode === 'fly') setFlight({ ...n, told: null, slips: 0, ask: newAsk(n.lamp, true) });
          }, 2300);
        } else {
          AudioManager.playError();
          setFlight({ ...f, told: 'bad', slips: f.slips + 1, asked: f.asked + (f.slips ? 0 : 1) });
        }
      }
      if (e.kind === 'stop') {
        const stars = q.plane?.landing?.stars ?? 1;
        reward(commit((x) => landed(x, stars)));
        AudioManager.playSuccess();
        setPanel({ kind: 'landed', stars, right: f.right, asked: f.asked });
      }
    },
    [commit, newAsk, now, reward],
  );
  function arrive() {
    const f = flight!;
    setDark(true);
    setTimeout(() => {
      getOut(g.current);
      g.current.open = false;
      setFlight(null);
      setPanel(null);
      if (f.story) doneStep();
      setTimeout(() => setDark(false), 250);
    }, 420);
  }

  // ---- Touch: drag to look around ----
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const [stick, setStick] = useState({ x: 0, y: 0 });
  const joy = useRef<{ id: number; x: number; y: number } | null>(null);
  const [touch, setTouch] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches);
  const moveStick = (e: React.PointerEvent) => {
    const j = joy.current;
    if (!j || j.id !== e.pointerId) return;
    const R = 44,
      dx = e.clientX - j.x,
      dy = e.clientY - j.y,
      d = Math.hypot(dx, dy),
      c = d > R ? R / d : 1;
    setStick({ x: dx * c, y: dy * c });
    const q = g.current,
      calm = (n: number) => (Math.abs(n) < 0.14 ? 0 : n);
    q.input.x = calm((dx * c) / R);
    q.input.y = calm((-dy * c) / R);
    if (q.auto && Math.hypot(q.input.x, q.input.y) > 0.4) q.auto = false;
  };
  const dropStick = () => {
    joy.current = null;
    setStick({ x: 0, y: 0 });
    g.current.input.x = g.current.input.y = 0;
  };
  useEffect(() => {
    if (busy) dropStick();
  }, [busy]);

  // ---- Work of this step ----
  const work = useMemo(() => {
    const r = seeded(seed.current + (free ? v.errands * 31 + part : v.step) * 131 + 7),
      j = step.job;
    switch (j.do) {
      case 'load':
        return { job: loadJob(level('zama'), r, j.thing), lamp: 'zama' as LampId };
      case 'sum':
        return { job: sumJob(level(j.what === 'money' ? 'prezio' : 'zama'), r, j.what), lamp: (j.what === 'money' ? 'prezio' : 'zama') as LampId };
      case 'road':
        return { job: roadJob(level('denbora')), lamp: 'denbora' as LampId };
      case 'join':
        return { job: joinJob(j.village as 'portuzar', r), lamp: 'izen' as LampId };
      default:
        return null;
    }
    // The numbers stay as they are while the step lasts, even if the level moves.
  }, [step]);
  const stepAsk = useMemo(() => (panel?.kind === 'step' && step.job.do === 'ask' ? newAsk(step.job.lamp) : null), [panel?.kind === 'step' && panel.part === 'job' ? (panel.n ?? 0) : -1, step]);
  const planAsk = useMemo(() => (panel?.kind === 'plan' ? newAsk(panel.lamp) : null), [panel?.kind]);
  const learnt = (lamp: LampId) => (slips: number) => reward(commit((q) => practise(q, lamp, slips, now)));
  function afterSay() {
    const j = step.job;
    if (j.do === 'talk') {
      setPanel(null);
      doneStep();
      if (step.id === 'car') tell(tx('El coche rojo es tuyo. Sigue las flechas.', 'Auto gorria zurea da. Jarraitu geziei.', 'The red car is yours. Follow the arrows.'));
    } else if (j.do === 'fly') setPanel({ kind: 'plan', to: j.to, lamp: j.lamp, story: true });
    else if (j.do === 'end') {
      setParty(true);
      g.current.cheer = 9;
      AudioManager.playDiscovery();
      setPanel({ kind: 'end' });
    } else setPanel({ kind: 'step', part: 'job', line: 0 });
  }
  function afterJob() {
    if (step.after) return setPanel({ kind: 'step', part: 'after', line: 0 });
    setPanel(null);
    doneStep();
  }

  const lamps = useMemo(() => {
    // Free flights bring back what is about to be forgotten.
    const due = dim(p.aventura, now).filter((id) => !['doinu', 'bira', 'french', 'english'].includes(id));
    return due.length ? due : [...travels];
  }, [p.aventura.lamps]);
  const m = (n: number) => (n >= 95 ? (lang === 'en' ? (n / 100).toFixed(1) : (n / 100).toFixed(1).replace('.', ',')) + ' km' : Math.round(n / 5) * 50 + ' m');
  const label: Record<string, { text: string; icon: React.ReactNode }> = {
    talk: { text: g.current.target?.id === 'strip' && step.at !== 'strip' ? t('Volar', 'Hegan egin', 'Fly') : t(`Hablar con ${people[step.who].name}`, `Hitz egin: ${people[step.who].name}`, `Talk to ${people[step.who].name}`), icon: <Hand size={22} /> },
    letter: { text: t('Entregar aquí', 'Hemen utzi', 'Deliver here'), icon: <MailOpen size={22} /> },
    car: { text: t('Subir al coche', 'Autora igo', 'Get in the car'), icon: <CarIcon size={22} /> },
    out: { text: t('Bajar del coche', 'Autotik jaitsi', 'Get out'), icon: <DoorOpen size={22} /> },
    plane: { text: t('Volar', 'Hegan egin', 'Fly'), icon: <PlaneIcon size={22} /> },
  };
  const near = hud?.near && !panel ? label[hud.near] : null;
  const sky = party ? dusk : day;
  const asking = flight && hud?.mode === 'fly' && (hud.phase === 'gate' || hud.phase === 'climb') && !(hud.gate >= (g.current.route?.gates.length ?? 0));
  useEffect(() => {
    g.current.open = !!asking && flight?.told !== 'good';
  }, [asking, flight?.told]);
  const words = useMemo(() => (flight && flight.told !== 'good' ? flight.ask.options.map((o) => o[lang]) : null), [flight?.ask, flight?.told === 'good', lang]);
  const dpr = Math.min(typeof devicePixelRatio === 'number' ? devicePixelRatio : 1, low ? 1 : quality === 'high' ? 2 : 1.6) * res;
  const flying = hud?.mode === 'fly';

  return (
    <div className={'viaje' + (touch ? ' touch' : '') + (panel ? ' busy' : '') + (hud?.mode === 'fly' ? ' air' : '')} data-testid="viaje" onPointerDownCapture={(e) => e.pointerType === 'touch' && !touch && setTouch(true)}>
      <div
        className="vj-view"
        onPointerDown={(e) => {
          if (panel) return;
          drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const l = g.current.look;
          l.yaw -= (e.clientX - d.x) * 0.0058;
          l.pitch = Math.max(-0.12, Math.min(1.1, l.pitch + (e.clientY - d.y) * 0.0042));
          l.idle = 0;
          d.x = e.clientX;
          d.y = e.clientY;
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <Canvas
          shadows={low ? false : { type: THREE.PCFShadowMap }}
          dpr={dpr}
          camera={{ fov: 52, near: 0.25, far: 4300 }}
          gl={{ antialias: !(fx && !soft), powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.02 }}
          onCreated={({ gl }) => {
            if (software(gl) && !location.search.includes('gpu')) setSoft(true);
            setTimeout(() => setReady(true), 60);
          }}
        >
          <fog attach="fog" args={[sky.horizon, 260, 2600]} />
          <Sim g={g} eye={eye} onHud={setHud} onNews={news} volume={volume} />
          <SurfaceClock />
          <Heaven key={party ? 'dusk' : 'day'} look={sky} />
          <Sun key={'s' + party + low} look={sky} eye={eye} low={quality !== 'high'} />
          <Lands low={low} />
          <Sea key={'w' + party} look={sky} />
          <Woods eye={eye} low={low} reach={low ? 42 : quality === 'high' ? 95 : 62} />
          <Rocks />
          {!soft && <Meadow eye={eye} count={quality === 'high' ? 9000 : quality === 'medium' ? 4800 : 1600} />}
          <Buildings />
          <Puffs key={'p' + party} look={sky} />
          <Weather named={nameSet} calm={v.step > 15} />
          <Signs named={nameSet} />
          <People g={g} low={low} />
          <Boats />
          <Gulls />
          <Flock />
          <Socks />
          <Walker g={g} avatar={avatar} />
          <Car g={g} avatar={avatar} color={paints[v.paint].color} shown />
          <Biplane g={g} avatar={avatar} />
          <Gates g={g} words={words} />
          <Slope g={g} />
          <Beacon g={g} />
          <Guide g={g} />
          {party && <Fireworks />}
          {!soft && <Pace res={res} setRes={setRes} onSlow={() => setFx(false)} />}
          {fx && !soft && <PostFX />}
        </Canvas>
      </div>

      {/* What to do, in one line */}
      <button className="vj-exit" onClick={close} aria-label={t('Volver al valle', 'Itzuli haranera', 'Back to the valley')} data-testid="vj-exit">
        <LogOut size={22} />
      </button>
      {!panel && !flying && hud && (
        <div className="vj-goal" role="status">
          <small>{free ? t(`Recado ${v.errands + 1}`, `${v.errands + 1}. mandatua`, `Errand ${v.errands + 1}`) : title[lang]}</small>
          <strong>{g.current.target?.id === 'strip' && step.at !== 'strip' ? t('Vuela para seguir', 'Hegan egin jarraitzeko', 'Fly to go on') : step.goal[lang]}</strong>
          {hud.dist > 14 && <span data-testid="vj-dist">{m(hud.dist)}</span>}
        </div>
      )}
      {!panel && !flying && step.job.do === 'letter' && hud && hud.dist < 90 && <Letter text={letters[step.job.home][step.job.lang]} tongue={step.job.lang} lang={lang} help={slip ? letterHelp[step.job.home] : null} />}
      {hud && !(phone && panel) && <Chart hud={hud} g={g} named={nameSet} />}

      {/* Flying */}
      {asking && !panel && flight && (
        <div className="vj-quiz" aria-live="polite">
          <p data-testid="vj-ask">{flight.ask.text[lang]}</p>
          {flight.told === 'bad' && (
            <small>
              <Lightbulb size={17} /> {(flight.slips > 1 ? flight.ask.steps[flight.ask.steps.length - 1] : flight.ask.hint)[lang]}
            </small>
          )}
          {flight.told === 'none' && <small>{t('Has pasado entre los aros. Elige uno en la siguiente puerta.', 'Uztaien artetik pasatu zara. Aukeratu bat hurrengo atean.', 'You flew between the rings. Pick one at the next gate.')}</small>}
          {flight.told === 'good' ? (
            <span className="vj-yes">
              <Check size={22} /> {flight.ask.options[flight.ask.right][lang]}
            </span>
          ) : (
            <div>
              {flight.ask.options.map((o, i) => (
                <button
                  key={i}
                  style={{ '--c': ringColors[i] } as React.CSSProperties}
                  aria-pressed={hud!.ring === i}
                  data-right={i === flight.ask.right || undefined}
                  onClick={() => {
                    if (g.current.plane) g.current.plane.ring = i;
                    AudioManager.playUiClick();
                  }}
                >
                  <i>{['←', '→', '↑'][i]}</i>
                  {o[lang]}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {flying && !asking && !panel && hud && (hud.phase === 'line' || hud.phase === 'final' || hud.phase === 'roll') && (
        <div className="vj-goal">
          <strong>
            {hud.phase === 'roll'
              ? hud.speed > 120
                ? t('¡Tira hacia arriba!', 'Tira gora!', 'Pull up!')
                : t('Coge velocidad por la pista…', 'Hartu abiadura pistan…', 'Gather speed down the runway…')
              : t(`Pista a la vista: baja por los aros verdes`, 'Pista begi-bistan: jaitsi uztai berdeetatik', 'Runway in sight: go down through the green hoops')}
          </strong>
        </div>
      )}
      {hud && !panel && hud.mode !== 'walk' && (
        <div className="vj-dash">
          <b>{hud.speed}</b> km/h
          {flying && (
            <span>
              <b>{hud.high}</b> m
            </span>
          )}
        </div>
      )}
      {near && hud && (
        <button className={'saber-act vj-act' + (hud.near === 'out' ? ' quiet' : '')} onClick={act} data-testid="vj-act" data-near={hud.near}>
          {near.icon}
          {near.text}
          {!touch && <kbd>E</kbd>}
        </button>
      )}
      {hud?.mode === 'drive' && !panel && g.current.target && hud.dist > 30 && (
        <button className="vj-auto" aria-pressed={hud.auto} onClick={() => (g.current.auto = !g.current.auto)} data-testid="vj-auto">
          <Compass size={20} />
          {hud.auto ? t('Conduzco yo', 'Nik gidatuko dut', 'I’ll drive') : t('Que conduzca Kimu', 'Kimuk gida dezala', 'Let Kimu drive')}
        </button>
      )}
      {touch && !panel && (
        <>
          <div
            className="vj-stick"
            role="application"
            aria-label={t('Mando', 'Aginte-palanka', 'Stick')}
            onPointerDown={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              joy.current = { id: e.pointerId, x: b.left + b.width / 2, y: b.top + b.height / 2 };
              e.currentTarget.setPointerCapture(e.pointerId);
              moveStick(e);
            }}
            onPointerMove={moveStick}
            onPointerUp={dropStick}
            onPointerCancel={dropStick}
          >
            <i style={{ transform: `translate(${stick.x}px, ${stick.y}px)` }} />
          </div>
          {hud?.mode === 'walk' && (
            <button className="vj-jump" aria-label={t('Saltar', 'Jauzi', 'Jump')} onPointerDown={() => (g.current.input.jump = true)}>
              <ChevronsUp size={32} />
            </button>
          )}
          {hud?.mode === 'drive' && (
            <button className="vj-jump" aria-label={t('Frenar', 'Balaztatu', 'Brake')} onPointerDown={() => ((g.current.input.brake = true), (g.current.auto = false))} onPointerUp={() => (g.current.input.brake = false)} onPointerCancel={() => (g.current.input.brake = false)} onPointerLeave={() => (g.current.input.brake = false)}>
              <Octagon size={30} />
            </button>
          )}
        </>
      )}
      {!touch && hud && !panel && v.flights < 2 && (
        <div className="vj-keys">
          {hud.mode === 'walk' ? t('Flechas para andar · Mayús para correr · Arrastra para mirar', 'Geziak ibiltzeko · Maius korrika egiteko · Arrastatu begiratzeko', 'Arrows to walk · Shift to run · Drag to look') : hud.mode === 'drive' ? t('Flechas para conducir · Espacio para frenar', 'Geziak gidatzeko · Zuriunea balaztatzeko', 'Arrows to drive · Space to brake') : t('Flechas para pilotar', 'Geziak pilotatzeko', 'Arrows to fly')}
        </div>
      )}
      {note && !panel && (
        <div key={'n' + note.n} className="vj-note" role="status">
          {note.text[lang]}
        </div>
      )}
      {gain && (
        <div key={'g' + gain.n} className="vj-gain" aria-live="polite">
          {gain.xp > 0 && <span>+{gain.xp} XP</span>}
          {gain.coins > 0 && <span>+{gain.coins} 🪙</span>}
        </div>
      )}

      {/* Panels */}
      {panel?.kind === 'step' && panel.part !== 'job' && (
        <div className="saber">
          <section className="saber-talk av-talk" role="dialog" aria-label={people[step.who].name}>
            <Portrait who={step.who} />
            <div>
              <h2>
                {people[step.who].name} <small className="vj-trade">{people[step.who].job[lang]}</small>
              </h2>
              <p key={panel.part + panel.line} data-testid="vj-say">
                {(panel.part === 'say' ? step.say[panel.line] : step.after!)[lang]}
              </p>
              <div className="av-row">
                <span className="av-beads" aria-hidden="true">
                  {panel.part === 'say' && step.say.length > 1 && step.say.map((_, i) => <i key={i} className={i <= panel.line ? 'on' : ''} />)}
                </span>
                <NextButton
                  key={panel.part + panel.line}
                  lang={lang}
                  go={() => {
                    AudioManager.playUiClick();
                    if (panel.part === 'after') {
                      setPanel(null);
                      doneStep();
                    } else if (panel.line < step.say.length - 1) setPanel({ ...panel, line: panel.line + 1 });
                    else afterSay();
                  }}
                />
              </div>
            </div>
          </section>
        </div>
      )}
      {panel?.kind === 'step' && panel.part === 'job' && (
        <div className="saber">
          <section className="saber-panel q-panel vj-panel" role="dialog" aria-label={step.goal[lang]} data-job={step.job.do}>
            <h2>{step.job.do === 'ask' ? lampNames[step.job.lamp][lang] : work ? lampNames[work.lamp][lang] : ''}</h2>
            <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={() => setPanel(null)}>
              <X size={22} />
            </button>
            {work?.job.kind === 'load' && <Load job={work.job} lang={lang} done={learnt('zama')} next={afterJob} />}
            {work?.job.kind === 'sum' && <Sum job={work.job} lang={lang} done={learnt(work.lamp)} next={afterJob} />}
            {work?.job.kind === 'road' && <Road job={work.job} lang={lang} done={learnt('denbora')} next={afterJob} />}
            {work?.job.kind === 'join' && (
              <Join
                job={work.job}
                lang={lang}
                done={(n) => {
                  learnt('izen')(n);
                  // The fog lifts as soon as the name is said.
                  g.current.cheer = 2;
                }}
                next={afterJob}
              />
            )}
            {step.job.do === 'ask' && stepAsk && (
              <AskBox
                key={'a' + (panel.n ?? 0)}
                ask={stepAsk}
                lang={lang}
                done={learnt(step.job.lamp)}
                next={() => {
                  const n = (panel.n ?? 0) + 1;
                  if (step.job.do === 'ask' && n < step.job.times) setPanel({ ...panel, n });
                  else afterJob();
                }}
              />
            )}
          </section>
        </div>
      )}
      {panel?.kind === 'plan' && planAsk && (
        <div className="saber">
          <section className="saber-panel q-panel vj-panel" role="dialog" aria-label={t('Plan de vuelo', 'Hegaldi-plana', 'Flight plan')}>
            <h2>{t('Plan de vuelo', 'Hegaldi-plana', 'Flight plan')}</h2>
            <Rose from={g.current.field} to={panel.to} lang={lang} />
            <AskBox ask={planAsk} lang={lang} done={learnt(panel.lamp)} next={() => depart(panel.to, panel.lamp, panel.story)} />
          </section>
        </div>
      )}
      {panel?.kind === 'plane' && (
        <div className="saber">
          <section className="saber-panel q-panel vj-panel" role="dialog" aria-label={t('¿Adónde volamos?', 'Nora goaz hegan?', 'Where shall we fly?')}>
            <h2>{t('¿Adónde volamos?', 'Nora goaz hegan?', 'Where shall we fly?')}</h2>
            <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={() => setPanel(null)}>
              <X size={22} />
            </button>
            {(['harana', 'haizealde', 'suharri'] as AirId[])
              .filter((k) => k !== g.current.field)
              .map((k) => {
                const shut = (k === 'suharri' && v.step < 13) || (k === 'haizealde' && v.step === 0);
                return (
                  <button key={k} className="q-level" disabled={shut} data-testid={'vj-to-' + k} onClick={() => setPanel({ kind: 'plan', to: k, lamp: lamps[Math.floor(Math.random() * lamps.length)], story: false })}>
                    <b>
                      <PlaneIcon size={22} />
                    </b>
                    <span>
                      {places[k][lang]}
                      <small className="vj-far">{shut ? t('La historia te llevará', 'Istorioak eramango zaitu', 'The story will take you') : Math.round(Math.hypot(strips[k].x - strips[g.current.field].x, strips[k].z - strips[g.current.field].z) / 100) * 10 + ' km'}</small>
                    </span>
                  </button>
                );
              })}
            <button className="q-soft" onClick={close}>
              {t('Salir y volver al valle', 'Irten eta haranera itzuli', 'Leave and go back to the valley')}
            </button>
          </section>
        </div>
      )}
      {panel?.kind === 'landed' && (
        <div className="saber">
          <section className="saber-talk vj-landed" role="dialog" aria-label={t('Aterrizaje', 'Lur-hartzea', 'Landing')}>
            <Stars n={panel.stars} />
            <h2>{panel.stars === 3 ? t('¡Aterrizaje perfecto!', 'Lur-hartze bikaina!', 'Perfect landing!') : panel.stars === 2 ? t('¡Buen aterrizaje!', 'Lur-hartze ona!', 'Good landing!') : t('¡En tierra!', 'Lurrean!', 'Down safely!')}</h2>
            <p>
              {places[flight?.to ?? 'haizealde'][lang]}
              {panel.asked > 0 && ' · ' + t(`${panel.right} de ${panel.asked} aros a la primera`, `${panel.asked} uztaitik ${panel.right} lehenengoan`, `${panel.right} of ${panel.asked} rings first time`)}
            </p>
            <NextButton lang={lang} go={arrive} label={t('Bajar del avión', 'Hegazkinetik jaitsi', 'Step out')} />
          </section>
        </div>
      )}
      {panel?.kind === 'end' && (
        <div className="saber">
          <section className="saber-talk vj-landed vj-end" role="dialog" aria-label={title[lang]}>
            <h2>{t('¡Los nombres han vuelto a Haizealde!', 'Izenak Haizealdera itzuli dira!', 'The names are back in Haizealde!')}</h2>
            <p>{t('Has pilotado, conducido y repartido por toda la región. Aprendiste esto:', 'Pilotatu, gidatu eta eskualde osoan banatu duzu. Hau ikasi duzu:', 'You have flown, driven and delivered all over the region. You learnt this:')}</p>
            <ul className="av-lamps">
              {travels.map((k) => (
                <li key={k} className="on">
                  <Lightbulb size={20} />
                  {lampNames[k][lang]}
                </li>
              ))}
            </ul>
            <p className="vj-prize">{t('Premio: gorro y gafas de piloto en tu vestidor. Y los recados no se acaban nunca.', 'Saria: pilotu-txanoa eta betaurrekoak zure jantzitegian. Eta mandatuak ez dira inoiz amaitzen.', 'Prize: a pilot’s cap and goggles in your wardrobe. And the errands never run out.')}</p>
            <NextButton
              lang={lang}
              label={t('Seguir la fiesta', 'Jarraitu festa', 'On with the party')}
              go={() => {
                setPanel(null);
                doneStep();
              }}
            />
          </section>
        </div>
      )}
      {panel?.kind === 'car' && (
        <div className="saber">
          <section className="saber-panel q-panel vj-panel" role="dialog" aria-label={t('Color del coche', 'Autoaren kolorea', 'Car colour')}>
            <h2>{t('Color del coche', 'Autoaren kolorea', 'Car colour')}</h2>
            <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={() => setPanel(null)}>
              <X size={22} />
            </button>
            <div className="vj-paints">
              {paints.map((c, i) => (
                <button key={i} aria-pressed={v.paint === i} disabled={v.errands < c.need} style={{ '--c': c.color } as React.CSSProperties} aria-label={`${i + 1}`} onClick={() => commit((q) => repaint(q, i))}>
                  {v.errands < c.need && <small>{t(`${c.need} recados`, `${c.need} mandatu`, `${c.need} errands`)}</small>}
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
      {!panel && hud?.mode === 'walk' && hud.near === 'car' && hasCar(v) && (
        <button className="vj-auto" onClick={() => setPanel({ kind: 'car' })} aria-label={t('Color del coche', 'Autoaren kolorea', 'Car colour')}>
          <Palette size={20} />
          {t('Pintar', 'Margotu', 'Paint')}
        </button>
      )}
      <div className={'vj-dark' + (dark || !ready || !hud ? ' on' : '')} aria-hidden="true">
        {(!ready || !hud) && <PlaneIcon size={54} />}
      </div>
    </div>
  );
}
function NextButton({ lang, go, label }: { lang: AppLanguage; go: () => void; label?: string }) {
  const b = useRef<HTMLButtonElement>(null);
  useEffect(() => b.current?.focus({ preventScroll: true }), []);
  return (
    <button ref={b} className="saber-go" onClick={go} data-testid="vj-next">
      {label ?? translator(lang)('Seguir', 'Jarraitu', 'Go on')} <ArrowRight size={22} />
    </button>
  );
}
/** Compass with the course to fly. */
function Rose({ from, to, lang }: { from: AirId; to: AirId; lang: AppLanguage }) {
  const a = strips[from],
    b = strips[to],
    deg = (Math.atan2(b.x - a.x, -(b.z - a.z)) * 180) / Math.PI,
    n = translator(lang)(['N', 'E', 'S', 'O'].join(), ['I', 'E', 'H', 'M'].join(), ['N', 'E', 'S', 'W'].join()).split(',');
  return (
    <div className="vj-rose">
      <svg viewBox="-60 -60 120 120" aria-hidden="true">
        <circle r="56" fill="#e4f1f8" stroke="#17324b" strokeWidth="4" />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d="M0 -50V-43" stroke="#17324b" strokeWidth={i % 2 ? 2 : 4} transform={`rotate(${i * 45})`} />
        ))}
        {n.map((c, i) => (
          <text key={i} x={[0, 34, 0, -34][i]} y={[-27, 7, 40, 7][i]} textAnchor="middle" fontSize="19" fontWeight="700" fill={i ? '#35516a' : '#c8352a'} fontFamily="Fredoka, sans-serif">
            {c}
          </text>
        ))}
        <g transform={`rotate(${deg})`}>
          <path d="M0 -42L9 6L0 0L-9 6Z" fill="#e8941a" />
        </g>
      </svg>
      <span>
        {places[from][lang]} <ArrowRight size={18} /> <b>{places[to][lang]}</b>
        <small>{Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 100) * 10} km</small>
      </span>
    </div>
  );
}
const lines = roads.map((r) => r.p.filter((_, i) => i % 4 === 0 || i === r.p.length - 1).map((q) => `${q.x.toFixed(0)},${q.z.toFixed(0)}`).join(' '));
/** Small map: the island when on the ground, the whole sea when flying. */
function Chart({ hud, g, named }: { hud: Hud; g: React.RefObject<Play>; named: Set<string> }) {
  const sea = hud.mode === 'fly',
    su = hud.x > 600,
    home = hud.x < -1500,
    box = sea ? '-2420 -1500 4100 2300' : su ? '750 -1360 520 520' : home ? '-2370 -120 540 540' : '-490 -490 980 980',
    u = sea ? 3.6 : su || home ? 0.55 : 1;
  const way = !sea && hud.mode === 'drive' && g.current.way.length ? g.current.way.slice(g.current.wayAt).filter((_, i) => i % 4 === 0).map((q) => `${q.x.toFixed(0)},${q.z.toFixed(0)}`).join(' ') : '',
    t = g.current.target,
    r = g.current.route;
  return (
    <svg className={'vj-map' + (sea ? ' sea' : '')} viewBox={box} aria-hidden="true">
      <path d="M-440 -40Q-420 -330 -150 -420T300 -330Q470 -170 430 120T170 400Q-60 470 -290 320T-440 -40Z" fill="#8cc152" stroke="#f3e2b0" strokeWidth="16" />
      <ellipse cx="-74" cy="-310" rx="150" ry="95" fill="#f4f8fb" opacity=".9" />
      <circle cx="-2100" cy="150" r="225" fill="#8cc152" stroke="#f3e2b0" strokeWidth="12" />
      <circle cx="1010" cy="-1090" r="250" fill="#8cc152" stroke="#5b5156" strokeWidth="14" />
      <circle cx="930" cy="-1190" r="66" fill="#5b4a50" />
      <circle cx="930" cy="-1190" r="22" fill="#ff7a3c" />
      {lines.map((l, i) => (
        <polyline key={i} points={l} fill="none" stroke="#fffaf0" strokeWidth={sea ? 26 : 19} strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {Object.values(strips).map((s) => (
        <rect key={s.id} x={-14 * Math.max(1, u * 0.6)} y={-s.half} width={28 * Math.max(1, u * 0.6)} height={s.half * 2} rx="8" fill="#4a5363" transform={`translate(${s.x} ${s.z}) rotate(${s.course})`} />
      ))}
      {way && <polyline points={way} fill="none" stroke="#ff9d1f" strokeWidth="17" strokeLinejoin="round" strokeLinecap="round" />}
      {sea && r && <polyline points={[r.start, r.out, ...r.gates, r.line, r.touch].map((q) => `${q.x.toFixed(0)},${q.z.toFixed(0)}`).join(' ')} fill="none" stroke="#fffaf0" strokeWidth="24" strokeDasharray="50 46" strokeLinejoin="round" />}
      {villageIds.map((id) => (
        <circle key={id} cx={villages[id].x} cy={villages[id].z} r={27 * u} fill={named.has(id) ? '#ffd23e' : '#dfe6ea'} stroke="#17324b" strokeWidth={8 * u} />
      ))}
      {t && !sea && (
        <g transform={`translate(${t.x} ${t.z}) scale(${u})`}>
          <path d="M0 0C-52 -62 -44 -112 0 -112S52 -62 0 0Z" fill="#e0432f" stroke="#fff" strokeWidth="9" />
          <circle cy="-72" r="17" fill="#fff" />
        </g>
      )}
      <g transform={`translate(${hud.x} ${hud.z}) rotate(${180 - (hud.yaw * 180) / Math.PI}) scale(${u})`}>
        <path d="M0 -50L36 40L0 22L-36 40Z" fill="#17324b" stroke="#fff" strokeWidth="10" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

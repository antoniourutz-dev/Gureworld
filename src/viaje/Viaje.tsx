import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Anchor, ArrowDown, ArrowRight, ArrowUp, BookOpen, Car as CarIcon, Check, ChevronsUp, Compass, DoorOpen, Droplets, Hand, LifeBuoy, Lightbulb, Lock, LogOut, MailOpen, Map as MapIcon, MessageCircle, Octagon, Palette, Plane as PlaneIcon, Sailboat, Sparkles, Star, X } from 'lucide-react';
import * as THREE from 'three';
import { Rotor } from './Rotor';
import { AskBox } from '../aventura/AskBox';
import { askFor, lampNames, type Ask, type LampId, subjectOf } from '../aventura/lamps';
import { dim, levelOf, today } from '../aventura/progress';
import { Pace } from '../engine/Pace';
import { Plainer } from '../engine/Opening';
import { seeded, shuffle, tx, type Text } from '../grand/logic/util';
import { HeroFace } from '../hero/HeroFace';
import { KimuButton, KimuDock } from '../kimu/KimuButton';
import { kimu, useKimu, useTopic } from '../kimu/store';
import type { PhoneItem } from '../ui/PhoneHud';
import { PlaceMenu } from '../ui/PlaceMenu';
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
import './vela/vela.css';
import { joinJob, loadJob, names as villageNames, roadJob, sumJob } from './jobs';
import { lanesOn, seaWay } from './craft';
import { findOf, finds } from './finds';
import { docks, groundAt, isleAt, ledges, pads, roads, strips, villageIds, villages, type AirId, type DockId, type IsleId } from './land';
import { besideCar, newCar } from './motion';
import { at as stepAt, choose, cupStars, discover, finishErrand, finishStep, free as freeOf, hasBoat, hasCar, hasHeli, hoist, landed, named as namedOf, opened, paints, practise, raced, repaint, sailor, told, type Gain } from './progress';
import { Chopper, Launch } from './scene/Craft';
import { Blazes, Channels, Litter, Marks, Signals, Whales } from './scene/Quest';
import { Beacon, Boats, Fireworks, Flock, Gates, Guide, Gulls, looks, People, ringColors, Signs, Slope, Socks, Weather } from './scene/Life';
import { day, dusk, Heaven, Lands, Meadow, Puffs, Rocks, Sea, Sun, Woods } from './scene/Land';
import { Biplane, Car } from './scene/Models';
import { Buildings } from './scene/Towns';
import { PartDots, VelaWorld } from './scene/Vela';
import { Sim, Walker, type Event, type Hud } from './Sim';
import { errand, letterHelp, letters, people, type Step, type Who } from './story';
import { atSchool, castOff, getOut, goHome, moor, newPlay, stepOut, takeOff, type Play } from './store';
import { chartJob, fillJob, radio, songJob, sortJob, taleIds, tales, type TaleId } from './tales';
import { isOut, out, parked, pool, spotOf, type SpotId } from './towns';
import { ground, starsFor, type Run, type Sign } from './vela/course';
import { Helm } from './vela/Helm';
import type { PartId } from './vela/learn';
import { Club, Gear, Knot, Parts, Result, Rules, type Cup } from './vela/Panels';
import { Chart as SeaChart, Fill, Join, Letter, Load, Road, Song, Sort, Sum } from './Work';

type P = SavedGameState['pedagogical'];
interface Props {
  p: P;
  lang: AppLanguage;
  avatar: AvatarCustomization;
  quality: GraphicsQuality;
  volume: number;
  commit: <T extends { next: P }>(f: (p: P) => T) => T;
  close: () => void;
  switches: PhoneItem[];
}
const places: Record<IsleId, Text> = {
  harana: tx('Tu valle', 'Zure harana', 'Your valley'),
  haizealde: tx('Haizealde', 'Haizealde', 'Haizealde'),
  suharri: tx('Isla del volcán', 'Sumendiaren uhartea', 'Volcano island'),
  balea: tx('Isla Balea', 'Balea uhartea', 'Balea island'),
};
/** Island of a place of the story. Places at sea belong to the pier they are reached from. */
const isleFor = (id: SpotId): IsleId => (isOut(id) ? (out[id].by === 'boat' ? 'balea' : 'haizealde') : (isleAt(spotOf(id).x, spotOf(id).z) ?? 'haizealde'));
const nearDock = (p: { x: number; z: number }) => (Object.keys(docks) as DockId[]).reduce((a, b) => (Math.hypot(docks[a].x - p.x, docks[a].z - p.z) <= Math.hypot(docks[b].x - p.x, docks[b].z - p.z) ? a : b));
type Panel = { kind: 'step'; part: 'say' | 'job' | 'after'; line: number; n?: number } | { kind: 'plan'; to: AirId; lamp: LampId; story: boolean } | { kind: 'plane' } | { kind: 'landed'; stars: number; right: number; asked: number } | { kind: 'car' } | { kind: 'end'; tale: TaleId } | { kind: 'trip'; by: 'boat' | 'heli' } | { kind: 'brief'; to: DockId; lamp: LampId } | { kind: 'tales' } | { kind: 'notebook' } | { kind: 'find'; id: string } | { kind: 'club' } | { kind: 'cup'; cup: Cup } | null;
interface Flight {
  by: 'plane' | 'boat' | 'heli';
  to: IsleId;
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
export default function Viaje({ p, lang, avatar, quality, volume, commit, close, switches }: Props) {
  const t = translator(lang),
    phone = usePhone(),
    v = p.viaje,
    now = today();
  const g = useRef<Play>(null as unknown as Play);
  if (!g.current) {
    const s = tales[v.tale].steps[stepAt(v)],
      isle: IsleId = v.tale === 'vela' ? 'haizealde' : v.step === 0 ? 'harana' : s ? isleFor(s.at) : 'haizealde';
    g.current = newPlay(isle === 'balea' ? 'haizealde' : isle, isle);
    if (v.tale === 'vela') atSchool(g.current, s?.at === 'berth' ? 'berth' : 'club');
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
    [plain, setPlain] = useState(false),
    [soft, setSoft] = useState(false),
    [ready, setReady] = useState(false),
    [party, setParty] = useState(false);
  const low = quality === 'low' || soft;
  const free = freeOf(v),
    tale = tales[v.tale],
    index = stepAt(v),
    list = useMemo(() => (free ? errand(v.errands) : tale.steps), [free, v.errands, tale]),
    step: Step = free ? list[Math.min(part, 1)] : tale.steps[index];
  /** Free travel by boat or by helicopter to another island. */
  const [trip, setTrip] = useState<DockId | null>(null),
    [left, setLeft] = useState(6),
    [wet, setWet] = useState(0);
  const helper = useKimu();
  const seed = useRef(Math.floor(Math.random() * 1e6)),
    round = useRef(0),
    lastAsk = useRef('');
  const said = panel?.kind === 'step' && panel.part === 'after' && step.job.do === 'join' ? step.job.village : null,
    nameSet = useMemo(() => new Set(said ? [...namedOf(v), said] : namedOf(v)), [v.step, said]);
  const flightRef = useRef(flight);
  flightRef.current = flight;
  const level = (lamp: LampId) => levelOf(p.aventura, subjectOf(lamp));

  // The world follows the story.
  useEffect(() => {
    const q = g.current,
      s = spotOf(step.at),
      sea = isOut(step.at) ? out[step.at as 'song'] : null,
      job = step.job.do;
    q.step = step;
    q.tale = v.tale;
    q.named = nameSet;
    q.found = new Set(v.finds);
    q.burning = job === 'douse';
    if (v.tale === 'whale') q.calf.mode = job === 'song' ? 'alone' : job === 'lead' ? 'follow' : q.calf.mode === 'home' ? 'home' : 'away';
    else q.calf.mode = 'away';
    const go = (id: string, p: { x: number; z: number }, r: number) => (q.target = { id, x: p.x, z: p.z, r, go: true }),
      isle = isleFor(step.at);
    if (q.mode === 'vela') {
      // The marks on the water set their own target.
    } else if (q.mode === 'sail') {
      const f = job === 'clean' && !trip ? q.floats.filter((x) => !x.got).sort((x, y) => Math.hypot(x.x - q.boat.x, x.z - q.boat.z) - Math.hypot(y.x - q.boat.x, y.z - q.boat.z))[0] : null;
      if (trip) go('dock', docks[trip], 14);
      else if (f) q.target = { id: 'float', x: f.x, z: f.z, r: 4 };
      else if (sea?.by === 'boat') q.target = { id: step.at, x: s.x, z: s.z, r: s.r };
      else go('dock', docks[step.job.do === 'sail' ? step.job.to : isle === 'harana' ? 'haizealde' : isle], 14);
    } else if (q.mode === 'heli') {
      if (trip) go('pad_', pads[trip], 14);
      else if (job === 'rescue') q.target = null;
      else if (job === 'douse') {
        const f = q.fires.filter((x) => x.out < 1).sort((x, y) => Math.hypot(x.x - q.heli.x, x.z - q.heli.z) - Math.hypot(y.x - q.heli.x, y.z - q.heli.z))[0],
          to = q.water && f ? f : pool;
        go(q.water ? 'fire' : 'pool', to, 12);
        q.want = { x: to.x, z: to.z, up: q.water ? 26 : 5 };
      } else if (step.at === 'pad') q.target = { id: 'pad', x: pads.haizealde.x, z: pads.haizealde.z, r: 16 };
      else go('pad_', pads[isle === 'harana' ? 'haizealde' : isle], 14);
      if (job !== 'douse' && job !== 'rescue') q.want = null;
    } else {
      const e = q.mode === 'drive' ? q.car : q.feet,
        here = isleAt(e.x, e.z) ?? 'haizealde';
      // Letters are found by reading, so the light only shows the village.
      if (here === isle && !sea) q.target = job === 'letter' ? { id: step.at, x: villages.sagardi.x, z: villages.sagardi.z, r: 12 } : { id: step.at, x: s.x, z: s.z, r: s.r };
      else if (here !== 'harana' && sea?.by === 'heli') go('padgo', q.heli, 5);
      else if (here !== 'harana' && (here === 'balea' || isle === 'balea' || sea)) go('dockgo', docks[here].on, 6);
      else if (here === q.field) q.target = { id: 'strip', x: parked[q.field].x, z: parked[q.field].z, r: 9 };
      else if (here !== 'harana') go('dockgo', docks[here].on, 6);
    }
    // Loading comes before the step that carries it.
    let cargo: Play['cargo'] = null;
    if (v.tale === 'names') for (let i = 0; i < (free ? part : v.step); i++) if (list[i].cargo !== undefined) cargo = list[i].cargo ?? null;
    q.cargo = cargo;
    setSlip(0);
    // The curtain counts too: behind it the player is taken to another island.
  }, [step, nameSet, hud?.mode, flight === null, trip, left, wet, v.finds, dark]);
  const busy = !!panel || helper.open;
  useEffect(() => {
    g.current.busy = busy;
    g.current.panel = panel?.kind === 'plan' || (panel?.kind === 'step' && panel.part === 'job') || panel?.kind === 'find' || panel?.kind === 'brief';
    g.current.parts = panel?.kind === 'step' && panel.part === 'job' && step.job.do === 'parts';
    const away = g.current.mode === 'sail' || g.current.mode === 'heli' || g.current.mode === 'fly' || g.current.mode === 'vela';
    g.current.talk = away ? null : panel?.kind === 'step' || (panel?.kind === 'plan' && panel.story) || panel?.kind === 'end' ? step.at : null;
    g.current.act = panel?.kind === 'step' || panel?.kind === 'plan' ? 'talk' : 'none';
    if (panel) g.current.input = { x: 0, y: 0, run: false, jump: false, brake: false, lift: 0 };
  }, [panel, step, busy]);

  const tell = useCallback((text: Text) => setNote((n) => ({ text, n: (n?.n ?? 0) + 1 })), []);
  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(null), 5200);
    return () => clearTimeout(id);
  }, [note]);
  // A village with its name back has a new story to tell.
  const names = useRef(namedOf(v).length);
  useEffect(() => {
    const n = namedOf(v),
      t2 = n.length > names.current && taleIds.find((k) => tales[k].after === n[n.length - 1] && !stepAt(v, k));
    names.current = n.length;
    if (!t2) return;
    const id = setTimeout(() => tell(tx(`¡Nueva aventura! Toca arriba para verla: «${tales[t2].title.es}».`, `Abentura berria! Ukitu goian ikusteko: «${tales[t2].title.eu}».`, `New adventure! Tap at the top to see it: “${tales[t2].title.en}”.`)), 1800);
    return () => clearTimeout(id);
  }, [v.step]);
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
    // Never the same one twice in a row.
    for (let i = 0; i < 12 && a.text.es === lastAsk.current; i++) a = askFor(lamp, level(lamp), seeded(seed.current + round.current++ * 97));
    // Rings hold short answers, and everything in the air is read, not heard.
    if (flying) for (let i = 0; i < 30 && (a.options.length !== 3 || a.sound || a.options.some((o) => o[lang].length > 17) || a.text[lang].length > 120); i++) a = askFor(lamp, level(lamp), seeded(seed.current + round.current++ * 97));
    lastAsk.current = a.text.es;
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
      reward(commit((q) => finishStep(q, index, v.tale)));
      AudioManager.playDiscovery();
    }
  }, [free, part, v.errands, index, v.tale, commit, reward]);

  function talk() {
    const q = g.current,
      s = spotOf(step.at);
    if (q.mode === 'sail') {
      q.boat.v = 0;
      q.auto = false;
      return setPanel({ kind: 'step', part: step.say.length ? 'say' : 'job', line: 0 });
    }
    if (q.mode === 'heli') stepOut(q);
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
  // ---- Sailing course ----
  const dots = useRef<Partial<Record<PartId, HTMLElement | null>>>({});
  /** Every change between land and sea happens behind a curtain. */
  function curtain(f: () => void) {
    if (dark) return;
    setDark(true);
    setTimeout(() => {
      f();
      setTimeout(() => setDark(false), 260);
    }, 380);
  }
  function embark(run: Run) {
    setPanel(null);
    curtain(() => {
      setFlight(null);
      setTrip(null);
      // Beginners get help with the sail in a race, and can switch it off.
      castOff(g.current, run, run.kind === 'race' && level('bela') === 0);
    });
  }
  const race = (i: number) => embark({ kind: 'race', i, level: level('bela'), seed: Math.floor(Math.random() * 1e6) });
  const shore = (where: 'club' | 'berth') =>
    curtain(() => {
      setPanel(null);
      atSchool(g.current, where);
    });
  /** The course can be taken before the first flight: afterwards the story waits in the valley. */
  function leaveClub() {
    setPanel(null);
    if (v.tale === 'names' && v.step === 0 && g.current.mode === 'walk' && g.current.field !== 'harana') curtain(() => goHome(g.current));
  }
  function onSign(e: Sign) {
    const q = g.current,
      x = q.vela;
    if (!x) return;
    switch (e.kind) {
      case 'passed':
        AudioManager.playRingPass(x.at);
        q.cheer = 0.9;
        return;
      case 'hold':
        AudioManager.playSuccess();
        q.cheer = 1.2;
        return;
      case 'wrong':
        AudioManager.playError();
        return tell(tx('La boya se deja a babor, tu izquierda. Da la vuelta y pasa otra vez.', 'Buia ababorrean utzi behar da, zure ezkerrean. Itzuli eta pasatu berriro.', 'Leave the buoy to port, on your left. Go back and round it again.'));
      case 'count':
        return AudioManager.playPianoNote(523, 0.6, 0.16, 'crystal');
      case 'gun':
        // Two voices, like a horn.
        AudioManager.playPianoNote(220, 0.9, 0.9, 'piano');
        AudioManager.playPianoNote(277, 0.9, 0.9, 'piano');
        return tell(tx('¡Salida!', 'Irteera!', 'Go!'));
      case 'early':
        AudioManager.playError();
        return tell(tx('¡Has salido antes de la bocina! Sumas 5 segundos.', 'Turuta baino lehen irten zara! 5 segundo gehiago.', 'You started before the horn! 5 seconds are added.'));
      case 'foul':
        AudioManager.playError();
        q.shake = 0.5;
        return tell(tx(`${e.who} tenía preferencia. Te tocaba apartarte.`, `${e.who} lehentasuna zuen. Zuri zegokizun baztertzea.`, `${e.who} had right of way. You had to keep clear.`));
      case 'touch':
        AudioManager.playFootstep(true, 'wood');
        q.shake = 0.3;
        return tell(tx('Tenías preferencia: el otro barco debía apartarse.', 'Lehentasuna zenuen: beste ontziak baztertu behar zuen.', 'You had right of way: the other boat had to keep clear.'));
      case 'slam':
        AudioManager.playFootstep(true, 'wood');
        q.shake = 0.6;
        return tell(tx('¡Zas! La botavara ha cruzado de golpe. Caza la escota antes de girar.', 'Danba! Botabara kolpean pasatu da. Bildu eskota biratu aurretik.', 'Bang! The boom flew across. Pull in the sheet before you turn.'));
      case 'tack':
      case 'gybe':
        return AudioManager.playSplash();
      case 'done':
        q.cheer = 2;
        AudioManager.playDiscovery();
        if (x.shown) {
          // Kimu has shown it: now it is the pupil's turn.
          const run = x.run;
          tell(tx('Así se hace. ¡Ahora te toca a ti!', 'Horrela egiten da. Orain zure txanda!', 'That is how it is done. Now it is your turn!'));
          return void setTimeout(() => g.current.vela === x && embarkRef.current(run), 1600);
        }
        learnt('bela')(0);
        return void setTimeout(() => g.current.vela === x && setPanel({ kind: 'step', part: 'after', line: 0 }), 1500);
      case 'finish': {
        const i = (x.run as { i: number }).i,
          stars = starsFor(e.place);
        q.cheer = 3;
        AudioManager.playDiscovery();
        setPanel({ kind: 'cup', cup: { i, place: e.place, time: e.time, early: x.early, best: v.times[i], stars } });
        reward(commit((p0) => raced(p0, i, stars, e.time)));
      }
    }
  }
  const embarkRef = useRef(embark);
  embarkRef.current = embark;
  const signRef = useRef(onSign);
  signRef.current = onSign;
  // One lesson leads to the next without leaving the water.
  const lesson = useRef(step.id);
  useEffect(() => {
    if (lesson.current === step.id) return;
    lesson.current = step.id;
    if (g.current.mode !== 'vela' || v.tale !== 'vela') return;
    if (step.at === 'berth') setPanel({ kind: 'step', part: 'say', line: 0 });
    else shore('club');
  }, [step]);
  // ---- Boat ----
  function setSail(to: DockId | null, lamp: LampId, story: boolean) {
    const q = g.current;
    q.mode = 'sail';
    q.look = { yaw: 0, pitch: 0.2, idle: 9 };
    q.laneAt = 0;
    q.pick = null;
    q.lanes = to ? lanesOn(seaWay(q.boat, docks[to])) : [];
    setTrip(to && !story ? to : null);
    setFlight(to && q.lanes.length ? { by: 'boat', to, story, lamp, ask: newAsk(lamp, true), slips: 0, right: 0, asked: 0, told: null } : null);
    setPanel(null);
    AudioManager.playHoverToggle(true);
  }
  function ashore(id: DockId) {
    if (dark) return;
    setDark(true);
    setTimeout(() => {
      moor(g.current, id);
      setFlight(null);
      setTrip(null);
      if (step.job.do === 'sail' && step.job.to === id) doneStep();
      setTimeout(() => setDark(false), 220);
    }, 380);
  }
  const ashoreRef = useRef(ashore);
  ashoreRef.current = ashore;
  // The calf follows as soon as the boat is ready to lead it.
  useEffect(() => {
    const q = g.current;
    if (step.job.do !== 'lead' || q.mode !== 'sail') return;
    q.lanes = lanesOn(seaWay(q.boat, out.mother), 2);
    q.laneAt = 0;
    q.pick = null;
    if (q.lanes.length) setFlight({ by: 'boat', to: 'haizealde', story: true, lamp: step.job.lamp, ask: newAsk(step.job.lamp, true), slips: 0, right: 0, asked: 0, told: null });
  }, [step, hud?.mode === 'sail']);

  // ---- Helicopter ----
  function lift() {
    const q = g.current;
    q.mode = 'heli';
    q.look = { yaw: 0, pitch: 0.24, idle: 9 };
    setPanel(null);
    AudioManager.playHoverToggle(true);
  }
  useEffect(() => {
    if (step.job.do !== 'rescue') return;
    const q = g.current,
      m = radio(level('altuera'), seeded(seed.current + index * 53), q.saved);
    q.places = m.places;
    q.right = m.ask.right;
    q.pick = null;
    setFlight({ by: 'heli', to: 'haizealde', story: true, lamp: 'altuera', ask: m.ask, slips: 0, right: 0, asked: 0, told: null });
  }, [step]);
  function winch() {
    const q = g.current,
      f = flight!;
    q.auto = false;
    q.pick = null;
    if (q.over === f.ask.right) {
      q.winch = { at: q.places[q.over], t: 0 };
      q.heli.v = 0;
      AudioManager.playSuccess();
      reward(commit((x) => practise(x, 'altuera', f.slips, now)));
      setFlight({ ...f, told: 'good' });
    } else {
      AudioManager.playError();
      setFlight({ ...f, told: 'bad', slips: f.slips + 1 });
      kimu.nudge('stuck');
    }
  }
  function act() {
    const q = g.current;
    if (panel || q.mode === 'fly') return;
    switch (q.near) {
      case 'dinghy':
        if (sailor(v)) return setPanel({ kind: 'club' });
        if (v.tale === 'vela') return tell(step.goal);
        commit((x) => choose(x, 'vela'));
        return tell(tx('¡Empieza el cursillo de vela! Habla con Garazi.', 'Bela-ikastaroa hasi da! Hitz egin Garazirekin.', 'The sailing course begins! Talk to Garazi.'));
      case 'boat':
        if (!hasBoat(v)) return tell(opened(v, 'whale') ? tx('Itxaso presta su lancha en la aventura de la ballena. Toca arriba.', 'Itxasok balearen abenturan uzten du txalupa. Ukitu goian.', 'Itxaso lends her launch in the whale adventure. Tap at the top.') : tx('Es la lancha de Itxaso. Primero hay que devolver el nombre al puerto.', 'Itxasoren txalupa da. Lehenik portuari izena itzuli behar zaio.', 'It is Itxaso’s launch. First the harbour needs its name back.'));
        if (['clean', 'song', 'lead'].includes(step.job.do)) return setSail(null, 'itsaso', true);
        if (step.job.do === 'sail') return talk();
        return setPanel({ kind: 'trip', by: 'boat' });
      case 'ashore':
        return ashore(nearDock(q.boat));
      case 'heli':
        if (!hasHeli(v)) return tell(opened(v, 'summit') ? tx('Oier te dejará pilotar en la aventura de la cumbre. Toca arriba.', 'Oierrek gailurreko abenturan utziko dizu pilotatzen. Ukitu goian.', 'Oier will let you fly in the summit adventure. Tap at the top.') : tx('Es el helicóptero de rescate de Oier.', 'Oierren erreskate-helikopteroa da.', 'It is Oier’s rescue helicopter.'));
        if (step.job.do === 'rescue' || step.job.do === 'douse') return lift();
        return setPanel({ kind: 'trip', by: 'heli' });
      case 'leave':
        stepOut(q);
        setTrip(null);
        AudioManager.playHoverToggle(false);
        return;
      case 'winch':
        return winch();
      case 'fill':
        q.auto = false;
        q.heli.v = 0;
        return setPanel({ kind: 'step', part: 'job', line: 0 });
      case 'drop':
        q.drop = { ...q.fires[q.over], t: 0, fire: q.over };
        q.water = false;
        q.auto = false;
        AudioManager.playSplash();
        setWet((n) => n + 1);
        return;
      case 'find':
        if (q.find) {
          AudioManager.playKimuChirp();
          setPanel({ kind: 'find', id: q.find });
        }
        return;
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
        Object.assign(q.feet, besideCar(q.car));
        q.feet.y = groundAt(q.feet.x, q.feet.z);
        q.feet.yaw = q.car.yaw;
        q.look = { yaw: q.car.yaw + Math.PI, pitch: 0.24, idle: 9 };
        AudioManager.playHoverToggle(false);
      }
    }
  }
  const actRef = useRef(act);
  actRef.current = act;

  /** One of the three answers: a ring, a channel or a smoke on the mountain. */
  function pickOne(i: number) {
    const q = g.current;
    if (q.mode === 'fly' && q.plane) q.plane.ring = i;
    else if (q.mode === 'sail') q.pick = i;
    else if (q.mode === 'heli' && step.job.do === 'rescue') {
      const l = ledges[q.places[i]];
      q.pick = i;
      q.want = { x: l.x, z: l.z, up: 10 };
      q.auto = true;
    }
  }
  const chooseRef = useRef(pickOne);
  chooseRef.current = pickOne;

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
      q.input.lift = q.mode === 'heli' ? (has('Space', 'KeyR') ? 1 : 0) - (has('ShiftLeft', 'ShiftRight', 'KeyC') ? 1 : 0) : 0;
      // Walking at full stick is running; keys walk unless Shift is held.
      if (q.mode === 'walk' && !q.input.run) {
        const l = Math.hypot(q.input.x, q.input.y);
        if (l) {
          q.input.x *= 0.9 / l;
          q.input.y *= 0.9 / l;
        }
      }
      if (q.auto && (q.input.x || q.input.y || q.input.brake || q.input.lift)) q.auto = false;
    };
    const press = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.('input, textarea')) return;
      if (e.code === 'Escape') return setPanel((o) => (o && ['plane', 'car', 'trip', 'tales', 'notebook', 'club'].includes(o.kind) ? null : o));
      if (g.current.busy) return;
      if (/^(Arrow|Key[WASD]|Space)/.test(e.code)) e.preventDefault();
      if (!e.repeat && (e.code === 'KeyE' || e.code === 'Enter')) {
        e.preventDefault();
        return actRef.current();
      }
      if (!e.repeat && e.code === 'Space' && g.current.mode === 'walk') g.current.input.jump = true;
      if (!e.repeat && /^Digit[123]$/.test(e.code)) chooseRef.current(Number(e.code.slice(5)) - 1);
      if (!e.repeat && e.code === 'KeyK') return kimu.open();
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
    setFlight({ by: 'plane', to, story, lamp, ask: newAsk(lamp, true), slips: 0, right: 0, asked: 0, told: null });
    setPanel(null);
    AudioManager.playHoverToggle(true);
  }
  const news = useCallback(
    (e: Event) => {
      const f = flightRef.current,
        q = g.current;
      if (e.kind === 'vela') return signRef.current(e.sign);
      if (e.kind === 'moor') return ashoreRef.current(e.dock);
      if (e.kind === 'got') {
        AudioManager.playPianoNote(420 + (6 - e.left) * 60, 0.6, 0.3, 'crystal');
        setLeft(e.left);
        if (!e.left) {
          q.auto = false;
          q.boat.v *= 0.3;
          setTimeout(() => setPanel({ kind: 'step', part: 'job', line: 0 }), 900);
        }
        return;
      }
      if (e.kind === 'meet') {
        q.cheer = 4;
        q.auto = false;
        q.boat.v *= 0.4;
        AudioManager.playDiscovery();
        setFlight(null);
        setTimeout(() => setPanel({ kind: 'step', part: 'after', line: 0 }), 4600);
        return;
      }
      if (e.kind === 'winched') {
        q.cheer = 1.6;
        return setPanel({ kind: 'step', part: 'job', line: 0 });
      }
      if (e.kind === 'out') {
        AudioManager.playSuccess();
        setWet((n) => n + 1);
        if (!e.left) doneRef.current();
        else tell(tx(e.left === 1 ? '¡Bien! Queda un fuego.' : `¡Bien! Quedan ${e.left} fuegos.`, e.left === 1 ? 'Ondo! Su bat geratzen da.' : `Ondo! ${e.left} su geratzen dira.`, e.left === 1 ? 'Well done! One fire left.' : `Well done! ${e.left} fires left.`));
        return;
      }
      if (e.kind === 'down') return;
      if (!f) return;
      if (e.kind === 'lane') {
        if (e.lane === null) setFlight({ ...f, told: 'none' });
        else if (e.lane === f.ask.right) {
          AudioManager.playRingPass(q.laneAt + f.right);
          q.cheer = 1.4;
          reward(commit((x) => practise(x, f.lamp, f.slips, now)));
          setFlight({ ...f, told: 'good', right: f.right + (f.slips ? 0 : 1), asked: f.asked + 1 });
          setTimeout(() => {
            const n = flightRef.current;
            if (n?.by === 'boat' && g.current.mode === 'sail') setFlight({ ...n, told: null, slips: 0, ask: newAsk(n.lamp, true) });
          }, 2300);
        } else {
          AudioManager.playError();
          kimu.nudge('stuck');
          setFlight({ ...f, told: 'bad', slips: f.slips + 1, asked: f.asked + (f.slips ? 0 : 1) });
        }
        return;
      }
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
    [commit, newAsk, now, reward, tell],
  );
  const doneRef = useRef(doneStep);
  doneRef.current = doneStep;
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
    // Under sail the stick is the tiller and nothing else: the sheet has its own place.
    q.input.y = q.mode === 'vela' ? 0 : calm((-dy * c) / R);
    if (q.auto && Math.hypot(q.input.x, q.input.y) > 0.4) q.auto = false;
  };
  const hold = (k: 1 | -1) => ({
    onPointerDown: () => {
      g.current.input.lift = k;
      g.current.auto = false;
    },
    onPointerUp: () => (g.current.input.lift = 0),
    onPointerCancel: () => (g.current.input.lift = 0),
    onPointerLeave: () => (g.current.input.lift = 0),
  });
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
    const r = seeded(seed.current + (free ? v.errands * 31 + part : index + v.tale.length * 40 + wet * 17) * 131 + 7),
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
      case 'chart':
        return { job: chartJob(level('mapa'), r), lamp: 'mapa' as LampId };
      case 'clean':
        return { job: { kind: 'sort' as const, list: sortJob(r) }, lamp: 'itsaso' as LampId };
      case 'song':
        return { job: { kind: 'song' as const, notes: songJob(level('doinu'), r) }, lamp: 'itsaso' as LampId };
      case 'douse':
        return { job: fillJob(level('zatiki'), r), lamp: 'zatiki' as LampId };
      case 'gear':
      case 'parts':
      case 'knot':
      case 'rules':
        return { job: { kind: j.do, level: level('bela'), seed: Math.floor(r() * 1e6) }, lamp: 'bela' as LampId };
      default:
        return null;
    }
    // The numbers stay as they are while the step lasts, even if the level moves.
  }, [step, wet]);
  const askLamp: LampId | null = step.job.do === 'ask' ? step.job.lamp : step.job.do === 'rescue' ? 'laguntza' : null;
  const stepAsk = useMemo(() => (panel?.kind === 'step' && askLamp ? newAsk(askLamp) : null), [panel?.kind === 'step' && panel.part === 'job' ? (panel.n ?? 0) : -1, step]);
  const planAsk = useMemo(() => (panel?.kind === 'plan' || panel?.kind === 'brief' ? newAsk(panel.lamp) : null), [panel?.kind]);
  const found = panel?.kind === 'find' ? findOf(panel.id)! : null;
  const findAsk = useMemo((): Ask | null => {
    if (!found) return null;
    const options = shuffle(seeded(seed.current + found.id.length), found.options);
    return { text: found.ask, options, right: options.indexOf(found.options[0]), hint: found.fact, steps: [found.why] };
  }, [found]);
  const learnt = (lamp: LampId) => (slips: number) => reward(commit((q) => practise(q, lamp, slips, now)));
  function afterSay() {
    const j = step.job;
    if (j.do === 'talk') {
      setPanel(null);
      doneStep();
      if (step.id === 'car') tell(tx('El coche rojo es tuyo. Sigue las flechas.', 'Auto gorria zurea da. Jarraitu geziei.', 'The red car is yours. Follow the arrows.'));
    } else if (j.do === 'drill') embark({ kind: 'drill', id: j.id });
    else if (j.do === 'race') race(0);
    else if (j.do === 'sail') setSail(j.to, j.lamp, true);
    else if (j.do === 'fly') setPanel({ kind: 'plan', to: j.to, lamp: j.lamp, story: true });
    else if (j.do === 'end') {
      if (v.tale === 'names') setParty(true);
      g.current.cheer = 9;
      AudioManager.playDiscovery();
      setPanel({ kind: 'end', tale: v.tale });
    } else setPanel({ kind: 'step', part: 'job', line: 0 });
  }
  function afterJob() {
    if (step.job.do === 'douse') {
      // The bucket is full: now to the fire.
      g.current.water = true;
      setWet((n) => n + 1);
      return setPanel(null);
    }
    if (step.job.do === 'rescue') setFlight(null);
    if (step.after) return setPanel({ kind: 'step', part: 'after', line: 0 });
    setPanel(null);
    doneStep();
  }

  const lamps = useMemo(() => {
    // Free flights bring back what is about to be forgotten.
    const due = dim(p.aventura, now).filter((id) => !['doinu', 'bira', 'french', 'english'].includes(id));
    return due.length ? due : [...tales.names.lamps];
  }, [p.aventura.lamps]);
  const lampNow = () => lamps[Math.floor(Math.random() * lamps.length)];
  const m = (n: number) => (n >= 95 ? (lang === 'en' ? (n / 100).toFixed(1) : (n / 100).toFixed(1).replace('.', ',')) + ' km' : Math.round(n / 5) * 50 + ' m');
  const label: Record<string, { text: string; icon: React.ReactNode }> = {
    talk: { text: g.current.target?.id === 'strip' && step.at !== 'strip' ? t('Volar', 'Hegan egin', 'Fly') : t(`Hablar con ${people[step.who].name}`, `Hitz egin: ${people[step.who].name}`, `Talk to ${people[step.who].name}`), icon: <Hand size={22} /> },
    letter: { text: t('Entregar aquí', 'Hemen utzi', 'Deliver here'), icon: <MailOpen size={22} /> },
    car: { text: t('Subir al coche', 'Autora igo', 'Get in the car'), icon: <CarIcon size={22} /> },
    out: { text: t('Bajar del coche', 'Autotik jaitsi', 'Get out'), icon: <DoorOpen size={22} /> },
    plane: { text: t('Volar', 'Hegan egin', 'Fly'), icon: <PlaneIcon size={22} /> },
    boat: { text: t('Subir a la lancha', 'Txalupara igo', 'Get on the launch'), icon: <Sailboat size={22} /> },
    ashore: { text: t('Atracar', 'Atrakatu', 'Moor'), icon: <Anchor size={22} /> },
    heli: { text: t('Subir al helicóptero', 'Helikopterora igo', 'Get in the helicopter'), icon: <Rotor size={24} /> },
    leave: { text: t('Bajar', 'Jaitsi', 'Get out'), icon: <DoorOpen size={22} /> },
    winch: { text: t('Bajar el cable', 'Kablea jaitsi', 'Lower the rope'), icon: <LifeBuoy size={22} /> },
    fill: { text: t('Llenar el cubo', 'Ontzia bete', 'Fill the bucket'), icon: <Droplets size={22} /> },
    drop: { text: t('¡Soltar el agua!', 'Ura bota!', 'Drop the water!'), icon: <Droplets size={22} /> },
    dinghy: { text: t('Escuela de vela', 'Bela-eskola', 'Sailing school'), icon: <Sailboat size={22} /> },
    find: { text: t('Mirar con Kimu', 'Begiratu Kimurekin', 'Look with Kimu'), icon: <Sparkles size={22} /> },
  };
  const near = hud?.near && !panel ? label[hud.near] : null;
  const sky = party ? dusk : day;
  const asking =
    !!flight &&
    !!hud &&
    (flight.by === 'plane'
      ? hud.mode === 'fly' && (hud.phase === 'gate' || hud.phase === 'climb') && !(hud.gate >= (g.current.route?.gates.length ?? 0))
      : flight.by === 'boat'
        ? hud.mode === 'sail' && (hud.lane !== null || flight.told === 'good')
        : hud.mode === 'heli' && step.job.do === 'rescue');
  useEffect(() => {
    g.current.open = !!asking && flight?.told !== 'good';
  }, [asking, flight?.told]);
  const words = useMemo(() => (flight && flight.told !== 'good' ? flight.ask.options.map((o) => o[lang]) : null), [flight?.ask, flight?.told === 'good', lang]);
  const dpr = Math.min(typeof devicePixelRatio === 'number' ? devicePixelRatio : 1, low ? 1 : quality === 'high' ? 2 : 1.6) * res;
  const flying = hud?.mode === 'fly',
    chosen = hud?.mode === 'fly' ? hud.ring : (hud?.pick ?? null);

  // ---- What Kimu knows about this moment ----
  const via = hud ? g.current.target?.id : undefined;
  const goal: Text = trip
    ? tx(`Rumbo a: ${places[trip].es}`, `Norabidea: ${places[trip].eu}`, `Heading for: ${places[trip].en}`)
    : via === 'strip' && step.at !== 'strip'
      ? tx('Vuela para seguir', 'Hegan egin jarraitzeko', 'Fly to go on')
      : via === 'dockgo'
        ? tx('Ve al muelle: hay que ir en barco', 'Joan kaira: itsasontziz joan behar da', 'Go to the pier: you have to go by boat')
        : via === 'padgo'
          ? tx('Sube al helicóptero', 'Igo helikopterora', 'Get in the helicopter')
          : via === 'dock' && step.job.do !== 'sail'
            ? tx('Vuelve al muelle', 'Itzuli kaira', 'Go back to the pier')
            : via === 'pool'
              ? tx('Llena el cubo en el mar', 'Bete ontzia itsasoan', 'Fill the bucket at sea')
              : via === 'fire'
                ? tx('Suelta el agua sobre el fuego', 'Bota ura suaren gainera', 'Drop the water on the fire')
                : step.job.do === 'clean' && hud?.mode === 'sail'
                  ? tx(`Recoge lo que flota: quedan ${left}`, `Jaso flotatzen duena: ${left} geratzen dira`, `Pick up what floats: ${left} left`)
                  : step.goal;
  const ways: Record<Play['mode'], Text[]> = {
    walk: [touch ? tx('Mueve el mando de la izquierda. Si lo llevas al borde, corres.', 'Mugitu ezkerreko palanka. Ertzeraino eramanez gero, korrika egiten duzu.', 'Move the stick on the left. Push it to the edge to run.') : tx('Flechas para andar, Mayús para correr y Espacio para saltar.', 'Geziak ibiltzeko, Maius korrika egiteko eta Zuriunea jauzi egiteko.', 'Arrows to walk, Shift to run and Space to jump.'), tx('Arrastra por la pantalla para mirar alrededor.', 'Arrastatu pantailan inguruari begiratzeko.', 'Drag on the screen to look around.')],
    drive: [touch ? tx('Mando hacia arriba: acelerar. A los lados: girar.', 'Palanka gora: azeleratu. Alboetara: biratu.', 'Stick up: speed up. Sideways: turn.') : tx('Flecha arriba para acelerar, a los lados para girar y Espacio para frenar.', 'Gora gezia azeleratzeko, alboetakoak biratzeko eta Zuriunea balaztatzeko.', 'Up arrow to speed up, side arrows to turn and Space to brake.'), tx('Sigue las flechas amarillas de la carretera.', 'Jarraitu errepideko gezi horiei.', 'Follow the yellow arrows on the road.')],
    fly: [tx('Izquierda, derecha o arriba: elige el aro de la respuesta.', 'Ezkerra, eskuina edo gora: aukeratu erantzunaren uztaia.', 'Left, right or up: choose the ring with the answer.'), tx('Para aterrizar, baja por los aros verdes.', 'Lurreratzeko, jaitsi uztai berdeetatik.', 'To land, go down through the green hoops.')],
    sail: [tx('Adelante para dar gas y a los lados para girar. El barco tarda en responder.', 'Aurrera gasa emateko eta alboetara biratzeko. Itsasontziak denbora behar du erantzuteko.', 'Forward for power and sideways to turn. A boat takes time to answer.'), tx('Pasa entre las dos boyas del color de la respuesta.', 'Pasatu erantzunaren koloreko bi buien artetik.', 'Go between the two buoys in the colour of the answer.')],
    vela: [touch ? tx('El mando es el timón. A la derecha, la escota: abajo la vela se cierra y arriba se abre.', 'Palanka lema da. Eskuinean, eskota: behean bela ixten da eta goian irekitzen da.', 'The stick is the tiller. On the right is the sheet: down closes the sail and up opens it.') : tx('Flechas a los lados para el timón. Arriba caza la escota y abajo la larga.', 'Alboetako geziak lemarako. Gorakoak eskota biltzen du eta beherakoak askatzen du.', 'Side arrows for the tiller. Up pulls in the sheet and down eases it.'), tx('En la rosca, la flecha es el viento, la zona roja no se puede navegar y la verde es el sitio de la vela.', 'Erlojuan, gezia haizea da, eremu gorrian ezin da nabigatu eta berdea belaren lekua da.', 'On the dial, the arrow is the wind, nobody can sail in the red zone and the green one is where the sail goes.')],
    heli: [touch ? tx('Las flechas de la derecha suben y bajan. El mando avanza y gira.', 'Eskuineko geziek igo eta jaitsi egiten dute. Palankak aurreratu eta biratu.', 'The arrows on the right go up and down. The stick moves and turns.') : tx('Espacio para subir y Mayús para bajar. Las flechas avanzan y giran.', 'Zuriunea igotzeko eta Maius jaisteko. Geziek aurreratu eta biratu egiten dute.', 'Space to go up and Shift to go down. The arrows move and turn.'), tx('Para aterrizar, busca suelo llano y baja despacio.', 'Lurreratzeko, bilatu leku laua eta jaitsi poliki.', 'To land, find flat ground and go down slowly.')],
  };
  function lead() {
    const q = g.current;
    if (q.mode === 'heli' && step.job.do === 'rescue' && !trip) return;
    if (q.mode !== 'walk' || !q.target) return void (q.auto = true);
    const d = Math.hypot(q.target.x - q.feet.x, q.target.z - q.feet.z);
    // Far away on the big island, Kimu brings the car.
    if (d > 95 && hasCar(v) && isleAt(q.feet.x, q.feet.z) === 'haizealde') {
      let best: { x: number; z: number; tx: number; tz: number } | null = null,
        l = 1e9;
      for (const r of roads)
        for (const c of r.p) {
          const k = Math.hypot(c.x - q.feet.x, c.z - q.feet.z);
          if (k < l) [l, best] = [k, c];
        }
      const near = Math.hypot(q.car.x - q.feet.x, q.car.z - q.feet.z) < 26;
      if (!near) q.car = newCar(best!.x, best!.z, Math.atan2(best!.tx, best!.tz));
      q.mode = 'drive';
      q.look = { yaw: 0, pitch: 0.24, idle: 9 };
      AudioManager.playHoverToggle(true);
    }
    q.auto = true;
  }
  /** Where a discovery hides: its village, once it has a name, or its island. */
  const hides = (f: { x: number; z: number }) => {
    const k = villageIds.find((id) => nameSet.has(id) && Math.hypot(villages[id].x - f.x, villages[id].z - f.z) < 95);
    return k ? villageNames[k].join : places[isleAt(f.x, f.z) ?? 'haizealde'][lang];
  };
  const tour = v.tale !== 'names' || opened(v, 'whale');
  useTopic(
    {
      base: true,
      goal,
      how: ways[hud?.mode ?? 'walk'],
      lamp: undefined,
      lead: hud?.mode === 'vela' ? (g.current.vela?.run.kind === 'drill' && !g.current.vela.over ? { label: tx('Enséñame cómo se hace', 'Erakutsi nola egiten den', 'Show me how it is done'), go: () => void (g.current.vela && (g.current.vela.shown = true)) } : null) : g.current.target ? { label: hud?.mode === 'walk' ? tx('Llévame hasta allí', 'Eraman nazazu hara', 'Take me there') : hud?.mode === 'drive' ? tx('Conduce tú, Kimu', 'Gidatu zuk, Kimu', 'You drive, Kimu') : tx('Llévanos tú, Kimu', 'Eraman gaitzazu zuk, Kimu', 'You take us, Kimu'), go: lead } : null,
      more: [
        { id: 'notebook', label: tx(`Cuaderno de Kimu (${v.finds.length}/${finds.length})`, `Kimuren koadernoa (${v.finds.length}/${finds.length})`, `Kimu’s notebook (${v.finds.length}/${finds.length})`), go: () => setPanel({ kind: 'notebook' }) },
        ...(tour ? [{ id: 'tales', label: tx('Cambiar de aventura', 'Abentura aldatu', 'Change adventure'), go: () => setPanel({ kind: 'tales' }) }] : []),
      ],
    },
    [goal.es, hud?.mode, touch, v.finds.length, tour, step, trip],
  );
  useTopic(asking && !panel && flight && flight.told !== 'good' ? { lamp: flight.lamp, level: level(flight.lamp), text: flight.ask.text, hint: flight.ask.hint, drop: null, calm: chosen !== null } : null, [asking, !!panel, flight?.ask, flight?.told === 'good', chosen === null]);
  // Walking in circles for a while means that a hand is welcome.
  const best = useRef({ d: 1e9, t: 0, key: '' });
  useEffect(() => {
    if (!hud || busy || hud.auto || hud.mode === 'fly' || hud.mode === 'vela' || hud.dist < 14) return void (best.current = { d: hud?.dist ?? 1e9, t: Date.now(), key: '' });
    const b = best.current,
      key = step.id + hud.mode + via;
    if (key !== b.key || hud.dist < b.d - 8) best.current = { d: hud.dist, t: Date.now(), key };
    else if (Date.now() - b.t > 40000) {
      kimu.nudge('lost');
      best.current = { ...b, t: Date.now() + 60000 };
    }
  }, [hud]);
  useEffect(() => {
    if (hud?.auto && helper.nudge === 'lost') kimu.nudge('');
  }, [hud?.auto]);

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
          <People g={g} low={low} teacher={v.tale === 'vela' && step.at === 'berth' ? 'berth' : 'club'} />
          <Boats />
          <Gulls />
          <Flock />
          <Socks />
          <Walker g={g} avatar={avatar} />
          <Car g={g} avatar={avatar} color={paints[v.paint].color} shown />
          <Biplane g={g} avatar={avatar} />
          <Launch g={g} avatar={avatar} />
          <Chopper g={g} avatar={avatar} />
          <VelaWorld g={g} avatar={avatar} cloth={v.cloth} lang={lang} />
          {panel?.kind === 'step' && panel.part === 'job' && step.job.do === 'parts' && <PartDots dots={dots} />}
          <Channels g={g} words={flight?.by === 'boat' ? words : null} />
          <Litter g={g} />
          {v.tale === 'whale' && <Whales g={g} />}
          {v.tale === 'summit' && (
            <>
              <Signals g={g} on={step.job.do === 'rescue'} />
              <Blazes g={g} />
            </>
          )}
          <Marks g={g} />
          <Gates g={g} words={flight?.by === 'plane' ? words : null} />
          <Slope g={g} />
          <Beacon g={g} />
          <Guide g={g} />
          {party && <Fireworks />}
          {!soft && <Pace res={res} setRes={setRes} onSlow={() => setPlain(true)} />}
          {plain && fx && !soft && <Plainer ready={() => setFx(false)} />}
          {fx && !soft && <PostFX />}
        </Canvas>
      </div>

      {/* What to do, in one line */}
      <button className="vj-exit" onClick={close} aria-label={t('Volver al valle', 'Itzuli haranera', 'Back to the valley')} data-testid="vj-exit">
        <LogOut size={22} />
      </button>
      <PlaceMenu
        className="vj-menu"
        lang={lang}
        place={t('Haizealde y las islas', 'Haizealde eta uharteak', 'Haizealde and the islands')}
        items={[
          { id: 'kimu', icon: <MessageCircle />, label: t('Pregunta a Kimu', 'Galdetu Kimuri', 'Ask Kimu'), go: kimu.open },
          { id: 'tales', icon: <MapIcon />, label: t('Aventuras', 'Abenturak', 'Adventures'), go: () => !flying && setPanel({ kind: 'tales' }) },
          { id: 'notebook', icon: <BookOpen />, label: t('Cuaderno de Kimu', 'Kimuren koadernoa', 'Kimu’s notebook'), go: () => !flying && setPanel({ kind: 'notebook' }) },
          ...switches,
          { id: 'leave', main: true, icon: <LogOut />, label: t('Volver al valle', 'Itzuli haranera', 'Back to the valley'), go: close },
        ]}
      />
      {!panel && hud?.mode === 'vela' && <Helm g={g} lang={lang} touch={touch} back={() => (v.tale === 'vela' || v.step > 0 ? shore('berth') : curtain(() => goHome(g.current)))} />}
      {!panel && !flying && !asking && hud && hud.mode !== 'vela' && (
        <button className="vj-goal" onClick={() => setPanel({ kind: 'tales' })} data-testid="vj-goal">
          <small>{free ? t(`Recado ${v.errands + 1}`, `${v.errands + 1}. mandatua`, `Errand ${v.errands + 1}`) : tale.title[lang]}</small>
          <strong>{goal[lang]}</strong>
          {hud.dist > 14 && <span data-testid="vj-dist">{m(hud.dist)}</span>}
        </button>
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
          {flight.told === 'none' && <small>{flight.by === 'boat' ? t('Has pasado por fuera. Elige un canal en las siguientes boyas.', 'Kanpotik pasatu zara. Aukeratu kanal bat hurrengo buietan.', 'You went round them. Pick a channel at the next buoys.') : t('Has pasado entre los aros. Elige uno en la siguiente puerta.', 'Uztaien artetik pasatu zara. Aukeratu bat hurrengo atean.', 'You flew between the rings. Pick one at the next gate.')}</small>}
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
                  aria-pressed={chosen === i}
                  data-right={i === flight.ask.right || undefined}
                  onClick={() => {
                    pickOne(i);
                    AudioManager.playUiClick();
                  }}
                >
                  <i>{flight.by === 'plane' ? ['←', '→', '↑'][i] : flight.by === 'boat' ? ['←', '↑', '→'][i] : '▲'}</i>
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
      {hud && !panel && hud.mode !== 'walk' && hud.mode !== 'vela' && (
        <div className="vj-dash">
          <b>{hud.speed}</b> {hud.mode === 'sail' ? t('nudos', 'korapilo', 'knots') : 'km/h'}
          {(flying || hud.mode === 'heli') && (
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
      {(hud?.mode === 'drive' || hud?.mode === 'sail' || (hud?.mode === 'heli' && !hud.landed)) && !panel && g.current.target && !near && (hud.dist > 30 || hud.auto) && (
        <button className="vj-auto" aria-pressed={hud.auto} onClick={() => (g.current.auto = !g.current.auto)} data-testid="vj-auto">
          <Compass size={20} />
          {hud.auto ? t('Llevo yo el mando', 'Nik gidatuko dut', 'I’ll take over') : t('Que nos lleve Kimu', 'Kimuk gida dezala', 'Let Kimu take us')}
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
          {hud?.mode === 'heli' && (
            <div className="vj-lift">
              <button aria-label={t('Subir', 'Igo', 'Up')} {...hold(1)}>
                <ArrowUp size={32} />
              </button>
              <button aria-label={t('Bajar', 'Jaitsi', 'Down')} {...hold(-1)}>
                <ArrowDown size={32} />
              </button>
            </div>
          )}
          {(hud?.mode === 'drive' || hud?.mode === 'sail') && (
            <button className="vj-jump" aria-label={t('Frenar', 'Balaztatu', 'Brake')} onPointerDown={() => ((g.current.input.brake = true), (g.current.auto = false))} onPointerUp={() => (g.current.input.brake = false)} onPointerCancel={() => (g.current.input.brake = false)} onPointerLeave={() => (g.current.input.brake = false)}>
              <Octagon size={30} />
            </button>
          )}
        </>
      )}
      {!panel && hud && !dark && (
        <div className="vj-kimu">
          <KimuButton lang={lang} />
        </div>
      )}
      {hud?.far && !hud.auto && !panel && <div className="vj-keys">{t('¡Espera a la cría! Va más despacio.', 'Itxaron kumeari! Polikiago doa.', 'Wait for the calf! It is slower.')}</div>}
      {!touch && hud && !panel && !hud.far && hud.mode !== 'vela' && (hud.mode === 'sail' || hud.mode === 'heli' ? hud.mode === 'heli' && hud.landed : v.flights < 2) && <div className="vj-keys">{ways[hud.mode][0][lang]}</div>}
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
      {panel?.kind === 'step' && panel.part === 'job' && work?.job.kind === 'parts' && <Parts {...work.job} lang={lang} dots={dots} close={() => setPanel(null)} done={learnt('bela')} next={afterJob} />}
      {panel?.kind === 'step' && panel.part === 'job' && work?.job.kind !== 'parts' && (
        <div className="saber">
          <section className="saber-panel q-panel vj-panel" role="dialog" aria-label={step.goal[lang]} data-job={step.job.do}>
            <h2>{askLamp ? lampNames[askLamp][lang] : work ? lampNames[work.lamp][lang] : ''}</h2>
            <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={() => setPanel(null)}>
              <X size={22} />
            </button>
            {work?.job.kind === 'load' && <Load job={work.job} lang={lang} lamp="zama" level={level('zama')} done={learnt('zama')} next={afterJob} />}
            {work?.job.kind === 'sum' && <Sum job={work.job} lang={lang} lamp={work.lamp} level={level(work.lamp)} done={learnt(work.lamp)} next={afterJob} />}
            {work?.job.kind === 'road' && <Road job={work.job} lang={lang} lamp="denbora" level={level('denbora')} done={learnt('denbora')} next={afterJob} />}
            {work?.job.kind === 'join' && (
              <Join
                job={work.job}
                lang={lang}
                lamp="izen"
                level={level('izen')}
                done={(n) => {
                  learnt('izen')(n);
                  // The fog lifts as soon as the name is said.
                  g.current.cheer = 2;
                }}
                next={afterJob}
              />
            )}
            {work?.job.kind === 'chart' && <SeaChart job={work.job} lang={lang} lamp="mapa" level={level('mapa')} done={learnt('mapa')} next={afterJob} />}
            {work?.job.kind === 'sort' && <Sort job={work.job.list} lang={lang} done={learnt('itsaso')} next={afterJob} />}
            {work?.job.kind === 'song' && <Song job={work.job.notes} volume={volume} lang={lang} done={learnt('itsaso')} next={afterJob} />}
            {work?.job.kind === 'fill' && <Fill job={work.job} lang={lang} lamp="zatiki" level={level('zatiki')} done={learnt('zatiki')} next={afterJob} />}
            {work?.job.kind === 'gear' && <Gear {...work.job} lang={lang} done={learnt('bela')} next={afterJob} />}
            {work?.job.kind === 'knot' && <Knot {...work.job} lang={lang} done={learnt('bela')} next={afterJob} />}
            {work?.job.kind === 'rules' && <Rules {...work.job} lang={lang} done={learnt('bela')} next={afterJob} />}
            {step.job.do === 'rescue' && <p className="q-lead">{t('¡A bordo! Antes de volver, ¿qué hacemos?', 'Barruan! Itzuli aurretik, zer egingo dugu?', 'On board! Before we go back, what do we do?')}</p>}
            {askLamp && stepAsk && (
              <AskBox
                key={'a' + (panel.n ?? 0)}
                ask={stepAsk}
                lang={lang}
                lamp={askLamp}
                level={level(askLamp)}
                done={learnt(askLamp)}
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
            <AskBox ask={planAsk} lang={lang} lamp={panel.lamp} level={level(panel.lamp)} done={learnt(panel.lamp)} next={() => depart(panel.to, panel.lamp, panel.story)} />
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
                  <button key={k} className="q-level" disabled={shut} data-testid={'vj-to-' + k} onClick={() => setPanel({ kind: 'plan', to: k, lamp: lampNow(), story: false })}>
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
          <section className="saber-talk vj-landed vj-end" role="dialog" aria-label={tales[panel.tale].title[lang]}>
            <h2>{tales[panel.tale].end[lang]}</h2>
            <p>{t('En esta aventura has aprendido:', 'Abentura honetan hau ikasi duzu:', 'In this adventure you have learnt:')}</p>
            <ul className="av-lamps">
              {tales[panel.tale].lamps.map((k) => (
                <li key={k} className="on">
                  <Lightbulb size={20} />
                  {lampNames[k][lang]}
                </li>
              ))}
            </ul>
            <p className="vj-prize">{tales[panel.tale].prize[lang]}</p>
            <NextButton
              lang={lang}
              label={panel.tale === 'names' ? t('Seguir la fiesta', 'Jarraitu festa', 'On with the party') : undefined}
              go={() => {
                // The dinghy is a prize to be used at once.
                setPanel(panel.tale === 'vela' ? { kind: 'club' } : null);
                doneStep();
              }}
            />
          </section>
        </div>
      )}
      {panel?.kind === 'club' && <Club v={v} lang={lang} race={race} free={() => embark({ kind: 'free' })} hoist={(i) => (AudioManager.playUiClick(), commit((q) => hoist(q, i)))} close={leaveClub} />}
      {panel?.kind === 'cup' && (
        <Result
          cup={panel.cup}
          lang={lang}
          course={step.job.do === 'race'}
          again={() => race(panel.cup.i)}
          next={() => {
            if (step.job.do === 'race') {
              setPanel(null);
              return doneStep();
            }
            curtain(() => {
              atSchool(g.current, 'club');
              setPanel({ kind: 'club' });
            });
          }}
        />
      )}
      {panel?.kind === 'trip' && (
        <div className="saber">
          <section className="saber-panel q-panel vj-panel" role="dialog" aria-label={t('¿Adónde vamos?', 'Nora goaz?', 'Where to?')}>
            <h2>{t('¿Adónde vamos?', 'Nora goaz?', 'Where to?')}</h2>
            <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={() => setPanel(null)}>
              <X size={22} />
            </button>
            {(Object.keys(docks) as DockId[])
              .filter((k) => k !== (isleAt(g.current.feet.x, g.current.feet.z) ?? 'haizealde'))
              .map((k) => {
                const shut = k === 'suharri' && v.step < 13,
                  from = panel.by === 'boat' ? g.current.boat : g.current.heli,
                  far = Math.hypot(docks[k].x - from.x, docks[k].z - from.z);
                return (
                  <button
                    key={k}
                    className="q-level"
                    disabled={shut}
                    data-testid={'vj-to-' + k}
                    onClick={() => {
                      if (panel.by === 'boat') return setSail(k, lampNow(), false);
                      setPanel({ kind: 'brief', to: k, lamp: lampNow() });
                    }}
                  >
                    <b>{panel.by === 'boat' ? <Sailboat size={22} /> : <Rotor size={24} />}</b>
                    <span>
                      {places[k][lang]}
                      <small className="vj-far">{shut ? t('La historia te llevará', 'Istorioak eramango zaitu', 'The story will take you') : Math.round(far / 100) * 10 + ' km'}</small>
                    </span>
                  </button>
                );
              })}
            <button
              className="q-level"
              data-testid="vj-roam"
              onClick={() => {
                if (panel.by === 'boat') return setSail(null, 'itsaso', false);
                setTrip(null);
                lift();
              }}
            >
              <b>
                <Compass size={22} />
              </b>
              <span>{t('A explorar, sin rumbo', 'Esploratzera, norabiderik gabe', 'Exploring, with no course')}</span>
            </button>
          </section>
        </div>
      )}
      {panel?.kind === 'brief' && planAsk && (
        <div className="saber">
          <section className="saber-panel q-panel vj-panel" role="dialog" aria-label={t('Antes de despegar', 'Aireratu aurretik', 'Before take-off')}>
            <h2>{t('Antes de despegar', 'Aireratu aurretik', 'Before take-off')}</h2>
            <AskBox
              ask={planAsk}
              lang={lang}
              lamp={panel.lamp}
              level={level(panel.lamp)}
              done={learnt(panel.lamp)}
              next={() => {
                setTrip(panel.to);
                lift();
              }}
            />
          </section>
        </div>
      )}
      {found && findAsk && (
        <div className="saber">
          <section className="saber-panel q-panel vj-panel vj-find" role="dialog" aria-label={found.name[lang]}>
            <h2>{found.name[lang]}</h2>
            <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={() => setPanel(null)}>
              <X size={22} />
            </button>
            <div className="vj-fact">
              <span>
                <Kimu />
              </span>
              <p>{found.fact[lang]}</p>
            </div>
            <AskBox ask={findAsk} lang={lang} done={(n) => reward(commit((q) => discover(q, found.id, n)))} next={() => ((g.current.cheer = 1.4), setPanel(null))} />
          </section>
        </div>
      )}
      {panel?.kind === 'tales' && (
        <div className="saber">
          <section className="saber-panel q-panel vj-panel" role="dialog" aria-label={t('Aventuras', 'Abenturak', 'Adventures')}>
            <h2>{t('Aventuras', 'Abenturak', 'Adventures')}</h2>
            <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={() => setPanel(null)}>
              <X size={22} />
            </button>
            {taleIds.map((k) => {
              const T = tales[k],
                shut = !opened(v, k),
                done = told(v, k),
                n = stepAt(v, k),
                need = T.after && { portuzar: 'Portuzar', sagardi: 'Sagardi', elurtza: 'Elurtza', suharri: 'Suharri' }[T.after];
              return (
                <button
                  key={k}
                  className="q-level vj-tale"
                  aria-pressed={v.tale === k && !(done && k !== 'names')}
                  disabled={shut || (done && k !== 'names' && k !== 'vela')}
                  data-testid={'vj-tale-' + k}
                  onClick={() => {
                    if (k === 'vela' && done) return setPanel({ kind: 'club' });
                    if (v.tale !== k) {
                      setFlight(null);
                      setTrip(null);
                      g.current.lanes = [];
                      g.current.auto = false;
                      // The school is on the big island, and the first story begins in the valley.
                      if (k === 'vela') shore(tales.vela.steps[v.vela].at as 'club');
                      else if (k === 'names' && v.step === 0) curtain(() => goHome(g.current));
                      else if (g.current.mode === 'vela') shore('club');
                      commit((q) => choose(q, k));
                    }
                    setPanel(null);
                    AudioManager.playUiClick();
                  }}
                >
                  <b>{shut ? <Lock size={21} /> : done ? <Check size={23} /> : k === 'whale' ? <Anchor size={22} /> : k === 'vela' ? <Sailboat size={23} /> : k === 'summit' ? <Rotor size={25} /> : <PlaneIcon size={22} />}</b>
                  <span>
                    {done && k === 'names' ? t('Recados entre pueblos', 'Herrien arteko mandatuak', 'Errands between villages') : T.title[lang]}
                    <small className="vj-far">{shut ? t(`Primero, devuelve su nombre a ${need}`, `Lehenik, itzuli izena ${need} herriari`, `First, give ${need} its name back`) : done ? (k === 'names' ? t(`${v.errands} hechos`, `${v.errands} eginda`, `${v.errands} done`) : k === 'vela' ? t(`Regatas y paseos · ${cupStars(v)} de 9 ★`, `Estropadak eta ibilaldiak · 9tik ${cupStars(v)} ★`, `Races and outings · ${cupStars(v)} of 9 ★`) : t('Terminada', 'Amaituta', 'Finished')) : `${T.by[lang]} · ${n}/${T.steps.length}`}</small>
                    {!shut && !done && (
                      <i className="vj-bar">
                        <u style={{ width: `${(n / T.steps.length) * 100}%` }} />
                      </i>
                    )}
                  </span>
                </button>
              );
            })}
          </section>
        </div>
      )}
      {panel?.kind === 'notebook' && (
        <div className="saber">
          <section className="saber-panel q-panel vj-panel" role="dialog" aria-label={t('Cuaderno de Kimu', 'Kimuren koadernoa', 'Kimu’s notebook')}>
            <h2>
              {t('Cuaderno de Kimu', 'Kimuren koadernoa', 'Kimu’s notebook')} <small className="vj-trade">{v.finds.length}/{finds.length}</small>
            </h2>
            <button className="saber-close" aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={() => setPanel(null)}>
              <X size={22} />
            </button>
            <p className="q-lead">{v.finds.length < 12 ? t(`Busca las hojas de luz. Con 12 te llevas un premio.`, 'Bilatu argizko hostoak. 12rekin saria irabaziko duzu.', 'Look for the leaves of light. 12 of them win you a prize.') : t('¡El brote de Kimu ya está en tu vestidor!', 'Kimuren kimua zure jantzitegian dago!', 'Kimu’s sprout is in your wardrobe!')}</p>
            <div className="vj-notes">
              {finds.map((f) =>
                v.finds.includes(f.id) ? (
                  <details key={f.id}>
                    <summary>{f.name[lang]}</summary>
                    <p>{f.fact[lang]}</p>
                  </details>
                ) : (
                  <span key={f.id}>
                    ? <small>{hides(f)}</small>
                  </span>
                ),
              )}
            </div>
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
      <KimuDock lang={lang} />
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
    boat = hud.mode === 'sail' || hud.mode === 'heli',
    race = hud.mode === 'vela',
    whale = hud.z > 640 && !boat && !sea,
    su = hud.x > 600,
    home = hud.x < -1500,
    box = race ? `${ground.x - 190} ${ground.z - 190} 380 380` : sea ? '-2420 -1500 4100 2300' : boat ? `${(hud.x - 520).toFixed(0)} ${(hud.z - 520).toFixed(0)} 1040 1040` : whale ? '180 750 300 300' : su ? '750 -1360 520 520' : home ? '-2370 -120 540 540' : '-490 -490 980 980',
    u = race ? 0.42 : sea ? 3.6 : whale ? 0.32 : boat ? 1.05 : su || home ? 0.55 : 1;
  const way = !sea && (hud.mode === 'drive' || hud.mode === 'sail') && g.current.way.length ? g.current.way.slice(g.current.wayAt).filter((_, i, l) => l.length < 30 || i % 4 === 0).map((q) => `${q.x.toFixed(0)},${q.z.toFixed(0)}`).join(' ') : '',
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
      <path d="M210 880Q205 800 290 782T440 830Q466 900 440 970T330 1020T215 960Z" fill="#8cc152" stroke="#f3e2b0" strokeWidth={whale ? 5 : 14} />
      <circle cx="338" cy="930" r="13" fill="#a89c88" stroke="#5b4a50" strokeWidth="4" />
      {(sea || boat || su || whale) && (Object.keys(docks) as DockId[]).map((k) => <circle key={k} cx={docks[k].on.x} cy={docks[k].on.z} r={14 * Math.max(0.5, u)} fill="#8a5530" stroke="#fffaf0" strokeWidth={5 * Math.max(0.5, u)} />)}
      {hud.mode === 'heli' && Object.values(pads).map((k) => <circle key={k.x} cx={k.x} cy={k.z} r="19" fill="#4a5363" stroke="#ffd23e" strokeWidth="8" />)}
      {hud.mode === 'heli' && g.current.step?.job.do === 'rescue' && g.current.places.map((l, i) => <circle key={l} cx={ledges[l].x} cy={ledges[l].z} r="24" fill={ringColors[i]} stroke="#17324b" strokeWidth="7" />)}
      {lines.map((l, i) => (
        <polyline key={i} points={l} fill="none" stroke="#fffaf0" strokeWidth={sea ? 26 : 19} strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {Object.values(strips).map((s) => (
        <rect key={s.id} x={-14 * Math.max(1, u * 0.6)} y={-s.half} width={28 * Math.max(1, u * 0.6)} height={s.half * 2} rx="8" fill="#4a5363" transform={`translate(${s.x} ${s.z}) rotate(${s.course})`} />
      ))}
      {race &&
        g.current.vela?.lines.map((l, i) => <circle key={i} cx={l.x} cy={l.z} r="9" fill={l.kind === 'mark' ? '#ff6a1f' : '#ffd23e'} stroke="#17324b" strokeWidth="3" opacity={i < (g.current.vela?.at ?? 0) ? 0.35 : 1} />)}
      {race && g.current.vela?.rivals.map((q, i) => <circle key={i} cx={q.boat.x} cy={q.boat.z} r="8" fill={q.color} stroke="#fff" strokeWidth="3" />)}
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

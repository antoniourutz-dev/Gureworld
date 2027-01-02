import '../workshop/workshop.css';
import { Apply } from '../workshop/Apply';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WorldCrest } from './WorldCrest';
import './cabinets.css';
import { Coins, Gamepad2, Heart, RotateCcw, Sparkles, Trophy, X } from 'lucide-react';
import { AcademyId, AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import { AudioManager } from '../systems/AudioManager';

/** Support a stationary tap as well as dragging, including on touch screens. */
function trackPointer(ref:{current:number}, pad:number, axis:'x'|'y') {
  const update=(e:React.PointerEvent<HTMLDivElement>)=>{
    const rect=e.currentTarget.getBoundingClientRect();
    const at=axis==='x'?(e.clientX-rect.left)/rect.width:(e.clientY-rect.top)/rect.height;
    ref.current=Math.max(pad,Math.min(100-pad,100*at));
  };
  return {onPointerDown:update,onPointerMove:update};
}

interface ArcadeGameModalProps {
  academyId: AcademyId;
  language: AppLanguage;
  bestScore: number;
  onClose: () => void;
  onComplete: (academyId: AcademyId, score: number, xpEarned: number, coinsEarned: number) => void;
}

const ARCADE_META: Record<
  AcademyId,
  {
    accent: string;
    title: Record<AppLanguage, string>;
    subtitle: Record<AppLanguage, string>;
    controls: Record<AppLanguage, string>;
  }
> = {
  ku: {
    accent: '#38bdf8',
    title: {
      es: 'Defensa Meteoro Matemático',
      eu: 'Meteoro Matematikoen Defentsa',
      en: 'Math Meteor Defense',
    },
    subtitle: {
      es: 'Destruye los meteoritos resolviendo su operación antes de que toquen la base.',
      eu: 'Suntsitu meteoroak eragiketa ebatziz basera iritsi aurretik.',
      en: 'Blast incoming meteors by picking the right answer before impact.',
    },
    controls: {
      es: 'Teclas 1-4 o clic en los cañones láser',
      eu: '1-4 teklak edo klik laser kanoietan',
      en: 'Keys 1-4 or click the laser cannons',
    },
  },
  doinu: {
    accent: '#f59e0b',
    title: {
      es: 'Lluvia de Estrellas Musicales',
      eu: 'Musika Izarren Euria',
      en: 'Rhythm Star Catcher',
    },
    subtitle: {
      es: 'Pulsa cada carril justo cuando la nota brillante cruce la línea dorada.',
      eu: 'Sakatu errei bakoitza nota argitsuak urrezko marra gurutzatzean.',
      en: 'Hit each lane right as the glowing note crosses the golden bar.',
    },
    controls: {
      es: 'Teclas A S D F (o 1-4) o clic en las 4 notas',
      eu: 'A S D F (edo 1-4) teklak edo klik 4 notetan',
      en: 'Keys A S D F (or 1-4) or click the 4 pads',
    },
  },
  bira: {
    accent: '#34d399',
    title: {
      es: 'Sprint de Palabras en Euskera',
      eu: 'Euskarazko Hitzen Sprinta',
      en: 'Euskara Word Dash',
    },
    subtitle: {
      es: 'Lee la pista superior y atrapa la burbuja con la palabra en euskera correcta.',
      eu: 'Irakurri goiko pista eta harrapatu euskarazko hitz zuzenaren burbuila.',
      en: 'Read the clue above and catch the matching Basque word bubble.',
    },
    controls: {
      es: 'Haz clic en la burbuja correcta o pulsa 1-4',
      eu: 'Klik burbuila zuzenean edo sakatu 1-4',
      en: 'Click the right bubble or press 1-4',
    },
  },
  zientzia: {
    accent: '#22d3ee',
    title: {
      es: 'Caza-Átomos y Cosmos',
      eu: 'Atomo eta Kosmos Ehiztaria',
      en: 'Atom & Cosmos Catcher',
    },
    subtitle: {
      es: 'Mueve el dron para atrapar los elementos de la misión científica y descarta los que no corresponden.',
      eu: 'Mugitu drona misio zientifikoko elementuak harrapatzeko eta okerrekoak saihesteko.',
      en: 'Steer the lab drone to catch valid science orbs and avoid items that don’t belong.',
    },
    controls: {
      es: 'Teclas A/D, Flechas o mueve el ratón dentro de la pantalla',
      eu: 'A/D teklak, Geziak edo mugitu sagua pantailan',
      en: 'A/D keys, Arrow keys, or move pointer inside the screen',
    },
  },
  natura: {
    accent: '#4ade80',
    title: {
      es: 'Vuelo de la Abeja Polinizadora',
      eu: 'Erle Polinizatzailearen Hegaldia',
      en: 'Biosphere Pollinator Flight',
    },
    subtitle: {
      es: 'Guía a la abeja para polinizar flores silvestres y esquiva las nubes de humo gris.',
      eu: 'Gidatu erlea lore basatiak polinizatzeko eta ke-hodei grisak saihesteko.',
      en: 'Guide the honeybee to pollinate wildflowers and dodge gray smog clouds.',
    },
    controls: {
      es: 'Teclas W/S, Flechas Arriba/Abajo o mueve el ratón verticalmente',
      eu: 'W/S teklak, Gora/Behera geziak edo mugitu sagua bertikalki',
      en: 'W/S keys, Up/Down arrows, or move pointer vertically',
    },
  },
  historia: {
    accent: '#d97706',
    title: {
      es: 'Guardián del Tiempo',
      eu: 'Denboraren Zaindaria',
      en: 'Time Runner',
    },
    subtitle: {
      es: 'Atrapa las reliquias auténticas de cada era histórica y esquiva los anacronismos.',
      eu: 'Harrapatu aro bakoitzeko benetako erlikiak eta saihestu anakronismoak.',
      en: 'Catch authentic artifacts of each historical era and dodge anachronisms.',
    },
    controls: {
      es: 'Teclas A/D, Flechas o mueve el ratón horizontalmente',
      eu: 'A/D teklak, Geziak edo mugitu sagua horizontalki',
      en: 'A/D keys, Arrow keys, or move pointer horizontally',
    },
  },
};

// ============================================================================
// 1. KU — MATH METEOR DEFENSE
// ============================================================================
interface MathWave {
  id: number;
  expr: string;
  answer: number;
  options: number[];
  xPct: number;
  yPct: number;
  speed: number;
}

function createMathWave(id: number, level: number): MathWave {
  const ops = level < 3 ? ['+', '-', '×'] : ['+', '-', '×', '÷'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a = 0;
  let b = 0;
  let answer = 0;
  let expr = '';

  if (op === '+') {
    a = 8 + Math.floor(Math.random() * (18 + level * 5));
    b = 5 + Math.floor(Math.random() * (14 + level * 4));
    answer = a + b;
    expr = `${a} + ${b}`;
  } else if (op === '-') {
    a = 18 + Math.floor(Math.random() * (26 + level * 6));
    b = 4 + Math.floor(Math.random() * Math.min(18, a - 2));
    answer = a - b;
    expr = `${a} − ${b}`;
  } else if (op === '×') {
    a = 3 + Math.floor(Math.random() * Math.min(9, 6 + level));
    b = 2 + Math.floor(Math.random() * 8);
    answer = a * b;
    expr = `${a} × ${b}`;
  } else {
    b = 2 + Math.floor(Math.random() * 7);
    answer = 3 + Math.floor(Math.random() * 9);
    a = b * answer;
    expr = `${a} ÷ ${b}`;
  }

  const wrongSet = new Set<number>([answer]);
  while (wrongSet.size < 4) {
    const delta = (Math.floor(Math.random() * 7) + 1) * (Math.random() < 0.5 ? -1 : 1);
    const cand = Math.max(1, answer + delta);
    wrongSet.add(cand);
  }
  const options = Array.from(wrongSet).sort(() => Math.random() - 0.5);

  return {
    id,
    expr,
    answer,
    options,
    xPct: 18 + Math.random() * 64,
    yPct: 8,
    speed: 11 + Math.min(10, level * 1.4),
  };
}

const MathMeteorGame: React.FC<{
  language: AppLanguage;
  onFinish: (score: number) => void;
}> = ({ language, onFinish }) => {
  const [correction, setCorrection] = useState('');
  const [wave, setWave] = useState<MathWave>(() => createMathWave(1, 1));
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(40);
  const [laserFlash, setLaserFlash] = useState<string | null>(null);

  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const finishedRef = useRef(false);
  const currentWave = useRef(wave);

  const triggerFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish(scoreRef.current);
  }, [onFinish]);

  const advanceWave = useCallback(() => {
    const next = createMathWave(currentWave.current.id + 1, Math.floor(scoreRef.current / 120) + 1);
    currentWave.current = next;
    setWave(next);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!timeLeft) triggerFinish();
  }, [timeLeft, triggerFinish]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;
    const step = (now: number) => {
      if (finishedRef.current) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const prev = currentWave.current;
      const nextY = prev.yPct + prev.speed * dt;
      if (nextY >= 86) {
        setCorrection(prev.expr + ' = ' + prev.answer);
        AudioManager.playPianoNote(160, 0.25, 0.8, 'txalaparta');
        livesRef.current -= 1;
        setLives(livesRef.current);
        setCombo(0);
        if (livesRef.current <= 0) return triggerFinish();
        advanceWave();
      } else {
        currentWave.current = { ...prev, yPct: nextY };
        setWave(currentWave.current);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [advanceWave, triggerFinish]);

  const handleAnswer = useCallback(
    (choice: number) => {
      if (finishedRef.current) return;
      if (choice === wave.answer) {
        const nextCombo = combo + 1;
        const pts = 50 + Math.min(50, nextCombo * 10);
        scoreRef.current += pts;
        setScore(scoreRef.current);
        setCombo(nextCombo);
        setLaserFlash('#38bdf8');
        AudioManager.playPianoNote(523.25 + Math.min(300, nextCombo * 30), 0.18, 0.85, 'crystal');
        advanceWave();
      } else {
        setCorrection(wave.expr + ' = ' + wave.answer);
        setCombo(0);
        setLaserFlash('#ef4444');
        AudioManager.playPianoNote(185, 0.22, 0.75, 'txalaparta');
        livesRef.current -= 1;
        setLives(livesRef.current);
        if (livesRef.current <= 0) triggerFinish();
        else advanceWave();
      }
      window.setTimeout(() => setLaserFlash(null), 180);
    },
    [advanceWave, combo, triggerFinish, wave.answer, wave.expr]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx >= 0 && wave.options[idx] !== undefined) {
        e.preventDefault();
        handleAnswer(wave.options[idx]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleAnswer, wave.options]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-200 px-1">
        <div className="flex items-center gap-3">
          <span className="text-sky-300">{translator(language)('Puntos','Puntuak','Score')} {score}</span>
          {combo >= 2 && <span className="text-amber-300">COMBO ×{combo}</span>}
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-rose-400">
            {Array.from({ length: 3 }, (_, i) => (
              <Heart
                key={i}
                className={`w-4 h-4 ${i < lives ? 'fill-rose-400 text-rose-400' : 'text-slate-600'}`}
              />
            ))}
          </span>
          <span className="font-mono text-slate-300">{timeLeft}s</span>
        </div>
      </div>

      <div className="relative h-64 rounded-xl overflow-hidden border border-sky-400/30 bg-[#081226]">
        {/* Starry grid */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(#38bdf8 1px, transparent 1px), linear-gradient(to bottom, transparent 84%, rgba(56,189,248,0.28) 100%)',
            backgroundSize: '26px 26px, 100% 100%',
          }}
        />
        {laserFlash && (
          <div
            className="absolute inset-0 pointer-events-none transition-opacity"
            style={{ backgroundColor: laserFlash, opacity: 0.22 }}
          />
        )}
        {/* Falling meteor */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 px-4 py-2.5 rounded-2xl border-2 border-sky-300 bg-[#13294b] shadow-lg shadow-sky-500/30"
          style={{ left: `${wave.xPct}%`, top: `${wave.yPct}%` }}
        >
          <div className="text-xl font-black tracking-wide text-white font-mono whitespace-nowrap">
            {wave.expr} = ?
          </div>
        </div>
        {/* Defense shield line */}
        <div className="absolute bottom-3 left-4 right-4 h-1.5 rounded-full bg-sky-400/50" />
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-widest text-sky-300/80">
          {language === 'eu' ? 'Defentsa Ezkutua' : language === 'en' ? 'Base Shield' : 'Escudo Base'}
        </div>
      </div>

      {correction && (
        <div role="status" className="text-sm text-sky-200">
          {translator(language)('Para repasar', 'Berrikusteko', 'Review')} · {correction}
        </div>
      )}
      <div className="grid grid-cols-4 gap-2.5">
        {wave.options.map((opt, idx) => (
          <button
            key={`${wave.id}-${opt}-${idx}`}
            type="button"
            onClick={() => handleAnswer(opt)}
            className="py-3.5 rounded-xl bg-[#102644] hover:bg-[#193b69] border border-sky-400/40 text-white font-bold text-lg font-mono transition-transform active:scale-95 flex flex-col items-center"
          >
            <span className="text-[10px] text-sky-300/80 font-sans mb-0.5">[{idx + 1}]</span>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 2. DOINU — RHYTHM STAR CATCHER
// ============================================================================
const RHYTHM_LANES = [
  { key: 'a', alt: '1', label: 'Do', freq: 261.63, color: '#ef4444' },
  { key: 's', alt: '2', label: 'Mi', freq: 329.63, color: '#10b981' },
  { key: 'd', alt: '3', label: 'Sol', freq: 392.0, color: '#38bdf8' },
  { key: 'f', alt: '4', label: 'La', freq: 440.0, color: '#f59e0b' },
];

interface RhythmNote {
  id: number;
  lane: number;
  yPct: number;
}

const RhythmStarGame: React.FC<{
  language: AppLanguage;
  onFinish: (score: number) => void;
}> = ({ language, onFinish }) => {
  const [notes, setNotes] = useState<RhythmNote[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(32);
  const [feedback, setFeedback] = useState<string>('');
  const [activeLane, setActiveLane] = useState<number | null>(null);

  const scoreRef = useRef(0);
  const notesRef = useRef<RhythmNote[]>([]);
  const finishedRef = useRef(false);
  const nextIdRef = useRef(1);
  const spawnAccumRef = useRef(0);

  const triggerFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish(scoreRef.current);
  }, [onFinish]);

  useEffect(() => {
    const timer = window.setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!timeLeft) triggerFinish();
  }, [timeLeft, triggerFinish]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!finishedRef.current) {
        spawnAccumRef.current += dt;
        const nextList = notesRef.current
          .map((n) => ({ ...n, yPct: n.yPct + 42 * dt }))
          .filter((n) => {
            if (n.yPct > 98) {
              setCombo(0);
              return false;
            }
            return true;
          });
        if (spawnAccumRef.current >= 0.72) {
          spawnAccumRef.current -= 0.72;
          nextIdRef.current += 1;
          nextList.push({
            id: nextIdRef.current,
            lane: [0, 1, 2, 1, 0, 1, 3, 2][(nextIdRef.current - 2) % 8],
            yPct: 0,
          });
        }
        notesRef.current = nextList;
        setNotes(nextList);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const hitLane = useCallback(
    (laneIdx: number) => {
      if (finishedRef.current) return;
      setActiveLane(laneIdx);
      window.setTimeout(() => setActiveLane((curr) => (curr === laneIdx ? null : curr)), 120);
      const laneDef = RHYTHM_LANES[laneIdx];
      AudioManager.playPianoNote(laneDef.freq, 0.25, 0.9, 'crystal');

      // Find closest note in this lane near hit zone (yPct 70..94)
      let hitIdx = -1;
      let bestDist = Infinity;
      notesRef.current.forEach((n, idx) => {
        if (n.lane === laneIdx) {
          const dist = Math.abs(n.yPct - 82);
          if (dist < 15 && dist < bestDist) {
            bestDist = dist;
            hitIdx = idx;
          }
        }
      });

      if (hitIdx >= 0) {
        const nextList = [...notesRef.current];
        nextList.splice(hitIdx, 1);
        notesRef.current = nextList;
        setNotes(nextList);

        const perfect = bestDist < 7;
        const pts = perfect ? 60 : 35;
        scoreRef.current += pts;
        setScore(scoreRef.current);
        setCombo((c) => c + 1);
        setFeedback(
          perfect
            ? language === 'eu'
              ? 'BIKAIN! +60'
              : language === 'en'
                ? 'PERFECT! +60'
                : '¡PERFECTO! +60'
            : language === 'eu'
              ? 'ONDO! +35'
              : language === 'en'
                ? 'GOOD! +35'
                : '¡BIEN! +35'
        );
      } else {
        setCombo(0);
        const near = notesRef.current.filter((n) => n.lane === laneIdx).sort((a, b) => b.yPct - a.yPct)[0];
        const t = translator(language);
        setFeedback(
          !near
            ? t('Espera la nota', 'Itxaron notari', 'Wait for the note')
            : near.yPct < 82
              ? t('Un poco antes de tiempo', 'Goizegi', 'Too early')
              : t('Un poco tarde', 'Beranduegi', 'Too late')
        );
      }
    },
    [language]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      const idx = RHYTHM_LANES.findIndex((l) => l.key === k || l.alt === k);
      if (idx >= 0) {
        e.preventDefault();
        hitLane(idx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hitLane]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-200 px-1">
        <div className="flex items-center gap-3">
          <span className="text-amber-300">{translator(language)('Puntos','Puntuak','Score')} {score}</span>
          {combo >= 2 && <span className="text-emerald-300">{translator(language)('Racha','Segida','Streak')} ×{combo}</span>}
          {feedback && <span className="text-white">{feedback}</span>}
        </div>
        <span className="font-mono text-slate-300">{timeLeft}s</span>
      </div>

      <div className="relative h-64 rounded-xl overflow-hidden border border-amber-400/30 bg-[#1a1026] grid grid-cols-4">
        {/* Hit bar line */}
        <div
          className="absolute left-0 right-0 h-3 bg-amber-300/25 border-y border-amber-300/70 pointer-events-none z-10"
          style={{ top: '80%' }}
        />
        {RHYTHM_LANES.map((lane, lIdx) => (
          <div
            key={lane.label}
            className="relative border-r last:border-r-0 border-white/10"
            style={{
              backgroundColor: activeLane === lIdx ? `${lane.color}22` : 'transparent',
            }}
          >
            {notes
              .filter((n) => n.lane === lIdx)
              .map((n) => (
                <div
                  key={n.id}
                  className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-7 rounded-full flex items-center justify-center text-xs font-black text-slate-950 shadow-md"
                  style={{
                    top: `${n.yPct}%`,
                    backgroundColor: lane.color,
                  }}
                >
                  {lane.label}
                </div>
              ))}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-2.5">
        {RHYTHM_LANES.map((lane, lIdx) => (
          <button
            key={lane.label}
            type="button"
            onClick={() => hitLane(lIdx)}
            className="py-3 rounded-xl font-bold text-slate-950 transition-transform active:scale-95 flex flex-col items-center"
            style={{ backgroundColor: lane.color }}
          >
            <span className="text-[10px] uppercase opacity-75">
              [{lane.key.toUpperCase()} / {lane.alt}]
            </span>
            <span className="text-base">{lane.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 3. BIRA — EUSKARA WORD DASH
// ============================================================================
interface BasqueWordItem {
  eu: string;
  es: string;
  en: string;
  euClue: string;
}

const BASQUE_WORDS: BasqueWordItem[] = [
  { eu: 'Eguzkia', es: 'El Sol', en: 'The Sun', euClue: 'Lurretik hurbilen dagoen izarra' },
  { eu: 'Ilargia', es: 'La Luna', en: 'The Moon', euClue: 'Gauez zeruan distiratzen duen satelitea' },
  { eu: 'Zuhaitza', es: 'El Árbol', en: 'The Tree', euClue: 'Enborra, adarrak eta hostoak dituena' },
  { eu: 'Ibaia', es: 'El Río', en: 'The River', euClue: 'Menditik itsasora doan ur korrontea' },
  { eu: 'Txoria', es: 'El Pájaro', en: 'The Bird', euClue: 'Lumak, mokoa eta bi hego dituen animalia' },
  { eu: 'Mendia', es: 'La Montaña', en: 'The Mountain', euClue: 'Gailurra eta magalak dituen lur-goragune handia' },
  { eu: 'Lorea', es: 'La Flor', en: 'The Flower', euClue: 'Petalo koloretsudun landare atala' },
  { eu: 'Liburua', es: 'El Libro', en: 'The Book', euClue: 'Orrialde asko eta istorioak dituena' },
  { eu: 'Ura', es: 'El Agua', en: 'Water', euClue: 'Hodeietatik euri gisa erortzen den likidoa' },
  { eu: 'Izarra', es: 'La Estrella', en: 'The Star', euClue: 'Eguzkia bezalako astroa, berezko argia duena' },
  { eu: 'Etxea', es: 'La Casa', en: 'The House', euClue: 'Familia bizi den eraikina' },
  { eu: 'Laguna', es: 'Amigo / Amiga', en: 'Friend', euClue: 'Zurekin jolasten eta laguntzen duen pertsona' },
];

const EuskaraWordDashGame: React.FC<{
  language: AppLanguage;
  onFinish: (score: number) => void;
}> = ({ language, onFinish }) => {
  const pickRound = useCallback((last?:BasqueWordItem) => {
    const candidates = BASQUE_WORDS.filter(w=>w!==last);
    const target = candidates[Math.floor(Math.random() * candidates.length)];
    const pool = BASQUE_WORDS.filter((w) => w.eu !== target.eu)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const options = [target, ...pool].sort(() => Math.random() - 0.5);
    return { target, options, dropPct: 12 };
  }, []);

  const [translation, setTranslation] = useState('');
  const [round, setRound] = useState(() => pickRound());
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(35);
  const scoreRef = useRef(0);
  const finishedRef = useRef(false);

  const triggerFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish(scoreRef.current);
  }, [onFinish]);

  useEffect(() => {
    const timer = window.setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!timeLeft) triggerFinish();
  }, [timeLeft, triggerFinish]);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!finishedRef.current) {
        setRound((prev) => {
          const nextDrop = prev.dropPct + 12 * dt;
          if (nextDrop >= 84) {
            setStreak(0);
            return pickRound(prev.target);
          }
          return { ...prev, dropPct: nextDrop };
        });
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [pickRound]);

  const selectWord = useCallback(
    (word: BasqueWordItem) => {
      if (finishedRef.current) return;
      setTranslation(
        (word.eu === round.target.eu ? '✓ ' : '✗ ' + word.eu + ' → ') + round.target.eu +
          ' · ' +
          (language === 'eu' ? round.target.euClue : language === 'en' ? round.target.en : round.target.es)
      );
      if (word.eu === round.target.eu) {
        const nextStreak = streak + 1;
        scoreRef.current += 50 + Math.min(40, nextStreak * 10);
        setScore(scoreRef.current);
        setStreak(nextStreak);
        AudioManager.playPianoNote(440 + nextStreak * 25, 0.2, 0.85, 'crystal');
      } else {
        setStreak(0);
        AudioManager.playPianoNote(196, 0.2, 0.75, 'txalaparta');
      }
      setRound(pickRound(round.target));
    },
    [pickRound, round.target, streak, language]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx >= 0 && round.options[idx]) {
        e.preventDefault();
        selectWord(round.options[idx]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [round.options, selectWord]);

  const clueText =
    language === 'eu'
      ? round.target.euClue
      : language === 'en'
        ? round.target.en
        : round.target.es;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-200 px-1">
        <div className="flex items-center gap-3">
          <span className="text-emerald-300">{translator(language)('Puntos','Puntuak','Score')} {score}</span>
          {streak >= 2 && <span className="text-amber-300">{translator(language)('Racha','Segida','Streak')} ×{streak}</span>}
        </div>
        <span className="font-mono text-slate-300">{timeLeft}s</span>
      </div>

      <div className="rounded-xl bg-[#0c2920] border border-emerald-400/35 px-4 py-3 text-center">
        <div className="text-[11px] uppercase tracking-wider text-emerald-300/80">
          {language === 'eu'
            ? 'Aurkitu euskarazko hitza'
            : language === 'en'
              ? 'Catch the Basque word for'
              : 'Atrapa la palabra en euskera para'}
        </div>
        <div className="text-xl font-bold text-white mt-0.5">{clueText}</div>
        <div role="status" className="text-sm text-emerald-100 min-h-5">
          {translation}
        </div>
      </div>

      <div className="relative h-56 rounded-xl overflow-hidden border border-emerald-400/25 bg-[#081b15]">
        <div className="grid grid-cols-4 h-full px-1">
          {round.options.map((opt, idx) => (
            <div key={opt.eu} className="relative flex justify-center">
              <button
                type="button"
                onClick={() => selectWord(opt)}
                className="absolute -translate-y-1/2 px-1 py-2.5 max-w-full break-all rounded-2xl bg-[#134e3a] hover:bg-[#1a694e] border-2 border-emerald-300/70 text-white font-bold text-sm shadow-lg transition-transform active:scale-95"
                style={{ top: `${Math.min(82, round.dropPct + (idx % 2) * 8)}%` }}
              >
                <span className="block text-[10px] text-emerald-200 font-normal">[{idx + 1}]</span>
                {opt.eu}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. ZIENTZIA — ATOM & COSMOS CATCHER
// ============================================================================
interface ScienceOrb {
  id: number;
  label: string;
  isValid: boolean;
  xPct: number;
  yPct: number;
  speed: number;
}

const SCIENCE_MISSIONS = [
  {
    title: { es:'Atrapa ELEMENTOS QUÍMICOS', eu:'Harrapatu ELEMENTU KIMIKOAK', en:'Catch CHEMICAL ELEMENTS' },
    good: {es:['Hierro','Helio','Cobre','Oxígeno'],eu:['Burdina','Helioa','Kobrea','Oxigenoa'],en:['Iron','Helium','Copper','Oxygen']},
    bad: {es:['Agua','CO₂','NaCl'],eu:['Ura','CO₂','NaCl'],en:['Water','CO₂','NaCl']},
    reason: {es:'Un elemento tiene un solo tipo de átomo. Los compuestos combinan varios.',eu:'Elementu batek atomo mota bakarra du. Konposatuek mota bat baino gehiago dituzte.',en:'An element has one kind of atom. Compounds contain more than one kind.'},
  },
  {
    reason:{es:'El carbón, el petróleo y el gas natural son combustibles fósiles. Tardan millones de años en formarse.',eu:'Ikatza, petrolioa eta gas naturala erregai fosilak dira. Milioika urte behar dituzte sortzeko.',en:'Coal, oil and natural gas are fossil fuels. They take millions of years to form.'},
    title: {
      es: 'Atrapa ENERGÍAS RENOVABLES',
      eu: 'Harrapatu ENERGIA BERRIZTAGARRIAK',
      en: 'Catch RENEWABLE ENERGIES',
    },
    good: {
      es: ['Solar', 'Eólica', 'Hidráulica', 'Geotérmica'],
      eu: ['Eguzkia', 'Haizea', 'Ura', 'Geotermia'],
      en: ['Solar', 'Wind', 'Hydro', 'Geothermal'],
    },
    bad: {
      es: ['Carbón', 'Gas natural', 'Petróleo'],
      eu: ['Ikatza', 'Gas naturala', 'Petrolioa'],
      en: ['Coal', 'Natural gas', 'Oil'],
    },
  },
  {
    reason:{es:'La Luna es un satélite de la Tierra. Los cometas y los asteroides son cuerpos menores.',eu:'Ilargia Lurraren satelitea da. Kometak eta asteroideak gorputz txikiak dira.',en:'The Moon is a satellite of Earth. Asteroids and comets are small bodies.'},
    title: {
      es: 'Atrapa PLANETAS DEL SISTEMA SOLAR',
      eu: 'Harrapatu EGUZKI SISTEMAKO PLANETAK',
      en: 'Catch SOLAR SYSTEM PLANETS',
    },
    good: {
      es: ['Marte', 'Júpiter', 'Saturno', 'Venus'],
      eu: ['Marte', 'Jupiter', 'Saturno', 'Artizarra'],
      en: ['Mars', 'Jupiter', 'Saturn', 'Venus'],
    },
    bad: {
      es: ['Cometa', 'Asteroide', 'Luna'],
      eu: ['Kometa', 'Asteroidea', 'Ilargia'],
      en: ['Comet', 'Asteroid', 'Moon'],
    },
  },
];

const AtomCatcherGame: React.FC<{
  language: AppLanguage;
  onFinish: (score: number) => void;
}> = ({ language, onFinish }) => {
  const mission = useMemo(
    () => SCIENCE_MISSIONS[Math.floor(Math.random() * SCIENCE_MISSIONS.length)],
    []
  );
  const [classification, setClassification] = useState('');
  const [droneX, setDroneX] = useState(50);
  const [orbs, setOrbs] = useState<ScienceOrb[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(34);

  const droneXRef = useRef(50);
  const keysRef = useRef({ left: false, right: false });
  const scoreRef = useRef(0);
  const orbsRef = useRef<ScienceOrb[]>([]);
  const spawnRef = useRef(0);
  const idRef = useRef(1);
  const finishedRef = useRef(false);

  const triggerFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish(scoreRef.current);
  }, [onFinish]);

  useEffect(() => {
    const timer = window.setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!timeLeft) triggerFinish();
  }, [timeLeft, triggerFinish]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keysRef.current.right = true;
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!finishedRef.current) {
        if (keysRef.current.left) droneXRef.current = Math.max(10, droneXRef.current - 68 * dt);
        if (keysRef.current.right) droneXRef.current = Math.min(90, droneXRef.current + 68 * dt);
        setDroneX(droneXRef.current);

        spawnRef.current += dt;
        const nextOrbs: ScienceOrb[] = [];
        for (const o of orbsRef.current) {
          const ny = o.yPct + o.speed * dt;
          if (ny >= 78 && ny <= 92 && Math.abs(o.xPct - droneXRef.current) < 13) {
            setClassification((o.isValid ? '✓ ' : '✗ ') + o.label + ' · ' + (o.isValid ? '+45' : '−25'));
            if (o.isValid) {
              scoreRef.current += 45;
              setScore(scoreRef.current);
              AudioManager.playPianoNote(587.33, 0.16, 0.8, 'crystal');
            } else {
              scoreRef.current = Math.max(0, scoreRef.current - 25);
              setScore(scoreRef.current);
              AudioManager.playPianoNote(174.61, 0.22, 0.8, 'txalaparta');
            }
            continue;
          }
          if (ny < 98) nextOrbs.push({ ...o, yPct: ny });
        }

        if (spawnRef.current >= 0.85) {
          spawnRef.current = 0;
          idRef.current += 1;
          const isValid = Math.random() < 0.65;
          const pool = isValid ? mission.good[language] : mission.bad[language];
          nextOrbs.push({
            id: idRef.current,
            label: pool[Math.floor(Math.random() * pool.length)],
            isValid,
            xPct: 20 + Math.random() * 60,
            yPct: 0,
            speed: 30 + Math.random() * 14,
          });
        }
        orbsRef.current = nextOrbs;
        setOrbs(nextOrbs);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [language, mission]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-200 px-1">
        <span className="text-cyan-300">{mission.title[language]}</span>
        <div className="flex items-center gap-3">
          <span className="text-white">{translator(language)('Puntos','Puntuak','Score')} {score}</span>
          <span className="font-mono text-slate-300">{timeLeft}s</span>
        </div>
      </div>

      <div
        className="relative h-64 rounded-xl overflow-hidden border border-cyan-400/35 bg-[#071829] cursor-ew-resize touch-none select-none"
        {...trackPointer(droneXRef,10,'x')}
      >
        {orbs.map((o) => (
          <div
            key={o.id}
            className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full text-xs font-bold border shadow-md whitespace-nowrap bg-cyan-500/25 border-cyan-300 text-cyan-100`}
            style={{ left: `${o.xPct}%`, top: `${o.yPct}%` }}
          >
            {o.label}
          </div>
        ))}

        <div
          role="status"
          className="absolute top-1 left-1 text-xs bg-slate-950/85 text-white rounded-lg px-2"
        >
          {classification}
        </div>
        {/* Magnetic Lab Drone */}
        <div
          className="absolute bottom-3 -translate-x-1/2 w-20 h-7 rounded-xl bg-cyan-400 border-2 border-white flex items-center justify-center text-[11px] font-black text-slate-950 shadow-lg shadow-cyan-400/40"
          style={{ left: `${droneX}%` }}
        >
          {language==='en'?'DRONE':'DRON'}
        </div>
      </div>
      <p className="text-sm text-cyan-100 leading-snug">{mission.reason[language]}</p>
    </div>
  );
};

// ============================================================================
// 5. NATURA — BIOSPHERE POLLINATOR FLIGHT
// ============================================================================
interface MeadowEntity {
  id: number;
  kind: 'flower' | 'smog';
  xPct: number;
  yPct: number;
  speed: number;
  color: string;
}

const PollinatorFlightGame: React.FC<{
  language: AppLanguage;
  onFinish: (score: number) => void;
}> = ({ language, onFinish }) => {
  const [beeY, setBeeY] = useState(50);
  const [entities, setEntities] = useState<MeadowEntity[]>([]);
  const [score, setScore] = useState(0);
  const [pollinated, setPollinated] = useState(0);
  const [timeLeft, setTimeLeft] = useState(32);

  const beeYRef = useRef(50);
  const keysRef = useRef({ up: false, down: false });
  const scoreRef = useRef(0);
  const listRef = useRef<MeadowEntity[]>([]);
  const spawnRef = useRef(0);
  const idRef = useRef(1);
  const finishedRef = useRef(false);

  const triggerFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish(scoreRef.current);
  }, [onFinish]);

  useEffect(() => {
    const timer = window.setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!timeLeft) triggerFinish();
  }, [timeLeft, triggerFinish]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') keysRef.current.up = true;
      if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') keysRef.current.down = true;
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') keysRef.current.up = false;
      if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') keysRef.current.down = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;
    const flowerCols = ['#f472b6', '#fbbf24', '#c084fc', '#38bdf8'];
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!finishedRef.current) {
        if (keysRef.current.up) beeYRef.current = Math.max(12, beeYRef.current - 65 * dt);
        if (keysRef.current.down) beeYRef.current = Math.min(88, beeYRef.current + 65 * dt);
        setBeeY(beeYRef.current);

        spawnRef.current += dt;
        const next: MeadowEntity[] = [];
        for (const item of listRef.current) {
          const nx = item.xPct - item.speed * dt;
          if (nx >= 10 && nx <= 24 && Math.abs(item.yPct - beeYRef.current) < 13) {
            if (item.kind === 'flower') {
              scoreRef.current += 45;
              setScore(scoreRef.current);
              setPollinated((p) => p + 1);
              AudioManager.playPianoNote(523.25 + (idRef.current % 4) * 55, 0.16, 0.8, 'crystal');
            } else {
              scoreRef.current = Math.max(0, scoreRef.current - 20);
              setScore(scoreRef.current);
              AudioManager.playPianoNote(165, 0.2, 0.75, 'txalaparta');
            }
            continue;
          }
          if (nx > -6) next.push({ ...item, xPct: nx });
        }

        if (spawnRef.current >= 0.78) {
          spawnRef.current = 0;
          idRef.current += 1;
          const isFlower = Math.random() < 0.68;
          next.push({
            id: idRef.current,
            kind: isFlower ? 'flower' : 'smog',
            xPct: 102,
            yPct: 14 + Math.random() * 72,
            speed: 34 + Math.random() * 14,
            color: flowerCols[idRef.current % flowerCols.length],
          });
        }
        listRef.current = next;
        setEntities(next);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-200 px-1">
        <div className="flex items-center gap-3">
          <span className="text-emerald-300">{translator(language)('Puntos','Puntuak','Score')} {score}</span>
          <span className="text-amber-200">
            {language === 'eu'
              ? `Loreak: ${pollinated}`
              : language === 'en'
                ? `Flowers: ${pollinated}`
                : `Flores: ${pollinated}`}
          </span>
        </div>
        <span className="font-mono text-slate-300">{timeLeft}s</span>
      </div>

      <div
        className="relative h-64 rounded-xl overflow-hidden border border-emerald-400/35 bg-gradient-to-b from-[#0b2e26] to-[#113d27] cursor-ns-resize touch-none select-none"
        {...trackPointer(beeYRef,12,'y')}
      >
        {entities.map((ent) =>
          ent.kind === 'flower' ? (
            <div
              key={ent.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full border-2 border-white flex items-center justify-center shadow-md"
              style={{ left: `${ent.xPct}%`, top: `${ent.yPct}%`, backgroundColor: ent.color }}
            >
              <div className="w-3 h-3 rounded-full bg-amber-300" />
            </div>
          ) : (
            <div
              key={ent.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-full bg-slate-600/90 border border-slate-400 text-[10px] font-bold text-slate-100"
              style={{ left: `${ent.xPct}%`, top: `${ent.yPct}%` }}
            >
              SMOG
            </div>
          )
        )}

        {/* Honeybee sprite */}
        <div
          className="absolute left-[16%] -translate-x-1/2 -translate-y-1/2 w-12 h-8 rounded-full bg-amber-400 border-2 border-slate-900 flex items-center justify-center shadow-lg"
          style={{ top: `${beeY}%` }}
        >
          <div className="w-2 h-full bg-slate-900/80 mx-0.5" />
          <div className="w-2 h-full bg-slate-900/80 mx-0.5" />
        </div>
      </div>

      <div className="text-[11px] text-emerald-200/90 bg-emerald-950/60 border border-emerald-400/20 rounded-lg px-3 py-2">
        {language === 'eu'
          ? 'Erleak lore batetik bestera joatean polena garraia dezake. Horrek haziak sortzen laguntzen du.'
          : language === 'en'
            ? 'Visiting different flowers lets a bee carry pollen from one to another. This helps plants form seeds.'
            : 'Una abeja puede transportar polen de una flor a otra. Así ayuda a que se formen semillas.'}
      </div>
    </div>
  );
};

// ============================================================================
// 6. HISTORIA — GUARDIÁN DEL TIEMPO / TIME RUNNER
// ============================================================================
interface TimeDropItem {
  id: number;
  label: string;
  authentic: boolean;
  xPct: number;
  yPct: number;
  speed: number;
}

const TIME_WAVES: {
  eraLabel: Record<AppLanguage, string>;
  authenticPool: Record<AppLanguage, string[]>;
  anachronismPool: Record<AppLanguage, string[]>;
}[] = [
  {
    eraLabel: {
      es: 'ERA ACTIVA: ANTIGÜEDAD (Egipto y Roma)',
      eu: 'ARO AKTIBOA: ANTZINAROA (Egipto eta Erroma)',
      en: 'ACTIVE ERA: ANTIQUITY (Egypt & Rome)',
    },
    authenticPool: {
      es: ['Papiro', 'Acueducto', 'Mosaico', 'Ánfora'],
      eu: ['Papiroa', 'Akueduktua', 'Mosaikoa', 'Anfora'],
      en: ['Papyrus', 'Aqueduct', 'Mosaic', 'Amphora'],
    },
    anachronismPool: {
      es: ['Móvil 5G', 'Cohete', 'Televisor'],
      eu: ['5G Mugikorra', 'Suziria', 'Telebista'],
      en: ['Smartphone', 'Rocket', 'TV Set'],
    },
  },
  {
    eraLabel: {
      es: 'ERA ACTIVA: EDAD MODERNA (1522 · Renacimiento)',
      eu: 'ARO AKTIBOA: ARO MODERNOA (1522 · Errenazimentua)',
      en: 'ACTIVE ERA: EARLY MODERN (1522 · Renaissance)',
    },
    authenticPool: {
      es: ['Imprenta', 'Brújula', 'Nao Victoria', 'Mapa náutico'],
      eu: ['Inprenta', 'Iparrorratza', 'Victoria Naoa', 'Itsas mapa'],
      en: ['Press', 'Compass', 'Nao Victoria', 'Sea chart'],
    },
    anachronismPool: {
      es: ['Dron', 'Microondas', 'Laptop'],
      eu: ['Drona', 'Mikrouhin labea', 'Ordenagailua'],
      en: ['Quad Drone', 'Microwave', 'Laptop'],
    },
  },
  {
    eraLabel: {
      es: 'ERA ACTIVA: PREHISTORIA (Cuevas y Dólmenes)',
      eu: 'ARO AKTIBOA: HISTORIAURREA (Haitzuloak eta Trikuharriak)',
      en: 'ACTIVE ERA: PREHISTORY (Caves & Dolmens)',
    },
    authenticPool: {
      es: ['Bifaz', 'Ocre Ekain', 'Hoguera', 'Dolmen'],
      eu: ['Bifaza', 'Ekain Okrea', 'Sua', 'Trikuharria'],
      en: ['Handaxe', 'Cave Ochre', 'Hearth', 'Dolmen'],
    },
    anachronismPool: {
      es: ['Reloj Digital', 'Submarino', 'Dron'],
      eu: ['Erloju Digitala', 'Urpekontzia', 'Drona'],
      en: ['Digital Watch', 'Submarine', 'Drone'],
    },
  },
];

const TimeRunnerGame: React.FC<{
  language: AppLanguage;
  onFinish: (score: number) => void;
}> = ({ language, onFinish }) => {
  const [finding, setFinding] = useState('');
  const [shipX, setShipX] = useState(50);
  const [drops, setDrops] = useState<TimeDropItem[]>([]);
  const [score, setScore] = useState(0);
  const [collected, setCollected] = useState(0);
  const [timeLeft, setTimeLeft] = useState(28);
  const [waveIdx, setWaveIdx] = useState(0);

  const shipXRef = useRef(50);
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const listRef = useRef<TimeDropItem[]>([]);
  const scoreRef = useRef(0);
  const waveIdxRef = useRef(0);
  const spawnRef = useRef(0);
  const idRef = useRef(1);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let clockAcc = 0;
    let remaining = 28;

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clockAcc += dt;
      spawnRef.current += dt;

      if (keysRef.current.left) shipXRef.current = Math.max(8, shipXRef.current - 72 * dt);
      if (keysRef.current.right) shipXRef.current = Math.min(92, shipXRef.current + 72 * dt);
      setShipX(shipXRef.current);

      if (clockAcc >= 1) {
        clockAcc -= 1;
        remaining -= 1;
        setTimeLeft(remaining);
        const nextWave = Math.min(TIME_WAVES.length - 1, Math.floor((28 - remaining) / 10));
        if (nextWave !== waveIdxRef.current) {
          listRef.current = [];
          setFinding('');
          waveIdxRef.current = nextWave;
          setWaveIdx(nextWave);
        }
        if (remaining <= 0) {
          finishRef.current(scoreRef.current);
          return;
        }
      }

      const next: TimeDropItem[] = [];
      for (const item of listRef.current) {
        const ny = item.yPct + item.speed * dt;
        const caught = ny >= 76 && ny <= 90 && Math.abs(item.xPct - shipXRef.current) < 12;
        if (caught) {
          setFinding((item.authentic ? '✓ ' : '✗ ') + item.label + ' · ' + (item.authentic ? '+45' : '−20'));
          if (item.authentic) {
            scoreRef.current += 45;
            setScore(scoreRef.current);
            setCollected((c) => c + 1);
            AudioManager.playStarCollect();
          } else {
            scoreRef.current = Math.max(0, scoreRef.current - 20);
            setScore(scoreRef.current);
            AudioManager.playPianoNote(175, 0.2, 0.75, 'txalaparta');
          }
          continue;
        }
        if (ny < 102) next.push({ ...item, yPct: ny });
      }

      if (spawnRef.current >= 0.74) {
        spawnRef.current = 0;
        idRef.current += 1;
        const wave = TIME_WAVES[waveIdxRef.current];
        const isAuthentic = Math.random() < 0.66;
        const pool = isAuthentic ? wave.authenticPool[language] : wave.anachronismPool[language];
        const label = pool[idRef.current % pool.length];
        next.push({
          id: idRef.current,
          label,
          authentic: isAuthentic,
          xPct: 20 + Math.random() * 60,
          yPct: -4,
          speed: 34 + Math.random() * 14,
        });
      }

      listRef.current = next;
      setDrops(next);
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [language]);

  const activeWave = TIME_WAVES[waveIdx];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-200 px-1">
        <div className="flex items-center gap-3">
          <span className="text-amber-300">{translator(language)('Puntos','Puntuak','Score')} {score}</span>
          <span className="text-emerald-300">
            {language === 'eu'
              ? `Erlikiak: ${collected}`
              : language === 'en'
                ? `Relics: ${collected}`
                : `Reliquias: ${collected}`}
          </span>
        </div>
        <span className="font-mono text-slate-300">{timeLeft}s</span>
      </div>

      <div className="px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-center text-xs font-bold text-amber-200">
        {activeWave.eraLabel[language]}
      </div>

      <div
        className="relative h-64 rounded-xl overflow-hidden border border-amber-400/35 bg-gradient-to-b from-[#1a130b] to-[#2c1c0f] cursor-ew-resize touch-none select-none"
        {...trackPointer(shipXRef,8,'x')}
      >
        {drops.map((d) => (
          <div
            key={d.id}
            className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg border text-[11px] font-bold shadow-md bg-amber-400/90 border-amber-100 text-slate-950`}
            style={{ left: `${d.xPct}%`, top: `${d.yPct}%` }}
          >
            {d.label}
          </div>
        ))}

        <div
          role="status"
          className="absolute top-1 left-1 text-xs bg-slate-950/85 text-white rounded-lg px-2"
        >
          {finding}
        </div>
        {/* Golden Chrono-Astrolabe Vessel */}
        <div
          className="absolute top-[82%] -translate-x-1/2 -translate-y-1/2 w-16 h-6 rounded-full bg-amber-400 border-2 border-amber-100 flex items-center justify-center shadow-lg"
          style={{ left: `${shipX}%` }}
        >
          <div className="w-4 h-4 rounded-full border-2 border-slate-900 bg-sky-300" />
        </div>
      </div>

      <div className="text-[11px] text-amber-200/90 bg-amber-950/50 border border-amber-400/20 rounded-lg px-3 py-2">
        {language === 'eu'
          ? 'Oroitu: Anakronismoa bere garaitik kanpo dagoen objektu bat da (adib. smartphone bat Erroman!).'
          : language === 'en'
            ? 'Time Tip: An anachronism is an object out of its true historical era — catch authentic artifacts and dodge the impostors!'
            : 'Pista histórica: Un anacronismo es un objeto fuera de su época (como un móvil en el Imperio Romano).'}
      </div>
    </div>
  );
};

// ============================================================================
// MAIN ARCADE MODAL CONTAINER
// ============================================================================
export const ArcadeGameModal: React.FC<ArcadeGameModalProps> = ({
  academyId,
  language,
  bestScore,
  onClose,
  onComplete,
}) => {
  const meta = ARCADE_META[academyId];
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [finalScore, setFinalScore] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [earnedCoins, setEarnedCoins] = useState(0);
  const [runKey, setRunKey] = useState(0);

  const handleFinish = useCallback(
    (score: number) => {
      const xp = score <= 0 ? 0 : Math.max(25, Math.min(140, Math.round(score * 0.22) + 25));
      const coins = score <= 0 ? 0 : Math.max(20, Math.min(120, Math.round(score * 0.18) + 20));
      setFinalScore(score);
      setEarnedXp(xp);
      setEarnedCoins(coins);
      setPhase('done');
      if (score > 0) {
        AudioManager.playSuccess();
        onComplete(academyId, score, xp, coins);
      }
    },
    [academyId, onComplete]
  );

  const startRun = () => {
    AudioManager.playUiClick();
    setRunKey((k) => k + 1);
    setPhase('playing');
  };

  return (
    <div className="cabinet fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#041936]/70"
      data-testid={'cabinet-'+academyId} role="dialog" aria-modal="true" aria-label={meta.title[language]}
      style={{'--cabinet-color':meta.accent} as React.CSSProperties}>
      <div className="w-full max-w-2xl max-h-[94dvh] rounded-[28px] border-4 border-[#10283d] bg-[#fffaf0] game-sheet text-[#35495c] shadow-2xl overflow-y-auto">
        {/* Neon Arcade Marquee Header */}
        <div
          className="px-5 py-4 border-b border-[#10283d]/15 flex items-center justify-between"
          style={{
            background: `linear-gradient(90deg, ${meta.accent}66 0%, #fffaf0 75%)`,
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-950 shadow-md"
              style={{ backgroundColor: meta.accent }}
            >
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-[#10283d]">{meta.title[language]}</h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-2.5 py-1 rounded-lg bg-[#10283d]/5 border border-[#10283d]/15 text-[14px] font-semibold text-amber-800 flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" />
              {Math.max(bestScore, finalScore)}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={translator(language)('Cerrar','Itxi','Close')}
              data-testid="cabinet-close"
              className="p-2 rounded-lg text-[#35495c] hover:bg-[#10283d]/10 hover:text-[#10283d] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5">
          {phase === 'ready' && (
            <div className="py-6 text-center space-y-5">
              <div className="cabinet-art">
                <WorldCrest id={academyId}/>
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <p className="text-[16px] text-[#35495c]">{meta.subtitle[language]}</p>
                <p className="text-[14px] text-fuchsia-800 font-medium">{meta.controls[language]}</p>
              </div>
              <button
                type="button"
                onClick={startRun} data-testid="cabinet-start"
                className="px-12 py-3.5 rounded-2xl font-bold text-slate-950 text-[21px] tracking-wide shadow-lg hover:brightness-110 transition-all"
                style={{ backgroundColor: meta.accent }}
              >
                {language === 'eu'
                  ? 'Jolastu'
                  : language === 'en'
                    ? 'Play'
                    : 'Jugar'}
              </button>
            </div>
          )}

          {phase !== 'playing' && <Apply id={academyId} lang={language} />}
          {phase === 'playing' && (
            <div key={runKey} data-testid="cabinet-play" className="cabinet-play rounded-2xl bg-[#101a2c] p-4 text-slate-100">
              {academyId === 'ku' && <MathMeteorGame language={language} onFinish={handleFinish} />}
              {academyId === 'doinu' && <RhythmStarGame language={language} onFinish={handleFinish} />}
              {academyId === 'bira' && <EuskaraWordDashGame language={language} onFinish={handleFinish} />}
              {academyId === 'zientzia' && <AtomCatcherGame language={language} onFinish={handleFinish} />}
              {academyId === 'natura' && <PollinatorFlightGame language={language} onFinish={handleFinish} />}
              {academyId === 'historia' && <TimeRunnerGame language={language} onFinish={handleFinish} />}
            </div>
          )}

          {phase === 'done' && (
            <div className="py-5 text-center space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 border border-emerald-600/60 text-emerald-800 text-[14px] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                {language === 'eu'
                  ? 'Partida Amaituta!'
                  : language === 'en'
                    ? 'Arcade Run Complete!'
                    : '¡Partida Completada!'}
              </div>
              <div className="text-4xl font-black font-mono text-[#10283d]">{finalScore} PTS</div>
              <div className="flex items-center justify-center gap-4 text-[16px] font-semibold">
                <div className="px-4 py-2 rounded-xl bg-sky-100 border border-sky-600/60 text-sky-800">
                  +{earnedXp} XP
                </div>
                <div className="px-4 py-2 rounded-xl bg-amber-100 border border-amber-600/60 text-amber-800 flex items-center gap-1.5">
                  <Coins className="w-4 h-4" />+{earnedCoins}
                </div>
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={startRun}
                  className="px-5 py-2.5 rounded-xl font-bold text-slate-950 text-[16px] flex items-center gap-2 hover:brightness-110 transition-all"
                  style={{ backgroundColor: meta.accent }}
                >
                  <RotateCcw className="w-4 h-4" />
                  {language === 'eu' ? 'Jokatu Berriro' : language === 'en' ? 'Play Again' : 'Jugar Otra Vez'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-[#10283d]/10 hover:bg-[#10283d]/10 text-[#10283d] text-[16px] font-semibold transition-colors"
                >
                  {language === 'eu'
                    ? 'Itzuli Aretora'
                    : language === 'en'
                      ? 'Back to Hall'
                      : 'Volver al Salón'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

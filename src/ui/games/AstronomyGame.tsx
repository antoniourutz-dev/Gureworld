import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Moon,
  Orbit,
  RotateCcw,
  Sparkles,
  Sun,
  Telescope,
  X,
} from 'lucide-react';
import { AudioManager } from '../../systems/AudioManager';

interface AstronomyGameProps {
  onClose: () => void;
  onComplete: (score: number, xpEarned: number) => void;
}

interface PlanetDef {
  id: string;
  order: number; // 1..8
  name: string;
  color: string;
  accent: string;
  radiusPx: number;
  orbitR: number;
  speed: number;
  hasRing?: boolean;
  category: 'Rocoso' | 'Gigante Gaseoso' | 'Gigante Helado';
  fact: string;
  clue: string;
}

const PLANETS: PlanetDef[] = [
  {
    id: 'mercurio',
    order: 1,
    name: 'Mercurio',
    color: '#94a3b8',
    accent: '#cbd5e1',
    radiusPx: 6,
    orbitR: 38,
    speed: 1.65,
    category: 'Rocoso',
    fact: 'Es el planeta más cercano al Sol y tarda solo 88 días terrestres en dar una vuelta.',
    clue: 'El planeta más pequeño y cercano al Sol, lleno de cráteres y sin lunas.',
  },
  {
    id: 'venus',
    order: 2,
    name: 'Venus',
    color: '#eab308',
    accent: '#fde047',
    radiusPx: 8.5,
    orbitR: 54,
    speed: 1.28,
    category: 'Rocoso',
    fact: 'Su densa atmósfera atrapa el calor y lo convierte en el planeta más caliente.',
    clue: 'Brilla muchísimo al amanecer y es el planeta más caluroso del Sistema Solar.',
  },
  {
    id: 'tierra',
    order: 3,
    name: 'Tierra',
    color: '#0284c7',
    accent: '#34d399',
    radiusPx: 9,
    orbitR: 72,
    speed: 1.0,
    category: 'Rocoso',
    fact: 'El único planeta conocido con agua líquida en la superficie y atmósfera respirable.',
    clue: 'Nuestro hogar azul con océanos líquidos y una sola luna natural.',
  },
  {
    id: 'marte',
    order: 4,
    name: 'Marte',
    color: '#dc2626',
    accent: '#fb923c',
    radiusPx: 7.5,
    orbitR: 90,
    speed: 0.78,
    category: 'Rocoso',
    fact: 'Su suelo rico en óxido de hierro le da su color rojizo y alberga el volcán más alto: el Monte Olimpo.',
    clue: 'El planeta rojo, hogar del gigantesco volcán Monte Olimpo.',
  },
  {
    id: 'jupiter',
    order: 5,
    name: 'Júpiter',
    color: '#d97706',
    accent: '#fde68a',
    radiusPx: 14,
    orbitR: 115,
    speed: 0.54,
    category: 'Gigante Gaseoso',
    fact: 'Es el planeta más grande del Sistema Solar; su Gran Mancha Roja es una tormenta mayor que la Tierra.',
    clue: 'El coloso gaseoso más grande, famoso por su Gran Mancha Roja.',
  },
  {
    id: 'saturno',
    order: 6,
    name: 'Saturno',
    color: '#ca8a04',
    accent: '#fef08a',
    radiusPx: 12,
    orbitR: 142,
    speed: 0.42,
    hasRing: true,
    category: 'Gigante Gaseoso',
    fact: 'Sus espectaculares anillos están formados por millones de fragmentos de hielo y roca.',
    clue: 'Gigante gaseoso rodeado por los anillos de hielo más brillantes.',
  },
  {
    id: 'urano',
    order: 7,
    name: 'Urano',
    color: '#06b6d4',
    accent: '#a5f3fc',
    radiusPx: 10,
    orbitR: 166,
    speed: 0.31,
    category: 'Gigante Helado',
    fact: 'Gira casi tumbado de lado (98° de inclinación) y su gas metano le da un tono turquesa.',
    clue: 'Gigante helado de color turquesa que gira inclinado de lado.',
  },
  {
    id: 'neptuno',
    order: 8,
    name: 'Neptuno',
    color: '#2563eb',
    accent: '#93c5fd',
    radiusPx: 10,
    orbitR: 188,
    speed: 0.24,
    category: 'Gigante Helado',
    fact: 'Es el planeta más lejano al Sol y tiene los vientos supersónicos más rápidos del Sistema Solar.',
    clue: 'El planeta azul profundo más alejado del Sol, azotado por vientos helados.',
  },
];

interface MoonChallenge {
  id: string;
  phaseName: string;
  targetAngle: number; // 0 = Nueva, 90 = Cuarto Creciente, 180 = Llena, 270 = Cuarto Menguante
  description: string;
  tip: string;
}

const MOON_CHALLENGES: MoonChallenge[] = [
  {
    id: 'full',
    phaseName: 'Luna Llena',
    targetAngle: 180,
    description: 'Coloca la Luna en el lado opuesto al Sol para ver su cara totalmente iluminada.',
    tip: 'Cuando la Tierra queda entre el Sol y la Luna, vemos el disco lunar completo.',
  },
  {
    id: 'first_quarter',
    phaseName: 'Cuarto Creciente',
    targetAngle: 90,
    description: 'Mueve la Luna a 90° de su órbita para iluminar exactamente la mitad derecha.',
    tip: 'En Cuarto Creciente la Luna forma un ángulo recto con el Sol y la Tierra.',
  },
  {
    id: 'new',
    phaseName: 'Luna Nueva',
    targetAngle: 0,
    description: 'Sitúa la Luna entre el Sol y la Tierra (0°) para que su cara iluminada mire al Sol.',
    tip: 'Durante la Luna Nueva la cara que mira hacia la Tierra queda en sombra.',
  },
  {
    id: 'last_quarter',
    phaseName: 'Cuarto Menguante',
    targetAngle: 270,
    description: 'Gira la Luna hasta los 270° para completar tres cuartos de su viaje mensual.',
    tip: 'En Cuarto Menguante vemos iluminada la otra mitad antes de volver a Luna Nueva.',
  },
];

type GamePhase = 'orbits' | 'moon' | 'telescope' | 'summary';

function shuffleIds(ids: string[]): string[] {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function angularDiff(a: number, b: number): number {
  const d = Math.abs((((a - b) % 360) + 540) % 360 - 180);
  return d;
}

/**
 * AstronomyGame: Interactive 3-stage Astronomy experience in Zientzia Cosmic Observatory:
 *  1. Ordena los 8 planetas en órbitas animadas alrededor del Sol
 *  2. Simulador interactivo de las 4 Fases Lunares (gira la Luna alrededor de la Tierra)
 *  3. Reto del Telescopio Espacial (identifica planetas por sus pistas científicas)
 */
export const AstronomyGame: React.FC<AstronomyGameProps> = ({ onClose, onComplete }) => {
  const [phase, setPhase] = useState<GamePhase>('orbits');
  const [tick, setTick] = useState(0);

  // Phase 1: Planet Orbit Placement
  const [placedCount, setPlacedCount] = useState(0); // 0..8 next expected order = placedCount + 1
  const [trayIds, setTrayIds] = useState<string[]>(() => shuffleIds(PLANETS.map((p) => p.id)));
  const [lastPlanetFact, setLastPlanetFact] = useState<string>(
    'Coloca cada planeta en su órbita empezando por la más cercana al Sol (Órbita 1).'
  );
  const [orbitFeedbackOk, setOrbitFeedbackOk] = useState<boolean | null>(null);

  // Phase 2: Lunar Phases interactive dial
  const [moonIdx, setMoonIdx] = useState(0);
  const [moonAngle, setMoonAngle] = useState(45);
  const [moonLocked, setMoonLocked] = useState(false);
  const [moonFeedback, setMoonFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Phase 3: Telescope Planet Identifier
  const telescopeTargets = useMemo(() => [PLANETS[4], PLANETS[3], PLANETS[6], PLANETS[5]], []);
  const [teleIdx, setTeleIdx] = useState(0);
  const [telePicked, setTelePicked] = useState<string | null>(null);
  const [teleFeedback, setTeleFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Scoring
  const [mistakes, setMistakes] = useState(0);
  const [correctActions, setCorrectActions] = useState(0);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTick((t) => t + dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const nextExpectedPlanet = PLANETS[placedCount] ?? null;

  const handlePickPlanet = (planetId: string) => {
    if (!nextExpectedPlanet) return;
    if (planetId === nextExpectedPlanet.id) {
      AudioManager.playStarCollect();
      const nextPlaced = placedCount + 1;
      setPlacedCount(nextPlaced);
      setCorrectActions((c) => c + 1);
      setOrbitFeedbackOk(true);
      setLastPlanetFact(
        `¡Órbita ${nextExpectedPlanet.order} completada! ${nextExpectedPlanet.name} (${nextExpectedPlanet.category}): ${nextExpectedPlanet.fact}`
      );
      if (nextPlaced === PLANETS.length) {
        AudioManager.playSuccess();
      }
    } else {
      AudioManager.playError();
      setMistakes((m) => m + 1);
      setOrbitFeedbackOk(false);
      const picked = PLANETS.find((p) => p.id === planetId);
      setLastPlanetFact(
        `${picked?.name ?? 'Ese planeta'} no va en la Órbita ${nextExpectedPlanet.order}. Pista: ${nextExpectedPlanet.clue}`
      );
    }
  };

  const currentMoonChallenge = MOON_CHALLENGES[moonIdx];
  const moonDistanceDeg = angularDiff(moonAngle, currentMoonChallenge.targetAngle);

  const handleCheckMoon = () => {
    if (moonLocked) return;
    if (moonDistanceDeg <= 22) {
      AudioManager.playStarCollect();
      setMoonLocked(true);
      setMoonAngle(currentMoonChallenge.targetAngle);
      setCorrectActions((c) => c + 1);
      setMoonFeedback({
        ok: true,
        text: `¡${currentMoonChallenge.phaseName} lograda! ${currentMoonChallenge.tip}`,
      });
    } else {
      AudioManager.playError();
      setMistakes((m) => m + 1);
      setMoonFeedback({
        ok: false,
        text: `Aún no coincide con ${currentMoonChallenge.phaseName}. Fíjate dónde da la luz del Sol (izquierda) sobre la Luna y gira el ángulo.`,
      });
    }
  };

  const handleNextMoon = () => {
    AudioManager.playUiClick();
    if (moonIdx + 1 < MOON_CHALLENGES.length) {
      setMoonIdx((i) => i + 1);
      setMoonLocked(false);
      setMoonFeedback(null);
      setMoonAngle((prev) => (prev + 125) % 360);
    } else {
      setPhase('telescope');
    }
  };

  const currentTeleTarget = telescopeTargets[teleIdx];
  const teleOptions = useMemo(() => {
    if (!currentTeleTarget) return [];
    const distractors = PLANETS.filter((p) => p.id !== currentTeleTarget.id);
    const picked = [
      currentTeleTarget,
      distractors[(teleIdx * 2) % distractors.length],
      distractors[(teleIdx * 2 + 3) % distractors.length],
      distractors[(teleIdx * 2 + 5) % distractors.length],
    ];
    return picked.sort((a, b) => a.order - b.order);
  }, [currentTeleTarget, teleIdx]);

  const finishAstronomy = (finalMistakes: number) => {
    const score = Math.max(65, Math.min(100, 100 - finalMistakes * 5));
    const xp = Math.max(95, Math.round(score * 1.35));
    setPhase('summary');
    AudioManager.playSuccess();
    onComplete(score, xp);
  };

  const handleAnswerTelescope = (planet: PlanetDef) => {
    if (telePicked || !currentTeleTarget) return;
    setTelePicked(planet.id);
    const isOk = planet.id === currentTeleTarget.id;
    let nextMistakes = mistakes;
    if (isOk) {
      AudioManager.playStarCollect();
      setCorrectActions((c) => c + 1);
      setTeleFeedback({ ok: true, text: `¡Blanco estelar! ${currentTeleTarget.fact}` });
    } else {
      AudioManager.playError();
      nextMistakes += 1;
      setMistakes(nextMistakes);
      setTeleFeedback({
        ok: false,
        text: `Has elegido ${planet.name}. ${planet.fact} Vuelve a comparar con la pista del telescopio.`,
      });
    }
  };

  const nextObservation = () => {
    if (!teleFeedback?.ok) {
      setTelePicked(null);
      setTeleFeedback(null);
      return;
    }
    if (teleIdx + 1 === telescopeTargets.length) finishAstronomy(mistakes);
    else {
      setTeleIdx((i) => i + 1);
      setTelePicked(null);
      setTeleFeedback(null);
    }
  };

  const handleRestart = () => {
    AudioManager.playUiClick();
    setPhase('orbits');
    setPlacedCount(0);
    setTrayIds(shuffleIds(PLANETS.map((p) => p.id)));
    setLastPlanetFact('Coloca cada planeta en su órbita empezando por la más cercana al Sol (Órbita 1).');
    setOrbitFeedbackOk(null);
    setMoonIdx(0);
    setMoonAngle(45);
    setMoonLocked(false);
    setMoonFeedback(null);
    setTeleIdx(0);
    setTelePicked(null);
    setTeleFeedback(null);
    setMistakes(0);
    setCorrectActions(0);
  };

  // Compute Moon SVG position around Earth (Sun is on the left at x=60)
  const moonRad = (moonAngle * Math.PI) / 180;
  const moonOrbitX = 320 - Math.cos(moonRad) * 95; // 0° = between Sun & Earth (left)
  const moonOrbitY = 128 - Math.sin(moonRad) * 76;

  // Describe visible illumination fraction for Earth observer view (0=new, 180=full)
  const illuminationRatio = (1 - Math.cos(moonRad)) / 2; // 0..1
  const illuminationPct = Math.round(illuminationRatio * 100);
  const isWaxing = moonAngle > 0 && moonAngle < 180;

  const finalScore = Math.max(65, Math.min(100, 100 - mistakes * 5));

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(6, 11, 20, 0.84)' }}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-[28px] border-4 border-[#10283d] shadow-2xl game-sheet overflow-hidden text-[#35495c]"
        style={{ backgroundColor: '#fffaf0' }}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#10283d]/15 bg-[#fbf1da] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 border border-indigo-600/60 flex items-center justify-center text-indigo-800 shrink-0">
              <Orbit className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-medium text-indigo-800">
                Observatorio Cósmico · Astronomía Interactiva
              </div>
              <h2 className="text-lg font-bold text-[#10283d] truncate">
                Planetario del Sistema Solar y Fases Lunares
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#536575] hover:text-[#10283d] hover:bg-[#10283d]/10 transition-colors shrink-0"
            aria-label="Cerrar juego de astronomía"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Phase Navigation Stepper */}
        <div className="px-5 py-2.5 bg-[#fbf1da] border-b border-[#10283d]/15 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {[
              { id: 'orbits' as const, label: '1. Órbitas Solares', Icon: Sun },
              { id: 'moon' as const, label: '2. Fases Lunares', Icon: Moon },
              { id: 'telescope' as const, label: '3. Telescopio', Icon: Telescope },
            ].map(({ id, label, Icon }) => {
              const active = phase === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    if (phase !== 'summary') {
                      AudioManager.playUiClick();
                      setPhase(id);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[14px] font-semibold transition-colors whitespace-nowrap ${
                    active ? 'bg-indigo-400 text-slate-950' : 'text-[#35495c] hover:bg-[#10283d]/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              );
            })}
          </div>
          <span className="text-[14px] font-mono-num text-cyan-800">
            Aciertos: {correctActions} · Errores: {mistakes}
          </span>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto ikasi-scroll space-y-4">
          {phase === 'orbits' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-[1.35fr_1fr] gap-4 items-start">
                {/* Animated Live 2D Solar System Orrery */}
                <div className="rounded-xl border border-[#10283d]/15 bg-[#0c1a2c] overflow-hidden relative">
                  <svg viewBox="0 0 420 420" className="w-full h-auto block select-none">
                    {/* Starfield backdrop */}
                    {Array.from({ length: 42 }, (_, i) => (
                      <circle
                        key={i}
                        cx={(i * 97 + 19) % 420}
                        cy={(i * 61 + 29) % 420}
                        r={i % 4 === 0 ? 1.5 : 0.9}
                        fill="#e0f2fe"
                        opacity={0.35 + (i % 5) * 0.12}
                      />
                    ))}

                    {/* 8 Orbital Tracks */}
                    {PLANETS.map((planet, idx) => {
                      const isPlaced = idx < placedCount;
                      const isTarget = idx === placedCount;
                      const angle = tick * planet.speed + idx * 1.1;
                      const px = 210 + Math.cos(angle) * planet.orbitR;
                      const py = 210 + Math.sin(angle) * planet.orbitR;

                      return (
                        <g key={planet.id}>
                          <circle
                            cx="210"
                            cy="210"
                            r={planet.orbitR}
                            fill="none"
                            stroke={
                              isTarget
                                ? '#38bdf8'
                                : isPlaced
                                  ? 'rgba(148, 163, 184, 0.32)'
                                  : 'rgba(148, 163, 184, 0.12)'
                            }
                            strokeWidth={isTarget ? 2 : 1}
                            strokeDasharray={isTarget ? '5 4' : undefined}
                          />

                          {/* Orbit number marker on top */}
                          {isTarget && (
                            <text
                              x="210"
                              y={210 - planet.orbitR - 4}
                              textAnchor="middle"
                              fill="#38bdf8"
                              fontSize="10"
                              fontWeight="700"
                            >
                              Órbita {planet.order}
                            </text>
                          )}

                          {/* Orbiting placed planet */}
                          {isPlaced && (
                            <g transform={`translate(${px}, ${py})`}>
                              {planet.hasRing && (
                                <ellipse
                                  rx={planet.radiusPx * 1.9}
                                  ry={planet.radiusPx * 0.6}
                                  fill="none"
                                  stroke="#fde68a"
                                  strokeWidth="2.4"
                                  transform="rotate(-18)"
                                />
                              )}
                              <circle r={planet.radiusPx} fill={planet.color} />
                              <circle
                                cx={-planet.radiusPx * 0.28}
                                cy={-planet.radiusPx * 0.28}
                                r={planet.radiusPx * 0.35}
                                fill={planet.accent}
                                opacity="0.6"
                              />
                              <text
                                y={planet.radiusPx + 11}
                                textAnchor="middle"
                                fill="#e2e8f0"
                                fontSize="9.5"
                                fontWeight="600"
                              >
                                {planet.name}
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })}

                    {/* Radiant Central Sun */}
                    <circle cx="210" cy="210" r="24" fill="#f97316" opacity="0.22" />
                    <circle cx="210" cy="210" r="18" fill="#facc15" />
                    <circle cx="206" cy="206" r="7" fill="#fef9c3" opacity="0.7" />
                    <text x="210" y="214" textAnchor="middle" fill="#7c2d12" fontSize="9" fontWeight="800">
                      SOL
                    </text>
                  </svg>
                </div>

                {/* Right Hangar: Planet Selector & Discovery Readout */}
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-[#fbf1da] border border-cyan-600/60">
                    <div className="text-[14px] font-semibold text-cyan-800">
                      {nextExpectedPlanet
                        ? `Selecciona el planeta de la Órbita ${nextExpectedPlanet.order}/8`
                        : '¡Sistema Solar completo en órbita!'}
                    </div>
                    <p className="text-[14px] text-[#35495c] mt-1 leading-relaxed">
                      {nextExpectedPlanet
                        ? nextExpectedPlanet.clue
                        : 'Todos los planetas giran en armonía alrededor del Sol. Continúa con las Fases Lunares.'}
                    </p>
                  </div>

                  {/* Planet Hangar Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    {trayIds.map((pid) => {
                      const p = PLANETS.find((item) => item.id === pid)!;
                      const alreadyPlaced = p.order <= placedCount;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={alreadyPlaced}
                          onClick={() => handlePickPlanet(p.id)}
                          className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors ${
                            alreadyPlaced
                              ? 'bg-emerald-100 border-emerald-600/60 text-emerald-800 opacity-75 cursor-default'
                              : 'bg-white border-[#10283d]/15 hover:border-indigo-400 text-[#10283d]'
                          }`}
                        >
                          <span
                            className="w-6 h-6 rounded-full shrink-0 border border-[#10283d]/30"
                            style={{ backgroundColor: p.color }}
                          />
                          <div className="min-w-0">
                            <div className="text-[14px] font-bold truncate">{p.name}</div>
                            <div className="text-[13px] text-[#536575] truncate">
                              {alreadyPlaced ? `Órbita ${p.order}` : p.category}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Live Fact Box */}
                  <div
                    className={`p-3 rounded-xl border text-[14px] leading-relaxed ${
                      orbitFeedbackOk === false
                        ? 'bg-amber-100 border-amber-600/60 text-amber-800'
                        : 'bg-indigo-100 border-indigo-600/60 text-indigo-800'
                    }`}
                  >
                    {lastPlanetFact}
                  </div>

                  {placedCount === PLANETS.length && (
                    <button
                      type="button"
                      onClick={() => {
                        AudioManager.playUiClick();
                        setPhase('moon');
                      }}
                      className="w-full py-2.5 rounded-xl bg-indigo-400 hover:bg-indigo-300 text-slate-950 font-bold text-[16px] transition-colors"
                    >
                      Pasar a Fases de la Luna →
                    </button>
                  )}
                </div>
              </div>
            </>
          )}

          {phase === 'moon' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#fbf1da] border border-indigo-600/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[14px] font-semibold text-indigo-800">
                    Reto Lunar {moonIdx + 1}/{MOON_CHALLENGES.length} · Objetivo:{' '}
                    {currentMoonChallenge.phaseName}
                  </div>
                  <p className="text-[16px] text-[#35495c] mt-0.5">{currentMoonChallenge.description}</p>
                </div>
                <span className="text-[14px] font-mono-num text-amber-800 shrink-0">
                  Ángulo: {moonAngle}° · Luz: {illuminationPct}%
                </span>
              </div>

              {/* Interactive Earth-Moon-Sun Orbital Stage + Earth View Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-[1.5fr_1fr] gap-4 items-stretch">
                <div className="rounded-xl border border-[#10283d]/15 bg-[#0c1a2c] overflow-hidden">
                  <svg viewBox="0 0 460 256" className="w-full h-auto block select-none">
                    {/* Sun rays coming from the left */}
                    <rect x="0" y="0" width="52" height="256" fill="#facc15" opacity="0.16" />
                    <circle cx="-18" cy="128" r="64" fill="#facc15" />
                    {[48, 88, 128, 168, 208].map((ry) => (
                      <line
                        key={ry}
                        x1="54"
                        y1={ry}
                        x2="138"
                        y2={ry}
                        stroke="#fde047"
                        strokeWidth="1.5"
                        strokeDasharray="6 6"
                        opacity="0.5"
                      />
                    ))}
                    <text x="12" y="24" fill="#fef08a" fontSize="11" fontWeight="700">
                      RAYOS DEL SOL →
                    </text>

                    {/* Moon Orbit Track around Earth */}
                    <ellipse
                      cx="320"
                      cy="128"
                      rx="95"
                      ry="76"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="1.5"
                      strokeDasharray="5 5"
                      opacity="0.45"
                    />

                    {/* Earth at (320, 128) — left half sunlit, right half night */}
                    <circle cx="320" cy="128" r="24" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
                    <path d="M 320 104 A 24 24 0 0 0 320 152 Z" fill="#0284c7" />
                    <circle cx="311" cy="122" r="5" fill="#34d399" opacity="0.85" />
                    <text x="320" y="166" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="600">
                      Tierra
                    </text>

                    {/* Moon along orbit (always sunlit on its left side facing the Sun) */}
                    <g transform={`translate(${moonOrbitX}, ${moonOrbitY})`}>
                      <circle r="13" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.5" />
                      <path d="M 0 -13 A 13 13 0 0 0 0 13 Z" fill="#f8fafc" />
                      <text y="-18" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">
                        Luna
                      </text>
                    </g>
                  </svg>
                </div>

                {/* Earth Observer View of the Moon */}
                <div className="rounded-xl border border-[#10283d]/15 bg-[#fbf1da] p-4 flex flex-col items-center justify-between text-center">
                  <div className="text-[14px] font-semibold text-[#35495c]">Así se ve desde la Tierra</div>
                  <svg viewBox="0 0 120 120" className="w-28 h-28 my-1">
                    <circle cx="60" cy="60" r="46" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                    {/* Approximate sunlit phase disc */}
                    {illuminationPct > 5 && (
                      <clipPath id="moonClip">
                        <circle cx="60" cy="60" r="45" />
                      </clipPath>
                    )}
                    {illuminationPct >= 92 ? (
                      <circle cx="60" cy="60" r="45" fill="#f8fafc" />
                    ) : illuminationPct <= 8 ? null : (
                      <g clipPath="url(#moonClip)">
                        <rect x={isWaxing ? 60 : 15} y="15" width="45" height="90" fill="#f8fafc" />
                        <ellipse
                          cx="60"
                          cy="60"
                          rx={Math.abs(Math.cos(moonRad)) * 45}
                          ry="45"
                          fill={illuminationRatio > 0.5 ? '#f8fafc' : '#1e293b'}
                        />
                      </g>
                    )}
                  </svg>
                  <div className="text-[14px] text-[#536575]">
                    Superficie iluminada:{' '}
                    <span className="text-[#10283d] font-mono-num font-bold">{illuminationPct}%</span>
                  </div>
                </div>
              </div>

              {/* Interactive Orbit Slider & Quick Quarter Buttons */}
              <div className="p-4 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 space-y-3">
                <label className="block space-y-1.5">
                  <div className="flex items-center justify-between text-[14px] font-semibold text-[#10283d]">
                    <span>Gira la órbita lunar</span>
                    <span className="font-mono-num text-indigo-800">{moonAngle}° / 360°</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={355}
                    step={5}
                    disabled={moonLocked}
                    value={moonAngle}
                    onChange={(e) => {
                      setMoonAngle(Number(e.target.value));
                      setMoonFeedback(null);
                    }}
                    className="w-full accent-indigo-400 cursor-pointer"
                  />
                </label>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {[0, 90, 180, 270].map((deg) => (
                      <button
                        key={deg}
                        type="button"
                        disabled={moonLocked}
                        onClick={() => {
                          AudioManager.playUiClick();
                          setMoonAngle(deg);
                          setMoonFeedback(null);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#10283d]/10 border border-[#10283d]/15 text-[14px] font-mono-num text-[#35495c] transition-colors"
                      >
                        {deg}°
                      </button>
                    ))}
                  </div>

                  {moonLocked ? (
                    <button
                      type="button"
                      onClick={handleNextMoon}
                      className="px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-[14px] transition-colors"
                    >
                      {moonIdx + 1 < MOON_CHALLENGES.length ? 'Siguiente fase →' : 'Ir al Telescopio →'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleCheckMoon}
                      className="px-4 py-2 rounded-lg bg-indigo-400 hover:bg-indigo-300 text-slate-950 font-bold text-[14px] transition-colors"
                    >
                      Comprobar fase lunar
                    </button>
                  )}
                </div>
              </div>

              {moonFeedback && (
                <div
                  className={`p-3 rounded-xl border text-[14px] font-medium ${
                    moonFeedback.ok
                      ? 'bg-emerald-100 border-emerald-600/60 text-emerald-800'
                      : 'bg-amber-100 border-amber-600/60 text-amber-800'
                  }`}
                >
                  {moonFeedback.text}
                </div>
              )}
            </div>
          )}

          {phase === 'telescope' && currentTeleTarget && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#fbf1da] border border-cyan-600/60 flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#0c1a2c] border-2 border-cyan-600/60 flex items-center justify-center shrink-0 relative">
                  <Compass className="w-7 h-7 text-cyan-800" />
                </div>
                <div>
                  <div className="text-[14px] font-semibold text-cyan-800">
                    Señal del Telescopio {teleIdx + 1}/{telescopeTargets.length}
                  </div>
                  <h3 className="text-[17px] sm:text-lg font-bold text-[#10283d] mt-0.5">
                    «{currentTeleTarget.clue}»
                  </h3>
                  <p className="text-[14px] text-[#536575] mt-0.5">
                    ¿A qué planeta está apuntando el observatorio?
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {teleOptions.map((opt) => {
                  const isPicked = telePicked === opt.id;
                  const isAnswer = opt.id === currentTeleTarget.id;
                  let cls = 'bg-white border-[#10283d]/15 hover:border-cyan-400 text-[#10283d]';
                  if (telePicked) {
                    if (isAnswer && teleFeedback?.ok)
                      cls = 'bg-emerald-100 border-emerald-400 text-emerald-800';
                    else if (isPicked) cls = 'bg-rose-100 border-rose-400 text-rose-800';
                    else cls = 'bg-white border-[#10283d]/15 text-[#536575]';
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(telePicked)}
                      onClick={() => handleAnswerTelescope(opt)}
                      className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-colors ${cls}`}
                    >
                      <span
                        className="w-7 h-7 rounded-full shrink-0 border border-[#10283d]/30"
                        style={{ backgroundColor: opt.color }}
                      />
                      <div>
                        <div className="text-[16px] font-bold">{opt.name}</div>
                        <div className="text-[13px] opacity-75">
                          Órbita {opt.order} · {opt.category}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {teleFeedback && (
                <div
                  className={`p-3 rounded-xl border text-[14px] font-medium ${
                    teleFeedback.ok
                      ? 'bg-emerald-100 border-emerald-600/60 text-emerald-800'
                      : 'bg-amber-100 border-amber-600/60 text-amber-800'
                  }`}
                >
                  {teleFeedback.text}
                  <button
                    className="block mt-3 bg-cyan-300 rounded-lg py-2 px-4 text-slate-950 font-semibold"
                    onClick={nextObservation}
                  >
                    {teleFeedback.ok ? 'Continuar →' : 'Volver a observar'}
                  </button>
                </div>
              )}
            </div>
          )}

          {phase === 'summary' && (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl mx-auto bg-indigo-400 text-slate-950 flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#10283d]">¡Misión de Astronomía completada!</h3>
                <p className="text-[16px] text-[#35495c] mt-1">
                  Has ordenado los 8 planetas, dominado las Fases Lunares y calibrado el telescopio ·
                  Precisión: <span className="font-mono-num text-cyan-800 font-bold">{finalScore}%</span>
                </p>
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-100 border border-indigo-600/60 text-[14px] font-semibold text-indigo-800">
                <Sparkles className="w-4 h-4 text-indigo-800" />
                Insignia «Astrónomo del Cosmos» desbloqueada
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10283d]/10 hover:bg-[#10283d]/10 text-[16px] font-semibold text-[#10283d] transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Jugar otra vez
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-indigo-400 hover:bg-indigo-300 text-[16px] font-bold text-slate-950 transition-colors"
                >
                  Volver al Observatorio 3D
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

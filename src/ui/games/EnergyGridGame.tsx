import React, { useEffect, useState } from 'react';
import {
  BatteryCharging,
  CheckCircle2,
  Cloud,
  CloudRain,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Waves,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { AudioManager } from '../../systems/AudioManager';

interface EnergyGridGameProps {
  onClose: () => void;
  onComplete: (score: number, xpEarned: number) => void;
}

interface DayShift {
  id: string;
  timeLabel: string;
  weatherLabel: string;
  skyTop: string;
  skyBottom: string;
  sunIntensity: number; // kW max if solar ON
  windIntensity: number; // kW max if wind ON
  hydroIntensity: number; // kW max if hydro ON
  townDemandKw: number;
  hint: string;
  scienceTakeaway: string;
  weatherIcon: 'sun' | 'cloud' | 'rain' | 'night';
}

const DAY_SHIFTS: DayShift[] = [
  {
    id: 'dawn',
    timeLabel: '08:00 · Amanecer',
    weatherLabel: 'Brisa fresca y primer sol',
    skyTop: '#1e3a5f',
    skyBottom: '#d97706',
    sunIntensity: 20,
    windIntensity: 25,
    hydroIntensity: 20,
    townDemandKw: 40,
    hint: 'La ciudad despierta y necesita 40 kW. Activa dos fuentes limpias o aprovecha el extra para cargar la batería.',
    scienceTakeaway: 'Por la mañana el sol aún está bajo: combinar solar con río o viento da estabilidad.',
    weatherIcon: 'sun',
  },
  {
    id: 'noon',
    timeLabel: '13:00 · Mediodía Radiante',
    weatherLabel: 'Sol máximo · poco viento',
    skyTop: '#0369a1',
    skyBottom: '#38bdf8',
    sunIntensity: 45,
    windIntensity: 10,
    hydroIntensity: 20,
    townDemandKw: 45,
    hint: '¡El sol produce 45 kW! Puedes encender también el río para guardar 20 kW en la batería para la noche.',
    scienceTakeaway:
      'Al mediodía la energía solar alcanza su pico máximo: ¡es el momento ideal para cargar baterías!',
    weatherIcon: 'sun',
  },
  {
    id: 'afternoon',
    timeLabel: '17:30 · Tarde Ventosa',
    weatherLabel: 'Viento fuerte del Cantábrico',
    skyTop: '#334155',
    skyBottom: '#f59e0b',
    sunIntensity: 15,
    windIntensity: 45,
    hydroIntensity: 20,
    townDemandKw: 60,
    hint: 'Llegan las nubes pero el viento sopla con fuerza (45 kW). Combínalo con el sol o el río para cubrir 60 kW.',
    scienceTakeaway:
      'En el País Vasco el viento del norte mueve los aerogeneradores justo cuando baja el sol.',
    weatherIcon: 'cloud',
  },
  {
    id: 'storm',
    timeLabel: '20:30 · Tormenta Nocturna',
    weatherLabel: 'Lluvia intensa · 0 sol · río crecido',
    skyTop: '#0f172a',
    skyBottom: '#1e293b',
    sunIntensity: 0,
    windIntensity: 35,
    hydroIntensity: 35,
    townDemandKw: 65,
    hint: 'De noche las placas solares dan 0 kW, pero la lluvia aumenta la fuerza del río y del viento.',
    scienceTakeaway:
      'La energía hidráulica aprovecha la lluvia y los embalses incluso de noche sin luz solar.',
    weatherIcon: 'rain',
  },
  {
    id: 'night_calm',
    timeLabel: '23:30 · Noche en Calma',
    weatherLabel: 'Sin sol y con viento débil · ¡Usa la batería!',
    skyTop: '#020617',
    skyBottom: '#0f172a',
    sunIntensity: 0,
    windIntensity: 5,
    hydroIntensity: 20,
    townDemandKw: 40,
    hint: 'No hay sol ni casi viento. Activa la descarga de la batería (+20 kW) junto al río para evitar apagones.',
    scienceTakeaway:
      'Las baterías inteligentes guardan la energía limpia del día para iluminar las noches tranquilas.',
    weatherIcon: 'night',
  },
];

type BatteryMode = 'idle' | 'charge' | 'discharge';

/**
 * EnergyGridGame: Hands-on 24-Hour Smart Clean Energy Grid operator game.
 * Students control Solar, Wind, Hydro, and Smart Battery storage across 5 dynamic
 * weather shifts to keep an animated Basque valley town powered with 100% clean energy.
 */
export const EnergyGridGame: React.FC<EnergyGridGameProps> = ({ onClose, onComplete }) => {
  const [shiftIdx, setShiftIdx] = useState(0);
  const [solarOn, setSolarOn] = useState(true);
  const [windOn, setWindOn] = useState(true);
  const [hydroOn, setHydroOn] = useState(false);
  const [batteryMode, setBatteryMode] = useState<BatteryMode>('idle');
  const [batteryStored, setBatteryStored] = useState(20); // 0..60 kWh
  const [shiftPassed, setShiftPassed] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);
  const [tick, setTick] = useState(0);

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

  const shift = DAY_SHIFTS[shiftIdx];
  const solarGen = solarOn ? shift.sunIntensity : 0;
  const windGen = windOn ? shift.windIntensity : 0;
  const hydroGen = hydroOn ? shift.hydroIntensity : 0;
  const rawGeneration = solarGen + windGen + hydroGen;

  // Keep the accepted power balance on screen until the next simulated one-hour sample.
  const canCharge = batteryStored < 60 || (shiftPassed && batteryMode === 'charge');
  const canDischarge = batteryStored >= 20 || (shiftPassed && batteryMode === 'discharge');
  const batteryDeltaToGrid =
    batteryMode === 'discharge' && canDischarge ? 20 : batteryMode === 'charge' && canCharge ? -20 : 0;

  const netGridKw = rawGeneration + batteryDeltaToGrid;
  const deficit = shift.townDemandKw - netGridKw;
  const surplus = netGridKw - shift.townDemandKw;
  const isBalanced = netGridKw >= shift.townDemandKw && surplus <= 25;

  const handleToggle = (setter: React.Dispatch<React.SetStateAction<boolean>>) => {
    if (shiftPassed) return;
    AudioManager.playUiClick();
    setFeedback(null);
    setter((v) => !v);
  };

  const handleSetBatteryMode = (mode: BatteryMode) => {
    if (shiftPassed) return;
    AudioManager.playUiClick();
    setFeedback(null);
    setBatteryMode(mode);
  };

  const handleConfirmShift = () => {
    if (shiftPassed) return;
    if (netGridKw < shift.townDemandKw) {
      AudioManager.playError();
      setMistakes((m) => m + 1);
      setFeedback({
        ok: false,
        text: `¡Faltan ${deficit} kW para iluminar el valle! Enciende otra fuente limpia o descarga la batería.`,
      });
      return;
    }
    if (surplus > 25) {
      AudioManager.playError();
      setMistakes((m) => m + 1);
      setFeedback({
        ok: false,
        text: `¡Sobran ${surplus} kW sin usar! Prueba a cargar la batería si tiene espacio o apaga una fuente para no desperdiciar energía.`,
      });
      return;
    }

    if (
      shift.id === 'afternoon' &&
      batteryStored + (batteryMode === 'charge' ? 20 : batteryMode === 'discharge' ? -20 : 0) < 20
    ) {
      setFeedback({
        ok: false,
        text: 'Reserva al menos 20 kWh para la noche. La próxima tormenta no dejará potencia suficiente para cargar. Prueba las tres fuentes y la carga simultánea.',
      });
      return;
    }
    AudioManager.playSuccess();
    setShiftPassed(true);
    setBatteryStored((prev) => {
      if (batteryMode === 'charge' && prev < 60) return Math.min(60, prev + 20);
      if (batteryMode === 'discharge' && prev >= 20) return Math.max(0, prev - 20);
      return prev;
    });
    setFeedback({
      ok: true,
      text: `¡Turno superado con ${netGridKw} kW limpios! ${shift.scienceTakeaway}`,
    });
  };

  const handleNextShift = () => {
    AudioManager.playUiClick();
    if (shiftIdx + 1 < DAY_SHIFTS.length) {
      setShiftIdx((i) => i + 1);
      setShiftPassed(false);
      setFeedback(null);
      setBatteryMode('idle');
    } else {
      const score = Math.max(65, Math.min(100, 100 - mistakes * 7));
      const xp = Math.max(95, Math.round(score * 1.35));
      setFinished(true);
      AudioManager.playSuccess();
      onComplete(score, xp);
    }
  };

  const handleRestart = () => {
    AudioManager.playUiClick();
    setShiftIdx(0);
    setSolarOn(true);
    setWindOn(true);
    setHydroOn(false);
    setBatteryMode('idle');
    setBatteryStored(20);
    setShiftPassed(false);
    setFeedback(null);
    setMistakes(0);
    setFinished(false);
  };

  const bladeDeg = (tick * (windGen > 0 ? 70 + windGen * 5 : 4)) % 360;
  const wheelDeg = (tick * (hydroGen > 0 ? 80 + hydroGen * 3 : 8)) % 360;
  const townLit = netGridKw >= shift.townDemandKw;
  const finalScore = Math.max(65, Math.min(100, 100 - mistakes * 7));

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
            <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-600/60 flex items-center justify-center text-emerald-800 shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-medium text-emerald-800">
                Observatorio Cósmico · Simulador de red eléctrica
              </div>
              <h2 className="text-lg font-bold text-[#10283d] truncate">
                Red Eléctrica Inteligente y Baterías Limpias
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#536575] hover:text-[#10283d] hover:bg-[#10283d]/10 transition-colors shrink-0"
            aria-label="Cerrar juego de red eléctrica"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shift Progress Bar */}
        <div className="px-5 py-2.5 bg-[#fbf1da] border-b border-[#10283d]/15 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-[#10283d]">
            {shift.weatherIcon === 'sun' && <Sun className="w-4 h-4 text-amber-800" />}
            {shift.weatherIcon === 'cloud' && <Cloud className="w-4 h-4 text-[#35495c]" />}
            {shift.weatherIcon === 'rain' && <CloudRain className="w-4 h-4 text-sky-800" />}
            {shift.weatherIcon === 'night' && <Moon className="w-4 h-4 text-indigo-800" />}
            <span>{shift.timeLabel}</span>
            <span className="text-[#536575]">· {shift.weatherLabel}</span>
          </div>
          <div className="flex items-center gap-3 text-[14px] font-mono-num">
            <span className="text-emerald-800">Batería: {batteryStored}/60 kWh</span>
            <span className="text-[#536575]">
              Turno {shiftIdx + 1}/{DAY_SHIFTS.length}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto ikasi-scroll space-y-4">
          {finished ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl mx-auto bg-emerald-400 text-slate-950 flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#10283d]">¡Cinco turnos de energía limpia!</h3>
                <p className="text-[16px] text-[#35495c] mt-1">
                  Has cubierto la demanda en las cinco franjas · Puntuación:{' '}
                  <span className="font-mono-num text-emerald-800 font-bold">{finalScore}%</span>
                </p>
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-100 border border-emerald-600/60 text-[14px] font-semibold text-emerald-800">
                <Sparkles className="w-4 h-4 text-emerald-800" />
                Insignia «Maestro de la Red Limpia» desbloqueada
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10283d]/10 hover:bg-[#10283d]/10 text-[16px] font-semibold text-[#10283d] transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Repetir jornada
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[16px] font-bold text-slate-950 transition-colors"
                >
                  Volver al Observatorio 3D
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Live Animated Eco-Grid Valley Diagram */}
              <div className="rounded-xl border border-[#10283d]/15 overflow-hidden bg-[#fbf1da]">
                <svg viewBox="0 0 640 210" className="w-full h-auto block select-none">
                  <defs>
                    <linearGradient id="gridSky" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={shift.skyTop} />
                      <stop offset="100%" stopColor={shift.skyBottom} />
                    </linearGradient>
                  </defs>
                  <rect width="640" height="210" fill="url(#gridSky)" />
                  <path d="M 0 164 Q 180 138 350 158 T 640 150 L 640 210 L 0 210 Z" fill="#1d4d3a" />

                  {/* Sun or Moon */}
                  {shift.sunIntensity > 0 ? (
                    <circle cx="88" cy="44" r={16 + shift.sunIntensity * 0.16} fill="#fde047" />
                  ) : (
                    <g transform="translate(84, 42)">
                      <circle r="16" fill="#e2e8f0" />
                      <circle cx="6" cy="-4" r="13" fill={shift.skyTop} />
                    </g>
                  )}

                  {/* Wind Turbine (Left) */}
                  <g transform="translate(76, 152)">
                    <rect x="-3" y="-68" width="6" height="68" fill="#cbd5e1" />
                    <g transform={`translate(0, -68) rotate(${bladeDeg})`}>
                      {[0, 120, 240].map((a) => (
                        <path
                          key={a}
                          d="M -2.5 0 L 2.5 0 L 1.2 -34 L -1.2 -34 Z"
                          fill={windOn ? '#f8fafc' : '#64748b'}
                          transform={`rotate(${a})`}
                        />
                      ))}
                      <circle r="4.5" fill={windOn ? '#38bdf8' : '#475569'} />
                    </g>
                    <text y="18" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="700">
                      {windGen} kW
                    </text>
                  </g>

                  {/* Solar Array (Mid-Left) */}
                  <g transform="translate(174, 154)">
                    <rect x="-4" y="-12" width="8" height="16" fill="#475569" />
                    <rect
                      x="-32"
                      y="-28"
                      width="64"
                      height="20"
                      rx="3"
                      fill={solarOn && shift.sunIntensity > 0 ? '#2563eb' : '#1e293b'}
                      stroke={solarOn ? '#93c5fd' : '#475569'}
                      strokeWidth="2"
                      transform="rotate(-14)"
                    />
                    <text y="16" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">
                      {solarGen} kW
                    </text>
                  </g>

                  {/* Hydro Waterwheel (Mid) */}
                  <g transform="translate(268, 158)">
                    <rect x="-32" y="2" width="64" height="12" rx="4" fill="#0284c7" />
                    <g transform={`translate(0, -10) rotate(${wheelDeg})`}>
                      <circle r="19" fill="none" stroke={hydroOn ? '#f59e0b' : '#64748b'} strokeWidth="4" />
                      {[0, 90, 180, 270].map((a) => (
                        <line
                          key={a}
                          x1="0"
                          y1="-19"
                          x2="0"
                          y2="19"
                          stroke={hydroOn ? '#fbbf24' : '#475569'}
                          strokeWidth="3"
                          transform={`rotate(${a})`}
                        />
                      ))}
                    </g>
                    <text y="28" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="700">
                      {hydroGen} kW
                    </text>
                  </g>

                  {/* Smart Battery Tower */}
                  <g transform="translate(388, 102)">
                    <rect
                      x="-26"
                      y="0"
                      width="52"
                      height="68"
                      rx="7"
                      fill="#0f172a"
                      stroke="#34d399"
                      strokeWidth="2"
                    />
                    <rect x="-12" y="-7" width="24" height="7" rx="2" fill="#34d399" />
                    <rect
                      x="-20"
                      y={62 - (batteryStored / 60) * 54}
                      width="40"
                      height={(batteryStored / 60) * 54}
                      rx="3"
                      fill={batteryMode === 'discharge' ? '#fbbf24' : '#34d399'}
                    />
                    <text x="0" y="84" textAnchor="middle" fill="#6ee7b7" fontSize="10" fontWeight="700">
                      Batería {batteryStored} kWh
                    </text>
                  </g>

                  {/* Power line into town */}
                  <line
                    x1="416"
                    y1="136"
                    x2="490"
                    y2="136"
                    stroke={townLit ? '#34d399' : '#ef4444'}
                    strokeWidth="4"
                    strokeDasharray="7 6"
                  />
                  {townLit && <circle cx={418 + ((tick * 65) % 70)} cy="136" r="4.5" fill="#fde047" />}

                  {/* Basque Town Cluster (Right) */}
                  <g transform="translate(494, 96)">
                    <rect x="6" y="30" width="54" height="44" rx="2" fill="#e8e2d5" />
                    <polygon points="0,33 33,8 66,33" fill="#b85a3d" />
                    <rect x="68" y="38" width="46" height="36" rx="2" fill="#ded7c8" />
                    <polygon points="62,40 91,18 120,40" fill="#9c4a31" />
                    {[15, 38, 76, 95].map((wx, i) => (
                      <rect
                        key={i}
                        x={wx}
                        y={i < 2 ? 42 : 48}
                        width="13"
                        height="13"
                        rx="2"
                        fill={townLit ? '#fde047' : '#334155'}
                      />
                    ))}
                    <text
                      x="58"
                      y="92"
                      textAnchor="middle"
                      fill={townLit ? '#fde68a' : '#fca5a5'}
                      fontSize="10.5"
                      fontWeight="700"
                    >
                      {townLit ? '¡Valle iluminado!' : `Faltan ${deficit} kW`}
                    </text>
                  </g>
                </svg>
              </div>

              {/* Demand vs Net Generation Meter */}
              <div className="p-3.5 rounded-xl bg-[#fbf1da] border border-[#10283d]/15 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[14px] font-mono-num">
                  <span className="text-[#35495c]">
                    Demanda del valle: <strong className="text-[#10283d]">{shift.townDemandKw} kW</strong>
                  </span>
                  <span className={isBalanced ? 'text-emerald-800 font-bold' : 'text-amber-800 font-bold'}>
                    Red actual: {netGridKw} kW{' '}
                    {surplus > 25
                      ? `(Exceso +${surplus} kW)`
                      : deficit > 0
                        ? `(Faltan ${deficit} kW)`
                        : '· Equilibrado'}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#efe4cc] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${Math.min(100, Math.max(4, (netGridKw / Math.max(1, shift.townDemandKw)) * 100))}%`,
                      backgroundColor: isBalanced ? '#34d399' : deficit > 0 ? '#f59e0b' : '#f43f5e',
                    }}
                  />
                </div>
                <p className="text-[14px] text-[#35495c]">{shift.hint}</p>
                <p className="text-[14px] text-emerald-800">
                  Cada turno simula una hora. Cargar a 20 kW durante una hora almacena 20 kWh. Guarda al menos
                  20 kWh para la última franja.
                </p>
              </div>

              {/* Interactive Controls: 3 Renewable Generators + Battery Storage Mode */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleToggle(setWindOn)}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    windOn
                      ? 'bg-sky-100 border-sky-400 text-[#10283d]'
                      : 'bg-white border-[#10283d]/15 text-[#536575] hover:border-[#10283d]/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[14px] font-bold">
                      <Wind className="w-4 h-4 text-sky-800" />
                      Eólica
                    </span>
                    <span className="text-[13px] font-mono-num font-bold">
                      {windOn ? `+${shift.windIntensity} kW` : 'OFF'}
                    </span>
                  </div>
                  <div className="text-[13px] opacity-75 mt-1">Disponible: {shift.windIntensity} kW</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggle(setSolarOn)}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    solarOn
                      ? 'bg-amber-100 border-amber-400 text-[#10283d]'
                      : 'bg-white border-[#10283d]/15 text-[#536575] hover:border-[#10283d]/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[14px] font-bold">
                      <Sun className="w-4 h-4 text-amber-800" />
                      Solar
                    </span>
                    <span className="text-[13px] font-mono-num font-bold">
                      {solarOn ? `+${shift.sunIntensity} kW` : 'OFF'}
                    </span>
                  </div>
                  <div className="text-[13px] opacity-75 mt-1">Disponible: {shift.sunIntensity} kW</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggle(setHydroOn)}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    hydroOn
                      ? 'bg-cyan-100 border-cyan-400 text-[#10283d]'
                      : 'bg-white border-[#10283d]/15 text-[#536575] hover:border-[#10283d]/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[14px] font-bold">
                      <Waves className="w-4 h-4 text-cyan-800" />
                      Hidráulica
                    </span>
                    <span className="text-[13px] font-mono-num font-bold">
                      {hydroOn ? `+${shift.hydroIntensity} kW` : 'OFF'}
                    </span>
                  </div>
                  <div className="text-[13px] opacity-75 mt-1">Disponible: {shift.hydroIntensity} kW</div>
                </button>
              </div>

              {/* Battery Storage Control Strip */}
              <div className="p-3.5 rounded-xl bg-[#fbf1da] border border-emerald-600/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[14px] font-semibold text-emerald-800">
                  <BatteryCharging className="w-4 h-4 text-emerald-800 shrink-0" />
                  <span>Batería del Valle ({batteryStored}/60 kWh):</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'charge' as const, label: 'Cargar (-20 kW red)', disabled: !canCharge },
                    { id: 'idle' as const, label: 'En espera (0 kW)', disabled: false },
                    { id: 'discharge' as const, label: 'Descargar (+20 kW)', disabled: !canDischarge },
                  ].map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      disabled={b.disabled || shiftPassed}
                      onClick={() => handleSetBatteryMode(b.id)}
                      className={`px-3 py-1.5 rounded-lg text-[14px] font-semibold border transition-colors ${
                        batteryMode === b.id
                          ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                          : b.disabled
                            ? 'bg-[#efe4cc] text-[#536575] border-[#10283d]/15 cursor-not-allowed'
                            : 'bg-white text-[#35495c] border-[#10283d]/15 hover:bg-[#10283d]/10'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              {feedback && (
                <div
                  className={`p-3 rounded-xl border text-[14px] font-medium ${
                    feedback.ok
                      ? 'bg-emerald-100 border-emerald-600/60 text-emerald-800'
                      : 'bg-amber-100 border-amber-600/60 text-amber-800'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <div className="flex justify-end">
                {shiftPassed ? (
                  <button
                    type="button"
                    onClick={handleNextShift}
                    className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-[16px] transition-colors"
                  >
                    {shiftIdx + 1 < DAY_SHIFTS.length ? 'Siguiente franja horaria →' : 'Finalizar jornada'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleConfirmShift}
                    className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-[16px] transition-colors"
                  >
                    Activar turno eléctrico
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

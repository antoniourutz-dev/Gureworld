import React, { useEffect, useState } from 'react';
import { Cloud, Moon, Orbit, Sun, Waves, Wind, Zap } from 'lucide-react';
import { AudioManager } from '../../systems/AudioManager';

type EnergyMode = 'wind' | 'solar' | 'hydro' | 'astronomy';
type SkyMode = 'sunny' | 'cloudy' | 'night';

/**
 * ZientziaMachine: Hands-on visual simulation machine for ages 8–13.
 * Students turn dials & weather toggles and immediately watch blades spin,
 * electrons flow along wires, waterwheels splash, and the Basque house light up.
 */
export const ZientziaMachine: React.FC = () => {
  const [mode, setMode] = useState<EnergyMode>('wind');
  const [windSpeed, setWindSpeed] = useState(65); // 0..100
  const [skyMode, setSkyMode] = useState<SkyMode>('sunny');
  const [riverFlow, setRiverFlow] = useState(70); // 0..100
  const [orbitMonth, setOrbitMonth] = useState(6); // 1..12 months of Earth's year
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTick((prev) => prev + dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const windKw = Math.round((windSpeed / 100) * 30);
  const solarKw = skyMode === 'sunny' ? 25 : skyMode === 'cloudy' ? 6 : 0;
  const hydroKw = Math.round(5 + (riverFlow / 100) * 25);

  const activeKw = mode === 'wind' ? windKw : mode === 'solar' ? solarKw : hydroKw;
  const houseGlow = Math.min(1, activeKw / 24);
  const pulseCount = activeKw === 0 ? 0 : activeKw < 10 ? 2 : activeKw < 20 ? 4 : 6;

  // Dynamic angles driven smoothly by slider speed
  const bladeDeg = (tick * (18 + windSpeed * 3.8)) % 360;
  const wheelDeg = (tick * (20 + riverFlow * 2.4)) % 360;
  const sparkTravel = (tick * (0.35 + (activeKw / 30) * 0.9)) % 1;

  const seasonInfo =
    orbitMonth >= 6 && orbitMonth <= 8
      ? { name: 'Verano (Hemisferio Norte)', temp: '27 °C', hours: '15 h de luz', desc: 'El eje inclinado 23,5° apunta hacia el Sol: los rayos llegan más directos y los días son largos.' }
      : orbitMonth >= 9 && orbitMonth <= 11
        ? { name: 'Otoño (Hemisferio Norte)', temp: '16 °C', hours: '12 h de luz', desc: 'Equinoccio: la luz solar se reparte por igual entre el norte y el sur.' }
        : orbitMonth === 12 || orbitMonth <= 2
          ? { name: 'Invierno (Hemisferio Norte)', temp: '7 °C', hours: '9 h de luz', desc: 'El hemisferio norte se inclina alejándose del Sol: rayos más inclinados y noches largas.' }
          : { name: 'Primavera (Hemisferio Norte)', temp: '17 °C', hours: '12 h de luz', desc: 'Los días vuelven a alargarse y las plantas reciben más energía solar para crecer.' };

  const microCaption =
    mode === 'astronomy'
      ? seasonInfo.desc
      : mode === 'wind'
        ? windSpeed === 0
          ? 'Sin viento las palas se detienen: 0 kW.'
          : windSpeed < 40
            ? 'Brisa suave: giro lento, poca electricidad.'
            : 'Viento fuerte: las palas giran la dinamo y ¡encienden toda la casa!'
        : mode === 'solar'
          ? skyMode === 'sunny'
            ? 'Sol directo sobre las células: ¡máxima electricidad limpia!'
            : skyMode === 'cloudy'
              ? 'Las nubes frenan parte de la luz: el panel produce menos.'
              : 'De noche no hay rayos de sol: 0 kW solares.'
          : riverFlow < 35
            ? 'Corriente tranquila: la noria gira despacio pero sin parar.'
            : 'Río con fuerza: mueve la turbina día y noche sin gastar agua.';

  return (
    <div className="space-y-4">
      {/* Mode selector tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#fbf1da] border border-[#10283d]/15">
        {[
          { id: 'wind' as const, label: 'Aerogenerador', icon: <Wind className="w-4 h-4" /> },
          { id: 'solar' as const, label: 'Placa Solar', icon: <Sun className="w-4 h-4" /> },
          { id: 'hydro' as const, label: 'Noria del Río', icon: <Waves className="w-4 h-4" /> },
          { id: 'astronomy' as const, label: 'Órbita y Estaciones', icon: <Orbit className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              AudioManager.playUiClick();
              setMode(tab.id);
            }}
            className={`flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-[14px] font-semibold transition-colors whitespace-nowrap ${
              mode === tab.id
                ? 'bg-cyan-400 text-slate-950'
                : 'text-[#35495c] hover:bg-[#10283d]/10'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Interactive Machine Stage */}
      <div className="rounded-xl border border-[#10283d]/15 bg-[#fbf1da] overflow-hidden">
        <svg viewBox="0 0 640 270" className="w-full h-auto block select-none">
          <defs>
            <linearGradient id="skyDay" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={mode === 'solar' && skyMode === 'night' ? '#0b1426' : '#14334a'}
              />
              <stop
                offset="100%"
                stopColor={mode === 'solar' && skyMode === 'night' ? '#16243d' : '#1e4a5c'}
              />
            </linearGradient>
            <linearGradient id="hillGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2c6b49" />
              <stop offset="100%" stopColor="#1b4332" />
            </linearGradient>
          </defs>

          {/* Sky backdrop */}
          <rect x="0" y="0" width="640" height="270" fill={mode === 'astronomy' ? '#060d1c' : 'url(#skyDay)'} />

          {/* Rolling Basque hill (energy modes only) */}
          {mode !== 'astronomy' && (
            <path d="M0 215 Q160 175 340 205 T640 198 L640 270 L0 270 Z" fill="url(#hillGrad)" />
          )}

          {/* ================= MODE 4: ASTRONOMY & SEASONS ================= */}
          {mode === 'astronomy' && (() => {
            // Month 6 = June (Summer, left of Sun? Let's place Earth around ellipse centered at 310,135)
            // Keep Earth's axis tilted top-right (23.5 deg): when Earth is at LEFT (angle PI), north leans toward Sun (Summer)!
            const orbitAngle = ((orbitMonth - 6) / 12) * Math.PI * 2 + Math.PI;
            const ex = 300 + Math.cos(orbitAngle) * 165;
            const ey = 136 + Math.sin(orbitAngle) * 78;
            const moonA = tick * 2.1;
            const mx = ex + Math.cos(moonA) * 36;
            const my = ey + Math.sin(moonA) * 24;
            return (
              <g>
                {Array.from({ length: 34 }, (_, i) => (
                  <circle
                    key={i}
                    cx={(i * 89 + 25) % 640}
                    cy={(i * 53 + 17) % 260}
                    r={i % 3 === 0 ? 1.5 : 0.9}
                    fill="#e0f2fe"
                    opacity="0.55"
                  />
                ))}
                {/* Earth Orbit Path */}
                <ellipse
                  cx="300"
                  cy="136"
                  rx="165"
                  ry="78"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.6"
                  strokeDasharray="6 5"
                  opacity="0.45"
                />
                {/* Season markers around orbit */}
                <text x="108" y="140" textAnchor="end" fill="#fde047" fontSize="10.5" fontWeight="700">VERANO (Jun)</text>
                <text x="492" y="140" textAnchor="start" fill="#93c5fd" fontSize="10.5" fontWeight="700">INVIERNO (Dic)</text>
                <text x="300" y="46" textAnchor="middle" fill="#86efac" fontSize="10.5" fontWeight="700">PRIMAVERA (Mar)</text>
                <text x="300" y="232" textAnchor="middle" fill="#fdba74" fontSize="10.5" fontWeight="700">OTOÑO (Sep)</text>

                {/* Central Sun */}
                <circle cx="300" cy="136" r="34" fill="#f97316" opacity="0.24" />
                <circle cx="300" cy="136" r="24" fill="#facc15" />
                <text x="300" y="140" textAnchor="middle" fill="#7c2d12" fontSize="10" fontWeight="800">SOL</text>

                {/* Moon Orbit + Moon */}
                <ellipse cx={ex} cy={ey} rx="36" ry="24" fill="none" stroke="#94a3b8" strokeWidth="1" opacity="0.4" />
                <circle cx={mx} cy={my} r="5.5" fill="#e2e8f0" />

                {/* Tilted Earth (23.5 deg axis stays parallel in space!) */}
                <g transform={`translate(${ex}, ${ey})`}>
                  <circle r="17" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.2" />
                  <circle cx="-4" cy="-3" r="6" fill="#34d399" opacity="0.85" />
                  <circle cx="6" cy="5" r="4.5" fill="#34d399" opacity="0.75" />
                  {/* Axial tilt line */}
                  <line x1="-10" y1="24" x2="10" y2="-24" stroke="#fde047" strokeWidth="2" />
                  <text x="13" y="-22" fill="#fde047" fontSize="9.5" fontWeight="700">N (23,5°)</text>
                </g>

                {/* Live Telemetry Box */}
                <g transform="translate(18, 18)">
                  <rect width="176" height="58" rx="10" fill="#0d1a26" stroke="#818cf8" strokeOpacity="0.5" />
                  <text x="12" y="20" fill="#a5b4fc" fontSize="10" fontWeight="700">
                    {seasonInfo.name}
                  </text>
                  <text x="12" y="38" fill="#ffffff" fontSize="13" fontWeight="700">
                    {seasonInfo.hours} · {seasonInfo.temp}
                  </text>
                  <text x="12" y="52" fill="#94a3b8" fontSize="9.5">
                    Translación: 365 días · Luna: 28 días
                  </text>
                </g>
              </g>
            );
          })()}

          {/* ================= MODE 1: WIND TURBINE ================= */}
          {mode === 'wind' && (
            <g>
              {/* Animated wind streaks */}
              {[0, 1, 2, 3].map((i) => {
                const wx = ((tick * (45 + windSpeed * 2.2) + i * 165) % 440) - 40;
                const wy = 48 + i * 32;
                return (
                  <path
                    key={i}
                    d={`M ${wx} ${wy} Q ${wx + 28} ${wy - 7} ${wx + 56} ${wy}`}
                    stroke="#7dd3fc"
                    strokeWidth={windSpeed > 15 ? 2.5 : 0}
                    strokeLinecap="round"
                    fill="none"
                    opacity={Math.min(0.85, windSpeed / 80)}
                  />
                );
              })}
              {/* Tower */}
              <polygon points="154,218 166,218 163,92 157,92" fill="#e2e8f0" />
              {/* Nacelle dynamo */}
              <rect x="148" y="84" width="26" height="14" rx="5" fill="#38bdf8" />
              {/* Spinning 3-blade rotor */}
              <g transform={`translate(160, 91) rotate(${bladeDeg})`}>
                {[0, 120, 240].map((a) => (
                  <g key={a} transform={`rotate(${a})`}>
                    <path d="M -4 0 L 4 0 L 2 -66 L -2 -66 Z" fill="#f8fafc" />
                  </g>
                ))}
                <circle r="7" fill="#fbbf24" />
              </g>
              <text x="160" y="248" textAnchor="middle" fill="#bae6fd" fontSize="12" fontWeight="600">
                1. Viento gira la dinamo
              </text>
            </g>
          )}

          {/* ================= MODE 2: SOLAR PANEL ================= */}
          {mode === 'solar' && (
            <g>
              {/* Sun or Moon */}
              {skyMode === 'night' ? (
                <g transform="translate(95, 56)">
                  <circle r="22" fill="#e2e8f0" />
                  <circle cx="9" cy="-5" r="18" fill="#0d192e" />
                  {[
                    [45, -18],
                    [110, 12],
                    [180, -24],
                    [255, 8],
                  ].map(([sx, sy], idx) => (
                    <circle key={idx} cx={sx} cy={sy} r="2.2" fill="#fef08a" opacity="0.8" />
                  ))}
                </g>
              ) : (
                <g transform="translate(95, 56)">
                  <circle r="24" fill="#fde047" />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                    <line
                      key={a}
                      x1="0"
                      y1="-30"
                      x2="0"
                      y2="-38"
                      stroke="#fde047"
                      strokeWidth="3"
                      strokeLinecap="round"
                      transform={`rotate(${a + tick * 20})`}
                    />
                  ))}
                  {/* Animated sunbeams traveling to panel */}
                  {[0, 1, 2].map((b) => {
                    const p = (tick * 0.9 + b * 0.33) % 1;
                    const bx = 26 + p * 74;
                    const by = 22 + p * 84;
                    return (
                      <circle
                        key={b}
                        cx={bx}
                        cy={by}
                        r={skyMode === 'cloudy' ? 3 : 4.5}
                        fill="#fef08a"
                        opacity={skyMode === 'cloudy' ? 0.35 : 0.9}
                      />
                    );
                  })}
                </g>
              )}

              {/* Blocking cloud when cloudy */}
              {skyMode === 'cloudy' && (
                <g transform={`translate(${120 + Math.sin(tick * 1.3) * 8}, 92)`} opacity="0.92">
                  <ellipse cx="0" cy="10" rx="46" ry="18" fill="#cbd5e1" />
                  <circle cx="-18" cy="0" r="18" fill="#e2e8f0" />
                  <circle cx="8" cy="-4" r="22" fill="#f1f5f9" />
                  <circle cx="28" cy="5" r="14" fill="#cbd5e1" />
                </g>
              )}

              {/* Solar panel mount & photovoltaic cells */}
              <rect x="172" y="185" width="12" height="36" fill="#475569" />
              <g transform="translate(178, 178) rotate(-20)">
                <rect
                  x="-64"
                  y="-22"
                  width="128"
                  height="38"
                  rx="4"
                  fill={skyMode === 'sunny' ? '#1d4ed8' : skyMode === 'cloudy' ? '#1e3a5f' : '#172536'}
                  stroke="#93c5fd"
                  strokeWidth="2.5"
                />
                {[-32, 0, 32].map((gx) => (
                  <line key={gx} x1={gx} y1="-22" x2={gx} y2="16" stroke="#60a5fa" strokeWidth="1.2" />
                ))}
                <line x1="-64" y1="-3" x2="64" y2="-3" stroke="#60a5fa" strokeWidth="1.2" />
              </g>
              <text x="176" y="248" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="600">
                1. La luz activa las células
              </text>
            </g>
          )}

          {/* ================= MODE 3: HYDRO WATERWHEEL ================= */}
          {mode === 'hydro' && (
            <g>
              {/* Flowing river channel */}
              <path
                d="M 15 190 Q 125 190 215 218 L 280 232 L 15 232 Z"
                fill="#0284c7"
              />
              {[0, 1, 2, 3].map((w) => {
                const wx = 25 + ((tick * (40 + riverFlow * 1.5) + w * 60) % 210);
                return (
                  <line
                    key={w}
                    x1={wx}
                    y1={206 + (w % 2) * 8}
                    x2={wx + 24}
                    y2={208 + (w % 2) * 8}
                    stroke="#bae6fd"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                );
              })}
              {/* Basque errota waterwheel */}
              <g transform={`translate(162, 168) rotate(${wheelDeg})`}>
                <circle r="44" fill="none" stroke="#b45309" strokeWidth="7" />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                  <g key={a} transform={`rotate(${a})`}>
                    <line x1="0" y1="0" x2="0" y2="-44" stroke="#92400e" strokeWidth="4" />
                    <rect x="-8" y="-52" width="16" height="10" rx="2" fill="#d97706" />
                  </g>
                ))}
                <circle r="10" fill="#38bdf8" stroke="#f8fafc" strokeWidth="2.5" />
              </g>
              <text x="160" y="252" textAnchor="middle" fill="#7dd3fc" fontSize="12" fontWeight="600">
                1. El río empuja la noria
              </text>
            </g>
          )}

          {/* ================= ANIMATED POWER CABLE & BASQUE HOUSE (ENERGY MODES) ================= */}
          {mode !== 'astronomy' && (
            <>
              <path
                d="M 218 190 C 310 190, 330 155, 445 155"
                fill="none"
                stroke="#334155"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M 218 190 C 310 190, 330 155, 445 155"
                fill="none"
                stroke={activeKw > 0 ? '#22d3ee' : '#475569'}
                strokeWidth="2.5"
                strokeDasharray="6 8"
              />
              {Array.from({ length: pulseCount }, (_, idx) => {
                const p = (sparkTravel + idx / Math.max(1, pulseCount)) % 1;
                const x = 218 + p * (445 - 218);
                const y = 190 - Math.sin(p * Math.PI * 0.5) * 35;
                return (
                  <circle key={idx} cx={x} cy={y} r="5.5" fill="#fde047" stroke="#0891b2" strokeWidth="1.5" />
                );
              })}
              <text x="334" y="138" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="600">
                2. Viaja electricidad limpia
              </text>

              {/* ================= BASQUE HOUSE (RESPONDS TO POWER) ================= */}
              <g transform="translate(455, 102)">
                {houseGlow > 0.05 && (
                  <circle
                    cx="62"
                    cy="62"
                    r={42 + houseGlow * 28}
                    fill="#fde047"
                    opacity={houseGlow * 0.18}
                  />
                )}
                <rect x="14" y="42" width="96" height="68" rx="3" fill="#e8e2d5" />
                <polygon points="4,46 62,6 120,46" fill="#b85a3d" />
                <rect x="52" y="74" width="20" height="36" rx="2" fill="#6b4226" />
                <rect
                  x="24"
                  y="56"
                  width="20"
                  height="20"
                  rx="2"
                  fill={activeKw > 0 ? '#fde047' : '#334155'}
                  opacity={activeKw > 0 ? 0.35 + houseGlow * 0.65 : 1}
                  stroke="#475569"
                  strokeWidth="2"
                />
                <rect
                  x="80"
                  y="56"
                  width="20"
                  height="20"
                  rx="2"
                  fill={activeKw > 0 ? '#fde047' : '#334155'}
                  opacity={activeKw > 0 ? 0.35 + houseGlow * 0.65 : 1}
                  stroke="#475569"
                  strokeWidth="2"
                />
                <text x="62" y="136" textAnchor="middle" fill="#fde68a" fontSize="12" fontWeight="600">
                  3. ¡Luz en la ciudad!
                </text>
              </g>

              {/* Live Power Readout Gauge inside canvas */}
              <g transform="translate(502, 20)">
                <rect width="122" height="44" rx="10" fill="#0d1a26" stroke="#22d3ee" strokeOpacity="0.45" />
                <text x="14" y="18" fill="#94a3b8" fontSize="10" fontWeight="600">
                  POTENCIA LIVE
                </text>
                <text x="14" y="36" fill={activeKw > 0 ? '#4ae095' : '#f87171'} fontSize="18" fontWeight="700">
                  {activeKw} kW
                </text>
              </g>
            </>
          )}
        </svg>
      </div>

      {/* Interactive Control Deck + Punchy 1-Line Discovery */}
      <div className="rounded-xl border border-[#10283d]/15 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 space-y-1.5">
          {mode === 'wind' && (
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-[14px] font-semibold text-[#10283d]">
                <span>Fuerza del viento</span>
                <span className="font-mono-num text-cyan-800">{windSpeed}% · {windKw} kW</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={windSpeed}
                onChange={(e) => setWindSpeed(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </label>
          )}

          {mode === 'solar' && (
            <div className="space-y-1.5">
              <div className="text-[14px] font-semibold text-[#10283d]">Cambia el clima y mira qué pasa:</div>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'sunny' as const, label: 'Sol radiante (25 kW)', icon: <Sun className="w-3.5 h-3.5" /> },
                  { id: 'cloudy' as const, label: 'Nublado (6 kW)', icon: <Cloud className="w-3.5 h-3.5" /> },
                  { id: 'night' as const, label: 'Noche (0 kW)', icon: <Moon className="w-3.5 h-3.5" /> },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      AudioManager.playUiClick();
                      setSkyMode(opt.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[14px] font-semibold border transition-colors ${
                      skyMode === opt.id
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-white text-[#35495c] border-[#10283d]/15 hover:bg-[#10283d]/10'
                    }`}
                  >
                    {opt.icon}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === 'hydro' && (
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-[14px] font-semibold text-[#10283d]">
                <span>Caudal del río del valle</span>
                <span className="font-mono-num text-cyan-800">{riverFlow}% · {hydroKw} kW</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={riverFlow}
                onChange={(e) => setRiverFlow(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </label>
          )}

          {mode === 'astronomy' && (
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between text-[14px] font-semibold text-[#10283d]">
                <span>Mueve la Tierra por los meses del año</span>
                <span className="font-mono-num text-indigo-800">
                  Mes {orbitMonth}/12 · {seasonInfo.name.split(' ')[0]}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={12}
                value={orbitMonth}
                onChange={(e) => setOrbitMonth(Number(e.target.value))}
                className="w-full accent-indigo-400 cursor-pointer"
              />
            </label>
          )}
        </div>

        <div className="sm:max-w-[260px] flex items-start gap-2 text-[14px] text-emerald-800 bg-emerald-100 border border-emerald-600/60 rounded-lg px-3 py-2.5">
          <Zap className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
          <span className="leading-snug">{microCaption}</span>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Compass, Layers, PieChart, Play } from 'lucide-react';
import { AudioManager } from '../../systems/AudioManager';

type KuDemoTab = 'bridges' | 'fractions' | 'coords';

/**
 * KuMachine: Real-world interactive Mathematics demonstrations (zero textbook walls).
 * 1) Bridge Engineering: Square vs. Triangle truss load test with a moving heavy truck.
 * 2) Kitchen Fractions: Interactive pizza slices showing fraction + percentage live.
 * 3) Video Game GPS: Interactive (X, Y) coordinate grid flying Kimu to any point.
 */
export const KuMachine: React.FC = () => {
  const [tab, setTab] = useState<KuDemoTab>('bridges');

  // Demo 1: Bridge Triangles vs Squares
  const [trussMode, setTrussMode] = useState<'squares' | 'triangles'>('squares');
  const [truckTested, setTruckTested] = useState(false);

  // Demo 2: Interactive Pizza Fractions
  const [totalSlices, setTotalSlices] = useState(8);
  const [eatenSlices, setEatenSlices] = useState<number[]>([0, 1, 2]);

  // Demo 3: Video Game / GPS Coordinates
  const [kimuCoord, setKimuCoord] = useState<{ x: number; y: number }>({ x: 3, y: 2 });

  const toggleSlice = (idx: number) => {
    AudioManager.playUiClick();
    setEatenSlices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const validSelected = eatenSlices.filter((i) => i < totalSlices);
  const pct = Math.round((validSelected.length / totalSlices) * 100);

  const handleRunTruck = () => {
    setTruckTested(true);
    if (trussMode === 'triangles') {
      AudioManager.playSuccess();
    } else {
      AudioManager.playError();
    }
  };

  const sag = truckTested && trussMode === 'squares' ? 28 : 0;

  return (
    <div className="space-y-4">
      {/* Mode selector */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#fbf1da] border border-[#10283d]/15">
        {[
          { id: 'bridges' as const, label: 'Puentes y Triángulos', icon: <Layers className="w-4 h-4" /> },
          { id: 'fractions' as const, label: 'Fracciones en Cocina', icon: <PieChart className="w-4 h-4" /> },
          { id: 'coords' as const, label: 'GPS de Videojuegos', icon: <Compass className="w-4 h-4" /> },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              AudioManager.playUiClick();
              setTab(item.id);
            }}
            className={`flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-[14px] font-semibold transition-colors whitespace-nowrap ${
              tab === item.id ? 'bg-sky-400 text-slate-950' : 'text-[#35495c] hover:bg-[#10283d]/10'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {/* ================= DEMO 1: BRIDGE TRIANGLES VS SQUARES ================= */}
      {tab === 'bridges' && (
        <>
          <div className="rounded-xl border border-[#10283d]/15 bg-[#fbf1da] overflow-hidden">
            <svg viewBox="0 0 640 250" className="w-full h-auto block select-none">
              <rect x="0" y="0" width="640" height="250" fill="#102233" />
              {/* River below bridge */}
              <rect x="0" y="205" width="640" height="45" fill="#0369a1" />
              {/* Stone river banks */}
              <rect x="0" y="160" width="115" height="90" fill="#475569" />
              <rect x="525" y="160" width="115" height="90" fill="#475569" />

              {/* Bridge Structure (sags smoothly when square under truck weight) */}
              <g>
                {/* Bottom deck */}
                <path
                  d={`M 110 165 Q 320 ${165 + sag * 1.4} 530 165`}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="8"
                />
                {/* Top chord */}
                <path
                  d={`M 110 105 Q 320 ${105 + sag * 1.4} 530 105`}
                  fill="none"
                  stroke={trussMode === 'triangles' ? '#38bdf8' : '#f59e0b'}
                  strokeWidth="6"
                />
                {/* Vertical posts */}
                {[110, 194, 278, 362, 446, 530].map((bx, i) => {
                  const localSag = i === 0 || i === 5 ? 0 : i === 1 || i === 4 ? sag * 0.7 : sag;
                  return (
                    <line
                      key={bx}
                      x1={bx}
                      y1={105 + localSag}
                      x2={bx}
                      y2={165 + localSag}
                      stroke={trussMode === 'triangles' ? '#38bdf8' : '#f59e0b'}
                      strokeWidth="5"
                    />
                  );
                })}
                {/* Diagonal triangle braces ONLY in triangle mode */}
                {trussMode === 'triangles' &&
                  [110, 194, 278, 362, 446].map((bx, i) => (
                    <line
                      key={bx}
                      x1={i % 2 === 0 ? bx : bx + 84}
                      y1={165}
                      x2={i % 2 === 0 ? bx + 84 : bx}
                      y2={105}
                      stroke="#4ae095"
                      strokeWidth="4.5"
                    />
                  ))}
              </g>

              {/* Heavy Truck */}
              <g
                transform={`translate(${truckTested ? 275 : 30}, ${118 + (truckTested ? sag * 0.95 : 0)})`}
                style={{ transition: 'transform 500ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              >
                <rect x="0" y="6" width="62" height="32" rx="4" fill="#ef4444" />
                <rect x="62" y="16" width="24" height="22" rx="4" fill="#fca5a5" />
                <circle cx="16" cy="40" r="8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2.5" />
                <circle cx="72" cy="40" r="8" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2.5" />
                <text x="31" y="27" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
                  12 t
                </text>
              </g>

              {/* Status banner inside SVG */}
              <text
                x="320"
                y="38"
                textAnchor="middle"
                fill={
                  !truckTested
                    ? '#bae6fd'
                    : trussMode === 'triangles'
                      ? '#4ae095'
                      : '#fca5a5'
                }
                fontSize="15"
                fontWeight="700"
              >
                {!truckTested
                  ? 'Elige una forma y envía el camión pesado para probar el puente'
                  : trussMode === 'triangles'
                    ? '¡PERFECTO! Los triángulos reparten el peso y el puente ni se mueve'
                    : '¡SE HUNDE! Los cuadrados se doblan sin diagonales triangulares'}
              </text>
            </svg>
          </div>

          <div className="rounded-xl border border-[#10283d]/15 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  AudioManager.playUiClick();
                  setTrussMode('squares');
                  setTruckTested(false);
                }}
                className={`px-3 py-2 rounded-lg text-[14px] font-semibold border transition-colors ${
                  trussMode === 'squares'
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-white text-[#35495c] border-[#10283d]/15 hover:bg-[#10283d]/10'
                }`}
              >
                Solo cuadrados
              </button>
              <button
                type="button"
                onClick={() => {
                  AudioManager.playUiClick();
                  setTrussMode('triangles');
                  setTruckTested(false);
                }}
                className={`px-3 py-2 rounded-lg text-[14px] font-semibold border transition-colors ${
                  trussMode === 'triangles'
                    ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                    : 'bg-white text-[#35495c] border-[#10283d]/15 hover:bg-[#10283d]/10'
                }`}
              >
                Con triángulos (cercha)
              </button>
            </div>

            <button
              type="button"
              onClick={handleRunTruck}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-[14px] transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              Probar con camión de 12 toneladas
            </button>
          </div>
        </>
      )}

      {/* ================= DEMO 2: INTERACTIVE PIZZA FRACTIONS ================= */}
      {tab === 'fractions' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center rounded-xl border border-[#10283d]/15 bg-[#fbf1da] p-5">
          <div className="flex justify-center">
            <svg viewBox="0 0 240 240" className="w-56 h-56 select-none">
              <circle cx="120" cy="120" r="102" fill="#b45309" />
              {Array.from({ length: totalSlices }, (_, idx) => {
                const startA = (idx / totalSlices) * Math.PI * 2 - Math.PI / 2;
                const endA = ((idx + 1) / totalSlices) * Math.PI * 2 - Math.PI / 2;
                const x1 = 120 + Math.cos(startA) * 92;
                const y1 = 120 + Math.sin(startA) * 92;
                const x2 = 120 + Math.cos(endA) * 92;
                const y2 = 120 + Math.sin(endA) * 92;
                const largeArc = endA - startA > Math.PI ? 1 : 0;
                const midA = (startA + endA) / 2;
                const isSelected = validSelected.includes(idx);
                const offset = isSelected ? 7 : 0;
                const dx = Math.cos(midA) * offset;
                const dy = Math.sin(midA) * offset;
                return (
                  <g
                    key={idx}
                    transform={`translate(${dx}, ${dy})`}
                    onClick={() => toggleSlice(idx)}
                    className="cursor-pointer"
                  >
                    <path
                      d={`M 120 120 L ${x1} ${y1} A 92 92 0 ${largeArc} 1 ${x2} ${y2} Z`}
                      fill={isSelected ? '#facc15' : '#334155'}
                      stroke="#0f172a"
                      strokeWidth="3"
                    />
                    {isSelected && (
                      <circle
                        cx={120 + Math.cos(midA) * 52}
                        cy={120 + Math.sin(midA) * 52}
                        r="8"
                        fill="#dc2626"
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <div className="text-[14px] text-sky-800 font-semibold">Toca las porciones de la pizza</div>
              <div className="text-3xl font-bold font-mono-num text-[#10283d]">
                {validSelected.length} / {totalSlices}{' '}
                <span className="text-lg text-amber-800">({pct}%)</span>
              </div>
              <p className="text-[14px] text-[#35495c]">
                Arriba (numerador): porciones elegidas · Abajo (denominador): partes iguales totales.
              </p>
            </div>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-[14px] font-semibold text-[#10283d]">
                <span>Dividir pizza en partes iguales</span>
                <span className="font-mono-num text-sky-800">{totalSlices} partes</span>
              </div>
              <input
                type="range"
                min={2}
                max={8}
                step={1}
                value={totalSlices}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setTotalSlices(next);
                  setEatenSlices((prev) => prev.filter((i) => i < next));
                }}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </label>
          </div>
        </div>
      )}

      {/* ================= DEMO 3: VIDEO GAME (X, Y) COORDINATES ================= */}
      {tab === 'coords' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center rounded-xl border border-[#10283d]/15 bg-[#fbf1da] p-5">
          <div className="flex justify-center">
            <svg viewBox="0 0 260 260" className="w-60 h-60 select-none">
              <rect x="28" y="16" width="210" height="210" rx="8" fill="#0f1f2d" stroke="#334155" />
              {/* Clickable 6x6 coordinate cells (0..5) */}
              {Array.from({ length: 6 }, (_, gx) =>
                Array.from({ length: 6 }, (_, gy) => {
                  const px = 28 + gx * 35;
                  const py = 16 + (5 - gy) * 35;
                  const isKimu = kimuCoord.x === gx && kimuCoord.y === gy;
                  return (
                    <g
                      key={`${gx}-${gy}`}
                      onClick={() => {
                        AudioManager.playKimuChirp();
                        setKimuCoord({ x: gx, y: gy });
                      }}
                      className="cursor-pointer"
                    >
                      <rect
                        x={px}
                        y={py}
                        width="35"
                        height="35"
                        fill={isKimu ? '#0ea5e933' : 'transparent'}
                        stroke="#1e3a52"
                        strokeWidth="1"
                      />
                      {isKimu && (
                        <>
                          <circle cx={px + 17.5} cy={py + 17.5} r="12" fill="#2ea873" stroke="#a7f3d0" strokeWidth="2.5" />
                          <circle cx={px + 13.5} cy={py + 15.5} r="2.2" fill="#0f172a" />
                          <circle cx={px + 21.5} cy={py + 15.5} r="2.2" fill="#0f172a" />
                        </>
                      )}
                    </g>
                  );
                })
              )}

              {/* X Axis labels */}
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <text key={`x-${n}`} x={45 + n * 35} y="244" textAnchor="middle" fill="#38bdf8" fontSize="12" fontWeight="700">
                  {n}
                </text>
              ))}
              {/* Y Axis labels */}
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <text key={`y-${n}`} x="14" y={213 - n * 35} textAnchor="middle" fill="#4ae095" fontSize="12" fontWeight="700">
                  {n}
                </text>
              ))}
            </svg>
          </div>

          <div className="space-y-3">
            <div className="text-[14px] font-semibold text-sky-800">
              Pulsa cualquier casilla para teletransportar a Kimu
            </div>
            <div className="text-3xl font-bold font-mono-num text-[#10283d]">
              (<span className="text-sky-800">X = {kimuCoord.x}</span>,{' '}
              <span className="text-emerald-800">Y = {kimuCoord.y}</span>)
            </div>
            <p className="text-[14px] text-[#35495c] leading-relaxed">
              Así saben los videojuegos 3D y el GPS dónde está cada personaje en el mapa: primero avanzas por la línea horizontal (X) y luego subes por la vertical (Y).
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

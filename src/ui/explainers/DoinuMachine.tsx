import React, { useEffect, useRef, useState } from 'react';
import { Music, Play, Square, Volume2 } from 'lucide-react';
import { AudioManager, InstrumentVoice } from '../../systems/AudioManager';

interface StaffNote {
  id: string;
  label: string;
  freq: number;
  staffY: number; // Y coordinate on the 5-line SVG staff
  ledgerLine?: boolean;
  color: string;
}

const STAFF_NOTES: StaffNote[] = [
  { id: 'C4', label: 'Do', freq: 261.63, staffY: 168, ledgerLine: true, color: '#ef4444' },
  { id: 'D4', label: 'Re', freq: 293.66, staffY: 156, color: '#f97316' },
  { id: 'E4', label: 'Mi', freq: 329.63, staffY: 144, color: '#eab308' },
  { id: 'F4', label: 'Fa', freq: 349.23, staffY: 132, color: '#22c55e' },
  { id: 'G4', label: 'Sol', freq: 392.0, staffY: 120, color: '#06b6d4' },
  { id: 'A4', label: 'La', freq: 440.0, staffY: 108, color: '#3b82f6' },
  { id: 'B4', label: 'Si', freq: 493.88, staffY: 96, color: '#8b5cf6' },
  { id: 'C5', label: 'Do⁵', freq: 523.25, staffY: 84, color: '#ec4899' },
];

const DEMO_MELODIES: {
  id: string;
  name: string;
  notes: string[];
  tempoMs: number;
}[] = [
  {
    id: 'estrellita',
    name: 'Estrellita (Escala)',
    notes: ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4', 'F4', 'F4', 'E4', 'E4', 'D4', 'D4', 'C4'],
    tempoMs: 360,
  },
  {
    id: 'alegria',
    name: 'Himno de la Alegría',
    notes: ['E4', 'E4', 'F4', 'G4', 'G4', 'F4', 'E4', 'D4', 'C4', 'C4', 'D4', 'E4', 'E4', 'D4'],
    tempoMs: 330,
  },
];

const INSTRUMENT_CARDS: {
  voice: InstrumentVoice;
  title: string;
  tag: string;
  noteLine: string;
  chord: number[];
}[] = [
  {
    voice: 'piano',
    title: 'Piano de Cola',
    tag: 'Cuerda percutida',
    noteLine: 'Un macillo golpea cuerdas tensas dentro de la caja de madera.',
    chord: [261.63, 329.63, 392.0, 523.25],
  },
  {
    voice: 'txalaparta',
    title: 'Txalaparta Vasca',
    tag: 'Percusión de madera',
    noteLine: 'Dos músicos golpean tablones de madera en diálogo rítmico.',
    chord: [293.66, 392.0, 440.0, 329.63],
  },
  {
    voice: 'crystal',
    title: 'Campanas de Cristal',
    tag: 'Ondas armónicas puras',
    noteLine: 'Vibración limpia y brillante que resuena en el aire.',
    chord: [329.63, 440.0, 523.25, 659.25],
  },
];

/**
 * DoinuMachine: Interactive live musical staff (pentagrama) + playable visual instruments.
 * Click notes directly on the staff or strike instruments to hear real synthesized audio
 * and watch pitch height and soundwaves react instantly.
 */
export const DoinuMachine: React.FC = () => {
  const [tab, setTab] = useState<'staff' | 'instruments'>('staff');
  const [voice, setVoice] = useState<InstrumentVoice>('piano');
  const [activeNoteId, setActiveNoteId] = useState<string | null>('G4');
  const [playingMelody, setPlayingMelody] = useState<string | null>(null);
  const [vibratingVoice, setVibratingVoice] = useState<InstrumentVoice | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const playNote = (note: StaffNote, useVoice: InstrumentVoice = voice) => {
    setActiveNoteId(note.id);
    AudioManager.playPianoNote(note.freq, 0.72, 0.38, useVoice);
  };

  const handlePlayMelody = (melody: (typeof DEMO_MELODIES)[number]) => {
    clearTimers();
    if (playingMelody === melody.id) {
      setPlayingMelody(null);
      return;
    }
    setPlayingMelody(melody.id);
    melody.notes.forEach((nid, idx) => {
      const tId = window.setTimeout(() => {
        const found = STAFF_NOTES.find((n) => n.id === nid);
        if (found) {
          setActiveNoteId(found.id);
          AudioManager.playPianoNote(found.freq, 0.52, 0.34, voice);
        }
        if (idx === melody.notes.length - 1) {
          const endId = window.setTimeout(() => setPlayingMelody(null), 420);
          timersRef.current.push(endId);
        }
      }, idx * melody.tempoMs);
      timersRef.current.push(tId);
    });
  };

  const handleDemoInstrument = (card: (typeof INSTRUMENT_CARDS)[number]) => {
    clearTimers();
    setVoice(card.voice);
    setVibratingVoice(card.voice);
    card.chord.forEach((freq, idx) => {
      const tId = window.setTimeout(() => {
        AudioManager.playPianoNote(freq, 0.75, 0.34, card.voice);
      }, idx * 140);
      timersRef.current.push(tId);
    });
    const endId = window.setTimeout(() => setVibratingVoice(null), 850);
    timersRef.current.push(endId);
  };

  const activeNote = STAFF_NOTES.find((n) => n.id === activeNoteId) ?? STAFF_NOTES[4];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#fbf1da] border border-[#10283d]/15">
        <button
          type="button"
          onClick={() => {
            AudioManager.playUiClick();
            setTab('staff');
          }}
          className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-[14px] font-semibold transition-colors ${
            tab === 'staff' ? 'bg-amber-400 text-slate-950' : 'text-[#35495c] hover:bg-[#10283d]/10'
          }`}
        >
          <Music className="w-4 h-4" />
          Partitura Viva (Pentagrama)
        </button>
        <button
          type="button"
          onClick={() => {
            AudioManager.playUiClick();
            setTab('instruments');
          }}
          className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-[14px] font-semibold transition-colors ${
            tab === 'instruments' ? 'bg-amber-400 text-slate-950' : 'text-[#35495c] hover:bg-[#10283d]/10'
          }`}
        >
          <Volume2 className="w-4 h-4" />
          Instrumentos y Sonido
        </button>
      </div>

      {tab === 'staff' ? (
        <>
          {/* Interactive 5-line SVG Musical Staff */}
          <div className="rounded-xl border border-[#10283d]/15 bg-[#fbf1da] p-3">
            <svg viewBox="0 0 640 220" className="w-full h-auto block select-none">
              {/* Soft warm parchment stage strip */}
              <rect x="12" y="18" width="616" height="184" rx="12" fill="#132230" />

              {/* 5 Staff lines (Mi, Sol, Si, Re, Fa) */}
              {[144, 120, 96, 72, 48].map((ly, i) => (
                <line
                  key={i}
                  x1="34"
                  y1={ly}
                  x2="606"
                  y2={ly}
                  stroke="#94a3b8"
                  strokeOpacity="0.45"
                  strokeWidth="1.6"
                />
              ))}

              {/* Treble Clef emblem */}
              <text x="48" y="142" fill="#fbbf24" fontSize="92" fontFamily="serif">
                𝄞
              </text>

              {/* Clickable Musical Notes climbing the scale */}
              {STAFF_NOTES.map((n, idx) => {
                const cx = 132 + idx * 63;
                const isLit = activeNoteId === n.id;
                return (
                  <g
                    key={n.id}
                    onClick={() => playNote(n)}
                    className="cursor-pointer"
                  >
                    {/* Glowing ring on active note */}
                    {isLit && (
                      <circle
                        cx={cx}
                        cy={n.staffY}
                        r="22"
                        fill={n.color}
                        opacity="0.24"
                      />
                    )}
                    {/* Ledger line for middle Do */}
                    {n.ledgerLine && (
                      <line
                        x1={cx - 18}
                        y1={n.staffY}
                        x2={cx + 18}
                        y2={n.staffY}
                        stroke="#cbd5e1"
                        strokeWidth="2"
                      />
                    )}
                    {/* Note stem */}
                    <line
                      x1={cx + 10}
                      y1={n.staffY}
                      x2={cx + 10}
                      y2={n.staffY - 40}
                      stroke={isLit ? '#ffffff' : n.color}
                      strokeWidth="2.6"
                    />
                    {/* Note head */}
                    <ellipse
                      cx={cx}
                      cy={n.staffY}
                      rx="12.5"
                      ry="9.5"
                      transform={`rotate(-18 ${cx} ${n.staffY})`}
                      fill={isLit ? '#ffffff' : n.color}
                      stroke={n.color}
                      strokeWidth="2.5"
                    />
                    {/* Note name label below */}
                    <text
                      x={cx}
                      y="194"
                      textAnchor="middle"
                      fill={isLit ? '#ffffff' : '#cbd5e1'}
                      fontSize="13"
                      fontWeight="700"
                    >
                      {n.label}
                    </text>
                  </g>
                );
              })}

              {/* Pitch arrow indicator on right */}
              <text x="598" y="42" textAnchor="end" fill="#38bdf8" fontSize="11" fontWeight="600">
                ↑ Más agudo
              </text>
              <text x="598" y="176" textAnchor="end" fill="#fb923c" fontSize="11" fontWeight="600">
                ↓ Más grave
              </text>
            </svg>
          </div>

          {/* Controls: Play melodies + switch timbre + live pitch readout */}
          <div className="rounded-xl border border-[#10283d]/15 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {DEMO_MELODIES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handlePlayMelody(m)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[14px] font-semibold transition-colors ${
                    playingMelody === m.id
                      ? 'bg-rose-500 text-white'
                      : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  }`}
                >
                  {playingMelody === m.id ? (
                    <Square className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                  {m.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-[14px]">
              <span className="text-[#536575]">Nota pulsada:</span>
              <strong className="text-[#10283d] font-mono-num">
                {activeNote.label} · {Math.round(activeNote.freq)} Hz
              </strong>
              <span className="text-amber-800 hidden sm:inline">
                (Toca cualquier nota del pentagrama)
              </span>
            </div>
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {INSTRUMENT_CARDS.map((card) => {
            const isActive = voice === card.voice;
            const isShaking = vibratingVoice === card.voice;
            return (
              <button
                key={card.voice}
                type="button"
                onClick={() => handleDemoInstrument(card)}
                className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 ${
                  isActive
                    ? 'bg-white border-amber-600/60'
                    : 'bg-white border-[#10283d]/15 hover:border-[#10283d]/30'
                }`}
              >
                {/* Illustrated SVG Instrument */}
                <div className="w-full h-28 rounded-lg bg-[#fbf1da] flex items-center justify-center overflow-hidden">
                  {card.voice === 'piano' && (
                    <svg viewBox="0 0 180 96" className="w-40 h-24">
                      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
                        <rect
                          key={k}
                          x={14 + k * 22}
                          y={isShaking && k % 2 === 0 ? 18 : 14}
                          width="20"
                          height="68"
                          rx="3"
                          fill="#f8fafc"
                          stroke="#334155"
                        />
                      ))}
                      {[0, 1, 3, 4, 5].map((k) => (
                        <rect
                          key={k}
                          x={27 + k * 22}
                          y="14"
                          width="13"
                          height="40"
                          rx="2"
                          fill={isShaking ? '#f59e0b' : '#1e293b'}
                        />
                      ))}
                    </svg>
                  )}
                  {card.voice === 'txalaparta' && (
                    <svg viewBox="0 0 180 96" className="w-40 h-24">
                      {/* Two trestles */}
                      <rect x="34" y="62" width="12" height="22" rx="2" fill="#78350f" />
                      <rect x="134" y="62" width="12" height="22" rx="2" fill="#78350f" />
                      {/* Wooden planks */}
                      {[0, 1, 2, 3].map((p) => (
                        <rect
                          key={p}
                          x={24}
                          y={20 + p * 11 + (isShaking && p % 2 === 0 ? 2 : 0)}
                          width="132"
                          height="8"
                          rx="3"
                          fill={p % 2 === 0 ? '#d97706' : '#b45309'}
                        />
                      ))}
                      {/* Vertical makilak strikers */}
                      <rect x="66" y={isShaking ? 14 : 6} width="7" height="32" rx="3" fill="#fde68a" />
                      <rect x="108" y={isShaking ? 6 : 14} width="7" height="32" rx="3" fill="#fde68a" />
                    </svg>
                  )}
                  {card.voice === 'crystal' && (
                    <svg viewBox="0 0 180 96" className="w-40 h-24">
                      {[0, 1, 2, 3, 4].map((c) => {
                        const h = 58 - c * 7;
                        return (
                          <rect
                            key={c}
                            x={28 + c * 26}
                            y={82 - h}
                            width="18"
                            height={h}
                            rx="5"
                            fill={isShaking ? '#67e8f9' : '#38bdf8'}
                            opacity={0.7 + c * 0.06}
                          />
                        );
                      })}
                      {/* Sound wave arc */}
                      <path
                        d="M 22 18 Q 90 4 158 18"
                        fill="none"
                        stroke="#fde047"
                        strokeWidth={isShaking ? 3 : 1.5}
                        opacity={isShaking ? 1 : 0.4}
                      />
                    </svg>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[16px] text-[#10283d]">{card.title}</span>
                    <span className="text-[13px] font-semibold text-amber-800">Tocar</span>
                  </div>
                  <div className="text-[13px] text-cyan-800 font-medium">{card.tag}</div>
                  <p className="text-[14px] text-[#35495c] leading-snug">{card.noteLine}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

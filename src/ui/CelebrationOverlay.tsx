import React, { useEffect } from 'react';
import { Award, Sparkles, Star, Trophy, X } from 'lucide-react';
import { CelebrationEvent } from '../types/world';

interface CelebrationOverlayProps {
  event: CelebrationEvent | null;
  onDismiss: () => void;
}

const SPARKLE_POSITIONS = [
  { left: '12%', top: '18%', color: '#fbbf24', size: 12 },
  { left: '24%', top: '10%', color: '#34d399', size: 9 },
  { left: '78%', top: '14%', color: '#38bdf8', size: 11 },
  { left: '88%', top: '26%', color: '#f472b6', size: 10 },
  { left: '16%', top: '76%', color: '#a78bfa', size: 10 },
  { left: '84%', top: '78%', color: '#fbbf24', size: 12 },
];

/**
 * CelebrationOverlay: Lightweight, high-contrast reward banner triggered when the student
 * levels up, completes a mission, or unlocks a new badge. Zero backdrop-blur over WebGL.
 */
export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({ event, onDismiss }) => {
  useEffect(() => {
    if (!event) return;
    const timer = window.setTimeout(onDismiss, 6000);
    return () => window.clearTimeout(timer);
  }, [event, onDismiss]);

  if (!event) return null;

  const Icon =
    event.kind === 'level_up'
      ? Sparkles
      : event.kind === 'quest_complete'
        ? Trophy
        : Award;

  return (
    <div className="fixed inset-x-0 top-16 z-40 flex justify-center px-4 pointer-events-none">
      <div
        className="pointer-events-auto relative w-full max-w-md rounded-2xl bg-[#101c26]/95 border-2 shadow-2xl px-5 py-4 text-slate-100 overflow-hidden"
        style={{ borderColor: event.accentColor }}
      >
        {/* Subtle decorative corner starbursts */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
          viewBox="0 0 400 140"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {SPARKLE_POSITIONS.map((s, idx) => (
            <circle
              key={idx}
              cx={s.left}
              cy={s.top}
              r={s.size * 0.32}
              fill={s.color}
            />
          ))}
        </svg>

        <div className="relative flex items-start gap-3.5">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-slate-950 shadow-md"
            style={{ backgroundColor: event.accentColor }}
          >
            <Icon className="w-6 h-6" />
          </div>

          <div className="min-w-0 flex-1">
            <div
              className="text-[11px] font-bold uppercase tracking-wider"
              style={{ color: event.accentColor }}
            >
              {event.subtitle}
            </div>
            <h3 className="text-base font-bold text-white leading-snug mt-0.5">
              {event.title}
            </h3>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300 shrink-0" />
              <span>{event.rewardText}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Cerrar celebración"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Music,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  Unlock,
} from 'lucide-react';
import type { Language, ProjectDocument } from '../types/document';
import { TRANSLATIONS } from '../i18n/translations';
import { ANIMATION_LABELS_ES } from '../engine/animationEngine';

interface BottomTimelinePanelProps {
  lang: Language;
  doc: ProjectDocument;
  selectedIds: string[];
  open: boolean;
  onToggleOpen: () => void;
  timeSec: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSeek: (t: number) => void;
  onChangeDuration: (d: 3 | 5 | 10 | 15 | 30) => void;
  onSelectId: (id: string) => void;
  onToggleVisibility: (id: string) => void;
  onToggleLock: (id: string) => void;
  onMoveLayer: (id: string, dir: 'up' | 'down') => void;
  onDeleteLayer: (id: string) => void;
}

export function BottomTimelinePanel({
  lang,
  doc,
  selectedIds,
  open,
  onToggleOpen,
  timeSec,
  isPlaying,
  onTogglePlay,
  onSeek,
  onChangeDuration,
  onSelectId,
  onToggleVisibility,
  onToggleLock,
  onMoveLayer,
  onDeleteLayer,
}: BottomTimelinePanelProps) {
  const t = TRANSLATIONS[lang];
  const [subTab, setSubTab] = useState<'timeline' | 'layers'>('timeline');

  const reversedItems = [...doc.items].reverse();

  return (
    <section
      aria-label="Panel inferior de capas y línea temporal"
      className="hidden md:block shrink-0 border-t transition-all z-10"
      style={{
        backgroundColor: 'var(--bg-panel)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      {/* Compact Header Strip */}
      <div className="h-10 px-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSubTab('timeline');
              if (!open) onToggleOpen();
            }}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              open && subTab === 'timeline' ? 'bg-[#C9A24D] text-[#0E2F24]' : 'hover:bg-black/5'
            }`}
          >
            {t.timeline}
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('layers');
              if (!open) onToggleOpen();
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              open && subTab === 'layers' ? 'bg-[#C9A24D] text-[#0E2F24]' : 'hover:bg-black/5'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {t.layers} ({doc.items.length})
          </button>
        </div>

        {/* Always-accessible Transport Controls */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSeek(0)}
            aria-label="Reiniciar reproducción"
            className="p-1.5 rounded-md hover:bg-black/10"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? t.pause : t.play}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? t.pause : t.play}
          </button>

          <span className="font-mono-tabular text-xs min-w-[82px] text-center">
            {timeSec.toFixed(1)}s / {doc.duration.toFixed(1)}s
          </span>

          <select
            aria-label={t.duration}
            value={doc.duration}
            onChange={(e) => onChangeDuration(Number(e.target.value) as 3 | 5 | 10 | 15 | 30)}
            className="px-2 py-1 rounded-md text-xs border bg-transparent font-mono-tabular"
            style={{ borderColor: 'var(--border-strong)' }}
          >
            <option value={3}>3s</option>
            <option value={5}>5s</option>
            <option value={10}>10s</option>
            <option value={15}>15s</option>
            <option value={30}>30s</option>
          </select>

          <button
            type="button"
            onClick={onToggleOpen}
            aria-label={open ? 'Minimizar panel inferior' : 'Expandir panel inferior'}
            className="p-1.5 rounded-md hover:bg-black/10"
          >
            {open ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Body */}
      {open && (
        <div
          className="h-[184px] border-t overflow-y-auto px-4 py-2.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {subTab === 'timeline' ? (
            <div className="space-y-2.5">
              {/* Scrubber Bar */}
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-medium w-28 truncate opacity-70">Tiempo global</span>
                <input
                  type="range"
                  aria-label="Posición de la línea temporal"
                  min={0}
                  max={doc.duration * 20}
                  value={Math.round(timeSec * 20)}
                  onChange={(e) => onSeek(Number(e.target.value) / 20)}
                  className="flex-1 studio-range"
                />
              </div>

              {/* Audio Track Bar */}
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-medium w-28 truncate flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5 text-[#C9A24D]" />
                  {t.audio}
                </span>
                <div
                  className="flex-1 h-6 rounded-md px-2.5 flex items-center justify-between text-[11px] border"
                  style={{
                    backgroundColor: 'var(--accent-gold-soft)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <span className="truncate">
                    {doc.audio.customAudioName || doc.audio.presetId || 'Sin pista musical'}
                    {doc.audio.voiceKey ? ' + Voz grabada' : ''}
                  </span>
                  <span className="font-mono-tabular opacity-75">Vol {Math.round(doc.audio.volume * 100)}%</span>
                </div>
              </div>

              {/* Animated Object Tracks with Live Playhead */}
              <div className="space-y-1 relative">
                {reversedItems.slice(0, 8).map((it) => {
                  const startPct = Math.min(95, (it.animation.startTime / doc.duration) * 100);
                  const widthPct =
                    it.animation.type === 'none'
                      ? 100
                      : Math.max(8, Math.min(100 - startPct, (it.animation.duration / doc.duration) * 100));
                  const playheadPct = Math.min(100, Math.max(0, (timeSec / doc.duration) * 100));
                  return (
                    <div key={it.id} className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectId(it.id)}
                        className={`text-[11px] w-28 truncate text-left hover:underline ${
                          selectedIds.includes(it.id) ? 'font-semibold text-[#C9A24D]' : 'opacity-80'
                        }`}
                      >
                        {it.name}
                      </button>
                      <div className="flex-1 h-4 rounded bg-black/5 relative overflow-hidden">
                        <div
                          className="absolute top-0.5 bottom-0.5 rounded px-1.5 text-[9px] font-medium flex items-center truncate"
                          style={{
                            left: `${it.animation.type === 'none' ? 0 : startPct}%`,
                            width: `${widthPct}%`,
                            backgroundColor:
                              it.animation.type === 'none' ? 'rgba(128,128,128,0.22)' : '#C9A24D',
                            color: it.animation.type === 'none' ? 'var(--text-muted)' : '#0E2F24',
                          }}
                        >
                          {ANIMATION_LABELS_ES[it.animation.type] || it.animation.type}
                        </div>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#B91C2E]"
                          style={{ left: `${playheadPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {reversedItems.length === 0 ? (
                <div className="text-xs py-6 text-center opacity-60">
                  No hay capas todavía. Añade elementos, textos o dibujos desde la barra izquierda.
                </div>
              ) : (
                reversedItems.map((it) => {
                  const isSel = selectedIds.includes(it.id);
                  return (
                    <div
                      key={it.id}
                      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                        isSel ? 'bg-[#C9A24D]/20 font-semibold' : 'hover:bg-black/5'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectId(it.id)}
                        className="flex-1 text-left truncate"
                      >
                        {it.name}
                        <span className="ml-2 text-[10px] opacity-55 uppercase">{it.type}</span>
                      </button>

                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => onMoveLayer(it.id, 'up')}
                          aria-label={`Subir capa ${it.name}`}
                          className="p-1 rounded hover:bg-black/10"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveLayer(it.id, 'down')}
                          aria-label={`Bajar capa ${it.name}`}
                          className="p-1 rounded hover:bg-black/10"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleVisibility(it.id)}
                          aria-label={`Visibilidad de ${it.name}`}
                          className="p-1 rounded hover:bg-black/10"
                        >
                          {it.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 opacity-45" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleLock(it.id)}
                          aria-label={`Bloquear ${it.name}`}
                          className="p-1 rounded hover:bg-black/10"
                        >
                          {it.locked ? <Lock className="w-3.5 h-3.5 text-[#C9A24D]" /> : <Unlock className="w-3.5 h-3.5 opacity-55" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteLayer(it.id)}
                          aria-label={`Eliminar capa ${it.name}`}
                          className="p-1 rounded text-red-600 hover:bg-red-500/15"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

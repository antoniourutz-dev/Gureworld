import { useMemo, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { CARD_FONTS, FONT_CATEGORIES, type FontCategory } from '../i18n/translations';

interface FontPickerProps {
  value: string;
  onChange: (fontFamily: string) => void;
  compact?: boolean;
}

export function FontPicker({ value, onChange, compact = false }: FontPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | FontCategory>('all');

  const activeFont = useMemo(
    () => CARD_FONTS.find((f) => f.id === value) || { id: value, label: value, style: 'Personalizada', category: 'serif' as const },
    [value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CARD_FONTS.filter((f) => {
      if (category !== 'all' && f.category !== category) return false;
      if (!q) return true;
      return f.label.toLowerCase().includes(q) || f.style.toLowerCase().includes(q);
    });
  }, [query, category]);

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Seleccionar tipografía (${activeFont.label})`}
        data-testid="font-picker-trigger"
        className="w-full px-2.5 py-2 rounded-lg border flex items-center justify-between gap-2 text-left hover:border-[#C9A24D] transition-colors"
        style={{
          backgroundColor: 'var(--bg-panel-elevated)',
          borderColor: open ? '#C9A24D' : 'var(--border-strong)',
        }}
      >
        <div className="min-w-0 flex-1">
          <div
            className="text-sm font-semibold truncate leading-snug"
            style={{ fontFamily: activeFont.id }}
          >
            {activeFont.label}
          </div>
          {!compact && (
            <div className="text-[10px] opacity-65 truncate">
              {activeFont.style} · {CARD_FONTS.length} fuentes
            </div>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 shrink-0 opacity-70 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          className="rounded-xl border p-2 space-y-2 shadow-sm"
          style={{
            backgroundColor: 'var(--bg-panel-elevated)',
            borderColor: 'var(--border-strong)',
          }}
          data-testid="font-picker-panel"
        >
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar tipografía..."
              aria-label="Buscar tipografía"
              className="w-full pl-8 pr-2 py-1.5 rounded-lg border bg-transparent text-xs"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
          </div>

          <div className="flex flex-wrap gap-1">
            {FONT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition-colors ${
                  category === cat.id
                    ? 'bg-[#0E2F24] text-[#FAF7F0] font-semibold'
                    : 'bg-black/5 hover:bg-black/10'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="max-h-[210px] overflow-y-auto space-y-1 pr-0.5">
            {filtered.map((f) => {
              const selected = f.id === value;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    onChange(f.id);
                    setOpen(false);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2 text-left transition-colors ${
                    selected
                      ? 'bg-[#0E2F24] text-[#FAF7F0]'
                      : 'hover:bg-[#C9A24D]/15'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div
                      className="text-[15px] leading-snug truncate"
                      style={{ fontFamily: f.id }}
                    >
                      {f.label}
                    </div>
                    <div
                      className={`text-[10px] truncate ${
                        selected ? 'text-[#DFC075]' : 'opacity-60'
                      }`}
                    >
                      {f.style}
                    </div>
                  </div>
                  {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#DFC075]" />}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="py-3 text-center text-[11px] opacity-60">
                Sin resultados para “{query}”
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

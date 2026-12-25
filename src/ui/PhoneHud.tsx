import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { HeroFace } from '../hero/HeroFace';
import type { AppLanguage, AvatarCustomization } from '../types/world';
import { translator } from '../valley/puzzles';

export interface PhoneItem {
  id: string;
  icon: ReactNode;
  label: string;
  go: () => void;
  /** The first ones are in sight; the rest wait behind "more". */
  main?: boolean;
  alert?: boolean;
  /** Stays open, for switches. */
  stay?: boolean;
}
/** The game on a phone: a face, a map and one button. Everything else is one touch away. */
export function PhoneHud({ lang, avatar, level, zone, progress, items, guide, radar, act, ride, blocked }: {
  lang: AppLanguage;
  avatar: AvatarCustomization;
  level: number;
  zone: string;
  progress?: string;
  items: PhoneItem[];
  guide: ReactNode;
  radar?: ReactNode;
  act?: { label: string; icon: ReactNode; color: string; go: () => void };
  ride?: ReactNode;
  blocked: boolean;
}) {
  const t = translator(lang);
  const [page, setPage] = useState<'guide' | 'menu' | null>(null);
  const [more, setMore] = useState(false);
  const shut = useRef<HTMLButtonElement>(null);
  // The name of the place is told on arrival; then only the face stays.
  const [told, setTold] = useState(false);
  useEffect(() => {
    if (blocked) return;
    setTold(false);
    const id = setTimeout(() => setTold(true), 5000);
    return () => clearTimeout(id);
  }, [zone, blocked]);
  useEffect(() => {
    if (blocked) setPage(null);
  }, [blocked]);
  useEffect(() => {
    setMore(false);
    if (!page) return;
    shut.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setPage(null);
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [page]);
  if (blocked) return null;
  const alert = items.some((i) => i.alert);
  const shown = items.filter((i) => i.main || more);
  return (
    <>
      <button className={'ph-me' + (told ? ' small' : '')} data-testid="phone-guide" aria-expanded={page === 'guide'} aria-label={t('Qué hacer aquí', 'Zer egin hemen', 'What to do here') + ': ' + zone} onClick={() => setPage('guide')}>
        <span className="ph-face">
          <HeroFace avatar={avatar} />
          <b>{level}</b>
        </span>
        <span className="ph-zone">
          {zone}
          {progress && <small>{progress}</small>}
        </span>
        <ChevronDown size={18} />
      </button>
      <div className="ph-top">
        {radar && <div className="ph-radar">{radar}</div>}
        <button className="ph-menu" data-testid="phone-menu" aria-expanded={page === 'menu'} aria-label={t('Menú', 'Menua', 'Menu')} onClick={() => setPage('menu')}>
          <Menu size={24} />
          {alert && <i />}
        </button>
      </div>
      {act && (
        <button className="ph-act" data-testid="phone-act" style={{ '--c': act.color } as React.CSSProperties} onClick={act.go}>
          <span>{act.icon}</span>
          {act.label}
        </button>
      )}
      {ride}
      {page && (
        <div className="ph-back" onPointerDown={(e) => e.target === e.currentTarget && setPage(null)}>
          <section className={'ph-sheet ' + page} role="dialog" aria-modal="true" aria-label={page === 'menu' ? t('Menú', 'Menua', 'Menu') : zone} data-testid="phone-sheet">
            <header>
              <h2>{page === 'menu' ? t('Menú', 'Menua', 'Menu') : zone}</h2>
              <button ref={shut} aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={() => setPage(null)} data-testid="phone-close">
                <X size={22} />
              </button>
            </header>
            {page === 'menu' ? (
              <div className="ph-grid">
                {shown.map((i) => (
                  <button key={i.id} data-testid={'phone-' + i.id} className={i.alert ? 'alert' : ''} onClick={() => (i.stay || setPage(null), i.go())}>
                    {i.icon}
                    <span>{i.label}</span>
                  </button>
                ))}
                {!more && items.some((i) => !i.main) && (
                  <button data-testid="phone-more" onClick={() => setMore(true)}>
                    <ChevronDown />
                    <span>{t('Más', 'Gehiago', 'More')}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="ph-guide" onClick={(e) => (e.target as HTMLElement).closest('[data-testid="world-quarter"]') && setPage(null)}>{guide}</div>
            )}
          </section>
        </div>
      )}
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Menu, X } from 'lucide-react';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import type { PhoneItem } from './PhoneHud';
import './phone.css';

/** The menu inside a place: islands, journeys and other times. Always in the same corner, next to the way out. */
export function PlaceMenu({ lang, place, items, className = '' }: { lang: AppLanguage; place: string; items: PhoneItem[]; className?: string }) {
  const t = translator(lang),
    [open, setOpen] = useState(false),
    shut = useRef<HTMLButtonElement>(null),
    button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    shut.current?.focus({ preventScroll: true });
    // Keys belong to the menu while it is open.
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') return;
      e.stopImmediatePropagation();
      if (e.key !== 'Escape') return;
      e.preventDefault();
      setOpen(false);
      button.current?.focus({ preventScroll: true });
    };
    addEventListener('keydown', key, true);
    return () => removeEventListener('keydown', key, true);
  }, [open]);
  return (
    <>
      <button ref={button} className={'pm-button ' + className} data-testid="place-menu" aria-expanded={open} aria-label={t('Menú', 'Menua', 'Menu')} onClick={() => (AudioManager.playUiClick(), setOpen(true))}>
        <Menu size={22} />
        <span>{t('Menú', 'Menua', 'Menu')}</span>
      </button>
      {open &&
        createPortal(
          <div className="ph-back pm-back" onPointerDown={(e) => e.target === e.currentTarget && setOpen(false)}>
            <section className="ph-sheet menu" role="dialog" aria-modal="true" aria-label={t('Menú', 'Menua', 'Menu')} data-testid="place-sheet">
              <header>
                <h2>{place}</h2>
                <button ref={shut} aria-label={t('Cerrar', 'Itxi', 'Close')} onClick={() => setOpen(false)}>
                  <X size={22} />
                </button>
              </header>
              <div className="ph-grid">
                {items.map((i) => (
                  <button key={i.id} data-testid={'place-' + i.id} className={i.main ? 'alert' : ''} onClick={() => (i.stay || setOpen(false), i.go())}>
                    {i.icon}
                    <span>{i.label}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}

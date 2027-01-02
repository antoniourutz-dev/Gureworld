import { useEffect, useState } from 'react';
import type { AppLanguage } from '../types/world';
import { translator } from '../valley/puzzles';
import './curtain.css';

/** Covers the world while it is prepared, with the same picture that was there while it loaded. */
export function Curtain({ open, share, language }: { open: boolean; share: number; language: AppLanguage }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!open) return;
    const n = setTimeout(() => setGone(true), 600);
    return () => clearTimeout(n);
  }, [open]);
  if (gone) return null;
  const t = translator(language);
  return (
    <div className="v-loading curtain" role="status" data-open={open || undefined} data-testid="curtain">
      <strong>{t('Preparando la ciudad…', 'Hiria prestatzen…', 'Preparing the city…')}</strong>
      <i aria-hidden="true">
        <b style={{ scale: `${Math.max(0.06, open ? 1 : share)} 1` }} />
      </i>
    </div>
  );
}

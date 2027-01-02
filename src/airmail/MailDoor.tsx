import { lazy, Suspense, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, MailOpen } from 'lucide-react';
import type { AppLanguage, PedagogicalProgress } from '../types/world';
import { translator } from '../valley/puzzles';
import { delivered, letters, type StopId } from './logbook';
import './door.css';

const AirMail = lazy(() => import('./AirMail'));

export type DoorProps = {
  p: PedagogicalProgress;
  update: (next: PedagogicalProgress) => void;
  lang: AppLanguage;
  id?: StopId;
};

export function MailDoor(props: DoorProps) {
  const { id, p, lang } = props;
  const [open, setOpen] = useState(false);
  const t = translator(lang);
  return (
    <>
      <button type="button" className="air-door" data-testid="mail-open" aria-haspopup="dialog"
        onClick={() => setOpen(true)}>
        <MailOpen size={18} />
        {t('Correo aéreo', 'Aireko posta', 'Air mail')}
        <span>{id ? delivered(p, id) + '/3' : letters(p) + '/27'}</span>
        <ArrowRight size={16} />
      </button>
      {open && createPortal(
        <Suspense fallback={<div className="air-loading" role="status">{t('Abriendo…','Irekitzen…','Opening…')}</div>}>
          <AirMail {...props} close={() => setOpen(false)} />
        </Suspense>, document.body)}
    </>
  );
}

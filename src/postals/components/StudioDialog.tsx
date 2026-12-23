import { useEffect, useRef, type ReactNode } from 'react';

// Native modal handling isolates keyboard focus and the editor's shortcut scope.
export function StudioDialog({ title, onClose, children, className = '' }: {
  title: string; onClose: () => void; children: ReactNode; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (!element.open) element.showModal();
    return () => {
      if (element.open) element.close();
    };
  }, []);
  return <dialog ref={ref} className={'studio-dialog ' + className} aria-label={title}
    onCancel={e => { e.preventDefault(); onClose(); }}
    onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    {children}
  </dialog>;
}

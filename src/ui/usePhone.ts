import { useSyncExternalStore } from 'react';

const query = '(max-width: 640px), (max-height: 540px)';
const media = () => (typeof window === 'undefined' || !window.matchMedia ? null : window.matchMedia(query));
/** A small screen, upright or on its side. The game shows as little as it can on top of the world. */
export const usePhone = () =>
  useSyncExternalStore(
    (tell) => {
      const m = media();
      m?.addEventListener('change', tell);
      return () => m?.removeEventListener('change', tell);
    },
    () => !!media()?.matches,
    () => false
  );

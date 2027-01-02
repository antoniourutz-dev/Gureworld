import { useSyncExternalStore } from 'react';

/**
 * Whether this device needs controls on the screen. It belongs to the device and never to the saved game:
 * a game begun on a computer goes on with the same code on a tablet, where there are no keys.
 */
const key = 'gureworld_touch';
const moves = /^(Arrow(Up|Down|Left|Right)|Key[WASD])$/;

/** What is known before the first touch. Some phones with a pen say that they have a mouse. */
export const guessTouch = (coarse: boolean, agent: string) => coarse || /Android|iPhone|iPad|iPod/i.test(agent);

let chosen = false,
  on = false;
const listeners = new Set<() => void>();
const set = (next: boolean) => {
  if (next === on) return;
  on = next;
  listeners.forEach((tell) => tell());
};

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  try {
    chosen = window.localStorage.getItem(key) === '1';
  } catch {
    /* Without storage it is only forgotten. */
  }
  on = chosen || guessTouch(!!window.matchMedia?.('(pointer: coarse)').matches, navigator.userAgent);
  // The last thing used decides: a finger brings the controls, walking with the keys puts them away.
  window.addEventListener('pointerdown', (e) => e.pointerType === 'touch' && set(true), { capture: true, passive: true });
  window.addEventListener(
    'keydown',
    (e) => {
      const at = e.target as HTMLElement | null;
      if (!chosen && moves.test(e.code) && !at?.closest?.('input, textarea, select, [contenteditable="true"]')) set(false);
    },
    { capture: true }
  );
}

/** The switch of the menu, for playing with only a mouse. It is remembered on this device. */
export function chooseTouch(next: boolean) {
  chosen = next;
  try {
    if (next) window.localStorage.setItem(key, '1');
    else window.localStorage.removeItem(key);
  } catch {
    /* It still counts until the page is closed. */
  }
  set(next);
}

export const useTouch = () =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      return () => void listeners.delete(tell);
    },
    () => on,
    () => false
  );

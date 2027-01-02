import { useSyncExternalStore } from 'react';
import type { GelaId, RoomNo } from './plan';

interface House {
  id: GelaId | null;
  room: RoomNo;
  /** Changes with every new try, so that the room starts again. */
  n: number;
  phase: 'door' | 'play' | 'won' | 'end';
  misses: string[];
}
let house: House = { id: null, room: 0, n: 0, phase: 'door', misses: [] };
const listeners = new Set<() => void>();
export const gela = () => house;
export function tellGela(p: Partial<House>) {
  house = { ...house, ...p };
  listeners.forEach((f) => f());
}
export const useGela = () =>
  useSyncExternalStore(
    (f) => (listeners.add(f), () => void listeners.delete(f)),
    () => house,
    () => house,
  );
/** Called when a player walks through an open door. */
export const ways = { next: null as (() => void) | null };

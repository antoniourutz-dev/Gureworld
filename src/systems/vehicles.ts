import { scales } from '../sky/progress';
import type { AppLanguage, SavedGameState } from '../types/world';

export type VehicleId = 'patinete' | 'bici' | 'pottoka' | 'kotxe' | 'hegazkina' | 'helikoptero' | 'herensuge';
export interface Vehicle {
  id: VehicleId;
  name: Record<AppLanguage, string>;
  /** Metres per second: normal, with Shift, and take-off speed for a jump. */
  cruise: number;
  boost: number;
  jump: number;
  /** How far the rider sits above the ground. */
  seat: number;
  /** Metres per second of climb. Only the ones that fly have it. */
  climb?: number;
  /** It waits somewhere in the valley, so nobody picks it from a menu. */
  found?: boolean;
  need?: { count: number; kind: 'stars' | 'worlds' | 'scales' };
}

export const vehicles: Vehicle[] = [
  { id: 'patinete', name: { es: 'Patinete volador', eu: 'Patinete hegalaria', en: 'Hoverboard' }, cruise: 12.5, boost: 16.5, jump: 9.6, seat: 0.34 },
  { id: 'bici', name: { es: 'Bici', eu: 'Bizikleta', en: 'Bike' }, cruise: 13.5, boost: 18, jump: 8, seat: 0.2 },
  {
    id: 'pottoka',
    name: { es: 'Pottoka', eu: 'Pottoka', en: 'Pottok pony' },
    cruise: 14.5,
    boost: 20,
    jump: 11,
    seat: 0.62,
    need: { count: 3, kind: 'stars' },
  },
  {
    id: 'kotxe',
    name: { es: 'Coche', eu: 'Kotxea', en: 'Car' },
    cruise: 16.5,
    boost: 23,
    jump: 6.5,
    seat: -0.02,
    need: { count: 3, kind: 'worlds' },
  },
  { id: 'hegazkina', name: { es: 'Avioneta', eu: 'Hegazkintxoa', en: 'Little plane' }, cruise: 21, boost: 32, jump: 7, seat: 0.27, climb: 9 },
  {
    id: 'helikoptero',
    name: { es: 'Helicóptero', eu: 'Helikopteroa', en: 'Helicopter' },
    cruise: 15, boost: 26, jump: 0, seat: 0.26, climb: 11, found: true,
  },
  {
    id: 'herensuge',
    name: { es: 'Dragón', eu: 'Herensugea', en: 'Dragon' },
    cruise: 24,
    boost: 38,
    jump: 9,
    seat: 1.06,
    climb: 13,
    need: { count: 8, kind: 'scales' },
  },
];
/** Vehicles that fly need open sky, so inside the worlds the hoverboard takes over. */
export const vehicleById = (id?: string) => vehicles.find((v) => v.id === id) ?? vehicles[0];

export function vehicleProgress(v: Vehicle, state: SavedGameState) {
  if (!v.need) return { open: true, have: 0 };
  const have = v.need.kind === 'stars' ? state.narrative.collectedStars.length : v.need.kind === 'worlds' ? state.narrative.visitedWorlds.length : state.pedagogical.sky.dragon.crowned ? v.need.count : Math.min(v.need.count - 1, scales(state.pedagogical.sky));
  return { open: have >= v.need.count, have };
}

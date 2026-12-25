import type { AppLanguage, SavedGameState } from '../types/world';

export type VehicleId = 'patinete' | 'bici' | 'pottoka' | 'kotxe';
export interface Vehicle {
  id: VehicleId;
  name: Record<AppLanguage, string>;
  /** Metres per second: normal, with Shift, and take-off speed for a jump. */
  cruise: number;
  boost: number;
  jump: number;
  /** How far the rider sits above the ground. */
  seat: number;
  need?: { count: number; kind: 'stars' | 'worlds' };
}

export const vehicles: Vehicle[] = [
  { id: 'patinete', name: { es: 'Patinete volador', eu: 'Patinete hegalaria', en: 'Hoverboard' }, cruise: 12.5, boost: 16.5, jump: 9.6, seat: 0.34 },
  { id: 'bici', name: { es: 'Bici', eu: 'Bizikleta', en: 'Bike' }, cruise: 13.5, boost: 18, jump: 8, seat: 0.36 },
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
];
export const vehicleById = (id?: string) => vehicles.find((v) => v.id === id) ?? vehicles[0];

export function vehicleProgress(v: Vehicle, state: SavedGameState) {
  if (!v.need) return { open: true, have: 0 };
  const have = v.need.kind === 'stars' ? state.narrative.collectedStars.length : state.narrative.visitedWorlds.length;
  return { open: have >= v.need.count, have };
}

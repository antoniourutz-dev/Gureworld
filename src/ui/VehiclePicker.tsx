import { Bike, Car, Flame, Footprints, Lock, PawPrint, Plane, Wind } from 'lucide-react';
import type { AppLanguage, SavedGameState } from '../types/world';
import { vehicleProgress, vehicles, type VehicleId } from '../systems/vehicles';
import { translator } from '../valley/puzzles';

function RotorIcon({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" aria-hidden="true">
      <path d="M7 4h15M14 4v4M3 11l6 1c1-5 11-6 13 1q1 4-5 4h-5l-4-3-5-3-1-4M13 17l-1 3m5-3 1 3M9 20h11l2-1M16 8v5h6"/>
    </svg>
  );
}

export const vehicleIcons = { helikoptero: RotorIcon, patinete: Wind, bici: Bike, pottoka: PawPrint, kotxe: Car, hegazkina: Plane, herensuge: Flame };

export function VehiclePicker({
  lang,
  state,
  riding,
  onPick,
  onWalk,
}: {
  lang: AppLanguage;
  state: SavedGameState;
  riding: boolean;
  onPick: (id: VehicleId) => void;
  onWalk: () => void;
}) {
  const t = translator(lang);
  return (
    <div className="storybook-card vehicle-picker" data-testid="vehicle-picker">
      {vehicles.map((v) => {
        const { open, have } = vehicleProgress(v, state);
        if (v.id === 'helikoptero' && state.narrative.scene !== 'exterior') return null;
        const Icon = vehicleIcons[v.id];
        const active = riding && (state.narrative.vehicle ?? 'patinete') === v.id;
        return (
          <button key={v.id} disabled={!open} aria-pressed={active} data-testid={'vehicle-' + v.id} onClick={() => onPick(v.id)}>
            <Icon size={26} />
            <strong>{v.name[lang]}</strong>
            {v.id === 'helikoptero' && !active && <small>{t('Ir a la H', 'Joan H-ra', 'Go to H')}</small>}
            {!open && (
              <small>
                <Lock size={11} />
                {v.need!.kind === 'stars'
                  ? t(`${have}/${v.need!.count} estrellas`, `${have}/${v.need!.count} izar`, `${have}/${v.need!.count} stars`)
                  : v.need!.kind === 'scales'
                    ? t(`${have}/${v.need!.count} escamas`, `${have}/${v.need!.count} ezkata`, `${have}/${v.need!.count} scales`)
                    : t(`${have}/${v.need!.count} mundos`, `${have}/${v.need!.count} mundu`, `${have}/${v.need!.count} worlds`)}
              </small>
            )}
          </button>
        );
      })}
      {riding && (
        <button onClick={onWalk}>
          <Footprints size={26} />
          <strong>{t('Ir a pie', 'Oinez joan', 'Walk')}</strong>
        </button>
      )}
    </div>
  );
}

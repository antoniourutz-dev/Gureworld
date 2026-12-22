import React from 'react';
import { AppLanguage, DistrictId, SceneId } from '../types/world';
import { ALL_DISTRICTS } from '../systems/SchoolRegistry';
import { getUiCopy } from '../systems/i18n';

interface MinimapProps {
  scene: SceneId;
  language: AppLanguage;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  cameraYaw: number;
  discoveredPlaces: DistrictId[];
  questTargetPos: [number, number, number] | null;
  onOpenFastTravel: () => void;
}

const WORLD_SPAN = 152; // -76..+76 mapped into 120px SVG

function toMapCoord(val: number): number {
  return 60 + (val / WORLD_SPAN) * 110;
}

const SHORT_SCENE_LABELS: Record<SceneId, Record<AppLanguage, string>> = {
  exterior: { es: 'Valle IkasiGune', eu: 'IkasiGune Harana', en: 'IkasiGune Valley' },
  ku: { es: 'Archipiélago Ku', eu: 'Ku Artxipelagoa', en: 'Ku Archipelago' },
  doinu: { es: 'Islas Sinfónicas', eu: 'Uharte Sinfonikoak', en: 'Symphonic Isles' },
  bira: { es: 'Bosque Leyendas', eu: 'Kondairaren Basoa', en: 'Forest of Legends' },
  zientzia: { es: 'Obs. Cósmico', eu: 'Behatoki Kosmikoa', en: 'Cosmic Observatory' },
  natura: { es: 'Valle Biosfera', eu: 'Biosferaren Harana', en: 'Biosphere Valley' },
  english: {es:'English Harbour',eu:'English Harbour',en:'English Harbour'},
  arte: { es: 'Galería del Puente', eu: 'Zubiko galeria', en: 'Bridge gallery' },
  historia: { es: 'Ciudadela Tiempo', eu: 'Denboraren Gotor.', en: 'Citadel of Time' },
  arcade: { es: 'Salón Arcade', eu: 'Arcade Aretoa', en: 'Arcade Hall' },
  etxea: { es: 'Nire Etxea', eu: 'Nire Etxea', en: 'Nire Etxea' },
};

/**
 * Compact circular dynamic minimap showing the valley, river, bridge,
 * all 5 dimensional portals, active objective beacon, and player heading.
 */
export const Minimap: React.FC<MinimapProps> = ({
  scene,
  language,
  playerX,
  playerZ,
  playerYaw,
  cameraYaw,
  discoveredPlaces,
  questTargetPos,
  onOpenFastTravel,
}) => {
  const ui = getUiCopy(language);
  const px = scene === 'exterior' ? toMapCoord(playerX) : 60;
  const pz = scene === 'exterior' ? toMapCoord(playerZ) : 60;
  const headingDeg = (-playerYaw * 180) / Math.PI + 180;
  const camConeDeg = (-cameraYaw * 180) / Math.PI;

  const worldRadarAccent: Partial<Record<SceneId, { bg: string; rim: string }>> = {
    ku: { bg: '#142a4d', rim: '#38bdf8' },
    doinu: { bg: '#3b2038', rim: '#f59e0b' },
    bira: { bg: '#10342b', rim: '#34d399' },
    zientzia: { bg: '#0b1830', rim: '#22d3ee' },
    natura: { bg: '#0d3629', rim: '#10b981' },
    english: {bg:'#10435b',rim:'#ffa531'},
    arte: { bg: '#40112e', rim: '#ff76a0' },
    historia: { bg: '#2f1e0f', rim: '#d97706' },
    arcade: { bg: '#21103a', rim: '#e879f9' },
  };
  const themedRadar = worldRadarAccent[scene];

  return (
    <button
      type="button"
      onClick={onOpenFastTravel}
      title={ui.openMap}
      className="group relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-emerald-400 rounded-xl"
    >
      <div
        className="w-[126px] h-[126px] rounded-full overflow-hidden border border-white/15 shadow-lg relative transition-transform duration-150 group-hover:scale-[1.03]"
        style={{ backgroundColor: 'rgba(14, 23, 31, 0.88)' }}
      >
        <svg viewBox="0 0 120 120" className="w-full h-full">
          {scene === 'exterior' ? (
            <>
              {/* Valley soft terrain contour */}
              <circle cx="60" cy="60" r="56" fill="#182924" />
              <circle cx="60" cy="60" r="44" fill="#1d342b" />

              {/* River ribbon */}
              <path
                d="M 92 4 Q 98 32 92 60 Q 86 88 94 116"
                fill="none"
                stroke="#256f87"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {/* Bridge */}
              <line x1="87" y1="60" x2="98" y2="60" stroke="#b89368" strokeWidth="3.5" />

              {/* Main pathways from Kimu Plaza */}
              <g stroke="rgba(226, 222, 210, 0.24)" strokeWidth="2.2">
                <line x1="60" y1="60" x2={toMapCoord(-30)} y2={toMapCoord(-24)} />
                <line x1="60" y1="60" x2={toMapCoord(28)} y2={toMapCoord(-24)} />
                <line x1="60" y1="60" x2={toMapCoord(-28)} y2={toMapCoord(26)} />
                <line x1="60" y1="60" x2={toMapCoord(24)} y2={toMapCoord(26)} />
                <line x1="60" y1="60" x2={toMapCoord(0)} y2={toMapCoord(-52)} />
                <line x1="60" y1="60" x2={toMapCoord(0)} y2={toMapCoord(56)} />
                <line x1="60" y1="60" x2={toMapCoord(64)} y2={toMapCoord(0)} />
                <line x1="60" y1="60" x2={toMapCoord(-36)} y2={toMapCoord(0)} />
              </g>

              {/* Kimu Plaza ring */}
              <circle cx="60" cy="60" r="9.5" fill="rgba(220, 216, 206, 0.28)" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />

              {/* Landmarks & Portals */}
              {ALL_DISTRICTS.filter((d) => d.id !== 'kimu_plaza').map((d) => {
                const mx = toMapCoord(d.position[0]);
                const my = toMapCoord(d.position[2]);
                const discovered = discoveredPlaces.includes(d.id);
                return (
                  <g key={d.id}>
                    <circle
                      cx={mx}
                      cy={my}
                      r={d.category === 'academy' ? 4.4 : 3.4}
                      fill={discovered ? d.accentColor : '#64748b'}
                      stroke="#0e171f"
                      strokeWidth="1.2"
                    />
                  </g>
                );
              })}

              {/* Quest Objective Diamond */}
              {questTargetPos && (
                <g
                  transform={`translate(${toMapCoord(questTargetPos[0])}, ${toMapCoord(questTargetPos[2])})`}
                >
                  <polygon
                    points="0,-5 4.5,0 0,5 -4.5,0"
                    fill="#4ae095"
                    stroke="#0d1b16"
                    strokeWidth="1.2"
                  />
                </g>
              )}

              {/* Camera FOV wedge */}
              <g transform={`translate(${px}, ${pz}) rotate(${camConeDeg})`}>
                <path d="M 0 0 L -10 -18 A 20 20 0 0 1 10 -18 Z" fill="rgba(255,255,255,0.12)" />
              </g>

              {/* Player directional arrow */}
              <g transform={`translate(${px}, ${pz}) rotate(${headingDeg})`}>
                <polygon
                  points="0,-5.5 4.2,4.5 0,2.2 -4.2,4.5"
                  fill="#ffffff"
                  stroke="#0e171f"
                  strokeWidth="1.1"
                />
              </g>
            </>
          ) : themedRadar ? (
            <>
              {/* Circular themed floating world radar */}
              <circle
                cx="60"
                cy="60"
                r="48"
                fill={themedRadar.bg}
                stroke={themedRadar.rim}
                strokeWidth="2"
              />
              {/* Station dots */}
              {scene === 'arcade' ? (
                <>
                  <circle cx="37" cy="56" r="4" fill="#38bdf8" stroke="#0e171f" strokeWidth="1" />
                  <circle cx="44" cy="45" r="4" fill="#f59e0b" stroke="#0e171f" strokeWidth="1" />
                  <circle cx="54" cy="38" r="4" fill="#34d399" stroke="#0e171f" strokeWidth="1" />
                  <circle cx="66" cy="38" r="4" fill="#22d3ee" stroke="#0e171f" strokeWidth="1" />
                  <circle cx="76" cy="45" r="4" fill="#4ade80" stroke="#0e171f" strokeWidth="1" />
                  <circle cx="83" cy="56" r="4" fill="#d97706" stroke="#0e171f" strokeWidth="1" />
                </>
              ) : (
                <>
                  <circle cx="60" cy="30" r="4.5" fill="#a78bfa" stroke="#0e171f" strokeWidth="1" />
                  <circle cx="88" cy="54" r="4.2" fill="#38bdf8" stroke="#0e171f" strokeWidth="1" />
                  <circle cx="32" cy="54" r="4.2" fill="#f472b6" stroke="#0e171f" strokeWidth="1" />
                  {scene === 'zientzia' && (
                    <>
                      <circle cx="38" cy="76" r="4.2" fill="#818cf8" stroke="#0e171f" strokeWidth="1" />
                      <circle cx="82" cy="76" r="4.2" fill="#34d399" stroke="#0e171f" strokeWidth="1" />
                    </>
                  )}
                </>
              )}
              <rect x="52" y="96" width="16" height="6" rx="2" fill="#34d399" />
              <g
                transform={`translate(${60 + (playerX / 22) * 44}, ${60 + (playerZ / 22) * 44}) rotate(${headingDeg})`}
              >
                <polygon points="0,-5 3.8,4 0,2 -3.8,4" fill="#ffffff" />
              </g>
            </>
          ) : (
            <>
              {/* Clean interior floorplan representation for Nire Etxea */}
              <rect x="20" y="24" width="80" height="72" rx="6" fill="#1e2b36" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
              <rect x="52" y="92" width="16" height="5" fill="#2ea873" />
              <circle cx="60" cy="40" r="4" fill="#e2b749" />
              <g
                transform={`translate(${60 + (playerX / 8) * 32}, ${60 + (playerZ / 7) * 28}) rotate(${headingDeg})`}
              >
                <polygon points="0,-5 3.8,4 0,2 -3.8,4" fill="#ffffff" />
              </g>
            </>
          )}
        </svg>

        {/* Cardinal North marker */}
        <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[10px] font-semibold tracking-wider text-slate-300 pointer-events-none">
          N
        </span>
      </div>
      <div
        className="mt-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium text-slate-200 border border-white/10 whitespace-nowrap"
        style={{ backgroundColor: 'rgba(14, 23, 31, 0.86)' }}
      >
        {SHORT_SCENE_LABELS[scene][language]}
      </div>
    </button>
  );
};

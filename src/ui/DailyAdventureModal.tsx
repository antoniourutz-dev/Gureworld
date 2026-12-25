import React, { useEffect } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Coins,
  Compass,
  Gift,
  Sparkles,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import type { AppLanguage, BiomeToyId, DistrictId, SavedGameState } from '../types/world';
import {
  getDailyAdventureGoals,
  getTodayDateKey,
  normalizeDailyAdventure,
  type DailyAdventureGoal,
} from '../systems/DailyAdventureSystem';

interface DailyAdventureModalProps {
  language: AppLanguage;
  gameState: SavedGameState;
  dateKey?: string;
  onExecuteGoalAction: (action: DailyAdventureGoal['quickAction']) => void;
  onClaimChest: () => void;
  onTravelDistrict: (districtId: DistrictId) => void;
  onClose: () => void;
}

const TOY_LIST: Array<{
  id: BiomeToyId;
  districtId: DistrictId;
  color: string;
  label: Record<AppLanguage, string>;
}> = [
  {
    id: 'ku_fractions',
    districtId: 'ku',
    color: '#38bdf8',
    label: { es: 'Ku · Fracciones', eu: 'Ku · Zatikiak', en: 'Ku · Fractions' },
  },
  {
    id: 'natura_updrafts',
    districtId: 'natura',
    color: '#10b981',
    label: { es: 'Natura · Vientos', eu: 'Natura · Haizeak', en: 'Natura · Winds' },
  },
  {
    id: 'zientzia_constellations',
    districtId: 'zientzia_gunea',
    color: '#22d3ee',
    label: { es: 'Zientzia · Estrellas', eu: 'Zientzia · Izarrak', en: 'Zientzia · Stars' },
  },
  {
    id: 'historia_sundial',
    districtId: 'historia',
    color: '#f59e0b',
    label: { es: 'Historia · 5 Eras', eu: 'Historia · 5 Aro', en: 'Historia · 5 Eras' },
  },
];

const COPY: Record<
  AppLanguage,
  {
    title: string;
    subtitle: string;
    completedTag: string;
    chestTitle: string;
    chestHint: string;
    chestClaim: string;
    chestClaimed: string;
    toysTitle: string;
    toysSubtitle: string;
    chestsCount: string;
    close: string;
  }
> = {
  es: {
    title: 'Aventura del Día de Kimu',
    subtitle: '3 pequeños retos variados cada día que conectan todo el Valle.',
    completedTag: 'Completado',
    chestTitle: 'Cofre Diario de Kimu',
    chestHint: 'Completa los 3 retos de hoy para abrir el cofre (+150 XP · +80 monedas).',
    chestClaim: '¡Abrir Cofre Diario!',
    chestClaimed: 'Cofre de hoy abierto · ¡Vuelve mañana!',
    toysTitle: 'Maravillas 3D de los Biomas',
    toysSubtitle: 'Juguetes físicos escondidos en el mundo 3D (descubre 3 para la insignia)',
    chestsCount: 'Cofres diarios',
    close: 'Cerrar',
  },
  eu: {
    title: 'Kimuren Eguneroko Abentura',
    subtitle: 'Egunero 3 erronka arin Haran osoa lotzeko.',
    completedTag: 'Osatuta',
    chestTitle: 'Kimuren Eguneroko Kutxa',
    chestHint: 'Osatu gaurko 3 erronkak kutxa irekitzeko (+150 XP · +80 txanpon).',
    chestClaim: 'Ireki Eguneroko Kutxa!',
    chestClaimed: 'Gaurko kutxa irekita · Itzuli bihar!',
    toysTitle: 'Biometako 3D Mirariak',
    toysSubtitle: '3D munduan ezkutatutako jostailu biziak (3 aurkitu domina lortzeko)',
    chestsCount: 'Eguneroko kutxak',
    close: 'Itxi',
  },
  en: {
    title: 'Kimu’s Daily Adventure',
    subtitle: '3 bite-sized daily goals connecting the entire Valley.',
    completedTag: 'Completed',
    chestTitle: 'Kimu’s Daily Chest',
    chestHint: 'Finish all 3 goals today to open the chest (+150 XP · +80 coins).',
    chestClaim: 'Open Daily Chest!',
    chestClaimed: 'Today’s chest claimed · Come back tomorrow!',
    toysTitle: '3D Biome Wonders',
    toysSubtitle: 'Interactive 3D toys hidden across the biomes (find 3 to earn a badge)',
    chestsCount: 'Daily chests',
    close: 'Close',
  },
};

export const DailyAdventureModal: React.FC<DailyAdventureModalProps> = ({
  language,
  gameState,
  dateKey = getTodayDateKey(),
  onExecuteGoalAction,
  onClaimChest,
  onTravelDistrict,
  onClose,
}) => {
  const copy = COPY[language];
  const goals = getDailyAdventureGoals(dateKey, language);
  const daily = normalizeDailyAdventure(gameState.narrative.dailyAdventure, dateKey);
  const completedCount = goals.filter((g) => daily.completedGoalIds.includes(g.id)).length;
  const allDone = completedCount >= goals.length;
  const solvedToys = gameState.narrative.solvedBiomeToys ?? [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      data-testid="daily-adventure-modal"
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      className="fixed inset-0 z-40 bg-[#041936]/70 flex items-center justify-center p-4 pointer-events-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="game-sheet daily-sheet bg-[#fffaf0] rounded-[28px] border-4 border-[#10283d] shadow-2xl w-full max-w-xl max-h-[90dvh] overflow-y-auto p-5 sm:p-6 text-[#10283d] space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-300 to-emerald-400 text-slate-950 flex items-center justify-center shrink-0 shadow-md">
              <Sun className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold leading-tight">
                {copy.title}
              </h2>
              <p className="text-[14px] text-[#35495c] mt-0.5">{copy.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-2 rounded-xl text-[#35495c] hover:text-[#10283d] hover:bg-[#10283d]/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress strip */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[14px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-amber-800 font-mono-num">
              <Sparkles className="w-3.5 h-3.5 text-amber-800" />
              {dateKey} · {completedCount}/{goals.length}
            </span>
            <span className="text-emerald-800 font-mono-num">
              {copy.chestsCount}: {gameState.narrative.dailyAdventuresCompleted ?? 0}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#efe4cc] overflow-hidden border border-[#10283d]/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-300 to-rose-300 transition-all duration-500"
              style={{ width: `${Math.max(8, Math.round((completedCount / goals.length) * 100))}%` }}
            />
          </div>
        </div>

        {/* 3 Daily Goals */}
        <div className="space-y-2.5">
          {goals.map((goal) => {
            const done = daily.completedGoalIds.includes(goal.id);
            return (
              <div
                key={goal.id}
                className={`daily-goal rounded-2xl p-3.5 border transition-colors flex items-center justify-between gap-3 ${
                  done
                    ? 'bg-emerald-100 border-emerald-600/60'
                    : 'bg-[#efe4cc] border-[#10283d]/15 hover:border-amber-600/60'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                    style={{
                      backgroundColor: done ? '#34d399' : `${goal.accentColor}28`,
                      color: done ? '#0f172a' : goal.accentColor,
                    }}
                  >
                    {done ? <CheckCircle2 className="w-5 h-5" /> : <Compass className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-[16px] font-bold text-[#10283d] flex items-center gap-2 flex-wrap">
                      <span>{goal.title}</span>
                      <span className="text-[13px] font-mono-num px-1.5 py-0.5 rounded-md bg-[#10283d]/10 text-amber-800">
                        +{goal.rewardXp} XP · +{goal.rewardCoins}
                      </span>
                    </div>
                    <p className="text-[14px] text-[#35495c] mt-0.5 leading-snug">
                      {goal.description}
                    </p>
                  </div>
                </div>

                {done ? (
                  <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 text-[14px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {copy.completedTag}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onExecuteGoalAction(goal.quickAction)}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-300 text-slate-950 text-[14px] font-extrabold hover:brightness-110 transition shadow-sm"
                  >
                    {goal.ctaLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Daily Chest Reward Box */}
        <div
          className={`rounded-2xl p-4 border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            allDone && !daily.chestClaimed
              ? 'bg-gradient-to-r from-amber-500/25 via-emerald-500/20 to-amber-500/25 border-amber-300'
              : 'bg-[#efe4cc] border-[#10283d]/15'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-100 border border-amber-600/60 flex items-center justify-center text-amber-800 shrink-0">
              <Gift className="w-6 h-6" />
            </div>
            <div>
              <div className="font-display text-[16px] font-bold text-amber-800">{copy.chestTitle}</div>
              <p className="text-[14px] text-[#35495c] mt-0.5">
                {daily.chestClaimed ? copy.chestClaimed : copy.chestHint}
              </p>
            </div>
          </div>
          {allDone && !daily.chestClaimed && (
            <button
              type="button"
              data-testid="claim-daily-chest"
              onClick={onClaimChest}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-300 to-emerald-300 text-slate-950 text-[14px] font-extrabold shadow-lg hover:brightness-110 transition"
            >
              <Coins className="w-4 h-4" />
              {copy.chestClaim}
            </button>
          )}
        </div>

        {/* 3D Biome Wonders Discovery Tracker */}
        <div className="menus-extra pt-2 border-t border-[#10283d]/15 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-[16px] font-bold text-[#10283d] flex items-center gap-1.5">
                <Wind className="w-4 h-4 text-sky-800" />
                {copy.toysTitle}
              </h3>
              <p className="text-[13px] text-[#35495c]">{copy.toysSubtitle}</p>
            </div>
            <span className="font-mono-num text-[14px] font-bold text-sky-800 shrink-0">
              {solvedToys.length}/4
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {TOY_LIST.map((toy) => {
              const solved = solvedToys.includes(toy.id);
              return (
                <button
                  key={toy.id}
                  type="button"
                  onClick={() => onTravelDistrict(toy.districtId)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left text-[14px] font-semibold transition ${
                    solved
                      ? 'bg-emerald-100 border-emerald-600/60 text-emerald-800'
                      : 'bg-[#10283d]/5 border-[#10283d]/15 text-[#35495c] hover:bg-[#10283d]/10'
                  }`}
                >
                  <span className="truncate flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: toy.color }}
                    />
                    {toy.label[language]}
                  </span>
                  {solved ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
                  ) : (
                    <ArrowRight className="w-3 h-3 opacity-65 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

import { ModePicker } from '../aventura/ModePicker';
import { usePhone } from './usePhone';
import { howTo, owned, prizes } from '../systems/wardrobe';
import React from 'react';
import {
  Award,
  Backpack,
  Compass,
  Globe,
  MapPin,
  RotateCcw,
  Settings,
  Shirt,
  Star,
  Sun,
  Volume2,
  VolumeX,
  X,
  Zap,
  Plane,
} from 'lucide-react';
import {
  AppLanguage,
  DistrictId,
  GraphicsQuality,
  QuestId,
  SavedGameState,
  SkyPreset,
  UserPreferences,
} from '../types/world';
import { ALL_DISTRICTS } from '../systems/SchoolRegistry';
import { COLLECTIBLE_STARS } from '../systems/CollisionSystem';
import { PIONEER_NPC_IDS } from '../systems/NPCSystem';
import { WORLD_RELICS } from '../systems/InteractionSystem';
import {
  getLocalizedBadge,
  getLocalizedItem,
  InventorySystem,
} from '../systems/InventorySystem';
import { QuestViewState } from '../systems/QuestEngine';
import {
  getDistrictCopy,
  getExplorerLevelTitle,
  getUiCopy,
  LANGUAGE_META,
  LANGUAGE_ORDER,
} from '../systems/i18n';

export type ActiveMenuTab = 'missions' | 'inventory' | 'style' | 'shop' | 'travel' | 'settings';

interface MenusOverlayProps {
  activeTab: ActiveMenuTab;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  onSelectTab: (tab: ActiveMenuTab) => void;
  onClose: () => void;
  gameState: SavedGameState;
  activeQuest: QuestViewState;
  allQuests: QuestViewState[];
  onSelectActiveQuest: (questId: QuestId) => void;
  onToggleQuestPause: () => void;
  onOpenDailyBlitz: () => void;
  onState: (f: (s: SavedGameState) => SavedGameState) => void;
  onFastTravel: (districtId: DistrictId, enterInterior?: boolean) => void;
  onFly?: () => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onRespawn: () => void;
  onResetProgress: () => void;
}

export const MenusOverlay: React.FC<MenusOverlayProps> = ({
  activeTab,
  language,
  onChangeLanguage,
  onSelectTab,
  onClose,
  gameState,
  activeQuest,
  allQuests,
  onSelectActiveQuest,
  onToggleQuestPause,
  onOpenDailyBlitz,
  onState,
  onFastTravel,
  onFly,
  onUpdatePreferences,
  onRespawn,
  onResetProgress,
}) => {
  const [confirmingReset, setConfirmingReset] = React.useState(false);
  React.useEffect(() => {
    setConfirmingReset(false);
  }, [activeTab]);
  const ui = getUiCopy(language);
  const { narrative, pedagogical, preferences } = gameState;
  const items = InventorySystem.getItems(pedagogical.inventoryIds);
  const allBadges = InventorySystem.getAllBadges();
  const levelInfo = InventorySystem.getExplorerLevel(pedagogical.totalPoints);
  const localizedLevelTitle = getExplorerLevelTitle(levelInfo.level, language);

  const coins = pedagogical.coins ?? 0;
  const ownedShopIds = pedagogical.ownedShopIds ?? [];
  const totalTreasures =
    narrative.collectedStars.length +
    (narrative.collectedRelics?.length ?? 0) +
    (narrative.collectedChests?.length ?? 0);
  const completedQuestsCount = narrative.completedQuests.length;

  const phone = usePhone();
  const tabs: { id: ActiveMenuTab; label: string; icon: React.ReactNode }[] = [
    { id: 'missions', label: ui.menuMissions, icon: <Compass className="w-4 h-4" /> },
    { id: 'inventory', label: ui.menuProgress, icon: <Backpack className="w-4 h-4" /> },
    { id: 'style', label: ui.dockStyle, icon: <Shirt className="w-4 h-4" /> },
    { id: 'travel', label: ui.menuMap, icon: <MapPin className="w-4 h-4" /> },
    { id: 'settings', label: ui.menuSettings, icon: <Settings className="w-4 h-4" /> },
  ];

  const portalActionText = {
    travel: language === 'eu' ? 'Nora joan nahi duzu?' : language === 'en' ? 'Where to?' : '¿A dónde vamos?',
    goPortal: language === 'eu' ? 'Joan atarira' : language === 'en' ? 'Go to portal' : 'Ir al portal',
    goExterior: language === 'eu' ? 'Joan kanpora' : language === 'en' ? 'Go outside' : 'Ir al exterior',
    enterHome: language === 'eu' ? 'Sartu etxean' : language === 'en' ? 'Enter home' : 'Entrar en casa',
    crossPortal: language === 'eu' ? 'Zeharkatu ataria' : language === 'en' ? 'Enter world' : 'Cruzar portal',
  };

  const skyPresets: [SkyPreset, string][] = [
    ['morning', ui.skyMorning],
    ['noon', language === 'eu' ? 'Eguerdia' : language === 'en' ? 'Noon' : 'Mediodía'],
    ['sunset', ui.skySunset],
    ['night', ui.skyNight],
  ];

  return (
    <div
      className="menus fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(9, 15, 22, 0.74)' }}
    >
      <div
        className="w-full max-w-3xl max-h-[86vh] flex flex-col rounded-[28px] border-4 border-[#10283d] shadow-2xl game-sheet overflow-hidden text-[#35495c]"
        style={{ backgroundColor: '#fffaf0' }}
      >
        {/* Top Tab Bar */}
        <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-b border-[#10283d]/15 bg-[#fbf1da]">
          {phone && <h2 className="text-xl font-bold text-[#10283d]">{activeTab === 'travel' ? portalActionText.travel : tabs.find((x) => x.id === activeTab)?.label}</h2>}
          <div className="flex items-center gap-1 overflow-x-auto" hidden={phone}>
            {!phone && tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#2ea873] text-slate-950'
                    : 'text-[#35495c] hover:text-[#10283d] hover:bg-[#10283d]/10'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#536575] hover:text-[#10283d] hover:bg-[#10283d]/10 transition-colors shrink-0"
            aria-label={ui.closeLabel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto ikasi-scroll space-y-6">
          {/* ==================== MISSIONS TAB ==================== */}
          {activeTab === 'missions' && (
            <div className="space-y-6">
              {/* Daily Study Blitz Banner */}
              <div className="menus-extra p-4 rounded-xl border border-amber-600/60 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="inline-flex items-center gap-1.5 text-[14px] font-bold text-amber-800">
                    <Zap className="w-4 h-4" />
                    {ui.quickBlitzTitle}
                  </div>
                  <p className="text-[14px] text-[#35495c]">
                    {ui.quickBlitzDesc}{' '}
                    <span className="font-mono-num text-[#10283d] font-semibold">
                      ({pedagogical.dailyBlitzCompletedCount})
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenDailyBlitz}
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[14px] font-bold whitespace-nowrap shrink-0 transition-colors"
                >
                  {ui.openBlitzBtn}
                </button>
              </div>

              {/* 5-Quest Selector Strip */}
              <div className="menus-quests space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-[16px] font-semibold text-[#10283d]">
                    {ui.menuTitleMissions} ({allQuests.length})
                  </h3>
                  {!activeQuest.isCompleted && (
                    <button
                      type="button"
                      onClick={onToggleQuestPause}
                      className="text-[14px] font-medium text-emerald-800 hover:text-emerald-800 underline"
                    >
                      {activeQuest.isPaused ? ui.resumeMission : ui.pauseMission}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {allQuests.map((q) => {
                    const isSelected = q.questId === activeQuest.questId;
                    const doneObjs = q.objectives.filter((o) => o.completed).length;
                    return (
                      <button
                        key={q.questId}
                        type="button"
                        onClick={() => onSelectActiveQuest(q.questId)}
                        className={`p-3 rounded-xl border text-left transition-colors ${
                          isSelected
                            ? 'bg-emerald-100 border-emerald-600/60'
                            : 'bg-[#fbf1da] border-[#10283d]/15 hover:border-[#10283d]/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[13px]">
                          <span
                            className={
                              q.isCompleted
                                ? 'text-emerald-800 font-semibold'
                                : isSelected
                                  ? 'text-emerald-800 font-semibold'
                                  : 'text-[#536575]'
                            }
                          >
                            {q.isCompleted
                              ? ui.completedMissionTag
                              : isSelected
                                ? ui.activeMissionTag
                                : ui.availableMissionTag}
                          </span>
                          <span className="font-mono-num text-[#35495c]">
                            {doneObjs}/{q.objectives.length}
                          </span>
                        </div>
                        <div className="text-[16px] font-bold text-[#10283d] mt-1 leading-snug">
                          {q.title}
                        </div>
                        <div className="text-[13px] text-[#536575] mt-0.5 truncate">
                          {q.rewardSummary}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Quest Detail */}
              <div className="space-y-3">
                <div>
                  <p className="text-[14px] text-emerald-800 font-medium">{activeQuest.subtitle}</p>
                  <h2 className="text-xl font-bold text-[#10283d] mt-0.5">{activeQuest.title}</h2>
                  <p className="text-[16px] text-[#35495c] mt-1">
                    {activeQuest.isPaused ? ui.pauseMissionNotice : activeQuest.currentStepHint}
                  </p>
                </div>

                <div className="divide-y divide-white/10 border-y border-[#10283d]/15">
                  {activeQuest.objectives.map((obj) => (
                    <div key={obj.id} className="py-2.5 flex items-center justify-between gap-4">
                      <span
                        className={`text-[16px] ${
                          obj.completed ? 'text-[#536575] line-through' : 'text-[#35495c] font-medium'
                        }`}
                      >
                        {obj.label}
                      </span>
                      <span
                        className={`text-[14px] font-medium whitespace-nowrap ${
                          obj.completed ? 'text-emerald-800' : 'text-[#536575]'
                        }`}
                      >
                        {obj.completed ? ui.completedStatus : ui.pendingStatus}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fun World Exploration Challenges */}
              <div className="menus-extra p-4 rounded-xl border border-[#10283d]/15 bg-[#fbf1da] space-y-2.5">
                <h3 className="text-[16px] font-semibold text-[#10283d]">
                  {language === 'eu'
                    ? 'Haraneko Erronka Dibertigarriak'
                    : language === 'en'
                      ? 'Valley Exploration Challenges'
                      : 'Retos divertidos del Valle'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[14px]">
                  <div className="space-y-0.5">
                    <div className="text-amber-800 font-semibold">{ui.starsLabel}</div>
                    <div className="font-mono-num text-[#10283d] text-[16px]">
                      {narrative.collectedStars.length} / {COLLECTIBLE_STARS.length}
                    </div>
                    <div className="text-[#536575]">
                      {language === 'eu'
                        ? 'Zubi eta plataformetan ezkutatuta'
                        : language === 'en'
                          ? 'Hidden across bridges & platforms'
                          : 'Escondidas en puentes y plataformas'}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-pink-800 font-semibold">
                      {language === 'eu'
                        ? 'Emakume Aitzindariak'
                        : language === 'en'
                          ? 'Women Pioneers Met'
                          : 'Pioneras Conocidas'}
                    </div>
                    <div className="font-mono-num text-[#10283d] text-[16px]">
                      {(narrative.metPioneers ?? []).length} / {PIONEER_NPC_IDS.length}
                    </div>
                    <div className="text-[#536575]">
                      {language === 'eu'
                        ? '6 munduetan oinez dabiltzanak'
                        : language === 'en'
                          ? 'Strolling across all 6 worlds'
                          : 'Paseando por los 6 mundos'}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-sky-800 font-semibold">
                      {language === 'eu'
                        ? 'Laborategi Praktikoak'
                        : language === 'en'
                          ? 'Hands-On Labs'
                          : 'Laboratorios Prácticos'}
                    </div>
                    <div className="font-mono-num text-[#10283d] text-[16px]">
                      {(narrative.completedLabs ?? []).length} / 6
                    </div>
                    <div className="text-[#536575]">
                      {language === 'eu'
                        ? 'Eraiki, konposatu eta esperimentatu'
                        : language === 'en'
                          ? 'Build, compose & experiment'
                          : 'Construye, compone y experimenta'}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-emerald-800 font-semibold">
                      {language === 'eu'
                        ? '3D Errelikiak'
                        : language === 'en'
                          ? '3D World Relics'
                          : 'Reliquias 3D'}
                    </div>
                    <div className="font-mono-num text-[#10283d] text-[16px]">
                      {(narrative.collectedRelics ?? []).length} / {WORLD_RELICS.length}
                    </div>
                    <div className="text-[#536575]">
                      {language === 'eu'
                        ? 'Mundu bakoitzeko idulki batean'
                        : language === 'en'
                          ? '1 glowing relic per world'
                          : '1 reliquia en cada mundo'}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-rose-800 font-semibold">{ui.arenaRaceTitle}</div>
                    <div className="font-mono-num text-[#10283d] text-[16px]">
                      {narrative.bestArenaTimeSec
                        ? `${narrative.bestArenaTimeSec.toFixed(1)} s`
                        : ui.pendingStatus}
                    </div>
                    <div className="text-[#536575]">
                      {language === 'eu'
                        ? '8 eraztun erlojupekoan iparraldean'
                        : language === 'en'
                          ? '8 timed rings to the north'
                          : '8 anillos contrarreloj al norte'}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-purple-800 font-semibold">
                      {language === 'eu'
                        ? 'Melodia Sekretua'
                        : language === 'en'
                          ? 'Secret Melody'
                          : 'Melodía Secreta'}
                    </div>
                    <div className="font-mono-num text-[#10283d] text-[16px]">
                      {narrative.melodyPuzzleSolved ? ui.completedStatus : 'Do → Mi → Sol → La'}
                    </div>
                    <div className="text-[#536575]">
                      {language === 'eu'
                        ? 'Harri Musikalak mendebaldean'
                        : language === 'en'
                          ? 'Musical Stones to the west'
                          : 'Piedras Musicales al oeste'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== PROGRESS, INVENTORY & BADGES TAB ==================== */}
          {activeTab === 'inventory' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl border border-[#10283d]/15 bg-[#fbf1da] space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[14px] text-emerald-800 font-medium">
                      {ui.levelPrefix} {levelInfo.level} · {ui.levelExplorerLabel}
                    </div>
                    <div className="text-lg font-bold text-[#10283d]">{localizedLevelTitle}</div>
                  </div>
                  <div className="text-right font-mono-num text-[14px] text-[#35495c]">
                    <div className="text-[17px] font-bold text-[#10283d]">{levelInfo.currentXp} XP</div>
                    <div>
                      {ui.nextBtn}: {levelInfo.nextLevelXp} XP
                    </div>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-[#efe4cc] overflow-hidden">
                  <div
                    className="h-full bg-[#2ea873] transition-all duration-300"
                    style={{ width: `${levelInfo.progressPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-[#10283d] flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-800" />
                    {ui.earnedBadgesTitle}
                  </h2>
                  <span className="text-[14px] font-mono-num text-[#536575]">
                    {pedagogical.earnedBadges.length}/{allBadges.length} {ui.badgesLabel.toLowerCase()}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {allBadges.map((badge) => {
                    const unlocked = pedagogical.earnedBadges.includes(badge.id);
                    const result = badge.schoolId ? pedagogical.activities[badge.schoolId] : null;
                    const badgeCopy = getLocalizedBadge(badge, language);
                    return (
                      <div
                        key={badge.id}
                        className={`p-4 rounded-xl border transition-opacity ${
                          unlocked
                            ? 'bg-[#fbf1da] border-[#10283d]/15'
                            : 'bg-[#fbf1da] border-[#10283d]/15 opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[16px] font-bold text-[#10283d]">{badgeCopy.title}</span>
                          <span
                            className="text-[14px] font-semibold"
                            style={{ color: unlocked ? badge.color : '#64748b' }}
                          >
                            {unlocked ? ui.completedStatus : ui.pendingStatus}
                          </span>
                        </div>
                        <p className="text-[14px] text-[#536575] mt-1 leading-relaxed">
                          {badgeCopy.description}
                        </p>
                        {result && result.attempts > 0 && (
                          <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#10283d]/15 text-[14px] font-mono-num text-[#35495c]">
                            <span>
                              {ui.bestScore}: {result.bestScore}/100
                            </span>
                            <span className="inline-flex items-center gap-0.5">
                              {[1, 2, 3].map((n) => (
                                <Star
                                  key={n}
                                  className={`w-3.5 h-3.5 ${
                                    n <= result.starsEarned
                                      ? 'text-amber-800 fill-amber-400'
                                      : 'text-[#536575]'
                                  }`}
                                />
                              ))}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-[#10283d] mb-3">{ui.inventoryTitle}</h3>
                {items.length === 0 ? (
                  <p className="text-[14px] text-[#536575]">{ui.emptyInventory}</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {items.map((item) => {
                      const itemCopy = getLocalizedItem(item, language);
                      return (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl border border-[#10283d]/15 bg-[#fbf1da]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[16px] font-semibold text-[#10283d]">{itemCopy.name}</span>
                            <span className="text-[14px] text-[#536575]">
                              {item.category === 'trophy'
                                ? 'Nire Etxea'
                                : language === 'eu'
                                  ? 'Tresna'
                                  : language === 'en'
                                    ? 'Gear'
                                    : 'Equipo'}
                            </span>
                          </div>
                          <p className="text-[14px] text-[#536575] mt-1">{itemCopy.description}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== FAST TRAVEL TAB ==================== */}
          {activeTab === 'travel' && (
            phone ? (
              <div className="menus-trips">
                <button type="button" data-testid="trip-haizealde" style={{ '--c': '#d63a2a' } as React.CSSProperties} onClick={onFly}>
                  Haizealde ✈
                </button>
                {ALL_DISTRICTS.map((d) => (
                  <button key={d.id} type="button" data-testid={'trip-' + d.id} style={{ '--c': d.accentColor } as React.CSSProperties} onClick={() => onFastTravel(d.id, d.hasInterior)}>
                    {['english', 'french', 'arte'].includes(d.id) ? getDistrictCopy(d.id, language).subtitle : getDistrictCopy(d.id, language).name.split('—').pop()!.trim()}
                  </button>
                ))}
              </div>
            ) : (
            <div className="space-y-4">
              <div className="menus-head">
                <h2 className="text-xl font-bold text-[#10283d]">{ui.menuTitleMap}</h2>
                <p className="text-[16px] text-[#536575] mt-0.5">{ui.menuSubtitleMap}</p>
              </div>
              <button type="button" data-testid="trip-haizealde" onClick={onFly} className="w-full p-4 rounded-xl text-left flex items-center gap-4 bg-[#17496b] text-[#fff8df]">
                <Plane className="w-9 h-9 shrink-0" />
                <span>
                  <b className="block text-[19px]">Haizealde</b>
                  <span className="text-[15px]">{language === 'eu' ? 'Hegazkinez bakarrik iristen den eskualdea: herriak, autoa eta mandatuak' : language === 'en' ? 'A region you can only reach by plane: villages, a car and errands' : 'La región a la que solo se llega en avión: pueblos, coche y recados'}</span>
                </span>
              </button>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ALL_DISTRICTS.map((district) => {
                  const dCopy = getDistrictCopy(district.id, language);
                  return (
                    <div
                      key={district.id}
                      className="p-4 rounded-xl border border-[#10283d]/15 bg-[#fbf1da] flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="text-[14px] font-medium" style={{ color: district.accentColor }}>
                          {dCopy.subtitle}
                        </div>
                        <h3 className="text-[17px] font-bold text-[#10283d] mt-0.5">{dCopy.name}</h3>
                        <p className="text-[14px] text-[#536575] mt-1 leading-relaxed">
                          {dCopy.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onFastTravel(district.id, false)}
                          className="flex-1 px-3 py-2 rounded-lg bg-[#10283d]/10 hover:bg-[#10283d]/10 text-[14px] font-semibold text-[#10283d] transition-colors"
                        >
                          {district.hasInterior && district.interiorSceneId !== 'etxea'
                            ? portalActionText.goPortal
                            : portalActionText.goExterior}
                        </button>
                        {district.hasInterior && (
                          <button
                            type="button"
                            onClick={() => onFastTravel(district.id, true)}
                            className="flex-1 px-3 py-2 rounded-lg text-[14px] font-semibold text-slate-950 transition-colors"
                            style={{ backgroundColor: district.accentColor }}
                          >
                            {district.interiorSceneId === 'etxea'
                              ? portalActionText.enterHome
                              : portalActionText.crossPortal}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            )
          )}

          {/* ==================== PAUSE & SETTINGS TAB ==================== */}
          {activeTab === 'settings' && (
            <div className="space-y-5">
              <div className="menus-head">
                <h2 className="text-xl font-bold text-[#10283d]">{ui.menuTitleSettings}</h2>
                <p className="text-[16px] text-[#536575] mt-0.5">{ui.menuSubtitleSettings}</p>
              </div>

              {/* PROMINENT LANGUAGE SELECTOR (ES / EU / EN) */}
              <div className="p-4 rounded-xl border border-emerald-600/60 bg-[#fbf1da] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <label className="text-[16px] font-bold text-[#10283d] flex items-center gap-2">
                      <Globe className="w-4 h-4 text-emerald-800" />
                      {ui.languageTitle}
                    </label>
                    <p className="text-[14px] text-[#536575] mt-0.5">{ui.languageDesc}</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {LANGUAGE_ORDER.map((langCode) => {
                    const meta = LANGUAGE_META[langCode];
                    const active = language === langCode;
                    return (
                      <button
                        key={langCode}
                        type="button"
                        onClick={() => onChangeLanguage(langCode)}
                        className={`px-3 py-2.5 rounded-xl border text-[14px] font-bold transition-colors flex items-center justify-center gap-2 ${
                          active
                            ? 'bg-emerald-400 border-emerald-300 text-slate-950'
                            : 'bg-white border-[#10283d]/15 text-[#35495c] hover:border-[#10283d]/30'
                        }`}
                      >
                        <span className="font-mono-num opacity-80">{meta.code}</span>
                        <span>{meta.nativeName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <ModePicker p={pedagogical} lang={language} set={(patch) => onState((g) => ({ ...g, pedagogical: { ...g.pedagogical, aventura: { ...g.pedagogical.aventura, ...patch } } }))} />

              <div className="space-y-2">
                <label className="text-[16px] font-semibold text-[#10283d] flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-800" />
                  {ui.skyTitle}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {skyPresets.map(([preset, label]) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onUpdatePreferences({ skyPreset: preset })}
                      className={`px-3 py-2.5 rounded-xl border text-[14px] font-semibold transition-colors ${
                        preferences.skyPreset === preset
                          ? 'bg-amber-400 border-amber-400 text-slate-950'
                          : 'bg-[#fbf1da] border-[#10283d]/15 text-[#35495c] hover:border-[#10283d]/30'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[16px] font-semibold text-[#10283d] block">{ui.graphicsTitle}</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => {
                    const labels: Record<GraphicsQuality, string> = {
                      low: ui.qualityLow,
                      medium: ui.qualityMedium,
                      high: ui.qualityHigh,
                    };
                    return (
                      <button
                        key={q}
                        type="button"
                        onClick={() => onUpdatePreferences({ graphicsQuality: q })}
                        className={`px-3 py-2.5 rounded-xl border text-[14px] font-semibold transition-colors ${
                          preferences.graphicsQuality === q
                            ? 'bg-[#2ea873] border-[#2ea873] text-slate-950'
                            : 'bg-[#fbf1da] border-[#10283d]/15 text-[#35495c] hover:border-[#10283d]/30'
                        }`}
                      >
                        {labels[q]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-[#10283d]/15 bg-[#fbf1da] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[16px] font-semibold text-[#10283d]">{ui.soundEffects}</span>
                  <button
                    type="button"
                    onClick={() => onUpdatePreferences({ soundEnabled: !preferences.soundEnabled })}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#10283d]/10 hover:bg-[#10283d]/10 text-[14px] font-semibold text-[#10283d]"
                  >
                    {preferences.soundEnabled ? (
                      <>
                        <Volume2 className="w-4 h-4 text-emerald-800" />{' '}
                        {language === 'eu' ? 'BAI' : language === 'es' ? 'SÍ' : 'ON'}
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-4 h-4 text-[#536575]" />{' '}
                        {language === 'eu' ? 'EZ' : language === 'es' ? 'NO' : 'OFF'}
                      </>
                    )}
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <button type="button" className="text-[16px] font-bold rounded-lg bg-[#10283d]/10 py-2 px-3 text-[#10283d]" aria-pressed={!!preferences.musicEnabled} onClick={()=>onUpdatePreferences({musicEnabled:!preferences.musicEnabled,soundEnabled:true})}>
                    ♫ {language === 'es' ? 'Música' : language === 'eu' ? 'Musika' : 'Music'} ·{' '}
                    {preferences.musicEnabled
                      ? language === 'eu' ? 'BAI' : language === 'es' ? 'SÍ' : 'ON'
                      : language === 'eu' ? 'EZ' : language === 'es' ? 'NO' : 'OFF'}
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[14px] text-[#536575] w-20">{ui.volume}</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={preferences.masterVolume}
                    onChange={(e) =>
                      onUpdatePreferences({ masterVolume: parseFloat(e.target.value) })
                    }
                    className="flex-1 accent-emerald-400"
                  />
                  <span className="text-[14px] font-mono-num text-[#35495c] w-10 text-right">
                    {Math.round(preferences.masterVolume * 100)}%
                  </span>
                </div>
              </div>

              <div className="menus-extra p-4 rounded-xl border border-[#10283d]/15 bg-[#fbf1da] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[16px] font-semibold text-[#10283d]">{ui.controlsTitle}</div>
                    <div className="text-[14px] text-[#536575]">{ui.controlsMove}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePreferences({ showTouchControls: !preferences.showTouchControls })
                    }
                    className={`px-3.5 py-1.5 rounded-lg text-[14px] font-semibold transition-colors ${
                      preferences.showTouchControls
                        ? 'bg-[#2ea873] text-slate-950'
                        : 'bg-[#10283d]/10 text-[#35495c]'
                    }`}
                  >
                    {language === 'eu' ? 'Ukipen' : language === 'es' ? 'Táctil' : 'Touch'}:{' '}
                    {preferences.showTouchControls
                      ? language === 'eu' ? 'BAI' : language === 'es' ? 'SÍ' : 'ON'
                      : language === 'eu' ? 'EZ' : language === 'es' ? 'NO' : 'OFF'}
                  </button>
                </div>

                <div className="text-[14px] text-[#536575] pt-2 border-t border-[#10283d]/15 leading-relaxed">
                  {ui.controlsCamera} · {ui.controlsJumpSprint} · {ui.controlsInteract} · {ui.controlsMenus}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onRespawn();
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#10283d]/10 hover:bg-[#10283d]/10 text-[14px] font-semibold text-[#10283d] transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  {ui.safeRespawnBtn}
                </button>

                {!confirmingReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(true)}
                    className="px-4 py-2.5 rounded-lg border border-red-600/60 text-[14px] font-semibold text-red-800 hover:bg-red-100 transition-colors"
                  >
                    {ui.resetProgressBtn}
                  </button>
                ) : (
                  <div
                    role="alertdialog"
                    aria-label={ui.resetProgressBtn}
                    className="w-full p-3.5 rounded-xl border border-red-600/60 bg-red-100 flex flex-wrap items-center justify-between gap-3"
                  >
                    <span className="text-[14px] font-semibold text-red-800">{ui.resetConfirmText}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmingReset(false)}
                        className="px-3.5 py-2 rounded-lg bg-[#10283d]/10 hover:bg-[#10283d]/10 text-[14px] font-semibold text-[#10283d] transition-colors"
                      >
                        {ui.resetCancel}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmingReset(false);
                          onResetProgress();
                        }}
                        className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-[14px] font-bold text-white transition-colors"
                      >
                        {ui.resetConfirm}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

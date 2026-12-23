import React from 'react';
import {
  Award,
  Backpack,
  CheckCircle2,
  Coins,
  Compass,
  Globe,
  Lock,
  MapPin,
  Palette,
  RotateCcw,
  Settings,
  ShoppingBag,
  Star,
  Sun,
  User,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import {
  AppLanguage,
  AvatarCustomization,
  DistrictId,
  GraphicsQuality,
  HomeThemeId,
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
  AVATAR_BACKPACKS,
  AVATAR_HAIR_STYLES,
  AVATAR_HAIR_SWATCHES,
  AVATAR_HATS,
  AVATAR_JACKET_SWATCHES,
  AVATAR_SCARF_SWATCHES,
  getLocalizedBadge,
  getLocalizedHat,
  getLocalizedHomeThemeName,
  getLocalizedItem,
  HOME_THEME_CATALOG,
  HOVERBOARD_SKINS,
  InventorySystem,
  SHOP_CATALOG,
  ShopItemDef,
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
  onUpdateAvatar: (patch: Partial<AvatarCustomization>) => void;
  onBuyShopItem: (itemId: string) => void;
  onUpdateHomeTheme: (theme: HomeThemeId) => void;
  onFastTravel: (districtId: DistrictId, enterInterior?: boolean) => void;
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
  onUpdateAvatar,
  onBuyShopItem,
  onUpdateHomeTheme,
  onFastTravel,
  onUpdatePreferences,
  onRespawn,
  onResetProgress,
}) => {
  const [shopCategory, setShopCategory] = React.useState<'all' | ShopItemDef['category']>('all');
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

  const tabs: { id: ActiveMenuTab; label: string; icon: React.ReactNode }[] = [
    { id: 'missions', label: ui.menuMissions, icon: <Compass className="w-4 h-4" /> },
    { id: 'inventory', label: ui.menuProgress, icon: <Backpack className="w-4 h-4" /> },
    { id: 'style', label: ui.menuStyle, icon: <Palette className="w-4 h-4" /> },
    { id: 'shop', label: ui.menuShop, icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'travel', label: ui.menuMap, icon: <MapPin className="w-4 h-4" /> },
    { id: 'settings', label: ui.menuSettings, icon: <Settings className="w-4 h-4" /> },
  ];

  const portalActionText = {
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
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(9, 15, 22, 0.74)' }}
    >
      <div
        className="w-full max-w-3xl max-h-[86vh] flex flex-col rounded-2xl border border-white/15 shadow-2xl overflow-hidden text-slate-100"
        style={{ backgroundColor: '#131f2a' }}
      >
        {/* Top Tab Bar */}
        <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-b border-white/10 bg-[#0e1821]">
          <div className="flex items-center gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#2ea873] text-slate-950'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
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
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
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
              <div className="p-4 rounded-xl border border-amber-400/35 bg-[#14202b] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
                    <Zap className="w-4 h-4" />
                    {ui.quickBlitzTitle}
                  </div>
                  <p className="text-xs text-slate-300">
                    {ui.quickBlitzDesc}{' '}
                    <span className="font-mono-num text-white font-semibold">
                      ({pedagogical.dailyBlitzCompletedCount})
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenDailyBlitz}
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
                >
                  {ui.openBlitzBtn}
                </button>
              </div>

              {/* 5-Quest Selector Strip */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">
                    {ui.menuTitleMissions} ({allQuests.length})
                  </h3>
                  {!activeQuest.isCompleted && (
                    <button
                      type="button"
                      onClick={onToggleQuestPause}
                      className="text-xs font-medium text-emerald-300 hover:text-emerald-200 underline"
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
                            ? 'bg-emerald-500/15 border-emerald-400/70'
                            : 'bg-[#0e1821] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span
                            className={
                              q.isCompleted
                                ? 'text-emerald-400 font-semibold'
                                : isSelected
                                  ? 'text-emerald-300 font-semibold'
                                  : 'text-slate-400'
                            }
                          >
                            {q.isCompleted
                              ? ui.completedMissionTag
                              : isSelected
                                ? ui.activeMissionTag
                                : ui.availableMissionTag}
                          </span>
                          <span className="font-mono-num text-slate-300">
                            {doneObjs}/{q.objectives.length}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-white mt-1 leading-snug">
                          {q.title}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 truncate">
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
                  <p className="text-xs text-emerald-400 font-medium">{activeQuest.subtitle}</p>
                  <h2 className="text-xl font-bold text-white mt-0.5">{activeQuest.title}</h2>
                  <p className="text-sm text-slate-300 mt-1">
                    {activeQuest.isPaused ? ui.pauseMissionNotice : activeQuest.currentStepHint}
                  </p>
                </div>

                <div className="divide-y divide-white/10 border-y border-white/10">
                  {activeQuest.objectives.map((obj) => (
                    <div key={obj.id} className="py-2.5 flex items-center justify-between gap-4">
                      <span
                        className={`text-sm ${
                          obj.completed ? 'text-slate-400 line-through' : 'text-slate-100 font-medium'
                        }`}
                      >
                        {obj.label}
                      </span>
                      <span
                        className={`text-xs font-medium whitespace-nowrap ${
                          obj.completed ? 'text-emerald-400' : 'text-slate-400'
                        }`}
                      >
                        {obj.completed ? ui.completedStatus : ui.pendingStatus}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fun World Exploration Challenges */}
              <div className="p-4 rounded-xl border border-white/10 bg-[#0e1821] space-y-2.5">
                <h3 className="text-sm font-semibold text-white">
                  {language === 'eu'
                    ? 'Haraneko Erronka Dibertigarriak'
                    : language === 'en'
                      ? 'Valley Exploration Challenges'
                      : 'Retos divertidos del Valle'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="text-amber-300 font-semibold">{ui.starsLabel}</div>
                    <div className="font-mono-num text-white text-sm">
                      {narrative.collectedStars.length} / {COLLECTIBLE_STARS.length}
                    </div>
                    <div className="text-slate-400">
                      {language === 'eu'
                        ? 'Zubi eta plataformetan ezkutatuta'
                        : language === 'en'
                          ? 'Hidden across bridges & platforms'
                          : 'Escondidas en puentes y plataformas'}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-pink-300 font-semibold">
                      {language === 'eu'
                        ? 'Emakume Aitzindariak'
                        : language === 'en'
                          ? 'Women Pioneers Met'
                          : 'Pioneras Conocidas'}
                    </div>
                    <div className="font-mono-num text-white text-sm">
                      {(narrative.metPioneers ?? []).length} / {PIONEER_NPC_IDS.length}
                    </div>
                    <div className="text-slate-400">
                      {language === 'eu'
                        ? '6 munduetan oinez dabiltzanak'
                        : language === 'en'
                          ? 'Strolling across all 6 worlds'
                          : 'Paseando por los 6 mundos'}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-sky-300 font-semibold">
                      {language === 'eu'
                        ? 'Laborategi Praktikoak'
                        : language === 'en'
                          ? 'Hands-On Labs'
                          : 'Laboratorios Prácticos'}
                    </div>
                    <div className="font-mono-num text-white text-sm">
                      {(narrative.completedLabs ?? []).length} / 6
                    </div>
                    <div className="text-slate-400">
                      {language === 'eu'
                        ? 'Eraiki, konposatu eta esperimentatu'
                        : language === 'en'
                          ? 'Build, compose & experiment'
                          : 'Construye, compone y experimenta'}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-emerald-300 font-semibold">
                      {language === 'eu'
                        ? '3D Errelikiak'
                        : language === 'en'
                          ? '3D World Relics'
                          : 'Reliquias 3D'}
                    </div>
                    <div className="font-mono-num text-white text-sm">
                      {(narrative.collectedRelics ?? []).length} / {WORLD_RELICS.length}
                    </div>
                    <div className="text-slate-400">
                      {language === 'eu'
                        ? 'Mundu bakoitzeko idulki batean'
                        : language === 'en'
                          ? '1 glowing relic per world'
                          : '1 reliquia en cada mundo'}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-rose-300 font-semibold">{ui.arenaRaceTitle}</div>
                    <div className="font-mono-num text-white text-sm">
                      {narrative.bestArenaTimeSec
                        ? `${narrative.bestArenaTimeSec.toFixed(1)} s`
                        : ui.pendingStatus}
                    </div>
                    <div className="text-slate-400">
                      {language === 'eu'
                        ? '8 eraztun erlojupekoan iparraldean'
                        : language === 'en'
                          ? '8 timed rings to the north'
                          : '8 anillos contrarreloj al norte'}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-purple-300 font-semibold">
                      {language === 'eu'
                        ? 'Melodia Sekretua'
                        : language === 'en'
                          ? 'Secret Melody'
                          : 'Melodía Secreta'}
                    </div>
                    <div className="font-mono-num text-white text-sm">
                      {narrative.melodyPuzzleSolved ? ui.completedStatus : 'Do → Mi → Sol → La'}
                    </div>
                    <div className="text-slate-400">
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
              <div className="p-4 rounded-xl border border-white/10 bg-[#0e1821] space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-emerald-400 font-medium">
                      {ui.levelPrefix} {levelInfo.level} · {ui.levelExplorerLabel}
                    </div>
                    <div className="text-lg font-bold text-white">{localizedLevelTitle}</div>
                  </div>
                  <div className="text-right font-mono-num text-xs text-slate-300">
                    <div className="text-base font-bold text-white">{levelInfo.currentXp} XP</div>
                    <div>
                      {ui.nextBtn}: {levelInfo.nextLevelXp} XP
                    </div>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-[#2ea873] transition-all duration-300"
                    style={{ width: `${levelInfo.progressPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-400" />
                    {ui.earnedBadgesTitle}
                  </h2>
                  <span className="text-xs font-mono-num text-slate-400">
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
                            ? 'bg-[#0e1821] border-white/15'
                            : 'bg-[#0d151d] border-white/5 opacity-60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-white">{badgeCopy.title}</span>
                          <span
                            className="text-xs font-semibold"
                            style={{ color: unlocked ? badge.color : '#64748b' }}
                          >
                            {unlocked ? ui.completedStatus : ui.pendingStatus}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          {badgeCopy.description}
                        </p>
                        {result && result.attempts > 0 && (
                          <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5 text-xs font-mono-num text-slate-300">
                            <span>
                              {ui.bestScore}: {result.bestScore}/100
                            </span>
                            <span className="inline-flex items-center gap-0.5">
                              {[1, 2, 3].map((n) => (
                                <Star
                                  key={n}
                                  className={`w-3.5 h-3.5 ${
                                    n <= result.starsEarned
                                      ? 'text-amber-400 fill-amber-400'
                                      : 'text-slate-700'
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
                <h3 className="text-lg font-bold text-white mb-3">{ui.inventoryTitle}</h3>
                {items.length === 0 ? (
                  <p className="text-xs text-slate-400">{ui.emptyInventory}</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {items.map((item) => {
                      const itemCopy = getLocalizedItem(item, language);
                      return (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl border border-white/10 bg-[#0e1821]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-white">{itemCopy.name}</span>
                            <span className="text-xs text-slate-400">
                              {item.category === 'trophy'
                                ? 'Nire Etxea'
                                : language === 'eu'
                                  ? 'Tresna'
                                  : language === 'en'
                                    ? 'Gear'
                                    : 'Equipo'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">{itemCopy.description}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== STYLE & HOME CUSTOMIZER TAB ==================== */}
          {activeTab === 'style' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white">{ui.menuTitleStyle}</h2>
                  <p className="text-sm text-slate-400 mt-0.5">{ui.menuSubtitleStyle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTab('shop')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-200 hover:bg-amber-400/25 text-xs font-bold transition-colors"
                >
                  <ShoppingBag className="w-4 h-4 text-amber-300" />
                  {ui.menuShop} · {coins}
                </button>
              </div>

              {/* Character Silhouette (Chico / Chica) & Hair Style */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-emerald-400" />
                    {language === 'eu' ? 'Pertsonaia' : language === 'en' ? 'Character' : 'Personaje'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        {
                          id: 'chico',
                          label: language === 'eu' ? 'Mutila' : language === 'en' ? 'Boy' : 'Chico',
                        },
                        {
                          id: 'chica',
                          label: language === 'eu' ? 'Neska' : language === 'en' ? 'Girl' : 'Chica',
                        },
                      ] as const
                    ).map((g) => {
                      const selected = (narrative.avatar.gender ?? 'chico') === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => onUpdateAvatar({ gender: g.id })}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors ${
                            selected
                              ? 'border-emerald-400 bg-emerald-500/20 text-white'
                              : 'border-white/10 bg-[#0e1821] text-slate-300 hover:border-white/25'
                          }`}
                        >
                          {g.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    {language === 'eu' ? 'Orrazkera' : language === 'en' ? 'Hairstyle' : 'Tipo de Pelo'}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_HAIR_STYLES.map((hs) => {
                      const selected = (narrative.avatar.hairStyle ?? 'short') === hs.id;
                      return (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => onUpdateAvatar({ hairStyle: hs.id })}
                          className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                            selected
                              ? 'border-emerald-400 bg-emerald-500/20 text-white'
                              : 'border-white/10 bg-[#0e1821] text-slate-300 hover:border-white/25'
                          }`}
                        >
                          {hs.label[language]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Jacket Swatches */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  {ui.jacketColor}
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_JACKET_SWATCHES.map((sw) => {
                    const selected = narrative.avatar.jacketColor === sw.color;
                    return (
                      <button
                        key={sw.color}
                        type="button"
                        onClick={() => onUpdateAvatar({ jacketColor: sw.color })}
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-emerald-400 bg-emerald-500/15 text-white'
                            : 'border-white/10 bg-[#0e1821] text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-white/30"
                          style={{ backgroundColor: sw.color }}
                        />
                        {sw.label[language]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scarf & Hair Swatches */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    {language === 'eu' ? 'Bufanda' : language === 'en' ? 'Scarf' : 'Bufanda'}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {AVATAR_SCARF_SWATCHES.map((sw) => {
                      const selected = narrative.avatar.scarfColor === sw.color;
                      return (
                        <button
                          key={sw.color}
                          type="button"
                          onClick={() => onUpdateAvatar({ scarfColor: sw.color })}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
                            selected
                              ? 'border-emerald-400 bg-emerald-500/15 text-white'
                              : 'border-white/10 bg-[#0e1821] text-slate-300'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white/30"
                            style={{ backgroundColor: sw.color }}
                          />
                          {sw.label[language]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    {language === 'eu' ? 'Ilearen Kolorea' : language === 'en' ? 'Hair Color' : 'Color de Pelo'}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {AVATAR_HAIR_SWATCHES.map((sw) => {
                      const selected = narrative.avatar.hairColor === sw.color;
                      return (
                        <button
                          key={sw.color}
                          type="button"
                          onClick={() => onUpdateAvatar({ hairColor: sw.color })}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
                            selected
                              ? 'border-emerald-400 bg-emerald-500/15 text-white'
                              : 'border-white/10 bg-[#0e1821] text-slate-300'
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white/30"
                            style={{ backgroundColor: sw.color }}
                          />
                          {sw.label[language]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Hats & Unlockables */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  {language === 'eu'
                    ? 'Txapelak eta 3D Osagarriak'
                    : language === 'en'
                      ? 'Hats & 3D Headgear'
                      : 'Sombreros y Accesorios'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {AVATAR_HATS.map((hat) => {
                    const hasBadge =
                      Boolean(hat.requiredBadge) &&
                      pedagogical.earnedBadges.includes(hat.requiredBadge!);
                    const ownsFromShop =
                      Boolean(hat.shopItemId) && ownedShopIds.includes(hat.shopItemId!);
                    const isStarter = !hat.requiredBadge && !hat.shopItemId;
                    const locked = !(isStarter || hasBadge || ownsFromShop);
                    const selected = narrative.avatar.hat === hat.id;
                    const hatCopy = getLocalizedHat(hat, language);
                    return (
                      <button
                        key={hat.id}
                        type="button"
                        onClick={() => (locked ? onSelectTab('shop') : onUpdateAvatar({ hat: hat.id }))}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors ${
                          locked
                            ? 'bg-[#0c131a] border-white/10 opacity-70 hover:border-amber-400/40'
                            : selected
                              ? 'bg-emerald-500/15 border-emerald-400 text-white'
                              : 'bg-[#0e1821] border-white/10 hover:border-white/25 text-slate-200'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold">{hatCopy.label}</div>
                          <div className="text-[11px] text-slate-400">{hatCopy.hint}</div>
                        </div>
                        {locked ? (
                          <Lock className="w-4 h-4 text-amber-300 shrink-0" />
                        ) : selected ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3D Backpacks & Wings + Hoverboard Skins */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    {language === 'eu' ? '3D Motxila eta Hegoak' : language === 'en' ? '3D Backpacks & Wings' : 'Mochilas y Alas 3D'}
                  </label>
                  <div className="space-y-1.5">
                    {AVATAR_BACKPACKS.map((pack) => {
                      const unlocked = !pack.shopItemId || ownedShopIds.includes(pack.shopItemId);
                      const selected = (narrative.avatar.backpack ?? 'classic') === pack.id;
                      return (
                        <button
                          key={pack.id}
                          type="button"
                          onClick={() =>
                            unlocked
                              ? onUpdateAvatar({ backpack: pack.id })
                              : onSelectTab('shop')
                          }
                          className={`w-full px-3 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between transition-colors ${
                            !unlocked
                              ? 'bg-[#0c131a] border-white/10 text-slate-400 hover:border-amber-400/40'
                              : selected
                                ? 'bg-emerald-500/15 border-emerald-400 text-white'
                                : 'bg-[#0e1821] border-white/10 text-slate-200 hover:border-white/25'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: pack.accentColor }}
                            />
                            {pack.label[language]}
                          </span>
                          {!unlocked ? (
                            <Lock className="w-3.5 h-3.5 text-amber-300" />
                          ) : selected ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    {language === 'eu' ? 'Patinete Diseinua' : language === 'en' ? 'Hoverboard Skin' : 'Diseño de Patinete'}
                  </label>
                  <div className="space-y-1.5">
                    {HOVERBOARD_SKINS.map((skin) => {
                      const unlocked = !skin.shopItemId || ownedShopIds.includes(skin.shopItemId);
                      const selected = (narrative.avatar.hoverboardSkin ?? 'cyan') === skin.id;
                      return (
                        <button
                          key={skin.id}
                          type="button"
                          onClick={() =>
                            unlocked
                              ? onUpdateAvatar({ hoverboardSkin: skin.id })
                              : onSelectTab('shop')
                          }
                          className={`w-full px-3 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between transition-colors ${
                            !unlocked
                              ? 'bg-[#0c131a] border-white/10 text-slate-400 hover:border-amber-400/40'
                              : selected
                                ? 'bg-cyan-500/15 border-cyan-400 text-white'
                                : 'bg-[#0e1821] border-white/10 text-slate-200 hover:border-white/25'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: skin.glowColor }}
                            />
                            {skin.label[language]}
                          </span>
                          {!unlocked ? (
                            <Lock className="w-3.5 h-3.5 text-amber-300" />
                          ) : selected ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-300" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Nire Etxea Room Theme */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  {ui.homeThemeTitle}
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(Object.values(HOME_THEME_CATALOG) as (typeof HOME_THEME_CATALOG)[HomeThemeId][]).map(
                    (theme) => {
                      const selected = narrative.homeTheme === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => onUpdateHomeTheme(theme.id)}
                          className={`p-3 rounded-xl border text-left transition-colors ${
                            selected
                              ? 'bg-emerald-500/15 border-emerald-400 text-white'
                              : 'bg-[#0e1821] border-white/10 text-slate-200 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <span
                              className="w-4 h-4 rounded-md border border-white/25"
                              style={{ backgroundColor: theme.rugColor }}
                            />
                            <span
                              className="w-4 h-4 rounded-md border border-white/25"
                              style={{ backgroundColor: theme.sofaColor }}
                            />
                          </div>
                          <div className="text-xs font-semibold">
                            {getLocalizedHomeThemeName(theme.id, language)}
                          </div>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== IKASIGUNE DENDA (SHOP TAB) ==================== */}
          {activeTab === 'shop' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-white">IkasiGune Denda</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {language === 'eu'
                      ? 'Desblokeatu jantziak, 3D hegoak eta patineteak zure altxor, misio eta txanponekin.'
                      : language === 'en'
                        ? 'Unlock outfits, 3D wings, hats, and hoverboards with your coins, treasures & missions.'
                        : 'Desbloquea trajes, alas 3D, sombreros y patinetes con tus monedas, tesoros y misiones.'}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <div className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-300 flex items-center gap-1.5 font-mono-num">
                    <Coins className="w-4 h-4" />
                    {coins}
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-mono-num">
                    {language === 'eu'
                      ? `${totalTreasures} altxor`
                      : language === 'en'
                        ? `${totalTreasures} treasures`
                        : `${totalTreasures} tesoros`}
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-300 font-mono-num">
                    {completedQuestsCount}/{allQuests.length}
                  </div>
                </div>
              </div>

              {/* Category Filter */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', es: 'Todo', eu: 'Guztia', en: 'All' },
                    { id: 'home', es: 'Nire Etxea 3D', eu: 'Nire Etxea 3D', en: 'Nire Etxea 3D' },
                    { id: 'outfit', es: 'Trajes', eu: 'Jantziak', en: 'Outfits' },
                    { id: 'hat', es: 'Sombreros', eu: 'Txapelak', en: 'Hats' },
                    { id: 'backpack', es: 'Mochilas y Alas 3D', eu: 'Motxilak eta Hegoak', en: '3D Packs & Wings' },
                    { id: 'hoverboard', es: 'Patinetes', eu: 'Patineteak', en: 'Hoverboards' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setShopCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      shopCategory === cat.id
                        ? 'bg-[#2ea873] border-[#2ea873] text-slate-950'
                        : 'bg-[#0e1821] border-white/10 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {cat[language]}
                  </button>
                ))}
              </div>

              {/* Shop Item Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SHOP_CATALOG.filter(
                  (item) => shopCategory === 'all' || item.category === shopCategory
                ).map((item) => {
                  const owned = ownedShopIds.includes(item.id);
                  const isHomeDecor = item.category === 'home';
                  const equipped =
                    !isHomeDecor &&
                    (!item.applyPatch.jacketColor ||
                      narrative.avatar.jacketColor === item.applyPatch.jacketColor) &&
                    (!item.applyPatch.hat || narrative.avatar.hat === item.applyPatch.hat) &&
                    (!item.applyPatch.backpack ||
                      narrative.avatar.backpack === item.applyPatch.backpack) &&
                    (!item.applyPatch.hoverboardSkin ||
                      narrative.avatar.hoverboardSkin === item.applyPatch.hoverboardSkin);

                  const missingTreasures =
                    item.requiredTreasures !== undefined &&
                    totalTreasures < item.requiredTreasures;
                  const missingQuests =
                    item.requiredQuests !== undefined &&
                    completedQuestsCount < item.requiredQuests;
                  const meetsGates = !missingTreasures && !missingQuests;
                  const canAfford = coins >= item.price;

                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                        owned
                          ? 'bg-[#0e1c24] border-emerald-400/35'
                          : 'bg-[#0e1821] border-white/10'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
                            <span
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: item.accentColor }}
                            />
                            {item.name[language]}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold font-mono-num text-amber-300">
                            <Coins className="w-3.5 h-3.5" />
                            {item.price}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {item.description[language]}
                        </p>
                        {(item.requiredTreasures || item.requiredQuests) && (
                          <div className="text-[11px] font-medium text-sky-300/90">
                            {item.requiredTreasures
                              ? language === 'eu'
                                ? `Beharrezkoa: ${item.requiredTreasures} altxor (${totalTreasures}/${item.requiredTreasures})`
                                : language === 'en'
                                  ? `Requires ${item.requiredTreasures} treasures (${totalTreasures}/${item.requiredTreasures})`
                                  : `Requiere ${item.requiredTreasures} tesoros (${totalTreasures}/${item.requiredTreasures})`
                              : language === 'eu'
                                ? `Beharrezkoa: ${item.requiredQuests} misio osatuta`
                                : language === 'en'
                                  ? `Requires ${item.requiredQuests} completed quest(s)`
                                  : `Requiere ${item.requiredQuests} misión completada`}
                          </div>
                        )}
                      </div>

                      <div className="pt-1">
                        {owned ? (
                          isHomeDecor ? (
                            <button
                              type="button"
                              onClick={() => onFastTravel('nire_etxea', true)}
                              className="w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {language === 'eu'
                                ? 'Nire Etxean jarrita · Ikusi'
                                : language === 'en'
                                  ? 'Placed in Nire Etxea · Visit'
                                  : 'Colocado en Nire Etxea · Ver'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onUpdateAvatar(item.applyPatch)}
                              className={`w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                                equipped
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                                  : 'bg-white/10 hover:bg-white/15 text-white'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {equipped
                                ? language === 'eu'
                                  ? 'Jantzita'
                                  : language === 'en'
                                    ? 'Equipped'
                                    : 'Equipado'
                                : language === 'eu'
                                  ? 'Jantzi'
                                  : language === 'en'
                                    ? 'Equip'
                                    : 'Equipar'}
                            </button>
                          )
                        ) : (
                          <button
                            type="button"
                            disabled={!meetsGates || !canAfford}
                            onClick={() => onBuyShopItem(item.id)}
                            className={`w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                              meetsGates && canAfford
                                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                                : 'bg-white/5 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {!meetsGates && <Lock className="w-3.5 h-3.5" />}
                            {!meetsGates
                              ? language === 'eu'
                                ? 'Blokeatuta'
                                : language === 'en'
                                  ? 'Locked'
                                  : 'Bloqueado'
                              : canAfford
                                ? language === 'eu'
                                  ? `Erosi (${item.price})`
                                  : language === 'en'
                                    ? `Buy (${item.price})`
                                    : `Comprar (${item.price})`
                                : language === 'eu'
                                  ? `${item.price} txanpon behar`
                                  : language === 'en'
                                    ? `Need ${item.price} coins`
                                    : `Faltan monedas (${item.price})`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== FAST TRAVEL TAB ==================== */}
          {activeTab === 'travel' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-white">{ui.menuTitleMap}</h2>
                <p className="text-sm text-slate-400 mt-0.5">{ui.menuSubtitleMap}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ALL_DISTRICTS.map((district) => {
                  const dCopy = getDistrictCopy(district.id, language);
                  return (
                    <div
                      key={district.id}
                      className="p-4 rounded-xl border border-white/10 bg-[#0e1821] flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="text-xs font-medium" style={{ color: district.accentColor }}>
                          {dCopy.subtitle}
                        </div>
                        <h3 className="text-base font-bold text-white mt-0.5">{dCopy.name}</h3>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          {dCopy.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onFastTravel(district.id, false)}
                          className="flex-1 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors"
                        >
                          {district.hasInterior && district.interiorSceneId !== 'etxea'
                            ? portalActionText.goPortal
                            : portalActionText.goExterior}
                        </button>
                        {district.hasInterior && (
                          <button
                            type="button"
                            onClick={() => onFastTravel(district.id, true)}
                            className="flex-1 px-3 py-2 rounded-lg text-xs font-semibold text-slate-950 transition-colors"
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
          )}

          {/* ==================== PAUSE & SETTINGS TAB ==================== */}
          {activeTab === 'settings' && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-white">{ui.menuTitleSettings}</h2>
                <p className="text-sm text-slate-400 mt-0.5">{ui.menuSubtitleSettings}</p>
              </div>

              {/* PROMINENT LANGUAGE SELECTOR (ES / EU / EN) */}
              <div className="p-4 rounded-xl border border-emerald-400/35 bg-[#0e1821] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <label className="text-sm font-bold text-white flex items-center gap-2">
                      <Globe className="w-4 h-4 text-emerald-400" />
                      {ui.languageTitle}
                    </label>
                    <p className="text-xs text-slate-400 mt-0.5">{ui.languageDesc}</p>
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
                        className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-colors flex items-center justify-center gap-2 ${
                          active
                            ? 'bg-emerald-400 border-emerald-300 text-slate-950'
                            : 'bg-[#131f2a] border-white/10 text-slate-200 hover:border-white/30'
                        }`}
                      >
                        <span className="font-mono-num opacity-80">{meta.code}</span>
                        <span>{meta.nativeName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-white flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-300" />
                  {ui.skyTitle}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {skyPresets.map(([preset, label]) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onUpdatePreferences({ skyPreset: preset })}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                        preferences.skyPreset === preset
                          ? 'bg-amber-400 border-amber-400 text-slate-950'
                          : 'bg-[#0e1821] border-white/10 text-slate-200 hover:border-white/25'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-white block">{ui.graphicsTitle}</label>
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
                        className={`px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                          preferences.graphicsQuality === q
                            ? 'bg-[#2ea873] border-[#2ea873] text-slate-950'
                            : 'bg-[#0e1821] border-white/10 text-slate-200 hover:border-white/25'
                        }`}
                      >
                        {labels[q]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-white/10 bg-[#0e1821] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">{ui.soundEffects}</span>
                  <button
                    type="button"
                    onClick={() => onUpdatePreferences({ soundEnabled: !preferences.soundEnabled })}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
                  >
                    {preferences.soundEnabled ? (
                      <>
                        <Volume2 className="w-4 h-4 text-emerald-400" />{' '}
                        {language === 'eu' ? 'BAI' : language === 'es' ? 'SÍ' : 'ON'}
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-4 h-4 text-slate-400" />{' '}
                        {language === 'eu' ? 'EZ' : language === 'es' ? 'NO' : 'OFF'}
                      </>
                    )}
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <button type="button" className="text-sm font-bold rounded-lg bg-white/10 py-2 px-3 text-white" aria-pressed={!!preferences.musicEnabled} onClick={()=>onUpdatePreferences({musicEnabled:!preferences.musicEnabled,soundEnabled:true})}>
                    ♫ {language === 'es' ? 'Música' : language === 'eu' ? 'Musika' : 'Music'} ·{' '}
                    {preferences.musicEnabled
                      ? language === 'eu' ? 'BAI' : language === 'es' ? 'SÍ' : 'ON'
                      : language === 'eu' ? 'EZ' : language === 'es' ? 'NO' : 'OFF'}
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400 w-20">{ui.volume}</span>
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
                  <span className="text-xs font-mono-num text-slate-300 w-10 text-right">
                    {Math.round(preferences.masterVolume * 100)}%
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-white/10 bg-[#0e1821] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-white">{ui.controlsTitle}</div>
                    <div className="text-xs text-slate-400">{ui.controlsMove}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePreferences({ showTouchControls: !preferences.showTouchControls })
                    }
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      preferences.showTouchControls
                        ? 'bg-[#2ea873] text-slate-950'
                        : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {language === 'eu' ? 'Ukipen' : language === 'es' ? 'Táctil' : 'Touch'}:{' '}
                    {preferences.showTouchControls
                      ? language === 'eu' ? 'BAI' : language === 'es' ? 'SÍ' : 'ON'
                      : language === 'eu' ? 'EZ' : language === 'es' ? 'NO' : 'OFF'}
                  </button>
                </div>

                <div className="text-xs text-slate-400 pt-2 border-t border-white/10 leading-relaxed">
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
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  {ui.safeRespawnBtn}
                </button>

                {!confirmingReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(true)}
                    className="px-4 py-2.5 rounded-lg border border-red-400/35 text-xs font-semibold text-red-300 hover:bg-red-500/15 transition-colors"
                  >
                    {ui.resetProgressBtn}
                  </button>
                ) : (
                  <div
                    role="alertdialog"
                    aria-label={ui.resetProgressBtn}
                    className="w-full p-3.5 rounded-xl border border-red-400/45 bg-red-950/50 flex flex-wrap items-center justify-between gap-3"
                  >
                    <span className="text-xs font-semibold text-red-100">{ui.resetConfirmText}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmingReset(false)}
                        className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
                      >
                        {ui.resetCancel}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmingReset(false);
                          onResetProgress();
                        }}
                        className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-bold text-white transition-colors"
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

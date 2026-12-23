import { FormatOptions } from './DesignTools';
import { resizeProject } from '../engine/pages';
import { studioCopy } from '../i18n/studio';
import { scenes, sceneUrl, type Scene } from '../templates/illustrations';
import { useEffect, useState, useRef } from 'react';
import {
  Brush,
  Frame,
  Image as ImageIcon,
  LayoutGrid,
  Mic,
  Music,
  Palette,
  Play,
  Search,
  Sparkles,
  Square,
  Star,
  Type,
  Upload,
  UserRound,
  Wand2,
  X,
  Heart,
  Pipette,
  PaintBucket,
  MousePointer2,
  Hand,
  Trees,
  Snowflake,
  Gift,
  Scissors,
  Volume2,
  Square as StopIcon,
} from 'lucide-react';
import type {
  ActiveCanvasMode,
  AnimationType,
  DrawToolType,
  EditorToolTab,
  Language,
  MagicBrushType,
  PhotoMaskType,
  ProjectDocument,
  SceneChoreographyId,
  ShapeKind,
  TextItem,
} from '../types/document';
import { createDefaultAnimation } from '../types/document';
import {
  CARD_FONTS,
  CHRISTMAS_PALETTES,
  FONT_CATEGORIES,
  FONT_PAIRINGS,
  PRESET_GREETINGS,
  TRANSLATIONS,
  type FontCategory,
} from '../i18n/translations';
import {
  CHARACTER_STYLE_GROUPS,
  SVG_ASSET_MANIFEST,
  buildAssetDataUrl,
  type CharacterArtStyle,
  type SvgAssetManifestEntry,
} from '../assets/svgLibrary';
import { AssetPreviewImg } from './AssetPreviewImg';
import {
  TEMPLATES_CATALOG,
  TEMPLATE_CATEGORIES,
  type TemplateCategory,
  type TemplateDefinition,
} from '../templates/templatesCatalog';
import { HOLIDAY_MELODIES, audioEngine } from '../audio/audioEngine';
import type { QuickMagicAction } from '../engine/magicComposer';
import type { BrushSettings } from './CanvasStage';
import { TemplateThumb } from './TemplateThumb';
import { saveBinaryBlob } from '../storage/projectDb';

interface LeftToolPanelProps {
  lang: Language;
  doc: ProjectDocument;
  activeTab: EditorToolTab;
  drawerOpen: boolean;
  onSelectTab: (tab: EditorToolTab) => void;
  onToggleDrawer: () => void;
  activeMode: ActiveCanvasMode;
  onChangeMode: (m: ActiveCanvasMode) => void;
  brush: BrushSettings;
  onChangeBrush: (patch: Partial<BrushSettings>) => void;
  selectedIds: string[];
  onApplyTemplate: (tpl: TemplateDefinition, action: 'insert' | 'replace' | 'file') => void;
  onUpdateDocument: (updater: (prev: ProjectDocument) => ProjectDocument) => void;
  onAddSvgAsset: (entry: SvgAssetManifestEntry) => void;
  onAddText: (preset?: Partial<TextItem>) => void;
  onAddPhoto: (file: File, mask: PhotoMaskType, replaceId?: string) => void;
  onAddCollage: (cols: number) => void;
  onLaunchWorkshop: (w: 'tree' | 'snowman' | 'snowglobe' | 'surprise' | 'crafts') => void;
  onQuickMagic: (action: QuickMagicAction) => void;
  onApplyChoreography?: (preset: SceneChoreographyId) => void;
  elemCategoryPreset?:
    | 'all'
    | 'accessories'
    | 'trees'
    | 'ornaments'
    | 'lights'
    | 'gifts'
    | 'scenes'
    | 'sweets'
    | 'crafts';
  favorites: string[];
  onToggleFavorite: (assetId: string) => void;
}

const DRAW_TOOLS: Array<{ id: DrawToolType; label: string }> = [
  { id: 'pencil', label: 'Lápiz' },
  { id: 'marker', label: 'Rotulador' },
  { id: 'crayon', label: 'Cera' },
  { id: 'watercolor', label: 'Acuarela' },
  { id: 'airbrush', label: 'Aerógrafo' },
  { id: 'chalk', label: 'Tiza' },
  { id: 'calligraphy', label: 'Caligrafía' },
  { id: 'eraser', label: 'Goma' },
];

const SHAPE_KINDS: Array<{ id: ShapeKind; label: string }> = [
  { id: 'rect', label: 'Rectángulo' },
  { id: 'circle', label: 'Círculo' },
  { id: 'star', label: 'Estrella' },
  { id: 'polygon', label: 'Polígono' },
  { id: 'heart', label: 'Corazón' },
  { id: 'line', label: 'Línea' },
  { id: 'curve', label: 'Curva' },
  { id: 'banner', label: 'Cinta' },
];

const MAGIC_BRUSHES: Array<{ id: MagicBrushType; label: string; desc: string }> = [
  { id: 'garland', label: 'Guirnaldas luminosas', desc: 'Cable curvo + bombillas animadas' },
  { id: 'snow', label: 'Nieve acumulada', desc: 'Relieve blanco suave' },
  { id: 'glitter', label: 'Purpurina', desc: 'Destellos brillantes' },
  { id: 'stars', label: 'Estrellas', desc: 'Estelas doradas' },
  { id: 'snowflakes', label: 'Copos de nieve', desc: 'Cristales variados' },
  { id: 'tinsel', label: 'Espumillón', desc: 'Guirnalda metálica' },
  { id: 'ice', label: 'Hielo', desc: 'Carámbanos cristalinos' },
  { id: 'gold', label: 'Oro metálico', desc: 'Trazo dorado brillante' },
  { id: 'neon', label: 'Luces de neón', desc: 'Halos luminosos' },
  { id: 'footprints', label: 'Huellas', desc: 'Pisadas en la nieve' },
  { id: 'pineForest', label: 'Bosques de abetos', desc: 'Pinos nevados' },
  { id: 'gifts', label: 'Regalos', desc: 'Cajitas con lazo' },
  { id: 'candies', label: 'Caramelos', desc: 'Dulces de menta' },
  { id: 'constellations', label: 'Constelaciones', desc: 'Estrellas conectadas' },
  { id: 'magicDust', label: 'Polvo mágico', desc: 'Partículas flotantes' },
];

const ANIMATION_OPTIONS: Array<{ id: AnimationType; label: string }> = [
  { id: 'none', label: 'Sin animación' },
  { id: 'popIn', label: 'Entrada elástica' },
  { id: 'fadeIn', label: 'Aparecer' },
  { id: 'fadeOut', label: 'Desaparecer' },
  { id: 'float', label: 'Flotar' },
  { id: 'snowfallDrift', label: 'Brisa invernal' },
  { id: 'heartbeat', label: 'Latido mágico' },
  { id: 'sparkleTwinkle', label: 'Destello estelar' },
  { id: 'sleighFly', label: 'Vuelo en arco' },
  { id: 'spin', label: 'Girar' },
  { id: 'bounce', label: 'Saltar' },
  { id: 'swing', label: 'Balancearse' },
  { id: 'pulse', label: 'Pulso suave' },
  { id: 'blink', label: 'Parpadear' },
  { id: 'glow', label: 'Brillar' },
  { id: 'slide', label: 'Desplazarse' },
  { id: 'shake', label: 'Vibrar' },
  { id: 'scale', label: 'Cambiar de escala' },
  { id: 'typewriter', label: 'Escribirse' },
  { id: 'followPath', label: 'Seguir ruta' },
];

export function LeftToolPanel({
  lang,
  doc,
  activeTab,
  drawerOpen,
  onSelectTab,
  onToggleDrawer,
  activeMode,
  onChangeMode,
  brush,
  onChangeBrush,
  selectedIds,
  onApplyTemplate,
  onUpdateDocument,
  onAddSvgAsset,
  onAddText,
  onAddPhoto,
  onAddCollage,
  onLaunchWorkshop,
  onQuickMagic,
  onApplyChoreography,
  elemCategoryPreset,
  favorites,
  onToggleFavorite,
}: LeftToolPanelProps) {
  const t = TRANSLATIONS[lang];
  const [tplCategory, setTplCategory] = useState<'all' | TemplateCategory>('all');
  const l = studioCopy[lang];
  const [templateAction, setTemplateAction] = useState<'insert' | 'replace' | 'file'>('insert');
  const [tplQuery, setTplQuery] = useState('');
  const [fontCategory, setFontCategory] = useState<'all' | FontCategory>('all');
  const [charStyleFilter, setCharStyleFilter] = useState<'all' | CharacterArtStyle>('all');
  const [elemCategoryFilter, setElemCategoryFilter] = useState<
    'all' | 'accessories' | 'trees' | 'ornaments' | 'lights' | 'gifts' | 'scenes' | 'sweets' | 'crafts'
  >('all');

  useEffect(() => {
    if (elemCategoryPreset) {
      setElemCategoryFilter(elemCategoryPreset);
    }
  }, [elemCategoryPreset]);
  const [assetQuery, setAssetQuery] = useState('');
  const [favOnly, setFavOnly] = useState(false);
  const [photoMask, setPhotoMask] = useState<PhotoMaskType>('bauble');
  const [recording, setRecording] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const replaceId = useRef<string | undefined>(undefined);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const railTabs: Array<{ id: EditorToolTab; label: string; icon: typeof LayoutGrid }> = [
    { id: 'templates', label: t.tabTemplates, icon: LayoutGrid },
    { id: 'backgrounds', label: t.tabBackgrounds, icon: Palette },
    { id: 'draw', label: t.tabDraw, icon: Brush },
    { id: 'magic', label: t.tabMagic, icon: Wand2 },
    { id: 'elements', label: t.tabElements, icon: Star },
    { id: 'characters', label: t.tabCharacters, icon: UserRound },
    { id: 'photos', label: t.tabPhotos, icon: ImageIcon },
    { id: 'text', label: t.tabText, icon: Type },
    { id: 'frames', label: t.tabFrames, icon: Frame },
    { id: 'animate', label: t.tabAnimate, icon: Play },
    { id: 'effects', label: t.tabEffects, icon: Sparkles },
    { id: 'music', label: t.tabMusic, icon: Music },
  ];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onAddPhoto(file, photoMask, replaceId.current);
    e.target.value = '';
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const key = await saveBinaryBlob(file, file.name);
    onUpdateDocument((prev) => ({
      ...prev,
      audio: {
        ...prev.audio,
        presetId: null,
        customAudioKey: key,
        customAudioName: file.name,
      },
    }));
    e.target.value = '';
  };

  const handleToggleVoiceRecord = async () => {
    setRecordError(null);
    if (!recording) {
      try {
        await audioEngine.startVoiceRecording();
        setRecording(true);
      } catch (err) {
        setRecordError(err instanceof Error ? err.message : 'No se pudo acceder al micrófono.');
      }
    } else {
      try {
        const blob = await audioEngine.stopVoiceRecording();
        const key = await saveBinaryBlob(blob, 'mensaje-de-voz.webm');
        onUpdateDocument((prev) => ({
          ...prev,
          audio: { ...prev.audio, voiceKey: key },
        }));
      } catch (err) {
        setRecordError(err instanceof Error ? err.message : 'Error al guardar la grabación.');
      } finally {
        setRecording(false);
      }
    }
  };

  const selectedItem = doc.items.find((i) => i.id === selectedIds[0]);

  const matchesElemGroup = (entry: SvgAssetManifestEntry) => {
    if (elemCategoryFilter === 'all') return true;
    if (elemCategoryFilter === 'accessories') return entry.category === 'accessories';
    if (elemCategoryFilter === 'trees') return entry.category === 'trees';
    if (elemCategoryFilter === 'ornaments') {
      return ['ornaments', 'stars', 'snowflakes', 'bows', 'bells'].includes(entry.category);
    }
    if (elemCategoryFilter === 'lights') {
      return entry.category === 'garlands' || entry.category === 'candles';
    }
    if (elemCategoryFilter === 'gifts') {
      return entry.category === 'gifts' || entry.category === 'sleighs';
    }
    if (elemCategoryFilter === 'scenes') {
      return ['basque', 'houses', 'landscapes', 'nativity'].includes(entry.category);
    }
    if (elemCategoryFilter === 'sweets') return entry.category === 'sweets';
    if (elemCategoryFilter === 'crafts') {
      return ['frames', 'elegant', 'stamps', 'crafts'].includes(entry.category);
    }
    return true;
  };

  const filteredAssets = SVG_ASSET_MANIFEST.filter((a) => {
    const isCharTab = activeTab === 'characters';
    if (isCharTab) {
      if (!a.isCharacter) return false;
      if (charStyleFilter !== 'all' && a.artStyle !== charStyleFilter) return false;
    } else if (activeTab === 'elements') {
      if (a.isCharacter) return false;
      if (!matchesElemGroup(a)) return false;
    }
    if (favOnly && !favorites.includes(a.id)) return false;
    if (assetQuery.trim()) {
      const q = assetQuery.toLowerCase();
      return (
        a.name.toLowerCase().includes(q) ||
        a.nameEu.toLowerCase().includes(q) ||
        a.nameEn.toLowerCase().includes(q) ||
        a.tags.some((tg) => tg.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const renderAssetCard = (entry: SvgAssetManifestEntry) => {
    const isFav = favorites.includes(entry.id);
    const label = lang === 'eu' ? entry.nameEu : lang === 'en' ? entry.nameEn : entry.name;
    const styleMeta = entry.artStyle
      ? CHARACTER_STYLE_GROUPS.find((g) => g.id === entry.artStyle)
      : undefined;
    const isDarkTile = styleMeta ? styleMeta.tileTextLight : Boolean(entry.darkPreview);
    const tileBg = styleMeta
      ? styleMeta.tileBg
      : entry.darkPreview
      ? '#102633'
      : 'var(--bg-panel-elevated)';
    const tileBorder = styleMeta
      ? styleMeta.tileBorder
      : entry.darkPreview
      ? 'rgba(223,192,117,0.34)'
      : 'var(--border-subtle)';

    return (
      <div
        key={entry.id}
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData('application/x-gabon-asset', entry.id);
          e.dataTransfer.effectAllowed = 'copy';
        }}
        className="relative group rounded-xl border overflow-hidden flex flex-col transition-all hover:-translate-y-0.5 hover:border-[#C9A24D] cursor-grab active:cursor-grabbing shadow-xs"
        style={{
          backgroundColor: tileBg,
          borderColor: tileBorder,
        }}
      >
        <button
          type="button"
          onClick={() => onAddSvgAsset(entry)}
          className="p-2.5 flex flex-col items-center justify-center gap-1.5 hover:bg-black/5 transition-colors"
        >
          <div className="w-24 h-24 flex items-center justify-center">
            <AssetPreviewImg
              asset={entry}
              alt={label}
              className="w-full h-full object-contain group-hover:scale-105 transition-transform drop-shadow-[0_6px_12px_rgba(0,0,0,0.28)]"
            />
          </div>
          <span
            className={`text-[11px] font-semibold text-center leading-tight line-clamp-2 ${
              isDarkTile ? 'text-[#FAF7F0]' : 'text-[#182922]'
            }`}
          >
            {label}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onToggleFavorite(entry.id)}
          aria-label={`Favorito ${label}`}
          className={`absolute top-1.5 right-1.5 p-1 rounded-md transition-opacity ${
            isFav
              ? 'text-[#E14A58] opacity-100'
              : isDarkTile
              ? 'text-white/60 opacity-70 hover:opacity-100'
              : 'text-[#182922]/55 opacity-60 hover:opacity-100'
          }`}
        >
          <Heart className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
        </button>
      </div>
    );
  };

  const filteredTemplates = TEMPLATES_CATALOG.filter((tpl) => {
    if (tplCategory !== 'all' && tpl.category !== tplCategory) return false;
    if (tplQuery.trim()) {
      const q = tplQuery.trim().toLowerCase();
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.nameEu.toLowerCase().includes(q) ||
        tpl.nameEn.toLowerCase().includes(q) ||
        tpl.categoryLabel.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <aside className="flex md:h-full shrink-0 z-30 lg:z-10">
      {/* Far-Left Compact Icon Rail (Tablet & Desktop) */}
      <nav
        aria-label="Herramientas del editor"
        className="hidden md:flex w-[78px] flex-col items-center py-2 gap-1 overflow-y-auto border-r shrink-0"
        style={{ backgroundColor: 'var(--bg-rail)', borderColor: 'var(--border-subtle)' }}
      >
        {railTabs.map((tab) => {
          const Icon = tab.icon;
          const active = drawerOpen && activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`w-[68px] py-2 px-1 rounded-lg flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
                active
                  ? 'bg-[#DFC075] text-[#0E2F24] font-semibold'
                  : 'text-[#D6E0DC] hover:bg-white/10'
              }`}
              aria-pressed={active}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate w-full text-center leading-none">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Collapsible Contextual Tool Drawer: Mobile Bottom Sheet | Tablet Overlay | Desktop Docked */}
      {drawerOpen && (
        <div
          className="fixed inset-x-0 bottom-[56px] max-h-[62vh] rounded-t-2xl border-t shadow-2xl z-30 md:inset-auto md:top-[52px] md:bottom-0 md:left-[78px] md:w-[288px] md:max-h-none md:rounded-none md:border-t-0 md:border-r lg:static lg:h-full lg:w-[288px] lg:shadow-none flex flex-col overflow-hidden"
          style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-subtle)' }}
          data-testid="left-tool-drawer"
        >
          {/* Mobile sheet drag handle */}
          <div className="md:hidden flex justify-center pt-2 pb-0.5 shrink-0">
            <span className="w-10 h-1 rounded-full bg-black/20" />
          </div>

          {/* Drawer Header */}
          <div
            className="flex items-center justify-between px-4 py-2.5 md:py-3 border-b shrink-0"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <h2 className="text-sm font-semibold">
              {railTabs.find((rt) => rt.id === activeTab)?.label}
            </h2>
            <button
              type="button"
              onClick={onToggleDrawer}
              aria-label="Ocultar panel de herramientas"
              className="p-1.5 rounded-md hover:bg-black/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile compact tool category strip so all 12 tools remain reachable */}
          <div
            className="md:hidden flex items-center gap-1.5 px-3 py-2 border-b overflow-x-auto shrink-0"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {railTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold shrink-0 transition-colors ${
                    active
                      ? 'bg-[#0E2F24] text-[#FAF7F0]'
                      : 'bg-black/5 text-current hover:bg-black/10'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
            {/* 1. TEMPLATES */}
            {activeTab === 'templates' && (
              <>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    type="text"
                    value={tplQuery}
                    onChange={(e) => setTplQuery(e.target.value)}
                    placeholder={l.search}
                    aria-label={l.search}
                    className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg border bg-transparent"
                    style={{ borderColor: 'var(--border-strong)' }}
                  />
                </div>
                <div className="template-options">
                  <select aria-label={t.tabTemplates} value={tplCategory} onChange={e => setTplCategory(e.target.value as TemplateCategory | 'all')}>
                    <option value="all">{t.allCategories} ({TEMPLATES_CATALOG.length})</option>
                    {TEMPLATE_CATEGORIES.map(c => <option value={c.id} key={c.id}>{c[lang]}</option>)}
                  </select>
                  <select aria-label={l.pages} value={templateAction} onChange={e => setTemplateAction(e.target.value as typeof templateAction)}>
                    <option value="insert">{l.insert}</option><option value="replace">{l.replace}</option>
                    <option value="file">{l.file}</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {filteredTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => onApplyTemplate(tpl, templateAction)}
                      className="group flex flex-col rounded-lg overflow-hidden border text-left hover:border-[#C9A24D] transition-colors"
                      style={{
                        backgroundColor: 'var(--bg-panel-elevated)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-[#0E2F24]">
                        <TemplateThumb template={tpl} lang={lang} />
                      </div>
                      <span className="px-2 py-1.5 text-[11px] font-medium truncate w-full">
                        {lang === 'eu' ? tpl.nameEu : lang === 'en' ? tpl.nameEn : tpl.name}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* 2. BACKGROUNDS */}
            {activeTab === 'backgrounds' && (
              <>
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold">{l.format}</h3>
                  <FormatOptions lang={lang} width={doc.width} height={doc.height}
                    onPick={(w,h) => onUpdateDocument(prev => resizeProject(prev, w, h))} />
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold">{lang === 'eu' ? 'Ilustrazioak' : lang === 'en' ? 'Illustrations' : 'Ilustraciones'}</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.keys(scenes) as Scene[]).map(scene => (
                      <button key={scene} type="button" aria-pressed={doc.background.scene === scene}
                        className="overflow-hidden rounded-lg aria-pressed:ring-2 ring-amber-500"
                        onClick={() => onUpdateDocument(prev => ({ ...prev, background: {
                          ...prev.background, scene: prev.background.scene === scene ? undefined : scene,
                        } }))}>
                        <img src={sceneUrl(scene)} alt={scenes[scene][lang]} loading="lazy" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold block">Tipo de fondo</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'solid', label: 'Sólido' },
                        { id: 'gradient', label: 'Degradado' },
                        { id: 'radial', label: 'Radial' },
                        { id: 'paper', label: 'Papel' },
                        { id: 'craft', label: 'Artesanal' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          onUpdateDocument((prev) => ({
                            ...prev,
                            background: { ...prev.background, scene: undefined, kind: item.id },
                          }))
                        }
                        className={`px-2 py-1.5 rounded-lg text-xs border ${
                          !doc.background.scene && doc.background.kind === item.id
                            ? 'border-[#C9A24D] bg-[#C9A24D]/15 font-semibold'
                            : 'border-transparent bg-black/5'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="text-xs space-y-1">
                    <span className="block font-medium">Color 1</span>
                    <input
                      type="color"
                      value={doc.background.color}
                      onChange={(e) =>
                        onUpdateDocument((prev) => ({
                          ...prev,
                          background: { ...prev.background, scene: undefined, color: e.target.value },
                        }))
                      }
                      className="w-full h-9 rounded-lg cursor-pointer border"
                    />
                  </label>
                  <label className="text-xs space-y-1">
                    <span className="block font-medium">Color 2</span>
                    <input
                      type="color"
                      value={doc.background.color2}
                      onChange={(e) =>
                        onUpdateDocument((prev) => ({
                          ...prev,
                          background: { ...prev.background, scene: undefined, color2: e.target.value },
                        }))
                      }
                      className="w-full h-9 rounded-lg cursor-pointer border"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold block">Textura de papel y ambiente</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'none', label: 'Ninguna' },
                        { id: 'paper', label: 'Papel' },
                        { id: 'linen', label: 'Lino' },
                        { id: 'felt', label: 'Fieltro' },
                        { id: 'wood', label: 'Madera' },
                        { id: 'stars', label: 'Estrellas' },
                        { id: 'nordic', label: 'Nórdico' },
                      ] as const
                    ).map((tex) => (
                      <button
                        key={tex.id}
                        type="button"
                        onClick={() =>
                          onUpdateDocument((prev) => ({
                            ...prev,
                            background: {
                              ...prev.background,
                              scene: undefined, texture: tex.id,
                              textureOpacity: tex.id === 'none' ? 0 : 0.4,
                            },
                          }))
                        }
                        className={`px-2 py-1.5 rounded-lg text-xs border ${
                          doc.background.texture === tex.id
                            ? 'border-[#C9A24D] bg-[#C9A24D]/15 font-semibold'
                            : 'border-transparent bg-black/5'
                        }`}
                      >
                        {tex.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold block">Fondos navideños curados</label>
                    <span className="text-[10px] font-mono-tabular opacity-65">16</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { name: 'Abeto profundo', kind: 'gradient' as const, c1: '#0E2F24', c2: '#1C523E', angle: 135, tex: 'paper' as const, op: 0.3, light: false },
                      { name: 'Azul noche', kind: 'gradient' as const, c1: '#0D1B2A', c2: '#1D3754', angle: 160, tex: 'stars' as const, op: 0.55, light: false },
                      { name: 'Noche de Belén', kind: 'gradient' as const, c1: '#0B1633', c2: '#3B2848', angle: 170, tex: 'stars' as const, op: 0.65, light: false },
                      { name: 'Aurora polar', kind: 'gradient' as const, c1: '#0A2239', c2: '#146C65', angle: 145, tex: 'stars' as const, op: 0.55, light: false },
                      { name: 'Rojo cereza', kind: 'gradient' as const, c1: '#A81C2C', c2: '#6B101B', angle: 135, tex: 'linen' as const, op: 0.35, light: false },
                      { name: 'Burdeos gala', kind: 'radial' as const, c1: '#7D172B', c2: '#3B0A16', angle: 135, tex: 'linen' as const, op: 0.3, light: false },
                      { name: 'Obsidiana lujo', kind: 'radial' as const, c1: '#232A36', c2: '#0F131A', angle: 135, tex: 'stars' as const, op: 0.45, light: false },
                      { name: 'Bosque nórdico', kind: 'gradient' as const, c1: '#1C3F35', c2: '#2D5E4F', angle: 150, tex: 'nordic' as const, op: 0.32, light: false },
                      { name: 'Nieve ártica', kind: 'gradient' as const, c1: '#E6F4FA', c2: '#C5E3F2', angle: 165, tex: 'stars' as const, op: 0.25, light: true },
                      { name: 'Cielo infantil', kind: 'gradient' as const, c1: '#A8DCFA', c2: '#E4F4FF', angle: 180, tex: 'paper' as const, op: 0.22, light: true },
                      { name: 'Menta caramelo', kind: 'gradient' as const, c1: '#DDF6EA', c2: '#FDE8EC', angle: 135, tex: 'paper' as const, op: 0.25, light: true },
                      { name: 'Atardecer dorado', kind: 'gradient' as const, c1: '#F7D89C', c2: '#D9864B', angle: 155, tex: 'paper' as const, op: 0.28, light: true },
                      { name: 'Papel cálido', kind: 'paper' as const, c1: '#FAF5EB', c2: '#ECE2CF', angle: 135, tex: 'paper' as const, op: 0.4, light: true },
                      { name: 'Pergamino vintage', kind: 'paper' as const, c1: '#EFE0C2', c2: '#D6BE93', angle: 145, tex: 'linen' as const, op: 0.42, light: true },
                      { name: 'Madera taller', kind: 'craft' as const, c1: '#D8BE96', c2: '#BA9868', angle: 135, tex: 'wood' as const, op: 0.45, light: true },
                      { name: 'Fieltro navideño', kind: 'craft' as const, c1: '#224C3C', c2: '#163428', angle: 135, tex: 'felt' as const, op: 0.5, light: false },
                    ].map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          onUpdateDocument((prev) => ({
                            ...prev,
                            background: {
                              ...prev.background,
                              scene: undefined, kind: preset.kind,
                              color: preset.c1,
                              color2: preset.c2,
                              angle: preset.angle,
                              texture: preset.tex,
                              textureOpacity: preset.op,
                            },
                          }))
                        }
                        className="h-14 rounded-lg border p-2 flex items-end text-[11px] font-semibold shadow-sm transition-transform hover:-translate-y-0.5 text-left"
                        style={{
                          background:
                            preset.kind === 'radial'
                              ? `radial-gradient(circle at 35% 30%, ${preset.c1}, ${preset.c2})`
                              : `linear-gradient(${preset.angle}deg, ${preset.c1}, ${preset.c2})`,
                          borderColor: 'var(--border-subtle)',
                          color: preset.light ? '#152620' : '#FFFFFF',
                        }}
                      >
                        <span className="truncate">{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* 3. DRAWING ENGINE */}
            {activeTab === 'draw' && (
              <>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeMode('select')}
                    className={`flex flex-col items-center py-2 rounded-lg text-[11px] border ${
                      activeMode === 'select' ? 'border-[#C9A24D] bg-[#C9A24D]/15 font-semibold' : 'border-transparent bg-black/5'
                    }`}
                  >
                    <MousePointer2 className="w-4 h-4 mb-1" />
                    Mover
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMode('pan')}
                    className={`flex flex-col items-center py-2 rounded-lg text-[11px] border ${
                      activeMode === 'pan' ? 'border-[#C9A24D] bg-[#C9A24D]/15 font-semibold' : 'border-transparent bg-black/5'
                    }`}
                  >
                    <Hand className="w-4 h-4 mb-1" />
                    Mano
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMode('eyedropper')}
                    className={`flex flex-col items-center py-2 rounded-lg text-[11px] border ${
                      activeMode === 'eyedropper' ? 'border-[#C9A24D] bg-[#C9A24D]/15 font-semibold' : 'border-transparent bg-black/5'
                    }`}
                  >
                    <Pipette className="w-4 h-4 mb-1" />
                    Gotas
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMode('fill')}
                    className={`flex flex-col items-center py-2 rounded-lg text-[11px] border ${
                      activeMode === 'fill' ? 'border-[#C9A24D] bg-[#C9A24D]/15 font-semibold' : 'border-transparent bg-black/5'
                    }`}
                  >
                    <PaintBucket className="w-4 h-4 mb-1" />
                    Cubo
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold block">Herramientas de dibujo</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {DRAW_TOOLS.map((dt) => (
                      <button
                        key={dt.id}
                        type="button"
                        onClick={() => {
                          onChangeBrush({ drawTool: dt.id });
                          onChangeMode('draw');
                        }}
                        className={`px-2.5 py-2 rounded-lg text-xs text-left font-medium border transition-colors ${
                          activeMode === 'draw' && brush.drawTool === dt.id
                            ? 'border-[#C9A24D] bg-[#C9A24D]/20 font-semibold'
                            : 'border-transparent bg-black/5 hover:bg-black/10'
                        }`}
                      >
                        {dt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold block">Formas geométricas y líneas</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SHAPE_KINDS.map((sk) => (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => {
                          onChangeBrush({ shapeKind: sk.id });
                          onChangeMode('shape');
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-xs text-left border ${
                          activeMode === 'shape' && brush.shapeKind === sk.id
                            ? 'border-[#C9A24D] bg-[#C9A24D]/20 font-semibold'
                            : 'border-transparent bg-black/5 hover:bg-black/10'
                        }`}
                      >
                        {sk.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 pt-1 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <label className="flex items-center justify-between text-xs">
                    <span>Grosor</span>
                    <span className="font-mono-tabular">{brush.size}px</span>
                  </label>
                  <input
                    type="range"
                    min={2}
                    max={64}
                    value={brush.size}
                    onChange={(e) => onChangeBrush({ size: Number(e.target.value) })}
                    className="w-full studio-range"
                  />

                  <label className="flex items-center justify-between text-xs">
                    <span>Opacidad</span>
                    <span className="font-mono-tabular">{Math.round(brush.opacity * 100)}%</span>
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={Math.round(brush.opacity * 100)}
                    onChange={(e) => onChangeBrush({ opacity: Number(e.target.value) / 100 })}
                    className="w-full studio-range"
                  />

                  <label className="flex items-center justify-between text-xs">
                    <span>Textura</span>
                    <span className="font-mono-tabular">{Math.round(brush.texture * 100)}%</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(brush.texture * 100)}
                    onChange={(e) => onChangeBrush({ texture: Number(e.target.value) / 100 })}
                    className="w-full studio-range"
                  />

                  <label className="flex items-center justify-between text-xs">
                    <span>Suavizado</span>
                    <span className="font-mono-tabular">{Math.round(brush.smoothing * 100)}%</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(brush.smoothing * 100)}
                    onChange={(e) => onChangeBrush({ smoothing: Number(e.target.value) / 100 })}
                    className="w-full studio-range"
                  />

                  <label className="flex items-center justify-between text-xs py-1 cursor-pointer">
                    <span className="font-medium">Dibujo simétrico (espejo)</span>
                    <input
                      type="checkbox"
                      checked={brush.symmetric}
                      onChange={(e) => onChangeBrush({ symmetric: e.target.checked })}
                      className="accent-[#C9A24D] w-4 h-4"
                    />
                  </label>
                </div>

                {/* Palettes & Custom Color */}
                <div className="space-y-2 pt-1 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Color del trazo</span>
                    <input
                      type="color"
                      aria-label="Selector de color personalizado"
                      value={brush.color}
                      onChange={(e) => onChangeBrush({ color: e.target.value })}
                      className="w-8 h-6 rounded cursor-pointer border"
                    />
                  </div>
                  <div className="space-y-1.5">
                    {CHRISTMAS_PALETTES.slice(0, 4).map((pal) => (
                      <div key={pal.name} className="flex items-center justify-between gap-2">
                        <span className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                          {pal.name}
                        </span>
                        <div className="flex items-center gap-1">
                          {pal.colors.map((c) => (
                            <button
                              key={c}
                              type="button"
                              aria-label={`Color ${c}`}
                              onClick={() => onChangeBrush({ color: c })}
                              className={`w-5 h-5 rounded-full border ${
                                brush.color.toLowerCase() === c.toLowerCase() ? 'ring-2 ring-[#C9A24D]' : ''
                              }`}
                              style={{ backgroundColor: c, borderColor: 'rgba(0,0,0,0.2)' }}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* 4. MAGIC BRUSHES */}
            {activeTab === 'magic' && (
              <>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeMode(activeMode === 'magic' ? 'select' : 'magic')}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                      activeMode === 'magic'
                        ? 'bg-[#B91C2E] text-white'
                        : 'bg-[#0E2F24] text-[#FAF7F0]'
                    }`}
                  >
                    {activeMode === 'magic' ? 'Pintando (clic para soltar)' : 'Activar pincel mágico'}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-1.5">
                  {MAGIC_BRUSHES.map((mb) => {
                    const isSel = activeMode === 'magic' && brush.magicBrush === mb.id;
                    return (
                      <button
                        key={mb.id}
                        type="button"
                        onClick={() => {
                          onChangeBrush({ magicBrush: mb.id });
                          onChangeMode('magic');
                        }}
                        className={`p-2.5 rounded-lg text-left border transition-colors ${
                          isSel
                            ? 'border-[#C9A24D] bg-[#C9A24D]/18'
                            : 'border-transparent bg-black/5 hover:bg-black/10'
                        }`}
                      >
                        <div className="text-xs font-semibold">{mb.label}</div>
                        <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {mb.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-xs space-y-1">
                      <span>Color principal</span>
                      <input
                        type="color"
                        value={brush.color}
                        onChange={(e) => onChangeBrush({ color: e.target.value })}
                        className="w-full h-8 rounded cursor-pointer border"
                      />
                    </label>
                    <label className="text-xs space-y-1">
                      <span>Color secundario</span>
                      <input
                        type="color"
                        value={brush.secondaryColor}
                        onChange={(e) => onChangeBrush({ secondaryColor: e.target.value })}
                        className="w-full h-8 rounded cursor-pointer border"
                      />
                    </label>
                  </div>
                  <label className="flex justify-between text-xs">
                    <span>Tamaño</span>
                    <span className="font-mono-tabular">{brush.size}px</span>
                  </label>
                  <input
                    type="range"
                    min={8}
                    max={44}
                    value={brush.size}
                    onChange={(e) => onChangeBrush({ size: Number(e.target.value) })}
                    className="w-full studio-range"
                  />
                  <label className="flex justify-between text-xs">
                    <span>Densidad</span>
                    <span className="font-mono-tabular">{brush.density.toFixed(1)}x</span>
                  </label>
                  <input
                    type="range"
                    min={4}
                    max={20}
                    value={Math.round(brush.density * 10)}
                    onChange={(e) => onChangeBrush({ density: Number(e.target.value) / 10 })}
                    className="w-full studio-range"
                  />
                  {brush.magicBrush === 'garland' && (
                    <label className="flex items-center justify-between text-xs pt-1 cursor-pointer">
                      <span>Bombillas encendidas y parpadeo</span>
                      <input
                        type="checkbox"
                        checked={brush.lightsOn}
                        onChange={(e) => onChangeBrush({ lightsOn: e.target.checked })}
                        className="accent-[#C9A24D] w-4 h-4"
                      />
                    </label>
                  )}
                </div>
              </>
            )}

            {/* 5 & 6. SVG ELEMENTS & CHARACTERS */}
            {(activeTab === 'elements' || activeTab === 'characters') && (
              <>
                <div className="flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 opacity-50" />
                    <input
                      type="text"
                      value={assetQuery}
                      onChange={(e) => setAssetQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-lg border bg-transparent"
                      style={{ borderColor: 'var(--border-strong)' }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setFavOnly((v) => !v)}
                    aria-label={t.favoritesOnly}
                    className={`p-2 rounded-lg border ${
                      favOnly ? 'bg-[#B91C2E] text-white border-[#B91C2E]' : ''
                    }`}
                    style={!favOnly ? { borderColor: 'var(--border-strong)' } : undefined}
                  >
                    <Heart className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Style Filters for Characters */}
                {activeTab === 'characters' && (
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => setCharStyleFilter('all')}
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                        charStyleFilter === 'all'
                          ? 'bg-[#0E2F24] text-[#FAF7F0]'
                          : 'bg-black/5 hover:bg-black/10'
                      }`}
                    >
                      {lang === 'eu' ? 'Estilo guztiak' : lang === 'en' ? 'All styles' : 'Todos'}
                    </button>
                    {CHARACTER_STYLE_GROUPS.map((grp) => (
                      <button
                        key={grp.id}
                        type="button"
                        onClick={() => setCharStyleFilter(grp.id)}
                        className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                          charStyleFilter === grp.id
                            ? 'bg-[#0E2F24] text-[#FAF7F0] font-semibold'
                            : 'bg-black/5 hover:bg-black/10'
                        }`}
                      >
                        {lang === 'eu' ? grp.shortEu : lang === 'en' ? grp.shortEn : grp.shortEs}
                      </button>
                    ))}
                  </div>
                )}

                {/* Category Filters for Elements */}
                {activeTab === 'elements' && (
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { id: 'all', es: 'Todos', eu: 'Guztiak', en: 'All' },
                        { id: 'accessories', es: 'Accesorios', eu: 'Osagarriak', en: 'Accessories' },
                        { id: 'trees', es: 'Árboles', eu: 'Zuhaitzak', en: 'Trees' },
                        { id: 'ornaments', es: 'Adornos', eu: 'Apaingarriak', en: 'Ornaments' },
                        { id: 'lights', es: 'Luces', eu: 'Argiak', en: 'Lights' },
                        { id: 'gifts', es: 'Regalos', eu: 'Opariak', en: 'Gifts' },
                        { id: 'scenes', es: 'Paisajes', eu: 'Paisaia', en: 'Scenes' },
                        { id: 'sweets', es: 'Dulces', eu: 'Gozokiak', en: 'Sweets' },
                        { id: 'crafts', es: 'Artesanal', eu: 'Eskulana', en: 'Craft' },
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setElemCategoryFilter(cat.id)}
                        className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                          elemCategoryFilter === cat.id
                            ? 'bg-[#0E2F24] text-[#FAF7F0] font-semibold'
                            : 'bg-black/5 hover:bg-black/10'
                        }`}
                      >
                        {lang === 'eu' ? cat.eu : lang === 'en' ? cat.en : cat.es}
                      </button>
                    ))}
                  </div>
                )}

                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {lang === 'eu'
                    ? 'Egin klik edo arrastatu zuzenean postalera'
                    : lang === 'en'
                    ? 'Click or drag directly onto your card'
                    : 'Haz clic o arrastra directamente sobre la postal'}
                </p>

                {activeTab === 'characters' &&
                charStyleFilter === 'all' &&
                !assetQuery.trim() &&
                !favOnly ? (
                  <div className="space-y-4">
                    {CHARACTER_STYLE_GROUPS.map((grp) => {
                      const items = filteredAssets.filter((a) => a.artStyle === grp.id);
                      if (items.length === 0) return null;
                      return (
                        <section key={grp.id} className="space-y-2">
                          <div
                            className="flex items-baseline justify-between gap-2 pb-1 border-b"
                            style={{ borderColor: 'var(--border-subtle)' }}
                          >
                            <div className="min-w-0">
                              <h3 className="text-xs font-bold tracking-tight">
                                {lang === 'eu' ? grp.eu : lang === 'en' ? grp.en : grp.es}
                              </h3>
                              <p
                                className="text-[10px] truncate"
                                style={{ color: 'var(--text-muted)' }}
                              >
                                {lang === 'eu'
                                  ? grp.subtitleEu
                                  : lang === 'en'
                                  ? grp.subtitleEn
                                  : grp.subtitleEs}
                              </p>
                            </div>
                            <span
                              className="text-[10px] font-mono-tabular shrink-0"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {items.length}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            {items.map((entry) => renderAssetCard(entry))}
                          </div>
                        </section>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    {filteredAssets.map((entry) => renderAssetCard(entry))}
                  </div>
                )}
              </>
            )}

            {/* 7. PHOTOS */}
            {activeTab === 'photos' && (
              <>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => { replaceId.current = undefined; photoInputRef.current?.click(); }}
                  className="w-full py-3 px-4 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2 shadow-sm"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  <Upload className="w-4 h-4" />
                  {t.uploadPhoto}
                </button>
                {selectedItem?.type === 'photo' && !selectedItem.locked && <button type="button" className="w-full border rounded-xl py-3 text-sm"
                  onClick={() => { replaceId.current = selectedItem.id; photoInputRef.current?.click(); }}>{l.swap}</button>}
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {l.drop} {t.localProcessingNote}
                </p>

                <div className="space-y-2">
                  {doc.items.some(i => i.type === 'shape' && i.photoSlot) ?
                    <p className="text-sm">{lang === 'es' ? 'Tu foto ocupará el siguiente marco libre. También puedes seleccionar un marco en el lienzo.' : lang === 'eu' ? 'Hautatu markoa edo erabili libre dagoen hurrengoa.' : 'Select a frame or use the next empty frame.'}</p>
                    : <><label className="text-xs font-semibold block">Máscara al importar</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'bauble', label: 'Bola navideña' },
                        { id: 'circle', label: 'Circular' },
                        { id: 'star', label: 'Estrella' },
                        { id: 'heart', label: 'Corazón' },
                        { id: 'rounded', label: 'Redondeada' },
                        { id: 'none', label: 'Original' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPhotoMask(m.id)}
                        className={`px-2.5 py-2 rounded-lg text-xs border ${
                          photoMask === m.id
                            ? 'border-[#C9A24D] bg-[#C9A24D]/15 font-semibold'
                            : 'border-transparent bg-black/5'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  </>}
                </div>

                <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <label className="text-xs font-semibold block">Collages fotográficos</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[2, 3, 4].map((cols) => (
                      <button
                        key={cols}
                        type="button"
                        onClick={() => onAddCollage(cols)}
                        className="py-2 rounded-lg text-xs font-medium bg-black/5 hover:bg-black/10"
                      >
                        {cols} fotos
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <label className="text-xs font-semibold block">Personaje porta-foto de cara</label>
                  <button
                    type="button"
                    onClick={() => {
                      const elfFace = SVG_ASSET_MANIFEST.find((a) => a.id === 'char_face_elf_frame');
                      if (elfFace) onAddSvgAsset(elfFace);
                    }}
                    className="w-full p-3 rounded-xl border flex items-center gap-3 text-left hover:border-[#C9A24D]"
                    style={{
                      backgroundColor: 'var(--bg-panel-elevated)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <img
                      src={buildAssetDataUrl('char_face_elf_frame')}
                      alt="Duende porta-foto"
                      className="w-12 h-14 object-contain"
                    />
                    <div>
                      <div className="text-xs font-semibold">Duende porta-foto</div>
                      <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Inserta tu foto dentro de la cara desde el inspector derecho
                      </div>
                    </div>
                  </button>
                </div>
              </>
            )}

            {/* 8. TEXT */}
            {activeTab === 'text' && (
              <>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onAddText({
                        text: '¡Feliz Navidad!',
                        fontFamily: 'Great Vibes',
                        fontSize: 92,
                        textEffect: 'gold',
                        fill: '#DFC075',
                      })
                    }
                    className="py-2.5 px-3 rounded-xl text-sm font-semibold text-white"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  >
                    + Añadir título navideño
                  </button>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onAddText({
                          text: 'Con todo nuestro cariño',
                          fontFamily: 'Lora',
                          fontSize: 32,
                          fontStyle: 'italic',
                          fill: '#FAF7F0',
                        })
                      }
                      className="py-2 px-2.5 rounded-lg text-xs font-medium bg-black/5 hover:bg-black/10"
                    >
                      + Dedicatoria
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAddText({
                          text: 'ZORIONAK ETA URTE BERRI ON',
                          fontFamily: 'Fraunces',
                          fontSize: 44,
                          curveRadius: 360,
                          fill: '#DFC075',
                        })
                      }
                      className="py-2 px-2.5 rounded-lg text-xs font-medium bg-black/5 hover:bg-black/10"
                    >
                      + Texto curvo
                    </button>
                  </div>
                </div>

                {/* Visual 26-Font Explorer (Canva-style live previews) */}
                <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold block">Tipos de letra ({CARD_FONTS.length})</label>
                    <span className="text-[10px] opacity-65">
                      {selectedItem?.type === 'text' ? 'Aplica al texto' : 'Añade texto'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {FONT_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setFontCategory(cat.id)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-medium transition-colors ${
                          fontCategory === cat.id
                            ? 'bg-[#0E2F24] text-[#FAF7F0] font-semibold'
                            : 'bg-black/5 hover:bg-black/10'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 max-h-[220px] overflow-y-auto pr-0.5">
                    {CARD_FONTS.filter((f) => fontCategory === 'all' || f.category === fontCategory).map((f) => {
                      const activeFont = selectedItem?.type === 'text' && selectedItem.fontFamily === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            if (selectedItem?.type === 'text') {
                              onUpdateDocument((prev) => ({
                                ...prev,
                                items: prev.items.map((it) =>
                                  it.id === selectedItem.id ? { ...it, fontFamily: f.id } : it
                                ),
                              }));
                            } else {
                              onAddText({
                                text: lang === 'eu' ? 'Zorionak!' : lang === 'en' ? 'Merry Christmas' : '¡Feliz Navidad!',
                                fontFamily: f.id,
                                fontSize: f.category === 'script' ? 84 : 64,
                                fill: '#FAF7F0',
                              });
                            }
                          }}
                          className={`w-full px-2.5 py-2 rounded-lg border flex items-center justify-between gap-2 text-left transition-colors ${
                            activeFont
                              ? 'border-[#C9A24D] bg-[#0E2F24] text-[#FAF7F0]'
                              : 'hover:border-[#C9A24D]'
                          }`}
                          style={
                            !activeFont
                              ? {
                                  backgroundColor: 'var(--bg-panel-elevated)',
                                  borderColor: 'var(--border-subtle)',
                                }
                              : undefined
                          }
                        >
                          <span className="text-base truncate leading-tight" style={{ fontFamily: f.id }}>
                            {f.label}
                          </span>
                          <span
                            className={`text-[10px] shrink-0 ${
                              activeFont ? 'text-[#DFC075]' : 'opacity-60'
                            }`}
                          >
                            {f.style}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <label className="text-xs font-semibold block">Combinaciones tipográficas</label>
                  <div className="space-y-1.5">
                    {FONT_PAIRINGS.map((pair) => (
                      <button
                        key={pair.name}
                        type="button"
                        onClick={() => {
                          onAddText({
                            text: lang === 'eu' ? 'Zorionak!' : lang === 'en' ? 'Merry Christmas' : 'Feliz Navidad',
                            fontFamily: pair.title,
                            fontSize: 72,
                            y: 250,
                          });
                          onAddText({
                            text:
                              lang === 'eu'
                                ? 'Bihotzez gure etxetik zuenera'
                                : lang === 'en'
                                ? 'Warmest winter wishes'
                                : 'Que la magia ilumine tu hogar',
                            fontFamily: pair.subtitle,
                            fontSize: 28,
                            y: 360,
                          });
                        }}
                        className="w-full p-2.5 rounded-lg border text-left hover:border-[#C9A24D]"
                        style={{
                          backgroundColor: 'var(--bg-panel-elevated)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        <div className="text-sm font-semibold" style={{ fontFamily: pair.title }}>
                          {pair.name}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--text-muted)', fontFamily: pair.subtitle }}>
                          {pair.title} + {pair.subtitle}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <label className="text-xs font-semibold block">Mensajes prediseñados (EU · ES · EN)</label>
                  <div className="space-y-1.5">
                    {PRESET_GREETINGS.map((g, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          onAddText({
                            text: `${g.title}\n${g.subtitle}`,
                            fontFamily: 'Fraunces',
                            fontSize: 38,
                            height: 130,
                          })
                        }
                        className="w-full p-2 rounded-lg text-left bg-black/5 hover:bg-black/10 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold truncate">{g.title}</span>
                          <span className="text-[10px] font-mono-tabular opacity-60 uppercase">{g.lang}</span>
                        </div>
                        <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                          {g.subtitle}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* 9. FRAMES & SPECIAL WORKSHOPS */}
            {activeTab === 'frames' && (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold block">Marcos decorativos</label>
                    <span className="text-[10px] font-mono-tabular opacity-65">
                      {SVG_ASSET_MANIFEST.filter((a) => !a.isCharacter && a.category === 'frames').length}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {SVG_ASSET_MANIFEST.filter((a) => !a.isCharacter && a.category === 'frames').map((entry) => {
                      const label = lang === 'eu' ? entry.nameEu : lang === 'en' ? entry.nameEn : entry.name;
                      const darkWell = Boolean(entry.darkPreview);
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/x-gabon-asset', entry.id);
                            e.dataTransfer.effectAllowed = 'copy';
                          }}
                          onClick={() => onAddSvgAsset(entry)}
                          className="group p-2 rounded-xl border flex flex-col items-center gap-1.5 hover:border-[#C9A24D] transition-all hover:-translate-y-0.5"
                          style={{
                            backgroundColor: darkWell ? '#102633' : 'var(--bg-panel-elevated)',
                            borderColor: darkWell ? 'rgba(223,192,117,0.34)' : 'var(--border-subtle)',
                          }}
                        >
                          <div className="w-full aspect-[4/3] flex items-center justify-center p-1">
                            <AssetPreviewImg
                              asset={entry}
                              alt={label}
                              className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                            />
                          </div>
                          <span
                            className={`text-[11px] font-semibold text-center leading-tight line-clamp-2 ${
                              darkWell ? 'text-[#FAF7F0]' : 'text-[#182922]'
                            }`}
                          >
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <label className="text-xs font-semibold block">Sellos, filigranas y detalles</label>
                  <div className="grid grid-cols-2 gap-2">
                    {SVG_ASSET_MANIFEST.filter(
                      (a) =>
                        !a.isCharacter &&
                        (a.category === 'elegant' || a.category === 'stamps' || a.category === 'crafts')
                    ).map((entry) => renderAssetCard(entry))}
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <label className="text-xs font-semibold block">{t.workshopsTitle}</label>
                  <div className="space-y-1.5">
                    {[
                      { id: 'tree' as const, label: t.workshopTree, icon: Trees },
                      { id: 'snowman' as const, label: t.workshopSnowman, icon: UserRound },
                      { id: 'snowglobe' as const, label: t.workshopSnowglobe, icon: Snowflake },
                      { id: 'surprise' as const, label: t.workshopSurprise, icon: Gift },
                      { id: 'crafts' as const, label: t.workshopCrafts, icon: Scissors },
                    ].map((w) => {
                      const Icon = w.icon;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => onLaunchWorkshop(w.id)}
                          className={`w-full px-3 py-2.5 rounded-lg border flex items-center gap-2.5 text-xs font-semibold transition-colors ${
                            doc.workshopMode === w.id
                              ? 'border-[#C9A24D] bg-[#C9A24D]/15'
                              : 'border-transparent bg-black/5 hover:bg-black/10'
                          }`}
                        >
                          <Icon className="w-4 h-4 text-[#C9A24D]" />
                          {w.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Snowglobe Customization */}
                {doc.snowglobe?.enabled && (
                  <div className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <label className="text-xs font-semibold block">Personalizar Bola de Nieve</label>
                    <input
                      type="text"
                      value={doc.snowglobe.baseText}
                      onChange={(e) =>
                        onUpdateDocument((prev) => ({
                          ...prev,
                          snowglobe: { ...prev.snowglobe, baseText: e.target.value },
                        }))
                      }
                      placeholder="Texto de la placa"
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border bg-transparent"
                      style={{ borderColor: 'var(--border-strong)' }}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <label className="text-[11px] space-y-1">
                        <span>Base</span>
                        <input
                          type="color"
                          value={doc.snowglobe.baseColor}
                          onChange={(e) =>
                            onUpdateDocument((prev) => ({
                              ...prev,
                              snowglobe: { ...prev.snowglobe, baseColor: e.target.value },
                            }))
                          }
                          className="w-full h-8 rounded cursor-pointer border"
                        />
                      </label>
                      <label className="text-[11px] space-y-1">
                        <span>Placa</span>
                        <input
                          type="color"
                          value={doc.snowglobe.plaqueColor}
                          onChange={(e) =>
                            onUpdateDocument((prev) => ({
                              ...prev,
                              snowglobe: { ...prev.snowglobe, plaqueColor: e.target.value },
                            }))
                          }
                          className="w-full h-8 rounded cursor-pointer border"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {/* Surprise Gift Customization */}
                {doc.surpriseGift?.enabled && (
                  <div className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <label className="text-xs font-semibold block">Personalizar Regalo Sorpresa</label>
                    <input
                      type="text"
                      value={doc.surpriseGift.revealMessage}
                      onChange={(e) =>
                        onUpdateDocument((prev) => ({
                          ...prev,
                          surpriseGift: { ...prev.surpriseGift, revealMessage: e.target.value },
                        }))
                      }
                      placeholder="Dedicatoria sorpresa"
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border bg-transparent"
                      style={{ borderColor: 'var(--border-strong)' }}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <label className="text-[11px] space-y-1">
                        <span>Caja</span>
                        <input
                          type="color"
                          value={doc.surpriseGift.boxColor}
                          onChange={(e) =>
                            onUpdateDocument((prev) => ({
                              ...prev,
                              surpriseGift: { ...prev.surpriseGift, boxColor: e.target.value },
                            }))
                          }
                          className="w-full h-8 rounded cursor-pointer border"
                        />
                      </label>
                      <label className="text-[11px] space-y-1">
                        <span>Lazo</span>
                        <input
                          type="color"
                          value={doc.surpriseGift.ribbonColor}
                          onChange={(e) =>
                            onUpdateDocument((prev) => ({
                              ...prev,
                              surpriseGift: { ...prev.surpriseGift, ribbonColor: e.target.value },
                            }))
                          }
                          className="w-full h-8 rounded cursor-pointer border"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* 10. ANIMATE */}
            {activeTab === 'animate' && (
              <>
                {/* One-Click Whole-Card Scene Choreography */}
                {onApplyChoreography && (
                  <div
                    className="space-y-2 pb-3 border-b"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">Animar toda la postal</span>
                      <span className="text-[10px] font-mono-tabular opacity-65">1 clic</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: 'cascade', label: 'Cascada mágica', desc: 'Entradas escalonadas' },
                          { id: 'party', label: 'Fiesta alegre', desc: 'Saltos y destellos' },
                          { id: 'gala', label: 'Gala elegante', desc: 'Flote suave y brillo' },
                          { id: 'storybook', label: 'Cuento vivo', desc: 'Escritura y balanceo' },
                        ] as const
                      ).map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => onApplyChoreography(preset.id)}
                          className="p-2 rounded-lg text-left border border-transparent bg-[#0E2F24]/8 hover:border-[#C9A24D] hover:bg-[#C9A24D]/15 transition-colors"
                        >
                          <div className="text-[11px] font-semibold leading-tight">{preset.label}</div>
                          <div className="text-[10px] opacity-65 leading-tight mt-0.5">{preset.desc}</div>
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => onApplyChoreography('clear')}
                      className="w-full py-1.5 rounded-lg text-[11px] font-medium bg-black/5 hover:bg-black/10 transition-colors"
                    >
                      Quitar animaciones de la escena
                    </button>
                  </div>
                )}

                {!selectedItem ? (
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    Selecciona cualquier objeto, texto o personaje en el lienzo para ajustar su animación individual.
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div className="text-xs font-semibold truncate">Objeto: {selectedItem.name}</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {ANIMATION_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onUpdateDocument((prev) => ({
                              ...prev,
                              items: prev.items.map((it) =>
                                it.id === selectedItem.id
                                  ? { ...it, animation: { ...it.animation, type: opt.id } }
                                  : it
                              ),
                            }))
                          }
                          className={`px-2 py-1.5 rounded-lg text-[11px] text-left border ${
                            selectedItem.animation.type === opt.id
                              ? 'border-[#C9A24D] bg-[#C9A24D]/18 font-semibold'
                              : 'border-transparent bg-black/5 hover:bg-black/10'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {selectedItem.animation.type === 'followPath' && (
                      <button
                        type="button"
                        onClick={() => onChangeMode('animPath')}
                        className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-[#0E2F24] text-[#FAF7F0]"
                      >
                        Dibujar trayectoria en el lienzo
                      </button>
                    )}

                    <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                      <label className="flex justify-between text-xs">
                        <span>Inicio</span>
                        <span className="font-mono-tabular">{selectedItem.animation.startTime.toFixed(1)}s</span>
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={doc.duration * 10}
                        value={Math.round(selectedItem.animation.startTime * 10)}
                        onChange={(e) =>
                          onUpdateDocument((prev) => ({
                            ...prev,
                            items: prev.items.map((it) =>
                              it.id === selectedItem.id
                                ? { ...it, animation: { ...it.animation, startTime: Number(e.target.value) / 10 } }
                                : it
                            ),
                          }))
                        }
                        className="w-full studio-range"
                      />

                      <label className="flex justify-between text-xs">
                        <span>Duración</span>
                        <span className="font-mono-tabular">{selectedItem.animation.duration.toFixed(1)}s</span>
                      </label>
                      <input
                        type="range"
                        min={2}
                        max={100}
                        value={Math.round(selectedItem.animation.duration * 10)}
                        onChange={(e) =>
                          onUpdateDocument((prev) => ({
                            ...prev,
                            items: prev.items.map((it) =>
                              it.id === selectedItem.id
                                ? { ...it, animation: { ...it.animation, duration: Number(e.target.value) / 10 } }
                                : it
                            ),
                          }))
                        }
                        className="w-full studio-range"
                      />

                      <label className="flex justify-between text-xs">
                        <span>Intensidad</span>
                        <span className="font-mono-tabular">{Math.round(selectedItem.animation.intensity * 100)}%</span>
                      </label>
                      <input
                        type="range"
                        min={20}
                        max={200}
                        value={Math.round(selectedItem.animation.intensity * 100)}
                        onChange={(e) =>
                          onUpdateDocument((prev) => ({
                            ...prev,
                            items: prev.items.map((it) =>
                              it.id === selectedItem.id
                                ? { ...it, animation: { ...it.animation, intensity: Number(e.target.value) / 100 } }
                                : it
                            ),
                          }))
                        }
                        className="w-full studio-range"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <label className="text-[11px] space-y-1">
                          <span>Curva</span>
                          <select
                            value={selectedItem.animation.easing}
                            onChange={(e) =>
                              onUpdateDocument((prev) => ({
                                ...prev,
                                items: prev.items.map((it) =>
                                  it.id === selectedItem.id
                                    ? {
                                        ...it,
                                        animation: {
                                          ...it.animation,
                                          easing: e.target.value as typeof it.animation.easing,
                                        },
                                      }
                                    : it
                                ),
                              }))
                            }
                            className="w-full px-2 py-1.5 rounded-lg border bg-transparent text-xs"
                            style={{ borderColor: 'var(--border-strong)' }}
                          >
                            <option value="linear">Lineal</option>
                            <option value="easeIn">Entrada suave</option>
                            <option value="easeOut">Salida suave</option>
                            <option value="easeInOut">Suave</option>
                            <option value="bounce">Rebote</option>
                          </select>
                        </label>
                        <label className="text-[11px] space-y-1">
                          <span>Dirección</span>
                          <select
                            value={selectedItem.animation.direction}
                            onChange={(e) =>
                              onUpdateDocument((prev) => ({
                                ...prev,
                                items: prev.items.map((it) =>
                                  it.id === selectedItem.id
                                    ? {
                                        ...it,
                                        animation: {
                                          ...it.animation,
                                          direction: e.target.value as typeof it.animation.direction,
                                        },
                                      }
                                    : it
                                ),
                              }))
                            }
                            className="w-full px-2 py-1.5 rounded-lg border bg-transparent text-xs"
                            style={{ borderColor: 'var(--border-strong)' }}
                          >
                            <option value="normal">Normal</option>
                            <option value="reverse">Inversa</option>
                            <option value="alternate">Alterna</option>
                          </select>
                        </label>
                      </div>

                      <label className="flex items-center justify-between text-xs pt-1 cursor-pointer">
                        <span>Repetir en bucle</span>
                        <input
                          type="checkbox"
                          checked={selectedItem.animation.repeat}
                          onChange={(e) =>
                            onUpdateDocument((prev) => ({
                              ...prev,
                              items: prev.items.map((it) =>
                                it.id === selectedItem.id
                                  ? { ...it, animation: { ...it.animation, repeat: e.target.checked } }
                                  : it
                              ),
                            }))
                          }
                          className="accent-[#C9A24D] w-4 h-4"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* 11. EFFECTS & MAGIA NAVIDEÑA */}
            {activeTab === 'effects' && (
              <>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => onQuickMagic('surprise')}
                    className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2 shadow-sm"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  >
                    <Sparkles className="w-4 h-4" />
                    {t.magicButton}
                  </button>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'surprise', label: t.surpriseMe },
                        { id: 'changeStyle', label: t.changeStyle },
                        { id: 'changeColors', label: t.changeColors },
                        { id: 'addSnow', label: t.addSnow },
                        { id: 'turnOnLights', label: t.turnOnLights },
                        { id: 'improveComp', label: t.improveComp },
                        { id: 'nightView', label: t.nightView },
                        { id: 'autoDecorate', label: t.autoDecorate },
                      ] as const
                    ).map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => onQuickMagic(act.id)}
                        className="px-2 py-2 rounded-lg text-[11px] font-medium bg-black/5 hover:bg-[#C9A24D]/20 transition-colors"
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <label className="text-xs font-semibold block">Efectos ambientales (exportables)</label>
                  {(
                    [
                      { key: 'snow', label: 'Nieve' },
                      { key: 'confetti', label: 'Confeti' },
                      { key: 'shootingStars', label: 'Estrellas fugaces' },
                      { key: 'aurora', label: 'Aurora boreal' },
                      { key: 'bokehLights', label: 'Luces cálidas' },
                      { key: 'smoke', label: 'Humo chimenea' },
                      { key: 'goldParticles', label: 'Partículas doradas' },
                      { key: 'magicDust', label: 'Polvo mágico' },
                      { key: 'frost', label: 'Escarcha en bordes' },
                    ] as const
                  ).map((ef) => (
                    <div key={ef.key} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>{ef.label}</span>
                        <span className="font-mono-tabular">{Math.round(doc.effects[ef.key] * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(doc.effects[ef.key] * 100)}
                        onChange={(e) =>
                          onUpdateDocument((prev) => ({
                            ...prev,
                            effects: { ...prev.effects, [ef.key]: Number(e.target.value) / 100 },
                          }))
                        }
                        className="w-full studio-range"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* 12. MUSIC & AUDIO */}
            {activeTab === 'music' && (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold block">Melodías navideñas integradas</label>
                  {HOLIDAY_MELODIES.map((m) => {
                    const selected = doc.audio.presetId === m.id && !doc.audio.customAudioKey;
                    const label = lang === 'eu' ? m.nameEu : lang === 'en' ? m.nameEn : m.name;
                    return (
                      <div
                        key={m.id}
                        className={`flex items-center justify-between gap-2 p-2 rounded-lg border ${
                          selected ? 'border-[#C9A24D] bg-[#C9A24D]/15' : 'border-transparent bg-black/5'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDocument((prev) => ({
                              ...prev,
                              audio: { ...prev.audio, presetId: m.id, customAudioKey: null },
                            }))
                          }
                          className="text-xs font-medium text-left flex-1 truncate"
                        >
                          {label}
                        </button>
                        <button
                          type="button"
                          aria-label={`Escuchar ${label}`}
                          onClick={() =>
                            audioEngine.startMixPlayback({ ...doc.audio, presetId: m.id, customAudioKey: null }, 4)
                          }
                          className="p-1.5 rounded-md hover:bg-black/10"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.stopAll();
                      onUpdateDocument((prev) => ({
                        ...prev,
                        audio: { ...prev.audio, presetId: null, customAudioKey: null },
                      }));
                    }}
                    className="w-full py-1.5 rounded-lg text-xs bg-black/5 hover:bg-black/10"
                  >
                    Sin música de fondo
                  </button>
                </div>

                <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => audioInputRef.current?.click()}
                    className="w-full py-2 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-2 hover:border-[#C9A24D]"
                    style={{ borderColor: 'var(--border-strong)' }}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {t.importAudio}
                  </button>
                  {doc.audio.customAudioName && (
                    <div className="text-[11px] truncate" style={{ color: 'var(--accent-gold)' }}>
                      Archivo: {doc.audio.customAudioName}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleToggleVoiceRecord}
                    className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 ${
                      recording ? 'bg-[#B91C2E] text-white' : 'bg-[#0E2F24] text-[#FAF7F0]'
                    }`}
                  >
                    {recording ? <StopIcon className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    {recording ? t.stopRecording : t.recordVoice}
                  </button>
                  {doc.audio.voiceKey && (
                    <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                      Mensaje de voz guardado localmente en el dispositivo.
                    </div>
                  )}
                  {recordError && <div className="text-[11px] text-red-600">{recordError}</div>}
                </div>

                <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                  <label className="flex justify-between text-xs">
                    <span>Volumen música</span>
                    <span className="font-mono-tabular">{Math.round(doc.audio.volume * 100)}%</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(doc.audio.volume * 100)}
                    onChange={(e) =>
                      onUpdateDocument((prev) => ({
                        ...prev,
                        audio: { ...prev.audio, volume: Number(e.target.value) / 100 },
                      }))
                    }
                    className="w-full studio-range"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-[11px] space-y-1">
                      <span>Entrada (s)</span>
                      <input
                        type="number"
                        min={0}
                        max={5}
                        step={0.2}
                        value={doc.audio.fadeIn}
                        onChange={(e) =>
                          onUpdateDocument((prev) => ({
                            ...prev,
                            audio: { ...prev.audio, fadeIn: Number(e.target.value) },
                          }))
                        }
                        className="w-full px-2 py-1 rounded border bg-transparent font-mono-tabular"
                        style={{ borderColor: 'var(--border-strong)' }}
                      />
                    </label>
                    <label className="text-[11px] space-y-1">
                      <span>Salida (s)</span>
                      <input
                        type="number"
                        min={0}
                        max={5}
                        step={0.2}
                        value={doc.audio.fadeOut}
                        onChange={(e) =>
                          onUpdateDocument((prev) => ({
                            ...prev,
                            audio: { ...prev.audio, fadeOut: Number(e.target.value) },
                          }))
                        }
                        className="w-full px-2 py-1 rounded border bg-transparent font-mono-tabular"
                        style={{ borderColor: 'var(--border-strong)' }}
                      />
                    </label>
                  </div>

                  <label className="flex items-center justify-between text-xs pt-1 cursor-pointer">
                    <span>Sonidos de interacción</span>
                    <input
                      type="checkbox"
                      checked={doc.audio.sfxEnabled}
                      onChange={(e) =>
                        onUpdateDocument((prev) => ({
                          ...prev,
                          audio: { ...prev.audio, sfxEnabled: e.target.checked },
                        }))
                      }
                      className="accent-[#C9A24D] w-4 h-4"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => audioEngine.startMixPlayback(doc.audio, doc.duration)}
                    className="w-full py-2 rounded-lg text-xs font-semibold bg-[#C9A24D] text-[#0E2F24]"
                  >
                    Escuchar mezcla ({doc.duration}s)
                  </button>

                  <div
                    className="p-2.5 rounded-lg border text-[11px]"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                  >
                    <div className="font-semibold text-[var(--text-primary)]">Gabon Beats</div>
                    <div>{t.gabonBeatsNote}</div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}

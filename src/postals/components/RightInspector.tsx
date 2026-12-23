import { TextStyles } from './DesignTools';
import { Personalize } from './Personalize';
import { useRef, useState } from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  Copy,
  Trash2,
  X,
  Upload,
} from 'lucide-react';
import type {
  AnimationType,
  CanvasItem,
  CraftMaterial,
  Language,
  PhotoMaskType,
  ProjectDocument,
  TextEffectType,
} from '../types/document';
import type { AlignMode } from '../engine/documentOps';
import { rotateByStep } from '../engine/transformMath';
import { TRANSLATIONS } from '../i18n/translations';
import { getAssetById } from '../assets/svgLibrary';
import { blobToDataUrl, saveBinaryBlob } from '../storage/projectDb';
import { sharedImageCache } from '../engine/renderer';
import { FontPicker } from './FontPicker';

interface RightInspectorProps {
  lang: Language;
  doc: ProjectDocument;
  selectedIds: string[];
  open: boolean;
  onClose: () => void;
  onUpdateDocument: (updater: (prev: ProjectDocument) => ProjectDocument) => void;
  onAlign: (mode: AlignMode) => void;
  onDistribute: (axis: 'horizontal' | 'vertical') => void;
  onPreviewMotion?: () => void;
  onDeleteSelected?: () => void;
  onDuplicateSelected?: () => void;
  onClearCanvas?: () => void;
}

const FESTIVE_SWATCHES = [
  { hex: '#FAF7F0', label: 'Nieve cálida' },
  { hex: '#DFC075', label: 'Dorado champán' },
  { hex: '#B91C2E', label: 'Rojo cereza' },
  { hex: '#0E2F24', label: 'Verde abeto' },
  { hex: '#0D1B2A', label: 'Azul noche' },
];

export function RightInspector({
  lang,
  doc,
  selectedIds,
  open,
  onClose,
  onUpdateDocument,
  onAlign,
  onDistribute,
  onPreviewMotion,
  onDeleteSelected,
  onDuplicateSelected,
  onClearCanvas,
}: RightInspectorProps) {
  const t = TRANSLATIONS[lang];
  const faceUploadRef = useRef<HTMLInputElement | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  if (!open) return null;

  const selectedItems = doc.items.filter((i) => selectedIds.includes(i.id));
  const item: CanvasItem | undefined = selectedItems[0];

  const patchItem = (patch: Partial<CanvasItem>) => {
    if (!item) return;
    onUpdateDocument((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === item.id ? ({ ...it, ...patch } as CanvasItem) : it)),
    }));
  };

  const handleFacePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !item || item.type !== 'svg') return;
    await saveBinaryBlob(file, file.name);
    const dataUrl = await blobToDataUrl(file);
    sharedImageCache.ensureLoaded(dataUrl, dataUrl);
    patchItem({ facePhotoKey: dataUrl } as Partial<CanvasItem>);
    e.target.value = '';
  };

  const svgManifest = item?.type === 'svg' ? getAssetById(item.assetId) : undefined;

  return (
    <aside
      aria-label={t.inspectorTitle}
      className="fixed inset-x-0 bottom-[56px] max-h-[62vh] rounded-t-2xl border-t shadow-2xl md:inset-x-auto md:top-[52px] md:bottom-0 md:right-0 md:max-h-none md:rounded-none md:border-t-0 md:w-[276px] lg:static lg:h-full lg:w-[268px] lg:shadow-none shrink-0 md:border-l flex flex-col overflow-hidden z-30 lg:z-10"
      style={{ backgroundColor: 'var(--bg-panel)', borderColor: 'var(--border-subtle)' }}
    >
      <div className="md:hidden w-10 h-1 rounded-full bg-black/20 mx-auto mt-2 shrink-0" aria-hidden="true" />
      <div
        className="flex items-center justify-between px-4 py-3 border-b shrink-0"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <h2 className="text-sm font-semibold truncate">
          {item ? `${t.inspectorTitle} · ${item.name}` : t.canvasSettings}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Ocultar inspector de propiedades"
          className="p-1 rounded-md hover:bg-black/10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {!item ? (
          <div className="space-y-3 text-xs">
            <Personalize doc={doc} lang={lang} onUpdateDocument={onUpdateDocument} />
            <TextStyles doc={doc} lang={lang} update={onUpdateDocument} />
            <div className="font-semibold">Resumen de la composición</div>
            <div className="grid grid-cols-2 gap-2 font-mono-tabular">
              <div className="p-2 rounded-lg bg-black/5">
                <div className="text-[10px] opacity-60">Ancho</div>
                <div>{doc.width} px</div>
              </div>
              <div className="p-2 rounded-lg bg-black/5">
                <div className="text-[10px] opacity-60">Alto</div>
                <div>{doc.height} px</div>
              </div>
              <div className="p-2 rounded-lg bg-black/5">
                <div className="text-[10px] opacity-60">Capas</div>
                <div>{doc.items.length}</div>
              </div>
              <div className="p-2 rounded-lg bg-black/5">
                <div className="text-[10px] opacity-60">Duración</div>
                <div>{doc.duration}s</div>
              </div>
            </div>
            <p className="leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Haz clic en cualquier elemento del lienzo para editar su color, opacidad, tamaño, rotación, bordes, sombras o animación.
            </p>
            {onClearCanvas && doc.items.length > 0 && (
              <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-red-600 border border-red-500/30 hover:bg-red-500/10 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Vaciar todos los elementos ({doc.items.length})
                  </button>
                ) : (
                  <div className="space-y-1.5 p-2 rounded-lg bg-red-500/10 border border-red-500/25">
                    <div className="text-[11px] font-semibold text-red-700">
                      ¿Eliminar los {doc.items.length} elementos del lienzo?
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="py-1.5 rounded-md text-[11px] font-medium bg-black/5 hover:bg-black/10"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClearCanvas();
                          setConfirmClear(false);
                        }}
                        className="py-1.5 rounded-md text-[11px] font-semibold bg-[#C81E32] text-white hover:bg-[#A61728]"
                      >
                        Sí, vaciar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Instant Duplicate & Delete Bar */}
            {(onDuplicateSelected || onDeleteSelected) && (
              <div className="grid grid-cols-2 gap-1.5">
                {onDuplicateSelected && (
                  <button
                    type="button"
                    onClick={onDuplicateSelected}
                    className="py-2 px-2.5 rounded-lg text-xs font-semibold bg-black/5 hover:bg-[#C9A24D]/20 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Duplicar
                  </button>
                )}
                {onDeleteSelected && (
                  <button
                    type="button"
                    onClick={onDeleteSelected}
                    data-testid="inspector-delete-btn"
                    className="py-2 px-2.5 rounded-lg text-xs font-semibold text-white bg-[#C81E32] hover:bg-[#A61728] flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Eliminar
                  </button>
                )}
              </div>
            )}

            {/* Alignment & Distribution */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold opacity-70">Alinear</div>
              <div className="grid grid-cols-6 gap-1">
                {[
                  { mode: 'left' as const, icon: AlignStartVertical, label: 'Alinear izquierda' },
                  { mode: 'centerX' as const, icon: AlignCenterVertical, label: 'Centrar horizontal' },
                  { mode: 'right' as const, icon: AlignEndVertical, label: 'Alinear derecha' },
                  { mode: 'top' as const, icon: AlignStartHorizontal, label: 'Alinear arriba' },
                  { mode: 'centerY' as const, icon: AlignCenterHorizontal, label: 'Centrar vertical' },
                  { mode: 'bottom' as const, icon: AlignEndHorizontal, label: 'Alinear abajo' },
                ].map((al) => {
                  const Icon = al.icon;
                  return (
                    <button
                      key={al.mode}
                      type="button"
                      onClick={() => onAlign(al.mode)}
                      aria-label={al.label}
                      className="p-1.5 rounded-md bg-black/5 hover:bg-[#C9A24D]/20 flex items-center justify-center"
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>
              {selectedIds.length >= 3 && (
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onDistribute('horizontal')}
                    className="py-1 rounded text-[11px] bg-black/5 hover:bg-black/10"
                  >
                    Distribuir H
                  </button>
                  <button
                    type="button"
                    onClick={() => onDistribute('vertical')}
                    className="py-1 rounded text-[11px] bg-black/5 hover:bg-black/10"
                  >
                    Distribuir V
                  </button>
                </div>
              )}
            </div>

            {/* Position, Size, Rotation, Opacity */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="space-y-1">
                <span className="text-[11px] opacity-70">X</span>
                <input
                  type="number"
                  value={Math.round(item.x)}
                  onChange={(e) => patchItem({ x: Number(e.target.value) })}
                  className="w-full px-2 py-1 rounded border bg-transparent font-mono-tabular"
                  style={{ borderColor: 'var(--border-strong)' }}
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] opacity-70">Y</span>
                <input
                  type="number"
                  value={Math.round(item.y)}
                  onChange={(e) => patchItem({ y: Number(e.target.value) })}
                  className="w-full px-2 py-1 rounded border bg-transparent font-mono-tabular"
                  style={{ borderColor: 'var(--border-strong)' }}
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] opacity-70">Ancho</span>
                <input
                  type="number"
                  min={20}
                  value={Math.round(item.width)}
                  onChange={(e) => patchItem({ width: Math.max(20, Number(e.target.value)) })}
                  className="w-full px-2 py-1 rounded border bg-transparent font-mono-tabular"
                  style={{ borderColor: 'var(--border-strong)' }}
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] opacity-70">Alto</span>
                <input
                  type="number"
                  min={20}
                  value={Math.round(item.height)}
                  onChange={(e) => patchItem({ height: Math.max(20, Number(e.target.value)) })}
                  className="w-full px-2 py-1 rounded border bg-transparent font-mono-tabular"
                  style={{ borderColor: 'var(--border-strong)' }}
                />
              </label>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">Rotación</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={-180}
                    max={180}
                    aria-label="Ángulo de rotación en grados"
                    value={Math.round(item.rotation)}
                    onChange={(e) => patchItem({ rotation: Number(e.target.value) })}
                    className="w-14 px-1.5 py-0.5 rounded border bg-transparent text-right font-mono-tabular text-xs"
                    style={{ borderColor: 'var(--border-strong)' }}
                  />
                  <span className="text-[11px] opacity-70">°</span>
                </div>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                value={Math.round(item.rotation)}
                onChange={(e) => patchItem({ rotation: Number(e.target.value) })}
                className="w-full studio-range"
              />
              <div className="grid grid-cols-5 gap-1">
                {[
                  { label: '-90°', next: rotateByStep(item.rotation, -90) },
                  { label: '-15°', next: rotateByStep(item.rotation, -15) },
                  { label: '0°', next: 0 },
                  { label: '+15°', next: rotateByStep(item.rotation, 15) },
                  { label: '+90°', next: rotateByStep(item.rotation, 90) },
                ].map((step) => (
                  <button
                    key={step.label}
                    type="button"
                    onClick={() => patchItem({ rotation: step.next })}
                    className={`py-1 rounded-md text-[10px] font-mono-tabular font-semibold transition-colors ${
                      step.label === '0°' && Math.round(item.rotation) === 0
                        ? 'bg-[#0E2F24] text-[#FAF7F0]'
                        : 'bg-black/5 hover:bg-[#C9A24D]/25'
                    }`}
                  >
                    {step.label}
                  </button>
                ))}
              </div>

              <label className="flex justify-between pt-1">
                <span>Opacidad</span>
                <span className="font-mono-tabular">{Math.round(item.opacity * 100)}%</span>
              </label>
              <input
                type="range"
                min={5}
                max={100}
                value={Math.round(item.opacity * 100)}
                onChange={(e) => patchItem({ opacity: Number(e.target.value) / 100 })}
                className="w-full studio-range"
              />
            </div>

            {/* TEXT PROPERTIES */}
            {item.type === 'text' && (
              <div className="space-y-2.5 pt-2 border-t text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                <label className="block space-y-1">
                  <span className="font-semibold">Texto</span>
                  <textarea
                    rows={3}
                    value={item.text}
                    onChange={(e) => patchItem({ text: e.target.value })}
                    className="w-full p-2 rounded-lg border bg-transparent text-xs resize-none"
                    style={{ borderColor: 'var(--border-strong)' }}
                  />
                </label>

                <div className="space-y-1">
                  <span className="font-semibold block">Tipografía</span>
                  <FontPicker
                    value={item.fontFamily}
                    onChange={(fontFamily) => patchItem({ fontFamily })}
                  />
                </div>

                {/* Quick Style Toggles: Bold, Italic, Uppercase */}
                <div className="grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      patchItem({ fontWeight: item.fontWeight === '700' ? '400' : '700' })
                    }
                    className={`py-1.5 rounded-md text-xs font-bold transition-colors ${
                      item.fontWeight === '700' ? 'bg-[#0E2F24] text-[#FAF7F0]' : 'bg-black/5 hover:bg-black/10'
                    }`}
                  >
                    B Negrita
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      patchItem({ fontStyle: item.fontStyle === 'italic' ? 'normal' : 'italic' })
                    }
                    className={`py-1.5 rounded-md text-xs italic transition-colors ${
                      item.fontStyle === 'italic' ? 'bg-[#0E2F24] text-[#FAF7F0]' : 'bg-black/5 hover:bg-black/10'
                    }`}
                  >
                    I Cursiva
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const isUpper = item.text === item.text.toUpperCase();
                      patchItem({
                        text: isUpper
                          ? item.text.charAt(0).toUpperCase() + item.text.slice(1).toLowerCase()
                          : item.text.toUpperCase(),
                      });
                    }}
                    className="py-1.5 rounded-md text-[11px] font-semibold bg-black/5 hover:bg-[#C9A24D]/20 transition-colors"
                  >
                    AA / Aa
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span>Tamaño</span>
                    <input
                      type="number"
                      min={12}
                      max={220}
                      value={item.fontSize}
                      onChange={(e) => patchItem({ fontSize: Number(e.target.value) })}
                      className="w-full px-2 py-1 rounded border bg-transparent font-mono-tabular"
                      style={{ borderColor: 'var(--border-strong)' }}
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Color</span>
                    <input
                      type="color"
                      value={item.fill}
                      onChange={(e) => patchItem({ fill: e.target.value })}
                      className="w-full h-8 rounded cursor-pointer border"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-1.5" aria-label="Paleta navideña rápida">
                  {FESTIVE_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => patchItem({ fill: sw.hex })}
                      title={sw.label}
                      aria-label={`Color ${sw.label}`}
                      className="w-6 h-6 rounded-md border border-black/15 transition-transform hover:scale-110"
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1">
                  {(['left', 'center', 'right'] as const).map((al) => (
                    <button
                      key={al}
                      type="button"
                      onClick={() => patchItem({ align: al })}
                      className={`py-1 rounded text-[11px] capitalize ${
                        item.align === al ? 'bg-[#C9A24D] text-[#0E2F24] font-semibold' : 'bg-black/5'
                      }`}
                    >
                      {al === 'left' ? 'Izq' : al === 'center' ? 'Centro' : 'Der'}
                    </button>
                  ))}
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold">Efecto tipográfico</span>
                  <select
                    value={item.textEffect}
                    onChange={(e) => patchItem({ textEffect: e.target.value as TextEffectType })}
                    className="w-full px-2 py-1.5 rounded-lg border bg-transparent text-xs"
                    style={{ borderColor: 'var(--border-strong)' }}
                  >
                    <option value="none">Clásico</option>
                    <option value="gold">Dorado metálico</option>
                    <option value="gradient">Degradado</option>
                    <option value="emboss">Relieve</option>
                    <option value="neon">Neón luminoso</option>
                  </select>
                </label>

                <label className="flex justify-between">
                  <span>Texto curvo</span>
                  <span className="font-mono-tabular">{item.curveRadius}</span>
                </label>
                <input
                  type="range"
                  min={-600}
                  max={600}
                  step={20}
                  value={item.curveRadius}
                  onChange={(e) => patchItem({ curveRadius: Number(e.target.value) })}
                  className="w-full studio-range"
                />

                <label className="flex justify-between">
                  <span>Espaciado letras</span>
                  <span className="font-mono-tabular">{item.letterSpacing}px</span>
                </label>
                <input
                  type="range"
                  min={-2}
                  max={16}
                  value={item.letterSpacing}
                  onChange={(e) => patchItem({ letterSpacing: Number(e.target.value) })}
                  className="w-full studio-range"
                />

                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span>Contorno</span>
                    <input
                      type="number"
                      min={0}
                      max={14}
                      value={item.strokeWidth}
                      onChange={(e) => patchItem({ strokeWidth: Number(e.target.value) })}
                      className="w-full px-2 py-1 rounded border bg-transparent font-mono-tabular"
                      style={{ borderColor: 'var(--border-strong)' }}
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Color borde</span>
                    <input
                      type="color"
                      value={item.strokeColor}
                      onChange={(e) => patchItem({ strokeColor: e.target.value })}
                      className="w-full h-8 rounded cursor-pointer border"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* SVG EDITABLE COLORS OR STORYBOOK ILLUSTRATION + FACE PHOTO SLOT */}
            {item.type === 'svg' && svgManifest && (
              <div className="space-y-2.5 pt-2 border-t text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                {svgManifest.imageUrl ? (
                  <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    Ilustración de estudio pintada a mano con recorte transparente. Puedes cambiar su tamaño, rotarla, voltearla, añadir sombra o animarla en un clic.
                  </p>
                ) : (
                  <>
                    <div className="font-semibold">Colores editables del recurso</div>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(svgManifest.defaultColors).map(([key, defVal]) => (
                        <label key={key} className="space-y-1">
                          <span className="text-[11px] capitalize opacity-75">{key}</span>
                          <input
                            type="color"
                            value={item.colorOverrides[key] || defVal}
                            onChange={(e) =>
                              patchItem({
                                colorOverrides: { ...item.colorOverrides, [key]: e.target.value },
                              } as Partial<CanvasItem>)
                            }
                            className="w-full h-8 rounded cursor-pointer border"
                          />
                        </label>
                      ))}
                    </div>
                  </>
                )}

                {svgManifest.hasFaceSlot && (
                  <div className="pt-2">
                    <input
                      ref={faceUploadRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFacePhotoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => faceUploadRef.current?.click()}
                      className="w-full py-2 px-3 rounded-lg text-xs font-semibold text-white flex items-center justify-center gap-1.5"
                      style={{ backgroundColor: 'var(--accent-primary)' }}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Insertar foto en la cara
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* PHOTO PROPERTIES */}
            {item.type === 'photo' && (
              <div className="space-y-2.5 pt-2 border-t text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                <label className="block space-y-1">
                  <span className="font-semibold">Máscara</span>
                  <select
                    value={item.mask}
                    onChange={(e) => patchItem({ mask: e.target.value as PhotoMaskType } as Partial<CanvasItem>)}
                    className="w-full px-2 py-1.5 rounded-lg border bg-transparent text-xs"
                    style={{ borderColor: 'var(--border-strong)' }}
                  >
                    <option value="none">Sin máscara</option>
                    <option value="bauble">Bola navideña</option>
                    <option value="circle">Círculo</option>
                    <option value="star">Estrella</option>
                    <option value="heart">Corazón</option>
                    <option value="rounded">Redondeada</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="font-semibold">Marco</span>
                  <select
                    value={item.frameStyle}
                    onChange={(e) =>
                      patchItem({ frameStyle: e.target.value as 'none' | 'gold' | 'polaroid' } as Partial<CanvasItem>)
                    }
                    className="w-full px-2 py-1.5 rounded-lg border bg-transparent text-xs"
                    style={{ borderColor: 'var(--border-strong)' }}
                  >
                    <option value="none">Ninguno</option>
                    <option value="gold">Dorado elegante</option>
                    <option value="polaroid">Polaroid navideña</option>
                  </select>
                </label>

                <label className="flex justify-between">
                  <span>Zoom recorte</span>
                  <span className="font-mono-tabular">{item.cropZoom.toFixed(1)}x</span>
                </label>
                <input
                  type="range"
                  min={10}
                  max={30}
                  value={Math.round(item.cropZoom * 10)}
                  onChange={(e) => patchItem({ cropZoom: Number(e.target.value) / 10 } as Partial<CanvasItem>)}
                  className="w-full studio-range"
                />

                {(['cropX', 'cropY'] as const).map(axis => (
                  <label key={axis} className="block">
                    <span>{lang === 'es' ? 'Encuadre' : lang === 'eu' ? 'Enkoadraketa' : 'Crop'} {axis.slice(-1)}</span>
                    <input type="range" min={-50} max={50} value={Math.round(item[axis] * 100)}
                      onChange={event => patchItem({ [axis]: Number(event.target.value) / 100 })}
                      className="w-full studio-range mt-2" />
                  </label>
                ))}
                <button className="w-full py-2 bg-black/5 rounded-lg"
                  onClick={() => patchItem({ cropX: 0, cropY: 0, cropZoom: 1 })}>
                  {lang === 'es' ? 'Centrar y ajustar' : lang === 'eu' ? 'Erdiratu' : 'Reset crop'}
                </button>

                <label className="flex justify-between">
                  <span>Brillo</span>
                  <span className="font-mono-tabular">{item.filters.brightness}</span>
                </label>
                <input
                  type="range"
                  min={-60}
                  max={60}
                  value={item.filters.brightness}
                  onChange={(e) =>
                    patchItem({
                      filters: { ...item.filters, brightness: Number(e.target.value) },
                    } as Partial<CanvasItem>)
                  }
                  className="w-full studio-range"
                />

                <label className="flex justify-between">
                  <span>Contraste</span>
                  <span className="font-mono-tabular">{item.filters.contrast}</span>
                </label>
                <input
                  type="range"
                  min={-60}
                  max={60}
                  value={item.filters.contrast}
                  onChange={(e) =>
                    patchItem({
                      filters: { ...item.filters, contrast: Number(e.target.value) },
                    } as Partial<CanvasItem>)
                  }
                  className="w-full studio-range"
                />

                <label className="flex justify-between">
                  <span>Saturación</span>
                  <span className="font-mono-tabular">{item.filters.saturation}</span>
                </label>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={item.filters.saturation}
                  onChange={(e) =>
                    patchItem({
                      filters: { ...item.filters, saturation: Number(e.target.value) },
                    } as Partial<CanvasItem>)
                  }
                  className="w-full studio-range"
                />

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.filters.grayscale}
                      onChange={(e) =>
                        patchItem({
                          filters: { ...item.filters, grayscale: e.target.checked },
                        } as Partial<CanvasItem>)
                      }
                      className="accent-[#C9A24D]"
                    />
                    Blanco y negro
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.filters.sepia}
                      onChange={(e) =>
                        patchItem({
                          filters: { ...item.filters, sepia: e.target.checked },
                        } as Partial<CanvasItem>)
                      }
                      className="accent-[#C9A24D]"
                    />
                    Sepia
                  </label>
                </div>
              </div>
            )}

            {/* SHAPE & CRAFT MATERIAL PROPERTIES */}
            {item.type === 'shape' && (
              <div className="space-y-2.5 pt-2 border-t text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span>Relleno</span>
                    <input
                      type="color"
                      value={item.fill}
                      onChange={(e) => patchItem({ fill: e.target.value } as Partial<CanvasItem>)}
                      className="w-full h-8 rounded cursor-pointer border"
                    />
                  </label>
                  <label className="space-y-1">
                    <span>Borde</span>
                    <input
                      type="color"
                      value={item.stroke === 'transparent' ? '#DFC075' : item.stroke}
                      onChange={(e) => patchItem({ stroke: e.target.value } as Partial<CanvasItem>)}
                      className="w-full h-8 rounded cursor-pointer border"
                    />
                  </label>
                </div>

                <label className="flex justify-between">
                  <span>Grosor borde</span>
                  <span className="font-mono-tabular">{item.strokeWidth}px</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={24}
                  value={item.strokeWidth}
                  onChange={(e) => patchItem({ strokeWidth: Number(e.target.value) } as Partial<CanvasItem>)}
                  className="w-full studio-range"
                />

                <label className="block space-y-1">
                  <span className="font-semibold">Material de manualidades</span>
                  <select
                    value={item.craftMaterial}
                    onChange={(e) => patchItem({ craftMaterial: e.target.value as CraftMaterial } as Partial<CanvasItem>)}
                    className="w-full px-2 py-1.5 rounded-lg border bg-transparent text-xs"
                    style={{ borderColor: 'var(--border-strong)' }}
                  >
                    <option value="none">Liso</option>
                    <option value="paper">Papel artesanal</option>
                    <option value="cardstock">Cartulina</option>
                    <option value="felt">Fieltro cosido</option>
                    <option value="wood">Madera</option>
                    <option value="cotton">Algodón suave</option>
                    <option value="washi">Cinta washi</option>
                  </select>
                </label>
              </div>
            )}

            {/* SHADOW CONTROLS */}
            <div className="space-y-2 pt-2 border-t text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-semibold">Sombra</span>
                <input
                  type="checkbox"
                  checked={Boolean(item.shadow?.enabled)}
                  onChange={(e) =>
                    patchItem({
                      shadow: {
                        enabled: e.target.checked,
                        color: item.shadow?.color || 'rgba(0,0,0,0.3)',
                        blur: item.shadow?.blur ?? 14,
                        offsetX: item.shadow?.offsetX ?? 4,
                        offsetY: item.shadow?.offsetY ?? 6,
                      },
                    })
                  }
                  className="accent-[#C9A24D] w-4 h-4"
                />
              </label>
              {item.shadow?.enabled && (
                <>
                  <label className="flex justify-between">
                    <span>Desenfoque</span>
                    <span className="font-mono-tabular">{item.shadow.blur}px</span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={48}
                    value={item.shadow.blur}
                    onChange={(e) =>
                      patchItem({ shadow: { ...item.shadow!, blur: Number(e.target.value) } })
                    }
                    className="w-full studio-range"
                  />
                </>
              )}
            </div>

            {/* 1-CLICK QUICK ANIMATIONS */}
            <div className="space-y-2 pt-2 border-t text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="font-semibold">Animación rápida</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'none', label: 'Quieto' },
                    { id: 'popIn', label: 'Entrada' },
                    { id: 'float', label: 'Flotar' },
                    { id: 'bounce', label: 'Saltar' },
                    { id: 'swing', label: 'Mecer' },
                    { id: 'heartbeat', label: 'Latido' },
                    { id: 'sparkleTwinkle', label: 'Destello' },
                    { id: 'snowfallDrift', label: 'Brisa' },
                    { id: 'sleighFly', label: 'Vuelo' },
                  ] as Array<{ id: AnimationType; label: string }>
                ).map((preset) => {
                  const active = item.animation.type === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        patchItem({
                          animation: {
                            ...item.animation,
                            type: preset.id,
                            repeat: preset.id !== 'popIn',
                          },
                        });
                        if (preset.id !== 'none') onPreviewMotion?.();
                      }}
                      className={`py-1.5 px-1 rounded-lg text-[11px] font-medium border transition-colors ${
                        active
                          ? 'bg-[#0E2F24] text-[#FAF7F0] border-[#0E2F24]'
                          : 'bg-black/5 border-transparent hover:border-[#C9A24D]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

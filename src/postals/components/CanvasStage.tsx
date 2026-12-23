import { useEffect, useRef, useState } from 'react';
import Konva from 'konva';
import {
  Copy,
  Crown,
  FlipHorizontal,
  FlipVertical,
  Grid3x3,
  Group,
  Ungroup,
  Lock,
  Unlock,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Lightbulb,
  Gift,
  Snowflake,
  UserRound,
  Wand2,
  ImageIcon,
  ZoomIn,
  ZoomOut,
  Scan,
  RotateCw,
  RotateCcw,
} from 'lucide-react';
import type {
  Language,
  ActiveCanvasMode,
  CanvasItem,
  DrawStrokeItem,
  DrawToolType,
  MagicBrushType,
  MagicStrokeItem,
  ProjectDocument,
  ShapeItem,
  ShapeKind,
  TextItem,
} from '../types/document';
import { createDefaultAnimation } from '../types/document';
import {
  drawEnvironmentEffects,
  drawMagicStrokePrimitive,
  drawSnowglobeOverlay,
  drawStrokePrimitive,
  drawSurpriseGiftOverlay,
} from '../engine/drawPrimitives';
import { renderBackground, renderSingleItem, sharedImageCache } from '../engine/renderer';
import { computeSmartSnap } from '../engine/smartGuides';
import {
  computePointerAngleDeg,
  normalizeAngleDeg,
  rotateByStep,
  snapRotationAngle,
} from '../engine/transformMath';

export interface BrushSettings {
  drawTool: DrawToolType;
  magicBrush: MagicBrushType;
  shapeKind: ShapeKind;
  color: string;
  secondaryColor: string;
  size: number;
  opacity: number;
  texture: number;
  smoothing: number;
  symmetric: boolean;
  density: number;
  lightsOn: boolean;
  blinkSpeed: number;
}

interface CanvasStageProps {
  lang: Language;
  workspaceRef: React.RefObject<HTMLDivElement | null>;
  kids: boolean;
  doc: ProjectDocument;
  selectedIds: string[];
  onSelectIds: (ids: string[]) => void;
  onUpdateDocument: (updater: (prev: ProjectDocument) => ProjectDocument, recordHistory?: boolean) => void;
  activeMode: ActiveCanvasMode;
  brush: BrushSettings;
  onPickColor: (hex: string) => void;
  zoom: number;
  onZoomChange: (z: number) => void;
  onFitZoom?: () => void;
  showGrid?: boolean;
  onToggleGrid?: () => void;
  timeSec: number;
  isPlaying: boolean;
  shakeBoost: number;
  onShakeGlobe: () => void;
  onToggleLights: () => void;
  onTriggerSurprisePreview: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onGroup: () => void;
  onUngroup: () => void;
  onMoveLayer: (dir: 'up' | 'down') => void;
  onFlip: (axis: 'x' | 'y') => void;
  onToggleLock: () => void;
  onDropAsset?: (assetId: string, canvasX: number, canvasY: number) => void;
  onQuickDockAction?: (action: 'characters' | 'accessories' | 'lightsBrush' | 'photos' | 'magic') => void;
  t: {
    shakeGlobe: string;
    toggleLights: string;
    openGiftPreview: string;
  };
}

export function CanvasStage({
  workspaceRef, kids, lang,
  doc,
  selectedIds,
  onSelectIds,
  onUpdateDocument,
  activeMode,
  brush,
  onPickColor,
  zoom,
  onZoomChange,
  onFitZoom,
  showGrid = false,
  onToggleGrid,
  timeSec,
  isPlaying,
  shakeBoost,
  onShakeGlobe,
  onToggleLights,
  onTriggerSurprisePreview,
  onDuplicate,
  onDelete,
  onGroup,
  onUngroup,
  onMoveLayer,
  onFlip,
  onToggleLock,
  onDropAsset,
  onQuickDockAction,
  t,
}: CanvasStageProps) {
  const stageFrameRef = useRef<HTMLDivElement | null>(null);
  const stageMountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const bgLayerRef = useRef<Konva.Layer | null>(null);
  const itemsLayerRef = useRef<Konva.Layer | null>(null);
  const fxLayerRef = useRef<Konva.Layer | null>(null);
  const uiLayerRef = useRef<Konva.Layer | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const gridShapeRef = useRef<Konva.Shape | null>(null);

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [spacePressed, setSpacePressed] = useState(false);
  const [imageVersion, setImageVersion] = useState(0);
  const [rotateHud, setRotateHud] = useState<{ angle: number; snapped: boolean } | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; itemId: string } | null>(null);
  const rotateDragRef = useRef<{
    itemId: string;
    centerClientX: number;
    centerClientY: number;
    startPointerAngle: number;
    startItemRotation: number;
    latestAngle: number;
  } | null>(null);
  const [inlineEdit, setInlineEdit] = useState<{
    id: string;
    value: string;
    x: number;
    y: number;
    width: number;
    height: number;
    fontSize: number;
    fontFamily: string;
    fill: string;
    align: 'left' | 'center' | 'right';
  } | null>(null);
  const pinchRef = useRef<{ dist: number; startZoom: number } | null>(null);
  const showGridRef = useRef(showGrid);
  showGridRef.current = showGrid;

  // Refs for latest state inside imperative Konva handlers
  const docRef = useRef(doc);
  docRef.current = doc;
  const modeRef = useRef(activeMode);
  modeRef.current = activeMode;
  const brushRef = useRef(brush);
  brushRef.current = brush;
  const selectedIdsRef = useRef(selectedIds);
  selectedIdsRef.current = selectedIds;
  const timeRef = useRef(timeSec);
  timeRef.current = timeSec;
  const playingRef = useRef(isPlaying);
  playingRef.current = isPlaying;
  const shakeRef = useRef(shakeBoost);
  shakeRef.current = shakeBoost;
  const onUpdateRef = useRef(onUpdateDocument);
  onUpdateRef.current = onUpdateDocument;
  const onSelectRef = useRef(onSelectIds);
  onSelectRef.current = onSelectIds;
  const onPickColorRef = useRef(onPickColor);
  onPickColorRef.current = onPickColor;

  // Live drawing state
  const activeStrokeRef = useRef<{
    kind: 'draw' | 'magic' | 'shape' | 'animPath';
    points: number[];
    startX: number;
    startY: number;
    seed: number;
  } | null>(null);
  const isPanningRef = useRef<{ startX: number; startY: number; panX: number; panY: number } | null>(null);
  const marqueeRef = useRef<{ startX: number; startY: number; rect: Konva.Rect } | null>(null);

  // Preload SVG and Photo assets whenever items change
  useEffect(() => {
    let active = true;
    sharedImageCache.preloadDocument(doc).then(() => {
      if (active) setImageVersion((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, [doc.items, doc.background.scene]);

  // Spacebar pan shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        setSpacePressed(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpacePressed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Initialize Konva Stage once
  useEffect(() => {
    if (!stageMountRef.current) return;
    const stage = new Konva.Stage({
      container: stageMountRef.current,
      width: docRef.current.width,
      height: docRef.current.height,
    });

    const bgLayer = new Konva.Layer({ listening: false });
    const itemsLayer = new Konva.Layer();
    const fxLayer = new Konva.Layer({ listening: false });
    const uiLayer = new Konva.Layer();

    const transformer = new Konva.Transformer({
      rotateEnabled: true,
      rotationSnaps: [-180, -135, -90, -45, 0, 45, 90, 135, 180],
      rotationSnapTolerance: 6,
      rotateAnchorOffset: 34,
      rotateAnchorCursor: 'grab',
      enabledAnchors: [
        'top-left',
        'top-center',
        'top-right',
        'middle-right',
        'middle-left',
        'bottom-left',
        'bottom-center',
        'bottom-right',
      ],
      borderStroke: '#C9A24D',
      borderStrokeWidth: 2,
      anchorStroke: '#0E2F24',
      anchorFill: '#FAF7F0',
      anchorSize: 11,
      anchorCornerRadius: 5,
      padding: 4,
      keepRatio: false,
    });
    uiLayer.add(transformer);

    // Live stroke preview shape on UI layer
    const livePreviewShape = new Konva.Shape({
      listening: false,
      sceneFunc: (ctx) => {
        const active = activeStrokeRef.current;
        if (!active || active.points.length < 2) return;
        const b = brushRef.current;
        const nativeCtx = ctx._context as CanvasRenderingContext2D;
        if (active.kind === 'draw') {
          const tempStroke: DrawStrokeItem = {
            id: 'preview',
            name: 'preview',
            type: 'stroke',
            x: 0,
            y: 0,
            width: docRef.current.width,
            height: docRef.current.height,
            rotation: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: b.opacity,
            visible: true,
            locked: false,
            tool: b.drawTool,
            points: active.points,
            color: b.color,
            size: b.size,
            texture: b.texture,
            smoothing: b.smoothing,
            symmetric: b.symmetric,
            animation: createDefaultAnimation(),
          };
          drawStrokePrimitive(nativeCtx, tempStroke, docRef.current.width);
        } else if (active.kind === 'magic') {
          const tempMagic: MagicStrokeItem = {
            id: 'preview',
            name: 'preview',
            type: 'magic',
            x: 0,
            y: 0,
            width: docRef.current.width,
            height: docRef.current.height,
            rotation: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: 1,
            visible: true,
            locked: false,
            brush: b.magicBrush,
            points: active.points,
            color: b.color,
            secondaryColor: b.secondaryColor,
            size: b.size,
            density: b.density,
            seed: active.seed,
            lightsOn: b.lightsOn,
            blinkSpeed: b.blinkSpeed,
            animation: createDefaultAnimation(),
          };
          drawMagicStrokePrimitive(nativeCtx, tempMagic, timeRef.current, docRef.current.effects.lightsOn);
        } else if (active.kind === 'animPath') {
          nativeCtx.save();
          nativeCtx.strokeStyle = '#DFC075';
          nativeCtx.lineWidth = 3;
          nativeCtx.setLineDash([8, 6]);
          nativeCtx.beginPath();
          nativeCtx.moveTo(active.points[0], active.points[1]);
          for (let i = 2; i < active.points.length; i += 2) {
            nativeCtx.lineTo(active.points[i], active.points[i + 1]);
          }
          nativeCtx.stroke();
          nativeCtx.restore();
        } else if (active.kind === 'shape' && active.points.length >= 4) {
          const x = Math.min(active.startX, active.points[2]);
          const y = Math.min(active.startY, active.points[3]);
          const w = Math.abs(active.points[2] - active.startX);
          const h = Math.abs(active.points[3] - active.startY);
          nativeCtx.save();
          nativeCtx.strokeStyle = '#DFC075';
          nativeCtx.fillStyle = `${b.color}55`;
          nativeCtx.lineWidth = 2;
          nativeCtx.setLineDash([6, 4]);
          nativeCtx.fillRect(x, y, w, h);
          nativeCtx.strokeRect(x, y, w, h);
          nativeCtx.restore();
        }
      },
    });
    uiLayer.add(livePreviewShape);

    // Composition Grid & Print Safe-Margin Overlay (UI-only, never exported)
    const gridShape = new Konva.Shape({
      listening: false,
      sceneFunc: (ctx) => {
        if (!showGridRef.current) return;
        const w = docRef.current.width;
        const h = docRef.current.height;
        const m = Math.round(Math.min(w, h) * 0.04);
        const nativeCtx = ctx._context as CanvasRenderingContext2D;
        nativeCtx.save();
        // Rule-of-thirds lines
        nativeCtx.strokeStyle = 'rgba(223, 192, 117, 0.32)';
        nativeCtx.lineWidth = 1;
        nativeCtx.setLineDash([4, 6]);
        for (const frac of [1 / 3, 2 / 3]) {
          nativeCtx.beginPath();
          nativeCtx.moveTo(w * frac, 0);
          nativeCtx.lineTo(w * frac, h);
          nativeCtx.stroke();
          nativeCtx.beginPath();
          nativeCtx.moveTo(0, h * frac);
          nativeCtx.lineTo(w, h * frac);
          nativeCtx.stroke();
        }
        // Center cross hair
        nativeCtx.strokeStyle = 'rgba(223, 192, 117, 0.45)';
        nativeCtx.setLineDash([8, 6]);
        nativeCtx.beginPath();
        nativeCtx.moveTo(w / 2, 0);
        nativeCtx.lineTo(w / 2, h);
        nativeCtx.moveTo(0, h / 2);
        nativeCtx.lineTo(w, h / 2);
        nativeCtx.stroke();
        // Print safe-margin box
        nativeCtx.strokeStyle = 'rgba(250, 247, 240, 0.35)';
        nativeCtx.setLineDash([6, 4]);
        nativeCtx.strokeRect(m, m, w - m * 2, h - m * 2);
        nativeCtx.restore();
      },
    });
    uiLayer.add(gridShape);
    gridShapeRef.current = gridShape;

    // Smart snapping guides layer nodes
    const guideV = new Konva.Line({
      points: [0, 0, 0, 0],
      stroke: '#DFC075',
      strokeWidth: 1.5,
      dash: [6, 4],
      visible: false,
      listening: false,
    });
    const guideH = new Konva.Line({
      points: [0, 0, 0, 0],
      stroke: '#DFC075',
      strokeWidth: 1.5,
      dash: [6, 4],
      visible: false,
      listening: false,
    });
    uiLayer.add(guideV, guideH);

    stage.add(bgLayer, itemsLayer, fxLayer, uiLayer);

    // Pointer interaction handlers on Konva Stage
    const getCanvasPointer = () => {
      const pos = stage.getPointerPosition();
      if (!pos) return null;
      const sx = stage.scaleX() || 1;
      const sy = stage.scaleY() || 1;
      return { x: pos.x / sx, y: pos.y / sy };
    };

    stage.on('mousedown touchstart', (e) => {
      const mode = modeRef.current;
      const pt = getCanvasPointer();
      if (!pt) return;

      if (mode === 'eyedropper') {
        // Sample pixel color directly from stage composite canvas
        const tempCanvas = stage.toCanvas({ pixelRatio: 1 });
        const tctx = tempCanvas.getContext('2d');
        if (tctx) {
          const px = tctx.getImageData(Math.round(pt.x * (stage.scaleX() || 1)), Math.round(pt.y * (stage.scaleY() || 1)), 1, 1).data;
          const hex = `#${[px[0], px[1], px[2]].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
          onPickColorRef.current(hex);
        }
        return;
      }

      if (mode === 'fill') {
        const clickedId = e.target !== stage ? e.target.id() : '';
        if (clickedId) {
          onUpdateRef.current((prev) => ({
            ...prev,
            items: prev.items.map((it) => {
              if (it.id !== clickedId) return it;
              if (it.type === 'shape') return { ...it, fill: brushRef.current.color };
              if (it.type === 'text') return { ...it, fill: brushRef.current.color };
              return it;
            }),
          }));
        } else {
          onUpdateRef.current((prev) => ({
            ...prev,
            background: { ...prev.background, scene: undefined, kind: 'solid', color: brushRef.current.color },
          }));
        }
        return;
      }

      if (mode === 'draw' || mode === 'magic' || mode === 'animPath') {
        activeStrokeRef.current = {
          kind: mode,
          points: [pt.x, pt.y],
          startX: pt.x,
          startY: pt.y,
          seed: Math.floor(Math.random() * 99999),
        };
        uiLayer.batchDraw();
        return;
      }

      if (mode === 'shape') {
        activeStrokeRef.current = {
          kind: 'shape',
          points: [pt.x, pt.y, pt.x, pt.y],
          startX: pt.x,
          startY: pt.y,
          seed: 1,
        };
        uiLayer.batchDraw();
        return;
      }

      // Select mode: click empty background -> start marquee or deselect
      if (e.target === stage) {
        onSelectRef.current([]);
        const rect = new Konva.Rect({
          x: pt.x,
          y: pt.y,
          width: 0,
          height: 0,
          fill: 'rgba(201,162,77,0.14)',
          stroke: '#C9A24D',
          strokeWidth: 1.5,
          dash: [4, 4],
          listening: false,
        });
        uiLayer.add(rect);
        marqueeRef.current = { startX: pt.x, startY: pt.y, rect };
      }
    });

    stage.on('mousemove touchmove', () => {
      const pt = getCanvasPointer();
      if (!pt) return;

      if (activeStrokeRef.current) {
        const cur = activeStrokeRef.current;
        if (cur.kind === 'shape') {
          cur.points = [cur.startX, cur.startY, pt.x, pt.y];
        } else {
          const lastX = cur.points[cur.points.length - 2];
          const lastY = cur.points[cur.points.length - 1];
          if (Math.hypot(pt.x - lastX, pt.y - lastY) >= 3) {
            cur.points.push(pt.x, pt.y);
          }
        }
        uiLayer.batchDraw();
        return;
      }

      if (marqueeRef.current) {
        const m = marqueeRef.current;
        m.rect.setAttrs({
          x: Math.min(m.startX, pt.x),
          y: Math.min(m.startY, pt.y),
          width: Math.abs(pt.x - m.startX),
          height: Math.abs(pt.y - m.startY),
        });
        uiLayer.batchDraw();
      }
    });

    const finalizePointer = () => {
      if (activeStrokeRef.current) {
        const cur = activeStrokeRef.current;
        activeStrokeRef.current = null;
        const b = brushRef.current;

        if (cur.kind === 'draw' && cur.points.length >= 2) {
          const newStroke: DrawStrokeItem = {
            id: `str_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
            name: `Trazo ${b.drawTool}`,
            type: 'stroke',
            x: 0,
            y: 0,
            width: docRef.current.width,
            height: docRef.current.height,
            rotation: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: b.opacity,
            visible: true,
            locked: false,
            tool: b.drawTool,
            points: cur.points,
            color: b.color,
            size: b.size,
            texture: b.texture,
            smoothing: b.smoothing,
            symmetric: b.symmetric,
            animation: createDefaultAnimation(),
          };
          onUpdateRef.current((prev) => ({ ...prev, items: [...prev.items, newStroke] }));
        } else if (cur.kind === 'magic' && cur.points.length >= 4) {
          const newMagic: MagicStrokeItem = {
            id: `mag_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
            name: `Pincel ${b.magicBrush}`,
            type: 'magic',
            x: 0,
            y: 0,
            width: docRef.current.width,
            height: docRef.current.height,
            rotation: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: 1,
            visible: true,
            locked: false,
            brush: b.magicBrush,
            points: cur.points,
            color: b.color,
            secondaryColor: b.secondaryColor,
            size: b.size,
            density: b.density,
            seed: cur.seed,
            lightsOn: b.lightsOn,
            blinkSpeed: b.blinkSpeed,
            animation: createDefaultAnimation(),
          };
          onUpdateRef.current((prev) => ({ ...prev, items: [...prev.items, newMagic] }));
        } else if (cur.kind === 'shape' && cur.points.length >= 4) {
          const x = Math.min(cur.startX, cur.points[2]);
          const y = Math.min(cur.startY, cur.points[3]);
          const w = Math.max(40, Math.abs(cur.points[2] - cur.startX));
          const h = Math.max(40, Math.abs(cur.points[3] - cur.startY));
          const newShape: ShapeItem = {
            id: `shp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
            name: `Forma ${b.shapeKind}`,
            type: 'shape',
            shapeKind: b.shapeKind,
            x: Math.round(x),
            y: Math.round(y),
            width: Math.round(w),
            height: Math.round(h),
            rotation: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: b.opacity,
            visible: true,
            locked: false,
            fill: b.color,
            stroke: b.secondaryColor,
            strokeWidth: b.shapeKind === 'line' || b.shapeKind === 'curve' ? Math.max(4, b.size * 0.5) : 0,
            cornerRadius: 12,
            sides: 6,
            craftMaterial: 'none',
            animation: createDefaultAnimation(),
          };
          onUpdateRef.current((prev) => ({ ...prev, items: [...prev.items, newShape] }));
          onSelectRef.current([newShape.id]);
        } else if (cur.kind === 'animPath' && cur.points.length >= 4 && selectedIdsRef.current.length > 0) {
          const targetId = selectedIdsRef.current[0];
          onUpdateRef.current((prev) => ({
            ...prev,
            items: prev.items.map((it) =>
              it.id === targetId
                ? {
                    ...it,
                    animation: {
                      ...it.animation,
                      type: 'followPath',
                      pathPoints: cur.points,
                    },
                  }
                : it
            ),
          }));
        }
        uiLayer.batchDraw();
      }

      if (marqueeRef.current) {
        const m = marqueeRef.current;
        const box = m.rect.getClientRect();
        m.rect.destroy();
        marqueeRef.current = null;
        if (box.width > 8 && box.height > 8) {
          const hitIds: string[] = [];
          itemsLayer.getChildren().forEach((node) => {
            if (!node.listening()) return;
            const nbox = node.getClientRect();
            const intersects = !(
              nbox.x > box.x + box.width ||
              nbox.x + nbox.width < box.x ||
              nbox.y > box.y + box.height ||
              nbox.y + nbox.height < box.y
            );
            if (intersects && node.id()) hitIds.push(node.id());
          });
          onSelectRef.current(hitIds);
        }
        uiLayer.batchDraw();
      }
    };

    stage.on('mouseup touchend', finalizePointer);

    // Store smart guides on stage for drag snapping
    stage.setAttr('guideV', guideV);
    stage.setAttr('guideH', guideH);

    stageRef.current = stage;
    bgLayerRef.current = bgLayer;
    itemsLayerRef.current = itemsLayer;
    fxLayerRef.current = fxLayer;
    uiLayerRef.current = uiLayer;
    transformerRef.current = transformer;

    return () => {
      stage.destroy();
      stageRef.current = null;
    };
  }, []);

  useEffect(() => {
    const area = workspaceRef.current;
    if (!area || !onFitZoom) return;
    const observer = new ResizeObserver(() => {
      onFitZoom();
      setPan({ x: 0, y: 0 });
    });
    observer.observe(area);
    return () => observer.disconnect();
  }, [workspaceRef, onFitZoom]);

  // Sync Stage dimensions & zoom scale
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.width(Math.round(doc.width * zoom));
    stage.height(Math.round(doc.height * zoom));
    stage.scale({ x: zoom, y: zoom });
    stage.batchDraw();
  }, [doc.width, doc.height, zoom]);

  // Redraw UI grid overlay when showGrid toggles
  useEffect(() => {
    uiLayerRef.current?.batchDraw();
  }, [showGrid, doc.width, doc.height]);

  // Render Background Layer
  useEffect(() => {
    const bgLayer = bgLayerRef.current;
    if (!bgLayer) return;
    bgLayer.destroyChildren();
    const bgShape = new Konva.Shape({
      listening: false,
      sceneFunc: (ctx) => {
        renderBackground(ctx._context as CanvasRenderingContext2D, doc);
      },
    });
    bgLayer.add(bgShape);
    bgLayer.batchDraw();
  }, [doc.width, doc.height, doc.background, imageVersion]);

  // Render Editable Items Layer (Konva nodes backed by unified primitives!)
  useEffect(() => {
    const itemsLayer = itemsLayerRef.current;
    const stage = stageRef.current;
    const transformer = transformerRef.current;
    if (!itemsLayer || !stage || !transformer) return;

    itemsLayer.destroyChildren();
    const guideV = stage.getAttr('guideV') as Konva.Line | undefined;
    const guideH = stage.getAttr('guideH') as Konva.Line | undefined;

    for (const item of doc.items) {
      if (!item.visible) continue;
      const isFreehand = item.type === 'stroke' || item.type === 'magic';
      const canInteract = activeMode === 'select' && !item.locked && !isFreehand;

      const node = new Konva.Shape({
        id: item.id,
        fill: 'transparent',
        x: isFreehand ? item.x : item.x + item.width / 2,
        y: isFreehand ? item.y : item.y + item.height / 2,
        offsetX: isFreehand ? 0 : item.width / 2,
        offsetY: isFreehand ? 0 : item.height / 2,
        width: item.width,
        height: item.height,
        rotation: item.rotation,
        scaleX: item.scaleX,
        scaleY: item.scaleY,
        draggable: canInteract,
        listening: !isPlaying && (activeMode === 'select' || activeMode === 'fill'),
        hitFunc: (ctx, shape) => {
          ctx.beginPath();
          if (isFreehand) {
            // Strokes aren't blocking box selections of other items
            return;
          }
          ctx.rect(0, 0, item.width, item.height);
          ctx.closePath();
          ctx.fillStrokeShape(shape);
        },
        sceneFunc: (ctx) => {
          const nativeCtx = ctx._context as CanvasRenderingContext2D;
          // Draw item in its local un-transformed frame (Konva node handles x,y,rot,scale)
          const localItem: CanvasItem = isFreehand
            ? { ...item, x: 0, y: 0 }
            : { ...item, x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 };
          renderSingleItem(nativeCtx, localItem, docRef.current, timeRef.current, {
            isPlaying: playingRef.current,
          });
        },
      });

      node.on('click tap', (evt) => {
        if (modeRef.current !== 'select') return;
        evt.cancelBubble = true;
        const shift = evt.evt.shiftKey;
        let idsToSelect = [item.id];
        if (item.groupId) {
          idsToSelect = docRef.current.items.filter((i) => i.groupId === item.groupId).map((i) => i.id);
        }
        if (shift) {
          const cur = new Set(selectedIdsRef.current);
          idsToSelect.forEach((id) => (cur.has(id) ? cur.delete(id) : cur.add(id)));
          onSelectRef.current(Array.from(cur));
        } else {
          onSelectRef.current(idsToSelect);
        }
      });

      node.on('dblclick dbltap', (evt) => {
        if (modeRef.current !== 'select' || item.type !== 'text' || item.locked) return;
        evt.cancelBubble = true;
        const tItem = item as TextItem;
        setInlineEdit({
          id: tItem.id,
          value: tItem.text,
          x: tItem.x,
          y: tItem.y,
          width: tItem.width,
          height: tItem.height,
          fontSize: tItem.fontSize,
          fontFamily: tItem.fontFamily,
          fill: tItem.fill,
          align: tItem.align,
        });
      });

      node.on('dragmove', () => {
        if (!guideV || !guideH) return;
        const movingBox = {
          id: item.id,
          x: node.x() - item.width / 2,
          y: node.y() - item.height / 2,
          width: item.width,
          height: item.height,
        };
        const siblingBoxes = docRef.current.items
          .filter(
            (o) =>
              o.id !== item.id &&
              o.visible &&
              o.type !== 'stroke' &&
              o.type !== 'magic' &&
              !(o.type === 'svg' && o.assetId.startsWith('frame_'))
          )
          .map((o) => ({ id: o.id, x: o.x, y: o.y, width: o.width, height: o.height }));

        const snap = computeSmartSnap(movingBox, siblingBoxes, docRef.current.width, docRef.current.height, 8);
        node.x(snap.snappedX + item.width / 2);
        node.y(snap.snappedY + item.height / 2);

        const vLine = snap.guides.find((g) => g.orientation === 'vertical');
        const hLine = snap.guides.find((g) => g.orientation === 'horizontal');

        if (vLine) {
          guideV.points([vLine.pos, vLine.start, vLine.pos, vLine.end]);
          guideV.stroke(vLine.kind === 'canvas' ? '#DFC075' : '#38BDF8');
          guideV.visible(true);
        } else {
          guideV.visible(false);
        }

        if (hLine) {
          guideH.points([hLine.start, hLine.pos, hLine.end, hLine.pos]);
          guideH.stroke(hLine.kind === 'canvas' ? '#DFC075' : '#38BDF8');
          guideH.visible(true);
        } else {
          guideH.visible(false);
        }
        uiLayerRef.current?.batchDraw();
      });

      node.on('dragend', () => {
        guideV?.visible(false);
        guideH?.visible(false);
        uiLayerRef.current?.batchDraw();

        const newX = Math.round(node.x() - item.width / 2);
        const newY = Math.round(node.y() - item.height / 2);
        const dx = newX - item.x;
        const dy = newY - item.y;
        const movedSet = new Set(item.groupId ? docRef.current.items.filter((i) => i.groupId === item.groupId).map((i) => i.id) : [item.id]);

        onUpdateRef.current((prev) => ({
          ...prev,
          items: prev.items.map((it) =>
            movedSet.has(it.id) && !it.locked ? { ...it, x: Math.round(it.x + dx), y: Math.round(it.y + dy) } : it
          ),
        }));
      });

      node.on('transform', () => {
        const raw = normalizeAngleDeg(node.rotation());
        const rounded = Math.round(raw);
        const snapped = Math.abs(rounded % 45) === 0;
        setRotateHud({ angle: rounded, snapped });
      });

      node.on('transformend', () => {
        setRotateHud(null);
        const sx = node.scaleX();
        const sy = node.scaleY();
        const newW = Math.max(24, Math.round(item.width * Math.abs(sx)));
        const newH = Math.max(24, Math.round(item.height * Math.abs(sy)));
        const newRot = Math.round(normalizeAngleDeg(node.rotation()));
        const newX = Math.round(node.x() - newW / 2);
        const newY = Math.round(node.y() - newH / 2);

        node.scaleX(1);
        node.scaleY(1);

        onUpdateRef.current((prev) => ({
          ...prev,
          items: prev.items.map((it) =>
            it.id === item.id
              ? {
                  ...it,
                  x: newX,
                  y: newY,
                  width: newW,
                  height: newH,
                  rotation: newRot,
                  ...(it.type === 'text' ? { fontSize: it.fontSize * Math.abs(sy) } : {}),
                  scaleX: Math.sign(sx) || 1,
                  scaleY: Math.sign(sy) || 1,
                }
              : it
          ),
        }));
      });

      itemsLayer.add(node);
    }

    // Attach Konva Transformer to selected non-locked nodes
    if (activeMode === 'select' && !isPlaying) {
      const selectedNodes = itemsLayer
        .getChildren()
        .filter((n) => selectedIds.includes(n.id()) && n.draggable());
      transformer.nodes(selectedNodes);
    } else {
      transformer.nodes([]);
    }

    itemsLayer.batchDraw();
    uiLayerRef.current?.batchDraw();
  }, [doc.items, selectedIds, activeMode, isPlaying, imageVersion]);

  // Re-draw items & FX layer on time / effect / shake changes
  useEffect(() => {
    const fxLayer = fxLayerRef.current;
    const itemsLayer = itemsLayerRef.current;
    if (!fxLayer) return;

    fxLayer.destroyChildren();
    const fxShape = new Konva.Shape({
      listening: false,
      sceneFunc: (ctx) => {
        const nativeCtx = ctx._context as CanvasRenderingContext2D;
        if (doc.snowglobe?.enabled) {
          drawSnowglobeOverlay(nativeCtx, doc.width, doc.height, doc.snowglobe, timeSec, shakeBoost);
        }
        if (doc.surpriseGift?.enabled) {
          drawSurpriseGiftOverlay(nativeCtx, doc.width, doc.height, doc.surpriseGift, timeSec, isPlaying || timeSec > 0.05);
        }
        drawEnvironmentEffects(nativeCtx, doc.width, doc.height, doc.effects, timeSec, shakeBoost);
      },
    });
    fxLayer.add(fxShape);
    fxLayer.batchDraw();
    itemsLayer?.batchDraw();
  }, [doc.effects, doc.snowglobe, doc.surpriseGift, doc.width, doc.height, timeSec, isPlaying, shakeBoost]);

  // Mouse wheel zoom + pan drag on workspace wrapper
  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.08 : 0.08;
      onZoomChange(Math.max(0.2, Math.min(2.4, Number((zoom + delta).toFixed(2)))));
    }
  };

  const handleWorkspacePointerDown = (e: React.PointerEvent) => {
    if (activeMode === 'pan' || spacePressed || e.button === 1) {
      isPanningRef.current = { startX: e.clientX, startY: e.clientY, panX: pan.x, panY: pan.y };
    }
  };

  const handleWorkspacePointerMove = (e: React.PointerEvent) => {
    if (!isPanningRef.current) return;
    setPan({
      x: isPanningRef.current.panX + (e.clientX - isPanningRef.current.startX),
      y: isPanningRef.current.panY + (e.clientY - isPanningRef.current.startY),
    });
  };

  const handleWorkspacePointerUp = () => {
    isPanningRef.current = null;
  };

  // Two-finger pinch-to-zoom on tablet & mobile touchscreens
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchRef.current = { dist, startZoom: zoom };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const scale = dist / Math.max(10, pinchRef.current.dist);
      const nextZoom = Math.max(0.22, Math.min(2.2, Number((pinchRef.current.startZoom * scale).toFixed(2))));
      onZoomChange(nextZoom);
    }
  };

  const handleTouchEnd = () => {
    pinchRef.current = null;
  };

  const commitInlineText = () => {
    if (!inlineEdit) return;
    const edited = inlineEdit;
    setInlineEdit(null);
    onUpdateDocument((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === edited.id && it.type === 'text'
          ? { ...it, text: edited.value, name: edited.value.slice(0, 24) || 'Texto' }
          : it
      ),
    }));
  };

  const selectedItems = doc.items.filter((i) => selectedIds.includes(i.id));
  const anyLocked = selectedItems.some((i) => i.locked);
  const anyGrouped = selectedItems.some((i) => i.groupId);

  const cursorClass =
    activeMode === 'pan' || spacePressed
      ? 'cursor-grab active:cursor-grabbing'
      : activeMode === 'draw' || activeMode === 'magic' || activeMode === 'shape' || activeMode === 'animPath'
      ? 'cursor-crosshair'
      : activeMode === 'eyedropper' || activeMode === 'fill'
      ? 'cursor-cell'
      : 'cursor-default';

  return (
    <div
      ref={workspaceRef}
      onWheel={handleWheel}
      onPointerDown={handleWorkspacePointerDown}
      onPointerMove={handleWorkspacePointerMove}
      onPointerUp={handleWorkspacePointerUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className={`relative flex-1 overflow-hidden flex items-center justify-center paper-grain select-none ${cursorClass}`}
      style={{ backgroundColor: 'var(--bg-workspace)' }}
      data-testid="canvas-workspace"
    >
      {/* Floating Quick-Actions Bar when objects are selected */}
      {selectedIds.length > 0 && activeMode === 'select' && (
        <div
          className="selection-bar absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 px-2.5 py-1.5 rounded-xl border shadow-lg"
          style={{
            backgroundColor: 'var(--bg-panel-elevated)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <button
            type="button"
            onClick={onDuplicate}
            aria-label="Duplicar selección"
            title="Duplicar (Ctrl+D)"
            className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const set = new Set(selectedIds);
              onUpdateDocument((prev) => ({
                ...prev,
                items: prev.items.map((it) =>
                  set.has(it.id) && !it.locked
                    ? { ...it, rotation: rotateByStep(it.rotation, -15) }
                    : it
                ),
              }));
            }}
            aria-label="Girar 15 grados a la izquierda"
            title="Girar -15°"
            className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const set = new Set(selectedIds);
              onUpdateDocument((prev) => ({
                ...prev,
                items: prev.items.map((it) =>
                  set.has(it.id) && !it.locked
                    ? { ...it, rotation: rotateByStep(it.rotation, 15) }
                    : it
                ),
              }));
            }}
            aria-label="Girar 15 grados a la derecha"
            title="Girar +15°"
            className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onFlip('x')}
            aria-label="Voltear horizontalmente"
            title="Voltear horizontal"
            className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
          >
            <FlipHorizontal className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onFlip('y')}
            aria-label="Voltear verticalmente"
            title="Voltear vertical"
            className="hidden sm:inline-flex p-1.5 rounded-lg hover:bg-black/10 transition-colors"
          >
            <FlipVertical className="w-4 h-4" />
          </button>
          <span className="w-px h-4 mx-0.5" style={{ backgroundColor: 'var(--border-subtle)' }} />
          <button
            type="button"
            onClick={() => onMoveLayer('up')}
            aria-label="Subir capa"
            title="Traer adelante"
            className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onMoveLayer('down')}
            aria-label="Bajar capa"
            title="Enviar atrás"
            className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          {selectedIds.length >= 2 && (
            <button
              type="button"
              onClick={onGroup}
              aria-label="Agrupar objetos"
              title="Agrupar"
              className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
            >
              <Group className="w-4 h-4" />
            </button>
          )}
          {anyGrouped && (
            <button
              type="button"
              onClick={onUngroup}
              aria-label="Desagrupar objetos"
              title="Desagrupar"
              className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
            >
              <Ungroup className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggleLock}
            aria-label={anyLocked ? 'Desbloquear selección' : 'Bloquear selección'}
            title={anyLocked ? 'Desbloquear' : 'Bloquear'}
            className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
          >
            {anyLocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
          </button>
          <span className="w-px h-4 mx-0.5" style={{ backgroundColor: 'var(--border-subtle)' }} />
          <button
            type="button"
            onClick={onDelete}
            aria-label="Eliminar selección"
            title="Eliminar (Supr / Retroceso)"
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#C81E32] hover:bg-[#A61728] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Eliminar</span>
          </button>
        </div>
      )}

      {/* Interactive Special Workshop Controls OR Joyful Quick-Create Dock */}
      <div className="quick-dock absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {doc.snowglobe?.enabled && (
          <button
            type="button"
            onClick={onShakeGlobe}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold shadow-lg transition-transform hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
            style={{ backgroundColor: 'var(--accent-primary)', color: '#FAF7F0' }}
          >
            <Snowflake className="w-4 h-4" />
            {t.shakeGlobe}
          </button>
        )}
        {doc.workshopMode === 'tree' && (
          <button
            type="button"
            onClick={onToggleLights}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold shadow-lg transition-transform hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
            style={{
              backgroundColor: doc.effects.lightsOn ? '#C9A24D' : 'var(--bg-panel-elevated)',
              color: doc.effects.lightsOn ? '#152620' : 'var(--text-primary)',
            }}
          >
            <Lightbulb className="w-4 h-4" />
            {t.toggleLights}: {doc.effects.lightsOn ? 'ON' : 'OFF'}
          </button>
        )}
        {doc.surpriseGift?.enabled && (
          <button
            type="button"
            onClick={onTriggerSurprisePreview}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold shadow-lg transition-transform hover:-translate-y-0.5 active:scale-95 whitespace-nowrap"
            style={{ backgroundColor: 'var(--accent-primary)', color: '#FAF7F0' }}
          >
            <Gift className="w-4 h-4" />
            {t.openGiftPreview}
          </button>
        )}

        {!kids && doc.workshopMode !== 'tree' && onQuickDockAction && !doc.snowglobe?.enabled && !doc.surpriseGift?.enabled && (
          <div
            className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-2xl border shadow-lg"
            style={{
              backgroundColor: 'var(--bg-panel-elevated)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <button
              type="button"
              onClick={() => onQuickDockAction('characters')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium hover:bg-[#C9A24D]/18 transition-colors whitespace-nowrap"
            >
              <UserRound className="w-3.5 h-3.5 text-[#C9A24D]" />
              {{ es: 'Personajes', eu: 'Pertsonaiak', en: 'Characters' }[lang]}
            </button>
            <button
              type="button"
              onClick={() => onQuickDockAction('accessories')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium hover:bg-[#C9A24D]/18 transition-colors whitespace-nowrap"
            >
              <Crown className="w-3.5 h-3.5 text-[#C9A24D]" />
              {{ es: 'Accesorios', eu: 'Osagarriak', en: 'Accessories' }[lang]}
            </button>
            <button
              type="button"
              onClick={() => onQuickDockAction('lightsBrush')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                activeMode === 'magic' ? 'bg-[#0E2F24] text-[#FAF7F0]' : 'hover:bg-[#C9A24D]/18'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5 text-[#C9A24D]" />
              {{ es: 'Pincel de luces', eu: 'Argi-pintzela', en: 'Light brush' }[lang]}
            </button>
            <button
              type="button"
              onClick={() => onQuickDockAction('photos')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium hover:bg-[#C9A24D]/18 transition-colors whitespace-nowrap"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#C9A24D]" />
              {{ es: 'Fotos', eu: 'Argazkiak', en: 'Photos' }[lang]}
            </button>
            <button
              type="button"
              onClick={() => onQuickDockAction('magic')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white transition-transform active:scale-95 whitespace-nowrap"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {{ es: '¡Sorpréndeme!', eu: 'Harritu nazazu!', en: 'Surprise me!' }[lang]}
            </button>
          </div>
        )}
      </div>

      {/* Compact Bottom-Right Canvas Controls (Zoom + Fit + Print Grid) */}
      <div
        className={`zoom-panel hidden ${!kids && !selectedIds.length ? 'md:flex' : ''} absolute top-3 right-3 z-20 items-center gap-0.5 px-1.5 py-1 rounded-xl border shadow-md`}
        style={{
          backgroundColor: 'var(--bg-panel-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <button
          type="button"
          onClick={() => onZoomChange(Math.max(0.08, Number((zoom - 0.1).toFixed(2))))}
          aria-label="Reducir zoom del lienzo"
          className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => { setPan({ x: 0, y: 0 }); onFitZoom?.(); }}
          title="Ajustar lienzo a pantalla"
          aria-label="Ajustar lienzo a pantalla"
          className="px-1.5 py-1 rounded-md text-[11px] font-mono-tabular hover:bg-black/10 min-w-[42px]"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => onZoomChange(Math.min(2.2, Number((zoom + 0.1).toFixed(2))))}
          aria-label="Ampliar zoom del lienzo"
          className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        {onFitZoom && (
          <button
            type="button"
            onClick={onFitZoom}
            aria-label="Centrar y encajar lienzo"
            title="Encajar en pantalla (0)"
            className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
          >
            <Scan className="w-3.5 h-3.5" />
          </button>
        )}
        {onToggleGrid && (
          <>
            <span className="w-px h-4 mx-0.5" style={{ backgroundColor: 'var(--border-subtle)' }} />
            <button
              type="button"
              onClick={onToggleGrid}
              aria-label="Mostrar u ocultar cuadrícula de composición"
              aria-pressed={showGrid}
              title="Guías y márgenes de impresión"
              className={`p-1.5 rounded-lg transition-colors ${
                showGrid ? 'bg-[#0E2F24] text-[#DFC075]' : 'hover:bg-black/10'
              }`}
            >
              <Grid3x3 className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {/* Mode indicator pill ONLY when drawing an animation trajectory */}
      {activeMode === 'animPath' && (
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium shadow-lg"
          style={{ backgroundColor: '#0E2F24', color: '#FAF7F0' }}
        >
          <Sparkles className="w-4 h-4 text-[#DFC075]" />
          Dibuja sobre el lienzo la trayectoria que seguirá el objeto
        </div>
      )}

      {/* Konva Stage Frame (also accepts drag-and-drop & right-click context menu) */}
      <div
        ref={stageFrameRef}
        onClick={() => setContextMenu(null)}
        onContextMenu={(e) => {
          if (kids || activeMode !== 'select') return;
          const stage = stageRef.current;
          const frame = stageFrameRef.current;
          if (!stage || !frame) return;
          const rect = frame.getBoundingClientRect();
          const cx = (e.clientX - rect.left) / zoom;
          const cy = (e.clientY - rect.top) / zoom;
          // Find topmost selectable item under pointer
          const hit = [...doc.items]
            .reverse()
            .find(
              (it) =>
                it.visible &&
                it.type !== 'stroke' &&
                it.type !== 'magic' &&
                cx >= it.x &&
                cx <= it.x + it.width &&
                cy >= it.y &&
                cy <= it.y + it.height
            );
          if (hit) {
            e.preventDefault();
            if (!selectedIds.includes(hit.id)) {
              onSelectIds([hit.id]);
            }
            setContextMenu({
              x: Math.min(rect.width - 176, Math.max(8, e.clientX - rect.left)),
              y: Math.min(rect.height - 220, Math.max(8, e.clientY - rect.top)),
              itemId: hit.id,
            });
          } else {
            setContextMenu(null);
          }
        }}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('application/x-gabon-asset')) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
          }
        }}
        onDrop={(e) => {
          const assetId = e.dataTransfer.getData('application/x-gabon-asset');
          if (!assetId || !onDropAsset) return;
          e.preventDefault();
          const rect = e.currentTarget.getBoundingClientRect();
          const cx = Math.round((e.clientX - rect.left) / zoom);
          const cy = Math.round((e.clientY - rect.top) / zoom);
          onDropAsset(assetId, cx, cy);
        }}
        className="relative shrink-0 transition-shadow"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px)`,
        }}
        data-testid="konva-stage-container"
        data-item-count={doc.items.length}
      >
        <div
          ref={stageMountRef}
          className="rounded-lg overflow-hidden"
          style={{ boxShadow: 'var(--shadow-canvas)' }}
        />

        {/* Canva-style Floating Bottom Rotate Handle + Quick Duplicate & Delete directly under selected item */}
        {(() => {
          if (kids || activeMode !== 'select' || isPlaying || inlineEdit || selectedIds.length === 0) return null;
          const primary = doc.items.find((it) => it.id === selectedIds[0]);
          if (!primary || !primary.visible || primary.locked || primary.type === 'stroke' || primary.type === 'magic') {
            return null;
          }
          const activeAngle = rotateHud ? rotateHud.angle : primary.rotation;
          const rad = (activeAngle * Math.PI) / 180;
          const cx = (primary.x + primary.width / 2) * zoom;
          const cy = (primary.y + primary.height / 2) * zoom;
          const halfH =
            ((Math.abs(Math.sin(rad)) * primary.width + Math.abs(Math.cos(rad)) * primary.height) / 2) * zoom;
          const stageW = doc.width * zoom;
          const stageH = doc.height * zoom;
          const left = Math.max(66, Math.min(stageW - 66, cx));
          const top = Math.max(18, Math.min(stageH + 14, cy + halfH + 14));

          return (
            <div
              className="absolute z-30 -translate-x-1/2 flex items-center gap-1.5 pointer-events-auto"
              style={{ left: `${left}px`, top: `${top}px` }}
              data-testid="canva-object-handles"
            >
              {/* Drag-to-Rotate Circular Handle */}
              <button
                type="button"
                aria-label="Arrastrar para girar elemento"
                title="Arrastra para girar (Mayús: 15° · Alt: libre)"
                data-testid="canva-rotate-handle"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  const frame = stageFrameRef.current;
                  if (!frame) return;
                  const rect = frame.getBoundingClientRect();
                  const centerClientX = rect.left + cx;
                  const centerClientY = rect.top + cy;
                  const startPointerAngle = computePointerAngleDeg(centerClientX, centerClientY, e.clientX, e.clientY);
                  rotateDragRef.current = {
                    itemId: primary.id,
                    centerClientX,
                    centerClientY,
                    startPointerAngle,
                    startItemRotation: primary.rotation,
                    latestAngle: primary.rotation,
                  };
                  setRotateHud({ angle: Math.round(primary.rotation), snapped: false });
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  const drag = rotateDragRef.current;
                  if (!drag || drag.itemId !== primary.id) return;
                  e.stopPropagation();
                  const curPointerAngle = computePointerAngleDeg(
                    drag.centerClientX,
                    drag.centerClientY,
                    e.clientX,
                    e.clientY
                  );
                  const snap = snapRotationAngle(
                    drag.startItemRotation + (curPointerAngle - drag.startPointerAngle),
                    { step15: e.shiftKey, disableSnap: e.altKey }
                  );
                  drag.latestAngle = snap.angle;
                  const konvaNode = itemsLayerRef.current?.findOne(`#${primary.id}`);
                  if (konvaNode) {
                    konvaNode.rotation(snap.angle);
                    transformerRef.current?.forceUpdate();
                    itemsLayerRef.current?.batchDraw();
                    uiLayerRef.current?.batchDraw();
                  }
                  setRotateHud({ angle: snap.angle, snapped: snap.snapped });
                }}
                onPointerUp={(e) => {
                  const drag = rotateDragRef.current;
                  if (!drag || drag.itemId !== primary.id) return;
                  e.stopPropagation();
                  const finalAngle = Math.round(normalizeAngleDeg(drag.latestAngle));
                  rotateDragRef.current = null;
                  setRotateHud(null);
                  try {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  } catch {
                    // Pointer already released
                  }
                  if (finalAngle !== Math.round(primary.rotation)) {
                    onUpdateDocument((prev) => ({
                      ...prev,
                      items: prev.items.map((it) =>
                        it.id === primary.id ? { ...it, rotation: finalAngle } : it
                      ),
                    }));
                  }
                }}
                className="w-8 h-8 rounded-full border-2 border-[#0E2F24] bg-[#FAF7F0] text-[#0E2F24] shadow-lg flex items-center justify-center cursor-grab active:cursor-grabbing hover:bg-[#DFC075] transition-colors"
              >
                <RotateCw className="w-4 h-4" />
              </button>

              {/* Quick Duplicate Handle */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicate();
                }}
                aria-label="Duplicar elemento rápidamente"
                title="Duplicar (Ctrl+D)"
                className="w-8 h-8 rounded-full border border-[#0E2F24]/25 bg-[#FAF7F0] text-[#0E2F24] shadow-lg flex items-center justify-center hover:bg-[#DFC075] transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>

              {/* Instant Red Delete Handle */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                aria-label="Borrar elemento rápidamente"
                title="Eliminar elemento (Supr)"
                data-testid="canva-quick-delete"
                className="w-8 h-8 rounded-full bg-[#C81E32] text-white shadow-lg flex items-center justify-center hover:bg-[#A61728] active:scale-95 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>

              {/* Live Angle Badge during rotation */}
              {rotateHud && (
                <div
                  className={`px-2 py-0.5 rounded-md text-xs font-mono-tabular font-bold shadow-lg ${
                    rotateHud.snapped
                      ? 'bg-[#DFC075] text-[#0E2F24]'
                      : 'bg-[#0E2F24] text-[#FAF7F0]'
                  }`}
                >
                  {rotateHud.angle}°
                </div>
              )}
            </div>
          );
        })()}

        {/* Right-Click Context Menu for fast Canva actions */}
        {contextMenu && (
          <div
            role="menu"
            className="absolute z-40 w-44 rounded-xl border p-1.5 shadow-2xl text-xs space-y-0.5"
            style={{
              left: `${contextMenu.x}px`,
              top: `${contextMenu.y}px`,
              backgroundColor: 'var(--bg-panel-elevated)',
              borderColor: 'var(--border-strong)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onDuplicate();
                setContextMenu(null);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 hover:bg-black/10 text-left"
            >
              <Copy className="w-3.5 h-3.5" />
              Duplicar
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onUpdateDocument((prev) => ({
                  ...prev,
                  items: prev.items.map((it) =>
                    it.id === contextMenu.itemId ? { ...it, rotation: rotateByStep(it.rotation, 45) } : it
                  ),
                }));
                setContextMenu(null);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 hover:bg-black/10 text-left"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Girar +45°
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onUpdateDocument((prev) => ({
                  ...prev,
                  items: prev.items.map((it) =>
                    it.id === contextMenu.itemId ? { ...it, rotation: 0 } : it
                  ),
                }));
                setContextMenu(null);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 hover:bg-black/10 text-left"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Enderezar (0°)
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onMoveLayer('up');
                setContextMenu(null);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 hover:bg-black/10 text-left"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              Traer adelante
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onMoveLayer('down');
                setContextMenu(null);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 hover:bg-black/10 text-left"
            >
              <ArrowDown className="w-3.5 h-3.5" />
              Enviar atrás
            </button>
            <div className="my-1 border-t" style={{ borderColor: 'var(--border-subtle)' }} />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onDelete();
                setContextMenu(null);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-red-600 font-semibold hover:bg-red-500/15 text-left"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Eliminar
            </button>
          </div>
        )}

        {/* Inline Double-Click Text Editor Overlay directly on the Canvas */}
        {inlineEdit && (
          <textarea
            autoFocus
            aria-label="Editar texto directamente en el lienzo"
            value={inlineEdit.value}
            onChange={(e) => setInlineEdit((cur) => (cur ? { ...cur, value: e.target.value } : null))}
            onBlur={commitInlineText}
            onKeyDown={(e) => {
              if (e.key === 'Escape' || ((e.metaKey || e.ctrlKey) && e.key === 'Enter')) {
                e.preventDefault();
                commitInlineText();
              }
            }}
            className="absolute z-30 resize-none rounded-md border-2 border-[#DFC075] bg-[#0B1F18]/85 px-2 py-1 focus:outline-none shadow-xl"
            style={{
              left: `${inlineEdit.x * zoom}px`,
              top: `${inlineEdit.y * zoom}px`,
              width: `${Math.max(160, inlineEdit.width * zoom)}px`,
              minHeight: `${Math.max(48, inlineEdit.height * zoom)}px`,
              fontSize: `${Math.max(14, inlineEdit.fontSize * zoom)}px`,
              fontFamily: inlineEdit.fontFamily,
              color: '#fffaf0',
              textAlign: inlineEdit.align,
              lineHeight: 1.2,
            }}
          />
        )}
      </div>
    </div>
  );
}

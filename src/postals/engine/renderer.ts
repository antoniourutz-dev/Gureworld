import { sceneUrl } from '../templates/illustrations';
import type { CanvasItem, ProjectDocument } from '../types/document';
import { buildAssetDataUrl, getAssetById } from '../assets/svgLibrary';
import { evaluateAnimationAtTime } from './animationEngine';
import { processImageToTransparentSprite } from './spriteProcessor';
import {
  drawBackground,
  drawEnvironmentEffects,
  drawMagicStrokePrimitive,
  drawPhotoPrimitive,
  drawShapePrimitive,
  drawSnowglobeOverlay,
  drawStrokePrimitive,
  drawSurpriseGiftOverlay,
  drawTextPrimitive,
} from './drawPrimitives';

export type CachedDrawable = HTMLImageElement | HTMLCanvasElement;

function isDrawableReady(src: CachedDrawable | undefined): src is CachedDrawable {
  if (!src) return false;
  if (src instanceof HTMLCanvasElement) return src.width > 0 && src.height > 0;
  return src.complete && src.naturalWidth > 0;
}

export class ImageAssetCache {
  private cache = new Map<string, CachedDrawable>();
  private loading = new Map<string, Promise<CachedDrawable | undefined>>();

  getSync(key: string): CachedDrawable | undefined {
    const item = this.cache.get(key);
    if (isDrawableReady(item)) return item;
    return undefined;
  }

  ensureLoaded(
    key: string,
    src: string,
    onLoad?: () => void,
    stripWhiteBg = false
  ): CachedDrawable | undefined {
    const existing = this.cache.get(key);
    if (existing) {
      if (isDrawableReady(existing)) return existing;
      return undefined;
    }
    if (!src) return undefined;
    if (this.loading.has(key)) return undefined;

    this.loadAsync(key, src, stripWhiteBg).then(() => {
      onLoad?.();
    });
    return undefined;
  }

  async preloadDocument(doc: ProjectDocument): Promise<void> {
    const promises: Promise<void>[] = [];
    const scene = sceneUrl(doc.background.scene);
    if (scene) promises.push(this.loadAsync(scene, scene));
    if (typeof document !== 'undefined' && document.fonts) {
      const fonts = new Set(doc.items.flatMap(item => item.type === 'text'
        ? [`${item.fontStyle} ${item.fontWeight} 40px "${item.fontFamily}"`] : []));
      for (const font of fonts) {
        if (!document.fonts.check(font)) {
          promises.push(document.fonts.load(font).then(() => undefined, () => undefined));
        }
      }
    }
    for (const item of doc.items) {
      if (item.type === 'svg') {
        const asset = getAssetById(item.assetId);
        const useRaster = Boolean(asset?.imageUrl);
        const key = getSvgCacheKey(item.assetId, useRaster ? undefined : item.colorOverrides);
        const src = useRaster ? asset!.imageUrl! : buildAssetDataUrl(item.assetId, item.colorOverrides);
        promises.push(this.loadAsync(key, src, useRaster));
        if (item.facePhotoKey) {
          promises.push(this.loadAsync(item.facePhotoKey, item.facePhotoKey, false));
        }
      } else if (item.type === 'photo') {
        const src = item.dataUrl || (item.assetKey.startsWith('data:') ? item.assetKey : '');
        if (src) {
          promises.push(this.loadAsync(item.assetKey, src, false));
        }
      }
    }
    await Promise.all(promises);
  }

  private loadAsync(key: string, src: string, stripWhiteBg = false): Promise<void> {
    const existing = this.cache.get(key);
    if (isDrawableReady(existing)) {
      return Promise.resolve();
    }
    const inflight = this.loading.get(key);
    if (inflight) return inflight.then(() => undefined);

    const p = new Promise<CachedDrawable | undefined>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        let finalDrawable: CachedDrawable = img;
        if (stripWhiteBg && typeof document !== 'undefined') {
          try {
            finalDrawable = processImageToTransparentSprite(img, 760);
          } catch {
            finalDrawable = img;
          }
        }
        this.cache.set(key, finalDrawable);
        this.loading.delete(key);
        resolve(finalDrawable);
      };
      img.onerror = () => {
        this.loading.delete(key);
        resolve(undefined);
      };
      img.src = src;
    });
    this.loading.set(key, p);
    return p.then(() => undefined);
  }
}

export function getSvgCacheKey(assetId: string, overrides?: Record<string, string>): string {
  if (!overrides || Object.keys(overrides).length === 0) return `svg:${assetId}`;
  return `svg:${assetId}:${JSON.stringify(overrides)}`;
}

export const sharedImageCache = new ImageAssetCache();

export interface RenderOptions {
  transparentBg?: boolean;
  isPlaying?: boolean;
  shakeBoost?: number;
  imageCache?: ImageAssetCache;
}

function drawContained(
  ctx: CanvasRenderingContext2D,
  drawable: CachedDrawable,
  targetW: number,
  targetH: number
) {
  const srcW = drawable instanceof HTMLCanvasElement ? drawable.width : drawable.naturalWidth;
  const srcH = drawable instanceof HTMLCanvasElement ? drawable.height : drawable.naturalHeight;
  if (!srcW || !srcH) {
    ctx.drawImage(drawable, 0, 0, targetW, targetH);
    return;
  }
  const scale = Math.min(targetW / srcW, targetH / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const ox = (targetW - drawW) / 2;
  const oy = targetH - drawH; // Ground-aligned so characters stand firmly on snow/floor
  ctx.drawImage(drawable, ox, oy, drawW, drawH);
}

export function renderSingleItem(
  ctx: CanvasRenderingContext2D,
  item: CanvasItem,
  doc: ProjectDocument,
  timeSec: number,
  options: RenderOptions = {}
) {
  if (!item.visible) return;
  const cache = options.imageCache || sharedImageCache;
  const anim = evaluateAnimationAtTime(item.animation, timeSec, options.isPlaying ?? true);
  const finalOpacity = Math.max(0, Math.min(1, item.opacity * anim.opacityMul));
  if (finalOpacity <= 0.005) return;

  ctx.save();
  ctx.globalAlpha = finalOpacity;

  if (item.type === 'stroke') {
    ctx.translate(item.x + anim.dx, item.y + anim.dy);
    drawStrokePrimitive(ctx, item, doc.width);
    ctx.restore();
    return;
  }

  if (item.type === 'magic') {
    ctx.translate(item.x + anim.dx, item.y + anim.dy);
    drawMagicStrokePrimitive(ctx, item, timeSec, doc.effects.lightsOn);
    ctx.restore();
    return;
  }

  const cx = (anim.overridePos ? anim.overridePos.x : item.x + anim.dx) + item.width / 2;
  const cy = (anim.overridePos ? anim.overridePos.y : item.y + anim.dy) + item.height / 2;

  ctx.translate(cx, cy);
  ctx.rotate(((item.rotation + anim.dRotation) * Math.PI) / 180);
  const flipX = item.type === 'svg' && item.flipX ? -1 : 1;
  const flipY = item.type === 'svg' && item.flipY ? -1 : 1;
  ctx.scale(item.scaleX * anim.dScaleX * flipX, item.scaleY * anim.dScaleY * flipY);
  ctx.translate(-item.width / 2, -item.height / 2);

  if (item.shadow?.enabled) {
    ctx.shadowColor = item.shadow.color;
    ctx.shadowBlur = item.shadow.blur;
    ctx.shadowOffsetX = item.shadow.offsetX;
    ctx.shadowOffsetY = item.shadow.offsetY;
  } else if (anim.glowBoost > 0.05) {
    ctx.shadowColor = '#F7D070';
    ctx.shadowBlur = 24 * anim.glowBoost;
  }

  if (item.type === 'svg') {
    const manifest = getAssetById(item.assetId);
    const useRaster = Boolean(manifest?.imageUrl);
    const key = getSvgCacheKey(item.assetId, useRaster ? undefined : item.colorOverrides);
    const src = useRaster ? manifest!.imageUrl! : buildAssetDataUrl(item.assetId, item.colorOverrides);
    const drawable = cache.getSync(key) || cache.ensureLoaded(key, src, undefined, useRaster);
    if (drawable) {
      if (useRaster) {
        drawContained(ctx, drawable, item.width, item.height);
      } else {
        ctx.drawImage(drawable, 0, 0, item.width, item.height);
      }
    }
    // Render user's face photo inside face-cutout characters!
    if (manifest?.hasFaceSlot && manifest.faceSlot && item.facePhotoKey) {
      const faceImg = cache.getSync(item.facePhotoKey);
      if (faceImg) {
        const vbParts = manifest.viewBox.split(' ').map(Number);
        const vbW = vbParts[2] || 200;
        const vbH = vbParts[3] || 240;
        const fx = (manifest.faceSlot.cx / vbW) * item.width;
        const fy = (manifest.faceSlot.cy / vbH) * item.height;
        const fr = (manifest.faceSlot.r / vbW) * item.width;
        ctx.save();
        ctx.beginPath();
        ctx.arc(fx, fy, fr, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(faceImg, fx - fr, fy - fr, fr * 2, fr * 2);
        ctx.restore();
      }
    }
  } else if (item.type === 'text') {
    drawTextPrimitive(ctx, item, anim.typewriterRatio);
  } else if (item.type === 'shape') {
    drawShapePrimitive(ctx, item);
  } else if (item.type === 'photo') {
    const src = item.dataUrl || (item.assetKey.startsWith('data:') ? item.assetKey : '');
    const img = cache.getSync(item.assetKey) || cache.ensureLoaded(item.assetKey, src);
    drawPhotoPrimitive(ctx, item, img instanceof HTMLImageElement ? img : undefined);
  }

  ctx.restore();
}

const softEdges = new WeakMap<CachedDrawable, HTMLCanvasElement>();

export function renderBackground(ctx: CanvasRenderingContext2D, doc: ProjectDocument, options: RenderOptions = {}) {
  const { width, height, background } = doc;
  drawBackground(ctx, width, height, background, options.transparentBg);
  const src = sceneUrl(background.scene);
  if (!src || options.transparentBg) return;
  const image = (options.imageCache || sharedImageCache).getSync(src);
  if (image) {
    const scale = Math.min(width / image.width, height / image.height);
    // Keep the entire painting behind its lettering when switching aspect ratio.
    // Extend its colors to the page edges with a soft, cached backdrop.
    if (Math.abs(width / height - image.width / image.height) > 0.02) {
      let backdrop = softEdges.get(image);
      if (!backdrop) {
        backdrop = document.createElement('canvas');
        backdrop.width = 120;
        backdrop.height = 90;
        const b = backdrop.getContext('2d')!;
        b.filter = 'blur(6px)';
        b.drawImage(image, -15, -12, 150, 114);
        softEdges.set(image, backdrop);
      }
      const cover = Math.max(width / 120, height / 90);
      ctx.drawImage(backdrop, (width - cover * 120) / 2, (height - cover * 90) / 2, cover * 120, cover * 90);
    }
    const w = image.width * scale, h = image.height * scale;
    if (Math.abs(width / height - image.width / image.height) <= 0.02) {
      ctx.drawImage(image, 0, 0, width, height);
    } else {
      ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
    }
  }
}

export function renderDocumentToCanvas(
  ctx: CanvasRenderingContext2D,
  doc: ProjectDocument,
  timeSec: number,
  options: RenderOptions = {}
) {
  renderBackground(ctx, doc, options);

  for (const item of doc.items) {
    renderSingleItem(ctx, item, doc, timeSec, options);
  }

  if (doc.snowglobe?.enabled) {
    drawSnowglobeOverlay(ctx, doc.width, doc.height, doc.snowglobe, timeSec, options.shakeBoost ?? doc.snowglobe.shakeBoost ?? 0);
  }

  if (doc.surpriseGift?.enabled) {
    drawSurpriseGiftOverlay(ctx, doc.width, doc.height, doc.surpriseGift, timeSec, options.isPlaying ?? true);
  }

  drawEnvironmentEffects(
    ctx,
    doc.width,
    doc.height,
    doc.effects,
    timeSec,
    options.shakeBoost ?? doc.snowglobe?.shakeBoost ?? 0
  );
}

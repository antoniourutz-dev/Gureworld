/**
 * Pure pixel-level edge flood-fill background remover & fringe decontaminator
 * for isolated storybook illustrations on pure white (#FFFFFF) backgrounds.
 * Preserves internal white/ivory details (beards, snowmen, white headdresses)
 * because flood-fill only propagates from outer border background pixels.
 */

export interface SpriteBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function isNearWhiteBg(r: number, g: number, b: number, a: number): boolean {
  if (a < 20) return true;
  const maxC = r > g ? (r > b ? r : b) : (g > b ? g : b);
  const minC = r < g ? (r < b ? r : b) : (g < b ? g : b);
  const sat = maxC - minC;
  const avg = (r + g + b) / 3;
  // Crisp white / very pale gray JPEG compression tolerance around pure white
  return (minC >= 224 && sat <= 26) || (avg >= 240 && sat <= 18);
}

export function stripWhiteBackgroundPixels(
  data: Uint8ClampedArray,
  width: number,
  height: number
): SpriteBounds {
  const total = width * height;
  const removed = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryEnqueue = (x: number, y: number) => {
    const idx = y * width + x;
    if (removed[idx]) return;
    const p = idx * 4;
    if (isNearWhiteBg(data[p], data[p + 1], data[p + 2], data[p + 3])) {
      removed[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed flood-fill from all 4 outer image borders
  for (let x = 0; x < width; x++) {
    tryEnqueue(x, 0);
    tryEnqueue(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    tryEnqueue(0, y);
    tryEnqueue(width - 1, y);
  }

  // 4-connected BFS flood fill across contiguous outer white background
  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;

    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) tryEnqueue(x - 1, y);
    if (x + 1 < width) tryEnqueue(x + 1, y);
    if (y > 0) tryEnqueue(x, y - 1);
    if (y + 1 < height) tryEnqueue(x, y + 1);
  }

  // 2-pass anti-aliased fringe softening + white halo decontamination
  // Ensures zero white rim when composited over midnight-blue or fir-green backgrounds
  const edgeRing1 = new Uint8Array(total);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (removed[idx]) continue;
      if (
        removed[idx - 1] ||
        removed[idx + 1] ||
        removed[idx - width] ||
        removed[idx + width] ||
        removed[idx - width - 1] ||
        removed[idx - width + 1] ||
        removed[idx + width - 1] ||
        removed[idx + width + 1]
      ) {
        edgeRing1[idx] = 1;
      }
    }
  }

  const decontaminate = (idx: number, strength: number) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC - minC;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    if (lum > 180 && sat < 42) {
      const alphaF = Math.max(0, Math.min(1, (244 - lum) / (68 * strength)));
      data[p + 3] = Math.round(data[p + 3] * alphaF);
      if (alphaF > 0.12 && alphaF < 0.96) {
        // Un-premultiply white fringe so edge blends naturally onto dark skies
        data[p] = Math.max(0, Math.min(255, Math.round((r - (1 - alphaF) * 255) / alphaF)));
        data[p + 1] = Math.max(0, Math.min(255, Math.round((g - (1 - alphaF) * 255) / alphaF)));
        data[p + 2] = Math.max(0, Math.min(255, Math.round((b - (1 - alphaF) * 255) / alphaF)));
      }
    }
  };

  for (let i = 0; i < total; i++) {
    if (edgeRing1[i]) decontaminate(i, 1.0);
  }

  // Ring 2 subtle pass for 2px JPEG transition pixels
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (removed[idx] || edgeRing1[idx]) continue;
      if (
        edgeRing1[idx - 1] ||
        edgeRing1[idx + 1] ||
        edgeRing1[idx - width] ||
        edgeRing1[idx + width]
      ) {
        decontaminate(idx, 0.55);
      }
    }
  }

  // Compute tight non-transparent bounding box
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 18) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { minX: 0, minY: 0, maxX: width - 1, maxY: height - 1 };
  }
  return { minX, minY, maxX, maxY };
}

export function processImageToTransparentSprite(
  img: HTMLImageElement,
  maxDim = 760
): HTMLCanvasElement {
  const natW = img.naturalWidth || img.width || 512;
  const natH = img.naturalHeight || img.height || 512;
  const scale = Math.min(1, maxDim / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const wCtx = work.getContext('2d', { willReadFrequently: true });
  if (!wCtx) return work;

  wCtx.drawImage(img, 0, 0, w, h);
  const imgData = wCtx.getImageData(0, 0, w, h);
  const bounds = stripWhiteBackgroundPixels(imgData.data, w, h);
  wCtx.putImageData(imgData, 0, 0);

  const pad = 6;
  const cropW = Math.max(1, bounds.maxX - bounds.minX + 1);
  const cropH = Math.max(1, bounds.maxY - bounds.minY + 1);
  const out = document.createElement('canvas');
  out.width = cropW + pad * 2;
  out.height = cropH + pad * 2;
  const oCtx = out.getContext('2d');
  if (oCtx) {
    oCtx.drawImage(work, bounds.minX, bounds.minY, cropW, cropH, pad, pad, cropW, cropH);
  }
  return out;
}

// Cache of PNG data URLs for transparent UI previews (WelcomeScreen & LeftToolPanel)
const transparentUrlCache = new Map<string, string>();
const transparentUrlPromises = new Map<string, Promise<string>>();

export function getTransparentSpriteUrl(imageUrl: string): Promise<string> {
  const cached = transparentUrlCache.get(imageUrl);
  if (cached) return Promise.resolve(cached);
  const inflight = transparentUrlPromises.get(imageUrl);
  if (inflight) return inflight;

  const p = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = processImageToTransparentSprite(img, 540);
        const url = canvas.toDataURL('image/png');
        transparentUrlCache.set(imageUrl, url);
        resolve(url);
      } catch {
        resolve(imageUrl);
      }
    };
    img.onerror = () => resolve(imageUrl);
    img.src = imageUrl;
  });

  transparentUrlPromises.set(imageUrl, p);
  return p;
}

export interface SnapBox {
  id: string;
  x: number; // left edge
  y: number; // top edge
  width: number;
  height: number;
}

export interface SmartGuideLine {
  orientation: 'vertical' | 'horizontal';
  pos: number;
  start: number;
  end: number;
  kind: 'canvas' | 'item';
}

export interface SmartSnapResult {
  snappedX: number; // snapped left edge
  snappedY: number; // snapped top edge
  guides: SmartGuideLine[];
}

/**
 * Pure Canva/Figma-grade smart alignment snapping engine.
 * Evaluates left/center/right & top/middle/bottom alignment against both the
 * canvas boundaries/center and every sibling visible item.
 */
export function computeSmartSnap(
  moving: SnapBox,
  others: SnapBox[],
  canvasW: number,
  canvasH: number,
  threshold = 8
): SmartSnapResult {
  const safeMargin = Math.round(Math.min(canvasW, canvasH) * 0.04);

  const vTargets: Array<{ pos: number; kind: 'canvas' | 'item'; start: number; end: number }> = [
    { pos: canvasW / 2, kind: 'canvas', start: 0, end: canvasH },
    { pos: safeMargin, kind: 'canvas', start: 0, end: canvasH },
    { pos: canvasW - safeMargin, kind: 'canvas', start: 0, end: canvasH },
  ];

  const hTargets: Array<{ pos: number; kind: 'canvas' | 'item'; start: number; end: number }> = [
    { pos: canvasH / 2, kind: 'canvas', start: 0, end: canvasW },
    { pos: safeMargin, kind: 'canvas', start: 0, end: canvasW },
    { pos: canvasH - safeMargin, kind: 'canvas', start: 0, end: canvasW },
  ];

  for (const ob of others) {
    if (ob.id === moving.id) continue;
    const minY = Math.min(moving.y, ob.y);
    const maxY = Math.max(moving.y + moving.height, ob.y + ob.height);
    vTargets.push(
      { pos: ob.x, kind: 'item', start: minY, end: maxY },
      { pos: ob.x + ob.width / 2, kind: 'item', start: minY, end: maxY },
      { pos: ob.x + ob.width, kind: 'item', start: minY, end: maxY }
    );

    const minX = Math.min(moving.x, ob.x);
    const maxX = Math.max(moving.x + moving.width, ob.x + ob.width);
    hTargets.push(
      { pos: ob.y, kind: 'item', start: minX, end: maxX },
      { pos: ob.y + ob.height / 2, kind: 'item', start: minX, end: maxX },
      { pos: ob.y + ob.height, kind: 'item', start: minX, end: maxX }
    );
  }

  // Candidate edges on moving box (offset relative to moving.x / moving.y)
  const vAnchors = [0, moving.width / 2, moving.width];
  const hAnchors = [0, moving.height / 2, moving.height];

  let bestDx: number | null = null;
  let bestVGuide: SmartGuideLine | null = null;
  let bestVDist = threshold + 0.001;

  for (const target of vTargets) {
    for (const anchor of vAnchors) {
      const edge = moving.x + anchor;
      const dist = Math.abs(target.pos - edge);
      if (dist < bestVDist) {
        bestVDist = dist;
        bestDx = target.pos - edge;
        bestVGuide = {
          orientation: 'vertical',
          pos: target.pos,
          start: target.start,
          end: target.end,
          kind: target.kind,
        };
      }
    }
  }

  let bestDy: number | null = null;
  let bestHGuide: SmartGuideLine | null = null;
  let bestHDist = threshold + 0.001;

  for (const target of hTargets) {
    for (const anchor of hAnchors) {
      const edge = moving.y + anchor;
      const dist = Math.abs(target.pos - edge);
      if (dist < bestHDist) {
        bestHDist = dist;
        bestDy = target.pos - edge;
        bestHGuide = {
          orientation: 'horizontal',
          pos: target.pos,
          start: target.start,
          end: target.end,
          kind: target.kind,
        };
      }
    }
  }

  const guides: SmartGuideLine[] = [];
  if (bestVGuide) guides.push(bestVGuide);
  if (bestHGuide) guides.push(bestHGuide);

  return {
    snappedX: bestDx !== null ? moving.x + bestDx : moving.x,
    snappedY: bestDy !== null ? moving.y + bestDy : moving.y,
    guides,
  };
}

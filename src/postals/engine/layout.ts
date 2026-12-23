import type { CanvasItem, PhotoItem, ProjectDocument, TextItem } from '../types/document';

export const formats = [
  { label: 'Postal 4:3', w: 1200, h: 900 },
  { label: 'Cuadrada 1:1', w: 1080, h: 1080 },
  { label: 'Historia 9:16', w: 900, h: 1600 },
  { label: 'Impresión A5', w: 1480, h: 1050 },
];

// Scale the composition uniformly about the page center, including stroke paths.
// Konva applies scale/rotation around each object's center, so leave those intact.
export function fitPage(doc: ProjectDocument, width: number, height: number): ProjectDocument {
  const scale = Math.min(width / doc.width, height / doc.height);
  const x = (width - doc.width * scale) / 2;
  const y = (height - doc.height * scale) / 2;
  const items = doc.items.map((item): CanvasItem => {
    const next = {
      ...item, x: x + scale * item.x, y: y + scale * item.y,
      width: item.width * scale, height: item.height * scale,
      animation: { ...item.animation, pathPoints: item.animation.pathPoints?.map((v, i) => v * scale + (i % 2 ? y : x)) },
    };
    if (item.shadow) next.shadow = { ...item.shadow, offsetX: item.shadow.offsetX * scale,
      offsetY: item.shadow.offsetY * scale, blur: item.shadow.blur * scale };
    switch (next.type) {
      case 'magic':
      case 'stroke':
        return { ...next, size: next.size * scale, points: next.points.map(v => v * scale) };
      case 'text':
        return { ...next, fontSize: next.fontSize * scale, letterSpacing: next.letterSpacing * scale,
          strokeWidth: next.strokeWidth * scale, curveRadius: next.curveRadius * scale };
      case 'shape':
        return { ...next, strokeWidth: next.strokeWidth * scale, cornerRadius: next.cornerRadius * scale };
      case 'photo':
        return { ...next, borderWidth: next.borderWidth * scale };
      default:
        return next;
    }
  });
  return { ...doc, width, height, items };
}

export function fitTextLines(text: string, item: TextItem, measure: (line: string) => number) {
  const lines = text.split('\n');
  const lineHeight = (item.lineHeight || 1.2) * item.fontSize;
  const capacity = Math.max(lines.length, Math.floor((item.height + lineHeight - item.fontSize) / lineHeight));
  // Respect explicit line breaks. Wrap whole words if there's room for extra lines.
  for (let i = 0; i < lines.length && lines.length < capacity; i++) {
    const line = lines[i];
    if (measure(line) <= item.width) continue;
    const words = line.trim().split(/\s+/);
    if (words.length < 2) continue;
    let split = 1;
    while (split < words.length && measure(words.slice(0, split + 1).join(' ')) <= item.width) split++;
    lines.splice(i, 1, words.slice(0, split).join(' '), words.slice(split).join(' '));
  }
  const widest = lines.reduce((max, line) => Math.max(max, measure(line)), 1);
  const totalHeight = item.fontSize + (lines.length - 1) * lineHeight;
  const scale = Math.min(1, item.width / widest, item.height / totalHeight);
  return { lines, scale };
}

export function placePhoto(items: CanvasItem[], photo: PhotoItem, selectedIds: string[]) {
  const slots = items.filter(item => item.type === 'shape' && item.photoSlot);
  const slot = slots.find(s => selectedIds.includes(s.id)) || slots[0];
  if (slot?.type === 'shape' && slot.photoSlot) {
    const framed: PhotoItem = {
      ...photo, mask: slot.photoSlot, frameStyle: slot.photoSlot === 'circle' ? 'gold' : 'none',
      x: slot.x, y: slot.y, width: slot.width, height: slot.height, rotation: slot.rotation,
      scaleX: slot.scaleX, scaleY: slot.scaleY, borderWidth: slot.strokeWidth, frameColor: slot.stroke,
    };
    return items.map(item => item.id === slot.id ? framed : item);
  }
  return [...items, photo];
}

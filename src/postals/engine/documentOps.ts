import type { CanvasItem, CardPage, ProjectDocument } from '../types/document';

export interface HistoryState {
  past: ProjectDocument[];
  present: ProjectDocument;
  future: ProjectDocument[];
}

const MAX_HISTORY = 60;

export function cloneDoc(doc: ProjectDocument): ProjectDocument {
  return JSON.parse(JSON.stringify(doc));
}

export function createHistory(initial: ProjectDocument): HistoryState {
  return {
    past: [],
    present: cloneDoc(initial),
    future: [],
  };
}

export function commitHistory(state: HistoryState, nextDoc: ProjectDocument): HistoryState {
  // Updates replace edited items immutably. Share untouched layers, especially
  // imported photos, rather than copying all base64 strings for each keystroke.
  const stamped: ProjectDocument = { ...nextDoc, updatedAt: Date.now() };
  const nextPast = [...state.past, state.present].slice(-MAX_HISTORY);
  return {
    past: nextPast,
    present: stamped,
    future: [],
  };
}

export function undoHistory(state: HistoryState): HistoryState {
  if (state.past.length === 0) return state;
  const previous = state.past[state.past.length - 1];
  return {
    past: state.past.slice(0, -1),
    present: previous,
    future: [state.present, ...state.future].slice(0, MAX_HISTORY),
  };
}

export function redoHistory(state: HistoryState): HistoryState {
  if (state.future.length === 0) return state;
  const next = state.future[0];
  return {
    past: [...state.past, state.present].slice(-MAX_HISTORY),
    present: next,
    future: state.future.slice(1),
  };
}

export function moveItemLayer(
  items: CanvasItem[],
  itemId: string,
  direction: 'up' | 'down' | 'top' | 'bottom'
): CanvasItem[] {
  const idx = items.findIndex((i) => i.id === itemId);
  if (idx === -1) return items;
  const copy = [...items];
  const [item] = copy.splice(idx, 1);

  if (direction === 'up') {
    copy.splice(Math.min(copy.length, idx + 1), 0, item);
  } else if (direction === 'down') {
    copy.splice(Math.max(0, idx - 1), 0, item);
  } else if (direction === 'top') {
    copy.push(item);
  } else {
    copy.unshift(item);
  }
  return copy;
}

export function duplicateSelectedItems(items: CanvasItem[], selectedIds: string[]): {
  items: CanvasItem[];
  newIds: string[];
} {
  const selectedSet = new Set(selectedIds);
  const clones: CanvasItem[] = [];
  const newIds: string[] = [];
  const groups = new Map<string, string>();

  for (const item of items) {
    if (selectedSet.has(item.id)) {
      const id = `${item.type}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      if (item.groupId && !groups.has(item.groupId)) groups.set(item.groupId, 'grp_' + id);
      const cloned: CanvasItem = {
        ...item,
        groupId: item.groupId ? groups.get(item.groupId) : undefined,
        id,
        name: `${item.name} (copia)`,
        x: item.x + 28,
        y: item.y + 28,
        locked: false,
      };
      clones.push(cloned);
      newIds.push(id);
    }
  }
  return { items: [...items, ...clones], newIds };
}

export function groupSelectedItems(items: CanvasItem[], selectedIds: string[]): CanvasItem[] {
  if (selectedIds.length < 2) return items;
  const groupId = `grp_${Date.now().toString(36)}`;
  const selectedSet = new Set(selectedIds);
  return items.map((it) => (selectedSet.has(it.id) ? { ...it, groupId } : it));
}

export function ungroupSelectedItems(items: CanvasItem[], selectedIds: string[]): CanvasItem[] {
  const selectedSet = new Set(selectedIds);
  const groupIds = new Set(items.filter((i) => selectedSet.has(i.id) && i.groupId).map((i) => i.groupId));
  return items.map((it) => (it.groupId && groupIds.has(it.groupId) ? { ...it, groupId: undefined } : it));
}

export type AlignMode = 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom';

export function alignSelectedItems(
  items: CanvasItem[],
  selectedIds: string[],
  mode: AlignMode,
  canvasWidth: number,
  canvasHeight: number
): CanvasItem[] {
  if (selectedIds.length === 0) return items;
  const selected = items.filter((i) => selectedIds.includes(i.id) && !i.locked);
  if (selected.length === 0) return items;

  const isSingle = selected.length === 1;
  const minX = isSingle ? 0 : Math.min(...selected.map((i) => i.x));
  const maxX = isSingle ? canvasWidth : Math.max(...selected.map((i) => i.x + i.width * Math.abs(i.scaleX)));
  const minY = isSingle ? 0 : Math.min(...selected.map((i) => i.y));
  const maxY = isSingle ? canvasHeight : Math.max(...selected.map((i) => i.y + i.height * Math.abs(i.scaleY)));
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  const selectedSet = new Set(selected.map((i) => i.id));
  return items.map((it) => {
    if (!selectedSet.has(it.id)) return it;
    const w = it.width * Math.abs(it.scaleX);
    const h = it.height * Math.abs(it.scaleY);
    switch (mode) {
      case 'left':
        return { ...it, x: minX };
      case 'centerX':
        return { ...it, x: Math.round(midX - w / 2) };
      case 'right':
        return { ...it, x: Math.round(maxX - w) };
      case 'top':
        return { ...it, y: minY };
      case 'centerY':
        return { ...it, y: Math.round(midY - h / 2) };
      case 'bottom':
        return { ...it, y: Math.round(maxY - h) };
    }
  });
}

export function distributeSelectedItems(
  items: CanvasItem[],
  selectedIds: string[],
  axis: 'horizontal' | 'vertical'
): CanvasItem[] {
  const selected = items.filter((i) => selectedIds.includes(i.id) && !i.locked);
  if (selected.length < 3) return items;

  const sorted = [...selected].sort((a, b) => (axis === 'horizontal' ? a.x - b.x : a.y - b.y));
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const start = axis === 'horizontal' ? first.x : first.y;
  const end = axis === 'horizontal' ? last.x : last.y;
  const step = (end - start) / (sorted.length - 1);

  const posMap = new Map<string, number>();
  sorted.forEach((it, idx) => {
    posMap.set(it.id, Math.round(start + step * idx));
  });

  return items.map((it) => {
    const pos = posMap.get(it.id);
    if (pos === undefined) return it;
    return axis === 'horizontal' ? { ...it, x: pos } : { ...it, y: pos };
  });
}

export function serializeProject(doc: ProjectDocument): string {
  return JSON.stringify(doc, null, 2);
}

function validPage(page: Partial<CardPage> | null) {
  return !!page && Array.isArray(page.items) && !!page.background && !!page.effects &&
    [3, 5, 10, 15, 30].includes(page.duration!) &&
    page.items.every(it => it?.animation && typeof it.id === 'string' &&
      ['shape', 'svg', 'stroke', 'magic', 'photo', 'text'].includes(it.type) &&
      (it.type !== 'text' || typeof it.text === 'string') &&
      (it.type !== 'photo' || typeof it.assetKey === 'string') &&
      ((it.type !== 'stroke' && it.type !== 'magic') || Array.isArray(it.points)));
}

export function deserializeProject(jsonText: string): ProjectDocument {
  const parsed = JSON.parse(jsonText) as Partial<ProjectDocument>;
  const index = parsed?.pageIndex ?? 0;
  const others = parsed?.otherPages ?? [];
  if (!parsed || parsed.otherPages === null || parsed.pageIndex === null || parsed.version !== '1.0.0' || !validPage(parsed) ||
      !parsed.audio || typeof parsed.name !== 'string' ||
      !parsed.width || !parsed.height || !Number.isInteger(parsed.width) || !Number.isInteger(parsed.height) ||
      parsed.width < 1 || parsed.height < 1 || parsed.width > 4096 || parsed.height > 4096 ||
      !Array.isArray(others) || !Number.isInteger(index) || index < 0 || index > others.length ||
      others.some(page => !validPage(page) || 'otherPages' in page || 'pageIndex' in page)) {
    throw new Error('Formato de proyecto Gabon Studio no válido.');
  }
  return parsed as ProjectDocument;
}

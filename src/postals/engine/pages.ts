import { createEmptyDocument, type CardPage, type ProjectDocument } from '../types/document';
import { fitPage } from './layout';

export function pageContent({ duration, background, items, effects, workshopMode, snowglobe, surpriseGift }: CardPage): CardPage {
  return { duration, background, items, effects, workshopMode, snowglobe, surpriseGift };
}

/** Ordered, flat snapshots for rendering. Never embed a project in a page. */
export function pagesOf(doc: ProjectDocument): ProjectDocument[] {
  const { otherPages = [], pageIndex = 0, ...active } = doc;
  const pages = otherPages.map(page => ({ ...active, ...pageContent(page) }));
  pages.splice(pageIndex, 0, active);
  return pages;
}

export function assemble(pages: ProjectDocument[], index: number): ProjectDocument {
  const active = pages[index];
  if (!active) throw new RangeError('Página inexistente');
  if (pages.length === 1) return active;
  return { ...active, pageIndex: index, otherPages: pages.filter((_, i) => i !== index).map(pageContent) };
}

export function resizeProject(doc: ProjectDocument, w: number, h: number) {
  return assemble(pagesOf(doc).map(page => fitPage(page, w, h)), doc.pageIndex ?? 0);
}

export function applyDesign(doc: ProjectDocument, design: ProjectDocument) {
  return { ...doc, ...pageContent(fitPage(design, doc.width, doc.height)) };
}

export type PageAction = 'blank' | 'duplicate' | 'remove' | 'previous' | 'next' | number | ProjectDocument;

export function editPages(doc: ProjectDocument, action: PageAction): ProjectDocument {
  const pages = pagesOf(doc);
  const index = doc.pageIndex ?? 0;
  if (typeof action === 'number') return pages[action] ? assemble(pages, action) : doc;
  if (action === 'remove') {
    if (pages.length === 1) return doc;
    pages.splice(index, 1);
    return assemble(pages, Math.min(index, pages.length - 1));
  }
  if (action === 'previous' || action === 'next') {
    const target = index + (action === 'previous' ? -1 : 1);
    if (!pages[target]) return doc;
    [pages[index], pages[target]] = [pages[target], pages[index]];
    return assemble(pages, target);
  }
  let added = pages[index];
  if (action === 'blank') {
    const blank = createEmptyDocument();
    added = { ...added, ...pageContent(blank), background: { ...blank.background, kind: 'solid', color: '#fffaf0' },
      effects: { ...blank.effects, goldParticles: 0, snow: 0, bokehLights: 0 } };
  } else if (action === 'duplicate') {
    added = { ...added, ...structuredClone(pageContent(added)) };
  } else added = applyDesign(added, action);
  pages.splice(index + 1, 0, added);
  return assemble(pages, index + 1);
}

/** Import all faces of a template at once, keeping the project's identity and soundtrack. */
export function applyTemplate(doc: ProjectDocument, design: ProjectDocument, replace: boolean) {
  const pages = pagesOf(doc);
  const position = (doc.pageIndex ?? 0) + (replace ? 0 : 1);
  const imported = pagesOf(design).map(page => applyDesign(pages[doc.pageIndex ?? 0], page));
  pages.splice(position, replace ? 1 : 0, ...imported);
  return assemble(pages, position);
}

export function totalDuration(pages: ProjectDocument[]) {
  return pages.reduce((seconds, page) => seconds + page.duration, 0);
}

/** Shared timing for the player, GIF and video. Hold the final frame on stop. */
export function frameAt(pages: ProjectDocument[], elapsed: number) {
  let index = 0;
  let time = Math.max(0, elapsed);
  while (index < pages.length - 1 && time >= pages[index].duration) {
    time -= pages[index++].duration;
  }
  const page = pages[index];
  return { page, index, time: Math.min(page.duration, time) };
}

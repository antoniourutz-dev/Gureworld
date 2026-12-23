import { assemble, pagesOf } from '../engine/pages';
import { deserializeProject } from '../engine/documentOps';
import { createEmptyDocument, type ProjectDocument } from '../types/document';
import { blobToDataUrl, hydrateDocumentPhotos, loadBinaryBlob, saveBinaryBlob } from './projectDb';

const audioFields = ['customAudioKey', 'voiceKey'] as const;

// Never depend on another browser's IndexedDB keys when transferring a design.
export async function exportProjectFile(doc: ProjectDocument): Promise<Blob> {
  const full = await hydrateDocumentPhotos(doc);
  const audio = { ...full.audio };
  for (const field of audioFields) {
    const key = audio[field];
    if (!key) continue;
    const blob = await loadBinaryBlob(key);
    if (!blob) throw new Error('Audio no disponible');
    audio[field] = await blobToDataUrl(blob);
  }
  return new Blob([JSON.stringify({ ...full, audio })], { type: 'application/json' });
}

async function storeMedia(url: string, name: string) {
  if (!/^data:[^,]*;base64,/i.test(url)) throw new Error('Formato multimedia incorrecto');
  const response = await fetch(url);
  return saveBinaryBlob(await response.blob(), name);
}

export async function importProjectFile(text: string): Promise<ProjectDocument> {
  const imported = deserializeProject(text);
  const audio = { ...imported.audio };
  for (const field of audioFields) {
    const key = audio[field];
    if (key?.startsWith('data:')) audio[field] = await storeMedia(key, field);
  }
  const pages = await Promise.all(pagesOf(imported).map(async page => ({
    ...page,
    items: await Promise.all(page.items.map(async item => {
      if (item.type !== 'photo' || !item.dataUrl) return item;
      return { ...item, assetKey: await storeMedia(item.dataUrl, item.name) };
    })),
  })));
  const { id, createdAt, updatedAt } = createEmptyDocument();
  return hydrateDocumentPhotos({ ...assemble(pages, imported.pageIndex ?? 0), id, createdAt, updatedAt, audio });
}

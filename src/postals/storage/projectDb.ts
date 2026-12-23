import { assemble, pagesOf } from '../engine/pages';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { ProjectDocument, StoredProjectMeta } from '../types/document';
import { saveLatestPostalPreview } from './latestPreview';

interface GabonStudioDB extends DBSchema {
  projects: {
    key: string;
    value: {
      doc: ProjectDocument;
      thumbnailDataUrl: string;
    };
    indexes: { 'by-updated': number };
  };
  blobs: {
    key: string;
    value: {
      key: string;
      blob: Blob;
      mimeType: string;
      name: string;
      createdAt: number;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<GabonStudioDB>> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<GabonStudioDB>('gureworld-postals-db', 1, {
      upgrade(db) {
        const projStore = db.createObjectStore('projects', { keyPath: 'doc.id' });
        projStore.createIndex('by-updated', 'doc.updatedAt');
        db.createObjectStore('blobs', { keyPath: 'key' });
      },
    });
  }
  return dbPromise;
}

export async function saveBinaryBlob(blob: Blob, name: string): Promise<string> {
  const db = await getDb();
  const key = `blob_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  await db.put('blobs', {
    key,
    blob,
    mimeType: blob.type || 'application/octet-stream',
    name,
    createdAt: Date.now(),
  });
  return key;
}

export async function loadBinaryBlob(key: string): Promise<Blob | null> {
  try {
    const db = await getDb();
    const record = await db.get('blobs', key);
    return record?.blob || null;
  } catch {
    return null;
  }
}

export async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function saveProjectToDb(doc: ProjectDocument, thumbnailDataUrl: string): Promise<void> {
  const db = await getDb();
  // Strip transient hydrated photo dataUrls if backed by IndexedDB binary blob keys
  const cleanDoc = assemble(pagesOf(doc).map(page => ({
    ...page,
    updatedAt: Date.now(),
    items: page.items.map((item) => {
      if (item.type === 'photo' && item.assetKey.startsWith('blob_')) {
        const { dataUrl: _drop, ...rest } = item;
        return rest;
      }
      return item;
    }),
  })), doc.pageIndex ?? 0);
  await db.put('projects', { doc: cleanDoc, thumbnailDataUrl });
  if (thumbnailDataUrl) {
    saveLatestPostalPreview(thumbnailDataUrl, doc.name || 'Postal del Valle');
  }
}

export async function loadProjectFromDb(id: string): Promise<ProjectDocument | null> {
  const db = await getDb();
  const record = await db.get('projects', id);
  if (!record) return null;
  return hydrateDocumentPhotos(record.doc);
}

export async function hydrateDocumentPhotos(doc: ProjectDocument): Promise<ProjectDocument> {
  const pages = await Promise.all(pagesOf(doc).map(async page => ({
    ...page,
    items: await Promise.all(page.items.map(async (item) => {
      if (item.type === 'photo' && item.assetKey.startsWith('blob_') && !item.dataUrl) {
        const blob = await loadBinaryBlob(item.assetKey);
        if (blob) {
          const dataUrl = await blobToDataUrl(blob);
          return { ...item, dataUrl };
        }
      }
      return item;
    })),
  })));
  return assemble(pages, doc.pageIndex ?? 0);
}

export async function listStoredProjects(): Promise<StoredProjectMeta[]> {
  try {
    const db = await getDb();
    const all = await db.getAll('projects');
    return all
      .map((r) => ({
        id: r.doc.id,
        pageCount: (r.doc.otherPages?.length ?? 0) + 1,
        name: r.doc.name,
        updatedAt: r.doc.updatedAt,
        createdAt: r.doc.createdAt,
        thumbnailDataUrl: r.thumbnailDataUrl,
        width: r.doc.width,
        height: r.doc.height,
        workshopMode: r.doc.workshopMode,
      }))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

export async function deleteProjectFromDb(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('projects', id);
}

export async function duplicateProjectInDb(id: string): Promise<ProjectDocument | null> {
  const db = await getDb();
  const existing = await db.get('projects', id);
  if (!existing) return null;
  const now = Date.now();
  const copy: ProjectDocument = {
    ...JSON.parse(JSON.stringify(existing.doc)),
    id: `proj_${now}_${Math.random().toString(36).slice(2, 7)}`,
    name: `${existing.doc.name} (copia)`,
    createdAt: now,
    updatedAt: now,
  };
  await db.put('projects', { doc: copy, thumbnailDataUrl: existing.thumbnailDataUrl });
  return hydrateDocumentPhotos(copy);
}

export async function renameProjectInDb(id: string, newName: string): Promise<void> {
  const db = await getDb();
  const existing = await db.get('projects', id);
  if (!existing) return;
  existing.doc.name = newName.trim() || existing.doc.name;
  existing.doc.updatedAt = Date.now();
  await db.put('projects', existing);
}

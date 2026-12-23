/**
 * Lightweight preview bridge between the lazy-loaded Postal Studio (Konva / IndexedDB)
 * and Gureworld's 3D scenes (GalleryScene easel + Nire Etxea gallery wall).
 * Keeps zero heavy dependencies in the 3D bundle.
 */
const LATEST_THUMB_KEY = 'gureworld_latest_postal_thumb_v1';
export const POSTAL_UPDATED_EVENT = 'gureworld:postal-updated';

export interface LatestPostalPreview {
  dataUrl: string;
  name: string;
  updatedAt: number;
}

export function getLatestPostalPreview(): LatestPostalPreview | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LATEST_THUMB_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LatestPostalPreview>;
    if (
      typeof parsed?.dataUrl === 'string' &&
      parsed.dataUrl.startsWith('data:image/') &&
      parsed.dataUrl.length < 350_000
    ) {
      return {
        dataUrl: parsed.dataUrl,
        name: typeof parsed.name === 'string' ? parsed.name : 'Postal del Valle',
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      };
    }
  } catch {
    // Ignore unavailable storage or malformed JSON
  }
  return null;
}

export function saveLatestPostalPreview(dataUrl: string, name: string): void {
  if (typeof window === 'undefined' || !dataUrl.startsWith('data:image/')) return;
  try {
    // Only store compact thumbnails so localStorage stays lean
    if (dataUrl.length > 350_000) return;
    const payload: LatestPostalPreview = {
      dataUrl,
      name: name.slice(0, 64),
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(LATEST_THUMB_KEY, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent(POSTAL_UPDATED_EVENT, { detail: payload }));
  } catch {
    // Ignore quota errors gracefully
  }
}

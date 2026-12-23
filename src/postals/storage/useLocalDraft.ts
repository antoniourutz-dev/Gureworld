import { pagesOf } from '../engine/pages';
import { useCallback, useEffect, useRef, useState } from 'react';
import { sharedImageCache } from '../engine/renderer';
import { generateProjectThumbnail } from '../export/exportEngine';
import type { ProjectDocument } from '../types/document';
import { saveProjectToDb } from './projectDb';

// Keep writes in edit order, even when one version still needs to load its images.
export function useLocalDraft(doc: ProjectDocument, editing: boolean, refresh: () => Promise<void>) {
  const [status, setStatus] = useState<'pending' | 'saved' | 'error'>('pending');
  const current = useRef(doc);
  current.current = doc;
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;
  const queued = useRef<Promise<boolean>>(Promise.resolve(true));
  const pending = useRef<number | undefined>(undefined);

  const save = useCallback(() => {
    window.clearTimeout(pending.current);
    const snapshot = current.current;
    queued.current = queued.current.then(async () => {
      try {
        const cover = pagesOf(snapshot)[0];
        await sharedImageCache.preloadDocument(cover);
        await saveProjectToDb(snapshot, generateProjectThumbnail(cover));
        if (snapshot === current.current) setStatus('saved');
        await refreshRef.current();
        return true;
      } catch {
        if (snapshot === current.current) setStatus('error');
        return false;
      }
    });
    return queued.current;
  }, []);

  useEffect(() => {
    if (!editing) return;
    setStatus('pending');
    pending.current = window.setTimeout(save, 850);
    const flush = () => { if (document.hidden) void save(); };
    document.addEventListener('visibilitychange', flush);
    return () => {
      window.clearTimeout(pending.current);
      document.removeEventListener('visibilitychange', flush);
    };
  }, [editing, doc, save]);

  return { status, save };
}

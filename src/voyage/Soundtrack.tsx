import { useEffect, useRef } from 'react';
import type { SceneId } from '../types/world';
import { isIsland } from './progress';
const tracks = import.meta.glob<string>('./tracks/*.mp3', { query: '?url', import: 'default', eager: true });
// Only the active scene fetches audio. Keep playback position during activities.
export function Soundtrack({ active, scene, volume }: { active: boolean; scene: SceneId; volume: number }) {
  const ref = useRef<HTMLAudioElement>(null);
  const url = isIsland(scene) ? tracks['./tracks/' + scene + '.mp3'] : undefined;
  useEffect(() => {
    const a = ref.current!;
    if (!url || !active) {
      a.pause();
      return;
    }
    function resume() {
      if (document.hidden) a.pause();
      else a.play().catch(() => {});
    }
    resume();
    document.addEventListener('visibilitychange', resume);
    document.addEventListener('pointerdown', resume);
    document.addEventListener('keydown', resume);
    return () => {
      a.pause();
      document.removeEventListener('visibilitychange', resume);
      document.removeEventListener('pointerdown', resume);
      document.removeEventListener('keydown', resume);
    };
  }, [active, url]);
  useEffect(() => {
    ref.current!.volume = Math.min(1, Math.max(0, volume * 0.37));
  }, [volume]);
  return <audio loop ref={ref} src={url} preload="none" hidden />;
}

import { useEffect, useRef, useState } from 'react';
import type { SceneId } from '../types/world';
import type { Island } from './progress';
import { AudioManager } from '../systems/AudioManager';

const tracks = import.meta.glob<string>('./tracks/*.mp3', { query: '?url', import: 'default', eager: true });

const SCENE_TRACK: Record<SceneId, { track: Island | 'french'; gain: number }> = {
  exterior: { track: 'bira', gain: 0.85 },
  etxea: { track: 'arte', gain: 0.72 },
  arcade: { track: 'doinu', gain: 0.92 },
  ku: { track: 'ku', gain: 1 },
  natura: { track: 'natura', gain: 1 },
  bira: { track: 'bira', gain: 1 },
  historia: { track: 'historia', gain: 1 },
  arte: { track: 'arte', gain: 1 },
  doinu: { track: 'doinu', gain: 1 },
  zientzia: { track: 'zientzia', gain: 1 },
  english: { track: 'english', gain: 1 },
  french: { track: 'french', gain: 1 },
};

const decodedCache = new Map<string, AudioBuffer>();
const inflightDecode = new Map<string, Promise<AudioBuffer | null>>();

function loadTrackBuffer(ctx: AudioContext, url: string): Promise<AudioBuffer | null> {
  const cached = decodedCache.get(url);
  if (cached) return Promise.resolve(cached);
  const existing = inflightDecode.get(url);
  if (existing) return existing;

  const task = fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    })
    .then((buf) => ctx.decodeAudioData(buf))
    .then((audioBuf) => {
      decodedCache.set(url, audioBuf);
      inflightDecode.delete(url);
      return audioBuf;
    })
    .catch(() => {
      inflightDecode.delete(url);
      return null;
    });

  inflightDecode.set(url, task);
  return task;
}

interface PlayingSlot {
  url: string;
  source: AudioBufferSourceNode;
  gain: GainNode;
}

const CROSSFADE_SEC = 0.88;

/**
 * Soundtrack: Seamless Web Audio soundtrack engine with crossfading between scenes,
 * smooth dialogue/menu ducking via GainNode ramps, zero autoplay warnings,
 * and automatic fallback to HTMLAudioElement if Web Audio decoding is unavailable.
 */
export function Soundtrack({
  active,
  ducked = false,
  scene,
  volume,
}: {
  active: boolean;
  ducked?: boolean;
  scene: SceneId;
  volume: number;
}) {
  const fallbackRef = useRef<HTMLAudioElement>(null);
  const rafRef = useRef<number | null>(null);
  const activeSlotRef = useRef<PlayingSlot | null>(null);
  const stopTimersRef = useRef<number[]>([]);
  const [useFallback, setUseFallback] = useState(false);
  const [gestureTick, setGestureTick] = useState(0);

  const cfg = SCENE_TRACK[scene];
  const url = cfg ? tracks['./tracks/' + cfg.track + '.mp3'] : undefined;
  const targetVolume = active ? Math.min(1, Math.max(0, volume * 0.37 * (cfg?.gain ?? 1) * (ducked ? 0.28 : 1))) : 0;
  const targetVolRef = useRef(targetVolume);
  targetVolRef.current = targetVolume;

  const fadeOutAndStop = (slot: PlayingSlot | null, ctx: AudioContext | null, fadeSec = CROSSFADE_SEC) => {
    if (!slot) return;
    if (ctx) {
      const now = ctx.currentTime;
      try {
        slot.gain.gain.cancelScheduledValues(now);
        slot.gain.gain.setValueAtTime(Math.max(0.0001, slot.gain.gain.value), now);
        slot.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      } catch {
        // Ignore ramp errors on closing contexts
      }
    }
    const timer = window.setTimeout(() => {
      try {
        slot.source.stop();
        slot.source.disconnect();
        slot.gain.disconnect();
      } catch {
        // Ignore already stopped sources
      }
      stopTimersRef.current = stopTimersRef.current.filter((id) => id !== timer);
    }, Math.ceil((fadeSec + 0.08) * 1000));
    stopTimersRef.current.push(timer);
  };

  // Unlock audio cleanly on first real user gesture so browsers never emit autoplay warnings
  useEffect(() => {
    if (useFallback || !active || !url) return;
    if (AudioManager.hasUnlockedAudio()) return;

    const unlock = () => {
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
      AudioManager.getSharedContext();
      setGestureTick((n) => n + 1);
    };
    document.addEventListener('pointerdown', unlock);
    document.addEventListener('keydown', unlock);
    return () => {
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
    };
  }, [active, url, useFallback]);

  // Primary Web Audio crossfade engine
  useEffect(() => {
    if (useFallback) return;
    let cancelled = false;

    const syncWebAudio = () => {
      const hidden = typeof document !== 'undefined' && document.hidden;
      const ctx = AudioManager.hasUnlockedAudio() ? AudioManager.getSharedContext() : null;

      if (!active || !url || hidden) {
        if (activeSlotRef.current) {
          fadeOutAndStop(activeSlotRef.current, ctx, 0.42);
          activeSlotRef.current = null;
        }
        return;
      }

      if (!ctx) return;

      // Same track already playing: keep playing continuously
      if (activeSlotRef.current && activeSlotRef.current.url === url) {
        return;
      }

      const outgoing = activeSlotRef.current;
      activeSlotRef.current = null;
      if (outgoing) {
        fadeOutAndStop(outgoing, ctx, CROSSFADE_SEC);
      }

      loadTrackBuffer(ctx, url).then((buffer) => {
        if (cancelled) return;
        if (!buffer) {
          setUseFallback(true);
          return;
        }
        if (typeof document !== 'undefined' && document.hidden) return;
        if (activeSlotRef.current && activeSlotRef.current.url === url) return;

        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const gain = ctx.createGain();
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(Math.max(0.0001, targetVolRef.current), now + CROSSFADE_SEC);

        source.connect(gain);
        gain.connect(ctx.destination);
        source.start(now);

        activeSlotRef.current = { url, source, gain };
      });
    };

    syncWebAudio();
    document.addEventListener('visibilitychange', syncWebAudio);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', syncWebAudio);
    };
  }, [active, url, useFallback, gestureTick]);

  // Smooth volume & ducking updates on active Web Audio node
  useEffect(() => {
    if (useFallback) return;
    const slot = activeSlotRef.current;
    const ctx = AudioManager.hasUnlockedAudio() ? AudioManager.getSharedContext() : null;
    if (!slot || !ctx) return;
    const now = ctx.currentTime;
    slot.gain.gain.setTargetAtTime(Math.max(0.0001, targetVolume), now, 0.14);
  }, [targetVolume, useFallback]);

  // Stop all Web Audio playback cleanly on unmount
  useEffect(() => {
    return () => {
      stopTimersRef.current.forEach((id) => window.clearTimeout(id));
      stopTimersRef.current = [];
      const slot = activeSlotRef.current;
      activeSlotRef.current = null;
      if (slot) {
        try {
          slot.source.stop();
          slot.source.disconnect();
          slot.gain.disconnect();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  // Fallback HTMLAudioElement controller (only engaged if Web Audio decoding fails)
  useEffect(() => {
    if (!useFallback) return;
    const a = fallbackRef.current;
    if (!a) return;
    if (!url || !active) {
      a.pause();
      return;
    }

    let waitingForGesture = false;
    function detachGesture() {
      if (!waitingForGesture) return;
      waitingForGesture = false;
      document.removeEventListener('pointerdown', onGesture);
      document.removeEventListener('keydown', onGesture);
    }
    function onGesture() {
      if (!a || document.hidden) return;
      a.play()
        .then(detachGesture)
        .catch(() => {});
    }
    function syncPlayback() {
      if (!a) return;
      if (document.hidden) {
        a.pause();
        return;
      }
      if (!a.paused) {
        detachGesture();
        return;
      }
      a.play()
        .then(detachGesture)
        .catch(() => {
          if (!waitingForGesture) {
            waitingForGesture = true;
            document.addEventListener('pointerdown', onGesture);
            document.addEventListener('keydown', onGesture);
          }
        });
    }

    a.volume = 0;
    syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      a.pause();
      detachGesture();
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, [active, url, useFallback]);

  useEffect(() => {
    if (!useFallback) return;
    const a = fallbackRef.current;
    if (!a) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const startVol = a.volume;
    const delta = targetVolume - startVol;
    if (Math.abs(delta) < 0.004) {
      a.volume = targetVolume;
      return;
    }
    const start = performance.now();
    const duration = 420;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / duration);
      const eased = k * (2 - k);
      a.volume = Math.min(1, Math.max(0, startVol + delta * eased));
      if (k < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [targetVolume, url, useFallback]);

  return useFallback ? <audio loop ref={fallbackRef} src={url} preload="none" hidden /> : null;
}

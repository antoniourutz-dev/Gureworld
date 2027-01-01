import { useSyncExternalStore } from 'react';

/**
 * The one sound output of the whole game.
 *
 * Tablets are strict with sound: they allow few outputs at a time, they only open one while a finger
 * is being lifted, and they close it when another app, a call or the microphone needs it, without
 * telling anybody. So there is a single output, every touch checks that it is awake, and if it has
 * died a new one takes its place and everybody who was playing is told.
 */
type Session = { type: string };
const session = () => (typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { audioSession?: Session }).audioSession);
let ctx: AudioContext | null = null;
let generation = 0;
let asked = 0;
let touched = false;
let listening = 0;
let checking = false;
const fans = new Set<() => void>();
const tell = () => fans.forEach((f) => f());

/** Called when the output starts, stops or is replaced. */
export function onSound(f: () => void) {
  fans.add(f);
  return () => void fans.delete(f);
}
export const soundTurn = () => generation;
/** Changes when the output has been replaced: nodes made before no longer sound. */
export const useSoundTurn = () => useSyncExternalStore(onSound, soundTurn, soundTurn);
export const isAwake = () => ctx?.state === 'running';
/** A touch or a key has already allowed sound. */
export const wasTouched = () => touched;

const calm = () => {
  const s = session();
  // Plays even when the side switch of an iPad is on silent, as videos and games do.
  if (s && !listening)
    try {
      s.type = 'playback';
    } catch {
      // Older systems do not let it change.
    }
};
function open() {
  const Kind = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Kind) return null;
  calm();
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  let c: AudioContext;
  try {
    // A slightly longer buffer on tablets: while the picture is busy, a short one crackles and cuts out.
    c = new Kind({ latencyHint: coarse ? 'balanced' : 'interactive' });
  } catch {
    try {
      c = new Kind();
    } catch {
      return null;
    }
  }
  c.onstatechange = () => {
    if (c === ctx) tell();
  };
  return c;
}
/** The output, or null if this browser has none. Asks it to wake up if it sleeps. */
export function output(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  watch();
  if (!ctx || ctx.state === 'closed') {
    ctx = open();
    if (!ctx) return null;
  }
  if (ctx.state !== 'running') wake();
  return ctx;
}
/** An effect asked for now is worth playing. While the output sleeps its clock stands still, and everything asked meanwhile would sound at once later. */
export const worth = () => !!ctx && (ctx.state === 'running' || performance.now() - asked < 350);

function wake() {
  const c = ctx;
  // Also 'interrupted', which only Safari has.
  if (!c || c.state === 'running' || c.state === 'closed') return;
  c.resume().catch(() => {});
}
function replace() {
  const old = ctx;
  ctx = open();
  generation++;
  old?.close().catch(() => {});
  wake();
  tell();
}
/** Some tablets say that the output runs while its clock has stopped. */
function check() {
  const c = ctx;
  if (!c || checking || c.state !== 'running' || document.hidden) return;
  checking = true;
  const from = c.currentTime;
  window.setTimeout(() => {
    checking = false;
    if (c === ctx && c.state === 'running' && !document.hidden && c.currentTime === from) replace();
  }, 700);
}
let watched = false,
  lastCheck = 0;
function touch(e: Event) {
  // Lifting the finger is what counts as permission on iPad. Pressing is not.
  const real = e.type !== 'pointerdown' || (e as PointerEvent).pointerType === 'mouse';
  const now = performance.now();
  if (real) {
    asked = now;
    if (!touched) {
      touched = true;
      // The voice needs its own first time.
      warmVoice();
      tell();
    }
  }
  if (!ctx) return;
  if (ctx.state !== 'running') {
    const c = ctx;
    c.resume().catch(() => {});
    if (real)
      try {
        // One silent sample opens the way on older iPads.
        const s = c.createBufferSource();
        s.buffer = c.createBuffer(1, 1, c.sampleRate);
        s.connect(c.destination);
        s.start(0);
      } catch {
        // Nothing to do: the next touch tries again.
      }
    // Still asleep well after a real touch: that output will not come back.
    if (real) window.setTimeout(() => c === ctx && !document.hidden && c.state !== 'running' && performance.now() - asked < 2600 && replace(), 1800);
  } else if (real && now - lastCheck > 4000) {
    lastCheck = now;
    check();
  }
}
function back() {
  if (document.hidden) {
    // A voice cut off by leaving the page would block the next ones.
    window.speechSynthesis?.cancel();
    return;
  }
  calm();
  wake();
  window.setTimeout(check, 300);
}
/** Listens for touches from the start. Never stops: sound can be taken away at any moment. */
export function watch() {
  if (watched || typeof document === 'undefined') return;
  watched = true;
  for (const k of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(k, touch, { capture: true, passive: true });
  document.addEventListener('visibilitychange', back);
  window.addEventListener('pageshow', back);
  window.addEventListener('focus', back);
  calm();
  const s = window.speechSynthesis;
  // Voices arrive a moment after the page.
  s?.getVoices();
  s?.addEventListener?.('voiceschanged', tell);
}
/** Call before using the microphone, and the answer when it is no longer needed. */
export function microphone() {
  listening++;
  const s = session();
  if (s)
    try {
      s.type = 'play-and-record';
    } catch {
      // Older systems decide by themselves.
    }
  let done = false;
  return () => {
    if (done) return;
    done = true;
    listening = Math.max(0, listening - 1);
    // The tablet takes a moment to give the speaker back.
    window.setTimeout(() => {
      calm();
      wake();
      check();
    }, 250);
  };
}

// ---------------------------------------------------------------- voices
let last: SpeechSynthesisUtterance | null = null;
let turn = 0;
function warmVoice() {
  const s = window.speechSynthesis;
  if (!s || typeof SpeechSynthesisUtterance === 'undefined' || s.speaking || s.pending) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  s.speak(u);
}
const codes = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase();
/** The best voice of the device for a language: the exact accent first, and one that works offline. */
export function voiceFor(lang: string) {
  const all = typeof window === 'undefined' ? [] : (window.speechSynthesis?.getVoices() ?? []),
    want = lang.toLowerCase(),
    near = all.filter((v) => codes(v).startsWith(want.slice(0, 2)));
  return near.find((v) => v.localService && codes(v) === want) ?? near.find((v) => codes(v) === want) ?? near.find((v) => v.localService) ?? near[0] ?? null;
}
export function hush() {
  turn++;
  last = null;
  window.speechSynthesis?.cancel();
}
/** Reads a line aloud. False if this device has no way to do it. */
export function speak(line: string, lang: string, opts: { rate?: number; volume?: number; end?: () => void; fail?: () => void } = {}) {
  const s = typeof window === 'undefined' ? undefined : window.speechSynthesis;
  if (!s || typeof SpeechSynthesisUtterance === 'undefined') return false;
  const voice = voiceFor(lang);
  // Without a Basque voice another accent would teach the wrong sounds.
  if (!voice && lang.startsWith('eu')) return false;
  const mine = ++turn,
    u = new SpeechSynthesisUtterance(line);
  u.lang = voice?.lang.replace('_', '-') ?? lang;
  if (voice) u.voice = voice;
  u.rate = opts.rate ?? 0.92;
  u.volume = opts.volume ?? 1;
  let over = false;
  const close = (f?: () => void) => {
    if (over) return;
    over = true;
    if (mine === turn) (f?.(), (last = null));
  };
  u.onend = () => close(opts.end);
  u.onerror = (e) => close(e.error === 'canceled' || e.error === 'interrupted' ? undefined : (opts.fail ?? opts.end));
  // Kept here, or the browser may throw it away before it ends and never say so.
  last = u;
  const go = () => {
    if (mine !== turn || last !== u) return;
    s.resume();
    s.speak(u);
  };
  if (s.speaking || s.pending) {
    // Tablets lose a line given in the same instant as a cancel.
    s.cancel();
    window.setTimeout(go, 90);
  } else go();
  return true;
}

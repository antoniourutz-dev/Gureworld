import { AudioManager } from '../../systems/AudioManager';
import { beatAt, midi, secondsAt, type InstrumentId, type Piece, type Track, type VoiceId } from './pieces';

/** Notes recorded for each instrument. Every other note is one of these, a little faster or slower. */
const recorded: Partial<Record<VoiceId, string[]>> = {
  piano: ['C2', 'G2', 'C3', 'G3', 'C4', 'G4', 'C5', 'G5', 'C6'],
  violin: ['G3', 'C4', 'E4', 'G4', 'C5', 'E5', 'A5', 'C6'],
  cello: ['C2', 'G2', 'C3', 'G3', 'C4', 'G4'],
  guitar: ['E2', 'A2', 'D3', 'G3', 'C4', 'E4', 'A4', 'D5'],
  harp: ['E3', 'G3', 'B3', 'D4', 'F4', 'A4', 'C5', 'E5', 'G5', 'B5'],
  flute: ['C4', 'E4', 'A4', 'C5', 'E5', 'A5', 'C6'],
  clarinet: ['D3', 'F3', 'As3', 'D4', 'F4', 'As4', 'D5', 'F5', 'As5'],
  saxophone: ['D3', 'Gs3', 'D4', 'Gs4', 'D5', 'Gs5'],
  trumpet: ['F3', 'A3', 'Ds4', 'G4', 'D5', 'F5', 'A5'],
  xylophone: ['G4', 'C5', 'G5', 'C6', 'G6'],
  bass: ['E1', 'G1', 'As1', 'Cs2', 'E2', 'G2', 'As2', 'Cs3'],
};
/** How loud each recording has to be so that they blend. */
export const level: Record<VoiceId, number> = { piano: 1, violin: 0.95, cello: 0.7, guitar: 0.9, harp: 0.75, flute: 0.68, clarinet: 0.52, saxophone: 0.72, trumpet: 0.7, xylophone: 1.15, bass: 0.95, drums: 1.15, synth: 0.21, pad: 0.12 };
/** Seconds a note keeps ringing after it is let go. */
const ring: Partial<Record<VoiceId, number>> = { piano: 0.35, guitar: 0.4, harp: 1, xylophone: 0.8, violin: 0.14, cello: 0.16, bass: 0.12 };

type Sample = { n: number; buffer: AudioBuffer };
const loaded = new Map<VoiceId, Promise<Sample[]>>();
const files = (by: VoiceId) => (recorded[by] ?? []).map((x) => ({ n: midi(x.replace('s', '#')), url: `/instruments/${by}/${x}.mp3` }));
export function load(by: VoiceId): Promise<Sample[]> {
  const old = loaded.get(by);
  if (old) return old;
  const ctx = AudioManager.getSharedContext();
  if (!ctx || !recorded[by]) return Promise.resolve([]);
  const job = Promise.all(
    files(by).map(async ({ n, url }) => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(url + ' ' + r.status);
      return { n, buffer: await ctx.decodeAudioData(await r.arrayBuffer()) };
    }),
  );
  loaded.set(by, job);
  // A failed download can be tried again.
  job.catch(() => loaded.delete(by));
  return job;
}
let noise: AudioBuffer | null = null;
function hiss(ctx: AudioContext) {
  if (noise?.sampleRate === ctx.sampleRate) return noise;
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noise;
}
function drum(ctx: AudioContext, out: AudioNode, kind: number, at: number, v: number) {
  const g = ctx.createGain();
  g.connect(out);
  const burst = (type: BiquadFilterType, freq: number, gain: number, time: number, q = 0.8, wait = 0) => {
    const s = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      e = ctx.createGain();
    s.buffer = hiss(ctx);
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    e.gain.setValueAtTime(0.0001, at);
    e.gain.setValueAtTime(gain * v, at + wait);
    e.gain.exponentialRampToValueAtTime(0.0008, at + wait + time);
    s.connect(f).connect(e).connect(g);
    s.start(at, Math.random() * 0.4);
    s.stop(at + wait + time + 0.02);
  };
  const thump = (from: number, to: number, gain: number, time: number) => {
    const o = ctx.createOscillator(),
      e = ctx.createGain();
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + time * 0.4);
    e.gain.setValueAtTime(gain * v, at);
    e.gain.exponentialRampToValueAtTime(0.0008, at + time);
    o.connect(e).connect(g);
    o.start(at);
    o.stop(at + time + 0.02);
  };
  if (kind === 0) (thump(150, 46, 1.1, 0.3), burst('lowpass', 2600, 0.18, 0.02));
  else if (kind === 1) (thump(220, 160, 0.35, 0.12), burst('highpass', 1500, 0.5, 0.17));
  else if (kind === 2) burst('highpass', 7800, 0.24, 0.05);
  else if (kind === 3) [0, 0.012, 0.026].forEach((w) => burst('bandpass', 1500, 0.7, w > 0.02 ? 0.16 : 0.02, 1.2, w));
  else if (kind === 4) burst('highpass', 4800, 0.36, 1.5);
  else if (kind === 5) thump(130, 72, 0.95, 0.42);
  else burst('highpass', 6200, 0.16, 0.09, 0.8, 0.008);
}
function wave(ctx: AudioContext, out: AudioNode, by: 'synth' | 'pad', n: number, at: number, d: number, v: number) {
  const f = ctx.createBiquadFilter(),
    e = ctx.createGain(),
    pad = by === 'pad',
    hz = 440 * 2 ** ((n - 69) / 12);
  f.type = 'lowpass';
  f.frequency.setValueAtTime(pad ? 900 : 5200, at);
  f.frequency.exponentialRampToValueAtTime(pad ? 1700 : 1500, at + (pad ? d * 0.7 : 0.35));
  f.Q.value = pad ? 0.6 : 3;
  const up = pad ? 0.35 : 0.008,
    end = at + d;
  e.gain.setValueAtTime(0, at);
  e.gain.linearRampToValueAtTime(v, at + up);
  e.gain.setValueAtTime(v, Math.max(at + up, end));
  e.gain.linearRampToValueAtTime(0, end + (pad ? 0.6 : 0.12));
  f.connect(e).connect(out);
  for (const cents of pad ? [-9, 0, 8] : [-6, 6]) {
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = hz;
    o.detune.value = cents;
    o.connect(f);
    o.start(at);
    o.stop(end + 0.7);
  }
}
/** One note, now or later. */
export function sound(ctx: AudioContext, out: AudioNode, by: VoiceId, set: Sample[], n: number, at: number, d: number, v: number) {
  if (by === 'drums') return drum(ctx, out, n, at, v * level.drums);
  if (by === 'synth' || by === 'pad') return wave(ctx, out, by, n, at, d, v * level[by]);
  if (!set.length) return;
  const s = set.reduce((a, b) => (Math.abs(b.n - n) < Math.abs(a.n - n) ? b : a)),
    src = ctx.createBufferSource(),
    e = ctx.createGain(),
    rate = 2 ** ((n - s.n) / 12),
    g = v * level[by],
    // Nothing plays past the end of the recording.
    end = Math.min(at + d, at + s.buffer.duration / rate - 0.12),
    out2 = ring[by] ?? 0.1;
  src.buffer = s.buffer;
  src.playbackRate.value = rate;
  e.gain.setValueAtTime(g, at);
  e.gain.setValueAtTime(g, Math.max(at + 0.01, end));
  e.gain.linearRampToValueAtTime(0, end + out2);
  src.connect(e).connect(out);
  src.start(at);
  src.stop(end + out2 + 0.02);
}
/** Plays a single note at once, on a loaded instrument. */
export async function pluck(by: InstrumentId, n: number, d = 1.1, v = 0.9) {
  const ctx = AudioManager.getSharedContext(),
    out = AudioManager.getMusicBus();
  if (!ctx || !out) return;
  const set = await load(by).catch(() => []);
  sound(ctx, out, by, set, n, ctx.currentTime + 0.005, d, v);
  pulse[by] = performance.now();
}
/** When each player last struck a note, so the scene can move with the music. */
export const pulse: Partial<Record<VoiceId, number>> = {};

export interface Playing {
  piece: Piece;
  /** From 0 to 1. */
  at: () => number;
  mute: (track: number, off: boolean) => void;
  stop: () => void;
}
let current: Playing | null = null;
export const nowPlaying = () => current;
/** The whole band. Notes are handed to the sound card a moment before they are due, so the beat never trips. */
export async function perform(piece: Piece, opts: { from?: number; to?: number; quiet?: number[]; done?: () => void; dead?: () => boolean } = {}): Promise<Playing | null> {
  current?.stop();
  const ctx = AudioManager.getSharedContext(),
    bus = AudioManager.getMusicBus();
  if (!ctx || !bus) return null;
  const sets = await Promise.all(piece.tracks.map((t) => load(t.by)));
  if (opts.dead?.()) return null;
  current?.stop();
  const master = ctx.createGain();
  master.gain.value = 0.85;
  // Everyone at once must not crackle.
  const roof = ctx.createDynamicsCompressor();
  roof.threshold.value = -9;
  roof.knee.value = 6;
  roof.ratio.value = 12;
  roof.attack.value = 0.003;
  roof.release.value = 0.16;
  master.connect(roof).connect(bus);
  const gains = piece.tracks.map((t, i) => {
    const g = ctx.createGain(),
      p = ctx.createStereoPanner?.();
    g.gain.value = opts.quiet?.includes(i) ? 0 : (t.gain ?? 1);
    if (p) {
      p.pan.value = piece.tracks.length > 1 ? (i / (piece.tracks.length - 1) - 0.5) * 0.7 : 0;
      g.connect(p).connect(master);
    } else g.connect(master);
    return g;
  });
  const b0 = opts.from ?? 0,
    b1 = opts.to ?? piece.beats,
    zero = secondsAt(piece, b0),
    start = ctx.currentTime + 0.12 - zero,
    next = piece.tracks.map(() => 0),
    sorted = piece.tracks.map((t) => [...t.notes].filter((n) => n.t >= b0 - 0.001 && n.t < b1).sort((a, b) => a.t - b.t));
  let over = false,
    timer = 0;
  const flashes: number[] = [];
  const tick = () => {
    const now = ctx.currentTime - start;
    piece.tracks.forEach((t, i) => {
      for (; next[i] < sorted[i].length; next[i]++) {
        const n = sorted[i][next[i]],
          s = secondsAt(piece, n.t);
        // Browsers slow the clock of a hidden page.
        if (s > now + (document.hidden ? 1.8 : 0.35)) break;
        const at = Math.max(ctx.currentTime, start + s);
        sound(ctx, gains[i], t.by, sets[i], n.n, at, secondsAt(piece, n.t + n.d) - s, n.v);
        flashes.push(window.setTimeout(() => gains[i].gain.value > 0.01 && (pulse[t.by] = performance.now()), Math.max(0, (at - ctx.currentTime) * 1000)));
      }
    });
    if (now > secondsAt(piece, b1) + 0.7) {
      playing.stop();
      opts.done?.();
    }
  };
  const playing: Playing = {
    piece,
    at: () => Math.min(1, Math.max(0, (beatAt(piece, Math.max(0, ctx.currentTime - start)) - b0) / (b1 - b0))),
    mute: (i, off) => gains[i].gain.setTargetAtTime(off ? 0 : (piece.tracks[i].gain ?? 1), ctx.currentTime, 0.03),
    stop: () => {
      if (over) return;
      over = true;
      clearInterval(timer);
      flashes.forEach(clearTimeout);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
      window.setTimeout(() => (master.disconnect(), roof.disconnect()), 500);
      if (current === playing) current = null;
    },
  };
  current = playing;
  tick();
  timer = window.setInterval(tick, 70);
  return playing;
}
export const silence = () => current?.stop();
export type { Track };

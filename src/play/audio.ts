import { steps, type Score } from './model';
import { wave } from './wave';
import { output } from '../systems/sound';
import bank from './band.mp3?url';

// Rendered locally with FluidSynth and GeneralUser GS 1.471 by S. Christian Collins.
// 13 piano notes C4–C5, 13 fingered bass notes C2–C3, GM kit 36/38/42/45/49.
// See public/GeneralUser-LICENSE.txt.
let decoded: Promise<AudioBuffer> | undefined;
const load = (context: BaseAudioContext) =>
  (decoded ??= fetch(bank)
    .then(async (data) => {
      if (!data.ok) throw Error('Instrument bank unavailable');
      return context.decodeAudioData(await data.arrayBuffer());
    })
    .catch((err) => {
      decoded = undefined;
      throw err;
    }));

function trigger(bus: AudioNode, buffer: AudioBuffer, track: number, note: number, at: number) {
  const ctx = bus.context;
  const source = ctx.createBufferSource(),
    gain = ctx.createGain();
  source.buffer = buffer;
  const duration = track === 1 ? 0.49 : 1.47;
  gain.gain.setValueAtTime(track === 2 ? 0.75 : 0.63, at);
  gain.gain.setTargetAtTime(0.0001, at + duration * 0.76, duration * 0.048);
  source.connect(gain).connect(bus);
  source.start(at, (track * 13 + note) * 1.5, duration);
  return source;
}

export class Band {
  private context: AudioContext;
  private bus: GainNode;
  private limiter: DynamicsCompressorNode;
  private active = new Set<AudioBufferSourceNode>();
  private timer = 0;
  private paint = 0;
  private generation = 0;
  private buffer: AudioBuffer | undefined;

  constructor() {
    const ctx = output();
    if (!ctx) throw Error('No sound here');
    this.context = ctx;
    this.bus = ctx.createGain();
    const limiter = (this.limiter = ctx.createDynamicsCompressor());
    this.bus.connect(limiter).connect(ctx.destination);
  }
  async ready(volume: number) {
    this.bus.gain.value = volume * 0.72;
    const generation = this.generation;
    const [, samples] = await Promise.all([this.context.resume(), load(this.context)]);
    this.buffer = samples;
    return generation === this.generation;
  }
  strike(track: number, note: number, at = this.context.currentTime) {
    if (!this.buffer) return;
    const source = trigger(this.bus, this.buffer, track, note, at);
    source.onended = () => {
      this.active.delete(source);
    };
    this.active.add(source);
  }
  // Schedule on the audio clock. Animation frames only update the visual playhead.
  play(read: () => Score, highlight: (i: number) => void) {
    const ctx = this.context;
    let next = ctx.currentTime + 0.035,
      index = 0;
    const queue: { at: number; index: number }[] = [];
    const schedule = () => {
      const { tracks, bpm } = read();
      if (next < ctx.currentTime - 0.1) next = ctx.currentTime;
      while (next < ctx.currentTime + 0.1) {
        tracks.forEach((row, t) => {
          for (let n = 0; n < 13; n++) if (row[index] & (1 << n)) this.strike(t, n, next);
        });
        queue.push({ at: next, index });
        next += 30 / bpm;
        index = (index + 1) % tracks[0].length;
      }
    };
    const draw = () => {
      while (queue.length && queue[0].at <= ctx.currentTime) highlight(queue.shift()!.index);
      this.paint = requestAnimationFrame(draw);
    };
    schedule();
    draw();
    this.timer = window.setInterval(schedule, 25);
  }
  stop() {
    this.generation++;
    clearInterval(this.timer);
    cancelAnimationFrame(this.paint);
    this.active.forEach((source) => source.stop());
    this.active.clear();
  }
  dispose() {
    this.stop();
    this.bus.disconnect();
    this.limiter.disconnect();
  }
}

// Bounce two repeats plus the natural decay, using the same sample offsets as live playback.
export async function renderSong({ tracks, bpm }: Score) {
  const rate = 44100;
  const time = 30 / bpm;
  const ctx = new OfflineAudioContext(1, Math.ceil((steps * 2 * time + 1.5) * rate), rate);
  const buffer = await load(ctx);
  const limiter = ctx.createDynamicsCompressor();
  limiter.connect(ctx.destination);
  for (let i = 0; i < steps * 2; i++) {
    tracks.forEach((row, t) => {
      for (let n = 0; n < 13; n++) if (row[i % steps] & (1 << n)) trigger(limiter, buffer, t, n, i * time);
    });
  }
  return wave((await ctx.startRendering()).getChannelData(0), rate);
}

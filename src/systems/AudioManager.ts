import type { SceneId } from '../types/world';
import { onSound, output, wasTouched, watch, worth } from './sound';

export type InstrumentVoice = 'piano' | 'txalaparta' | 'crystal';
export type FootstepSurface = 'stone' | 'grass' | 'wood';

interface AmbienceNodes {
  source: AudioBufferSourceNode;
  filter: BiquadFilterNode;
  lfo: OscillatorNode;
  lfoGain: GainNode;
  gain: GainNode;
}

const AMBIENCE_PROFILE: Record<
  SceneId,
  { filterType: BiquadFilterType; freq: number; q: number; lfoHz: number; lfoDepth: number; gain: number }
> = {
  french: { filterType: 'lowpass', freq: 420, q: 0.7, lfoHz: 0.1, lfoDepth: 110, gain: 0.04 },
  english: { filterType: 'lowpass', freq: 340, q: 0.9, lfoHz: 0.13, lfoDepth: 145, gain: 0.058 },
  exterior: { filterType: 'bandpass', freq: 470, q: 0.75, lfoHz: 0.08, lfoDepth: 110, gain: 0.04 },
  natura: { filterType: 'bandpass', freq: 520, q: 0.85, lfoHz: 0.09, lfoDepth: 125, gain: 0.044 },
  historia: { filterType: 'bandpass', freq: 410, q: 0.7, lfoHz: 0.07, lfoDepth: 85, gain: 0.032 },
  bira: { filterType: 'bandpass', freq: 460, q: 0.75, lfoHz: 0.08, lfoDepth: 95, gain: 0.032 },
  arte: { filterType: 'lowpass', freq: 310, q: 0.6, lfoHz: 0.06, lfoDepth: 55, gain: 0.022 },
  ku: { filterType: 'lowpass', freq: 300, q: 0.6, lfoHz: 0.07, lfoDepth: 50, gain: 0.02 },
  doinu: { filterType: 'lowpass', freq: 330, q: 0.65, lfoHz: 0.08, lfoDepth: 60, gain: 0.022 },
  zientzia: { filterType: 'lowpass', freq: 320, q: 0.7, lfoHz: 0.1, lfoDepth: 65, gain: 0.022 },
  arcade: { filterType: 'lowpass', freq: 360, q: 0.6, lfoHz: 0.12, lfoDepth: 55, gain: 0.018 },
  etxea: { filterType: 'lowpass', freq: 230, q: 0.5, lfoHz: 0.05, lfoDepth: 30, gain: 0.014 },
};

/**
 * AudioManager: Procedural Web Audio API sound engine with a dynamics-compressed master bus,
 * sample-accurate multi-voice synthesis (Grand Piano, Basque Wooden Txalaparta, Crystal Synth),
 * surface-aware footsteps, procedural biome ambience, and kinetic gameplay foley.
 */
class AudioManagerService {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private stepNoiseBuffer: AudioBuffer | null = null;
  private pinkNoiseBuffer: AudioBuffer | null = null;
  private ambience: AmbienceNodes | null = null;
  private ambienceState: { scene: SceneId; active: boolean; volume: number; ducked: boolean } = {
    scene: 'exterior',
    active: false,
    volume: 0.65,
    ducked: false,
  };
  private enabled = true;
  private volume = 0.65;
  private lastFootstepTime = 0;

  public hasUnlockedAudio(): boolean {
    return wasTouched();
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    const ctx = output();
    if (!ctx) return null;
    if (ctx !== this.ctx) this.build(ctx);
    return ctx;
  }

  /** Mixer for a new output. What belonged to the old one is forgotten. */
  private build(ctx: AudioContext): void {
    this.ctx = ctx;
    this.ambience = null;
    this.lastFootstepTime = 0;
    this.compressor = ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -14;
    this.compressor.knee.value = 18;
    this.compressor.ratio.value = 4;
    this.compressor.attack.value = 0.005;
    this.compressor.release.value = 0.12;
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.volume;
    this.compressor.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);
  }

  private getBus(): AudioNode | null {
    // Nothing is queued while the output sleeps: it would all sound at once later.
    const ctx = this.ensureContext();
    if (!ctx || !this.compressor || !worth()) return null;
    return this.compressor;
  }

  /** Shared Web Audio context for synchronized music playback & crossfades. */
  public getSharedContext(): AudioContext | null {
    return this.ensureContext();
  }

  /** Where music goes in: past the compressor of the effects, so that loud passages do not pump. */
  public getMusicBus(): AudioNode | null {
    return this.ensureContext() && this.masterGain;
  }

  private getStepNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.stepNoiseBuffer && this.stepNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.stepNoiseBuffer;
    }
    const len = Math.max(1, Math.floor(ctx.sampleRate * 0.08));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    this.stepNoiseBuffer = buf;
    return buf;
  }

  private getPinkNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.pinkNoiseBuffer && this.pinkNoiseBuffer.sampleRate === ctx.sampleRate) {
      return this.pinkNoiseBuffer;
    }
    const seconds = 3;
    const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }
    // Seamless loop edge crossfade over last 4096 samples
    const fade = Math.min(4096, Math.floor(len / 8));
    for (let i = 0; i < fade; i++) {
      const k = i / fade;
      data[len - fade + i] = data[len - fade + i] * (1 - k) + data[i] * k;
    }
    this.pinkNoiseBuffer = buf;
    return buf;
  }

  public setSettings(enabled: boolean, volume: number): void {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.04);
    }
    if (!this.enabled) {
      this.stopAmbience();
    } else if (this.ambienceState.active) {
      this.applyAmbience();
    }
  }

  private stopAmbience(): void {
    if (!this.ambience) return;
    const nodes = this.ambience;
    this.ambience = null;
    try {
      nodes.source.stop();
      nodes.lfo.stop();
      nodes.source.disconnect();
      nodes.filter.disconnect();
      nodes.lfo.disconnect();
      nodes.lfoGain.disconnect();
      nodes.gain.disconnect();
    } catch {
      // Ignore already stopped audio nodes
    }
  }

  constructor() {
    if (typeof document === 'undefined') return;
    watch();
    // The output woke up, slept or was replaced: the background follows.
    onSound(() => this.applyAmbience());
    document.addEventListener('visibilitychange', () => this.applyAmbience());
  }

  private applyAmbience(): void {
    const { scene, active, volume, ducked } = this.ambienceState;
    if (!active || !this.enabled || (typeof document !== 'undefined' && document.hidden)) {
      if (this.ambience && this.ctx) {
        this.ambience.gain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.18);
      }
      return;
    }

    // Browsers want a touch first.
    if (!wasTouched()) return;
    const ctx = this.ensureContext();
    const bus = this.compressor;
    if (!ctx || !bus) return;

    const profile = AMBIENCE_PROFILE[scene] ?? AMBIENCE_PROFILE.exterior;
    const now = ctx.currentTime;

    if (!this.ambience) {
      const source = ctx.createBufferSource();
      source.buffer = this.getPinkNoiseBuffer(ctx);
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = profile.filterType;
      filter.frequency.setValueAtTime(profile.freq, now);
      filter.Q.setValueAtTime(profile.q, now);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(profile.lfoHz, now);

      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(profile.lfoDepth, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(bus);

      source.start(now);
      lfo.start(now);
      this.ambience = { source, filter, lfo, lfoGain, gain };
    }

    const nodes = this.ambience;
    nodes.filter.type = profile.filterType;
    nodes.filter.frequency.setTargetAtTime(profile.freq, now, 0.35);
    nodes.filter.Q.setTargetAtTime(profile.q, now, 0.35);
    nodes.lfo.frequency.setTargetAtTime(profile.lfoHz, now, 0.35);
    nodes.lfoGain.gain.setTargetAtTime(profile.lfoDepth, now, 0.35);

    const targetGain = Math.max(0.0001, profile.gain * Math.max(0, Math.min(1, volume)) * (ducked ? 0.38 : 1));
    nodes.gain.gain.setTargetAtTime(targetGain, now, 0.35);
  }

  public setAmbience(scene: SceneId, active: boolean, volume: number, ducked: boolean): void {
    this.ambienceState = { scene, active, volume, ducked };
    this.applyAmbience();
  }

  public playPianoNote(
    frequency: number,
    duration = 0.85,
    gainScale = 0.35,
    voice: InstrumentVoice = 'piano',
    startOffsetSec = 0
  ): void {
    const ctx = this.ensureContext();
    const bus = this.getBus();
    if (!ctx || !bus) return;

    const now = ctx.currentTime + Math.max(0, startOffsetSec);
    const noteGain = ctx.createGain();
    noteGain.connect(bus);

    if (voice === 'txalaparta') {
      // Woody resonant percussive Basque plank sound
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(gainScale * 1.15, now + 0.006);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + Math.min(0.45, duration));

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(frequency, now);

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(frequency * 2.76, now); // woody inharmonic overtone
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.32, now);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc1.connect(noteGain);
      osc2.connect(g2);
      g2.connect(noteGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.5);
      osc2.stop(now + 0.12);
      return;
    }

    if (voice === 'crystal') {
      // Shimmering bell-like crystal synthesizer
      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.linearRampToValueAtTime(gainScale * 0.9, now + 0.012);
      noteGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 1.15);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(frequency, now);

      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(frequency * 2.003, now);
      const g2 = ctx.createGain();
      g2.gain.value = 0.4;

      const osc3 = ctx.createOscillator();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(frequency * 4, now);
      const g3 = ctx.createGain();
      g3.gain.value = 0.12;

      osc1.connect(noteGain);
      osc2.connect(g2);
      g2.connect(noteGain);
      osc3.connect(g3);
      g3.connect(noteGain);

      osc1.start(now);
      osc2.start(now);
      osc3.start(now);
      osc1.stop(now + duration * 1.2);
      osc2.stop(now + duration * 1.2);
      osc3.stop(now + duration * 1.2);
      return;
    }

    // Default warm acoustic-electric concert piano
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(gainScale, now + 0.014);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(frequency, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(frequency * 2, now);
    const g2 = ctx.createGain();
    g2.gain.value = 0.26;

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(frequency * 3, now);
    const g3 = ctx.createGain();
    g3.gain.value = 0.08;

    osc1.connect(noteGain);
    osc2.connect(g2);
    g2.connect(noteGain);
    osc3.connect(g3);
    g3.connect(noteGain);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
    osc3.stop(now + duration + 0.05);
  }

  public playFootstep(isRunning: boolean, surface: FootstepSurface = 'stone'): void {
    const ctx = this.ensureContext();
    const bus = this.getBus();
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const minInterval = isRunning ? 0.13 : 0.17;
    if (now - this.lastFootstepTime < minInterval) return;
    this.lastFootstepTime = now;

    const jitter = 0.92 + Math.random() * 0.16;
    const runBoost = isRunning ? 1.28 : 1.0;

    // 1. Low body heel thump
    const osc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    osc.type = surface === 'wood' ? 'triangle' : 'sine';
    const startFreq =
      surface === 'wood' ? 168 * jitter : surface === 'grass' ? 96 * jitter : 128 * jitter;
    const endFreq = surface === 'wood' ? 84 : surface === 'grass' ? 42 : 50;
    osc.frequency.setValueAtTime(startFreq * (isRunning ? 1.12 : 1), now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.062);

    const bodyAmp = (surface === 'grass' ? 0.036 : surface === 'wood' ? 0.068 : 0.056) * runBoost;
    bodyGain.gain.setValueAtTime(0.0008, now);
    bodyGain.gain.linearRampToValueAtTime(bodyAmp, now + 0.008);
    bodyGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.072);

    osc.connect(bodyGain);
    bodyGain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.078);

    // 2. Surface texture noise transient (stone grit / grass brush / wood plank tap)
    const noise = ctx.createBufferSource();
    noise.buffer = this.getStepNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = surface === 'grass' ? 'lowpass' : 'bandpass';
    filter.frequency.setValueAtTime(
      (surface === 'stone' ? 1650 : surface === 'wood' ? 580 : 980) * jitter,
      now
    );
    filter.Q.setValueAtTime(surface === 'wood' ? 2.8 : surface === 'stone' ? 1.9 : 0.85, now);

    const noiseGain = ctx.createGain();
    const noiseAmp = (surface === 'grass' ? 0.048 : surface === 'wood' ? 0.044 : 0.052) * runBoost;
    noiseGain.gain.setValueAtTime(0.0008, now);
    noiseGain.gain.linearRampToValueAtTime(noiseAmp, now + 0.006);
    noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + (surface === 'grass' ? 0.075 : 0.048));

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(bus);
    noise.start(now);
    noise.stop(now + 0.08);
  }

  /** Water that falls all at once. */
  public playSplash(): void {
    const ctx = this.ensureContext();
    const bus = this.getBus();
    if (!ctx || !bus) return;
    const now = ctx.currentTime,
      len = Math.floor(ctx.sampleRate * 1.6),
      buf = ctx.createBuffer(1, len, ctx.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 1.6;
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    src.buffer = buf;
    filter.type = 'bandpass';
    filter.Q.value = 0.5;
    filter.frequency.setValueAtTime(2600, now);
    filter.frequency.exponentialRampToValueAtTime(500, now + 1.4);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    src.start(now);
  }

  public playJump(): void {
    const ctx = this.ensureContext();
    const bus = this.getBus();
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playDoubleJump(): void {
    const ctx = this.ensureContext();
    const bus = this.getBus();
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(340, now);
    osc1.frequency.exponentialRampToValueAtTime(760, now + 0.16);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(510, now);
    osc2.frequency.exponentialRampToValueAtTime(1040, now + 0.16);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(bus);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.2);
    osc2.stop(now + 0.2);
  }

  public playBouncePad(): void {
    const ctx = this.ensureContext();
    const bus = this.getBus();
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.28);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  public playStarCollect(): void {
    const notes = [659.25, 880, 1174.66, 1318.5];
    notes.forEach((f, idx) => {
      this.playPianoNote(f, 0.55, 0.24, 'crystal', idx * 0.06);
    });
  }

  public playRingPass(ringIndex: number): void {
    const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99, 1046.5];
    const freq = scale[Math.min(scale.length - 1, ringIndex)];
    this.playPianoNote(freq, 0.5, 0.3, 'crystal');
  }

  /** A latxa sheep. Pitch 1 is an adult. */
  public playBaa(pitch = 1): void {
    const ctx = this.ensureContext();
    const bus = this.getBus();
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const wobble = ctx.createOscillator();
    const depth = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(330 * pitch, now);
    osc.frequency.linearRampToValueAtTime(285 * pitch, now + 0.5);
    wobble.frequency.value = 13;
    depth.gain.value = 26;
    wobble.connect(depth);
    depth.connect(osc.frequency);
    filter.type = 'bandpass';
    filter.frequency.value = 950 * pitch;
    filter.Q.value = 1.6;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.06);
    gain.gain.setValueAtTime(0.15, now + 0.36);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    osc.start(now);
    wobble.start(now);
    osc.stop(now + 0.6);
    wobble.stop(now + 0.6);
  }

  public playKimuChirp(): void {
    const ctx = this.ensureContext();
    const bus = this.getBus();
    if (!ctx || !bus) return;
    const notes = [587.33, 880, 1046.5];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.09);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.12);
    });
  }

  public playDiscovery(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      this.playPianoNote(freq, 0.75, 0.22, 'piano', i * 0.085);
    });
  }

  public playSuccess(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      this.playPianoNote(freq, 0.65, 0.24, 'crystal', i * 0.07);
    });
  }

  public playError(): void {
    const ctx = this.ensureContext();
    const bus = this.getBus();
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.linearRampToValueAtTime(160, now + 0.18);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playUiClick(): void {
    const ctx = this.ensureContext();
    const bus = this.getBus();
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  private blades: { chop: OscillatorNode; gain: GainNode; ctx: AudioContext } | null = null;
  /** The beat of the helicopter. It fades by itself if nobody keeps calling. */
  public rotor(level: number, speed: number): void {
    if (!this.enabled || !wasTouched()) return;
    const ctx = this.ensureContext();
    const bus = this.getBus();
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    if (this.blades?.ctx !== ctx) {
      const source = ctx.createBufferSource();
      source.buffer = this.getPinkNoiseBuffer(ctx);
      source.loop = true;
      const low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = 340;
      const beat = ctx.createGain();
      beat.gain.value = 0.5;
      const chop = ctx.createOscillator();
      chop.type = 'sine';
      const depth = ctx.createGain();
      depth.gain.value = 0.5;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      chop.connect(depth).connect(beat.gain);
      source.connect(low).connect(beat).connect(gain).connect(bus);
      source.start(now);
      chop.start(now);
      this.blades = { chop, gain, ctx };
    }
    const { chop, gain } = this.blades;
    chop.frequency.setTargetAtTime(3 + speed * 10, now, 0.15);
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(Math.max(0, Math.min(1, level)) * 0.34, now, 0.12);
    gain.gain.setTargetAtTime(0, now + 0.45, 0.15);
  }

  public playHoverToggle(activating: boolean): void {
    const ctx = this.ensureContext();
    const bus = this.getBus();
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(activating ? 240 : 540, now);
    osc.frequency.exponentialRampToValueAtTime(activating ? 620 : 210, now + 0.22);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playMelodySolved(): void {
    const arpeggio = [523.25, 659.25, 783.99, 880.0, 1046.5, 1318.5];
    arpeggio.forEach((f, idx) => {
      this.playPianoNote(f, 0.9, 0.28, 'crystal', idx * 0.085);
    });
  }

  public playEmoteCheer(): void {
    const notes = [440, 554.37, 659.25];
    notes.forEach((f, idx) => {
      this.playPianoNote(f, 0.35, 0.18, 'piano', idx * 0.055);
    });
  }
}

export const AudioManager = new AudioManagerService();

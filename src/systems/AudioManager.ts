export type InstrumentVoice = 'piano' | 'txalaparta' | 'crystal';

/**
 * AudioManager: Procedural Web Audio API sound engine with multi-voice
 * musical synthesis (Grand Piano, Basque Wooden Txalaparta, Crystal Synth),
 * kinetic bounce-pad spring, star-collect arpeggios, ring chimes, and foley.
 */
class AudioManagerService {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private volume = 0.65;
  private lastFootstepTime = 0;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSettings(enabled: boolean, volume: number): void {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  public playPianoNote(
    frequency: number,
    duration = 0.85,
    gainScale = 0.35,
    voice: InstrumentVoice = 'piano'
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);

    if (voice === 'txalaparta') {
      // Woody resonant percussive Basque plank sound
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.linearRampToValueAtTime(gainScale * 1.15 * this.volume, now + 0.006);
      masterGain.gain.exponentialRampToValueAtTime(0.001, now + Math.min(0.45, duration));

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(frequency, now);

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(frequency * 2.76, now); // woody inharmonic overtone
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.32, now);
      g2.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc1.connect(masterGain);
      osc2.connect(g2);
      g2.connect(masterGain);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.5);
      osc2.stop(now + 0.12);
      return;
    }

    if (voice === 'crystal') {
      // Shimmering bell-like crystal synthesizer
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.linearRampToValueAtTime(gainScale * 0.9 * this.volume, now + 0.012);
      masterGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 1.15);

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

      osc1.connect(masterGain);
      osc2.connect(g2);
      g2.connect(masterGain);
      osc3.connect(g3);
      g3.connect(masterGain);

      osc1.start(now);
      osc2.start(now);
      osc3.start(now);
      osc1.stop(now + duration * 1.2);
      osc2.stop(now + duration * 1.2);
      osc3.stop(now + duration * 1.2);
      return;
    }

    // Default warm acoustic-electric concert piano
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(gainScale * this.volume, now + 0.014);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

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

    osc1.connect(masterGain);
    osc2.connect(g2);
    g2.connect(masterGain);
    osc3.connect(g3);
    g3.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
    osc3.stop(now + duration + 0.05);
  }

  public playFootstep(isRunning: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const minInterval = isRunning ? 0.13 : 0.17;
    if (now - this.lastFootstepTime < minInterval) return;
    this.lastFootstepTime = now;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const baseFreq = isRunning ? 130 + Math.random() * 25 : 105 + Math.random() * 20;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.065);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06 * this.volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playJump(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11 * this.volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playDoubleJump(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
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
    gain.gain.linearRampToValueAtTime(0.11 * this.volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.2);
    osc2.stop(now + 0.2);
  }

  public playBouncePad(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.28);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22 * this.volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  public playStarCollect(): void {
    const notes = [659.25, 880, 1174.66, 1318.5];
    notes.forEach((f, idx) => {
      window.setTimeout(() => this.playPianoNote(f, 0.55, 0.24, 'crystal'), idx * 60);
    });
  }

  public playRingPass(ringIndex: number): void {
    const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99, 1046.5];
    const freq = scale[Math.min(scale.length - 1, ringIndex)];
    this.playPianoNote(freq, 0.5, 0.3, 'crystal');
  }

  public playKimuChirp(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [587.33, 880, 1046.5];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.09);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09 * this.volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    });
  }

  public playDiscovery(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      window.setTimeout(() => this.playPianoNote(freq, 0.75, 0.22, 'piano'), i * 85);
    });
  }

  public playSuccess(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      window.setTimeout(() => this.playPianoNote(freq, 0.65, 0.24, 'crystal'), i * 70);
    });
  }

  public playError(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.linearRampToValueAtTime(160, now + 0.18);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.07 * this.volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playUiClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.07 * this.volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playHoverToggle(activating: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(activating ? 240 : 540, now);
    osc.frequency.exponentialRampToValueAtTime(activating ? 620 : 210, now + 0.22);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14 * this.volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playMelodySolved(): void {
    const arpeggio = [523.25, 659.25, 783.99, 880.0, 1046.5, 1318.5];
    arpeggio.forEach((f, idx) => {
      window.setTimeout(() => this.playPianoNote(f, 0.9, 0.28, 'crystal'), idx * 85);
    });
  }

  public playEmoteCheer(): void {
    const notes = [440, 554.37, 659.25];
    notes.forEach((f, idx) => {
      window.setTimeout(() => this.playPianoNote(f, 0.35, 0.18, 'piano'), idx * 55);
    });
  }
}

export const AudioManager = new AudioManagerService();

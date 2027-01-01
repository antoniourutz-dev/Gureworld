import type { AudioTrackConfig } from '../types/document';
import { microphone, output } from '../../systems/sound';
import { loadBinaryBlob } from '../storage/projectDb';

export interface HolidayMelodyPreset {
  id: string;
  name: string;
  nameEu: string;
  nameEn: string;
  tempo: number;
  notes: Array<{ freq: number; beat: number; dur: number }>;
}

export const HOLIDAY_MELODIES: HolidayMelodyPreset[] = [
  {
    id: 'silent_bells',
    name: 'Campanas de Noche de Paz',
    nameEu: 'Gau Isileko Kanpaiak',
    nameEn: 'Silent Night Bells',
    tempo: 96,
    notes: [
      { freq: 392, beat: 0, dur: 1.5 },
      { freq: 440, beat: 1.5, dur: 0.5 },
      { freq: 392, beat: 2, dur: 1 },
      { freq: 329.63, beat: 3, dur: 3 },
      { freq: 392, beat: 6, dur: 1.5 },
      { freq: 440, beat: 7.5, dur: 0.5 },
      { freq: 392, beat: 8, dur: 1 },
      { freq: 329.63, beat: 9, dur: 3 },
      { freq: 587.33, beat: 12, dur: 2 },
      { freq: 587.33, beat: 14, dur: 1 },
      { freq: 493.88, beat: 15, dur: 3 },
      { freq: 523.25, beat: 18, dur: 2 },
      { freq: 523.25, beat: 20, dur: 1 },
      { freq: 392, beat: 21, dur: 3 },
    ],
  },
  {
    id: 'olentzero_melody',
    name: 'Melodía Tradicional de Olentzero',
    nameEu: 'Olentzero Doinu Tradizionala',
    nameEn: 'Traditional Olentzero Folk',
    tempo: 118,
    notes: [
      { freq: 392, beat: 0, dur: 1 },
      { freq: 523.25, beat: 1, dur: 1 },
      { freq: 523.25, beat: 2, dur: 0.5 },
      { freq: 587.33, beat: 2.5, dur: 0.5 },
      { freq: 523.25, beat: 3, dur: 1 },
      { freq: 493.88, beat: 4, dur: 1 },
      { freq: 440, beat: 5, dur: 1 },
      { freq: 392, beat: 6, dur: 2 },
      { freq: 440, beat: 8, dur: 1 },
      { freq: 493.88, beat: 9, dur: 1 },
      { freq: 523.25, beat: 10, dur: 1 },
      { freq: 587.33, beat: 11, dur: 1 },
      { freq: 523.25, beat: 12, dur: 2 },
      { freq: 392, beat: 14, dur: 2 },
    ],
  },
  {
    id: 'jingle_chimes',
    name: 'Cascabeles Alegres',
    nameEu: 'Kaskabilo Alaiak',
    nameEn: 'Festive Jingle Chimes',
    tempo: 132,
    notes: [
      { freq: 659.25, beat: 0, dur: 0.8 },
      { freq: 659.25, beat: 1, dur: 0.8 },
      { freq: 659.25, beat: 2, dur: 1.8 },
      { freq: 659.25, beat: 4, dur: 0.8 },
      { freq: 659.25, beat: 5, dur: 0.8 },
      { freq: 659.25, beat: 6, dur: 1.8 },
      { freq: 659.25, beat: 8, dur: 0.9 },
      { freq: 783.99, beat: 9, dur: 0.9 },
      { freq: 523.25, beat: 10, dur: 1.2 },
      { freq: 587.33, beat: 11.3, dur: 0.7 },
      { freq: 659.25, beat: 12, dur: 3 },
    ],
  },
  {
    id: 'winter_musicbox',
    name: 'Caja de Música Invernal',
    nameEu: 'Neguko Musika Kutxa',
    nameEn: 'Winter Music Box',
    tempo: 104,
    notes: [
      { freq: 523.25, beat: 0, dur: 1 },
      { freq: 659.25, beat: 1, dur: 1 },
      { freq: 783.99, beat: 2, dur: 1 },
      { freq: 1046.5, beat: 3, dur: 2 },
      { freq: 987.77, beat: 5, dur: 1 },
      { freq: 783.99, beat: 6, dur: 2 },
      { freq: 698.46, beat: 8, dur: 1 },
      { freq: 659.25, beat: 9, dur: 1 },
      { freq: 587.33, beat: 10, dur: 1 },
      { freq: 523.25, beat: 11, dur: 3 },
    ],
  },
];

class GabonAudioEngine {
  private ctx: AudioContext | null = null;
  private mixId = 0;
  private activeNodes: AudioNode[] = [];
  private timers: number[] = [];
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private release = () => {};

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    this.ctx = output();
    return this.ctx;
  }

  playUiSfx(kind: 'chime' | 'click' | 'magic' | 'snow', enabled = true) {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.055);
    } else if (kind === 'chime' || kind === 'snow') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(kind === 'snow' ? 1174 : 880, now);
      osc.frequency.exponentialRampToValueAtTime(kind === 'snow' ? 1567 : 1318, now + 0.14);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.26);
    } else if (kind === 'magic') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, now + idx * 0.06);
        g.gain.setValueAtTime(0.07, now + idx * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.28);
        o.connect(g);
        g.connect(ctx.destination);
        o.start(now + idx * 0.06);
        o.stop(now + idx * 0.06 + 0.3);
      });
    }
  }

  stopAll() {
    this.mixId++;
    this.timers.forEach((id) => window.clearTimeout(id));
    this.timers = [];
    this.activeNodes.forEach((n) => {
      try {
        if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
          (n as OscillatorNode).stop();
        }
        n.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    });
    this.activeNodes = [];
  }

  async startMixPlayback(
    config: AudioTrackConfig,
    durationSec: number,
    destinationNode?: AudioNode,
    offset = 0
  ): Promise<void> {
    this.stopAll();
    const mix = this.mixId;
    durationSec -= offset;
    if (durationSec <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const out = destinationNode || ctx.destination;
    const masterGain = ctx.createGain();
    const now = ctx.currentTime;
    const fadeIn = Math.max(0.05, Math.min(config.fadeIn || 0.4, durationSec / 3));
    const fadeOut = Math.max(0.05, Math.min(config.fadeOut || 0.6, durationSec / 3));

    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(Math.max(0.01, config.volume), now + fadeIn);
    masterGain.gain.setValueAtTime(Math.max(0.01, config.volume), Math.max(now + fadeIn, now + durationSec - fadeOut));
    masterGain.gain.linearRampToValueAtTime(0.001, now + durationSec);
    masterGain.connect(out);
    this.activeNodes.push(masterGain);

    // 1. Custom imported audio track if present
    if (config.customAudioKey) {
      const blob = await loadBinaryBlob(config.customAudioKey);
      if (blob) {
        try {
          const arr = await blob.arrayBuffer();
          const decoded = await ctx.decodeAudioData(arr);
          if (mix !== this.mixId) return;
          const src = ctx.createBufferSource();
          src.buffer = decoded;
          const trimStart = Math.max(0, Math.min(config.trimStart || 0, decoded.duration - 0.2));
          const playDur = Math.min(durationSec, (config.trimEnd || decoded.duration) - trimStart - offset);
          src.connect(masterGain);
          if (playDur > 0) src.start(now, trimStart + offset, playDur);
          this.activeNodes.push(src);
        } catch {
          // Ignore unsupported audio file format
        }
      }
    } else if (config.presetId) {
      // 2. Built-in synthesized holiday bell melody
      const preset = HOLIDAY_MELODIES.find((m) => m.id === config.presetId);
      if (preset) {
        const secPerBeat = 60 / preset.tempo;
        const loopBeats = Math.max(12, ...preset.notes.map((n) => n.beat + n.dur));
        const loopSec = loopBeats * secPerBeat;
        const loops = Math.ceil((durationSec + offset) / loopSec) + 1;

        for (let l = 0; l < loops; l++) {
          for (const note of preset.notes) {
            const startOffset = l * loopSec + note.beat * secPerBeat - offset;
            if (startOffset < 0 || startOffset >= durationSec) continue;
            const noteDur = Math.min(note.dur * secPerBeat, durationSec - startOffset);
            const osc = ctx.createOscillator();
            const env = ctx.createGain();
            osc.type = preset.id === 'winter_musicbox' ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(note.freq, now + startOffset);
            env.gain.setValueAtTime(0.001, now + startOffset);
            env.gain.linearRampToValueAtTime(0.22, now + startOffset + 0.02);
            env.gain.exponentialRampToValueAtTime(0.001, now + startOffset + Math.max(0.08, noteDur * 0.95));
            osc.connect(env);
            env.connect(masterGain);
            osc.start(now + startOffset);
            osc.stop(now + startOffset + noteDur + 0.05);
            this.activeNodes.push(osc, env);
          }
        }
      }
    }

    // 3. Recorded voice dedication overlay
    if (config.voiceKey) {
      const voiceBlob = await loadBinaryBlob(config.voiceKey);
      if (voiceBlob) {
        try {
          const arr = await voiceBlob.arrayBuffer();
          const decoded = await ctx.decodeAudioData(arr);
          if (mix !== this.mixId) return;
          const vSrc = ctx.createBufferSource();
          const vGain = ctx.createGain();
          vGain.gain.setValueAtTime(config.voiceVolume ?? 0.9, now);
          vSrc.buffer = decoded;
          vSrc.connect(vGain);
          vGain.connect(out);
          if (offset < decoded.duration) vSrc.start(now, offset, Math.min(durationSec, decoded.duration - offset));
          this.activeNodes.push(vSrc, vGain);
        } catch {
          // Ignore decode failure
        }
      }
    }
  }

  createExportAudioStream(): { stream: MediaStream; dest: MediaStreamAudioDestinationNode } | null {
    const ctx = this.ensureContext();
    if (!ctx) return null;
    const dest = ctx.createMediaStreamDestination();
    return { stream: dest.stream, dest };
  }

  async startVoiceRecording(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Tu navegador no admite grabación de micrófono.');
    }
    const release = microphone();
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      release();
      throw err;
    }
    this.release = release;
    this.recordedChunks = [];
    this.mediaRecorder = new MediaRecorder(stream);
    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.recordedChunks.push(e.data);
    };
    this.mediaRecorder.start();
  }

  stopVoiceRecording(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const rec = this.mediaRecorder;
      if (!rec) {
        reject(new Error('No hay grabación activa.'));
        return;
      }
      rec.onstop = () => {
        rec.stream.getTracks().forEach((t) => t.stop());
        this.release();
        const blob = new Blob(this.recordedChunks, { type: rec.mimeType || 'audio/webm' });
        this.mediaRecorder = null;
        resolve(blob);
      };
      rec.stop();
    });
  }
}

export const audioEngine = new GabonAudioEngine();

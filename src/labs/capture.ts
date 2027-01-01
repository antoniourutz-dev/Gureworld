import { microphone } from '../systems/sound';

// Encode a canonical mono WAV. OfflineAudioContext performs band-limited resampling.
export function pcm16(samples: Float32Array) {
  const n = Math.min(192000, samples.length);
  const data = new ArrayBuffer(44 + n * 2);
  const v = new DataView(data);
  v.setUint32(0, 0x52494646);
  v.setUint32(4, 36 + n * 2, true);
  v.setUint32(8, 0x57415645);
  v.setUint32(12, 0x666d7420);
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true);
  v.setUint32(28, 32000, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  v.setUint32(36, 0x64617461);
  v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++)
    v.setInt16(44 + 2 * i, Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), true);
  return new Blob([data], { type: 'audio/wav' });
}
export async function capture(signal: AbortSignal, live: (stop: () => void) => void) {
  const release = microphone();
  const stream = await navigator.mediaDevices
    .getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } })
    .catch((err) => {
      release();
      throw err;
    });
  const close = () => {
    stream.getTracks().forEach((track) => track.stop());
    release();
  };
  let parts: Blob[] = [];
  try {
    signal.throwIfAborted();
    const mic = new MediaRecorder(stream);
    await new Promise<void>((resolve, reject) => {
      const stop = () => {
        if (mic.state !== 'inactive') mic.stop();
      };
      const abort = () => {
        stop();
        close();
        reject();
      };
      mic.ondataavailable = (ev) => {
        if (ev.data.size) parts.push(ev.data);
      };
      mic.start();
      const timer = setTimeout(stop, 11000);
      signal.addEventListener('abort', abort, { once: true });
      const clean = () => {
        clearTimeout(timer);
        signal.removeEventListener('abort', abort);
      };
      mic.onstop = () => {
        clean();
        resolve();
      };
      mic.onerror = () => {
        clean();
        reject();
      };
      live(stop);
    });
  } finally {
    close();
  }
  signal.throwIfAborted();
  const offline = new OfflineAudioContext(1, 1, 16000);
  const buffer = await offline.decodeAudioData(await new Blob(parts).arrayBuffer());
  signal.throwIfAborted();
  const samples = buffer.getChannelData(0);
  if (samples.length < 3200 || !samples.some((v) => Math.abs(v) > 0.004)) return null;
  return pcm16(samples);
}

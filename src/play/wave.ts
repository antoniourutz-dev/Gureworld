// Mono 16-bit PCM, little endian.
export function wave(samples: Float32Array, rate: number) {
  const data = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(data);
  const str = (i: number, value: string) =>
    [...value].forEach((ch, j) => view.setUint8(i + j, ch.charCodeAt(0)));
  str(0, 'RIFF');
  view.setUint32(4, data.byteLength - 8, true);
  str(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  str(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) =>
    view.setInt16(44 + i * 2, Math.round(32767 * Math.max(-1, Math.min(1, s))), true),
  );
  return new Blob([data], { type: 'audio/wav' });
}

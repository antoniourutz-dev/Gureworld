import { GIFEncoder, quantize, applyPalette } from 'gifenc';

interface InitMsg {
  type: 'init';
  width: number;
  height: number;
  delayMs: number;
  totalFrames: number;
}

interface FrameMsg {
  type: 'frame';
  index: number;
  rgba: Uint8ClampedArray;
}

interface FinishMsg {
  type: 'finish';
}

type WorkerInMsg = InitMsg | FrameMsg | FinishMsg;

let encoder: ReturnType<typeof GIFEncoder> | null = null;
let width = 600;
let height = 450;
let delayMs = 80;
let totalFrames = 1;

self.onmessage = (e: MessageEvent<WorkerInMsg>) => {
  const msg = e.data;
  if (msg.type === 'init') {
    width = msg.width;
    height = msg.height;
    delayMs = msg.delayMs;
    totalFrames = msg.totalFrames;
    encoder = GIFEncoder();
    self.postMessage({ type: 'ready' });
  } else if (msg.type === 'frame' && encoder) {
    const palette = quantize(msg.rgba, 128);
    const index = applyPalette(msg.rgba, palette);
    encoder.writeFrame(index, width, height, {
      palette,
      delay: delayMs,
      repeat: 0,
    });
    self.postMessage({
      type: 'progress',
      progress: Math.round(((msg.index + 1) / totalFrames) * 100),
    });
  } else if (msg.type === 'finish' && encoder) {
    encoder.finish();
    const bytes = encoder.bytes();
    const copy = new Uint8Array(bytes);
    self.postMessage({ type: 'done', bytes: copy.buffer }, { transfer: [copy.buffer] });
    encoder = null;
  }
};

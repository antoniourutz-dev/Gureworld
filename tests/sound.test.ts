import test from 'node:test';
import assert from 'node:assert/strict';

/** A tablet made of cardboard: it sleeps, gets interrupted and sometimes its clock stops. */
const made: Fake[] = [];
let time = 0;
class Node {
  gain = this.param();
  frequency = this.param();
  Q = this.param();
  threshold = this.param();
  knee = this.param();
  ratio = this.param();
  attack = this.param();
  release = this.param();
  buffer: unknown = null;
  started = 0;
  param() {
    return { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} };
  }
  connect(n: unknown) {
    return n;
  }
  disconnect() {}
  start() {
    this.started++;
  }
  stop() {}
}
class Fake {
  state = 'suspended';
  sampleRate = 8000;
  destination = new Node();
  onstatechange: (() => void) | null = null;
  stuck = false;
  deaf = false;
  nodes = 0;
  private at = time;
  constructor() {
    made.push(this);
  }
  get currentTime() {
    return this.stuck ? 1 : time - this.at;
  }
  set(s: string) {
    this.state = s;
    this.onstatechange?.();
  }
  async resume() {
    if (!this.deaf && allowed) this.set('running');
  }
  async close() {
    this.state = 'closed';
  }
  make = () => (this.nodes++, new Node());
  createGain = this.make;
  createOscillator = this.make;
  createBufferSource = this.make;
  createDynamicsCompressor = this.make;
  createBiquadFilter = this.make;
  createBuffer(_: number, n: number) {
    return { sampleRate: 8000, getChannelData: () => new Float32Array(n) };
  }
}
let allowed = false;
const heard: Record<string, ((e: unknown) => void)[]> = {};
const on = (k: string, f: (e: unknown) => void) => void (heard[k] ??= []).push(f);
const fire = (type: string, more = {}) => heard[type]?.forEach((f) => f({ type, ...more }));
const session = { type: 'auto' };
Object.assign(globalThis, { window: globalThis, AudioContext: Fake, document: { hidden: false, addEventListener: on, removeEventListener() {} }, addEventListener: on, matchMedia: () => ({ matches: true }) });
Object.defineProperty(globalThis, 'navigator', { value: { audioSession: session }, configurable: true });
setInterval(() => (time += 0.02), 20).unref();
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

test('one output that wakes up with a lifted finger, and comes back after an interruption', async () => {
  const { output, isAwake, wasTouched, worth } = await import('../src/systems/sound');
  const { AudioManager } = await import('../src/systems/AudioManager');
  assert.equal(session.type, 'playback');
  const first = output() as unknown as Fake;
  assert.equal(isAwake(), false);
  fire('pointerdown', { pointerType: 'touch' });
  assert.equal(wasTouched(), false, 'pressing is not permission on a tablet');
  allowed = true;
  fire('touchend');
  await wait(10);
  assert.equal(isAwake(), true);
  // Siri, a call or another app
  first.set('interrupted');
  allowed = false;
  await wait(400);
  const before = first.nodes;
  for (let i = 0; i < 20; i++) AudioManager.playUiClick();
  assert.equal(worth(), false);
  assert.ok(first.nodes - before < 4, 'nothing piles up while it sleeps');
  allowed = true;
  fire('touchend');
  await wait(10);
  assert.equal(isAwake(), true);
  assert.equal(made.length, 1, 'never a second output');
});
test('an output that has died is replaced, and everybody is told', async () => {
  const { output, onSound, soundTurn } = await import('../src/systems/sound');
  const { AudioManager } = await import('../src/systems/AudioManager');
  const old = output() as unknown as Fake,
    turn = soundTurn();
  let told = 0;
  const off = onSound(() => told++);
  old.stuck = true;
  await wait(4100);
  fire('touchend');
  await wait(900);
  const now = output() as unknown as Fake;
  assert.notEqual(now, old);
  assert.equal(old.state, 'closed');
  assert.equal(soundTurn(), turn + 1);
  assert.ok(told > 0);
  const n = now.nodes;
  AudioManager.playUiClick();
  assert.ok(now.nodes > n, 'effects go to the new output');
  off();
});
test('the microphone borrows the speaker and gives it back', async () => {
  const { microphone } = await import('../src/systems/sound');
  const a = microphone(),
    b = microphone();
  assert.equal(session.type, 'play-and-record');
  a();
  a();
  await wait(300);
  assert.equal(session.type, 'play-and-record');
  b();
  await wait(300);
  assert.equal(session.type, 'playback');
});

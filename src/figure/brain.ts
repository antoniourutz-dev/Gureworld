import type { Act } from './rig';

/** What a neighbour perceives in one frame. */
export interface Senses {
  dt: number;
  px: number;
  pz: number;
  /** Player's speed over the ground and whether they are in the air. */
  pace: number;
  jumping: boolean;
  /** The player is in a conversation with this very person. */
  talking: boolean;
  /** Something is being celebrated nearby. */
  party: boolean;
  /** Another neighbour within chatting distance, if any. */
  friend?: { x: number; z: number } | null;
  /** A gesture made to them that asks for an answer: which one, and what to do back. */
  asked?: { n: number; back: Act } | null;
}
export interface Mind {
  x: number;
  z: number;
  yaw: number;
  speed: number;
  mood: 'work' | 'walk' | 'pause' | 'greet' | 'listen' | 'talk' | 'bye' | 'chat' | 'cheer' | 'reply';
  /** Seconds left in the current mood. */
  left: number;
  /** Seconds until it is polite to greet the same person again. */
  met: number;
  goal: number;
  chatted: number;
  sideX: number;
  sideZ: number;
  clock: number;
  spoke: boolean;
  /** Last gesture answered, and the answer. */
  heard: number;
  back: Act;
}
export interface Person {
  x: number;
  z: number;
  yaw: number;
  /** What they do when nobody interrupts. */
  job: Act;
  route?: readonly (readonly [number, number])[];
  pace?: number;
  seed: number;
}
export const newMind = (p: Person): Mind => ({ x: p.x, z: p.z, yaw: p.yaw, speed: 0, mood: p.route ? 'walk' : 'work', left: 0, met: 0, goal: 0, chatted: 12 + p.seed * 5, sideX: 0, sideZ: 0, clock: p.seed * 3, spoke: false, heard: 0, back: 'none' });
const turnTo = (from: number, to: number, k: number) => {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return from + d * Math.min(1, k);
};
export const greetAt = 6,
  hearAt = 3.1,
  answerAt = 8;

/** One frame of thought. Returns the gesture and where to look, relative to the body. */
export function think(m: Mind, p: Person, s: Senses): { act: Act; lookY: number } {
  const { dt } = s;
  m.clock += dt;
  m.met = Math.max(0, m.met - dt);
  m.chatted = Math.max(0, m.chatted - dt);
  m.left = Math.max(0, m.left - dt);
  const dx = s.px - m.x,
    dz = s.pz - m.z,
    d = Math.hypot(dx, dz) || 0.001,
    toPlayer = Math.atan2(dx, dz);

  // Conversation beats everything else.
  if (s.talking) {
    m.mood = 'talk';
    m.spoke = true;
    m.met = 45;
  } else if (m.mood === 'talk') {
    m.mood = 'listen';
    m.left = 1.2;
  } else if (s.asked && s.asked.n !== m.heard && d < answerAt) {
    m.heard = s.asked.n;
    m.back = s.asked.back;
    m.mood = 'reply';
    m.left = m.back === 'dance' ? 5 : 2.6;
    m.met = 45;
  } else if (m.mood === 'reply' && m.left > 0) {
    // Nothing else until the answer is finished.
  } else if (s.party && d < 14 && m.mood !== 'cheer') {
    m.mood = 'cheer';
    m.left = 2.2;
  } else if (d < greetAt && m.met === 0 && m.mood !== 'cheer') {
    // Somebody new: a wave, once.
    m.mood = 'greet';
    m.left = 1.9;
    m.met = 45;
  } else if (d < hearAt && s.pace < 2.5 && m.mood !== 'greet' && m.mood !== 'cheer') {
    m.mood = 'listen';
    m.left = 0.6;
  } else if (m.left === 0) {
    if (m.spoke && d > hearAt + 0.6) {
      m.mood = 'bye';
      m.left = 1.7;
      m.spoke = false;
    } else if (s.friend && m.chatted === 0 && d > 4) {
      m.mood = 'chat';
      m.left = 5.5;
      m.chatted = 38 + p.seed * 4;
    } else m.mood = p.route ? 'walk' : 'work';
  }

  // Step aside for anyone who walks right into them, then drift back.
  const room = 1.05;
  if (d < room) {
    m.sideX -= (dx / d) * (room - d) * Math.min(1, dt * 12);
    m.sideZ -= (dz / d) * (room - d) * Math.min(1, dt * 12);
  } else {
    m.sideX *= Math.max(0, 1 - dt * 0.8);
    m.sideZ *= Math.max(0, 1 - dt * 0.8);
  }

  let want = 0;
  let face = p.yaw;
  if (m.mood === 'walk' && p.route) {
    const [gx, gz] = p.route[m.goal];
    const wx = gx - m.x,
      wz = gz - m.z,
      far = Math.hypot(wx, wz);
    if (far < 0.4) {
      m.goal = (m.goal + 1) % p.route.length;
      // A short look around at some corners, not at all of them.
      if ((m.goal + p.seed) % 3 === 0) {
        m.mood = 'pause';
        m.left = 1.6 + (p.seed % 3) * 0.7;
      }
      face = m.yaw;
    } else {
      face = Math.atan2(wx, wz);
      want = p.pace ?? 1.35;
      // Slow down rather than walk through the player.
      const ahead = Math.cos(toPlayer - m.yaw) * d;
      if (d < 2.2 && ahead > 0) want *= Math.max(0, (d - 1) / 1.2);
    }
  } else if (m.mood === 'pause') face = m.yaw;
  else if (m.mood === 'chat' && s.friend) face = Math.atan2(s.friend.x - m.x, s.friend.z - m.z);
  else if (m.mood !== 'work' && m.mood !== 'walk') face = toPlayer;

  // Walkers curve into a new heading. People on the spot turn a little slower than their eyes.
  m.yaw = turnTo(m.yaw, face, dt * (want ? 4.2 : m.mood === 'work' ? 2.4 : 5.5));
  m.speed += (want - m.speed) * Math.min(1, dt * 5);
  if (m.speed < 0.02) m.speed = 0;
  m.x += Math.sin(m.yaw) * m.speed * dt;
  m.z += Math.cos(m.yaw) * m.speed * dt;

  let lookY = 0;
  if (d < 9 && m.mood !== 'chat') lookY = turnTo(0, toPlayer - m.yaw, 1);
  // Nobody can see behind their own back.
  if (Math.abs(lookY) > 1.75) lookY = 0;
  const work = m.clock % 17;
  const act: Act =
    m.mood === 'talk'
      ? 'talk'
      : m.mood === 'reply'
        ? m.back
        : m.mood === 'greet' || m.mood === 'bye'
        ? 'wave'
        : m.mood === 'cheer'
          ? s.jumping || p.seed % 2
            ? 'cheer'
            : 'clap'
          : m.mood === 'chat'
            ? Math.floor(m.clock / 2.7 + p.seed) % 2
              ? 'talk'
              : 'none'
            : m.mood === 'work'
              ? work < 11.5
                ? p.job
                : work < 14
                  ? 'none'
                  : 'stretch'
              : m.mood === 'pause'
                ? 'think'
                : 'none';
  return { act, lookY };
}

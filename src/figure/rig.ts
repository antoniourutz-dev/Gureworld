import { useRef } from 'react';
import * as THREE from 'three';
import { lips, syllable, type EyeSet, type LipSet, type Lips } from './face';
import { browAt } from './sculpt';
import { joints } from './mesh';

export function useRig() {
  return {
    body: useRef<THREE.Bone>(null),
    chest: useRef<THREE.Bone>(null),
    head: useRef<THREE.Group>(null),
    legL: useRef<THREE.Bone>(null),
    legR: useRef<THREE.Bone>(null),
    kneeL: useRef<THREE.Bone>(null),
    kneeR: useRef<THREE.Bone>(null),
    footL: useRef<THREE.Bone>(null),
    footR: useRef<THREE.Bone>(null),
    armL: useRef<THREE.Bone>(null),
    armR: useRef<THREE.Bone>(null),
    elbowL: useRef<THREE.Bone>(null),
    elbowR: useRef<THREE.Bone>(null),
    handL: useRef<THREE.Bone>(null),
    handR: useRef<THREE.Bone>(null),
    indexL: useRef<THREE.Bone>(null),
    indexR: useRef<THREE.Bone>(null),
    tipL: useRef<THREE.Bone>(null),
    tipR: useRef<THREE.Bone>(null),
    gripL: useRef<THREE.Bone>(null),
    gripR: useRef<THREE.Bone>(null),
    curlL: useRef<THREE.Bone>(null),
    curlR: useRef<THREE.Bone>(null),
    thumbL: useRef<THREE.Bone>(null),
    thumbR: useRef<THREE.Bone>(null),
    /** Hands the numbers of the face to its materials. */
    face: useRef<{ eyes: (e: EyeSet) => void; lips: (l: LipSet) => void } | null>(null),
    eyes: useRef<THREE.Group>(null),
    brows: useRef<THREE.Group>(null),
    scarf: useRef<THREE.Group>(null),
    pack: useRef<THREE.Group>(null),
    compass: useRef<THREE.Group>(null),
    cape: useRef<THREE.Group>(null),
    wings: useRef<THREE.Group>(null),
    notes: useRef<THREE.Group>(null),
    sway: useRef<THREE.Vector3>(null),
    /** Something in the right hand: the forearm stays up. */
    hold: useRef(false),
    /** Animation memory. One per person. */
    m: useRef({ phase: 0, move: 0, run: 0, crouch: 0, air: 0, lookY: 0, lookX: 0, blink: 2, shut: 0, idle: 4, act: 0, sx: 0, sz: 0, vx: 0, vz: 0, px: 0, pz: 0, roll: 0, step: 0, bend: 0, side: 0, sit: 0, joy: 0, wide: 0, lid: 0, gx: 0, gy: 0, hx: 0, hy: 0, dart: 1, brow: [0, 0, 0, 0], lips: { ...lips.smile } as LipSet, eyes: { shut: new THREE.Vector2(), joy: 0, wide: 0, look: new THREE.Vector2() } as EyeSet }),
  };
}
export type Rig = ReturnType<typeof useRig>;

export type Act =
  | 'none' | 'wave' | 'cheer' | 'talk' | 'reach' | 'carry' | 'play' | 'read' | 'paint' | 'think' | 'stretch' | 'clap'
  | 'point' | 'thumb' | 'laugh' | 'dance' | 'aurresku' | 'bow' | 'shrug' | 'pick' | 'hips' | 'look' | 'nod' | 'tell';
export type Spot = readonly [number, number, number];
export interface Motion {
  /** Metres per second over the ground, as really travelled. */
  speed: number;
  grounded: boolean;
  /** Vertical speed, for jumps. */
  vy: number;
  /** -1 to 1, leaning into a turn. */
  turn: number;
  /** 0 to 1, just landed. */
  land: number;
  /** Speeding up is positive, braking negative. */
  push: number;
  act: Act;
  /** Where to look, relative to the chest. */
  lookY: number;
  lookX: number;
  /** World velocity and heading, for hair and scarf. */
  vx: number;
  vz: number;
  yaw: number;
  ride?: 'patinete' | 'bici' | 'pottoka' | 'kotxe' | 'hegazkina' | 'herensuge' | null;
  /** Offsets each person so a crowd never moves in step. */
  seed?: number;
  /** Where the hands hold something and where the soles rest, in the person's own space. They stay there whatever the body does. */
  hands?: { L?: Spot; R?: Spot };
  feet?: { L: Spot; R: Spot };
  /** How the held thing runs: 0 upright like a rope, 1 across like a handlebar. */
  across?: number;
  /** Height of a seat. */
  sit?: number;
  /** Extra lean from the hips. */
  bend?: number;
  feel?: 'glad' | 'sad' | 'wonder' | null;
}
const { damp, lerp, clamp, smoothstep: smooth } = THREE.MathUtils;
const TAU = Math.PI * 2;
const V = () => new THREE.Vector3();
const _m = new THREE.Matrix4(),
  _t = V(),
  _a = V(),
  _b = V(),
  _q = new THREE.Quaternion(),
  _w = new THREE.Quaternion(),
  _e = new THREE.Euler();
/** Turns for a limb of two bones so that its end lands on `to`. `fold` is the bend of the middle joint. */
export function reachFor(to: THREE.Vector3, l1: number, l2: number, way: 1 | -1, swivel: number, out: THREE.Quaternion) {
  const d = clamp(to.length(), Math.abs(l1 - l2) + 0.03, l1 + l2 - 0.004);
  const fold = Math.acos(clamp((d * d - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1));
  _a.set(0, -(l1 + l2 * Math.cos(fold)), -way * l2 * Math.sin(fold)).normalize();
  _b.copy(to).normalize();
  out.setFromUnitVectors(_a, _b);
  if (swivel) out.premultiply(_w.setFromAxisAngle(_b, swivel));
  return fold * way;
}
/** Fingers for each thing a hand does: three fingers, first finger, thumb across the palm, thumb raised. */
const fingers = {
  rest: [0.42, 0.3, 0.18, 0],
  open: [0.02, 0, -0.12, 0],
  soft: [0.22, 0.12, 0.05, 0],
  fist: [1.45, 1.45, 0.75, 0],
  hold: [1.18, 1.12, 0.55, 0],
  point: [1.45, 0.02, 0.75, 0],
  thumb: [1.45, 1.45, 0.1, 1.2],
} as const;

/** Ground covered by one step. The phase advances with distance, so feet and floor agree. */
export const stepLength = (run: number) => lerp(0.62, 1.95, run);

/** Angles for one leg at a point of the cycle. Zero is the moment the foot touches down in front. */
export function legCycle(phase: number, run: number) {
  const p = ((phase % TAU) + TAU) % TAU;
  const reach = lerp(0.42, 0.82, run);
  const hip = -Math.cos(p) * reach - lerp(0.02, 0.2, run);
  const stance = p < Math.PI;
  const swing = stance ? 0 : Math.sin(((p - Math.PI) / Math.PI) * Math.PI) ** 0.8;
  const load = stance ? Math.sin(p) : 0;
  const knee = 0.06 + load * lerp(0.14, 0.42, run) + swing * lerp(0.95, 1.75, run);
  // Flat through the stance, then the toe pushes off and drags.
  const flat = clamp(-(hip + knee), -0.5, 0.5);
  const off = smooth(p, Math.PI * 0.62, Math.PI * 1.05) * (1 - smooth(p, Math.PI * 1.2, Math.PI * 1.7));
  const foot = lerp(flat, 0.55, off) * (1 - swing * 0.5) - (p > Math.PI * 1.7 || p < 0.25 ? 0.18 : 0);
  return { hip, knee, foot };
}

/** Moves a whole person for one frame. Heroes and neighbours share it. Returns the steps taken. */
export function animate(rig: Rig, k: Motion, raw: number, t: number) {
  const m = rig.m.current;
  const dt = Math.min(raw, 0.05);
  const body = rig.body.current;
  const chest = rig.chest.current;
  const head = rig.head.current;
  if (!body || !chest || !head) return 0;
  const seed = k.seed ?? 0;
  const T = t + seed * 7.3;
  const riding = !!k.ride,
    seated = riding && k.ride !== 'patinete';
  const walking = k.grounded && !riding && k.speed > 0.25;
  m.move = damp(m.move, walking ? Math.min(1, k.speed / 1.2) : 0, 12, dt);
  m.run = damp(m.run, smooth(k.speed, 1.8, 9.4), 9, dt);
  m.air = damp(m.air, k.grounded || riding ? 0 : 1, k.grounded ? 20 : 13, dt);
  m.crouch = damp(m.crouch, k.grounded ? k.land * 0.17 + Math.max(0, -k.push) * 0.05 : 0, 22, dt);
  let steps = 0;
  if (walking || seated) {
    const before = Math.floor(m.phase / Math.PI);
    m.phase += ((seated ? k.speed * 0.55 : k.speed) * dt * Math.PI) / stepLength(m.run);
    steps = walking ? Math.floor(m.phase / Math.PI) - before : 0;
  }
  const { move, run, air } = m;
  const stand = 1 - move;

  // Pelvis: rises over the planted leg, sways to it, and leans with effort.
  const bounce = Math.cos(m.phase * 2 + (run > 0.4 ? 0.5 : 0)) * lerp(0.016, 0.062, run) * move;
  const breath = Math.sin(T * 1.9) * 0.006 * stand;
  const weight = Math.sin(T * 0.43) * stand * (1 - air);
  const low = { pick: 0.3, dance: 0.035 + Math.abs(Math.sin(T * 4.3)) * 0.05, laugh: 0.03, aurresku: 0.012 }[k.act as string] ?? 0;
  m.sit = damp(m.sit, k.sit === undefined ? 0 : 1, 9, dt);
  m.step = damp(m.step, low, 9, dt);
  const crouch = m.crouch + m.step + lerp(0.008, 0.035, run) * move;
  body.position.x = damp(body.position.x, Math.sin(m.phase) * -0.024 * move + weight * 0.022 - k.turn * 0.035 * move, 16, dt);
  body.position.y = damp(body.position.y, lerp(bounce - crouch, (k.sit ?? 0) - 0.69, m.sit), 26, dt);
  m.roll = damp(m.roll, -k.turn * (k.ride === 'bici' || k.ride === 'pottoka' ? 0.03 : riding ? 0.3 : 0.24 * move) + Math.sin(m.phase) * 0.022 * move, 10, dt);
  body.rotation.z = m.roll + weight * 0.018;
  body.rotation.x = damp(body.rotation.x, riding ? (seated ? 0.1 : 0.16) : lerp(0.05, 0.25, run) * move + k.push * 0.1 - air * clamp(k.vy, -6, 6) * 0.012, 10, dt);
  // Hips and shoulders turn against each other.
  const twist = Math.cos(m.phase) * lerp(0.07, 0.17, run) * move;
  chest.rotation.y = damp(chest.rotation.y, -twist * 1.9 + m.lookY * 0.24, 18, dt);
  // Bending happens at the hips, not at the floor.
  const beat = T * 4.3;
  const bow = { read: 0.08, bow: 0.82, laugh: 0.2 + Math.sin(T * 17) * 0.035, pick: 0.95, reach: 0.06, look: 0.05, tell: 0.1 }[k.act as string] ?? 0;
  m.bend = damp(m.bend, bow + (k.bend ?? 0), 8, dt);
  m.side = damp(m.side, k.act === 'dance' ? Math.sin(beat) * 0.13 : k.act === 'hips' ? 0.05 : 0, 9, dt);
  const cx = breath * 0.9 + m.bend;
  chest.rotation.x = cx;
  chest.rotation.z = m.side;
  chest.position.set(0.8 * Math.sin(m.side), breath + 0.8 * (1 - Math.cos(cx)), -0.8 * Math.sin(cx));

  const pose = (side: 'L' | 'R', hip: number, knee: number, foot: number, out: number, q = 24) => {
    const l = rig[`leg${side}`].current!,
      n = rig[`knee${side}`].current!,
      f = rig[`foot${side}`].current!;
    l.rotation.x = damp(l.rotation.x, hip, q, dt);
    l.rotation.z = damp(l.rotation.z, out, 14, dt);
    n.rotation.x = damp(n.rotation.x, knee, q, dt);
    f.rotation.x = damp(f.rotation.x, foot, q, dt);
  };
  // Lowering the pelvis folds both legs, so the soles stay where they are.
  const fold = Math.acos(clamp(1 - Math.max(0, crouch - bounce * 0.4) / 0.6, 0.5, 1));
  for (const side of ['L', 'R'] as const) {
    const s = side === 'L' ? -1 : 1;
    if (seated) {
      const turnPedal = m.phase * 1.25 + (s > 0 ? Math.PI : 0);
      if (k.ride === 'bici') pose(side, -0.98 + Math.sin(turnPedal) * 0.38, 1.08 + Math.cos(turnPedal) * 0.42, -0.1, s * 0.05);
      else if (k.ride === 'pottoka' || k.ride === 'herensuge') pose(side, -0.78, 0.98, -0.1, s * 0.62);
      else pose(side, -1.42, 0.62, 0.2, s * 0.08);
    } else if (riding) pose(side, s < 0 ? -0.32 : 0.16, 0.42, -0.1, s * 0.12);
    else {
      const c = legCycle(m.phase + (s > 0 ? Math.PI : 0), run);
      const lead = s < 0;
      // Standing: feet a little apart, weight passing from one to the other.
      const rest = Math.max(0, -weight * s) * 0.09;
      let hip = lerp(-fold - rest * 0.6, c.hip - fold * 0.5, move),
        knee = lerp(fold * 2 + rest * 1.3, c.knee + fold, move),
        foot = lerp(-fold - rest * 0.7, c.foot, move);
      const rise = clamp(k.vy / 7, -1, 1);
      hip = lerp(hip, lead ? -0.95 - rise * 0.25 : 0.18 + rise * 0.16, air);
      knee = lerp(knee, lead ? 1.35 + rise * 0.2 : 0.55 - rise * 0.2, air);
      foot = lerp(foot, 0.34, air);
      let out = s * lerp(0.055, 0.0, move);
      if (stand > 0.6 && k.act === 'dance') {
        // Step and touch, one side after the other
        const lift = Math.max(0, Math.sin(beat) * s);
        hip -= lift * 0.42;
        knee += lift * 0.85;
        out += s * lift * 0.16;
      }
      if (stand > 0.6 && k.act === 'aurresku') {
        // The honour dance: a high, straight kick, then the other leg
        const turn = (T % 3.2) / 1.6,
          mine = Math.floor(turn) === (s > 0 ? 0 : 1),
          up = mine ? Math.max(0, Math.sin((turn % 1) * Math.PI)) ** 2.2 : 0;
        hip = lerp(hip, -1.95, up);
        knee = lerp(knee, 0.04, up);
        foot = lerp(foot, 0.5, up);
      }
      if (m.sit > 0.01) {
        hip = lerp(hip, -1.5, m.sit);
        knee = lerp(knee, clamp(1.62 - Math.max(0, 0.42 - (k.sit ?? 0.42)) * 3.4, 0.2, 1.62), m.sit);
        foot = lerp(foot, -0.12, m.sit);
        out = lerp(out, s * 0.09, m.sit);
      }
      pose(side, hip, knee, foot, out, 30);
    }
  }
  body.updateMatrix();
  if (k.feet) {
    _m.copy(body.matrix).invert();
    for (const side of ['L', 'R'] as const) {
      const [x, y, z] = k.feet[side],
        j = joints[`leg${side}`];
      _t.set(x, y + 0.112, z - 0.05).applyMatrix4(_m).sub(_a.set(j[0], j[1], j[2]));
      const l = rig[`leg${side}`].current!,
        n = rig[`knee${side}`].current!;
      const fold2 = reachFor(_t, 0.309, 0.295, 1, side === 'L' ? 0.1 : -0.1, _q);
      l.quaternion.slerp(_q, 1 - Math.exp(-30 * dt));
      n.rotation.x = damp(n.rotation.x, fold2, 30, dt);
      _e.setFromQuaternion(_q, 'YXZ');
      rig[`foot${side}`].current!.rotation.x = damp(rig[`foot${side}`].current!.rotation.x, clamp(-_e.x - fold2 - body.rotation.x + 0.08, -0.6, 0.7), 24, dt);
    }
  }

  // Arms. Each act sets a target and everything eases towards it.
  chest.updateMatrix();
  _m.multiplyMatrices(body.matrix, chest.matrix).invert();
  for (const side of ['L', 'R'] as const) {
    const s = side === 'L' ? -1 : 1;
    const a = rig[`arm${side}`].current!,
      e = rig[`elbow${side}`].current!;
    /** The forearm turned about itself: positive shows the palm in front, negative lays it down. */
    let tw = 0,
      swing = 0.55,
      grip: keyof typeof fingers = run > 0.35 && move > 0.4 ? 'fist' : 'rest',
      /** A place the hand must touch, in the space of the chest. */
      aim: Spot | null = null;
    const c = Math.cos(m.phase + (s > 0 ? 0 : Math.PI));
    let x = lerp(0.03 + Math.sin(T * 0.9 + s) * 0.025, c * -lerp(0.42, 0.95, run), move),
      z = s * lerp(0.13, 0.1 + run * 0.1, move),
      y = 0,
      el = lerp(-0.2, -lerp(0.38, 1.5, run) - Math.max(0, c) * 0.24, move),
      q = 18;
    if (air > 0.05 && !riding) {
      const fall = smooth(-k.vy, 0, 7);
      x = lerp(x, -0.35 - fall * 0.5, air);
      z = lerp(z, s * lerp(0.75, 1.55, fall) + Math.sin(T * 19) * 0.08 * fall, air);
      el = lerp(el, -0.55, air);
    }
    if (seated) {
      x = -0.98 + k.turn * s * 0.2;
      z = s * 0.02;
      el = -0.32;
    } else if (riding) {
      x = s * 0.24;
      z = s * (0.72 + Math.sin(T * 2.2 + s) * 0.07);
      el = -0.3;
    }
    if (rig.hold.current && s > 0 && !seated) {
      x = lerp(-0.14, x * 0.35 - 0.12, move);
      z = 0.16;
      el = -1.18 + Math.sin(T * 1.6) * 0.03 + bounce * 1.4;
      grip = 'hold';
    }
    switch (rig.hold.current && s > 0 && ['wave', 'think', 'stretch', 'point', 'thumb', 'look', 'hips', 'shrug', 'tell'].includes(k.act) ? 'none' : k.act) {
      case 'wave':
        if (s > 0) [x, z, el, q, tw, grip] = [-0.3 + Math.sin(T * 8.5 + 1.4) * 0.16, 2.35 + Math.sin(T * 8.5) * 0.17, -0.62, 15, 1.35, 'open'];
        break;
      case 'cheer':
        [x, z, el, q, tw, grip] = [-0.2, s * (2.6 + Math.sin(T * 11 + s) * 0.18), -0.3 - Math.max(0, Math.sin(T * 11)) * 0.4, 15, 0.8, 'fist'];
        break;
      case 'carry':
        [x, z, el, q, tw, grip] = [-0.12, s * 2.78, -0.42, 16, 0, 'soft'];
        break;
      case 'reach':
        if (s > 0) [x, z, el, q, tw, grip] = [-1.38, 0.05, -0.16, 18, -1.1, 'soft'];
        break;
      case 'talk': {
        const g = Math.sin(T * 2.3 + s * 1.3),
          h = Math.sin(T * 3.7 + s * 2.1);
        // The hands follow the sentence: they open on the strong words and rest between them.
        const say = Math.max(0, Math.sin(T * 1.15 + (s > 0 ? 0 : 1.9)));
        [x, z, el, q, tw, grip] = [-0.3 - say * 0.34 + g * 0.1, s * (0.16 + say * 0.2 + h * 0.06), -0.95 - say * 0.5 + h * 0.18, 8, 0.25 + say * 0.95, 'soft'];
        break;
      }
      case 'play':
        [x, z, el, q] = [-0.72 + Math.sin(T * 6.4 + (s > 0 ? Math.PI : 0)) * 0.24, s * 0.06, -0.86 + Math.sin(T * 6.4 + (s > 0 ? Math.PI : 0) + 0.6) * 0.3, 20];
        break;
      case 'read':
        [x, z, el, q, tw, grip] = [-0.62, -s * 0.1, -1.36, 9, 0.5, 'soft'];
        break;
      case 'paint':
        if (s > 0) [x, z, el, q, tw, grip] = [-1.18 + Math.sin(T * 1.7) * 0.22, Math.sin(T * 1.1) * 0.3, -0.5, 7, -0.6, 'hold'];
        else [x, z, el, q, tw, grip] = [-0.5, -0.1, -1.3, 9, 0.4, 'soft'];
        break;
      case 'think':
        if (s > 0) {
          aim = [0.075 + Math.sin(T * 1.7) * 0.012, 1.37, 0.31];
          [q, tw, grip] = [8, 0.3, 'point'];
        } else [x, z, el, q, tw, grip] = [-0.42, 0.34, -1.62, 8, -0.7, 'rest'];
        break;
      case 'stretch':
        [x, z, el, q, tw, grip] = [-0.1, s * 2.86, -0.12, 5, 0.6, 'open'];
        break;
      case 'clap':
        [x, z, el, q, tw, grip] = [-0.9, -s * (0.05 + Math.max(0, Math.sin(T * 13)) * -0.26), -0.9, 24, 0.12, 'open'];
        break;
      case 'point':
        if (s > 0) [x, z, el, q, tw, grip] = [-1.42, 0.12, -0.1, 12, -0.7, 'point'];
        else aim = [-0.27, 0.86, 0.1];
        break;
      case 'tell':
        // Explaining with a raised finger
        if (s > 0) [x, z, el, q, tw, grip] = [-0.62, 0.2, -1.86 + Math.sin(T * 5) * 0.08, 10, 0.5, 'point'];
        else [x, z, el, q, tw, grip] = [-0.3, -0.2, -1.1, 9, 0.9, 'soft'];
        break;
      case 'thumb':
        if (s > 0) [x, z, el, q, tw, grip] = [-0.92 - Math.max(0, Math.sin(T * 5)) * 0.1, 0.12, -0.98, 13, 0, 'thumb'];
        break;
      case 'laugh':
        aim = [s * 0.085, 0.985 + Math.sin(T * 17) * 0.012, 0.215];
        [q, tw, grip] = [10, 0.35, 'soft'];
        break;
      case 'dance': {
        const up = Math.sin(beat) * s > 0;
        [x, z, el, q, tw, grip] = up ? [-0.5, s * 2.35, -0.75, 11, 0.9, 'open'] : [-0.35, s * 0.72, -1.55, 11, 0.4, 'fist'];
        break;
      }
      case 'aurresku':
        [x, z, el, q, grip] = [0.06, s * 0.2, -0.14, 9, 'rest'];
        break;
      case 'bow':
        if (s > 0) [x, z, el, q, tw, grip] = [-0.5, -0.5, -1.45, 9, 0.3, 'open'];
        else [x, z, el, q, tw, grip] = [0.5, -0.5, -0.4, 9, 0.6, 'open'];
        break;
      case 'shrug':
        [x, z, el, q, tw, grip] = [-0.24, s * 0.62, -1.72, 10, 1.5, 'open'];
        break;
      case 'pick':
        if (s > 0) [x, z, el, q, tw, grip] = [-0.95, 0.02, -0.12, 11, -0.5, 'hold'];
        else [x, z, el, q, tw, grip] = [-0.7, -0.35, -0.8, 11, -0.6, 'rest'];
        break;
      case 'hips':
        aim = [s * 0.235, 0.845, 0.055];
        [q, tw, grip] = [10, -1.1, 'fist'];
        break;
      case 'look':
        if (s > 0) {
          aim = [0.2, 1.79, 0.27];
          [q, tw, grip, swing] = [11, -1.5, 'open', -1.2];
        }
        break;
    }
    const held = (seated || k.sit !== undefined || k.act === 'none' || k.act === 'reach') && !(rig.hold.current && s > 0 && !seated) ? k.hands?.[side] : undefined;
    if (held || aim) {
      if (held) {
        _t.set(held[0], held[1], held[2]).applyMatrix4(_m);
        [q, tw, grip] = [22, -1.5 * (k.across ?? 1), 'hold'];
      } else _t.set(aim![0], aim![1], aim![2]);
      const j = joints[`arm${side}`];
      el = reachFor(_t.sub(_a.set(j[0], j[1], j[2])), 0.234, 0.285, -1, s * (held ? 0.32 : swing), _q);
      a.quaternion.slerp(_q, 1 - Math.exp(-q * dt));
    } else {
      a.rotation.x = damp(a.rotation.x, x, q, dt);
      a.rotation.z = damp(a.rotation.z, z, q, dt);
      a.rotation.y = damp(a.rotation.y, y, q, dt);
    }
    e.rotation.x = damp(e.rotation.x, el, q, dt);
    e.rotation.y = damp(e.rotation.y, s * tw * 0.45, q, dt);
    // The wrist drags a little behind the arm, which is what makes a hand look alive.
    const h = rig[`hand${side}`].current!;
    h.rotation.y = damp(h.rotation.y, s * tw * 0.55, q, dt);
    h.rotation.x = damp(h.rotation.x, k.act === 'wave' && s > 0 ? Math.sin(T * 8.5 - 0.5) * 0.3 : k.act === 'hips' ? 0.5 : k.act === 'shrug' ? -0.35 : held || aim ? 0 : c * move * lerp(0.1, 0.22, run) + Math.sin(T * 1.1 + s) * 0.05, 14, dt);
    h.rotation.z = damp(h.rotation.z, k.act === 'wave' && s > 0 ? Math.sin(T * 8.5 - 0.6) * 0.28 : k.act === 'look' && s > 0 ? 0.1 : -s * 0.05, 14, dt);
    const [f3, f1, tIn, tUp] = fingers[grip],
      live = Math.sin(T * 1.3 + s * 2) * 0.05 * (grip === 'rest' || grip === 'soft' ? 1 : 0),
      d = 1 - Math.exp(-16 * dt);
    const turnTo = (b: THREE.Bone | null, v: number) => b && (b.rotation.z += (v - b.rotation.z) * d);
    turnTo(rig[`grip${side}`].current, -s * (f3 + live));
    turnTo(rig[`curl${side}`].current, -s * (f3 * 1.12 + live));
    turnTo(rig[`index${side}`].current, -s * (f1 + live * 0.6));
    turnTo(rig[`tip${side}`].current, -s * f1 * 1.12);
    turnTo(rig[`thumb${side}`].current, -s * tIn);
    const th = rig[`thumb${side}`].current;
    if (th) th.rotation.x += (-tUp - th.rotation.x) * d;
  }

  // Head: looks where it matters and keeps level while the body works.
  m.lookY = damp(m.lookY, clamp(k.lookY, -1.05, 1.05), 6, dt);
  m.lookX = damp(m.lookX, clamp(k.lookX, -0.45, 0.45), 6, dt);
  const scan = k.act === 'look' ? Math.sin(T * 0.9) * 0.5 : 0;
  const nod = { talk: Math.sin(T * 3.3) * 0.05 + Math.max(0, Math.sin(T * 1.15)) * 0.05, tell: Math.sin(T * 3.3) * 0.06, read: 0.36, nod: Math.sin(T * 9) * 0.16, laugh: -0.12 + Math.sin(T * 17) * 0.05, bow: 0.2, pick: 0.25, stretch: -0.3, dance: Math.abs(Math.sin(beat)) * 0.1, thumb: Math.sin(T * 5) * 0.05 }[k.act as string] ?? 0;
  const tilt = { think: 0.14, talk: Math.sin(T * 1.3) * 0.07, tell: 0.05, shrug: 0.2, dance: Math.sin(beat) * 0.12, laugh: Math.sin(T * 2.2) * 0.08, hips: -0.06, wave: 0.09, thumb: 0.08 }[k.act as string] ?? 0;
  head.rotation.y = damp(head.rotation.y, m.lookY * 0.76 - chest.rotation.y * 0.6 + k.turn * 0.26 + scan, 20, dt);
  head.rotation.x = damp(head.rotation.x, m.lookX + nod - body.rotation.x * 0.72 - m.bend * 0.45 - bounce * 0.7, 20, dt);
  head.rotation.z = damp(head.rotation.z, -body.rotation.z * 0.8 - m.side * 0.7 + Math.sin(T * 0.7) * 0.02 + tilt, 7, dt);

  // Blinks come at uneven intervals, sometimes twice, and often with a turn of the eyes.
  m.blink -= dt;
  if (m.blink < 0) {
    m.shut = 0.17;
    m.blink = Math.sin(T * 12.9) > 0.72 ? 0.32 : 2.1 + (Math.sin(T * 78.2) * 0.5 + 0.5) * 3.2;
  }
  m.shut = Math.max(0, m.shut - dt);
  const { act } = k,
    fall = !riding && air > 0.5 && k.vy < -5,
    sad = k.feel === 'sad',
    glad = k.feel === 'glad';
  const joy = { cheer: 0.75, clap: 0.6, laugh: 1, dance: 0.7, wave: 0.5, thumb: 0.45 }[act as string] ?? (glad ? 0.55 : seated && k.speed > 9 ? 0.3 : 0);
  m.joy = damp(m.joy, joy, 9, dt);
  m.wide = damp(m.wide, fall || k.feel === 'wonder' ? 1 : act === 'point' || act === 'tell' ? 0.4 : 0, 12, dt);
  m.lid = damp(m.lid, { read: 0.3, think: 0.08, stretch: 1, laugh: 0.86, look: 0.26, bow: 0.5 }[act as string] ?? (sad ? 0.24 : riding && !seated ? 0.12 : run > 0.6 ? 0.08 : 0), 11, dt);
  // Eyes arrive before the head, then wander in small quick jumps.
  m.dart -= dt;
  if (m.dart < 0) {
    m.dart = 0.5 + (Math.sin(T * 53.7) * 0.5 + 0.5) * 2.1;
    const calm = act === 'none' || act === 'talk' || act === 'hips' ? 1 : 0.3;
    m.hx = Math.sin(T * 91.3) * 0.34 * calm;
    m.hy = Math.sin(T * 67.1) * 0.2 * calm;
  }
  const toX = act === 'think' ? 0.55 + m.hx * 0.3 : clamp((k.lookY - m.lookY) * 1.5, -0.85, 0.85) + m.hx + scan * 0.3,
    toY = act === 'think' ? -0.62 : act === 'read' || act === 'pick' || act === 'paint' ? 0.55 : clamp((k.lookX - m.lookX) * 1.4, -0.6, 0.6) + m.hy;
  m.gx = damp(m.gx, clamp(toX, -1, 1), 28, dt);
  m.gy = damp(m.gy, clamp(toY, -1, 1), 28, dt);
  // A blink closes fast and opens slower.
  const wink = m.shut > 0.1 ? (0.17 - m.shut) / 0.07 : m.shut / 0.1;
  const f = m.eyes;
  const lidNow = Math.max(clamp(wink, 0, 1), m.lid + Math.max(0, m.gy) * 0.16);
  f.shut.set(lidNow, act === 'thumb' && (T % 2.4) < 0.5 ? 1 : lidNow);
  f.joy = m.joy;
  f.wide = m.wide;
  f.look.set(m.gx, m.gy);
  rig.face.current?.eyes(f);
  if (rig.brows.current) {
    // Lift and slant of each brow: worry raises the inner ends, effort lowers them.
    const speak = act === 'talk' || act === 'tell' ? Math.max(0, Math.sin(T * 2.7)) * 0.01 : 0;
    const [ul, ur, sl, sr] =
      act === 'think' ? [0.017, -0.004, -0.06, 0.2]
      : act === 'shrug' ? [0.016, 0.016, 0.2, 0.2]
      : sad ? [0.004, 0.004, 0.34, 0.34]
      : fall ? [0.02, 0.02, 0.3, 0.3]
      : act === 'look' ? [-0.004, -0.004, -0.14, -0.14]
      : run > 0.75 && !joy ? [-0.003, -0.003, -0.16, -0.16]
      : [0, 1].map(() => m.joy * 0.013 + m.wide * 0.016 + speak).concat(0.02, 0.02);
    const b = m.brow,
      e = 1 - Math.exp(-13 * dt);
    [ul, ur, sl, sr].forEach((v, i) => (b[i] += (v - b[i]) * e));
    // Children: right side of the person first.
    const [right, left] = rig.brows.current.children;
    for (const [mesh, up, slant, s, i] of [[right, b[1], b[3], -1, 0], [left, b[0], b[2], 1, 1]] as const) {
      mesh.position.copy(browAt[i]);
      mesh.position.y += up;
      mesh.rotation.z = -s * slant;
    }
  }
  let say: Lips = 'smile';
  if (act === 'laugh') say = 'laugh';
  else if (act === 'cheer' || act === 'dance') say = Math.sin(T * 5) > -0.2 ? 'laugh' : 'grin';
  else if (act === 'wave') say = T % 1.3 < 0.8 ? 'grin' : 'smile';
  else if (act === 'clap' || act === 'thumb' || glad) say = 'grin';
  else if (act === 'talk' || act === 'tell') say = syllable(T);
  else if (fall || k.feel === 'wonder') say = 'oh';
  else if (act === 'think') say = 'hm';
  else if (act === 'shrug') say = 'mm';
  else if (act === 'stretch') say = 'oh';
  else if (sad) say = 'sad';
  else if (run > 0.7) say = Math.sin(m.phase) > 0 ? 'puff' : 'ee';
  else if (seated && k.speed > 9) say = 'grin';
  const to = lips[say],
    at = m.lips,
    g = 1 - Math.exp(-19 * dt);
  at.w += (to.w - at.w) * g;
  at.open += (to.open - at.open) * g;
  at.curl += (to.curl - at.curl) * g;
  at.slant += (to.slant - at.slant) * g;
  rig.face.current?.lips(at);

  // Hair and scarf are springs pulled by the opposite of the movement, in the head's own axes.
  const wx = -k.vx,
    wz = -k.vz;
  const c = Math.cos(k.yaw),
    s = Math.sin(k.yaw);
  const tx = clamp((wx * c - wz * s) * 0.045 - k.turn * 0.2, -0.4, 0.4) + Math.sin(T * 1.4) * 0.03,
    tz = clamp((wx * s + wz * c) * 0.05, -0.42, 0.3) + Math.sin(m.phase * 2) * 0.045 * move;
  for (const [p, v, to] of [['px', 'sx', tx], ['pz', 'sz', tz]] as const) {
    const vel = v === 'sx' ? 'vx' : 'vz';
    m[vel] += ((to - m[p]) * 72 - m[vel] * 9) * dt;
    m[p] += m[vel] * dt;
  }
  rig.sway.current?.set(m.px, clamp(-k.vy * 0.05, -0.2, 0.5) * air, m.pz);
  if (rig.scarf.current) {
    rig.scarf.current.rotation.x = clamp(0.28 - m.pz * 2.7 + air * 0.4, 0.05, 1.4) + Math.sin(T * (3 + run * 9)) * (0.05 + run * 0.09);
    rig.scarf.current.rotation.z = -0.32 + m.px * 0.8 + Math.sin(T * 2.6) * 0.05;
  }
  if (rig.pack.current) {
    rig.pack.current.rotation.x = -bounce * 1.1;
    rig.pack.current.rotation.z = Math.sin(m.phase) * 0.035 * move;
  }
  if (rig.cape.current) {
    rig.cape.current.rotation.x = clamp(0.08 - m.pz * 2.1 + air * 0.35, 0.02, 1.25) + Math.sin(T * (2 + run * 8)) * (0.02 + run * 0.05);
    rig.cape.current.rotation.z = m.px * 0.5;
  }
  if (rig.wings.current) rig.wings.current.children.forEach((w, i) => (w.rotation.y = (i ? 1 : -1) * (0.4 + Math.sin(T * (air > 0.4 ? 22 : 3.2 + run * 9)) * (air > 0.4 ? 0.5 : 0.24))));
  if (rig.notes.current) rig.notes.current.rotation.y = T * 1.5;
  if (rig.compass.current) rig.compass.current.rotation.z = 0.38 - k.yaw;
  return steps;
}

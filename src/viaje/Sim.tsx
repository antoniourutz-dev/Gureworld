import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { animate } from '../figure/rig';
import { AudioManager } from '../systems/AudioManager';
import type { AvatarCustomization } from '../types/world';
import { HeroBody, useHeroMats, useHeroRig } from '../world/HeroBody';
import { KimuCompanion } from '../world/KimuCompanion';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { groundAt, wayBetween } from './land';
import { chauffeur, cruise, driveCar, fly, topSpeed, walk, wrap, type News } from './motion';
import { homes, doorOf, parked, pushOut, spotOf, spots } from './towns';
import { Blob } from './scene/Models';
import type { Near, Play } from './store';

type G = RefObject<Play>;
/** What the screen shows. It is sent a few times a second. */
export interface Hud {
  mode: Play['mode'];
  near: Near;
  speed: number;
  dist: number;
  phase: string;
  gate: number;
  ring: number | null;
  auto: boolean;
  high: number;
  x: number;
  z: number;
  yaw: number;
}
const { damp, clamp, lerp } = T.MathUtils;
const at = new T.Vector3(),
  to = new T.Vector3(),
  look = new T.Vector3();

/** Rules, camera and sound: one step for each picture. */
export function Sim({ g, eye, onHud, onNews, volume }: { g: G; eye: RefObject<{ x: number; y: number; z: number; wide: number }>; onHud: (h: Hud) => void; onNews: (n: News) => void; volume: number }) {
  const s = useRef({ send: 0, cam: new T.Vector3(), aim: new T.Vector3(), fresh: true, mode: '' as string, steps: 0, wayFor: '', wayT: 0, fov: 55, jump: false });
  const engine = useMemo(() => {
    if (!volume || typeof AudioContext === 'undefined') return null;
    try {
      const a = new AudioContext(),
        gain = a.createGain(),
        filter = a.createBiquadFilter(),
        o1 = a.createOscillator(),
        o2 = a.createOscillator(),
        lfo = a.createOscillator(),
        deep = a.createGain();
      o1.type = 'sawtooth';
      o2.type = 'triangle';
      filter.type = 'lowpass';
      filter.frequency.value = 300;
      gain.gain.value = 0;
      deep.gain.value = 0;
      lfo.frequency.value = 21;
      lfo.connect(deep);
      deep.connect(gain.gain);
      o1.connect(filter);
      o2.connect(filter);
      filter.connect(gain);
      gain.connect(a.destination);
      [o1, o2, lfo].forEach((x) => x.start());
      // The wind is soft noise.
      const len = a.sampleRate * 2,
        buf = a.createBuffer(1, len, a.sampleRate),
        d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const wind = a.createBufferSource(),
        wf = a.createBiquadFilter(),
        wg = a.createGain();
      wind.buffer = buf;
      wind.loop = true;
      wf.type = 'bandpass';
      wf.frequency.value = 500;
      wf.Q.value = 0.6;
      wg.gain.value = 0;
      wind.connect(wf);
      wf.connect(wg);
      wg.connect(a.destination);
      wind.start();
      return { a, gain, filter, o1, o2, deep, wf, wg };
    } catch {
      return null;
    }
  }, [volume]);
  useEffect(() => () => void engine?.a.close(), [engine]);
  useFrame(({ camera, clock }, raw) => {
    const p = g.current,
      q = s.current,
      dt = Math.min(raw, 0.05),
      k = p.input,
      // On slow devices the world still runs at its own speed.
      left = Math.min(raw, 0.2),
      n = Math.max(1, Math.ceil(left / 0.04)),
      h = left / n;
    p.cheer = Math.max(0, p.cheer - dt);
    p.shake = damp(p.shake, 0, 5, dt);
    p.look.idle += dt;
    const free = !p.busy;
    if (p.mode === 'drive') {
      const c = p.car;
      if (p.target) {
        const id = p.target.id + '|' + Math.round(p.target.x);
        q.wayT -= dt;
        const off = p.way.length && p.wayAt < p.way.length ? Math.hypot(p.way[p.wayAt].x - c.x, p.way[p.wayAt].z - c.z) : 0;
        if (c.x < 600 && (id !== q.wayFor || (off > 30 && q.wayT < 0))) {
          p.way = wayBetween(c.x, c.z, p.target.x, p.target.z);
          p.wayAt = 0;
          q.wayFor = id;
          q.wayT = 1.5;
        }
      } else p.way = [];
      for (let i = 0; i < n; i++) {
        let pedals = free ? { gas: clamp(k.y, -1, 1), steer: clamp(-k.x, -1, 1) } : { gas: c.v > 0.4 ? -1 : 0, steer: 0 };
        if (free && k.brake) pedals.gas = -1;
        if (p.way.length) {
          const a = chauffeur(c, p.way, p.wayAt);
          p.wayAt = a.i;
          if (p.auto && free) {
            pedals = a.k;
            if (p.target && Math.hypot(p.target.x - c.x, p.target.z - c.z) < p.target.r - 1.5) pedals = { gas: c.v > 0.4 ? -1 : 0, steer: 0 };
          }
        }
        const b = c.bump;
        driveCar(c, pedals, h);
        if (c.bump > 0.35 && b < 0.1) {
          AudioManager.playFootstep(true, 'wood');
          p.shake = c.bump * 0.5;
        }
      }
      p.feet.x = c.x;
      p.feet.z = c.z;
    } else if (p.mode === 'fly' && p.plane && p.route) {
      for (let i = 0; i < n; i++) for (const e of fly(p.plane, p.route, free ? { turn: clamp(-k.x, -1, 1), climb: clamp(k.y, -1, 1) } : { turn: 0, climb: 0 }, h, p.open && p.plane.ring === null)) {
        if (e.kind === 'touch') {
          AudioManager.playFootstep(true, 'stone');
          p.shake = 0.35;
        }
        onNews(e);
        if (!p.plane) break;
      }
    } else {
      const m = Math.hypot(k.x, k.y),
        dir = free && m > 0.18 ? p.look.yaw + Math.PI + Math.atan2(-k.x, k.y) : null;
      for (let i = 0; i < n; i++) walk(p.feet, dir, k.run || m > 0.94, free && k.jump && i === 0, h);
      if (k.jump && free && p.feet.air) AudioManager.playJump();
      // So are people.
      for (const id of folk) {
        const o = spots[id],
          dx = p.feet.x - o.x,
          dz = p.feet.z - o.z,
          d = Math.hypot(dx, dz);
        if (d < 0.95) {
          p.feet.x = o.x + (d > 0.01 ? dx / d : Math.sin(o.yaw)) * 0.95;
          p.feet.z = o.z + (d > 0.01 ? dz / d : Math.cos(o.yaw)) * 0.95;
        }
      }
      // The car is solid for those on foot.
      const c = p.car,
        dx = p.feet.x - c.x,
        dz = p.feet.z - c.z,
        u = dx * Math.cos(c.yaw) - dz * Math.sin(c.yaw),
        v = dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw);
      if (Math.abs(u) < 1.25 && Math.abs(v) < 2.25) {
        const push = Math.min(1.25 - Math.abs(u), 0.2) * (Math.sign(u) || 1);
        p.feet.x += Math.cos(c.yaw) * push;
        p.feet.z -= Math.sin(c.yaw) * push;
      }
    }
    k.jump = false;
    // What the button would do here
    const e = p.mode === 'drive' ? p.car : p.feet,
      slow = p.mode !== 'drive' || Math.abs(p.car.v) < 5;
    let near: Near = null;
    p.door = null;
    if (p.mode !== 'fly' && free && slow) {
      const t = p.target,
        d = t ? Math.hypot(t.x - e.x, t.z - e.z) : 99;
      if (p.step?.job.do === 'letter') {
        for (const m of homes)
          if (m.mark) {
            const o = doorOf(m, 2.2);
            if (Math.hypot(o.x - e.x, o.z - e.z) < (p.mode === 'drive' ? 9 : 3.6)) {
              near = 'letter';
              p.door = m.mark;
            }
          }
      } else if (t && d < (p.mode === 'drive' ? t.r : Math.min(t.r, 4))) near = 'talk';
      const f = parked[p.field];
      if (!near && Math.hypot(f.x - e.x, f.z - e.z) < 7.5) near = 'plane';
      if (!near && p.mode === 'walk' && Math.hypot(p.car.x - e.x, p.car.z - e.z) < 3.4) near = 'car';
      if (!near && p.mode === 'drive' && Math.abs(p.car.v) < 1.2) near = 'out';
    }
    p.near = near;

    // ---- Camera ----
    const portrait = camera instanceof T.PerspectiveCamera && camera.aspect < 0.8;
    let speedy = 0,
      quick = 6;
    if (p.mode === 'fly' && p.plane) {
      const a = p.plane,
        ground = a.phase === 'roll' || a.phase === 'down' || a.phase === 'stop',
        back = (ground ? 12.5 : 15.5) + (portrait ? 5 : 0),
        up = ground ? 3.4 : 4.6;
      const yaw = a.yaw + p.look.yaw * 0;
      to.set(a.x - Math.sin(yaw) * back, a.y + 1 + up - Math.sin(a.pitch) * 5, a.z - Math.cos(yaw) * back);
      look.set(a.x + Math.sin(yaw) * 16, a.y + 2.2 + Math.sin(a.pitch) * 9, a.z + Math.cos(yaw) * 16);
      speedy = a.v / cruise;
      quick = 5;
      eye.current.wide = 105;
      Object.assign(eye.current, { x: a.x, y: a.y, z: a.z });
      if (p.shake > 0.02) look.y += Math.sin(clock.elapsedTime * 60) * p.shake * 0.6;
    } else if (p.talk) {
      // Both speakers in the picture, from the side with more room.
      const o = spotOf(p.talk),
        y = groundAt(o.x, o.z);
      let best = 1,
        clear = 1e9;
      for (const d of [1, -1]) {
        const hit = pushOut(o.x + Math.sin(o.yaw + d * 1.12) * 4.6, o.z + Math.cos(o.yaw + d * 1.12) * 4.6, 0.6).hit;
        if (hit < clear - 0.01) [clear, best] = [hit, d];
      }
      const a = o.yaw + best * 1.12,
        r = portrait ? 5.9 : 4.4,
        // With a panel on the right, the two of them stand on the left.
        aside = p.act === 'talk' && !portrait && p.panel ? 0.95 : 0;
      p.side = a;
      to.set(o.x + Math.sin(a) * r, y + 1.95, o.z + Math.cos(a) * r);
      look.set(o.x + Math.sin(o.yaw) * 0.85 - Math.cos(a) * -aside, y + (portrait ? (p.panel ? -0.75 : 0.3) : p.panel ? 1.05 : 0.7), o.z + Math.cos(o.yaw) * 0.85 - Math.sin(a) * aside);
      quick = 4;
      eye.current.wide = 26;
      Object.assign(eye.current, { x: o.x, y, z: o.z });
    } else if (p.mode === 'drive') {
      const c = p.car,
        // The view goes back behind the car by itself.
        l = p.look;
      if (l.idle > 1.4) {
        l.yaw = damp(l.yaw, 0, 2.4, dt);
        l.pitch = damp(l.pitch, 0.24, 2.4, dt);
      }
      const yaw = c.yaw + l.yaw + (c.v < -1.5 ? 0 : 0),
        back = (portrait ? 9.2 : 7.2) + Math.abs(c.v) * 0.035;
      to.set(c.x - Math.sin(yaw) * back * Math.cos(l.pitch), c.y + 1.2 + back * Math.sin(l.pitch) + 0.4, c.z - Math.cos(yaw) * back * Math.cos(l.pitch));
      look.set(c.x + Math.sin(yaw) * 3.4, c.y + 1.35, c.z + Math.cos(yaw) * 3.4);
      speedy = Math.abs(c.v) / topSpeed;
      quick = 6.5;
      eye.current.wide = 58;
      Object.assign(eye.current, { x: c.x + Math.sin(c.yaw) * 16, y: c.y, z: c.z + Math.cos(c.yaw) * 16 });
    } else {
      const f = p.feet,
        l = p.look;
      if (l.idle > 1.6 && f.v > 1) {
        // Behind the walker, slowly, and never when walking towards the camera.
        const d = wrap(f.yaw + Math.PI - l.yaw);
        if (Math.abs(d) < 2.3) l.yaw += d * Math.min(1, dt * 0.9);
      }
      const r = portrait ? 6.6 : 5.2;
      let d = r;
      for (let i = 0; i < 9; i++) {
        const x = f.x + Math.sin(l.yaw) * d * Math.cos(l.pitch),
          z = f.z + Math.cos(l.yaw) * d * Math.cos(l.pitch);
        if (pushOut(x, z, 0.35).hit < 0.01) break;
        d *= 0.82;
      }
      to.set(f.x + Math.sin(l.yaw) * d * Math.cos(l.pitch), f.y + 1.35 + d * Math.sin(l.pitch), f.z + Math.cos(l.yaw) * d * Math.cos(l.pitch));
      look.set(f.x, f.y + 1.4, f.z);
      quick = 10;
      eye.current.wide = 44;
      Object.assign(eye.current, { x: f.x, y: f.y, z: f.z });
    }
    to.y = Math.max(to.y, Math.max(0, groundAt(to.x, to.z)) + 0.55);
    const scene = p.mode + (p.talk ?? '');
    // A conversation starts and ends with a cut, as in a film.
    if (q.fresh || (scene !== q.mode && (p.talk || q.mode.length > 5)) || camera.position.distanceTo(to) > 60) {
      camera.position.copy(to);
      q.aim.copy(look);
      q.fresh = false;
    } else {
      // Vehicles pull the camera; the turn is what lags, not the distance.
      const e2 = p.mode === 'walk' && !p.talk && scene === q.mode ? 14 : quick;
      camera.position.lerp(to, 1 - Math.exp(-e2 * dt));
      q.aim.lerp(look, 1 - Math.exp(-(e2 + 4) * dt));
      const limit = p.mode === 'drive' ? 11 : p.mode === 'fly' ? 22 : 99;
      at.copy(camera.position).sub(q.aim);
      if (at.length() > limit) camera.position.copy(q.aim).addScaledVector(at.normalize(), limit);
    }
    q.mode = scene;
    camera.lookAt(q.aim);
    if (p.mode === 'fly' && p.plane) camera.rotateZ(p.plane.roll * 0.22);
    if (camera instanceof T.PerspectiveCamera) {
      const want = (p.talk ? 40 : p.mode === 'walk' ? 52 : 55 + speedy * 13) + (portrait ? 12 : 0);
      q.fov = damp(q.fov, want, 3.5, dt);
      if (Math.abs(camera.fov - q.fov) > 0.02) {
        camera.fov = q.fov;
        camera.updateProjectionMatrix();
      }
    }
    // ---- Sound ----
    if (engine) {
      const now = engine.a.currentTime,
        c = p.car,
        plane = p.mode === 'fly' && p.plane && p.plane.phase !== 'stop',
        v = plane ? p.plane!.v : Math.abs(c.v),
        on = plane || p.mode === 'drive',
        f = plane ? 62 + v * 1.15 + (p.plane!.pitch > 0 ? p.plane!.pitch * 26 : 0) : 40 + ((v * 5.2) % 58) * 0.9 + v * 0.8;
      engine.o1.frequency.setTargetAtTime(f, now, 0.07);
      engine.o2.frequency.setTargetAtTime(f * 0.5, now, 0.07);
      engine.filter.frequency.setTargetAtTime(plane ? 330 : 190 + v * 16, now, 0.1);
      const loud = on ? (plane ? 0.03 : 0.012 + v * 0.0009) * volume * (p.busy ? 0.4 : 1) : 0;
      engine.gain.gain.setTargetAtTime(loud, now, 0.15);
      engine.deep.gain.setTargetAtTime(plane ? loud * 0.4 : 0, now, 0.2);
      engine.wg.gain.setTargetAtTime((plane ? 0.012 + v * 0.0008 : on ? v * 0.0009 : 0.004) * volume, now, 0.3);
      engine.wf.frequency.setTargetAtTime(320 + v * 16, now, 0.3);
    }
    if ((q.send += raw) > 0.1) {
      q.send = 0;
      const a = p.plane,
        w = p.mode === 'fly' && a ? a : e,
        t = p.target;
      onHud({
        mode: p.mode,
        near,
        speed: Math.round((p.mode === 'fly' && a ? a.v * 6 : Math.abs(p.car.v) * 3.4) / 5) * 5,
        dist: t ? (p.mode === 'drive' && p.way.length ? p.way.slice(p.wayAt).reduce((m, b, i, l) => (i ? m + Math.hypot(b.x - l[i - 1].x, b.z - l[i - 1].z) : 0), 0) : Math.hypot(t.x - e.x, t.z - e.z)) : 0,
        phase: a?.phase ?? '',
        gate: a?.gate ?? 0,
        ring: a?.ring ?? null,
        auto: p.auto,
        high: a ? Math.max(0, Math.round((a.y - 6) / 5) * 50) : 0,
        x: w.x,
        z: w.z,
        yaw: w.yaw,
      });
    }
  }, -4);
  return null;
}
/** The hero on foot, and Kimu who never leaves. */
export function Walker({ g, avatar }: { g: G; avatar: AvatarCustomization }) {
  const root = useRef<T.Group>(null),
    mats = useHeroMats(avatar),
    rig = useHeroRig(),
    last = useRef({ yaw: 0, v: 0, air: false, land: 0 });
  const kimu = useRef({ playerPos: new T.Vector3(), playerYaw: 0, kimuPos: new T.Vector3(), kimuCelebrateTimer: 0, isRunning: false, isMoving: false, scene: 'exterior', expedition: null, closeUp: false, pose: null } as unknown as WorldRuntimeState);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, 0.05),
      p = g.current,
      f = p.feet,
      q = last.current,
      on = p.mode === 'walk';
    root.current!.visible = on;
    const K = kimu.current;
    if (p.mode === 'fly' && p.plane) {
      const a = p.plane;
      // Kimu flies beside the wing.
      K.playerPos.set(a.x + Math.sin(a.yaw) * 0.4 - Math.cos(a.yaw) * -3, a.y + 0.6, a.z + Math.cos(a.yaw) * 0.4 + Math.sin(a.yaw) * -3);
      K.playerYaw = a.yaw;
      K.kimuPos.lerp(K.playerPos, 1 - Math.exp(-14 * dt));
      K.isRunning = K.isMoving = true;
    } else if (p.mode === 'drive') {
      const c = p.car;
      K.playerPos.set(c.x + Math.sin(c.yaw) * 1.6 - Math.cos(c.yaw) * 1.3, c.y + 0.15, c.z + Math.cos(c.yaw) * 1.6 + Math.sin(c.yaw) * 1.3);
      K.playerYaw = c.yaw;
      K.kimuPos.x += Math.sin(c.yaw) * c.v * dt * 0.8;
      K.kimuPos.z += Math.cos(c.yaw) * c.v * dt * 0.8;
      K.isRunning = c.v > 8;
      K.isMoving = Math.abs(c.v) > 1;
    } else {
      // Ahead and to the right, where it does not hide the hero.
      K.playerPos.set(f.x, f.y, f.z);
      K.playerYaw = f.yaw + 0.95;
      // In a talk Kimu is the one who speaks, or listens from the far side.
      if (p.talk) K.playerYaw = (p.step?.who === 'kimu' ? spotOf(p.talk).yaw : p.side) + Math.PI + 2.1;
      K.isRunning = f.v > 5.5;
      K.isMoving = f.v > 0.5;
    }
    if (p.cheer > 0) K.kimuCelebrateTimer = Math.max(K.kimuCelebrateTimer, 0.2);
    if (K.kimuPos.distanceTo(K.playerPos) > 40) K.kimuPos.copy(K.playerPos);
    if (!on) return;
    root.current!.position.set(f.x, f.y, f.z);
    root.current!.rotation.y = f.yaw;
    if (q.air && !f.air) q.land = 1;
    q.land = damp(q.land, 0, 9, dt);
    const turn = wrap(f.yaw - q.yaw) / Math.max(dt, 0.001);
    const steps = animate(rig, { speed: f.v, grounded: !f.air, vy: f.vy, turn: clamp(turn * 0.12, -1, 1), land: q.land, push: clamp((f.v - q.v) / Math.max(dt, 0.001) / 40, -1, 1), act: p.cheer > 0 ? 'cheer' : p.act, lookY: 0, lookX: 0, vx: Math.sin(f.yaw) * f.v, vz: Math.cos(f.yaw) * f.v, yaw: f.yaw }, dt, clock.elapsedTime);
    if (steps > 0 && !f.air) AudioManager.playFootstep(f.v > 5.5, 'grass');
    q.yaw = f.yaw;
    q.v = f.v;
    q.air = f.air;
  });
  return (
    <>
      <group ref={root}>
        <Blob w={0.45} l={0.45} />
        <HeroBody avatar={avatar} mats={mats} rig={rig} />
      </group>
      <KimuCompanion runtimeRef={kimu as React.MutableRefObject<WorldRuntimeState>} crystals={none} />
    </>
  );
}
const none: string[] = [];
const folk = ['hangar', 'market', 'press', 'bell', 'lab'] as const;
export { lerp };

import { output, useSoundTurn } from '../systems/sound';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { animate } from '../figure/rig';
import { AudioManager } from '../systems/AudioManager';
import type { AvatarCustomization } from '../types/world';
import { HeroBody, useHeroMats, useHeroRig } from '../world/HeroBody';
import { KimuCompanion } from '../world/KimuCompanion';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import { copilot, fastest, helmsman, hover, laneAt, sail, seaWay, topAir, toLane, under } from './craft';
import { finds } from './finds';
import { docks, groundAt, ledges, pads, pierAt, wayBetween, type DockId } from './land';
import { chauffeur, cruise, driveCar, fly, topSpeed, walk, wrap, type News } from './motion';
import { homes, doorOf, parked, pushOut, spotOf, spots, walkable } from './towns';
import { Blob } from './scene/Models';
import { partsView } from './scene/Vela';
import type { Near, Play } from './store';
import { nextLine, play, type Sign } from './vela/course';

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
  /** Metres to the next channels. */
  lane: number | null;
  pick: number | null;
  over: number;
  water: boolean;
  find: string | null;
  landed: boolean;
  /** The calf has been left behind. */
  far: boolean;
}
/** Things that happen at sea and in the helicopter. */
export type Event = News | { kind: 'lane'; lane: number | null } | { kind: 'moor'; dock: DockId } | { kind: 'got'; left: number } | { kind: 'meet' } | { kind: 'winched' } | { kind: 'out'; left: number } | { kind: 'down' } | { kind: 'vela'; sign: Sign };
const { damp, clamp, lerp } = T.MathUtils;
const dockIds = Object.keys(docks) as DockId[];
const at = new T.Vector3(),
  to = new T.Vector3(),
  look = new T.Vector3();

/** Rules, camera and sound: one step for each picture. */
export function Sim({ g, eye, onHud, onNews, volume }: { g: G; eye: RefObject<{ x: number; y: number; z: number; wide: number }>; onHud: (h: Hud) => void; onNews: (n: Event) => void; volume: number }) {
  const s = useRef({ send: 0, cam: new T.Vector3(), aim: new T.Vector3(), fresh: true, mode: '' as string, steps: 0, wayFor: '', wayT: 0, fov: 55, jump: false, ahead: 99, still: 0, best: 1e9 });
  const turn = useSoundTurn();
  const engine = useMemo(() => {
    const a = volume ? output() : null;
    if (!a) return null;
    try {
      const gain = a.createGain(),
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
      const end = () => ([o1, o2, lfo, wind].forEach((x) => x.stop()), gain.disconnect(), wg.disconnect());
      return { a, gain, filter, o1, o2, lfo, deep, wf, wg, end };
    } catch {
      return null;
    }
  }, [volume, turn]);
  useEffect(() => () => engine?.end(), [engine]);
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
      // Where the car cannot go on, the last stretch is walked.
      const gap = p.target ? Math.hypot(p.target.x - c.x, p.target.z - c.z) : 0;
      if (!p.auto || !free || gap > 75 || gap < q.best - 2) {
        q.still = 0;
        q.best = gap > 75 ? 1e9 : gap;
      } else q.still += left;
      if (q.still > 3.5 && gap > 4) {
        q.best = 1e9;
        q.still = 0;
        p.mode = 'walk';
        c.v = 0;
        p.feet.x = c.x + Math.cos(c.yaw) * 1.9;
        p.feet.z = c.z - Math.sin(c.yaw) * 1.9;
        p.feet.y = groundAt(p.feet.x, p.feet.z);
        p.feet.yaw = c.yaw;
        p.look = { yaw: c.yaw + Math.PI, pitch: 0.24, idle: 9 };
      }
    } else if (p.mode === 'fly' && p.plane && p.route) {
      for (let i = 0; i < n; i++) for (const e of fly(p.plane, p.route, free ? { turn: clamp(-k.x, -1, 1), climb: clamp(k.y, -1, 1) } : { turn: 0, climb: 0 }, h, p.open && p.plane.ring === null)) {
        if (e.kind === 'touch') {
          AudioManager.playFootstep(true, 'stone');
          p.shake = 0.35;
        }
        onNews(e);
        if (!p.plane) break;
      }
    } else if (p.mode === 'sail') {
      const b = p.boat,
        t = p.target,
        lane = p.lanes[p.laneAt] as (typeof p.lanes)[number] | undefined;
      if (t) {
        // The way goes through the chosen channel; without an answer it waits before the buoys.
        const id = [t.id, Math.round(t.x), p.laneAt, p.pick].join('|');
        q.wayT -= dt;
        if (id !== q.wayFor || (q.wayT < 0 && p.way.length && Math.hypot(p.way[Math.min(p.wayAt, p.way.length - 1)].x - b.x, p.way[Math.min(p.wayAt, p.way.length - 1)].z - b.z) > 240)) {
          q.wayFor = id;
          q.wayT = 4;
          p.wayAt = 0;
          if (lane) {
            const c = laneAt(lane, p.pick ?? 1),
              before = { x: c.x - lane.dx * 34, z: c.z - lane.dz * 34 },
              after = { x: c.x + lane.dx * 30, z: c.z + lane.dz * 30 };
            p.way = p.pick === null ? seaWay(b, before) : [...((before.x - b.x) * lane.dx + (before.z - b.z) * lane.dz > 0 ? seaWay(b, before) : [{ x: b.x, z: b.z }]), after, ...seaWay(after, t).slice(1)];
          } else p.way = seaWay(b, t);
        }
      } else p.way = [];
      const gap = lane ? toLane(lane, b).ahead : 999,
        waiting = !!lane && p.open && p.pick === null && gap > 0 && gap < 135;
      for (let i = 0; i < n; i++) {
        let pedals = free ? { gas: clamp(k.y, -1, 1), steer: clamp(-k.x, -1, 1) } : { gas: b.v > 0.5 ? -0.6 : 0, steer: 0 };
        if (free && k.brake) pedals.gas = -1;
        if (p.auto && free && p.way.length) {
          const a = helmsman(b, p.way, p.wayAt);
          p.wayAt = a.i;
          pedals = a.k;
          // Nobody is left behind.
          if (p.calf.mode === 'follow' && p.calf.far) pedals.gas = b.v > 3 ? -0.5 : 0;
        }
        const hit = b.bump;
        sail(b, pedals, h, waiting || p.calf.mode === 'follow');
        if (b.bump > 0.35 && hit < 0.1) {
          AudioManager.playFootstep(true, 'wood');
          p.shake = b.bump * 0.4;
        }
      }
      if (!p.auto && p.way.length) while (p.wayAt < p.way.length - 1 && Math.hypot(p.way[p.wayAt].x - b.x, p.way[p.wayAt].z - b.z) < 22) p.wayAt++;
      if (lane) {
        const a = toLane(lane, b);
        if ((q.ahead > 0 && a.ahead <= 0 && a.ahead > -30) || a.ahead < -80) {
          p.laneAt++;
          p.pick = null;
          onNews({ kind: 'lane', lane: a.ahead < -80 ? null : a.lane });
          q.ahead = 99;
        } else q.ahead = a.ahead;
      } else q.ahead = 99;
      p.feet.x = b.x;
      p.feet.z = b.z;
      if (p.step?.job.do === 'clean')
        for (const f of p.floats)
          if (!f.got && Math.hypot(f.x - b.x, f.z - b.z) < 5.6) {
            f.got = true;
            onNews({ kind: 'got', left: p.floats.filter((x) => !x.got).length });
          }
      if (p.step?.job.do === 'lead' && t && p.calf.mode === 'follow' && !p.lanes[p.laneAt] && Math.hypot(t.x - b.x, t.z - b.z) < t.r) {
        p.calf.mode = 'home';
        onNews({ kind: 'meet' });
      }
    } else if (p.mode === 'vela' && p.vela) {
      const v = p.vela,
        b = v.boat;
      // A race waits while something is being read; a boat that has finished slows down by itself.
      if (free || v.over)
        for (let i = 0; i < n; i++) {
          const x = b.x,
            z = b.z;
          if (!free) b.v *= 1 - 0.7 * h;
          for (const sign of play(v, free ? { steer: clamp(-k.x, -1, 1), ease: clamp(-k.y, -1, 1) } : { steer: 0, ease: 1 }, h)) onNews({ kind: 'vela', sign });
          // Shallow water stops the boat.
          if (groundAt(b.x, b.z) > -0.7 || groundAt(b.x + Math.sin(b.yaw) * 2.4, b.z + Math.cos(b.yaw) * 2.4) > -0.4) {
            b.x = x;
            b.z = z;
            b.v *= 0.9;
          }
        }
      const next = nextLine(v);
      p.target = next && !v.over ? { id: 'line' + v.at + v.started, x: next.x, z: next.z, r: 5, go: true } : null;
      p.feet.x = b.x;
      p.feet.z = b.z;
    } else if (p.mode === 'heli') {
      const H = p.heli,
        t = p.target;
      for (let i = 0; i < n; i++) {
        let grip = free ? { turn: clamp(-k.x, -1, 1), go: clamp(k.y, -1, 1), lift: clamp(k.lift, -1, 1) } : { turn: 0, go: 0, lift: 0 };
        if (p.winch) grip = { turn: 0, go: clamp(-H.v * 0.2, -1, 1), lift: 0 };
        else if (p.auto && free && (p.want ?? t)) {
          grip = copilot(H, p.want ?? { x: t!.x, z: t!.z, up: 0 });
          if (p.want && Math.hypot(p.want.x - H.x, p.want.z - H.z) < 3 && Math.abs(H.y - under(p.want.x, p.want.z) - p.want.up) < 1.5) p.auto = false;
          else if (!p.want && H.landed && Math.hypot(t!.x - H.x, t!.z - H.z) < 12) p.auto = false;
        }
        const e = hover(H, grip, h);
        if (e === 'down') {
          AudioManager.playFootstep(true, 'stone');
          p.shake = 0.2;
          onNews({ kind: 'down' });
        }
      }
      if (p.winch) {
        p.winch.t += left;
        if (p.winch.t > 4.2) {
          p.saved = [...p.saved, p.winch.at];
          p.winch = null;
          onNews({ kind: 'winched' });
        }
      }
      p.feet.x = H.x;
      p.feet.z = H.z;
    } else {
      const m = Math.hypot(k.x, k.y),
        led = p.auto && free && !!p.target && Math.hypot(p.target.x - p.feet.x, p.target.z - p.feet.z) > 2.6;
      if (p.auto && !led) p.auto = false;
      const dir = led ? guideTo(p.feet, p.target!) : free && m > 0.18 ? p.look.yaw + Math.PI + Math.atan2(-k.x, k.y) : null;
      for (let i = 0; i < n; i++) walk(p.feet, dir, led || k.run || m > 0.94, free && k.jump && i === 0, h);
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
    // Water that falls on a fire
    if (p.drop) {
      p.drop.t += left;
      const f = p.fires[p.drop.fire];
      if (p.drop.t > 1.1) f.out = Math.min(1, f.out + dt * 0.9);
      if (p.drop.t > 2.6) {
        f.out = 1;
        p.drop = null;
        onNews({ kind: 'out', left: p.fires.filter((x) => x.out < 1).length });
      }
    }
    // The calf swims behind, and waits when the boat goes too far.
    if (p.calf.mode === 'follow') {
      const c = p.calf,
        b = p.boat,
        x = b.x - Math.sin(b.yaw) * 13 + Math.cos(b.yaw) * 5,
        z = b.z - Math.cos(b.yaw) * 13 - Math.sin(b.yaw) * 5,
        d = Math.hypot(x - c.x, z - c.z);
      c.far = Math.hypot(b.x - c.x, b.z - c.z) > 48;
      c.v = damp(c.v, Math.min(12.5, d * 0.8), 1.8, dt);
      if (d > 1.5) c.yaw += clamp(wrap(Math.atan2(x - c.x, z - c.z) - c.yaw), -1.6 * dt, 1.6 * dt);
      c.x += Math.sin(c.yaw) * c.v * dt;
      c.z += Math.cos(c.yaw) * c.v * dt;
    }
    // What the button would do here
    const e = p.mode === 'drive' ? p.car : p.mode === 'sail' ? p.boat : p.mode === 'heli' ? p.heli : p.mode === 'vela' && p.vela ? p.vela.boat : p.feet,
      slow = p.mode !== 'drive' || Math.abs(p.car.v) < 5;
    let near = null as Near;
    p.door = null;
    p.over = -1;
    p.find = null;
    if (p.mode === 'vela') near = null;
    else if (p.mode === 'sail' && free) {
      const b = p.boat,
        t = p.target,
        d = t ? Math.hypot(t.x - b.x, t.z - b.z) : 999;
      if (t && p.step?.job.do === 'song' && t.id === 'song' && d < t.r && Math.abs(b.v) < 9) near = 'talk';
      if (!p.lanes[p.laneAt])
        for (const id of dockIds)
          if (Math.hypot(docks[id].x - b.x, docks[id].z - b.z) < 17 && Math.abs(b.v) < 6) {
            near = 'ashore';
            if (p.auto && t && Math.hypot(docks[id].x - t.x, docks[id].z - t.z) < 14 && Math.abs(b.v) < 2.6) onNews({ kind: 'moor', dock: id });
          }
    } else if (p.mode === 'heli' && free) {
      const H = p.heli,
        t = p.target;
      if (H.landed) near = t && p.step?.at === t.id && Math.hypot(t.x - H.x, t.z - H.z) < 16 ? 'talk' : 'leave';
      else if (!p.winch) {
        if (p.step?.job.do === 'rescue')
          p.places.forEach((l, i) => {
            const s0 = ledges[l],
              high = H.y - s0.y;
            if (Math.hypot(s0.x - H.x, s0.z - H.z) < 8.5 && high > 4 && high < 32 && Math.abs(H.v) < 5) {
              near = 'winch';
              p.over = i;
            }
          });
        if (p.step?.job.do === 'douse') {
          if (!p.water && groundAt(H.x, H.z) < -1 && H.y < 13 && Math.abs(H.v) < 6) near = 'fill';
          if (p.water && !p.drop)
            p.fires.forEach((f, i) => {
              if (f.out < 1 && Math.hypot(f.x - H.x, f.z - H.z) < 13 && H.y - f.y < 70) {
                near = 'drop';
                p.over = i;
              }
            });
        }
      }
    } else if (p.mode !== 'fly' && free && slow) {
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
      } else if (t && !t.go && d < (p.mode === 'drive' ? t.r : Math.min(t.r, 4))) near = 'talk';
      const f = parked[p.field];
      if (!near && Math.hypot(f.x - e.x, f.z - e.z) < 7.5) near = 'plane';
      if (p.mode === 'walk') {
        if (!near && Math.hypot(p.heli.x - e.x, p.heli.z - e.z) < 5.2) near = 'heli';
        if (!near && dockIds.some((id) => Math.hypot(docks[id].on.x - e.x, docks[id].on.z - e.z) < 5 && Math.hypot(p.boat.x - docks[id].x, p.boat.z - docks[id].z) < 6)) near = 'boat';
        // Kimu looks at what is worth it.
        for (const w of finds)
          if (!p.found.has(w.id)) {
            const d0 = Math.hypot(w.x - e.x, w.z - e.z);
            if (d0 < 11) p.find = w.id;
            if (d0 < 3.2 && !near) near = 'find';
          }
      }
      if (!near && p.mode === 'walk' && [spots.club, spots.berth].some((o) => Math.hypot(o.x - e.x, o.z - e.z) < 4.5)) near = 'dinghy';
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
    } else if (p.mode === 'sail') {
      const b = p.boat,
        l = p.look;
      if (l.idle > 1.6) {
        l.yaw = damp(l.yaw, 0, 1.8, dt);
        l.pitch = damp(l.pitch, 0.2, 1.8, dt);
      }
      const yaw = b.yaw + l.yaw,
        back = 11.5 + b.v * 0.1 + (portrait ? 4.5 : 0) + (p.calf.mode === 'follow' ? 7 : 0),
        // With a panel on the right the boat stays on the left.
        aside = p.panel && !portrait ? 3.4 : 0;
      to.set(b.x - Math.sin(yaw) * back * Math.cos(l.pitch), 2 + back * (Math.sin(l.pitch) + 0.1) + (p.calf.mode === 'follow' ? 2.5 : 0), b.z - Math.cos(yaw) * back * Math.cos(l.pitch));
      look.set(b.x + Math.sin(yaw) * 7 - Math.cos(yaw) * aside, 1.8 - (portrait && p.panel ? 3 : 0), b.z + Math.cos(yaw) * 7 + Math.sin(yaw) * aside);
      speedy = Math.max(0, b.v) / fastest;
      quick = 5;
      eye.current.wide = 62;
      Object.assign(eye.current, { x: b.x, y: 0, z: b.z });
    } else if (p.mode === 'vela' && p.vela) {
      const b = p.vela.boat,
        l = p.look;
      if (l.idle > 1.6) {
        l.yaw = damp(l.yaw, 0, 1.8, dt);
        l.pitch = damp(l.pitch, 0.27, 1.8, dt);
      }
      const yaw = b.yaw + l.yaw,
        back = (portrait ? 15.5 : 11.4) + b.v * 0.12,
        aside = p.panel && !portrait ? 3.6 : 0;
      to.set(b.x - Math.sin(yaw) * back * Math.cos(l.pitch), 1.6 + back * Math.sin(l.pitch), b.z - Math.cos(yaw) * back * Math.cos(l.pitch));
      look.set(b.x + Math.sin(yaw) * 6 - Math.cos(yaw) * aside, 2.5 - (portrait ? (p.panel ? 3.4 : 1) : 0.1), b.z + Math.cos(yaw) * 6 + Math.sin(yaw) * aside);
      speedy = Math.max(0, b.v) / 14;
      quick = 4.6;
      if (p.shake > 0.02) look.y += Math.sin(clock.elapsedTime * 50) * p.shake * 0.4;
      eye.current.wide = 46;
      Object.assign(eye.current, { x: b.x, y: 0, z: b.z });
    } else if (p.parts) {
      const o = partsView(camera instanceof T.PerspectiveCamera ? camera.aspect : 1);
      to.set(...o.eye);
      look.set(...o.aim);
      quick = 3;
      eye.current.wide = 30;
      Object.assign(eye.current, { x: o.aim[0], y: 4, z: o.aim[2] });
    } else if (p.mode === 'heli' && !p.talk) {
      const H = p.heli,
        l = p.look,
        down = p.winch || near === 'winch' || near === 'fill' || near === 'drop' ? 1 : 0;
      if (l.idle > 1.6) {
        l.yaw = damp(l.yaw, 0, 1.8, dt);
        l.pitch = damp(l.pitch, down ? 0.62 : 0.24, 1.8, dt);
      }
      const yaw = H.yaw + l.yaw,
        back = 14.5 + Math.abs(H.v) * 0.08 + (portrait ? 5.5 : 0) - down * 1.5,
        aside = p.panel && !portrait ? 4.4 : 0;
      to.set(H.x - Math.sin(yaw) * back * Math.cos(l.pitch), H.y + 2.4 + back * Math.sin(l.pitch), H.z - Math.cos(yaw) * back * Math.cos(l.pitch));
      look.set(H.x + Math.sin(yaw) * 6 * (1 - down) - Math.cos(yaw) * aside, H.y + 1.6 - down * 2.6 - (portrait && p.panel ? 5 : 0), H.z + Math.cos(yaw) * 6 * (1 - down) + Math.sin(yaw) * aside);
      speedy = Math.abs(H.v) / topAir;
      quick = 4.4;
      eye.current.wide = 90;
      Object.assign(eye.current, { x: H.x, y: H.y, z: H.z });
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
    const scene = p.mode + (p.parts ? 'parts' : (p.talk ?? ''));
    // A conversation starts and ends with a cut, as in a film.
    if (q.fresh || (scene !== q.mode && (p.talk || p.parts || p.mode === 'vela' || q.mode.length > 5)) || camera.position.distanceTo(to) > 60) {
      camera.position.copy(to);
      q.aim.copy(look);
      q.fresh = false;
    } else {
      // Vehicles pull the camera; the turn is what lags, not the distance.
      const e2 = p.mode === 'walk' && !p.talk && scene === q.mode ? 14 : quick;
      camera.position.lerp(to, 1 - Math.exp(-e2 * dt));
      q.aim.lerp(look, 1 - Math.exp(-(e2 + 4) * dt));
      const limit = p.mode === 'drive' ? 11 : p.mode === 'fly' ? 22 : p.mode === 'sail' || p.mode === 'vela' ? 27 : p.mode === 'heli' ? 33 : 99;
      at.copy(camera.position).sub(q.aim);
      if (at.length() > limit) camera.position.copy(q.aim).addScaledVector(at.normalize(), limit);
    }
    q.mode = scene;
    camera.lookAt(q.aim);
    if (import.meta.env.DEV) {
      // Close pictures while building: window.__peek = [right, up, ahead, aim height]
      const k = (window as unknown as { __peek?: number[] }).__peek,
        v = p.mode === 'drive' ? p.car : p.mode === 'sail' ? p.boat : p.mode === 'heli' ? p.heli : p.mode === 'vela' && p.vela ? p.vela.boat : (p.plane ?? p.feet);
      if (k) {
        const s1 = Math.sin(v.yaw),
          c1 = Math.cos(v.yaw),
          y = 'y' in v ? v.y : 0;
        camera.position.set(v.x + k[0] * c1 + k[2] * s1, y + k[1], v.z - k[0] * s1 + k[2] * c1);
        camera.lookAt(v.x, y + k[3], v.z);
      }
    }
    if (p.mode === 'fly' && p.plane) camera.rotateZ(p.plane.roll * 0.22);
    if (p.mode === 'heli' && !p.talk) camera.rotateZ(p.heli.roll * 0.18);
    if (camera instanceof T.PerspectiveCamera) {
      const want = (p.parts ? 42 : p.talk ? 40 : p.mode === 'walk' ? 52 : 55 + speedy * 13) + (portrait ? 12 : 0);
      q.fov = damp(q.fov, want, 3.5, dt);
      if (Math.abs(camera.fov - q.fov) > 0.02) {
        camera.fov = q.fov;
        camera.updateProjectionMatrix();
      }
    }
    // ---- Sound ----
    if (engine) {
      const now = engine.a.currentTime,
        dinghy = p.mode === 'vela' ? p.vela : null,
        c = p.car,
        plane = p.mode === 'fly' && p.plane && p.plane.phase !== 'stop',
        boat = p.mode === 'sail',
        heli = p.mode === 'heli',
        v = plane ? p.plane!.v : boat ? Math.abs(p.boat.v) : heli ? Math.abs(p.heli.v) : Math.abs(c.v),
        on = plane || boat || heli || p.mode === 'drive',
        f = heli ? 30 + p.heli.rotor * 26 + p.heli.vy * 0.8 : boat ? 44 + v * 3.1 : plane ? 62 + v * 1.15 + (p.plane!.pitch > 0 ? p.plane!.pitch * 26 : 0) : 40 + ((v * 5.2) % 58) * 0.9 + v * 0.8;
      engine.o1.frequency.setTargetAtTime(f, now, 0.07);
      engine.o2.frequency.setTargetAtTime(f * 0.5, now, 0.07);
      engine.filter.frequency.setTargetAtTime(heli ? 420 : plane ? 330 : 190 + v * 16, now, 0.1);
      const loud = on ? (heli ? 0.034 * p.heli.rotor : boat ? 0.013 + v * 0.0008 : plane ? 0.03 : 0.012 + v * 0.0009) * volume * (p.busy ? 0.4 : 1) : 0;
      engine.gain.gain.setTargetAtTime(loud, now, 0.15);
      engine.deep.gain.setTargetAtTime(heli ? loud * 0.85 : plane ? loud * 0.4 : boat ? loud * 0.25 : 0, now, 0.2);
      engine.lfo.frequency.setTargetAtTime(heli ? 4 + p.heli.rotor * 8 : 21, now, 0.2);
      // Under sail only the wind and the cloth are heard: it shakes when it is loose.
      if (dinghy) {
        const b = dinghy.boat;
        engine.wg.gain.setTargetAtTime((0.011 + b.v * 0.0016 + b.flap * 0.03 * (0.55 + 0.45 * Math.sin(clock.elapsedTime * 34))) * volume, now, 0.02);
        engine.wf.frequency.setTargetAtTime(380 + b.v * 30 + b.flap * 420, now, 0.06);
      } else engine.wg.gain.setTargetAtTime((plane || heli ? 0.012 + v * 0.0008 : boat ? 0.008 + v * 0.0011 : on ? v * 0.0009 : 0.004) * volume, now, 0.3);
      if (!dinghy) engine.wf.frequency.setTargetAtTime(320 + v * 16, now, 0.3);
    }
    if ((q.send += raw) > 0.1) {
      q.send = 0;
      const a = p.plane,
        w = p.mode === 'fly' && a ? a : e,
        t = p.target;
      onHud({
        mode: p.mode,
        near,
        speed: Math.round((p.mode === 'fly' && a ? a.v * 6 : p.mode === 'sail' ? Math.abs(p.boat.v) * 1.9 : p.mode === 'heli' ? Math.abs(p.heli.v) * 6 : Math.abs(p.car.v) * 3.4) / (p.mode === 'sail' ? 1 : 5)) * (p.mode === 'sail' ? 1 : 5),
        dist: t ? ((p.mode === 'drive' || p.mode === 'sail') && p.way.length ? p.way.slice(p.wayAt).reduce((m, b, i, l) => (i ? m + Math.hypot(b.x - l[i - 1].x, b.z - l[i - 1].z) : 0), 0) : Math.hypot(t.x - e.x, t.z - e.z)) : 0,
        phase: a?.phase ?? '',
        gate: a?.gate ?? 0,
        ring: a?.ring ?? null,
        auto: p.auto,
        high: p.mode === 'heli' ? Math.max(0, Math.round(p.heli.y)) * 10 : a ? Math.max(0, Math.round((a.y - 6) / 5) * 50) : 0,
        x: w.x,
        z: w.z,
        yaw: w.yaw,
        lane: p.lanes[p.laneAt] ? Math.round(toLane(p.lanes[p.laneAt], p.boat).ahead) : null,
        pick: p.pick,
        over: p.over,
        water: p.water,
        find: p.find,
        landed: p.heli.landed,
        far: p.calf.far && p.calf.mode === 'follow',
      });
    }
  }, -4);
  return null;
}
/** Round houses and trees towards a place that is near. */
let turnSide = 1;
function guideTo(f: { x: number; z: number; yaw: number }, goal: { x: number; z: number }) {
  // A pier is entered and left by its end on the shore.
  const on = pierAt(f.x, f.z),
    to = pierAt(goal.x, goal.z),
    gate = on && on !== to ? on : to && on !== to ? to : null,
    l = gate ? Math.hypot(gate.x1 - gate.x0, gate.z1 - gate.z0) : 1,
    shore = gate ? { x: gate.x0 - ((gate.x1 - gate.x0) / l) * 3, z: gate.z0 - ((gate.z1 - gate.z0) / l) * 3 } : null,
    t = gate && shore && Math.hypot(shore.x - f.x, shore.z - f.z) > 2.4 ? shore : gate && gate === to ? { x: gate.x0 + ((gate.x1 - gate.x0) / l) * 4, z: gate.z0 + ((gate.z1 - gate.z0) / l) * 4 } : goal;
  const a = Math.atan2(t.x - f.x, t.z - f.z),
    free = (b: number) => [1.4, 3.2].every((d) => walkable(f.x + Math.sin(b) * d, f.z + Math.cos(b) * d) && pushOut(f.x + Math.sin(b) * d, f.z + Math.cos(b) * d, 0.5).hit < 0.02);
  for (const w of [0, 0.4, 0.8, 1.2, 1.6, 2.1, 2.6])
    for (const s of [turnSide, -turnSide])
      if (free(a + w * s)) {
        if (w) turnSide = s;
        return a + w * s;
      }
  return a;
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
    } else if (p.mode === 'sail') {
      // On the bow, as a figurehead.
      const b = p.boat;
      put(K, b.x + Math.sin(b.yaw) * 3.5, 2.6 + b.pitch * -3, b.z + Math.cos(b.yaw) * 3.5);
      K.kimuPos.x += Math.sin(b.yaw) * b.v * dt * 0.9;
      K.kimuPos.z += Math.cos(b.yaw) * b.v * dt * 0.9;
      K.isRunning = K.isMoving = b.v > 3;
    } else if (p.mode === 'vela' && p.vela) {
      // On the bow, away from the sail.
      const b = p.vela.boat;
      put(K, b.x + Math.sin(b.yaw) * 2.6 - Math.cos(b.yaw) * b.side * 0.9, 1.9, b.z + Math.cos(b.yaw) * 2.6 + Math.sin(b.yaw) * b.side * 0.9);
      K.kimuPos.x += Math.sin(b.yaw) * b.v * dt * 0.9;
      K.kimuPos.z += Math.cos(b.yaw) * b.v * dt * 0.9;
      K.isRunning = K.isMoving = b.v > 3;
    } else if (p.mode === 'heli') {
      const h = p.heli;
      put(K, h.x - Math.cos(h.yaw) * 3.4 + Math.sin(h.yaw) * 3, h.y + 2.2, h.z + Math.sin(h.yaw) * 3.4 + Math.cos(h.yaw) * 3);
      K.kimuPos.x += Math.sin(h.yaw) * h.v * dt * 0.9;
      K.kimuPos.z += Math.cos(h.yaw) * h.v * dt * 0.9;
      K.kimuPos.y += h.vy * dt * 0.9;
      K.isRunning = K.isMoving = true;
    } else if (p.find && !p.talk && f.v < 7) {
      const w = finds.find((x) => x.id === p.find)!,
        a = clock.elapsedTime * 1.6;
      put(K, w.x + Math.cos(a) * 0.9, groundAt(w.x, w.z) + w.up + 0.5, w.z + Math.sin(a) * 0.9);
      K.isRunning = K.isMoving = true;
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
/** The companion floats beside a player; this says where the player would be for Kimu to float here. */
const put = (K: WorldRuntimeState, x: number, y: number, z: number) => {
  K.playerYaw = 0;
  K.playerPos.set(x + 1.424, y - 1.68, z + 0.833);
};
const none: string[] = [];
const folk = ['hangar', 'market', 'press', 'bell', 'lab', 'camp', 'pad', 'club'] as const;
export { lerp };

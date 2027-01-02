import { useEffect, useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { sculpted } from '../figure/sculpt';
import { dear, guess, type Level } from './judge';
import { prepare, upload, type Gate } from './warm';

const dot = new Uint8Array(4);
/** Waits until the graphics card has really finished. Without this, slow pictures queue up and the first ones look quick. */
function finish(gl: THREE.WebGLRenderer) {
  const c = gl.getContext();
  c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, dot);
}
/** The middle of some times: a lone hiccup says nothing about the device. */
const middle = (times: number[]) => times.sort((a, b) => a - b)[times.length >> 1] ?? 0;
/** What the effects cost by themselves, with nothing in the world. */
function costOfEffects(gl: THREE.WebGLRenderer, scene: THREE.Object3D, draw: () => void) {
  const shown = scene.children.filter((o) => o.visible),
    times: number[] = [];
  for (const o of shown) o.visible = false;
  try {
    for (let i = 0; i < 7; i++) {
      const from = performance.now();
      draw();
      finish(gl);
      // The first ones prepare their own shaders.
      if (i > 1) times.push((performance.now() - from) / 1000);
    }
  } finally {
    for (const o of shown) o.visible = true;
  }
  return middle(times);
}

const pause = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

/**
 * Gets the world ready behind the curtain: waits for its pieces, joins them, prepares shaders and pictures,
 * and finds out how much this device can draw. What used to stutter during the first half minute happens here.
 */
export function Opening({ gate, scene: id, level, effects, measure, setLevel, step, done }: {
  gate: RefObject<Gate>;
  scene: string;
  level: Level;
  /** Glow and contact shade are wanted at this quality. */
  effects: boolean;
  /** Whether the speed of this device says anything and is not known yet. */
  measure: boolean;
  setLevel: (l: Level) => void;
  step: (share: number) => void;
  done: (l: Level) => void;
}) {
  const { gl, scene, camera } = useThree();
  const now = useRef({ level, turns: [] as (() => void)[], spent: null as number[] | null, from: 0 });
  now.current.level = level;
  useFrame(() => {
    const n = now.current,
      g = gate.current;
    n.from = performance.now();
    n.turns.splice(0).forEach((f) => f());
    // Having a turn of its own here keeps the canvas from drawing by itself.
    if (g.hold) scene.updateMatrixWorld();
    else if (!g.fx) gl.render(scene, camera);
  }, 1);
  // After everything is drawn, effects included.
  useFrame(() => {
    const n = now.current;
    if (!n.spent || gate.current.hold) return;
    finish(gl);
    n.spent.push((performance.now() - n.from) / 1000);
  }, 2);
  useEffect(() => {
    let live = true;
    const going = () => live,
      frame = () => new Promise<void>((ok) => now.current.turns.push(ok)),
      frames = async (n: number) => {
        while (n-- > 0 && live) await frame();
      },
      fx = () => effects && now.current.level.slow === 0;
    gate.current.hold = gate.current.rush = true;
    const run = async () => {
      while (live && (gate.current.world !== id || (fx() && !gate.current.fx))) await pause(40);
      step(0.25);
      if (measure && live && fx() && gate.current.draw) {
        // If they are too much for this device, the shaders they need are not even prepared.
        await frames(2);
        if (live && gate.current.draw && costOfEffects(gl, scene, gate.current.draw) > dear) {
          setLevel({ ...now.current.level, slow: 1 });
          while (live && gate.current.fx) await pause(20);
        }
      }
      await sculpted().catch(() => {});
      // Two looks at the scene, a little apart, tell what moves from what stays.
      await frames(3);
      await pause(450);
      await frames(4);
      gate.current.rush = false;
      if (!live) return;
      step(0.45);
      await prepare(gl, scene as THREE.Scene, camera, fx(), frame, going);
      if (!live) return;
      step(0.75);
      await frame();
      upload(gl, scene as THREE.Scene, camera, fx());
      gate.current.hold = false;
      await frames(3);
      for (let k = 0; measure && live && k < 4; k++) {
        step(0.8 + k * 0.05);
        now.current.spent = [];
        await frames(8);
        const next = guess(middle(now.current.spent.slice(1)), now.current.level, effects);
        now.current.spent = null;
        if (!next || !live) break;
        if (next.slow !== now.current.level.slow) {
          gate.current.hold = true;
          await prepare(gl, scene as THREE.Scene, camera, false, frame, going);
          if (!live) return;
          setLevel(next);
          while (live && gate.current.fx) await pause(20);
          gate.current.hold = false;
        } else setLevel(next);
        await frames(5);
      }
      if (live) done(now.current.level);
    };
    run().catch((e) => {
      console.warn(e);
      if (live) done(now.current.level);
    });
    return () => void (live = false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, gl, scene]);
  return null;
}

/** Takes the effects away without a stop: the shaders of the plain picture are prepared first, little by little. */
export function Plainer({ ready }: { ready: () => void }) {
  const { gl, scene, camera } = useThree();
  const turns = useRef<(() => void)[]>([]);
  useFrame(() => turns.current.splice(0).forEach((f) => f()));
  useEffect(() => {
    let live = true;
    prepare(gl, scene as THREE.Scene, camera, false, () => new Promise<void>((ok) => turns.current.push(ok)), () => live, 4)
      .catch(() => {})
      .then(() => live && ready());
    return () => void (live = false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene]);
  return null;
}

import { useEffect, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { WorldRuntimeState } from '../../world/RuntimeBridge';
import { hand, peek, show, type Round } from '../../grand/store';
import type { AppLanguage } from '../../types/world';
import type { Post } from '../plan';
import type { Task } from '../logic/types';

export interface EngineProps<K extends Task = Task> {
  t: K;
  /** Middle of the room. Everything in it is measured from here. */
  c: { x: number; z: number };
  rt: RefObject<WorldRuntimeState>;
  lang: AppLanguage;
  round: Round;
  done: () => void;
}
/** What walkers bump into in the room being played. */
export const solid = { posts: [] as Post[] };
export function usePosts(list: Post[]) {
  useEffect(() => {
    solid.posts = list;
    return () => void (solid.posts = []);
  }, []);
}
/** The button of the hand, shown only when it does something. */
export function act(label: string | null, f: (() => void) | null = null) {
  hand.act = f;
  if (peek().act !== label) show({ act: label });
}
/** For the automatic player that checks that every room can be finished. Only while developing. */
export const probe = (x: unknown) => void (import.meta.env?.DEV && ((window as unknown as { __gela: unknown }).__gela = x));

export interface Pad {
  x: number;
  z: number;
  r: number;
  /** Keeps working while stood on. */
  hold?: boolean;
}
/** Plates on the floor: `step` runs when one is stepped on. Returns which one is under the player. */
export function usePads(rt: RefObject<WorldRuntimeState>, c: { x: number; z: number }, pads: Pad[], step: (i: number) => void) {
  const on = useRef(-2),
    wait = useRef(0),
    cb = useRef(step);
  cb.current = step;
  useFrame((_, dt) => {
    const r = rt.current!,
      p = r.playerPos;
    const i = r.isGrounded ? pads.findIndex((k) => Math.hypot(p.x - c.x - k.x, p.z - c.z - k.z) < k.r) : -1;
    // Someone already standing there when the task begins has to step on it again.
    if (on.current === -2) return void (on.current = i);
    if (i !== on.current) {
      on.current = i;
      wait.current = 0.6;
      if (i >= 0) cb.current(i);
    } else if (i >= 0 && pads[i].hold && !r.controlsLocked && (wait.current -= Math.min(dt, 0.1)) <= 0) {
      wait.current = 0.3;
      cb.current(i);
    }
  });
  return on;
}

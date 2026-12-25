import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioManager } from '../systems/AudioManager';
import type { GameProps } from './Kit';
import { stageY } from './stage';
import { hand, show } from './store';

export interface Loose {
  x: number;
  z: number;
  /** Put away for good: cannot be picked up. */
  fixed?: boolean;
}
/** Walk into a thing to pick it up. The action button puts it down in front of you. */
export function useCarry(rt: GameProps['rt'], items: Loose[], label: string, drop: (i: number, x: number, z: number) => void) {
  const [held, setHeld] = useState(-1);
  const h = useRef(-1);
  /** Just dropped: ignore it until the player steps away. */
  const skip = useRef(-1);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const cb = useRef(drop);
  cb.current = drop;
  function take(i: number) {
    h.current = i;
    setHeld(i);
    rt.current.carrying = i >= 0;
    show({ act: i < 0 ? null : label });
    hand.act = i < 0 ? null : put;
  }
  function put() {
    const i = h.current;
    if (i < 0) return;
    const p = rt.current.playerPos,
      yaw = rt.current.playerYaw;
    let x = p.x + Math.sin(yaw) * 0.9,
      z = p.z + Math.cos(yaw) * 0.9;
    const d = Math.hypot(x, z);
    if (d > 11) {
      x *= 11 / d;
      z *= 11 / d;
    }
    skip.current = i;
    take(-1);
    items[i].x = x;
    items[i].z = z;
    rt.current.interactAnimTimer = 0.4;
    AudioManager.playUiClick();
    cb.current(i, x, z);
  }
  useEffect(() => () => {
    hand.act = null;
    rt.current.carrying = false;
  }, []);
  useFrame(({ clock }, dt) => {
    const p = rt.current.playerPos;
    if (skip.current >= 0) {
      const k = items[skip.current];
      if (!k || Math.hypot(k.x - p.x, k.z - p.z) > 1.7) skip.current = -1;
    }
    if (h.current < 0 && !rt.current.controlsLocked) {
      const i = items.findIndex((k, j) => !k.fixed && j !== skip.current && Math.hypot(k.x - p.x, k.z - p.z) < 1.05);
      if (i >= 0) {
        take(i);
        AudioManager.playUiClick();
      }
    }
    items.forEach((k, i) => {
      const g = groups.current[i];
      if (!g) return;
      const mine = i === h.current;
      // Held things float over the head, where the name stays readable.
      g.position.x = THREE.MathUtils.damp(g.position.x, mine ? p.x : k.x, mine ? 24 : 14, dt);
      g.position.z = THREE.MathUtils.damp(g.position.z, mine ? p.z : k.z, mine ? 24 : 14, dt);
      g.position.y = THREE.MathUtils.damp(g.position.y, mine ? p.y - stageY + 1.98 : k.fixed ? 0.05 : 0.12 + Math.sin(clock.elapsedTime * 2.4 + i) * 0.07, 14, dt);
      g.rotation.y = k.fixed ? 0 : Math.sin(clock.elapsedTime * 0.8 + i) * 0.5;
    });
  });
  return { held, slot: (i: number) => (g: THREE.Group | null) => void (groups.current[i] = g) };
}

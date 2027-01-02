import { useMemo } from 'react';
import type * as THREE from 'three';
import type { Person } from '../figure/brain';
import type { Look } from './HeroBody';
import { Neighbour } from './NPCMesh';
import type { WorldRuntimeState } from './RuntimeBridge';
import { trails } from './villagePlan';

const go = (id: string, k: number, side: number) => {
  const t = trails.find((x) => x.id === id)!;
  const dx = t.to[0] - t.from[0],
    dz = t.to[1] - t.from[1],
    n = Math.hypot(dx, dz);
  return [t.from[0] + dx * k + (dz / n) * side, t.from[1] + dz * k - (dx / n) * side] as const;
};
/** Out along one side of a trail and back along the other, then across the square to the next. */
const stroll = (a: string, b: string, far = 0.5) => [go(a, 0.02, 1.1), go(a, far, 1.1), go(a, far, -1.1), go(a, 0.02, -1.1), go(b, 0.02, 1.1), go(b, far, 1.1), go(b, far, -1.1), go(b, 0.02, -1.1)];

const folk: { look: Look; route: (readonly [number, number])[]; pace: number; height: number; scarf?: boolean }[] = [
  { look: { gender: 'chica', hairStyle: 'bun', hairColor: '#cfcac4', jacketColor: '#7d5a86', scarfColor: '#e9d9c0', cut: 'dress', glasses: true, headScale: 1.24 }, route: stroll('south', 'home', 0.4), pace: 1.05, height: 1 },
  { look: { gender: 'chico', hairStyle: 'short', beard: true, hairColor: '#a49c92', jacketColor: '#31506a', scarfColor: '#c0392b', cut: 'coat', hat: 'txapela', headScale: 1.24 }, route: stroll('west', 'bira', 0.35), pace: 1.1, height: 1.08 },
  { look: { gender: 'chica', hairStyle: 'dreads', hairColor: '#2c1c16', jacketColor: '#e0a526', scarfColor: '#2f8f83', cut: 'overalls', bottom: 'jeans', legs: '#3f6494', shoes: 'espartinak', skinColor: '#8d5a3a', eyeColor: '#3a2416', headScale: 1.24 }, route: stroll('east', 'doinu', 0.5), pace: 1.6, height: 1.08 },
  { look: { gender: 'chico', hairStyle: 'topcurls', hairColor: '#7a2f18', jacketColor: '#3f8f5a', scarfColor: '#f4e3b2', cut: 'hoodie', bottom: 'shorts', legs: '#33405a', shoes: 'sneakers', eyeColor: '#4f7a4a' }, route: stroll('north', 'ku', 0.45), pace: 2.5, height: 0.86 },
  { look: { gender: 'chica', hairStyle: 'braids', hairColor: '#b5651d', jacketColor: '#d9507f', scarfColor: '#ffe08a', eyeColor: '#3f6f9a' }, route: stroll('ku', 'north', 0.42), pace: 2.3, height: 0.8 },
  { look: { gender: 'chico', hairStyle: 'fade', hairColor: '#1d1b22', jacketColor: '#c4582e', scarfColor: '#23405a', cut: 'puffer', bottom: 'cargo', legs: '#4b5548', skinColor: '#d9a57c', headScale: 1.24 }, route: stroll('bira', 'south', 0.5), pace: 1.7, height: 1.1 },
];
/** People with somewhere to go, so the valley is never empty. */
export function Villagers({ rt, shadow, count }: { rt: React.MutableRefObject<WorldRuntimeState>; shadow: THREE.CanvasTexture; count: number }) {
  const people = useMemo(
    () => folk.slice(0, count).map((f, i) => ({ ...f, person: { x: f.route[1][0], z: f.route[1][1], yaw: 0, job: 'none', seed: i + 1, pace: f.pace, route: f.route } satisfies Person })),
    [count],
  );
  return (
    <>
      {people.map((f, i) => (
        <Neighbour key={i} id={'villager_' + i} look={f.look} person={f.person} runtimeRef={rt} shadow={shadow} height={f.height} floor={0.105} />
      ))}
    </>
  );
}

import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { rbox, hoop, orb } from '../../denbora/scene/Kit';
import { centre, hall, roomCount, type GelaId } from '../plan';
import { Draw, stuff, useParts } from './build';
import { placeIn, rooms } from './rooms';

/** Higher than the camera, so that the next room is only seen through the door. */
const high = 6;
const { w: W, d: D, door, span } = hall;
/** Walls, floor and furniture of one room, drawn around its middle. */
export const Room = memo(function Room({ id, i, open, here }: { id: GelaId; i: number; open: boolean; here: boolean }) {
  const look = rooms[id][i],
    way = i + 1 < roomCount,
    c = centre(i);
  const g = useMemo(() => {
    const wall = new T.Shape().moveTo(-W, 0).lineTo(W, 0).lineTo(W, high).lineTo(-W, high).lineTo(-W, 0);
    if (way) wall.holes.push(new T.Path().moveTo(door - span, 0).lineTo(door + span, 0).lineTo(door + span, 2.1).absarc(door, 2.1, span, 0, Math.PI, false).lineTo(door - span, 0));
    return {
      north: new T.ShapeGeometry(wall, 20),
      side: new T.PlaneGeometry(D * 2, high).translate(0, high / 2, 0),
      floor: new T.PlaneGeometry(W * 2, D * 2).rotateX(-Math.PI / 2),
      // Towards the camera the floor goes on, so that a tall screen has no gap below.
      apron: new T.PlaneGeometry(W * 2, 9).rotateX(-Math.PI / 2).translate(0, -0.004, D + 4.5),
    };
  }, [way]);
  useEffect(() => () => Object.values(g).forEach((x) => x.dispose()), [g]);
  const made = useParts(
    (p) => {
      const t = look.trim,
        left = way ? door - span - 0.12 : W;
      p.add(t, rbox(left + W, 0.18, 0.07, 0.01), [(left - W) / 2, 0.09, -D + 0.03]);
      if (way) p.add(t, rbox(W - door - span - 0.12, 0.18, 0.07, 0.01), [(W + door + span + 0.12) / 2, 0.09, -D + 0.03]);
      p.add(t, rbox(W * 2, 0.22, 0.16, 0.03), [0, high - 0.06, -D + 0.07]);
      for (const s of [-1, 1]) p.add(t, rbox(0.07, 0.18, D * 2, 0.01), [s * (W - 0.03), 0.09, 0]).add(t, rbox(0.16, 0.22, D * 2, 0.03), [s * (W - 0.07), high - 0.06, 0]);
      if (way) {
        for (const s of [-1, 1]) p.add(t, rbox(0.24, 2.2, 0.5, 0.04), [door + s * (span + 0.06), 1.1, -D]);
        p.add(t, hoop(span + 0.06, 0.13, Math.PI), [door, 2.1, -D + 0.04]).add(t, rbox(0.34, 0.4, 0.34, 0.04), [door, 2.1 + span + 0.06, -D + 0.06]);
        p.add('rock:#a59c8c', rbox(span * 2 + 0.3, 0.06, 1.3, 0.02), [door, 0.005, -D - 0.3]);
      }
      look.build(placeIn(p, W, D));
    },
    [look],
  );
  const leaf = useRef<T.Group>(null);
  const wood = useParts((p) => {
    const s = new T.Shape().moveTo(0, 0).lineTo(span * 2, 0).lineTo(span * 2, 2.1).absarc(span, 2.1, span, 0, Math.PI, false).lineTo(0, 0);
    p.add('wood:#8a5226', new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false, curveSegments: 18 }), [0, 0, 0]);
    for (const y of [0.5, 1.9]) p.add('metal:#4a4540', rbox(span * 1.9, 0.12, 0.03, 0.01), [span * 0.96, y, 0.115]);
    for (let k = 1; k < 5; k++) p.add('wood:#6a3c1a', rbox(0.025, 2.5, 0.012, 0.004), [(span * 2 * k) / 5, 1.3, 0.105]);
    p.add('metal:#d9b25a', orb(0.07), [span * 1.8, 1.2, 0.2]).add('metal:#d9b25a', hoop(0.1, 0.022), [span * 1.8, 1.12, 0.17]);
  }, []);
  const turn = useRef(open ? 1 : 0);
  useFrame((_, dt) => {
    if (!leaf.current) return;
    turn.current = T.MathUtils.damp(turn.current, open ? 1 : 0, 3.2, Math.min(dt, 0.05));
    leaf.current.rotation.y = turn.current * 1.95;
  });
  return (
    <group position={[c.x, 0, c.z]}>
      <mesh geometry={g.floor} material={stuff(look.floor)} receiveShadow />
      {here && <mesh geometry={g.apron} material={stuff(look.floor)} />}
      <mesh geometry={g.north} material={stuff(look.wall)} position-z={-D} receiveShadow />
      <mesh geometry={g.side} material={stuff(look.wall)} position-x={-W} rotation-y={Math.PI / 2} receiveShadow />
      <mesh geometry={g.side} material={stuff(look.wall)} position-x={W} rotation-y={-Math.PI / 2} receiveShadow />
      <Draw of={made} />
      {way && (
        <>
          <group ref={leaf} position={[door - span, 0, -D + 0.02]} rotation-y={open ? 1.95 : 0}>
            <Draw of={wood} />
          </group>
          <mesh position={[door, 3.62, -D + 0.3]} material={stuff(open ? 'glow:#7dff9a' : 'glow:#ff7a5a')}>
            <sphereGeometry args={[0.12, 16, 12]} />
          </mesh>
          <mesh position={[door - span, 1.6, -D - hall.gap / 2]} rotation-y={Math.PI / 2} material={stuff(look.wall)}>
            <planeGeometry args={[hall.gap, 3.2]} />
          </mesh>
          <mesh position={[door + span, 1.6, -D - hall.gap / 2]} rotation-y={-Math.PI / 2} material={stuff(look.wall)}>
            <planeGeometry args={[hall.gap, 3.2]} />
          </mesh>
        </>
      )}
    </group>
  );
});

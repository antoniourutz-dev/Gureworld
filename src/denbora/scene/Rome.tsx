import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { Label } from '../../grand/Kit';
import type { Look } from '../../world/HeroBody';
import { translator } from '../../valley/puzzles';
import { romanOf } from '../trials2';
import { Actor, Crowd } from './Folk';
import { Built, cyl, ease, glow, hoop, mat, once, orb, Parts, PI, ran, rbox, Sheet, slow, stool, table, turned, write, type MachineProps, type P3, type Palette } from './Kit';

/** The arena on a day of rehearsal, with the stands around it. */
const pal = once(
  (): Palette => ({
    sand: mat('plain', '#dcbd84'),
    marble: mat('gloss', '#efe7d8'),
    stone: mat('tiles', '#d9c6a2'),
    brick: mat('brick', '#b5764f'),
    wood: mat('wood', '#9a683c'),
    dark: mat('wood', '#5a3a22'),
    planks: mat('planks', '#a87d4e'),
    iron: mat('metal', '#4b4f54', { rough: 0.5 }),
    bronze: mat('metal', '#c98f47'),
    rope: mat('cloth', '#c9ab78'),
    awning: mat('cloth', '#f3e6c8', { both: true, glow: '#6a5838', power: 0.35 }),
    red: mat('cloth', '#b03a2c', { both: true }),
    plume: mat('cloth', '#c9382a'),
    leather: mat('wood', '#7a4a2a'),
    clay: mat('plain', '#c9774a'),
    grain: mat('plain', '#d9b36a'),
    bean: mat('plain', '#8a4a2e'),
    leaf: mat('plain', '#4f8a3a', { both: true }),
    lion: mat('plain', '#d9a04a'),
    mane: mat('plain', '#8a4f24'),
    black: mat('plain', '#16120f'),
    gold: mat('metal', '#e2b04a'),
  }),
);
const A = 25,
  B = 20,
  cz = 7;
/** A ring of stone around the arena: a profile of distance and height, swept round an ellipse. */
function ring(profile: readonly (readonly [number, number])[], from = 0, to = PI * 2, n = 112) {
  const p: number[] = [],
    idx: number[] = [],
    m = profile.length;
  for (let i = 0; i <= n; i++) {
    const a = from + ((to - from) * i) / n;
    for (const [r, y] of profile) p.push(Math.sin(a) * (A + r), y, cz - Math.cos(a) * (B + r));
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  // Steps keep their edges
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
}
const rows = 11,
  seatOf = (row: number) => [1.3 + row * 0.95 + (row > 4 ? 1.5 : 0), 3.1 + row * 0.62 + (row > 4 ? 1.5 : 0)] as const;
const cavea = once(() => {
  const p = new Parts<string>();
  p.add('marble', ring([[0, 0], [0, 2.9], [0.35, 2.9], [0.35, 2.55], [1.1, 2.55]]));
  const steps: [number, number][] = [[1.1, 2.55]];
  for (let i = 0; i < rows; i++) { const [r, y] = seatOf(i); steps.push([r - 0.45, steps[steps.length - 1][1]], [r - 0.45, y], [r + 0.5, y]); }
  p.add('stone', ring(steps));
  const [r, y] = seatOf(rows - 1);
  p.add('brick', ring([[r + 0.5, y], [r + 0.5, y + 5.2], [r + 1.8, y + 5.2]])).add('marble', ring([[r + 0.42, y + 3.9], [r + 0.2, y + 4.05], [r + 0.2, y + 4.4], [r + 0.45, y + 4.5]])).add('marble', ring([[r + 0.45, y + 5.1], [r + 0.15, y + 5.25], [r + 0.15, y + 5.6], [r + 1.9, y + 5.6]]));
  // Arches of the top gallery, seen as niches, with their columns
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * PI * 2,
      x = Math.sin(a) * (A + r + 0.44),
      z = cz - Math.cos(a) * (B + r + 0.44),
      t = Math.atan2(Math.sin(a) * B, -Math.cos(a) * A) + PI,
      s = new T.Shape();
    s.moveTo(-0.75, 0).lineTo(0.75, 0).lineTo(0.75, 2.1).absarc(0, 2.1, 0.75, 0, PI, false).lineTo(-0.75, 0);
    p.add('black', new T.ShapeGeometry(s, 8), [x, y + 0.5, z], [0, t, 0]);
    const b = a + PI / 56;
    p.add('marble', cyl(0.24, 3.7, 0.2, 10), [Math.sin(b) * (A + r + 0.2), y + 1.95, cz - Math.cos(b) * (B + r + 0.2)]);
  }
  // Gates of the podium
  for (const a of [-0.62, 0.62, PI]) {
    const x = Math.sin(a) * (A - 0.04),
      z = cz - Math.cos(a) * (B - 0.04),
      t = Math.atan2(Math.sin(a) * B, -Math.cos(a) * A) + PI,
      s = new T.Shape();
    s.moveTo(-1.1, 0).lineTo(1.1, 0).lineTo(1.1, 1.3).absarc(0, 1.3, 1.1, 0, PI, false).lineTo(-1.1, 0);
    p.add('black', new T.ShapeGeometry(s, 12), [x, 0, z], [0, t, 0]);
    for (let i = -4; i <= 4; i++) p.add('iron', cyl(0.03, 2.2), [x + Math.cos(t) * i * 0.24, 1.1, z - Math.sin(t) * i * 0.24]);
  }
  // Masts of the awning
  for (let i = 0; i < 56; i++) { const a = ((i + 0.5) / 56) * PI * 2, q = r + 1.3; p.bar('dark', [Math.sin(a) * (A + q), y + 5.4, cz - Math.cos(a) * (B + q)], [Math.sin(a) * (A + q), y + 9.4, cz - Math.cos(a) * (B + q)], 0.09, 0.06, 6).bar('rope', [Math.sin(a) * (A + q), y + 9.3, cz - Math.cos(a) * (B + q)], [Math.sin(a) * (A - 2), y + 7.2, cz - Math.cos(a) * (B - 2)], 0.025, 0.025, 4); }
  return p.done();
});
/** The awning, in strips that let the light through between them. */
const velarium = once(() => {
  const p = new Parts<string>(),
    [r, y] = seatOf(rows - 1);
  for (let i = 0; i < 56; i++) {
    const a = ((i + 0.56) / 56) * PI * 2,
      b = ((i + 1.44) / 56) * PI * 2;
    p.add(i % 4 === 0 ? 'red' : 'awning', ring([[-1.6, y + 7.2], [3, y + 7.35], [7, y + 7.9], [r + 1.1, y + 9.1]], a, b, 2));
  }
  return p.done();
});
/** Where the trapdoor at the back opens. */
const PX = 3.1;
const ground = once(() => {
  const p = new Parts<string>();
  const s = new T.Shape();
  s.absellipse(0, -cz, A + 0.1, B + 0.1, 0, PI * 2, false);
  const hole = new T.Path();
  hole.moveTo(PX - 1.1, 6.6).lineTo(PX + 1.1, 6.6).lineTo(PX + 1.1, 8.4).lineTo(PX - 1.1, 8.4).closePath();
  s.holes.push(hole);
  p.add('sand', new T.ShapeGeometry(s, 64).rotateX(-PI / 2));
  // The trapdoor further back, with its two leaves open
  for (const q of [-1, 1]) p.add('planks', rbox(1.1, 0.08, 1.8, 0.02), [PX + q * 1.5, 0.42, -7.5], [0, 0, q * 0.9]);
  p.add('black', rbox(2.3, 2.6, 0.05, 0.01), [PX, -1.35, -8.45]).add('black', rbox(0.05, 2.6, 1.9, 0.01), [PX - 1.15, -1.35, -7.5]).add('black', rbox(0.05, 2.6, 1.9, 0.01), [PX + 1.15, -1.35, -7.5]);
  for (const x of [PX - 1.14, PX + 1.14]) p.add('dark', rbox(0.1, 0.12, 1.95, 0.02), [x, 0.04, -7.5]);
  for (const z of [-8.42, -6.58]) p.add('dark', rbox(2.4, 0.12, 0.1, 0.02), [PX, 0.04, z]);
  // Racks of wooden weapons, a barrel of water, a bench
  p.add('dark', rbox(0.1, 1.3, 0.1, 0.02), [-7.4, 0.65, -2.4]).add('dark', rbox(0.1, 1.3, 0.1, 0.02), [-7.4, 0.65, -0.6]).add('dark', rbox(0.12, 0.1, 2.0, 0.02), [-7.4, 1.25, -1.5]);
  for (let i = 0; i < 6; i++) p.add('wood', rbox(0.04, 0.85, 0.09, 0.02), [-7.3, 0.85, -2.2 + i * 0.28], [0, 0, 0.08]).add('leather', rbox(0.05, 0.07, 0.2, 0.02), [-7.27, 0.5, -2.2 + i * 0.28]);
  for (const z of [-0.2, 0.55]) p.add('red', rbox(0.1, 1.05, 0.62, 0.05), [-7.5, 0.55, z], [0, 0, 0.12]).add('bronze', orb(0.1), [-7.42, 0.56, z], [0, 0, 0], [0.7, 1, 1]);
  table(p, 'wood', [6.8, 0.9], 0.9, 1.1, 0.5);
  stool(p, 'wood', 6.6, 2.2, 0.42);
  p.add('clay', turned([[0, 0], [0.1, 0], [0.24, 0.3], [0.26, 0.55], [0.12, 0.8], [0.1, 0.95], [0.14, 1.0], [0.1, 0.99], [0, 0.9]], 24), [7.25, 0, 2.9]).add('clay', turned([[0, 0], [0.1, 0], [0.22, 0.28], [0.24, 0.5], [0.11, 0.72], [0.09, 0.86], [0.13, 0.9], [0, 0.85]], 24), [7.3, 0, 3.55]);
  return p.done();
});
const tree = once(() => {
  const p = new Parts<string>();
  p.add('dark', rbox(2.1, 0.12, 1.7, 0.03), [0, 0, 0]).add('clay', turned([[0.3, 0], [0.45, 0.5], [0.48, 0.55], [0.4, 0.55], [0.35, 0.5]], 22), [0, 0.06, 0]).tube('mane', [[0, 0.5, 0], [0.05, 1.3, 0], [-0.02, 2.2, 0.03], [0.05, 3.1, 0]], 0.12, 10, 6);
  for (let i = 0; i < 12; i++) {
    const a = i * 0.524,
      up = i % 2 ? 0.45 : 0.1,
      q = (k: number, h: number): P3 => [0.05 + Math.cos(a) * k, 3.1 + h, Math.sin(a) * k];
    const g = new T.BufferGeometry(),
      v: number[] = [],
      list = [q(0, 0), q(0.5, 0.3 + up), q(1.05, 0.28 + up), q(1.5, -0.25 + up)],
      w = [0.05, 0.19, 0.16, 0.01];
    for (let k = 0; k < 3; k++) { const c = list[k], d = list[k + 1], sx = -Math.sin(a), sz = Math.cos(a), pts = [[c, -w[k]], [c, w[k]], [d, -w[k + 1]], [d, w[k + 1]]].map(([o, e]) => [(o as P3)[0] + sx * (e as number), (o as P3)[1] - Math.abs(e as number) * 0.5, (o as P3)[2] + sz * (e as number)]); v.push(...pts[0], ...pts[2], ...pts[1], ...pts[1], ...pts[2], ...pts[3]); }
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    p.add('leaf', g);
  }
  return p.done();
});
const net: Look = { gender: 'chico', hairStyle: 'short', hairColor: '#2a1c14', jacketColor: '#3f6f9a', scarfColor: '#d9a441', cut: 'dress', skinColor: '#b77f58', legs: 'skin', sole: 'skin', trim: '#8a5430', cord: '#b98a4e', headScale: 1.1 },
  chaser: Look = { gender: 'chico', hairStyle: 'short', hairColor: '#4a3020', jacketColor: '#a8382a', scarfColor: '#d9a441', cut: 'dress', skinColor: '#d9a37c', legs: 'skin', sole: 'skin', trim: '#8a5430', cord: '#b98a4e', headScale: 1.1 },
  judge: Look = { gender: 'chico', hairStyle: 'short', hairColor: '#8f8a84', jacketColor: '#f2ead8', scarfColor: '#8a2f2a', cut: 'gown', beard: true, skinColor: '#d9a882', legs: 'skin', sole: 'skin', trim: '#8a5430', cord: '#b98a4e', headScale: 1.14 };
const trident = once(() => { const p = new Parts<string>().bar('wood', [0, -0.75, 0], [0, 0.95, 0], 0.022); for (const x of [-0.1, 0, 0.1]) p.bar('wood', [x, 1.0, 0], [x, 1.3, 0], 0.016, 0.008); return p.add('wood', rbox(0.24, 0.05, 0.04, 0.01), [0, 0.98, 0]).done(); });
const mesh = once(() => { const p = new Parts<string>(); for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; p.tube('rope', [[0, 0, 0], [Math.cos(a) * 0.2, -0.35, Math.sin(a) * 0.14], [Math.cos(a) * 0.3, -0.85, Math.sin(a) * 0.2]], 0.009, 4, 4); } for (const [r, y] of [[0.14, -0.22], [0.22, -0.42], [0.27, -0.62], [0.3, -0.85]]) p.add('rope', hoop(r, 0.01), [0, y, 0], [PI / 2, 0, 0], [1, 0.68, 1]); return p.done(); });
const blade = once(() => new Parts<string>().add('wood', rbox(0.05, 0.62, 0.02, 0.01), [0, 0.38, 0]).add('dark', rbox(0.17, 0.04, 0.05, 0.01), [0, 0.06, 0]).add('leather', cyl(0.02, 0.14), [0, -0.02, 0]).done());
const shield = once(() => { const g = new T.CylinderGeometry(0.55, 0.55, 1.05, 18, 1, true, -0.62, 1.24); return new Parts<string>().add('red', g, [0, 0, -0.48]).add('gold', rbox(0.1, 0.1, 0.06, 0.03), [0, 0, 0.09]).add('gold', rbox(0.02, 0.8, 0.02, 0.005), [0, 0, 0.075]).add('gold', rbox(0.56, 0.03, 0.02, 0.005), [0, 0, 0.05]).done(); });
const rod = once(() => new Parts<string>().bar('wood', [0, -0.5, 0], [0, 0.9, 0], 0.018).done());
const helm = once(() => {
  const p = new Parts<string>();
  p.add('bronze', new T.SphereGeometry(0.24, 26, 16, 0, PI * 2, 0, PI * 0.56), [0, 0, 0], [0, 0, 0], [0.96, 1.1, 1.08]).add('bronze', new T.CylinderGeometry(0.27, 0.23, 0.05, 28, 1, true), [0, -0.05, 0]).add('bronze', rbox(0.03, 0.14, 0.4, 0.014), [0, 0.28, 0]);
  const m = new T.SphereGeometry(0.235, 22, 14, PI * 0.08, PI * 0.84, PI * 0.5, PI * 0.34);
  return p.add('bronze', m, [0, 0, 0], [0, 0, 0], [0.96, 1.1, 1.08]).add('black', orb(0.032), [-0.075, -0.03, 0.235], [0, 0, 0], [1, 1, 0.4]).add('black', orb(0.032), [0.075, -0.03, 0.235], [0, 0, 0], [1, 1, 0.4]).done();
});
export function Room({ low }: { low: boolean }) {
  const lift = useRef<T.Group>(null),
    cloth = useRef<T.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime,
      k = (t * 0.09) % 1;
    // Up by magic, a pause for the applause, and down again
    lift.current!.position.y = -3.9 + 3.95 * (k < 0.5 ? ease(k / 0.16) : 1 - ease((k - 0.5) / 0.16));
    cloth.current!.position.y = Math.sin(t * 0.7) * 0.06;
  });
  const seats = useMemo(() => (k: number) => {
    const q = Math.abs(Math.sin(k * 7919.3)),
      row = Math.floor(q * rows),
      a = (k * 977.13) % (PI * 2),
      [r, y] = seatOf(row);
    // Stairs between the blocks stay free
    if (Math.abs(((a / (PI * 2)) * 14) % 1 - 0.5) > 0.45) return null;
    return [Math.sin(a) * (A + r), y, cz - Math.cos(a) * (B + r), Math.atan2(-Math.sin(a) * B, Math.cos(a) * A)] as const;
  }, []);
  return (
    <>
      <Built of={ground()} p={pal()} />
      <Built of={cavea()} p={pal()} />
      <group ref={cloth}><Built of={velarium()} p={pal()} still /></group>
      <Crowd seats={seats} low={low} />
      <group ref={lift} position={[PX, -3.9, -7.5]}><Built of={tree()} p={pal()} /></group>
      {/* Two fighters rehearse with wooden weapons, and a referee keeps them apart */}
      <Actor look={net} at={[-3.1, -7.3]} yaw={PI / 2} seed={2} play={(t) => { const s = Math.sin(t * 1.3), j = Math.max(0, Math.sin(t * 2.6)) ** 3; return { z: s * 0.28, x: Math.sin(t * 0.6) * 0.16, R: [-0.24, 1.08 + j * 0.06, 0.34 + j * 0.34, 1.35, 0, 0], L: [0.3, 1.22 + Math.sin(t * 1.9) * 0.1, 0.24, 0, 0, Math.sin(t * 1.9) * 0.4], more: { bend: 0.14 + j * 0.08 } }; }} right={<Built of={trident()} p={pal()} />} left={<Built of={mesh()} p={pal()} />} />
      <Actor look={chaser} at={[-1.2, -7.3]} yaw={-PI / 2} seed={5} play={(t) => { const s = Math.sin(t * 1.3 + 0.5), j = Math.max(0, Math.sin(t * 2.6 + 2.2)) ** 3; return { z: -s * 0.25, x: Math.sin(t * 0.6) * 0.16, R: [-0.26, 1.2 + j * 0.12, 0.3 + j * 0.3, 0.9 + j * 0.5, 0, 0], L: [0.2, 1.05, 0.4, 0, 0.1, 0], more: { bend: 0.16 } }; }} right={<Built of={blade()} p={pal()} />} left={<Built of={shield()} p={pal()} />} />
      <Actor look={judge} at={[-2.1, -8.9]} yaw={0} seed={9} play={(t) => ({ x: Math.sin(t * 0.5) * 0.25, R: [-0.3, 1.15, 0.28, 0.5 + Math.sin(t * 1.1) * 0.2, 0, 0.35] })} right={<Built of={rod()} p={pal()} />} />
    </>
  );
}
export const things: Record<string, () => React.ReactNode> = {
  kaskoa: () => <group position-y={-0.02}><Built of={stump()} p={pal()} /><group position-y={0.16}><Built of={helm()} p={pal()} /></group></group>,
  zurezpata: () => <group rotation={[PI / 2 - 0.05, 0, 0.7]} position={[0.2, -0.24, -0.2]} scale={1.15}><Built of={blade()} p={pal()} /></group>,
  garagarra: () => <group position-y={-0.1}><Built of={bowl()} p={pal()} /></group>,
  bela_erraldoia: () => <group position-y={-0.33}><Built of={coil()} p={pal()} /></group>,
};
const stump = once(() => new Parts<string>().add('wood', cyl(0.27, 0.5, 0.25, 20), [0, -0.28, 0]).done()),
  bowl = once(() => { const p = new Parts<string>().add('clay', turned([[0, 0], [0.08, 0], [0.19, 0.1], [0.2, 0.13], [0.175, 0.12], [0.07, 0.03], [0, 0.03]], 26)); for (let i = 0; i < 60; i++) p.add(i % 4 ? 'grain' : 'bean', orb(i % 4 ? 0.014 : 0.022), [Math.cos(i * 2.4) * 0.02 * Math.sqrt(i), 0.11 + (i % 3) * 0.008, Math.sin(i * 2.4) * 0.02 * Math.sqrt(i)], [i, i, 0], [1.4, 0.8, 0.8]); return p.done(); }),
  coil = once(() => { const p = new Parts<string>(); for (let i = 0; i < 7; i++) p.add('rope', hoop(0.36 - (i % 2) * 0.05, 0.05), [0, 0.05 + i * 0.075, 0], [PI / 2, 0, 0]); return p.add('dark', rbox(0.16, 0.24, 0.12, 0.05), [0.42, 0.14, 0.1]).add('iron', hoop(0.06, 0.018), [0.42, 0.3, 0.1]).done(); });

// ---------------------------------------------------------------- the lift, as Aurelia's scale model
const frame = once(() => {
  const p = new Parts<string>();
  table(p, 'dark', [0, 0], 2.75, 1.35, 0.55);
  for (const x of [-1.25, 1.25]) for (const z of [-0.5, 0.45]) p.add('wood', rbox(0.09, 1.72, 0.09, 0.015), [x, 1.41, z]);
  p.add('planks', rbox(2.6, 0.05, 1.05, 0.01), [0, 0.58, 0]).add('brick', rbox(2.6, 1.3, 0.05, 0.01), [0, 1.25, -0.52]).add('dark', rbox(2.6, 0.09, 0.09, 0.02), [0, 2.3, -0.5]);
  // Arena floor with the opening for the platform
  p.add('planks', rbox(1.56, 0.07, 1.05, 0.01), [0.52, 1.9, 0]).add('planks', rbox(0.16, 0.07, 1.05, 0.01), [-1.22, 1.9, 0]).add('sand', rbox(1.56, 0.03, 1.05, 0.01), [0.52, 1.95, 0]).add('sand', rbox(0.16, 0.03, 1.05, 0.01), [-1.22, 1.95, 0]);
  for (const x of [-1.14, -0.27]) p.add('dark', rbox(0.05, 1.32, 0.05, 0.01), [x, 1.25, -0.42]).add('dark', rbox(0.05, 1.32, 0.05, 0.01), [x, 1.25, 0.42]);
  // Pulleys under the floor
  for (const x of [-0.7, 0.55]) p.add('bronze', cyl(0.07, 0.05), [x, 1.8, -0.4], [PI / 2, 0, 0]);
  return p.bar('rope', [-0.7, 1.87, -0.4], [0.55, 1.87, -0.4], 0.012).bar('rope', [0.62, 1.8, -0.4], [0.62, 1.1, -0.12], 0.012).done();
});
const drum = once(() => new Parts<string>().add('wood', turned([[0.17, 0], [0.17, 0.04], [0.11, 0.07], [0.11, 0.36], [0.17, 0.4], [0.17, 0.44], [0.05, 0.46], [0.05, 0.62], [0, 0.62]], 22)).add('rope', cyl(0.125, 0.14), [0, 0.28, 0]).done()),
  peg = once(() => new Parts<string>().add('red', turned([[0, 0], [0.055, 0], [0.05, 0.08], [0.03, 0.18], [0, 0.2]], 14)).add('sand', orb(0.042), [0, 0.225, 0]).done()),
  cage = once(() => {
    const p = new Parts<string>().add('planks', rbox(0.82, 0.05, 0.76, 0.01), [0, 0, 0]);
    // A lion who would rather be asleep
    p.add('lion', new T.CapsuleGeometry(0.11, 0.24, 6, 14), [0.03, 0.19, 0], [0, 0, PI / 2]).add('mane', orb(0.15), [-0.2, 0.27, 0]).add('lion', orb(0.1), [-0.27, 0.28, 0]).add('lion', orb(0.05), [-0.35, 0.255, 0], [0, 0, 0], [1, 0.8, 1.2]).add('black', orb(0.018), [-0.395, 0.27, 0]);
    for (const z of [-0.045, 0.045]) p.add('black', orb(0.011), [-0.345, 0.31, z]).add('mane', orb(0.03), [-0.2, 0.41, z * 2]);
    for (const x of [-0.12, 0.17]) for (const z of [-0.07, 0.07]) p.add('lion', rbox(0.05, 0.16, 0.05, 0.02), [x, 0.1, z]);
    return p.tube('lion', [[0.25, 0.22, 0], [0.36, 0.27, 0], [0.38, 0.4, 0.03]], 0.014, 6, 5).add('mane', orb(0.032), [0.385, 0.42, 0.03]).done();
  });
function Lift({ open, task, v, lang }: MachineProps) {
  const t = translator(lang),
    d = task?.data,
    crew = d ? (d.crew ?? v[0]) : 4,
    bar = d?.bar ? v[0] : 3,
    force = d ? (d.bar ? 120 * v[0] : v[0] * d.each) : 999,
    enough = !d || force >= d.load,
    full = d?.high ? Math.min(1.16, (v[1] * d.rope) / d.high) : 1,
    plat = useRef<T.Group>(null),
    axle = useRef<T.Group>(null),
    line = useRef<T.Mesh>(null);
  useFrame(({ clock }) => {
    const s = ran(open),
      idle = (Math.sin(clock.elapsedTime * 0.5) + 1) / 2,
      k = d ? (s < 0 ? 0 : enough ? ease(s / 2.8) * full : Math.max(0, Math.sin(s * 9)) * 0.02 * Math.max(0, 1 - s / 2)) : idle;
    plat.current!.position.y = 0.63 + k * 1.32;
    axle.current!.rotation.y = d && s >= 0 && !enough ? Math.sin(s * 12) * 0.03 : -k * (d?.turns ?? 4) * PI * 0.9;
    const top = 1.8,
      low = plat.current!.position.y + 0.02;
    line.current!.visible = top > low;
    line.current!.position.y = (top + low) / 2;
    line.current!.scale.y = Math.max(0.01, top - low);
  });
  const long = 0.14 + bar * 0.062;
  return (
    <>
      <Built of={frame()} p={pal()} />
      <group ref={plat} position={[-0.7, 0.63, 0]}><Built of={cage()} p={pal()} /></group>
      <mesh ref={line} position={[-0.77, 1.2, -0.4]} material={pal().rope}><cylinderGeometry args={[0.012, 0.012, 1, 6]} /></mesh>
      <group ref={axle} position={[0.55, 0.6, 0]}>
        <Built of={drum()} p={pal()} />
        {Array.from({ length: Math.max(1, Math.min(8, crew)) }, (_, i) => (
          <group key={i} rotation-y={(i / Math.max(1, Math.min(8, crew))) * PI * 2}>
            <mesh material={pal().dark} position={[long / 2, 0.16, 0]} rotation-z={PI / 2}><cylinderGeometry args={[0.014, 0.014, long, 8]} /></mesh>
            <group position={[long, 0, 0.05]}><Built of={peg()} p={pal()} /></group>
          </group>
        ))}
      </group>
      {open && d && <Label text={`${d.load} kg`} size={0.24} position={[-0.72, 2.45, 0.3]} bg="#8a2f22" />}
      {open && d && <Label text={`${force} kg`} size={0.24} position={[0.75, 1.62, 0.5]} bg={enough ? '#1f8a4c' : '#5a4632'} />}
      {open && d?.high && <Label text={`${String(d.high).replace('.', lang === 'en' ? '.' : ',')} m`} size={0.17} position={[-1.5, 1.5, 0.3]} bg="#17324b" />}
      {!open && <Label text={t('maqueta', 'maketa', 'scale model')} size={0.16} position={[0, 0.3, 0.75]} bg="#5a3a22" />}
    </>
  );
}

// ---------------------------------------------------------------- the arch
const inner = 0.98,
  outer = 1.42,
  base = 0.82;
const wedge = (a: number) => {
  const s = new T.Shape(),
    h = (a * PI) / 360 - 0.006;
  s.moveTo(Math.sin(-h) * inner, Math.cos(h) * inner).lineTo(Math.sin(-h) * outer, Math.cos(h) * outer).lineTo(Math.sin(h) * outer, Math.cos(h) * outer).lineTo(Math.sin(h) * inner, Math.cos(h) * inner).closePath();
  return new T.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1, curveSegments: 4 }).translate(0, 0, -0.25);
};
function Arch({ open, task, v }: MachineProps) {
  const d = task?.data,
    arc = d?.arc ?? 180,
    a = d ? (d.a ?? v[0]) : 20,
    n = d ? (d.n ?? v[0]) : 9,
    good = task ? task.ok(v) || (!!d!.mark && n * a === arc) : true,
    g = useMemo(() => wedge(a), [a]),
    stones = useRef<(T.Mesh | null)[]>([]),
    mould = useRef<T.Group>(null),
    from = -arc / 2,
    half = (arc * PI) / 360;
  useFrame((_, raw) => {
    const s = ran(open),
      dt = Math.min(raw, 0.05);
    mould.current!.position.y = slow(mould.current!.position.y, s >= 0 ? -1.15 : 0, 4, dt);
    stones.current.forEach((m, i) => {
      if (!m) return;
      const at = ((from + (i + 0.5) * a) * PI) / 180,
        over = (i + 1) * a > arc + 0.01;
      // Without support and with a gap, they fall one after another
      const fall = (s >= 0 && !good ? Math.max(0, s - 0.55 - Math.abs(i - n / 2) * 0.05) : 0) + (over ? 0 : 0);
      const drop = Math.min(fall * fall * 4.9, base + Math.cos(at) * 1.15 - 0.16);
      m.position.set(Math.sign(Math.sin(at) || 1) * Math.min(0.5, fall * 0.35), base - Math.max(0, drop), 0.02 * Math.sin(i * 9) * Math.min(1, fall * 3) * 8);
      m.rotation.z = -at + (fall > 0 ? Math.sin(i * 5) * Math.min(1, fall) * 0.9 : 0);
    });
  });
  const mould3 = useMemo(() => {
    const s = new T.Shape();
    s.moveTo(-Math.sin(half) * (inner - 0.03), Math.cos(half) * (inner - 0.03)).absarc(0, 0, inner - 0.03, PI / 2 + half, PI / 2 - half, true).closePath();
    return new T.ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: false, curveSegments: 26 }).translate(0, 0, -0.18);
  }, [half]);
  const px = Math.sin(half) * (inner + outer) * 0.5,
    py = base + Math.cos(half) * (inner + outer) * 0.5;
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * px, 0, 0]}>
          <mesh material={pal().stone} position-y={(py - 0.06) / 2} castShadow receiveShadow><boxGeometry args={[0.56, py - 0.06, 0.62]} /></mesh>
          <mesh material={pal().marble} position-y={py - 0.05} castShadow><boxGeometry args={[0.66, 0.11, 0.7]} /></mesh>
        </group>
      ))}
      <group ref={mould}>
        <mesh geometry={mould3} material={pal().wood} position-y={base} castShadow />
        {[-0.45, 0.45].map((x) => <mesh key={x} material={pal().dark} position={[x, (base + Math.cos(half) * inner) / 2, 0]}><boxGeometry args={[0.1, base + Math.cos(half) * inner, 0.2]} /></mesh>)}
      </group>
      {Array.from({ length: Math.min(22, n) }, (_, i) => {
        const over = (i + 1) * a > arc + 0.01;
        return <mesh key={i} ref={(m) => void (stones.current[i] = m)} geometry={g} material={d?.mark && i + 1 === v[1] ? pal().gold : over ? pal().brick : i % 2 ? pal().marble : pal().stone} position-y={base} rotation-z={(-(from + (i + 0.5) * a) * PI) / 180} castShadow receiveShadow dispose={null} />;
      })}
      {open && task && <Label text={`${n} × ${a}° = ${n * a}°`} size={0.25} position={[0, base + outer + 0.42, 0.2]} bg={n * a === arc ? '#1f8a4c' : '#5a4632'} />}
    </>
  );
}

// ---------------------------------------------------------------- the numbered gates
const facade = once(() => {
  const p = new Parts<string>();
  const w = new T.Shape();
  w.moveTo(-1.45, 0).lineTo(1.45, 0).lineTo(1.45, 3.05).lineTo(-1.45, 3.05).closePath();
  const hole = new T.Path();
  hole.moveTo(-0.62, 0).lineTo(-0.62, 1.55).absarc(0, 1.55, 0.62, PI, 0, true).lineTo(0.62, 0).closePath();
  w.holes.push(hole);
  p.add('stone', new T.ExtrudeGeometry(w, { depth: 0.5, bevelEnabled: false, curveSegments: 20 }), [0, 0, -0.55]);
  for (const x of [-1.05, 1.05]) p.add('marble', cyl(0.18, 2.5, 0.155, 22), [x, 1.35, 0.02]).add('marble', rbox(0.46, 0.14, 0.42, 0.03), [x, 0.07, 0.02]).add('marble', rbox(0.44, 0.12, 0.4, 0.03), [x, 2.66, 0.02]);
  p.add('marble', rbox(3.05, 0.2, 0.62, 0.03), [0, 2.84, -0.24]).add('marble', rbox(3.15, 0.1, 0.72, 0.02), [0, 3.02, -0.22]).add('black', rbox(1.3, 2.2, 0.03, 0.01), [0, 1.1, -0.56]);
  for (let i = 0; i < 9; i++) { const a = PI * (i + 0.5) / 9; p.add('marble', rbox(0.2, 0.24, 0.06, 0.015), [Math.cos(a) * 0.74, 1.55 + Math.sin(a) * 0.74, -0.03], [0, 0, a - PI / 2]); }
  return p.done();
});
const grille = once(() => { const p = new Parts<string>(); for (let i = -4; i <= 4; i++) p.add('iron', cyl(0.022, 2.1), [i * 0.135, 1.05, 0]); for (const y of [0.35, 0.95, 1.55]) p.add('iron', rbox(1.18, 0.04, 0.03, 0.01), [0, y, 0]); return p.done(); });
function Gate76({ open, task, v }: MachineProps) {
  const d = task?.data,
    n = !d ? 52 : d.read ? v[0] : v[0] * 10 + v[1],
    bars = useRef<T.Group>(null),
    right = !!task && task.ok(v);
  useFrame((_, raw) => {
    const g = bars.current!;
    g.position.y = slow(g.position.y, ran(open) >= 0.3 && right ? 1.55 : 0, 3.2, Math.min(raw, 0.05));
    // Part of it goes up inside the wall
    g.scale.y = 1 - (g.position.y / 1.55) * 0.38;
  });
  const text = romanOf(n).replace(/\u200a/g, '') || '·';
  return (
    <>
      <Built of={facade()} p={pal()} />
      <group ref={bars} position-z={-0.3}><Built of={grille()} p={pal()} /></group>
      <Sheet key={text} position={[0, 2.57, 0.0]} w={1.45} h={0.3} px={512} clear deps={[text]} paint={(g, w, h) => { g.clearRect(0, 0, w, h); write(g, text, w / 2, h / 2, text.length > 6 ? 78 : 96, '#9a2418', 'Georgia, "Times New Roman", serif'); }} />
      {open && d && (
        <group position={[-1.0, 1.15, 0.75]} rotation={[-0.1, 0.25, 0.06]}>
          <mesh material={pal().clay} rotation-x={PI / 2} castShadow><cylinderGeometry args={[0.42, 0.42, 0.07, 30]} /></mesh>
          <Sheet key={d.gate} position={[0, 0, 0.038]} w={0.76} h={0.4} px={384} clear paint={(g, w, h) => write(g, d.read ? romanOf(d.gate) : '?', w / 2, h / 2, 100, '#3a1a0e', 'Georgia, "Times New Roman", serif')} />
        </group>
      )}
      {open && n > 0 && <mesh material={glow('#fff0c0', right && ran(open) >= 0 ? 0.35 : 0)} position={[0, 1.05, -0.5]}><planeGeometry args={[1.2, 2.1]} /></mesh>}
    </>
  );
}
export const machines = [Lift, Arch, Gate76];

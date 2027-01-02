// Many people side by side, to compare hairdos and clothes. In development, open /lineup.html:
// `show([{hairStyle:'quiff'}, {cut:'hoodie'}], { y: 1.7, tall: 1, turn: 0.4, wide: 1, cols: 5 })` draws one person for each look.
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as T from 'three';
import { animate } from '../src/figure/rig';
import { sculpted } from '../src/figure/sculpt';
import { heroes } from '../src/systems/heroes';
import type { AvatarCustomization } from '../src/types/world';
import { Lights } from '../src/hero/Fitting';
import { HeroBody, useHeroMats, useHeroRig } from '../src/world/HeroBody';

type View = { y: number; tall: number; turn: number; wide: number; cols: number; far?: boolean; speed?: number; t?: number };
type Worn = Partial<AvatarCustomization> & { who?: string };
function One({ look, v, at }: { look: Worn; v: View; at: [number, number] }) {
  const base = heroes.find((h) => h.id === (look.who ?? 'rubio'))!.avatar,
    avatar = { hat: 'none', backpack: 'classic', hoverboardSkin: 'cyan', ...base, height: 1, ...look } as AvatarCustomization,
    mats = useHeroMats(avatar),
    rig = useHeroRig(),
    n = useRef(0);
  useFrame(() => {
    if (n.current++ < 60) animate(rig, { speed: v.speed ?? 0, grounded: true, vy: 0, turn: 0, land: 0, push: 0, act: 'none', lookY: 0, lookX: 0, vx: 0, vz: v.speed ?? 0, yaw: 0, ride: null }, 0.05, v.t ?? 2);
  });
  return (
    <group position={[at[0], at[1], 0]} rotation-y={v.turn}>
      <HeroBody avatar={avatar} mats={mats} rig={rig} gear={look.backpack !== undefined} />
    </group>
  );
}
function Stage({ list, v }: { list: Worn[]; v: View }) {
  const { camera, size } = useThree();
  const rows = Math.ceil(list.length / v.cols);
  useFrame(() => {
    const c = camera as T.OrthographicCamera,
      w = Math.max(v.cols * v.wide, (rows * v.tall * size.width) / size.height),
      h = (w * size.height) / size.width;
    Object.assign(c, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2, near: 0.1, far: 50, zoom: 1 });
    c.position.set(0, 0.25, v.far ? 20 : 7);
    c.lookAt(0, 0, 0);
    c.updateProjectionMatrix();
    (window as unknown as { frames: number }).frames++;
  });
  return <>{list.map((l, i) => <One key={i + JSON.stringify(l)} look={l} v={v} at={[((i % v.cols) - (v.cols - 1) / 2) * v.wide, ((rows - 1) / 2 - Math.floor(i / v.cols)) * v.tall - v.y]} />)}</>;
}
function Page() {
  const [k, set] = useState<{ list: Worn[]; v: View }>({ list: [{}], v: { y: 1, tall: 2.3, turn: 0.3, wide: 1, cols: 1 } });
  useEffect(() => void Object.assign(window, { frames: 0, sculpted, show: (list: Worn[], v: Partial<View>) => set((o) => ({ list, v: { ...o.v, far: false, speed: 0, ...v } })) }), []);
  return (
    <Canvas dpr={1} orthographic gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <color attach="background" args={['#bfe0ea']} />
      <Lights />
      <Stage key={JSON.stringify(k)} list={k.list} v={k.v} />
    </Canvas>
  );
}
createRoot(document.getElementById('r')!).render(<Page />);

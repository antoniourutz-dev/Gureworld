import { useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame } from '@react-three/fiber';
import * as T from 'three';
import { SurfaceClock } from '../src/world/Finish';
import { day, dusk, Heaven, Lands, Meadow, Puffs, Rocks, Sea, Sun, Woods } from '../src/viaje/scene/Land';
import { Buildings } from '../src/viaje/scene/Towns';
import { groundAt } from '../src/viaje/land';
const w = window as any;
w.view = [70, 366, 40, 14, 0.6];
function Cam({ eye }: any) {
  useFrame(({ camera }) => {
    const [x, z, d, h, a, wide = 60, dy = 1.5] = w.view, y = Math.max(0, groundAt(x, z));
    camera.position.set(x + Math.sin(a) * d, y + h, z + Math.cos(a) * d);
    camera.lookAt(x, y + dy, z);
    Object.assign(eye.current, { x, y, z, wide });
    w.nf = (w.nf ?? 0) + 1;
  }, -5);
  return null;
}
function App() {
  const eye = useRef({ x: 0, y: 0, z: 0, wide: 60 });
  const look = location.hash === '#dusk' ? dusk : day;
  return (
    <Canvas dpr={1} shadows={{ type: T.PCFShadowMap }} camera={{ fov: 50, near: 0.3, far: 4200 }} gl={{ antialias: true, toneMapping: T.NeutralToneMapping, toneMappingExposure: 1.02 }} onCreated={(s) => (w.gl = s.gl)}>
      <fog attach="fog" args={[look.horizon, 260, 2500]} />
      <Cam eye={eye} />
      <SurfaceClock />
      <Heaven look={look} />
      <Sun look={look} eye={eye} low={false} />
      <Lands low={false} />
      <Sea look={look} />
      <Woods eye={eye} low={false} />
      <Rocks />
      <Meadow eye={eye} count={9000} />
      <Buildings />
      <Puffs look={look} />
    </Canvas>
  );
}
createRoot(document.getElementById('r')!).render(<App />);

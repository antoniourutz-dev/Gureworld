// A photo studio for bodies and vehicles. In development, open /studio.html?who=rubio&act=talk or ?ride=bici.
// `show({...})` changes the picture and `still(seconds)` runs the clock by hand, so every photo is repeatable.
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { animate, type Act, type Motion } from '../src/figure/rig';
import { tones } from '../src/figure/Dragon';
import { heroes } from '../src/systems/heroes';
import type { VehicleId } from '../src/systems/vehicles';
import { Flyers } from '../src/world/Flyers';
import { sculpted } from '../src/figure/sculpt';
import { HeroBody, useHeroMats, useHeroRig } from '../src/world/HeroBody';
import { createWorldRuntimeState } from '../src/world/RuntimeBridge';
import { forRider, seatOf } from '../src/world/rides';
import { VehicleModels } from '../src/world/VehicleModels';

interface Set3 {
  who: string;
  act: Act;
  ride: VehicleId | '';
  speed: number;
  steer: number;
  look: [number, number, number];
  from: [number, number, number];
  more: Partial<Motion>;
  t: number;
  gear: boolean;
  go?: number;
  wear?: object;
}
const q = new URLSearchParams(location.search);
const first: Set3 = { who: q.get('who') ?? 'rubio', act: (q.get('act') ?? 'none') as Act, ride: (q.get('ride') ?? '') as VehicleId | '', speed: 0, steer: 0, look: [0, 1.62, 0], from: [0.5, 1.75, 2.4], more: {}, t: 2, gear: true };

function Stage({ k }: { k: Set3 }) {
  const hero = heroes.find((h) => h.id === k.who) ?? heroes[0];
  const avatar = { hat: 'none', backpack: 'classic', height: 1, ...hero.avatar, ...k.wear } as Parameters<typeof useHeroMats>[0] & { jacketColor: string; scarfColor: string; height?: number };
  const mats = useHeroMats(avatar),
    rig = useHeroRig(),
    rt = useRef(createWorldRuntimeState('exterior', 0, 0, 0, 0)),
    lift = useRef<T.Group>(null);
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    const p = new T.PMREMGenerator(gl);
    scene.environment = p.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.5;
  }, [gl, scene]);
  const done = useRef<unknown>(null),
    clock = useRef(0);
  useFrame(() => {
    const r = rt.current;
    r.hoverboardActive = !!k.ride;
    if (k.ride) r.vehicle = k.ride;
    r.playerVel.set(0, 0, k.speed);
    r.steer = k.steer;
    const go = k.go ?? 0.4,
      sit = k.ride && k.ride !== 'patinete' ? seatOf(k.ride, k.steer, go) : null;
    r.ridden = go;
    lift.current!.position.set(0, sit?.up ?? (k.ride ? 0.37 : 0), sit?.back ?? 0);
    lift.current!.rotation.z = sit?.roll ?? 0;
    lift.current!.position.x = -Math.sin(sit?.roll ?? 0) * (sit?.up ?? 0);
    const hold = sit ? forRider(sit, 1, sit.up) : null;
    const step = () => animate(rig, { speed: k.speed, grounded: true, vy: 0, turn: k.steer, land: 0, push: 0, act: k.act, lookY: 0, lookX: 0, vx: 0, vz: k.speed, yaw: 0, ride: k.ride || null, ...hold, ...k.more }, 1 / 30, (clock.current += 1 / 30));
    void sculpted().then(() => (window as unknown as { ready: boolean }).ready = true);
    if (done.current !== k) {
      done.current = k;
      clock.current = 0;
      for (let i = 0; i < k.t * 30; i++) step();
    }
    camera.position.set(...k.from);
    camera.lookAt(...k.look);
    (window as unknown as { frames: number }).frames++;
  });
  return (
    <group>
      <group ref={lift}>
        <HeroBody avatar={avatar} mats={mats} rig={rig} gear={k.gear} />
      </group>
      <VehicleModels rt={rt} color={avatar.jacketColor} trim={avatar.scarfColor} />
      <Flyers rt={rt} color={avatar.jacketColor} trim={avatar.scarfColor} tone={tones.brave} />
    </group>
  );
}
function Page() {
  const [k, set] = useState(first);
  useEffect(() => void Object.assign(window, { frames: 0, show: (o: Partial<Set3>) => ((window as unknown as { frames: number }).frames = 0, (window as unknown as { ready: boolean }).ready = false, set((n) => ({ ...n, ...o }))) }), []);
  return (
    <Canvas shadows dpr={1} camera={{ fov: 28 }} gl={{ antialias: true }}>
      <color attach="background" args={['#a9cbdc']} />
      <hemisphereLight args={['#eaf6ff', '#8fa58a', 0.9]} />
      <directionalLight position={[4, 7, 5]} intensity={2.4} color="#fff1d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} shadow-normalBias={0.02} />
      <directionalLight position={[-5, 3, -3]} intensity={0.7} color="#bfe3ff" />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[14, 48]} />
        <meshStandardMaterial color="#8db082" roughness={1} />
      </mesh>
      <Stage key={k.who} k={k} />
    </Canvas>
  );
}
createRoot(document.getElementById('r')!).render(<Page />);

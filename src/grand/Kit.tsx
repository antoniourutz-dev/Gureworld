import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame, type ThreeElements } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioManager } from '../systems/AudioManager';
import type { AppLanguage } from '../types/world';
import type { WorldRuntimeState } from '../world/RuntimeBridge';
import type { Level } from './progress';
import type { Round } from './store';
import { modelGeometry, type ModelId } from './models';
import { seeded } from './logic/util';
import { stageY } from './stage';

export interface GameProps {
  rt: React.MutableRefObject<WorldRuntimeState>;
  level: Level;
  lang: AppLanguage;
  misses: string[];
  round: Round;
}
/** Shared by every model: colours live in the vertices. */
const painted = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.03 });
const tinted = new Map<string, THREE.MeshStandardMaterial>();
/** Tints a white model. Used for the coloured things to carry. */
function tint(color?: string) {
  if (!color) return painted;
  let m = tinted.get(color);
  if (!m) tinted.set(color, (m = new THREE.MeshStandardMaterial({ vertexColors: true, color, roughness: 0.5, metalness: 0.05 })));
  return m;
}
export function Model({ id, color, ...rest }: { id: ModelId; color?: string } & Omit<ThreeElements['mesh'], 'id' | 'geometry' | 'material'>) {
  return <mesh {...rest} geometry={modelGeometry(id)} material={tint(color)} castShadow receiveShadow dispose={null} />;
}

/** Same look, for a geometry that is only a part of a model. */
export const Piece = ({ geometry }: { geometry: THREE.BufferGeometry }) => <mesh geometry={geometry} material={tint()} castShadow receiveShadow dispose={null} />;

function textTexture(text: string, bg: string, fg: string) {
  const canvas = document.createElement('canvas');
  const probe = canvas.getContext('2d')!;
  const font = '700 74px Fredoka, Nunito, system-ui, sans-serif';
  probe.font = font;
  canvas.width = Math.ceil(probe.measureText(text).width) + 76;
  canvas.height = 124;
  const c = canvas.getContext('2d')!;
  c.font = font;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (bg) {
    c.fillStyle = bg;
    c.beginPath();
    c.roundRect(6, 6, canvas.width - 12, 112, 54);
    c.fill();
    c.lineWidth = 7;
    c.strokeStyle = '#ffffffd9';
    c.stroke();
  }
  c.fillStyle = fg;
  c.fillText(text, canvas.width / 2, 67);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, ratio: canvas.width / canvas.height };
}
/** A name that always faces the camera. */
export function Label({ text, bg = '#17324b', fg = '#ffffff', size = 0.62, top = false, ...rest }: { text: string; bg?: string; fg?: string; size?: number; /** Drawn over everything, for words being said. */ top?: boolean } & Omit<ThreeElements['sprite'], 'scale'>) {
  const { map, ratio } = useMemo(() => textTexture(text, bg, fg), [text, bg, fg]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <sprite {...rest} scale={[size * ratio, size, 1]} renderOrder={top ? 40 : 8}>
      <spriteMaterial map={map} transparent depthWrite={false} depthTest={!top} toneMapped={false} />
    </sprite>
  );
}
/** Text lying on the floor, read from the south. */
export function FloorText({ text, size = 1, fg = '#ffffff', y = 0.02, z = 0, maxWidth = 2.2 }: { text: string; size?: number; fg?: string; y?: number; z?: number; maxWidth?: number }) {
  const { map, ratio } = useMemo(() => textTexture(text, '', fg), [text, fg]);
  useEffect(() => () => map.dispose(), [map]);
  const h = Math.min(size, maxWidth / ratio);
  return (
    <mesh position={[0, y, z]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[h * ratio, h]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} polygonOffset polygonOffsetFactor={-4} />
    </mesh>
  );
}
/** Bobs, and pops in from nothing. */
export function Float({ children, y = 0, spin = 0, bob = 0.09, ...rest }: { children: ReactNode; y?: number; spin?: number; bob?: number } & ThreeElements['group']) {
  const g = useRef<THREE.Group>(null);
  const born = useRef(-1);
  const seed = useMemo(() => Math.random() * 6, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (born.current < 0) born.current = t;
    const k = Math.min(1, (t - born.current) / 0.45);
    const pop = k < 1 ? 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 : 1;
    g.current!.scale.setScalar(Math.max(0.001, pop));
    g.current!.position.y = y + Math.sin(t * 2.2 + seed) * bob;
    if (spin) g.current!.rotation.y = t * spin + seed;
  });
  return (
    <group {...rest}>
      <group ref={g}>{children}</group>
    </group>
  );
}
/** A ring on the ground that marks where to go. */
export function Goal({ x, z, r, color = '#ffe066', strong = false }: { x: number; z: number; r: number; color?: string; strong?: boolean }) {
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (strong) ring.current!.scale.setScalar(1 + Math.sin(clock.elapsedTime * 4) * 0.04);
  });
  return (
    <group position={[x, 0.045, z]} rotation-x={-Math.PI / 2}>
      <mesh ref={ring}>
        <ringGeometry args={[r - 0.14, r, 40]} />
        <meshBasicMaterial color={color} transparent opacity={0.95} depthWrite={false} />
      </mesh>
      <mesh>
        <circleGeometry args={[r - 0.14, 40]} />
        <meshBasicMaterial color={color} transparent opacity={strong ? 0.32 : 0.14} depthWrite={false} />
      </mesh>
    </group>
  );
}
export const burst = (rt: GameProps['rt'], x: number, z: number, color: string, kind: 'star' | 'ring' | 'bounce' = 'star', y = 0.7) =>
  rt.current.fxQueue.push({ x, y: stageY + y, z, color, kind });
export function cheer(rt: GameProps['rt'], big = false) {
  AudioManager.playSuccess();
  rt.current.kimuCelebrateTimer = big ? 2.4 : 1;
  if (big) rt.current.emoteTimer = 1.8;
}
export const oops = () => AudioManager.playError();
export const near = (rt: GameProps['rt'], x: number, z: number, r: number) => Math.hypot(rt.current.playerPos.x - x, rt.current.playerPos.z - z) <= r;
/** Runs a step after a pause, and never after the game has closed. */
export function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach(clearTimeout), []);
  return (seconds: number, f: () => void) => void ids.current.push(window.setTimeout(f, seconds * 1000));
}
/** True on the frame when the player lands from a real jump. */
export function useLanding(rt: GameProps['rt']) {
  const high = useRef(0);
  return () => {
    const r = rt.current,
      up = r.playerPos.y - stageY;
    if (!r.isGrounded) {
      high.current = Math.max(high.current, up);
      return false;
    }
    const landed = high.current > 0.5 && Math.abs(up) < 0.2;
    high.current = 0;
    return landed;
  };
}

const vertexShader = 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const fragmentShader = `uniform vec3 top; uniform vec3 low; uniform vec3 deep; uniform float reach; varying vec3 v;
void main(){ float h = smoothstep(-0.18 + 0.2 * step(reach, 0.5), reach, v.y); vec3 c = mix(low, top, h); c = mix(c, deep, 1.0 - smoothstep(-0.62, -0.06, v.y));
float sun = max(0.0, dot(v, normalize(vec3(0.45, 0.42, -0.8)))); c += vec3(1.0, 0.9, 0.65) * (pow(sun, 220.0) + pow(sun, 9.0) * 0.16);
gl_FragColor = vec4(c, 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export const looks = {
  ku: { deep: '#5cc3d6', top: '#3f8fe0', low: '#ffe3a3', floor: '#f3c65a', edge: '#c78a23', rock: '#8a6a4b' },
  doinu: { deep: '#6f56c9', top: '#4b3bb0', low: '#ffb9d6', floor: '#8d63d9', edge: '#5d3aa6', rock: '#54407c' },
  bira: { deep: '#58b9bd', top: '#2aa3b8', low: '#d9f7d4', floor: '#6cbd5c', edge: '#3f8f4a', rock: '#7b6549' },
  zientzia: { deep: '#2d5fae', top: '#152a63', low: '#6fb7ea', floor: '#dfe8f0', edge: '#3f7fc4', rock: '#46566d' },
  natura: { deep: '#6cc3dc', top: '#3d9fe8', low: '#e6f8c9', floor: '#75c458', edge: '#4a9a3e', rock: '#7b6549' },
  historia: { deep: '#8079c0', top: '#4a63b8', low: '#ffc58a', floor: '#e3c48e', edge: '#b9854b', rock: '#8a6244' },
  arte: { deep: '#f29bbd', top: '#e06aa8', low: '#ffeccb', floor: '#fdf1df', edge: '#e0568f', rock: '#9b6a7d' },
  artistak: { deep: '#5a3a5c', top: '#3f6fb0', low: '#ffd9c0', floor: '#c98f5c', edge: '#7a2f45', rock: '#4a3040' },
  egipto: { deep: '#f0cf95', top: '#2f8fd8', low: '#ffe2b0', floor: '#ecca86', edge: '#c08a45', rock: '#9a6f42' },
  makinak: { deep: '#3a5f9c', top: '#101c4a', low: '#4a78bd', floor: '#24385a', edge: '#2f7fd0', rock: '#22304c' },
  bizia: { deep: '#cfeecb', top: '#3f9be0', low: '#dff6df', floor: '#74bf55', edge: '#4a9a3e', rock: '#7b6549' },
  french: { deep: '#3458b8', top: '#7fa6f2', low: '#ffe9dc', floor: '#d9d2c4', edge: '#3f6fe0', rock: '#7d7468' },
  english: { deep: '#3fa6d6', top: '#2f93dd', low: '#d8f4ff', floor: '#e2ad68', edge: '#d9523a', rock: '#7d5a3c' },
};
/** Sky, light, clouds and drifting islets. The game itself sits on top. */
export function Sky({ id, shadows }: { id: keyof typeof looks; shadows: boolean }) {
  const look = looks[id];
  const mat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader, fragmentShader, side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: new THREE.Color(look.top) }, low: { value: new THREE.Color(look.low) }, deep: { value: new THREE.Color(look.deep) }, reach: { value: id === 'egipto' || id === 'makinak' || id === 'bizia' ? 0.34 : 0.72 } } }),
    [look],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  /** Trips have land to the horizon, so no islets below and clouds only above. */
  const land = id === 'egipto' || id === 'makinak' || id === 'bizia';
  const puffs = useRef<THREE.InstancedMesh>(null);
  const isles = useRef<THREE.Group>(null);
  useEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < 90; i++) {
      const c = Math.floor(i / 5),
        a = c * 0.92,
        r = 44 + ((c * 17) % 46);
      o.position.set(Math.sin(a) * r + ((i * 7) % 5) * 2.5 - 5, (land ? 24 : -15) + ((c * 11) % 30) + (i % 2), Math.cos(a) * r + ((i * 3) % 4) * 1.4);
      o.scale.set(3.4 + (i % 3) * 1.4, 1.9 + (i % 4) * 0.5, 2.7 + (i % 3) * 0.7);
      o.updateMatrix();
      puffs.current!.setMatrixAt(i, o.matrix);
    }
    puffs.current!.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame(({ clock }) => {
    puffs.current!.rotation.y = clock.elapsedTime * 0.006;
    isles.current!.children.forEach((g, i) => (g.position.y = -5 + (i % 3) * 4 + Math.sin(clock.elapsedTime * 0.5 + i * 2) * 0.8));
  });
  return (
    <>
      <fog attach="fog" args={[look.low, land ? 46 : 60, land ? 170 : 190]} />
      <mesh material={mat} renderOrder={-10}>
        <sphereGeometry args={[210, 32, 20]} />
      </mesh>
      <hemisphereLight args={['#f4fbff', look.floor, 1.35]} />
      <directionalLight
        position={[14, 26, 12]}
        intensity={2.1}
        color="#fff2d8"
        castShadow={shadows}
        shadow-mapSize={land ? [2048, 2048] : [1024, 1024]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
        shadow-camera-left={land ? -30 : -17}
        shadow-camera-right={land ? 30 : 17}
        shadow-camera-top={land ? 30 : 17}
        shadow-camera-bottom={land ? -30 : -17}
        shadow-camera-far={120}
      />
      <instancedMesh ref={puffs} args={[undefined, undefined, 90]} frustumCulled={false}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial color="#ffffff" emissive={look.low} emissiveIntensity={0.28} roughness={1} fog={false} />
      </instancedMesh>
      <group ref={isles} visible={!land}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = i * 1.05 + 0.5,
            r = 31 + (i % 3) * 7,
            s = 2.4 + (i % 2) * 1.5;
          return (
            <group key={i} position={[Math.sin(a) * r, 0, Math.cos(a) * r]} scale={s}>
              <mesh>
                <cylinderGeometry args={[1, 0.86, 0.34, 12]} />
                <meshStandardMaterial color={look.floor} roughness={0.8} />
              </mesh>
              <mesh position-y={-0.87} rotation-x={Math.PI}>
                <coneGeometry args={[0.86, 1.4, 9]} />
                <meshStandardMaterial color={look.rock} flatShading roughness={0.95} />
              </mesh>
              <Model id={i % 3 ? 'zuhaitz' : 'harri'} position={[0.1, 0.16, 0]} scale={0.3} />
            </group>
          );
        })}
      </group>
    </>
  );
}
/** Soft rings and brushwork so a big floor never reads as one flat colour. */
export function floorTexture(id: keyof typeof looks) {
  const { floor:color, edge } = looks[id];
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d')!;
  g.fillStyle = color;
  g.fillRect(0, 0, 1024, 1024);
  const r = seeded(7);
  for (let i = 0; i < 420; i++) {
    const a = r() * 6.28,
      d = Math.sqrt(r()) * 512;
    g.fillStyle = r() < 0.5 ? '#ffffff' : edge;
    g.globalAlpha = 0.05 + r() * 0.06;
    g.beginPath();
    g.ellipse(512 + Math.cos(a) * d, 512 + Math.sin(a) * d, 12 + r() * 46, 8 + r() * 20, a + 1.57, 0, 6.28);
    g.fill();
  }
  // Each place has a different inlaid floor. Paint the details once into the existing map.
  g.save();
  g.translate(512,512);
  g.lineCap='round';
  g.lineJoin='round';
  g.strokeStyle=edge;
  g.fillStyle=edge;
  g.globalAlpha=0.25;
  g.lineWidth=3;
  const line=(x:number,y:number,u:number,v:number)=>{
    g.beginPath(); g.moveTo(x,y); g.lineTo(u,v); g.stroke();
  };
  if(id==='english'||id==='french') {
    // Boat deck and compass rose.
    for(let i=-9;i<=9;i++){
      const y=i*56;
      line(-512,y,512,y);
      for(let j=0;j<4;j++) {
        const x=-500+j*300+(i%2)*110;
        line(x,y,x,y+56);
        for(const dx of [-9,9]) for(const dy of [10,46]){
          g.beginPath();g.arc(x+dx,y+dy,2.4,0,Math.PI*2);g.fill();
        }
      }
    }
    for(let j=0;j<8;j++){
      const d=j%2?124:225;
      g.beginPath();g.moveTo(-26,-24);g.lineTo(0,-d);g.lineTo(26,-24);
      g.fillStyle=j%2?'#fff':edge;g.fill();
      g.rotate(Math.PI/4);
    }
  } else if(id==='historia'||id==='egipto') {
    // Cut stone and a dial of sixty divisions.
    for(let i=-6;i<=6;i++){
      line(-512,i*82,512,i*82);
      for(let j=-3;j<=3;j++) line(173*j+i%2*87,i*82,173*j+i%2*87,(i+1)*82);
    }
    for(let i=0;i<60;i++){
      g.lineWidth=i%5?3:8;
      line(0,-452,0,i%5?-435:-410);
      g.rotate(Math.PI/30);
    }
  } else if(id==='zientzia'||id==='makinak'||id==='ku'){
    // Engraved graph paper, with contacts along the rim.
    for(let i=-12;i<=12;i++){
      g.lineWidth=i%4?1:2.5;
      line(i*42,-512,i*42,512);line(-512,i*42,512,i*42);
    }
    for(let i=0;i<32;i++){
      const x=i%2?22:-22;
      g.beginPath();g.moveTo(0,-470);g.lineTo(0,-427);g.lineTo(x,-405);g.lineTo(x,-382);g.stroke();
      g.beginPath();g.arc(x,-382,6,0,Math.PI*2);g.fill();
      g.rotate(Math.PI/16);
    }
  } else if (id==='bira'||id==='natura'||id==='bizia') {
    // Layered grass, fern leaves and small flowers on the border.
    for(let i=0;i<1450;i++){
      const x=1024*r()-512,y=1024*r()-512;
      g.strokeStyle=i%2?'#fcffb5':edge;
      g.lineWidth=2+r()*2;
      line(x,y,x-5,y-7);line(x,y,x+2,y-9);
    }
    g.globalAlpha=.7;
    for(let i=0;i<54;i++){
      g.save();
      g.translate(0,-414-r()*42);
      g.rotate(r()-.5);
      g.fillStyle=i%3?'#195e3f':'#eaff91';
      for(const s of [-1,1]){
        g.beginPath();g.ellipse(s*9,0,6,13,s*.82,0,Math.PI*2);g.fill();
      }
      if(i%3===0) {
        g.fillStyle='#fffded';
        for(let j=0;j<5;j++){
          g.beginPath();g.arc(Math.cos(j*1.257)*9,-16+Math.sin(j*1.257)*9,6.4,0,Math.PI*2);g.fill();
        }
        g.fillStyle='#ffb434';g.beginPath();g.arc(0,-16,5.5,0,Math.PI*2);g.fill();
      }
      g.restore();
      g.rotate(Math.PI/27);
    }
  } else if (id==='doinu') {
    for(let i=0;i<5;i++){
      g.beginPath();g.arc(0,0,335+i*15,0,Math.PI*2);g.stroke();
    }
    for(let i=0;i<32;i++){
      g.lineWidth=7;
      line(0,-448,0,-432+Math.sin(i*Math.PI/4)*9);
      g.rotate(Math.PI/16);
    }
  } else {
    for (let i=0;i<72;i++){
      g.fillStyle=[edge,'#ffc146','#318ac7','#31ac99','#8f52bc','#ec5958'][i%6];
      g.beginPath();g.moveTo(-20,-460);g.lineTo(19,-460);g.lineTo(0,-368);g.closePath();g.fill();
      g.rotate(Math.PI/36);
    }
  }
  g.restore();
  const glaze=g.createRadialGradient(512,492,85,512,512,513);
  glaze.addColorStop(0,'#fffae919');glaze.addColorStop(.7,'#fff0');glaze.addColorStop(1,'#0e203c3d');
  g.globalAlpha=1;
  g.fillStyle=glaze;
  g.fillRect(0,0,1024,1024);
  g.strokeStyle = '#ffffff';
  for (const [d, w, o] of [[486, 9, 0.5], [462, 3, 0.45], [300, 5, 0.22], [148, 5, 0.22]]) {
    g.globalAlpha = o;
    g.lineWidth = w;
    g.beginPath();
    g.arc(512, 512, d, 0, 6.28);
    g.stroke();
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
/** The round platform most games are played on. */
export function Deck({ id, r = 12, children }: { id: keyof typeof looks; r?: number; children?: ReactNode }) {
  const look = looks[id];
  const map = useMemo(() => floorTexture(id), [id]);
  const rim = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(()=>{
    const lights=rim.current!;
    const m=new THREE.Matrix4();
    for(let i=0;i<22;i++){
      const a=i/22*Math.PI*2+.14;
      lights.setMatrixAt(i,m.makeTranslation(Math.sin(a)*(r+.62),.28,Math.cos(a)*(r+.62)));
    }
    lights.instanceMatrix.needsUpdate=true;
    lights.computeBoundingSphere();
  },[r]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <>
      <mesh position-y={0.003} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[r + 0.62, 64]} />
        <meshStandardMaterial map={map} roughness={0.82} />
      </mesh>
      <instancedMesh ref={rim} args={[undefined,undefined,22]}>
        <sphereGeometry args={[.2,12,10]}/>
        <meshStandardMaterial color="#fff3c4" emissive="#ffcf5a" emissiveIntensity={.55}/>
      </instancedMesh>
      <mesh position-y={-0.3}>
        <cylinderGeometry args={[r + 0.7, r + 0.4, 0.6, 56]} />
        <meshStandardMaterial color={look.floor} roughness={0.78} />
      </mesh>
      <mesh position-y={0.02} rotation-x={Math.PI / 2}>
        <torusGeometry args={[r + 0.62, 0.24, 10, 72]} />
        <meshStandardMaterial color={look.edge} roughness={0.5} />
      </mesh>
      <mesh position-y={-4.2} rotation-x={Math.PI}>
        <coneGeometry args={[r + 0.3, 7.4, 14]} />
        <meshStandardMaterial color={look.rock} flatShading roughness={0.95} />
      </mesh>
      {children}
    </>
  );
}

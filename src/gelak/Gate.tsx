import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { cyl, hoop, orb, rbox, turned } from '../denbora/scene/Kit';
import { caserio, cottage, dome, lighthouse, paris, solidOn, tower } from '../grand/Arena';
import type { AppLanguage } from '../types/world';
import type { Parts } from '../world/shapes';
import { gates, houses, roomCount, type GelaId } from './plan';
import { isOpen, passed } from './progress';
import { useGelak } from './saved';
import { Draw, put, useParts } from './scene/build';
import { column, lamp, reactorCore } from './scene/props';

const PI = Math.PI;
type Q = (p: Parts<string>) => void;
/** Marble, blue domes and numbers: each storey is smaller than the one below. */
const numbers: Q = (p) => {
  const m = 'plaster:#f4efe2',
    b = 'gloss:#2f6fd0';
  p.add(m, rbox(5.4, 4.2, 3, 0.06), [0, 2.1, -1.8]).add(b, rbox(5.8, 0.3, 3.5, 0.06), [0, 4.3, -1.7]).add(m, cyl(1.7, 2.4, 1.8, 32), [0, 5.6, -1.8]).add(b, hoop(1.76, 0.12), [0, 6.8, -1.8], [PI / 2, 0, 0]).add(b, new T.SphereGeometry(1.7, 32, 14, 0, PI * 2, 0, PI / 2), [0, 6.8, -1.8]).add('metal:#e0b85a', turned([[0, 0], [0.16, 0], [0.06, 0.5], [0.2, 0.7], [0, 1.3]], 16), [0, 8.45, -1.8]);
  for (const x of [-2.4, -1.35, 1.35, 2.4]) put(p, x, 0, 0, 0, column('plaster:#fffaf0', 4.1), 1);
  for (let i = 0; i < 8; i++) p.add('glow:#ffe7ae', rbox(0.4, 1.1, 0.1, 0.05), [Math.sin(i * 0.785) * 1.74, 5.6, -1.8 + Math.cos(i * 0.785) * 1.74], [0, i * 0.785, 0]);
  put(p, -3.7, 0, -0.5, 0, solidOn(1, '#f0b63a'), 0.62);
  put(p, 3.7, 0, -0.5, 0, solidOn(3, '#d8553a'), 0.62);
};
const body: Record<GelaId, Q> = {
  ku: numbers,
  zientzia: (p) => {
    put(p, 0, 0, -3, 0, dome);
    for (const s of [-1, 1]) put(p, s * 3.7, 0, -1.6, 0, reactorCore(s < 0 ? '#4fe0e8' : '#b58cff', 3), 0.8);
  },
  bira: (p) => {
    put(p, 0, 0, 0, 0, caserio('#2f6a4a'));
    put(p, 1.9, 0, -4.4, 0, tower('#b8ab94'), 0.86);
  },
  french: (p) => {
    put(p, 0, 0, 0, 0, paris(5.6, '#3458b8'), 0.95);
  },
  english: (p) => {
    put(p, -0.3, 0, 0, 0, cottage('#e8f0f0', '#c8492f'), 1.25);
    put(p, 2.2, 0, -3, 0, lighthouse, 0.82);
  },
};
/** Height and depth of the name on each front. */
const signAt: Record<GelaId, [number, number]> = { ku: [3.5, 0.62], zientzia: [3.15, 0.25], bira: [3.05, 0.35], french: [3.1, 0.5], english: [3.05, 0.35] };

function nameplate(name: string, hue: string) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 190;
  const g = c.getContext('2d')!;
  g.fillStyle = hue;
  g.fillRect(0, 0, 1024, 190);
  g.strokeStyle = '#ffe3a0';
  g.lineWidth = 9;
  g.strokeRect(15, 15, 994, 160);
  let size = 104;
  do g.font = `700 ${size}px Fredoka, Nunito, system-ui, sans-serif`;
  while (g.measureText(name).width > 930 && --size > 40);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fffaf0';
  g.fillText(name, 512, 100);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
/** The front of a house of rooms, in its world. One lamp lights up for each room passed. */
export function Gate({ id, lang }: { id: GelaId; lang: AppLanguage }) {
  const at = gates[id],
    gelak = useGelak(),
    done = passed(gelak, id),
    [y, z] = signAt[id],
    house = houses[id],
    next = useRef<T.Mesh>(null);
  const map = useMemo(() => nameplate(house.name[lang], house.hue), [id, lang]);
  useEffect(() => () => map.dispose(), [map]);
  const made = useParts((p) => {
    body[id](p);
    // The same doorway everywhere: steps, two lanterns and light inside.
    p.add('rock:#d9d0bd', rbox(3.4, 0.14, 1.3, 0.04), [0, 0.07, 0.75]).add('cloth:' + house.hue, rbox(1.3, 0.03, 1.5, 0.01), [0, 0.155, 0.75]);
    p.add('wood:#6a4526', rbox(1.75, 2.05, 0.2, 0.06), [0, 1.1, 0.12]).add('glow:#ffdf94', rbox(1.4, 1.85, 0.06, 0.04), [0, 1.05, 0.22]).add('wood:#6a4526', rbox(0.09, 1.85, 0.08), [0, 1.05, 0.25]);
    for (const s of [-1, 1]) {
      p.add('metal:#e0b85a', orb(0.07), [s * 0.14, 1, 0.3]);
      put(p, s * 1.75, 0, 1.15, 0, lamp(1.7));
    }
    p.add('wood:#5a3a22', rbox(4.3, 0.92, 0.12, 0.05), [0, y, z]).add('metal:#3a3d42', rbox(3.5, 0.44, 0.14, 0.18), [0, y - 0.66, z]);
    for (const s of [-1, 1]) p.bar('metal:#3a3d42', [s * 1.9, y, z], [s * 1.9, y, 0], 0.05);
    for (let i = 0; i < roomCount; i++) p.add(i < done ? 'glow:#ffd24a' : 'gloss:#5a626c', orb(0.15), [(i - 2.5) * 0.54, y - 0.66, z + 0.1]);
  }, [id, done]);
  useFrame(({ clock }) => {
    if (next.current) next.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3.4) * 0.22);
  });
  return (
    <group position={[at.x, 0, at.z]} rotation-y={at.yaw}>
      <Draw of={made} />
      <mesh position={[0, y, z + 0.07]}>
        <planeGeometry args={[4.1, 0.76]} />
        <meshStandardMaterial map={map} roughness={0.5} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.25} />
      </mesh>
      {done < roomCount && isOpen(gelak, id, done) && (
        <mesh ref={next} position={[(done - 2.5) * 0.54, y - 0.66, z + 0.1]}>
          <sphereGeometry args={[0.17, 14, 10]} />
          <meshBasicMaterial color="#8fe6ff" transparent opacity={0.75} />
        </mesh>
      )}
    </group>
  );
}

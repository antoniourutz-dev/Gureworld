import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { AppLanguage } from '../types/world';
import { exampleWindow, palette, size, type Gallery } from '../valley/mosaic';
import { translator } from '../valley/puzzles';
import { PortalArch3D } from './PortalArch3D';
import { createSignTexture } from './ProceduralTextures';

function WindowPanel({ cells, x, z, width }: { cells: number[]; x: number; z: number; width: number }) {
  // Bake each pane as one texture. The gallery and editor use the same cell coordinates.
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    const unit = 96;
    canvas.width = canvas.height = size * unit;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#192e44';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    cells.forEach((v, i) => {
      const x = (i % size) * unit,
        y = Math.floor(i / size) * unit;
      ctx.fillStyle = palette[v];
      ctx.fillRect(x + 3, y + 3, unit - 6, unit - 6);
      ctx.beginPath();
      ctx.moveTo(x + 3, y + 3);
      ctx.lineTo(x + unit - 3, y + 3);
      ctx.lineTo(x + 3, y + unit - 3);
      ctx.closePath();
      ctx.fillStyle = '#ffffff38';
      ctx.fill();
    });
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [cells]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <group position={[x, width / 2 + 0.92, z]}>
      <mesh>
        <boxGeometry args={[width + 0.48, width + 0.48, 0.42]} />
        <meshStandardMaterial color="#75413c" />
      </mesh>
      <mesh>
        <boxGeometry args={[width + 0.27, width + 0.27, 0.46]} />
        <meshStandardMaterial color="#ffbf52" />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position-z={0.24 * side} rotation-y={side < 0 ? Math.PI : 0}>
          <planeGeometry args={[width, width]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      ))}
      <mesh position-y={-width / 2 - 0.54}>
        <boxGeometry args={[width + 0.5, 0.8, 0.8]} />
        <meshStandardMaterial color="#25445b" />
      </mesh>
    </group>
  );
}
const demo = Array.from({ length: size * size }, (_, i) => (i + Math.floor(i / size) + 1) % palette.length);
const samples = [exampleWindow(0), exampleWindow(1)];
export function GalleryScene({
  gallery,
  lang,
  current = 0,
}: {
  gallery: Gallery;
  lang: AppLanguage;
  current?: 0 | 1;
}) {
  const sign = useMemo(
    () => createSignTexture(translator(lang)('Volver', 'Itzuli', 'Return'), 'IkasiGune', '#67ddcf'),
    [lang],
  );
  useEffect(() => () => sign.dispose(), [sign]);
  return (
    <group name="Margo">
      <mesh>
        <sphereGeometry args={[140, 32, 16]} />
        <meshBasicMaterial side={THREE.BackSide} color="#9bdef4" />
      </mesh>
      <hemisphereLight args={['#fff8dc', '#b992ab', 1.8]} />
      <directionalLight position={[5, 14, 9]} color="#fff4e8" intensity={2.2} />
      <mesh position-y={-0.54}>
        <cylinderGeometry args={[22, 21, 1, 80]} />
        <meshStandardMaterial color="#f0c499" />
      </mesh>
      {[3, 6, 9, 12, 15, 18, 21].map((r) => (
        <mesh key={r} rotation-x={-Math.PI / 2} position-y={-0.03}>
          <ringGeometry args={[r - 0.1, r + 0.1, 80]} />
          <meshStandardMaterial color="#a25951" />
        </mesh>
      ))}
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i * Math.PI) / 12;
        return (
          <group key={i} position={[22 * Math.sin(a), 0, 22 * Math.cos(a)]} rotation-y={a}>
            <mesh position-y={4}>
              <cylinderGeometry args={[0.45, 0.6, 8, 12]} />
              <meshStandardMaterial color="#fff6d0" />
            </mesh>
            <mesh position-y={8.1}>
              <boxGeometry args={[6, 0.8, 1.3]} />
              <meshStandardMaterial color={palette[(i % 5) + 1]} />
            </mesh>
            <mesh position-y={8.9}>
              <sphereGeometry args={[0.55, 10, 8]} />
              <meshStandardMaterial color="#ffa83d" />
            </mesh>
          </group>
        );
      })}
      <WindowPanel cells={gallery[0] ?? samples[0]} x={-10} z={-3.8} width={5.5} />
      <WindowPanel cells={gallery[1] ?? samples[1]} x={10} z={-3.8} width={5.5} />
      <WindowPanel cells={gallery[current] ?? demo} x={0} z={-8} width={7.8} />
      <PortalArch3D
        theme="return"
        position={[0, 0, 15.8]}
        rotationY={Math.PI}
        scale={0.94}
        signTexture={sign}
      />
    </group>
  );
}

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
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
      const px = (i % size) * unit,
        py = Math.floor(i / size) * unit;
      ctx.fillStyle = palette[v];
      ctx.fillRect(px + 3, py + 3, unit - 6, unit - 6);
      ctx.beginPath();
      ctx.moveTo(px + 3, py + 3);
      ctx.lineTo(px + unit - 3, py + 3);
      ctx.lineTo(px + 3, py + unit - 3);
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
    <group position={[x, width / 2 + 0.96, z]}>
      {/* Sculpted Basque timber outer frame */}
      <mesh castShadow>
        <boxGeometry args={[width + 0.54, width + 0.54, 0.44]} />
        <meshStandardMaterial color="#6e3d35" roughness={0.68} />
      </mesh>
      {/* Gilded brass inner bezel */}
      <mesh>
        <boxGeometry args={[width + 0.28, width + 0.28, 0.48]} />
        <meshStandardMaterial color="#ffca58" roughness={0.28} metalness={0.72} />
      </mesh>
      {/* Stained-glass mosaic panes (double-sided luminous) */}
      {[-1, 1].map((side) => (
        <mesh key={side} position-z={0.25 * side} rotation-y={side < 0 ? Math.PI : 0}>
          <planeGeometry args={[width, width]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      ))}
      {/* Warm volumetric sunbeam cast across the floor in front of each stained-glass window */}
      <mesh position={[0, -width * 0.25, 2.25]} rotation={[0.58, 0, 0]}>
        <planeGeometry args={[width * 0.9, width * 1.15]} />
        <meshBasicMaterial
          color="#ffe3a8"
          transparent
          opacity={0.11}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Stone exhibition plinth + brass accent trim */}
      <mesh position-y={-width / 2 - 0.54} castShadow receiveShadow>
        <boxGeometry args={[width + 0.65, 0.84, 0.92]} />
        <meshStandardMaterial color="#1f3b52" roughness={0.62} />
      </mesh>
      <mesh position-y={-width / 2 - 0.14}>
        <boxGeometry args={[width + 0.72, 0.1, 0.98]} />
        <meshStandardMaterial color="#f5bd51" roughness={0.32} metalness={0.7} />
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
  const { scene } = useThree();
  const prismRingRef = useRef<THREE.Group>(null);
  const motesRef = useRef<THREE.Points>(null);

  const sign = useMemo(
    () => createSignTexture(translator(lang)('Volver', 'Itzuli', 'Return'), 'IkasiGune', '#67ddcf'),
    [lang],
  );
  useEffect(() => () => sign.dispose(), [sign]);

  useEffect(() => {
    scene.background = new THREE.Color('#f4d2b4');
    scene.fog = new THREE.FogExp2('#f4d2b4', 0.0085);
    return () => {
      scene.fog = null;
    };
  }, [scene]);

  // Warm golden-hour atelier sky dome (properly tone-mapped)
  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new THREE.Color('#2c6a9e') },
          uMid: { value: new THREE.Color('#8ec8e8') },
          uHorizon: { value: new THREE.Color('#ffe0bd') },
        },
        vertexShader: `
          varying vec3 vPos;
          void main() {
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uTop;
          uniform vec3 uMid;
          uniform vec3 uHorizon;
          varying vec3 vPos;
          void main() {
            float h = normalize(vPos).y;
            vec3 col = mix(uHorizon, uMid, smoothstep(-0.05, 0.34, h));
            col = mix(col, uTop, smoothstep(0.3, 0.85, h));
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    []
  );
  useEffect(() => () => skyMat.dispose(), [skyMat]);

  // Floating golden dust motes in the gallery sunbeams
  const motesGeo = useMemo(() => {
    const count = 90;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996;
      const r = 2 + ((i * 5.7) % 17);
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = 1.2 + ((i * 1.13) % 7.5);
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);
  useEffect(() => () => motesGeo.dispose(), [motesGeo]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (prismRingRef.current) {
      prismRingRef.current.rotation.y = t * 0.24;
      prismRingRef.current.position.y = 9.4 + Math.sin(t * 1.3) * 0.16;
    }
    if (motesRef.current) {
      motesRef.current.rotation.y = t * 0.03;
      motesRef.current.position.y = Math.sin(t * 0.7) * 0.22;
    }
  });

  return (
    <group name="Margo">
      <mesh material={skyMat} frustumCulled={false}>
        <sphereGeometry args={[140, 28, 16]} />
      </mesh>
      <hemisphereLight args={['#fff6dc', '#9b6c7a', 1.55]} />
      <directionalLight position={[10, 18, 12]} color="#fff1dc" intensity={2.1} />
      <directionalLight position={[-12, 10, -10]} color="#9cd9ff" intensity={0.65} />

      {/* Warm limestone & oak atelier floor */}
      <mesh position-y={-0.54} receiveShadow>
        <cylinderGeometry args={[22.4, 21.4, 1, 64]} />
        <meshStandardMaterial color="#f2cfa6" roughness={0.78} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.025} receiveShadow>
        <circleGeometry args={[15.5, 48]} />
        <meshStandardMaterial color="#f9e6c8" roughness={0.72} />
      </mesh>
      {[3.2, 6.4, 9.8, 13.5, 17.6, 21.4].map((r, idx) => (
        <mesh key={r} rotation-x={-Math.PI / 2} position-y={-0.015}>
          <ringGeometry args={[r - 0.11, r + 0.11, 64]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#a8574f' : '#e0a943'} roughness={0.55} />
        </mesh>
      ))}

      {/* Sculpted colonnade with colorful stained-glass friezes & warm lanterns */}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i * Math.PI) / 8;
        const accent = palette[(i % 5) + 1];
        return (
          <group key={i} position={[21.5 * Math.sin(a), 0, 21.5 * Math.cos(a)]} rotation-y={a}>
            <mesh position-y={0.32}>
              <cylinderGeometry args={[0.75, 0.88, 0.64, 10]} />
              <meshStandardMaterial color="#213d54" roughness={0.68} />
            </mesh>
            <mesh position-y={4.2}>
              <cylinderGeometry args={[0.42, 0.56, 7.6, 12]} />
              <meshStandardMaterial color="#fff5d6" roughness={0.72} />
            </mesh>
            <mesh position-y={8.2}>
              <boxGeometry args={[8.4, 0.72, 1.15]} />
              <meshStandardMaterial color={accent} roughness={0.42} />
            </mesh>
            {/* Glowing stained-glass orb finial */}
            <mesh position-y={9.0}>
              <octahedronGeometry args={[0.48, 0]} />
              <meshStandardMaterial
                color={accent}
                emissive={accent}
                emissiveIntensity={0.95}
                roughness={0.22}
              />
            </mesh>
            {/* Radial timber pergola rib leading up toward the central sunlit oculus */}
            <mesh position={[0, 9.6, -7.2]} rotation={[0.24, 0, 0]}>
              <boxGeometry args={[0.28, 0.34, 14.8]} />
              <meshStandardMaterial color="#6b4430" roughness={0.78} />
            </mesh>
          </group>
        );
      })}

      {/* Central Sunlit Oculus Ring & Rotating Prismatic Chandelier */}
      <mesh position={[0, 11.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[7.2, 0.38, 10, 48]} />
        <meshStandardMaterial color="#f5bd51" roughness={0.3} metalness={0.72} />
      </mesh>
      <group ref={prismRingRef} position={[0, 9.4, 0]}>
        {[0, 1, 2, 3, 4, 5].map((j) => {
          const ang = (j * Math.PI) / 3;
          const c = palette[(j % 5) + 1];
          return (
            <mesh key={j} position={[Math.cos(ang) * 4.2, 0, Math.sin(ang) * 4.2]}>
              <octahedronGeometry args={[0.42, 0]} />
              <meshStandardMaterial color={c} emissive={c} emissiveIntensity={1.2} roughness={0.18} />
            </mesh>
          );
        })}
      </group>

      {/* Sunbeam dust motes */}
      <points ref={motesRef} geometry={motesGeo}>
        <pointsMaterial
          color="#fff3c4"
          size={0.11}
          transparent
          opacity={0.72}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Stained-Glass Exhibition Trio */}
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

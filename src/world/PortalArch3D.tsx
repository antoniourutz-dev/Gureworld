import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type PortalThemeId =
  'ku' | 'doinu' | 'bira' | 'zientzia' | 'natura' | 'historia' | 'arte' | 'english' | 'french' | 'arcade' | 'return';

interface PortalArch3DProps {
  theme: PortalThemeId;
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  signTexture?: THREE.CanvasTexture;
}

const PORTAL_PALETTES: Record<
  PortalThemeId,
  {
    colorA: string;
    colorB: string;
    core: string;
    frame: string;
    trim: string;
    accent: string;
  }
> = {
  ku: {
    colorA: '#1d4ed8',
    colorB: '#38bdf8',
    core: '#e0f2fe',
    frame: '#26374a',
    trim: '#deb85c',
    accent: '#38bdf8',
  },
  doinu: {
    colorA: '#b45309',
    colorB: '#f59e0b',
    core: '#fef08a',
    frame: '#7c4d2e',
    trim: '#facc15',
    accent: '#fb923c',
  },
  bira: {
    colorA: '#065f46',
    colorB: '#34d399',
    core: '#d1fae5',
    frame: '#6b6a63',
    trim: '#4ade80',
    accent: '#10b981',
  },
  zientzia: {
    colorA: '#155e75',
    colorB: '#22d3ee',
    core: '#e0e7ff',
    frame: '#1e293b',
    trim: '#a78bfa',
    accent: '#22d3ee',
  },
  natura: {
    colorA: '#047857',
    colorB: '#2dd4bf',
    core: '#fef08a',
    frame: '#5b3c22',
    trim: '#a3e635',
    accent: '#34d399',
  },
  historia: {
    colorA: '#92400e',
    colorB: '#fbbf24',
    core: '#fef3c7',
    frame: '#e2d5bd',
    trim: '#f59e0b',
    accent: '#fcd34d',
  },
  french: { colorA: '#2f5fd0', colorB: '#ff5a6a', core: '#ffffff', frame: '#26304a', trim: '#f2d9a0', accent: '#8fb4ff' },
  english:{colorA:'#fb593a',colorB:'#00d8cc',core:'#fff8ca',frame:'#113a62',trim:'#ffad35',accent:'#46f6ee'},
  arte: {
    colorA: '#c62f6a',
    colorB: '#ff8e4a',
    core: '#fff2d6',
    frame: '#443258',
    trim: '#fbc652',
    accent: '#ff579e',
  },
  arcade: {
    colorA: '#6b21a8',
    colorB: '#e879f9',
    core: '#fef08a',
    frame: '#1e1b4b',
    trim: '#22d3ee',
    accent: '#f472b6',
  },
  return: {
    colorA: '#0f766e',
    colorB: '#2ea873',
    core: '#fef9c3',
    frame: '#5a4635',
    trim: '#e5b84c',
    accent: '#4ae095',
  },
};

/**
 * PortalArch3D: Monumental, animated 3D dimensional portal with a custom GLSL swirling
 * vortex shader, bespoke subject architecture (Geometric, Symphonic Harp, Basque Dolmen,
 * Orbital Science Stargate, or Return Arch), and rotating crystal accents.
 */
export const PortalArch3D: React.FC<PortalArch3DProps> = ({
  theme,
  position,
  rotationY = 0,
  scale = 1,
  signTexture,
}) => {
  const palette = PORTAL_PALETTES[theme];
  const direction=useMemo(()=>new THREE.Vector3(),[]);
  const portal = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const crownRef = useRef<THREE.Group>(null);
  const sparksRef = useRef<THREE.Group>(null);

  const vortexMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: new THREE.Color(palette.colorA) },
        uColorB: { value: new THREE.Color(palette.colorB) },
        uCore: { value: new THREE.Color(palette.core) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform vec3 uCore;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          if (r > 1.0) discard;
          float angle = atan(p.y, p.x);
          float swirl = sin(angle * 4.0 + r * 9.0 - uTime * 3.4) * 0.5 + 0.5;
          float ripple = sin(r * 14.0 - uTime * 4.2) * 0.5 + 0.5;
          float energy = mix(swirl, ripple, 0.45);
          vec3 col = mix(uColorA, uColorB, energy);
          float centerGlow = smoothstep(0.65, 0.0, r);
          col = mix(col, uCore, centerGlow * 0.72);
          float rimGlow = smoothstep(0.76, 0.96, r) * 0.65;
          col += uColorB * rimGlow;
          float alpha = smoothstep(1.0, 0.84, r) * (0.82 + 0.16 * energy);
          gl_FragColor = vec4(col, alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
  }, [palette.colorA, palette.colorB, palette.core]);

  const mats = useMemo(
    () => ({
      frame: new THREE.MeshStandardMaterial({
        color: palette.frame,
        roughness: theme === 'bira' ? 0.88 : 0.42,
        metalness: theme === 'zientzia' || theme === 'ku' ? 0.62 : 0.18,
      }),
      dais: new THREE.MeshStandardMaterial({
        color: theme === 'zientzia' ? '#cbd5e1' : '#dcd6c8',
        roughness: 0.78,
        metalness: 0.08,
      }),
      trim: new THREE.MeshStandardMaterial({
        color: palette.trim,
        emissive: palette.trim,
        emissiveIntensity: 0.42,
        roughness: 0.25,
        metalness: 0.78,
      }),
      accent: new THREE.MeshStandardMaterial({
        color: palette.accent,
        emissive: palette.accent,
        emissiveIntensity: 1.35,
        roughness: 0.18,
      }),
    }),
    [palette.accent, palette.frame, palette.trim, theme]
  );

  useEffect(() => {
    return () => {
      vortexMat.dispose();
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [vortexMat, mats]);

  useFrame((state, rawDelta) => {
    // The spawn camera starts behind the exit. Never draw the arch across its view.
    if (portal.current && theme === 'return') {
      portal.current.visible = state.camera.position.z < position[2] - .65 || state.camera.getWorldDirection(direction).z > 0;
    }
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    vortexMat.uniforms.uTime.value = t;

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * (theme === 'zientzia' ? 0.95 : 0.42);
    }
    if (crownRef.current) {
      crownRef.current.rotation.y += dt * 1.1;
      crownRef.current.position.y = 8 + Math.sin(t * 2.2) * 0.18;
    }
    if (sparksRef.current) {
      sparksRef.current.rotation.z = -t * 0.75;
    }
  });

  return (
    <group ref={portal} position={position} rotation={[0, rotationY, 0]} scale={scale} name={`portal-${theme}`}>
      {/* Stepped circular sanctuary dais */}
      <mesh position={[0, 0.16, 0]} material={mats.dais} receiveShadow castShadow>
        <cylinderGeometry args={[4.4, 4.9, 0.32, 24]} />
      </mesh>
      <mesh position={[0, 0.38, 0]} material={mats.dais} receiveShadow castShadow>
        <cylinderGeometry args={[3.5, 3.8, 0.18, 24]} />
      </mesh>
      {/* Glowing threshold floor ring */}
      <mesh position={[0, 0.49, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.55, 2.88, 32]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>

      {/* Main swirling dimensional vortex plane */}
      <mesh position={[0, 3.35, 0]} material={vortexMat}>
        <circleGeometry args={[2.45, 36]} />
      </mesh>

      {/* Glowing inner energy halo ring */}
      <mesh ref={outerRingRef} position={[0, 3.35, 0]} material={mats.trim}>
        <torusGeometry args={[2.58, 0.14, 10, theme === 'ku' ? 6 : 32]} />
      </mesh>

      {/* Orbiting dimensional energy crystals */}
      <group ref={sparksRef} position={[0, 3.35, 0]}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 3.15, Math.sin(a) * 3.15, 0]}
              material={mats.accent}
            >
              <octahedronGeometry args={[0.16, 0]} />
            </mesh>
          );
        })}
      </group>

      {/* ================================================================
          BESPOKE ARCHITECTURAL ARCH PER THEME
         ================================================================ */}
      {theme === 'ku' && (
        <group>
          {/* Hexagonal cobalt-brass geometric pillars */}
          {[-2.85, 2.85].map((px, i) => (
            <group key={i} position={[px, 0.45, 0]}>
              <mesh position={[0, 2.6, 0]} material={mats.frame} castShadow>
                <cylinderGeometry args={[0.45, 0.62, 5.2, 6]} />
              </mesh>
              <mesh position={[0, 5.45, 0]} material={mats.accent}>
                <octahedronGeometry args={[0.46, 0]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 5.95, 0]} material={mats.frame} castShadow>
            <boxGeometry args={[6.8, 0.65, 1.15]} />
          </mesh>
          {/* Floating Platonic Icosahedron Crown */}
          <group ref={crownRef} position={[0, 6.75, 0]}>
            <mesh material={mats.accent}>
              <icosahedronGeometry args={[0.72, 0]} />
            </mesh>
            <mesh rotation={[Math.PI / 3, 0, 0]} material={mats.trim}>
              <torusGeometry args={[1.15, 0.06, 8, 24]} />
            </mesh>
          </group>
        </group>
      )}

      {theme === 'doinu' && (
        <group>
          {/* Sculpted warm oak & bronze harp-wing arch */}
          {[-2.9, 2.9].map((px, i) => (
            <group key={i} position={[px, 0.45, 0]}>
              <mesh position={[0, 2.6, 0]} rotation={[0, 0, i === 0 ? 0.09 : -0.09]} material={mats.frame} castShadow>
                <boxGeometry args={[0.7, 5.4, 1.0]} />
              </mesh>
              {/* Golden harp strings accent on side */}
              {[-0.25, 0, 0.25].map((sz, j) => (
                <mesh key={j} position={[i === 0 ? -0.42 : 0.42, 2.7, sz]} material={mats.trim}>
                  <cylinderGeometry args={[0.03, 0.03, 4.4, 6]} />
                </mesh>
              ))}
            </group>
          ))}
          <mesh position={[0, 3.35, 0]} material={mats.frame} castShadow>
            <torusGeometry args={[2.95, 0.34, 10, 28, Math.PI]} />
          </mesh>
          {/* Floating Golden Acoustic Tuning Crown */}
          <group ref={crownRef} position={[0, 6.75, 0]}>
            <mesh material={mats.trim}>
              <torusGeometry args={[0.78, 0.11, 8, 24]} />
            </mesh>
            <mesh material={mats.accent}>
              <sphereGeometry args={[0.36, 12, 12]} />
            </mesh>
          </group>
        </group>
      )}

      {theme === 'bira' && (
        <group>
          {/* Ancient Basque stone dolmen / cromlech megalith arch */}
          {[-2.85, 2.85].map((px, i) => (
            <group key={i} position={[px, 0.45, 0]}>
              <mesh position={[0, 2.55, 0]} rotation={[0, i * 0.4, i === 0 ? 0.06 : -0.06]} material={mats.frame} castShadow>
                <cylinderGeometry args={[0.56, 0.82, 5.2, 7]} />
              </mesh>
              {/* Emerald carved rune glow */}
              <mesh position={[0, 2.8, 0.56]} material={mats.accent}>
                <boxGeometry args={[0.16, 1.8, 0.08]} />
              </mesh>
            </group>
          ))}
          {/* Heavy sculpted capstone lintel */}
          <mesh position={[0, 5.95, 0]} rotation={[0, 0, 0.02]} material={mats.frame} castShadow>
            <boxGeometry args={[7.2, 0.95, 1.45]} />
          </mesh>
          {/* Glowing Lauburu-inspired emerald forest emblem */}
          <group ref={crownRef} position={[0, 6.85, 0]}>
            <mesh material={mats.accent}>
              <dodecahedronGeometry args={[0.64, 0]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.trim}>
              <torusGeometry args={[1.05, 0.07, 8, 20]} />
            </mesh>
          </group>
        </group>
      )}

      {theme === 'zientzia' && (
        <group>
          {/* Futuristic Orbital Gyro-Ring Stargate */}
          <mesh position={[0, 3.35, 0]} material={mats.frame} castShadow>
            <torusGeometry args={[3.05, 0.36, 12, 32]} />
          </mesh>
          {/* Diagonal counter-tilted orbital gyro ring */}
          <mesh position={[0, 3.35, 0]} rotation={[0.45, 0.55, 0]} material={mats.trim}>
            <torusGeometry args={[3.55, 0.09, 8, 32]} />
          </mesh>
          {/* Side stabilizer pylons */}
          {[-3.25, 3.25].map((px, i) => (
            <mesh key={i} position={[px, 1.6, 0]} material={mats.frame} castShadow>
              <boxGeometry args={[0.65, 2.8, 1.1]} />
            </mesh>
          ))}
          {/* Orbiting quantum atom crown */}
          <group ref={crownRef} position={[0, 6.85, 0]}>
            <mesh material={mats.accent}>
              <sphereGeometry args={[0.45, 14, 14]} />
            </mesh>
            <mesh rotation={[Math.PI / 3, 0, 0]} material={mats.trim}>
              <torusGeometry args={[0.92, 0.05, 8, 24]} />
            </mesh>
            <mesh rotation={[-Math.PI / 3, Math.PI / 3, 0]} material={mats.accent}>
              <torusGeometry args={[0.92, 0.05, 8, 24]} />
            </mesh>
          </group>
        </group>
      )}

      {theme === 'natura' && (
        <group>
          {/* Sculpted living oak-trunk archway wrapped in emerald moss & golden blossoms */}
          {[-2.85, 2.85].map((px, i) => (
            <group key={i} position={[px, 0.45, 0]}>
              <mesh
                position={[0, 2.6, 0]}
                rotation={[0, 0, i === 0 ? -0.07 : 0.07]}
                material={mats.frame}
                castShadow
              >
                <cylinderGeometry args={[0.42, 0.72, 5.3, 10]} />
              </mesh>
              {/* Lush leafy clusters climbing the living pillars */}
              <mesh position={[i === 0 ? -0.35 : 0.35, 3.8, 0.25]} material={mats.accent}>
                <dodecahedronGeometry args={[0.68, 1]} />
              </mesh>
              <mesh position={[i === 0 ? -0.25 : 0.25, 4.9, -0.15]} material={mats.trim}>
                <dodecahedronGeometry args={[0.55, 1]} />
              </mesh>
              {/* Warm golden-pink botanical blossoms */}
              <mesh position={[i === 0 ? -0.6 : 0.6, 4.3, 0.48]}>
                <sphereGeometry args={[0.22, 10, 10]} />
                <meshStandardMaterial color="#f472b6" emissive="#db2777" emissiveIntensity={0.65} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 3.35, 0]} material={mats.frame} castShadow>
            <torusGeometry args={[2.92, 0.36, 10, 28, Math.PI]} />
          </mesh>
          {/* Floating Sun-Leaf Biosphere Crystal Crown */}
          <group ref={crownRef} position={[0, 6.85, 0]}>
            <mesh material={mats.trim}>
              <octahedronGeometry args={[0.62, 0]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.accent}>
              <torusGeometry args={[1.05, 0.08, 8, 24]} />
            </mesh>
          </group>
        </group>
      )}

      {theme === 'historia' && (
        <group>
          {/* Classical travertine fluted columns with capitals & bases */}
          {[-2.9, 2.9].map((px, i) => (
            <group key={i} position={[px, 0.45, 0]}>
              <mesh position={[0, 0.25, 0]} material={mats.frame} castShadow>
                <boxGeometry args={[1.18, 0.5, 1.18]} />
              </mesh>
              <mesh position={[0, 2.65, 0]} material={mats.frame} castShadow>
                <cylinderGeometry args={[0.42, 0.5, 4.7, 12]} />
              </mesh>
              <mesh position={[0, 5.15, 0]} material={mats.trim} castShadow>
                <boxGeometry args={[1.15, 0.36, 1.15]} />
              </mesh>
            </group>
          ))}
          {/* Classical architrave & stepped triangular pediment */}
          <mesh position={[0, 5.75, 0]} material={mats.frame} castShadow>
            <boxGeometry args={[7.1, 0.55, 1.25]} />
          </mesh>
          <mesh position={[0, 6.32, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.trim} castShadow>
            <coneGeometry args={[2.1, 0.85, 4]} />
          </mesh>
          {/* Floating Golden Armillary Sphere Crown */}
          <group ref={crownRef} position={[0, 7.25, 0]}>
            <mesh material={mats.accent}>
              <sphereGeometry args={[0.38, 12, 12]} />
            </mesh>
            <mesh rotation={[Math.PI / 3, 0, 0]} material={mats.trim}>
              <torusGeometry args={[0.88, 0.065, 8, 24]} />
            </mesh>
            <mesh rotation={[-Math.PI / 4, Math.PI / 3, 0]} material={mats.accent}>
              <torusGeometry args={[1.05, 0.05, 8, 24]} />
            </mesh>
          </group>
        </group>
      )}

      {theme === 'arcade' && (
        <group>
          {/* Neon-pixel arcade pillars with glowing cyan & magenta light strips */}
          {[-2.9, 2.9].map((px, i) => (
            <group key={i} position={[px, 0.45, 0]}>
              <mesh position={[0, 2.65, 0]} material={mats.frame} castShadow>
                <boxGeometry args={[0.78, 5.3, 1.05]} />
              </mesh>
              <mesh position={[i === 0 ? 0.41 : -0.41, 2.65, 0]} material={mats.trim}>
                <boxGeometry args={[0.09, 4.7, 0.24]} />
              </mesh>
              <mesh position={[0, 2.65, 0.54]} material={mats.accent}>
                <boxGeometry args={[0.24, 4.4, 0.08]} />
              </mesh>
              {/* Glowing pixel button cap */}
              <mesh position={[0, 5.45, 0]} material={mats.accent}>
                <boxGeometry args={[0.62, 0.34, 0.62]} />
              </mesh>
            </group>
          ))}
          {/* Stepped retro arcade marquee top beam */}
          <mesh position={[0, 5.95, 0]} material={mats.frame} castShadow>
            <boxGeometry args={[7.1, 0.72, 1.15]} />
          </mesh>
          <mesh position={[0, 6.38, 0]} material={mats.trim}>
            <boxGeometry args={[6.4, 0.14, 1.22]} />
          </mesh>
          {/* Floating neon star & pixel joystick crown */}
          <group ref={crownRef} position={[0, 6.9, 0]}>
            <mesh material={mats.accent}>
              <octahedronGeometry args={[0.64, 0]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 4]} material={mats.trim}>
              <boxGeometry args={[1.28, 0.2, 0.2]} />
            </mesh>
            <mesh rotation={[0, 0, -Math.PI / 4]} material={mats.trim}>
              <boxGeometry args={[1.28, 0.2, 0.2]} />
            </mesh>
          </group>
        </group>
      )}

      {theme === 'arte' && (
        <group>
          {/* Sculpted Atelier Stained-Glass Archway with Palette Capitals & Mosaic Gems */}
          {[-2.85, 2.85].map((px, i) => (
            <group key={i} position={[px, 0.45, 0]}>
              <mesh position={[0, 0.22, 0]} material={mats.frame} castShadow>
                <cylinderGeometry args={[0.62, 0.72, 0.44, 12]} />
              </mesh>
              <mesh position={[0, 2.65, 0]} material={mats.frame} castShadow>
                <cylinderGeometry args={[0.42, 0.5, 4.7, 12]} />
              </mesh>
              <mesh position={[0, 5.12, 0]} material={mats.trim} castShadow>
                <cylinderGeometry args={[0.64, 0.46, 0.36, 12]} />
              </mesh>
              {/* Luminous stained-glass side inlay */}
              <mesh position={[0, 2.7, 0.46]} material={mats.accent}>
                <boxGeometry args={[0.2, 3.2, 0.08]} />
              </mesh>
            </group>
          ))}
          {/* Curved gilded archway with 5 polychrome stained-glass mosaic jewels */}
          <mesh position={[0, 3.35, 0]} material={mats.frame} castShadow>
            <torusGeometry args={[2.92, 0.34, 10, 28, Math.PI]} />
          </mesh>
          {['#f43f5e', '#f59e0b', '#10b981', '#38bdf8', '#a855f7'].map((gemCol, idx) => {
            const a = Math.PI * (0.18 + idx * 0.16);
            return (
              <mesh key={idx} position={[Math.cos(a) * 2.92, 3.35 + Math.sin(a) * 2.92, 0.34]}>
                <octahedronGeometry args={[0.26, 0]} />
                <meshStandardMaterial color={gemCol} emissive={gemCol} emissiveIntensity={1.1} roughness={0.2} />
              </mesh>
            );
          })}
          {/* Floating Golden Prism & Brush Halo Crown */}
          <group ref={crownRef} position={[0, 6.85, 0]}>
            <mesh material={mats.accent}>
              <octahedronGeometry args={[0.62, 0]} />
            </mesh>
            <mesh rotation={[Math.PI / 4, 0, 0]} material={mats.trim}>
              <torusGeometry args={[1.05, 0.075, 8, 24]} />
            </mesh>
          </group>
        </group>
      )}

      {theme === 'french' && (
        <group>
          {/* Two street lamps and an iron arch, like the mouth of the métro */}
          {[-2.9, 2.9].map((px) => (
            <group key={px} position={[px, 0.45, 0]}>
              <mesh position={[0, 0.5, 0]} material={mats.frame} castShadow>
                <cylinderGeometry args={[0.34, 0.6, 1, 14]} />
              </mesh>
              <mesh position={[0, 2.7, 0]} material={mats.frame} castShadow>
                <cylinderGeometry args={[0.15, 0.24, 3.8, 14]} />
              </mesh>
              <mesh position={[0, 5, 0]} castShadow>
                <sphereGeometry args={[0.5, 20, 14]} />
                <meshStandardMaterial color="#ffb14a" emissive="#ff8a1f" emissiveIntensity={0.9} roughness={0.3} />
              </mesh>
              <mesh position={[0, 5.62, 0]} material={mats.trim}>
                <coneGeometry args={[0.3, 0.45, 12]} />
              </mesh>
            </group>
          ))}
          {['#2f5fd0', '#ffffff', '#e8414f'].map((c, i) => (
            <mesh key={c} position={[0, 3.35, 0.02 * i]} castShadow>
              <torusGeometry args={[2.62 + i * 0.2, 0.12, 10, 36, Math.PI]} />
              <meshStandardMaterial color={c} roughness={0.45} />
            </mesh>
          ))}
          <group ref={crownRef} position={[0, 6.85, 0]}>
            <mesh material={mats.trim}>
              <coneGeometry args={[0.62, 1.7, 4]} />
            </mesh>
            <mesh material={mats.accent} position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.85, 0.06, 8, 24]} />
            </mesh>
          </group>
        </group>
      )}

      {theme === 'english' && (
        <group>
          {/* Coastal Lighthouse Twin Towers with Red & Cream Maritime Stripes */}
          {[-2.9, 2.9].map((px, i) => (
            <group key={i} position={[px, 0.45, 0]}>
              <mesh position={[0, 2.55, 0]} castShadow>
                <cylinderGeometry args={[0.42, 0.64, 5.1, 14]} />
                <meshStandardMaterial color="#fff3d6" roughness={0.55} />
              </mesh>
              {[1.1, 2.6, 4.1].map((sy, j) => (
                <mesh key={j} position={[0, sy, 0]} castShadow>
                  <cylinderGeometry args={[0.58 - j * 0.06, 0.62 - j * 0.06, 0.62, 14]} />
                  <meshStandardMaterial color="#e8533a" roughness={0.52} />
                </mesh>
              ))}
              {/* Navy maritime balcony & glowing lantern dome */}
              <mesh position={[0, 5.18, 0]} material={mats.frame} castShadow>
                <cylinderGeometry args={[0.58, 0.52, 0.22, 14]} />
              </mesh>
              <mesh position={[0, 5.52, 0]} material={mats.trim}>
                <cylinderGeometry args={[0.36, 0.36, 0.48, 12]} />
              </mesh>
              <mesh position={[0, 5.95, 0]} castShadow>
                <coneGeometry args={[0.48, 0.48, 12]} />
                <meshStandardMaterial color="#e8533a" roughness={0.48} />
              </mesh>
            </group>
          ))}
          {/* Curved nautical navy & brass bridge arch */}
          <mesh position={[0, 3.35, 0]} material={mats.frame} castShadow>
            <torusGeometry args={[2.94, 0.32, 10, 28, Math.PI]} />
          </mesh>
          {/* Floating Golden Compass-Beacon Crown */}
          <group ref={crownRef} position={[0, 6.85, 0]}>
            <mesh material={mats.trim}>
              <torusGeometry args={[0.88, 0.09, 8, 24]} />
            </mesh>
            <mesh material={mats.accent}>
              <octahedronGeometry args={[0.46, 0]} />
            </mesh>
          </group>
        </group>
      )}

      {theme === 'return' && (
        <group>
          {[-2.75, 2.75].map((px, i) => (
            <mesh key={i} position={[px, 2.9, 0]} material={mats.frame} castShadow>
              <cylinderGeometry args={[0.38, 0.52, 5.2, 10]} />
            </mesh>
          ))}
          <mesh position={[0, 3.35, 0]} material={mats.frame} castShadow>
            <torusGeometry args={[2.8, 0.3, 10, 28, Math.PI]} />
          </mesh>
          <group ref={crownRef} position={[0, 6.65, 0]}>
            <mesh material={mats.accent}>
              <octahedronGeometry args={[0.55, 0]} />
            </mesh>
          </group>
        </group>
      )}

      {/* Optional Crisp Portal Title Sign above arch */}
      {signTexture && (
        <mesh position={[0, 6.05, 0.96]}>
          <planeGeometry args={[6.4, 2]} />
          <meshStandardMaterial map={signTexture} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};

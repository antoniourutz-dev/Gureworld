import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioManager } from '../../systems/AudioManager';
import type { Landscape } from '../ThemedWorldsScene';

// Ascending C4 -> F5 scale from south portal (idx 10) toward north concert stage (idx 0)
const PIANO_WHITE_FREQS = [
  698.46, // F5
  659.25, // E5
  587.33, // D5
  523.25, // C5
  493.88, // B4
  440.0,  // A4
  392.0,  // G4
  349.23, // F4
  329.63, // E4
  293.66, // D4
  261.63, // C4
];

export default function Realm({
  runtimeRef,
  heroLandmarkRef,
  stationSpinNorthRef,
  stationSpinEastRef,
  stationSpinWestRef,
  floatingIslandsRef,
  signs,
  mats,
  outerRingNodes,
}: Landscape) {
  const keyMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const keyPressRef = useRef<number[]>(Array(11).fill(0));
  const lastActiveKeyRef = useRef<number>(-1);

  const activeKeyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#fef08a',
        emissive: '#f59e0b',
        emissiveIntensity: 1.15,
        roughness: 0.25,
      }),
    []
  );

  useEffect(() => () => activeKeyMat.dispose(), [activeKeyMat]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const rt = runtimeRef.current;
    const px = rt.playerPos.x;
    const py = rt.playerPos.y;
    const pz = rt.playerPos.z;

    let hitIdx = -1;
    if (rt.scene === 'doinu' && py < 0.75 && Math.abs(px) <= 2.45) {
      for (let i = 0; i < 11; i++) {
        const worldZ = 1.5 + (-8.5 + i * 1.65);
        if (Math.abs(pz - worldZ) <= 0.74) {
          hitIdx = i;
          break;
        }
      }
    }

    if (hitIdx !== -1 && hitIdx !== lastActiveKeyRef.current) {
      const freq = PIANO_WHITE_FREQS[hitIdx];
      AudioManager.playPianoNote(freq, 0.92, 0.42, 'piano');
      const worldZ = 1.5 + (-8.5 + hitIdx * 1.65);
      rt.fxQueue.push({
        x: THREE.MathUtils.clamp(px, -2.1, 2.1),
        y: 0.34,
        z: worldZ,
        color: '#fbbf24',
        kind: 'star',
      });
    }
    lastActiveKeyRef.current = hitIdx;

    for (let i = 0; i < 11; i++) {
      const target = i === hitIdx ? 1 : 0;
      keyPressRef.current[i] = THREE.MathUtils.damp(keyPressRef.current[i], target, 18, dt);
      const mesh = keyMeshRefs.current[i];
      if (mesh) {
        mesh.position.y = -keyPressRef.current[i] * 0.075;
        const desiredMat = keyPressRef.current[i] > 0.25 ? activeKeyMat : mats.pianoWhite;
        if (mesh.material !== desiredMat) {
          mesh.material = desiredMat;
        }
      }
    }
  });

  return (
    <group>
      {/* Floating warm honey-oak & sandstone musical amphitheater */}
      <mesh position={[0, -1.1, 0]} material={mats.warmOak} receiveShadow>
        <cylinderGeometry args={[22.8, 19.2, 2.2, 32]} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.gold}>
        <ringGeometry args={[21.5, 22.3, 40]} />
      </mesh>
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.sandstone}>
        <circleGeometry args={[16.5, 32]} />
      </mesh>

      {/* GIANT WALKABLE 3D PIANO KEYBOARD RUNWAY from Portal to Concert Stage (Live playable!) */}
      <group position={[0, 0.05, 1.5]}>
        {Array.from({ length: 11 }, (_, i) => {
          const kz = -8.5 + i * 1.65;
          const hasSharp = i % 7 !== 2 && i % 7 !== 6 && i < 10;
          return (
            <group key={i} position={[0, 0, kz]}>
              <mesh
                ref={(el) => {
                  keyMeshRefs.current[i] = el;
                }}
                material={mats.pianoWhite}
                receiveShadow
              >
                <boxGeometry args={[4.8, 0.1, 1.48]} />
              </mesh>
              {hasSharp && (
                <mesh position={[-1.05, 0.09, 0.82]} material={mats.pianoBlack}>
                  <boxGeometry args={[2.55, 0.14, 0.62]} />
                </mesh>
              )}
            </group>
          );
        })}
      </group>

      {/* Sculptural Golden Harp Wing Arches around the amphitheater rim */}
      {[-17, 17].map((hx, side) => (
        <group key={side} position={[hx, 0, -10]} rotation={[0, side === 0 ? 0.55 : -0.55, 0]}>
          <mesh position={[0, 4.8, 0]} material={mats.darkOak} castShadow>
            <boxGeometry args={[0.9, 9.6, 1.1]} />
          </mesh>
          <mesh
            position={[2.2 * (side === 0 ? 1 : -1), 9.2, 0]}
            rotation={[0, 0, side === 0 ? -0.35 : 0.35]}
            material={mats.gold}
            castShadow
          >
            <boxGeometry args={[5.4, 0.7, 0.9]} />
          </mesh>
          {[1, 2, 3, 4, 5].map((s) => (
            <mesh
              key={s}
              position={[(side === 0 ? 1 : -1) * (0.75 * s), 4.4 - s * 0.22, 0]}
              material={mats.gold}
            >
              <cylinderGeometry args={[0.04, 0.04, 8.6 - s * 0.45, 6]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Monumental Golden Harmonic Sculpture behind the stage */}
      <group ref={heroLandmarkRef} position={[0, 11.2, -25]}>
        <mesh material={mats.gold}>
          <torusGeometry args={[4.4, 0.32, 12, 36]} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]} material={mats.lanternGlow}>
          <torusGeometry args={[3.1, 0.2, 10, 32]} />
        </mesh>
        <mesh material={mats.lanternGlow}>
          <sphereGeometry args={[1.35, 16, 16]} />
        </mesh>
      </group>

      {/* Drifting golden-peach sunset cloud clusters around & below the island */}
      <group ref={floatingIslandsRef}>
        {outerRingNodes.map((n, i) => (
          <group key={i} position={[n.x, n.yOffset - 2.4, n.z]} scale={n.scale * 1.45}>
            <mesh material={mats.cloud}>
              <sphereGeometry args={[3.6, 12, 10]} />
            </mesh>
            <mesh position={[2.6, -0.5, 0.6]} material={mats.cloud}>
              <sphereGeometry args={[2.5, 10, 10]} />
            </mesh>
            <mesh position={[-2.5, -0.4, -0.6]} material={mats.cloud}>
              <sphereGeometry args={[2.7, 10, 10]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* NORTH STATION: Piano Gigante y Estudio Musical (Main Challenge) */}
      <group position={[0, 0, -12.2]}>
        <mesh position={[0, 0.35, 0]} material={mats.darkOak} castShadow receiveShadow>
          <cylinderGeometry args={[3.4, 3.8, 0.7, 24]} />
        </mesh>
        {/* Sculpted Concert Grand Piano */}
        <mesh position={[0, 1.35, -0.25]} material={mats.pianoBlack} castShadow>
          <boxGeometry args={[3.2, 0.55, 2.0]} />
        </mesh>
        <mesh position={[0, 2.05, -0.55]} rotation={[0.42, 0, 0]} material={mats.pianoBlack} castShadow>
          <boxGeometry args={[3.1, 0.1, 1.9]} />
        </mesh>
        <mesh position={[0, 1.25, 0.85]} material={mats.pianoWhite}>
          <boxGeometry args={[2.8, 0.18, 0.5]} />
        </mesh>
        <group ref={stationSpinNorthRef} position={[0, 3.05, 0]}>
          <mesh material={mats.gold}>
            <torusGeometry args={[0.68, 0.08, 8, 24]} />
          </mesh>
        </group>
        <mesh position={[0, 4.35, 0.25]}>
          <planeGeometry args={[4.4, 1.28]} />
          <meshStandardMaterial map={signs.north} roughness={0.35} />
        </mesh>
      </group>

      {/* EAST STATION: Máquina de Partituras e Instrumentos (Explainer) */}
      <group position={[12.2, 0, -2.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.55, 0]} material={mats.darkOak} castShadow receiveShadow>
          <boxGeometry args={[3.4, 1.1, 2.0]} />
        </mesh>
        {/* Glowing musical staff bars */}
        {[0, 1, 2, 3].map((row) => (
          <mesh key={row} position={[0, 1.45 + row * 0.28, 0]} material={mats.gold}>
            <boxGeometry args={[2.9, 0.05, 0.06]} />
          </mesh>
        ))}
        <group ref={stationSpinEastRef} position={[0, 2.75, 0]}>
          <mesh material={mats.cyanGlow}>
            <octahedronGeometry args={[0.48, 0]} />
          </mesh>
        </group>
        <mesh position={[0, 4.05, 0.2]}>
          <planeGeometry args={[4.4, 1.28]} />
          <meshStandardMaterial map={signs.east} roughness={0.35} />
        </mesh>
      </group>

      {/* WEST STATION: Oído Sinfónico — Basque Txalaparta & Sound Crystals (New Mini-Game) */}
      <group position={[-12.2, 0, -2.5]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.5, 0]} material={mats.darkOak} castShadow receiveShadow>
          <boxGeometry args={[3.4, 1.0, 2.0]} />
        </mesh>
        {[-1.0, -0.35, 0.35, 1.0].map((px, i) => (
          <mesh key={i} position={[px, 1.18, 0]} material={mats.warmOak} castShadow>
            <boxGeometry args={[0.42, 0.22, 1.75]} />
          </mesh>
        ))}
        <group ref={stationSpinWestRef} position={[0, 2.75, 0]}>
          <mesh material={mats.pinkGlow}>
            <dodecahedronGeometry args={[0.48, 0]} />
          </mesh>
        </group>
        <mesh position={[0, 4.05, 0.2]}>
          <planeGeometry args={[4.4, 1.28]} />
          <meshStandardMaterial map={signs.west} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

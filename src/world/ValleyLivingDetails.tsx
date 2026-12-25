import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SkyPreset } from '../types/world';
import { GALTZAGORRI_HIDEOUTS, groundHeightAt, riverCenterX } from '../systems/CollisionSystem';

interface ValleyLivingDetailsProps {
  foundGaltzagorris: string[];
  masteryScore: number;
  skyPreset: SkyPreset;
}

const GARLAND_SPANS: [[number, number, number], [number, number, number]][] = [
  // Bunting over the four gates of the square
  [[-3, 5.1, -15], [3, 5.1, -15]],
  [[-3, 5.1, 15], [3, 5.1, 15]],
  [[-15, 5.1, -3], [-15, 5.1, 3]],
  [[15, 5.1, -3], [15, 5.1, 3]],
];

const FLOWER_PLANTER_ANGLES = [0.42, 1.15, 1.99, 2.72, 3.56, 4.29, 5.13, 5.86];

/**
 * ValleyLivingDetails: Phase 3 diegetic valley life and Basque mythology!
 * - 6 mischievous red-capped Galtzagorri spirits hiding around Kimu Plaza & valley
 * - Progressive valley bloom reacting to player masteryScore (garlands, flower planters,
 *   sailing Basque txalupa on the animated river, and floating twilight lanterns).
 */
export const ValleyLivingDetails: React.FC<ValleyLivingDetailsProps> = ({
  foundGaltzagorris,
  masteryScore,
  skyPreset,
}) => {
  const galtzaRefs = useRef<(THREE.Group | null)[]>([]);
  const txalupaRef = useRef<THREE.Group>(null);
  const lanternsRef = useRef<THREE.Group>(null);

  const mats = useMemo(
    () => ({
      crimson: new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.55 }),
      cream: new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.7 }),
      skin: new THREE.MeshStandardMaterial({ color: '#f2c7a5', roughness: 0.65 }),
      eye: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.2 }),
      lanternGlow: new THREE.MeshStandardMaterial({
        color: '#fde047',
        emissive: '#f59e0b',
        emissiveIntensity: 1.55,
        roughness: 0.25,
      }),
      wood: new THREE.MeshStandardMaterial({ color: '#784829', roughness: 0.78 }),
      sail: new THREE.MeshStandardMaterial({ color: '#fffbeb', roughness: 0.65, side: THREE.DoubleSide }),
      leaf: new THREE.MeshStandardMaterial({ color: '#22a667', roughness: 0.7 }),
      pennantGold: new THREE.MeshStandardMaterial({ color: '#fbbf24', roughness: 0.5, side: THREE.DoubleSide }),
      pennantTeal: new THREE.MeshStandardMaterial({ color: '#2ea873', roughness: 0.5, side: THREE.DoubleSide }),
      pennantCoral: new THREE.MeshStandardMaterial({ color: '#f43f5e', roughness: 0.5, side: THREE.DoubleSide }),
      pennantSky: new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.5, side: THREE.DoubleSide }),
      cord: new THREE.MeshStandardMaterial({ color: '#5c4632', roughness: 0.9 }),
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  const pennantMats = useMemo(
    () => [mats.pennantCoral, mats.pennantGold, mats.pennantTeal, mats.pennantSky],
    [mats]
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // 1. Animate remaining hidden Galtzagorris with lively hops & peeking twists
    for (let i = 0; i < GALTZAGORRI_HIDEOUTS.length; i++) {
      const grp = galtzaRefs.current[i];
      if (!grp) continue;
      const hop = Math.abs(Math.sin(t * 3.4 + i * 1.35)) * 0.22;
      const baseY = grp.userData.baseY as number;
      grp.position.y = baseY + hop;
      grp.rotation.y = Math.sin(t * 1.9 + i * 2.1) * 0.65;
    }

    // 2. Sailing Basque Txalupa gliding peacefully along the river curve
    if (txalupaRef.current) {
      const phase = (t * 0.08) % 1;
      // Gently patrol north & south sections clear of the bridge center (-36..36)
      const z = Math.sin(phase * Math.PI * 2) * 32;
      const dz = Math.cos(phase * Math.PI * 2) * 32;
      const x = riverCenterX(z);
      const aheadZ = z + (dz >= 0 ? 1.5 : -1.5);
      const aheadX = riverCenterX(aheadZ);
      txalupaRef.current.position.set(x, -0.05 + Math.sin(t * 2.6) * 0.05, z);
      txalupaRef.current.rotation.y = Math.atan2(aheadX - x, aheadZ - z);
      txalupaRef.current.rotation.z = Math.sin(t * 2.1) * 0.06;
    }

    // 3. Drifting golden sky lanterns at high mastery
    if (lanternsRef.current) {
      lanternsRef.current.children.forEach((child, idx) => {
        const cycle = (t * 0.055 + idx * 0.14) % 1;
        const a = idx * 0.9 + t * 0.08;
        const r = 13 + (idx % 3) * 7.5;
        child.position.set(Math.cos(a) * r, 4.5 + cycle * 15, Math.sin(a) * r);
        const fadeScale = Math.sin(cycle * Math.PI);
        child.scale.setScalar(Math.max(0.05, fadeScale));
      });
    }
  });

  const showGarlands = masteryScore >= 1;
  const showPlanters = masteryScore >= 2;
  const showTxalupa = masteryScore >= 3;
  const showSkyLanterns = masteryScore >= 4 || skyPreset === 'night' || skyPreset === 'sunset';

  return (
    <group name="valley-living-details">
      {/* 6 MISCHIEVOUS HIDDEN BASQUE GALTZAGORRIS */}
      {GALTZAGORRI_HIDEOUTS.map((g, idx) => {
        if (foundGaltzagorris.includes(g.id)) return null;
        const gy = groundHeightAt(g.x, g.z, 'exterior');
        return (
          <group
            key={g.id}
            position={[g.x, gy, g.z]}
            userData={{ baseY: gy }}
            ref={(el) => {
              galtzaRefs.current[idx] = el;
            }}
          >
            {/* Tiny crimson breeches & tunic */}
            <mesh position={[0, 0.24, 0]} material={mats.crimson} castShadow>
              <cylinderGeometry args={[0.14, 0.19, 0.34, 10]} />
            </mesh>
            {/* Cream waistcoat trim */}
            <mesh position={[0, 0.34, 0]} material={mats.cream}>
              <cylinderGeometry args={[0.15, 0.15, 0.12, 10]} />
            </mesh>
            {/* Cheerful head */}
            <mesh position={[0, 0.52, 0]} material={mats.skin} castShadow>
              <sphereGeometry args={[0.15, 12, 10]} />
            </mesh>
            {/* Eyes */}
            <mesh position={[-0.05, 0.54, 0.13]} material={mats.eye}>
              <sphereGeometry args={[0.022, 6, 6]} />
            </mesh>
            <mesh position={[0.05, 0.54, 0.13]} material={mats.eye}>
              <sphereGeometry args={[0.022, 6, 6]} />
            </mesh>
            {/* Iconic pointed red Basque cap */}
            <mesh position={[0, 0.74, -0.02]} rotation={[-0.18, 0, 0]} material={mats.crimson} castShadow>
              <coneGeometry args={[0.17, 0.36, 10]} />
            </mesh>
            {/* Glowing firefly lantern held beside them so curious players spot them */}
            <mesh position={[0.25, 0.44, 0.14]} material={mats.lanternGlow}>
              <octahedronGeometry args={[0.11, 0]} />
            </mesh>
          </group>
        );
      })}

      {/* MASTERY TIER 1+: FESTIVE PLAZA BUNTING GARLANDS */}
      {showGarlands && (
        <group name="valley-bloom-garlands">
          {GARLAND_SPANS.map(([a, b], sIdx) => (
            <group key={sIdx}>
              {Array.from({ length: 7 }, (_, i) => {
                const k = (i + 1) / 8;
                const sag = Math.sin(k * Math.PI) * 0.65;
                const px = THREE.MathUtils.lerp(a[0], b[0], k);
                const py = THREE.MathUtils.lerp(a[1], b[1], k) - sag;
                const pz = THREE.MathUtils.lerp(a[2], b[2], k);
                const yaw = Math.atan2(b[0] - a[0], b[2] - a[2]);
                return (
                  <mesh
                    key={i}
                    position={[px, py, pz]}
                    rotation={[0, yaw, Math.PI]}
                    material={pennantMats[(i + sIdx) % pennantMats.length]}
                  >
                    <coneGeometry args={[0.18, 0.34, 3]} />
                  </mesh>
                );
              })}
            </group>
          ))}
        </group>
      )}

      {/* MASTERY TIER 2+: BLOOMING BASQUE FLOWER PLANTERS AROUND KIMU PLAZA */}
      {showPlanters && (
        <group name="valley-bloom-planters">
          {FLOWER_PLANTER_ANGLES.map((ang, idx) => {
            const x = Math.cos(ang) * 16.7;
            const z = Math.sin(ang) * 16.7;
            return (
              <group key={idx} position={[x, 0, z]}>
                <mesh position={[0, 0.24, 0]} material={mats.wood} castShadow receiveShadow>
                  <cylinderGeometry args={[0.42, 0.32, 0.48, 8]} />
                </mesh>
                <mesh position={[0, 0.56, 0]} material={mats.leaf} castShadow>
                  <dodecahedronGeometry args={[0.42, 0]} />
                </mesh>
                <mesh position={[0.14, 0.84, 0.08]} material={pennantMats[idx % pennantMats.length]}>
                  <sphereGeometry args={[0.12, 8, 8]} />
                </mesh>
                <mesh position={[-0.14, 0.8, -0.06]} material={pennantMats[(idx + 1) % pennantMats.length]}>
                  <sphereGeometry args={[0.1, 8, 8]} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {/* MASTERY TIER 3+: SAILING BASQUE TXALUPA ON THE ANIMATED RIVER */}
      {showTxalupa && (
        <group ref={txalupaRef} name="valley-bloom-txalupa">
          <mesh position={[0, 0.18, 0]} material={mats.wood} castShadow>
            <boxGeometry args={[1.05, 0.36, 2.7]} />
          </mesh>
          <mesh position={[0, 0.22, 1.55]} rotation={[Math.PI / 2, 0, 0]} material={mats.crimson}>
            <coneGeometry args={[0.52, 0.85, 4]} />
          </mesh>
          <mesh position={[0, 1.35, 0.1]} material={mats.wood}>
            <cylinderGeometry args={[0.045, 0.06, 2.3, 8]} />
          </mesh>
          <mesh position={[0.12, 1.45, -0.25]} rotation={[0, 0.18, 0]} material={mats.sail}>
            <planeGeometry args={[0.95, 1.55]} />
          </mesh>
          <mesh position={[0, 2.55, 0.1]} material={mats.lanternGlow}>
            <sphereGeometry args={[0.1, 8, 8]} />
          </mesh>
        </group>
      )}

      {/* MASTERY TIER 4+ OR TWILIGHT/NIGHT: FLOATING GOLDEN VALLEY LANTERNS */}
      {showSkyLanterns && (
        <group ref={lanternsRef} name="valley-bloom-lanterns">
          {Array.from({ length: 8 }, (_, idx) => (
            <mesh key={idx} material={mats.lanternGlow}>
              <cylinderGeometry args={[0.18, 0.14, 0.32, 8]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

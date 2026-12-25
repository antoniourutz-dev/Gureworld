import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ARENA_RACE_RINGS,
  BOUNCE_PADS,
  COLLECTIBLE_STARS,
  MUSICAL_STONES,
  PARKOUR_PLATFORMS,
} from '../systems/CollisionSystem';
import { sonora } from './villagePlan';
import { ProceduralTextureSet } from './ProceduralTextures';
import { WorldRuntimeState } from './RuntimeBridge';

interface FunZones3DProps {
  textures: ProceduralTextureSet;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  collectedStars: string[];
  arenaRaceActive: boolean;
  arenaRaceRingIndex: number;
}

/**
 * FunZones3D: Interactive physical play zones in the open world:
 * 1. Jolas Parkea (elevated timber-and-stone sky platforms + kinetic bounce pads)
 * 2. Plaza Sonora (pentatonic musical stepping stones that light up & sing when stepped on)
 * 3. 12 Collectible Knowledge Stars floating across landmarks
 * 4. IkasiGune Arena Timed Energy Ring Run (8 glowing hoops + start totem)
 */
export const FunZones3D: React.FC<FunZones3DProps> = ({
  textures,
  runtimeRef,
  collectedStars,
  arenaRaceActive,
  arenaRaceRingIndex,
}) => {
  const starsGroupRef = useRef<THREE.Group>(null);
  const bounceGroupRef = useRef<THREE.Group>(null);
  const stonesGroupRef = useRef<THREE.Group>(null);
  const activeRingRef = useRef<THREE.Mesh>(null);
  const totemCrystalRef = useRef<THREE.Mesh>(null);

  const mats = useMemo(
    () => ({
      timber: new THREE.MeshStandardMaterial({
        map: textures.timber,
        bumpMap: textures.timberBump,
        bumpScale: 0.05,
        color: '#c9976c',
        roughness: 0.7,
        metalness: 0.05,
      }),
      stone: new THREE.MeshStandardMaterial({
        map: textures.limestone,
        bumpMap: textures.limestoneBump,
        bumpScale: 0.07,
        color: '#e5dfd3',
        roughness: 0.82,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#eab308',
        roughness: 0.24,
        metalness: 0.85,
      }),
      starCore: new THREE.MeshStandardMaterial({
        color: '#fde047',
        emissive: '#f59e0b',
        emissiveIntensity: 1.25,
        roughness: 0.16,
        metalness: 0.65,
      }),
      starRing: new THREE.MeshStandardMaterial({
        color: '#6ee7b7',
        emissive: '#10b981',
        emissiveIntensity: 0.95,
        roughness: 0.22,
      }),
      starHalo: new THREE.MeshBasicMaterial({
        color: '#fef08a',
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      }),
      ringActive: new THREE.MeshStandardMaterial({
        color: '#fbbf24',
        emissive: '#f59e0b',
        emissiveIntensity: 1.5,
        roughness: 0.18,
      }),
      ringBeam: new THREE.MeshBasicMaterial({
        color: '#fbbf24',
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      }),
      ringWaiting: new THREE.MeshStandardMaterial({
        color: '#64748b',
        roughness: 0.5,
        transparent: true,
        opacity: 0.4,
      }),
      ringDone: new THREE.MeshStandardMaterial({
        color: '#34d399',
        emissive: '#10b981',
        emissiveIntensity: 0.9,
        roughness: 0.3,
      }),
      totemBase: new THREE.MeshStandardMaterial({
        color: '#2c3945',
        roughness: 0.4,
        metalness: 0.7,
      }),
      totemGem: new THREE.MeshStandardMaterial({
        color: '#f87171',
        emissive: '#dc2626',
        emissiveIntensity: 1.1,
        roughness: 0.2,
      }),
    }),
    [textures]
  );

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const rt = runtimeRef.current;

    // Spin & float uncollected Knowledge Stars
    if (starsGroupRef.current) {
      starsGroupRef.current.children.forEach((child, idx) => {
        child.rotation.y = t * 1.6 + idx;
        child.position.y =
          (child.userData.baseY as number) + Math.sin(t * 2.8 + idx * 0.9) * 0.22;
      });
    }

    // Bounce pad spring animation
    if (rt.bounceRecoilTimer > 0) {
      rt.bounceRecoilTimer = Math.max(0, rt.bounceRecoilTimer - dt);
    }
    if (bounceGroupRef.current) {
      bounceGroupRef.current.children.forEach((padGroup) => {
        const padId = padGroup.userData.padId as string;
        const topDisc = padGroup.children[1];
        if (!topDisc) return;
        const isBouncing = rt.lastBouncePadId === padId && rt.bounceRecoilTimer > 0;
        const springLift = isBouncing
          ? Math.sin((rt.bounceRecoilTimer / 0.35) * Math.PI) * 0.42
          : Math.sin(t * 3.0) * 0.04;
        topDisc.position.y = 0.22 + springLift;
      });
    }

    // Musical stepping stones glow depression when stepped on
    if (rt.musicalStoneFlashTimer > 0) {
      rt.musicalStoneFlashTimer = Math.max(0, rt.musicalStoneFlashTimer - dt);
    }
    if (stonesGroupRef.current) {
      stonesGroupRef.current.children.forEach((stoneMesh) => {
        const stoneId = stoneMesh.userData.stoneId as string;
        const isLit = rt.activeMusicalStoneId === stoneId && rt.musicalStoneFlashTimer > 0;
        const targetY = isLit ? 0.03 : 0.11;
        stoneMesh.position.y = THREE.MathUtils.damp(stoneMesh.position.y, targetY, 18, dt);
        const targetScale = isLit ? 1.12 : 1.0;
        stoneMesh.scale.x = THREE.MathUtils.damp(stoneMesh.scale.x, targetScale, 15, dt);
        stoneMesh.scale.z = THREE.MathUtils.damp(stoneMesh.scale.z, targetScale, 15, dt);
      });
    }

    if (activeRingRef.current) {
      activeRingRef.current.rotation.z += dt * 2.1;
    }

    if (totemCrystalRef.current) {
      totemCrystalRef.current.rotation.y += dt * 1.4;
      totemCrystalRef.current.position.y = 2.55 + Math.sin(t * 2.5) * 0.16;
    }
  });

  return (
    <group name="fun-zones-3d">
      {/* ================================================================
          1. JOLAS PARKEA — ELEVATED SKY PLATFORMS
         ================================================================ */}
      <group name="jolas-parkea-platforms">
        {PARKOUR_PLATFORMS.map((p) => (
          <group key={p.id} position={[p.x, 0, p.z]}>
            {/* Timber & stone floating platform deck */}
            <mesh
              position={[0, p.topY - p.thickness / 2, 0]}
              material={mats.timber}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[p.halfW * 2, p.thickness, p.halfD * 2]} />
            </mesh>
            {/* Brass trim rim for strong visual readability */}
            <mesh position={[0, p.topY - p.thickness * 0.9, 0]} material={mats.brass}>
              <boxGeometry args={[p.halfW * 2 + 0.12, 0.1, p.halfD * 2 + 0.12]} />
            </mesh>
            {/* Slim central limestone pillar grounding it stylishly */}
            <mesh position={[0, (p.topY - p.thickness) / 2, 0]} material={mats.stone} castShadow>
              <cylinderGeometry args={[0.32, 0.48, Math.max(0.4, p.topY - p.thickness), 10]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================================================================
          2. KINETIC BOUNCE PADS (TRAMPOLINES DE IMPULSO)
         ================================================================ */}
      <group ref={bounceGroupRef} name="kinetic-bounce-pads">
        {BOUNCE_PADS.map((pad) => (
          <group key={pad.id} position={[pad.x, pad.y, pad.z]} userData={{ padId: pad.id }}>
            {/* Ground stone ring base */}
            <mesh position={[0, 0.08, 0]} material={mats.stone} receiveShadow>
              <cylinderGeometry args={[pad.radius + 0.18, pad.radius + 0.28, 0.18, 20]} />
            </mesh>
            {/* Glowing kinetic spring top disc */}
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[pad.radius * 0.88, pad.radius * 0.94, 0.16, 20]} />
              <meshStandardMaterial
                color={pad.color}
                emissive={pad.color}
                emissiveIntensity={0.85}
                roughness={0.22}
                metalness={0.35}
              />
            </mesh>
            {/* Upward chevron halo */}
            <mesh position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[pad.radius * 0.52, 0.05, 8, 20]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive={pad.color}
                emissiveIntensity={1.2}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================================================================
          3. PLAZA SONORA — PENTATONIC MUSICAL STEPPING STONES + MELODY PLAQUE
         ================================================================ */}
      <mesh position={[sonora.x, 0.04, 0]} receiveShadow material={mats.stone}>
        <cylinderGeometry args={[sonora.r - 0.2, sonora.r, 0.06, 40]} />
      </mesh>
      <mesh position={[sonora.x, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[sonora.r - 0.75, sonora.r - 0.35, 48]} />
        <meshStandardMaterial color="#c455e6" roughness={0.6} />
      </mesh>
      <group ref={stonesGroupRef} name="musical-stepping-stones">
        {MUSICAL_STONES.map((stone) => (
          <mesh
            key={stone.id}
            position={[stone.x, 0.11, stone.z]}
            userData={{ stoneId: stone.id }}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[stone.radius, stone.radius + 0.12, 0.22, 18]} />
            <meshStandardMaterial
              color={stone.color}
              emissive={stone.color}
              emissiveIntensity={0.45}
              roughness={0.35}
              metalness={0.18}
            />
          </mesh>
        ))}
      </group>
      {/* Harmonic Clue Totem showing the 4 secret colors (Do Red -> Mi Green -> Sol Blue -> La Purple) */}
      <group position={[sonora.x + 3.4, 0, -2.6]} name="plaza-sonora-totem">
        <mesh position={[0, 1.0, 0]} material={mats.timber} castShadow>
          <boxGeometry args={[0.38, 2.0, 0.38]} />
        </mesh>
        {['#ef4444', '#10b981', '#3b82f6', '#a855f7'].map((col, idx) => (
          <mesh key={idx} position={[0.21, 1.72 - idx * 0.34, 0]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.95} />
          </mesh>
        ))}
      </group>

      {/* ================================================================
          4. 12 COLLECTIBLE KNOWLEDGE STARS
         ================================================================ */}
      <group ref={starsGroupRef} name="collectible-knowledge-stars">
        {COLLECTIBLE_STARS.filter((s) => !collectedStars.includes(s.id)).map((star) => (
          <group
            key={star.id}
            position={[star.x, star.y, star.z]}
            userData={{ baseY: star.y }}
          >
            <mesh material={mats.starCore} castShadow>
              <octahedronGeometry args={[0.42, 0]} />
            </mesh>
            <mesh material={mats.starHalo}>
              <sphereGeometry args={[0.72, 12, 12]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.starRing}>
              <torusGeometry args={[0.66, 0.048, 8, 24]} />
            </mesh>
            <mesh rotation={[Math.PI / 3, Math.PI / 4, 0]} material={mats.starCore}>
              <torusGeometry args={[0.84, 0.025, 6, 22]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================================================================
          5. IKASIGUNE ARENA — START TOTEM & TIMED RACE RINGS
         ================================================================ */}
      <group name="arena-race-course">
        {/* Interactive Start Totem at Arena south court */}
        <group position={[0, 0, -91.5]}>
          <mesh position={[0, 0.95, 0]} material={mats.totemBase} castShadow>
            <cylinderGeometry args={[0.42, 0.62, 1.9, 12]} />
          </mesh>
          <mesh ref={totemCrystalRef} position={[0, 2.55, 0]} material={mats.totemGem}>
            <octahedronGeometry args={[0.46, 0]} />
          </mesh>
        </group>

        {/* 8 Glowing Energy Rings when Arena Race is active */}
        {arenaRaceActive &&
          ARENA_RACE_RINGS.map(([rx, ry, rz], idx) => {
            const isCurrent = idx === arenaRaceRingIndex;
            const isPassed = idx < arenaRaceRingIndex;
            return (
              <group key={idx} position={[rx, ry, rz]}>
                <mesh
                  ref={isCurrent ? activeRingRef : undefined}
                  scale={isCurrent ? 1.18 : 0.85}
                  material={
                    isCurrent ? mats.ringActive : isPassed ? mats.ringDone : mats.ringWaiting
                  }
                >
                  <torusGeometry args={[1.45, 0.14, 10, 28]} />
                </mesh>
                {isCurrent && (
                  <mesh position={[0, 5.5, 0]} material={mats.ringBeam}>
                    <cylinderGeometry args={[0.22, 0.65, 11, 12, 1, true]} />
                  </mesh>
                )}
              </group>
            );
          })}
      </group>
    </group>
  );
};

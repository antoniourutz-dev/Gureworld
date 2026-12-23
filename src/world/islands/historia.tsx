import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioManager } from '../../systems/AudioManager';
import { HISTORIA_ERAS } from '../biomeToys';
import type { Landscape } from '../ThemedWorldsScene';

export default function Realm({
  language,
  runtimeRef,
  skyDomeMat,
  sunLightRef,
  onBiomeToySolved,
  onBiomeToyToast,
  heroLandmarkRef,
  stationSpinNorthRef,
  stationSpinEastRef,
  stationSpinWestRef,
  signs,
  mats,
}: Landscape) {
  const { scene } = useThree();
  const needleRef = useRef<THREE.Group>(null);
  const padRefs = useRef<(THREE.Mesh | null)[]>([]);
  const visitedRef = useRef<Set<string>>(new Set());
  const activeEraIdxRef = useRef(-1);
  const lastHitIdxRef = useRef(-1);
  const solvedRef = useRef(false);
  const cbRef = useRef({ onBiomeToySolved, onBiomeToyToast, language });
  cbRef.current = { onBiomeToySolved, onBiomeToyToast, language };

  const eraTargets = useMemo(
    () => ({
      top: new THREE.Color('#1e3a5f'),
      mid: new THREE.Color('#d97706'),
      horizon: new THREE.Color('#fef3c7'),
      sun: new THREE.Color('#fde68a'),
      angle: 0,
    }),
    []
  );

  const eraMats = useMemo(
    () =>
      HISTORIA_ERAS.map((era) => ({
        idle: new THREE.MeshStandardMaterial({
          color: '#3f2e21',
          emissive: era.color,
          emissiveIntensity: 0.32,
          roughness: 0.42,
        }),
        lit: new THREE.MeshStandardMaterial({
          color: era.color,
          emissive: era.color,
          emissiveIntensity: 1.25,
          roughness: 0.22,
        }),
      })),
    []
  );

  useEffect(() => {
    return () => {
      eraMats.forEach((m) => {
        m.idle.dispose();
        m.lit.dispose();
      });
    };
  }, [eraMats]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const rt = runtimeRef.current;

    let hitIdx = -1;
    if (rt.scene === 'historia' && rt.playerPos.y < 0.85) {
      for (let i = 0; i < HISTORIA_ERAS.length; i++) {
        const era = HISTORIA_ERAS[i];
        const dx = rt.playerPos.x - era.x;
        const dz = rt.playerPos.z - era.z;
        if (dx * dx + dz * dz <= 1.45 * 1.45) {
          hitIdx = i;
          break;
        }
      }
    }

    if (hitIdx !== -1 && hitIdx !== lastHitIdxRef.current) {
      const era = HISTORIA_ERAS[hitIdx];
      activeEraIdxRef.current = hitIdx;
      const isNew = !visitedRef.current.has(era.id);
      visitedRef.current.add(era.id);
      eraTargets.top.set(era.skyTop);
      eraTargets.mid.set(era.skyMid);
      eraTargets.horizon.set(era.skyHorizon);
      eraTargets.sun.set(era.sunColor);
      eraTargets.angle = era.angle;

      AudioManager.playPianoNote(era.freq, 0.95, 0.48, 'piano');
      rt.fxQueue.push({ x: era.x, y: 0.55, z: era.z, color: era.color, kind: 'star' });
      const l = cbRef.current.language;
      cbRef.current.onBiomeToyToast?.(
        `☀ ${era.name[l]} (${visitedRef.current.size}/${HISTORIA_ERAS.length})`,
        era.hint[l]
      );
      if (isNew && visitedRef.current.size >= HISTORIA_ERAS.length && !solvedRef.current) {
        solvedRef.current = true;
        AudioManager.playSuccess();
        rt.fxQueue.push({ x: 0, y: 1.8, z: 0, color: '#fde047', kind: 'ring' });
        cbRef.current.onBiomeToySolved?.('historia_sundial');
      }
    }
    lastHitIdxRef.current = hitIdx;

    // Smoothly morph Historia's sky dome, fog, sun tint, and central Sundial needle!
    if (activeEraIdxRef.current !== -1) {
      const lerpFactor = 1 - Math.exp(-3.2 * dt);
      skyDomeMat.uniforms.uTop.value.lerp(eraTargets.top, lerpFactor);
      skyDomeMat.uniforms.uMid.value.lerp(eraTargets.mid, lerpFactor);
      skyDomeMat.uniforms.uHorizon.value.lerp(eraTargets.horizon, lerpFactor);
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(eraTargets.horizon, lerpFactor);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(eraTargets.horizon, lerpFactor);
      }
      if (sunLightRef.current) {
        sunLightRef.current.color.lerp(eraTargets.sun, lerpFactor);
      }
      if (needleRef.current) {
        let diff = (eraTargets.angle - needleRef.current.rotation.y) % (Math.PI * 2);
        if (diff > Math.PI) diff -= Math.PI * 2;
        if (diff < -Math.PI) diff += Math.PI * 2;
        needleRef.current.rotation.y += diff * (1 - Math.exp(-6.5 * dt));
      }
    }

    for (let i = 0; i < HISTORIA_ERAS.length; i++) {
      const era = HISTORIA_ERAS[i];
      const lit = visitedRef.current.has(era.id);
      const pad = padRefs.current[i];
      if (pad) {
        const desired = lit ? eraMats[i].lit : eraMats[i].idle;
        if (pad.material !== desired) pad.material = desired;
        const pulse = activeEraIdxRef.current === i ? 1.1 : 1 + Math.sin(t * 2.8 + i) * 0.04;
        pad.scale.set(pulse, 1, pulse);
      }
    }
  });

  return (
    <group>
      {/* Main warm travertine & sandstone citadel plateau */}
      <mesh position={[0, -1.1, 0]} material={mats.travertine} receiveShadow>
        <cylinderGeometry args={[23.2, 20.5, 2.2, 32]} />
      </mesh>
      <mesh position={[0, -3.5, 0]} material={mats.terracottaTile}>
        <cylinderGeometry args={[20.2, 16.0, 3.0, 20]} />
      </mesh>
      {/* Concentric Golden Chronology Floor Rings & Cardinal Sun Dial */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.gold}>
        <ringGeometry args={[21.4, 22.1, 36]} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.gold}>
        <ringGeometry args={[5.8, 6.25, 28]} />
      </mesh>
      <mesh position={[0, 0.028, 1.5]} rotation={[-Math.PI / 2, 0, 0]} material={mats.sandstone}>
        <planeGeometry args={[2.8, 26]} />
      </mesh>
      <mesh position={[0, 0.028, -2.5]} rotation={[-Math.PI / 2, 0, 0]} material={mats.sandstone}>
        <planeGeometry args={[23, 2.5]} />
      </mesh>
      {/* Central Interactive 5-Era Sundial Gnomon Obelisk & Rotating Golden Needle */}
      <mesh position={[0, 0.2, 0]} material={mats.travertine} castShadow>
        <cylinderGeometry args={[1.4, 1.65, 0.4, 16]} />
      </mesh>
      <mesh position={[0, 1.15, 0]} rotation={[0.22, 0, 0]} material={mats.gold} castShadow>
        <coneGeometry args={[0.28, 1.75, 4]} />
      </mesh>
      <group ref={needleRef} position={[0, 0.46, 0]} name="historia-sundial-needle">
        <mesh position={[0, 0, 1.75]} rotation={[Math.PI / 2, 0, 0]} material={mats.gold}>
          <coneGeometry args={[0.2, 3.5, 6]} />
        </mesh>
      </group>

      {/* DIEGETIC 3D TOY: 5 HISTORICAL ERA MEDALLIONS AROUND THE SUNDIAL */}
      <group name="historia-5-eras-toy">
        {HISTORIA_ERAS.map((era, i) => (
          <group key={era.id} position={[era.x, 0, era.z]}>
            <mesh
              ref={(el) => {
                padRefs.current[i] = el;
              }}
              position={[0, 0.07, 0]}
              material={eraMats[i].idle}
              receiveShadow
            >
              <cylinderGeometry args={[1.12, 1.26, 0.14, 12]} />
            </mesh>
            <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.gold}>
              <ringGeometry args={[0.85, 1.05, 16]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* NW Quadrant Landmark: Ancient Egyptian Sandstone Pyramid & Obelisk */}
      <group position={[-14.5, 0, -13.5]} rotation={[0, 0.4, 0]}>
        <mesh position={[0, 2.4, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.sandstone} castShadow>
          <coneGeometry args={[3.6, 4.8, 4]} />
        </mesh>
        <mesh position={[0, 4.65, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.gold}>
          <coneGeometry args={[0.58, 0.85, 4]} />
        </mesh>
        <mesh position={[3.2, 2.2, 1.6]} material={mats.travertine} castShadow>
          <cylinderGeometry args={[0.28, 0.48, 4.4, 4]} />
        </mesh>
      </group>

      {/* NE Quadrant Landmark: Roman Aqueduct Double Arches */}
      <group position={[14.5, 0, -13.5]} rotation={[0, -0.5, 0]}>
        {[-2.4, 0, 2.4].map((ax, i) => (
          <mesh key={i} position={[ax, 2.2, 0]} material={mats.travertine} castShadow>
            <boxGeometry args={[0.75, 4.4, 0.9]} />
          </mesh>
        ))}
        <mesh position={[0, 4.5, 0]} material={mats.terracottaTile} castShadow>
          <boxGeometry args={[6.4, 0.65, 1.1]} />
        </mesh>
        <mesh position={[-1.2, 3.6, 0]} material={mats.travertine}>
          <torusGeometry args={[1.05, 0.28, 8, 16, Math.PI]} />
        </mesh>
        <mesh position={[1.2, 3.6, 0]} material={mats.travertine}>
          <torusGeometry args={[1.05, 0.28, 8, 16, Math.PI]} />
        </mesh>
      </group>

      {/* SW Quadrant Landmark: Prehistoric Dolmen Sanctuary */}
      <group position={[-14.2, 0, 10.5]} rotation={[0, 0.6, 0]}>
        <mesh position={[-1.2, 1.4, 0]} material={mats.ancientStone} castShadow>
          <boxGeometry args={[0.65, 2.8, 1.1]} />
        </mesh>
        <mesh position={[1.2, 1.4, 0]} material={mats.ancientStone} castShadow>
          <boxGeometry args={[0.65, 2.8, 1.1]} />
        </mesh>
        <mesh position={[0, 3.05, 0]} material={mats.ancientStone} castShadow>
          <boxGeometry args={[3.9, 0.62, 1.75]} />
        </mesh>
      </group>

      {/* SE Quadrant Landmark: Medieval & Renaissance Clock Keep */}
      <group position={[14.2, 0, 10.5]} rotation={[0, -0.6, 0]}>
        <mesh position={[0, 2.4, 0]} material={mats.travertine} castShadow>
          <cylinderGeometry args={[1.65, 1.85, 4.8, 8]} />
        </mesh>
        <mesh position={[0, 5.4, 0]} material={mats.terracottaTile} castShadow>
          <coneGeometry args={[2.1, 1.7, 8]} />
        </mesh>
      </group>

      {/* Giant Rotating Brass Armillary Sphere Monument on North Horizon */}
      <group ref={heroLandmarkRef} position={[0, 11.2, -25.5]}>
        <mesh material={mats.lanternGlow}>
          <sphereGeometry args={[1.45, 16, 16]} />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0.2, 0]} material={mats.gold}>
          <torusGeometry args={[3.4, 0.22, 10, 36]} />
        </mesh>
        <mesh rotation={[-Math.PI / 3, -0.4, 0]} material={mats.cyanGlow}>
          <torusGeometry args={[4.4, 0.16, 10, 36]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.gold}>
          <torusGeometry args={[5.2, 0.14, 10, 36]} />
        </mesh>
      </group>

      {/* NORTH STATION: Telar del Tiempo (Main Timeline Challenge) */}
      <group position={[0, 0, -12.2]}>
        <mesh position={[0, 0.55, 0]} material={mats.travertine} castShadow receiveShadow>
          <cylinderGeometry args={[2.4, 2.7, 1.1, 8]} />
        </mesh>
        {[-1.2, 1.2].map((px, i) => (
          <mesh key={i} position={[px, 1.7, 0]} material={mats.darkOak} castShadow>
            <boxGeometry args={[0.28, 1.8, 0.28]} />
          </mesh>
        ))}
        <mesh position={[0, 2.55, 0]} material={mats.gold} castShadow>
          <boxGeometry args={[2.9, 0.24, 0.42]} />
        </mesh>
        <group ref={stationSpinNorthRef} position={[0, 3.05, 0]}>
          <mesh material={mats.gold}>
            <octahedronGeometry args={[0.48, 0]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.cyanGlow}>
            <torusGeometry args={[0.78, 0.06, 8, 24]} />
          </mesh>
        </group>
        <mesh position={[0, 4.35, 0.2]}>
          <planeGeometry args={[5.1, 1.4]} />
          <meshStandardMaterial map={signs.north} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* EAST STATION: Máquina de las 5 Eras (Explainer) */}
      <group position={[12.2, 0, -2.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.55, 0]} material={mats.travertine} castShadow receiveShadow>
          <boxGeometry args={[3.5, 1.1, 2.3]} />
        </mesh>
        {[-1.0, 0, 1.0].map((px, i) => (
          <mesh key={i} position={[px, 1.5, 0]} material={mats.gold} castShadow>
            <cylinderGeometry args={[0.32, 0.36, 0.9, 10]} />
          </mesh>
        ))}
        <group ref={stationSpinEastRef} position={[0, 2.85, 0]}>
          <mesh material={mats.cyanGlow}>
            <icosahedronGeometry args={[0.46, 0]} />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0, 0]} material={mats.gold}>
            <torusGeometry args={[0.76, 0.06, 8, 22]} />
          </mesh>
        </group>
        <mesh position={[0, 4.15, 0.2]}>
          <planeGeometry args={[4.8, 1.35]} />
          <meshStandardMaterial map={signs.east} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* WEST STATION: Detective de Reliquias e Inventos (Mini-Game) */}
      <group position={[-12.2, 0, -2.5]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.48, 0]} material={mats.terracottaTile} castShadow receiveShadow>
          <cylinderGeometry args={[2.1, 2.4, 0.96, 8]} />
        </mesh>
        <mesh position={[0, 1.35, 0]} material={mats.travertine} castShadow>
          <boxGeometry args={[1.65, 0.9, 1.2]} />
        </mesh>
        <group ref={stationSpinWestRef} position={[0, 2.95, 0]}>
          <mesh material={mats.pinkGlow}>
            <octahedronGeometry args={[0.46, 0]} />
          </mesh>
          <mesh rotation={[0, Math.PI / 4, Math.PI / 2]} material={mats.gold}>
            <torusGeometry args={[0.76, 0.06, 8, 22]} />
          </mesh>
        </group>
        <mesh position={[0, 4.25, 0.2]}>
          <planeGeometry args={[4.8, 1.35]} />
          <meshStandardMaterial map={signs.west} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

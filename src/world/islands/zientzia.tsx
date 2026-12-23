import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioManager } from '../../systems/AudioManager';
import { ZIENTZIA_CONSTELLATIONS } from '../biomeToys';
import type { Landscape } from '../ThemedWorldsScene';

export default function Realm({
  language,
  runtimeRef,
  onBiomeToySolved,
  onBiomeToyToast,
  heroLandmarkRef,
  planetOrbit1Ref,
  planetOrbit2Ref,
  planetOrbit3Ref,
  turbineLRef,
  turbineRRef,
  stationSpinNorthRef,
  stationSpinEastRef,
  stationSpinWestRef,
  stationSpinAstroRef,
  stationSpinGridRef,
  floatingIslandsRef,
  auroraMat,
  signs,
  cosmicStarsGeo,
  mats,
  outerRingNodes,
}: Landscape) {
  const padRefs = useRef<(THREE.Mesh | null)[]>([]);
  const constellationGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const litRef = useRef<Set<string>>(new Set());
  const lastHitRef = useRef(-1);
  const solvedRef = useRef(false);
  const cbRef = useRef({ onBiomeToySolved, onBiomeToyToast, language });
  cbRef.current = { onBiomeToySolved, onBiomeToyToast, language };

  const constellationAssets = useMemo(() => {
    return ZIENTZIA_CONSTELLATIONS.map((c) => {
      const linePositions: number[] = [];
      for (const [a, b] of c.edges) {
        linePositions.push(...c.stars[a], ...c.stars[b]);
      }
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
      const lineMat = new THREE.LineBasicMaterial({
        color: c.color,
        transparent: true,
        opacity: 0.92,
      });
      const starMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
      const haloMat = new THREE.MeshBasicMaterial({
        color: c.color,
        transparent: true,
        opacity: 0.55,
      });
      const padIdleMat = new THREE.MeshStandardMaterial({
        color: '#1e293b',
        emissive: c.color,
        emissiveIntensity: 0.35,
        roughness: 0.32,
      });
      const padLitMat = new THREE.MeshStandardMaterial({
        color: c.color,
        emissive: c.color,
        emissiveIntensity: 1.35,
        roughness: 0.2,
      });
      return { lineGeo, lineMat, starMat, haloMat, padIdleMat, padLitMat };
    });
  }, []);

  useEffect(() => {
    return () => {
      constellationAssets.forEach((a) => {
        a.lineGeo.dispose();
        a.lineMat.dispose();
        a.starMat.dispose();
        a.haloMat.dispose();
        a.padIdleMat.dispose();
        a.padLitMat.dispose();
      });
    };
  }, [constellationAssets]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const rt = runtimeRef.current;

    let hitIdx = -1;
    if (rt.scene === 'zientzia' && rt.playerPos.y < 0.85) {
      for (let i = 0; i < ZIENTZIA_CONSTELLATIONS.length; i++) {
        const c = ZIENTZIA_CONSTELLATIONS[i];
        const dx = rt.playerPos.x - c.padX;
        const dz = rt.playerPos.z - c.padZ;
        if (dx * dx + dz * dz <= 1.45 * 1.45) {
          hitIdx = i;
          break;
        }
      }
    }

    if (hitIdx !== -1 && hitIdx !== lastHitRef.current) {
      const c = ZIENTZIA_CONSTELLATIONS[hitIdx];
      const isNew = !litRef.current.has(c.id);
      litRef.current.add(c.id);
      AudioManager.playPianoNote(c.freq, 0.95, 0.45, 'piano');
      rt.fxQueue.push({ x: c.padX, y: 0.55, z: c.padZ, color: c.color, kind: 'star' });
      const l = cbRef.current.language;
      cbRef.current.onBiomeToyToast?.(
        `✦ ${c.name[l]} (${litRef.current.size}/${ZIENTZIA_CONSTELLATIONS.length})`,
        c.fact[l]
      );
      if (isNew && litRef.current.size >= ZIENTZIA_CONSTELLATIONS.length && !solvedRef.current) {
        solvedRef.current = true;
        AudioManager.playSuccess();
        rt.fxQueue.push({ x: 0, y: 2.2, z: 0, color: '#38bdf8', kind: 'ring' });
        cbRef.current.onBiomeToySolved?.('zientzia_constellations');
      }
    }
    lastHitRef.current = hitIdx;

    for (let i = 0; i < ZIENTZIA_CONSTELLATIONS.length; i++) {
      const c = ZIENTZIA_CONSTELLATIONS[i];
      const lit = litRef.current.has(c.id);
      const pad = padRefs.current[i];
      if (pad) {
        const desiredMat = lit ? constellationAssets[i].padLitMat : constellationAssets[i].padIdleMat;
        if (pad.material !== desiredMat) pad.material = desiredMat;
        const s = lit ? 1.04 : 1 + Math.sin(t * 3 + i) * 0.04;
        pad.scale.set(s, 1, s);
      }
      const grp = constellationGroupRefs.current[i];
      if (grp) {
        grp.visible = lit;
        if (lit) {
          grp.position.y = Math.sin(t * 1.4 + i) * 0.35;
        }
      }
    }
  });

  return (
    <group>
      {/* DIEGETIC 3D TOY: INTERACTIVE CONSTELLATION OBSERVATORY PADS & SKY WIREFRAMES */}
      <group name="zientzia-constellations-toy">
        {ZIENTZIA_CONSTELLATIONS.map((c, i) => (
          <group key={c.id}>
            <group position={[c.padX, 0, c.padZ]}>
              <mesh
                ref={(el) => {
                  padRefs.current[i] = el;
                }}
                position={[0, 0.07, 0]}
                material={constellationAssets[i].padIdleMat}
              >
                <cylinderGeometry args={[1.15, 1.3, 0.14, 6]} />
              </mesh>
              <mesh position={[0, 0.22, 0]} material={mats.gold}>
                <octahedronGeometry args={[0.24, 0]} />
              </mesh>
            </group>

            <group
              ref={(el) => {
                constellationGroupRefs.current[i] = el;
              }}
              visible={false}
            >
              <lineSegments
                geometry={constellationAssets[i].lineGeo}
                material={constellationAssets[i].lineMat}
              />
              {c.stars.map((pos, sIdx) => (
                <group key={sIdx} position={pos}>
                  <mesh material={constellationAssets[i].starMat}>
                    <sphereGeometry args={[0.42, 10, 10]} />
                  </mesh>
                  <mesh material={constellationAssets[i].haloMat}>
                    <sphereGeometry args={[0.92, 10, 10]} />
                  </mesh>
                </group>
              ))}
            </group>
          </group>
        ))}
      </group>

      {/* Deep-space twinkling starfield dome */}
      <points geometry={cosmicStarsGeo}>
        <pointsMaterial
          color="#e0f2fe"
          size={0.85}
          transparent
          opacity={0.92}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Two giant undulating Northern Aurora Borealis ribbons arching overhead */}
      <mesh position={[0, 36, -42]} rotation={[0.18, 0.15, 0]} material={auroraMat}>
        <planeGeometry args={[120, 18, 36, 4]} />
      </mesh>
      <mesh position={[12, 42, -55]} rotation={[0.25, -0.25, 0.08]} material={auroraMat}>
        <planeGeometry args={[110, 16, 32, 4]} />
      </mesh>

      {/* Sleek orbital titanium & solar-glass circular research deck */}
      <mesh position={[0, -1.1, 0]} material={mats.titanium} receiveShadow>
        <cylinderGeometry args={[22.8, 18.8, 2.2, 32]} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.cyanGlow}>
        <ringGeometry args={[21.6, 22.3, 40]} />
      </mesh>
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.solarGlass}>
        <ringGeometry args={[7.0, 14.5, 32]} />
      </mesh>
      <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.violetGlow}>
        <ringGeometry args={[6.6, 7.0, 32]} />
      </mesh>

      {/* GIANT ANIMATED 3D SOLAR SYSTEM ORRERY floating beyond the North deck */}
      <group ref={heroLandmarkRef} position={[0, 12.5, -30]}>
        {/* Glowing Sun */}
        <mesh material={mats.sunCore}>
          <sphereGeometry args={[3.1, 20, 20]} />
        </mesh>
        {/* Orbit guide rings */}
        {[7.5, 12.2, 17.5].map((r, idx) => (
          <mesh key={idx} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r - 0.08, r + 0.08, 48]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.35} side={THREE.DoubleSide} />
          </mesh>
        ))}
        {/* Orbiting Planet 1: Blue Earth */}
        <group ref={planetOrbit1Ref}>
          <mesh position={[7.5, 0, 0]}>
            <sphereGeometry args={[1.15, 16, 16]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#0284c7"
              emissiveIntensity={0.45}
              roughness={0.35}
            />
          </mesh>
        </group>
        {/* Orbiting Planet 2: Red Mars */}
        <group ref={planetOrbit2Ref}>
          <mesh position={[12.2, 0.4, 0]}>
            <sphereGeometry args={[0.92, 14, 14]} />
            <meshStandardMaterial
              color="#f97316"
              emissive="#9a3412"
              emissiveIntensity={0.35}
              roughness={0.55}
            />
          </mesh>
        </group>
        {/* Orbiting Planet 3: Ringed Saturn */}
        <group ref={planetOrbit3Ref}>
          <group position={[17.5, -0.5, 0]} rotation={[0.38, 0, 0.25]}>
            <mesh>
              <sphereGeometry args={[1.65, 16, 16]} />
              <meshStandardMaterial
                color="#fde68a"
                emissive="#ca8a04"
                emissiveIntensity={0.28}
                roughness={0.4}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[2.25, 3.55, 32]} />
              <meshStandardMaterial color="#fcd34d" transparent opacity={0.78} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Two Colossal Clean-Energy Wind Turbines flanking the Observatory */}
      {[
        { x: -18.5, z: -13.5, ref: turbineLRef },
        { x: 18.5, z: -13.5, ref: turbineRRef },
      ].map((tPos, idx) => (
        <group key={idx} position={[tPos.x, 0, tPos.z]} rotation={[0, idx === 0 ? 0.45 : -0.45, 0]}>
          <mesh position={[0, 6.2, 0]} material={mats.deckLight} castShadow>
            <cylinderGeometry args={[0.32, 0.65, 12.4, 12]} />
          </mesh>
          <group ref={tPos.ref} position={[0, 12.2, 0.55]}>
            <mesh material={mats.cyanGlow}>
              <sphereGeometry args={[0.45, 10, 10]} />
            </mesh>
            {[0, 1, 2].map((b) => (
              <group key={b} rotation={[0, 0, (b / 3) * Math.PI * 2]}>
                <mesh position={[0, 2.6, 0]} material={mats.deckLight}>
                  <boxGeometry args={[0.32, 5.2, 0.1]} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      ))}

      {/* Floating crystal research satellites around the outer cosmos */}
      <group ref={floatingIslandsRef}>
        {outerRingNodes.map((n, i) => (
          <group key={i} position={[n.x, n.yOffset + 2.5, n.z]} scale={n.scale}>
            <mesh material={mats.titanium}>
              <octahedronGeometry args={[1.4, 0]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={i % 2 === 0 ? mats.cyanGlow : mats.violetGlow}>
              <torusGeometry args={[2.4, 0.08, 8, 24]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* NORTH STATION: Laboratorio de Energía Limpia (Main Challenge) */}
      <group position={[0, 0, -12.2]}>
        <mesh position={[0, 0.75, 0]} material={mats.titanium} castShadow receiveShadow>
          <cylinderGeometry args={[2.3, 2.7, 1.5, 16]} />
        </mesh>
        <mesh position={[0, 1.85, 0]} material={mats.cyanGlow}>
          <cylinderGeometry args={[0.72, 0.72, 1.4, 16]} />
        </mesh>
        <group ref={stationSpinNorthRef} position={[0, 2.95, 0]}>
          <mesh material={mats.cyanGlow}>
            <torusGeometry args={[1.05, 0.08, 8, 24]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.violetGlow}>
            <torusGeometry args={[1.05, 0.08, 8, 24]} />
          </mesh>
        </group>
        <mesh position={[0, 4.35, 0.2]}>
          <planeGeometry args={[4.4, 1.28]} />
          <meshStandardMaterial map={signs.north} roughness={0.35} />
        </mesh>
      </group>

      {/* EAST STATION: Máquina Explicativa de Energía (Explainer) */}
      <group position={[12.2, 0, -2.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.65, 0]} material={mats.titanium} castShadow receiveShadow>
          <boxGeometry args={[3.4, 1.3, 2.1]} />
        </mesh>
        <mesh position={[-0.9, 1.65, 0]} rotation={[0.4, 0, 0]} material={mats.solarGlass}>
          <boxGeometry args={[1.2, 0.14, 1.1]} />
        </mesh>
        <mesh position={[0.9, 1.65, 0]} material={mats.cyanGlow}>
          <cylinderGeometry args={[0.45, 0.45, 0.9, 12]} />
        </mesh>
        <group ref={stationSpinEastRef} position={[0, 2.75, 0]}>
          <mesh material={mats.gold}>
            <octahedronGeometry args={[0.48, 0]} />
          </mesh>
        </group>
        <mesh position={[0, 4.05, 0.2]}>
          <planeGeometry args={[4.4, 1.28]} />
          <meshStandardMaterial map={signs.east} roughness={0.35} />
        </mesh>
      </group>

      {/* WEST STATION: Explorador del Cosmos y la Materia (New Mini-Game) */}
      <group position={[-12.2, 0, -2.5]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.65, 0]} material={mats.titanium} castShadow receiveShadow>
          <cylinderGeometry args={[1.7, 2.1, 1.3, 12]} />
        </mesh>
        <group ref={stationSpinWestRef} position={[0, 2.65, 0]}>
          <mesh material={mats.pinkGlow}>
            <sphereGeometry args={[0.52, 14, 14]} />
          </mesh>
          <mesh rotation={[Math.PI / 2.6, 0.3, 0]} material={mats.cyanGlow}>
            <torusGeometry args={[0.98, 0.06, 8, 24]} />
          </mesh>
        </group>
        <mesh position={[0, 4.05, 0.2]}>
          <planeGeometry args={[4.4, 1.28]} />
          <meshStandardMaterial map={signs.west} roughness={0.35} />
        </mesh>
      </group>

      {/* SOUTHWEST STATION: Planetario Solar y Telescopio (New Astronomy Game) */}
      <group position={[-11.0, 0, 7.2]} rotation={[0, Math.PI * 0.68, 0]}>
        {/* Octagonal observatory deck plinth */}
        <mesh position={[0, 0.45, 0]} material={mats.titanium} castShadow receiveShadow>
          <cylinderGeometry args={[1.95, 2.35, 0.9, 8]} />
        </mesh>
        <mesh position={[0, 0.94, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.violetGlow}>
          <ringGeometry args={[1.55, 1.85, 24]} />
        </mesh>
        {/* Brass & titanium telescope tripod legs */}
        {[0, 1, 2].map((leg) => {
          const a = (leg / 3) * Math.PI * 2;
          return (
            <mesh
              key={leg}
              position={[Math.cos(a) * 0.52, 1.48, Math.sin(a) * 0.52]}
              rotation={[Math.sin(a) * 0.26, 0, -Math.cos(a) * 0.26]}
              material={mats.gold}
              castShadow
            >
              <cylinderGeometry args={[0.07, 0.1, 1.35, 8]} />
            </mesh>
          );
        })}
        {/* Tilted astronomical refractor optical tube */}
        <group position={[0, 2.05, 0]} rotation={[0.48, 0, 0]}>
          <mesh material={mats.deckLight} castShadow>
            <cylinderGeometry args={[0.24, 0.19, 2.15, 14]} />
          </mesh>
          <mesh position={[0, 1.08, 0]} material={mats.gold}>
            <cylinderGeometry args={[0.3, 0.26, 0.28, 14]} />
          </mesh>
          <mesh position={[0, 1.23, 0]} material={mats.cyanGlow}>
            <cylinderGeometry args={[0.24, 0.24, 0.06, 14]} />
          </mesh>
        </group>
        {/* Hovering miniature ringed planet hologram */}
        <group ref={stationSpinAstroRef} position={[0, 3.05, 0]}>
          <mesh material={mats.violetGlow}>
            <sphereGeometry args={[0.42, 14, 14]} />
          </mesh>
          <mesh rotation={[Math.PI / 2.4, 0.25, 0]} material={mats.gold}>
            <ringGeometry args={[0.58, 0.9, 24]} />
          </mesh>
        </group>
        <mesh position={[0, 4.35, 0.2]}>
          <planeGeometry args={[4.6, 1.32]} />
          <meshStandardMaterial map={signs.astro} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* SOUTHEAST STATION: Red Eléctrica Inteligente 24h (New Energy Grid Game) */}
      <group position={[11.0, 0, 7.2]} rotation={[0, -Math.PI * 0.68, 0]}>
        {/* Hexagonal substation pedestal */}
        <mesh position={[0, 0.45, 0]} material={mats.titanium} castShadow receiveShadow>
          <cylinderGeometry args={[2.0, 2.4, 0.9, 6]} />
        </mesh>
        {/* Giant vertical glowing Clean Battery Cell */}
        <mesh position={[-0.62, 1.75, 0]} material={mats.emeraldGlow} castShadow>
          <cylinderGeometry args={[0.52, 0.52, 1.75, 16]} />
        </mesh>
        {[1.25, 1.75, 2.25].map((ry, i) => (
          <mesh key={i} position={[-0.62, ry, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.titanium}>
            <torusGeometry args={[0.56, 0.06, 8, 20]} />
          </mesh>
        ))}
        {/* Tilted dual photovoltaic wing */}
        <mesh position={[0.78, 1.45, 0]} material={mats.deckLight}>
          <cylinderGeometry args={[0.1, 0.12, 1.1, 8]} />
        </mesh>
        <mesh position={[0.78, 1.98, 0]} rotation={[0.45, 0, 0]} material={mats.solarGlass} castShadow>
          <boxGeometry args={[1.35, 0.12, 1.1]} />
        </mesh>
        {/* Hovering energy rotor */}
        <group ref={stationSpinGridRef} position={[0, 3.15, 0]}>
          <mesh material={mats.emeraldGlow}>
            <octahedronGeometry args={[0.42, 0]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.cyanGlow}>
            <torusGeometry args={[0.82, 0.06, 8, 24]} />
          </mesh>
        </group>
        <mesh position={[0, 4.35, 0.2]}>
          <planeGeometry args={[4.6, 1.32]} />
          <meshStandardMaterial map={signs.grid} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

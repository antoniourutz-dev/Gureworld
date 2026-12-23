import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioManager } from '../../systems/AudioManager';
import { NATURA_WIND_UPDRAFTS } from '../biomeToys';
import type { Landscape } from '../ThemedWorldsScene';

export default function Realm({
  language,
  runtimeRef,
  onBiomeToySolved,
  onBiomeToyToast,
  heroLandmarkRef,
  stationSpinNorthRef,
  stationSpinEastRef,
  stationSpinWestRef,
  signs,
  mats,
  biraOaks,
  outerRingNodes,
}: Landscape) {
  const spiralRefs = useRef<(THREE.Group | null)[]>([]);
  const orbRefs = useRef<(THREE.Group | null)[]>([]);
  const caughtRef = useRef<Set<string>>(new Set());
  const solvedRef = useRef(false);
  const cooldownRef = useRef(0);
  const cbRef = useRef({ onBiomeToySolved, onBiomeToyToast, language });
  cbRef.current = { onBiomeToySolved, onBiomeToyToast, language };

  const windMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#6ee7b7',
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => () => windMat.dispose(), [windMat]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const rt = runtimeRef.current;

    if (cooldownRef.current > 0) cooldownRef.current = Math.max(0, cooldownRef.current - dt);

    for (let i = 0; i < NATURA_WIND_UPDRAFTS.length; i++) {
      const u = NATURA_WIND_UPDRAFTS[i];
      const sp = spiralRefs.current[i];
      if (sp) {
        sp.rotation.y = t * (2.2 + i * 0.35);
      }
      const orb = orbRefs.current[i];
      const alreadyCaught = caughtRef.current.has(u.id);
      if (orb) {
        orb.visible = !alreadyCaught;
        if (!alreadyCaught) {
          orb.position.y = u.orbY + Math.sin(t * 2.8 + i) * 0.22;
          orb.rotation.y = t * 1.8;
        }
      }

      if (rt.scene === 'natura') {
        const dx = rt.playerPos.x - u.x;
        const dz = rt.playerPos.z - u.z;
        const distSq = dx * dx + dz * dz;

        // Thermal wind launch when stepping into a wind spiral
        if (distSq <= 1.65 * 1.65 && rt.playerPos.y < 1.35 && cooldownRef.current <= 0) {
          rt.updraftBoostVel = 11.4;
          cooldownRef.current = 0.55;
          rt.fxQueue.push({ x: u.x, y: 0.6, z: u.z, color: '#34d399', kind: 'bounce' });
          AudioManager.playBouncePad();
        }

        // Catch elevated Golden Pollen Orb overhead
        if (!alreadyCaught && distSq <= 1.9 * 1.9 && Math.abs(rt.playerPos.y + 0.9 - u.orbY) <= 1.45) {
          caughtRef.current.add(u.id);
          rt.fxQueue.push({ x: u.x, y: u.orbY, z: u.z, color: '#fde047', kind: 'star' });
          AudioManager.playPianoNote(523.25 + caughtRef.current.size * 110, 0.95, 0.42, 'piano');
          if (caughtRef.current.size >= NATURA_WIND_UPDRAFTS.length && !solvedRef.current) {
            solvedRef.current = true;
            AudioManager.playSuccess();
            cbRef.current.onBiomeToySolved?.('natura_updrafts');
          } else {
            const l = cbRef.current.language;
            cbRef.current.onBiomeToyToast?.(
              l === 'eu' ? 'Urrezko Polena' : l === 'en' ? 'Golden Pollen' : 'Polen Luminoso',
              `${caughtRef.current.size}/${NATURA_WIND_UPDRAFTS.length} · ${
                l === 'eu'
                  ? 'Hegan egin hurrengo haize-korrontean!'
                  : l === 'en'
                    ? 'Ride the next wind spiral to gather them all!'
                    : '¡Vuela en la siguiente corriente térmica!'
              }`
            );
          }
        }
      }
    }
  });

  return (
    <group>
      {/* DIEGETIC 3D TOY: THERMAL WIND UPDRAFTS & ELEVATED GOLDEN POLLEN ORBS */}
      <group name="natura-wind-updrafts-toy">
        {NATURA_WIND_UPDRAFTS.map((u, i) => (
          <group key={u.id} position={[u.x, 0, u.z]}>
            <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.emeraldGlow}>
              <ringGeometry args={[1.15, 1.55, 24]} />
            </mesh>
            <group
              ref={(el) => {
                spiralRefs.current[i] = el;
              }}
            >
              {[0.5, 1.35, 2.25].map((ry, ringIdx) => (
                <mesh
                  key={ringIdx}
                  position={[0, ry, 0]}
                  rotation={[Math.PI / 2 + 0.14 * (ringIdx - 1), 0, ringIdx * 1.1]}
                  material={windMat}
                >
                  <torusGeometry args={[1.15 - ringIdx * 0.18, 0.055, 8, 24, Math.PI * 1.45]} />
                </mesh>
              ))}
            </group>
            <group
              ref={(el) => {
                orbRefs.current[i] = el;
              }}
              position={[0, u.orbY, 0]}
            >
              <mesh material={mats.blossomGold}>
                <octahedronGeometry args={[0.42, 0]} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.emeraldGlow}>
                <torusGeometry args={[0.68, 0.05, 8, 20]} />
              </mesh>
            </group>
          </group>
        ))}
      </group>

      {/* Main sunlit botanical plateau & mossy limestone cliff base */}
      <mesh position={[0, -1.1, 0]} material={mats.sunMeadow} receiveShadow>
        <cylinderGeometry args={[23.2, 21.4, 2.2, 32]} />
      </mesh>
      <mesh position={[0, -3.5, 0]} material={mats.basqueRock}>
        <cylinderGeometry args={[21.0, 15.8, 3.0, 18]} />
      </mesh>
      {/* Warm limestone garden ring & natural stepping stone pathways */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.sandstone}>
        <ringGeometry args={[3.4, 5.1, 28]} />
      </mesh>
      {[-9, -6, -3, 3, 6, 9, 12].map((pz, i) => (
        <mesh key={`np-${i}`} position={[0, 0.035, pz]} material={mats.sandstone} receiveShadow>
          <cylinderGeometry args={[1.05, 1.15, 0.08, 8]} />
        </mesh>
      ))}
      {[-9, -6, 6, 9].map((px, i) => (
        <mesh key={`ew-${i}`} position={[px, 0.035, -2.5]} material={mats.sandstone} receiveShadow>
          <cylinderGeometry args={[1.0, 1.1, 0.08, 8]} />
        </mesh>
      ))}

      {/* Central Biosphere Pond with lily pads & lotus blossoms */}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.waterTurquoise}>
        <circleGeometry args={[3.35, 28]} />
      </mesh>
      {[
        [-1.3, 0.9],
        [1.4, -0.8],
        [-0.7, -1.5],
        [1.1, 1.3],
      ].map(([lx, lz], i) => (
        <group key={`lily-${i}`} position={[lx, 0.07, lz]}>
          <mesh material={mats.oakLeafLight}>
            <cylinderGeometry args={[0.52, 0.52, 0.05, 10]} />
          </mesh>
          {i % 2 === 0 && (
            <mesh position={[0, 0.14, 0]} material={mats.blossomPink}>
              <dodecahedronGeometry args={[0.18, 0]} />
            </mesh>
          )}
        </group>
      ))}

      {/* Sculpted mossy cliff & alpine waterfall cascading on North-East rim */}
      <group position={[11.2, 0, -14.8]} rotation={[0, -0.55, 0]}>
        <mesh position={[0, 3.2, -1.2]} material={mats.basqueRock} castShadow>
          <dodecahedronGeometry args={[4.4, 0]} />
        </mesh>
        <mesh position={[-2.6, 2.1, -0.5]} material={mats.basqueRock} castShadow>
          <dodecahedronGeometry args={[3.0, 0]} />
        </mesh>
        <mesh position={[2.4, 1.9, -0.6]} material={mats.basqueRock} castShadow>
          <dodecahedronGeometry args={[2.7, 0]} />
        </mesh>
        {/* Shimmering falling water ribbon */}
        <mesh position={[0, 2.8, 1.4]} rotation={[-0.18, 0, 0]} material={mats.waterTurquoise}>
          <boxGeometry args={[1.85, 5.4, 0.25]} />
        </mesh>
        {/* Catch pool at base of waterfall */}
        <mesh position={[0, 0.06, 2.8]} rotation={[-Math.PI / 2, 0, 0]} material={mats.waterTurquoise}>
          <circleGeometry args={[2.8, 20]} />
        </mesh>
        <mesh position={[0, 0.22, 1.9]} material={mats.cyanGlow}>
          <sphereGeometry args={[0.42, 8, 8]} />
        </mesh>
      </group>

      {/* Monumental Mother Tree behind North rim + floating Biosphere Sun-Leaf Emblem */}
      <group position={[0, 0, -25.5]}>
        <mesh position={[0, 5.2, 0]} material={mats.darkOak} castShadow>
          <cylinderGeometry args={[1.45, 2.45, 10.6, 10]} />
        </mesh>
        <mesh position={[0, 10.8, 0]} material={mats.oakLeaf} castShadow>
          <dodecahedronGeometry args={[6.4, 1]} />
        </mesh>
        <mesh position={[-4.5, 9.2, 1.4]} material={mats.oakLeafLight} castShadow>
          <dodecahedronGeometry args={[4.1, 1]} />
        </mesh>
        <mesh position={[4.6, 9.4, 1.2]} material={mats.oakLeafLight} castShadow>
          <dodecahedronGeometry args={[4.2, 1]} />
        </mesh>
        <mesh position={[0, 13.8, -0.8]} material={mats.oakLeafLight}>
          <dodecahedronGeometry args={[3.6, 1]} />
        </mesh>
      </group>
      <group ref={heroLandmarkRef} position={[0, 11.2, -25.5]}>
        <mesh position={[0, 5.6, 0]} material={mats.emeraldGlow}>
          <octahedronGeometry args={[1.65, 0]} />
        </mesh>
        <mesh position={[0, 5.6, 0]} rotation={[Math.PI / 2.4, 0.3, 0]} material={mats.blossomGold}>
          <torusGeometry args={[2.9, 0.14, 10, 32]} />
        </mesh>
      </group>

      {/* Surrounding Basque sunlit forest ring & wildflower beds */}
      {biraOaks.map((tree, idx) => (
        <group key={`natura-tree-${idx}`} position={[tree.x, 0, tree.z]} scale={tree.scale}>
          <mesh position={[0, 2.2, 0]} material={mats.warmOak} castShadow>
            <cylinderGeometry args={[0.42, 0.65, 4.4, 8]} />
          </mesh>
          <mesh position={[0, 5.1, 0]} material={idx % 2 === 0 ? mats.oakLeafLight : mats.oakLeaf} castShadow>
            <dodecahedronGeometry args={[2.55, 1]} />
          </mesh>
          <mesh position={[1.15, 4.2, 0.55]} material={mats.oakLeafLight}>
            <dodecahedronGeometry args={[1.55, 0]} />
          </mesh>
          {/* Wildflower bush at base */}
          <mesh position={[-0.9, 0.45, 0.9]} material={idx % 2 === 0 ? mats.blossomPink : mats.blossomGold}>
            <dodecahedronGeometry args={[0.48, 0]} />
          </mesh>
        </group>
      ))}

      {/* Distant rolling green Basque mountain ring */}
      {outerRingNodes.map((node, i) => (
        <group key={`natura-peak-${i}`} position={[node.x * 1.35, -3.5, node.z * 1.35]}>
          <mesh position={[0, 5.5 * node.scale, 0]} material={i % 2 === 0 ? mats.oakLeaf : mats.sunMeadow}>
            <coneGeometry args={[12 * node.scale, 16 * node.scale, 7]} />
          </mesh>
        </group>
      ))}

      {/* NORTH STATION: Biosphere Terrarium Dome (Guardián de la Biosfera) */}
      <group position={[0, 0, -12.2]}>
        <mesh position={[0, 0.52, 0]} material={mats.sandstone} castShadow>
          <cylinderGeometry args={[2.35, 2.65, 1.04, 16]} />
        </mesh>
        <mesh position={[0, 1.08, 0]} material={mats.sunMeadow}>
          <cylinderGeometry args={[1.95, 2.05, 0.14, 16]} />
        </mesh>
        {/* Miniature terrarium sapling inside glass hemisphere */}
        <mesh position={[0, 1.55, 0]} material={mats.warmOak}>
          <cylinderGeometry args={[0.14, 0.22, 0.9, 7]} />
        </mesh>
        <mesh position={[0, 2.05, 0]} material={mats.oakLeafLight}>
          <dodecahedronGeometry args={[0.62, 0]} />
        </mesh>
        <mesh position={[0, 1.15, 0]} material={mats.glassGreenhouse}>
          <sphereGeometry args={[1.85, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <group ref={stationSpinNorthRef} position={[0, 3.15, 0]}>
          <mesh material={mats.emeraldGlow}>
            <octahedronGeometry args={[0.42, 0]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.blossomGold}>
            <torusGeometry args={[0.78, 0.06, 8, 22]} />
          </mesh>
        </group>
        <mesh position={[0, 4.45, 0.2]}>
          <planeGeometry args={[5.1, 1.4]} />
          <meshStandardMaterial map={signs.north} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* EAST STATION: Botanical Glass Greenhouse (Máquina Natura) */}
      <group position={[12.2, 0, -2.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.48, 0]} material={mats.warmOak} castShadow>
          <boxGeometry args={[3.5, 0.96, 2.4]} />
        </mesh>
        {[-1.55, 1.55].map((px, i) => (
          <mesh key={i} position={[px, 1.85, 0]} material={mats.warmOak} castShadow>
            <boxGeometry args={[0.24, 2.2, 2.1]} />
          </mesh>
        ))}
        <mesh position={[0, 2.05, 0]} material={mats.glassGreenhouse}>
          <boxGeometry args={[2.9, 2.1, 1.9]} />
        </mesh>
        <group ref={stationSpinEastRef} position={[0, 2.95, 0]}>
          <mesh material={mats.cyanGlow}>
            <dodecahedronGeometry args={[0.42, 0]} />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0, 0]} material={mats.emeraldGlow}>
            <torusGeometry args={[0.78, 0.06, 8, 22]} />
          </mesh>
        </group>
        <mesh position={[0, 4.25, 0.2]}>
          <planeGeometry args={[4.8, 1.35]} />
          <meshStandardMaterial map={signs.east} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* WEST STATION: Wildlife Observation Deck (Minijuego Flora y Fauna) */}
      <group position={[-12.2, 0, -2.5]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.42, 0]} material={mats.warmOak} castShadow>
          <cylinderGeometry args={[2.25, 2.45, 0.84, 8]} />
        </mesh>
        {/* Carved woodland wildlife totem */}
        <mesh position={[-0.95, 1.65, 0]} material={mats.darkOak} castShadow>
          <cylinderGeometry args={[0.28, 0.34, 2.1, 8]} />
        </mesh>
        <mesh position={[0.95, 1.45, 0]} material={mats.blossomPink} castShadow>
          <dodecahedronGeometry args={[0.52, 0]} />
        </mesh>
        <group ref={stationSpinWestRef} position={[0, 2.95, 0]}>
          <mesh material={mats.pinkGlow}>
            <octahedronGeometry args={[0.42, 0]} />
          </mesh>
          <mesh rotation={[0, Math.PI / 4, Math.PI / 2]} material={mats.blossomGold}>
            <torusGeometry args={[0.75, 0.06, 8, 22]} />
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

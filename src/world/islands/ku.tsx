import type { Landscape } from '../ThemedWorldsScene';
export default function Realm({
  heroLandmarkRef,
  stationSpinNorthRef,
  stationSpinEastRef,
  stationSpinWestRef,
  floatingIslandsRef,
  signs,
  mats,
  outerRingNodes,
}: Landscape) {
  return (
    <group>
      {/* Main hexagonal floating marble & cobalt sky island */}
      <mesh position={[0, -1.2, 0]} material={mats.marble} receiveShadow>
        <cylinderGeometry args={[22.8, 17.5, 2.4, 12]} />
      </mesh>
      <mesh position={[0, -3.4, 0]} material={mats.cobalt}>
        <coneGeometry args={[17.2, 5.2, 12]} />
      </mesh>
      {/* Glowing geometric compass rings & inlaid walkways */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.cyanGlow}>
        <ringGeometry args={[21.4, 22.1, 12]} />
      </mesh>
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.gold}>
        <ringGeometry args={[5.8, 6.25, 6]} />
      </mesh>
      {/* Cardinal blueprint walkways connecting the 3 math stations + portal */}
      <mesh position={[0, 0.025, 1.5]} rotation={[-Math.PI / 2, 0, 0]} material={mats.cobalt}>
        <planeGeometry args={[2.6, 26]} />
      </mesh>
      <mesh position={[0, 0.025, -2.5]} rotation={[-Math.PI / 2, 0, 0]} material={mats.cobalt}>
        <planeGeometry args={[23, 2.4]} />
      </mesh>

      {/* Monumental floating Platonic solid sculpture behind North rim */}
      <group ref={heroLandmarkRef} position={[0, 11.2, -26]}>
        <mesh material={mats.cyanGlow}>
          <icosahedronGeometry args={[3.4, 0]} />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0.3, 0]} material={mats.gold}>
          <torusGeometry args={[5.4, 0.24, 10, 36]} />
        </mesh>
        <mesh rotation={[-Math.PI / 3, -0.4, 0]} material={mats.cobalt}>
          <torusGeometry args={[6.8, 0.18, 10, 36]} />
        </mesh>
      </group>

      {/* Floating satellite geometric islands around the archipelago */}
      <group ref={floatingIslandsRef}>
        {outerRingNodes.map((n, i) => (
          <group key={i} position={[n.x, n.yOffset, n.z]} scale={n.scale}>
            <mesh material={mats.marble}>
              <cylinderGeometry args={[4.4, 2.8, 1.4, 6]} />
            </mesh>
            <mesh position={[0, -2.1, 0]} material={mats.cobalt}>
              <coneGeometry args={[2.7, 3.0, 6]} />
            </mesh>
            <mesh position={[0, 2.2, 0]} material={i % 2 === 0 ? mats.gold : mats.cyanGlow}>
              {i % 2 === 0 ? (
                <octahedronGeometry args={[1.35, 0]} />
              ) : (
                <tetrahedronGeometry args={[1.5, 0]} />
              )}
            </mesh>
          </group>
        ))}
      </group>

      {/* NORTH STATION: Puente Matemático (Main Challenge) */}
      <group position={[0, 0, -12.2]}>
        <mesh position={[0, 0.55, 0]} material={mats.cobalt} castShadow receiveShadow>
          <cylinderGeometry args={[2.2, 2.6, 1.1, 6]} />
        </mesh>
        {/* Mini glowing blueprint suspension bridge model */}
        <mesh position={[0, 1.45, 0]} material={mats.cyanGlow} castShadow>
          <boxGeometry args={[3.4, 0.22, 1.1]} />
        </mesh>
        {[-1.2, 1.2].map((bx, i) => (
          <mesh key={i} position={[bx, 2.15, 0]} material={mats.gold} castShadow>
            <boxGeometry args={[0.24, 1.5, 0.24]} />
          </mesh>
        ))}
        <group ref={stationSpinNorthRef} position={[0, 2.85, 0]}>
          <mesh material={mats.cyanGlow}>
            <octahedronGeometry args={[0.52, 0]} />
          </mesh>
        </group>
        <mesh position={[0, 4.15, 0.2]}>
          <planeGeometry args={[4.4, 1.28]} />
          <meshStandardMaterial map={signs.north} roughness={0.35} />
        </mesh>
      </group>

      {/* EAST STATION: Máquina de Mates Reales (Explainer) */}
      <group position={[12.2, 0, -2.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.6, 0]} material={mats.cobalt} castShadow receiveShadow>
          <boxGeometry args={[3.4, 1.2, 2.2]} />
        </mesh>
        <mesh position={[-0.85, 1.65, 0]} material={mats.gold} castShadow>
          <torusGeometry args={[0.55, 0.14, 8, 18]} />
        </mesh>
        <mesh position={[0.85, 1.65, 0]} material={mats.cyanGlow} castShadow>
          <dodecahedronGeometry args={[0.56, 0]} />
        </mesh>
        <group ref={stationSpinEastRef} position={[0, 2.75, 0]}>
          <mesh material={mats.gold}>
            <torusGeometry args={[0.72, 0.08, 8, 24]} />
          </mesh>
        </group>
        <mesh position={[0, 4.05, 0.2]}>
          <planeGeometry args={[4.4, 1.28]} />
          <meshStandardMaterial map={signs.east} roughness={0.35} />
        </mesh>
      </group>

      {/* WEST STATION: Torre de Cálculo Relámpago (New Mini-Game) */}
      <group position={[-12.2, 0, -2.5]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.45, 0]} material={mats.cobalt} castShadow receiveShadow>
          <boxGeometry args={[2.9, 0.9, 2.4]} />
        </mesh>
        {[0, 1, 2, 3].map((tier) => (
          <mesh
            key={tier}
            position={[0, 1.15 + tier * 0.48, 0]}
            material={tier % 2 === 0 ? mats.pinkGlow : mats.gold}
            castShadow
          >
            <boxGeometry args={[1.85 - tier * 0.26, 0.38, 1.45 - tier * 0.18]} />
          </mesh>
        ))}
        <group ref={stationSpinWestRef} position={[0, 3.25, 0]}>
          <mesh material={mats.pinkGlow}>
            <icosahedronGeometry args={[0.42, 0]} />
          </mesh>
        </group>
        <mesh position={[0, 4.35, 0.2]}>
          <planeGeometry args={[4.4, 1.28]} />
          <meshStandardMaterial map={signs.west} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

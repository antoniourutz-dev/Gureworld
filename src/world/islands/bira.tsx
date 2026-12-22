import type { Landscape } from '../ThemedWorldsScene';
export default function Realm({
  heroLandmarkRef,
  stationSpinNorthRef,
  stationSpinEastRef,
  stationSpinWestRef,
  signs,
  mats,
  biraOaks,
}: Landscape) {
  return (
    <group>
      {/* Lush mossy emerald Basque sanctuary clearing */}
      <mesh position={[0, -0.9, 0]} material={mats.mossGrass} receiveShadow>
        <cylinderGeometry args={[24.5, 26.0, 1.8, 32]} />
      </mesh>
      {/* Ancient stone cromlech circle (Harrespilak) inlaid on clearing */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.ancientStone}>
        <ringGeometry args={[7.2, 8.1, 28]} />
      </mesh>
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.emeraldGlow}>
        <ringGeometry args={[2.1, 2.35, 24]} />
      </mesh>

      {/* Standing Cromlech Megaliths circling the outer clearing */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const mx = Math.sin(a) * 18.2;
        const mz = Math.cos(a) * 18.2;
        if (mz > 12.5 && Math.abs(mx) < 5.5) return null;
        return (
          <group key={i} position={[mx, 0, mz]} rotation={[0, -a, 0]}>
            <mesh position={[0, 1.55 + (i % 3) * 0.35, 0]} material={mats.ancientStone} castShadow>
              <cylinderGeometry args={[0.42, 0.64, 3.1 + (i % 3) * 0.7, 6]} />
            </mesh>
            <mesh position={[0, 1.65, 0.45]} material={mats.emeraldGlow}>
              <boxGeometry args={[0.12, 1.1, 0.08]} />
            </mesh>
          </group>
        );
      })}

      {/* Ancient Basque Oak Trees with glowing amber fairy lanterns */}
      {biraOaks.map((tree, idx) => (
        <group key={idx} position={[tree.x, 0, tree.z]} scale={tree.scale}>
          <mesh position={[0, 2.8, 0]} material={mats.darkOak} castShadow>
            <cylinderGeometry args={[0.42, 0.72, 5.6, 8]} />
          </mesh>
          <mesh position={[0, 6.2, 0]} material={mats.oakLeaf} castShadow>
            <dodecahedronGeometry args={[2.8, 1]} />
          </mesh>
          <mesh position={[1.4, 5.3, 0.9]} material={mats.oakLeafLight} castShadow>
            <dodecahedronGeometry args={[1.9, 1]} />
          </mesh>
          <mesh position={[-1.3, 5.5, -0.8]} material={mats.oakLeaf} castShadow>
            <dodecahedronGeometry args={[2.0, 1]} />
          </mesh>
          {tree.hasLantern && (
            <mesh position={[0, 3.6, 1.15]} material={mats.lanternGlow}>
              <octahedronGeometry args={[0.24, 0]} />
            </mesh>
          )}
        </group>
      ))}

      {/* Distant Misty Anboto/Gorbeia Basque Mountain Silhouettes */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const r = 64 + (i % 2) * 12;
        return (
          <mesh key={i} position={[Math.sin(a) * r, 10 + (i % 3) * 4, Math.cos(a) * r]} rotation={[0, a, 0]}>
            <coneGeometry args={[24 + (i % 3) * 6, 32 + (i % 3) * 9, 5]} />
            <meshStandardMaterial color="#0d3b34" roughness={0.95} />
          </mesh>
        );
      })}

      {/* Mystical floating Mari of Anboto Golden Sun Emblem high above North clearing */}
      <group ref={heroLandmarkRef} position={[0, 11.2, -23]}>
        <mesh material={mats.lanternGlow}>
          <octahedronGeometry args={[2.0, 0]} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.emeraldGlow}>
          <torusGeometry args={[3.6, 0.16, 8, 28]} />
        </mesh>
      </group>

      {/* NORTH STATION: Monolito de Euskera (Main Challenge) */}
      <group position={[0, 0, -12.2]}>
        <mesh position={[0, 1.35, 0]} material={mats.ancientStone} castShadow receiveShadow>
          <boxGeometry args={[3.2, 2.7, 1.2]} />
        </mesh>
        <mesh position={[0, 1.55, 0.64]} material={mats.emeraldGlow}>
          <planeGeometry args={[2.3, 1.3]} />
        </mesh>
        <group ref={stationSpinNorthRef} position={[0, 3.25, 0]}>
          <mesh material={mats.emeraldGlow}>
            <dodecahedronGeometry args={[0.48, 0]} />
          </mesh>
        </group>
        <mesh position={[0, 4.45, 0.2]}>
          <planeGeometry args={[4.4, 1.28]} />
          <meshStandardMaterial map={signs.north} roughness={0.35} />
        </mesh>
      </group>

      {/* EAST STATION: Teatro de Mitología Vasca (Explainer) */}
      <group position={[12.2, 0, -2.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.55, 0]} material={mats.darkOak} castShadow receiveShadow>
          <boxGeometry args={[3.6, 1.1, 2.2]} />
        </mesh>
        <mesh position={[-1.4, 1.85, 0]} material={mats.darkOak} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 2.2, 8]} />
        </mesh>
        <mesh position={[1.4, 1.85, 0]} material={mats.darkOak} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 2.2, 8]} />
        </mesh>
        <mesh position={[0, 2.95, 0]} material={mats.lanternGlow}>
          <torusGeometry args={[1.45, 0.14, 8, 24, Math.PI]} />
        </mesh>
        <group ref={stationSpinEastRef} position={[0, 2.45, 0]}>
          <mesh material={mats.lanternGlow}>
            <octahedronGeometry args={[0.5, 0]} />
          </mesh>
        </group>
        <mesh position={[0, 4.15, 0.2]}>
          <planeGeometry args={[4.4, 1.28]} />
          <meshStandardMaterial map={signs.east} roughness={0.35} />
        </mesh>
      </group>

      {/* WEST STATION: Memoria Mágica en Euskera (New Mini-Game) */}
      <group position={[-12.2, 0, -2.5]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.62, 0]} material={mats.ancientStone} castShadow receiveShadow>
          <cylinderGeometry args={[1.4, 1.8, 1.24, 8]} />
        </mesh>
        {[-1.1, 0, 1.1].map((rx, i) => (
          <mesh
            key={i}
            position={[rx, 1.85, 0]}
            material={i === 1 ? mats.pinkGlow : mats.emeraldGlow}
            castShadow
          >
            <boxGeometry args={[0.62, 0.95, 0.16]} />
          </mesh>
        ))}
        <group ref={stationSpinWestRef} position={[0, 2.95, 0]}>
          <mesh material={mats.pinkGlow}>
            <octahedronGeometry args={[0.46, 0]} />
          </mesh>
        </group>
        <mesh position={[0, 4.15, 0.2]}>
          <planeGeometry args={[4.4, 1.28]} />
          <meshStandardMaterial map={signs.west} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AudioManager } from '../../systems/AudioManager';
import { KU_FRACTION_STONES } from '../biomeToys';
import type { Landscape } from '../ThemedWorldsScene';

function createFractionBadgeTexture(label: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, 256, 256);
  // Crisp marble & cobalt medallion disc
  ctx.fillStyle = '#0f2d4a';
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#fff8df';
  ctx.font = 'bold 92px Fredoka, Nunito, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export default function Realm({
  language,
  runtimeRef,
  onBiomeToySolved,
  onBiomeToyToast,
  heroLandmarkRef,
  stationSpinNorthRef,
  stationSpinEastRef,
  stationSpinWestRef,
  floatingIslandsRef,
  signs,
  mats,
  outerRingNodes,
}: Landscape) {
  const padMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const beamMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const progressIdxRef = useRef(0);
  const lastStepIdxRef = useRef(-1);
  const solvedRef = useRef(false);
  const pressAnimRef = useRef<number[]>(KU_FRACTION_STONES.map(() => 0));
  const cbRef = useRef({ onBiomeToySolved, onBiomeToyToast, language });
  cbRef.current = { onBiomeToySolved, onBiomeToyToast, language };

  const badgeTextures = useMemo(
    () => KU_FRACTION_STONES.map((s) => createFractionBadgeTexture(s.label)),
    []
  );

  const toyMats = useMemo(
    () => ({
      idle: new THREE.MeshStandardMaterial({
        color: '#1e3a5f',
        emissive: '#0284c7',
        emissiveIntensity: 0.25,
        roughness: 0.4,
      }),
      nextHint: new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#38bdf8',
        emissiveIntensity: 0.72,
        roughness: 0.28,
      }),
      lit: new THREE.MeshStandardMaterial({
        color: '#34d399',
        emissive: '#10b981',
        emissiveIntensity: 1.05,
        roughness: 0.22,
      }),
      beam: new THREE.MeshBasicMaterial({
        color: '#fde047',
        transparent: true,
        opacity: 0.85,
      }),
    }),
    []
  );

  const beamSegments = useMemo(() => {
    const segs: Array<{ pos: [number, number, number]; length: number; rotY: number }> = [];
    for (let i = 0; i < KU_FRACTION_STONES.length - 1; i++) {
      const a = KU_FRACTION_STONES[i];
      const b = KU_FRACTION_STONES[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      segs.push({
        pos: [(a.x + b.x) / 2, 0.28, (a.z + b.z) / 2],
        length: Math.hypot(dx, dz),
        rotY: Math.atan2(dx, dz),
      });
    }
    return segs;
  }, []);

  useEffect(() => {
    return () => {
      badgeTextures.forEach((t) => t?.dispose());
      Object.values(toyMats).forEach((m) => m.dispose());
    };
  }, [badgeTextures, toyMats]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const rt = runtimeRef.current;
    const px = rt.playerPos.x;
    const py = rt.playerPos.y;
    const pz = rt.playerPos.z;

    let hitIdx = -1;
    if (rt.scene === 'ku' && py < 0.85) {
      for (let i = 0; i < KU_FRACTION_STONES.length; i++) {
        const s = KU_FRACTION_STONES[i];
        const dx = px - s.x;
        const dz = pz - s.z;
        if (dx * dx + dz * dz <= 1.38 * 1.38) {
          hitIdx = i;
          break;
        }
      }
    }

    if (hitIdx !== -1 && hitIdx !== lastStepIdxRef.current) {
      const stone = KU_FRACTION_STONES[hitIdx];
      const expected = progressIdxRef.current;
      if (solvedRef.current) {
        AudioManager.playPianoNote(stone.freq, 0.82, 0.32, 'piano');
        rt.fxQueue.push({ x: stone.x, y: 0.45, z: stone.z, color: '#38bdf8', kind: 'star' });
      } else if (hitIdx === expected) {
        AudioManager.playPianoNote(stone.freq, 0.95, 0.42, 'piano');
        rt.fxQueue.push({ x: stone.x, y: 0.55, z: stone.z, color: '#34d399', kind: 'star' });
        progressIdxRef.current = expected + 1;
        if (progressIdxRef.current >= KU_FRACTION_STONES.length) {
          solvedRef.current = true;
          AudioManager.playSuccess();
          rt.fxQueue.push({ x: 0, y: 1.4, z: -2.0, color: '#fde047', kind: 'ring' });
          cbRef.current.onBiomeToySolved?.('ku_fractions');
        }
      } else if (hitIdx > expected) {
        // Gentle educational hint without frustrating hard reset
        AudioManager.playPianoNote(220, 0.4, 0.18, 'txalaparta');
        const nextStone = KU_FRACTION_STONES[expected];
        const l = cbRef.current.language;
        cbRef.current.onBiomeToyToast?.(
          l === 'eu' ? 'Zatiki Zubia' : l === 'en' ? 'Fraction Stones' : 'Puente de Fracciones',
          l === 'eu'
            ? `Ordena gorakorra! Hurrengo harria: ${nextStone.label}`
            : l === 'en'
              ? `Step from smallest to largest! Next stone: ${nextStone.label}`
              : `¡Pisa de menor a mayor! Siguiente piedra: ${nextStone.label}`
        );
      }
    }
    lastStepIdxRef.current = hitIdx;

    for (let i = 0; i < KU_FRACTION_STONES.length; i++) {
      const isLit = solvedRef.current || i < progressIdxRef.current;
      const isNext = !solvedRef.current && i === progressIdxRef.current;
      const targetPress = hitIdx === i ? 1 : 0;
      pressAnimRef.current[i] = THREE.MathUtils.damp(pressAnimRef.current[i], targetPress, 16, dt);
      const mesh = padMeshRefs.current[i];
      if (mesh) {
        mesh.position.y = 0.08 - pressAnimRef.current[i] * 0.05;
        const desiredMat = isLit ? toyMats.lit : isNext ? toyMats.nextHint : toyMats.idle;
        if (mesh.material !== desiredMat) mesh.material = desiredMat;
        if (isNext) {
          const pulse = 1 + Math.sin(t * 4.2) * 0.05;
          mesh.scale.set(pulse, 1, pulse);
        } else {
          mesh.scale.set(1, 1, 1);
        }
      }
    }

    for (let i = 0; i < beamSegments.length; i++) {
      const bm = beamMeshRefs.current[i];
      if (bm) {
        bm.visible = solvedRef.current || progressIdxRef.current > i + 1;
      }
    }
  });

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

      {/* DIEGETIC 3D TOY: FRACTION STEPPING STONES BRIDGE (1/4 -> 1/2 -> 3/4 -> 1 -> 3/2) */}
      <group name="ku-fraction-stones-toy">
        {KU_FRACTION_STONES.map((stone, i) => (
          <group key={stone.id} position={[stone.x, 0, stone.z]}>
            <mesh
              ref={(el) => {
                padMeshRefs.current[i] = el;
              }}
              position={[0, 0.08, 0]}
              material={toyMats.idle}
              receiveShadow
            >
              <cylinderGeometry args={[1.18, 1.32, 0.16, 8]} />
            </mesh>
            {badgeTextures[i] && (
              <mesh position={[0, 0.175, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.96, 24]} />
                <meshBasicMaterial map={badgeTextures[i]!} transparent />
              </mesh>
            )}
          </group>
        ))}
        {beamSegments.map((seg, i) => (
          <mesh
            key={`beam-${i}`}
            ref={(el) => {
              beamMeshRefs.current[i] = el;
            }}
            position={seg.pos}
            rotation={[0, seg.rotY, 0]}
            material={toyMats.beam}
            visible={false}
          >
            <boxGeometry args={[0.16, 0.08, seg.length]} />
          </mesh>
        ))}
      </group>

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

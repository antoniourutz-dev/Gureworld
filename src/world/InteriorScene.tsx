import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HomeThemeId, SceneId } from '../types/world';
import { HOME_THEME_CATALOG } from '../systems/InventorySystem';
import { NPCSystem } from '../systems/NPCSystem';
import { ProceduralTextureSet } from './ProceduralTextures';
import { NPCMesh } from './NPCMesh';
import { WorldRuntimeState } from './RuntimeBridge';

interface InteriorSceneProps {
  sceneId: Exclude<SceneId, 'exterior'>;
  textures: ProceduralTextureSet;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  earnedBadges: string[];
  homeTheme: HomeThemeId;
}

/**
 * InteriorScene: Fully walkable architectural interiors for Ku (Math),
 * Doinu (Music), Bira (Euskera), and Nire Etxea (Personal Home, Customizer & Trophy Display).
 */
export const InteriorScene: React.FC<InteriorSceneProps> = ({
  sceneId,
  textures,
  runtimeRef,
  earnedBadges,
  homeTheme,
}) => {
  const holoRef = useRef<THREE.Group>(null);
  const terminalRingRef = useRef<THREE.Mesh>(null);

  const isHome = sceneId === 'etxea';
  const themeStyle = HOME_THEME_CATALOG[homeTheme] ?? HOME_THEME_CATALOG.bosque;
  const halfW = isHome ? 6.8 : 10.8;
  const halfD = isHome ? 5.8 : 8.8;
  const wallH = isHome ? 4.8 : 6.0;

  const mats = useMemo(
    () => ({
      floorTimber: new THREE.MeshStandardMaterial({
        map: textures.timber,
        bumpMap: textures.timberBump,
        bumpScale: 0.045,
        color: '#c99b72',
        roughness: 0.64,
        metalness: 0.04,
      }),
      floorStone: new THREE.MeshStandardMaterial({
        map: textures.plazaStone,
        bumpMap: textures.plazaStoneBump,
        bumpScale: 0.04,
        color: '#d8d5cc',
        roughness: 0.72,
        metalness: 0.05,
      }),
      wallStone: new THREE.MeshStandardMaterial({
        map: textures.limestone,
        bumpMap: textures.limestoneBump,
        bumpScale: 0.075,
        color: '#ebe6dc',
        roughness: 0.85,
      }),
      wallWarm: new THREE.MeshStandardMaterial({
        color: '#f2ece1',
        roughness: 0.88,
      }),
      darkTimber: new THREE.MeshStandardMaterial({
        map: textures.timber,
        bumpMap: textures.timberBump,
        bumpScale: 0.05,
        color: '#6e4a31',
        roughness: 0.72,
      }),
      steel: new THREE.MeshStandardMaterial({
        color: '#2b3947',
        roughness: 0.35,
        metalness: 0.75,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#deb85c',
        roughness: 0.24,
        metalness: 0.86,
      }),
      kuBlue: new THREE.MeshStandardMaterial({
        color: '#2f8ae6',
        emissive: '#1e64b5',
        emissiveIntensity: 0.65,
        roughness: 0.25,
      }),
      doinuAmber: new THREE.MeshStandardMaterial({
        color: '#e28b3b',
        emissive: '#a85a18',
        emissiveIntensity: 0.6,
        roughness: 0.3,
      }),
      biraGreen: new THREE.MeshStandardMaterial({
        color: '#34a369',
        emissive: '#1f7045',
        emissiveIntensity: 0.6,
        roughness: 0.3,
      }),
      pianoBlack: new THREE.MeshStandardMaterial({
        color: '#181c22',
        roughness: 0.16,
        metalness: 0.22,
      }),
      pianoWhite: new THREE.MeshStandardMaterial({
        color: '#f7f6f2',
        roughness: 0.25,
      }),
      exitGlow: new THREE.MeshStandardMaterial({
        color: '#7ef0b3',
        emissive: '#2ea873',
        emissiveIntensity: 0.75,
        roughness: 0.3,
      }),
    }),
    [textures]
  );

  useEffect(() => {
    mats.wallWarm.color.set(isHome ? themeStyle.wallTint : '#f2ece1');
  }, [isHome, themeStyle.wallTint, mats]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    if (holoRef.current) {
      holoRef.current.rotation.y += dt * 0.65;
      holoRef.current.position.y = 1.9 + Math.sin(t * 2.1) * 0.12;
    }
    if (terminalRingRef.current) {
      terminalRingRef.current.rotation.z += dt * 0.9;
    }
  });

  const npcs = useMemo(() => NPCSystem.getNPCsForScene(sceneId), [sceneId]);

  const accentMat =
    sceneId === 'ku'
      ? mats.kuBlue
      : sceneId === 'doinu'
        ? mats.doinuAmber
        : sceneId === 'bira'
          ? mats.biraGreen
          : mats.brass;

  return (
    <group name={`interior-${sceneId}`}>
      {/* Warm interior skylight & room illumination */}
      <pointLight
        position={[0, wallH - 0.8, 0]}
        intensity={1.85}
        distance={26}
        color={isHome ? themeStyle.accentLight : '#fff7eb'}
      />
      <pointLight position={[0, 3.2, -5.5]} intensity={1.1} distance={16} color="#e6f2ff" />

      {/* FLOOR */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        material={sceneId === 'ku' ? mats.floorStone : mats.floorTimber}
      >
        <planeGeometry args={[halfW * 2, halfD * 2]} />
      </mesh>

      {/* WALLS (North, South, West, East) */}
      <mesh position={[0, wallH / 2, -halfD]} material={mats.wallStone} receiveShadow>
        <boxGeometry args={[halfW * 2, wallH, 0.45]} />
      </mesh>
      <mesh position={[0, wallH / 2, halfD]} material={mats.wallWarm} receiveShadow>
        <boxGeometry args={[halfW * 2, wallH, 0.45]} />
      </mesh>
      <mesh position={[-halfW, wallH / 2, 0]} material={mats.wallWarm} receiveShadow>
        <boxGeometry args={[0.45, wallH, halfD * 2]} />
      </mesh>
      <mesh position={[halfW, wallH / 2, 0]} material={mats.wallWarm} receiveShadow>
        <boxGeometry args={[0.45, wallH, halfD * 2]} />
      </mesh>

      {/* Ceiling beams */}
      {[-halfD * 0.55, 0, halfD * 0.55].map((bz, idx) => (
        <mesh key={idx} position={[0, wallH - 0.18, bz]} material={mats.darkTimber}>
          <boxGeometry args={[halfW * 2, 0.36, 0.38]} />
        </mesh>
      ))}

      {/* EXIT DOORWAY (South Wall) */}
      <group position={[0, 0, halfD - 0.28]}>
        <mesh position={[0, 1.65, 0]} material={mats.darkTimber}>
          <boxGeometry args={[2.8, 3.3, 0.24]} />
        </mesh>
        <mesh position={[0, 1.55, -0.14]} material={mats.exitGlow}>
          <planeGeometry args={[2.1, 2.85]} />
        </mesh>
      </group>

      {/* ================================================================
          KU — MATEMATIKAREN AKADEMIA INTERIOR
         ================================================================ */}
      {sceneId === 'ku' && (
        <group>
          <group position={[0, 0, 0]}>
            <mesh position={[0, 0.52, 0]} material={mats.steel} castShadow>
              <cylinderGeometry args={[1.65, 1.8, 1.04, 8]} />
            </mesh>
            <mesh position={[0, 1.08, 0]} material={mats.kuBlue}>
              <cylinderGeometry args={[1.4, 1.4, 0.08, 8]} />
            </mesh>
            <group ref={holoRef} position={[0, 1.9, 0]}>
              <mesh material={mats.kuBlue}>
                <icosahedronGeometry args={[0.58, 0]} />
              </mesh>
              <mesh rotation={[Math.PI / 3, 0, 0]} material={mats.brass}>
                <torusGeometry args={[0.92, 0.04, 8, 28]} />
              </mesh>
            </group>
          </group>

          <group position={[-7.6, 0, -3.0]}>
            <mesh position={[0, 0.5, 0]} material={mats.darkTimber} castShadow>
              <boxGeometry args={[3.4, 1.0, 2.6]} />
            </mesh>
            <mesh position={[0, 1.16, 0]} material={mats.kuBlue} castShadow>
              <boxGeometry args={[2.6, 0.14, 0.9]} />
            </mesh>
            <mesh position={[-1.0, 1.1, 0]} material={mats.wallStone}>
              <boxGeometry args={[0.35, 0.4, 1.0]} />
            </mesh>
            <mesh position={[1.0, 1.1, 0]} material={mats.wallStone}>
              <boxGeometry args={[0.35, 0.4, 1.0]} />
            </mesh>
          </group>

          <group position={[7.6, 0, -2.7]}>
            <mesh position={[0, 0.52, 0]} material={mats.steel} castShadow>
              <boxGeometry args={[2.8, 1.04, 2.6]} />
            </mesh>
            <mesh position={[-0.65, 1.45, 0]} material={mats.brass} castShadow>
              <tetrahedronGeometry args={[0.42, 0]} />
            </mesh>
            <mesh position={[0.65, 1.45, 0]} material={mats.kuBlue} castShadow>
              <dodecahedronGeometry args={[0.42, 0]} />
            </mesh>
            <mesh position={[0, 2.25, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.kuBlue}>
              <torusGeometry args={[0.52, 0.045, 8, 24]} />
            </mesh>
          </group>

          <group position={[0, 0, -6.6]}>
            <mesh position={[0, 1.05, 0]} material={mats.steel} castShadow>
              <boxGeometry args={[3.0, 2.1, 1.1]} />
            </mesh>
            <mesh position={[0, 1.35, 0.58]} material={mats.kuBlue}>
              <planeGeometry args={[2.3, 1.15]} />
            </mesh>
            <mesh ref={terminalRingRef} position={[0, 2.55, 0.1]} material={mats.brass}>
              <torusGeometry args={[0.48, 0.05, 8, 24]} />
            </mesh>
          </group>
        </group>
      )}

      {/* ================================================================
          DOINU — MUSIKA AKADEMIA INTERIOR
         ================================================================ */}
      {sceneId === 'doinu' && (
        <group>
          <mesh position={[0, 0.14, -4.4]} material={mats.darkTimber} receiveShadow>
            <boxGeometry args={[10.8, 0.28, 5.2]} />
          </mesh>

          <group position={[0, 0.28, -4.2]}>
            <mesh position={[0, 0.95, -0.3]} material={mats.pianoBlack} castShadow>
              <boxGeometry args={[3.1, 0.42, 1.8]} />
            </mesh>
            <mesh position={[0.45, 0.95, -1.25]} material={mats.pianoBlack} castShadow>
              <cylinderGeometry args={[1.05, 1.05, 0.42, 18]} />
            </mesh>
            <mesh position={[0, 1.62, -0.5]} rotation={[0.38, 0, 0]} material={mats.pianoBlack} castShadow>
              <boxGeometry args={[3.0, 0.08, 1.75]} />
            </mesh>
            <mesh position={[1.1, 1.38, -0.1]} material={mats.brass}>
              <cylinderGeometry args={[0.03, 0.03, 0.9, 8]} />
            </mesh>
            {[
              [-1.3, 0.42, 0.4],
              [1.3, 0.42, 0.4],
              [0.3, 0.42, -1.6],
            ].map(([lx, ly, lz], i) => (
              <mesh key={i} position={[lx, ly, lz]} material={mats.pianoBlack} castShadow>
                <cylinderGeometry args={[0.09, 0.07, 0.84, 10]} />
              </mesh>
            ))}
            <mesh position={[0, 0.84, 0.72]} material={mats.pianoWhite}>
              <boxGeometry args={[2.6, 0.14, 0.46]} />
            </mesh>
            {Array.from({ length: 8 }, (_, i) => (
              <mesh key={i} position={[-1.05 + i * 0.3, 0.93, 0.65]} material={mats.pianoBlack}>
                <boxGeometry args={[0.1, 0.08, 0.26]} />
              </mesh>
            ))}
            <mesh ref={terminalRingRef} position={[0, 2.35, 0.3]} material={mats.doinuAmber}>
              <torusGeometry args={[0.42, 0.05, 8, 24]} />
            </mesh>
          </group>

          <group position={[-7.8, 0, -1.0]}>
            <mesh position={[0, 0.52, 0]} material={mats.steel} castShadow>
              <boxGeometry args={[2.8, 1.04, 4.4]} />
            </mesh>
            <mesh position={[0.1, 1.12, 0]} rotation={[0, 0, -0.22]} material={mats.doinuAmber}>
              <boxGeometry args={[1.6, 0.12, 3.2]} />
            </mesh>
          </group>

          <group position={[7.8, 0, -1.0]}>
            <mesh position={[0, 0.48, -1.2]} material={mats.darkTimber} castShadow>
              <boxGeometry args={[2.2, 0.96, 1.1]} />
            </mesh>
            {[-0.6, -0.2, 0.2, 0.6].map((tx, idx) => (
              <mesh key={idx} position={[tx, 1.08, -1.2]} material={mats.floorTimber} castShadow>
                <boxGeometry args={[0.26, 0.14, 1.6]} />
              </mesh>
            ))}
            <mesh position={[0, 1.2, 1.1]} material={mats.brass} castShadow>
              <torusGeometry args={[0.85, 0.08, 8, 20, Math.PI * 1.3]} />
            </mesh>
            <mesh position={[0, 2.35, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.doinuAmber}>
              <torusGeometry args={[0.52, 0.045, 8, 24]} />
            </mesh>
          </group>

          {[-2.8, 2.8].map((bx, i) => (
            <mesh key={i} position={[bx, 0.35, 2.4]} material={mats.darkTimber} castShadow>
              <boxGeometry args={[3.6, 0.7, 0.8]} />
            </mesh>
          ))}
        </group>
      )}

      {/* ================================================================
          BIRA — EUSKARAREN AKADEMIA INTERIOR
         ================================================================ */}
      {sceneId === 'bira' && (
        <group>
          {[-9.3, 9.3].map((wx, side) => (
            <group key={side} position={[wx, 0, -0.6]}>
              <mesh position={[0, 1.9, 0]} material={mats.darkTimber} castShadow>
                <boxGeometry args={[1.1, 3.8, 10.6]} />
              </mesh>
              {[0.7, 1.5, 2.3, 3.1].map((by, row) => (
                <mesh
                  key={row}
                  position={[side === 0 ? 0.56 : -0.56, by, 0]}
                  material={row % 2 === 0 ? mats.biraGreen : mats.doinuAmber}
                >
                  <boxGeometry args={[0.14, 0.42, 9.6]} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Glowing Mythology Storybook Lectern near West Library Wall */}
          <group position={[-7.6, 0, -1.2]}>
            <mesh position={[0, 0.62, 0]} material={mats.darkTimber} castShadow>
              <cylinderGeometry args={[0.42, 0.56, 1.24, 10]} />
            </mesh>
            <mesh position={[0, 1.32, 0]} rotation={[0.28, Math.PI / 2, 0]} material={mats.biraGreen} castShadow>
              <boxGeometry args={[1.15, 0.14, 0.82]} />
            </mesh>
            <mesh position={[0, 2.15, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.biraGreen}>
              <torusGeometry args={[0.48, 0.045, 8, 24]} />
            </mesh>
          </group>

          <group position={[0, 0, 0]}>
            <mesh position={[0, 0.55, 0]} material={mats.darkTimber} castShadow>
              <boxGeometry args={[4.2, 1.1, 2.2]} />
            </mesh>
            <mesh position={[-1.0, 1.16, 0]} material={mats.wallWarm}>
              <boxGeometry args={[0.9, 0.12, 1.2]} />
            </mesh>
            <mesh position={[0.9, 1.16, 0.1]} rotation={[0, 0.2, 0]} material={mats.biraGreen}>
              <boxGeometry args={[0.85, 0.14, 1.15]} />
            </mesh>
          </group>

          <group position={[0, 0, -6.5]}>
            <mesh position={[0, 1.05, 0]} material={mats.darkTimber} castShadow>
              <boxGeometry args={[3.2, 2.1, 1.1]} />
            </mesh>
            <mesh position={[0, 1.35, 0.58]} material={mats.biraGreen}>
              <planeGeometry args={[2.4, 1.15]} />
            </mesh>
            <mesh ref={terminalRingRef} position={[0, 2.55, 0.1]} material={mats.brass}>
              <torusGeometry args={[0.46, 0.05, 8, 24]} />
            </mesh>
          </group>
        </group>
      )}

      {/* ================================================================
          NIRE ETXEA — PERSONAL HOME, WARDROBE CUSTOMIZER & TROPHY SHOWCASE
         ================================================================ */}
      {sceneId === 'etxea' && (
        <group>
          {/* Customizable woven central rug */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.4]}>
            <planeGeometry args={[5.4, 4.0]} />
            <meshStandardMaterial color={themeStyle.rugColor} roughness={0.92} />
          </mesh>

          {/* Study Desk + Interactive Wardrobe Mirror Station (West) */}
          <group position={[-4.7, 0, 0]}>
            <mesh position={[0, 0.48, 0]} material={mats.darkTimber} castShadow>
              <boxGeometry args={[1.8, 0.96, 2.8]} />
            </mesh>
            <mesh position={[0, 1.08, -0.5]} material={mats.brass}>
              <cylinderGeometry args={[0.22, 0.28, 0.25, 12]} />
            </mesh>
            {/* Tall glowing Wardrobe & Style Mirror */}
            <mesh position={[-0.55, 1.95, 0.4]} material={mats.brass} castShadow>
              <boxGeometry args={[0.16, 1.85, 1.2]} />
            </mesh>
            <mesh position={[-0.45, 1.95, 0.4]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[1.0, 1.65]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#38bdf8"
                emissiveIntensity={0.42}
                roughness={0.14}
                metalness={0.7}
              />
            </mesh>
          </group>

          {/* Customizable Reading Sofa (East) */}
          <group position={[4.7, 0, 0]}>
            <mesh position={[0, 0.36, 0]} castShadow>
              <boxGeometry args={[1.6, 0.72, 3.0]} />
              <meshStandardMaterial color={themeStyle.sofaColor} roughness={0.85} />
            </mesh>
            <mesh position={[0.62, 0.85, 0]} castShadow>
              <boxGeometry args={[0.38, 0.78, 3.0]} />
              <meshStandardMaterial color={themeStyle.sofaColor} roughness={0.85} />
            </mesh>
          </group>

          {/* Trophy & Badge Showcase Pedestal (North Wall — 7 Live 3D Trophy Slots) */}
          <group position={[0, 0, -3.8]}>
            <mesh position={[0, 0.55, 0]} material={mats.wallStone} castShadow>
              <boxGeometry args={[6.4, 1.1, 1.3]} />
            </mesh>
            {[
              { id: 'ku_architect', x: -2.55, mat: mats.kuBlue },
              { id: 'doinu_musician', x: -1.7, mat: mats.doinuAmber },
              { id: 'bira_speaker', x: -0.85, mat: mats.biraGreen },
              { id: 'zientzia_innovator', x: 0, mat: mats.exitGlow },
              { id: 'natura_guardian', x: 0.85, mat: mats.biraGreen },
              { id: 'historia_chronicler', x: 1.7, mat: mats.doinuAmber },
              { id: 'ikasigune_explorer', x: 2.55, mat: mats.brass },
            ].map((slot) => {
              const unlocked = earnedBadges.includes(slot.id);
              return (
                <group key={slot.id} position={[slot.x, 1.15, 0]}>
                  <mesh material={mats.steel}>
                    <cylinderGeometry args={[0.26, 0.32, 0.14, 14]} />
                  </mesh>
                  {unlocked && (
                    <mesh position={[0, 0.42, 0]} material={slot.mat} castShadow>
                      <octahedronGeometry args={[0.25, 0]} />
                    </mesh>
                  )}
                </group>
              );
            })}
          </group>
        </group>
      )}

      {/* Subtle architectural accent trim line on North Wall */}
      <mesh position={[0, wallH - 0.8, -halfD + 0.25]} material={accentMat}>
        <boxGeometry args={[halfW * 1.4, 0.14, 0.08]} />
      </mesh>

      {/* Interior NPCs */}
      {npcs.map((npc) => (
        <NPCMesh
          key={npc.id}
          npc={npc}
          runtimeRef={runtimeRef}
          contactShadowTex={textures.contactShadow}
        />
      ))}
    </group>
  );
};

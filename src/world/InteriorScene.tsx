import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { HomeThemeId } from '../types/world';
import { HOME_THEME_CATALOG } from '../systems/InventorySystem';
import { NPCSystem } from '../systems/NPCSystem';
import { ProceduralTextureSet } from './ProceduralTextures';
import { NPCMesh } from './NPCMesh';
import { WorldRuntimeState } from './RuntimeBridge';

interface InteriorSceneProps {
  textures: ProceduralTextureSet;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  earnedBadges: string[];
  homeTheme: HomeThemeId;
}

/**
 * InteriorScene: Walkable architectural interior for Nire Etxea
 * (Personal Home, Wardrobe Customizer & Live 3D Trophy Showcase).
 */
export const InteriorScene: React.FC<InteriorSceneProps> = ({
  textures,
  runtimeRef,
  earnedBadges,
  homeTheme,
}) => {
  const themeStyle = HOME_THEME_CATALOG[homeTheme] ?? HOME_THEME_CATALOG.bosque;
  const halfW = 6.8;
  const halfD = 5.8;
  const wallH = 4.8;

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
    mats.wallWarm.color.set(themeStyle.wallTint);
  }, [themeStyle.wallTint, mats]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  const npcs = useMemo(() => NPCSystem.getNPCsForScene('etxea'), []);

  return (
    <group name="interior-etxea">
      {/* Warm interior skylight & room illumination (calibrated for Three.js physical decay=2) */}
      <pointLight
        position={[0, wallH - 0.75, 0]}
        intensity={36}
        distance={26}
        decay={2}
        color={themeStyle.accentLight}
      />
      <pointLight position={[0, 3.2, -4.5]} intensity={18} distance={18} decay={2} color="#fff2dc" />

      {/* FLOOR */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        material={mats.floorTimber}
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

      {/* Ceiling deck & Basque exposed timber beams */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, wallH, 0]} material={mats.wallWarm}>
        <planeGeometry args={[halfW * 2, halfD * 2]} />
      </mesh>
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

      {/* NIRE ETXEA — PERSONAL HOME, WARDROBE CUSTOMIZER & TROPHY SHOWCASE */}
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

      {/* Subtle architectural accent trim line on North Wall */}
      <mesh position={[0, wallH - 0.8, -halfD + 0.25]} material={mats.brass}>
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

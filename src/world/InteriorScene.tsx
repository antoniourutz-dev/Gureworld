import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AppLanguage, HomeThemeId } from '../types/world';
import { HOME_THEME_CATALOG } from '../systems/InventorySystem';
import { NPCSystem } from '../systems/NPCSystem';
import { exampleWindow, palette as mosaicPalette, size as mosaicSize, type Gallery } from '../valley/mosaic';
import { ProceduralTextureSet } from './ProceduralTextures';
import { NPCMesh } from './NPCMesh';
import { WorldRuntimeState } from './RuntimeBridge';
import { useLatestPostalTexture } from './useLatestPostalTexture';

interface InteriorSceneProps {
  textures: ProceduralTextureSet;
  language?: AppLanguage;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  earnedBadges: string[];
  homeTheme: HomeThemeId;
  ownedShopIds?: string[];
  gallery?: Gallery;
}

/**
 * InteriorScene: Warm Basque Storybook home for Nire Etxea
 * (Sunlit valley windows, Wardrobe Mirror, 8 unique sculpted 3D trophies,
 * player stained-glass wall mosaic, live framed postcard, and 5 purchasable 3D home decorations).
 */
export const InteriorScene: React.FC<InteriorSceneProps> = ({
  textures,
  language = 'es',
  runtimeRef,
  earnedBadges,
  homeTheme,
  ownedShopIds = [],
  gallery,
}) => {
  const { texture: latestPostalTex, hasCustomPostal } = useLatestPostalTexture(language);
  const themeStyle = HOME_THEME_CATALOG[homeTheme] ?? HOME_THEME_CATALOG.bosque;
  const halfW = 6.8;
  const halfD = 5.8;
  const wallH = 4.8;

  const trophyRotorRef = useRef<THREE.Group>(null);
  const armillaryRef = useRef<THREE.Group>(null);
  const gramophoneDiscRef = useRef<THREE.Mesh>(null);
  const orreryInnerRef = useRef<THREE.Group>(null);
  const orreryOuterRef = useRef<THREE.Group>(null);
  const galtzaLampRef = useRef<THREE.Group>(null);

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
      vinyl: new THREE.MeshStandardMaterial({
        color: '#18181b',
        roughness: 0.3,
        metalness: 0.4,
      }),
      terracotta: new THREE.MeshStandardMaterial({
        color: '#b85335',
        roughness: 0.78,
      }),
      leafGreen: new THREE.MeshStandardMaterial({
        color: '#22a667',
        roughness: 0.68,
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
      flyschViolet: new THREE.MeshStandardMaterial({
        color: '#c084fc',
        emissive: '#7e22ce',
        emissiveIntensity: 0.55,
        roughness: 0.28,
        metalness: 0.35,
      }),
      crimsonGlow: new THREE.MeshStandardMaterial({
        color: '#f87171',
        emissive: '#ef4444',
        emissiveIntensity: 1.45,
        roughness: 0.25,
      }),
      paperCream: new THREE.MeshStandardMaterial({
        color: '#fffbeb',
        roughness: 0.78,
      }),
      windowSky: new THREE.MeshBasicMaterial({
        color: '#bae6fd',
      }),
      sunbeam: new THREE.MeshBasicMaterial({
        color: '#fef3c7',
        transparent: true,
        opacity: 0.085,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
      glassCase: new THREE.MeshStandardMaterial({
        color: '#e0f2fe',
        transparent: true,
        opacity: 0.26,
        roughness: 0.1,
        metalness: 0.2,
        depthWrite: false,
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

  // Stained-glass artwork texture for East Wall (shows player's own Art mosaic if created!)
  const wallMosaicTex = useMemo(() => {
    const cells = gallery?.[0] ?? gallery?.[1] ?? exampleWindow(0);
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#3b2b20';
      ctx.fillRect(0, 0, 256, 256);
      const cellPx = 256 / mosaicSize;
      for (let i = 0; i < cells.length; i++) {
        const cx = (i % mosaicSize) * cellPx;
        const cy = Math.floor(i / mosaicSize) * cellPx;
        ctx.fillStyle = mosaicPalette[cells[i]] ?? mosaicPalette[0];
        ctx.fillRect(cx + 3, cy + 3, cellPx - 6, cellPx - 6);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [gallery]);

  useEffect(() => () => wallMosaicTex.dispose(), [wallMosaicTex]);

  useEffect(() => {
    mats.wallWarm.color.set(themeStyle.wallTint);
  }, [themeStyle.wallTint, mats]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    if (trophyRotorRef.current) trophyRotorRef.current.rotation.z -= dt * 2.1;
    if (armillaryRef.current) armillaryRef.current.rotation.y += dt * 0.85;
    if (gramophoneDiscRef.current) gramophoneDiscRef.current.rotation.y += dt * 1.9;
    if (orreryInnerRef.current) orreryInnerRef.current.rotation.y = t * 1.15;
    if (orreryOuterRef.current) orreryOuterRef.current.rotation.y = -t * 0.55;
    if (galtzaLampRef.current) {
      galtzaLampRef.current.position.y = 1.62 + Math.sin(t * 2.6) * 0.08;
      galtzaLampRef.current.rotation.y = t * 0.7;
    }
  });

  const npcs = useMemo(() => NPCSystem.getNPCsForScene('etxea'), []);
  const hasGramophone = ownedShopIds.includes('shop_home_gramophone');
  const hasOakBonsai = ownedShopIds.includes('shop_home_oak_bonsai');
  const hasOrrery = ownedShopIds.includes('shop_home_orrery');
  const hasFlyschFossil = ownedShopIds.includes('shop_home_flysch_fossil');
  const hasGaltzaLamp = ownedShopIds.includes('shop_home_galtzagorri_lamp');

  return (
    <group name="interior-etxea">
      {/* Warm interior skylight & room illumination (calibrated for Three.js physical decay=2) */}
      <pointLight
        position={[0, wallH - 0.75, 0]}
        intensity={40}
        distance={26}
        decay={2}
        color={themeStyle.accentLight}
      />
      <pointLight position={[0, 3.2, -4.3]} intensity={20} distance={18} decay={2} color="#fff2dc" />
      {hasGaltzaLamp && (
        <pointLight position={[4.5, 2.0, 2.5]} intensity={14} distance={10} decay={2} color="#fca5a5" />
      )}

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

      {/* SUNLIT BASQUE VALLEY WINDOWS (West Wall — unobstructed warm daylight into the room) */}
      {[-3.1, 2.8].map((wz, idx) => (
        <group key={idx} position={[-halfW + 0.25, 2.75, wz]} rotation={[0, Math.PI / 2, 0]}>
          <mesh material={mats.darkTimber}>
            <boxGeometry args={[2.1, 1.75, 0.14]} />
          </mesh>
          <mesh position={[0, 0, 0.08]} material={mats.windowSky}>
            <planeGeometry args={[1.8, 1.46]} />
          </mesh>
          {/* Window mullions */}
          <mesh position={[0, 0, 0.1]} material={mats.darkTimber}>
            <boxGeometry args={[0.08, 1.52, 0.06]} />
          </mesh>
          <mesh position={[0, 0, 0.1]} material={mats.darkTimber}>
            <boxGeometry args={[1.85, 0.08, 0.06]} />
          </mesh>
          {/* Warm diagonal volumetric sunbeam */}
          <mesh position={[0, -1.2, 1.25]} rotation={[0.58, 0, 0]} material={mats.sunbeam}>
            <planeGeometry args={[1.8, 3.1]} />
          </mesh>
        </group>
      ))}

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

      {/* NIRE ETXEA — PERSONAL HOME, WARDROBE, DECOR & 3D TROPHY SHOWCASE */}
      <group>
        {/* Customizable woven central rug with brass corner trim */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0.4]}>
          <planeGeometry args={[5.4, 4.0]} />
          <meshStandardMaterial color={themeStyle.rugColor} roughness={0.92} />
        </mesh>

        {/* Study Desk + Interactive Wardrobe Mirror Station (West) */}
        <group position={[-4.7, 0, 0]}>
          <mesh position={[0, 0.48, 0]} material={mats.darkTimber} castShadow>
            <boxGeometry args={[1.8, 0.96, 2.8]} />
          </mesh>
          <mesh position={[0, 1.08, -0.75]} material={mats.brass}>
            <cylinderGeometry args={[0.2, 0.26, 0.24, 12]} />
          </mesh>

          {/* SHOP DECOR #1: Doinu Spinning Brass Gramophone */}
          {hasGramophone && (
            <group position={[0.22, 0.98, 0.85]} name="home-decor-gramophone">
              <mesh position={[0, 0.12, 0]} material={mats.darkTimber} castShadow>
                <boxGeometry args={[0.54, 0.24, 0.54]} />
              </mesh>
              <mesh ref={gramophoneDiscRef} position={[0, 0.26, 0]} material={mats.vinyl}>
                <cylinderGeometry args={[0.22, 0.22, 0.03, 18]} />
              </mesh>
              <mesh position={[-0.14, 0.46, -0.12]} rotation={[0.35, 0.5, -0.45]} material={mats.brass}>
                <coneGeometry args={[0.22, 0.44, 14, 1, true]} />
              </mesh>
            </group>
          )}

          {/* Tall glowing Wardrobe & Style Mirror */}
          <mesh position={[-0.55, 1.95, 0.15]} material={mats.brass} castShadow>
            <boxGeometry args={[0.16, 1.85, 1.2]} />
          </mesh>
          <mesh position={[-0.45, 1.95, 0.15]} rotation={[0, Math.PI / 2, 0]}>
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

        {/* Customizable Reading Sofa (East) + Player's Stained-Glass Wall Art */}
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

        {/* Illuminated Stained-Glass Mosaic Painting on East Wall */}
        <group position={[halfW - 0.26, 2.55, 0]} rotation={[0, -Math.PI / 2, 0]} name="home-gallery-frame">
          <mesh material={mats.brass} castShadow>
            <boxGeometry args={[2.15, 2.15, 0.12]} />
          </mesh>
          <mesh position={[0, 0, 0.08]}>
            <planeGeometry args={[1.88, 1.88]} />
            <meshStandardMaterial
              map={wallMosaicTex}
              emissive="#fff4cf"
              emissiveMap={wallMosaicTex}
              emissiveIntensity={0.35}
              roughness={0.28}
            />
          </mesh>
        </group>

        {/* Live Framed Postcard Painting on North-East Wall (updates from Taller de Postales) */}
        <group position={[4.75, 2.55, -halfD + 0.28]} name="home-postal-frame">
          <mesh material={mats.darkTimber} castShadow>
            <boxGeometry args={[2.32, 1.78, 0.1]} />
          </mesh>
          <mesh position={[0, 0, 0.025]} material={mats.brass}>
            <boxGeometry args={[2.18, 1.64, 0.08]} />
          </mesh>
          <mesh position={[0, 0, 0.075]}>
            <planeGeometry args={[2.0, 1.5]} />
            <meshStandardMaterial
              map={latestPostalTex}
              emissive="#fff6dd"
              emissiveMap={latestPostalTex}
              emissiveIntensity={
                hasCustomPostal || earnedBadges.includes('postal_artist') ? 0.34 : 0.22
              }
              roughness={0.32}
            />
          </mesh>
          {/* Crimson wax-seal ribbon pin when the player has created a custom postcard */}
          {(hasCustomPostal || earnedBadges.includes('postal_artist')) && (
            <mesh position={[0.88, 0.68, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.11, 0.11, 0.03, 14]} />
              <meshStandardMaterial
                color="#e11d48"
                emissive="#f43f5e"
                emissiveIntensity={0.75}
                roughness={0.28}
              />
            </mesh>
          )}
        </group>

        {/* SHOP DECOR #2: Mini Gernika Oak Bonsai (Northwest sunlit corner) */}
        {hasOakBonsai && (
          <group position={[-5.1, 0, -4.1]} name="home-decor-oak-bonsai">
            <mesh position={[0, 0.32, 0]} material={mats.terracotta} castShadow>
              <cylinderGeometry args={[0.42, 0.3, 0.64, 12]} />
            </mesh>
            <mesh position={[0, 0.88, 0]} material={mats.darkTimber} castShadow>
              <cylinderGeometry args={[0.09, 0.14, 0.75, 8]} />
            </mesh>
            <mesh position={[0, 1.38, 0]} material={mats.leafGreen} castShadow>
              <dodecahedronGeometry args={[0.48, 1]} />
            </mesh>
            <mesh position={[0.25, 1.56, 0.12]} material={mats.leafGreen}>
              <dodecahedronGeometry args={[0.28, 0]} />
            </mesh>
          </group>
        )}

        {/* SHOP DECOR #3: Hypatia's Animated Brass Orrery (Southeast clear corner) */}
        {hasOrrery && (
          <group position={[4.85, 0, 4.1]} name="home-decor-orrery">
            <mesh position={[0, 0.48, 0]} material={mats.wallStone} castShadow>
              <cylinderGeometry args={[0.38, 0.46, 0.96, 12]} />
            </mesh>
            <mesh position={[0, 1.32, 0]} material={mats.doinuAmber}>
              <sphereGeometry args={[0.16, 12, 12]} />
            </mesh>
            <group ref={orreryInnerRef} position={[0, 1.32, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
                <torusGeometry args={[0.38, 0.016, 6, 20]} />
              </mesh>
              <mesh position={[0.38, 0, 0]} material={mats.kuBlue}>
                <sphereGeometry args={[0.075, 10, 10]} />
              </mesh>
            </group>
            <group ref={orreryOuterRef} position={[0, 1.32, 0]}>
              <mesh rotation={[Math.PI / 2, 0.18, 0]} material={mats.brass}>
                <torusGeometry args={[0.62, 0.016, 6, 24]} />
              </mesh>
              <mesh position={[-0.62, 0.1, 0]} material={mats.biraGreen}>
                <sphereGeometry args={[0.09, 10, 10]} />
              </mesh>
            </group>
          </group>
        )}

        {/* SHOP DECOR #4: Zumaia Flysch Ammonite Fossil Display (Southwest corner) */}
        {hasFlyschFossil && (
          <group position={[-4.9, 0, 3.6]} name="home-decor-flysch-fossil">
            <mesh position={[0, 0.45, 0]} material={mats.steel} castShadow>
              <boxGeometry args={[0.88, 0.9, 0.88]} />
            </mesh>
            <mesh position={[0, 1.18, 0]} rotation={[0.25, 0.5, 0]} material={mats.flyschViolet}>
              <torusGeometry args={[0.22, 0.085, 8, 18, Math.PI * 1.65]} />
            </mesh>
            <mesh position={[0, 1.24, 0]} material={mats.glassCase}>
              <boxGeometry args={[0.74, 0.72, 0.74]} />
            </mesh>
          </group>
        )}

        {/* SHOP DECOR #5: Floating Galtzagorri Firefly Lantern (Beside Sofa) */}
        {hasGaltzaLamp && (
          <group position={[4.55, 0, 2.55]} name="home-decor-galtzagorri-lamp">
            <mesh position={[0, 0.9, 0]} material={mats.brass} castShadow>
              <cylinderGeometry args={[0.04, 0.07, 1.8, 8]} />
            </mesh>
            <mesh position={[0, 0.06, 0]} material={mats.steel}>
              <cylinderGeometry args={[0.26, 0.3, 0.12, 12]} />
            </mesh>
            <group ref={galtzaLampRef} position={[0, 1.62, 0]}>
              <mesh material={mats.crimsonGlow}>
                <octahedronGeometry args={[0.2, 0]} />
              </mesh>
              <mesh position={[0, 0.2, 0]} material={mats.brass}>
                <coneGeometry args={[0.18, 0.16, 8]} />
              </mesh>
            </group>
          </group>
        )}

        {/* Trophy & Badge Showcase Pedestal (North Wall — 8 Unique Sculpted 3D Trophies) */}
        <group position={[0, 0, -3.8]}>
          <mesh position={[0, 0.55, 0]} material={mats.wallStone} castShadow>
            <boxGeometry args={[6.8, 1.1, 1.3]} />
          </mesh>
          {[
            { id: 'ku_architect', x: -2.8 },
            { id: 'doinu_musician', x: -2.0 },
            { id: 'bira_speaker', x: -1.2 },
            { id: 'zientzia_innovator', x: -0.4 },
            { id: 'natura_guardian', x: 0.4 },
            { id: 'historia_chronicler', x: 1.2 },
            { id: 'ikasigune_explorer', x: 2.0 },
            { id: 'korrika_runner', x: 2.8 },
          ].map((slot) => {
            const unlocked =
              slot.id === 'korrika_runner'
                ? earnedBadges.includes('korrika_runner') || earnedBadges.includes('korrika_champion')
                : earnedBadges.includes(slot.id);
            return (
              <group key={slot.id} position={[slot.x, 1.15, 0]}>
                <mesh material={mats.steel}>
                  <cylinderGeometry args={[0.25, 0.31, 0.14, 14]} />
                </mesh>
                {unlocked && slot.id === 'ku_architect' && (
                  <group position={[0, 0.25, 0]}>
                    <mesh rotation={[0, 0, 0]} material={mats.kuBlue} castShadow>
                      <torusGeometry args={[0.22, 0.055, 8, 18, Math.PI]} />
                    </mesh>
                    <mesh position={[0, 0.26, 0]} material={mats.brass}>
                      <boxGeometry args={[0.12, 0.12, 0.12]} />
                    </mesh>
                  </group>
                )}
                {unlocked && slot.id === 'doinu_musician' && (
                  <group position={[0, 0.22, 0]}>
                    <mesh position={[0, 0.05, 0]} material={mats.brass} castShadow>
                      <cylinderGeometry args={[0.035, 0.045, 0.24, 8]} />
                    </mesh>
                    <mesh position={[-0.09, 0.28, 0]} material={mats.doinuAmber} castShadow>
                      <cylinderGeometry args={[0.028, 0.028, 0.32, 8]} />
                    </mesh>
                    <mesh position={[0.09, 0.28, 0]} material={mats.doinuAmber} castShadow>
                      <cylinderGeometry args={[0.028, 0.028, 0.32, 8]} />
                    </mesh>
                    <mesh position={[0, 0.14, 0]} material={mats.brass}>
                      <boxGeometry args={[0.22, 0.05, 0.05]} />
                    </mesh>
                  </group>
                )}
                {unlocked && slot.id === 'bira_speaker' && (
                  <group position={[0, 0.24, 0]} rotation={[0.28, 0, 0]}>
                    <mesh position={[-0.12, 0, 0]} rotation={[0, 0, 0.28]} material={mats.biraGreen} castShadow>
                      <boxGeometry args={[0.24, 0.05, 0.3]} />
                    </mesh>
                    <mesh position={[0.12, 0, 0]} rotation={[0, 0, -0.28]} material={mats.biraGreen} castShadow>
                      <boxGeometry args={[0.24, 0.05, 0.3]} />
                    </mesh>
                    <mesh position={[0, 0.05, 0]} material={mats.paperCream}>
                      <boxGeometry args={[0.38, 0.04, 0.26]} />
                    </mesh>
                  </group>
                )}
                {unlocked && slot.id === 'zientzia_innovator' && (
                  <group position={[0, 0.28, 0]}>
                    <mesh material={mats.steel} castShadow>
                      <cylinderGeometry args={[0.035, 0.05, 0.45, 8]} />
                    </mesh>
                    <group ref={trophyRotorRef} position={[0, 0.22, 0.05]}>
                      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
                        <group key={i} rotation={[0, 0, ang]}>
                          <mesh position={[0, 0.12, 0]} material={mats.exitGlow}>
                            <boxGeometry args={[0.045, 0.22, 0.02]} />
                          </mesh>
                        </group>
                      ))}
                    </group>
                  </group>
                )}
                {unlocked && slot.id === 'natura_guardian' && (
                  <group position={[0, 0.3, 0]}>
                    <mesh position={[0, -0.1, 0]} material={mats.darkTimber}>
                      <cylinderGeometry args={[0.04, 0.06, 0.2, 6]} />
                    </mesh>
                    <mesh position={[0, 0.05, 0]} material={mats.leafGreen} castShadow>
                      <dodecahedronGeometry args={[0.16, 0]} />
                    </mesh>
                    <mesh material={mats.glassCase}>
                      <sphereGeometry args={[0.24, 12, 12]} />
                    </mesh>
                  </group>
                )}
                {unlocked && slot.id === 'historia_chronicler' && (
                  <group ref={armillaryRef} position={[0, 0.34, 0]}>
                    <mesh material={mats.brass} castShadow>
                      <torusGeometry args={[0.22, 0.03, 8, 20]} />
                    </mesh>
                    <mesh rotation={[0, Math.PI / 2, 0.45]} material={mats.doinuAmber}>
                      <torusGeometry args={[0.17, 0.024, 8, 18]} />
                    </mesh>
                    <mesh material={mats.brass}>
                      <sphereGeometry args={[0.07, 8, 8]} />
                    </mesh>
                  </group>
                )}
                {unlocked && slot.id === 'ikasigune_explorer' && (
                  <group position={[0, 0.34, 0]}>
                    <mesh material={mats.brass} castShadow>
                      <octahedronGeometry args={[0.22, 0]} />
                    </mesh>
                    <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.exitGlow}>
                      <torusGeometry args={[0.27, 0.025, 8, 18]} />
                    </mesh>
                  </group>
                )}
                {unlocked && slot.id === 'korrika_runner' && (
                  <group position={[0, 0.32, 0]} name="trophy-korrika-world">
                    <mesh material={mats.kuBlue} castShadow>
                      <torusGeometry args={[0.21, 0.032, 8, 20]} />
                    </mesh>
                    <mesh material={mats.brass}>
                      <octahedronGeometry args={[0.13, 0]} />
                    </mesh>
                    <mesh position={[0, -0.18, 0]} material={mats.doinuAmber}>
                      <boxGeometry args={[0.32, 0.05, 0.22]} />
                    </mesh>
                  </group>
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

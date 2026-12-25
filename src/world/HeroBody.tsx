import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { AvatarCustomization } from '../types/world';
import { HOVERBOARD_SKINS } from '../systems/InventorySystem';

// The hero model lives here so the valley and the character picker draw exactly the same child.
interface RoundedBoxProps {
  args: [number, number, number];
  radius?: number;
  smoothness?: number;
  material: THREE.Material;
  position?: [number, number, number];
  castShadow?: boolean;
}

const RoundedBox: React.FC<RoundedBoxProps> = React.memo(
  ({ args, radius = 0.05, smoothness = 2, material, position, castShadow }) => {
    const [w, h, d] = args;
    const geometry = useMemo(() => {
      const r = Math.min(radius, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
      const iw = Math.max(1e-4, w - 2 * r);
      const ih = Math.max(1e-4, h - 2 * r);
      const id = Math.max(1e-4, d - 2 * r);
      const shape = new THREE.Shape();
      shape.moveTo(-iw / 2, -ih / 2);
      shape.lineTo(iw / 2, -ih / 2);
      shape.lineTo(iw / 2, ih / 2);
      shape.lineTo(-iw / 2, ih / 2);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: id,
        bevelEnabled: true,
        bevelThickness: r,
        bevelSize: r,
        bevelSegments: smoothness,
        curveSegments: smoothness,
      });
      geo.center();
      return geo;
    }, [w, h, d, radius, smoothness]);

    useEffect(() => () => geometry.dispose(), [geometry]);

    return <mesh geometry={geometry} material={material} position={position} castShadow={castShadow} />;
  }
);


/** A lighter strand of the same hair colour. */
const shine = (hex: string) => new THREE.Color(hex).multiplyScalar(1.22).addScalar(0.006);

export function useHeroRig() {
  return {
    bodyRef: useRef<THREE.Group>(null),
    headRef: useRef<THREE.Group>(null),
    leftLegRef: useRef<THREE.Group>(null),
    rightLegRef: useRef<THREE.Group>(null),
    leftArmRef: useRef<THREE.Group>(null),
    rightArmRef: useRef<THREE.Group>(null),
    kneeL: useRef<THREE.Group>(null),
    kneeR: useRef<THREE.Group>(null),
    elbowL: useRef<THREE.Group>(null),
    elbowR: useRef<THREE.Group>(null),
    scarfEnd: useRef<THREE.Group>(null),
    gaze: useRef<THREE.Group>(null),
    shoulders: useRef<THREE.Group>(null),
    compass: useRef<THREE.Group>(null),
    pack: useRef<THREE.Group>(null),
    hairTuft: useRef<THREE.Group>(null),
    smile: useRef<THREE.Mesh>(null),
    feet: useRef<(THREE.Group | null)[]>([]),
  };
}
export type HeroRig = ReturnType<typeof useHeroRig>;

export function useHeroMats(avatar: AvatarCustomization) {
  const mats = useMemo(
    () => ({
      boots: new THREE.MeshStandardMaterial({ color: '#3b2d26', roughness: 0.85, metalness: 0.05 }),
      trousers: new THREE.MeshStandardMaterial({ color: '#2b3a4a', roughness: 0.82, metalness: 0.02 }),
      jacket: new THREE.MeshStandardMaterial({ color: avatar.jacketColor, roughness: 0.62, metalness: 0.05 }),
      shirtTrim: new THREE.MeshStandardMaterial({ color: '#e9e4d8', roughness: 0.72, metalness: 0.02 }),
      scarf: new THREE.MeshStandardMaterial({ color: avatar.scarfColor, roughness: 0.74, metalness: 0.02 }),
      pack: new THREE.MeshStandardMaterial({ color: '#8f5d38', roughness: 0.78, metalness: 0.06 }),
      brass: new THREE.MeshStandardMaterial({ color: '#deb85c', roughness: 0.26, metalness: 0.85 }),
      skin: new THREE.MeshStandardMaterial({ color: '#f2c9a9', roughness: 0.62, metalness: 0.02 }),
      highlight:new THREE.MeshStandardMaterial({color:shine(avatar.hairColor),roughness:.71}),
      hair: new THREE.MeshStandardMaterial({ color: avatar.hairColor, roughness: 0.78, metalness: 0.05 }),
      eyes: new THREE.MeshStandardMaterial({ color: '#19222b', roughness: 0.25, metalness: 0.1 }),
      iris: new THREE.MeshStandardMaterial({ color: avatar.eyeColor ?? '#4a2f22', roughness: 0.3 }),
      sclera: new THREE.MeshStandardMaterial({ color: '#fffdf6', roughness: 0.4 }),
      dust: new THREE.MeshBasicMaterial({ color: '#e8e4d8', transparent: true, opacity: 0.55 }),
      txapela: new THREE.MeshStandardMaterial({ color: '#19212e', roughness: 0.88, metalness: 0.02 }),
      cap: new THREE.MeshStandardMaterial({ color: '#2b82d9', roughness: 0.62, metalness: 0.06 }),
      visorCyan: new THREE.MeshStandardMaterial({
        color: '#22d3ee',
        emissive: '#0891b2',
        emissiveIntensity: 1.05,
        roughness: 0.18,
        metalness: 0.4,
      }),
      starGold: new THREE.MeshStandardMaterial({
        color: '#fde047',
        emissive: '#eab308',
        emissiveIntensity: 0.9,
        roughness: 0.22,
        metalness: 0.82,
      }),
      beretRed: new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.72, metalness: 0.04 }),
      arcadeNeon: new THREE.MeshStandardMaterial({
        color: '#e879f9',
        emissive: '#c026d3',
        emissiveIntensity: 1.15,
        roughness: 0.2,
        metalness: 0.4,
      }),
      wingEnergy: new THREE.MeshStandardMaterial({
        color: '#f0abfc',
        emissive: '#a855f7',
        emissiveIntensity: 0.95,
        roughness: 0.18,
        transparent: true,
        opacity: 0.88,
      }),
      leafGreen: new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.65, metalness: 0.04 }),
      blush: new THREE.MeshStandardMaterial({ color: '#f48c8c', roughness: 0.75 }),
      boardDeck: new THREE.MeshStandardMaterial({
        color: '#1e2f3d',
        roughness: 0.34,
        metalness: 0.68,
      }),
      boardGlow: new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#06b6d4',
        emissiveIntensity: 1.5,
        roughness: 0.2,
      }),
      airJumpRing: new THREE.MeshBasicMaterial({
        color: '#4ae095',
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      landingRing: new THREE.MeshBasicMaterial({
        color: '#e6e0d2',
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Sync live avatar customization colors & hoverboard skin immediately without remounting meshes
  useEffect(() => {
    mats.jacket.color.set(avatar.jacketColor);
    mats.scarf.color.set(avatar.scarfColor);
    mats.iris.color.set(avatar.eyeColor ?? '#4a2f22');
    mats.hair.color.set(avatar.hairColor);
    mats.highlight.color.copy(shine(avatar.hairColor));
    const skin = HOVERBOARD_SKINS.find((s) => s.id === (avatar.hoverboardSkin ?? 'cyan')) ?? HOVERBOARD_SKINS[0];
    mats.boardDeck.color.set(skin.primaryColor);
    mats.boardGlow.color.set(skin.glowColor);
    mats.boardGlow.emissive.set(skin.glowColor);
  }, [avatar.jacketColor, avatar.scarfColor, avatar.hairColor, avatar.hoverboardSkin, avatar.eyeColor, mats]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);
  return mats;
}
export type HeroMats = ReturnType<typeof useHeroMats>;

function Fringe({ kind, mats }: { kind: 'swept' | 'straight'; mats: HeroMats }) {
  return kind === 'straight' ? (
    <>
      {[-2, -1, 0, 1, 2].map((j) => (
        <mesh
          key={j}
          position={[j * 0.066, 0.112 - Math.abs(j) * 0.006, 0.192 - j * j * 0.0135]}
          rotation={[-0.16, j * 0.27, 0]}
          scale={[0.72, 1.12, 0.52]}
          material={j % 2 ? mats.highlight : mats.hair}
        >
          <sphereGeometry args={[0.063, 12, 10]} />
        </mesh>
      ))}
    </>
  ) : (
    <>
      {[
        [-0.125, 0.128, 0.142, 0.55],
        [-0.045, 0.156, 0.176, 0.38],
        [0.055, 0.158, 0.172, -0.42],
        [0.135, 0.122, 0.134, -0.72],
      ].map(([x, y, z, r], j) => (
        <mesh key={j} position={[x, y, z]} rotation={[-0.35, x * 2.6, r]} scale={[1.32, 0.62, 0.6]} material={j % 2 ? mats.highlight : mats.hair}>
          <sphereGeometry args={[0.076, 14, 10]} />
        </mesh>
      ))}
    </>
  );
}

export function HeroBody({ avatar, mats, rig }: { avatar: AvatarCustomization; mats: HeroMats; rig: HeroRig }) {
  const { bodyRef, headRef, leftLegRef, rightLegRef, leftArmRef, rightArmRef, kneeL, kneeR, elbowL, elbowR, scarfEnd, gaze, shoulders, compass, pack, hairTuft, smile, feet } = rig;
  return (
      <group ref={bodyRef}>
        {[-1,1].map(s=><group key={s} ref={s<0?leftLegRef:rightLegRef} position={[s*.125,.716,0]}>
          <mesh material={mats.trousers} position={[0,-.147,0]} castShadow><capsuleGeometry args={[.115,.216,6,12]}/></mesh>
          <group ref={s<0?kneeL:kneeR} position={[0,-.309,0]}>
            <mesh material={mats.trousers} position={[0,-.115,0]} castShadow><capsuleGeometry args={[.104,.219,6,12]}/></mesh>
            <mesh material={mats.boots} position={[0,-.256,0]}><cylinderGeometry args={[.115,.118,.15,12]}/></mesh>
            <mesh material={mats.pack} position={[0,-.18,0]}><cylinderGeometry args={[.123,.12,.064,12]}/></mesh>
            <group ref={g=>{feet.current[s<0?0:1]=g}} position={[0,-.29,0]}>
            <mesh material={mats.boots} position={[0,-.02,.048]} scale={[1,.8,1.52]} castShadow><sphereGeometry args={[.122,14,9]}/></mesh>
            <RoundedBox args={[.239,.061,.348]} radius={.03} smoothness={2} material={mats.pack} position={[0,-.086,.048]}/>
            <mesh material={mats.scarf} position={[0,.041,.117]} rotation={[.35,0,0]}><boxGeometry args={[.153,.023,.067]}/></mesh>
            <mesh material={mats.shirtTrim} position={[0,-.014,-.122]}><boxGeometry args={[.127,.029,.026]}/></mesh>
            </group>
            <mesh position={[s*.117,-.194,.01]} material={mats.brass}><sphereGeometry args={[.025,8,6]}/></mesh>
          </group>
        </group>)}
        <group ref={shoulders}>
        {/* Gender-tailored Torso & Tunic Silhouette (Chico vs Chica) */}
        {avatar.gender === 'chica' ? (
          <group>
            <mesh position={[0, 1.07, 0]} material={mats.jacket} castShadow>
              <cylinderGeometry args={[.241,.258,.58,20]} />
            </mesh>
            {/* Flared adventure tunic / skirt hem */}
            <mesh position={[0, 0.73, 0]} material={mats.jacket} castShadow>
              <cylinderGeometry args={[0.21, 0.32, 0.28, 14]} />
            </mesh>
            <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.scarf}>
              <torusGeometry args={[0.31, 0.022, 6, 18]} />
            </mesh>
          </group>
        ) : (
          <group>
            <mesh position={[0, 1.04, 0]} material={mats.jacket} castShadow>
              <cylinderGeometry args={[.252,.27,.64,20]} />
            </mesh>
            {/* Explorer shoulder accent pads */}
            <mesh position={[-0.22, 1.29, 0]} material={mats.jacket} castShadow>
              <sphereGeometry args={[0.095, 10, 10]} />
            </mesh>
            <mesh position={[0.22, 1.29, 0]} material={mats.jacket} castShadow>
              <sphereGeometry args={[0.095, 10, 10]} />
            </mesh>
          </group>
        )}

        <mesh position={[0,1.075,.259]} material={mats.shirtTrim}><boxGeometry args={[.022,.49,.024]}/></mesh>
        {[-1,1].map(s=><group key={s}>
          <mesh position={[s*.153,1.108,.194]} rotation={[0,s*.64,.12*s]} material={mats.pack}>
            <capsuleGeometry args={[.035,.407,5,10]}/>
          </mesh>
          <mesh position={[s*.15,1.08,.235]} material={mats.brass}><boxGeometry args={[.069,.048,.026]}/></mesh>
        </group>)}
        <mesh position={[0, 0.78, 0]} material={mats.pack} castShadow>
          <cylinderGeometry args={[.276,.276,.09,18]} />
        </mesh>
        <mesh position={[0, 0.78, 0.277]} material={mats.brass}>
          <boxGeometry args={[0.11, 0.08, 0.04]} />
        </mesh>

        <mesh position={[0,1.365,0]} rotation={[1.48,0,.2]} material={mats.scarf} castShadow>
          <torusGeometry args={[.221,.084,10,24]}/>
        </mesh>
        <group ref={scarfEnd} position={[-.232,1.371,-.246]}>
          <RoundedBox args={[.152,.455,.048]} radius={.021} smoothness={2} material={mats.scarf} position={[0,-.219,0]}/>
          {[-.33,-.394].map(y=><mesh key={y} material={mats.shirtTrim} position={[0,y,0]}><boxGeometry args={[.151,.025,.051]}/></mesh>)}
        </group>
        {/* CUSTOMIZABLE 3D BACKPACKS & EQUIPABLE SHOP GEAR */}
        {(avatar.backpack ?? 'classic') === 'classic' && (
          <group ref={pack} position={[0,1.012,-.289]}>
            <RoundedBox castShadow material={mats.pack} args={[.46,.51,.245]} smoothness={2} radius={.085}/>
            <RoundedBox material={mats.boots} args={[.454,.2,.107]} position={[0,.124,-.103]} radius={.043} smoothness={2}/>
            <RoundedBox material={mats.pack} args={[.32,.16,.07]} position={[0,-.122,-.126]} radius={.034} smoothness={2}/>
            <mesh position={[0,.26,0]} rotation={[0,0,Math.PI/2]} material={mats.shirtTrim}><capsuleGeometry args={[.077,.395,6,12]}/></mesh>
            {[-1,1].map(s=><mesh key={s} position={[s*.135,.26,0]} rotation={[0,0,Math.PI/2]} material={mats.boots}><cylinderGeometry args={[.081,.081,.047,12]}/></mesh>)}
            {[-1,1].map(s=><group key={s}>
             <RoundedBox position={[s*.161,.106,-.153]} args={[.049,.243,.023]} radius={.01} smoothness={2} material={mats.pack}/>
             <mesh position={[s*.161,.071,-.175]} material={mats.brass}><boxGeometry args={[.067,.041,.018]}/></mesh>
            </group>)}
            <mesh position={[0,.022,-.177]} material={mats.txapela} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.112,.112,.021,24]}/></mesh>
            <mesh position={[0,.022,-.198]} material={mats.brass}><torusGeometry args={[.109,.016,7,26]}/></mesh>
            <group ref={compass} position={[0,.022,-.199]}>
             <mesh position={[0,.042,0]} material={mats.visorCyan}><coneGeometry args={[.034,.099,4]}/></mesh>
             <mesh position={[0,-.042,0]} rotation-z={Math.PI} material={mats.starGold}><coneGeometry args={[.034,.099,4]}/></mesh>
            </group>
            <group position={[.232,-.091,-.051]}>
             <mesh material={mats.jacket}><capsuleGeometry args={[.062,.172,5,12]}/></mesh>
             <mesh position={[0,.133,0]} material={mats.brass}><cylinderGeometry args={[.041,.041,.049,12]}/></mesh>
             <mesh material={mats.shirtTrim}><cylinderGeometry args={[.065,.065,.028,12]}/></mesh>
            </group>
          </group>
        )}

        {avatar.backpack === 'nature_pack' && (
          <group position={[0, 1.08, -0.25]}>
            <mesh material={mats.leafGreen} castShadow>
              <boxGeometry args={[0.35, 0.42, 0.2]} />
            </mesh>
            <mesh position={[0, 0.26, -0.02]} material={mats.visorCyan}>
              <sphereGeometry args={[0.13, 12, 12]} />
            </mesh>
            <mesh position={[0, 0.34, -0.02]} material={mats.leafGreen}>
              <dodecahedronGeometry args={[0.12, 0]} />
            </mesh>
            <mesh position={[0.1, 0.4, -0.05]} rotation={[0, 0, -0.5]} material={mats.leafGreen}>
              <boxGeometry args={[0.14, 0.05, 0.07]} />
            </mesh>
          </group>
        )}

        {avatar.backpack === 'music_lute' && (
          <group position={[0.02, 1.12, -0.26]} rotation={[0.08, 0, -0.45]}>
            {/* Hand-carved concert lute body & neck */}
            <mesh position={[0, -0.1, 0]} material={mats.pack} castShadow>
              <sphereGeometry args={[0.23, 14, 12]} />
            </mesh>
            <mesh position={[0, -0.1, -0.16]} rotation={[Math.PI / 2, 0, 0]} material={mats.boots}>
              <cylinderGeometry args={[0.07, 0.07, 0.04, 12]} />
            </mesh>
            <mesh position={[0, 0.32, -0.04]} material={mats.boots} castShadow>
              <boxGeometry args={[0.08, 0.56, 0.06]} />
            </mesh>
            <mesh position={[0, 0.62, -0.04]} material={mats.brass}>
              <boxGeometry args={[0.14, 0.1, 0.08]} />
            </mesh>
          </group>
        )}

        {avatar.backpack === 'astro_pack' && (
          <group position={[0, 1.1, -0.25]}>
            <mesh position={[-0.12, 0, 0]} material={mats.shirtTrim} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 0.46, 12]} />
            </mesh>
            <mesh position={[0.12, 0, 0]} material={mats.shirtTrim} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 0.46, 12]} />
            </mesh>
            <mesh position={[0, 0.04, -0.08]} material={mats.visorCyan}>
              <octahedronGeometry args={[0.11, 0]} />
            </mesh>
            <mesh position={[-0.12, -0.25, 0]} material={mats.visorCyan}>
              <coneGeometry args={[0.07, 0.14, 10]} />
            </mesh>
            <mesh position={[0.12, -0.25, 0]} material={mats.visorCyan}>
              <coneGeometry args={[0.07, 0.14, 10]} />
            </mesh>
          </group>
        )}

        {avatar.backpack === 'jet_wings' && (
          <group position={[0, 1.14, -0.24]}>
            <mesh material={mats.boardDeck} castShadow>
              <boxGeometry args={[0.26, 0.3, 0.12]} />
            </mesh>
            <mesh position={[0, 0.04, -0.08]} material={mats.arcadeNeon}>
              <octahedronGeometry args={[0.09, 0]} />
            </mesh>
            {/* Left & Right glowing energy wings */}
            <mesh position={[-0.48, 0.12, -0.08]} rotation={[0.12, -0.26, 0.25]} material={mats.wingEnergy}>
              <boxGeometry args={[0.74, 0.24, 0.04]} />
            </mesh>
            <mesh position={[0.48, 0.12, -0.08]} rotation={[0.12, 0.26, -0.25]} material={mats.wingEnergy}>
              <boxGeometry args={[0.74, 0.24, 0.04]} />
            </mesh>
            <mesh position={[-0.36, -0.08, -0.07]} rotation={[0.12, -0.22, -0.18]} material={mats.visorCyan}>
              <boxGeometry args={[0.48, 0.14, 0.04]} />
            </mesh>
            <mesh position={[0.36, -0.08, -0.07]} rotation={[0.12, 0.22, 0.18]} material={mats.visorCyan}>
              <boxGeometry args={[0.48, 0.14, 0.04]} />
            </mesh>
          </group>
        )}

        {avatar.backpack === 'scroll_pack' && (
          <group position={[0, 1.1, -0.25]}>
            {/* Leather historian satchel */}
            <mesh material={mats.pack} castShadow>
              <boxGeometry args={[0.34, 0.4, 0.17]} />
            </mesh>
            {/* Twin parchment scrolls strapped across top */}
            <mesh position={[0, 0.23, -0.02]} rotation={[0, 0, Math.PI / 2]} material={mats.shirtTrim} castShadow>
              <cylinderGeometry args={[0.068, 0.068, 0.44, 12]} />
            </mesh>
            <mesh position={[0, 0.12, -0.1]} rotation={[0, 0, 0.28]} material={mats.shirtTrim} castShadow>
              <cylinderGeometry args={[0.055, 0.055, 0.38, 12]} />
            </mesh>
            {/* Brass astrolabe clasp */}
            <mesh position={[0, -0.02, -0.11]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
              <torusGeometry args={[0.075, 0.018, 8, 16]} />
            </mesh>
          </group>
        )}

        {[-1,1].map(s=><group key={s} ref={s<0?leftArmRef:rightArmRef} position={[s*.285,1.279,0]}>
          <mesh position={[0,-.113,0]} material={mats.jacket} castShadow><capsuleGeometry args={[.108,.21,6,12]}/></mesh>
          <group position={[0,-.234,0]} ref={s<0?elbowL:elbowR}>
            <mesh position={[0,-.085,0]} material={mats.jacket} castShadow><capsuleGeometry args={[.096,.152,6,12]}/></mesh>
            <mesh material={mats.shirtTrim} position={[0,-.171,0]}><cylinderGeometry args={[.104,.103,.057,12]}/></mesh>
            <mesh material={mats.skin} position={[0,-.261,0]}><sphereGeometry args={[.094,12,10]}/></mesh>
            <mesh material={mats.skin} position={[-s*.043,-.232,.071]}><sphereGeometry args={[.042,10,6]}/></mesh>
          </group>
        </group>)}
        <group ref={headRef} position={[0,1.704,0]} scale={1.42}>
          <mesh material={mats.skin} castShadow><sphereGeometry args={[.22,28,20]}/></mesh>
          {[-1,1].map(s=><mesh key={s} position={[s*.209,-.018,.012]} material={mats.skin}><sphereGeometry args={[.048,12,9]}/></mesh>)}
          {/* 5 DISTINCT 3D HAIR STYLES */}
          {(avatar.hairStyle ?? 'short') === 'short' && (
            <group>
              <mesh position={[0, 0.06, -0.03]} material={mats.hair} castShadow>
                <sphereGeometry args={[0.232, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              </mesh>
              <group ref={hairTuft}>
               {[-2,-1,0,1,2].map(j=><mesh key={j} position={[j*.071,.108-.006*j*j,-.205+.012*j*j]} rotation={[-.55,j*.32,-.59]} material={j%2?mats.hair:mats.highlight} scale={[.83,1.53,.61]}><sphereGeometry args={[.069,13,10]}/></mesh>)}
               {(avatar.hat??'none')==='none'&&<mesh position={[.056,.233,-.041]} rotation-z={-.66} material={mats.hair} scale={[.64,1.45,.84]}><sphereGeometry args={[.056,13,9]}/></mesh>}
              </group>
              {[-2,-1,0,1,2].map(j=><mesh key={j} position={[j*.078,.025+Math.abs(j)*.007,-.186+j*j*.012]} rotation={[.35,j*.24,-.26]} material={mats.hair} scale={[1,1.35,.75]}><sphereGeometry args={[.076,12,10]}/></mesh>)}
              {[-1,0,1].map(s=><mesh key={s} position={[s*.105,.139,.149-Math.abs(s)*.043]} rotation={[0,.21*s,-.41]} material={mats.hair} scale={[1.46,.69,1]} castShadow><sphereGeometry args={[.091,16,11]}/></mesh>)}
              {[-1,1].map(s=><mesh key={s} position={[s*.188,.05,.06]} material={mats.hair} scale={[.77,1.43,1]}><sphereGeometry args={[.073,12,8]}/></mesh>)}
            </group>
          )}

          {avatar.hairStyle === 'bob' && (
            <group>
              <mesh position={[0, 0.045, -0.025]} material={mats.hair} castShadow>
                <sphereGeometry args={[0.245, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              </mesh>
              {/* Rounded chin-length curtain that turns in at the tips */}
              {[-3, -2, -1, 0, 1, 2, 3].map((j) => {
                const a = (j / 3) * 1.72;
                return (
                  <mesh
                    key={j}
                    position={[Math.sin(a) * 0.196, -0.085, -0.02 - Math.cos(a) * 0.188]}
                    rotation={[0, a, 0]}
                    scale={[1, 1.95, 0.72]}
                    material={j % 2 ? mats.hair : mats.highlight}
                    castShadow
                  >
                    <sphereGeometry args={[0.092, 14, 10]} />
                  </mesh>
                );
              })}
              <Fringe kind="swept" mats={mats} />
              <group position={[0.17, 0.13, 0.13]} rotation={[0.2, 0.6, 0.35]}>
                {[-1, 1].map((s) => (
                  <mesh key={s} position={[s * 0.034, 0, 0]} rotation={[0, 0, s * 0.35]} scale={[1.25, 0.85, 0.6]} material={mats.scarf}>
                    <sphereGeometry args={[0.032, 10, 8]} />
                  </mesh>
                ))}
                <mesh material={mats.shirtTrim}>
                  <sphereGeometry args={[0.016, 8, 8]} />
                </mesh>
              </group>
            </group>
          )}

          {(avatar.hairStyle === 'long' || avatar.hairStyle === 'long_fringe') && (
            <group>
              <mesh position={[0, 0.05, -0.025]} material={mats.hair} castShadow>
                <sphereGeometry args={[0.242, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              </mesh>
              {/* Falls outside the backpack so it reads as long hair from the chase camera */}
              <group ref={hairTuft} position={[0, -0.02, -0.17]}>
                {[-2, -1, 0, 1, 2].map((j) => (
                  <group key={j} position={[j * 0.077, 0, Math.abs(j) * 0.026]} rotation={[0.2, 0, j * 0.035]}>
                    <mesh position={[0, -0.1, -0.035]} scale={[1.22, 2.35, 0.8]} material={j % 2 ? mats.highlight : mats.hair} castShadow>
                      <sphereGeometry args={[0.083, 14, 10]} />
                    </mesh>
                    <mesh
                      position={[0, -0.33 + Math.abs(j) * 0.022, -0.1]}
                      scale={[1.2, 2.7, 0.62]}
                      material={j % 2 ? mats.hair : mats.highlight}
                      castShadow
                    >
                      <sphereGeometry args={[0.079, 14, 10]} />
                    </mesh>
                  </group>
                ))}
              </group>
              {/* Two front locks frame the face */}
              {[-1, 1].map((s) => (
                <group key={s}>
                  <mesh position={[s * 0.206, -0.05, 0.03]} rotation={[0, 0, s * 0.04]} scale={[0.72, 2.3, 0.95]} material={mats.hair} castShadow>
                    <sphereGeometry args={[0.075, 14, 10]} />
                  </mesh>
                  <mesh position={[s * 0.205, -0.27, 0.088]} rotation={[-0.2, 0, -s * 0.05]} scale={[0.62, 2.45, 0.62]} material={mats.highlight}>
                    <sphereGeometry args={[0.068, 14, 10]} />
                  </mesh>
                </group>
              ))}
              <Fringe kind={avatar.hairStyle === 'long_fringe' ? 'straight' : 'swept'} mats={mats} />
              {(avatar.hat ?? 'none') === 'none' && (
                <mesh position={[0, 0.05, 0.01]} rotation={[0.12, 0, 0]} material={mats.scarf}>
                  <torusGeometry args={[0.246, 0.017, 8, 32, Math.PI]} />
                </mesh>
              )}
            </group>
          )}

          {avatar.hairStyle === 'ponytail' && (
            <group>
              <mesh position={[0, 0.06, -0.02]} material={mats.hair} castShadow>
                <sphereGeometry args={[0.235, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.64]} />
              </mesh>
              {/* Elastic hair band */}
              <mesh position={[0, 0.11, -0.22]} rotation={[0.4, 0, 0]} material={mats.scarf}>
                <torusGeometry args={[0.07, 0.024, 8, 14]} />
              </mesh>
              {/* High flowing ponytail */}
              <mesh position={[0, -0.04, -0.32]} rotation={[0.35, 0, 0]} material={mats.hair} castShadow>
                <capsuleGeometry args={[0.075, 0.28, 6, 10]} />
              </mesh>
              <mesh position={[0, 0.14, 0.15]} rotation={[0.25, 0, 0]} material={mats.hair}>
                <boxGeometry args={[0.24, 0.07, 0.12]} />
              </mesh>
            </group>
          )}

          {avatar.hairStyle === 'curly' && (
            <group>
              {[
                [0, 0.16, 0, 0.18],
                [-0.14, 0.14, 0.05, 0.13],
                [0.14, 0.14, 0.05, 0.13],
                [-0.17, 0.04, -0.05, 0.13],
                [0.17, 0.04, -0.05, 0.13],
                [0, 0.12, -0.15, 0.16],
                [-0.12, -0.03, -0.15, 0.12],
                [0.12, -0.03, -0.15, 0.12],
              ].map(([cx, cy, cz, cr], idx) => (
                <mesh key={idx} position={[cx, cy, cz]} material={mats.hair} castShadow>
                  <sphereGeometry args={[cr, 10, 10]} />
                </mesh>
              ))}
            </group>
          )}

          {avatar.hairStyle === 'braids' && (
            <group>
              <mesh position={[0, 0.06, -0.02]} material={mats.hair} castShadow>
                <sphereGeometry args={[0.236, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
              </mesh>
              {/* Twin left & right segmented braids */}
              {[-0.2, 0.2].map((bx, side) => (
                <group key={side} position={[bx, -0.04, -0.05]}>
                  <mesh position={[0, -0.02, 0]} material={mats.hair} castShadow>
                    <sphereGeometry args={[0.072, 8, 8]} />
                  </mesh>
                  <mesh position={[0, -0.12, 0]} material={mats.hair} castShadow>
                    <sphereGeometry args={[0.065, 8, 8]} />
                  </mesh>
                  <mesh position={[0, -0.22, 0]} material={mats.hair} castShadow>
                    <sphereGeometry args={[0.058, 8, 8]} />
                  </mesh>
                  <mesh position={[0, -0.28, 0]} material={mats.scarf}>
                    <torusGeometry args={[0.045, 0.016, 6, 12]} />
                  </mesh>
                </group>
              ))}
            </group>
          )}

          <group ref={gaze}>
            {[-1,1].map(s=><group key={s} position={[s*.085,0,.206]}>
              <mesh position={[0,0,-.014]} scale={[1.02,1.3,.6]} material={mats.sclera}><sphereGeometry args={[.047,18,12]}/></mesh>
              <mesh position={[-s*.004,-.002,.004]} scale={[.92,1.12,.5]} material={mats.iris}><sphereGeometry args={[.037,18,12]}/></mesh>
              <mesh position={[-s*.004,-.002,.0145]} scale={[.9,1.1,.42]} material={mats.eyes}><sphereGeometry args={[.021,14,10]}/></mesh>
              <mesh position={[-.01,.016,.021]}><sphereGeometry args={[.0095,9,6]}/><meshBasicMaterial color="#fff"/></mesh>
              {avatar.gender==='chica'&&<mesh position={[s*.006,.052,.006]} rotation={[0,0,0]} scale={[3.5,.62,1]} material={mats.eyes}><sphereGeometry args={[.0125,9,6]}/></mesh>}
              <mesh rotation={[0,-.25*s,-s*.03]} position={[0,.087,-.014]} scale={[2.9,.62,1]} material={mats.hair}><sphereGeometry args={[.011,9,6]}/></mesh>
            </group>)}
          </group>
          {[-1,1].map(s=><mesh key={s} position={[s*.13,-.048,.173]} scale={[1,.51,.4]} material={mats.blush}><sphereGeometry args={[.032,12,8]}/></mesh>)}
          <mesh position={[0,-.027,.221]} material={mats.skin} scale={[1,.91,.89]}><sphereGeometry args={[.018,12,8]}/></mesh>
          <mesh ref={smile} material={mats.eyes} position={[0,-.04,.21]} rotation={[0,0,Math.PI*1.19]}><torusGeometry args={[.042,.006,6,16,Math.PI*.62]}/></mesh>
          {/* CUSTOMIZABLE 3D HATS & ACCESSORIES */}
          {avatar.hat === 'txapela' && (
            <group position={[0.02, 0.21, -0.01]} rotation={[0.08, 0, -0.14]}>
              <mesh material={mats.txapela} castShadow>
                <cylinderGeometry args={[0.29, 0.22, 0.09, 16]} />
              </mesh>
              <mesh position={[0, 0.06, 0]} material={mats.txapela}>
                <cylinderGeometry args={[0.02, 0.025, 0.07, 8]} />
              </mesh>
            </group>
          )}

          {avatar.hat === 'beret_artist' && (
            <group position={[-0.03, 0.21, -0.01]} rotation={[0.08, 0, 0.2]}>
              <mesh material={mats.beretRed} castShadow>
                <cylinderGeometry args={[0.29, 0.22, 0.1, 16]} />
              </mesh>
              <mesh position={[0, 0.065, 0]} material={mats.boots}>
                <cylinderGeometry args={[0.018, 0.024, 0.06, 8]} />
              </mesh>
            </group>
          )}

          {avatar.hat === 'arcade_headphones' && (
            <group position={[0, 0.06, 0]}>
              <mesh rotation={[0, 0, 0]} material={mats.boardDeck}>
                <torusGeometry args={[0.245, 0.028, 8, 20, Math.PI]} />
              </mesh>
              <mesh position={[-0.24, -0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.arcadeNeon}>
                <cylinderGeometry args={[0.085, 0.085, 0.06, 14]} />
              </mesh>
              <mesh position={[0.24, -0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.arcadeNeon}>
                <cylinderGeometry args={[0.085, 0.085, 0.06, 14]} />
              </mesh>
            </group>
          )}

          {avatar.hat === 'explorer_cap' && (
            <group position={[0, 0.16, 0.01]}>
              <mesh material={mats.cap} castShadow>
                <sphereGeometry args={[0.235, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
              </mesh>
              <mesh position={[0, 0.02, 0.2]} rotation={[0.14, 0, 0]} material={mats.cap} castShadow>
                <boxGeometry args={[0.3, 0.04, 0.22]} />
              </mesh>
            </group>
          )}

          {avatar.hat === 'zientzia_visor' && (
            <group position={[0, 0.04, 0.04]}>
              <mesh position={[0, 0, 0.17]} material={mats.visorCyan}>
                <boxGeometry args={[0.34, 0.09, 0.08]} />
              </mesh>
              <mesh position={[0, 0.03, -0.04]} rotation={[Math.PI / 2, 0, 0]} material={mats.boardDeck}>
                <torusGeometry args={[0.225, 0.025, 8, 20]} />
              </mesh>
            </group>
          )}

          {avatar.hat === 'star_crown' && (
            <group position={[0, 0.24, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.starGold}>
                <torusGeometry args={[0.2, 0.03, 8, 20]} />
              </mesh>
              {[0, 1, 2, 3].map((i) => {
                const a = (i / 4) * Math.PI * 2;
                return (
                  <mesh
                    key={i}
                    position={[Math.sin(a) * 0.19, 0.08, Math.cos(a) * 0.19]}
                    material={mats.starGold}
                  >
                    <octahedronGeometry args={[0.055, 0]} />
                  </mesh>
                );
              })}
            </group>
          )}

          {avatar.hat === 'laurel_crown' && (
            <group position={[0, 0.16, 0]} rotation={[0.08, 0, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
                <torusGeometry args={[0.23, 0.022, 8, 22]} />
              </mesh>
              {[-1, -0.6, -0.25, 0.25, 0.6, 1].map((ang, idx) => (
                <mesh
                  key={idx}
                  position={[Math.sin(ang * 1.4) * 0.23, 0.05 + (idx % 2) * 0.03, Math.cos(ang * 1.4) * 0.22]}
                  rotation={[0.2, -ang * 1.2, ang > 0 ? -0.45 : 0.45]}
                  material={mats.starGold}
                >
                  <boxGeometry args={[0.065, 0.1, 0.018]} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      </group>
  </group>
  );
}

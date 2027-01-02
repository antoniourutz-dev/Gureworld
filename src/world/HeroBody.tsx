import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { AvatarCustomization } from '../types/world';
import { HOVERBOARD_SKINS } from '../systems/InventorySystem';
import { inverses, jointNames, joints, type Cut, type Joint } from '../figure/mesh';
import { bodyOf, browAt, hairOf, headPiece, here, kerchiefPiece, plainBody, strapsOf, woolPiece } from '../figure/sculpt';
import { eyesMaterial, lipsMaterial } from '../figure/face';
import type { Hair } from '../figure/head';
import { dress, hairPaint, printed } from '../figure/paint';
import { airy, Ankle, Backwear, Facewear, Handheld, Headwear, shoeLook, shoeShape } from '../figure/Wear';
import { cutOf, neckOf } from '../figure/usual';
import { useRig, type Rig } from '../figure/rig';
import type { EraId } from '../denbora/plan';
import { CostumeChest, CostumeHead, covers } from './Costume';

// Heroes, neighbours and the character picker all draw this one body.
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
    const geometry = useMemo(() => new RoundedBoxGeometry(w, h, d, smoothness + 1, Math.min(radius, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)), [w, h, d, radius, smoothness]);

    useEffect(() => () => geometry.dispose(), [geometry]);

    return <mesh geometry={geometry} material={material} position={position} castShadow={castShadow} />;
  }
);



export type Look = Partial<Omit<AvatarCustomization, 'hairStyle'>> &
  Pick<AvatarCustomization, 'jacketColor' | 'scarfColor' | 'hairColor'> & {
    hairStyle?: Hair;
    cut?: Cut;
    skinColor?: string;
    /** Adults have a smaller head for their body. */
    headScale?: number;
    beard?: boolean;
    lashes?: boolean;
    glasses?: boolean;
    /** Dressed for a time of the past. See Costume. */
    era?: EraId | null;
    /** Colour of the shoes, or 'skin' for bare ones. The same goes for `legs`. */
    sole?: string;
    /** Collar, seams and cuffs. */
    trim?: string;
    /** A cord instead of a belt with its buckle. */
    cord?: string;
  };
export const useHeroRig = useRig;
export type HeroRig = Rig;

export function useHeroMats(avatar: Look) {
  const mats = useMemo(
    () => ({
      boots: dress(new THREE.MeshStandardMaterial({ color: '#6b4630', roughness: 0.52, metalness: 0.05 }), { rim: 0.25 }),
      trousers: dress(new THREE.MeshStandardMaterial({ color: '#34495f', roughness: 0.86 }), { weave: 0.035, folds: 2 }),
      shoe: dress(new THREE.MeshStandardMaterial({ color: '#6b4630', roughness: 0.52, metalness: 0.05 }), { rim: 0.25 }),
      jacket: printed(dress(new THREE.MeshStandardMaterial({ color: avatar.jacketColor, roughness: 0.7 }), { weave: 0.022, folds: 1 })),
      accent: dress(new THREE.MeshStandardMaterial({ color: avatar.scarfColor, roughness: 0.85 }), { weave: 0.03 }),
      belt: dress(new THREE.MeshStandardMaterial({ color: '#7d4c2a', roughness: 0.6, metalness: 0.04 }), { rim: 0.25 }),
      shirtTrim: dress(new THREE.MeshStandardMaterial({ color: '#f1ebdd', roughness: 0.75 }), { weave: 0.05 }),
      scarf: dress(new THREE.MeshStandardMaterial({ color: avatar.scarfColor, roughness: 0.9 }), { weave: 0.09 }),
      pack: new THREE.MeshStandardMaterial({ color: '#8f5d38', roughness: 0.78, metalness: 0.06 }),
      brass: new THREE.MeshStandardMaterial({ color: '#deb85c', roughness: 0.26, metalness: 0.85 }),
      skin: dress(new THREE.MeshStandardMaterial({ color: avatar.skinColor ?? '#ffdcc3', roughness: 0.56 }), { rim: 0.42, glow: '#ffd9c4' }),
      face: dress(new THREE.MeshStandardMaterial({ color: avatar.skinColor ?? '#ffdcc3', roughness: 0.56, }), { rim: 0.43, glow: '#ffd9c4' }),
      hair: hairPaint(avatar.hairColor),
      brow: new THREE.MeshStandardMaterial({ color: new THREE.Color(avatar.hairColor).multiplyScalar(0.62), roughness: 0.8 }),
      beard: hairPaint(avatar.hairColor),
      cape: dress(new THREE.MeshStandardMaterial({ color: '#8f2436', roughness: 0.72, side: THREE.DoubleSide }), { weave: 0.06 }),
      navy: new THREE.MeshStandardMaterial({ color: '#1f3f7a', roughness: 0.7 }),
      dust: new THREE.MeshBasicMaterial({ color: '#e8e4d8', transparent: true, opacity: 0.55 }),
      eyes: eyesMaterial(avatar.eyeColor ?? '#4a2f22', avatar.lashes ?? avatar.gender === 'chica'),
      mouth: lipsMaterial(),
      txapela: new THREE.MeshStandardMaterial({ color: '#19212e', roughness: 0.88, metalness: 0.02 }),
      cap: new THREE.MeshStandardMaterial({ color: '#2b82d9', roughness: 0.62, metalness: 0.06 }),
      visorCyan: new THREE.MeshStandardMaterial({
        side: THREE.DoubleSide,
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
    mats.accent.color.set(avatar.scarfColor).lerp(new THREE.Color(avatar.jacketColor), ['sash', 'gi', 'bomber'].includes(avatar.cut ?? '') ? 0 : 0.12);
    mats.jacket.userData.print(avatar.print ?? 'none', avatar.scarfColor);
    mats.eyes.userData.u.uIris.value.set(avatar.eyeColor ?? '#4a2f22');
    mats.eyes.userData.u.uLash.value = +(avatar.lashes ?? avatar.gender === 'chica');
    const [leather, rough, metal, glow] = shoeLook[avatar.shoes ?? 'none'];
    mats.shoe.color.set(leather);
    mats.shoe.roughness = rough;
    mats.shoe.metalness = metal;
    mats.shoe.emissive.set(leather);
    mats.shoe.emissiveIntensity = glow;
    const bareSkin = avatar.skinColor ?? '#ffdcc3';
    mats.skin.color.set(bareSkin);
    mats.face.color.set(bareSkin);
    mats.hair.userData.skin.set(bareSkin);
    mats.trousers.color.set(avatar.legs === 'skin' ? bareSkin : (avatar.legs || '#34495f'));
    if (avatar.sole) mats.shoe.color.set(avatar.sole === 'skin' ? bareSkin : avatar.sole);
    mats.shirtTrim.color.set(avatar.trim === 'skin' ? bareSkin : (avatar.trim ?? '#f1ebdd'));
    mats.belt.color.set(avatar.cord ?? '#7d4c2a');
    mats.brass.color.set(avatar.cord ?? '#deb85c');
    mats.brass.metalness = avatar.cord ? 0 : 0.85;
    mats.brass.roughness = avatar.cord ? 0.8 : 0.26;
    mats.hair.color.set(avatar.hairColor);
    mats.beard.color.set(avatar.hairColor);
    mats.brow.color.set(avatar.hairColor).multiplyScalar(0.62);
    const skin = HOVERBOARD_SKINS.find((s) => s.id === (avatar.hoverboardSkin ?? 'cyan')) ?? HOVERBOARD_SKINS[0];
    mats.boardDeck.color.set(skin.primaryColor);
    mats.boardGlow.color.set(skin.glowColor);
    mats.boardGlow.emissive.set(skin.glowColor);
  }, [avatar.cut, avatar.jacketColor, avatar.scarfColor, avatar.hairColor, avatar.hoverboardSkin, avatar.eyeColor, avatar.lashes, avatar.gender, avatar.print, avatar.shoes, avatar.legs, avatar.sole, avatar.trim, avatar.cord, avatar.skinColor, mats]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);
  return mats;
}
export type HeroMats = ReturnType<typeof useHeroMats>;

const at = (j: Joint, parent?: Joint) => joints[j].map((v, i) => v - (parent ? joints[parent][i] : 0)) as [number, number, number];

/** Striped cloth of a pharaoh: a cap, a wide fall behind the ears and two bands over the chest. */
const cloth = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement('canvas');
    c.width = 8;
    c.height = 256;
    const g = c.getContext('2d')!;
    for (let i = 0; i < 16; i++) {
      g.fillStyle = i % 2 ? '#2456a8' : '#f5c02f';
      g.fillRect(0, i * 16, 8, 16);
    }
    tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };
})();
const nemes = (() => {
  const wing = (s: number) => {
    // From the temple, out past the ear, down to the shoulder
    const g = new THREE.PlaneGeometry(1, 1, 14, 18),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5,
        k = 0.5 - p.getY(i),
        a = 0.66 + u * (Math.PI - 0.66),
        r = 0.262 + Math.sin(Math.min(1, k * 1.15) * 2.1) * 0.085 * Math.sin(Math.min(1, u * 2.6) * 1.57);
      p.setXYZ(i, s * Math.sin(a) * r, 0.12 - k * 0.45, Math.cos(a) * r * (0.97 - k * 0.1) - 0.012);
    }
    g.computeVertexNormals();
    return g;
  };
  const cap = new THREE.SphereGeometry(0.272, 48, 20, 0, Math.PI * 2, 0, Math.PI * 0.4);
  const band = (s: number) => {
    const g = new THREE.BoxGeometry(0.088, 0.34, 0.022, 1, 10, 1),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = 0.5 - p.getY(i) / 0.34;
      p.setXYZ(i, p.getX(i) * (1 - k * 0.15) + s * (0.215 - k * 0.075), p.getY(i) - 0.27, p.getZ(i) + 0.13 + Math.sin(k * 1.5) * 0.075);
    }
    g.computeVertexNormals();
    return g;
  };
  return [cap, wing(1), wing(-1), band(1), band(-1)];
})();
/** Soft round beret with a rolled edge. */
const beret = new THREE.LatheGeometry(([[0.205, -0.055], [0.225, -0.05], [0.232, -0.03], [0.262, -0.012], [0.298, 0.012], [0.302, 0.032], [0.275, 0.054], [0.2, 0.072], [0.1, 0.08], [0, 0.082]] as const).map(([x, y]) => new THREE.Vector2(x, y)), 48);
/** One small five-petal flower with a yellow heart. */
const petals = new THREE.ExtrudeGeometry(
  (() => {
    const s = new THREE.Shape();
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2,
        r = 0.026 + 0.016 * Math.abs(Math.cos(a * 2.5));
      if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    return s;
  })(),
  { depth: 0.006, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 },
);

const _p = new THREE.Vector3();
/** Hair that does not fit under a hat, and how it looks when it is pressed down. */
const pressed: Partial<Record<Hair, Hair>> = { spiky: 'short', crest: 'short', afro: 'short', bun: 'short', quiff: 'buzz', fade: 'buzz', topcurls: 'buzz', samurai: 'buzz', dreads: 'short', spacebuns: 'pixie', halfup: 'long' };
export function HeroBody({ avatar, mats, rig, scarf: wool = true, gear: kit = true }: { avatar: Look; mats: HeroMats; rig: HeroRig; scarf?: boolean; gear?: boolean }) {
  const era = avatar.era ?? null,
    chico = avatar.gender === 'chico',
    // A modern backpack would give anybody away.
    gear = kit && !era;
  const cut = cutOf(avatar),
    // In the past, trousers and shoes are those of the time.
    bottom = era ? 'trousers' : (avatar.bottom ?? 'trousers'),
    feet = (!era && shoeShape[avatar.shoes ?? 'none']) || 'boots';
  const round = era || !wool ? 'none' : neckOf(avatar),
    scarf = round === 'scarf';
  const geometry = bodyOf(cut, true, bottom, feet);
  const style = (avatar.hairStyle ?? 'short') as Hair;
  const extra = avatar.extra ?? 'none';
  const hat = avatar.hat ?? 'none';
  // Tall hair is pressed down when a hat goes on top
  const under = (covers(era) || (hat !== 'none' && !airy(hat))) ? (pressed[style] ?? style) : style;
  const bare = !era && hat === 'none' && !['nemes', 'flowers', 'goggles'].includes(extra);
  const bones: Record<Joint, React.RefObject<THREE.Bone | null>> = rig;
  const mesh = useMemo(() => {
    const m = new THREE.SkinnedMesh(geometry, [mats.jacket, mats.trousers, mats.shoe, mats.skin, mats.shirtTrim, mats.belt, mats.accent, mats.brass]);
    m.castShadow = m.receiveShadow = true;
    // Wide enough for a jump, a seat or a raised arm. Nobody behind the camera is drawn.
    m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), 2.3);
    // Nothing to draw until the bones exist.
    m.visible = false;
    return m;
  }, [geometry, mats]);
  /** Whoever is far away, in a single piece. */
  const plain = useMemo(() => {
    const m = new THREE.SkinnedMesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }));
    m.castShadow = m.receiveShadow = true;
    m.boundingSphere = mesh.boundingSphere;
    m.visible = false;
    return m;
  }, [mesh]);
  useEffect(
    () => () => {
      // Only the colours are its own: the rest is shared with the sculpture.
      plain.geometry.deleteAttribute('position');
      plain.geometry.dispose();
      (plain.material as THREE.Material).dispose();
    },
    [plain],
  );
  const painted = useRef('');
  useLayoutEffect(() => {
    const skeleton = new THREE.Skeleton(jointNames.map((j) => bones[j].current!), inverses);
    mesh.bind(skeleton, new THREE.Matrix4());
    plain.bind(skeleton, new THREE.Matrix4());
    mesh.visible = true;
    painted.current = '';
    return () => {
      mesh.visible = plain.visible = false;
      skeleton.dispose();
    };
  }, [mesh]);
  // Everybody starts as a light copy of the sculpture. The fine one is fetched for whoever comes close.
  const locks = useRef<THREE.Mesh>(null),
    tick = useRef(Math.floor(Math.random() * 12)),
    close = useRef(false),
    details = useRef<THREE.Group>(null);
  useFrame(({ camera }) => {
    if (tick.current++ % 12 && !(tick.current < 3)) return;
    // A long lens, as in the dressing room, brings people close.
    const d = (mesh.getWorldPosition(_p).distanceTo(camera.position) * ((camera as THREE.PerspectiveCamera).fov ?? 52)) / 52;
    close.current = d < (close.current ? 15 : 12.5);
    const body = bodyOf(cut, !close.current, bottom, feet),
      top = hairOf(under, !close.current);
    if (here(body)) mesh.geometry = body;
    if (locks.current && here(top)) locks.current.geometry = top;
    const far = bodyOf(cut, true, bottom, feet);
    const one = !close.current && here(far) && mesh.skeleton !== undefined;
    if (one) {
      const colors = (mesh.material as THREE.MeshStandardMaterial[]).map((m) => m.color),
        key = cut + bottom + feet + colors.map((c) => c.getHex()).join();
      if (key !== painted.current) {
        painted.current = key;
        plain.geometry.deleteAttribute('position');
        plain.geometry.dispose();
        plain.geometry = plainBody(far, colors);
      }
    }
    mesh.visible = !one;
    plain.visible = one;
    // Beyond this the round shade under the feet is enough, and nobody can tell the shadow of an eyebrow.
    plain.castShadow = d < 27;
    details.current?.traverse((o) => {
      const m = o as THREE.Mesh;
      // What a batch draws keeps its shadow: changing it would take it out of the batch.
      if (!m.isMesh || m.layers.mask !== 1 || m === mesh || m === plain) return;
      m.userData.casts ??= m.castShadow;
      if (m.userData.casts) m.castShadow = close.current || (m === locks.current && d < 27);
    });
  });
  (rig.sway as { current: THREE.Vector3 }).current = mats.hair.userData.sway;
  mats.hair.userData.pack.value = gear ? 0.15 : 0;
  rig.face.current = { eyes: mats.eyes.userData.set, lips: mats.mouth.userData.set };
  const hand = avatar.hand ?? 'none';
  rig.hold.current = gear && hand !== 'none';
  const limb = (s: 'L' | 'R') => (
    <React.Fragment key={s}>
      <bone ref={bones[`leg${s}`]} position={at(`leg${s}`)}>
        <bone ref={bones[`knee${s}`]} position={at(`knee${s}`, `leg${s}`)}>
          <bone ref={bones[`foot${s}`]} position={at(`foot${s}`, `knee${s}`)}>
            <Ankle id={avatar.shoes ?? 'none'} side={s === 'L' ? -1 : 1} />
          </bone>
        </bone>
      </bone>
    </React.Fragment>
  );
  return (
    <group ref={details}>
      <primitive object={mesh} dispose={null} />
      <primitive object={plain} dispose={null} />
      <bone ref={rig.body}>
        {limb('L')}
        {limb('R')}
        <bone ref={rig.chest}>
          {(['L', 'R'] as const).map((s) => (
            <bone key={s} ref={bones[`arm${s}`]} position={at(`arm${s}`)}>
              <bone ref={bones[`elbow${s}`]} position={at(`elbow${s}`, `arm${s}`)}>
                {gear && s === 'R' && <Handheld id={hand} />}
                <bone ref={bones[`hand${s}`]} position={at(`hand${s}`, `elbow${s}`)}>
                  <bone ref={bones[`index${s}`]} position={at(`index${s}`, `hand${s}`)}>
                    <bone ref={bones[`tip${s}`]} position={at(`tip${s}`, `index${s}`)} />
                  </bone>
                  <bone ref={bones[`grip${s}`]} position={at(`grip${s}`, `hand${s}`)}>
                    <bone ref={bones[`curl${s}`]} position={at(`curl${s}`, `grip${s}`)} />
                  </bone>
                  <bone ref={bones[`thumb${s}`]} position={at(`thumb${s}`, `hand${s}`)} />
                </bone>
              </bone>
            </bone>
          ))}
          {scarf && extra !== 'sailor' && (
            <>
              <mesh geometry={woolPiece('scarf')} material={mats.scarf} castShadow receiveShadow dispose={null} />
              <group ref={rig.scarf} position={[-0.092, 1.375, -0.135]}>
                <mesh geometry={woolPiece('tail')} material={mats.scarf} castShadow dispose={null} />
              </group>
            </>
          )}
          {round === 'kerchief' && extra !== 'sailor' && <mesh geometry={kerchiefPiece()} material={mats.scarf} castShadow receiveShadow dispose={null} />}
          {gear && <mesh geometry={strapsOf(cut)} material={mats.pack} castShadow receiveShadow dispose={null} />}
        {gear && <>
        {/* CUSTOMIZABLE 3D BACKPACKS & EQUIPABLE SHOP GEAR */}
        <Backwear id={avatar.backpack ?? 'classic'} tint={avatar.scarfColor} />
        {(avatar.backpack ?? 'classic') === 'classic' && (
          <group ref={rig.pack} position={[0,1.0,-.262]} scale={.86}>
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
            <group ref={rig.compass} position={[0,.022,-.199]}>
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
          <group position={[0, 1.02, -0.25]}>
            <RoundedBox castShadow material={mats.leafGreen} args={[0.42, 0.46, 0.22]} radius={0.09} smoothness={3} />
            <RoundedBox material={mats.pack} args={[0.43, 0.06, 0.225]} radius={0.02} position={[0, 0.07, 0]} />
            <RoundedBox material={mats.pack} args={[0.26, 0.16, 0.07]} radius={0.03} position={[0, -0.1, -0.12]} />
            {/* A seedling grows out of the top */}
            <mesh position={[0, 0.31, -0.02]} material={mats.leafGreen}>
              <cylinderGeometry args={[0.012, 0.016, 0.2, 8]} />
            </mesh>
            {[-1, 1].map((k) => (
              <mesh key={k} position={[k * 0.085, 0.4 + k * 0.02, -0.02]} rotation-z={k * 0.6} scale={[0.1, 0.026, 0.055]} material={mats.leafGreen} castShadow>
                <sphereGeometry args={[1, 16, 10]} />
              </mesh>
            ))}
            <mesh position={[0, -0.1, -0.165]} rotation-z={0.5} scale={[0.06, 0.03, 0.01]} material={mats.leafGreen}>
              <sphereGeometry args={[1, 14, 10]} />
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

        </>}
          {era && <CostumeChest era={era} chico={chico} tint={avatar.scarfColor} />}
          {extra === 'cape' && (
            <group ref={rig.cape} position={[0, 1.36, -0.12]}>
              <mesh rotation-x={0.06} material={mats.cape} castShadow>
                <cylinderGeometry args={[0.17, 0.42, 0.98, 24, 6, true, Math.PI * 0.56, Math.PI * 0.88]} />
              </mesh>
            </group>
          )}
          {extra === 'medal' && (
            <group position={[0.07, 1.16, 0.19]}>
              <mesh material={mats.beretRed} position-y={0.06}>
                <boxGeometry args={[0.045, 0.12, 0.012]} />
              </mesh>
              <mesh rotation-x={Math.PI / 2} material={mats.starGold} position-y={-0.03}>
                <cylinderGeometry args={[0.055, 0.055, 0.018, 24]} />
              </mesh>
            </group>
          )}
          {extra === 'sailor' && (
            <group position={[0, 1.335, 0]}>
              {[0, 1].map((i) => (
                <mesh key={i} position-y={i ? -0.052 : 0} scale={[1, 1, 0.82]} material={i ? mats.shirtTrim : mats.navy} castShadow>
                  <cylinderGeometry args={i ? [0.262, 0.288, 0.028, 36, 1, true] : [0.13, 0.28, 0.12, 36, 1, true]} />
                </mesh>
              ))}
              <mesh position={[0, -0.045, 0.226]} material={mats.beretRed}>
                <sphereGeometry args={[0.03, 14, 10]} />
              </mesh>
              {[-1, 1].map((s) => (
                <mesh key={s} position={[s * 0.05, -0.115, 0.228]} rotation-z={s * 0.42} rotation-x={-0.08} material={mats.beretRed}>
                  <coneGeometry args={[0.036, 0.15, 4]} />
                </mesh>
              ))}
            </group>
          )}
          {extra === 'eguzkilore' && (
            <group position={[-0.085, 1.2, 0.182]} rotation-x={-0.05}>
              {Array.from({ length: 12 }, (_, i) => (
                <mesh key={i} rotation-z={(i / 12) * Math.PI * 2} position={[Math.sin((-i / 12) * Math.PI * 2) * 0.045, Math.cos((i / 12) * Math.PI * 2) * 0.045, 0]} material={mats.starGold}>
                  <coneGeometry args={[0.013, 0.06, 5]} />
                </mesh>
              ))}
              <mesh material={mats.pack}>
                <sphereGeometry args={[0.032, 14, 10]} />
              </mesh>
            </group>
          )}
          {extra === 'brushes' && (
            <group position={[0.27, 1.16, -0.27]} rotation-z={-0.42}>
              {(['#e8412f', '#ffd021', '#2f74e0'] as const).map((c, i) => (
                <group key={c} position={[(i - 1) * 0.06, i === 1 ? 0.05 : 0, 0]} rotation-z={(i - 1) * -0.14}>
                  <mesh material={mats.pack}>
                    <cylinderGeometry args={[0.013, 0.018, 0.56, 8]} />
                  </mesh>
                  <mesh position-y={0.31} scale-y={1.5}>
                    <sphereGeometry args={[0.032, 12, 10]} />
                    <meshStandardMaterial color={c} roughness={0.35} />
                  </mesh>
                </group>
              ))}
            </group>
          )}
          {extra === 'wings' && (
            <group ref={rig.wings} position={[0, 1.16, -0.2]}>
              {[-1, 1].map((s) => (
                <group key={s} rotation-y={s * 0.45}>
                  {(
                    [
                      [0.34, 0.2, 0.3, 0.27, '#ff9a3d'],
                      [0.27, -0.13, 0.22, 0.2, '#ffc65a'],
                    ] as const
                  ).map(([x, y, w, h, c]) => (
                    <mesh key={y} position={[s * x, y, 0]} rotation-z={s * 0.5} scale={[w, h, 0.016]} castShadow>
                      <sphereGeometry args={[1, 24, 16]} />
                      <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.18} roughness={0.45} />
                    </mesh>
                  ))}
                  <mesh position={[s * 0.42, 0.25, -0.02]} scale={[0.09, 0.09, 0.02]}>
                    <sphereGeometry args={[1, 16, 12]} />
                    <meshStandardMaterial color="#2a2a38" />
                  </mesh>
                </group>
              ))}
            </group>
          )}
          <group ref={rig.head} position={[0, 1.66, 0]} scale={avatar.headScale ?? 1.3}>
            <mesh geometry={headPiece('head')} material={mats.face} castShadow receiveShadow dispose={null} />
            {extra !== 'nemes' && <mesh ref={locks} geometry={hairOf(under, true)} material={mats.hair} castShadow receiveShadow dispose={null} />}
            <group ref={rig.eyes}>
              {(['eyeR', 'eyeL'] as const).map((n) => (
                <mesh key={n} geometry={headPiece(n)} material={mats.eyes} renderOrder={2} dispose={null} />
              ))}
            </group>
            <group ref={rig.brows}>
              {(['browR', 'browL'] as const).map((n, i) => (
                <mesh key={n} geometry={headPiece(n)} position={browAt[i]} material={mats.brow} dispose={null} />
              ))}
            </group>
            <mesh geometry={headPiece('mouth')} material={mats.mouth} renderOrder={2} dispose={null} />
            {(avatar.glasses || extra === 'glasses') &&
              [-1, 1].map((s) => (
                <mesh key={s} position={[s * 0.088, 0.004, 0.212]} rotation-y={s * 0.32} material={mats.txapela}>
                  <torusGeometry args={[0.058, 0.0065, 8, 28]} />
                </mesh>
              ))}
            {extra === 'goggles' && (
              <group position={[0, 0.115, 0.012]} rotation-x={-0.24}>
                <mesh rotation-x={Math.PI / 2} material={mats.txapela}>
                  <torusGeometry args={[0.243, 0.014, 8, 40]} />
                </mesh>
                {[-1, 1].map((s) => (
                  <group key={s} position={[s * 0.066, 0.004, 0.232]} rotation={[Math.PI / 2 - 0.1, 0, s * -0.22]}>
                    <mesh material={mats.brass}>
                      <cylinderGeometry args={[0.053, 0.057, 0.045, 26]} />
                    </mesh>
                    <mesh position-y={0.02}>
                      <sphereGeometry args={[0.044, 20, 12]} />
                      <meshPhysicalMaterial color="#7fd8e8" roughness={0.08} metalness={0.1} clearcoat={1} />
                    </mesh>
                  </group>
                ))}
              </group>
            )}
            {extra === 'flowers' &&
              Array.from({ length: 13 }, (_, i) => {
                const a = (i / 13) * Math.PI * 2;
                return (
                  <group key={i} position={[Math.sin(a) * 0.256, 0.128 + Math.cos(a) * 0.018, Math.cos(a) * 0.256]} rotation={[-0.35, a, 0, 'YXZ']} scale={i % 2 ? 0.95 : 1.25}>
                    <mesh geometry={petals} rotation-z={i} dispose={null} castShadow>
                      <meshStandardMaterial color={['#ff86b3', '#ffffff', '#ffb84a', '#b98cff'][i % 4]} roughness={0.6} />
                    </mesh>
                    <mesh position-z={0.012} material={mats.starGold}>
                      <sphereGeometry args={[0.013, 10, 8]} />
                    </mesh>
                    <mesh position={[0.045, -0.012, -0.006]} rotation-z={0.6} scale={[1.7, 0.7, 0.3]}>
                      <sphereGeometry args={[0.02, 10, 8]} />
                      <meshStandardMaterial color="#4c9a3c" roughness={0.7} />
                    </mesh>
                  </group>
                );
              })}
            {extra === 'antenna' &&
              [-1, 1].map((s) => (
                <group key={s} position={[s * 0.115, 0.22, 0]} rotation-z={s * -0.3}>
                  <mesh position-y={0.075} material={mats.brass}>
                    <cylinderGeometry args={[0.007, 0.009, 0.16, 8]} />
                  </mesh>
                  <mesh position-y={0.17} material={mats.visorCyan}>
                    <sphereGeometry args={[0.03, 14, 10]} />
                  </mesh>
                </group>
              ))}
            {extra === 'notes' && (
              <group ref={rig.notes}>
                {[0, 1, 2].map((i) => (
                  <group key={i} rotation-y={(i / 3) * Math.PI * 2}>
                    <group position={[0.36, 0.14 + i * 0.03, 0]}>
                      <mesh scale={[1.25, 0.9, 0.7]} material={mats.arcadeNeon}>
                        <sphereGeometry args={[0.03, 12, 10]} />
                      </mesh>
                      <mesh position={[0.032, 0.055, 0]} material={mats.arcadeNeon}>
                        <boxGeometry args={[0.009, 0.12, 0.009]} />
                      </mesh>
                    </group>
                  </group>
                ))}
              </group>
            )}
            {extra === 'nemes' && (
              <group>
                {nemes.map((g, i) => (
                  <mesh key={i} geometry={g} dispose={null} castShadow rotation-x={i ? 0 : -0.2} position-y={i ? 0 : 0.012}>
                    <meshStandardMaterial map={cloth()} roughness={0.45} metalness={0.12} side={THREE.DoubleSide} />
                  </mesh>
                ))}
                <mesh position={[0, 0.112, 0]} rotation-x={Math.PI / 2 - 0.2} scale={[1, 1, 1.9]} material={mats.starGold}>
                  <torusGeometry args={[0.262, 0.012, 8, 44]} />
                </mesh>
                <mesh position={[0, 0.2, 0.262]} rotation-x={0.12} material={mats.starGold}>
                  <coneGeometry args={[0.022, 0.1, 10]} />
                </mesh>
              </group>
            )}
            {avatar.beard && <mesh geometry={headPiece('beard')} material={mats.beard} castShadow receiveShadow dispose={null} />}
            {bare && (style === 'long' || style === 'long_fringe') && (
              <mesh position={[0, 0.02, 0.012]} rotation-x={-0.1} material={mats.scarf}>
                <torusGeometry args={[0.2425, 0.016, 10, 44, Math.PI]} />
              </mesh>
            )}
            {bare && style === 'bob' && (
              <group position={[0.178, 0.132, 0.12]} rotation={[0.2, 0.7, 0.3]}>
                {[-1, 1].map((s) => (
                  <mesh key={s} position={[s * 0.034, 0, 0]} rotation-z={s * 0.35} scale={[1.25, 0.85, 0.55]} material={mats.scarf}>
                    <sphereGeometry args={[0.032, 14, 10]} />
                  </mesh>
                ))}
                <mesh material={mats.shirtTrim}>
                  <sphereGeometry args={[0.014, 10, 8]} />
                </mesh>
              </group>
            )}
          {era && <CostumeHead era={era} chico={chico} />}
          <Facewear id={avatar.face ?? 'none'} />
          {/* CUSTOMIZABLE 3D HATS & ACCESSORIES */}
          <Headwear id={hat} tint={avatar.scarfColor} />
          {avatar.hat === 'txapela' && (
            <group position={[0.02, 0.21, -0.01]} rotation={[0.08, 0, -0.14]}>
              <mesh material={mats.txapela} castShadow>
                <primitive object={beret} attach="geometry" dispose={null} />
              </mesh>
              <mesh position={[0, 0.06, 0]} material={mats.txapela}>
                <cylinderGeometry args={[0.02, 0.025, 0.07, 8]} />
              </mesh>
            </group>
          )}

          {avatar.hat === 'beret_artist' && (
            <group position={[-0.03, 0.21, -0.01]} rotation={[0.08, 0, 0.2]}>
              <mesh material={mats.beretRed} castShadow>
                <primitive object={beret} attach="geometry" dispose={null} />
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
              <mesh position={[0, -0.01, -0.04]} material={mats.visorCyan}>
                <cylinderGeometry args={[0.262, 0.25, 0.1, 30, 1, true, -1, 2]} />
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
        </bone>
      </bone>
    </group>
  );
}

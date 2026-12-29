import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GraphicsQuality, SkyPreset } from '../types/world';
import { WorldRuntimeState } from './RuntimeBridge';

interface SkyAndAtmosphereProps {
  skyPreset: SkyPreset;
  graphicsQuality: GraphicsQuality;
  isSoftwareGl: boolean;
  runtimeRef?: React.MutableRefObject<WorldRuntimeState>;
}

interface SkyTheme {
  topColor: string;
  midColor: string;
  horizonColor: string;
  sunPos: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  cloudColor: string;
  ridgeNear: string;
  ridgeFar: string;
  isNight: boolean;
}

export const SKY_THEMES: Record<SkyPreset, SkyTheme> = {
  morning: {
    topColor: '#4888cb',
    midColor: '#9bcceb',
    horizonColor: '#ece4d3',
    sunPos: [72, 46, 52],
    sunColor: '#ffe7be',
    sunIntensity: 2.4,
    hemiSky: '#d8eeff',
    hemiGround: '#54784d',
    hemiIntensity: 0.92,
    cloudColor: '#fffaf2',
    ridgeNear: '#4d857b',
    ridgeFar: '#8ab1bc',
    isNight: false,
  },
  noon: {
    topColor: '#2a7fd6',
    midColor: '#7cc6f2',
    horizonColor: '#dcf0f2',
    sunPos: [-51, 65, 36],
    sunColor: '#ffeec4',
    sunIntensity: 2.5,
    hemiSky: '#ddf2ff',
    hemiGround: '#86a860',
    hemiIntensity: 1.2,
    cloudColor: '#ffffff',
    ridgeNear: '#47847d',
    ridgeFar: '#82b2ce',
    isNight: false,
  },
  sunset: {
    topColor: '#29406e',
    midColor: '#d0715f',
    horizonColor: '#f7ba7d',
    sunPos: [-78, 26, -42],
    sunColor: '#ffba73',
    sunIntensity: 2.6,
    hemiSky: '#ffd9b0',
    hemiGround: '#435840',
    hemiIntensity: 0.84,
    cloudColor: '#ffe3c4',
    ridgeNear: '#5d4d68',
    ridgeFar: '#9d6e7b',
    isNight: false,
  },
  night: {
    topColor: '#071126',
    midColor: '#122749',
    horizonColor: '#1f3b61',
    sunPos: [-52, 62, 48],
    sunColor: '#d2e8ff',
    sunIntensity: 1.0,
    hemiSky: '#638cc2',
    hemiGround: '#1b3332',
    hemiIntensity: 0.6,
    cloudColor: '#344c6e',
    ridgeNear: '#162f4b',
    ridgeFar: '#1f3e63',
    isNight: true,
  },
};

function createMountainRidgeGeometry(
  radius: number,
  baseY: number,
  minHeight: number,
  maxHeight: number,
  segments: number,
  seed: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    // Layered Basque karst peak silhouette (Anboto/Txindoki/Aizkorri-style jagged & rolling ridges)
    const wave =
      0.42 * Math.sin(a * 5 + seed) +
      0.28 * Math.cos(a * 9 - seed * 1.4) +
      0.18 * Math.sin(a * 17 + seed * 2.1) +
      0.12 * Math.abs(Math.sin(a * 3 + seed * 0.7));
    const h = minHeight + (maxHeight - minHeight) * Math.max(0, Math.min(1, 0.5 + wave * 0.55));
    // Lower skirt vertex & upper ridge peak vertex
    positions.push(cos * radius, baseY, sin * radius);
    positions.push(cos * radius, baseY + h, sin * radius);
  }
  for (let i = 0; i < segments; i++) {
    const k = i * 2;
    indices.push(k, k + 1, k + 2);
    indices.push(k + 2, k + 1, k + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

let puffs: THREE.BufferGeometry | null = null;
/** One cloud, drawn in a single go. */
const cloudGeometry = () =>
  (puffs ??= mergeGeometries(
    [
      [0, 0.5, 0, 3.3],
      [-3, -0.2, 0.5, 2.4],
      [3.1, -0.1, -0.3, 2.6],
      [-1.4, 1.7, -0.5, 2.3],
      [1.6, 1.9, 0.4, 2],
      [-5.2, -0.9, 0, 1.5],
      [5.4, -0.8, 0.2, 1.7],
    ].map(([x, y, z, r]) => new THREE.SphereGeometry(r, 18, 12).scale(1.1, 0.78, 1).translate(x, y, z)),
  )!);
const SHADOW_FRUSTUM_HALF = 38;

/**
 * SkyAndAtmosphere: Procedural Basque Valley gradient sky dome (Morning/Noon/Sunset/Starry Night),
 * smooth time-lapse preset interpolation, player-anchored texel-snapped directional shadows,
 * layered Basque mountain silhouette horizons, glowing sun/moon disc, twinkling starfield dome,
 * drifting stylized clouds, soaring mountain birds, floating sunlit motes / golden fireflies,
 * and a scenic gliding IkasiGune hot-air balloon.
 */
export const SkyAndAtmosphere: React.FC<SkyAndAtmosphereProps> = ({
  skyPreset,
  graphicsQuality,
  isSoftwareGl,
  runtimeRef,
}) => {
  const { scene } = useThree();
  const theme = SKY_THEMES[skyPreset];

  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const sunTargetObj = useMemo(() => new THREE.Object3D(), []);
  const cloudsGroupRef = useRef<THREE.Group>(null);
  const birdsGroupRef = useRef<THREE.Group>(null);
  const butterfliesGroupRef = useRef<THREE.Group>(null);
  const motesRef = useRef<THREE.Points>(null);
  const starsDomeRef = useRef<THREE.Points>(null);
  const balloonRef = useRef<THREE.Group>(null);

  const skyTargets = useMemo(
    () => ({
      top: new THREE.Color(theme.topColor),
      mid: new THREE.Color(theme.midColor),
      horizon: new THREE.Color(theme.horizonColor),
      sunGlow: new THREE.Color(theme.sunColor),
      sunDir: new THREE.Vector3(...theme.sunPos).normalize(),
      hemiSky: new THREE.Color(theme.hemiSky),
      hemiGround: new THREE.Color(theme.hemiGround),
      glowStrength: theme.isNight ? 0.16 : 0.44,
      sunIntensity: theme.sunIntensity,
      hemiIntensity: theme.hemiIntensity,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const shadowsEnabled = !isSoftwareGl && graphicsQuality !== 'low';
  const shadowSize = graphicsQuality === 'high' ? 2048 : 1024;

  useEffect(() => {
    if (!(scene.background instanceof THREE.Color)) {
      scene.background = new THREE.Color(theme.horizonColor);
    }
    const fogDensity =
      graphicsQuality === 'low' ? 0.0042 : graphicsQuality === 'medium' ? 0.0028 : 0.0021;
    if (!(scene.fog instanceof THREE.FogExp2)) {
      scene.fog = new THREE.FogExp2(theme.horizonColor, fogDensity);
    } else {
      scene.fog.density = fogDensity;
    }
    return () => {
      scene.fog = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, graphicsQuality]);

  // Attach directional sun target to the Three.js scene so player-anchored shadows update cleanly
  useEffect(() => {
    scene.add(sunTargetObj);
    if (sunLightRef.current) {
      sunLightRef.current.target = sunTargetObj;
      sunLightRef.current.color.copy(skyTargets.sunGlow);
      sunLightRef.current.intensity = skyTargets.sunIntensity;
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.color.copy(skyTargets.hemiSky);
      hemiLightRef.current.groundColor.copy(skyTargets.hemiGround);
      hemiLightRef.current.intensity = skyTargets.hemiIntensity;
    }
    return () => {
      scene.remove(sunTargetObj);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, sunTargetObj]);

  const skyShaderMat = useMemo(() => {
    const sunDir = new THREE.Vector3(...theme.sunPos).normalize();
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTop: { value: new THREE.Color(theme.topColor) },
        uMid: { value: new THREE.Color(theme.midColor) },
        uHorizon: { value: new THREE.Color(theme.horizonColor) },
        uSunDir: { value: sunDir },
        uSunGlow: { value: new THREE.Color(theme.sunColor) },
        uGlowStrength: { value: theme.isNight ? 0.16 : 0.44 },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        uniform vec3 uSunDir;
        uniform vec3 uSunGlow;
        uniform float uGlowStrength;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = dir.y;
          float t1 = smoothstep(-0.04, 0.28, h);
          float t2 = smoothstep(0.24, 0.82, h);
          vec3 col = mix(uHorizon, uMid, t1);
          col = mix(col, uTop, t2);
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          float haloWide = pow(sunDot, 5.0) * uGlowStrength * 0.65;
          float haloCore = pow(sunDot, 36.0) * uGlowStrength * 1.15;
          float horizonBand = exp(-abs(h - 0.035) * 13.0) * 0.2;
          col += uSunGlow * (haloWide + haloCore + horizonBand * uGlowStrength);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
  }, []);

  useEffect(() => {
    skyTargets.top.set(theme.topColor);
    skyTargets.mid.set(theme.midColor);
    skyTargets.horizon.set(theme.horizonColor);
    skyTargets.sunDir.set(...theme.sunPos).normalize();
    skyTargets.sunGlow.set(theme.sunColor);
    skyTargets.hemiSky.set(theme.hemiSky);
    skyTargets.hemiGround.set(theme.hemiGround);
    skyTargets.glowStrength = theme.isNight
      ? 0.16
      : skyPreset === 'sunset'
        ? 0.66
        : 0.44;
    skyTargets.sunIntensity = theme.sunIntensity;
    skyTargets.hemiIntensity = theme.hemiIntensity;
  }, [skyTargets, theme, skyPreset]);

  useEffect(() => {
    return () => {
      skyShaderMat.dispose();
    };
  }, [skyShaderMat]);

  // Layered distant Basque mountain silhouette rings (2 draw calls total, atmospheric perspective)
  const mountainRidges = useMemo(() => {
    const nearGeo = createMountainRidgeGeometry(148, -6, 17, 40, 72, 0.9);
    const farGeo = createMountainRidgeGeometry(290, -8, 46, 92, 220, 3.1);
    const nearMat = new THREE.MeshBasicMaterial({
      color: theme.ridgeNear,
      side: THREE.DoubleSide,
      fog: false,
      transparent: true,
      opacity: 0.82,
    });
    const farMat = new THREE.MeshBasicMaterial({
      color: theme.ridgeFar,
      side: THREE.DoubleSide,
      fog: false,
      transparent: true,
      opacity: 0.62,
    });
    return { nearGeo, farGeo, nearMat, farMat };
  }, []);

  useEffect(() => {
    mountainRidges.nearMat.color.set(theme.ridgeNear);
    mountainRidges.farMat.color.set(theme.ridgeFar);
  }, [mountainRidges, theme.ridgeNear, theme.ridgeFar]);

  useEffect(() => {
    return () => {
      mountainRidges.nearGeo.dispose();
      mountainRidges.farGeo.dispose();
      mountainRidges.nearMat.dispose();
      mountainRidges.farMat.dispose();
    };
  }, [mountainRidges]);

  const clouds = useMemo(() => {
    const list: { x: number; y: number; z: number; scale: number; speed: number }[] = [
      { x: -65, y: 48, z: -55, scale: 1.5, speed: 0.7 },
      { x: -18, y: 54, z: -82, scale: 1.9, speed: 0.5 },
      { x: 42, y: 46, z: -64, scale: 1.4, speed: 0.85 },
      { x: 85, y: 52, z: -18, scale: 1.7, speed: 0.6 },
      { x: -78, y: 50, z: 28, scale: 1.6, speed: 0.65 },
      { x: 14, y: 58, z: 68, scale: 2.0, speed: 0.45 },
      { x: 70, y: 49, z: 54, scale: 1.35, speed: 0.78 },
      { x: -35, y: 55, z: 86, scale: 1.65, speed: 0.55 },
    ];
    return graphicsQuality === 'low' ? list.slice(0, 5) : list;
  }, [graphicsQuality]);

  // Sunlit pollen motes during day, warm glowing fireflies at night
  const moteGeo = useMemo(() => {
    const count = graphicsQuality === 'low' ? 65 : graphicsQuality === 'medium' ? 130 : 195;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 4 + ((i * 19.7) % 64);
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = 0.8 + ((i * 1.37) % 7.5);
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [graphicsQuality]);

  // Starfield dome for Night & Dusk skies
  const starfieldGeo = useMemo(() => {
    const count = graphicsQuality === 'low' ? 160 : 320;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = (i * 2.39996) % (Math.PI * 2);
      const phi = Math.acos(0.15 + ((i * 0.61803) % 0.84));
      const r = 300;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [graphicsQuality]);

  useEffect(() => {
    return () => {
      moteGeo.dispose();
      starfieldGeo.dispose();
    };
  }, [moteGeo, starfieldGeo]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const skyLerp = 1 - Math.exp(-3.4 * dt);

    // Smooth cinematic interpolation across Dawn / Noon / Sunset / Night transitions
    skyShaderMat.uniforms.uTop.value.lerp(skyTargets.top, skyLerp);
    skyShaderMat.uniforms.uMid.value.lerp(skyTargets.mid, skyLerp);
    skyShaderMat.uniforms.uHorizon.value.lerp(skyTargets.horizon, skyLerp);
    skyShaderMat.uniforms.uSunGlow.value.lerp(skyTargets.sunGlow, skyLerp);
    skyShaderMat.uniforms.uSunDir.value.lerp(skyTargets.sunDir, skyLerp).normalize();
    skyShaderMat.uniforms.uGlowStrength.value = THREE.MathUtils.lerp(
      skyShaderMat.uniforms.uGlowStrength.value,
      skyTargets.glowStrength,
      skyLerp
    );
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(skyTargets.horizon, skyLerp);
    }
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(skyTargets.horizon, skyLerp);
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.color.lerp(skyTargets.hemiSky, skyLerp);
      hemiLightRef.current.groundColor.lerp(skyTargets.hemiGround, skyLerp);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(
        hemiLightRef.current.intensity,
        skyTargets.hemiIntensity,
        skyLerp
      );
    }
    if (sunLightRef.current) {
      sunLightRef.current.color.lerp(skyTargets.sunGlow, skyLerp);
      sunLightRef.current.intensity = THREE.MathUtils.lerp(
        sunLightRef.current.intensity,
        skyTargets.sunIntensity,
        skyLerp
      );
    }

    // Anchor directional shadow frustum to player position (snapped to shadow texel grid to avoid shimmer)
    if (sunLightRef.current && runtimeRef?.current) {
      const p = runtimeRef.current.playerPos;
      const texelWorld = (SHADOW_FRUSTUM_HALF * 2) / shadowSize;
      const snapX = Math.round(p.x / texelWorld) * texelWorld;
      const snapZ = Math.round(p.z / texelWorld) * texelWorld;
      sunTargetObj.position.set(snapX, 0, snapZ);
      sunTargetObj.updateMatrixWorld();
      sunLightRef.current.position.set(
        snapX + theme.sunPos[0] * 0.65,
        theme.sunPos[1] * 0.85,
        snapZ + theme.sunPos[2] * 0.65
      );
    }

    if (cloudsGroupRef.current) {
      cloudsGroupRef.current.children.forEach((child, idx) => {
        const c = clouds[idx];
        if (!c) return;
        child.position.x += dt * c.speed;
        if (child.position.x > 190) child.position.x = -190;
      });
    }

    if (birdsGroupRef.current) {
      birdsGroupRef.current.children.forEach((bird, idx) => {
        const radius = 34 + idx * 8;
        const angle = t * (0.16 + idx * 0.025) + idx * 1.4;
        bird.position.set(
          Math.cos(angle) * radius,
          24 + Math.sin(t * 0.9 + idx) * 2.5 + idx * 1.8,
          Math.sin(angle) * radius
        );
        bird.rotation.y = -angle;
        const flap = Math.sin(t * 6.5 + idx * 1.7) * 0.42;
        if (bird.children[0]) bird.children[0].rotation.z = flap;
        if (bird.children[1]) bird.children[1].rotation.z = -flap;
      });
    }

    if (motesRef.current) {
      motesRef.current.rotation.y = t * (theme.isNight ? 0.032 : 0.018);
      motesRef.current.position.y = Math.sin(t * 0.85) * 0.42;
    }

    if (starsDomeRef.current) {
      starsDomeRef.current.rotation.y = t * 0.004;
    }

    // Scenic IkasiGune Valley Hot-Air Balloon drifting high in a graceful orbit
    if (balloonRef.current) {
      const bAngle = t * 0.055 + 0.6;
      balloonRef.current.position.set(
        Math.cos(bAngle) * 52,
        29 + Math.sin(t * 0.45) * 2.4,
        Math.sin(bAngle) * 48 - 10
      );
      balloonRef.current.rotation.y = -bAngle;
      balloonRef.current.rotation.z = Math.sin(t * 0.6) * 0.04;
    }

    // Fluttering Basque meadow butterflies around Kimu Plaza planters & flowers
    if (butterfliesGroupRef.current) {
      butterfliesGroupRef.current.children.forEach((bf, idx) => {
        const orbitR = 9.5 + (idx % 3) * 3.4;
        const speed = 0.36 + (idx % 4) * 0.08;
        const angle = t * speed + idx * 1.05;
        bf.position.set(
          Math.cos(angle) * orbitR + Math.sin(t * 1.7 + idx) * 0.6,
          1.35 + Math.sin(t * 2.4 + idx * 1.4) * 0.48,
          Math.sin(angle) * orbitR + Math.cos(t * 1.5 + idx) * 0.6
        );
        bf.rotation.y = -angle;
        const wingFlap = Math.sin(t * 16 + idx * 2.1) * 0.82;
        if (bf.children[0]) bf.children[0].rotation.z = wingFlap;
        if (bf.children[1]) bf.children[1].rotation.z = -wingFlap;
      });
    }
  });

  const sunWorldPos: [number, number, number] = [
    theme.sunPos[0] * 3,
    theme.sunPos[1] * 3,
    theme.sunPos[2] * 3,
  ];
  const butterflyColors = ['#fbbf24', '#38bdf8', '#f472b6', '#a3e635', '#fb923c', '#c084fc'];

  return (
    <group name="sky-and-atmosphere">
      {/* Procedural Gradient Sky Dome */}
      <mesh material={skyShaderMat} frustumCulled={false}>
        <sphereGeometry args={[330, 24, 16]} />
      </mesh>

      {/* Layered Basque Cordillera Silhouette Rings (atmospheric depth around the valley) */}
      <mesh geometry={mountainRidges.farGeo} material={mountainRidges.farMat} frustumCulled={false} />

      {/* Starfield Dome (visible at Night & subtly at Sunset) */}
      {(skyPreset === 'night' || skyPreset === 'sunset') && (
        <points ref={starsDomeRef} geometry={starfieldGeo} frustumCulled={false}>
          <pointsMaterial
            color="#e2f1ff"
            size={skyPreset === 'night' ? 1.35 : 0.85}
            transparent
            opacity={skyPreset === 'night' ? 0.92 : 0.35}
            fog={false}
            depthWrite={false}
          />
        </points>
      )}

      {/* Glowing Sun / Moon Disc + Dual Soft Corona Halo */}
      <group position={sunWorldPos}>
        <mesh>
          <sphereGeometry args={[theme.isNight ? 6.5 : 8.5, 16, 16]} />
          <meshBasicMaterial color={theme.sunColor} fog={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[theme.isNight ? 10.5 : 14.5, 16, 16]} />
          <meshBasicMaterial
            color={theme.sunColor}
            transparent
            opacity={theme.isNight ? 0.16 : 0.24}
            fog={false}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[theme.isNight ? 16 : 23, 16, 16]} />
          <meshBasicMaterial
            color={theme.sunColor}
            transparent
            opacity={theme.isNight ? 0.06 : 0.1}
            fog={false}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Primary Lighting Rig synchronized with Sky Preset + player-anchored crisp shadow map */}
      <hemisphereLight ref={hemiLightRef} />
      <directionalLight
        ref={sunLightRef}
        position={theme.sunPos}
        castShadow={shadowsEnabled}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={5}
        shadow-camera-far={165}
        shadow-camera-left={-SHADOW_FRUSTUM_HALF}
        shadow-camera-right={SHADOW_FRUSTUM_HALF}
        shadow-camera-top={SHADOW_FRUSTUM_HALF}
        shadow-camera-bottom={-SHADOW_FRUSTUM_HALF}
        shadow-bias={-0.0004}
        shadow-normalBias={0.028}
      />
      <directionalLight
        position={[-45, 28, -40]}
        intensity={theme.isNight ? 0.32 : 0.44}
        color={theme.isNight ? '#4f7fc4' : '#b8d9f8'}
      />

      {/* Drifting Stylized Basque Clouds */}
      <group ref={cloudsGroupRef}>
        {clouds.map((c, idx) => (
          <group key={idx} position={[c.x, c.y, c.z]} scale={c.scale}>
            <mesh geometry={cloudGeometry()} dispose={null}>
              <meshLambertMaterial color={theme.cloudColor} emissive={theme.cloudColor} emissiveIntensity={0.28} fog={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Scenic IkasiGune Valley Hot-Air Balloon (Composite 8-Part Model) */}
      <group ref={balloonRef} name="valley-hot-air-balloon" scale={1.15}>
        {/* Main striped balloon envelope */}
        <mesh position={[0, 3.6, 0]}>
          <sphereGeometry args={[3.1, 18, 14]} />
          <meshStandardMaterial color="#2ea873" roughness={0.72} />
        </mesh>
        {/* Warm cream middle band */}
        <mesh position={[0, 3.6, 0]} scale={[1.03, 0.42, 1.03]}>
          <sphereGeometry args={[3.1, 18, 12]} />
          <meshStandardMaterial color="#f5efe2" roughness={0.78} />
        </mesh>
        {/* Golden equatorial stripe */}
        <mesh position={[0, 3.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.06, 0.24, 8, 24]} />
          <meshStandardMaterial color="#e09b3d" roughness={0.55} />
        </mesh>
        {/* Lower tapered throat */}
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[1.55, 0.85, 1.4, 14]} />
          <meshStandardMaterial color="#2563a8" roughness={0.72} />
        </mesh>
        {/* Glowing warm burner flame (shines beautifully at sunset/night!) */}
        <mesh position={[0, 0.15, 0]}>
          <sphereGeometry args={[0.45, 10, 10]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#f59e0b"
            emissiveIntensity={theme.isNight ? 2.4 : 1.1}
          />
        </mesh>
        {/* Suspension ropes */}
        {[-0.65, 0.65].map((rx, i) => (
          <mesh key={i} position={[rx, -0.55, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.5, 6]} />
            <meshStandardMaterial color="#5e432c" roughness={0.85} />
          </mesh>
        ))}
        {/* Woven wicker gondola basket */}
        <mesh position={[0, -1.55, 0]}>
          <boxGeometry args={[1.65, 1.15, 1.65]} />
          <meshStandardMaterial color="#8c5c38" roughness={0.88} />
        </mesh>
      </group>

      {/* Soaring Mountain Birds (day/sunset) */}
      {!theme.isNight && (
        <group ref={birdsGroupRef}>
          {[0, 1, 2, 3, 4].map((b) => (
            <group key={b}>
              <mesh position={[-0.45, 0, 0]}>
                <boxGeometry args={[0.9, 0.06, 0.28]} />
                <meshBasicMaterial color="#273642" />
              </mesh>
              <mesh position={[0.45, 0, 0]}>
                <boxGeometry args={[0.9, 0.06, 0.28]} />
                <meshBasicMaterial color="#273642" />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Fluttering Basque Garden Butterflies (day/sunset) */}
      {!theme.isNight && (
        <group ref={butterfliesGroupRef} name="valley-butterflies">
          {butterflyColors.map((col, idx) => (
            <group key={idx}>
              <mesh position={[-0.1, 0, 0]}>
                <boxGeometry args={[0.18, 0.02, 0.14]} />
                <meshBasicMaterial color={col} />
              </mesh>
              <mesh position={[0.1, 0, 0]}>
                <boxGeometry args={[0.18, 0.02, 0.14]} />
                <meshBasicMaterial color={col} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Sunlit Pollen Motes (Day) / Glowing Meadow Fireflies (Night) */}
      <points ref={motesRef} geometry={moteGeo}>
        <pointsMaterial
          color={theme.isNight ? '#fde047' : skyPreset === 'sunset' ? '#ffd38c' : '#fff7cf'}
          size={theme.isNight ? 0.12 : 0.065}
          transparent
          opacity={theme.isNight ? 0.88 : 0.62}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
};

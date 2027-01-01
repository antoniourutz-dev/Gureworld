import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { stage } from '../grand/stage';
import { WorldRuntimeState } from './RuntimeBridge';

interface KimuCompanionProps {
  crystals: string[];
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
}

const _desiredKimu = new THREE.Vector3();

/**
 * KimuCompanion: Original floating green nature-tech guide companion.
 * Composite 8-part organic-tech geometry (ceramic emerald body, leaf-crest crown,
 * brushed brass orbital gimbal ring, soft glowing eyes, floating petal fins).
 * Follows the player smoothly at shoulder distance without obstructing the viewport.
 */
export const KimuCompanion: React.FC<KimuCompanionProps> = ({ runtimeRef, crystals }) => {
  const eyes=useRef<THREE.Group>(null);
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const leftFinRef = useRef<THREE.Mesh>(null);
  const rightFinRef = useRef<THREE.Mesh>(null);
  const leafCrownRef = useRef<THREE.Group>(null);

  const mats = useMemo(
    () => ({
      core: new THREE.MeshStandardMaterial({
        color: '#2fb879',
        roughness: 0.34,
        metalness: 0.14,
      }),
      belly: new THREE.MeshStandardMaterial({
        color: '#d8f3e4',
        roughness: 0.45,
        metalness: 0.05,
      }),
      leaf: new THREE.MeshStandardMaterial({
        color: '#4cd386',
        roughness: 0.42,
        metalness: 0.06,
      }),
      brassRing: new THREE.MeshStandardMaterial({
        color: '#e0ba63',
        roughness: 0.22,
        metalness: 0.86,
      }),
      visor: new THREE.MeshStandardMaterial({
        color: '#132629',
        roughness: 0.15,
        metalness: 0.35,
      }),
      eyeGlow: new THREE.MeshStandardMaterial({
        color: '#b8ffd6',
        emissive: '#6ef5a9',
        emissiveIntensity: 1.4,
        roughness: 0.2,
      }),
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const rt = runtimeRef.current;

    // Position comfortably off the player's right-back shoulder so center view stays 100% clear
    // In a fixed shot inside a room it waits behind, never between the player and the camera.
    const shot = stage.on ? (stage.box ? stage.look : null) : rt.talking ? (rt.shot ?? null) : null;
    // While two people talk it stays behind the player, on the side away from the camera.
    const talk = stage.on && stage.look?.talk ? stage.look : null;
    const sideAngle = talk ? rt.playerYaw + Math.PI + Math.sign(Math.sin(talk.yaw - rt.playerYaw)) * 0.7 : shot ? shot.yaw + Math.PI + (stage.on ? 0.95 : -1.1) : rt.playerYaw - 2.1;
    const followDist = rt.scene === 'exterior'||rt.expedition?1.65:1.26;
    const hoverBob = Math.sin(t * 2.8) * 0.14;

    _desiredKimu.set(
      rt.playerPos.x + Math.sin(sideAngle) * followDist,
      rt.playerPos.y + 1.68 + hoverBob,
      rt.playerPos.z + Math.cos(sideAngle) * followDist
    );

    // Smooth exponential follow
    const dampSpeed = rt.isRunning ? 6.5 : 4.2;
    rt.kimuPos.x = THREE.MathUtils.damp(rt.kimuPos.x, _desiredKimu.x, dampSpeed, dt);
    rt.kimuPos.y = THREE.MathUtils.damp(rt.kimuPos.y, _desiredKimu.y, dampSpeed, dt);
    rt.kimuPos.z = THREE.MathUtils.damp(rt.kimuPos.z, _desiredKimu.z, dampSpeed, dt);

    if (rt.kimuCelebrateTimer > 0) {
      rt.kimuCelebrateTimer = Math.max(0, rt.kimuCelebrateTimer - dt);
    }

    if(eyes.current)eyes.current.scale.y=.12+.88*THREE.MathUtils.smoothstep(Math.abs(Math.sin(.918*t)),.012,.107);
    if (groupRef.current) {
      const sway=(_desiredKimu.x-rt.kimuPos.x)*Math.cos(rt.playerYaw)-(_desiredKimu.z-rt.kimuPos.z)*Math.sin(rt.playerYaw);
      groupRef.current.rotation.z=THREE.MathUtils.damp(groupRef.current.rotation.z,THREE.MathUtils.clamp(sway*.43,-.43,.43),8,dt);
      groupRef.current.rotation.x=THREE.MathUtils.damp(groupRef.current.rotation.x,rt.isRunning?.25:.05*Math.cos(t*2.8),7,dt);
      groupRef.current.visible = !rt.closeUp && !rt.pose;
      groupRef.current.position.copy(rt.kimuPos);
      // Look gently toward the player or spin joyfully when celebrating
      if (rt.kimuCelebrateTimer > 0) {
        groupRef.current.rotation.y += dt * 7.5;
        groupRef.current.position.y += Math.sin(t * 14) * 0.12;
      } else {
        const lookYaw = Math.atan2(
          rt.playerPos.x - rt.kimuPos.x,
          rt.playerPos.z - rt.kimuPos.z
        );
        let diff = (lookYaw - groupRef.current.rotation.y) % (Math.PI * 2);
        if (diff > Math.PI) diff -= Math.PI * 2;
        if (diff < -Math.PI) diff += Math.PI * 2;
        groupRef.current.rotation.y += diff * (1 - Math.exp(-5 * dt));
      }
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 1.1;
      ringRef.current.rotation.x = Math.PI * 0.42 + Math.sin(t * 1.6) * 0.12;
    }

    if (leftFinRef.current && rightFinRef.current) {
      const flap = Math.sin(t * (rt.isMoving?12.4:5.2)) * (rt.isMoving?.46:.22);
      leftFinRef.current.rotation.z = 0.35 + flap;
      rightFinRef.current.rotation.z = -0.35 - flap;
    }

    if (leafCrownRef.current) {
      leafCrownRef.current.rotation.z = Math.sin(t * 2.4) * 0.08;
    }
  });

  return (
    <group ref={groupRef} name="kimu-companion" scale={0.86}>
      {/* Main organic ceramic pod */}
      <mesh material={mats.core} castShadow>
        <sphereGeometry args={[0.27, 18, 18]} />
      </mesh>
      {/* Lower tapered seed base */}
      <mesh position={[0, -0.17, 0]} material={mats.belly}>
        <coneGeometry args={[0.17, 0.22, 14]} />
      </mesh>
      {/* Expressive face visor */}
      <mesh position={[0, 0.018, 0.196]} scale={[1.32,.875,.575]} material={mats.visor}>
        <sphereGeometry args={[0.165, 20, 14]}/>
      </mesh>
      {/* Soft luminous eyes */}
      <mesh position={[0,-.012,.293]} rotation-z={Math.PI*1.17} material={mats.eyeGlow}><torusGeometry args={[.043,.006,6,16,Math.PI*.66]}/></mesh>
      <group ref={eyes} position={[0,.05,.284]}>
      <mesh position={[-.077,0,0]} scale={[.77,1.29,.49]} material={mats.eyeGlow}>
        <sphereGeometry args={[0.032, 10, 10]} />
      </mesh>
      <mesh position={[.077,0,0]} scale={[.77,1.29,.49]} material={mats.eyeGlow}>
        <sphereGeometry args={[0.032, 10, 10]} />
      </mesh>
      </group>
      {/* Brushed brass nature-tech orbital ring */}
      <mesh ref={ringRef} material={mats.brassRing}>
        <torusGeometry args={[0.38, 0.022, 8, 28]} />
        {crystals.map((color, i) => {
          const angle = 2 * Math.PI * i / crystals.length;
          return (
            <mesh key={color} position={[0.38 * Math.cos(angle), 0.38 * Math.sin(angle), 0]}>
              <octahedronGeometry args={[0.084]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.3} />
            </mesh>
          );
        })}
      </mesh>
      {/* Botanical twin leaf sprout crown */}
      <group ref={leafCrownRef} position={[0, 0.28, 0]}>
        <mesh position={[-0.08, 0.09, 0]} scale={[1.43,.51,.73]} rotation={[0.1, 0, -.62]} material={mats.leaf}>
          <sphereGeometry args={[.102,14,10]}/>
        </mesh>
        <mesh position={[0.09, 0.12, -0.02]} scale={[1.42,.51,.76]} rotation={[-0.1, 0.2, .78]} material={mats.leaf}>
          <sphereGeometry args={[.111,14,10]}/>
        </mesh>
      </group>
      {/* Floating petal stabilizer fins */}
      <mesh ref={leftFinRef} position={[-0.31, -0.02, -0.04]} scale={[1.37,.54,.73]} material={mats.leaf}>
        <sphereGeometry args={[.08,14,8]}/>
      </mesh>
      <mesh ref={rightFinRef} position={[0.31, -0.02, -0.04]} scale={[1.37,.54,.73]} material={mats.leaf}>
        <sphereGeometry args={[.08,14,8]}/>
      </mesh>
    </group>
  );
};

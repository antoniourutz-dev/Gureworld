import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NPCDefinition } from '../systems/NPCSystem';
import { WorldRuntimeState } from './RuntimeBridge';

interface NPCMeshProps {
  npc: NPCDefinition;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  contactShadowTex: THREE.CanvasTexture;
}

/**
 * Composite 3D NPC mentor or roaming historical pioneer character with grounded pivot,
 * smooth waypoint patrolling, animated walk cycle (legs/arms/stride bob), and attentive
 * stopping + greeting wave when the player approaches. Zero GC allocations inside useFrame.
 */
export const NPCMesh: React.FC<NPCMeshProps> = ({ npc, runtimeRef, contactShadowTex }) => {
  const groupRef = useRef<THREE.Group>(null);
  const legJoints=useRef<(THREE.Group|null)[]>([]);
  const forearm=useRef<THREE.Group>(null),pupils=useRef<THREE.Group>(null);
  const face = useRef<THREE.Group>(null);
  const eyelids = useRef<THREE.Group>(null);
  const upperRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const welcome = useRef(0);
  const close = useRef(false);
  const brow = useRef<THREE.Group>(null);
  const sleeve = useRef<THREE.Group>(null);
  const crestRef = useRef<THREE.Group>(null);

  // Mutable patrol state stored in refs for zero React re-renders
  const posRef = useRef({ x: npc.position[0], y: npc.position[1], z: npc.position[2] });
  const waypointIdxRef = useRef(0);
  const waitTimerRef = useRef(0.6);
  const walkPhaseRef = useRef(0);
  const walkBlendRef = useRef(0);

  const mats = useMemo(
    () => ({
      boots: new THREE.MeshStandardMaterial({ color: '#3b302a', roughness: 0.85 }),
      pants: new THREE.MeshStandardMaterial({
        color: npc.isPioneer ? npc.shirtColor : '#334155',
        roughness: 0.78,
      }),
      shirt: new THREE.MeshStandardMaterial({ color: npc.shirtColor, roughness: 0.62 }),
      scarf: new THREE.MeshStandardMaterial({ color: npc.scarfColor, roughness: 0.68 }),
      skin: new THREE.MeshStandardMaterial({ color: '#e6bda0', roughness: 0.62 }),
      hair: new THREE.MeshStandardMaterial({ color: npc.hairColor, roughness: 0.78 }),
      eyes: new THREE.MeshStandardMaterial({ color: '#18212b', roughness: 0.25 }),
      crest: new THREE.MeshStandardMaterial({
        color: npc.accentColor ?? '#fbbf24',
        emissive: npc.accentColor ?? '#f59e0b',
        emissiveIntensity: 1.1,
        roughness: 0.24,
        metalness: 0.55,
      }),
      collar: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.6 }),
    }),
    [npc.shirtColor, npc.scarfColor, npc.hairColor, npc.isPioneer, npc.accentColor]
  );

  useEffect(() => {
    posRef.current.x = npc.position[0];
    posRef.current.y = npc.position[1];
    posRef.current.z = npc.position[2];
    const map = runtimeRef.current.npcPositions;
    if (!map[npc.id]) {
      map[npc.id] = { x: npc.position[0], y: npc.position[1], z: npc.position[2] };
    } else {
      map[npc.id].x = npc.position[0];
      map[npc.id].y = npc.position[1];
      map[npc.id].z = npc.position[2];
    }
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats, npc.id, npc.position, runtimeRef]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = runtimeRef.current.playerPos;
    const cur = posRef.current;

    const dxPlayer = p.x - cur.x;
    const dzPlayer = p.z - cur.z;
    const distSqPlayer = dxPlayer * dxPlayer + dzPlayer * dzPlayer;
    const isNearPlayer = distSqPlayer < 29; // ~5.4 m

    let isWalking = false;
    let targetYaw = npc.yaw;

    const waypoints = npc.patrolWaypoints;
    if (waypoints && waypoints.length > 1) {
      if (isNearPlayer) {
        // Pause politely to face & greet the player
        targetYaw = Math.atan2(dxPlayer, dzPlayer);
      } else if (waitTimerRef.current > 0) {
        waitTimerRef.current -= dt;
        const nextWp = waypoints[waypointIdxRef.current];
        targetYaw = Math.atan2(nextWp[0] - cur.x, nextWp[2] - cur.z);
      } else {
        const wp = waypoints[waypointIdxRef.current];
        const dxWp = wp[0] - cur.x;
        const dzWp = wp[2] - cur.z;
        const distWp = Math.hypot(dxWp, dzWp);
        const speed = npc.patrolSpeed ?? 1.5;

        if (distWp < 0.35) {
          waypointIdxRef.current = (waypointIdxRef.current + 1) % waypoints.length;
          waitTimerRef.current = 1.65;
        } else {
          const step = Math.min(distWp, speed * dt);
          cur.x += (dxWp / distWp) * step;
          cur.z += (dzWp / distWp) * step;
          targetYaw = Math.atan2(dxWp, dzWp);
          isWalking = true;
        }
      }
    } else if (distSqPlayer < 64) {
      targetYaw = Math.atan2(dxPlayer, dzPlayer);
    }

    // Write live coordinates to RuntimeBridge without allocating new objects
    const liveSlot = runtimeRef.current.npcPositions[npc.id];
    if (liveSlot) {
      liveSlot.x = cur.x;
      liveSlot.y = cur.y;
      liveSlot.z = cur.z;
    }

    if (groupRef.current) {
      groupRef.current.position.set(cur.x, cur.y, cur.z);
      let diff = (targetYaw - groupRef.current.rotation.y) % (Math.PI * 2);
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;
      groupRef.current.rotation.y += diff * (1 - Math.exp(-5.5 * dt));
    }

    // Smooth blend between idle & walking gait
    walkBlendRef.current = THREE.MathUtils.damp(walkBlendRef.current, isWalking ? 1 : 0, 8, dt);
    if (isWalking) {
      walkPhaseRef.current += dt * (npc.isPioneer?7.2:(npc.patrolSpeed??1.5)*4.65);
    }
    const stride = Math.sin(walkPhaseRef.current) * 0.48 * walkBlendRef.current;

    if (leftLegRef.current) {
      leftLegRef.current.rotation.x = stride;
    }
    if (rightLegRef.current) {
      rightLegRef.current.rotation.x = -stride;
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = -stride * 0.78;
    }

    for (let j = 0; j < 2; j++) {
      const knee = legJoints.current[j],
        hip = j ? rightLegRef.current : leftLegRef.current;
      const bend = 0.065 + 0.68 * walkBlendRef.current * Math.max(0, (j ? 1 : -1) * Math.cos(walkPhaseRef.current));
      if (knee) knee.rotation.x = bend;
      if (hip) hip.rotation.x -= 0.51 * bend;
    }
    if (forearm.current) {
      forearm.current.rotation.x = THREE.MathUtils.damp(
        forearm.current.rotation.x,
        isNearPlayer ? -0.63 + 0.23 * Math.cos(t * 2.7) : -0.26 - 0.3 * walkBlendRef.current,
        11,
        dt
      );
    }
    if (pupils.current) {
      pupils.current.position.x = THREE.MathUtils.damp(
        pupils.current.position.x,
        isNearPlayer ? 0 : 0.006 * Math.sin(t * 1.6 + npc.position[0]),
        8,
        dt
      );
    }
    // A short greeting on arrival, then conversational gestures with a different rhythm per guide/pioneer.
    if (isNearPlayer && !close.current) welcome.current = 2.2;
    close.current = isNearPlayer;
    welcome.current = Math.max(0, welcome.current - dt);
    const phase = t * (1.9 + (Math.abs(npc.position[0]) % 1.3));
    if (brow.current) brow.current.position.y = 0.006 * Math.sin(phase) + (welcome.current > 0 ? 0.01 : 0);
    if (sleeve.current) sleeve.current.rotation.x = isNearPlayer ? -0.53 + 0.22 * Math.sin(phase * 1.55) : -0.21;
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = -0.11 - 0.08 * Math.cos(phase);
      if (npc.id === 'npc_lur_music') leftArmRef.current.rotation.x = -0.58 - 0.51 * Math.sin(phase * 2);
    }
    if (upperRef.current) upperRef.current.rotation.y = 0.048 * Math.sin(phase);
    if (face.current) {
      face.current.rotation.z = Math.sin(t * 1.8 + npc.position[0]) * (isNearPlayer ? .064 : .015);
      face.current.rotation.x = Math.sin(t * 2.4) * .035;
    }
    if (eyelids.current) eyelids.current.scale.y = Math.abs(Math.sin(t*.87+npc.position[0])) < .048 ? .11 : 1;
    if (upperRef.current) {
      upperRef.current.rotation.y -= 0.26 * stride;
      upperRef.current.rotation.z = 0.041 * Math.cos(walkPhaseRef.current) * walkBlendRef.current;
      upperRef.current.position.x = 0.046 * Math.cos(walkPhaseRef.current) * walkBlendRef.current;
      const idleBob =
        Math.sin(t * (isNearPlayer ? 3.4 : 2.1) + npc.position[0]) * (isNearPlayer ? 0.032 : 0.02);
      const walkBob = Math.abs(Math.sin(walkPhaseRef.current)) * 0.055 * walkBlendRef.current;
      upperRef.current.position.y = idleBob + walkBob;
    }

    if (rightArmRef.current) {
      const targetArmZ = !isNearPlayer
        ? 0.09
        : welcome.current > 0
          ? 2.45 + 0.32 * Math.sin(t * 7.9)
          : 0.46 + 0.19 * Math.sin(t * 2.7 + npc.position[0]);
      rightArmRef.current.rotation.z = THREE.MathUtils.damp(
        rightArmRef.current.rotation.z,
        targetArmZ,
        9,
        dt
      );
      rightArmRef.current.rotation.x = isNearPlayer ? 0 : stride * 0.78;
    }

    if (crestRef.current) {
      crestRef.current.rotation.y = t * 1.4;
      crestRef.current.position.y = 2.08 + Math.sin(t * 2.6 + npc.position[0]) * 0.05;
    }
  });

  return (
    <group
      ref={groupRef}
      position={npc.position}
      rotation={[0, npc.yaw, 0]}
      name={`npc-${npc.id}`}
    >
      {/* Ground contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, npc.scene === 'exterior' ? .105 : .03, 0]}>
        <planeGeometry args={[1.25, 1.25]} />
        <meshBasicMaterial map={contactShadowTex} transparent depthWrite={false} opacity={0.65} />
      </mesh>

      {/* Articulated Legs with knees & sculpted boots for all guides & pioneers */}
      {[-1, 1].map((s, i) => (
        <group key={i} position={[s * 0.122, 0.717, 0]} ref={i ? rightLegRef : leftLegRef}>
          <mesh material={mats.pants} position={[0, -0.153, 0]} castShadow>
            <capsuleGeometry args={[0.103, 0.222, 5, 12]} />
          </mesh>
          <group ref={(g) => { legJoints.current[i] = g; }} position={[0, -0.311, 0]}>
            <mesh position={[0, -0.127, 0]} material={mats.pants}>
              <capsuleGeometry args={[0.094, 0.205, 5, 12]} />
            </mesh>
            <mesh position={[0, -0.239, 0]} material={mats.boots}>
              <cylinderGeometry args={[0.108, 0.109, 0.179, 12]} />
            </mesh>
            <mesh position={[0, -0.168, 0]} material={mats.scarf}>
              <cylinderGeometry args={[0.115, 0.113, 0.039, 12]} />
            </mesh>
            <mesh position={[0, -0.314, 0.046]} scale={[1, 0.8, 1.51]} material={mats.boots}>
              <sphereGeometry args={[0.116, 12, 10]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Upper body */}
      <group ref={upperRef}>
        <mesh position={[0, 1.08, 0]} material={mats.shirt} castShadow>
          <cylinderGeometry args={[0.2, 0.24, 0.68, 12]} />
        </mesh>

        {/* Pioneer flared coat/skirt hem, crisp collar trim & bespoke iconic badge */}
        {npc.isPioneer && (
          <>
            <mesh position={[0, 0.62, 0]} material={mats.shirt} castShadow>
              <cylinderGeometry args={[0.23, 0.34, 0.44, 14]} />
            </mesh>
            <mesh position={[0, 1.43, 0.04]} material={mats.collar}>
              <cylinderGeometry args={[0.16, 0.2, 0.08, 10]} />
            </mesh>
            {/* Iconic lapel brooch / emblem tinted with pioneer accent */}
            <mesh position={[0, 1.24, 0.22]} material={mats.crest}>
              <octahedronGeometry args={[0.045, 0]} />
            </mesh>
          </>
        )}

        <mesh rotation={[Math.PI/2,0,0]} position={[0, 1.4, 0]} material={mats.scarf} castShadow>
          <torusGeometry args={[0.18, 0.055, 8, 14]} />
        </mesh>

        {!npc.isPioneer&&<>
          <mesh position={[0,.798,0]} material={mats.pants}><cylinderGeometry args={[.246,.249,.088,16]}/></mesh>
          <mesh position={[0,.817,.234]} material={mats.scarf}><boxGeometry args={[.124,.083,.045]}/></mesh>
          <mesh position={[0,1.073,.226]} material={mats.scarf}><boxGeometry args={[.021,.441,.015]}/></mesh>
          <mesh position={[-.098,1.193,.197]} rotation={[0,-.42,0]} material={mats.collar}><boxGeometry args={[.116,.132,.022]}/></mesh>
          <mesh position={[-.104,1.214,.215]} material={mats.scarf}><octahedronGeometry args={[.034]}/></mesh>
          <mesh position={[.118,1.277,.18]} rotation={[.13,.14,.29]} material={mats.scarf}><capsuleGeometry args={[.046,.23,5,8]}/></mesh>

          {npc.id==='npc_leire_mill'&&<mesh position={[0,1,.19]} material={mats.collar}><boxGeometry args={[.3,.49,.108]}/></mesh>}
        </>}
        {/* Articulated Left Arm (shoulder + elbow + cuff + hand + optional pioneer prop) */}
        <group ref={leftArmRef} position={[-0.26, 1.32, 0]}>
          <mesh position={[-0.021, -0.11, 0]} material={mats.shirt} castShadow>
            <capsuleGeometry args={[0.088, 0.2, 5, 12]} />
          </mesh>
          <group ref={forearm} position={[-0.025, -0.235, 0]}>
            <mesh position={[0, -0.079, 0]} material={mats.shirt}>
              <capsuleGeometry args={[0.082, 0.15, 6, 12]} />
            </mesh>
            <mesh position={[0, -0.168, 0]} material={mats.collar}>
              <cylinderGeometry args={[0.092, 0.092, 0.044, 12]} />
            </mesh>
            <mesh position={[0, -0.248, 0]} material={mats.skin}>
              <sphereGeometry args={[0.085, 12, 9]} />
            </mesh>
            <mesh position={[0.052, -0.224, 0.035]} material={mats.skin}>
              <sphereGeometry args={[0.04, 9, 7]} />
            </mesh>
            {/* Pioneer handheld signature prop (Curie glowing vial, Goodall notebook, Mogel/Hypatia scroll, Ada/Clara prism) */}
            {npc.id === 'pioneer_marie_curie' && (
              <mesh position={[0, -0.24, 0.11]} material={mats.crest}>
                <cylinderGeometry args={[0.032, 0.032, 0.16, 10]} />
              </mesh>
            )}
            {(npc.id === 'pioneer_bizenta_mogel' || npc.id === 'pioneer_hipatia' || npc.id === 'pioneer_jane_goodall') && (
              <mesh position={[0, -0.23, 0.12]} rotation={[0.35, 0, 0]} material={mats.collar}>
                <boxGeometry args={[0.14, 0.18, 0.04]} />
              </mesh>
            )}
            {(npc.id === 'pioneer_ada_lovelace' || npc.id === 'pioneer_clara_schumann') && (
              <mesh position={[0, -0.24, 0.12]} rotation={[Math.PI / 2, 0, 0]} material={mats.crest}>
                <torusGeometry args={[0.075, 0.022, 8, 16]} />
              </mesh>
            )}
          </group>
        </group>

        {/* Articulated Right Arm (shoulder + elbow + cuff + waving hand) */}
        <group ref={rightArmRef} position={[0.26, 1.32, 0]}>
          <mesh position={[0.02, -0.113, 0]} material={mats.shirt} castShadow>
            <capsuleGeometry args={[0.086, 0.195, 6, 10]} />
          </mesh>
          <group ref={sleeve} position={[0.02, -0.224, 0]}>
            <mesh position={[0, -0.083, 0]} material={mats.shirt}>
              <capsuleGeometry args={[0.084, 0.16, 6, 10]} />
            </mesh>
            <mesh position={[0, -0.175, 0]} material={mats.collar}>
              <cylinderGeometry args={[0.09, 0.092, 0.045, 12]} />
            </mesh>
            <mesh position={[0, -0.258, 0]} material={mats.skin}>
              <sphereGeometry args={[0.084, 12, 9]} />
            </mesh>
            <mesh position={[-0.059, -0.23, 0.049]} material={mats.skin}>
              <sphereGeometry args={[0.036, 8, 7]} />
            </mesh>
          </group>
        </group>

        {/* Head */}
        <group ref={face} position={[0, 1.67, 0]} scale={1.24}>
          <mesh material={mats.skin} castShadow>
            <sphereGeometry args={[0.21, 14, 14]} />
          </mesh>
          <mesh position={[0, 0.05, -0.02]} material={mats.hair} castShadow>
            <sphereGeometry args={[0.225, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.465]} />
          </mesh>
          {/* Classic sculpted updo/bun silhouette for Women Pioneers */}
          {npc.isPioneer && (
            <>
              <mesh position={[0, 0.14, -0.19]} material={mats.hair} castShadow>
                <sphereGeometry args={[0.105, 10, 10]} />
              </mesh>
              <mesh position={[0, 0.14, -0.13]} rotation={[0.4, 0, 0]} material={mats.scarf}>
                <torusGeometry args={[0.095, 0.024, 6, 12]} />
              </mesh>
            </>
          )}
          <group ref={brow}>
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                material={mats.hair}
                rotation={[0, side * 0.37, -side * 0.1]}
                position={[side * 0.082, 0.044, 0.194]}
                scale={[3.5, 0.75, 0.9]}
              >
                <sphereGeometry args={[0.009, 10, 6]} />
              </mesh>
            ))}
          </group>
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              material={mats.hair}
              position={[side * 0.113, 0.129, 0.125]}
              scale={[1.3, 0.73, 0.96]}
              rotation={[0, side * 0.44, -0.4]}
            >
              <sphereGeometry args={[0.074, 12, 10]} />
            </mesh>
          ))}
          {!npc.isPioneer && (
            <>
              {npc.id === 'npc_ibon_bridge' &&
                [-1, 1].map((side) => (
                  <mesh key={side} position={[side * 0.125, -0.052, 0.171]} material={mats.hair}>
                    <sphereGeometry args={[0.009, 6, 5]} />
                  </mesh>
                ))}
              {npc.id === 'npc_leire_mill' &&
                [-1, 1].map((side) => (
                  <mesh key={side} position={[side * 0.213, -0.064, 0.028]} material={mats.scarf}>
                    <octahedronGeometry args={[0.029]} />
                  </mesh>
                ))}
              {npc.id === 'npc_oihane_natura' && (
                <mesh
                  position={[0.166, 0.152, 0.093]}
                  scale={[1, 1.94, 0.5]}
                  rotation={[0, 0, -0.7]}
                  material={mats.scarf}
                >
                  <sphereGeometry args={[0.063, 10, 7]} />
                </mesh>
              )}
            </>
          )}
          <group ref={eyelids}><group ref={pupils}>
            {[-1,1].map(side=><group key={side} position={[side*.082,-.006,.198]}>
              <mesh material={mats.eyes} scale={[.77,1.22,.64]}><sphereGeometry args={[.027,12,10]}/></mesh>
              <mesh position={[-.006,.009,.015]} material={mats.collar}><sphereGeometry args={[.008,8,6]}/></mesh>
            </group>)}
          </group></group>
          <mesh position={[0, -0.024, 0.208]} material={mats.skin}>
            <sphereGeometry args={[0.018, 10, 9]} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh position={[s * 0.084, -0.006, 0.192]} material={mats.collar} scale={[1, 0.999, 0.38]}>
                <sphereGeometry args={[0.037, 14, 9]} />
              </mesh>
              <mesh
                position={[s * 0.205, 0.047, -0.045]}
                scale={[0.75, 1.26, 0.98]}
                material={mats.hair}
              >
                <sphereGeometry args={[0.059, 12, 8]} />
              </mesh>
            </group>
          ))}
          {[-1,1].map(side=><group key={side}>
            <mesh position={[side*.13,-.049,.158]} scale={[1,.48,.42]}>
              <sphereGeometry args={[.028,10,8]}/><meshStandardMaterial color="#ec896d"/>
            </mesh>
            <mesh position={[side*.205,0,.005]} material={mats.skin}><sphereGeometry args={[.043,10,8]}/></mesh>
            <mesh position={[side*.183,.066,.056]} material={mats.hair} scale={[.65,1.6,1]}><sphereGeometry args={[.065,10,8]}/></mesh>
          </group>)}
          <mesh material={mats.eyes} position={[0,-.045,.203]} rotation={[0,0,Math.PI*1.18]}>
            <torusGeometry args={[.04,.006,6,14,Math.PI*.64]}/>
          </mesh>
          <mesh position={[.053,.116,.136]} scale={[1.8,.74,1]} rotation={[0,.18,.27]} material={mats.hair}>
            <sphereGeometry args={[.088,14,10]}/>
          </mesh>
          {npc.id==='npc_ane_plaza' && <>
            <mesh position={[0,.226,0]} rotation={[.04,0,-.16]} scale={[1,.35,1]} material={mats.shirt}><sphereGeometry args={[.254,18,12]}/></mesh>
            <mesh position={[.015,.324,0]} material={mats.shirt}><sphereGeometry args={[.024,8,8]}/></mesh>
            <mesh position={[-.15,.239,.174]} material={mats.scarf}><octahedronGeometry args={[.042]}/></mesh>
          </>}
          {npc.id==='npc_ibon_bridge' && <group position={[0,.195,0]}>
            <mesh material={mats.scarf}><cylinderGeometry args={[.154,.237,.146,18]}/></mesh>
            <mesh material={mats.scarf} position={[0,-.069,0]}><cylinderGeometry args={[.297,.312,.034,20]}/></mesh>
          </group>}
          {npc.id==='npc_lur_music' && <>
            <mesh material={mats.shirt} rotation={[0,0,.01]}><torusGeometry args={[.252,.024,8,20,Math.PI]}/></mesh>
            {[-1,1].map(s=><mesh key={s} position={[s*.24,.01,0]} material={mats.scarf} scale={[.57,1,1]}><sphereGeometry args={[.1,14,12]}/></mesh>)}
          </>}
          {npc.id==='npc_aitor_parkea' && <group position={[0,.219,-.03]} rotation={[.1,0,.065]}>
            <mesh><cylinderGeometry args={[.17,.23,.19,20]}/><meshStandardMaterial color="#e9b65a"/></mesh>
            <mesh position={[0,-.071,0]} material={mats.scarf}><cylinderGeometry args={[.228,.234,.046,20]}/></mesh>
            <mesh position={[0,-.1,0]}><cylinderGeometry args={[.325,.339,.022,24]}/><meshStandardMaterial color="#fac665"/></mesh>
            {[-1,1].map(s=><mesh key={s} position={[s*.086,-.27,.179]} material={mats.hair} scale={[1.18,.72,1]}><sphereGeometry args={[.068,10,8]}/></mesh>)}
          </group>}
          {npc.id==='npc_leire_mill' && <>
            {[-1,1].map(s=><mesh key={s} position={[s*.083,0,.209]} material={mats.eyes}><torusGeometry args={[.062,.009,8,18]}/></mesh>)}
            <mesh position={[0,.008,.214]} material={mats.eyes}><boxGeometry args={[.05,.014,.014]}/></mesh>
            <mesh position={[0,.203,-.12]} material={mats.hair}><sphereGeometry args={[.13,12,10]}/></mesh>
          </>}
        </group>

        {/* Subtle golden-accent floating pioneer laurel emblem */}
        {npc.isPioneer && (
          <group ref={crestRef} position={[0, 2.08, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.crest}>
              <torusGeometry args={[0.26, 0.026, 8, 22]} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};

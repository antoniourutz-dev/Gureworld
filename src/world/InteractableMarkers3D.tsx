import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InteractableTarget, SceneId } from '../types/world';
import { InteractionSystem } from '../systems/InteractionSystem';
import { aboard, awayFromPad } from './heli';
import { WorldRuntimeState } from './RuntimeBridge';

interface InteractableMarkers3DProps {
  sceneId: SceneId;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  nearestTargetId: string | null;
  collectedChests?: string[];
  onClickInteractable: (target: InteractableTarget) => void;
}

function getMarkerColor(type: InteractableTarget['type']): string {
  switch (type) {
    case 'door_enter':
    case 'door_exit':
      return '#34d399';
    case 'explainer':
      return '#38bdf8';
    case 'activity':
      return '#a78bfa';
    case 'minigame':
      return '#f472b6';
    case 'arcade_game':
      return '#e879f9';
    case 'postal_studio':
      return '#f43f5e';
    case 'shop':
    case 'workbench':
    case 'beacon':
    case 'chest':
      return '#fbbf24';
    case 'story':
      return '#fb7185';
    case 'npc':
    case 'kimu':
      return '#fbbf24';
    case 'arena_race':
      return '#f87171';
    case 'wardrobe':
    case 'trophy':
      return '#f59e0b';
    default:
      return '#6ee7b7';
  }
}

interface MarkerItemProps {
  target: InteractableTarget;
  isNearest: boolean;
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  onSelect: (target: InteractableTarget) => void;
}

const MarkerItem: React.FC<MarkerItemProps> = ({
  target,
  isNearest,
  runtimeRef,
  onSelect,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const gemRef = useRef<THREE.Mesh>(null);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);
  const [hovered, setHovered] = useState(false);

  const color = useMemo(() => getMarkerColor(target.type), [target.type]);
  const isExplainerOrActivity =
    target.type === 'explainer' ||
    target.type === 'activity' ||
    target.type === 'minigame' ||
    target.type === 'arcade_game' ||
    target.type === 'postal_studio';
  const markerY = target.id === 'valley_heli' ? 3.65 :
    target.type === 'postal_studio'
      ? 3.75
      : target.type === 'workbench'
        ? 3.09
        : target.type === 'beacon'
          ? 2.04
          : target.type === 'npc'
            ? 2.48
            : target.type === 'door_enter'
              ? 2.85
              : 2.15;

  useEffect(() => {
    return () => {
      if (hovered && typeof document !== 'undefined') {
        document.body.style.cursor = 'auto';
      }
    };
  }, [hovered]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = runtimeRef.current.playerPos;

    let tx = target.position[0];
    let ty = target.position[1];
    let tz = target.position[2];
    if (target.type === 'npc' && target.payload) {
      const live = runtimeRef.current.npcPositions[target.payload];
      if (live) {
        tx = live.x;
        ty = live.y;
        tz = live.z;
        if (rootRef.current) {
          rootRef.current.position.set(tx, ty, tz);
        }
      }
    }

    if (target.id === 'valley_heli') {
      const h = runtimeRef.current.heli;
      tx = h.x;
      ty = h.y;
      tz = h.z;
      rootRef.current?.position.set(tx, ty, tz);
    }

    // Match the exit arch. Its invisible hit surface must not intercept taps behind the player.
    const exitBehind = target.type==='door_exit' && state.camera.position.z >= tz-.65 && state.camera.matrixWorld.elements[10]>0;
    if(rootRef.current){
      rootRef.current.visible = !(target.id === 'valley_heli' && (aboard(runtimeRef.current) || runtimeRef.current.heli.to)) && !(target.id === 'valley_helipad' && (!!runtimeRef.current.heli.to || !awayFromPad(runtimeRef.current.heli))) && !exitBehind && !runtimeRef.current.closeUp && !runtimeRef.current.shot && runtimeRef.current.festivalStart === null;
      if(exitBehind) return;
    }
    const dx = p.x - tx;
    const dz = p.z - tz;
    const dist = Math.hypot(dx, dz);

    // Subtle proximity reveal so markers stay clean from afar and invite interaction up close
    const showRing = dist < 24 || isNearest || hovered;
    const active = isNearest || hovered;

    if (ringRef.current) {
      ringRef.current.visible = showRing;
      if (showRing) {
        const pulse = active ? 1.16 + Math.sin(t * 5.2) * 0.09 : 0.96 + Math.sin(t * 2.4) * 0.04;
        ringRef.current.scale.setScalar(THREE.MathUtils.damp(ringRef.current.scale.x, pulse, 10, dt));
        ringRef.current.rotation.z = t * (active ? 1.4 : 0.45);
      }
    }

    if (gemRef.current) {
      const showGem = dist < 28 || isExplainerOrActivity || isNearest || hovered;
      gemRef.current.visible = showGem;
      if (showGem) {
        gemRef.current.position.y = markerY + Math.sin(t * 3.1 + target.position[0]) * 0.14;
        gemRef.current.rotation.y = t * (active ? 2.6 : 1.1);
        const s = active ? 1.32 : 0.88;
        gemRef.current.scale.setScalar(THREE.MathUtils.damp(gemRef.current.scale.x, s, 12, dt));
      }
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if(rootRef.current?.visible) pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!pointerDownPos.current||!rootRef.current?.visible) return;
    const moveDist = Math.hypot(
      e.clientX - pointerDownPos.current.x,
      e.clientY - pointerDownPos.current.y
    );
    pointerDownPos.current = null;
    // Only trigger click if pointer was not dragged to orbit camera
    if (moveDist < 7) {
      e.stopPropagation();
      onSelect(target);
    }
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if(!rootRef.current?.visible)return;
    e.stopPropagation();
    setHovered(true);
    if (typeof document !== 'undefined') {
      document.body.style.cursor = 'pointer';
    }
  };

  const handlePointerOut = () => {
    setHovered(false);
    if (typeof document !== 'undefined') {
      document.body.style.cursor = 'auto';
    }
  };

  const ringRadius =
    target.type === 'door_enter' || target.type === 'door_exit' ? 1.15 : 0.92;

  return (
    <group ref={rootRef} position={[target.position[0], target.position[1], target.position[2]]}>
      {/* Ground diegetic interaction ring */}
      <mesh
        ref={ringRef}
        position={[0, 0.08, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[ringRadius * 0.78, ringRadius, 24]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={isNearest || hovered ? 0.85 : 0.34}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Subtle floating bobbing diamond signifier */}
      <mesh ref={gemRef} position={[0, markerY, 0]}>
        <octahedronGeometry args={[isExplainerOrActivity ? 0.2 : 0.16, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isNearest || hovered ? 1.6 : 0.85}
          roughness={0.2}
          transparent
          opacity={isNearest || hovered ? 0.96 : 0.72}
        />
      </mesh>

      {/* Lightweight invisible raycast hit cylinder for direct click / tap interaction */}
      <mesh
        position={[0, 1.35, 0]}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <cylinderGeometry args={[1.15, 1.15, 2.7, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
};

/**
 * InteractableMarkers3D: Renders tasteful 3D ground rings & floating crystal signifiers
 * on doors, NPCs, explainer machines, and terminals, and enables direct click/tap interaction
 * with drag-threshold protection so camera orbiting never misfires.
 */
export const InteractableMarkers3D: React.FC<InteractableMarkers3DProps> = ({
  sceneId,
  runtimeRef,
  nearestTargetId,
  collectedChests = [],
  onClickInteractable,
}) => {
  const targets = useMemo(() => {
    return InteractionSystem.getInteractablesForScene(sceneId).filter(
      (t) => t.type !== 'quarter' && t.type !== 'lamps' && !(t.type === 'chest' && collectedChests.includes(t.id))
    );
  }, [sceneId, collectedChests]);

  return (
    <group name={`interactable-markers-${sceneId}`}>
      {targets.map((target) => (
        <MarkerItem
          key={target.id}
          target={target}
          isNearest={nearestTargetId === target.id}
          runtimeRef={runtimeRef}
          onSelect={onClickInteractable}
        />
      ))}
    </group>
  );
};

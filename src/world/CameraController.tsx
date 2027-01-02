import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CollisionSystem } from '../systems/CollisionSystem';
import { stage } from '../grand/stage';
import { WorldRuntimeState } from './RuntimeBridge';

interface CameraControllerProps {
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  sensitivity: number;
}

const _target = new THREE.Vector3();
const _desiredPos = new THREE.Vector3();
const _resolvedPos = new THREE.Vector3();

const MIN_PITCH = 0.08;
const MAX_PITCH = 1.12;
const MIN_DIST = 4.4;
const MAX_DIST = 14.5;
const zoomLimit = () => stage.on ? 18 : MAX_DIST;

function shortestAngleDelta(from: number, to: number): number {
  let delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

/**
 * CameraController: Fluid third-person adventure camera with mouse/touch orbit,
 * wheel zoom, subtle movement auto-follow, look-ahead framing, smooth C-key recenter,
 * speed-scaled FOV (walk / sprint / Eco-Patinete), and obstacle anti-clipping.
 */
export const CameraController: React.FC<CameraControllerProps> = ({
  runtimeRef,
  sensitivity,
}) => {
  const { camera, gl } = useThree();
  const activePointerId = useRef<number | null>(null);
  const isDragging = useRef(false);
  const manualOrbitCooldown = useRef(0);
  const lastPointer = useRef({ x: 0, y: 0 });
  const smoothedTarget = useRef(new THREE.Vector3(0, 1.6, 9.2));
  const smoothedCamPos = useRef(new THREE.Vector3(0, 4.2, 16.5));
  const lookAhead = useRef(new THREE.Vector2(0, 0));
  const initialized = useRef(false);
  const wide = useRef(0);
  const sensRef = useRef(sensitivity);
  sensRef.current = sensitivity;

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (runtimeRef.current.controlsLocked) return;
      const isMouseOrbit = e.pointerType === 'mouse' && (e.button === 0 || e.button === 2);
      const isTouchOrbit = e.pointerType === 'touch' && activePointerId.current === null;
      if (isMouseOrbit || isTouchOrbit) {
        activePointerId.current = e.pointerId;
        isDragging.current = true;
        manualOrbitCooldown.current = 1.8;
        runtimeRef.current.cameraRecenterTimer = 0;
        lastPointer.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current || runtimeRef.current.controlsLocked) return;
      if (activePointerId.current !== null && e.pointerId !== activePointerId.current) return;
      const dx = e.clientX - lastPointer.current.x;
      const dy = e.clientY - lastPointer.current.y;
      lastPointer.current = { x: e.clientX, y: e.clientY };

      const mult = e.pointerType === 'touch' ? 0.0075 : 0.0056;
      const scale = mult * sensRef.current;
      runtimeRef.current.cameraYaw -= dx * scale;
      runtimeRef.current.cameraPitch = THREE.MathUtils.clamp(
        runtimeRef.current.cameraPitch + dy * scale * 0.85,
        MIN_PITCH,
        MAX_PITCH
      );
      manualOrbitCooldown.current = 1.8;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (activePointerId.current === null || e.pointerId === activePointerId.current) {
        activePointerId.current = null;
        isDragging.current = false;
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (runtimeRef.current.controlsLocked) return;
      const next = runtimeRef.current.cameraDistance + e.deltaY * 0.005;
      runtimeRef.current.cameraDistance = THREE.MathUtils.clamp(next, MIN_DIST, zoomLimit());
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });
    dom.addEventListener('contextmenu', onContextMenu);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('contextmenu', onContextMenu);
    };
  }, [gl, runtimeRef]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const rt = runtimeRef.current;

    if (manualOrbitCooldown.current > 0) {
      manualOrbitCooldown.current = Math.max(0, manualOrbitCooldown.current - dt);
    }

    // Apply touch camera deltas if any
    if (rt.input.cameraDeltaYaw !== 0 || rt.input.cameraDeltaPitch !== 0) {
      rt.cameraYaw -= rt.input.cameraDeltaYaw * 0.006 * sensRef.current;
      rt.cameraPitch = THREE.MathUtils.clamp(
        rt.cameraPitch + rt.input.cameraDeltaPitch * 0.005 * sensRef.current,
        MIN_PITCH,
        MAX_PITCH
      );
      rt.input.cameraDeltaYaw = 0;
      rt.input.cameraDeltaPitch = 0;
      manualOrbitCooldown.current = 1.5;
      rt.cameraRecenterTimer = 0;
    }

    if (rt.input.cameraZoomDelta !== 0) {
      rt.cameraDistance = THREE.MathUtils.clamp(
        rt.cameraDistance + rt.input.cameraZoomDelta,
        MIN_DIST,
        zoomLimit()
      );
      rt.input.cameraZoomDelta = 0;
    }

    // Smooth camera recenter behind player (C key)
    const movingForwardOnly =
      (rt.input.forward || rt.input.joystickY > 0.35) && !rt.input.backward;
    if (rt.cameraRecenterTimer > 0) {
      rt.cameraRecenterTimer = Math.max(0, rt.cameraRecenterTimer - dt);
      const desiredYaw = rt.playerYaw - Math.PI;
      const yawDiff = shortestAngleDelta(rt.cameraYaw, desiredYaw);
      rt.cameraYaw += yawDiff * (1 - Math.exp(-10 * dt));
      rt.cameraPitch = THREE.MathUtils.damp(rt.cameraPitch, 0.3, 8, dt);
    } else if (
      !isDragging.current &&
      manualOrbitCooldown.current <= 0 &&
      rt.isMoving &&
      movingForwardOnly &&
      !rt.controlsLocked
    ) {
      // Gentle cinematic auto-align ONLY while moving forward diagonally (never spins on A/D/S!)
      const desiredYaw = rt.playerYaw - Math.PI;
      const yawDiff = shortestAngleDelta(rt.cameraYaw, desiredYaw);
      const absDiff = Math.abs(yawDiff);
      if (absDiff > 0.08 && absDiff < 1.35) {
        const alignStrength = rt.flying ? 1.7 : rt.hoverboardActive ? 1.15 : 0.65;
        rt.cameraYaw += yawDiff * Math.min(1, alignStrength * dt);
      }
    }

    // Clamp distance only inside Nire Etxea; keep full open-air view in Valley & 4 Portal Worlds
    const isOpenAir = rt.scene !== 'etxea';
    const maxAllowedDist = isOpenAir ? MAX_DIST : 6.8;
    const hoverDistBoost = rt.flying ? (rt.vehicle === 'herensuge' ? 5.4 : rt.vehicle === 'helikoptero' ? 4.7 : 3.2) : rt.chute ? 3 : rt.hoverboardActive && isOpenAir ? (rt.vehicle === 'helikoptero' && rt.scene === 'exterior' ? 3.6 : 0.85) : 0;
    wide.current = THREE.MathUtils.damp(wide.current, hoverDistBoost, 2.4, dt);
    // A narrow screen steps back to keep the sides of a game board in view.
    const step = (stage.on || rt.shot) && camera instanceof THREE.PerspectiveCamera ? THREE.MathUtils.clamp(1.1 / camera.aspect, 1, 1.4) : 1;
    const shot = stage.on ? stage.look : (rt.shot ?? null);
    const dist = shot ? shot.d * step : Math.min(rt.cameraDistance + wide.current, maxAllowedDist + 4) * step;
    const yaw = shot ? shot.yaw : rt.cameraYaw,
      pitch = shot ? shot.pitch + (step > 1.2 && !shot.centre ? 0.12 : 0) : rt.cameraPitch;

    // Subtle velocity look-ahead so you always see more of the path ahead
    const targetLeadX = THREE.MathUtils.clamp(rt.playerVel.x * 0.075, -0.85, 0.85);
    const targetLeadZ = THREE.MathUtils.clamp(rt.playerVel.z * 0.075, -0.85, 0.85);
    lookAhead.current.x = THREE.MathUtils.damp(lookAhead.current.x, targetLeadX, 5.5, dt);
    lookAhead.current.y = THREE.MathUtils.damp(lookAhead.current.y, targetLeadZ, 5.5, dt);

    // Look target just above player's shoulders with smooth look-ahead
    _target.set(
      rt.playerPos.x + lookAhead.current.x,
      rt.playerPos.y + (rt.expedition ? 2.22 : rt.hoverboardActive ? 1.72 : 1.55) + (rt.flying ? 0.9 : 0),
      rt.playerPos.z + lookAhead.current.y
    );

    // On a game board, frame the board: follow less, and look higher so the question panel covers only sky.
    if (stage.on) {
      _target.x *= stage.follow;
      _target.z *= stage.follow;
      _target.y += stage.lift;
    }
    if (shot) {
      // Leave room for the controls: at the right on a wide screen, below on a tall one.
      const tall = camera instanceof THREE.PerspectiveCamera && camera.aspect < 1.1,
        side = tall || shot.centre ? 0 : dist * 0.2;
      _target.set(shot.x + Math.cos(yaw) * side, shot.y - (tall ? dist * (shot.centre ? 0.07 : 0.24) : 0), shot.z - Math.sin(yaw) * side);
    }
    // Compute desired spherical position behind player
    const horizDist = Math.cos(pitch) * dist;
    const vertDist = Math.sin(pitch) * dist;
    _desiredPos.set(
      _target.x + Math.sin(yaw) * horizDist,
      _target.y + vertDist,
      _target.z + Math.cos(yaw) * horizDist
    );

    if (stage.on && !shot && stage.rim > 20) {
      // On the big islands the camera stays inside the ring of trees.
      const out = Math.hypot(_desiredPos.x, _desiredPos.z);
      if (out > 23) {
        _desiredPos.x *= 23 / out;
        _desiredPos.z *= 23 / out;
      }
    }
    if (rt.pose) {
      const portrait = camera instanceof THREE.PerspectiveCamera && camera.aspect < 1;
      const groupShot = rt.scene === 'exterior';
      const distance = portrait ? groupShot ? Math.max(5.2,3.15/camera.aspect) : 5.2 : groupShot ? 4.1 : 3.65;
      camera.position.set(0, 1.75, 8 + distance);
      camera.lookAt(0, portrait ? .4 : groupShot ? .69 : .77, 8);
      rt.cameraSnapRequested = true;
      return;
    }
    if(rt.closeUp || rt.festivalStart !== null) {
      if(rt.festivalStart !== null){
        const seconds = Math.max(0, (performance.now()-rt.festivalStart)/1000);
        const t = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? .5 : Math.min(1,seconds/12);
        const angle = -.72+1.34*t;
        const r = 9+4*t;
        camera.position.set(Math.sin(angle)*r,3.8+3.2*t,Math.cos(angle)*r);
        camera.lookAt(0,2.4+t,0);
      } else if (rt.closeUp?.reveal === 1) {
        camera.position.set(73, 6, 14);
        camera.lookAt(78, -1.6, 0);
      } else if (rt.closeUp?.reveal === 3) {
        camera.position.set(76, 3.2, 8.5);
        camera.lookAt(83.45, -.25, 11.5);
      } else if (rt.closeUp?.reveal === 4) {
        camera.position.set(2, 3.5, 8.6);
        camera.lookAt(0, -.4, 0);
      } else if(rt.closeUp) {
        const {x,z}=rt.closeUp;
        const angle = Math.atan2(rt.playerPos.x-x,rt.playerPos.z-z);
        const portrait=camera instanceof THREE.PerspectiveCamera && camera.aspect<1;
        const r=portrait?1.80:2.08;
        camera.position.set(x+Math.sin(angle)*r,1.63,z+Math.cos(angle)*r);
        camera.lookAt(x,portrait?.98:1.12,z);
      }
      rt.cameraSnapRequested=true;
      return;
    }
    // Anti-clipping check against buildings and interior walls
    if (shot) _resolvedPos.copy(_desiredPos);
    else CollisionSystem.resolveCameraPosition(_target, _desiredPos, rt.scene, _resolvedPos);

    if (!initialized.current || rt.cameraSnapRequested) {
      smoothedTarget.current.copy(_target);
      smoothedCamPos.current.copy(_resolvedPos);
      lookAhead.current.set(0, 0);
      initialized.current = true;
      rt.cameraSnapRequested = false;
    } else {
      const followXZ = 12.5;
      const followY = rt.isGrounded ? 10.5 : 7.8;
      smoothedTarget.current.x = THREE.MathUtils.damp(smoothedTarget.current.x, _target.x, followXZ, dt);
      smoothedTarget.current.y = THREE.MathUtils.damp(smoothedTarget.current.y, _target.y, followY, dt);
      smoothedTarget.current.z = THREE.MathUtils.damp(smoothedTarget.current.z, _target.z, followXZ, dt);

      const camLambdaXZ = rt.hoverboardActive ? 12.5 : 11.0;
      smoothedCamPos.current.x = THREE.MathUtils.damp(smoothedCamPos.current.x, _resolvedPos.x, camLambdaXZ, dt);
      smoothedCamPos.current.y = THREE.MathUtils.damp(smoothedCamPos.current.y, _resolvedPos.y, 9.5, dt);
      smoothedCamPos.current.z = THREE.MathUtils.damp(smoothedCamPos.current.z, _resolvedPos.z, camLambdaXZ, dt);
    }

    camera.position.copy(smoothedCamPos.current);
    camera.lookAt(smoothedTarget.current);

    // Speed-scaled dynamic FOV (walk / sprint / Eco-Patinete cruise & turbo)
    if (camera instanceof THREE.PerspectiveCamera) {
      const baseFov = rt.hoverboardActive
        ? rt.isRunning
          ? rt.flying
            ? 72
            : 63
          : 58.5
        : rt.isRunning
          ? 57.5
          : 52;
      // Preserve room for Kimu and nearby landmarks on a narrow portrait screen.
      const targetFov = baseFov + (rt.scene === 'exterior'?4:0) + THREE.MathUtils.clamp((1 - camera.aspect) * 28, 0, 15);
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6.5, dt);
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
};

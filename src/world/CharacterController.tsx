import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AvatarCustomization, SceneId } from '../types/world';
import {
  BOUNCE_PADS,
  CollisionSystem,
  MUSICAL_STONES,
  groundHeightAt,
  isOnBridge,
} from '../systems/CollisionSystem';
import { AudioManager, FootstepSurface } from '../systems/AudioManager';
import { HeroBody, useHeroMats, useHeroRig } from './HeroBody';
import { vehicleById } from '../systems/vehicles';
import { onTrail } from './villagePlan';
import { VehicleModels } from './VehicleModels';
import { stage, stageY } from '../grand/stage';
import { WorldRuntimeState } from './RuntimeBridge';

const HOVER_TRAIL_COUNT = 10;

function getFootstepSurface(scene: SceneId, x: number, z: number): FootstepSurface {
  if (scene === 'etxea' || scene === 'english') return 'wood';
  if (scene === 'exterior') {
    if (isOnBridge(x, z)) return 'wood';
    if (Math.hypot(x, z) > 16.2) return 'grass';
  }
  return 'stone';
}

interface CharacterControllerProps {
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  contactShadowTex: THREE.CanvasTexture;
  avatar: AvatarCustomization;
}

const _moveDir = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();

const WALK_SPEED = 6.4;
const RUN_SPEED = 10.8;
const HOVER_CRUISE_SPEED = 11.4;
const JUMP_VELOCITY = 7.9;
const GRAVITY = -21.2;
const PLAYER_RADIUS = 0.48;
const COYOTE_MAX = 0.13;
const JUMP_BUFFER_MAX = 0.13;

const SECRET_MELODY = ['Do', 'Mi', 'Sol', 'La'];

/**
 * CharacterController: Original customizable 3D adventurer avatar with unlockable hats,
 * Eco-Patinete hoverboard gliding mode (V), joyful wave emote (F), elevated platform landings,
 * kinetic bounce-pad launches, and live Plaza Sonora secret melody stone detection.
 */
export const CharacterController: React.FC<CharacterControllerProps> = ({
  runtimeRef,
  contactShadowTex,
  avatar,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const rig = useHeroRig();
  const { bodyRef, headRef, leftLegRef, rightLegRef, leftArmRef, rightArmRef, kneeL, kneeR, elbowL, elbowR, scarfEnd, gaze, shoulders, compass, pack, hairTuft, smile, feet } = rig;
  const shadowRef = useRef<THREE.Mesh>(null);
  const dustRef = useRef<THREE.Group>(null);
  const hoverboardRef = useRef<THREE.Group>(null);
  const hoverRingRef = useRef<THREE.Mesh>(null);
  const hoverTrailRef = useRef<THREE.Group>(null);
  const doubleJumpRingRef = useRef<THREE.Mesh>(null);
  const landingRingRef = useRef<THREE.Mesh>(null);

  const coyoteTimer = useRef(0);
  const jumpBuffer = useRef(0);
  const airJumpsLeft = useRef(1);
  const doubleJumpRingTimer = useRef(0);
  const airSpinTimer = useRef(0);
  const landingRingTimer = useRef(0);
  const turnBank = useRef(0);
  const stridePhase = useRef(0);
  const motion=useRef(0),jog=useRef(0),brake=useRef(0),lastSpeed=useRef(0);
  const landingSquash = useRef(0);
  const wasGrounded = useRef(true);
  const lastStoneId = useRef<string | null>(null);
  const bounceCooldown = useRef(0);
  const trailPts = useRef(
    Array.from({ length: HOVER_TRAIL_COUNT }, () => ({ x: 0, y: 0, z: 0, age: 1 }))
  );
  const trailHead = useRef(0);
  const trailSampleTimer = useRef(0);
  const trailLastPos = useRef(new THREE.Vector3());
  const trailGeo = useMemo(() => new THREE.SphereGeometry(1, 8, 8), []);
  useEffect(() => () => trailGeo.dispose(), [trailGeo]);

  const mats = useHeroMats(avatar);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const rt = runtimeRef.current;

    if(rootRef.current) rootRef.current.visible=!rt.closeUp;
    if (bounceCooldown.current > 0) {
      bounceCooldown.current = Math.max(0, bounceCooldown.current - dt);
    }
    if (rt.emoteTimer > 0) {
      rt.emoteTimer = Math.max(0, rt.emoteTimer - dt);
    }
    if (rt.interactAnimTimer > 0) {
      rt.interactAnimTimer = Math.max(0, rt.interactAnimTimer - dt);
    }

    // Automatically stow hoverboard only inside Nire Etxea (allowed in all open-air portal worlds!)
    if ((rt.scene === 'etxea' || stage.on) && rt.hoverboardActive) {
      rt.hoverboardActive = false;
    }

    if (rt.teleportQueue) {
      const tp = rt.teleportQueue;
      rt.playerPos.set(tp.x, tp.y, tp.z);
      rt.playerVel.set(0, 0, 0);
      if (typeof tp.yaw === 'number') {
        rt.playerYaw = tp.yaw;
        rt.cameraYaw = tp.yaw - Math.PI;
      }
      rt.cameraSnapRequested = true;
      rt.isGrounded = true;
      rt.teleportQueue = null;
    }

    const input = rt.input;
    const ridingBoard = rt.hoverboardActive && rt.scene !== 'etxea';
    const ride = vehicleById(rt.scene === 'exterior' ? rt.vehicle : 'patinete');
    const seated = ridingBoard && ride.id !== 'patinete';
    // The small worlds are 40 m across, so vehicles hold back there.
    const pace3 = rt.scene === 'exterior' ? (onTrail(rt.playerPos.x, rt.playerPos.z) ? 1.18 : 1) : 0.8;

    let moveX = 0;
    let moveZ = 0;
    if (!rt.controlsLocked) {
      if (input.forward) moveZ += 1;
      if (input.backward) moveZ -= 1;
      if (input.right) moveX += 1;
      if (input.left) moveX -= 1;
      if (Math.abs(input.joystickX) > 0.08 || Math.abs(input.joystickY) > 0.08) {
        moveX += input.joystickX;
        moveZ += input.joystickY;
      }
    }

    const inputMag = Math.min(1, Math.hypot(moveX, moveZ));
    const wantsRun = !rt.controlsLocked && input.sprint && inputMag > 0.2;
    const baseSpeed = ridingBoard
      ? wantsRun
        ? ride.boost * pace3
        : ride.cruise * pace3
      : wantsRun
        ? RUN_SPEED
        : WALK_SPEED;
    const targetSpeed = inputMag > 0.05 ? baseSpeed * inputMag : 0;

    _camForward.set(-Math.sin(rt.cameraYaw), 0, -Math.cos(rt.cameraYaw));
    _camRight.set(Math.cos(rt.cameraYaw), 0, -Math.sin(rt.cameraYaw));
    _moveDir.set(0, 0, 0);
    if (inputMag > 0.05) {
      _moveDir
        .addScaledVector(_camForward, moveZ)
        .addScaledVector(_camRight, moveX)
        .normalize();
    }

    const isStopping = inputMag <= 0.05;
    const accel = ridingBoard
      ? isStopping
        ? 5.2
        : 5.6
      : rt.isGrounded
        ? isStopping
          ? 18.0
          : 15.5
        : 9.8;
    rt.playerVel.x = THREE.MathUtils.damp(rt.playerVel.x, _moveDir.x * targetSpeed, accel, dt);
    rt.playerVel.z = THREE.MathUtils.damp(rt.playerVel.z, _moveDir.z * targetSpeed, accel, dt);

    const horizontalSpeed = Math.hypot(rt.playerVel.x, rt.playerVel.z);
    rt.isMoving = horizontalSpeed > 0.35;
    rt.isRunning = (wantsRun || ridingBoard) && horizontalSpeed > WALK_SPEED + 0.8;

    if (!rt.controlsLocked && input.jumpPressed) {
      jumpBuffer.current = JUMP_BUFFER_MAX;
      input.jumpPressed = false;
    } else {
      jumpBuffer.current = Math.max(0, jumpBuffer.current - dt);
    }

    if (rt.isGrounded) {
      coyoteTimer.current = COYOTE_MAX;
      airJumpsLeft.current = 1;
    } else {
      coyoteTimer.current = Math.max(0, coyoteTimer.current - dt);
    }

    if (jumpBuffer.current > 0 && coyoteTimer.current > 0) {
      rt.playerVel.y = ridingBoard ? ride.jump : JUMP_VELOCITY;
      rt.isGrounded = false;
      rt.hasMovedOrJumped = true;
      coyoteTimer.current = 0;
      jumpBuffer.current = 0;
      AudioManager.playJump();
    } else if (jumpBuffer.current > 0 && !rt.isGrounded && airJumpsLeft.current > 0) {
      // Mid-air Double Jump (Salto Doble)
      rt.playerVel.y = (ridingBoard ? ride.jump : JUMP_VELOCITY) * 0.94;
      rt.hasMovedOrJumped = true;
      airJumpsLeft.current -= 1;
      jumpBuffer.current = 0;
      doubleJumpRingTimer.current = 0.42;
      airSpinTimer.current = 0.38;
      rt.fxQueue.push({
        x: rt.playerPos.x,
        y: rt.playerPos.y + 0.25,
        z: rt.playerPos.z,
        color: '#38bdf8',
        kind: 'jump',
      });
      AudioManager.playDoubleJump();
    }

    // Apply thermal wind updraft impulse from 3D biome toys (e.g., Natura Wind Spirals)
    if (rt.updraftBoostVel > 0) {
      rt.playerVel.y = Math.max(rt.playerVel.y, rt.updraftBoostVel);
      rt.updraftBoostVel = 0;
      rt.isGrounded = false;
      airJumpsLeft.current = 1;
    }

    rt.playerVel.y += GRAVITY * dt;

    const nextX = rt.playerPos.x + rt.playerVel.x * dt;
    const nextZ = rt.playerPos.z + rt.playerVel.z * dt;
    const resolved = CollisionSystem.resolveHorizontal(
      nextX,
      nextZ,
      rt.playerPos.y,
      PLAYER_RADIUS,
      rt.scene
    );
    const distance=Math.hypot(resolved.x-rt.playerPos.x,resolved.z-rt.playerPos.z);
    const speed=dt>0?Math.min(horizontalSpeed,distance/dt):0;
    rt.isMoving=speed>.3;
    if (rt.isMoving) rt.hasMovedOrJumped = true;
    rt.isRunning=rt.isRunning&&speed>WALK_SPEED+.4;
    rt.playerPos.x = resolved.x;
    rt.playerPos.z = resolved.z;

    const groundY = groundHeightAt(rt.playerPos.x, rt.playerPos.z, rt.scene, rt.playerPos.y);
    rt.playerPos.y += rt.playerVel.y * dt;

    if (rt.playerPos.y <= groundY + 0.03 && rt.playerVel.y <= 0) {
      if (!wasGrounded.current && rt.playerVel.y < -3.6) {
        landingSquash.current = 1.0;
        landingRingTimer.current = 0.34;
        const surf = getFootstepSurface(rt.scene, rt.playerPos.x, rt.playerPos.z);
        const surfColor = surf === 'grass' ? '#4ade80' : surf === 'wood' ? '#f59e0b' : '#f1ece1';
        rt.fxQueue.push({
          x: rt.playerPos.x,
          y: groundY + 0.14,
          z: rt.playerPos.z,
          color: surfColor,
          kind: 'jump',
        });
        if (!ridingBoard) {
          AudioManager.playFootstep(true, surf);
        }
      }
      rt.playerPos.y = groundY;
      rt.playerVel.y = 0;
      rt.isGrounded = true;
      airJumpsLeft.current = 1;
    } else if (rt.isGrounded && Math.abs(rt.playerPos.y - groundY) < 0.38 && rt.playerVel.y <= 0) {
      rt.playerPos.y = groundY;
      rt.playerVel.y = 0;
    } else {
      rt.isGrounded = false;
    }
    wasGrounded.current = rt.isGrounded;

    // Exterior interactive physics toys: Bounce Pads & Musical Stepping Stones!
    if (rt.scene === 'exterior') {
      if (bounceCooldown.current <= 0) {
        for (let i = 0; i < BOUNCE_PADS.length; i++) {
          const pad = BOUNCE_PADS[i];
          const dx = rt.playerPos.x - pad.x;
          const dz = rt.playerPos.z - pad.z;
          const dy = Math.abs(rt.playerPos.y - pad.y);
          if (dx * dx + dz * dz <= pad.radius * pad.radius && dy < 0.95) {
            rt.playerVel.y = pad.boostVelocity;
            rt.isGrounded = false;
            airJumpsLeft.current = 1;
            rt.lastBouncePadId = pad.id;
            rt.bounceRecoilTimer = 0.35;
            rt.kimuCelebrateTimer = 0.7;
            bounceCooldown.current = 0.32;
            rt.fxQueue.push({
              x: pad.x,
              y: pad.y + 0.35,
              z: pad.z,
              color: '#f472b6',
              kind: 'bounce',
            });
            AudioManager.playBouncePad();
            break;
          }
        }
      }

      let standingStone: string | null = null;
      if (rt.isGrounded) {
        for (let i = 0; i < MUSICAL_STONES.length; i++) {
          const s = MUSICAL_STONES[i];
          const dx = rt.playerPos.x - s.x;
          const dz = rt.playerPos.z - s.z;
          if (dx * dx + dz * dz <= s.radius * s.radius) {
            standingStone = s.id;
            if (lastStoneId.current !== s.id) {
              AudioManager.playPianoNote(s.freq, 0.78, 0.38, 'txalaparta');
              rt.activeMusicalStoneId = s.id;
              rt.musicalStoneFlashTimer = 0.45;
              // Track secret melody sequence: Do -> Mi -> Sol -> La
              const nextHist = [...rt.musicalNoteHistory, s.noteLabel].slice(-4);
              rt.musicalNoteHistory = nextHist;
              if (
                nextHist.length === 4 &&
                SECRET_MELODY.every((note, idx) => nextHist[idx] === note)
              ) {
                rt.melodySolvedTrigger = true;
                rt.musicalNoteHistory = [];
              }
            }
            break;
          }
        }
      }
      lastStoneId.current = standingStone;
    }

    if (stage.on && rt.playerPos.y < stageY - 9) {
      stage.falls++;
      rt.teleportQueue = { x: stage.spawn[0], y: stageY, z: stage.spawn[1], yaw: Math.PI };
    }
    if (rt.playerPos.y < -8) {
      rt.playerPos.set(0, 0.2, rt.scene === 'exterior' ? 9.2 : 5.5);
      rt.playerVel.set(0, 0, 0);
      rt.isGrounded = true;
    }

    let rawTurnRate = 0;
    if (inputMag > 0.08 && _moveDir.lengthSq() > 0.01) {
      const targetYaw = Math.atan2(_moveDir.x, _moveDir.z);
      let deltaYaw = (targetYaw - rt.playerYaw) % (Math.PI * 2);
      if (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
      if (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
      const yawStep = deltaYaw * (1 - Math.exp(-13.5 * dt));
      rt.playerYaw += yawStep;
      rawTurnRate = THREE.MathUtils.clamp(deltaYaw, -1.2, 1.2) * Math.min(1, horizontalSpeed / WALK_SPEED);
    }
    turnBank.current = THREE.MathUtils.damp(turnBank.current, rawTurnRate, 9.5, dt);
    rt.steer = turnBank.current;

    if (doubleJumpRingTimer.current > 0) {
      doubleJumpRingTimer.current = Math.max(0, doubleJumpRingTimer.current - dt);
    }
    if (airSpinTimer.current > 0) {
      airSpinTimer.current = Math.max(0, airSpinTimer.current - dt);
    }
    if (landingRingTimer.current > 0) {
      landingRingTimer.current = Math.max(0, landingRingTimer.current - dt);
    }



    if (rootRef.current) {
      rootRef.current.position.copy(rt.playerPos);
      rootRef.current.rotation.y = rt.playerYaw;
    }

    // Advance the gait by resolved travel. Pushing against a wall no longer causes running in place.
    const walking=rt.isGrounded && rt.isMoving && !ridingBoard;
    const speedRatio = Math.min(1.4, speed / WALK_SPEED);
    motion.current=THREE.MathUtils.damp(motion.current,walking?Math.min(1,speedRatio*1.65):0,14,dt);
    jog.current=THREE.MathUtils.damp(jog.current,rt.isRunning?1:0,10,dt);
    brake.current=THREE.MathUtils.damp(brake.current,rt.isGrounded?THREE.MathUtils.clamp((lastSpeed.current-speed)/Math.max(.001,dt)*.014,-1,1):0,9,dt);
    lastSpeed.current=speed;
    if(walking){
      const before=stridePhase.current;
      stridePhase.current+=Math.min(.6,distance)*Math.PI/(1.59+.47*jog.current);
      if(Math.floor((before+1.23)/Math.PI)!==Math.floor((stridePhase.current+1.23)/Math.PI)){
        AudioManager.playFootstep(rt.isRunning, getFootstepSurface(rt.scene, rt.playerPos.x, rt.playerPos.z));
      }
    }

    if (seated) stridePhase.current += speed * dt * 0.8;
    landingSquash.current = THREE.MathUtils.damp(landingSquash.current, 0, 12, dt);
    for (const [leg, s] of [[leftLegRef.current, -1], [rightLegRef.current, 1]] as const)
      if (leg) leg.rotation.z = THREE.MathUtils.damp(leg.rotation.z, seated && ride.id === 'pottoka' ? s * 0.62 : 0, 12, dt);

    const swingAmp = ridingBoard
      ? 0
      : rt.isGrounded
        ? (.57+.305*jog.current)*motion.current
        : 0.35;
    const legSwing = Math.sin(stridePhase.current) * swingAmp;
    const armSwing = -legSwing * .82;
    const step = Math.cos(stridePhase.current);
    const pace = motion.current;
    const air = !rt.isGrounded;
    const moving = rt.isMoving && !ridingBoard && !air;
    const kneeFold = (side: number) => seated ? (ride.id === 'pottoka' ? 0.95 : ride.id === 'kotxe' ? 0.5 : 1.05 + side * Math.sin(stridePhase.current) * 0.4) : ridingBoard ? .45 : air ? (side > 0 ? 1.13 : .55) :
      .07 + landingSquash.current * .64 + (moving ? Math.max(0, -side * step) * pace * (rt.isRunning ? 1.06 : .72) : 0);
    if(kneeL.current&&kneeR.current){
      kneeL.current.rotation.x=THREE.MathUtils.damp(kneeL.current.rotation.x,kneeFold(1),25,dt);
      kneeR.current.rotation.x=THREE.MathUtils.damp(kneeR.current.rotation.x,kneeFold(-1),25,dt);
    }
    for(let i=0;i<2;i++){
      const shoe=feet.current[i];
      if(!shoe)continue;
      const side=i?-1:1;
      const lift=Math.max(0,-side*step);
      const flex=air?.36:ridingBoard?-.11:pace*(-side*legSwing*.62+lift*(.22+.16*jog.current))-.15*landingSquash.current;
      shoe.rotation.x=THREE.MathUtils.damp(shoe.rotation.x,flex,23,dt);
    }
    if(pack.current){
      pack.current.rotation.z=.049*legSwing-.11*turnBank.current;
      pack.current.position.y=1.012+Math.abs(step)*pace*.026-landingSquash.current*.04;
    }
    if(compass.current)compass.current.rotation.z=.38-rt.playerYaw;
    if(hairTuft.current)hairTuft.current.rotation.x=.066*Math.sin(2*t)+.145*pace*step+.19*landingSquash.current;
    if(smile.current)smile.current.scale.y=THREE.MathUtils.damp(smile.current.scale.y,rt.emoteTimer>0||rt.pose?1.42:air?.72:1,12,dt);
    const elbow = rt.isRunning ? -1.05 : moving ? -.54 : -.24;
    if(elbowL.current&&elbowR.current){
      elbowL.current.rotation.x=THREE.MathUtils.damp(elbowL.current.rotation.x,elbow,16,dt);
      elbowR.current.rotation.x=THREE.MathUtils.damp(elbowR.current.rotation.x,rt.emoteTimer>0||rt.pose?-.45:elbow,16,dt);
    }
    if(shoulders.current){
      shoulders.current.rotation.y=THREE.MathUtils.damp(shoulders.current.rotation.y,-legSwing*.23,18,dt);
      shoulders.current.position.y=.008*Math.sin(t*2.7);
    }
    if(gaze.current){
      gaze.current.scale.y=.08+.92*THREE.MathUtils.smoothstep(Math.abs(Math.sin(t*.93+.36+.14*Math.sin(t))),.014,.102);
      gaze.current.position.x=THREE.MathUtils.damp(gaze.current.position.x,turnBank.current*.011+(rt.isMoving?0:.006*Math.sin(t*1.78)),13,dt)
    }
    if(scarfEnd.current){
       scarfEnd.current.rotation.x=THREE.MathUtils.damp(scarfEnd.current.rotation.x,.52+pace*.82+.13*Math.sin(t*(rt.isMoving?12:3)),12,dt);
       scarfEnd.current.rotation.z=-.61+Math.sin(t*4)*.13-turnBank.current*.39;
    }

    if (leftLegRef.current && rightLegRef.current) {
      if (seated) {
        const push = ride.id === 'bici' ? Math.sin(stridePhase.current) * 0.42 : 0;
        const lift = ride.id === 'kotxe' ? -1.45 : ride.id === 'pottoka' ? -0.7 : -0.85;
        leftLegRef.current.rotation.x = THREE.MathUtils.damp(leftLegRef.current.rotation.x, lift + push, 14, dt);
        rightLegRef.current.rotation.x = THREE.MathUtils.damp(rightLegRef.current.rotation.x, lift - push, 14, dt);
      } else if (ridingBoard) {
        // Athletic board-riding stance
        leftLegRef.current.rotation.x = THREE.MathUtils.damp(leftLegRef.current.rotation.x, -0.22, 12, dt);
        rightLegRef.current.rotation.x = THREE.MathUtils.damp(rightLegRef.current.rotation.x, 0.24, 12, dt);
      } else if (!rt.isGrounded) {
        leftLegRef.current.rotation.x = THREE.MathUtils.damp(leftLegRef.current.rotation.x, -.92, 10, dt);
        rightLegRef.current.rotation.x = THREE.MathUtils.damp(rightLegRef.current.rotation.x, .06, 10, dt);
      } else {
        leftLegRef.current.rotation.x = THREE.MathUtils.damp(leftLegRef.current.rotation.x, legSwing - kneeFold(1)*.52, 23, dt);
        rightLegRef.current.rotation.x = THREE.MathUtils.damp(rightLegRef.current.rotation.x, -legSwing - kneeFold(-1)*.52, 23, dt);
      }
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (rt.interactAnimTimer > 0) {
        // Tactile physical reach-forward animation when opening chests or activating objects
        const reachWave = Math.sin((rt.interactAnimTimer / 0.65) * Math.PI);
        rightArmRef.current.rotation.x = THREE.MathUtils.damp(
          rightArmRef.current.rotation.x,
          -1.45 * reachWave - 0.25,
          18,
          dt
        );
        rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, -0.18, 14, dt);
        leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, -0.35 * reachWave, 14, dt);
        leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, 0.14, 14, dt);
      } else if (rt.emoteTimer > 0 || rt.pose) {
        // Joyful wave salute emote!
        rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, -.4, 14, dt);
        rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, 2.52 + Math.sin(t*8)*.25, 16, dt);
        leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, -0.2, 12, dt);
        leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, 0.12, 12, dt);
      } else if (seated) {
        // Hands on the bars, the reins or the wheel
        for (const [arm, s] of [[leftArmRef.current, -1], [rightArmRef.current, 1]] as const) {
          arm.rotation.x = THREE.MathUtils.damp(arm.rotation.x, -0.92 + turnBank.current * s * 0.2, 12, dt);
          arm.rotation.z = THREE.MathUtils.damp(arm.rotation.z, 0, 12, dt);
        }
      } else if (ridingBoard) {
        // Balance surfer arms out slightly
        leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, -0.25, 10, dt);
        rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, 0.22, 10, dt);
        leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, -.78, 10, dt);
        rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, .78, 10, dt);
      } else if (!rt.isGrounded) {
        const lift = rt.playerVel.y > 4 ? -1.45 : -0.6;
        leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, lift, 10, dt);
        rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, lift, 10, dt);
        leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, air ? -1.14 : -.11, 12, dt);
        rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, air ? 1.14 : .11, 12, dt);
      } else {
        leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, armSwing, 16, dt);
        rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, -armSwing, 16, dt);
        leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, air ? -1.14 : -.11, 12, dt);
        rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, air ? 1.14 : .11, 12, dt);
      }
    }

    if (bodyRef.current) {
      const canter = ride.id === 'pottoka' ? Math.abs(Math.sin(stridePhase.current * 1.19)) * 0.13 * Math.min(1, speed / 6) : 0;
      const hoverLift = seated ? (ride.seat + canter) / (avatar.height ?? 1) + ((1 / (avatar.height ?? 1)) - 1) * 0.72 : ridingBoard ? 0.34 + Math.sin(t * 5.2) * 0.05 : 0;
      const bob = ridingBoard
        ? 0
        : rt.isGrounded && rt.isMoving
          ? Math.abs(step) * (rt.isRunning ? .065 : .032) - .036
          : Math.sin(t*2.35) * 0.009;
      bodyRef.current.position.y = hoverLift + bob - landingSquash.current * 0.09;
      bodyRef.current.position.x=THREE.MathUtils.damp(bodyRef.current.position.x,step*pace*.042-turnBank.current*.039,13,dt);

      const lean = ridingBoard
        ? rt.isMoving
          ? 0.24
          : 0.05
        : rt.isGrounded && rt.isMoving
          ? rt.isRunning
            ? 0.19
            : 0.07
          : 0;
      const spinForward = airSpinTimer.current > 0 ? Math.sin((airSpinTimer.current / 0.38) * Math.PI) * 0.42 : 0;
      bodyRef.current.rotation.x = THREE.MathUtils.damp(bodyRef.current.rotation.x, lean + spinForward - brake.current*.092, 11, dt);
      bodyRef.current.rotation.z = THREE.MathUtils.damp(
        bodyRef.current.rotation.z,
        -turnBank.current * (ridingBoard ? 0.34 : 0.18),
        10,
        dt
      );
      bodyRef.current.rotation.y =
        airSpinTimer.current > 0 ? (1 - airSpinTimer.current / 0.38) * Math.PI * 2 : 0;

      const squashY = 1 - landingSquash.current * 0.12;
      const squashXZ = 1 + landingSquash.current * 0.08;
      bodyRef.current.scale.set(squashXZ, squashY, squashXZ);
    }

    if (hoverboardRef.current) {
      hoverboardRef.current.visible = ridingBoard && !seated;
      if (ridingBoard) {
        hoverboardRef.current.position.y = 0.24 + Math.sin(t * 5.2) * 0.05;
        hoverboardRef.current.rotation.x = THREE.MathUtils.damp(
          hoverboardRef.current.rotation.x,
          rt.isMoving ? 0.14 : 0,
          10,
          dt
        );
        hoverboardRef.current.rotation.z = THREE.MathUtils.damp(
          hoverboardRef.current.rotation.z,
          -turnBank.current * 0.42,
          10,
          dt
        );
      }
    }
    if (hoverRingRef.current && ridingBoard) {
      hoverRingRef.current.rotation.z += dt * (rt.isRunning ? 7.5 : 4.5);
    }

    if (hoverTrailRef.current) {
      const pts = trailPts.current;
      const distSq = trailLastPos.current.distanceToSquared(rt.playerPos);
      if (distSq > 25 || rt.closeUp) {
        for (let i = 0; i < HOVER_TRAIL_COUNT; i++) pts[i].age = 1;
      }
      trailLastPos.current.copy(rt.playerPos);

      const emitting = ridingBoard && !seated && !rt.closeUp && horizontalSpeed > 1.8;
      if (emitting) {
        trailSampleTimer.current += dt;
        if (trailSampleTimer.current >= 0.042) {
          trailSampleTimer.current = 0;
          const pt = pts[trailHead.current];
          const sinY = Math.sin(rt.playerYaw);
          const cosY = Math.cos(rt.playerYaw);
          pt.x = rt.playerPos.x - sinY * 0.72;
          pt.y = rt.playerPos.y + 0.24 + Math.sin(t * 5.2) * 0.04;
          pt.z = rt.playerPos.z - cosY * 0.72;
          pt.age = 0;
          trailHead.current = (trailHead.current + 1) % HOVER_TRAIL_COUNT;
        }
      } else {
        trailSampleTimer.current = 0.042;
      }

      const speedNorm = Math.min(1.4, horizontalSpeed / HOVER_CRUISE_SPEED);
      const decay = emitting ? 2.1 : 3.2;
      let anyVisible = false;
      const children = hoverTrailRef.current.children;
      for (let i = 0; i < children.length && i < HOVER_TRAIL_COUNT; i++) {
        const pt = pts[i];
        const orb = children[i];
        if (pt.age < 1) {
          pt.age = Math.min(1, pt.age + dt * decay);
        }
        if (pt.age < 0.99 && !rt.closeUp) {
          anyVisible = true;
          orb.visible = true;
          orb.position.set(pt.x, pt.y + pt.age * 0.1, pt.z);
          const s = (1 - pt.age) * (0.14 + speedNorm * 0.055);
          orb.scale.setScalar(Math.max(0.008, s));
        } else {
          orb.visible = false;
        }
      }
      hoverTrailRef.current.visible = anyVisible;
    }

    if (doubleJumpRingRef.current) {
      const active = doubleJumpRingTimer.current > 0;
      doubleJumpRingRef.current.visible = active;
      if (active) {
        const progress = 1 - doubleJumpRingTimer.current / 0.42;
        const scale = 0.55 + progress * 1.45;
        doubleJumpRingRef.current.scale.set(scale, scale, 1);
        doubleJumpRingRef.current.position.y = 0.15 - progress * 0.35;
        mats.airJumpRing.opacity = (1 - progress) * 0.85;
      }
    }

    if (landingRingRef.current) {
      const active = landingRingTimer.current > 0;
      landingRingRef.current.visible = active;
      if (active) {
        const progress = 1 - landingRingTimer.current / 0.34;
        const scale = 0.5 + progress * 1.25;
        landingRingRef.current.scale.set(scale, scale, 1);
        mats.landingRing.opacity = (1 - progress) * 0.52;
      }
    }

    if (headRef.current) {
      headRef.current.rotation.z = THREE.MathUtils.damp(headRef.current.rotation.z,rt.pose ? -.09 : .028*Math.sin(t*1.35)-turnBank.current*.12,9,dt);
      headRef.current.rotation.x = THREE.MathUtils.damp(headRef.current.rotation.x,rt.isMoving?-.085+.03*Math.abs(step):.027*Math.sin(t*2.3),9,dt);
      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        Math.sin(stridePhase.current * 0.5) * 0.04 + turnBank.current * 0.42,
        10,
        dt
      );
    }

    if (dustRef.current) {
      const showDust = rt.isGrounded && rt.isRunning && !ridingBoard;
      dustRef.current.visible = showDust;
      if (showDust) {
        dustRef.current.children.forEach((puff, idx) => {
          const cycle = (t * 4.8 + idx * 0.33) % 1;
          puff.position.set(
            (idx - 1) * 0.16,
            0.08 + cycle * 0.26,
            -0.4 - cycle * 0.85
          );
          const s = (1 - cycle) * 0.16;
          puff.scale.set(s, s, s);
        });
      }
    }

    if (shadowRef.current) {
      const heightAboveGround = Math.max(0, rt.playerPos.y - groundY) + (ridingBoard ? 0.32 : 0);
      shadowRef.current.position.y = -Math.max(0, rt.playerPos.y - groundY) + (rt.scene==='exterior'?.102:.122);
      const shadowScale = Math.max(0.4, 1 - heightAboveGround * 0.16);
      shadowRef.current.scale.set(shadowScale, shadowScale, 1);
    }
  });

  return (
    <>
    <group ref={rootRef} name="player-adventurer">
      {/* Grounded radial contact shadow */}
      <mesh ref={shadowRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} renderOrder={2}>
        <planeGeometry args={[1.35, 1.35]} />
        <meshBasicMaterial map={contactShadowTex} transparent depthWrite={false} opacity={0.7} />
      </mesh>

      <VehicleModels rt={runtimeRef} color={avatar.jacketColor} trim={avatar.scarfColor} />
      {/* Eco-Patinete Volador (3D Hoverboard from Zientzia Gunea) */}
      <group ref={hoverboardRef} visible={false} name="eco-patinete-hoverboard">
        <mesh material={mats.boardDeck} castShadow>
          <boxGeometry args={[0.56, 0.09, 1.38]} />
        </mesh>
        <mesh position={[0, 0.04, 0.55]} material={mats.brass}>
          <boxGeometry args={[0.42, 0.05, 0.22]} />
        </mesh>
        <mesh position={[0, -0.04, 0]} material={mats.boardGlow}>
          <boxGeometry args={[0.46, 0.05, 1.18]} />
        </mesh>
        <mesh ref={hoverRingRef} position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.boardGlow}>
          <torusGeometry args={[0.38, 0.045, 8, 22]} />
        </mesh>
      </group>

      {/* Double-jump mid-air energy shockwave ring */}
      <mesh
        ref={doubleJumpRingRef}
        visible={false}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.15, 0]}
        material={mats.airJumpRing}
      >
        <ringGeometry args={[0.35, 0.58, 24]} />
      </mesh>

      {/* Soft landing dust ring */}
      <mesh
        ref={landingRingRef}
        visible={false}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.05, 0]}
        material={mats.landingRing}
      >
        <ringGeometry args={[0.3, 0.54, 20]} />
      </mesh>

      {/* Sprint dust puffs */}
      <group ref={dustRef} visible={false}>
        {[0, 1, 2].map((idx) => (
          <mesh key={idx} material={mats.dust}>
            <dodecahedronGeometry args={[1, 0]} />
          </mesh>
        ))}
      </group>

      <group scale={avatar.height ?? 1}>
        <HeroBody avatar={avatar} mats={mats} rig={rig} />
      </group>
    </group>

    {/* World-space Eco-Patinete glowing energy ribbon trail */}
    <group ref={hoverTrailRef} visible={false} name="hoverboard-world-trail">
      {Array.from({ length: HOVER_TRAIL_COUNT }, (_, idx) => (
        <mesh key={idx} geometry={trailGeo} material={mats.boardGlow} visible={false} />
      ))}
    </group>
    </>
  );
};

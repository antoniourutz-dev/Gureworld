import React, { useEffect, useMemo, useRef, useState } from 'react';
import { gestureOf } from '../gestures/gestures';
import { Label } from '../grand/Kit';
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
import { animate, type Act, type Motion, type Spot } from '../figure/rig';
import { HeroBody, useHeroMats, useHeroRig } from './HeroBody';
import { HOVERBOARD_SKINS } from '../systems/InventorySystem';
import { vehicleById } from '../systems/vehicles';
import { forRider, seatOf } from './rides';
import { onTrail } from './villagePlan';
import { Flyers } from './Flyers';
import { aboard, around, girth, tend } from './heli';
import { type DragonTone } from '../figure/Dragon';
import { StepTrail } from './StepTrail';
import { VehicleModels } from './VehicleModels';
import { airSpeed, chuteAt, chuteFall, climbRate } from '../sky/flight';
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

/** Little things a body does while it waits. */
const fidgets: Act[] = ['look', 'stretch', 'hips', 'think'];
/** A pose given in metres, for a body of any height. */
const fit = (p: Partial<Motion>, tall: number): Partial<Motion> => {
  const s = (q?: Spot): Spot | undefined => q && [q[0] / tall, q[1] / tall, q[2] / tall];
  return { ...p, ...(p.hands ? { hands: { L: s(p.hands.L), R: s(p.hands.R) } } : {}), ...(p.sit === undefined ? {} : { sit: p.sit / tall }) };
};
interface CharacterControllerProps {
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  contactShadowTex: THREE.CanvasTexture;
  avatar: AvatarCustomization;
  dragonTone: DragonTone;
}

const _moveDir = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _guide = new THREE.Vector3();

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
  dragonTone,
}) => {
  const hasTrail = !!avatar.trail && avatar.trail !== 'none';
  const rootRef = useRef<THREE.Group>(null);
  const rig = useHeroRig();
  const liftRef = useRef<THREE.Group>(null);
  const idleFor = useRef(0);
  /** What the hero is saying. */
  const [words, setWords] = useState('');
  const leanRef = useRef({ x: 0, z: 0 });
  const shadowRef = useRef<THREE.Mesh>(null);
  const dustRef = useRef<THREE.Group>(null);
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
  const brake = useRef(0),
    lastSpeed = useRef(0);
  const landingSquash = useRef(0);
  const stuck = useRef(0);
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
  const skin = HOVERBOARD_SKINS.find((q) => q.id === (avatar.hoverboardSkin ?? 'cyan')) ?? HOVERBOARD_SKINS[0],
    board: [string, string] = [skin.primaryColor, skin.glowColor];

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const rt = runtimeRef.current;

    if(rootRef.current) rootRef.current.visible=!rt.closeUp;
    if (bounceCooldown.current > 0) {
      bounceCooldown.current = Math.max(0, bounceCooldown.current - dt);
    }
    if (rt.gesture) {
      rt.gesture.age += dt;
      rt.gesture.left -= dt;
      if (rt.gesture.left < -4) rt.gesture = null;
      // Walking away ends a dance.
      else if (rt.gesture.age > 0.5 && rt.isMoving) rt.gesture.left = Math.min(0, rt.gesture.left);
    }
    const word = rt.gesture && rt.gesture.age < 2.6 ? gestureOf(rt.gesture.id).say[rt.gesture.tongue] : '';
    if (word !== words) setWords(word);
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
      // Whoever travels away leaves the helicopter where it was.
      if (aboard(rt)) {
        rt.vehicle = rt.own;
        tend(rt, 0);
      }
      if (rt.perch?.free) rt.perch = null;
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
    const flyer = ridingBoard && ride.climb ? { cruise: ride.cruise, boost: ride.boost, climb: ride.climb } : null;
    const below = groundHeightAt(rt.playerPos.x, rt.playerPos.z, rt.scene, rt.playerPos.y);
    const over = Math.max(0, rt.playerPos.y - below);
    if (!flyer) rt.flying = false;
    const ask = { lift: rt.controlsLocked ? 0 : (input.up ? 1 : 0) - (input.down ? 1 : 0), fast: input.sprint, over, y: rt.playerPos.y };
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

    let inputMag = Math.min(1, Math.hypot(moveX, moveZ));
    if (rt.auto && (inputMag > 0.2 || rt.scene !== 'exterior' || stage.on)) rt.auto = null;
    const guided = rt.controlsLocked ? null : rt.auto?.[0];
    if (guided) {
      const gx = guided[0] - rt.playerPos.x,
        gz = guided[1] - rt.playerPos.z,
        gap = Math.hypot(gx, gz);
      // Blocked by something: better to stop than to push against it.
      stuck.current = Math.hypot(rt.playerVel.x, rt.playerVel.z) > 1 && rt.isMoving ? 0 : stuck.current + dt;
      if (gap < (rt.auto!.length > 1 ? 1.6 : 1)) {
        rt.auto = rt.auto!.length > 1 ? rt.auto!.slice(1) : null;
        stuck.current = 0;
      } else if (stuck.current > 1.6) {
        rt.auto = null;
        stuck.current = 0;
      } else {
        inputMag = 1;
        _guide.set(gx / gap, 0, gz / gap);
        const want = Math.atan2(-gx, -gz);
        rt.cameraYaw += Math.atan2(Math.sin(want - rt.cameraYaw), Math.cos(want - rt.cameraYaw)) * Math.min(1, dt * 1.9);
      }
    }
    const led = !!guided && !!rt.auto;
    const wantsRun = !rt.controlsLocked && inputMag > 0.2 && (input.sprint || led);
    const rotorcraft = !!flyer && ride.id === 'helikoptero';
    // Skids stay planted. Near the pad ease forward slowly so a pilot can pinpoint a landing.
    const baseSpeed = rotorcraft && rt.isGrounded ? 0 : flyer
      ? airSpeed(flyer, ask) * (rotorcraft ? Math.min(1, 0.23 + over * 0.18) : 1)
      : ridingBoard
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
    if (led) _moveDir.copy(_guide);
    else if (inputMag > 0.05) {
      _moveDir
        .addScaledVector(_camForward, moveZ)
        .addScaledVector(_camRight, moveX)
        .normalize();
    }

    const isStopping = inputMag <= 0.05;
    const accel = rotorcraft ? (isStopping ? 7 : 3.6) : ridingBoard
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

    if (flyer) {
      // Space climbs, Q dives, and letting go keeps the height.
      if (rt.isGrounded && ask.lift > 0 && (!rotorcraft || rt.heli.rpm > 0.8)) {
        rt.isGrounded = false;
        rt.hasMovedOrJumped = true;
        AudioManager.playJump();
      }
      jumpBuffer.current = 0;
    } else if (jumpBuffer.current > 0 && coyoteTimer.current > 0) {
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

    if (flyer && !rt.isGrounded) rt.playerVel.y = THREE.MathUtils.damp(rt.playerVel.y, climbRate(flyer, ask), rotorcraft ? (ask.lift ? 5 : 8) : 3.4, dt);
    else rt.playerVel.y += GRAVITY * dt;
    // Stepping off high up opens a parachute.
    rt.chute = !ridingBoard && !stage.on && rt.scene === 'exterior' && !rt.isGrounded && over > (rt.chute ? 1.2 : chuteAt) && rt.playerVel.y < 0.5;
    if (rt.chute) rt.playerVel.y = Math.max(rt.playerVel.y, -chuteFall);

    const nextX = rt.playerPos.x + rt.playerVel.x * dt;
    const nextZ = rt.playerPos.z + rt.playerVel.z * dt;
    const resolved = CollisionSystem.resolveHorizontal(
      nextX,
      nextZ,
      rt.playerPos.y,
      rotorcraft ? girth : PLAYER_RADIUS,
      rt.scene
    );
    if (rt.scene === 'exterior' && !stage.on && !rotorcraft && !rt.perch) Object.assign(resolved, around(rt.heli, resolved.x, resolved.z, rt.playerPos.y, PLAYER_RADIUS, rt.heli.to ? dt * 7 : undefined));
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
    rt.flying = !!flyer && !rt.isGrounded;
    wasGrounded.current = rt.isGrounded;

    // Exterior interactive physics toys: Bounce Pads & Musical Stepping Stones!
    if (rt.scene === 'exterior') {
      if (bounceCooldown.current <= 0 && !rotorcraft) {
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

    if (rt.perch?.free && (inputMag > 0.2 || rt.playerVel.y > 1 || rt.auto || rt.hoverboardActive)) {
      const [x, z] = rt.perch.free;
      rt.playerPos.set(x, rt.playerPos.y, z);
      rt.perch = null;
    }
    const perch = rt.perch;
    if (perch) {
      rt.playerPos.set(perch.x, perch.y, perch.z);
      rt.playerVel.set(0, 0, 0);
      rt.playerYaw = perch.yaw;
      rt.isGrounded = true;
      rt.isMoving = rt.isRunning = false;
    }
    let rawTurnRate = 0;
    if (inputMag > 0.08 && !(rotorcraft && rt.isGrounded) && _moveDir.lengthSq() > 0.01) {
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
    tend(rt, dt);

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
      rootRef.current.rotation.set(perch?.tilt ?? 0, rt.playerYaw, 0, 'YXZ');
      // The rider leans with whatever is flying.
      const tilt = rt.flying ? (rotorcraft ? 0.4 : 1) : 0;
      leanRef.current.x = THREE.MathUtils.damp(leanRef.current.x, tilt * THREE.MathUtils.clamp(-rt.playerVel.y * 0.04, -0.5, 0.5), 5, dt);
      leanRef.current.z = THREE.MathUtils.damp(leanRef.current.z, tilt * -turnBank.current * 0.62, 5, dt);
    }

    // Body language. What the hands do depends on what is happening.
    landingSquash.current = THREE.MathUtils.damp(landingSquash.current, 0, 9, dt);
    brake.current = THREE.MathUtils.damp(brake.current, THREE.MathUtils.clamp(((speed - lastSpeed.current) / Math.max(0.001, dt)) * 0.02, -1, 1), 9, dt);
    lastSpeed.current = speed;
    const calmFor = rt.isMoving || !rt.isGrounded || rt.controlsLocked ? (idleFor.current = 0) : (idleFor.current += dt);
    const act: Act =
      rt.interactAnimTimer > 0 ? 'reach' : rt.gesture && rt.gesture.left > 0 && !seated ? gestureOf(rt.gesture.id).act : rt.emoteTimer > 0 || rt.pose ? (rt.kimuCelebrateTimer > 0.05 ? 'cheer' : 'wave') : rt.carrying ? 'carry' : !perch && calmFor > 7 && calmFor % 11 < 2.8 ? fidgets[Math.floor(calmFor / 11) % fidgets.length] : 'none';
    // Eyes and head go to whoever is close, or wander when nothing happens.
    let lookY = turnBank.current * 0.35,
      lookX = 0;
    const eyeOn = rt.lookAt;
    if (eyeOn && !rt.isRunning) {
      const dx = eyeOn.x - rt.playerPos.x,
        dz = eyeOn.z - rt.playerPos.z;
      let a = (Math.atan2(dx, dz) - rt.playerYaw) % (Math.PI * 2);
      if (a > Math.PI) a -= Math.PI * 2;
      if (a < -Math.PI) a += Math.PI * 2;
      if (Math.abs(a) < 1.9) {
        lookY = a;
        lookX = -Math.atan2(eyeOn.y - rt.playerPos.y - 1.6, Math.hypot(dx, dz) + 0.4) * 0.8;
      }
    } else if (calmFor > 2.5) lookY = Math.sin(t * 0.5) * 0.55 * Math.max(0, Math.sin(t * 0.23));
    rt.lookAt = null;
    const canter = ride.id === 'pottoka' ? Math.abs(Math.sin((rt.ridden ?? 0) * 0.95)) * 0.12 * Math.min(1, horizontalSpeed / 6) : 0;
    const tall = avatar.height ?? 1,
      raise = seated ? (ride.seat + canter + (rt.flying ? Math.sin(t * 1.7) * 0.03 : 0)) / tall + (1 / tall - 1) * 0.72 : 0;
    const sitting = seated ? seatOf(ride.id, rt.leaned ?? 0, rt.ridden ?? 0) : null,
      hold = sitting ? forRider(sitting, tall, raise - canter / tall) : null;
    const steps = animate(
      rig,
      { speed, grounded: rt.isGrounded || rt.flying, vy: rt.playerVel.y, turn: turnBank.current, land: landingSquash.current, push: brake.current, act, lookY, lookX, vx: rt.playerVel.x, vz: rt.playerVel.z, yaw: rt.playerYaw, ride: ridingBoard ? ride.id : null, ...hold, ...(perch ? fit(perch.pose, tall) : null) },
      dt,
      t,
    );
    if (steps) AudioManager.playFootstep(rt.isRunning, getFootstepSurface(rt.scene, rt.playerPos.x, rt.playerPos.z));
    if (liftRef.current) {
      // Getting on is a little jump that lands on the seat.
      const hop = Math.sin(Math.min(1, (rt.mounted ?? 9) / 0.42) * Math.PI) * 0.42;
      liftRef.current.position.y = (seated ? raise : ridingBoard ? 0.37 + Math.sin(t * 5.2) * 0.05 : 0) + (rt.mounted! < 0.42 ? hop : 0);
      liftRef.current.position.z = THREE.MathUtils.damp(liftRef.current.position.z, (sitting?.back ?? 0) / tall, 14, dt);
      const roll = sitting?.roll ?? 0;
      liftRef.current.rotation.z = leanRef.current.z * 0.9 + roll;
      liftRef.current.position.x = -Math.sin(roll) * raise;
      liftRef.current.rotation.y = airSpinTimer.current > 0 ? (1 - airSpinTimer.current / 0.38) * Math.PI * 2 : 0;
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

    if (dustRef.current) {
      const showDust = rt.isGrounded && rt.isRunning && !ridingBoard && !hasTrail;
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

      <Flyers rt={runtimeRef} color={avatar.jacketColor} trim={avatar.scarfColor} tone={dragonTone} />
      <VehicleModels rt={runtimeRef} color={avatar.jacketColor} trim={avatar.scarfColor} board={board} />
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
        <group ref={liftRef}>
          <HeroBody avatar={avatar} mats={mats} rig={rig} />
        </group>
        {words && <Label top text={words} position-y={2.55} size={0.42} bg="#ffe58a" fg="#17324b" />}
      </group>
    </group>

    {avatar.trail && avatar.trail !== 'none' && <StepTrail key={avatar.trail} rt={runtimeRef} id={avatar.trail} />}
    {/* World-space Eco-Patinete glowing energy ribbon trail */}
    <group ref={hoverTrailRef} visible={false} name="hoverboard-world-trail">
      {Array.from({ length: HOVER_TRAIL_COUNT }, (_, idx) => (
        <mesh key={idx} geometry={trailGeo} material={mats.boardGlow} visible={false} />
      ))}
    </group>
    </>
  );
};

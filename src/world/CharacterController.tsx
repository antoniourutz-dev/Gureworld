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
import { HOVERBOARD_SKINS } from '../systems/InventorySystem';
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
const HOVER_BOOST_SPEED = 14.8;
const JUMP_VELOCITY = 7.9;
const HOVER_JUMP_VELOCITY = 9.4;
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
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const kneeL = useRef<THREE.Group>(null);
  const kneeR = useRef<THREE.Group>(null);
  const elbowL = useRef<THREE.Group>(null);
  const elbowR = useRef<THREE.Group>(null);
  const scarfEnd = useRef<THREE.Group>(null);
  const gaze = useRef<THREE.Group>(null);
  const shoulders = useRef<THREE.Group>(null);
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
  const feet = useRef<(THREE.Group|null)[]>([]);
  const motion=useRef(0),jog=useRef(0),brake=useRef(0),lastSpeed=useRef(0);
  const compass=useRef<THREE.Group>(null),pack=useRef<THREE.Group>(null);
  const hairTuft=useRef<THREE.Group>(null),smile=useRef<THREE.Mesh>(null);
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

  const mats = useMemo(
    () => ({
      boots: new THREE.MeshStandardMaterial({ color: '#3b2d26', roughness: 0.85, metalness: 0.05 }),
      trousers: new THREE.MeshStandardMaterial({ color: '#2b3a4a', roughness: 0.82, metalness: 0.02 }),
      jacket: new THREE.MeshStandardMaterial({ color: avatar.jacketColor, roughness: 0.62, metalness: 0.05 }),
      shirtTrim: new THREE.MeshStandardMaterial({ color: '#e9e4d8', roughness: 0.72, metalness: 0.02 }),
      scarf: new THREE.MeshStandardMaterial({ color: avatar.scarfColor, roughness: 0.74, metalness: 0.02 }),
      pack: new THREE.MeshStandardMaterial({ color: '#8f5d38', roughness: 0.78, metalness: 0.06 }),
      brass: new THREE.MeshStandardMaterial({ color: '#deb85c', roughness: 0.26, metalness: 0.85 }),
      skin: new THREE.MeshStandardMaterial({ color: '#e8bfa0', roughness: 0.62, metalness: 0.02 }),
      highlight:new THREE.MeshStandardMaterial({color:new THREE.Color(avatar.hairColor).lerp(new THREE.Color('#a36441'),.085),roughness:.71}),
      hair: new THREE.MeshStandardMaterial({ color: avatar.hairColor, roughness: 0.78, metalness: 0.05 }),
      eyes: new THREE.MeshStandardMaterial({ color: '#19222b', roughness: 0.25, metalness: 0.1 }),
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
    mats.hair.color.set(avatar.hairColor);
    mats.highlight.color.copy(mats.hair.color).lerp(new THREE.Color('#a36441'),.085);
    const skin = HOVERBOARD_SKINS.find((s) => s.id === (avatar.hoverboardSkin ?? 'cyan')) ?? HOVERBOARD_SKINS[0];
    mats.boardDeck.color.set(skin.primaryColor);
    mats.boardGlow.color.set(skin.glowColor);
    mats.boardGlow.emissive.set(skin.glowColor);
  }, [avatar.jacketColor, avatar.scarfColor, avatar.hairColor, avatar.hoverboardSkin, mats]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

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
    if (rt.scene === 'etxea' && rt.hoverboardActive) {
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
        ? HOVER_BOOST_SPEED
        : HOVER_CRUISE_SPEED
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
        ? 6.4
        : 8.6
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
      rt.playerVel.y = ridingBoard ? HOVER_JUMP_VELOCITY : JUMP_VELOCITY;
      rt.isGrounded = false;
      rt.hasMovedOrJumped = true;
      coyoteTimer.current = 0;
      jumpBuffer.current = 0;
      AudioManager.playJump();
    } else if (jumpBuffer.current > 0 && !rt.isGrounded && airJumpsLeft.current > 0) {
      // Mid-air Double Jump (Salto Doble)
      rt.playerVel.y = (ridingBoard ? HOVER_JUMP_VELOCITY : JUMP_VELOCITY) * 0.94;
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

    landingSquash.current = THREE.MathUtils.damp(landingSquash.current, 0, 12, dt);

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
    const kneeFold = (side: number) => ridingBoard ? .45 : air ? (side > 0 ? 1.13 : .55) :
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
      if (ridingBoard) {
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
      const hoverLift = ridingBoard ? 0.34 + Math.sin(t * 5.2) * 0.05 : 0;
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
      hoverboardRef.current.visible = ridingBoard;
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

      const emitting = ridingBoard && !rt.closeUp && horizontalSpeed > 1.8;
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
            <mesh position={[0, 0.6, 0]} material={mats.scarf}>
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
              <mesh position={[0, 0.05, -0.02]} material={mats.hair} castShadow>
                <sphereGeometry args={[0.24, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.66]} />
              </mesh>
              {/* Side & back bob hair curtains */}
              <mesh position={[-0.19, -0.08, -0.01]} material={mats.hair} castShadow>
                <boxGeometry args={[0.1, 0.3, 0.24]} />
              </mesh>
              <mesh position={[0.19, -0.08, -0.01]} material={mats.hair} castShadow>
                <boxGeometry args={[0.1, 0.3, 0.24]} />
              </mesh>
              <mesh position={[0, -0.08, -0.17]} material={mats.hair} castShadow>
                <boxGeometry args={[0.42, 0.32, 0.13]} />
              </mesh>
              <mesh position={[0, 0.14, 0.16]} rotation={[0.2, 0, 0]} material={mats.hair}>
                <boxGeometry args={[0.26, 0.07, 0.12]} />
              </mesh>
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
              <mesh position={[0,-.002,-.006]} scale={[1.1,1.43,.57]} material={mats.shirtTrim}><sphereGeometry args={[.037,16,10]}/></mesh><mesh scale={[.91,1.22,.71]} material={mats.eyes}><sphereGeometry args={[.037,16,10]}/></mesh>
              <mesh position={[-.008,.013,.025]}><sphereGeometry args={[.011,9,6]}/><meshBasicMaterial color="#fff"/></mesh>
              <mesh rotation={[0,-.25*s,-.14*s]} position={[0,.057,-.009]} scale={[2.8,.66,1]} material={mats.hair}><sphereGeometry args={[.011,9,6]}/></mesh>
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

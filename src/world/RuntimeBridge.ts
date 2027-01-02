import * as THREE from 'three';
import type { VehicleId } from '../systems/vehicles';
import { createHeli, type Heli } from './heli';
import { PlayerInputState, SceneId } from '../types/world';

export interface FxBurstEvent {
  x: number;
  y: number;
  z: number;
  color: string;
  kind: 'star' | 'ring' | 'relic' | 'bounce' | 'jump';
}

/**
 * Shared mutable 60 FPS runtime state bridge between Three.js/R3F loop
 * and lightweight React HUD polling. Keeps the 3D render loop 100% free of GC/re-renders.
 */
export interface WorldRuntimeState {
  scene: SceneId;
  playerPos: THREE.Vector3;
  playerVel: THREE.Vector3;
  playerYaw: number;
  isGrounded: boolean;
  isRunning: boolean;
  isMoving: boolean;
  /** Riding any vehicle. The name predates the other three. */
  hoverboardActive: boolean;
  vehicle: VehicleId;
  /** What the player chose to ride. It comes back after leaving the helicopter. */
  own: VehicleId;
  /** The only helicopter in the valley, wherever it was left. */
  heli: Heli;
  /** Off the ground on something that flies. */
  flying: boolean;
  /** Hanging from the parachute. */
  chute: boolean;
  /** Smoothed turn, -1 to 1, so wheels and frames can lean. */
  steer: number;
  /** Something worth turning the head for. */
  lookAt?: { x: number; y: number; z: number } | null;
  /** Name of the person speaking, while a dialogue is open. */
  talking?: string | null;
  carrying?: boolean;
  /** Seconds since getting on or off, and metres covered on the current vehicle. */
  mounted?: number;
  ridden?: number;
  /** The steering as the vehicle shows it, so hands stay on the bars. */
  leaned?: number;
  /** During a scene of the story, the only person who stays near the camera. */
  only?: string | null;
  /** Sitting on or holding something in the world, which decides where the body is. Hands and seat are in metres from the feet. */
  perch?: { x: number; y: number; z: number; yaw: number; tilt?: number; pose: Partial<import('../figure/rig').Motion>; /** Walking away is enough to leave it. */ free?: [number, number] } | null;
  /** The gesture being made, the language it is said in, and seconds left. */
  gesture?: { id: string; tongue: import('../gestures/gestures').Tongue; left: number; age: number; n: number } | null;
  /** Places still to walk through when the game guides the explorer. Touching the controls stops it. */
  auto?: [number, number][] | null;
  emoteTimer: number;
  interactAnimTimer: number;
  cameraYaw: number;
  cameraPitch: number;
  cameraDistance: number;
  cameraRecenterTimer: number;
  cameraSnapRequested: boolean;
  portalCooldownUntil: number;
  kimuPos: THREE.Vector3;
  kimuCelebrateTimer: number;
  /** A fixed shot of something at work in a world. */
  shot?: { x: number; y: number; z: number; d: number; yaw: number; pitch: number; centre?: boolean } | null;
  closeUp: {x:number; z:number; reveal?:number} | null;
  festivalStart: number | null;
  expedition?: boolean; pose?:boolean;
  controlsLocked: boolean;
  input: PlayerInputState;
  teleportQueue: { x: number; y: number; z: number; yaw?: number } | null;
  // Interactive fun-zone live runtime states
  lastBouncePadId: string | null;
  bounceRecoilTimer: number;
  activeMusicalStoneId: string | null;
  musicalStoneFlashTimer: number;
  musicalNoteHistory: string[];
  melodySolvedTrigger: boolean;
  arenaRaceActive: boolean;
  arenaRaceRingIndex: number;
  arenaRaceStartMs: number;
  arenaRaceElapsedSec: number;
  // Live 3D coordinates for roaming NPCs (updated in useFrame, zero React allocations)
  npcPositions: Record<string, { x: number; y: number; z: number }>;
  // Transient upward velocity impulse from 3D biome wind updrafts (consumed by CharacterController)
  updraftBoostVel: number;
  // Set once the player moves or jumps in 3D (drives step 1 of the 90s onboarding guide)
  hasMovedOrJumped: boolean;
  // Transient 3D VFX burst queue consumed by JuiceFX3D inside useFrame
  fxQueue: FxBurstEvent[];
}

export function createWorldRuntimeState(
  initialScene: SceneId,
  x: number,
  y: number,
  z: number,
  yaw: number,
  heli?: unknown
): WorldRuntimeState {
  return {
    scene: initialScene,
    playerPos: new THREE.Vector3(x, y, z),
    playerVel: new THREE.Vector3(0, 0, 0),
    playerYaw: yaw,
    isGrounded: true,
    isRunning: false,
    isMoving: false,
    hoverboardActive: false,
    vehicle: 'patinete',
    own: 'patinete',
    heli: createHeli(heli),
    steer: 0,
    flying: false,
    chute: false,
    emoteTimer: 0,
    interactAnimTimer: 0,
    cameraYaw: yaw - Math.PI,
    cameraPitch: initialScene === 'exterior' ? 0.145 : 0.32,
    cameraDistance: 7.4,
    cameraRecenterTimer: 0,
    cameraSnapRequested: true,
    portalCooldownUntil: 0,
    kimuPos: new THREE.Vector3(x + 1.5, y + 1.65, z - 1.2),
    kimuCelebrateTimer: 0,
    closeUp: null,festivalStart:null,
    controlsLocked: false,
    input: {
      forward: false,
      backward: false,
      left: false,
      right: false,
      sprint: false,
      jumpPressed: false,
      up: false,
      down: false,
      joystickX: 0,
      joystickY: 0,
      cameraDeltaYaw: 0,
      cameraDeltaPitch: 0,
      cameraZoomDelta: 0,
    },
    teleportQueue: null,
    lastBouncePadId: null,
    bounceRecoilTimer: 0,
    activeMusicalStoneId: null,
    musicalStoneFlashTimer: 0,
    musicalNoteHistory: [],
    melodySolvedTrigger: false,
    arenaRaceActive: false,
    arenaRaceRingIndex: 0,
    arenaRaceStartMs: 0,
    arenaRaceElapsedSec: 0,
    npcPositions: {},
    updraftBoostVel: 0,
    hasMovedOrJumped: false,
    fxQueue: [],
  };
}

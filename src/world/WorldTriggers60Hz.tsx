import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DistrictId, SceneId } from '../types/world';
import { ARENA_RACE_RINGS, COLLECTIBLE_STARS, GALTZAGORRI_HIDEOUTS } from '../systems/CollisionSystem';
import { WORLD_RELICS } from '../systems/InteractionSystem';
import { WorldRuntimeState } from './RuntimeBridge';

export interface WorldTriggers60HzProps {
  runtimeRef: React.MutableRefObject<WorldRuntimeState>;
  collectedStars: string[];
  collectedRelics: string[];
  foundGaltzagorris: string[];
  onCollectStar: (starId: string) => void;
  onCollectRelic: (relicId: string) => void;
  onFindGaltzagorri: (galtzagorriId: string) => void;
  onArenaRingPass: (ringIndex: number, finished: boolean, finalTimeSec?: number) => void;
  onMelodySolved: () => void;
  onPortalEnter: (dest: Exclude<SceneId, 'exterior' | 'etxea'>, districtId: DistrictId) => void;
  onPortalReturn: (fromScene: Exclude<SceneId, 'exterior' | 'etxea'>) => void;
}

const EXTERIOR_PORTALS: {
  id: DistrictId;
  dest: Exclude<SceneId, 'exterior' | 'etxea'>;
  x: number;
  z: number;
}[] = [
  { id: 'ku', dest: 'ku', x: -28, z: -22 },
  { id: 'doinu', dest: 'doinu', x: 26, z: -22 },
  { id: 'bira', dest: 'bira', x: -26, z: 24 },
  { id: 'zientzia_gunea', dest: 'zientzia', x: 63, z: 0 },
  { id: 'natura', dest: 'natura', x: 0, z: 32 },
  { id: 'historia', dest: 'historia', x: 0, z: 56 },
  { id: 'english', dest: 'english', x: 0, z: -22 },
  { id: 'arte', dest: 'arte', x: 20, z: 0 },
  { id: 'arcade', dest: 'arcade', x: -36, z: 0 },
];

/**
 * WorldTriggers60Hz: Evaluates hot spatial gameplay triggers (Knowledge Stars,
 * Hidden Galtzagorris, Arena Energy Rings, Pioneer Relics, Plaza Sonora Melody & Dimensional Portals)
 * directly inside R3F's 60 Hz useFrame loop for zero-lag turbo pickups and instant 3D bursts.
 */
export const WorldTriggers60Hz: React.FC<WorldTriggers60HzProps> = ({
  runtimeRef,
  collectedStars,
  collectedRelics,
  foundGaltzagorris,
  onCollectStar,
  onCollectRelic,
  onFindGaltzagorri,
  onArenaRingPass,
  onMelodySolved,
  onPortalEnter,
  onPortalReturn,
}) => {
  const claimedStarsRef = useRef<Set<string>>(new Set());
  const claimedRelicsRef = useRef<Set<string>>(new Set());
  const claimedGaltzasRef = useRef<Set<string>>(new Set());

  // Keep local fast-path claim sets synced on reset
  if (collectedStars.length === 0 && claimedStarsRef.current.size > 0) {
    claimedStarsRef.current.clear();
  }
  if (collectedRelics.length === 0 && claimedRelicsRef.current.size > 0) {
    claimedRelicsRef.current.clear();
  }
  if (foundGaltzagorris.length === 0 && claimedGaltzasRef.current.size > 0) {
    claimedGaltzasRef.current.clear();
  }

  const callbacksRef = useRef({
    onCollectStar,
    onCollectRelic,
    onFindGaltzagorri,
    onArenaRingPass,
    onMelodySolved,
    onPortalEnter,
    onPortalReturn,
  });
  callbacksRef.current = {
    onCollectStar,
    onCollectRelic,
    onFindGaltzagorri,
    onArenaRingPass,
    onMelodySolved,
    onPortalEnter,
    onPortalReturn,
  };

  useFrame(() => {
    const rt = runtimeRef.current;
    if (!rt || rt.controlsLocked) return;

    const px = rt.playerPos.x;
    const py = rt.playerPos.y;
    const pz = rt.playerPos.z;
    const cb = callbacksRef.current;

    if (rt.scene === 'exterior') {
      // 1. Plaza Sonora secret melody trigger
      if (rt.melodySolvedTrigger) {
        rt.melodySolvedTrigger = false;
        rt.fxQueue.push({ x: px, y: py + 1.0, z: pz, color: '#c084fc', kind: 'star' });
        cb.onMelodySolved();
      }

      // 2. Collectible 3D Knowledge Stars (60 Hz precision!)
      for (let i = 0; i < COLLECTIBLE_STARS.length; i++) {
        const star = COLLECTIBLE_STARS[i];
        if (claimedStarsRef.current.has(star.id) || collectedStars.includes(star.id)) continue;
        const dx = px - star.x;
        const dy = py + 0.9 - star.y;
        const dz = pz - star.z;
        if (dx * dx + dy * dy + dz * dz <= 1.9 * 1.9) {
          claimedStarsRef.current.add(star.id);
          rt.fxQueue.push({ x: star.x, y: star.y, z: star.z, color: '#fde047', kind: 'star' });
          cb.onCollectStar(star.id);
          break;
        }
      }

      // 2b. Mischievous hidden Basque Galtzagorris!
      for (let i = 0; i < GALTZAGORRI_HIDEOUTS.length; i++) {
        const g = GALTZAGORRI_HIDEOUTS[i];
        if (claimedGaltzasRef.current.has(g.id) || foundGaltzagorris.includes(g.id)) continue;
        const dx = px - g.x;
        const dz = pz - g.z;
        if (dx * dx + dz * dz <= 2.2 * 2.2) {
          claimedGaltzasRef.current.add(g.id);
          rt.fxQueue.push({ x: g.x, y: py + 0.85, z: g.z, color: '#ef4444', kind: 'star' });
          cb.onFindGaltzagorri(g.id);
          break;
        }
      }

      // 3. IkasiGune Arena Timed Energy Ring Run
      if (rt.arenaRaceActive) {
        rt.arenaRaceElapsedSec = (performance.now() - rt.arenaRaceStartMs) / 1000;
        const targetRing = ARENA_RACE_RINGS[rt.arenaRaceRingIndex];
        if (targetRing) {
          const dx = px - targetRing[0];
          const dy = py + 0.9 - targetRing[1];
          const dz = pz - targetRing[2];
          if (dx * dx + dy * dy + dz * dz <= 2.55 * 2.55) {
            const passedIdx = rt.arenaRaceRingIndex;
            rt.fxQueue.push({
              x: targetRing[0],
              y: targetRing[1],
              z: targetRing[2],
              color: passedIdx + 1 >= ARENA_RACE_RINGS.length ? '#34d399' : '#38bdf8',
              kind: 'ring',
            });
            if (passedIdx + 1 >= ARENA_RACE_RINGS.length) {
              const finalTime = Number(rt.arenaRaceElapsedSec.toFixed(1));
              rt.arenaRaceActive = false;
              rt.arenaRaceRingIndex = 0;
              cb.onArenaRingPass(passedIdx, true, finalTime);
            } else {
              rt.arenaRaceRingIndex = passedIdx + 1;
              cb.onArenaRingPass(passedIdx, false);
            }
          }
        }
      }
    } else if (rt.scene !== 'etxea') {
      // 4. Collectible 3D Pioneer Field Relics inside themed worlds
      for (let i = 0; i < WORLD_RELICS.length; i++) {
        const relic = WORLD_RELICS[i];
        if (relic.worldId !== rt.scene) continue;
        if (claimedRelicsRef.current.has(relic.id) || collectedRelics.includes(relic.id)) continue;
        const dx = px - relic.position[0];
        const dz = pz - relic.position[2];
        if (dx * dx + dz * dz <= 2.15 * 2.15) {
          claimedRelicsRef.current.add(relic.id);
          rt.fxQueue.push({
            x: relic.position[0],
            y: Math.max(1.2, py + 0.8),
            z: relic.position[2],
            color: '#34d399',
            kind: 'relic',
          });
          cb.onCollectRelic(relic.id);
          break;
        }
      }
    }

    // 5. Seamless walk-through dimensional portal crossings at 60 Hz
    if (!rt.expedition && performance.now() > rt.portalCooldownUntil) {
      if (rt.scene === 'exterior') {
        for (let i = 0; i < EXTERIOR_PORTALS.length; i++) {
          const p = EXTERIOR_PORTALS[i];
          const dx = px - p.x;
          const dz = pz - p.z;
          if (dx * dx + dz * dz < 2.15 * 2.15) {
            rt.portalCooldownUntil = performance.now() + 1800;
            cb.onPortalEnter(p.dest, p.id);
            break;
          }
        }
      } else if (rt.scene !== 'etxea') {
        const dx = px;
        const dz = pz - 15.8;
        if (dx * dx + dz * dz < 2.15 * 2.15) {
          rt.portalCooldownUntil = performance.now() + 1800;
          cb.onPortalReturn(rt.scene);
        }
      }
    }
  });

  return null;
};

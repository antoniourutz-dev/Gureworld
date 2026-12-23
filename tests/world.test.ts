/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { CollisionSystem } from '../src/systems/CollisionSystem';
import { createWorldRuntimeState } from '../src/world/RuntimeBridge';
import { AudioManager } from '../src/systems/AudioManager';

test('resolveCameraPosition blocks rays through exterior fountain and arena pillars', () => {
  const out = new THREE.Vector3();

  // Low camera ray passing directly through the central Plaza Fountain at (0, 0)
  const target = new THREE.Vector3(0, 1.5, 5.2);
  const desiredThroughFountain = new THREE.Vector3(0, 1.5, -5.2);
  CollisionSystem.resolveCameraPosition(target, desiredThroughFountain, 'exterior', out);
  assert.ok(
    out.z > 2.5,
    `Expected camera to stop in front of plaza_fountain, got z=${out.z.toFixed(2)}`
  );

  // Elevated camera ray clearing well above the fountain stays unobstructed
  const desiredOverFountain = new THREE.Vector3(0, 5.4, -5.2);
  CollisionSystem.resolveCameraPosition(new THREE.Vector3(0, 5.4, 5.2), desiredOverFountain, 'exterior', out);
  assert.ok(
    Math.abs(out.z - desiredOverFountain.z) < 0.05,
    `Expected high camera to clear fountain, got z=${out.z.toFixed(2)}`
  );

  // Camera ray passing through an Arena pillar cylinder pulls forward
  const arenaCyl = CollisionSystem.getCylinders('exterior').find((c) => c.id.startsWith('arena_pillar_'));
  assert.ok(arenaCyl, 'Expected at least one arena_pillar cylinder');
  const pillarTarget = new THREE.Vector3(arenaCyl.x, 2.2, arenaCyl.z + 4.5);
  const pillarDesired = new THREE.Vector3(arenaCyl.x, 2.2, arenaCyl.z - 4.5);
  CollisionSystem.resolveCameraPosition(pillarTarget, pillarDesired, 'exterior', out);
  assert.ok(
    out.z > arenaCyl.z + arenaCyl.radius,
    `Expected camera to stop in front of ${arenaCyl.id}, got z=${out.z.toFixed(2)}`
  );
});

test('createWorldRuntimeState initializes 3D FX queue cleanly', () => {
  const rt = createWorldRuntimeState('exterior', 1, 0, 9, 0.5);
  assert.ok(Array.isArray(rt.fxQueue));
  assert.equal(rt.fxQueue.length, 0);
  assert.equal(rt.scene, 'exterior');
  assert.equal(rt.playerPos.z, 9);
});

test('AudioManager surface footsteps, arpeggios, and ambience are safe in headless Node', () => {
  assert.doesNotThrow(() => {
    AudioManager.setSettings(true, 0.7);
    AudioManager.setAmbience('english', true, 0.7, false);
    AudioManager.playFootstep(false, 'stone');
    AudioManager.playFootstep(true, 'grass');
    AudioManager.playFootstep(false, 'wood');
    AudioManager.playStarCollect();
    AudioManager.playDiscovery();
    AudioManager.playSuccess();
    AudioManager.playMelodySolved();
    AudioManager.playEmoteCheer();
    AudioManager.setAmbience('exterior', false, 0, false);
  });
});

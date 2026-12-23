/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { CollisionSystem, GALTZAGORRI_HIDEOUTS, riverCenterX } from '../src/systems/CollisionSystem';
import { createWorldRuntimeState } from '../src/world/RuntimeBridge';
import { AudioManager } from '../src/systems/AudioManager';
import {
  BADGE_CATALOG,
  InventorySystem,
  SHOP_CATALOG,
  getArenaMedal,
  getLocalizedArenaMedal,
  getLocalizedBadge,
} from '../src/systems/InventorySystem';
import { getExplorerLevelTitle } from '../src/systems/i18n';
import { ProgressManager, createInitialGameState } from '../src/systems/ProgressManager';
import { INTERACTIVE_STORIES } from '../src/ui/StorybookModal';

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

test('explorer progression scales cleanly across 30 levels in ES, EU, and EN', () => {
  const lv1 = InventorySystem.getExplorerLevel(0);
  assert.equal(lv1.level, 1);
  assert.equal(lv1.progressPct, 0);

  let prevLevel = 1;
  for (let xp = 0; xp <= 15000; xp += 250) {
    const info = InventorySystem.getExplorerLevel(xp);
    assert.ok(info.level >= prevLevel, `Level regressed at ${xp} XP`);
    assert.ok(info.level <= 30, `Level exceeded 30 at ${xp} XP`);
    prevLevel = info.level;
  }

  const lvMax = InventorySystem.getExplorerLevel(20000);
  assert.equal(lvMax.level, 30);
  assert.equal(lvMax.progressPct, 100);

  for (const lang of ['es', 'eu', 'en'] as const) {
    for (let lvl = 1; lvl <= 30; lvl++) {
      const title = getExplorerLevelTitle(lvl, lang);
      assert.ok(title.length > 3, `Empty rank title for level ${lvl} (${lang})`);
    }
  }
});

test('Arena medal tiers and Phase 3 badges/home decor catalog are complete', () => {
  assert.equal(getArenaMedal(19.5), 'gold');
  assert.equal(getArenaMedal(28.0), 'silver');
  assert.equal(getArenaMedal(40.0), 'bronze');
  assert.equal(getArenaMedal(52.0), null);
  assert.equal(getArenaMedal(null), null);

  for (const medal of ['gold', 'silver', 'bronze'] as const) {
    for (const lang of ['es', 'eu', 'en'] as const) {
      assert.ok(getLocalizedArenaMedal(medal, lang).length > 3);
    }
  }

  const homeDecor = SHOP_CATALOG.filter((item) => item.category === 'home');
  assert.equal(homeDecor.length, 5);
  for (const item of homeDecor) {
    assert.ok(item.price > 0);
    for (const lang of ['es', 'eu', 'en'] as const) {
      assert.ok(item.name[lang].length > 3);
      assert.ok(item.description[lang].length > 8);
    }
  }

  for (const badgeId of ['galtzagorri_finder', 'arena_gold']) {
    const badge = BADGE_CATALOG[badgeId];
    assert.ok(badge, `Missing badge ${badgeId}`);
    for (const lang of ['es', 'eu', 'en'] as const) {
      const loc = getLocalizedBadge(badge, lang);
      assert.ok(loc.title.length > 3);
      assert.ok(loc.description.length > 10);
    }
  }
});

test('6 hidden Galtzagorris are navigable, distinct, and stay clear of the river', () => {
  assert.equal(GALTZAGORRI_HIDEOUTS.length, 6);
  const ids = new Set(GALTZAGORRI_HIDEOUTS.map((g) => g.id));
  assert.equal(ids.size, 6);
  for (const g of GALTZAGORRI_HIDEOUTS) {
    assert.ok(Math.hypot(g.x, g.z) < 65, `${g.id} outside valley boundary`);
    assert.ok(Math.abs(g.x - riverCenterX(g.z)) > 5, `${g.id} placed inside river`);
    for (const lang of ['es', 'eu', 'en'] as const) {
      assert.ok(g.name[lang].length > 3);
      assert.ok(g.hint[lang].length > 5);
    }
  }
});

test('ProgressManager.restore preserves backward compatibility with saves missing foundGaltzagorris', () => {
  const legacy = createInitialGameState();
  const raw = JSON.parse(JSON.stringify(legacy));
  delete raw.narrative.foundGaltzagorris;
  const restored = ProgressManager.restore(JSON.stringify(raw));
  assert.deepEqual(restored.narrative.foundGaltzagorris, []);
});

test('all 10 interactive chronicles include trilingual pages and valid quiz answers', () => {
  assert.equal(INTERACTIVE_STORIES.length, 10);
  const ids = new Set(INTERACTIVE_STORIES.map((s) => s.id));
  assert.equal(ids.size, 10);
  for (const story of INTERACTIVE_STORIES) {
    for (const lang of ['es', 'eu', 'en'] as const) {
      assert.ok(story.title[lang].length > 5);
      assert.equal(story.pages[lang].length, 3, `${story.id} (${lang}) should have 3 pages`);
      assert.ok(story.options[lang].length >= 3);
      assert.ok(story.correctIdx >= 0 && story.correctIdx < story.options[lang].length);
    }
  }
});

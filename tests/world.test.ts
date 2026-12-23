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
import { InteractionSystem, localizeInteractable } from '../src/systems/InteractionSystem';
import { computeKorrikaGureworldRewards } from '../src/arcade/korrika/rewards';
import { getKorrikaCopy } from '../src/arcade/korrika/i18n';
import { buildAdventurePlan, createInitialRunStats } from '../src/arcade/korrika/game/rules';
import { generateQuestionForGuardian } from '../src/arcade/korrika/game/questionEngine';
import { applyPostalReward } from '../src/postals/rewards';
import { GUREWORLD_VALLEY_ASSETS } from '../src/postals/assets/gureworldPack';
import { SVG_ASSET_MANIFEST } from '../src/postals/assets/svgLibrary';
import { GUREWORLD_VALLEY_TEMPLATES } from '../src/postals/templates/gureworldTemplates';
import { TEMPLATE_CATEGORIES, TEMPLATES_CATALOG } from '../src/postals/templates/templatesCatalog';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { decodeCard, encodeCard } from '../src/postals/storage/cardLink';
import { WelcomeScreen } from '../src/postals/components/WelcomeScreen';
import { RightInspector } from '../src/postals/components/RightInspector';
import { DesignBar, SizeDialog } from '../src/postals/components/DesignTools';
import { LeftToolPanel } from '../src/postals/components/LeftToolPanel';
import { BottomTimelinePanel } from '../src/postals/components/BottomTimelinePanel';
import { PageStrip } from '../src/postals/components/PageStrip';
import { KidsTools } from '../src/postals/components/Personalize';
import { QuickLook } from '../src/postals/components/QuickLook';
import { ExportModal } from '../src/postals/components/Modals';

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

test('Korrika World Arcade integration: central pod, collider, badges, save restore, and trilingual UI', () => {
  const arcadeTargets = InteractionSystem.getInteractablesForScene('arcade');
  const korrikaTarget = arcadeTargets.find((t) => t.id === 'arcade_cabinet_korrika');
  assert.ok(korrikaTarget, 'Expected central arcade_cabinet_korrika target in arcade scene');
  assert.equal(korrikaTarget.payload, 'korrika');
  assert.equal(korrikaTarget.type, 'arcade_game');

  for (const lang of ['es', 'eu', 'en'] as const) {
    const loc = localizeInteractable(korrikaTarget, lang);
    assert.ok(loc && loc.label.includes('Korrika'), `Missing Korrika label in ${lang}`);
    const copy = getKorrikaCopy(lang);
    assert.ok(copy.exitArcade.length > 3);
    assert.ok(copy.startRun.length > 3);
    assert.ok(copy.gureworldRewardTitle.length > 3);
  }

  const arcadeColliders = CollisionSystem.getBoxes('arcade');
  assert.ok(
    arcadeColliders.some((b) => b.id === 'cab_korrika'),
    'Expected cab_korrika 3D collider in arcade scene'
  );

  for (const badgeId of ['korrika_runner', 'korrika_champion']) {
    const badge = BADGE_CATALOG[badgeId];
    assert.ok(badge, `Missing Korrika badge ${badgeId}`);
    for (const lang of ['es', 'eu', 'en'] as const) {
      const loc = getLocalizedBadge(badge, lang);
      assert.ok(loc.title.length > 3);
      assert.ok(loc.description.length > 10);
    }
  }

  // Backward-compatible ProgressManager restore
  const legacy = createInitialGameState();
  const raw = JSON.parse(JSON.stringify(legacy));
  delete raw.narrative.korrikaBestScore;
  delete raw.narrative.korrikaRuns;
  delete raw.narrative.korrikaBestDistance;
  const restored = ProgressManager.restore(JSON.stringify(raw));
  assert.equal(restored.narrative.korrikaBestScore, 0);
  assert.equal(restored.narrative.korrikaRuns, 0);
  assert.equal(restored.narrative.korrikaBestDistance, 0);
});

test('Korrika World reward bridge, adventure plans, and portal question generator work for all guardians', () => {
  const emptyStats = createInitialRunStats('ku', 0, 'normal', 0, 'aventura');
  const zeroSummary = computeKorrikaGureworldRewards('ku', emptyStats);
  assert.equal(zeroSummary.xpEarned, 0);
  assert.equal(zeroSummary.coinsEarned, 0);

  const activeStats = {
    ...emptyStats,
    score: 1850,
    distance: 420,
    coins: 25,
    solvedCount: 8,
    attemptedCount: 9,
    maxStreak: 6,
    bossesDefeated: 1,
    xpEarned: 190,
  };
  const summary = computeKorrikaGureworldRewards('ku', activeStats);
  assert.ok(summary.xpEarned >= 15 && summary.xpEarned <= 350);
  assert.ok(summary.coinsEarned >= 25 && summary.coinsEarned <= 140);
  assert.equal(summary.score, 1850);

  for (const guardianId of ['ku', 'doinu', 'bira', 'kimu'] as const) {
    const plan = buildAdventurePlan(guardianId);
    assert.ok(plan.length >= 9, `Expected multi-phase plan for ${guardianId}`);
    const q = generateQuestionForGuardian(guardianId, 'mixed', 'medio', 1);
    assert.equal(q.choices.length, 3);
    assert.ok(q.prompt.length > 0);
  }
});

test('Taller de Postales Arte integration: easel target, collider, badges, save restore, and rewards', () => {
  const arteTargets = InteractionSystem.getInteractablesForScene('arte');
  const postalTarget = arteTargets.find((t) => t.id === 'postal_studio_arte');
  assert.ok(postalTarget, 'Expected postal_studio_arte target in arte scene');
  assert.equal(postalTarget.type, 'postal_studio');
  assert.equal(postalTarget.payload, 'arte');

  for (const lang of ['es', 'eu', 'en'] as const) {
    const loc = localizeInteractable(postalTarget, lang);
    assert.ok(loc && loc.label.length > 8, `Missing localized postal_studio_arte label in ${lang}`);
    assert.ok(loc.sublabel && loc.sublabel.length > 10);
  }

  const arteColliders = CollisionSystem.getBoxes('arte');
  assert.ok(
    arteColliders.some((b) => b.id === 'art_postal_easel'),
    'Expected art_postal_easel 3D collider in arte scene'
  );

  for (const badgeId of ['postal_artist', 'postal_master']) {
    const badge = BADGE_CATALOG[badgeId];
    assert.ok(badge, `Missing Postal badge ${badgeId}`);
    for (const lang of ['es', 'eu', 'en'] as const) {
      const loc = getLocalizedBadge(badge, lang);
      assert.ok(loc.title.length > 3);
      assert.ok(loc.description.length > 10);
    }
  }

  // Backward-compatible ProgressManager restore
  const legacy = createInitialGameState();
  const raw = JSON.parse(JSON.stringify(legacy));
  delete raw.narrative.postalsCreated;
  delete raw.narrative.postalsExported;
  const restored = ProgressManager.restore(JSON.stringify(raw));
  assert.equal(restored.narrative.postalsCreated, 0);
  assert.equal(restored.narrative.postalsExported, 0);

  // Reward progression: first save unlocks postal_artist; rich GIF export unlocks postal_master
  const initial = createInitialGameState();
  const save1 = applyPostalReward(initial, 'save');
  assert.equal(save1.unlockedArtist, true);
  assert.equal(save1.unlockedMaster, false);
  assert.equal(save1.nextState.narrative.postalsCreated, 1);
  assert.ok(save1.nextState.pedagogical.earnedBadges.includes('postal_artist'));
  assert.equal(save1.xpAwarded, 95);

  const exportGif = applyPostalReward(save1.nextState, 'export', 'gif');
  assert.equal(exportGif.unlockedArtist, false);
  assert.equal(exportGif.unlockedMaster, true);
  assert.equal(exportGif.nextState.narrative.postalsExported, 1);
  assert.ok(exportGif.nextState.pedagogical.earnedBadges.includes('postal_master'));
  assert.equal(exportGif.xpAwarded, 150);

  // Repeat export does not double-award badges
  const exportPng = applyPostalReward(exportGif.nextState, 'export', 'png');
  assert.equal(exportPng.unlockedArtist, false);
  assert.equal(exportPng.unlockedMaster, false);
  assert.equal(exportPng.xpAwarded, 40);
});

test('Gureworld Valley postal stickers, templates, production image paths, and #postal= link codec', () => {
  assert.equal(GUREWORLD_VALLEY_ASSETS.length, 8);
  const manifestIds = new Set(SVG_ASSET_MANIFEST.map((a) => a.id));
  for (const asset of GUREWORLD_VALLEY_ASSETS) {
    assert.ok(manifestIds.has(asset.id), `Valley asset ${asset.id} missing from SVG_ASSET_MANIFEST`);
  }

  // Zero dev-only /src/assets/ paths may remain in production sticker manifest
  for (const entry of SVG_ASSET_MANIFEST) {
    if (entry.imageUrl) {
      assert.ok(
        entry.imageUrl.startsWith('/postals/'),
        `Sticker ${entry.id} has non-production imageUrl: ${entry.imageUrl}`
      );
    }
  }

  assert.equal(GUREWORLD_VALLEY_TEMPLATES.length, 6);
  assert.ok(TEMPLATE_CATEGORIES.some((c) => c.id === 'valle'));
  for (const tpl of GUREWORLD_VALLEY_TEMPLATES) {
    assert.ok(
      TEMPLATES_CATALOG.some((entry) => entry.id === tpl.id),
      `Valley template ${tpl.id} missing from TEMPLATES_CATALOG`
    );
    for (const lang of ['es', 'eu', 'en'] as const) {
      const doc = tpl.build(lang);
      assert.ok(doc.width > 0 && doc.height > 0);
      assert.ok(doc.items.length >= 2, `Template ${tpl.id} (${lang}) should have items`);
    }
  }

  // Shareable #postal= link encode/decode roundtrip with Valley template & stickers
  const sampleDoc = GUREWORLD_VALLEY_TEMPLATES[0].build('eu');
  const encoded = encodeCard(sampleDoc, 'eu');
  assert.ok(encoded && encoded.length > 20, 'Expected compact encoded postcard link');
  const decoded = decodeCard(encoded);
  assert.ok(decoded, 'Expected decodeCard to restore encoded Valley postcard');
  assert.equal(decoded.lang, 'eu');
  assert.equal(decoded.doc.items.length, sampleDoc.items.length);
});

test('Postal Studio editor panels (RightInspector, TextStyles, LeftToolPanel, DesignBar, modals) render cleanly in ES, EU, and EN', () => {
  const noop = () => {};
  const brush = {
    drawTool: 'pencil' as const,
    magicBrush: 'garland' as const,
    shapeKind: 'star' as const,
    color: '#DFC075',
    secondaryColor: '#B91C2E',
    size: 16,
    opacity: 1,
    texture: 0.45,
    smoothing: 0.65,
    symmetric: false,
    density: 1,
    lightsOn: true,
    blinkSpeed: 1.4,
  };
  const tabs = [
    'templates',
    'backgrounds',
    'characters',
    'elements',
    'frames',
    'photos',
    'text',
    'draw',
    'magic',
    'animate',
    'effects',
    'music',
  ] as const;

  for (const lang of ['es', 'eu', 'en'] as const) {
    const doc = GUREWORLD_VALLEY_TEMPLATES[0].build(lang);
    const textItem = doc.items.find((i) => i.type === 'text');
    assert.ok(textItem, `Expected text item in Valley template (${lang})`);

    const welcomeHtml = renderToStaticMarkup(
      React.createElement(WelcomeScreen, {
        lang,
        theme: 'magic',
        onChangeLang: noop,
        onChangeTheme: noop,
        savedProjects: [],
        onCreateBlank: noop,
        onOpenProject: noop,
        onStartFreeDraw: noop,
        onStartWorkshop: noop,
        onStartPhotoCard: noop,
        onOpenProjects: noop,
        onSelectTemplate: noop,
        onExit: noop,
      })
    );
    assert.ok(welcomeHtml.length > 500);

    // Regression guard: RightInspector renders TextStyles when selectedIds is empty
    for (const ids of [[], [textItem.id]]) {
      const inspectorHtml = renderToStaticMarkup(
        React.createElement(RightInspector, {
          lang,
          doc,
          selectedIds: ids,
          open: true,
          onClose: noop,
          onUpdateDocument: noop,
          onAlign: noop,
          onDistribute: noop,
        })
      );
      assert.ok(inspectorHtml.includes('<aside'));

      const barHtml = renderToStaticMarkup(
        React.createElement(DesignBar, {
          lang,
          doc,
          update: noop,
          mode: 'select',
          onMode: noop,
          selectedIds: ids,
          onText: noop,
          onInspect: noop,
        })
      );
      assert.ok(barHtml.includes('design-bar'));
    }

    for (const tab of tabs) {
      const leftHtml = renderToStaticMarkup(
        React.createElement(LeftToolPanel, {
          lang,
          doc,
          activeTab: tab,
          drawerOpen: true,
          onSelectTab: noop,
          onToggleDrawer: noop,
          activeMode: 'select',
          onChangeMode: noop,
          brush,
          onChangeBrush: noop,
          selectedIds: [],
          onApplyTemplate: noop,
          onUpdateDocument: noop,
          onAddSvgAsset: noop,
          onAddText: noop,
          onAddPhoto: noop,
          onAddCollage: noop,
          onLaunchWorkshop: noop,
          onQuickMagic: noop,
          favorites: [],
          onToggleFavorite: noop,
        })
      );
      assert.ok(leftHtml.length > 100, `LeftToolPanel(${tab}, ${lang}) rendered empty`);
    }

    assert.ok(
      renderToStaticMarkup(
        React.createElement(BottomTimelinePanel, {
          lang,
          doc,
          selectedIds: [textItem.id],
          open: true,
          onToggleOpen: noop,
          timeSec: 0,
          isPlaying: false,
          onTogglePlay: noop,
          onSeek: noop,
          onChangeDuration: noop,
          onSelectId: noop,
          onToggleVisibility: noop,
          onToggleLock: noop,
          onMoveLayer: noop,
          onDeleteLayer: noop,
        })
      ).length > 100
    );
    assert.ok(
      renderToStaticMarkup(
        React.createElement(PageStrip, { simple: false, doc, lang, onChange: noop })
      ).length > 20
    );
    assert.ok(
      renderToStaticMarkup(
        React.createElement(KidsTools, {
          lang,
          doc,
          brush,
          selectedId: textItem.id,
          onMode: noop,
          onBrush: noop,
          onSticker: noop,
          onText: noop,
          onUpdateDocument: noop,
        })
      ).length > 100
    );
    assert.ok(
      renderToStaticMarkup(
        React.createElement(SizeDialog, { lang, onClose: noop, onApply: noop })
      ).includes('studio-dialog')
    );
    assert.ok(
      renderToStaticMarkup(
        React.createElement(QuickLook, {
          template: GUREWORLD_VALLEY_TEMPLATES[0],
          lang,
          onClose: noop,
          onEdit: noop,
        })
      ).includes('studio-dialog')
    );
    assert.ok(
      renderToStaticMarkup(
        React.createElement(ExportModal, { lang, doc, onClose: noop })
      ).includes('studio-dialog')
    );
  }
});




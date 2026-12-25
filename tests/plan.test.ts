import test from 'node:test';
import assert from 'node:assert/strict';
import { clearance, footprints, houses, lamps, places, placeIds, propSpots, trails, trees, zones, landmarkSpots } from '../src/world/villagePlan';
import {
  BOUNCE_PADS,
  COLLECTIBLE_STARS,
  CollisionSystem,
  GALTZAGORRI_HIDEOUTS,
  PARKOUR_PLATFORMS,
  TREASURE_CHESTS,
  isDeepWater,
  isOnBridge,
} from '../src/systems/CollisionSystem';
import { SCHOOL_REGISTRY, ALL_DISTRICTS } from '../src/systems/SchoolRegistry';
import { InteractionSystem } from '../src/systems/InteractionSystem';
import { WORLD_NPCS } from '../src/systems/NPCSystem';
import { landings, route } from '../src/systems/WaterSong';

const free = (x: number, z: number, r = 0.48) => {
  const p = CollisionSystem.resolveHorizontal(x, z, 0, r, 'exterior');
  return Math.hypot(p.x - x, p.z - z) < 0.01;
};

test('no two places in the valley overlap', () => {
  for (let i = 0; i < zones.length; i++)
    for (let j = i + 1; j < zones.length; j++) {
      const a = zones[i],
        b = zones[j];
      const gap = Math.hypot(a.x - b.x, a.z - b.z) - a.r - b.r;
      assert.ok(gap > 0.5, `${a.id} and ${b.id} are ${gap.toFixed(1)} m apart`);
    }
  for (const b of footprints)
    for (const o of zones) {
      if (o.id === 'bira-landmark') continue;
      const d = Math.hypot(Math.max(b.minX - o.x, 0, o.x - b.maxX), Math.max(b.minZ - o.z, 0, o.z - b.maxZ));
      assert.ok(d > o.r, `${b.id} stands on ${o.id}`);
    }
  assert.ok(houses.length === footprints.length);
});

test('every trail can be walked from end to end', () => {
  for (const t of trails)
    for (let k = 0; k <= 60; k++) {
      const x = t.from[0] + ((t.to[0] - t.from[0]) * k) / 60,
        z = t.from[1] + ((t.to[1] - t.from[1]) * k) / 60;
      assert.ok(isOnBridge(x, z) || !isDeepWater(x, z), `${t.id} runs into the river`);
      assert.ok(free(x, z, 0.8), `${t.id} is blocked at ${x.toFixed(1)}, ${z.toFixed(1)}`);
    }
});

test('trees, lamps and props stay off the trails', () => {
  for (const [x, z] of trees) assert.ok(clearance(x, z) > 0.9, `tree at ${x.toFixed(1)}, ${z.toFixed(1)}: ${clearance(x, z).toFixed(1)}`);
  for (const [x, z] of lamps) for (const t of trails) {
    const d = Math.hypot(x - t.from[0], z - t.from[1]);
    assert.ok(d > 0.6 && !isDeepWater(x, z));
  }
  for (const p of propSpots) assert.ok(!isDeepWater(p.at[0], p.at[2]), `${p.id} prop is in the river`);
});

test('spawn points, characters and treasures are reachable', () => {
  for (const d of ALL_DISTRICTS) {
    const [x, , z] = d.exteriorReturnPosition;
    assert.ok(free(x, z), `${d.id} return point is blocked`);
    if (d.doorPosition) assert.ok(free(d.doorPosition[0], d.doorPosition[2]), `${d.id} door is blocked`);
  }
  for (const n of WORLD_NPCS.filter((n) => n.scene === 'exterior'))
    for (const [x, , z] of [n.position, ...(n.patrolWaypoints ?? [])]) assert.ok(free(x, z, 0.4), `${n.id} stands inside something at ${x},${z}`);
  landings.forEach(([x, z], i) => {
    assert.ok(free(x, z), `song landing ${i} is blocked`);
    assert.ok(Math.hypot(x - route[i].x, z - route[i].z) <= 3.9, `song landing ${i} is too far`);
  });
  for (const s of COLLECTIBLE_STARS) if (s.y < 2) assert.ok(free(s.x, s.z), `${s.id} is inside something`);
  for (const g of GALTZAGORRI_HIDEOUTS) assert.ok(free(g.x, g.z), `${g.id} is inside something`);
  for (const c of TREASURE_CHESTS) if (!c.position[1]) assert.ok(clearance(c.position[0], c.position[2], ['square', 'arena', 'sonora']) > 0.4, `${c.id} is on something`);
  for (const b of BOUNCE_PADS) if (b.y < 1) assert.ok(free(b.x, b.z), b.id);
  assert.ok(PARKOUR_PLATFORMS.length === 5);
});

test('arches, doors and fast travel agree with the plan', () => {
  for (const id of placeIds) {
    const school = SCHOOL_REGISTRY[id === 'zientzia' ? 'zientzia_gunea' : id];
    assert.deepEqual([school.position[0], school.position[2]], [places[id].x, places[id].z]);
    const door = InteractionSystem.getInteractablesForScene('exterior').find((t) => t.type === 'door_enter' && t.payload === id);
    assert.ok(door, id + ' has no door');
    assert.deepEqual(door.position, school.doorPosition);
    const back = Math.hypot(landmarkSpots[id].x - places[id].x, landmarkSpots[id].z - places[id].z);
    assert.ok(back > 8 && back < 16, `${id} landmark is ${back.toFixed(1)} m away`);
  }
});

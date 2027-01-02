import { ringGuide } from '../src/sky/flight';
import test from 'node:test';
import assert from 'node:assert/strict';
import { home, helipad, airfield, places, valley } from '../src/world/villagePlan';
import { InteractionSystem, localizeInteractable } from '../src/systems/InteractionSystem';
import { around, bearing, callBack, createHeli, fits, savedSpot, stepOff, tend, type Flight } from '../src/world/heli';
import { vehicleById } from '../src/systems/vehicles';
import { courses, isles } from '../src/sky/plan';
import { finishCourse, restoreSky } from '../src/sky/progress';
import { createInitialGameState, ProgressManager } from '../src/systems/ProgressManager';

const person = { x: 100, y: 0, z: 100 };
const near = (x: number, z: number, h: { x: number; y: number; z: number; to?: unknown }, y = 0) => InteractionSystem.findNearest('exterior', x, z, person, undefined, y, h);
const game = (saved?: unknown): Flight => ({ heli: createHeli(saved), own: 'bici', scene: 'exterior', vehicle: 'patinete', hoverboardActive: false, playerPos: { x: 0, y: 0, z: 0 }, playerYaw: 0 });
/** Gets in, goes straight to a place and leaves it there. */
const flyTo = (r: Flight, x: number, y: number, z: number, yaw = 0) => {
  r.vehicle = 'helikoptero';
  r.hoverboardActive = true;
  tend(r, 0.02);
  Object.assign(r.playerPos, { x, y, z });
  r.playerYaw = yaw;
  tend(r, 0.02);
  r.hoverboardActive = false;
};
const wait = (r: Flight, seconds: number) => {
  for (let t = 0; t < seconds; t += 1 / 30) tend(r, 1 / 30);
};

test('it waits on the H at first, without intercepting the plane to Haizealde', () => {
  const { heli } = game();
  assert.deepEqual([heli.x, heli.z], [helipad.x, helipad.z]);
  for (const id of ['valley_heli', 'valley_helipad']) {
    const target = InteractionSystem.getInteractablesForScene('exterior').find((t) => t.id === id)!;
    for (const l of ['es', 'eu', 'en'] as const) assert.ok(localizeInteractable(target, l)?.label);
  }
  const [x, z] = stepOff(heli);
  assert.equal(near(x, z, heli)?.id, 'valley_heli');
  assert.notEqual(near(x, z, heli, 5)?.id, 'valley_heli');
  assert.equal(near(airfield.x + 5.6, airfield.z + 5, heli)?.id, 'valley_airfield');
});

test('it stays where the pilot leaves it, can be taken again there, and the H can call it back', () => {
  const r = game(),
    x = 36, z = 100;
  assert.ok(fits(x, z, 0));
  flyTo(r, x, 0, z, 1);
  wait(r, 5);
  assert.deepEqual([r.heli.x, r.heli.z, r.heli.yaw, r.heli.aboard, r.heli.rpm], [x, z, 1, false, 0]);
  assert.equal(r.vehicle, 'bici', 'the vehicle chosen by the player comes back');
  const [a, b] = stepOff(r.heli);
  assert.equal(near(a, b, r.heli)?.id, 'valley_heli');
  assert.equal(near(helipad.x, helipad.z, r.heli)?.id, 'valley_helipad');
  const again = createHeli(JSON.parse(JSON.stringify(savedSpot(r.heli))));
  assert.deepEqual([again.x, again.z, again.yaw], [x, z, 1]);
  callBack(r.heli);
  assert.notEqual(near(r.heli.x, r.heli.z, r.heli, r.heli.y)?.id, 'valley_heli', 'nobody boards it on its way');
  assert.deepEqual([savedSpot(r.heli).x, savedSpot(r.heli).z], [helipad.x, helipad.z]);
  wait(r, 20);
  assert.deepEqual([r.heli.x, r.heli.y, r.heli.z, r.heli.to], [helipad.x, 0, helipad.z, null]);
});

test('left anywhere, even in mid-air, it always ends where it fits and the pilot can get out and in again', () => {
  const spots = [[0, 0], [valley.river, 0], [valley.river, 50], [places.ku.x, places.ku.z], [home.x, home.z], [0, 136], [-76, -30], ...isles.map((i) => [i.x, i.z, i.y])];
  for (const [x, z, top] of spots)
    for (const y of [top ?? 0, (top ?? 0) + 18]) {
      const r = game();
      flyTo(r, x, y, z);
      wait(r, 30);
      const h = r.heli;
      assert.equal(h.to, null, `still moving at ${x},${z}`);
      assert.ok(fits(h.x, h.z, h.y), `no room at ${x},${z}`);
      assert.ok(Math.hypot(h.x - x, h.z - z) < 24, `${x},${z} went to ${h.x},${h.z}`);
      if (top) assert.equal(h.y, top, 'it stays on its island');
      const [a, b] = stepOff(h),
        p = around(h, a, b, h.y, 0.48);
      assert.ok(Math.hypot(p.x - a, p.z - b) < 1e-6, 'the door is clear');
      assert.equal(near(a, b, h, h.y)?.id, 'valley_heli');
    }
});

test('whoever walks straight into it goes round', () => {
  const r = game();
  flyTo(r, 36, 0, 100);
  wait(r, 1);
  for (const [fx, fz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    let p = { x: 36 - fx * 7, z: 100 - fz * 7 };
    for (let i = 0; i < 400 && (p.x - 36) * fx + (p.z - 100) * fz < 6; i++) {
      const gx = 36 + fx * 7 - p.x, gz = 100 + fz * 7 - p.z, d = Math.hypot(gx, gz);
      p = around(r.heli, p.x + (gx / d) * 0.11, p.z + (gz / d) * 0.11, 0, 0.48);
    }
    assert.ok((p.x - 36) * fx + (p.z - 100) * fz >= 6, `stuck going ${fx},${fz}`);
  }
});

test('older and broken saves keep everything else and find the helicopter on the H', () => {
  const old = createInitialGameState() as unknown as { narrative: Record<string, unknown> };
  old.narrative.vehicle = 'helikoptero';
  old.narrative.playerName = 'Jon';
  let s = ProgressManager.restore(JSON.stringify(old));
  assert.equal(s.narrative.vehicle, undefined);
  assert.equal(s.narrative.playerName, 'Jon');
  assert.equal(createHeli(s.narrative.heli).x, helipad.x);
  old.narrative.vehicle = 'bici';
  for (const bad of [7, null, { x: 1 }, { x: 'a', y: 0, z: 0, yaw: 0 }, { x: 9000, y: 0, z: 0, yaw: 0 }]) {
    old.narrative.heli = bad;
    s = ProgressManager.restore(JSON.stringify(old));
    assert.equal(s.narrative.heli, undefined);
    assert.equal(s.narrative.vehicle, 'bici');
  }
  old.narrative.heli = { x: 30, y: 0, z: 100, yaw: 1 };
  assert.deepEqual(ProgressManager.restore(JSON.stringify(old)).narrative.heli, old.narrative.heli);
});

test('directions follow the map', () => {
  assert.equal(bearing({ x: 0, z: 0 }, { x: 30, z: -30 }, 'es'), 'a 42 m, al noreste');
  assert.equal(bearing({ x: 0, z: 0 }, { x: 0, z: 50 }, 'es'), 'a 50 m, al sur');
  assert.equal(bearing({ x: 0, z: 0 }, { x: -50, z: -1 }, 'en'), '50 m to the west');
});

test('both helicopter routes can be flown at cruise speed and replayed without duplicate rewards', () => {
  const v=vehicleById('helikoptero');
  const legs=courses.filter(c=>c.rotorOnly);
  assert.deepEqual(legs.map(c=>c.id),['posta','soros']);
  assert.deepEqual(legs[0].rings[0],[helipad.x,12,helipad.z]);
  let p=createInitialGameState().pedagogical;
  for (const c of legs) {
    for (let i=1;i<c.rings.length;i++) {
      const [x,y,z]=c.rings[i], [a,b,d]=c.rings[i-1];
      assert.ok(Math.abs(y-b)*v.cruise < v.climb!*Math.hypot(x-a,z-d));
    }
    const result=finishCourse(p,c,30);
    assert.equal(result.gain,3);
    p=result.next;
    assert.equal(finishCourse(p,c,40).gain,0);
    assert.equal(restoreSky(p.sky).courses[c.id],300);
  }
});

test('flight cues follow the camera, include the pilot height, and distinguish above and below',()=>{
  const pos={x:0,y:6,z:0};
  assert.equal(ringGuide(pos,0,[8,7,-8]).angle,Math.PI/4);
  assert.equal(ringGuide(pos,0,[-8,7,-8]).angle,-Math.PI/4);
  assert.ok(Math.abs(ringGuide(pos,Math.PI,[0,7,8]).angle)<1e-8);
  assert.equal(ringGuide(pos,0,[0,10,0]).lift,3);
  assert.equal(ringGuide(pos,0,[0,3,0]).lift,-4);
  assert.equal(ringGuide(pos,0,[0,8,0]).lift,0);
  assert.equal(ringGuide(pos,0,[0,10,0]).near,true);
});

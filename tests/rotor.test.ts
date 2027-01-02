import { ringGuide } from '../src/sky/flight';
import test from 'node:test';
import assert from 'node:assert/strict';
import { atHelipad, helipad, airfield } from '../src/world/villagePlan';
import { InteractionSystem, localizeInteractable } from '../src/systems/InteractionSystem';
import { CollisionSystem } from '../src/systems/CollisionSystem';
import { vehicleById } from '../src/systems/vehicles';
import { courses } from '../src/sky/plan';
import { finishCourse, restoreSky } from '../src/sky/progress';
import { createInitialGameState } from '../src/systems/ProgressManager';

test('walking to the H offers boarding without intercepting the plane to Haizealde', () => {
  const {x,z} = helipad;
  const near = (x:number,z:number,y=0) => InteractionSystem.findNearest('exterior',x,z,{x:100,y:0,z:100},undefined,y);
  for (const dx of [0, 3.2]) {
    const p = CollisionSystem.resolveHorizontal(x+dx,z,0,.48,'exterior');
    assert.ok(Math.hypot(p.x-x-dx,p.z-z)<.1);
    assert.ok(atHelipad({...p,y:0}));
    const target = near(p.x,p.z);
    assert.equal(target?.payload,'helikoptero');
    for (const l of ['es','eu','en'] as const) assert.ok(localizeInteractable(target,l)?.label);
  }
  assert.ok(!atHelipad({x,y:5,z}));
  assert.notEqual(near(x,z,5)?.id,'valley_helipad');
  assert.equal(near(airfield.x+5.6,airfield.z+5)?.id,'valley_airfield');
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

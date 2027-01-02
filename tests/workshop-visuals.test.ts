import test from 'node:test';
import assert from 'node:assert/strict';
import { clockHands, marketSlot, passengerTrain, series, towerProblem, workshopIds } from '../src/quarter/logic/ku';

test('market shelves keep all the goods apart even in a frontal view',()=>{
  for (let n=1;n<=9;n++) {
    const goods=Array.from({length:n},(_,i)=>marketSlot(n,i));
    for (const [i,[x,y,z]] of goods.entries()){
      assert.ok(Math.abs(x)<1.7 && Math.abs(z)<.55);
      for(const [a,b,c] of goods.slice(i+1)){
        assert.ok(Math.abs(a-x)>.6 || Math.abs(b-y)>.56 && Math.abs(c-z)>.7);
      }
    }
  }
});

test('each train has enough passenger cars and its hands show departure',()=>{
  const counts=new Set<number>();
  for (let seed=1;seed<70;seed++) for (const q of series('geltokia',0,seed)){
    const p=q.pic;
    assert.ok(p.is==='train');
    if(p.cars){
      const shape=passengerTrain(p.cars);
      assert.equal(shape.wagons*p.perCar!,q.answer);
      assert.ok((.95+.9*p.cars)*shape.scale<=4.701);
      counts.add(shape.wagons);
    }
    if(p.from) {
      const [h,m]=p.from.split(':').map(Number), hands=clockHands(p.from);
      assert.ok(Math.abs(-hands.minute*30/Math.PI-m)<1e-8);
      assert.ok(Math.abs(-hands.hour*6/Math.PI-((h%12)+m/60))<1e-8);
    }
  }
  assert.deepEqual([...counts].sort(),[3,4,5,6]);
});

test('bar values can always be read from the question at the tower and in the workshop',()=>{
  let found=0;
  for (let seed=1;seed<=30;seed++) for(let floor=0;floor<36;floor++){
    const q=towerProblem(floor,seed);
    if(q.pic.is!=='data')continue;
    const values=q.pic.bars.map(x=>x??'?').join(' · ');
    for(const text of Object.values(q.text)) assert.ok(text.includes(values));
    found++;
  }
  assert.ok(found>50);
  for (const id of workshopIds) for (const level of [0,1,2] as const) {
    for(let seed=1;seed<=80;seed++) for (const q of series(id,level,seed)){
      assert.ok(Number.isFinite(q.answer) && q.answer>=0);
      if(q.pic.is==='data')assert.ok(q.pic.bars.every(b=>b===null||b>0));
    }
  }
});

import { scaffold } from '../src/airmail/hints';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialGameState } from '../src/systems/ProgressManager';
import { dispatch, accepts } from '../src/airmail/dispatch';
import { restoreMail, post, letters, stops } from '../src/airmail/logbook';

test('27 letters in ES, EU and EN have a consistent, reachable solution, with no free partial answers',()=>{
  for(const id of stops) for(const level of [0,1,2]) for(const lang of ['es','eu','en'] as const){
    const q=dispatch(id,level,lang), sol=q.solution;
    assert.deepEqual(sol,dispatch(id,level,'es').solution);
    assert.ok([q.prompt,q.story,q.why,q.clue,...q.tiles].every(s=>s.trim()&&!/undefined|NaN/.test(s)));
    assert.equal(new Set(q.tiles).size,q.tiles.length);
    assert.ok(accepts(q,sol),id+' '+level);
    assert.ok(!accepts(q,sol.slice(1)));
    assert.ok(!accepts(q,[...sol,sol[0]]));
    assert.ok(!accepts(q,[-1,...sol.slice(1)]));
    if(sol.length>1){
      assert.ok(!accepts(q,[sol[1],...sol.slice(1)]));
      assert.equal(accepts(q,[...sol].reverse()),q.kind!=='sequence');
    }
    for (let i=0;i<q.tiles.length;i++) if (!sol.includes(i)) assert.ok(!accepts(q,[i,...sol.slice(1)]));
  }
  assert.throws(()=>dispatch('ku',3,'es'),RangeError);
});

test('each field experiment has one valid pair, and each set of dates is ordered across eras',()=>{
  for(const l of [0,1,2]){
    const garden=dispatch('natura',l,'es');
    const data=garden.tiles.map(s=>s.match(/\d+/g)!.map(Number));
    const valid:number[][]=[];
    for(let i=0;i<4;i++) for(let j=i+1;j<4;j++){
      if(data[i].every((v,k)=>(v!==data[j][k])===(k===l))) valid.push([i,j]);
    }
    assert.deepEqual(valid,[garden.solution]);
    const q=dispatch('historia',l,'en');
    const dates=q.solution.map(i=>parseInt(q.tiles[i])*(q.tiles[i].endsWith('BC')?-1:1));
    assert.deepEqual(dates,[...dates].sort((a,b)=>a-b));
    const weight=dispatch('ku',l,'es'), current=dispatch('zientzia',l,'en');
    assert.equal(weight.tiles[weight.solution[0]],[6,12,18][l]+' kg');
    assert.equal(parseFloat(current.tiles[current.solution[0]]),[3/6,3/12,2*1.5/6][l]);
  }
});

test('air mail is per learner, resumable, bounded and only rewards the next unsolved task',()=>{
  const base=createInitialGameState().pedagogical;
  let p=base;
  assert.equal(letters(p),0);
  assert.deepEqual(restoreMail({ku:99,arte:1,doinu:1.5}),{arte:1});
  assert.equal(post(p,'bira',1),p);
  for(const id of stops) for(const l of [0,1,2]){
    p=post(p,id,l);
    p={...p,airMail:restoreMail(JSON.parse(JSON.stringify(p.airMail)))};
    assert.equal(post(p,id,l),p);
  }
  assert.equal(post(p,'french',3),p);
  assert.equal(letters(p),27);
  assert.equal(letters(base),0);
  assert.equal(p.totalPoints-base.totalPoints,270);
  assert.equal(p.coins-base.coins,45);
});

test('a second error offers a targeted hint in every subject, including swapped tiles',()=>{
  for (const id of stops) for (const l of [0,1,2]) for(const lang of ['es','eu','en'] as const) {
    const q=dispatch(id,l,lang);
    const wrong=q.solution.slice();
    if(q.kind==='sequence') wrong.reverse();
    else wrong[0]=q.tiles.findIndex((_,i)=>!wrong.includes(i));
    assert.ok(!accepts(q,wrong));
    const suggestion=scaffold(id,l,q,wrong,lang);
    assert.ok(suggestion.trim()&&!/NaN|undefined/.test(suggestion));
  }
});

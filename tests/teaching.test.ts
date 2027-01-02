import test from 'node:test';
import assert from 'node:assert/strict';
import { canComplete, bridges, matchedBeats, hasBeat, fits } from '../src/play/model';
import { compare, conversation } from '../src/labs/english';
import { heard, enough, talks } from '../src/french/talks';

test('a bridge hint never promises a solution that needs an extra or repeated piece',()=>{
  for (let l=0;l<3;l++) {
    const {goal,pieces}=bridges[l];
    const walk=(chosen:number[]):boolean=>{
      const possible=chosen.length===goal ? fits(l,chosen) : pieces.map(n=>walk([...chosen,n])).some(Boolean);
      assert.equal(canComplete(l,chosen),possible);
      return possible;
    };
    assert.ok(walk([]));
  }
});

test('two half bars cannot earn the backbeat badge together',()=>{
  const track = [1,0,2,0,0,0,0,0,0,0,0,0,1,0,2,0];
  assert.deepEqual(matchedBeats(track,0),[true,true,false,false]);
  assert.ok(!hasBeat(track));
  track[8]=1;track[10]=2;
  assert.ok(hasBeat(track));
});

test('dialogues accept equivalent requests and distinguish a different meaning or reversed speech',()=>{
  const drink=conversation('cafe',0,0,'es').turns[0];
  assert.ok(compare(drink,'May I have some water, please?').ok);
  assert.ok(!compare(drink,'May I have some milk, please?').ok);
  const line=talks.cafe[0].lines[0];
  assert.ok(heard(line,line.reply)>=enough);
  assert.ok(heard(line,line.reply.split(' ').reverse().join(' '))<enough);
});

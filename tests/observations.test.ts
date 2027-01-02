import test from 'node:test';
import assert from 'node:assert/strict';
import { halls } from '../src/saber/halls';
import { reading } from '../src/saber/reading';
import { machinesOf } from '../src/quarter/content';
import { compost } from '../src/quarter/logic/natura';

test('machine readings describe selected values in all classroom languages', () => {
  const experiments = [
    ...Object.values(halls).flat(),
    ...Object.values(machinesOf).flatMap(m => m!.list), compost
  ];
  const ids = new Set<string>();
  for (const e of experiments) {
    const start = e.dials.map(d => d.start);
    if (!reading(e.id,start,'es')) continue;
    ids.add(e.id);
    for (const v of [start, e.dials.map(d=>d.min), e.dials.map(d=>d.max), ...e.goals.map(g=>g.key)]) {
      for (const lang of ['es','eu','en'] as const) {
        const s = reading(e.id,v,lang);
        assert.ok(s.trim().length, e.id);
        assert.doesNotMatch(s, /undefined|NaN|Infinity|\[object Object\]/, e.id);
      }
    }
  }
  assert.equal(ids.size, 57);
});

test('readings are derived from attempts and preserve equivalent solutions', () => {
  assert.equal(reading('zatiak',[1,3],'es'), '1/3 ≈ 0,33');
  assert.equal(reading('zatiak',[6,8],'en'), '6/8 = 0.75');
  assert.equal(reading('azalera',[8,3],'eu'), 'Azalera 24 · Perimetroa 22');
  assert.match(reading('atomoa',[8,9,10],'es'), /8 − 10 = -2/);
  assert.match(reading('nombres',[9,7],'es'), /quatre-vingt-dix-sept/);
  assert.equal(reading('sagarrak',[0,0],'eu'), 'Nik sagarra jan dut.');
  assert.match(reading('globe',[13,1],'en'), /eight o’clock/);
  assert.match(reading('zootropoa',[8,16],'es'), /2 s$/);
  assert.match(reading('arkua',[10,1,0,8],'es'), /sin andamio/);
  assert.match(reading('erritmoa',[8,4],'es'), /más golpes/);
});

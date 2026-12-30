import test from 'node:test';
import assert from 'node:assert/strict';
import { gestures, phraseKeys, speak, tongues } from '../src/gestures/gestures';
import { restoreAventura } from '../src/aventura/progress';
import { answerAt, newMind, think, type Person } from '../src/figure/brain';

test('every gesture is said and answered in four different languages', () => {
  assert.equal(phraseKeys.length, gestures.length * tongues.length);
  for (const g of gestures) {
    for (const x of [g.say, g.reply]) assert.equal(new Set(tongues.map((t) => x[t])).size, 4, g.id);
    for (const l of ['es', 'eu', 'en'] as const) assert.ok(g.name[l]);
  }
});
test('a phrase pays once, a whole set brings coins, and both are remembered', () => {
  let p = { totalPoints: 0, coins: 0, aventura: restoreAventura() } as Parameters<typeof speak>[0];
  for (const t of tongues) p = speak(p, 'wave', t).next;
  assert.deepEqual([p.totalPoints, p.coins], [12, 6]);
  assert.equal(speak(p, 'wave', 'eu').fresh, false);
  assert.deepEqual(restoreAventura(JSON.parse(JSON.stringify(p.aventura))).said, p.aventura.said);
  assert.deepEqual(restoreAventura({ said: ['x.eu', 'bow.fr'] }).said, ['bow.fr']);
});
test('neighbours answer a gesture once, if they are close enough to see it', () => {
  const who: Person = { x: 0, z: 0, yaw: 0, job: 'read', seed: 1 };
  const run = (px: number) => {
    const m = newMind(who),
      acts: string[] = [];
    m.met = 40;
    for (let i = 0; i < 60 * 9; i++) {
      const { act } = think(m, who, { dt: 1 / 60, px, pz: 0, pace: 0, jumping: false, talking: false, party: i < 100, asked: i < 240 ? { n: 1, back: 'bow' } : null });
      if (acts.at(-1) !== act) acts.push(act);
    }
    return acts;
  };
  assert.equal(run(answerAt - 2).filter((a) => a === 'bow').length, 1);
  assert.equal(run(answerAt + 3).includes('bow'), false);
});

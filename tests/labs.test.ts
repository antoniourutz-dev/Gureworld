/// <reference types="node" />
import test from 'node:test';
import assert from 'node:assert/strict';
import { coast } from '../src/beacon/progress';
import { experiment, adjust, period } from '../src/labs/experiments';
import { conversation, compare, words } from '../src/labs/english';
import {
  labs,
  readLabs,
  ports,
  levels,
  stars,
  medals,
  portStars,
  evidence,
  labRound,
  plan,
  mark,
} from '../src/labs/progress';
import { createInitialGameState } from '../src/systems/ProgressManager';
import { CollisionSystem } from '../src/systems/CollisionSystem';
import { InteractionSystem, portStops } from '../src/systems/InteractionSystem';
import { SCHOOL_REGISTRY } from '../src/systems/SchoolRegistry';
import { studyDay } from '../src/valley/learning';

const today = studyDay(),
  fresh = () => createInitialGameState().pedagogical;
const langs = ['es', 'eu', 'en'] as const;
test('all seven experiments are solvable through their controls in every language and review round', () => {
  for (const id of coast)
    for (const level of levels)
      for (const k of levels) {
        const canonical = experiment(id, level, k, 'es');
        for (const lang of langs) {
          const q = experiment(id, level, k, lang);
          assert.deepEqual(q.example, canonical.example);
          assert.equal(q.correct, canonical.correct);
          assert.ok(q.options[q.correct] && q.reason && q.goal && q.why);
          assert.ok(!q.test(q.start), id + ' starts unfinished');
          assert.doesNotMatch(q.coach(q.start) + q.read(q.start) + q.goal, /NaN|undefined/);
          let v = q.start;
          q.example.forEach((value, i) => {
            if (q.controls[i].values.length) v = adjust(id, q, v, i, value);
            else assert.equal(v[i], value);
          });
          assert.ok(q.test(v), id + ' ' + level + ' ' + lang + ' ' + k);
          assert.deepEqual(v, q.example);
          assert.deepEqual(adjust(id, q, v, 1, 99), v);
          if (id === 'historia') assert.equal(new Set(v).size, 4);
        }
      }
});
test('models accept valid alternatives and check the physical and resource constraints', () => {
  const q = experiment('ku', 2, 0, 'es');
  assert.ok(q.test([3, 2, 2, 3]));
  assert.ok(!q.test([3, 2, 3, 2]));
  assert.ok(!q.test([3, 2, 1, 3]));
  assert.equal(period(3), 2 * period(1));
  const grow = experiment('natura', 0, 0, 'eu');
  assert.ok(grow.test([1, 0, 2]));
  assert.ok(grow.test([1, 0, 3]));
  assert.ok(!grow.test([4, 3, 7]));
  assert.ok(!grow.test([1, 0, 1]));
});
test('27 English scenarios with three turns, alternate replies and distinct comprehension choices', () => {
  for (const id of ports)
    for (const l of levels) {
      const scripts = new Set<string>();
      for (const k of levels)
        for (const lang of langs) {
          const q = conversation(id, l, k, lang);
          assert.equal(q.turns.length, 3);
          assert.ok(q.choices[q.correct] && q.explain);
          assert.equal(new Set(q.choices).size, 3);
          scripts.add(q.turns.map((t) => t.model).join(' '));
          for (const turn of q.turns) {
            assert.ok(turn.tip && turn.meaning && turn.prompt);
            assert.doesNotMatch(turn.model + turn.meaning + q.explain, /undefined/);
            for (const a of [turn.model, ...turn.alternatives]) assert.ok(compare(turn, a.toUpperCase()).ok);
            assert.ok(!compare(turn, '').ok);
            assert.ok(!compare(turn, 'not ' + turn.model).ok);
            assert.ok(!compare(turn, turn.model + ' banana').ok);
          }
        }
      assert.equal(scripts.size, 3, id + ' ' + l);
    }
  assert.deepEqual(words('IT’S 3, please!'), words('It is three please.'));
  assert.ok(!compare(conversation('cafe', 0, 0, 'es').turns[0], 'Can I have some milk please?').ok);
});
test('earned stamps and badges survive reload without collecting English responses or duplicate XP', () => {
  let p = fresh();
  for (const id of labs)
    for (const l of levels) {
      p = mark(p, id, l, 0, true, today, [2, 1]);
      assert.equal(stars(p.labs, id), l + 1);
      assert.equal(mark(p, id, l, 0, true, today), p);
      assert.equal(mark(p, id, l, 1, true, today), p);
    }
  assert.equal(portStars(p.labs), 9);
  assert.equal(medals(p.labs).length, 10);
  assert.equal(p.totalPoints - fresh().totalPoints, 750);
  assert.equal(p.coins - fresh().coins, 150);
  assert.ok(p.earnedBadges.includes('harbour_voice') && p.earnedBadges.includes('lab_explorer'));
  assert.deepEqual(readLabs(p.labs), p.labs);
  assert.ok(!p.labs.cafe![0].draft);
  const unknown = { ...p.labs.cafe![0], transcript: 'private', draft: [3] };
  const restored = readLabs({ route: [unknown, { ...unknown, recall: 55 }] });
  assert.equal(restored.route![1].wins, 0);
  assert.ok(!('transcript' in restored.route![0]));
  assert.ok(!restored.route![0].draft);
  assert.deepEqual(readLabs(), {});
});
test('an assisted attempt remains assisted after reloading and free practice preserves the next check', () => {
  let p = mark(fresh(), 'radio', 1, 0, false, today);
  p = { ...p, labs: readLabs(p.labs) };
  assert.ok(plan(p.labs, today)[0].e.help);
  p = mark(p, 'radio', 1, 0, true, today);
  const e = evidence(p.labs, 'radio', 1);
  assert.equal(e.due, today + 1);
  assert.equal(e.solo, false);
  const early = labRound(e, today),
    due = labRound(e, today + 1);
  assert.notEqual(early, due);
  assert.equal(mark(p, 'radio', 1, early, true, today), p);
  assert.equal(plan(p.labs, today + 1)[0].due, true);
  const next = mark(p, 'radio', 1, due, true, today + 1);
  assert.equal(next.totalPoints, p.totalPoints);
  assert.equal(next.labs.radio![1].recall, 1);
  assert.equal(next.labs.radio![1].due, today + 8);
});
test('the portal, its return path, each port stop and every lab approach are walkable', () => {
  const school = SCHOOL_REGISTRY.english;
  for (const [x, , z] of [school.position, school.doorPosition!, school.exteriorReturnPosition]) {
    assert.deepEqual(CollisionSystem.resolveHorizontal(x, z, 0, 0.48, 'exterior'), { x, z });
  }
  for (const {
    p: [x, , z],
    id,
  } of portStops) {
    assert.deepEqual(CollisionSystem.resolveHorizontal(x, z, 0, 0.48, 'english'), { x, z });
    assert.equal(InteractionSystem.findNearest('english', x, z, { x: 16, y: 1, z: 15 })?.payload, id);
  }
  for (const w of coast) {
    const x = 2.1,
      z = 4.5;
    assert.deepEqual(CollisionSystem.resolveHorizontal(x, z, 0, 0.48, w), { x, z });
    assert.equal(InteractionSystem.findNearest(w, x, z, { x: 10, y: 2, z: 5 })?.type, 'workbench', w);
  }
});

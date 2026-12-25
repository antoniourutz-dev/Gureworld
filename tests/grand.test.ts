import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../src/grand/logic/util';
import { centre, connected, kuWaves, needed, rules, valueOf } from '../src/grand/logic/ku';
import { doinuTunes } from '../src/grand/logic/doinu';
import { biraItems, biraOrder, fits, inside, spots } from '../src/grand/logic/bira';
import { flags, pipTurns, props } from '../src/grand/logic/english';
import { historiaRounds, inOrder, relics } from '../src/grand/logic/historia';
import { artePiece, blank, finished, given, matched, paintCell, spoiled } from '../src/grand/logic/arte';
import { aligned, circuit, live, materials } from '../src/grand/logic/zientzia';
import { chains, diet, linked, naturaWebs, still } from '../src/grand/logic/natura';
import { clear, clues, heading, pay, postRound } from '../src/grand/logic/post';
import { placeIds, places } from '../src/world/villagePlan';
import { grandIds, levelOpen, restoreGrand, scoreGrand } from '../src/grand/progress';
import { modelGeometry, library, type ModelId } from '../src/grand/models';
import { ProgressManager } from '../src/systems/ProgressManager';

const seeds = Array.from({ length: 120 }, (_, i) => i + 1);

test('ku: every wave can be finished, and each label is on the right side of its rule', () => {
  for (const s of seeds)
    for (const level of [0, 1, 2])
      for (const w of kuWaves(level, ['x7', '=1/2', 'prime'], seeded(s))) {
        const ok = w.tiles.flatMap((t, i) => (t.ok && i !== centre ? [i] : []));
        assert.equal(ok.length, needed);
        assert.ok(connected(ok));
        assert.ok(w.tiles.every((t) => t.label && t.label !== 'undefined'));
      }
  for (const r of rules[0]) {
    const n = +r.key.slice(1);
    assert.ok(r.good.every((x) => +x % n === 0) && r.bad.every((x) => +x % n));
  }
  for (const r of rules[1]) {
    const v = valueOf(r.key.slice(1));
    assert.ok(r.good.every((x) => Math.abs(valueOf(x) - v) < 1e-9), r.key);
    assert.ok(r.bad.every((x) => Math.abs(valueOf(x) - v) > 1e-9), r.key);
  }
  for (const r of rules[2]) assert.equal(r.good.filter((x) => r.bad.includes(x)).length, 0, r.key);
});
test('doinu: answers stay on the eight keys and follow their rule', () => {
  for (const s of seeds)
    for (const level of [0, 1, 2])
      for (const t of doinuTunes(level, seeded(s))) {
        assert.ok(t.answer.every((n) => n >= 0 && n < 8));
        assert.equal(t.answer.length, t.heard.length);
        // The key pad only sounds on entry, so a note never repeats at once.
        assert.ok(t.answer.every((n, i) => !i || n !== t.answer[i - 1]));
      }
});
test('bira: every order can be met and no item starts on a goal', () => {
  for (const s of seeds)
    for (const level of [0, 1, 2]) {
      const r = seeded(s),
        items = biraItems(level, r);
      for (const i of items) for (const p of Object.values(spots)) assert.ok(Math.hypot(i.x - p.x, i.z - p.z) > p.r + 0.6);
      for (let k = 0; k < 6; k++) {
        const o = biraOrder(level, items, ['sagar'], r);
        assert.ok(items.filter((i) => fits(o, i)).length >= o.count);
        assert.ok(!/undefined| a el | de el |Lleval/.test(o.line + o.es + o.en));
        assert.ok(inside(o.goal, o.goal.x, o.goal.z) && Math.hypot(o.goal.x, o.goal.z) < 11.4);
        // The goal is not buried in a solid place.
        for (const p of Object.values(spots)) assert.ok(Math.hypot(o.goal.x - p.x, o.goal.z - p.z) + o.goal.r > p.r + 0.6);
      }
    }
});
test('english: traps exist and every target can be reached', () => {
  for (const s of seeds)
    for (const level of [0, 1, 2]) {
      const list = pipTurns(level, [], seeded(s));
      assert.equal(list.length, 7);
      assert.equal(list.filter((t) => !t.says).length, 2);
      assert.ok(list[0].says && list.every((t) => t.says || t.key !== 'still'));
      for (const t of list)
        for (const a of t.acts)
          if (a.kind === 'go') {
            assert.ok(Math.hypot(a.x, a.z) < 11.6, t.key);
            for (const p of Object.values(props)) assert.ok(Math.hypot(a.x - p.x, a.z - p.z) + a.r > p.r + 0.7);
          }
    }
  assert.equal(Object.keys(flags).length, 4);
});
test('historia: dates differ and pieces never arrive already sorted', () => {
  assert.equal(new Set(relics.map((x) => x.year)).size, relics.length);
  for (const s of seeds)
    for (const level of [0, 1, 2])
      for (const set of historiaRounds(level, ['moon'], seeded(s))) {
        assert.equal(new Set(set.map((x) => x.id)).size, set.length);
        assert.ok(!inOrder(set));
      }
});
test('arte: each piece can be painted, and mixing or water behaves', () => {
  for (const s of seeds)
    for (const level of [0, 1, 2]) {
      const p = artePiece(level, seeded(s)),
        cells = blank(p);
      assert.ok(!finished(p, cells));
      p.target.forEach((c, i) => {
        if (given(i)) return;
        for (const b of [1, 2, 4]) if (c & b) cells[i] = paintCell(cells[i], b);
        assert.ok(!spoiled(cells[i], c));
      });
      assert.ok(finished(p, cells));
      assert.equal(matched(p, cells), [6, 7, 8][level]);
    }
  assert.ok(spoiled(1, 6));
  assert.equal(paintCell(3, 8), 0);
});
test('zientzia: every circuit starts open and closes with turns and conductors', () => {
  for (const s of seeds)
    for (const level of [0, 1, 2]) {
      const { tiles, blocks } = circuit(level, [], seeded(s));
      assert.ok(!live(tiles));
      const good = blocks.filter((b) => materials[b].ok);
      assert.equal(blocks.length, new Set(blocks).size);
      for (const t of tiles) {
        if (!t) continue;
        if (t.part === 'gap') t.material = good.pop()!;
        let turns = 0;
        while (!aligned(t)) {
          assert.equal(t.part, 'wire');
          t.turn++;
          assert.ok(++turns < 4);
        }
      }
      assert.ok(live(tiles));
      tiles.find((t) => t?.part === 'gap')!.material = 'wood';
      assert.ok(!live(tiles));
    }
});
test('natura: chains are true and decoys are never a right answer', () => {
  for (const c of chains.flat()) c.forEach((x, i) => i && assert.ok(diet[x].includes(c[i - 1]), x));
  for (const s of seeds)
    for (const level of [0, 1, 2])
      for (const w of naturaWebs(level, ['owl'], seeded(s))) {
        assert.ok(w.others.length >= 2);
        for (const o of w.others) for (const x of w.chain) assert.ok(!linked(o, x), o + x);
        assert.ok(level < 2 || w.chain[w.chain.length - 1] === 'sun');
      }
  assert.equal(still.length, 5);
});
test('post: each letter has one address and pays for care', () => {
  assert.equal(new Set(clues.map((c) => c[0])).size, clues.length);
  for (const id of placeIds) assert.ok(clues.some((c) => c[1] === id), id);
  for (const s of seeds) {
    const list = postRound(['percent'], seeded(s));
    assert.equal(new Set(list.map((l) => l.to)).size, 4);
    let at = { x: 0, z: 0 };
    for (const l of list) {
      if (l.kind === 'compass') assert.ok(clear(at.x, at.z, l.to));
      at = places[l.to];
    }
  }
  assert.equal(heading(0, 0, 'ku').wind, 7);
  assert.equal(heading(0, 0, 'zientzia').wind, 2);
  assert.ok(pay(30, 0) > pay(0, 0) && pay(0, 9) === 20);
});
test('stars only pay for improvement, open levels in order and survive a reload', () => {
  const p = ProgressManager.loadSync().pedagogical;
  assert.ok(levelOpen(p.grand, 'ku', 0) && !levelOpen(p.grand, 'ku', 1));
  const a = scoreGrand(p, { id: 'ku', level: 0, stars: 2, missed: ['x7'], solved: ['x3'] });
  assert.equal(a.gain, 2);
  assert.ok(levelOpen(a.next.grand, 'ku', 1));
  const b = scoreGrand(a.next, { id: 'ku', level: 0, stars: 2, missed: [], solved: ['x7'] });
  assert.equal(b.coins, 0);
  assert.deepEqual(b.next.grand.misses.ku, []);
  assert.deepEqual(restoreGrand(JSON.parse(JSON.stringify(a.next.grand))), a.next.grand);
  assert.deepEqual(restoreGrand({ stars: { ku: [9, -1, 'x'] } } as never).stars.ku, [3, 0, 0]);
  assert.equal(new Set(grandIds).size, 22);
});
test('every model builds as a single coloured mesh', () => {
  for (const id of Object.keys(library) as ModelId[]) {
    const g = modelGeometry(id);
    assert.ok(g.attributes.color && g.attributes.position.count > 20, id);
  }
});

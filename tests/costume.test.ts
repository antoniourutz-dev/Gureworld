import test from 'node:test';
import assert from 'node:assert/strict';
import { eraIds } from '../src/denbora/plan';
import { heroes } from '../src/systems/heroes';
import { covers, dressFor, outfit } from '../src/world/Costume';

test('the player is dressed for every time, and gets their own clothes back', () => {
  for (const hero of heroes) {
    const own = { ...hero.avatar, hat: 'star_crown', extra: 'wings', backpack: 'jet_wings', hand: 'none', shoes: 'none', print: 'stars', trail: 'none' } as never as Parameters<typeof dressFor>[0];
    assert.equal(dressFor(own, null), own);
    const seen = new Set<string>();
    for (const era of eraIds) {
      const d = dressFor(own, era);
      assert.equal(d.era, era);
      assert.ok(d.cut && d.legs && d.sole && d.trim);
      // Nothing of today travels with them…
      for (const k of ['hat', 'extra', 'print', 'hand', 'trail', 'shoes'] as const) assert.equal(d[k], 'none', `${era} ${k}`);
      // …but they are still themselves.
      for (const k of ['gender', 'hairStyle', 'hairColor', 'eyeColor', 'height'] as const) assert.equal(d[k], own[k]);
      seen.add(d.jacketColor + d.cut);
      for (const l of ['es', 'eu', 'en'] as const) assert.ok(outfit(era)[l].length > 20);
    }
    assert.equal(seen.size, eraIds.length);
  }
  assert.ok(covers('ada') && !covers('erroma') && !covers(null));
});

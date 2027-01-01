import test from 'node:test';
import assert from 'node:assert/strict';
import { newCode, words } from '../tools/codes';

test('codes are easy to type and hard to guess', () => {
  assert.equal(new Set(words).size, words.length);
  assert.ok(words.length >= 100);
  for (const w of words) assert.match(w, /^[a-z]{3,11}$/);
  for (let i = 0; i < 500; i++) {
    const c = newCode();
    assert.match(c, /^([a-z]+)-(?!\1-)[a-z]+-\d{4}$/);
    // What gureworld.new_player asks for.
    assert.match(c.replace(/-/g, ''), /^[a-z]{6,40}\d{4}$/);
  }
});

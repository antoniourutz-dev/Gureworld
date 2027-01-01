import test from 'node:test';
import assert from 'node:assert/strict';
import { figures, newCode, words } from '../tools/codes';

test('codes are easy to type and avoid the obvious', () => {
  assert.equal(new Set(words).size, words.length);
  for (const w of words) assert.match(w, /^[a-z]{3,11}$/);
  // What gureworld.new_player asks for.
  for (let i = 0; i < 500; i++) assert.match(newCode('otso').replace('-', ''), /^otso\d{4}$/);
  const turns = [1234, 2014, 1987, 7777, 4829];
  assert.equal(figures(() => turns.shift()!), '4829');
});

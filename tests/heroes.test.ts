import { skyIds } from '../src/sky/plan';
import { crown, decide } from '../src/sky/progress';
import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseHero, cleanName, heroes, nameLimit } from '../src/systems/heroes';
import { ProgressManager, createInitialGameState } from '../src/systems/ProgressManager';
import { vehicleProgress, vehicles } from '../src/systems/vehicles';

test('the six characters match the brief, and nobody tells an age', () => {
  assert.deepEqual(
    heroes.map((h) => [h.avatar.gender, h.avatar.hairStyle]),
    [
      ['chica', 'long'],
      ['chica', 'bob'],
      ['chica', 'long_fringe'],
      ['chico', 'short'],
      ['chica', 'ponytail'],
      ['chico', 'curly'],
    ],
  );
  assert.equal(new Set(heroes.map((h) => h.name)).size, heroes.length);
  for (const h of heroes) {
    assert.ok(!('age' in h));
    assert.doesNotMatch(Object.values(h.look).join(), /\d|años|urte|years/);
  }
  // The two older ones are taller and have a smaller head; going back to a child leaves no trace of it.
  const s = createInitialGameState();
  const grown = chooseHero(s, 'oihan', '');
  assert.ok(grown.narrative.avatar.height! > 1.1 && grown.narrative.avatar.headScale! < 1.2);
  const child = ProgressManager.restore(JSON.stringify(chooseHero(grown, 'rubia', '')));
  assert.equal(child.narrative.avatar.headScale, undefined);
  assert.equal(child.narrative.avatar.skinColor, undefined);
  assert.equal(child.narrative.avatar.cut, undefined);
  assert.ok(heroes[1].avatar.height! < heroes[0].avatar.height!);
});

test('choosing a character keeps progress and equipment, and survives a reload', () => {
  const s = createInitialGameState();
  assert.equal(s.narrative.heroId, undefined);
  s.pedagogical.totalPoints = 320;
  s.narrative.avatar.hat = 'txapela';
  const next = chooseHero(s, 'peque', '  Ane   Miren ');
  assert.equal(next.narrative.playerName, 'Ane Miren');
  assert.equal(next.narrative.avatar.hat, 'txapela');
  assert.equal(next.narrative.avatar.hairStyle, 'bob');
  const back = ProgressManager.restore(JSON.stringify(next));
  assert.equal(back.narrative.heroId, 'peque');
  assert.equal(back.narrative.playerName, 'Ane Miren');
  assert.equal(back.pedagogical.totalPoints, 320);
  assert.equal(chooseHero(s, 'rubio', ' ').narrative.playerName, 'Unax');
});

test('names accept accents and refuse markup or broken saves', () => {
  assert.equal(cleanName('Íñigo Ñ'), 'Íñigo Ñ');
  assert.equal(cleanName('<b>Jon</b>'), 'bJonb');
  assert.ok([...cleanName('x'.repeat(80))].length <= nameLimit);
  const bad = createInitialGameState() as unknown as { narrative: Record<string, unknown> };
  bad.narrative.heroId = 'nobody';
  bad.narrative.playerName = 7;
  const s = ProgressManager.restore(JSON.stringify(bad));
  assert.equal(s.narrative.heroId, undefined);
  assert.equal(s.narrative.playerName, undefined);
});

test('three vehicles are ready from the start, three are earned by exploring and the helicopter is never on the list', () => {
  const s = createInitialGameState();
  const open = () => vehicles.filter((v) => !v.found && vehicleProgress(v, s).open).map((v) => v.id);
  assert.deepEqual(open(), ['patinete', 'bici', 'hegazkina']);
  s.narrative.collectedStars = ['a', 'b', 'c'];
  s.narrative.visitedWorlds = ['ku', 'arte', 'english'];
  assert.equal(open().length, 5);
  for (const id of skyIds) s.pedagogical = decide(s.pedagogical, id, 1);
  assert.equal(open().length, 5, 'eight scales are not enough: the dragon has to grow');
  s.pedagogical = crown(s.pedagogical);
  assert.equal(open().length, 6);
});

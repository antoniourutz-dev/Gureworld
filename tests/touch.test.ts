import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialGameState, ProgressManager } from '../src/systems/ProgressManager';
import { guessTouch } from '../src/ui/useTouch';

test('phones and tablets start with controls on the screen, computers without', () => {
  const pc = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)';
  assert.equal(guessTouch(false, pc), false);
  assert.equal(guessTouch(true, 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari'), true, 'an iPad says it is a Mac');
  assert.equal(guessTouch(false, 'Mozilla/5.0 (Linux; Android 15; SM-S938B)'), true, 'a phone with a pen');
});
test('the saved game says nothing about the controls of a device', () => {
  assert.ok(!('showTouchControls' in createInitialGameState().preferences));
  // Games saved before keep everything else.
  const old = createInitialGameState() as never as { preferences: Record<string, unknown>; pedagogical: { totalPoints: number } };
  old.preferences.showTouchControls = false;
  old.preferences.masterVolume = 0.3;
  old.pedagogical.totalPoints = 120;
  const back = ProgressManager.restore(JSON.stringify(old));
  assert.equal(back.pedagogical.totalPoints, 120);
  assert.equal(back.preferences.masterVolume, 0.3);
});

import { seeded, tx, type Rng, type Text } from '../../grand/logic/util';
import type { AppLanguage } from '../../types/world';
import type { GelaId, RoomNo } from '../plan';
import { act, alone, comets, factory, kitchen, lines, market, moves, unknown, type Sides } from './numbers';
import { atoms, body, even, mirrors, planetarium, pond, reactions, reactor, trace, type Bench } from './science';
import type { Dials, Task } from './types';
import { beltRoom, clockRoom, fetchRoom, gapRoom, placeRoom, type Tongue } from './words';

/** What there is to do in a room. New every time. */
export function tasksOf(id: GelaId, room: RoomNo, lang: AppLanguage, misses: string[], r: Rng = Math.random): Task[] {
  if (id === 'ku') return [() => market(r), () => factory(r, misses), () => kitchen(r), () => unknown(r), () => lines(r), () => comets(r)][room]();
  if (id === 'zientzia') return [() => pond(r, lang), () => body(r, lang), () => planetarium(r, lang), () => mirrors(r), () => atoms(r), reactor][room]();
  const t: Tongue = id;
  return [() => fetchRoom(t, r), () => placeRoom(t, r), () => clockRoom(t, r), () => beltRoom(t, r, misses), () => gapRoom(t, 0, r), () => gapRoom(t, 1, r)][room]();
}
/** Whether the wheels are right, and something more exact to say when they are not. */
export function judge(t: Dials, v: number[]): { ok: boolean; why?: Text } {
  if (t.game === 'mirror') return { ok: trace(t.data.bench as Bench, v).hit };
  if (t.game === 'react') {
    const q = reactions[t.data.n as number];
    if (!even(q, v)) return { ok: false };
    return q.answer.every((a, i) => a === v[i]) ? { ok: true } : { ok: false, why: tx('Está ajustada, pero se puede con números más pequeños.', 'Doituta dago, baina zenbaki txikiagoekin ere egin daiteke.', 'It is balanced, but smaller numbers will do.') };
  }
  return { ok: t.answer.every((a, i) => Math.abs(a - v[i]) < 1e-6) };
}
/** A way to solve the scales, to check that there always is one. */
export function undo(s: Sides): number {
  let n = 0;
  while (!alone(s) && n < 60) {
    const next = (s.b >= 5 && act(s, 'five')) || act(s, 'one') || act(s, 'bag') || act(s, 'half') || act(s, 'third');
    if (!next) return -1;
    s = next;
    n++;
  }
  return alone(s) ? n : -1;
}
export { moves, seeded };

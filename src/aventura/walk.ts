import { places, valley } from '../world/villagePlan';

type P = [number, number];
/** Crossings of the trails. The square is a ring, because the fountain is in the middle. */
const nodes: Record<string, P> = {
  e: [14, 0], se: [9.2, 12.4], s: [0, 14], sw: [-10.2, 10.2], w: [-14, 0], nw: [-10.2, -10.2], n: [0, -14], ne: [8.6, -11.8],
  cross: [60, 0], bank: [68.6, 0], far: [88, 0], mill: [89.6, 5], north: [102, 0], zien: [111, 0], fork: [0, 50], west: [-68, 0],
};
const links: [string, string][] = [['e', 'cross'], ['cross', 'bank'], ['bank', 'far'], ['far', 'mill'], ['far', 'north'], ['north', 'zien'], ['s', 'fork'], ['w', 'west']];
const gates = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne'];
gates.forEach((g, i) => {
  const k = 7.4 / Math.hypot(...nodes[g]);
  nodes['o' + g] = [nodes[g][0] * k, nodes[g][1] * k];
  links.push(['o' + g, g], ['o' + g, 'o' + gates[(i + 1) % 8]]);
});
const from: Record<keyof typeof places, string> = { ku: 'nw', doinu: 'ne', bira: 'sw', natura: 'fork', historia: 'fork', english: 'cross', arte: 'cross', french: 'north', zientzia: 'zien', arcade: 'west' };
for (const id of Object.keys(places) as (keyof typeof places)[]) {
  nodes['to-' + id] = [places[id].at(6)[0], places[id].at(6)[2]];
  links.push([from[id], 'to-' + id]);
}
const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const names = Object.keys(nodes);
/** Closest a straight walk gets to the fountain. */
export function nearFountain(a: P, b: P) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    k = Math.max(0, Math.min(1, -(a[0] * dx + a[1] * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(a[0] + dx * k, a[1] + dz * k);
}
/** Nothing in between: neither the fountain nor the river. */
const clear = (a: P, b: P) => a[0] < valley.river === b[0] < valley.river && (nearFountain(a, b) > 3.9 || Math.min(Math.hypot(...a), Math.hypot(...b)) < 3.9);
/** How to walk between two points of the valley along its trails. Ends at `to`. */
export function route(start: P, to: P): P[] {
  if (dist(start, to) < 14 && clear(start, to)) return [to];
  const cost: Record<string, number> = {},
    back: Record<string, string> = {},
    left = new Set(names);
  // Off the trails is a last resort: it costs double.
  for (const n of names) cost[n] = clear(start, nodes[n]) ? dist(start, nodes[n]) * (onTheWay(start, n) ? 1 : 2) : Infinity;
  while (left.size) {
    const n = [...left].reduce((a, b) => (cost[a] <= cost[b] ? a : b));
    left.delete(n);
    for (const [a, b] of links) {
      const m = a === n ? b : b === n ? a : null;
      if (!m || !left.has(m)) continue;
      const c = cost[n] + dist(nodes[n], nodes[m]);
      if (c < cost[m]) {
        cost[m] = c;
        back[m] = n;
      }
    }
  }
  const end = names.filter((n) => clear(nodes[n], to)).reduce((a, b) => (cost[a] + dist(nodes[a], to) * (onTheWay(to, a) ? 1 : 2) <= cost[b] + dist(nodes[b], to) * (onTheWay(to, b) ? 1 : 2) ? a : b));
  const path: P[] = [to];
  for (let n: string | undefined = end; n; n = back[n]) path.unshift(nodes[n]);
  return path.filter((p, i) => i === path.length - 1 || dist(p, start) > 1.5);
}
/** Standing on one of the trails that leave from this crossing. */
function onTheWay(p: P, n: string) {
  return links.some(([a, b]) => {
    if (a !== n && b !== n) return false;
    const [ax, az] = nodes[a],
      dx = nodes[b][0] - ax,
      dz = nodes[b][1] - az,
      k = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(ax + dx * k - p[0], az + dz * k - p[1]) < 4.5;
  });
}

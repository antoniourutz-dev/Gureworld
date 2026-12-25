import { recallFirst, shuffle, tx, type Rng, type Text } from './util';

export const board = 5;
/** Sides of a tile: 0 north, 1 east, 2 south, 3 west. */
export type Side = 0 | 1 | 2 | 3;
export interface Tile {
  shape: 'straight' | 'corner';
  /** A straight joins turn and turn+2. A corner joins turn and turn+1. */
  turn: number;
  part: 'wire' | 'battery' | 'lamp' | 'gap';
  needs: Side[];
  material: MaterialId | null;
}
export type MaterialId = 'copper' | 'iron' | 'aluminium' | 'graphite' | 'wood' | 'plastic' | 'rubber' | 'glass';
export const materials: Record<MaterialId, { ok: boolean; colour: string; name: Text; why: Text }> = {
  copper: { ok: true, colour: '#d9743a', name: tx('Cobre', 'Kobrea', 'Copper'), why: tx('El cobre es un metal muy buen conductor. Por eso los cables son de cobre.', 'Kobrea oso eroale ona da. Horregatik dira kobrezkoak kableak.', 'Copper conducts very well. That is why wires are made of it.') },
  iron: { ok: true, colour: '#8b98a6', name: tx('Hierro', 'Burdina', 'Iron'), why: tx('El hierro es un metal: conduce la electricidad.', 'Burdina metala da: elektrizitatea eroaten du.', 'Iron is a metal: it conducts electricity.') },
  aluminium: { ok: true, colour: '#d5dee6', name: tx('Aluminio', 'Aluminioa', 'Aluminium'), why: tx('El aluminio conduce bien y pesa poco.', 'Aluminioak ondo eroaten du eta arina da.', 'Aluminium conducts well and is light.') },
  graphite: { ok: true, colour: '#3b3f48', name: tx('Grafito', 'Grafitoa', 'Graphite'), why: tx('El grafito de la mina del lápiz no es metal, ¡pero conduce!', 'Arkatzaren grafitoa ez da metala, baina eroalea da!', 'The graphite in a pencil is not a metal, but it conducts!') },
  wood: { ok: false, colour: '#a8713d', name: tx('Madera', 'Egurra', 'Wood'), why: tx('La madera seca es aislante: no deja pasar la corriente.', 'Egur lehorra isolatzailea da: ez dio korronteari pasatzen uzten.', 'Dry wood is an insulator: it stops the current.') },
  plastic: { ok: false, colour: '#4fb4e8', name: tx('Plástico', 'Plastikoa', 'Plastic'), why: tx('El plástico es aislante. Por eso recubre los cables.', 'Plastikoa isolatzailea da. Horregatik estaltzen ditu kableak.', 'Plastic is an insulator. That is why it covers wires.') },
  rubber: { ok: false, colour: '#50535c', name: tx('Goma', 'Goma', 'Rubber'), why: tx('La goma es aislante. Se usa en guantes de electricista.', 'Goma isolatzailea da. Elektrikarien eskularruetan erabiltzen da.', 'Rubber is an insulator. Electricians wear rubber gloves.') },
  glass: { ok: false, colour: '#a9e4dc', name: tx('Vidrio', 'Beira', 'Glass'), why: tx('El vidrio es aislante a temperatura normal.', 'Beira isolatzailea da tenperatura normalean.', 'Glass is an insulator at normal temperature.') },
};
export const joins = (t: Pick<Tile, 'shape' | 'turn'>): Side[] =>
  [t.turn % 4, (t.turn + (t.shape === 'straight' ? 2 : 1)) % 4].sort() as Side[];
export const aligned = (t: Tile) => joins(t).join() === t.needs.join();
export const live = (tiles: (Tile | null)[]) =>
  tiles.every((t) => !t || (aligned(t) && (t.part !== 'gap' || (!!t.material && materials[t.material].ok))));
const step = [-board, 1, board, -1];

/** A closed loop on the grid: the outline of a random patch of squares. */
function loop(r: Rng, length: number): number[] | null {
  const f = board - 1;
  const patch = new Set([Math.floor(r() * f * f)]);
  for (let tries = 0; tries < 60; tries++) {
    const edges = new Map<string, [number, number]>();
    for (const c of patch) {
      const a = Math.floor(c / f) * board + (c % f);
      for (const [p, q] of [[a, a + 1], [a + 1, a + board + 1], [a + board, a + board + 1], [a, a + board]]) {
        const k = p + ',' + q;
        if (edges.has(k)) edges.delete(k);
        else edges.set(k, [p, q]);
      }
    }
    if (edges.size >= length) {
      const next = new Map<number, number[]>();
      for (const [p, q] of edges.values()) {
        next.set(p, [...(next.get(p) ?? []), q]);
        next.set(q, [...(next.get(q) ?? []), p]);
      }
      if ([...next.values()].some((v) => v.length !== 2)) return null;
      const path = [[...next.keys()][0]];
      let from = -1;
      for (;;) {
        const at = path[path.length - 1],
          to = next.get(at)!.find((n) => n !== from)!;
        if (to === path[0] && path.length > 2) break;
        from = at;
        path.push(to);
      }
      return edges.size === length && path.length === length ? path : null;
    }
    const grow = [...patch].flatMap((c) => {
      const x = c % f,
        y = Math.floor(c / f);
      return [x > 0 && c - 1, x < f - 1 && c + 1, y > 0 && c - f, y < f - 1 && c + f].filter((n): n is number => n !== false && !patch.has(n));
    });
    patch.add(grow[Math.floor(r() * grow.length)]);
  }
  return null;
}
export interface Circuit {
  tiles: (Tile | null)[];
  blocks: MaterialId[];
}
export function circuit(level: number, misses: string[], r: Rng): Circuit {
  const lamps = level === 2 ? 2 : 1,
    gaps = level ? 2 : 1;
  for (;;) {
    const path = loop(r, [10, 12, 14][level]);
    if (!path) continue;
    const tiles: Circuit['tiles'] = Array(board * board).fill(null);
    path.forEach((at, i) => {
      const before = path[(i + path.length - 1) % path.length],
        after = path[(i + 1) % path.length];
      const needs = [step.indexOf(before - at), step.indexOf(after - at)].sort() as Side[];
      const straight = needs[1] - needs[0] === 2;
      tiles[at] = { shape: straight ? 'straight' : 'corner', turn: straight ? needs[0] : needs[0] === 0 && needs[1] === 3 ? 3 : needs[0], part: 'wire', needs, material: null };
    });
    const straights = shuffle(r, path.filter((at) => tiles[at]!.shape === 'straight'));
    if (straights.length < 1 + lamps + gaps) continue;
    straights.slice(0, 1 + lamps + gaps).forEach((at, i) => (tiles[at]!.part = i === 0 ? 'battery' : i <= lamps ? 'lamp' : 'gap'));
    // Every loose wire starts turned the wrong way.
    for (const t of tiles) if (t?.part === 'wire') t.turn += t.shape === 'straight' ? 1 : 1 + Math.floor(r() * 3);
    const ids = Object.keys(materials) as MaterialId[];
    const good = recallFirst(r, ids.filter((m) => materials[m].ok), (m) => m, misses, gaps),
      bad = recallFirst(r, ids.filter((m) => !materials[m].ok), (m) => m, misses, 3);
    return { tiles, blocks: shuffle(r, [...good, ...bad]) };
  }
}

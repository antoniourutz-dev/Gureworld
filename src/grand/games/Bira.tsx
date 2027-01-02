import { useEffect, useMemo, useRef, useState } from 'react';
import { biraItems, biraOrder, colours, fits, inside, spots, things, type Order, type Spot } from '../logic/bira';
import { tx } from '../logic/util';
import { burst, cheer, Deck, Goal, Label, Model, oops, useLater, type GameProps } from '../Kit';
import { openStage } from '../stage';
import { say, show } from '../store';
import { useCarry } from '../useCarry';

const turns = 6;
/** Follow orders in Basque by carrying things around a clearing. */
export function Bira({ rt, level, misses, round, lang }: GameProps) {
  const [items] = useState(() => biraItems(level, Math.random).map((i) => ({ ...i, fixed: false })));
  const start = useMemo(() => items.map(({ x, z }) => ({ x, z })), []);
  const [order, setOrder] = useState<Order>(() => biraOrder(level, items, misses, Math.random));
  const [n, setN] = useState(0);
  const later = useLater();
  const placed = useRef<number[]>([]);
  const busy = useRef(false);
  const slip = useRef(false);
  const list = Object.entries(spots) as [Spot, (typeof spots)[Spot]][];
  useEffect(() => openStage({ rim: 11.6, spawn: [0, 3.9], lift: 1.15, posts: list.map(([, s]) => ({ x: s.x, z: s.z, r: s.r })) }), []);
  useEffect(() => {
    show({ prompt: order.line, help: order[lang === 'en' ? 'en' : 'es'], voice: 'eu-ES', step: n, total: turns, row: order.count > 1 ? Array.from({ length: order.count }, () => ({ label: '', color: colours[order.colour].hex, on: false })) : [] });
    say(order.line, 'eu-ES');
  }, [order]);
  const goals = level === 1 ? [{ x: 0, z: 0, r: 1.9 }, ...list.flatMap(([, s]) => [1, -1].map((d) => ({ x: s.x, z: s.z + d * (s.r + 1.15), r: 1.35 })))] : list.map(([, s]) => ({ x: s.x, z: s.z, r: s.r + 1.6 }));

  const { slot } = useCarry(rt, items, round.t(tx('Dejar aquí', 'Utzi hemen', 'Put it here')), (i, x, z) => {
    if (busy.current) return;
    // Being anywhere in the ring counts, not just the exact point in front.
    const p = rt.current.playerPos;
    const at = (g: Order['goal']) => inside(g, x, z) || inside(g, p.x, p.z);
    const it = items[i],
      right = fits(order, it),
      here = at(order.goal);
    if (right && here) {
      it.fixed = true;
      placed.current.push(i);
      burst(rt, it.x, it.z, colours[it.colour].hex);
      if (placed.current.length < order.count) {
        cheer(rt);
        show({ row: Array.from({ length: order.count }, (_, k) => ({ label: '', color: colours[order.colour].hex, on: k < placed.current.length })) });
        return;
      }
      busy.current = true;
      if (!slip.current) {
        round.good(it.thing);
        round.good(it.colour);
      }
      cheer(rt, true);
      round.note(true, `${order.line} = ${order[lang === 'en' ? 'en' : 'es']}`);
      later(2, () => {
        if (n + 1 === turns) return round.end();
        for (const k of placed.current) Object.assign(items[k], start[k], { fixed: false });
        placed.current = [];
        busy.current = slip.current = false;
        setN(n + 1);
        setOrder(biraOrder(level, items, [...misses, ...round.missed], Math.random));
      });
      return;
    }
    if (!here && !goals.some(at)) return;
    // Putting back something picked up by accident is not an answer.
    if (Math.hypot(x - start[i].x, z - start[i].z) < 2.2) return;
    slip.current = true;
    oops();
    const word = lang === 'en' ? 'en' : 'es';
    if (it.thing !== order.thing)
      round.bad(order.thing, `${it.thing} = ${things[it.thing][word]} · ${order.thing} = ${things[order.thing][word]}`);
    else if (it.colour !== order.colour)
      round.bad(order.colour, `${it.colour} = ${colours[it.colour][word]} · ${order.colour} = ${colours[order.colour][word]}`);
    else round.bad('place', round.t(tx('La cosa es correcta, pero el sitio no. Lee el final de la frase.', 'Gauza zuzena da, baina lekua ez. Irakurri esaldiaren amaiera.', 'Right thing, wrong place. Read the end of the sentence.')));
    Object.assign(it, start[i]);
  });
  return (
    <>
      <Deck id="bira" />
      {goals.map((g, i) => (
        <Goal key={i} {...g} color="#fff6c9" />
      ))}
      {list.map(([id, s]) => (
        <group key={id} position={[s.x, 0, s.z]}>
          <Model id={id} />
          <Label text={id} position={[0, id === 'zuhaitz' ? 5 : id === 'etxe' ? 4 : 2.9, 0]} bg="#0d6b5f" size={0.8} />
        </group>
      ))}
      {items.map((it, i) => (
        <group key={it.id} ref={slot(i)} position={[it.x, 0, it.z]}>
          <Model id={it.thing} color={colours[it.colour].hex} scale={1.15} />
        </group>
      ))}
    </>
  );
}
export const biraHow = tx(
  'Lee la orden en euskera, recoge la cosa correcta y déjala en su sitio. Si no entiendes algo, pide la traducción.',
  'Irakurri agindua, hartu gauza zuzena eta utzi bere lekuan.',
  'Read the order in Basque, pick up the right thing and put it in its place. Ask for the translation if you need it.',
);

import { pick, shuffle, tx, type Rng } from '../../grand/logic/util';
import type { Belt, Carry, Dials, Scales, Task } from './types';

/** Numbers that add up to the goal, plus some that get in the way. */
function parcels(r: Rng, goal: number, size: number, max: number) {
  const list: number[] = [];
  let left = goal;
  for (let i = size; i > 1; i--) {
    const lo = Math.max(1, left - max * (i - 1)),
      hi = Math.min(max, left - (i - 1));
    const n = lo + Math.floor(r() * (hi - lo + 1));
    list.push(n);
    left -= n;
  }
  return [...list, left];
}
/** Room 1: boxes of apples that add up to what the customer wants. */
export function market(r: Rng): Task[] {
  const plan: [number, number, number][] = [[6 + Math.floor(r() * 4), 2, 0], [11 + Math.floor(r() * 4), 2, 0], [16 + Math.floor(r() * 5), 3, 0], [17 + Math.floor(r() * 4), 2, 5 + Math.floor(r() * 3)]];
  return plan.map(([goal, size, from], k): Carry => {
    const good = parcels(r, goal - from, size, 9),
      more = Array.from({ length: 6 - size }, () => 1 + Math.floor(r() * 8));
    return {
      kind: 'carry',
      mode: 'sum',
      key: 'sum' + k,
      ask: from ? tx(`Ya hay ${from} manzanas. Completa hasta ${goal}.`, `Badaude ${from} sagar. Osatu ${goal} arte.`, `There are ${from} apples already. Make it ${goal}.`) : tx(`Pon justo ${goal} manzanas en la balanza.`, `Jarri zehazki ${goal} sagar balantzan.`, `Put exactly ${goal} apples on the scales.`),
      why: tx(`Te has pasado de ${goal}. Cuenta lo que llevas antes de añadir.`, `${goal} baino gehiago da. Zenbatu gehitu aurretik.`, `That is more than ${goal}. Count what you have before adding.`),
      things: shuffle(r, [...good, ...more]).map((n, i) => ({ id: 'c' + i, shape: 'apples', n, text: String(n) })),
      spots: [{ id: 'pan', take: [], cap: 9 }],
      need: 0,
      goal,
      from,
      unit: 1,
      scene: 'apples',
    };
  });
}
/** Room 2: products, multiples and divisions on the belt. */
export function factory(r: Rng, misses: string[]): Task[] {
  const a = pick(r, [[24, 36, 42], [18, 24, 32], [36, 48, 56], [30, 42, 63]]);
  const ways = (n: number) => [2, 3, 4, 5, 6, 7, 8, 9].filter((x) => n % x === 0 && n / x >= 2 && n / x <= 9).map((x) => [x, n / x] as const);
  const products = [0, 1, 2].flatMap((b) => shuffle(r, ways(a[b])).slice(0, 2).map(([x, y]) => ({ text: `${x} × ${y}`, bin: b, why: tx(`${x} × ${y} = ${a[b]}`, `${x} × ${y} = ${a[b]}`, `${x} × ${y} = ${a[b]}`) })));
  const [p, q] = pick(r, [[6, 7], [7, 8], [4, 9], [3, 8]] as const);
  const only = (k: number, not: number) => shuffle(r, [2, 3, 4, 5, 6, 7, 8, 9].map((x) => x * k).filter((n) => n % not)).slice(0, 2);
  const neither = shuffle(r, Array.from({ length: 60 }, (_, i) => i + 12).filter((n) => n % p && n % q)).slice(0, 2);
  const multiples = [...only(p, q).map((n) => ({ text: String(n), bin: 0, why: tx(`${n} = ${p} × ${n / p}`, `${n} = ${p} × ${n / p}`, `${n} = ${p} × ${n / p}`) })), ...only(q, p).map((n) => ({ text: String(n), bin: 1, why: tx(`${n} = ${q} × ${n / q}`, `${n} = ${q} × ${n / q}`, `${n} = ${q} × ${n / q}`) })), ...neither.map((n) => ({ text: String(n), bin: 2, why: tx(`${n} no está en la tabla del ${p} ni en la del ${q}.`, `${n} ez dago ${p} eta ${q} zenbakien tauletan.`, `${n} is not in the ${p} or ${q} times table.`) }))];
  const quotients = pick(r, [[6, 7, 8], [5, 7, 9], [4, 6, 9]]);
  const divisions = quotients.flatMap((n, b) => shuffle(r, [3, 4, 6, 7, 8, 9]).slice(0, 2).map((x) => ({ text: `${n * x} : ${x}`, bin: b, why: tx(`${n} × ${x} = ${n * x}`, `${n} × ${x} = ${n * x}`, `${n} × ${x} = ${n * x}`) })));
  const same = (n: number) => tx(String(n), String(n), String(n));
  const belts: Belt[] = [
    { kind: 'belt', key: 'products', ask: tx('¿Cuánto da cada caja?', 'Zenbat da kutxa bakoitza?', 'What does each box make?'), why: tx('', '', ''), bins: a.map(same), items: shuffle(r, products) },
    { kind: 'belt', key: 'multiples', ask: tx('¿En qué tabla está cada número?', 'Zein taulatan dago zenbaki bakoitza?', 'Which times table is each number in?'), why: tx('', '', ''), bins: [tx(`Tabla del ${p}`, `${p} taula`, `${p} times`), tx(`Tabla del ${q}`, `${q} taula`, `${q} times`), tx('Ninguna', 'Bat ere ez', 'Neither')], items: shuffle(r, multiples) },
    { kind: 'belt', key: 'divisions', ask: tx('¿A cuánto tocan?', 'Zenbat bakoitzari?', 'How many each?'), why: tx('', '', ''), bins: quotients.map(same), items: shuffle(r, divisions) },
  ];
  return belts.sort((x, y) => Number(misses.includes(y.key)) - Number(misses.includes(x.key)));
}
/** Room 3: jars that fill the pot just enough. Everything is counted in small equal parts. */
export function kitchen(r: Rng): Task[] {
  type Jar = [string, number];
  const sets: { unit: number; goal: [string, number]; good: Jar[]; more: Jar[]; hint: [string, string, string] }[] = [
    pick(r, [
      { unit: 8, goal: ['3/4', 6], good: [['1/2', 4], ['1/4', 2]], more: [['1/8', 1], ['3/8', 3], ['5/8', 5]], hint: ['1/2 son 2/4', '1/2 = 2/4', '1/2 is 2/4'] },
      { unit: 8, goal: ['7/8', 7], good: [['1/2', 4], ['3/8', 3]], more: [['1/4', 2], ['1/8', 1], ['3/4', 6]], hint: ['1/2 son 4/8', '1/2 = 4/8', '1/2 is 4/8'] },
    ]),
    pick(r, [
      { unit: 12, goal: ['5/6', 10], good: [['1/2', 6], ['1/3', 4]], more: [['1/4', 3], ['1/6', 2], ['2/3', 8]], hint: ['1/2 son 3/6 y 1/3 son 2/6', '1/2 = 3/6, 1/3 = 2/6', '1/2 is 3/6 and 1/3 is 2/6'] },
      { unit: 12, goal: ['7/12', 7], good: [['1/3', 4], ['1/4', 3]], more: [['1/2', 6], ['1/6', 2], ['3/4', 9]], hint: ['1/3 son 4/12 y 1/4 son 3/12', '1/3 = 4/12, 1/4 = 3/12', '1/3 is 4/12 and 1/4 is 3/12'] },
    ]),
    pick(r, [
      { unit: 20, goal: ['1', 20], good: [['0,5', 10], ['1/4', 5], ['25 %', 5]], more: [['3/10', 6], ['0,45', 9], ['60 %', 12]], hint: ['25 % es 1/4, y 0,5 es la mitad', '% 25 = 1/4 eta 0,5 = erdia', '25% is 1/4, and 0.5 is a half'] },
      { unit: 20, goal: ['0,9', 18], good: [['1/2', 10], ['20 %', 4], ['1/5', 4]], more: [['0,35', 7], ['3/4', 15], ['15 %', 3]], hint: ['20 % es lo mismo que 1/5', '% 20 = 1/5', '20% is the same as 1/5'] },
    ]),
    pick(r, [
      { unit: 12, goal: ['1 y 1/4', 15], good: [['2/3', 8], ['1/3', 4], ['1/4', 3]], more: [['5/6', 10], ['1/2', 6], ['3/4', 9]], hint: ['2/3 y 1/3 hacen un entero', '2/3 + 1/3 = oso bat', '2/3 and 1/3 make a whole'] },
      { unit: 12, goal: ['1 y 1/6', 14], good: [['3/4', 9], ['1/4', 3], ['1/6', 2]], more: [['2/3', 8], ['5/6', 10], ['1/2', 6]], hint: ['3/4 y 1/4 hacen un entero', '3/4 + 1/4 = oso bat', '3/4 and 1/4 make a whole'] },
    ]),
  ];
  return sets.map((s, k): Carry => ({
    kind: 'carry',
    mode: 'sum',
    key: 'frac' + k,
    ask: tx(`Llena la olla hasta ${s.goal[0]} de litro.`, `Bete lapikoa ${s.goal[0].replace(' y ', ' eta ')} litro arte.`, `Fill the pot to ${s.goal[0].replace(' y ', ' and ')} of a litre.`),
    why: tx(`Te has pasado. Pista: ${s.hint[0]}.`, `Gehiegi da. Pista: ${s.hint[1]}.`, `Too much. Clue: ${s.hint[2]}.`),
    things: shuffle(r, [...s.good, ...s.more]).map(([text, n], i) => ({ id: 'j' + i, shape: 'jar', text, n })),
    spots: [{ id: 'pan', take: [], cap: 9 }],
    need: 0,
    goal: s.goal[1],
    from: 0,
    unit: s.unit,
    scene: 'pot',
  }));
}
/** Room 4: equations to undo on a pair of scales. */
export function unknown(r: Rng): Task[] {
  const x = shuffle(r, [2, 3, 4, 5]);
  const make = (k: number, a: number, b: number, c: number, v: number): Scales => {
    const d = (a - c) * v + b,
      side = (n: number, m: number) => [n ? (n === 1 ? 'x' : n + 'x') : '', m ? String(m) : ''].filter(Boolean).join(' + ');
    const eq = `${side(a, b)} = ${side(c, d)}`;
    return { kind: 'scales', key: 'eq' + k, a, b, c, d, ask: tx(`Deja una sola bolsa en un platillo: ${eq}`, `Utzi poltsa bakarra plater batean: ${eq}`, `Leave a single bag on one side: ${eq}`), why: tx('Lo que hagas en un platillo hay que hacerlo también en el otro.', 'Plater batean egiten duzuna bestean ere egin behar da.', 'Whatever you do on one side must be done on the other.'), fact: tx(`x = ${v}. Cada bolsa pesa ${v}.`, `x = ${v}. Poltsa bakoitzak ${v} pisatzen du.`, `x = ${v}. Each bag weighs ${v}.`) };
  };
  return [make(0, 1, 2 + Math.floor(r() * 4), 0, x[0]), make(1, pick(r, [2, 3]), 1 + Math.floor(r() * 4), 0, x[1]), make(2, 2, 1 + Math.floor(r() * 4), 1, x[2]), make(3, pick(r, [4, 5]), 1 + Math.floor(r() * 3), 2, x[3])];
}
export type Move = 'one' | 'five' | 'bag' | 'half' | 'third';
export const moves: Move[] = ['one', 'five', 'bag', 'half', 'third'];
export type Sides = { a: number; b: number; c: number; d: number };
/** The same thing done on both sides, or null when it cannot be done. */
export function act(s: Sides, m: Move): Sides | null {
  const cut = m === 'one' ? 1 : m === 'five' ? 5 : 0;
  if (cut) return s.b >= cut && s.d >= cut ? { ...s, b: s.b - cut, d: s.d - cut } : null;
  if (m === 'bag') return s.a >= 1 && s.c >= 1 ? { ...s, a: s.a - 1, c: s.c - 1 } : null;
  const k = m === 'half' ? 2 : 3;
  return [s.a, s.b, s.c, s.d].every((n) => n % k === 0) ? { a: s.a / k, b: s.b / k, c: s.c / k, d: s.d / k } : null;
}
export const alone = (s: Sides) => s.a === 1 && s.b === 0 && s.c === 0;

const num = (n: number) => String(n).replace('.', ',').replace('-', '−');
const plus = (n: number) => (n === 0 ? '' : n > 0 ? ` + ${num(n)}` : ` − ${num(-n)}`);
export const lineText = (m: number, n: number) => `y = ${m === 0 ? num(n) : `${m === 1 ? '' : m === -1 ? '−' : num(m)}x${plus(n)}`}`;
const wheel = (es: string, eu: string, en: string, min: number, max: number, step: number, start: number) => ({ name: tx(es, eu, en), min, max, step, start });
const other = (r: Rng, answer: number, min: number, max: number, step: number) => {
  const all = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step).filter((v) => Math.abs(v - answer) >= step * 2 && Math.abs(v - answer) <= step * 5);
  return all.length ? pick(r, all) : min === answer ? max : min;
};
/** Room 5: a beam of light as a straight line. */
export function lines(r: Rng): Task[] {
  const inside = (m: number, n: number, xs: number[]) => xs.filter((x) => Number.isInteger(m * x + n) && Math.abs(m * x + n) <= 5);
  const make = (k: number, m: number, n: number, guide?: [number, number]): Dials => {
    const xs = inside(m, n, [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]);
    const two = guide ? [pick(r, xs)] : [xs[Math.floor(r() * (xs.length / 2))], xs[xs.length - 1 - Math.floor(r() * (xs.length / 2 - 0.5))]];
    const pts = two.map((x) => [x, m * x + n]);
    const where = pts.map(([x, y]) => `(${num(x)}, ${num(y)})`).join(' ');
    return {
      kind: 'dials',
      game: 'line',
      key: 'line' + k,
      ask: guide ? tx(`Traza la paralela a ${lineText(...guide)} que pasa por ${where}.`, `Marraztu ${lineText(...guide)} zuzenaren paraleloa, ${where} puntutik.`, `Draw the parallel to ${lineText(...guide)} through ${where}.`) : tx(`Haz pasar la luz por ${where}.`, `Pasarazi argia ${where} puntuetatik.`, `Send the light through ${where}.`),
      why: guide ? tx('Dos rectas paralelas tienen la misma pendiente m.', 'Zuzen paraleloek malda bera dute (m).', 'Parallel lines have the same slope m.') : tx('La pendiente m es cuánto sube y por cada paso de x; n es la altura cuando x = 0.', 'Malda (m): x-ren urrats bakoitzeko zenbat igotzen den y; n: altuera x = 0 denean.', 'The slope m is how much y rises for each step of x; n is the height when x = 0.'),
      fact: tx(lineText(m, n), lineText(m, n), lineText(m, n)),
      dials: [wheel('Pendiente m', 'Malda m', 'Slope m', -3, 3, 0.5, other(r, m, -3, 3, 0.5)), wheel('Altura n', 'Altuera n', 'Height n', -4, 4, 1, other(r, n, -4, 4, 1))],
      answer: [m, n],
      data: { points: pts, guide },
    };
  };
  const m3 = pick(r, [1, 2, -1]);
  return [make(0, pick(r, [1, 2]), pick(r, [-2, -1, 1, 2])), make(1, pick(r, [-1, -2]), pick(r, [-1, 1, 2, 3])), make(2, pick(r, [0.5, -0.5]), pick(r, [-2, 1, 2])), make(3, m3, pick(r, [-3, -2]), [m3, pick(r, [1, 2])])];
}
/** Room 6: a comet that follows a parabola, y = a(x − h)² + k. */
export function comets(r: Rng): Task[] {
  const show = (a: number, h: number, k: number) => `y = ${a === -1 ? '−' : a === 1 ? '' : num(a)}(x${h ? plus(-h) : ''})²${plus(k)}`;
  const make = (key: number, a: number, h: number, k: number, mode: 'vertex' | 'roots' | 'open'): Dials => {
    const s = Math.sqrt(-k / a),
      b = -2 * a * h,
      c = a * h * h + k;
    const open = `y = ${a === -1 ? '−' : a === 1 ? '' : num(a)}x²${b ? ` ${b > 0 ? '+' : '−'} ${Math.abs(b) === 1 ? '' : num(Math.abs(b))}x` : ''}${plus(c)}`;
    return {
      kind: 'dials',
      game: 'arc',
      key: 'arc' + key,
      ask: mode === 'vertex' ? tx(`El cometa debe llegar a su punto más alto en (${num(h)}, ${num(k)}) y caer en x = ${num(h + s)}.`, `Kometaren punturik altuena (${num(h)}, ${num(k)}) da, eta x = ${num(h + s)} puntuan erortzen da.`, `The comet must peak at (${num(h)}, ${num(k)}) and land at x = ${num(h + s)}.`) : mode === 'roots' ? tx(`Sale de x = ${num(h - s)}, cae en x = ${num(h + s)} y sube hasta ${num(k)}.`, `x = ${num(h - s)} puntutik irten, x = ${num(h + s)} puntuan erori eta ${num(k)} arte igo.`, `It leaves x = ${num(h - s)}, lands at x = ${num(h + s)} and climbs to ${num(k)}.`) : tx(`Lanza el cometa ${open}`, `Jaurti kometa hau: ${open}`, `Launch the comet ${open}`),
      why: mode === 'open' ? tx('El vértice está en h = −b / 2a. Con esa x se calcula la altura k.', 'Erpina: h = −b / 2a. x horrekin kalkulatu k altuera.', 'The vertex is at h = −b / 2a. Put that x in to get the height k.') : tx('h y k son el punto más alto. Cuanto más negativa es a, más cerrada es la curva.', 'h eta k punturik altuena dira. Zenbat eta negatiboagoa a, orduan eta itxiagoa.', 'h and k are the highest point. The more negative a is, the narrower the curve.'),
      fact: tx(show(a, h, k), show(a, h, k), show(a, h, k)),
      dials: [wheel('Abertura a', 'Irekidura a', 'Width a', -2, -0.5, 0.5, a === -1 ? -2 : -1), wheel('Centro h', 'Erdia h', 'Centre h', -3, 3, 1, other(r, h, -3, 3, 1)), wheel('Altura k', 'Altuera k', 'Height k', 1, 8, 1, other(r, k, 1, 8, 1))],
      answer: [a, h, k],
      data: { rings: mode === 'open' ? [] : mode === 'vertex' ? [[h, k], [h + s, 0]] : [[h - s, 0], [h + s, 0]] },
    };
  };
  const side = () => pick(r, [-2, -1, 1, 2]);
  return [make(0, -1, side(), 4, 'vertex'), make(1, pick(r, [-0.5, -2]), side(), 8, 'vertex'), make(2, -1, pick(r, [-1, 0, 1]), 4, 'roots'), make(3, -1, pick(r, [1, 2]), pick(r, [4, 5, 6]), 'open')];
}

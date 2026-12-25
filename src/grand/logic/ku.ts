import { pick, recallFirst, shuffle, tx, type Rng, type Text } from './util';

export const side = 5;
export const needed = 6;
export interface Wave {
  key: string;
  prompt: Text;
  /** Explains the idea when a tile breaks. */
  why: (label: string) => Text;
  tiles: { label: string; ok: boolean }[];
}
interface Rule {
  key: string;
  prompt: Text;
  good: string[];
  bad: string[];
  why: Wave['why'];
}
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const isPrime = (n: number) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d);

function times(n: number): Rule {
  const top = range(1, n * 12);
  return {
    key: 'x' + n,
    prompt: tx(`Múltiplos de ${n}`, `${n}ren multiploak`, `Multiples of ${n}`),
    good: range(2, 12).map((k) => String(k * n)),
    bad: top.filter((x) => x % n && x > n).map(String),
    why: (l) => {
      const q = Math.floor(+l / n);
      return tx(
        `${n} × ${q} = ${n * q} y ${n} × ${q + 1} = ${n * (q + 1)}. El ${l} se queda en medio.`,
        `${n} × ${q} = ${n * q} eta ${n} × ${q + 1} = ${n * (q + 1)}. ${l} tartean dago.`,
        `${n} × ${q} = ${n * q} and ${n} × ${q + 1} = ${n * (q + 1)}. ${l} falls in between.`,
      );
    },
  };
}

/** Labels use a decimal comma, as taught in Spain. */
export function valueOf(label: string) {
  if (label.includes('/')) {
    const [a, b] = label.split('/').map(Number);
    return a / b;
  }
  return label.endsWith('%') ? Number(label.slice(0, -1)) / 100 : Number(label.replace(',', '.'));
}
const forms: Record<string, string[]> = {
  '1/2': ['2/4', '3/6', '4/8', '5/10', '6/12', '0,5', '50%', '7/14'],
  '1/4': ['2/8', '3/12', '4/16', '5/20', '0,25', '25%', '6/24'],
  '3/4': ['6/8', '9/12', '12/16', '15/20', '0,75', '75%', '18/24'],
  '1/5': ['2/10', '3/15', '4/20', '5/25', '0,2', '20%', '10/50'],
  '2/5': ['4/10', '6/15', '8/20', '10/25', '0,4', '40%', '20/50'],
  '1/10': ['2/20', '3/30', '5/50', '10/100', '0,1', '10%', '4/40'],
};
function equals(target: string): Rule {
  const v = valueOf(target);
  return {
    key: '=' + target,
    prompt: tx(`Vale lo mismo que ${target}`, `${target}ren balio bera du`, `Same value as ${target}`),
    good: forms[target],
    bad: Object.entries(forms).flatMap(([k, f]) => (valueOf(k) === v ? [] : f)),
    why: (l) => {
      const p = Math.round(valueOf(l) * 100),
        q = Math.round(v * 100);
      return tx(`${l} es el ${p} %, pero ${target} es el ${q} %.`, `${l} % ${p} da, baina ${target} % ${q} da.`, `${l} is ${p}%, but ${target} is ${q}%.`);
    },
  };
}
const special: Rule[] = [
  {
    key: 'prime',
    prompt: tx('Números primos', 'Zenbaki lehenak', 'Prime numbers'),
    good: range(2, 60).filter(isPrime).map(String),
    bad: range(4, 60).filter((n) => !isPrime(n)).map(String),
    why: (l) => {
      const d = range(2, +l).find((k) => +l % k === 0)!;
      return tx(`${l} = ${d} × ${+l / d}. Un primo solo se divide entre 1 y él mismo.`, `${l} = ${d} × ${+l / d}. Zenbaki lehenak bi zatitzaile baino ez ditu.`, `${l} = ${d} × ${+l / d}. A prime only divides by 1 and itself.`);
    },
  },
  {
    key: 'square',
    prompt: tx('Cuadrados perfectos', 'Karratu perfektuak', 'Perfect squares'),
    good: range(2, 12).map((n) => String(n * n)),
    bad: range(5, 140).filter((n) => !Number.isInteger(Math.sqrt(n))).map(String),
    why: (l) => {
      const q = Math.floor(Math.sqrt(+l));
      return tx(`${q}² = ${q * q} y ${q + 1}² = ${(q + 1) ** 2}. ${l} no es un cuadrado.`, `${q}² = ${q * q} eta ${q + 1}² = ${(q + 1) ** 2}. ${l} ez da karratua.`, `${q}² = ${q * q} and ${q + 1}² = ${(q + 1) ** 2}. ${l} is not a square.`);
    },
  },
  ...[24, 36, 48, 60].map(
    (n): Rule => ({
      key: 'div' + n,
      prompt: tx(`Divisores de ${n}`, `${n}ren zatitzaileak`, `Factors of ${n}`),
      good: range(2, n).filter((d) => n % d === 0).map(String),
      bad: range(5, n - 1).filter((d) => n % d).map(String),
      why: (l) => tx(`${n} ÷ ${l} no da exacto: sobran ${n % +l}.`, `${n} ÷ ${l} ez da zehatza: ${n % +l} soberan.`, `${n} ÷ ${l} leaves a remainder of ${n % +l}.`),
    }),
  ),
];
export const rules: Rule[][] = [range(3, 9).map(times), Object.keys(forms).map(equals), special];

const near = (a: number, b: number) => {
  const dx = Math.abs((a % side) - (b % side)),
    dz = Math.abs(Math.floor(a / side) - Math.floor(b / side));
  return Math.max(dx, dz) <= 2 && dx + dz <= 3;
};
export const centre = (side * side - 1) / 2;
/** Every right tile can be reached from the centre with jumps between right tiles. */
export function connected(ok: number[]) {
  const seen = new Set([centre]),
    queue = [centre];
  while (queue.length) {
    const at = queue.pop()!;
    for (const n of ok)
      if (!seen.has(n) && near(at, n)) {
        seen.add(n);
        queue.push(n);
      }
  }
  return ok.every((n) => seen.has(n));
}
export function makeWave(rule: Rule, r: Rng): Wave {
  const spots = range(0, side * side - 1).filter((n) => n !== centre);
  let ok = shuffle(r, spots).slice(0, needed);
  while (!connected(ok)) ok = shuffle(r, spots).slice(0, needed);
  const good = shuffle(r, rule.good),
    bad = shuffle(r, [...new Set(rule.bad)]);
  return {
    key: rule.key,
    prompt: rule.prompt,
    why: rule.why,
    tiles: range(0, side * side - 1).map((n) =>
      n === centre ? { label: '★', ok: true } : ok.includes(n) ? { label: good.pop()!, ok: true } : { label: bad.pop() ?? pick(r, rule.bad), ok: false },
    ),
  };
}
export const kuWaves = (level: number, misses: string[], r: Rng, n = 4) =>
  recallFirst(r, rules[level], (x) => x.key, misses, n).map((rule) => makeWave(rule, r));

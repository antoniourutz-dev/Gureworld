import { askFor, lampNames, type Ask, type LampId } from '../aventura/lamps';
import { lampIds } from '../aventura/progress';
import { seeded, tx, type Text } from '../grand/logic/util';
import { artists } from '../grand/logic/artistak';
import { facts } from '../grand/logic/facts';
import { wordsHall } from '../quarter/logic/french';
import { ages } from '../quarter/logic/historia';
import { energy } from '../quarter/logic/zientzia';
import { halls } from '../saber/halls';
import type { AppLanguage } from '../types/world';
import { finds } from '../viaje/finds';
import { lessons, words } from './lessons';

export interface Answer {
  title: Text;
  text: Text;
  /** A lesson that can be opened from here. */
  lamp?: LampId;
}
/** Small words that say nothing about what is being asked. */
const empty = new Set('que es el la los las un una de del en y a al como por para se me mi tu lo cual cuando donde quien son hay esta este porque the of an is are what how why do does to in it my your when where who which zer da dira nola zergatik eta ere bat non nor noiz zein du duen dago daude hau hori fue era eran fueron was were did izan zen ziren'.split(' '));
export const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9%]+/g, ' ')
    .trim();
/** Same word with other endings: plurals and the Basque article and cases. */
/** One letter wrong, missing or too many. */
function typo(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1 || a === b) return a === b;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1);
}
const alike = (a: string, b: string) => a === b || (a.length > 5 && b.length > 5 && typo(a, b)) || (a.length > 3 && b.length > 3 && (a.startsWith(b.slice(0, Math.max(4, b.length - 2))) || b.startsWith(a.slice(0, Math.max(4, a.length - 2)))));

interface Entry extends Answer {
  keys: string[];
  title_: string[];
  body: string[];
}
let index: Entry[] | null = null;
const every = (t: Text) => plain(`${t.es} ${t.eu} ${t.en}`).split(' ');
function build(): Entry[] {
  const out: Entry[] = [];
  const add = (a: Answer, keys = '') => out.push({ ...a, keys: plain(keys).split(' ').filter(Boolean), title_: every(a.title), body: every(a.text) });
  for (const w of words) add({ title: w.title, text: w.text }, w.keys);
  for (const id of lampIds) add({ title: lampNames[id], text: lessons[id].what, lamp: id });
  for (const f of finds) add({ title: f.name, text: f.fact });
  for (const a of artists) add({ title: tx(a.name, a.name, a.name), text: a.fact });
  for (const f of Object.values(facts).flat(2)) add({ title: f.ask, text: tx(`${f.options[0].es}. ${f.why.es}`, `${f.options[0].eu}. ${f.why.eu}`, `${f.options[0].en}. ${f.why.en}`) });
  for (const hall of [...Object.values(halls), ages, energy, wordsHall]) for (const e of hall) e.cards.forEach((c) => add({ title: e.name, text: c }));
  return out;
}
const same = (s: string) => tx(s, s, s);
/** A sum typed by the pupil: Kimu shows a way of thinking it, not only the result. */
export function reckon(q: string): Answer | null {
  const m = q.replace(/,/g, '.').match(/(\d{1,4})\s*(\+|-|−|–|x|X|×|\*|por|bider|times|:|÷|\/|entre|zati)\s*(\d{1,4})(?![\d.])/);
  if (!m) return null;
  const [a, b] = [Number(m[1]), Number(m[3])],
    op = '+'.includes(m[2]) ? '+' : '-−–'.includes(m[2]) ? '−' : /^(x|X|×|\*|por|bider|times)$/.test(m[2]) ? '×' : '÷',
    title = same(`${a} ${op} ${b}`);
  if (op === '×') {
    const [s, l] = a < b ? [a, b] : [b, a];
    if (l < 11 && s > 5) return { title, text: same(`${s} × 5 = ${s * 5} · ${s} × ${l - 5} = ${s * (l - 5)} · ${s * 5} + ${s * (l - 5)} = ${s * l}`) };
    if (l > 10 && l % 10) return { title, text: same(`${s} × ${l - (l % 10)} = ${s * (l - (l % 10))} · ${s} × ${l % 10} = ${s * (l % 10)} · ${s * (l - (l % 10))} + ${s * (l % 10)} = ${s * l}`) };
    return { title, text: tx(`Es sumar ${l} ${s} veces. ${s} × ${l} = ${s * l}`, `${l} zenbakia ${s} aldiz batzea da. ${s} × ${l} = ${s * l}`, `It is adding ${l} ${s} times. ${s} × ${l} = ${s * l}`) };
  }
  if (op === '+') {
    const u = b % 10 && a % 10 ? 10 - (a % 10) : 0;
    return { title, text: u && b > u ? tx(`Salta a la decena: ${a} + ${u} = ${a + u}. Faltan ${b - u}: ${a + b}`, `Egin salto hamarrekora: ${a} + ${u} = ${a + u}. ${b - u} falta dira: ${a + b}`, `Jump to the ten: ${a} + ${u} = ${a + u}. ${b - u} more: ${a + b}`) : same(`${a} + ${b} = ${a + b}`) };
  }
  if (op === '−') return { title, text: a >= b ? tx(`Cuenta desde ${b} hasta ${a}: hay ${a - b}.`, `Zenbatu gora, ${b} → ${a}: ${a - b} dira.`, `Count from ${b} up to ${a}: that is ${a - b}.`) : tx(`Pasa del cero: baja ${a} hasta 0 y ${b - a} más: −${b - a}`, `Zerotik behera doa: ${a} jaitsi 0raino eta ${b - a} gehiago: −${b - a}`, `It goes below zero: down ${a} to 0, then ${b - a} more: −${b - a}`) };
  if (!b) return { title, text: tx('Entre cero no se puede: no hay a quién repartir.', 'Zerorekin ezin da zatitu: ez dago nori banatu.', 'You cannot divide by zero: there is nobody to share with.') };
  if (a < b) return { title, text: lessonOf('zatiki'), lamp: 'zatiki' };
  const q0 = Math.floor(a / b),
    r = a % b;
  return { title, text: r ? tx(`${b} × ${q0} = ${b * q0}. Da ${q0} y sobran ${r}.`, `${b} × ${q0} = ${b * q0}. ${q0} da eta ${r} soberan.`, `${b} × ${q0} = ${b * q0}. It is ${q0} with ${r} left over.`) : tx(`¿${b} por cuánto da ${a}? ${b} × ${q0} = ${a}`, `${b} bider zenbat da ${a}? ${b} × ${q0} = ${a}`, `${b} times what is ${a}? ${b} × ${q0} = ${a}`) };
}
const lessonOf = (id: LampId) => lessons[id].what;
/** Looks for an answer in everything the game teaches. It never makes one up. */
export function consult(question: string, max = 3): Answer[] {
  const sum = reckon(question);
  if (sum) return [sum];
  index ??= build();
  const all = plain(question).split(' ').filter(Boolean),
    q = all.filter((w) => !empty.has(w) && (w.length > 1 || /\d/.test(w)));
  if (!q.length) return [];
  const has = (l: string[], w: string) => (l.includes(w) ? 1 : l.some((x) => alike(x, w)) ? 0.7 : 0);
  const got = index
    .map((e) => {
      let s = 0,
        hit = 0;
      for (const w of q) {
        const n = Math.max(has(e.keys, w) * 5, has(e.title_, w) * 4, has(e.body, w) * 1.3);
        if (n) hit++;
        s += n;
      }
      return { e, s: (s * hit) / q.length };
    })
    .filter((x) => x.s > 1.1)
    .sort((a, b) => b.s - a.s);
  const best = got[0]?.s ?? 0,
    seen = new Set<string>();
  return got
    .filter((x) => x.s > best * 0.45 && !seen.has(x.e.title.es) && seen.add(x.e.title.es))
    .slice(0, max)
    .map(({ e }) => ({ title: e.title, text: e.text, lamp: e.lamp }));
}
/** Another question of the same kind, already solved. Never the one on the screen. */
export function example(lamp: LampId, level: number, not: string | undefined, n: number, lang: AppLanguage): Ask {
  let a = askFor(lamp, level, seeded(n * 97 + 11));
  for (let i = 1; i < 40 && (a.sound || a.voice || a.text[lang] === not || (not && a.options[a.right][lang] === '')); i++) a = askFor(lamp, level, seeded(n * 97 + 11 + i * 13));
  return a;
}
export { lampNames, lessons };
export const lost = tx('Eso todavía no lo sé. Prueba con una sola palabra, como «marea» o «fracción», o pregunta a una persona mayor.', 'Hori oraindik ez dakit. Probatu hitz bakar batekin, «marea» edo «zatikia» adibidez, edo galdetu heldu bati.', 'I do not know that one yet. Try a single word, like “tide” or “fraction”, or ask a grown-up.');

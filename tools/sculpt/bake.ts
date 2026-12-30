// Sculpts every body, head and hairdo and writes them to public/figure. Run: npx tsx tools/sculpt/bake.ts [names...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'fflate';
import { cloths, jointNames, type Cloth, type Cut, type Joint } from '../../src/figure/mesh';
import { band, belt, boots, boxes, digits, garment, hand, hemOf, inArm, inLeg, lacing, metal, neck, ribs, scarf, scarfTail, sole, straps, trousers, zip } from './body';
import { bell, clamp, light, mesh, step, type Box, type Field, type Mesh } from './field';
import { beard, brow, decal, face, hair, styles, type Hair, type HairField } from './head';

const out = new URL('../../public/figure/', import.meta.url);
mkdirSync(out, { recursive: true });
const only = process.argv.slice(2),
  wanted = (n: string) => !only.length || only.some((o) => n.startsWith(o));

type Kind = 'f32' | 'u16' | 'i8' | 'u8' | 'u32';
interface Part {
  name: string;
  count: number;
  lo: number[];
  size: number;
  groups?: number[][];
  extra?: unknown;
  attrs: Record<string, { k: Kind; n: number; at: number; len: number }>;
}
/** Everything about a sculpture in one small file. */
class Crate {
  parts: Part[] = [];
  data: Uint8Array[] = [];
  length = 0;
  put(a: ArrayBufferView) {
    const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength),
      at = this.length,
      pad = (4 - (b.length % 4)) % 4;
    this.data.push(b, new Uint8Array(pad));
    this.length += b.length + pad;
    return at;
  }
  add(name: string, m: Mesh, more: Record<string, { k: Kind; n: number; v: ArrayLike<number> }> = {}, groups?: number[][], extra?: unknown) {
    const lo = [1e9, 1e9, 1e9],
      hi = [-1e9, -1e9, -1e9];
    m.p.forEach((v, i) => ((lo[i % 3] = Math.min(lo[i % 3], v)), (hi[i % 3] = Math.max(hi[i % 3], v))));
    const size = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]),
      count = m.p.length / 3,
      attrs: Part['attrs'] = {};
    const set = (k: string, kind: Kind, n: number, v: ArrayLike<number>) => {
      const T = { f32: Float32Array, u16: Uint16Array, i8: Int8Array, u8: Uint8Array, u32: Uint32Array }[kind],
        a = T.from(v);
      attrs[k] = { k: kind, n, at: this.put(a), len: a.length };
    };
    set('position', 'u16', 3, Array.from(m.p, (v, i) => Math.round(((v - lo[i % 3]) / size) * 65535)));
    set('normal', 'i8', 3, Array.from(m.n, (v) => Math.round(clamp(v, -1, 1) * 127)));
    for (const k in more) set(k, more[k].k, more[k].n, more[k].v);
    set('index', count < 65536 ? 'u16' : 'u32', 1, m.i);
    this.parts.push({ name, count, lo, size, groups, extra, attrs });
  }
  save(file: string) {
    const head = new TextEncoder().encode(JSON.stringify(this.parts)),
      all = new Uint8Array(4 + head.length + ((4 - (head.length % 4)) % 4) + this.length);
    new DataView(all.buffer).setUint32(0, all.length - this.length - 4, true);
    all.set(head, 4);
    all.fill(32, 4 + head.length, all.length - this.length);
    let at = all.length - this.length;
    for (const d of this.data) (all.set(d, at), (at += d.length));
    const z = gzipSync(all, { level: 9 });
    writeFileSync(new URL(file, out), z);
    console.log(file, `${(z.length / 1024).toFixed(0)} KB`, this.parts.map((p) => `${p.name}: ${p.attrs.index.len / 3}`).join(', '));
  }
}

type W = Partial<Record<Joint, number>>;
/** Which bones pull a point. Seams between bones are wide, so nothing creases like paper. */
function weigh(cloth: Cloth, x: number, y: number, z: number): W {
  const S = x < 0 ? 'L' : 'R';
  const [lx, t] = inArm(x, y),
    [gx, h] = inLeg(x, y);
  const j = (n: string) => `${n}${S}` as Joint;
  const legs = (k: number): W => {
    // Both thighs share the middle of the seat.
    const right = step(-0.035, 0.035, x),
      knee = step(0.407 + 0.048, 0.407 - 0.048, h),
      foot = step(0.165, 0.098, h);
    const w: W = { body: 1 - k };
    for (const [q, p] of [['L', 1 - right], ['R', right]] as const) {
      w[`leg${q}`] = k * p * (1 - knee);
      w[`knee${q}`] = k * p * knee * (1 - foot);
      w[`foot${q}`] = k * p * knee * foot;
    }
    return w;
  };
  if (cloth === 'trousers' || cloth === 'boots') return legs(step(0.785, 0.63, h));
  if (cloth === 'leather' && y < 0.4) return legs(1);
  if (cloth === 'trim' && y < 0.35) return legs(1);
  const trunk = (): W => {
    if (y < 0.79) {
      // Hems follow the thighs a little, so a stride pushes the cloth.
      const k = clamp((0.79 - y) / 0.2) ** 0.6 * (0.4 + 0.13 * step(-0.06, 0.08, z)),
        side = 0.5 + 0.5 * clamp(x / 0.14, -1, 1);
      return { body: 1 - k, legL: k * (1 - side), legR: k * side };
    }
    const c = step(0.82, 1.0, y);
    return { body: 1 - c, chest: c };
  };
  const off = Math.hypot(lx, z);
  const arm = cloth === 'skin' && Math.abs(x) < 0.12 ? 0 : step(-0.055, 0.105, t) * (t > 0.2 && off < 0.13 ? 1 : step(0.18, 0.09, off));
  if (arm < 0.002) return trunk();
  const w = trunk();
  for (const k in w) w[k as Joint]! *= 1 - arm;
  const elbow = step(0.234 - 0.05, 0.234 + 0.05, t),
    wrist = step(0.402, 0.455, t);
  w[j('arm')] = arm * (1 - elbow);
  w[j('elbow')] = arm * elbow * (1 - wrist);
  let palm = arm * elbow * wrist;
  if (cloth === 'skin' && palm > 0) {
    // Thumb first, then the fingers past the knuckles
    const own = digits(lx, t, z),
      thumb = own.thumb * step(0.478, 0.516, t + (z - 0.045) * 0.4);
    w[j('thumb')] = palm * thumb;
    palm *= 1 - thumb;
    const past = step(0.523, 0.552, t),
      far = step(0.562, 0.6, t),
      first = own.first;
    w[j(first ? 'index' : 'grip')] = palm * past * (1 - far);
    w[j(first ? 'tip' : 'curl')] = palm * past * far;
    palm *= 1 - past;
  }
  w[j('hand')] = palm;
  return w;
}
const pack = (w: W) => {
  const e = (Object.entries(w) as [Joint, number][]).filter(([, v]) => v > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4),
    sum = e.reduce((s, [, v]) => s + v, 0);
  while (e.length < 4) e.push(['body', 0]);
  const q = e.map(([, v]) => Math.round((v / sum) * 255));
  q[0] += 255 - q.reduce((a, b) => a + b, 0);
  return [e.map(([n]) => jointNames.indexOf(n)), q];
};
const near = { jacket: 5600, trousers: 1700, boots: 1500, skin: 2900, trim: 1500, leather: 900, accent: 1500, metal: 260 },
  far = { jacket: 1300, trousers: 420, boots: 380, skin: 560, trim: 160, leather: 200, accent: 220, metal: 24 };
const join2 = (list: Mesh[]): Mesh => {
  const p: number[] = [], n: number[] = [], i: number[] = [];
  for (const m of list) {
    const o = p.length / 3;
    for (const v of m.p) p.push(v);
    for (const v of m.n) n.push(v);
    for (const v of m.i) i.push(v + o);
  }
  return { p: new Float32Array(p), n: new Float32Array(n), i: new Uint32Array(i) };
};
async function person(cut: Cut) {
  const coat = garment(cut);
  const all: Field = (x, y, z) => Math.min(coat(x, y, z), y < 0.92 ? trousers(x, y, z) : 1, y < 0.34 ? Math.min(boots(x, y, z), sole(x, y, z)) : 1, Math.abs(x) > 0.36 ? hand(x, y, z) : 1, y > 1.28 && Math.abs(x) < 0.15 ? neck(x, y, z) : 1);
  // Trousers stay under the coat.
  const legs: Field = (x, y, z) => Math.max(trousers(x, y, z), y > hemOf[cut] + 0.05 ? coat(x, y, z) + 0.007 - 0.1 * step(hemOf[cut] + 0.12, hemOf[cut] + 0.05, y) : -1);
  const both = (b: Box): Box[] => [b, [-b[3], b[1], b[2], -b[0], b[4], b[5]]];
  const cuff = boxes.arm(1, 0.38, 0.43, 0.075);
  const make = async (c: Cloth, n: number, lod: 0 | 1): Promise<Mesh> => {
    const e = lod ? 0.004 : 0.0007,
      g = lod ? 1.5 : 1;
    const each = async (f: Field, list: Box[], cell: number, err = e) => join2(await Promise.all(list.map((b) => mesh(f, b, cell * g, Math.round(n / list.length), err))));
    switch (c) {
      case 'jacket':
        return each(coat, [boxes.coat(cut)], 0.0058);
      case 'trousers':
        return each(legs, [[-0.32, 0.14, -0.2, 0.32, 0.93, 0.2]], 0.0075);
      case 'boots':
        return each(boots, both([0.02, 0.0, -0.13, 0.31, 0.31, 0.24]), 0.0052);
      case 'leather':
        return join2([await each(sole, both([0.02, -0.03, -0.14, 0.31, 0.07, 0.25]), 0.0042), ...(cut === 'tunic' || cut === 'dress' || cut === 'gown' ? [await mesh(belt(coat), [-0.24, 0.76, -0.2, 0.24, 0.84, 0.2], 0.0045, lod ? 80 : 420, e)] : [])]);
      case 'skin':
        return join2([await mesh(hand, boxes.arm(1), 0.0033, Math.round(n * 0.45), e * 0.8), await mesh(hand, boxes.arm(-1), 0.0033, Math.round(n * 0.45), e * 0.8), await mesh(neck, [-0.09, 1.28, -0.1, 0.09, 1.55, 0.09], 0.008, Math.round(n * 0.1), e)]);
      case 'accent':
        return join2([await each(ribs(cut), both(cuff), 0.0038, lod ? 0.003 : 0.0005), ...(cut === 'jacket' ? [await mesh(ribs(cut), [-0.24, 0.65, -0.2, 0.24, 0.73, 0.2], 0.0042, Math.round(n * 0.45), lod ? 0.003 : 0.0005)] : cut === 'coat' ? [] : [await mesh(band(coat, cut), [-0.5, hemOf[cut] - 0.02, -0.5, 0.5, hemOf[cut] + 0.07, 0.5], 0.005, Math.round(n * 0.5), lod ? 0.003 : 0.0006)])]);
      case 'trim':
        return join2([await each(lacing, both([0.02, 0.04, -0.14, 0.32, 0.3, 0.17]), lod ? 0.006 : 0.0036, lod ? 0.004 : 0.0009), await mesh(zip(coat, cut), [-0.025, 0.65, 0.05, 0.03, 1.4, 0.26], 0.0027, lod ? 24 : 420, lod ? 0.003 : 0.0004)]);
      case 'metal':
        return mesh(metal(coat, cut), [-0.15, 0.66, 0.05, 0.15, 1.38, 0.27], 0.0032, n, lod ? 0.003 : 0.0005);
    }
  };
  for (const lod of [0, 1] as const) {
    const parts: Mesh[] = [],
      groups: number[][] = [],
      si: number[] = [],
      sw: number[] = [],
      sh: number[] = [];
    let at = 0;
    const box = new Crate();
    for (const [g, c] of cloths.entries()) {
      const m = await make(c, (lod ? far : near)[c], lod);
      groups.push([at, m.i.length, g]);
      at += m.i.length;
      parts.push(m);
      for (let i = 0; i < m.p.length; i += 3) {
        const [x, y, z] = [m.p[i], m.p[i + 1], m.p[i + 2]],
          [a, b] = pack(weigh(c, x, y, z));
        si.push(...a);
        sw.push(...b);
        sh.push(Math.round(255 * light(all, x, y, z, [m.n[i], m.n[i + 1], m.n[i + 2]])));
      }
    }
    box.add(lod ? 'far' : 'near', join2(parts), { skinIndex: { k: 'u8', n: 4, v: si }, skinWeight: { k: 'u8', n: 4, v: sw }, light: { k: 'u8', n: 1, v: sh } }, groups);
    // Straps do not bend: they ride on the chest.
    const s = lod ? null : await mesh(straps(garment(cut, false)), [-0.17, 0.95, -0.26, 0.17, 1.47, 0.27], 0.0036, 1500, 0.0003);
    if (s) box.add('straps', s, { light: { k: 'u8', n: 1, v: shade(s, all).map((v) => 170 + v / 3) } });
    box.save(`body-${cut}-${lod ? 'far' : 'near'}.bin`);
  }
}
const shade = (m: Mesh, f: Field, reach?: number) => Array.from({ length: m.p.length / 3 }, (_, i) => Math.round(255 * light(f, m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2], [m.n[i * 3], m.n[i * 3 + 1], m.n[i * 3 + 2]], reach)));

async function heads() {
  const c = new Crate();
  const m = await mesh(face, [-0.27, -0.29, -0.26, 0.27, 0.27, 0.26], 0.0056, 4600, 0.0002);
  const tint: number[] = [];
  for (let i = 0; i < m.p.length; i += 3) {
    const [x, y, z] = [m.p[i], m.p[i + 1], m.p[i + 2]],
      u = Math.abs(x);
    // Warm cheeks, nose, ears and chin
    const k = 0.9 * bell(u, 0.118, 0.042) * bell(y, -0.066, 0.034) * step(0.05, 0.12, z) + 0.42 * bell(u, 0, 0.022) * bell(y, -0.04, 0.02) * step(0.19, 0.21, z) + 0.45 * step(0.2, 0.215, u) + 0.12 * bell(u, 0, 0.04) * bell(y, -0.17, 0.03);
    tint.push(Math.round(255 * clamp(k)));
  }
  c.add('head', m, { light: { k: 'u8', n: 1, v: shade(m, face, 0.07) }, tint: { k: 'u8', n: 1, v: tint } });
  for (const [name, d] of [['eyeR', decal(-0.405, 0.01, 0.52, 0.56, 0.0032, true)], ['eyeL', decal(0.405, 0.01, 0.52, 0.56, 0.0032)], ['mouth', decal(0, -0.46, 0.62, 0.34, 0.0028)]] as const) c.add(name, d, { uv: { k: 'f32', n: 2, v: d.uv } });
  for (const [name, s] of [['browR', -1], ['browL', 1]] as const) {
    const b = brow(s);
    c.add(name, await mesh(b.f, [-0.06, -0.045, -0.05, 0.06, 0.04, 0.05], 0.0028, 200, 0.0003), {}, undefined, b.at);
  }
  const b = await mesh(beard, [-0.24, -0.27, -0.06, 0.24, 0.06, 0.27], 0.0056, 1900, 0.0005);
  const flow: number[] = [],
    lock: number[] = [];
  for (let i = 0; i < b.p.length; i += 3) {
    const a = Math.atan2(b.p[i], b.p[i + 2]);
    flow.push(Math.round(-Math.sin(a) * 40), -120, 0);
    lock.push(Math.round(127 + 127 * Math.sin(a * 9)), 128, 140);
  }
  c.add('beard', b, { light: { k: 'u8', n: 1, v: shade(b, face, 0.05) }, flow: { k: 'i8', n: 3, v: flow }, lock: { k: 'u8', n: 3, v: lock } });
  c.save('head.bin');
}
/** Each triangle belongs to one lock, so strands never smear across the valley between two. */
function split(m: Mesh, flow: HairField['flow']) {
  const p: number[] = [], n: number[] = [], own: number[] = [],
    seen = new Map<string, number>();
  const i = m.i.map((_, k) => k);
  for (let t = 0; t < m.i.length; t += 3) {
    const c = [0, 1, 2].map((k) => (m.p[m.i[t] * 3 + k] + m.p[m.i[t + 1] * 3 + k] + m.p[m.i[t + 2] * 3 + k]) / 3),
      id = flow(c[0], c[1], c[2])[6];
    for (let k = 0; k < 3; k++) {
      const v = m.i[t + k],
        key = `${v}:${id}`;
      let at = seen.get(key);
      if (at === undefined) {
        seen.set(key, (at = own.length));
        own.push(id);
        for (let q = 0; q < 3; q++) {
          p.push(m.p[v * 3 + q]);
          n.push(m.n[v * 3 + q]);
        }
      }
      i[t + k] = at;
    }
  }
  return { p: new Float32Array(p), n: new Float32Array(n), i, own };
}
async function hairdo(kind: Hair) {
  const { f, flow } = hair(kind),
    under: Field = (x, y, z) => Math.min(f(x, y, z), face(x, y, z));
  const box: Box = kind.startsWith('long') ? [-0.34, -0.68, -0.38, 0.34, 0.3, 0.32] : kind === 'afro' ? [-0.4, -0.36, -0.44, 0.4, 0.44, 0.36] : kind === 'ponytail' ? [-0.32, -0.42, -0.5, 0.32, 0.32, 0.32] : kind === 'pigtails' ? [-0.46, -0.42, -0.34, 0.46, 0.32, 0.32] : kind === 'braids' ? [-0.32, -0.52, -0.32, 0.32, 0.32, 0.32] : kind === 'bun' ? [-0.32, -0.34, -0.44, 0.32, 0.36, 0.32] : [-0.4, -0.34, -0.42, 0.4, 0.48, 0.4];
  for (const [name, n, cell, e] of [['near', kind === 'curly' || kind === 'spiky' ? 9000 : /bob|long/.test(kind) ? 12500 : 7600, 0.0058, 0.0004], ['far', /braids|curly|afro|spiky|long|bob/.test(kind) ? 2100 : 1400, 0.0085, 0.0015]] as const) {
    const c = new Crate();
    const m = split(await mesh(f, box, cell, n, e), flow);
    const run: number[] = [],
      lock: number[] = [];
    for (let i = 0; i < m.p.length; i += 3) {
      const [a, b, d, u, id, v] = flow(m.p[i], m.p[i + 1], m.p[i + 2], m.own[i / 3]);
      run.push(...[a, b, d].map((q) => Math.round(q * 127)));
      lock.push(Math.round((u * 0.5 + 0.5) * 255), Math.round(id * 255), Math.round(clamp(v) * 255));
    }
    c.add(name, m, { light: { k: 'u8', n: 1, v: shade(m, under, 0.06) }, flow: { k: 'i8', n: 3, v: run }, lock: { k: 'u8', n: 3, v: lock } });
    c.save(`hair-${kind}-${name}.bin`);
  }
}
async function wool() {
  const c = new Crate();
  const s = await mesh(scarf, [-0.23, 1.28, -0.23, 0.23, 1.52, 0.24], 0.0046, 3600, 0.0004),
    t = await mesh(scarfTail, [-0.09, -0.42, -0.05, 0.09, 0.05, 0.05], 0.0034, 900, 0.0004);
  c.add('scarf', s, { light: { k: 'u8', n: 1, v: shade(s, scarf, 0.05) } });
  c.add('tail', t, { light: { k: 'u8', n: 1, v: shade(t, scarfTail, 0.03) } });
  c.save('scarf.bin');
}
if (wanted('head')) await heads();
if (wanted('scarf')) await wool();
for (const c of ['jacket', 'tunic', 'dress', 'coat', 'gown'] as const) if (wanted(`body-${c}`)) await person(c);
for (const h of styles) if (wanted(`hair-${h}`)) await hairdo(h);

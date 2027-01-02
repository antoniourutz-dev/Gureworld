import { gunzipSync } from 'fflate';
import * as THREE from 'three';
import { atEase, jointNames, type Cut, type Feet, type Legs } from './mesh';
import type { Hair } from './head';

/**
 * The people are sculpted once, away from the game (see tools/sculpt), and arrive as small files.
 * Asking for a piece gives an empty geometry at once; it fills itself when the file lands.
 */
interface Part {
  name: string;
  count: number;
  lo: [number, number, number];
  size: number;
  groups?: [number, number, number][];
  extra?: number[];
  attrs: Record<string, { k: 'f32' | 'u16' | 'i8' | 'u8' | 'u32'; n: number; at: number; len: number }>;
}
const kinds = { f32: Float32Array, u16: Uint16Array, i8: Int8Array, u8: Uint8Array, u32: Uint32Array };
export function unpack(file: Uint8Array) {
  const all = file[0] === 0x1f && file[1] === 0x8b ? gunzipSync(file) : file,
    size = new DataView(all.buffer, all.byteOffset).getUint32(0, true),
    parts = JSON.parse(new TextDecoder().decode(all.subarray(4, 4 + size))) as Part[],
    data = all.slice(4 + size).buffer;
  return new Map(parts.map((p) => [p.name, { ...p, read: (k: string) => new kinds[p.attrs[k].k](data, p.attrs[k].at, p.attrs[k].len) }]));
}
type Piece = ReturnType<typeof unpack> extends Map<string, infer P> ? P : never;

const files = new Map<string, Promise<Map<string, Piece>>>();
async function fetchFile(name: string, tries = 4): Promise<Map<string, Piece>> {
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}figure/${name}.bin`);
    if (!r.ok) throw new Error(`${name}: ${r.status}`);
    return unpack(new Uint8Array(await r.arrayBuffer()));
  } catch (e) {
    if (!tries) throw e;
    await new Promise((ok) => setTimeout(ok, 900 * (5 - tries)));
    return fetchFile(name, tries - 1);
  }
}
const file = (name: string) => {
  let f = files.get(name);
  if (!f) files.set(name, (f = fetchFile(name)));
  return f;
};
function fill(g: THREE.BufferGeometry, p: Piece) {
  const q = p.read('position'),
    pos = new Float32Array(p.count * 3);
  for (let i = 0; i < pos.length; i++) pos[i] = p.lo[i % 3] + (q[i] / 65535) * p.size;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(p.read('normal'), 3, true));
  if (p.attrs.uv) g.setAttribute('uv', new THREE.BufferAttribute(p.read('uv'), 2));
  // Kept as darkness, so that geometry without it counts as fully lit.
  if (p.attrs.light) g.setAttribute('shade', new THREE.BufferAttribute(p.read('light').map((v) => 255 - v), 1, true));
  if (p.attrs.tint) g.setAttribute('tint', new THREE.BufferAttribute(p.read('tint'), 1, true));
  if (p.attrs.flow) g.setAttribute('flow', new THREE.BufferAttribute(p.read('flow'), 3, true));
  if (p.attrs.lock) g.setAttribute('lock', new THREE.BufferAttribute(p.read('lock'), 3, true));
  if (p.attrs.skinIndex) {
    const si = p.read('skinIndex'),
      sw = p.read('skinWeight'),
      ease = new Float32Array(p.count * 4),
      v = new THREE.Vector3(),
      o = new THREE.Vector3();
    // Where each point is when the person stands at ease: prints, seams and folds are drawn in that space.
    for (let i = 0; i < p.count; i++) {
      o.set(0, 0, 0);
      let arm = 0;
      for (let k = 0; k < 4; k++) {
        const w = sw[i * 4 + k] / 255;
        if (!w) continue;
        const b = si[i * 4 + k];
        o.addScaledVector(v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(atEase[b]), w);
        if (/^(arm|elbow|hand)/.test(jointNames[b])) arm += w;
      }
      ease.set([o.x, o.y, o.z, arm], i * 4);
    }
    g.setAttribute('ease', new THREE.BufferAttribute(ease, 4));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
  }
  g.setIndex(new THREE.BufferAttribute(p.read('index'), 1));
  g.clearGroups();
  p.groups?.forEach(([a, n, m]) => g.addGroup(a, n, m));
  g.computeBoundingSphere();
  if (p.attrs.skinIndex) g.boundingSphere!.set(new THREE.Vector3(0, 0.9, 0), 1.6);
}
const made = new Map<string, THREE.BufferGeometry>();
function piece(from: string, name: string) {
  const key = `${from}/${name}`;
  let g = made.get(key);
  if (g) return g;
  made.set(key, (g = new THREE.BufferGeometry()));
  // Something harmless to draw until the file arrives.
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  // Without normals the material would be prepared for flat facets, and stay so.
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0], 3));
  if (from.startsWith('body') && name !== 'straps') {
    g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute([0, 0, 0, 0], 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute([1, 0, 0, 0], 4));
  }
  g.setDrawRange(0, 0);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);
  file(from)
    .then((f) => {
      fill(g!, f.get(name)!);
      g!.setDrawRange(0, Infinity);
    })
    .catch((e) => console.warn(e));
  return g;
}
const range = (far: boolean) => (far ? 'far' : 'near');
const sculpture = (name: string, far: boolean) => piece(`${name}-${range(far)}`, range(far));
const TROUSERS = 1, BOOTS = 2, TRIM = 4, LEATHER = 5;
/** Joins clothes that were sculpted apart into one body, with one group for each cloth, so it costs the same to draw. */
export function compose(out: THREE.BufferGeometry, body: THREE.BufferGeometry, legs: THREE.BufferGeometry | null, feet: THREE.BufferGeometry | null, skirtTo = Infinity) {
  const parts: { g: THREE.BufferGeometry; keep: (cloth: number, y: number) => boolean }[] = [
    // The bib of the overalls is made of the same cloth as the trousers, and stays.
    { g: body, keep: (c, y) => !(legs && c === TROUSERS && y < 0.72) && !(feet && (c === BOOTS || ((c === TRIM || c === LEATHER) && y < 0.4))) },
  ];
  // Boots swallow the end of the trousers, and whatever is worn on top hides the skirt down to its hem.
  if (legs) parts.push({ g: legs, keep: (c, y) => (!!feet || y > 0.25) && !(c === TROUSERS && y > skirtTo) });
  if (feet) parts.push({ g: feet, keep: () => true });
  const names = Object.keys(body.attributes).filter((k) => parts.every((p) => p.g.attributes[k]));
  const maps = parts.map((p) => new Int32Array(p.g.attributes.position.count).fill(-1)),
    lists: number[][] = parts.map(() => []),
    index: number[] = [];
  let total = 0;
  out.clearGroups();
  for (let cloth = 0; cloth < 8; cloth++) {
    const from = index.length;
    parts.forEach(({ g, keep }, q) => {
      const i = g.index!, y = g.attributes.position;
      for (const r of g.groups)
        if (r.materialIndex === cloth)
          for (let t = r.start; t < r.start + r.count; t += 3) {
            if (!keep(cloth, Math.max(y.getY(i.getX(t)), y.getY(i.getX(t + 1)), y.getY(i.getX(t + 2))))) continue;
            for (let k = 0; k < 3; k++) {
              const v = i.getX(t + k);
              if (maps[q][v] < 0) {
                maps[q][v] = total++;
                lists[q].push(v);
              }
              index.push(maps[q][v]);
            }
          }
    });
    if (index.length > from) out.addGroup(from, index.length - from, cloth);
  }
  for (const k of names) {
    const a = body.attributes[k] as THREE.BufferAttribute,
      n = a.itemSize,
      data = new (a.array.constructor as Float32ArrayConstructor)(total * n);
    parts.forEach(({ g }, q) => {
      const src = (g.attributes[k] as THREE.BufferAttribute).array;
      for (const v of lists[q]) for (let c = 0; c < n; c++) data[maps[q][v] * n + c] = src[v * n + c];
    });
    out.setAttribute(k, new THREE.BufferAttribute(data, n, a.normalized));
  }
  out.setIndex(total < 65536 ? new THREE.Uint16BufferAttribute(index, 1) : new THREE.Uint32BufferAttribute(index, 1));
  out.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.6);
  return out;
}
/** A body dressed from head to toe. Without other trousers or shoes it is the sculpture itself. */
export function bodyOf(cut: Cut, far = false, legs: Legs = 'trousers', feet: Feet = 'boots') {
  const body = sculpture(`body-${cut}`, far),
    // The trousers of the sculpture end inside its boots, so other shoes need whole ones.
    low = legs === 'trousers' && feet !== 'boots' ? 'jeans' : legs;
  if (low === 'trousers') return body;
  const key = `${cut}+${low}+${feet}/${range(far)}`,
    old = made.get(key);
  if (old && here(old)) return old;
  const g = old ?? body.clone();
  if (!old) {
    made.set(key, g);
    g.setDrawRange(0, 0);
  }
  const l = sculpture(`legs-${low}`, far),
    f = feet === 'boots' ? null : sculpture(`feet-${feet}`, far);
  if (here(body) && here(l) && (!f || here(f))) {
    compose(g, body, l, f, low !== 'skirt' ? Infinity : ['coat', 'dress', 'gown'].includes(cut) ? 0 : cut === 'tunic' ? 0.67 : Infinity);
    g.setDrawRange(0, Infinity);
  }
  return g;
}
export const strapsOf = (cut: Cut) => piece(`body-${cut}-near`, 'straps');
export const hairOf = (kind: Hair, far = false) => piece(`hair-${kind}-${range(far)}`, range(far));
/** Whether a piece has already arrived. */
export const here = (g: THREE.BufferGeometry) => g.drawRange.count > 0;
export const headPiece = (name: 'head' | 'eyeL' | 'eyeR' | 'mouth' | 'browL' | 'browR' | 'beard') => {
  if (!files.has('head')) file('head').then((f) => ['browR', 'browL'].forEach((n, i) => browAt[i].fromArray(f.get(n)!.extra!)), () => {});
  return piece('head', name);
};
export const woolPiece = (name: 'scarf' | 'tail') => piece('scarf', name);
export const kerchiefPiece = () => piece('kerchief', 'kerchief');
/** Middle of each eyebrow, right side of the person first. */
export const browAt = [new THREE.Vector3(-0.0725, 0.0795, 0.1655), new THREE.Vector3(0.0725, 0.0795, 0.1655)];
/** Resolves when everything asked for so far can be drawn. */
export const sculpted = () => Promise.all(files.values());

/**
 * The far body in one piece: eight cloths become eight colours of a single material, so a passer-by costs one call and not eight.
 * The points are shared with the sculpture; only the colours belong to each person.
 */
export function plainBody(from: THREE.BufferGeometry, colors: THREE.Color[]) {
  const g = new THREE.BufferGeometry(),
    n = from.attributes.position.count,
    index = from.index!,
    shade = from.attributes.shade,
    paint = new Float32Array(n * 3);
  for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) g.setAttribute(k, from.attributes[k]);
  g.setIndex(index);
  for (const { start, count, materialIndex } of from.groups) {
    const c = colors[materialIndex ?? 0];
    for (let i = start; i < start + count; i++) {
      const v = index.getX(i),
        k = 1 - (shade ? shade.getX(v) : 0) * 0.55;
      paint.set([c.r * k, c.g * k, c.b * k], v * 3);
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(paint, 3));
  g.boundingSphere = from.boundingSphere;
  return g;
}

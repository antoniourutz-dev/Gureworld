import { gunzipSync } from 'fflate';
import * as THREE from 'three';
import { atEase, jointNames, type Cut } from './mesh';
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
export const bodyOf = (cut: Cut, far = false) => piece(`body-${cut}-${range(far)}`, range(far));
export const strapsOf = (cut: Cut) => piece(`body-${cut}-near`, 'straps');
export const hairOf = (kind: Hair, far = false) => piece(`hair-${kind}-${range(far)}`, range(far));
/** Whether a piece has already arrived. */
export const here = (g: THREE.BufferGeometry) => g.drawRange.count > 0;
export const headPiece = (name: 'head' | 'eyeL' | 'eyeR' | 'mouth' | 'browL' | 'browR' | 'beard') => {
  if (!files.has('head')) file('head').then((f) => ['browR', 'browL'].forEach((n, i) => browAt[i].fromArray(f.get(n)!.extra!)), () => {});
  return piece('head', name);
};
export const woolPiece = (name: 'scarf' | 'tail') => piece('scarf', name);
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

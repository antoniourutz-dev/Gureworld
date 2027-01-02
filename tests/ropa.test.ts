import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as THREE from 'three';
import { compose } from '../src/figure/sculpt';
import { cutOf, neckOf } from '../src/figure/usual';
import { shoeShape } from '../src/figure/Wear';
import { buy, closet, costs, dressWith, purse, wearing } from '../src/systems/closet';
import { AVATAR_HAIR_STYLES } from '../src/systems/InventorySystem';
import { outfits, shuffled } from '../src/systems/outfits';
import { ProgressManager } from '../src/systems/ProgressManager';
import { prizes } from '../src/systems/wardrobe';

const langs = ['es', 'eu', 'en'] as const;
const made = (name: string) => {
  for (const r of ['near', 'far']) {
    const f = `public/figure/${name}-${r}.bin`;
    assert.ok(existsSync(f), 'falta ' + f);
    const raw = readFileSync(f);
    assert.ok((raw[0] === 0x1f ? gunzipSync(raw) : raw).length > 400, f);
    assert.ok(statSync(f).size < (r === 'near' ? 240_000 : 45_000), 'pesa demasiado ' + f);
  }
};

test('every haircut, garment, pair of trousers and shoe has its sculpture, near and far', () => {
  for (const h of [...AVATAR_HAIR_STYLES.map((x) => x.id), ...prizes.flatMap((p) => p.wear.hairStyle ?? [])]) made('hair-' + h);
  const worn = closet.map((g) => g.wear);
  for (const c of new Set(worn.flatMap((w) => w.cut ?? []))) made('body-' + c);
  for (const b of new Set(worn.flatMap((w) => w.bottom ?? []))) if (b !== 'trousers') made('legs-' + b);
  for (const s of new Set(worn.flatMap((w) => w.shoes ?? []))) if (shoeShape[s]) made('feet-' + shoeShape[s]);
});

test('there is plenty for everybody, and something new without paying', () => {
  const free = closet.filter((g) => g.price === undefined && !g.open);
  assert.ok(free.filter((g) => g.shelf === 'hair' && !g.swatch).length >= 12);
  assert.ok(free.some((g) => g.wear.cut === 'hoodie') && free.some((g) => g.wear.bottom === 'shorts') && free.some((g) => g.wear.shoes === 'sneakers'));
  assert.ok(outfits.length >= 14);
});

test('the tailor asks clear questions, and a right answer is worth half the price', () => {
  for (const o of outfits) {
    for (const l of langs) {
      assert.equal(new Set(o.options.map((x) => x[l])).size, 3, o.id);
      assert.ok(o.ask[l] && o.why[l].length > 15 && o.name[l], o.id);
    }
    assert.deepEqual([...shuffled(o)].sort(), [0, 1, 2]);
  }
  assert.ok(new Set(outfits.map((o) => shuffled(o).indexOf(0))).size === 3, 'the answer is not always in the same place');
  const g = closet.find((x) => x.shelf === 'outfit')!,
    s = ProgressManager.loadSync(),
    rich = { ...s, pedagogical: { ...s.pedagogical, coins: 1000 } },
    half = buy(rich, g.id, true)!,
    full = buy(rich, g.id)!;
  assert.equal(1000 - full.pedagogical.coins, g.price);
  assert.equal(1000 - half.pedagogical.coins, costs(g, true));
  assert.equal(costs(g, true), Math.ceil(g.price! / 2));
  assert.ok(wearing(g, half.narrative.avatar));
  // Only outfits have a challenge.
  const hat = closet.find((x) => x.id === 'w_hat_cat')!;
  assert.equal(costs(hat, true), hat.price);
  assert.ok(purse(half));
});

test('whoever had a game saved looks the same as before', () => {
  const a = ProgressManager.loadSync().narrative.avatar;
  for (const k of ['bottom', 'legs', 'neck'] as const) assert.equal(a[k], undefined);
  assert.equal(cutOf({ gender: 'chico' }), 'jacket');
  assert.equal(cutOf({ gender: 'chica' }), 'tunic');
  assert.equal(neckOf({ gender: 'chica' }), 'scarf');
  assert.equal(neckOf({ cut: 'tee' }), 'none');
  assert.equal(shoeShape.none ?? shoeShape.red, undefined);
  // Every outfit can be taken off again.
  for (const o of outfits) {
    const back = dressWith(dressWith(a, o.wear), { cut: cutOf(a), bottom: 'trousers', neck: 'scarf', shoes: 'none', hat: 'none' });
    assert.ok(wearing(closet.find((g) => g.id === 'legs_trousers')!, back), o.id);
  }
});

test('a dressed body is still one mesh, with one stretch for each cloth', () => {
  const part = (group: number, n: number) => {
    const g = new THREE.BufferGeometry(),
      v = n * 3;
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Array(v * 3).fill(group), 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(v * 3).fill(0), 3));
    g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(new Array(v * 4).fill(0), 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(new Array(v * 4).fill(0), 4));
    g.setIndex(Array.from({ length: v }, (_, i) => i));
    g.addGroup(0, v, group);
    return g;
  };
  const body = part(0, 2);
  const out = compose(new THREE.BufferGeometry(), body, part(1, 3), part(2, 4)) as THREE.BufferGeometry | void;
  const g = (out ?? body) as THREE.BufferGeometry;
  assert.equal(new Set(g.groups.map((x) => x.materialIndex)).size, g.groups.length);
  assert.equal(g.groups.reduce((n, x) => n + x.count, 0), 9 * 3);
});
